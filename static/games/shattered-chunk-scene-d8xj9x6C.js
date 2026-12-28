var An = Object.defineProperty;
var zn = (i, t, e) => t in i ? An(i, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : i[t] = e;
var S = (i, t, e) => zn(i, typeof t != "symbol" ? t + "" : t, e);
import { e9 as D, ea as $e, eb as Ni, av as Es, ec as Dn, ed as Rn, ee as Gn, ef as Fe, eg as Fn, eh as Ln, dT as Bn, ei as Ka, b4 as En, ej as qe, ek as On, el as eo, em as so, en as Wn, eo as Os, ep as Vn, eq as $n, er as Nn, es as Un, et as Hn, eu as jn, ev as Xn, ew as Yn, ex as Kn, bw as qn, bv as Qn, ey as Zn, ez as Jn, eA as t0, eB as qa, eC as e0, dK as s0, ah as i0, ap as o0, eD as a0, eE as n0, eF as r0, eG as l0, eH as h0, eI as c0, eJ as d0, eK as u0, dS as p0, eL as f0, dU as m0, eM as g0, eN as io, eO as Le, eP as w0 } from "./shattered-chunk-gameNightEntry-DdlUQPaY.js";
import { M as Xt, a as y0, d as M0, b as x0, c as b0, e as S0, h as v0, s as P0, f as k0, g as I0, t as C0, i as Qa, m as T0, w as _0, j as A0, k as z0, l as oo, n as D0, o as Ms, p as R0, q as G0, r as F0, u as L0, v as B0, x as ao } from "./shattered-chunk-combatAnim-DFSre-TC.js";
import * as h from "./shattered-three.js";
import { Mesh as E0, OrthographicCamera as O0, BufferGeometry as W0, Float32BufferAttribute as no, ShaderMaterial as Ne, UniformsUtils as qs, Vector2 as re, WebGLRenderTarget as Ws, HalfFloatType as Vs, NoBlending as V0, Clock as $0, Color as Qs, Vector3 as Qe, AdditiveBlending as N0, MeshBasicMaterial as U0, RawShaderMaterial as H0, ColorManagement as j0, SRGBTransfer as X0, LinearToneMapping as Y0, ReinhardToneMapping as K0, CineonToneMapping as q0, ACESFilmicToneMapping as Q0, AgXToneMapping as Z0, NeutralToneMapping as J0, CustomToneMapping as tr } from "./shattered-three.js";
import { c as Za, m as er, s as ct, a as Et, B as W, S as Z, f as Ut, b as Ja, p as P, l as Ot, d as K, e as Wt, g as tn, h as ht, i as at, r as ys, j as Ui, k as en, n as sn, o as St, q as on, t as sr, R as ir, u as or, E as xs, v as ro, w as ar, x as nr, y as rr, z as lr, A as hr, C as cr, D as dr, F as ur, M as si, G as pr, H as fr, I as mr, J as gr, K as wr, L as yr, N as Mr, O as xr, P as Ze, Q as te, T as ee, U as lo, V as ho, W as br, X as Sr, Y as co, Z as vr, _ as Pr, $ as kr, a0 as Ir, a1 as Cr, a2 as Tr, a3 as _r, a4 as Ar, a5 as zr, a6 as Dr, a7 as Rr, a8 as Gr, a9 as Fr, aa as Lr, ab as Br, ac as Er, ad as Or, ae as Wr, af as uo, ag as Vr, ah as $r, ai as Nr, aj as Ur, ak as Hr, al as po, am as jr, an as fo, ao as Xr, ap as Yr, aq as Kr, ar as qr, as as Qr, at as Zr, au as mo, av as Jr, aw as tl, ax as el, ay as go, az as sl, aA as il } from "./shattered-chunk-models-D8lzFK9U.js";
import { s as wo, r as yo } from "./shattered-chunk-graphicsQuality-D0qfmKq3.js";
import { w as ol } from "./shattered-chunk-combatFoley-ohgoc8Ot.js";
import { s as al } from "./shattered-chunk-benchmark-B6dxeczD.js";
const nl = 0.11, rl = 0.55, ll = 40;
class hl {
  constructor() {
    S(this, "slots", /* @__PURE__ */ new WeakMap());
    S(this, "count", 0);
    S(this, "lastAt", -1 / 0);
    S(this, "lastAttacker", "");
  }
  /** The same event always gets the same slot: the sound and the picture both ask. */
  slotFor(t, e, s, o) {
    const a = this.slots.get(t);
    if (a) return a;
    e - this.lastAt > ll && (this.count = 0, this.lastAttacker = "");
    const r = { delay: o ? 0 : Math.min(this.count * nl, rl) / Math.max(0.1, s), again: this.count > 0 && this.lastAttacker === t.attackerId };
    return this.slots.set(t, r), this.count++, this.lastAt = e, this.lastAttacker = t.attackerId, r;
  }
}
function $s(i) {
  if (!i.hit || i.reducedMotion || !Number.isFinite(i.speed) || i.speed > 2.5) return 0;
  const t = i.maxHp ?? 0, e = t > 0 ? Math.min(1, Math.max(0, i.damage) / t) : 0;
  return i.crit ? Number((0.04 + e * 0.02).toFixed(4)) : i.isBoss && i.isKill ? 0.06 : i.defenderIsHero && i.damage >= Math.max(8, t * 0.18) ? 0.045 : i.surprise ? 0.04 : 0;
}
function Mo(i, t) {
  const e = Number.isFinite(t.speed) && t.speed > 0 ? t.speed : 1, s = Xt[t.move], o = s.duration / e, a = t.reducedMotion || e > 2.5, n = y0(i, t.defenderIsHero, t.shielded);
  return {
    duration: o,
    swingDelay: a ? 0 : s.impactAt * o * 0.7,
    impactDelay: a ? 0 : t.ranged ? _i(t.projectileDuration, e, t.reducedMotion) : s.impactAt * o,
    outcome: n,
    hitStopSec: $s({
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
function _i(i, t, e) {
  const s = Number.isFinite(t) && t > 0 ? t : 1;
  return e || s > 2.5 ? 0 : Math.max(0, i) / s;
}
function bs(i, t) {
  const e = Number.isFinite(i) ? Math.max(0.5, i) : 1, s = t === "lightning" ? 0.78 : t === "arrow" || t === "bolt" ? 0.88 : 1, o = (0.16 + e * 0.032) * s;
  return Math.max(0.18, Math.min(0.46, o));
}
let ii = null, oi = null, ai = null, ni = null, ri = null, li = null, hi = null;
const Je = /* @__PURE__ */ new Map(), ts = /* @__PURE__ */ new Map(), es = /* @__PURE__ */ new Map(), ss = /* @__PURE__ */ new Map();
function Zt(i) {
  return i.userData.shared = !0, i;
}
function cl(i, t) {
  const e = t === "arrow" || t === "bolt" || t === "lightning";
  e && !ii && (ii = Zt(new h.CylinderGeometry(0.035, 0.055, 0.42, 6).rotateX(Math.PI / 2))), !e && !oi && (oi = Zt(new h.SphereGeometry(0.11, 8, 8)));
  let s = Je.get(i);
  if (!s) {
    if (Je.size >= 64) {
      for (const o of Je.values()) o.dispose();
      Je.clear();
    }
    s = Zt(new h.MeshBasicMaterial({ color: i })), Je.set(i, s);
  }
  return new h.Mesh(e ? ii : oi, s);
}
function dl(i, t, e, s, o) {
  const a = Math.max(0, Math.min(1, s));
  i.position.lerpVectors(t, e, a);
  const n = o === "lightning" || o === "disintegration" ? 0.04 : o === "fire" || o === "blast" ? 0.22 : o === "arrow" || o === "bolt" ? 0.35 : 0.32;
  i.position.y += Math.sin(a * Math.PI) * n;
}
function ul(i, t) {
  let e = ts.get(i);
  if (!e) {
    if (ts.size >= 48) {
      for (const o of ts.values()) o.dispose();
      ts.clear();
    }
    const s = {
      color: i,
      transparent: !0,
      opacity: 0.88,
      blending: h.AdditiveBlending,
      depthWrite: !1
    };
    t && (s.map = t), e = Zt(new h.SpriteMaterial(s)), ts.set(i, e);
  }
  return e;
}
function le(i) {
  let t = es.get(i);
  if (!t) {
    if (es.size >= 48) {
      for (const e of es.values()) e.dispose();
      es.clear();
    }
    t = Zt(new h.MeshBasicMaterial({ color: i })), es.set(i, t);
  }
  return t;
}
function is(i) {
  let t = ss.get(i);
  if (!t) {
    if (ss.size >= 48) {
      for (const e of ss.values()) e.dispose();
      ss.clear();
    }
    t = Zt(new h.MeshBasicMaterial({
      color: i,
      transparent: !0,
      opacity: 0.42,
      blending: h.AdditiveBlending,
      depthWrite: !1
    })), ss.set(i, t);
  }
  return t;
}
function Ss(i, t = 0.45) {
  return new h.Color(i).lerp(new h.Color(16777215), t).getHex();
}
function ci() {
  return li || (li = Zt(new h.TorusGeometry(0.16, 0.022, 6, 16))), li;
}
function xo() {
  return ri || (ri = Zt(new h.IcosahedronGeometry(0.17, 0))), ri;
}
function bo() {
  return hi || (hi = Zt(new h.OctahedronGeometry(0.13, 0).scale(0.85, 0.85, 1.45))), hi;
}
function pl(i, t, e, s) {
  if (!e || e === "arrow" || e === "bolt") return;
  const o = e === "shadow" || e === "corruption" ? 12616956 : t, a = new h.Sprite(ul(o, s));
  a.name = "halo";
  const n = e === "fire" ? 1.05 : e === "lightning" ? 0.9 : e === "shadow" || e === "corruption" ? 1.05 : e === "holy" ? 1 : 0.9;
  if (a.scale.setScalar(n), a.userData.base = n, i.add(a), e === "frost") {
    ai || (ai = Zt(new h.OctahedronGeometry(0.11, 0).scale(0.72, 0.72, 2))), i.geometry = ai, i.material = le(Ss(t, 0.55));
    const r = new h.Mesh(bo(), is(12248829));
    r.name = "shell", i.add(r);
  } else if (e === "fire") {
    i.material = le(16774084), i.scale.setScalar(0.88);
    const r = new h.Mesh(xo(), is(16347926));
    r.name = "shell", i.add(r);
  } else if (e === "shadow" || e === "corruption") {
    i.material = le(1181212), i.scale.setScalar(1.05);
    const r = new h.Mesh(ci(), le(14239471));
    r.name = "edgeRing", i.add(r);
  } else if (e === "poison") {
    i.material = le(14285213), i.scale.setScalar(0.85);
    const r = new h.Mesh(xo(), is(6660877));
    r.name = "shell", i.add(r);
  } else if (e === "holy") {
    i.geometry = bo(), i.material = le(16777215);
    const r = new h.Mesh(ci(), is(16638023));
    r.name = "edgeRing", i.add(r);
  } else if (e === "blast" || e === "disintegration") {
    i.material = le(Ss(t, 0.6)), i.scale.setScalar(0.92);
    const r = new h.Mesh(ci(), is(t));
    r.name = "edgeRing", i.add(r);
  } else if (i.material = le(Ss(t, 0.5)), i.scale.setScalar(e === "lightning" ? 1 : 0.8), e !== "lightning") {
    ni || (ni = Zt(new h.SphereGeometry(0.038, 6, 6)));
    for (let r = 0; r < 3; r++) {
      const l = new h.Mesh(ni, le(Ss(t, 0.65)));
      l.name = "mote", l.userData.phase = r / 3 * Math.PI * 2, i.add(l);
    }
  }
}
function fl(i, t, e, s) {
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
    for (const d of i.children) {
      if (d.name !== "mote") continue;
      const c = e * 14 + d.userData.phase;
      d.position.set(Math.cos(c) * 0.17, Math.sin(c) * 0.17, Math.sin(c * 0.5 + l) * 0.05), l++;
    }
    o && o.scale.setScalar(a * (0.92 + Math.sin(e * 15) * 0.08));
  }
}
function ml(i, t) {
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
const So = {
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
function vo(i, t = !1, e = !1) {
  return i && So[i] !== void 0 ? So[i] : t ? 15909997 : e ? 11041132 : 13814717;
}
function Po(i, t = 0.72, e = 0.075, s = 0.55) {
  const a = new Float32Array(42), n = new Float32Array(42), r = [], l = new h.Color(i);
  for (let u = 0; u <= 6; u++) {
    const f = u / 6, g = -f * t, p = e * 0.5 * (1 - f * 0.85), y = Math.pow(1 - f, 1.4), b = u * 2;
    if (a[b * 3] = -p, a[b * 3 + 1] = 0, a[b * 3 + 2] = g, a[(b + 1) * 3] = p, a[(b + 1) * 3 + 1] = 0, a[(b + 1) * 3 + 2] = g, n[b * 3] = l.r * y, n[b * 3 + 1] = l.g * y, n[b * 3 + 2] = l.b * y, n[(b + 1) * 3] = l.r * y, n[(b + 1) * 3 + 1] = l.g * y, n[(b + 1) * 3 + 2] = l.b * y, u < 6) {
      const v = b, M = b + 1, C = b + 2, z = b + 3;
      r.push(v, C, M, M, C, z);
    }
  }
  const d = new h.BufferGeometry();
  d.setAttribute("position", new h.BufferAttribute(a, 3)), d.setAttribute("color", new h.BufferAttribute(n, 3)), d.setIndex(r);
  const c = new h.MeshBasicMaterial({
    vertexColors: !0,
    transparent: !0,
    opacity: s,
    depthWrite: !1,
    side: h.DoubleSide,
    forceSinglePass: !0,
    blending: h.AdditiveBlending
  });
  return new h.Mesh(d, c);
}
class gl {
  constructor(t, e = 3) {
    S(this, "lights", []);
    S(this, "active", 0);
    this.parent = t, this.maxLights = e, this.setMaxLights(e);
  }
  get all() {
    return this.lights.map((t) => t.light);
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
    let l = this.lights.find((d) => d.age >= d.life);
    return l || (l = this.lights.reduce((d, c) => d.age / d.life > c.age / c.life ? d : c)), l.light.color.setHex(o), l.light.distance = n, l.light.position.set(t, e, s), l.light.intensity = a, l.age = 0, l.life = r, l.peak = a, this.active = Math.min(this.maxLights, this.active + 1), l.light;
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
class wl {
  constructor() {
    S(this, "free", /* @__PURE__ */ new Map());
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
    const r = cl(t, e);
    return pl(r, t, e, s), r.userData.poolKey = o, r;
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
const an = 0.26, ko = 0.26, yl = 0.13, nn = 0.09, Ml = 0.14;
function xl(i, t) {
  const e = Math.max(1, Math.min(2.5, t)), s = Math.max(Math.abs(i.toX - i.fromX), Math.abs(i.toY - i.fromY)), o = (nn + s * yl) / e;
  return { fromX: i.fromX, fromY: i.fromY, toX: i.toX, toY: i.toY, smashed: i.smashed, blasts: i.smashed ? [{ x: i.toX, y: i.toY }] : [], age: 0, rolling: o, duration: o + (i.smashed ? 0 : Ml / e) };
}
function bl(i) {
  const t = new h.Group(), e = new h.Group(), s = new h.Group(), o = Za(i), a = o.children[0];
  return o.remove(a), t.add(a), o.position.y = -an, s.add(o), e.add(s), t.add(e), t.userData.lean = e, t.userData.spin = s, t;
}
function Io(i, t) {
  const e = t.toX - t.fromX, s = t.toY - t.fromY, o = Math.hypot(e, s) || 1, a = Math.min(1, t.age / t.rolling), n = t.smashed ? a : 1 - (1 - a) ** 1.7, r = Math.min(1, t.age / nn) * (t.age <= t.rolling ? 1 : 1 - Math.min(1, (t.age - t.rolling) / Math.max(1e-3, t.duration - t.rolling)));
  i.position.set(t.fromX + e * n, 0, t.fromY + s * n);
  const l = i.userData.lean, d = i.userData.spin, c = new h.Vector3(-s / o, 0, e / o), u = new h.Vector3(0, 1, 0);
  l.quaternion.slerpQuaternions(new h.Quaternion(), new h.Quaternion().setFromUnitVectors(u, c), r);
  const f = r * Math.PI / 2;
  l.position.y = an * Math.cos(f) + ko * Math.sin(f), d.rotation.y = -(o * n) / ko;
}
class Sl {
  constructor() {
    S(this, "now", 0);
    // A stalled renderer or a burst of turns must not build an unbounded backlog.
    S(this, "capacity", 128);
    S(this, "entries", []);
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
function vl(i, t, e) {
  for (const s of i.children) {
    const o = s.userData.sway;
    if (typeof o != "number" || !Number.isFinite(o)) continue;
    const a = typeof s.userData.swayBase == "number" ? s.userData.swayBase : 0;
    s.rotation.z = a + (e ? 0 : Math.sin(t * 2.4 + o) * 0.12);
  }
}
function Pl(i, t, e) {
  const s = new h.Group(), o = (i * 73856093 ^ t * 19349663) >>> 0, a = new h.Mesh(e.moss, e.grasses[2]);
  a.scale.set(1.45, 0.38, 1.35), a.position.set(i + (o % 7 - 3) * 0.02, 0.03, t + ((o >> 3) % 7 - 3) * 0.02), s.add(a);
  const n = [];
  for (let l = 0; l < 7; l++) {
    const d = o + l * 2654435761 >>> 0, c = l / 7 * Math.PI * 2 + d % 100 / 100 * 0.55, u = 0.06 + (d >> 4) % 10 * 0.026, f = 0.65 + (d >> 8) % 10 * 0.085, g = new h.Object3D();
    g.scale.set(0.85 + (d >> 12) % 4 * 0.15, f, 1), g.position.set(i + Math.cos(c) * u, 0.2 * f, t + Math.sin(c) * u), g.rotation.set(Math.sin(c) * 0.32, c, -Math.cos(c) * 0.32), n.push({ pose: g, phase: l * 1.15 + i * 0.7 + t * 0.9, material: (l + (d & 3)) % e.grasses.length });
  }
  const r = [];
  for (let l = 0; l < e.grasses.length; l++) {
    const d = n.filter((u) => u.material === l);
    if (!d.length) continue;
    const c = new h.InstancedMesh(e.blade, e.grasses[l], d.length);
    c.instanceMatrix.setUsage(h.DynamicDrawUsage), d.forEach(({ pose: u, phase: f }, g) => {
      u.updateMatrix(), c.setMatrixAt(g, u.matrix), r.push({ mesh: c, index: g, pose: u, phase: f, baseZ: u.rotation.z, height: u.scale.y });
    }), c.instanceMatrix.needsUpdate = !0, c.computeBoundingSphere(), c.boundingSphere && (c.boundingSphere.radius += 0.1), s.add(c);
  }
  if (o % 3 === 0) {
    const l = i + ((o >> 5) % 5 - 2) * 0.07, d = t + ((o >> 9) % 5 - 2) * 0.07, c = new h.Mesh(e.mushroomStem, e.mushroomStemMaterial), u = new h.Mesh(e.mushroomCap, e.mushroomCapMaterial);
    c.position.set(l, 0.045, d), u.position.set(l, 0.085, d), s.add(c, u);
  }
  return s.userData.swayGroup = !0, s.userData.grassTile = { x: i, y: t }, s.userData.instancedGrassBlades = r, s;
}
const kl = 0.62;
function Il(i, t, e, s) {
  const o = Math.sin(s), a = Math.cos(s);
  return e.some((n) => {
    const r = i - n.x, l = t - n.y, d = r * o + l * a, c = r * a - l * o;
    return d > -0.6 && d < 1.5 && Math.abs(c) < 0.8;
  });
}
function Cl(i, t, e, s) {
  const o = i.userData.parted ?? 0, a = t ? 1 : 0;
  i.userData.parted = s || Math.abs(a - o) < 0.01 ? a : o + (a - o) * Math.min(1, e * 7);
}
function Tl(i, t, e) {
  const s = i.userData.instancedGrassBlades;
  if (!s) return !1;
  const o = 1 - kl * (i.userData.parted ?? 0);
  for (const a of s)
    a.pose.scale.y = a.height * o, a.pose.position.y = 0.2 * a.height * o, a.pose.rotation.z = a.baseZ + (e ? 0 : Math.sin(t * 2.4 + a.phase) * 0.12), a.pose.updateMatrix(), a.mesh.setMatrixAt(a.index, a.pose.matrix), a.mesh.instanceMatrix.needsUpdate = !0;
  return !0;
}
function Pe(i) {
  return (t) => {
    const e = Math.sin((i + 1) * 12.9898 + t * 78.233) * 43758.5453;
    return e - Math.floor(e);
  };
}
function yt(i, t, e, s = Math.min(i, t, e) * 0.2, o = 1, a = 0) {
  const n = [i / 2, t / 2, e / 2], r = [], l = [], d = [], c = new h.Vector3(), u = new h.Vector3(), f = new h.Vector3(), g = new h.Vector3(), p = (v) => {
    const M = v.map(([w, x, m]) => new h.Vector3(w * (1 + (o - 1) * (0.5 - x / t)), x, m));
    g.set(0, 0, 0);
    for (const w of M) g.add(w);
    f.crossVectors(c.subVectors(M[1], M[0]), u.subVectors(M[2], M[0])).normalize(), f.dot(g) < 0 && (M.reverse(), f.negate());
    const C = Math.abs(f.x), z = Math.abs(f.y), L = Math.abs(f.z);
    for (let w = 1; w < M.length - 1; w++)
      for (const x of [M[0], M[w], M[w + 1]])
        r.push(x.x, x.y, x.z), l.push(f.x, f.y, f.z), z > C && z > L ? d.push(x.x + a * 0.37, x.z + a * 0.61) : C > L ? d.push(x.z + a * 0.37, x.y + a * 0.61) : d.push(x.x + a * 0.37, x.y + a * 0.61);
  }, y = (v, M, C, z) => {
    const L = [0, 0, 0];
    return L[v] = M * n[v], L[(v + 1) % 3] = C * (n[(v + 1) % 3] - s), L[(v + 2) % 3] = z * (n[(v + 2) % 3] - s), L;
  };
  for (let v = 0; v < 3; v++)
    for (const M of [-1, 1]) {
      p([y(v, M, -1, -1), y(v, M, 1, -1), y(v, M, 1, 1), y(v, M, -1, 1)]);
      for (const C of [-1, 1]) p([y(v, M, C, -1), y(v, M, C, 1), y((v + 1) % 3, C, 1, M), y((v + 1) % 3, C, -1, M)]);
    }
  for (const v of [-1, 1]) for (const M of [-1, 1]) for (const C of [-1, 1]) p([y(0, v, M, C), y(1, M, C, v), y(2, C, v, M)]);
  const b = new h.BufferGeometry();
  return b.setAttribute("position", new h.Float32BufferAttribute(r, 3)), b.setAttribute("normal", new h.Float32BufferAttribute(l, 3)), b.setAttribute("uv", new h.Float32BufferAttribute(d, 2)), b;
}
class Se {
  constructor() {
    S(this, "parts", []);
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
    const t = er(this.parts, !1);
    t.userData.shared = !0, t.userData.parts = this.parts.length;
    for (const e of this.parts) e.dispose();
    return t;
  }
}
const Co = /* @__PURE__ */ new Map();
function Nt(i, t) {
  let e = Co.get(i);
  if (!e) {
    const s = new Se();
    t(s), Co.set(i, e = s.done());
  }
  return e;
}
const rn = (i, t, e, s) => {
  const o = Et(i, t, 16777215, { roughness: e, metalness: s });
  return o.vertexColors = !0, o;
}, ps = () => rn("floor_iron", "metal", 0.72, 0.4), _l = () => rn("floor_stone", "stone", 0.94, 0.02), Al = () => ct("floor_plain", () => new h.MeshStandardMaterial({ vertexColors: !0, roughness: 0.92 })), di = Al, zl = () => ct("floor_fungus", () => new h.MeshStandardMaterial({ vertexColors: !0, emissive: 1740672, emissiveIntensity: 0.4, roughness: 0.65 })), xt = (i, t, e) => new h.BoxGeometry(i, t, e), To = () => Nt("grate", (i) => {
  i.paint(460810, (t) => t.add(xt(0.46, 0.012, 0.46), [0, 1e-3, 0])), i.paint(5914672, (t) => {
    for (const e of [-1, 1])
      t.add(yt(0.56, 0.034, 0.066, 8e-3), [0, 0.01, e * 0.247]), t.add(yt(0.066, 0.034, 0.43, 8e-3), [e * 0.247, 0.01, 0]);
  }), i.paint(4930096, (t) => {
    for (let e = -2; e <= 2; e++) t.add(xt(0.03, 0.02, 0.45), [e * 0.083, 0.011, 0], [0, e === 1 ? 0.13 : 0, 0]);
    t.add(xt(0.45, 0.014, 0.03), [0, 0.014, 0.05]);
  }), i.paint(8018498, (t) => {
    for (const e of [-1, 1]) for (const s of [-1, 1]) t.add(new h.CylinderGeometry(0.016, 0.02, 0.014, 6), [e * 0.247, 0.032, s * 0.247]);
  });
}), Dl = () => Nt("pipe", (i) => {
  const t = [Math.PI / 2, 0, 0];
  i.paint(7029810, (e) => e.add(new h.CylinderGeometry(0.08, 0.08, 0.24, 10, 1, !0), [0, 0, 0.02], t)), i.paint(8213824, (e) => {
    e.add(new h.CylinderGeometry(0.125, 0.125, 0.035, 10), [0, 0, -0.035], t), e.add(new h.TorusGeometry(0.082, 0.017, 5, 10), [0, 0, 0.14]);
  }), i.paint(4863275, (e) => {
    for (let s = 0; s < 4; s++) e.add(xt(0.026, 0.026, 0.03), [Math.cos(s * 1.571 + 0.785) * 0.104, Math.sin(s * 1.571 + 0.785) * 0.104, -0.01]);
  }), i.paint(460810, (e) => e.add(new h.CircleGeometry(0.078, 10), [0, 0, 0.125])), i.paint(5582879, (e) => e.add(xt(0.05, 0.16, 0.012), [0.012, -0.17, -0.05]));
}), Rl = () => Nt("moss", (i) => {
  const t = Pe(4);
  for (let e = 0; e < 5; e++) {
    const s = e * 1.35, o = e ? 0.09 : 0;
    i.paint(e % 2 ? 5012037 : 3892036, (a) => a.add(new h.IcosahedronGeometry(e ? 0.05 + t(e) * 0.025 : 0.1, 0).scale(1, 0.55, 1), [Math.cos(s) * o, 0, Math.sin(s) * o], [0, t(e + 7) * 3, 0]));
  }
}), _o = (i) => Nt(`mushroom${i}`, (t) => {
  [[0, 0, 1], [0.085, 0.035, 0.72], [-0.05, 0.07, 0.55]].forEach(([s, o, a], n) => {
    const r = (n - 1) * 0.14;
    t.paint(i ? 10471869 : 13616040, (l) => l.add(new h.CylinderGeometry(0.014 * a, 0.022 * a, 0.09 * a, 5), [s, 0.045 * a, o], [0, 0, r])), t.paint(i ? 6220500 : 10111794, (l) => l.add(new h.SphereGeometry(0.062 * a, 8, 3, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1, 0.8, 1), [s - r * 0.06, 0.082 * a, o], [0, n, r])), t.paint(i ? 3116932 : 12167564, (l) => l.add(new h.CircleGeometry(0.06 * a, 8), [s - r * 0.06, 0.083 * a, o], [Math.PI / 2, 0, 0]));
  });
}), Gl = () => Nt("bones", (i) => {
  i.paint(14275524, (t) => {
    for (const [e, s, o, a] of [[-0.08, 0.06, 0.6, 0.024], [0.09, -0.04, -0.7, 0.03], [0.03, 0.12, 1.4, 0.046]]) {
      t.add(new h.CylinderGeometry(0.017, 0.017, 0.27, 6), [e, a, s], [0, o, Math.PI / 2]);
      for (const n of [-1, 1]) t.add(new h.IcosahedronGeometry(0.031, 0), [e + n * Math.cos(o) * 0.14, a + 4e-3, s - n * Math.sin(o) * 0.14]);
    }
    for (let e = 0; e < 3; e++) t.add(new h.TorusGeometry(0.07, 0.01, 4, 6, Math.PI * 0.8), [0.15 + e * 0.045, 0, 0.09 - e * 0.02], [0, 1.2, 0]);
  }), i.paint(15196884, (t) => {
    t.add(new h.IcosahedronGeometry(0.082, 1).scale(0.92, 0.95, 1.1), [-0.1, 0.085, -0.1], [0, 0.5, 0]), t.add(yt(0.075, 0.05, 0.06, 0.012), [-0.068, 0.035, -0.037], [0, 0.5, 0]);
  }), i.paint(1709844, (t) => {
    for (const e of [-1, 1]) t.add(new h.OctahedronGeometry(0.021, 0), [-0.062 + e * 0.03, 0.09, -0.024 - e * 0.016]);
  });
}), Me = (i) => new h.Color(i, i, i).getHex(h.LinearSRGBColorSpace), ln = new h.Color(0.42, 0.55, 0.85).getHex(h.LinearSRGBColorSpace), Fl = () => Nt("cask", (i) => {
  const t = Pe(17), e = 12, s = [[0.142, 0], [0.166, 0.11], [0.175, 0.22], [0.166, 0.33], [0.142, 0.44]];
  for (let o = 0; o < e; o++)
    i.paint(Me(0.74 + t(o) * 0.26), (a) => {
      a.add(new h.LatheGeometry(s.map(([n, r]) => new h.Vector2(n, r)), 1, o / e * Math.PI * 2, Math.PI * 2 / e), [0, 0, 0]);
    });
  i.paint(ln, (o) => {
    for (const [a, n, r] of [[0.035, 0.152, 0.157], [0.125, 0.171, 0.174], [0.315, 0.174, 0.171], [0.405, 0.157, 0.152]]) o.add(new h.CylinderGeometry(r, n, 0.034, e, 1, !0), [0, a, 0]);
  }), i.paint(Me(0.42), (o) => o.add(new h.CircleGeometry(0.14, e), [0, 0.422, 0], [-Math.PI / 2, 0, 0])), i.paint(Me(0.85), (o) => {
    for (let a = -1; a < 2; a++) o.add(xt(0.072, 8e-3, a ? 0.21 : 0.265), [a * 0.077, 0.424, 0]);
    o.add(new h.CylinderGeometry(0.02, 0.024, 0.02, 6), [0, 0.22, 0.177], [Math.PI / 2, 0, 0]);
  });
}), Ll = () => Nt("storecrate", (i) => {
  const t = Pe(29);
  i.paint(Me(0.14), (e) => e.add(xt(0.88, 0.9, 0.88), [0, 0.48, 0]));
  for (let e = 0; e < 4; e++) {
    const s = e * Math.PI / 2, o = Math.sin(s), a = Math.cos(s), n = (r, l, d, c, u = 0) => {
      u && r.rotateZ(u), i.add(r, [a * l + o * c, d, -o * l + a * c], [0, s, 0]);
    };
    for (let r = 0; r < 4; r++) i.paint(Me(0.72 + t(e * 4 + r) * 0.28), () => n(xt(0.84, 0.17, 0.05), 0, 0.2 + r * 0.2, 0.445));
    i.paint(Me(0.56), () => {
      for (const r of [0.075, 0.925]) n(xt(0.84, 0.13, 0.05), 0, r, 0.468);
      n(xt(0.98, 0.1, 0.035), 0, 0.5, 0.472, (e % 2 ? 1 : -1) * 0.72), n(xt(0.13, 1, 0.13), 0.432, 0.5, 0.432);
    }), i.paint(ln, () => {
      for (const r of [0.09, 0.91]) n(xt(0.17, 0.1, 0.17), 0.425, r, 0.425);
    });
  }
  for (let e = 0; e < 5; e++) i.paint(Me(0.74 + t(e + 40) * 0.26), (s) => s.add(xt(0.178, 0.05, 0.98), [(e - 2) * 0.19, 1 + t(e + 50) * 0.012, 0]));
  i.paint(Me(0.56), (e) => {
    for (const s of [-0.3, 0.3]) e.add(xt(0.96, 0.035, 0.11), [0, 1.035, s]);
  });
}), hn = 0.95, Bl = (i) => Nt(`chasm${i}`, (t) => {
  const e = Pe(i * 31 + 8), s = [5130821, 3486255, 2039325, 855568], o = hn / s.length;
  s.forEach((n, r) => t.paint(n, (l) => l.add(xt(1, o, 0.04), [0, -0.012 - o * (r + 0.5), -0.5])));
  let a = -0.5;
  for (let n = 0; n < 4; n++) {
    const r = n === 3 ? 0.5 - a : 0.2 + e(n) * 0.09, l = 0.06 + e(n + 5) * 0.09, d = 0.1 + e(n + 9) * 0.05;
    t.paint(n % 2 ? 8354417 : 7170401, (c) => c.add(yt(r - 0.012, d, l + 0.04, 0.016, 1, n), [a + r / 2, -0.012 - d / 2, -0.52 + (l + 0.04) / 2], [e(n + 13) * 0.09, (e(n + 17) - 0.5) * 0.12, 0])), a += r;
  }
  for (let n = 0; n < 5; n++) {
    const r = -0.24 - n * 0.12;
    t.paint(s[Math.min(3, 1 + (n >> 1))], (l) => l.add(yt(0.2 + e(n + 20) * 0.16, 0.09, 0.07 + e(n + 25) * 0.05, 0.014), [(e(n + 30) - 0.5) * 0.66, r, -0.465]));
  }
}), Ao = 3;
function El(i, t) {
  const e = [];
  for (const { x: s, y: o } of i) for (const [a, n] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) t(s + a, o + n) === !1 && e.push({ x: s, y: o, dx: a, dy: n });
  return e;
}
function Ol(i) {
  const t = new h.Group(), e = Array.from({ length: Ao }, () => []);
  for (const o of i) e[(o.x * 7 + o.y * 13 + o.dx * 3 + o.dy * 5 + 80) % Ao].push(o);
  const s = new h.Matrix4();
  return e.forEach((o, a) => {
    if (!o.length) return;
    const n = new h.InstancedMesh(Bl(a), _l(), o.length);
    o.forEach((r, l) => n.setMatrixAt(l, s.makeRotationY(Math.atan2(-r.dx, -r.dy)).setPosition(r.x, 0, r.y))), n.instanceMatrix.needsUpdate = !0, n.computeBoundingSphere(), t.add(n);
  }), t;
}
const Wl = (i) => Nt(`crack${i}`, (t) => {
  const e = Pe(i * 11 + 2), s = (a, n, r) => {
    const l = [];
    for (let c = 0; c < a.length - 1; c++) {
      const [u, f] = a[c], [g, p] = a[c + 1], y = Math.hypot(g - u, p - f), b = -(p - f) / y, v = (g - u) / y, M = n + (r - n) * c / (a.length - 1), C = n + (r - n) * (c + 1) / (a.length - 1);
      l.push(u - b * M, f - v * M, 0, g - b * C, p - v * C, 0, g + b * C, p + v * C, 0), l.push(u - b * M, f - v * M, 0, g + b * C, p + v * C, 0, u + b * M, f + v * M, 0);
    }
    const d = new h.BufferGeometry();
    d.setAttribute("position", new h.Float32BufferAttribute(l, 3)), d.computeVertexNormals(), t.add(d, [0, 0, 0]);
  }, o = [];
  for (let a = 0; a <= 7; a++) o.push([(a % 2 ? 1 : -1) * (0.02 + e(a) * 0.045) + (a - 3.5) * 0.018, -0.38 + a * 0.108]);
  s(o, 0.017, 6e-3), s([o[2], [o[2][0] - 0.1, o[2][1] + 0.07], [o[2][0] - 0.13, o[2][1] + 0.17]], 0.01, 3e-3), s([o[4], [o[4][0] + 0.09, o[4][1] + 0.05], [o[4][0] + 0.15, o[4][1] + 0.03]], 9e-3, 3e-3);
}), Vl = () => Nt("spikes", (i) => {
  const t = Pe(6);
  for (let e = 0; e < 8; e++) {
    const s = e / 8 * Math.PI * 2, o = 0.26 + t(e) * 0.12, a = Math.cos(s) * 0.46, n = Math.sin(s) * 0.46;
    i.paint(4866118, (r) => r.add(new h.ConeGeometry(0.036, o, 4), [a, o / 2, n], [Math.sin(s) * 0.22, s, -Math.cos(s) * 0.22])), i.paint(3024939, (r) => r.add(yt(0.1, 0.05, 0.1, 0.014), [a, 0.022, n], [0, s, 0]));
  }
}), zo = {
  poison_dart: [8843180, 1483594],
  fire: [16347926, 15357964],
  alarm: [16096779, 14251782],
  chilling: [3718648, 165063],
  toxic_vent: [4906624, 1483594],
  gripping: [15680580, 12131356]
};
function $l(i, t) {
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
    for (let o = 0; o < 3; o++) i.add(xt(0.03, 0.016, 0.4), [0, 0.05, 0], [0, o * Math.PI / 3, 0]);
    for (let o = 0; o < 6; o++) i.add(new h.OctahedronGeometry(0.03, 0).scale(1, 1.9, 1), [Math.sin(o * Math.PI / 3) * 0.19, 0.07, Math.cos(o * Math.PI / 3) * 0.19]);
  } else if (t === "toxic_vent")
    for (let o = -2; o <= 2; o++) i.add(xt(0.04, 8e-3, 0.36 - Math.abs(o) * 0.06), [o * 0.085, 0.04, 0]);
  else t === "alarm" ? (s(0.25, 0.014), i.add(new h.IcosahedronGeometry(0.036, 0), [0, 0.19, 0])) : i.add(new h.CylinderGeometry(0.055, 0.06, 0.02, 8), [0, 0.056, 0]);
}
function Nl(i, t) {
  i.paint(4869458, (s) => {
    for (const o of [-1, 1])
      s.add(yt(0.68, 0.046, 0.085, 0.01), [0, 0.018, o * 0.2975]), s.add(yt(0.085, 0.046, 0.51, 0.01), [o * 0.2975, 0.018, 0]);
  });
  const e = t === "fire" ? 2761248 : t === "chilling" ? 3885653 : t === "toxic_vent" ? 1318938 : 3948614;
  i.paint(e, (s) => s.add(xt(0.52, 0.03, 0.52), [0, 0.016, 0])), i.paint(7041664, (s) => {
    if (t === "poison_dart")
      for (const [o, a] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14], [0, 0]])
        s.add(new h.CylinderGeometry(0.012, 0.02, 0.12, 5), [o, 0.085, a]), s.add(new h.CylinderGeometry(0.05, 0.056, 0.016, 8), [o, 0.036, a]);
    else if (t === "toxic_vent") {
      for (const o of [-1, 1]) s.add(xt(0.48, 0.026, 0.035), [0, 0.046, o * 0.12]);
      for (let o = -2; o <= 3; o++) s.add(yt(0.036, 0.034, 0.48, 6e-3), [o * 0.085 - 0.0425, 0.046, 0]);
    } else if (t === "gripping") {
      s.add(xt(0.5, 0.022, 0.05), [0, 0.04, 0]);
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
    for (const o of [-1, 1]) s.add(xt(0.44, 0.012, 0.022), [0, 0.038, 0], [0, o * 0.785, 0]);
  }), i.paint(10122304, (s) => {
    for (const o of [-1, 1]) for (const a of [-1, 1]) s.add(yt(0.05, 0.03, 0.05, 0.01), [o * 0.2975, 0.045, a * 0.2975]);
  });
}
function Do(i) {
  const t = i && i in zo ? i : "poison_dart", [e, s] = zo[t], o = new h.Group();
  return o.add(
    new h.Mesh(Nt(`trap_${t}`, (a) => Nl(a, t)), ps()),
    new h.Mesh(Nt(`trapglow_${t}`, (a) => $l(a, t)), ct(`trap_glow_${t}`, () => new h.MeshStandardMaterial({ color: e, emissive: s, emissiveIntensity: 0.72, roughness: 0.35 })))
  ), o;
}
function Ul(i, t, e) {
  const s = new h.InstancedMesh(t, e, i.length), o = new h.Matrix4();
  return i.forEach(({ x: a, y: n }, r) => {
    s.setMatrixAt(r, o.makeTranslation(a, -hn, n));
  }), s.instanceMatrix.needsUpdate = !0, s.computeBoundingSphere(), s;
}
const ti = 0.45, ws = 1.5, Hi = 1.7, Ai = 0.5;
function Hl(i) {
  const t = Math.max(1, i), e = t >= 3;
  return { remaining: t, peak: Math.max(3, t), level: e ? 0 : cn(t, 3), age: e ? 0 : ti, outAge: -1 };
}
function cn(i, t) {
  if (i <= 0) return 0;
  const e = Math.max(3, t), s = Math.min(1, Math.max(0, (i - 1) / Math.max(1, e - 1)));
  return Ai + (1 - Ai) * s;
}
function jl(i, t) {
  t > 0 && i.outAge >= 0 && (i.outAge = -1, i.age = Math.min(i.age, ti * 0.5)), i.remaining = Math.max(0, t), t > i.peak && (i.peak = t);
}
function Xl(i) {
  i.outAge < 0 && (i.outAge = 0, i.remaining = 0);
}
function Yl(i) {
  return i.outAge >= 0 ? i.outAge < ws ? "embers" : i.outAge < ws + Hi ? "smoke" : "out" : i.age < ti ? "ignition" : i.remaining / Math.max(3, i.peak) >= 0.6 ? "burning" : "diminishing";
}
const vs = (i) => {
  const t = Math.min(1, Math.max(0, i));
  return t * t * (3 - 2 * t);
};
function Kl(i, t) {
  i.age += t, i.outAge >= 0 && (i.outAge += t);
  const e = i.outAge >= 0 ? 0 : cn(i.remaining, i.peak), s = 1 - Math.exp(-t * (e > i.level ? 9 : 4.5));
  i.level += (e - i.level) * s;
  const o = Yl(i), a = i.level;
  switch (o) {
    case "ignition": {
      const n = i.age / ti, r = Math.sin(Math.PI * Math.min(1, n)) * 0.35, l = vs(n * 1.6);
      return { stage: o, flame: Math.max(a, l) * (1 + r), glowScale: 0.6 + 0.7 * l + r, glowOpacity: Math.min(1, 0.4 + l * 0.8), ember: l, scorch: l, sparkRate: 14 * (1 - n) + 2, smokeRate: 0.5 };
    }
    case "burning":
    case "diminishing":
      return { stage: o, flame: a, glowScale: 0.55 + 0.55 * a, glowOpacity: 0.35 + 0.65 * a, ember: 0.7 + 0.3 * a, scorch: 1, sparkRate: 2.5 * a * a, smokeRate: 1.2 + 1.2 * (1 - a) };
    case "embers": {
      const n = i.outAge / ws, r = Math.max(0, 1 - n * 4) * Math.min(a + 0.15, Ai) * 0.6;
      return { stage: o, flame: r, glowScale: 0.55 - 0.15 * n, glowOpacity: 0.32 * (1 - vs(n)), ember: 0.75 * (1 - vs(n)) + 0.08, scorch: 1, sparkRate: 0.9 * (1 - n), smokeRate: 2.2 };
    }
    case "smoke": {
      const n = (i.outAge - ws) / Hi;
      return { stage: o, flame: 0, glowScale: 0.4, glowOpacity: 0, ember: 0.08 * (1 - n), scorch: 1 - 0.45 * vs(n), sparkRate: 0, smokeRate: 1.4 * (1 - n) };
    }
    default:
      return { stage: o, flame: 0, glowScale: 0.4, glowOpacity: 0, ember: 0, scorch: 0.55, sparkRate: 0, smokeRate: 0 };
  }
}
const ql = ws + Hi, os = ["low", "medium", "high"], Ql = {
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
class fs {
  constructor(t, e = Ql) {
    S(this, "level");
    S(this, "ceiling");
    S(this, "frames", 0);
    S(this, "time", 0);
    S(this, "slowFrames", 0);
    S(this, "slow", 0);
    S(this, "fast", 0);
    S(this, "lastChangeAt", -1 / 0);
    /** Seconds at which each level was last dropped from. */
    S(this, "droppedAt", os.map(() => -1 / 0));
    S(this, "lastFps", 0);
    S(this, "windows", 0);
    this.cfg = e, this.level = fs.indexOf(t), this.ceiling = os.length - 1;
  }
  static indexOf(t) {
    return t === "ultra" ? os.length - 1 : Math.max(0, os.indexOf(t));
  }
  get quality() {
    return os[this.level];
  }
  /** Never climb above this (after a GPU context loss, for example). Lowers the current level if needed. */
  capAt(t) {
    this.ceiling = fs.indexOf(t), this.level > this.ceiling && (this.level = this.ceiling);
  }
  /** Follow an outside change (benchmark, recovery) without counting it as the governor's own. */
  sync(t, e) {
    this.level = Math.min(this.ceiling, fs.indexOf(t)), this.lastChangeAt = e, this.resetWindow(), this.slow = this.fast = 0;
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
const Ns = {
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
const Zl = new O0(-1, 1, 1, -1, 0, 1);
class Jl extends W0 {
  constructor() {
    super(), this.setAttribute("position", new no([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3)), this.setAttribute("uv", new no([0, 2, 0, 0, 2, 0], 2));
  }
}
const th = new Jl();
class ji {
  /**
   * Constructs a new full screen quad.
   *
   * @param {?Material} material - The material to render te full screen quad with.
   */
  constructor(t) {
    this._mesh = new E0(th, t);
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
    t.render(this._mesh, Zl);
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
class eh extends Xe {
  /**
   * Constructs a new shader pass.
   *
   * @param {Object|ShaderMaterial} [shader] - A shader object holding vertex and fragment shader as well as
   * defines and uniforms. It's also valid to pass a custom shader material.
   * @param {string} [textureID='tDiffuse'] - The name of the texture uniform that should sample
   * the read buffer.
   */
  constructor(t, e = "tDiffuse") {
    super(), this.textureID = e, this.uniforms = null, this.material = null, t instanceof Ne ? (this.uniforms = t.uniforms, this.material = t) : t && (this.uniforms = qs.clone(t.uniforms), this.material = new Ne({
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
class sh extends Xe {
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
class ih {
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
      const s = t.getSize(new re());
      this._width = s.width, this._height = s.height, e = new Ws(this._width * this._pixelRatio, this._height * this._pixelRatio, { type: Vs }), e.texture.name = "EffectComposer.rt1";
    } else
      this._width = e.width, this._height = e.height;
    this.renderTarget1 = e, this.renderTarget2 = e.clone(), this.renderTarget2.texture.name = "EffectComposer.rt2", this.writeBuffer = this.renderTarget1, this.readBuffer = this.renderTarget2, this.renderToScreen = !0, this.passes = [], this.copyPass = new eh(Ns), this.copyPass.material.blending = V0, this.clock = new $0();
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
        Ro !== void 0 && (n instanceof Ro ? s = !0 : n instanceof sh && (s = !1));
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
      const e = this.renderer.getSize(new re());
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
class oh extends Xe {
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
    super(), this.scene = t, this.camera = e, this.overrideMaterial = s, this.clearColor = o, this.clearAlpha = a, this.clear = !0, this.clearDepth = !1, this.needsSwap = !1, this._oldClearColor = new Qs();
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
const ah = {
  uniforms: {
    tDiffuse: { value: null },
    luminosityThreshold: { value: 1 },
    smoothWidth: { value: 1 },
    defaultColor: { value: new Qs(0) },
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
class ve extends Xe {
  /**
   * Constructs a new Unreal Bloom pass.
   *
   * @param {Vector2} [resolution] - The effect's resolution.
   * @param {number} [strength=1] - The Bloom strength.
   * @param {number} radius - The Bloom radius.
   * @param {number} threshold - The luminance threshold limits which bright areas contribute to the Bloom effect.
   */
  constructor(t, e = 1, s, o) {
    super(), this.strength = e, this.radius = s, this.threshold = o, this.resolution = t !== void 0 ? new re(t.x, t.y) : new re(256, 256), this.clearColor = new Qs(0, 0, 0), this.needsSwap = !1, this.renderTargetsHorizontal = [], this.renderTargetsVertical = [], this.nMips = 5;
    let a = Math.round(this.resolution.x / 2), n = Math.round(this.resolution.y / 2);
    this.renderTargetBright = new Ws(a, n, { type: Vs }), this.renderTargetBright.texture.name = "UnrealBloomPass.bright", this.renderTargetBright.texture.generateMipmaps = !1;
    for (let c = 0; c < this.nMips; c++) {
      const u = new Ws(a, n, { type: Vs });
      u.texture.name = "UnrealBloomPass.h" + c, u.texture.generateMipmaps = !1, this.renderTargetsHorizontal.push(u);
      const f = new Ws(a, n, { type: Vs });
      f.texture.name = "UnrealBloomPass.v" + c, f.texture.generateMipmaps = !1, this.renderTargetsVertical.push(f), a = Math.round(a / 2), n = Math.round(n / 2);
    }
    const r = ah;
    this.highPassUniforms = qs.clone(r.uniforms), this.highPassUniforms.luminosityThreshold.value = o, this.highPassUniforms.smoothWidth.value = 0.01, this.materialHighPassFilter = new Ne({
      uniforms: this.highPassUniforms,
      vertexShader: r.vertexShader,
      fragmentShader: r.fragmentShader
    }), this.separableBlurMaterials = [];
    const l = [3, 5, 7, 9, 11];
    a = Math.round(this.resolution.x / 2), n = Math.round(this.resolution.y / 2);
    for (let c = 0; c < this.nMips; c++)
      this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[c])), this.separableBlurMaterials[c].uniforms.invSize.value = new re(1 / a, 1 / n), a = Math.round(a / 2), n = Math.round(n / 2);
    this.compositeMaterial = this._getCompositeMaterial(this.nMips), this.compositeMaterial.uniforms.blurTexture1.value = this.renderTargetsVertical[0].texture, this.compositeMaterial.uniforms.blurTexture2.value = this.renderTargetsVertical[1].texture, this.compositeMaterial.uniforms.blurTexture3.value = this.renderTargetsVertical[2].texture, this.compositeMaterial.uniforms.blurTexture4.value = this.renderTargetsVertical[3].texture, this.compositeMaterial.uniforms.blurTexture5.value = this.renderTargetsVertical[4].texture, this.compositeMaterial.uniforms.bloomStrength.value = e, this.compositeMaterial.uniforms.bloomRadius.value = 0.1;
    const d = [1, 0.8, 0.6, 0.4, 0.2];
    this.compositeMaterial.uniforms.bloomFactors.value = d, this.bloomTintColors = [new Qe(1, 1, 1), new Qe(1, 1, 1), new Qe(1, 1, 1), new Qe(1, 1, 1), new Qe(1, 1, 1)], this.compositeMaterial.uniforms.bloomTintColors.value = this.bloomTintColors, this.copyUniforms = qs.clone(Ns.uniforms), this.blendMaterial = new Ne({
      uniforms: this.copyUniforms,
      vertexShader: Ns.vertexShader,
      fragmentShader: Ns.fragmentShader,
      blending: N0,
      depthTest: !1,
      depthWrite: !1,
      transparent: !0
    }), this._oldClearColor = new Qs(), this._oldClearAlpha = 1, this._basic = new U0(), this._fsQuad = new ji(null);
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
      this.renderTargetsHorizontal[a].setSize(s, o), this.renderTargetsVertical[a].setSize(s, o), this.separableBlurMaterials[a].uniforms.invSize.value = new re(1 / s, 1 / o), s = Math.round(s / 2), o = Math.round(o / 2);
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
      this._fsQuad.material = this.separableBlurMaterials[l], this.separableBlurMaterials[l].uniforms.colorTexture.value = r.texture, this.separableBlurMaterials[l].uniforms.direction.value = ve.BlurDirectionX, t.setRenderTarget(this.renderTargetsHorizontal[l]), t.clear(), this._fsQuad.render(t), this.separableBlurMaterials[l].uniforms.colorTexture.value = this.renderTargetsHorizontal[l].texture, this.separableBlurMaterials[l].uniforms.direction.value = ve.BlurDirectionY, t.setRenderTarget(this.renderTargetsVertical[l]), t.clear(), this._fsQuad.render(t), r = this.renderTargetsVertical[l];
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
        invSize: { value: new re(0.5, 0.5) },
        // inverse texture size
        direction: { value: new re(0.5, 0.5) },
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
ve.BlurDirectionX = new re(1, 0);
ve.BlurDirectionY = new re(0, 1);
const Ps = {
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
class nh extends Xe {
  /**
   * Constructs a new output pass.
   */
  constructor() {
    super(), this.uniforms = qs.clone(Ps.uniforms), this.material = new H0({
      name: Ps.name,
      uniforms: this.uniforms,
      vertexShader: Ps.vertexShader,
      fragmentShader: Ps.fragmentShader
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
    this.uniforms.tDiffuse.value = s.texture, this.uniforms.toneMappingExposure.value = t.toneMappingExposure, (this._outputColorSpace !== t.outputColorSpace || this._toneMapping !== t.toneMapping) && (this._outputColorSpace = t.outputColorSpace, this._toneMapping = t.toneMapping, this.material.defines = {}, j0.getTransfer(this._outputColorSpace) === X0 && (this.material.defines.SRGB_TRANSFER = ""), this._toneMapping === Y0 ? this.material.defines.LINEAR_TONE_MAPPING = "" : this._toneMapping === K0 ? this.material.defines.REINHARD_TONE_MAPPING = "" : this._toneMapping === q0 ? this.material.defines.CINEON_TONE_MAPPING = "" : this._toneMapping === Q0 ? this.material.defines.ACES_FILMIC_TONE_MAPPING = "" : this._toneMapping === Z0 ? this.material.defines.AGX_TONE_MAPPING = "" : this._toneMapping === J0 ? this.material.defines.NEUTRAL_TONE_MAPPING = "" : this._toneMapping === tr && (this.material.defines.CUSTOM_TONE_MAPPING = ""), this.material.needsUpdate = !0), this.renderToScreen === !0 ? (t.setRenderTarget(null), this._fsQuad.render(t)) : (t.setRenderTarget(e), this.clear && t.clear(t.autoClearColor, t.autoClearDepth, t.autoClearStencil), this._fsQuad.render(t));
  }
  /**
   * Frees the GPU-related resources allocated by this instance. Call this
   * method whenever the pass is no longer used in your app.
   */
  dispose() {
    this.material.dispose(), this._fsQuad.dispose();
  }
}
function Zs(i) {
  return i !== D.HighGrass && $e(i);
}
function dn(i) {
  return i === D.Wall || i === D.DoorSecret || i === D.DoorClosed || i === D.DoorLocked || i === D.BossExitLocked || i === D.SealedDoor;
}
function zi(i, t) {
  if (t.length !== i.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  for (let e = 0; e < t.length; e++) {
    const s = i.tiles[e];
    s?.explored ? s.visible && (t[e] = dn(s.type) ? 3 : Zs(s.type) ? 2 : 1) : t[e] = 0;
  }
}
function Xi(i) {
  return !i.visible || Zs(i.type);
}
function Go(i, t, e) {
  return e ? 0 : Math.sin(i * 9 + t) * 0.5 + Math.cos(i * 15.3 + t * 1.3) * 0.24 - Math.max(0, Math.sin(i * 0.9 + t * 0.7) - 0.92) * 9;
}
const rh = 12, lh = 6.5;
function hh(i, t, e) {
  if (e && e.length !== i.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  const s = [];
  for (let a = 0; a < i.tiles.length; a++) (e ? e[a] !== 1 : Xi(i.tiles[a])) && s.push(a);
  const o = t.map(({ x: a, y: n }) => {
    const r = a >= 0 && n >= 0 && a < i.width && n < i.height;
    return `${a},${n},${r && i.tiles[n * i.width + a]?.visible ? 1 : 0}`;
  });
  return `${i.width}x${i.height}|${s.join(",")}|${o.join(";")}`;
}
function ch(i, t, e = 5.5, s) {
  if (s && s.length !== i.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  const o = new Float32Array(i.tiles.length), a = t.map(({ x: n, y: r }) => {
    if (n < 0 || r < 0 || n >= i.width || r >= i.height || !i.tiles[r * i.width + n]?.visible)
      return /* @__PURE__ */ new Set();
    const l = Ni(i, n, r, Math.ceil(e), (d, c, u) => s ? s[u * i.width + c] !== 1 : Xi(d));
    for (const d of l) {
      const c = Math.hypot(d % i.width - n, Math.floor(d / i.width) - r), u = Math.pow(Math.max(0, 1 - c / (e + 0.45)), 1.65);
      u > o[d] && (o[d] = u);
    }
    return l;
  });
  return { strength: o, visibleTiles: a };
}
function dh(i) {
  return [
    ...(i.sconces ?? []).filter((t) => t.lit).map((t) => ({ x: t.fx, y: t.fy })),
    ...(i.flares ?? []).filter((t) => t.turns > 0).map((t) => ({ x: t.x, y: t.y })),
    ...(i.campfires ?? []).map((t) => ({ x: t.x, y: t.y })),
    ...(i.stations ?? []).filter((t) => t.kind === "brazier" && !t.used).map((t) => ({ x: t.x, y: t.y }))
  ];
}
function uh(i, t, e) {
  let s = !1;
  for (const o of i)
    o.torch < 0 || t[o.torch]?.flame.visible || (e.delete(o.torch), o.torch = -1, o.level = 0, o.light.intensity = 0, s = !0);
  return s;
}
const Fo = { bright: 1, low: 0.62, doused: 0.22, out: 0.05 }, Lo = 2.2;
function ph(i, t) {
  const e = t.guttering ? Fo.out : Fo[t.stance], s = Math.max(0, Math.min(0.1, t.dt));
  i.heroId !== t.heroId && (i.heroId = t.heroId, i.glow = e, i.outTimer = 0, i.wasOut = t.guttering, i.emberAcc = i.smokeAcc = 0), t.guttering && !i.wasOut && (i.outTimer = Lo), t.guttering || (i.outTimer = 0), i.wasOut = t.guttering;
  const o = i.outTimer > 0, a = i.glow < e ? 3.2 : o ? 1.05 : 2.4;
  i.glow += (e - i.glow) * Math.min(1, s * a), i.outTimer = Math.max(0, i.outTimer - s);
  const n = t.time, r = !t.guttering && t.fuel > 0 && t.fuel <= t.dimAt ? 1 - t.fuel / t.dimAt : 0, l = o ? 1 - i.outTimer / Lo : 0;
  let d = 0, c = 1;
  if (!t.reducedMotion) {
    const p = 0.7 + 0.3 * Math.sin(n * 0.83 + 1.1) * Math.sin(n * 0.31) + 0.25 * Math.sin(n * 2.17 + Math.sin(n * 0.57) * 2.4);
    d = (Math.sin(n * 6.4) * 0.26 + Math.cos(n * 11.7) * 0.13 + Math.sin(n * 19.1 + 0.6) * 0.06 * (1 + r)) * p * (1 + r * 1.6 + l * 2);
    const y = Math.max(0, Math.sin(n * 17.3) * Math.sin(n * 5.9 + 1.7)), b = o ? 0.35 + 0.55 * l : r * 0.45;
    c = Math.max(0.12, 1 - b * Math.pow(y, o ? 0.6 : 1.4));
  }
  const u = Math.max(0, Math.min(1, (0.4 - i.glow) / 0.35));
  let f = 0, g = 0;
  if (!t.reducedMotion) {
    const p = o ? 16 * (1 - l) + 2 : r > 0 ? 0.4 + 2.2 * r : 0, y = o ? 3 + 8 * l : t.guttering ? 0.7 : 0;
    i.emberAcc += p * s, i.smokeAcc += y * s, f = Math.floor(i.emberAcc), g = Math.floor(i.smokeAcc), i.emberAcc -= f, i.smokeAcc -= g;
  }
  return { glow: i.glow, flicker: d, sputter: c, dark: u, embers: f, smoke: g, visionFade: o ? 0.7 : 1.6 };
}
function Yt(i, t, e = {}) {
  const s = document.createElement("canvas");
  s.width = i, s.height = i;
  const o = s.getContext("2d");
  o.imageSmoothingEnabled = !1, t(o, i);
  const a = new h.CanvasTexture(s);
  return a.magFilter = h.NearestFilter, a.minFilter = h.NearestMipmapLinearFilter, e.srgb !== !1 && (a.colorSpace = h.SRGBColorSpace), e.repeat && (a.wrapS = h.RepeatWrapping, a.wrapT = h.RepeatWrapping), a.needsUpdate = !0, a;
}
function fh(i) {
  let t = i >>> 0;
  const e = () => (t = t * 1664525 + 1013904223 >>> 0, t / 4294967296), s = [], o = [];
  let a = 13 + Math.floor(e() * 6);
  for (let n = 3; n < 30; n++)
    if (s.push([a, n]), e() < 0.45 && (a += e() < 0.5 ? -1 : 1), a = Math.max(6, Math.min(25, a)), (n === 9 || n === 19) && o.length < 2) {
      const r = o.length === 0 ? -1 : 1, l = [];
      let d = a, c = n;
      for (let u = 0; u < 6 + Math.floor(e() * 4); u++)
        d += r, e() < 0.55 && (c += 1), l.push([d, c]);
      o.push(l);
    }
  return Yt(32, (n) => {
    n.fillStyle = "#000000", n.fillRect(0, 0, 32, 32), n.fillStyle = "#0a2a3a";
    for (const [r, l] of s) n.fillRect(r - 2, l, 7, 1);
    for (const r of o) for (const [l, d] of r) n.fillRect(l - 1, d - 1, 3, 3);
    n.fillStyle = "#0f6f9c";
    for (const [r, l] of s) n.fillRect(r - 1, l, 5, 1);
    for (const r of o) for (const [l, d] of r) n.fillRect(l, d, 2, 1);
    n.fillStyle = "#1fa6d8";
    for (const [r, l] of s) n.fillRect(r, l, 3, 1);
    n.fillStyle = "#8fe3ff";
    for (let r = 0; r < 3; r++) {
      const [l, d] = s[Math.floor(e() * s.length)];
      n.fillRect(l + 1, d, 1, 2);
    }
  }, { repeat: !0 });
}
function Bo(i, t = 2.6) {
  const e = i.image, s = e.width, a = e.getContext("2d").getImageData(0, 0, s, s).data, n = (y, b) => {
    const v = (y % s + s) % s, C = ((b % s + s) % s * s + v) * 4;
    return (a[C] * 0.299 + a[C + 1] * 0.587 + a[C + 2] * 0.114) / 255;
  }, r = document.createElement("canvas");
  r.width = s, r.height = s;
  const l = r.getContext("2d"), d = l.createImageData(s, s), c = document.createElement("canvas");
  c.width = s, c.height = s;
  const u = c.getContext("2d"), f = u.createImageData(s, s);
  for (let y = 0; y < s; y++)
    for (let b = 0; b < s; b++) {
      const v = n(b - 1, y), M = n(b + 1, y), C = n(b, y - 1), z = n(b, y + 1), L = (v - M) * t, w = (C - z) * t, x = 1, m = Math.hypot(L, w, x) || 1, k = (y * s + b) * 4;
      d.data[k] = Math.round((L / m * 0.5 + 0.5) * 255), d.data[k + 1] = Math.round((w / m * 0.5 + 0.5) * 255), d.data[k + 2] = Math.round((x / m * 0.5 + 0.5) * 255), d.data[k + 3] = 255;
      const I = n(b, y), R = Math.max(154, Math.min(248, Math.round(248 - I * 92)));
      f.data[k] = R, f.data[k + 1] = R, f.data[k + 2] = R, f.data[k + 3] = 255;
    }
  l.putImageData(d, 0, 0), u.putImageData(f, 0, 0);
  const g = new h.CanvasTexture(r);
  g.magFilter = h.LinearFilter, g.minFilter = h.LinearMipmapLinearFilter, g.needsUpdate = !0;
  const p = new h.CanvasTexture(c);
  return p.magFilter = h.LinearFilter, p.minFilter = h.LinearMipmapLinearFilter, p.needsUpdate = !0, { normal: g, roughness: p };
}
let mh = null;
function gh() {
  const t = document.createElement("canvas");
  t.width = t.height = 128;
  const e = t.getContext("2d"), s = e.createImageData(128, 128);
  let o = 90173;
  const a = () => (o = o * 16807 % 2147483647) / 2147483647, n = Array.from({ length: 18 }, (d, c) => {
    const u = c * 2.399963 + a() * 0.5, f = 2 + c * 0.55 + a(), g = Math.round(Math.cos(u) * f), p = Math.round(Math.sin(u) * f);
    return { fx: g || (p ? 0 : 1), fy: p, phase: a() * Math.PI * 2, amp: 1.5 / (2 + c * 0.55) };
  }), r = new Float32Array(16384);
  for (let d = 0; d < 128; d++) for (let c = 0; c < 128; c++) {
    let u = 0;
    for (const f of n) {
      const g = Math.sin((c * f.fx + d * f.fy) / 128 * Math.PI * 2 + f.phase);
      u += f.amp * (g + 0.25 * g * g);
    }
    r[d * 128 + c] = u;
  }
  const l = (d, c) => r[(c + 128) % 128 * 128 + (d + 128) % 128];
  for (let d = 0; d < 128; d++) for (let c = 0; c < 128; c++) {
    const u = (l(c - 1, d) - l(c + 1, d)) * 1.5, f = (l(c, d - 1) - l(c, d + 1)) * 1.5, g = Math.hypot(u, f, 1), p = (d * 128 + c) * 4;
    s.data[p] = Math.round((u / g * 0.5 + 0.5) * 255), s.data[p + 1] = Math.round((f / g * 0.5 + 0.5) * 255), s.data[p + 2] = Math.round((1 / g * 0.5 + 0.5) * 255), s.data[p + 3] = 255;
  }
  return e.putImageData(s, 0, 0), t;
}
function wh() {
  const i = new h.CanvasTexture(mh ?? (mh = gh()));
  return i.wrapS = i.wrapT = h.RepeatWrapping, i.magFilter = h.LinearFilter, i.minFilter = h.LinearMipmapLinearFilter, i.colorSpace = h.NoColorSpace, i.needsUpdate = !0, i;
}
function Eo(i = "sewers") {
  const t = Es[i], e = Yt(64, (M) => {
    M.fillStyle = t.wallBase, M.fillRect(0, 0, 64, 64);
    let C = i.charCodeAt(0) * 1291 + 47 >>> 0;
    const z = () => (C = C * 1664525 + 1013904223 >>> 0, C / 4294967296), L = [0, 16, 32, 48];
    for (let x = 0; x < L.length; x++) {
      const m = L[x], k = x % 2 === 0 ? 0 : 16;
      for (let I = k - 32; I < 64; I += 32) {
        const R = Math.max(0, I), A = Math.min(64, I + 32) - R;
        if (A <= 0) continue;
        const O = (z() - 0.45) * 0.16;
        M.fillStyle = O >= 0 ? `rgba(235,240,248,${O.toFixed(3)})` : `rgba(8,12,18,${(-O).toFixed(3)})`, M.fillRect(R + 1, m + 1, Math.max(0, A - 2), 14), M.fillStyle = "rgba(255,252,244,0.05)", M.fillRect(R + 3, m + 3, Math.max(0, A - 6), 8);
      }
      M.fillStyle = "rgba(240,246,255,0.14)", M.fillRect(0, m + 2, 64, 1), M.fillStyle = "rgba(240,246,255,0.06)", M.fillRect(0, m + 3, 64, 1), M.fillStyle = "rgba(6,9,14,0.46)", M.fillRect(0, m + 14, 64, 2);
      for (let I = k; I < 64; I += 32)
        M.fillStyle = "rgba(6,9,14,0.48)", M.fillRect(I, m, 2, 16), M.fillStyle = "rgba(240,246,255,0.10)", M.fillRect(I + 2, m + 2, 1, 11);
    }
    for (let x = 0; x < 85; x++) {
      const m = Math.floor(z() * 62) + 1, k = Math.floor(z() * 62) + 1, I = z() < 0.72 ? 1 : 2;
      M.fillStyle = z() < 0.5 ? "rgba(6,9,14,0.20)" : "rgba(230,238,248,0.09)", M.fillRect(m, k, I, I);
    }
    if (M.fillStyle = "rgba(6,9,14,0.34)", M.fillRect(12, 8, 4, 2), M.fillRect(42, 22, 5, 2), M.fillRect(22, 38, 4, 3), M.fillRect(50, 52, 4, 2), i === "sewers")
      M.fillStyle = "rgba(42, 84, 58, 0.50)", M.fillRect(4, 36, 10, 8), M.fillRect(8, 44, 4, 10), M.fillRect(42, 48, 12, 8), M.fillStyle = "rgba(84, 142, 92, 0.42)", M.fillRect(6, 38, 6, 4), M.fillRect(44, 50, 6, 4);
    else if (i === "prison") {
      M.fillStyle = "#1b2028", M.fillRect(20, 20, 24, 10), M.fillStyle = "#8b99ad";
      for (let x = 24; x <= 40; x += 6) M.fillRect(x, 20, 2, 10);
    } else if (i === "caves")
      M.fillStyle = "rgba(94, 178, 212, 0.42)", M.fillRect(10, 20, 4, 6), M.fillRect(46, 6, 4, 6), M.fillStyle = "rgba(204, 242, 255, 0.42)", M.fillRect(11, 22, 2, 2);
    else if (i === "metropolis")
      M.fillStyle = t.wallAccent, M.fillRect(0, 0, 64, 5), M.fillRect(0, 55, 64, 5), M.fillStyle = "#fde68a", M.fillRect(0, 2, 64, 2), M.fillRect(0, 57, 64, 2);
    else if (i === "halls") {
      M.fillStyle = "rgba(18, 14, 13, 0.55)", M.fillRect(24, 20, 16, 4), M.fillRect(30, 16, 4, 16), M.fillRect(24, 28, 16, 4), M.fillStyle = "rgba(170, 160, 150, 0.16)", M.fillRect(24, 20, 16, 1), M.fillRect(24, 28, 16, 1);
      const x = M.createLinearGradient(0, 40, 0, 64);
      x.addColorStop(0, "rgba(120, 52, 24, 0)"), x.addColorStop(1, "rgba(120, 52, 24, 0.16)"), M.fillStyle = x, M.fillRect(0, 40, 64, 24);
    }
    M.fillStyle = "rgba(220,234,248,0.12)", M.fillRect(0, 0, 64, 2);
    const w = M.createLinearGradient(0, 50, 0, 64);
    w.addColorStop(0, "rgba(0,0,0,0)"), w.addColorStop(1, "rgba(4,7,12,0.38)"), M.fillStyle = w, M.fillRect(0, 50, 64, 14);
  }), s = Yt(
    32,
    (M) => {
      M.fillStyle = "#c8c8c8", M.fillRect(0, 0, 32, 32);
      const C = [0, 8, 16, 24];
      for (let z = 0; z < C.length; z++) {
        const L = C[z];
        M.fillStyle = "#282828", M.fillRect(0, L + 7, 32, 1);
        const w = z % 2 === 0 ? 0 : 8;
        for (let x = w; x < 32; x += 16)
          M.fillRect(x, L, 1, 8);
      }
    },
    { srgb: !1 }
  ), o = Yt(64, (M) => {
    M.fillStyle = t.wallBase, M.fillRect(0, 0, 64, 64), M.fillStyle = "rgba(255,255,255,0.09)", M.fillRect(2, 2, 60, 10), M.fillRect(2, 52, 60, 10), M.fillRect(2, 12, 10, 40), M.fillRect(52, 12, 10, 40), M.fillStyle = "rgba(0,0,0,0.38)";
    for (const z of [0, 62])
      M.fillRect(0, z, 64, 2), M.fillRect(z, 0, 2, 64);
    M.fillRect(12, 12, 40, 2), M.fillRect(12, 50, 40, 2), M.fillRect(12, 12, 2, 40), M.fillRect(50, 12, 2, 40);
    for (const z of [20, 42])
      M.fillRect(z, 0, 2, 12), M.fillRect(z + 4, 52, 2, 12), M.fillRect(0, z + 2, 12, 2), M.fillRect(52, z - 2, 12, 2);
    M.fillStyle = "rgba(0,0,0,0.16)", M.fillRect(14, 14, 36, 36);
    const C = [
      [16, 16, 15, 14],
      [33, 16, 15, 16],
      [16, 32, 17, 16],
      [35, 34, 13, 14]
    ];
    for (const [z, L, w, x] of C)
      M.fillStyle = "rgba(255,255,255,0.06)", M.fillRect(z, L, w, x), M.fillStyle = "rgba(0,0,0,0.22)", M.fillRect(z, L + x - 1, w, 1), M.fillRect(z + w - 1, L, 1, x);
    M.fillStyle = t.wallAccent, M.globalAlpha = 0.45, M.fillRect(4, 4, 7, 5), M.fillRect(51, 53, 8, 6), M.globalAlpha = 1;
  }, { repeat: !0 }), a = (M) => Yt(64, (C) => {
    C.fillStyle = t.floorBase, C.fillRect(0, 0, 64, 64);
    let z = i.charCodeAt(0) * 977 + 131 + M * 7919 >>> 0;
    const L = () => (z = z * 1664525 + 1013904223 >>> 0, z / 4294967296), w = [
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
    ], x = w[M % w.length];
    for (const m of x) {
      const k = (L() - 0.44) * 0.14;
      C.fillStyle = k >= 0 ? `rgba(242,248,255,${k.toFixed(3)})` : `rgba(8,12,18,${(-k).toFixed(3)})`, C.fillRect(m.x, m.y, m.w, m.h), m.w > 12 && m.h > 12 && (C.fillStyle = "rgba(255,250,242,0.045)", C.fillRect(m.x + 3, m.y + 3, m.w - 6, m.h - 6)), C.fillStyle = "rgba(235,244,255,0.11)", C.fillRect(m.x, m.y, m.w, 1), C.fillRect(m.x, m.y, 1, m.h), C.fillStyle = "rgba(6,10,16,0.28)", C.fillRect(m.x, m.y + m.h, m.w + 1, 1), C.fillRect(m.x + m.w, m.y, 1, m.h + 1);
    }
    for (let m = 0; m < 80; m++) {
      const k = Math.floor(L() * 62) + 1, I = Math.floor(L() * 62) + 1, R = L() < 0.72 ? 1 : 2;
      C.fillStyle = L() < 0.5 ? "rgba(6,10,16,0.16)" : "rgba(235,242,250,0.08)", C.fillRect(k, I, R, R);
    }
    if (M === 1 || M === 5) {
      C.fillStyle = "rgba(0,0,0,0.34)";
      let m = 12 + Math.floor(L() * 24), k = 8 + Math.floor(L() * 16);
      for (let I = 0; I < 20; I++)
        C.fillRect(m, k, 1, 1), m += L() < 0.65 ? 1 : 0, k += L() < 0.55 ? 1 : -1;
    }
    if (M === 2 || M === 6) {
      C.fillStyle = i === "sewers" ? "rgba(62,118,74,0.42)" : "rgba(72,96,68,0.28)";
      for (let m = 0; m < 4; m++) {
        const k = Math.floor(L() * 48) + 4, I = Math.floor(L() * 48) + 4;
        C.fillRect(k, I, 5 + Math.floor(L() * 6), 3 + Math.floor(L() * 4));
      }
    }
    if (M === 3 || M === 7) {
      C.fillStyle = "rgba(18,32,38,0.22)";
      const m = 10 + Math.floor(L() * 22), k = 10 + Math.floor(L() * 22);
      C.fillRect(m, k, 18, 14), C.fillStyle = "rgba(180,220,215,0.06)", C.fillRect(m + 3, k + 2, 8, 3);
    }
    if (M === 4 && (C.fillStyle = i === "halls" ? "rgba(150,142,134,0.2)" : "rgba(84,72,56,0.24)", C.fillRect(2, 42, 22, 20), C.fillRect(10, 36, 14, 10)), i === "halls") {
      for (const m of x) {
        C.fillStyle = "rgba(160,152,144,0.13)", C.fillRect(m.x, m.y + m.h, m.w + 1, 1), C.fillRect(m.x + m.w, m.y, 1, m.h + 1);
        const k = L();
        if (k < 0.22) {
          const I = C.createRadialGradient(m.x + m.w * 0.5, m.y + m.h * 0.5, 1, m.x + m.w * 0.5, m.y + m.h * 0.5, Math.max(m.w, m.h) * 0.6);
          I.addColorStop(0, "rgba(10,8,7,0.34)"), I.addColorStop(1, "rgba(10,8,7,0)"), C.fillStyle = I, C.fillRect(m.x, m.y, m.w, m.h);
        } else if (k < 0.36) {
          const I = C.createRadialGradient(m.x + m.w * 0.4, m.y + m.h * 0.6, 1, m.x + m.w * 0.4, m.y + m.h * 0.6, Math.max(m.w, m.h) * 0.55);
          I.addColorStop(0, "rgba(128,62,30,0.2)"), I.addColorStop(1, "rgba(128,62,30,0)"), C.fillStyle = I, C.fillRect(m.x, m.y, m.w, m.h);
        }
      }
      for (let m = 0; m < 46; m++) {
        const k = Math.floor(L() * 62) + 1, I = Math.floor(L() * 62) + 1;
        C.fillStyle = L() < 0.6 ? "rgba(6,5,5,0.3)" : "rgba(176,168,160,0.12)", C.fillRect(k, I, 1, 1);
      }
    } else {
      const k = {
        // silt and slime in the joints, damp-dark slabs, algae blooms, pale lime flecks
        sewers: { joint: "rgba(34,58,40,0.22)", stains: [[0.24, "rgba(10,22,24,0.3)"], [0.14, "rgba(46,86,50,0.22)"]], grain: ["rgba(4,10,10,0.26)", "rgba(200,214,196,0.1)"] },
        // grime in the joints, rust blooms and old dark stains; slabs worn pale down the middle where feet go
        prison: {
          joint: "rgba(8,8,10,0.3)",
          stains: [[0.16, "rgba(112,54,24,0.22)"], [0.12, "rgba(26,16,13,0.28)"]],
          grain: ["rgba(6,6,8,0.28)", "rgba(196,192,186,0.1)"],
          extra: (I) => {
            L() < 0.3 && I.w > 14 && I.h > 14 && (C.fillStyle = "rgba(220,214,204,0.06)", C.fillRect(I.x + I.w * 0.3, I.y + 2, I.w * 0.4, I.h - 4));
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
          extra: (I) => {
            if (L() < 0.45) {
              C.strokeStyle = "rgba(236,228,214,0.13)", C.lineWidth = 0.7, C.beginPath();
              let R = I.x + L() * I.w * 0.3, A = I.y + L() * I.h;
              C.moveTo(R, A);
              for (let O = 0; O < 4; O++)
                R += I.w * (0.15 + L() * 0.2), A += (L() - 0.5) * I.h * 0.4, C.lineTo(Math.min(I.x + I.w, R), Math.max(I.y, Math.min(I.y + I.h, A)));
              C.stroke();
            }
          }
        }
      }[i];
      if (k) {
        for (const I of x) {
          C.fillStyle = k.joint, C.fillRect(I.x, I.y + I.h, I.w + 1, 1), C.fillRect(I.x + I.w, I.y, 1, I.h + 1);
          let R = L();
          for (const [A, O] of k.stains) {
            if (R < A) {
              const $ = I.x + I.w * (0.3 + L() * 0.4), V = I.y + I.h * (0.3 + L() * 0.4), X = C.createRadialGradient($, V, 1, $, V, Math.max(I.w, I.h) * 0.6);
              X.addColorStop(0, O), X.addColorStop(1, O.replace(/[\d.]+\)$/, "0)")), C.fillStyle = X, C.fillRect(I.x, I.y, I.w, I.h);
              break;
            }
            R -= A;
          }
          k.extra?.(I);
        }
        for (let I = 0; I < 46; I++) {
          const R = Math.floor(L() * 62) + 1, A = Math.floor(L() * 62) + 1;
          C.fillStyle = L() < 0.6 ? k.grain[0] : k.grain[1], C.fillRect(R, A, 1, 1);
        }
      }
    }
  }, { repeat: !0 }), n = Array.from({ length: 8 }, (M, C) => a(C)), r = n[0], l = Yt(
    64,
    (M) => {
      M.fillStyle = "#c4c4c4", M.fillRect(0, 0, 64, 64), M.fillStyle = "#2a2a2a", M.fillRect(0, 0, 64, 2), M.fillRect(0, 0, 2, 64), M.fillRect(32, 0, 2, 34), M.fillRect(28, 30, 2, 34), M.fillRect(0, 30, 32, 2), M.fillRect(30, 34, 34, 2), M.fillRect(10, 12, 8, 1), M.fillRect(17, 13, 4, 2), M.fillRect(42, 46, 9, 1);
    },
    { srgb: !1 }
  ), d = wh(), c = Yt(
    32,
    (M) => {
      M.fillStyle = "#991b1b", M.fillRect(0, 0, 32, 32), M.fillStyle = "#ea580c", M.fillRect(2, 4, 14, 5), M.fillRect(16, 16, 14, 6), M.fillRect(4, 24, 12, 4), M.fillStyle = "#facc15", M.fillRect(5, 6, 7, 2), M.fillRect(19, 18, 8, 2), M.fillRect(7, 25, 5, 1);
    },
    { repeat: !0 }
  ), u = Yt(32, (M) => {
    M.fillStyle = "#9c663a", M.fillRect(0, 0, 32, 32), M.fillStyle = "#b47a49";
    for (let C = 2; C < 32; C += 6) M.fillRect(C, 0, 3, 32);
    M.fillStyle = "#633c1e";
    for (let C = 0; C < 32; C += 6) M.fillRect(C, 0, 1, 32);
    M.fillStyle = "#47515e", M.fillRect(0, 6, 32, 3), M.fillRect(0, 22, 32, 3), M.fillStyle = "#7b8a9c", M.fillRect(0, 6, 32, 1), M.fillRect(0, 22, 32, 1), M.fillStyle = "#fbbf24", M.fillRect(23, 14, 4, 4);
  }), f = Yt(32, (M) => {
    M.fillStyle = "#5c6675", M.fillRect(0, 0, 32, 32), M.fillStyle = "#363e4a", M.fillRect(0, 0, 32, 3), M.fillRect(0, 29, 32, 3), M.fillRect(4, 3, 3, 26), M.fillRect(25, 3, 3, 26), M.fillStyle = "#7c8899", M.fillRect(7, 4, 18, 2), M.fillStyle = "#fbbf24", M.fillRect(14, 12, 4, 8);
  }), g = Yt(32, (M) => {
    M.fillStyle = "#242022", M.fillRect(0, 0, 32, 32), M.fillStyle = "#3d2a26", M.fillRect(4, 4, 24, 24), M.fillStyle = "#f97316", M.fillRect(8, 10, 4, 3), M.fillRect(19, 20, 4, 2);
  }), p = Yt(32, (M) => {
    M.fillStyle = "#524e46", M.fillRect(0, 0, 32, 32), M.fillStyle = "#8f836a", M.fillRect(3, 3, 26, 26), M.fillStyle = "#d4b464", M.fillRect(7, 7, 18, 18);
  }), y = i === "caves" ? fh(7) : null, b = Bo(e, 3), v = n.map((M) => Bo(M, 2.2));
  return {
    wall: e,
    wallTop: o,
    wallBump: s,
    wallNormal: b.normal,
    wallRoughness: b.roughness,
    floor: r,
    floorVariants: n,
    floorBump: l,
    floorNormal: v[0].normal,
    floorRoughness: v[0].roughness,
    floorNormalVariants: v.map((M) => M.normal),
    floorRoughnessVariants: v.map((M) => M.roughness),
    waterNormal: d,
    lava: c,
    doorWood: u,
    doorLocked: f,
    embers: g,
    pedestal: p,
    veins: y,
    dispose() {
      y?.dispose(), e.dispose(), o.dispose(), s.dispose(), b.normal.dispose(), b.roughness.dispose(), r.dispose();
      for (let M = 1; M < n.length; M++) n[M].dispose();
      l.dispose();
      for (const M of v)
        M.normal.dispose(), M.roughness.dispose();
      d.dispose(), c.dispose(), u.dispose(), f.dispose(), g.dispose(), p.dispose();
    }
  };
}
const Di = {
  sewers: { floorRough: 0.72, floorMetal: 0.04, wallRough: 0.84, wallMetal: 0.02, capColor: 6451325, capMetal: 0, wallVeins: !1, floorVeins: !1, rim: 9346219, stain: [0.8, 1.04, 0.95] },
  prison: { floorRough: 0.84, floorMetal: 0.02, wallRough: 0.85, wallMetal: 0.06, capColor: 5858677, capMetal: 0, wallVeins: !1, floorVeins: !1, rim: 9411240, stain: [0.86, 0.94, 1.12] },
  caves: { floorRough: 0.82, floorMetal: 0.02, wallRough: 0.78, wallMetal: 0.04, capColor: 7038072, capMetal: 0, wallVeins: !0, floorVeins: !1, rim: 9086132, stain: [0.95, 0.88, 1.2] },
  metropolis: { floorRough: 0.7, floorMetal: 0.08, wallRough: 0.76, wallMetal: 0.12, capColor: 13214282, capMetal: 0.55, wallVeins: !1, floorVeins: !1, rim: 10726588, stain: [1.2, 1.04, 0.74] },
  // basalt is darker than other regions' stone: remembered tiles and the cool fill are lifted so explored halls
  // still read with a guttering torch, without touching how bright lit stone looks
  halls: { floorRough: 0.86, floorMetal: 0.02, wallRough: 0.9, wallMetal: 0.02, capColor: 4867138, capMetal: 0, wallVeins: !1, floorVeins: !1, memoryLift: 1.6, hemi: 1.1, rim: 9345712, stain: [1.14, 0.78, 0.66] }
}, ui = ["sewers", "prison", "caves", "metropolis", "halls"], yh = 15;
function Mh(i) {
  const t = ui.indexOf(i.region), e = i.depth % 5 === 4 && t < ui.length - 1, s = i.depth % 5 === 1 && i.depth > 1 && t > 0;
  if (i.plainSenses || !e && !s) return null;
  const o = e ? i.exit : i.entrance, a = e ? 0.85 : 0.65;
  return {
    stain: Di[ui[t + (e ? 1 : -1)]].stain,
    at: (n, r) => {
      const l = 1 - Math.hypot(n - o.x, r - o.y) / yh;
      if (l <= 0) return 0;
      const d = ((n * 73856093 ^ r * 19349663) >>> 0) % 100;
      return a * Math.min(1, l * (0.75 + d / 160));
    }
  };
}
const Us = 2;
function xh(i, t) {
  const e = new Uint8Array(i * t * 4), s = new h.DataTexture(e, i, t, h.RGBAFormat, h.UnsignedByteType);
  return s.magFilter = h.LinearFilter, s.minFilter = h.LinearFilter, s.generateMipmaps = !1, s.wrapS = h.ClampToEdgeWrapping, s.wrapT = h.ClampToEdgeWrapping, s.colorSpace = h.NoColorSpace, s.needsUpdate = !0, { width: i, height: t, data: e, set: new Uint8Array(i * t), texture: s };
}
function bh(i) {
  i.set.fill(0);
}
function Sh(i, t, e, s = 0) {
  const o = t * 4;
  i.data[o] = Math.max(0, Math.min(255, Math.round(e.r / Us * 255))), i.data[o + 1] = Math.max(0, Math.min(255, Math.round(e.g / Us * 255))), i.data[o + 2] = Math.max(0, Math.min(255, Math.round(e.b / Us * 255))), i.data[o + 3] = Math.round(Math.max(0, Math.min(1, s)) * 255), i.set[t] = 1;
}
function vh(i) {
  const { width: t, height: e, data: s, set: o } = i;
  for (let a = 0; a < e; a++)
    for (let n = 0; n < t; n++) {
      const r = a * t + n;
      if (o[r]) continue;
      let l = 0, d = 0, c = 0, u = 0, f = 0;
      for (let p = -1; p <= 1; p++)
        for (let y = -1; y <= 1; y++) {
          const b = n + y, v = a + p;
          if (b < 0 || v < 0 || b >= t || v >= e) continue;
          const M = v * t + b;
          o[M] && (l += s[M * 4], d += s[M * 4 + 1], c += s[M * 4 + 2], u += s[M * 4 + 3], f++);
        }
      const g = r * 4;
      f > 0 ? (s[g] = Math.round(l / f), s[g + 1] = Math.round(d / f), s[g + 2] = Math.round(c / f), s[g + 3] = Math.round(u / f)) : s[g] = s[g + 1] = s[g + 2] = s[g + 3] = 0;
    }
  i.texture.needsUpdate = !0;
}
function Js(i, t, e) {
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
  diffuseColor.rgb *= texture2D(uTileLight, vTileUv).rgb * ${Us.toFixed(1)};`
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
function Ph(i) {
  const t = new Float32Array(i * i), e = [
    [0.5, 0.5, 0.46, 0.65],
    [0.34, 0.4, 0.3, 0.42],
    [0.66, 0.58, 0.3, 0.42]
  ];
  for (let s = 0; s < i; s++)
    for (let o = 0; o < i; o++) {
      const a = (o + 0.5) / i, n = (s + 0.5) / i;
      let r = 0;
      for (const [c, u, f, g] of e) {
        const p = Math.hypot(a - c, n - u) / f;
        if (p < 1) {
          const y = 1 - p;
          r = r + g * y * y * (1 - r);
        }
      }
      const l = Math.hypot(a - 0.5, n - 0.5) * 2, d = l >= 1 ? 0 : 1 - l * l * (3 - 2 * l);
      t[s * i + o] = r * d;
    }
  return t;
}
function kh(i, t) {
  const e = new Float32Array(i * t);
  for (let s = 0; s < t; s++) {
    const o = (s + 0.5) / t, a = Math.max(0, 1 - o / 0.95);
    for (let n = 0; n < i; n++) {
      const r = (n + 0.5) / i, l = Math.min(r, 1 - r) / 0.12, d = l >= 1 ? 1 : l * l * (3 - 2 * l);
      e[s * i + n] = a * a * d;
    }
  }
  return e;
}
function pi(i, t, e, s) {
  const o = new Uint8Array(t * e * 4);
  for (let n = 0; n < t * e; n++) {
    const r = Math.round(Math.max(0, Math.min(1, i[n])) * 255);
    o[n * 4] = o[n * 4 + 1] = o[n * 4 + 2] = s ? r : 255, o[n * 4 + 3] = s ? 255 : r;
  }
  const a = new h.DataTexture(o, t, e, h.RGBAFormat, h.UnsignedByteType);
  return a.magFilter = h.LinearFilter, a.minFilter = h.LinearFilter, a.generateMipmaps = !1, a.needsUpdate = !0, a;
}
const ue = 4, Yi = 0.75, Ki = 3, ks = 3;
var de = /* @__PURE__ */ ((i) => (i[i.Unknown = 0] = "Unknown", i[i.Ground = 1] = "Ground", i[i.Solid = 2] = "Solid", i[i.Wall = 3] = "Wall", i[i.Water = 4] = "Water", i))(de || {});
function Ih(i, t) {
  const e = i * ue, s = t * ue, o = new Uint8Array(e * s * 4), a = new h.DataTexture(o, e, s, h.RGBAFormat, h.UnsignedByteType);
  return a.magFilter = a.minFilter = h.LinearFilter, a.wrapS = a.wrapT = h.ClampToEdgeWrapping, a.generateMipmaps = !1, a.colorSpace = h.NoColorSpace, a.needsUpdate = !0, { width: i, height: t, kinds: new Uint8Array(i * t), presets: new Uint8Array(i * t).fill(255), data: o, texture: a, baked: !1 };
}
const Oo = (i) => Math.max(0, Math.min(255, Math.round((i + Yi) / Ki * 255))), Wo = (i, t, e, s) => Math.hypot(Math.max(0, Math.abs(i - e) - 0.5), Math.max(0, Math.abs(t - s) - 0.5));
function Ch(i, t, e) {
  const { width: s, height: o, kinds: a, data: n } = i;
  let r = !i.baked;
  for (let u = 0; u < a.length; u++) {
    const f = t(u);
    a[u] !== f && (a[u] = f, r = !0), i.presets[u] !== e[u] && (i.presets[u] = e[u], r = !0);
  }
  if (!r) return !1;
  i.baked = !0;
  const l = [], d = [], c = s * ue * 4;
  for (let u = 0; u < o; u++) for (let f = 0; f < s; f++) {
    const g = a[u * s + f];
    l.length = d.length = 0;
    let p = g === 4;
    for (let v = -1; !p && v <= 1; v++) for (let M = -1; M <= 1; M++) {
      const C = f + M, z = u + v;
      C >= 0 && z >= 0 && C < s && z < o && a[z * s + C] === 4 && (p = !0);
    }
    const y = g === 3 ? 255 : 0, b = g === 1 || g === 2 || g === 3;
    if (p)
      for (let v = -ks; v <= ks; v++) for (let M = -ks; M <= ks; M++) {
        const C = f + M, z = u + v;
        if (C < 0 || z < 0 || C >= s || z >= o) continue;
        const L = z * s + C, w = a[L];
        w === 4 ? Math.abs(M) <= 1 && Math.abs(v) <= 1 && d.push(C, z, i.presets[L]) : w !== 0 && l.push(C, z, w);
      }
    for (let v = 0; v < ue; v++) for (let M = 0; M < ue; M++) {
      const C = (u * ue + v) * c + (f * ue + M) * 4;
      if (!p) {
        n[C] = n[C + 1] = 0, n[C + 2] = y, n[C + 3] = 0;
        continue;
      }
      const z = f - 0.5 + (M + 0.5) / ue, L = u - 0.5 + (v + 0.5) / ue;
      let w = 1 / 0, x = 0;
      for (let I = 0; I < d.length; I += 3) {
        const R = Wo(z, L, d[I], d[I + 1]);
        R < w && (w = R, x = d[I + 2]);
      }
      let m = Ki - Yi, k = m;
      for (let I = 0; I < l.length; I += 3) {
        const R = Wo(z, L, l[I], l[I + 1]);
        R < m && (m = R), l[I + 2] === 1 && R < k && (k = R);
      }
      b && (m = -w), g === 1 && (k = -w), n[C] = Oo(m), n[C + 1] = Oo(k), n[C + 2] = y, n[C + 3] = Math.round((Math.min(7, x) + 0.5) / 8 * 255);
    }
  }
  return i.texture.needsUpdate = !0, !0;
}
const xe = 16;
class Th {
  constructor() {
    S(this, "uniforms", {
      uWaterRings: { value: Array.from({ length: xe }, () => new h.Vector4()) },
      uWaterRingDirs: { value: Array.from({ length: xe }, () => new h.Vector4()) },
      uWaterRingCount: { value: 0 }
    });
    S(this, "life", new Float32Array(xe));
  }
  get count() {
    return this.uniforms.uWaterRingCount.value;
  }
  /** `strength` 0.1 a drip, 0.4 a footstep, 1 a heavy body. When full, the ring nearest its end makes way. */
  add(t, e, s, o = 0, a = 0) {
    if (!(s > 0) || !Number.isFinite(t + e)) return;
    const n = Math.min(1.4, s), r = this.uniforms.uWaterRings.value;
    let l = this.count;
    if (l >= xe) {
      l = 0;
      for (let u = 1; u < xe; u++) r[u].w * (1 - r[u].z) < r[l].w * (1 - r[l].z) && (l = u);
    } else this.uniforms.uWaterRingCount.value++;
    r[l].set(t, e, 0, n);
    const d = Math.hypot(o, a), c = d > 1e-4 ? 0.8 / d : 0;
    this.uniforms.uWaterRingDirs.value[l].set(o * c, a * c, 0.3 + n * 1.05, 0), this.life[l] = 1.1 + n * 1.3;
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
const ei = ["sewer", "crypt", "spring", "flooded", "deep", "corrupt"], un = {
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
}, _h = 26;
function Ah(i, t, e, s) {
  return i.eclipse || i.region === "halls" || s === "ritual" || e?.feature === "ritual" || e?.kind === "cursed_vault" ? "corrupt" : e?.kind === "garden" || e?.feature === "sanctuary" ? "spring" : s === "burial" || e?.feature === "crypt" ? "crypt" : i.modifier === "flooded" || e?.feature === "flooded" ? "flooded" : i.region === "sewers" ? "sewer" : t >= _h ? "deep" : i.region === "prison" ? "crypt" : i.region === "caves" ? "spring" : "deep";
}
function zh(i, t, e) {
  const { width: s, height: o, tiles: a } = i, n = new Uint8Array(s * o).fill(255), r = [], l = [];
  for (let d = 0; d < a.length; d++) {
    if (n[d] !== 255 || !t(d)) continue;
    l.length = 0, r.push(d), n[d] = 254;
    const c = /* @__PURE__ */ new Map();
    for (; r.length; ) {
      const y = r.pop();
      l.push(y);
      const b = a[y].roomId;
      b >= 0 && c.set(b, (c.get(b) ?? 0) + 1);
      const v = y % s, M = y / s | 0;
      for (let C = -1; C <= 1; C++) for (let z = -1; z <= 1; z++) {
        const L = v + z, w = M + C;
        if (L < 0 || w < 0 || L >= s || w >= o) continue;
        const x = w * s + L;
        n[x] !== 255 || !t(x) || (n[x] = 254, r.push(x));
      }
    }
    let u = -1, f = 0;
    for (const [y, b] of c) b > f && (f = b, u = y);
    const g = u >= 0 ? i.rooms.find((y) => y.id === u) : void 0, p = ei.indexOf(Ah(i, l.length, g, e?.get(u)));
    for (const y of l) n[y] = p;
  }
  return n;
}
const Vo = /* @__PURE__ */ new Set([D.Statue, D.Pillar, D.Crystal, D.Mirror]);
function $o(i, t, e) {
  if (!Vo.has(i(t, e))) return !1;
  let s = 0;
  for (const [o, a] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const n = i(t + o, e + a);
    if (n === D.Water) s++;
    else if (n >= 0 && n !== D.Wall && n !== D.DoorSecret && !Vo.has(n)) return !1;
  }
  return s >= 2;
}
function Dh() {
  const i = new h.Color(), t = ei.map((e) => un[e]);
  return {
    uWpDeep: { value: t.map((e) => (i.setHex(e.deep), new h.Vector4(i.r, i.g, i.b, e.turbidity))) },
    uWpFilm: { value: t.map((e) => (i.setHex(e.film), new h.Vector4(i.r, i.g, i.b, e.filmCover))) },
    uWpMotion: { value: t.map((e) => new h.Vector4(e.wave, e.speed, e.roughness, e.caustics)) },
    uWpLook: { value: t.map((e) => new h.Vector4(e.opacity, e.sheen, e.foam, e.glow)) },
    uWpGlow: { value: t.map((e) => (i.setHex(e.glowColor), new h.Vector3(i.r, i.g, i.b))) }
  };
}
const Kt = -0.085;
function Rh(i) {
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
const qi = (
  /* glsl */
  `
  float wtHash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float wtNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(wtHash(i), wtHash(i + vec2(1.0, 0.0)), u.x), mix(wtHash(i + vec2(0.0, 1.0)), wtHash(i + vec2(1.0, 1.0)), u.x), u.y);
  }`
), Ri = `* ${Ki.toFixed(1)} - ${Yi.toFixed(2)}`;
function No(i, t, e) {
  const s = new h.MeshStandardMaterial({ color: 16777215, roughness: 0.2, metalness: 0 });
  Js(s, t, e);
  const o = s.onBeforeCompile, a = Dh(), n = ei.length;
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
        uniform vec4 uWaterRings[${xe}];
        uniform vec4 uWaterRingDirs[${xe}];
        uniform int uWaterRingCount;
        uniform vec4 uWpDeep[${n}];
        uniform vec4 uWpFilm[${n}];
        uniform vec4 uWpMotion[${n}];
        uniform vec4 uWpLook[${n}];
        uniform vec3 uWpGlow[${n}];
        varying vec3 vWaterWorld;
        ${qi}
        vec2 wtSlope(vec2 uv) { return texture2D(uWaterNormal, uv).xy * 2.0 - 1.0; }
        // expanding rings: xy = surface slope, z = crest height
        vec3 waterRings(vec2 p) {
          vec3 sum = vec3(0.0);
          for (int i = 0; i < ${xe}; i++) {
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
function Gh(i, t) {
  const e = i.onBeforeCompile, s = i.customProgramCacheKey();
  i.onBeforeCompile = (o, a) => {
    e.call(i, o, a), o.uniforms.uWaterField = t.uWaterField, o.uniforms.uWaterReflection = t.uWaterReflection, o.fragmentShader = o.fragmentShader.replace("#include <common>", `#include <common>
        uniform sampler2D uWaterField;
        uniform float uWaterReflection;
        float wtWet;
        ${qi}`).replace("#include <color_fragment>", `#include <color_fragment>
        {
          float dry = -(texture2D(uWaterField, vTileUv).r ${Ri});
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
const Is = 7;
function Fh() {
  const i = [], t = [], e = [], s = [[-0.03, -6e-3, 0], [0, -0.016, 1], [0.025, -0.24, 1]];
  for (const [n, r, l] of s) for (let d = 0; d <= Is; d++)
    i.push((d / Is - 0.5) * 1.1, r, n), t.push(l);
  const o = Is + 1;
  for (let n = 0; n < 2; n++) for (let r = 0; r < Is; r++) {
    const l = n * o + r, d = l + 1, c = l + o, u = c + 1;
    e.push(l, c, d, d, c, u);
  }
  const a = new h.BufferGeometry();
  return a.setAttribute("position", new h.Float32BufferAttribute(i, 3)), a.setAttribute("bankReach", new h.Float32BufferAttribute(t, 1)), a.setIndex(e), a.computeVertexNormals(), a.boundingSphere = new h.Sphere(new h.Vector3(0, -0.1, 0.05), 0.65), a;
}
function Lh(i, t) {
  const e = new h.MeshStandardMaterial({ color: 16777215, roughness: 0.5, metalness: 0, flatShading: !0 });
  Js(e, t);
  const s = e.onBeforeCompile, o = { value: i };
  return e.onBeforeCompile = (a, n) => {
    s.call(e, a, n), a.uniforms.uBankStone = o, a.vertexShader = a.vertexShader.replace("#include <common>", `#include <common>
        attribute float bankReach;
        varying vec3 vBankAt;
        ${qi}`).replace("#include <begin_vertex>", `#include <begin_vertex>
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
          diffuseColor.rgb *= stone * mix(0.3, 0.62, smoothstep(${(Kt - 0.01).toFixed(3)}, -0.01, vBankAt.y));
        }`);
  }, e.customProgramCacheKey = () => "water-bank-v1", e;
}
function Bh(i, t) {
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
let he = null, Ce = null;
function Uo() {
  if (he) return he;
  const i = 64, t = new Uint8Array(i * i * 4), e = [[8, 0, 22], [19, 30, 26], [31, 8, 16], [40, 40, 20], [53, 18, 28]];
  for (let s = 0; s < i; s++) for (let o = 0; o < i; o++) {
    let a = 0;
    for (const [r, l, d] of e) {
      const c = (s - l + i) % i;
      if (c > d) continue;
      const u = Math.sin(s / i * Math.PI * 2) * 1.6;
      a = Math.max(a, Math.max(0, 1 - Math.abs(o - r - u) / 2) * Math.sin(c / d * Math.PI));
    }
    const n = (s * i + o) * 4;
    t[n] = t[n + 1] = t[n + 2] = 255, t[n + 3] = Math.round(a * 255);
  }
  return he = new h.DataTexture(t, i, i), he.wrapS = he.wrapT = h.RepeatWrapping, he.magFilter = he.minFilter = h.LinearFilter, he.needsUpdate = !0, he;
}
function pn() {
  if (Ce) return Ce;
  const i = 64, t = new Uint8Array(i * i * 4);
  for (let e = 0; e < i; e++) for (let s = 0; s < i; s++) {
    const o = Math.hypot(s - 31.5, e - 31.5) / 32, a = (e * i + s) * 4;
    t[a] = t[a + 1] = t[a + 2] = 255, t[a + 3] = Math.round(Math.max(0, 1 - o) ** 2 * 255);
  }
  return Ce = new h.DataTexture(t, i, i), Ce.magFilter = Ce.minFilter = h.LinearFilter, Ce.needsUpdate = !0, Ce;
}
function Eh(i, t, e) {
  const s = new h.Group();
  s.add(Ja());
  const o = ct("watcher_gilt", () => new h.MeshStandardMaterial({ color: 14263868, emissive: 5913096, emissiveIntensity: 0.5, metalness: 0.7, roughness: 0.34 })), a = ct(`watcher_eye_${e}`, () => new h.MeshBasicMaterial({ color: e ? 4930076 : 16773296 })), n = new h.Box3().setFromObject(s).max.y, r = new h.Group(), l = new h.Mesh(new W(0.26, 0.3, 0.09), o);
  l.position.z = 0.15;
  const d = new h.Mesh(new h.TorusGeometry(0.19, 0.022, 6, 20), o);
  d.position.set(0, 0.1, -0.02), r.add(l, d);
  for (const c of [-1, 1]) {
    const u = new h.Mesh(new W(0.065, 0.035, 0.03), a);
    u.position.set(c * 0.062, 0.035, 0.205), r.add(u);
  }
  return r.position.y = n - 0.14, s.add(r), s.rotation.y = Math.atan2(i, t), Ut(s);
}
const Hs = (i, t) => new h.PlaneGeometry(i, t).rotateX(-Math.PI / 2);
class Oh {
  constructor() {
    S(this, "group", new h.Group());
    S(this, "sig", "");
    S(this, "foamMat", null);
    S(this, "haloMat", null);
    S(this, "gazeMat", null);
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
    const s = t.width, o = (u) => t.tiles[u]?.explored, a = (e.flow ?? []).filter(([u]) => t.tiles[u]?.visible && Dn(t, u % s, Math.floor(u / s))), n = Rn(t).filter(o), r = n.length ? t.tiles.reduce((u, f, g) => f.visible ? u * 31 + g | 0 : u, 7) : 0, l = [...new Set((e.watchers ?? []).filter((u) => u.seen && !u.rest).flatMap((u) => Gn(t, u)))].filter((u) => t.tiles[u].visible), d = `${t.seed}:${t.depth}|${a.map(([u, f]) => `${u}>${f}`).join()}|${n.join()}:${r}|${l.join()}`;
    if (d === this.sig) return;
    this.clear(), this.sig = d;
    const c = new h.Object3D();
    if (a.length) {
      this.foamMat = new h.MeshBasicMaterial({ map: Uo(), color: 12902107, transparent: !0, opacity: 0.34, depthWrite: !1 });
      const u = new h.InstancedMesh(Hs(1, 1), this.foamMat, a.length);
      a.forEach(([f, g], p) => {
        c.position.set(f % s, Kt + 0.012, Math.floor(f / s)), c.rotation.y = Math.atan2(-(g % s - f % s), -(Math.floor(g / s) - Math.floor(f / s))), c.scale.setScalar(1), c.updateMatrix(), u.setMatrixAt(p, c.matrix);
      }), this.add(u, "flow");
    }
    if (n.length) {
      const u = /* @__PURE__ */ new Map();
      for (const f of n) {
        const g = f % s, p = Math.floor(f / s);
        for (let y = Math.max(0, p - Fe); y <= Math.min(t.height - 1, p + Fe); y++)
          for (let b = Math.max(0, g - Fe); b <= Math.min(s - 1, g + Fe); b++) {
            const v = y * s + b, M = 1 - Math.hypot(b - g, y - p) / (Fe + 0.5);
            M <= 0 || !t.tiles[v].visible || Fn(t.tiles[v].type) || !Ln(t, g, p, b, y, Fe + 1) || u.set(v, Math.max(u.get(v) ?? 0, M));
          }
      }
      if (u.size) {
        this.haloMat = new h.MeshBasicMaterial({ map: pn(), transparent: !0, opacity: 0.4, depthWrite: !1, blending: h.AdditiveBlending });
        const f = new h.InstancedMesh(Hs(1.9, 1.9), this.haloMat, u.size), g = new h.Color();
        let p = 0;
        for (const [y, b] of u)
          c.position.set(y % s, 0.035, Math.floor(y / s)), c.rotation.y = 0, c.updateMatrix(), f.setMatrixAt(p, c.matrix), f.setColorAt(p++, g.setHex(6012904).multiplyScalar(b));
        this.add(f, "glow");
      }
    }
    if (l.length) {
      this.gazeMat = new h.MeshBasicMaterial({ color: 16106577, transparent: !0, opacity: 0.24, depthWrite: !1 });
      const u = new h.InstancedMesh(Hs(0.86, 0.86), this.gazeMat, l.length);
      l.forEach((f, g) => {
        c.position.set(f % s, 0.03, Math.floor(f / s)), c.rotation.y = 0, c.updateMatrix(), u.setMatrixAt(g, c.matrix);
      }), this.add(u, "gaze");
    }
  }
  add(t, e) {
    t.name = `works_${e}`, t.frustumCulled = !1, t.renderOrder = 2, this.group.add(t);
  }
  tick(t, e) {
    e || (this.foamMat && (Uo().offset.y = t * 0.45 % 1), this.haloMat && (this.haloMat.opacity = 0.4 + Math.sin(t * 1.7) * 0.07), this.gazeMat && (this.gazeMat.opacity = 0.24 + Math.sin(t * 2.1) * 0.06));
  }
}
const ms = () => ct("gate_iron", () => new h.MeshStandardMaterial({ color: 4937059, metalness: 0.75, roughness: 0.46 })), Ho = () => ct("winch_oak", () => new h.MeshStandardMaterial({ color: 5979428, roughness: 0.86 }));
function Wh(i) {
  const t = new h.Group();
  for (const n of [-1, 1]) {
    const r = new h.Mesh(new W(0.1, 0.62, 0.3), Ho());
    r.position.set(n * 0.26, 0.31, 0), t.add(r);
  }
  const e = new h.Mesh(new Z(i === "ready" ? 0.17 : 0.11, i === "ready" ? 0.17 : 0.11, 0.42, 12), ms());
  e.rotation.z = Math.PI / 2, e.position.y = 0.5;
  const s = new h.Mesh(new W(0.05, 0.3, 0.05), ms());
  s.position.set(0.36, i === "ready" ? 0.62 : 0.38, 0);
  const o = new h.Mesh(new Z(0.03, 0.03, 0.16, 8), Ho());
  o.rotation.z = Math.PI / 2, o.position.set(0.43, i === "ready" ? 0.76 : 0.24, 0);
  const a = new h.Mesh(new W(0.12, 0.2, 0.02), ct(`winch_rag_${i === "ready"}`, () => new h.MeshStandardMaterial({ color: i === "ready" ? 11813167 : 5722958, roughness: 0.95 })));
  return a.position.set(-0.26, 0.56, 0.17), t.add(e, s, o, a), Ut(t);
}
function Vh(i) {
  const t = new h.Group(), e = i ? 0 : 1.02;
  for (let s = -2; s <= 2; s++) {
    const o = new h.Mesh(new W(0.055, i ? 1.12 : 0.2, 0.055), ms());
    o.position.set(s * 0.19, i ? 0.56 : e + 0.1, 0);
    const a = new h.Mesh(new h.ConeGeometry(0.045, 0.12, 4).rotateX(Math.PI), ms());
    a.position.set(s * 0.19, i ? 0.02 : e - 0.04, 0), t.add(o, a);
  }
  for (const s of i ? [0.3, 0.66, 1.02] : [e + 0.12]) {
    const o = new h.Mesh(new W(0.94, 0.06, 0.08), ms());
    o.position.y = s, t.add(o);
  }
  return Ut(t);
}
function $h(i, t, e) {
  const s = new h.Group(), o = t ? 0 : i === 1 ? 2 : i === 2 ? 1 : 0, a = ct("vent_lip", () => new h.MeshStandardMaterial({ color: 1643539, roughness: 0.95 })), n = ct(`vent_core_${t ? "ice" : o}`, () => new h.MeshBasicMaterial({ color: t ? 13626108 : [4855306, 12730636, 16747050][o] }));
  let r = -0.5, l = (e * 7 % 5 - 2) * 0.05;
  for (let d = 0; d < 7; d++) {
    const c = r + 0.14285714285714285, u = (e * (d + 3) * 13 % 7 - 3) * 0.04, f = Math.hypot(c - r, u - l) + 0.04, g = -Math.atan2(u - l, c - r);
    for (const [p, y, b] of [[a, 0.13, 0.012], [n, 0.035 + o * 0.012, 0.018]]) {
      const v = new h.Mesh(new h.BoxGeometry(f, 0.012, y), p);
      v.position.set((r + c) / 2, b, (l + u) / 2), v.rotation.y = g, s.add(v);
    }
    r = c, l = u;
  }
  if (o) {
    const d = new h.Mesh(Hs(1.5, 1.5), ct(`vent_glow_${o}`, () => new h.MeshBasicMaterial({ map: pn(), color: 16738847, transparent: !0, opacity: o === 2 ? 0.85 : 0.45, depthWrite: !1, blending: h.AdditiveBlending })));
    d.position.y = 0.04, s.add(d);
  }
  return s;
}
function Nh(i, t, e) {
  const s = (o, a) => {
    const n = i.tiles[a * i.width + o]?.type;
    return n === D.Wall || n === D.IronBars || n === D.Pillar || n === D.Void;
  };
  return s(t - 1, e) || s(t + 1, e);
}
const je = (i) => i === D.Ice ? D.Water : i;
function as(i) {
  return i === D.Wall || i === D.DoorSecret ? 1 : i === D.Water || i === D.Ice ? 2 : i === D.Lava ? 4 : i === D.Void || i === D.Chasm || i < 0 ? 0 : 8;
}
function Uh(i, t) {
  if (!i || typeof i != "object") return [];
  const e = i;
  if (e.version !== 1 || e.runSeed !== t.config.seed || e.viewerId !== t.hero.id || !Array.isArray(e.floors)) return [];
  const s = [], o = /* @__PURE__ */ new Set();
  for (const a of e.floors) {
    if (!a || !Number.isInteger(a.depth) || o.has(a.depth)) continue;
    const n = t.floors[a.depth];
    if (!n || n.seed !== a.seed || n.width !== a.width || n.height !== a.height || !Number.isInteger(n.width) || !Number.isInteger(n.height) || n.width <= 0 || n.height <= 0 || !Array.isArray(n.tiles) || n.tiles.length !== n.width * n.height || !Array.isArray(a.types) || a.types.length !== n.tiles.length) continue;
    const r = Array.from(a.types, (f, g) => n.tiles[g]?.explored && Number.isInteger(f) && f > 0 && f <= D.SealedDoor + 1 ? f : 0), l = [], d = /* @__PURE__ */ new Set();
    if (Array.isArray(a.depths) && a.depths.length <= n.tiles.length) for (const f of a.depths) {
      if (!Array.isArray(f) || f.length !== 2) continue;
      const [g, p] = f;
      !Number.isInteger(g) || g < 0 || g >= r.length || d.has(g) || r[g] !== D.Water + 1 || typeof p != "number" || !Number.isFinite(p) || p < 0 || p > 1 || (d.add(g), l.push([g, p]));
    }
    const c = [], u = /* @__PURE__ */ new Set();
    if (Array.isArray(a.shores) && a.shores.length <= n.tiles.length * 4) for (const f of a.shores) {
      if (!Array.isArray(f) || f.length !== 3) continue;
      const [g, p, y] = f;
      if (!Number.isInteger(g) || !Number.isInteger(p) || g < 0 || p < 0 || g >= r.length || p >= r.length || !r[g] || !r[p] || typeof y != "boolean" || Math.abs(g % n.width - p % n.width) + Math.abs(Math.floor(g / n.width) - Math.floor(p / n.width)) !== 1) continue;
      const b = `${g}:${p}`;
      u.has(b) || (u.add(b), c.push([g, p, y]));
    }
    s.push({ depth: n.depth, seed: n.seed, width: n.width, height: n.height, types: r, depths: l, shores: c }), o.add(a.depth);
  }
  return s;
}
function Hh(i, t, e) {
  if (!i?.explored || !t?.explored) return !1;
  const s = je(i.type) === D.Water || i.type === D.Lava, o = je(t.type) !== D.Water && t.type !== D.Lava && t.type !== D.Wall && t.type !== D.DoorSecret && t.type !== D.Void;
  return i.visible && !s || t.visible && !o ? !1 : !i.visible || !t.visible ? e : s && o;
}
function jh(i, t) {
  if (t.length !== i.tiles.length) throw new Error("Water observation dimensions do not match the floor");
  for (let e = 0; e < t.length; e++) {
    const s = i.tiles[e];
    s?.explored ? s.visible && (t[e] = je(s.type) === D.Water ? 2 : 1) : t[e] = 0;
  }
}
const Xh = [[-1, 0], [1, 0], [0, -1], [0, 1]];
function Yh(i, t, e, s, o) {
  let a = 0;
  for (const [n, r] of Xh) {
    const l = s + n, d = o + r;
    l >= 0 && d >= 0 && l < t && d < e && i[d * t + l] === 2 && a++;
  }
  return a >= 4 ? 1 : a === 3 ? 0.6 : a === 2 ? 0.2 : 0;
}
function Kh(i, t, e = 0) {
  return i?.explored ? i.visible ? i.waterDepth === void 0 ? Number.isFinite(e) ? Math.max(0, Math.min(1, e)) : 0 : typeof i.waterDepth == "number" && Number.isFinite(i.waterDepth) && i.waterDepth > 1 ? 1 : 0 : t : 0;
}
class jo {
  constructor(t, e = !0) {
    S(this, "ext");
    S(this, "active", null);
    S(this, "pending", []);
    S(this, "values", []);
    S(this, "lastStart", -1 / 0);
    S(this, "lastPoll", -1 / 0);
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
const fn = 10;
function qh(i, t) {
  const e = new Uint8Array(i * t * 4), s = new h.DataTexture(e, i, t, h.RGBAFormat, h.UnsignedByteType);
  return s.magFilter = s.minFilter = h.NearestFilter, s.wrapS = s.wrapT = h.ClampToEdgeWrapping, s.generateMipmaps = !1, s.colorSpace = h.NoColorSpace, s.needsUpdate = !0, { width: i, height: t, data: e, texture: s };
}
function Qh(i, t, e, s) {
  if (s && s.length !== t.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  i.data.fill(0), e.slice(0, fn).forEach((o, a) => {
    if (!o || o.x < 0 || o.y < 0 || o.x >= t.width || o.y >= t.height) return;
    const n = a < 2 ? 11 : 9, r = Ni(t, o.x, o.y, n, (c, u, f) => s ? s[f * t.width + u] !== 1 : Xi(c)), l = Math.floor(a / 8), d = 1 << a % 8;
    for (const c of r) i.data[c * 4 + l] |= d;
  }), i.texture.needsUpdate = !0;
}
const Gi = /* @__PURE__ */ new WeakMap(), fi = /* @__PURE__ */ new WeakSet(), Xo = /* @__PURE__ */ new WeakMap();
function mn(i, t, e) {
  if (!i.isMeshStandardMaterial) return;
  const s = Xo.get(i);
  if (s && i.onBeforeCompile === s.compile && i.onBeforeRender === s.beforeRender) return;
  const o = s && i.onBeforeCompile === s.compile ? s.originalCompile : i.onBeforeCompile, a = s && i.onBeforeRender === s.beforeRender ? s.originalRender : i.onBeforeRender, n = i.customProgramCacheKey(), r = n.endsWith("|point-mask-v2") ? n.slice(0, -14) : n, l = fi.has(i.onBeforeCompile) || n.endsWith("|point-mask-v2"), d = s && n === `${s.originalKey}|point-mask-v2` ? s.originalKey : l ? r : n, c = {
    uPointMask: { value: null },
    uPointMaskSize: { value: new h.Vector2(1, 1) },
    uPointMaskEnabled: { value: 0 },
    uVision: { value: null },
    uVisionEnabled: { value: 0 },
    uMemTint: { value: new h.Vector3(0.16, 0.18, 0.21) },
    uVoidColor: { value: new h.Color(856858) }
  }, u = (p, y) => {
    const b = Gi.get(p), v = b?.scene === y && !!b.texture;
    c.uPointMask.value = v ? b.texture : null, v && c.uPointMaskSize.value.copy(b.size), c.uPointMaskEnabled.value = v ? 1 : 0;
    const M = v ? b.vision : null;
    c.uVision.value = M?.texture ?? null, c.uVisionEnabled.value = M?.texture ? 1 : 0, M?.texture && (c.uMemTint.value.copy(M.memTint), c.uVoidColor.value.copy(M.voidColor));
  }, f = function(p, y) {
    if (o.call(i, p, y), Object.assign(p.uniforms, c), p.vertexShader.includes("vPointMaskWorld")) return;
    p.vertexShader = p.vertexShader.replace("#include <common>", `#include <common>
varying vec2 vPointMaskWorld;`).replace("#include <project_vertex>", `#include <project_vertex>
        vec4 pointMaskWorld = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          pointMaskWorld = instanceMatrix * pointMaskWorld;
        #endif
        vPointMaskWorld = (modelMatrix * pointMaskWorld).xz;`);
    const b = h.ShaderChunk.lights_fragment_begin.replace(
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
      #if UNROLLED_LOOP_INDEX < ${fn}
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
    p.fragmentShader = p.fragmentShader.replace("#include <common>", `#include <common>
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
        uniform vec3 uVoidColor;`).replace("#include <lights_fragment_begin>", b).replace("#include <opaque_fragment>", `if (uVisionEnabled > 0.5) {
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
  }, g = function(p, y, b, v, M, C) {
    a.call(i, p, y, b, v, M, C), u(p, y);
  };
  fi.add(f), fi.add(g), i.onBeforeCompile = f, i.onBeforeRender = g, i.customProgramCacheKey = () => `${d}|point-mask-v2`, Xo.set(i, { compile: f, beforeRender: g, originalCompile: o, originalRender: a, originalKey: d }), u(t, e), i.needsUpdate = !0;
}
class Zh {
  /** onMaterial runs for every material drawn in this scene, before the mask patch (e.g. metal reflections). */
  constructor(t, e, s) {
    S(this, "mask", null);
    S(this, "key", "");
    S(this, "context");
    S(this, "originalRender");
    this.renderer = t, this.context = { scene: e, texture: null, size: new h.Vector2(1, 1), vision: { texture: null, memTint: new h.Vector3(0.16, 0.18, 0.21), voidColor: new h.Color(856858) } }, Gi.set(t, this.context), this.originalRender = t.renderBufferDirect;
    const o = this.originalRender;
    t.renderBufferDirect = function(a, n, r, l, d, c) {
      n === e && (s?.(l), mn(l, t, e)), o.call(t, a, n, r, l, d, c);
    };
  }
  update(t, e, s, o, a) {
    const n = `${o}|${e.x},${e.y}|${s.map((r) => r ? `${r.x},${r.y}` : "-").join(";")}`;
    this.key === n && this.mask || ((!this.mask || this.mask.width !== t.width || this.mask.height !== t.height) && (this.mask?.texture.dispose(), this.mask = qh(t.width, t.height), this.context.texture = this.mask.texture, this.context.size.set(t.width, t.height)), this.key = n, Qh(this.mask, t, [e, e, ...s], a));
  }
  /** Hand the vision field (or null to switch it off) and its look to every patched material. */
  setVision(t, e, s) {
    this.context.vision.texture = t, e && this.context.vision.memTint.copy(e), s && this.context.vision.voidColor.copy(s);
  }
  dispose() {
    this.renderer.renderBufferDirect = this.originalRender, Gi.delete(this.renderer), this.mask?.texture.dispose(), this.mask = null;
  }
}
const mi = { reveal: 5, fade: 1.6, remember: 2.5 }, Yo = [0.5, 0.82];
function Jh(i, t) {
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
function tc(i, t, e, s = [], o = !1) {
  const { width: a, height: n, visTarget: r, memTarget: l } = i;
  if (t.width !== a || t.height !== n || e.length !== a * n) throw new Error("Vision field dimensions do not match the floor");
  const d = a * n;
  for (let f = 0; f < d; f++) {
    const g = t.tiles[f];
    l[f] = g?.explored ? 1 : 0, r[f] = g?.visible ? 1 : 0;
  }
  const c = (f) => e[f] !== 2 && e[f] !== 3, u = new Uint8Array(d);
  for (let f = 0; f < n; f++) for (let g = 0; g < a; g++) {
    const p = f * a + g;
    !r[p] || !c(p) || (g > 0 && !r[p - 1] && c(p - 1) || g < a - 1 && !r[p + 1] && c(p + 1) || f > 0 && !r[p - a] && c(p - a) || f < n - 1 && !r[p + a] && c(p + a)) && (u[p] = 1);
  }
  for (let f = 0; f < n; f++) for (let g = 0; g < a; g++) {
    const p = f * a + g;
    u[p] || !r[p] || !c(p) || (g > 0 && u[p - 1] === 1 || g < a - 1 && u[p + 1] === 1 || f > 0 && u[p - a] === 1 || f < n - 1 && u[p + a] === 1) && (u[p] = 2);
  }
  for (let f = 0; f < d; f++) u[f] && (r[f] = Yo[u[f] - 1]);
  for (let f = 0; f < n; f++) for (let g = 0; g < a; g++) {
    const p = f * a + g;
    if (!r[p] || c(p)) continue;
    let y = 0, b = !1;
    const v = (M) => {
      r[M] && c(M) && (b = !0, y = Math.max(y, u[M] ? Yo[u[M] - 1] : 1));
    };
    g > 0 && v(p - 1), g < a - 1 && v(p + 1), f > 0 && v(p - a), f < n - 1 && v(p + a), b && (r[p] = y);
  }
  for (const f of s) f >= 0 && f < d && t.tiles[f]?.visible && (r[f] = 1);
  if (o) {
    i.vis.set(r), i.mem.set(l), gn(i), i.settled = !0;
    return;
  }
  i.settled = !1;
}
function ec(i, t, e = mi.fade) {
  if (i.settled) return !1;
  const { vis: s, mem: o, visTarget: a, memTarget: n } = i, r = mi.reveal * t, l = e * t, d = mi.remember * t;
  let c = !1;
  for (let u = 0; u < s.length; u++) {
    const f = a[u];
    let g = s[u];
    g !== f && (g = g < f ? Math.min(f, g + r) : Math.max(f, g - l), s[u] = g, g !== f && (c = !0));
    const p = n[u];
    let y = o[u];
    y !== p && (y = y < p ? Math.min(p, y + d) : p, o[u] = y, y !== p && (c = !0));
  }
  return gn(i), i.settled = !c, !0;
}
function gn(i) {
  const { vis: t, mem: e, data: s } = i;
  for (let o = 0; o < t.length; o++) {
    const a = o * 4;
    s[a] = Math.round(t[o] * 255), s[a + 1] = Math.round(e[o] * 255);
  }
  i.texture.needsUpdate = !0;
}
function sc(i, t = new h.Vector3()) {
  const e = 0.2 * i;
  return t.set(0.78 * e, 0.88 * e, 1.06 * e);
}
const Fi = 0.5, ic = 0.42, oc = [118, 86, 54], Ko = [66, 62, 60], qo = [20, 24, 31], ac = [9, 11, 15];
function nc(i) {
  const t = Math.max(-1, Math.min(1, i)), e = (s, o, a) => [
    Math.round(s[0] + (o[0] - s[0]) * a),
    Math.round(s[1] + (o[1] - s[1]) * a),
    Math.round(s[2] + (o[2] - s[2]) * a)
  ];
  return t >= 0.35 ? e(Ko, oc, (t - 0.35) / 0.65) : t >= -0.15 ? e(qo, Ko, (t + 0.15) / 0.5) : e(ac, qo, (t + 1) / 0.85);
}
const fe = 16;
function rc() {
  if (typeof document > "u") return null;
  const i = [];
  for (let e = 0; e < 6; e++) {
    const s = document.createElement("canvas");
    s.width = s.height = fe;
    const o = s.getContext("2d");
    if (!o) return null;
    const a = o.createImageData(fe, fe);
    for (let n = 0; n < fe; n++)
      for (let r = 0; r < fe; r++) {
        const l = (r + 0.5) / fe * 2 - 1, d = 1 - (n + 0.5) / fe * 2, c = e === 2 ? [l, 1, -d] : e === 3 ? [l, -1, d] : [1, d, l], u = c[1] / Math.hypot(c[0], c[1], c[2]), f = nc(u), g = (n * fe + r) * 4;
        a.data[g] = f[0], a.data[g + 1] = f[1], a.data[g + 2] = f[2], a.data[g + 3] = 255;
      }
    o.putImageData(a, 0, 0), i.push(s);
  }
  const t = new h.CubeTexture(i);
  return t.colorSpace = h.SRGBColorSpace, t.needsUpdate = !0, t;
}
let gi;
function wn() {
  return gi === void 0 && (gi = rc()), gi;
}
class lc {
  constructor(t = wn) {
    S(this, "owned", /* @__PURE__ */ new WeakSet());
    S(this, "enabled", !0);
    this.texture = t;
  }
  /** Cheap enough to call for every draw: one comparison for non-metals, a WeakSet lookup otherwise. */
  apply(t) {
    const e = t;
    if (!e.isMeshStandardMaterial || e.metalness < Fi || e.envMap && !this.owned.has(e)) return;
    const s = this.enabled ? this.texture() : null;
    e.envMap !== s && (e.envMap = s, e.envMapIntensity = ic, e.needsUpdate = !0, this.owned.add(e));
  }
}
const Qo = 7, hc = 0.07, Zo = { low: 3, medium: 1.5, high: 1, ultra: 0 }, Jo = new h.Sphere(), Cs = new h.Vector3(), cc = new h.Vector3(), dc = new h.Quaternion();
function uc(i) {
  if (i.isInstancedMesh || i.userData.lodKeep) return 0;
  const t = Array.isArray(i.material) ? i.material : [i.material];
  for (const o of t) {
    if (!o || o.transparent) return 0;
    const a = o.emissive;
    if (a && o.emissiveIntensity > 0 && a.r + a.g + a.b > 0.02) return 0;
  }
  const e = i.geometry;
  if (!e) return 0;
  e.boundingSphere || e.computeBoundingSphere(), Jo.copy(e.boundingSphere), i.matrixWorld.decompose(cc, dc, Cs);
  const s = Jo.radius * Math.max(Math.abs(Cs.x), Math.abs(Cs.y), Math.abs(Cs.z));
  return s > 0 && s <= hc ? s : 0;
}
function pc(i, t, e) {
  let s = 0;
  return i.traverse((o) => {
    const a = o;
    if (!a.isMesh) return;
    const n = a.layers.isEnabled(Qo) && !a.layers.isEnabled(0), r = e > 0 ? uc(a) : 0;
    r > 0 && r * 2 * t < e ? (n || a.layers.set(Qo), s++) : n && a.layers.set(0);
  }), s;
}
function fc(i, t, e) {
  const s = i;
  if (s.isOrthographicCamera) return e / Math.max(1e-6, (s.top - s.bottom) / s.zoom);
  const o = i, a = Math.max(0.01, o.position.distanceTo(t));
  return e / (2 * Math.tan(h.MathUtils.degToRad(o.fov / 2)) * a / o.zoom);
}
function mc(i) {
  const t = i.format === h.RedFormat ? 1 : i.format === h.RGFormat ? 2 : 4, e = i.type === h.FloatType ? 4 : i.type === h.HalfFloatType ? 2 : 1;
  return t * e;
}
function gc(i) {
  const t = i;
  return t ? [t.width ?? t.videoWidth ?? 0, t.height ?? t.videoHeight ?? 0] : [0, 0];
}
function wc(i) {
  const t = i.isCubeTexture, e = t ? i.image?.[0] : i.image, [s, o] = gc(e);
  if (!s || !o) return 0;
  const a = i.generateMipmaps && i.minFilter !== h.NearestFilter && i.minFilter !== h.LinearFilter ? 4 / 3 : 1;
  return Math.round(s * o * mc(i) * a * (t ? 6 : 1));
}
function yc(i) {
  let t = i.index ? i.index.array.byteLength : 0;
  for (const e in i.attributes) {
    const s = i.attributes[e];
    t += s.isInterleavedBufferAttribute ? s.data.array.byteLength : s.array.byteLength;
  }
  return t;
}
const Mc = ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap", "emissiveMap", "alphaMap", "bumpMap", "envMap", "lightMap", "displacementMap"];
function ta(i, t = []) {
  const e = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set();
  let o = 0;
  const a = (l) => {
    const d = l;
    for (const u of Mc) {
      const f = d[u];
      f?.isTexture && e.add(f);
    }
    const c = l.uniforms;
    if (c) for (const u in c) {
      const f = c[u]?.value;
      f?.isTexture && e.add(f);
    }
  };
  i.traverse((l) => {
    const d = l;
    d.geometry?.isBufferGeometry && s.add(d.geometry);
    const c = l;
    c.isInstancedMesh && (o += c.instanceMatrix.array.byteLength + (c.instanceColor?.array.byteLength ?? 0));
    const u = d.material;
    Array.isArray(u) ? u.forEach(a) : u && a(u);
  });
  for (const l of t) l?.isTexture && e.add(l);
  let n = 0, r = o;
  for (const l of e) n += wc(l);
  for (const l of s) r += yc(l);
  return { textureBytes: n, geometryBytes: r, textures: e.size, geometries: s.size };
}
function xc(i, t = 4) {
  if (!i) return 0;
  const e = Math.max(1, i.samples || 1);
  return i.width * i.height * t * e;
}
function bc(i, t) {
  const e = new Uint8Array(i * t * 4), s = new h.DataTexture(e, i, t, h.RGBAFormat, h.UnsignedByteType);
  return s.magFilter = s.minFilter = h.NearestFilter, s.wrapS = s.wrapT = h.ClampToEdgeWrapping, s.generateMipmaps = !1, s.colorSpace = h.NoColorSpace, s.needsUpdate = !0, { width: i, height: t, data: e, observed: new Uint8Array(i * t), texture: s };
}
function ea(i, t, e) {
  if (i.width !== t.width || i.height !== t.height || e && e.length !== t.tiles.length) throw new Error("Wall occlusion dimensions do not match the floor");
  e || zi(t, i.observed);
  const s = e ?? i.observed;
  let o = !1;
  const a = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (let n = 0; n < t.height; n++) for (let r = 0; r < t.width; r++) {
    const l = t.tiles[n * t.width + r], d = !!(l?.visible || l?.explored);
    for (let c = 0; c < 4; c++) {
      const u = r + a[c][0], f = n + a[c][1], g = d && u >= 0 && f >= 0 && u < t.width && f < t.height && s[f * t.width + u] === 3 ? 255 : 0, p = (n * t.width + r) * 4 + c;
      i.data[p] !== g && (i.data[p] = g, o = !0);
    }
  }
  return o && (i.texture.needsUpdate = !0), o;
}
class Sc {
  constructor(t, e) {
    S(this, "points");
    S(this, "material");
    S(this, "geo", new h.BufferGeometry());
    S(this, "cap", 0);
    S(this, "staticCount", 0);
    S(this, "next", 0);
    S(this, "pos");
    S(this, "col");
    S(this, "size");
    S(this, "alpha");
    S(this, "vel");
    S(this, "age");
    S(this, "life");
    S(this, "grav");
    S(this, "baseSize");
    S(this, "baseAlpha");
    S(this, "turbulence");
    S(this, "expanding");
    S(this, "shape");
    S(this, "tmp", new h.Color());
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
  emit(t, e, s, o, a, n, r, l, d, c = 7.5, u) {
    const f = Math.max(0, Math.min(1, u?.opacity ?? 1));
    if (f <= 0 || d <= 0 || l <= 0) return;
    const g = this.next;
    this.next = this.next + 1 >= this.cap ? this.staticCount : this.next + 1, this.pos[g * 3] = t, this.pos[g * 3 + 1] = e, this.pos[g * 3 + 2] = s, this.vel[g * 3] = o, this.vel[g * 3 + 1] = a, this.vel[g * 3 + 2] = n, this.tmp.setHex(r), this.col[g * 3] = this.tmp.r, this.col[g * 3 + 1] = this.tmp.g, this.col[g * 3 + 2] = this.tmp.b, this.baseSize[g] = l, this.size[g] = l, this.alpha[g] = f, this.baseAlpha[g] = f, this.turbulence[g] = u?.turbulence ?? 0, this.expanding[g] = u?.sizeCurve === "expand" ? 1 : 0, this.shape[g] = u?.shape === "shard" ? 1 : u?.shape === "spark" ? 2 : u?.shape === "drop" ? 3 : u?.shape === "chip" ? 4 : u?.shape === "splinter" ? 5 : 0, this.age[g] = 0, this.life[g] = d, this.grav[g] = c;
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
const wi = { low: 150, medium: 400, high: 1e3, ultra: 1400 };
function vc(i, t) {
  if (i === "low") return { dustMotes: 0, ashEmbers: 0 };
  const e = i === "ultra" ? 30 : i === "high" ? 24 : 12, s = i === "ultra" ? 34 : i === "high" ? 28 : 14;
  return {
    dustMotes: t ? Math.floor(e * 0.5) : e,
    ashEmbers: t ? Math.floor(s * 0.5) : s
  };
}
const mt = (i) => ({ count: 8, color: 11905688, speed: 1, spread: 1, gravity: 7, size: 0.07, life: 0.5, height: 0.5, rise: 0.8, radius: 0, opacity: 1, turbulence: 0, sizeCurve: "shrink", shape: "soft", ...i }), Pc = {
  impact: { label: "Physical impact", category: "combat", layers: [mt({ speed: 1.5, spread: 0.75, gravity: 8 })] },
  stoneImpact: { label: "Stone chips", category: "combat", layers: [mt({ shape: "chip", size: 0.09, speed: 1.5, spread: 0.55, gravity: 8 })] },
  woodImpact: { label: "Wood splinters", category: "combat", layers: [mt({ shape: "splinter", size: 0.09, speed: 1.5, spread: 0.7, gravity: 8 })] },
  crystalImpact: { label: "Crystal fragments", category: "combat", layers: [mt({ shape: "shard", size: 0.055, speed: 1.5, spread: 0.85, gravity: 8 })] },
  block: { label: "Shield block", category: "combat", layers: [mt({ color: 16767388, count: 7, speed: 2.2, gravity: 9, size: 0.045, life: 0.26, shape: "spark" })] },
  critical: { label: "Critical impact", category: "combat", layers: [mt({ color: 13088929, count: 10, speed: 1.8 }), mt({ color: 15980442, count: 6, speed: 2.8, spread: 0.5, gravity: 6, size: 0.045, life: 0.25, shape: "spark" })] },
  dust: { label: "Dust", category: "environment", layers: [mt({ color: 9076592, count: 6, height: 0.06, radius: 0.12, speed: 0.9, gravity: 1.4, size: 0.09, rise: 0.4 })] },
  fire: { label: "Fire embers and smoke", category: "environment", layers: [mt({ color: 14056504, count: 9, height: 0.15, radius: 0.18, speed: 0.25, gravity: -0.25, size: 0.055, life: 0.9, rise: 0.9 }), mt({ color: 7235680, count: 5, height: 0.4, radius: 0.15, speed: 0.2, gravity: -0.1, size: 0.13, life: 1.1, rise: 0.5, opacity: 0.35, turbulence: 0.14, sizeCurve: "expand" })] },
  water: { label: "Water splash", category: "environment", layers: [mt({ color: 7904155, count: 9, height: 0.05, speed: 0.9, gravity: 4, size: 0.05, life: 0.55, shape: "drop" })] },
  frost: { label: "Frost fragments", category: "magic", layers: [mt({ color: 11060676, speed: 1.3, gravity: 3, size: 0.055, life: 0.65, shape: "shard" })] },
  lightning: { label: "Lightning sparks", category: "magic", layers: [mt({ color: 14210469, count: 12, speed: 2.5, gravity: 1, size: 0.04, life: 0.18, shape: "spark" })] },
  poison: { label: "Poison vapor", category: "magic", layers: [mt({ color: 7832666, count: 8, speed: 0.2, gravity: -0.1, radius: 0.25, size: 0.11, life: 1.1, rise: 0.45, opacity: 0.5, turbulence: 0.12, sizeCurve: "expand" })] },
  arcane: { label: "Arcane motes", category: "magic", layers: [mt({ color: 10063028, speed: 0.4, gravity: -0.2, size: 0.06, life: 0.8, rise: 0.6 })] },
  holy: { label: "Holy motes", category: "magic", layers: [mt({ color: 14141329, speed: 0.25, gravity: -0.2, size: 0.05, life: 0.9, rise: 0.8 })] },
  shadow: { label: "Shadow wisps", category: "magic", layers: [mt({ color: 6642547, speed: 0.25, gravity: -0.2, size: 0.1, life: 1, rise: 0.6, opacity: 0.5, turbulence: 0.14, sizeCurve: "expand" })] },
  // Gameplay events that used the scene's ad-hoc spray/wisp emitters (overhaul brief §9). Parameters match the old calls.
  bleed: { label: "Bleeding", category: "combat", layers: [mt({ count: 6, color: 9379101, speed: 0.9, spread: 1, gravity: 7.5, size: 0.07, life: 0.42, height: 0.5, rise: 1.1, shape: "drop" })] },
  impactSparks: { label: "Metal sparks", category: "combat", layers: [mt({ count: 8, color: 16765562, speed: 2.4, spread: 0.9, gravity: 9, size: 0.05, life: 0.3, height: 0.55, rise: 0.5, shape: "spark" })] },
  impactWisps: { label: "Spectral hit", category: "combat", layers: [mt({ count: 6, color: 10135495, speed: 1.2, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.95, height: 0.5, radius: 0.25, rise: 0.62, opacity: 0.8, sizeCurve: "expand" })] },
  heroDeath: { label: "Hero falls", category: "combat", layers: [mt({ count: 10, color: 8001046, speed: 1.2, spread: 1, gravity: 8, size: 0.08, life: 0.42, height: 0.45, rise: 1, shape: "drop" })] },
  deathFall: { label: "Death: falls away", category: "combat", layers: [mt({ count: 9, color: 9379101, speed: 1.3, spread: 0.8, gravity: 8, size: 0.075, life: 0.42, height: 0.45, rise: 1, shape: "drop" })] },
  deathCrumble: { label: "Death: crumbles", category: "combat", layers: [mt({ count: 10, color: 10129796, speed: 1.2, spread: 1, gravity: 9, size: 0.08, life: 0.42, height: 0.5, rise: 1, shape: "chip" })] },
  deathCollapse: { label: "Death: slumps", category: "combat", layers: [mt({ count: 8, color: 8215100, speed: 1, spread: 1, gravity: 9, size: 0.07, life: 0.42, height: 0.3, rise: 1 })] },
  deathDissolve: { label: "Death: dissolves", category: "magic", layers: [mt({ count: 12, color: 11056336, speed: 1.4, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.95, height: 0.5, radius: 0.25, rise: 0.62, opacity: 0.8, sizeCurve: "expand" })] },
  statusWisps: { label: "Status motes", category: "magic", layers: [mt({ count: 6, color: 13222580, speed: 0.8, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.95, height: 0.5, radius: 0.25, rise: 0.62, opacity: 0.8, sizeCurve: "expand" })] },
  sconceSparks: { label: "Sconce catches", category: "environment", layers: [mt({ count: 8, color: 16761963, speed: 0.7, spread: 1.2, gravity: 3, size: 0.04, life: 0.6, height: 1.08, rise: 1.3, shape: "spark" })] },
  doorDust: { label: "Door frame dust", category: "environment", layers: [mt({ count: 4, color: 9273971, speed: 0.4, spread: 1, gravity: 5, size: 0.05, life: 0.6, height: 1.05, rise: 2 })] },
  // gold catching the light as the lid lifts: a few sparks out of the box, then slow motes that drift and fade
  chestGlint: { label: "Chest glints", category: "environment", layers: [
    mt({ count: 7, color: 15779960, speed: 0.8, spread: 0.55, gravity: 3.2, size: 0.045, life: 0.75, height: 0.3, radius: 0.16, rise: 1, shape: "spark" }),
    mt({ count: 6, color: 15252842, speed: 0.25, spread: 0.6, gravity: -0.15, size: 0.035, life: 1.5, height: 0.33, radius: 0.18, rise: 0.38, opacity: 0.7, turbulence: 0.05, shape: "spark" })
  ] },
  pickupGlint: { label: "Pickup glints", category: "environment", layers: [mt({ count: 5, color: 15129803, speed: 1.4, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.95, height: 0.5, radius: 0.25, rise: 0.62, opacity: 0.8, sizeCurve: "expand", shape: "spark" })] },
  trapSparks: { label: "Trap fires", category: "environment", layers: [mt({ count: 6, color: 13358561, speed: 1.6, spread: 0.6, gravity: 9, size: 0.05, life: 0.42, height: 0.4, rise: 0.8, shape: "spark" })] },
  trapChill: { label: "Chilling trap", category: "environment", layers: [mt({ count: 10, color: 10473702, speed: 1.2, spread: 1, gravity: 3, size: 0.06, life: 0.8, height: 0.3, rise: 0.9, shape: "shard" })] },
  trapFumes: { label: "Trap fumes", category: "environment", layers: [mt({ count: 12, color: 7049018, speed: 0.8, spread: 0.35, gravity: -0.2, size: 0.08, life: 1.1, height: 0.45, radius: 0.25, rise: 0.62, opacity: 0.7, turbulence: 0.12, sizeCurve: "expand" })] },
  trapFlames: { label: "Fire trap", category: "environment", layers: [mt({ count: 10, color: 15764028, speed: 2, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.8, height: 0.45, radius: 0.2, rise: 0.62, opacity: 0.85, sizeCurve: "shrink" })] }
};
function ot(i, t, e) {
  const s = e.random ?? Math.random, o = (u) => Number.isFinite(u) ? Math.max(0, u) : 1, a = o(e.scale), n = o(e.intensity), r = o(e.speedMultiplier), l = o(e.spreadMultiplier), d = o(e.lifeMultiplier), c = o(e.gravityMultiplier);
  for (const u of Pc[t].layers) {
    const f = { opacity: u.opacity, turbulence: u.turbulence * a, sizeCurve: u.sizeCurve, shape: u.shape };
    for (let g = 0; g < Math.min(1e3, Math.round(u.count * n)); g++) {
      const p = s() * Math.PI * 2, y = s() * u.spread * l * u.speed * r * 0.6, b = s() * u.radius * a;
      i.emit(
        e.x + Math.cos(p) * b,
        (e.y ?? 0) + u.height * a,
        e.z + Math.sin(p) * b,
        ((e.dx ?? 0) * u.speed * r + Math.cos(p) * y) * a,
        u.rise * r * (0.75 + s() * 0.5) * a,
        ((e.dz ?? 0) * u.speed * r + Math.sin(p) * y) * a,
        e.color ?? u.color,
        u.size * a * (0.7 + s() * 0.6),
        u.life * d * (0.75 + s() * 0.5),
        u.gravity * c * a,
        f
      );
    }
  }
}
const Qi = {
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
Object.freeze(Object.keys(Qi));
function kc(i) {
  const t = { burning: 0, bleeding: 1, poison: 2, corrosion: 3, paralysis: 4, slow: 5, crippled: 6 };
  return [...new Set(i.filter((s) => s.duration > 0).map((s) => s.kind))].sort((s, o) => (t[s] ?? 10) - (t[o] ?? 10) || (s < o ? -1 : 1)).slice(0, 4).map((s) => ({ kind: s, shape: Qi[s], color: Number.parseInt(Bn[s].color.slice(1), 16) }));
}
const Ic = new Map(Object.keys(Qi).map((i, t) => [i, 2 ** t])), Cc = {
  flame: [[0, 1, -0.7, -0.8, 0.7, -0.8]],
  drop: [[0, 1, -0.65, -0.1, 0, -0.9], [0, 1, 0, -0.9, 0.65, -0.1]],
  diamond: [[0, 1, -0.8, 0, 0, -1], [0, 1, 0, -1, 0.8, 0]],
  bolt: [[-0.3, 1, -0.8, -0.1, 0, -0.1], [0, 0.15, 0.75, 0.15, 0.15, -1]],
  cross: [[-0.23, 1, 0.23, 1, 0.23, -1], [-0.23, 1, 0.23, -1, -0.23, -1], [-0.85, 0.22, 0.85, 0.22, 0.85, -0.22], [-0.85, 0.22, 0.85, -0.22, -0.85, -0.22]],
  ward: [[-0.8, 0.75, 0.8, 0.75, 0, -1]],
  wisp: [[-0.7, -0.8, 0.15, -0.45, 0.7, 0.8], [-0.7, -0.8, 0.7, 0.8, -0.2, 0.45]],
  thorn: [[0, 1, -0.65, -1, 0, -0.35], [0, 1, 0, -0.35, 0.65, -1]]
};
function yi(i, t) {
  let e = 0;
  for (const l of t) l.duration > 0 && (e |= Ic.get(l.kind) ?? 0);
  let s = i.userData.statusMarks;
  if (s && s.userData.membership === e) return;
  const o = kc(t), a = o.map((l) => l.kind).join("|");
  if (!s && !o.length || (s || (s = new h.Mesh(new h.BufferGeometry(), new h.MeshBasicMaterial({ vertexColors: !0, transparent: !0, opacity: 0.8, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0 })), s.renderOrder = 3, s.frustumCulled = !1, i.add(s), i.userData.statusMarks = s), s.visible = o.length > 0, s.userData.membership = e, s.userData.signature === a)) return;
  s.userData.signature = a;
  const n = [], r = [];
  for (let l = 0; l < o.length; l++) {
    const d = l * Math.PI / 2 + Math.PI / 4, c = Math.cos(d) * 0.39, u = Math.sin(d) * 0.39, f = new h.Color(o[l].color);
    for (const g of Cc[o[l].shape]) for (let p = 0; p < 3; p++)
      n.push(c + g[p * 2] * 0.075, 0.72, u + g[p * 2 + 1] * 0.075), r.push(f.r, f.g, f.b);
  }
  s.geometry.dispose(), s.geometry.setAttribute("position", new h.Float32BufferAttribute(n, 3)), s.geometry.setAttribute("color", new h.Float32BufferAttribute(r, 3)), s.geometry.computeBoundingSphere();
}
function dt(i, t, e) {
  return !Number.isInteger(t) || !Number.isInteger(e) || t < 0 || e < 0 || t >= i.width || e >= i.height ? !1 : i.tiles[e * i.width + t]?.visible === !0;
}
function ns(i, t, e, s) {
  if (!Number.isFinite(t) || !Number.isFinite(e) || !Number.isFinite(s) || s < 0 || s > Math.max(i.width, i.height)) return !1;
  const o = Math.ceil(t - s - 0.5), a = Math.floor(t + s + 0.5), n = Math.ceil(e - s - 0.5), r = Math.floor(e + s + 0.5);
  for (let l = n; l <= r; l++) for (let d = o; d <= a; d++) {
    const c = Math.max(0, Math.abs(t - d) - 0.5), u = Math.max(0, Math.abs(e - l) - 0.5);
    if (c * c + u * u <= s * s && !dt(i, d, l)) return !1;
  }
  return !0;
}
function Ue(i, t, e, s, o) {
  const [a, n, r, l] = [t, e, s, o].map(Math.round);
  return !dt(i, a, n) || !dt(i, r, l) ? !1 : Ka(a, n, r, l).every(({ x: d, y: c }) => dt(i, d, c));
}
function Tc(i, t) {
  switch (t.type) {
    case "projectile":
    case "zap_fx":
    case "barrel_rolled":
      return Ue(i, t.fromX, t.fromY, t.toX, t.toY);
    case "lightning_arc":
      return t.points.every((e, s) => dt(i, e.x, e.y) && (s === 0 || Ue(i, t.points[s - 1].x, t.points[s - 1].y, e.x, e.y)));
    case "attack":
    case "kick":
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
      return dt(i, t.x, t.y);
    case "region_fx":
      return t.kind === "gate_down" || t.kind === "gate_broken" || t.kind === "watcher" || dt(i, t.x, t.y);
    case "psyche":
      return t.cue === "silhouette" || t.cue === "shadow" ? dt(i, t.x, t.y) : !0;
    default:
      return !0;
  }
}
function _c(i, t) {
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
const sa = { lights: 16761963, exit: 8176872, chest: 13936428 };
function Ac(i, t, e, s, o, a) {
  const n = new h.Group(), r = new h.MeshStandardMaterial({ color: 7037529, roughness: 0.9 }), l = new h.MeshStandardMaterial({ color: 3817286, metalness: 0.7, roughness: 0.42 }), d = new h.MeshStandardMaterial({
    color: sa[i],
    emissive: sa[i],
    emissiveIntensity: e ? 1.4 : s ? 0.35 : 0.03,
    roughness: 0.25
  }), c = (f, g, p, y, b, v = 0) => {
    const M = new h.Mesh(f, g);
    M.position.set(p, y, b), v && (M.rotation.x = v), M.castShadow = !0, M.receiveShadow = !0, n.add(M);
  };
  c(new h.BoxGeometry(0.5, 0.72, 0.06), r, 0, 0.72, 0.03), c(new h.CylinderGeometry(0.16, 0.18, 0.06, 20), l, 0, 0.8, 0.08, Math.PI / 2), c(new h.SphereGeometry(0.105, 18, 12), d, 0, 0.8, 0.09);
  for (const f of [0.42, 1.02]) for (const g of [-0.2, 0.2]) c(new h.CylinderGeometry(0.022, 0.022, 0.03, 8), l, g, f, 0.07, Math.PI / 2);
  for (let f = 0; f < t; f++) c(new h.BoxGeometry(0.06, 0.1, 0.03), d, (f - (t - 1) / 2) * 0.1, 0.52, 0.075);
  i === "chest" && (c(new h.BoxGeometry(0.36, 0.24, 0.16), l, 0, 0.2, 0.09), e ? c(new h.BoxGeometry(0.32, 0.02, 0.18), r, 0, 0.09, 0.25) : c(new h.BoxGeometry(0.05, 0.07, 0.02), d, 0, 0.2, 0.18)), n.rotation.y = Math.atan2(o, a), n.position.set(o * 0.5, 0, a * 0.5);
  const u = new h.Group();
  return u.add(n), u;
}
const zc = 6, js = 0.17, ke = () => ({
  light: Et("cover_stone", "stone", 9079430, { roughness: 0.92 }),
  dark: Et("cover_stone_dark", "stone", 5987680, { roughness: 0.96 })
}), yn = () => Et("cover_iron", "metal", 4936284, { metalness: 0.7, roughness: 0.46 }), Zi = () => ct("cover_moss", () => new h.MeshStandardMaterial({ color: 4874036, roughness: 1 }));
function pe(i) {
  return (t) => {
    const e = Math.sin((i + 1) * 12.9898 + t * 78.233) * 43758.5453;
    return e - Math.floor(e);
  };
}
function De(i, t, e, s) {
  const o = pe(t), a = Math.floor(o(97) * zc), n = tn(`cover:${i}:${a}`, () => e(a));
  if (s) {
    const r = ke();
    n.traverse((l) => {
      const d = l;
      d.material === r.light ? d.material = s.light : d.material === r.dark && (d.material = s.dark);
    });
  }
  return n.rotation.y = Math.floor(o(98) * 4) * (Math.PI / 2), n;
}
function Dc(i = 0, t = !1) {
  const e = De(t ? "crate:mimic" : "crate", i, (s) => Rc(s, t));
  return e.rotation.y += (pe(i)(99) - 0.5) * 0.24, e;
}
function Rc(i, t) {
  const e = new h.Group(), s = pe(i), o = Et("crate_wood", "wood", 8876111, { roughness: 0.9 }), a = Et("crate_wood_pale", "wood", 10521190, { roughness: 0.88 }), n = Et("crate_wood_dark", "wood", 5719343, { roughness: 0.93 }), r = ct("crate_gap", () => new h.MeshStandardMaterial({ color: 1380363, roughness: 1 })), l = yn(), d = 0.7, c = 0.62, u = d / 2;
  e.add(P(new h.BoxGeometry(d - 0.07, c - 0.06, d - 0.07), r, [0, c / 2 + 0.02, 0]));
  for (let f = 0; f < 4; f++) {
    const g = f * Math.PI / 2, p = (b, v, M, C, z, L = 0) => {
      e.add(P(b, v, [Math.cos(g) * M + Math.sin(g) * z, C, -Math.sin(g) * M + Math.cos(g) * z], [0, g, L]));
    };
    for (let b = 0; b < 4; b++) {
      const v = f * 4 + b, M = 0.112 + s(v) * 0.012;
      p(new W(d - 0.08, M, 0.03), s(v + 20) > 0.6 ? a : o, 0, 0.12 + b * 0.132, u - 0.03, (s(v + 40) - 0.5) * 0.02);
    }
    for (const b of [0.075, c - 0.035]) p(new W(d - 0.1, 0.075, 0.035), n, 0, b, u - 8e-3);
    const y = Math.atan2(c - 0.22, d - 0.2) * (f % 2 ? 1 : -1);
    p(new W(Math.hypot(c - 0.22, d - 0.2), 0.07, 0.024), n, 0, c / 2 + 0.02, u - 4e-3, y);
    for (const b of [-1, 1]) p(new K(0.013, 8, 6), l, b * 0.21, c / 2 + 0.02 + b * Math.tan(y) * 0.21, u + 9e-3);
    p(new W(0.085, c + 0.01, 0.085), n, u - 0.03, c / 2 + 0.01, u - 0.03);
    for (const b of [0.075, c - 0.05]) p(new W(0.1, 0.1, 0.1), l, u - 0.03, b, u - 0.03);
  }
  for (let f = 0; f < 5; f++)
    e.add(P(new W(0.142, 0.035, d + 0.02), s(f + 60) > 0.5 ? a : o, [(f - 2) * 0.146, c + 0.032 + s(f + 70) * 6e-3, 0], [0, (s(f + 80) - 0.5) * 0.03, 0]));
  for (const f of [-0.22, 0.22]) {
    e.add(P(new W(d, 0.026, 0.08), n, [0, c + 0.06, f]));
    for (let g = 0; g < 5; g++) e.add(P(new K(0.012, 8, 6), l, [(g - 2) * 0.146, c + 0.074, f]));
  }
  if (t) {
    const f = ct("crate_mimic_seam", () => new h.MeshStandardMaterial({ color: 6033167, emissive: 10425878, emissiveIntensity: 0.75, roughness: 0.4 }));
    e.add(P(new h.BoxGeometry(d - 0.02, 0.014, d - 0.02), f, [0, c + 0.01, 0]));
  }
  return Wt(e), e;
}
function Gc(i = 0, t = ke()) {
  return De("pillar", i, Fc, t);
}
function Fc(i) {
  const t = new h.Group(), e = ke(), s = pe(i);
  t.add(P(new W(0.74, 0.1, 0.74), e.dark, [0, 0.05, 0])), t.add(P(new W(0.64, 0.07, 0.64), e.light, [0, 0.135, 0])), t.add(P(new ht(0.245, 0.04, 8, 24), e.light, [0, 0.2, 0], [Math.PI / 2, 0, 0]));
  const o = new h.CylinderGeometry(0.215, 0.245, 0.74, 48, 4), a = o.attributes.position;
  for (let n = 0; n < a.count; n++) {
    const r = a.getX(n), l = a.getZ(n), d = 1 - 0.05 * (1 + Math.cos(Math.atan2(l, r) * 12));
    a.setX(n, r * d), a.setZ(n, l * d);
  }
  o.computeVertexNormals(), t.add(P(o, e.light, [0, 0.57, 0])), t.add(P(new Z(0.226, 0.23, 0.018, 24), e.dark, [0, 0.5 + s(1) * 0.12, 0])), t.add(P(new ht(0.215, 0.026, 8, 24), e.dark, [0, 0.93, 0], [Math.PI / 2, 0, 0])), t.add(P(Ot([[0.2, 0], [0.22, 0.03], [0.29, 0.08], [0.3, 0.1], [0, 0.1]], 24), e.light, [0, 0.935, 0])), t.add(P(new W(0.64, 0.085, 0.64), e.light, [0, 1.075, 0], [0, (s(2) - 0.5) * 0.06, 0]));
  for (let n = 0; n < 4; n++) {
    const r = s(n + 10) * Math.PI * 2, l = 0.36 + s(n + 20) * 0.08;
    t.add(P(new h.DodecahedronGeometry(0.03 + s(n + 30) * 0.035, 0), n % 2 ? e.dark : e.light, [Math.cos(r) * l, 0.025, Math.sin(r) * l], [r, r * 2, 0]));
  }
  return Wt(t), t;
}
const Lc = 0.56;
function Bc(i = 0) {
  return De("brazier", i, Ec);
}
function Ec(i) {
  const t = new h.Group(), e = pe(i), s = yn(), o = ct("brazier_coal", () => new h.MeshStandardMaterial({ color: 1840402, roughness: 1 })), a = ct("brazier_hot", () => new h.MeshStandardMaterial({ color: 14239759, emissive: 16081679, emissiveIntensity: 1.3, roughness: 0.8 }));
  t.add(P(Ot([[0, 0], [0.1, 0.01], [0.2, 0.06], [0.27, 0.15], [0.29, 0.2], [0.265, 0.2], [0.24, 0.14], [0, 0.1]], 28), s, [0, 0.36, 0])), t.add(P(new ht(0.28, 0.018, 8, 28), s, [0, 0.56, 0], [Math.PI / 2, 0, 0]));
  for (let n = 0; n < 3; n++) {
    const r = n / 3 * Math.PI * 2 + 0.4, l = (d, c) => [Math.cos(r) * d, c, Math.sin(r) * d];
    t.add(at(s, l(0.3, 0.02), l(0.15, 0.26), 0.02, 0.022)), t.add(at(s, l(0.15, 0.26), l(0.27, 0.5), 0.022, 0.018)), t.add(P(new K(0.034, 12, 8), s, l(0.3, 0.03))), t.add(P(new K(0.028, 12, 8), s, l(0.292, 0.58)));
  }
  t.add(P(new ht(0.17, 0.013, 8, 24), s, [0, 0.24, 0], [Math.PI / 2, 0, 0]));
  for (let n = 0; n < 16; n++) {
    const r = n * 2.4, l = 0.055 * Math.sqrt(n), d = 0.045 + e(n) * 0.02;
    t.add(P(new h.DodecahedronGeometry(d, 0), n % 3 === 0 ? o : a, [Math.cos(r) * l, 0.575 - l * 0.22, Math.sin(r) * l], [r, n, 0]));
  }
  return Wt(t), t;
}
function Oc(i = ke()) {
  const t = new h.Group(), e = Et("mirror_bronze", "metal", 9728058, { metalness: 0.76, roughness: 0.36 }), s = ct("mirror_glass", () => new h.MeshStandardMaterial({
    color: 13622760,
    metalness: 0.9,
    roughness: 0.1,
    emissive: 8246268,
    emissiveIntensity: 0.14
  }));
  t.add(P(new W(0.68, 0.1, 0.68), i.dark, [0, 0.05, 0])), t.add(P(new h.CylinderGeometry(0.29, 0.33, 0.08, 8), i.light, [0, 0.14, 0], [0, Math.PI / 8, 0]));
  const o = new h.CylinderGeometry(0.235, 0.235, 0.84, 8, 1).toNonIndexed();
  o.computeVertexNormals(), t.add(P(o, s, [0, 0.6, 0], [0, Math.PI / 8, 0]));
  for (let a = 0; a < 8; a++) {
    const n = (a + 0.5) / 8 * Math.PI * 2;
    t.add(P(new W(0.034, 0.86, 0.034), e, [Math.cos(n) * 0.237, 0.6, Math.sin(n) * 0.237], [0, -n, 0]));
  }
  for (const a of [0.2, 0.6, 1.02]) {
    const n = a === 0.6 ? 0.245 : 0.27;
    t.add(P(new h.CylinderGeometry(n, n, a === 0.6 ? 0.03 : 0.055, 8), e, [0, a, 0], [0, Math.PI / 8, 0]));
  }
  return t.add(P(Ot([[0.24, 0], [0.2, 0.05], [0.07, 0.1], [0.05, 0.13], [0, 0.13]], 24), e, [0, 1.045, 0])), t.add(P(new K(0.055, 14, 10), s, [0, 1.21, 0])), Wt(t), t;
}
function Wc(i = 0, t = ke()) {
  return De("ledge", i, Vc, t);
}
function Vc(i) {
  const t = new h.Group(), e = ke(), s = pe(i), o = 0.055;
  for (const l of [-0.24, 0.24]) {
    const d = (l < 0 ? -0.12 : 0.14) + (s(l < 0 ? 1 : 2) - 0.5) * 0.12;
    for (const [c, u] of [[-0.46, d - 8e-3], [d + 8e-3, 0.46]])
      t.add(P(new W(u - c, js - o, 0.44), e.dark, [(c + u) / 2, (js - o) / 2, l]));
  }
  const a = new h.Group(), n = (s(3) - 0.5) * 0.2, r = (l, d, c, u, f) => {
    const g = s(f + 10) * 0.01;
    a.add(P(
      new W(d - l - 0.014, o, u - c - 0.014),
      s(f + 20) > 0.7 ? e.dark : e.light,
      [(l + d) / 2, js - o / 2 - g, (c + u) / 2],
      [(s(f + 30) - 0.5) * 0.014, 0, (s(f + 40) - 0.5) * 0.014]
    ));
  };
  r(-0.485, 0.485, -0.485, -0.02, 0), r(-0.485, n, -0.02, 0.485, 1), r(n, 0.485, -0.02, 0.485, 2), Wt(a), a.rotation.y = Math.floor(s(4) * 4) * (Math.PI / 2), t.add(a);
  for (let l = 0; l < 6; l++) {
    const d = s(l + 50) * Math.PI * 2, c = 0.47 / Math.max(Math.abs(Math.cos(d)), Math.abs(Math.sin(d))), u = [Math.cos(d) * c, 0.02, Math.sin(d) * c];
    l < 3 ? t.add(P(new h.DodecahedronGeometry(0.026 + s(l + 60) * 0.022, 0), e.light, u, [d, l, 0])) : t.add(P(new K(0.07 + s(l + 60) * 0.03, 10, 6), Zi(), u, [0, d, 0], [1.2, 0.35, 0.9]));
  }
  return Wt(t), t;
}
function $c(i = 0, t = ke()) {
  return De("basin", i, Nc, t);
}
function Nc(i) {
  const t = new h.Group(), e = ke(), s = pe(i), o = ct("basin_water", () => new h.MeshStandardMaterial({ color: 1785161, roughness: 0.12, metalness: 0.25 })), a = ct("basin_deep", () => new h.MeshBasicMaterial({ color: 330511, transparent: !0, opacity: 0.55, depthWrite: !1 }));
  t.add(P(new h.CircleGeometry(0.37, 32), o, [0, 0.014, 0], [-Math.PI / 2, 0, 0])), t.add(P(new h.CircleGeometry(0.23, 28), a, [0, 0.018, 0], [-Math.PI / 2, 0, 0]));
  const n = 11;
  for (let r = 0; r < n; r++) {
    const l = r / n * Math.PI * 2, d = 0.21 + s(r) * 0.025;
    t.add(P(new W(d, 0.05 + s(r + 20) * 0.014, 0.1), s(r + 40) > 0.65 ? e.dark : e.light, [Math.sin(l) * 0.405, 0.022, Math.cos(l) * 0.405], [0, l + (s(r + 60) - 0.5) * 0.08, 0]));
  }
  for (let r = 0; r < 3; r++) {
    const l = s(r + 80) * Math.PI * 2;
    t.add(P(new K(0.05, 10, 6), Zi(), [Math.cos(l) * 0.4, 0.045, Math.sin(l) * 0.4], [0, l, 0], [1.4, 0.35, 0.9]));
  }
  return Wt(t), t;
}
function Uc(i, t, e, s, o, a, n, r) {
  const l = s + Math.cos(r) * a * 0.18, d = o + Math.sin(r) * a * 0.18;
  i.add(at(e, [s, 0, o], [l, a, d], n * 0.3, n * 0.2, 8));
  const c = [Math.sin(r) * 0.22, 0, -Math.cos(r) * 0.22];
  i.add(P(Ot([[n * 0.2, 0], [n * 0.92, -n * 0.1], [n, 0], [n * 0.88, n * 0.32], [n * 0.5, n * 0.6], [0, n * 0.7]], 16), t, [l, a, d], c));
}
function Hc(i = 0) {
  return De("fungus", i, jc);
}
function jc(i) {
  const t = new h.Group(), e = pe(i), s = ct("fungus_cap", () => new h.MeshStandardMaterial({ color: 3844541, emissive: 2282478, emissiveIntensity: 0.62, roughness: 0.5 })), o = ct("fungus_stem", () => new h.MeshStandardMaterial({ color: 11127238, emissive: 1400437, emissiveIntensity: 0.4, roughness: 0.8 }));
  for (let a = 0; a < 7; a++) {
    const n = a * 2.4 + i, r = 0.075 * Math.sqrt(a);
    Uc(t, s, o, Math.cos(n) * r, Math.sin(n) * r, 0.24 - a * 0.024 + e(a) * 0.05, 0.085 - a * 6e-3 + e(a + 9) * 0.015, n);
  }
  for (let a = 0; a < 3; a++) t.add(P(new K(0.09, 10, 6), Zi(), [Math.cos(a * 2.1 + i) * 0.12, 8e-3, Math.sin(a * 2.1 + i) * 0.12], void 0, [1.3, 0.3, 1]));
  return Wt(t), t;
}
function Xc(i = 0) {
  return De("puff", i, Yc);
}
function Yc(i) {
  const t = new h.Group(), e = pe(i), s = ct("puff_sac", () => new h.MeshStandardMaterial({ color: 14271626, emissive: 12158232, emissiveIntensity: 0.26, roughness: 0.75 })), o = ct("puff_wart", () => new h.MeshStandardMaterial({ color: 9399092, roughness: 0.9 })), a = ct("puff_vent", () => new h.MeshStandardMaterial({ color: 3088656, roughness: 1 })), n = [[0, 0, 0.17], [0.2, 0.09, 0.105], [-0.14, 0.17, 0.09], [0.04, -0.2, 0.075]];
  for (const [r, [l, d, c]] of n.entries()) {
    const u = c * (0.92 + e(r) * 0.16);
    t.add(P(Ot([[0, 0], [u * 0.45, 0], [u * 0.6, u * 0.25], [u, u * 0.85], [u * 0.9, u * 1.35], [u * 0.5, u * 1.7], [u * 0.2, u * 1.76]], 20), s, [l, 0, d])), t.add(P(new Z(u * 0.24, u * 0.2, u * 0.1, 12), a, [l, u * 1.75, d]));
    const f = c > 0.1 ? 9 : 5;
    for (let g = 0; g < f; g++) {
      const p = g / f * Math.PI * 2 + r, y = g % 2 ? 1.3 : 0.95, b = u * (g % 2 ? 0.9 : 0.98);
      t.add(P(new K(u * 0.12, 8, 6), o, [l + Math.cos(p) * b, u * y, d + Math.sin(p) * b]));
    }
  }
  return Wt(t), t;
}
const Kc = -0.44, ia = Math.PI * 0.48, Mi = 3, Ts = 1.02, rs = 0.86;
function qc(i, t) {
  const e = new Se(), s = t ? 0.33 : 0.29;
  for (const o of [-1, 1]) {
    e.add(yt(0.18, 0.13, s + 0.05, 0.02, 1, o + 2), [o * 0.455, 0.065, 0]);
    let a = 0.13;
    const n = [0.3 + i(o + 3) * 0.05, 0.3 + i(o + 7) * 0.05];
    [n[0], n[1], 0.93 - n[0] - n[1]].forEach((l, d) => {
      e.add(yt(0.13 + d % 2 * 0.018, l - 8e-3, s - (d % 2 ? 0 : 0.02), 0.016, 1, d + o * 5 + 9), [o * (0.47 - d % 2 * 4e-3), a + l / 2, 0]), a += l;
    });
  }
  e.add(new h.BoxGeometry(1.02, 0.13, s - 0.05), [0, 1.135, 0]);
  for (const o of [-2, -1, 1, 2])
    e.add(yt(0.205, 0.18, s, 0.016, 0.9, o + 20), [o * 0.205 + Math.sign(o) * 0.012, 1.145 + i(o + 30) * 6e-3, 0], [0, 0, -o * 0.055]);
  return e.add(yt(0.17, 0.25, s + 0.05, 0.02, 0.76, 31), [0, 1.165, 0]), e.done();
}
function Qc(i, t) {
  const e = Pe(t * 17 + (i === "boss" ? 5 : i === "locked" ? 11 : 0)), s = i === "boss", o = new Se(), a = new Se(), n = Ts / 2 + 0.02, r = 0.44;
  o.add(new h.BoxGeometry(rs - 0.02, Ts - 0.03, 0.03), [r, n, 0]);
  const l = Array.from({ length: 5 }, (b, v) => 1 + (e(v) - 0.5) * 0.36), d = l.reduce((b, v) => b + v, 0);
  let c = r - rs / 2;
  l.forEach((b, v) => {
    const M = b / d * rs, C = e(v + 10) * 0.022;
    o.add(yt(M - 8e-3, Ts - C, 0.074 + e(v + 20) * 0.012, 0.012, 1, v * 3 + t), [c + M / 2, n + C / 2, 0]), c += M;
  });
  for (const b of [0.16, 0.9]) o.add(yt(rs - 0.05, 0.085, 0.118, 0.012, 1, b * 10), [r, b, 0], [0, 0, (e(b * 50) - 0.5) * 0.012]);
  const u = 0.58, f = rs - 0.16;
  o.add(yt(Math.hypot(u, f), 0.07, 0.106, 0.012, 1, 40), [r, 0.53, 0], [0, 0, Math.atan2(u, f)]);
  const g = s ? [0.27, 0.53, 0.79] : [0.29, 0.77], p = s ? 0.085 : 0.06;
  for (const b of g) {
    a.add(yt(0.68, p, 0.132, 8e-3), [0.36, b, 0]), a.add(yt(p * 0.95, p * 0.95, 0.13, 8e-3), [0.71, b, 0], [0, 0, Math.PI / 4]), a.add(new h.CylinderGeometry(0.026, 0.026, p + 0.05, 6), [0, b, 0.04]);
    for (const v of [0.14, 0.38, 0.62])
      for (const M of [-1, 1]) a.add(new h.ConeGeometry(0.021, 0.018, 4), [v, b, M * 0.073], [M * Math.PI / 2, 0, 0]);
  }
  if (a.add(yt(0.085, 0.16, 0.128, 0.01), [0.77, 0.53, 0]), i === "wood") for (const b of [-1, 1]) a.add(new h.TorusGeometry(0.044, 0.01, 5, 10), [0.77, 0.5, b * 0.078], [b * -0.16, 0, 0]);
  let y = null;
  if (i === "locked") {
    a.add(yt(0.84, 0.07, 0.17, 0.01), [r, 0.53, 0]);
    for (const b of [-1, 1]) a.add(new h.TorusGeometry(0.05, 0.013, 5, 6, Math.PI), [r, 0.55, b * 0.105]);
    y = new Se(), y.add(yt(0.165, 0.15, 0.26, 0.022), [r, 0.475, 0]);
    for (const b of [-1, 1]) a.add(new h.BoxGeometry(0.034, 0.062, 0.012), [r, 0.468, b * 0.132]);
  } else if (s) {
    a.add(yt(0.07, Ts - 0.06, 0.126, 0.01), [r, n, 0]), y = new Se();
    for (const b of [-1, 1])
      a.add(new h.CylinderGeometry(0.18, 0.2, 0.03, 8), [r, 0.53, b * 0.078], [b * Math.PI / 2, 0, 0]), y.add(new h.OctahedronGeometry(0.115, 0).scale(1, 1.3, 0.4), [r, 0.53, b * 0.1]);
  }
  return { frame: qc(e, s), wood: o.done(), iron: a.done(), lock: y?.done() ?? null };
}
const oa = /* @__PURE__ */ new Map();
function Zc(i, t) {
  const e = Pe(t * 23 + 3), s = new Se();
  for (const o of [-1, 1]) {
    const a = o * 0.145;
    if (i === "sewers") {
      for (let n = 0; n < 5; n++) s.add(new h.ConeGeometry(0.035 + e(n) * 0.02, 0.1 + e(n + 9) * 0.12, 5, 1, !0), [-0.42 + n * 0.2 + e(n + 4) * 0.06, 1.05, a], [Math.PI, 0, 0]);
      for (const n of [-1, 1]) s.add(new h.IcosahedronGeometry(0.08, 0).scale(1, 0.6, 0.6), [n * 0.45, 0.13, o * 0.165]);
    } else if (i === "prison") {
      for (const n of [-1, 1]) for (const r of [0.36, 0.82]) s.add(new h.BoxGeometry(0.15, 0.045, 0.03), [n * 0.465, r, o * 0.15]);
      for (let n = 0; n < 2; n++) s.add(new h.TorusGeometry(0.034, 0.01, 3, 4), [0.465, 0.77 - n * 0.055, o * 0.175], [0, n % 2 ? Math.PI / 2 : 0, 0]);
    } else if (i === "caves")
      [[-0.47, 0.2, 0], [0.46, 0.9, 0], [0.3, 1.2, 0]].forEach(([r, l], d) => {
        for (let c = -1; c <= 1; c++) s.add(new h.OctahedronGeometry(0.035, 0).scale(0.8, 2.1 - Math.abs(c) * 0.7 + e(d * 3 + c + 5) * 0.4, 0.8), [r + c * 0.035, l + 0.03, o * 0.15], [o * 0.5, 0, -c * 0.45]);
      });
    else if (i === "metropolis") {
      for (const n of [-1, 1]) for (const r of [0.17, 0.98]) s.add(new h.BoxGeometry(0.17, 0.04, 0.03), [n * 0.465, r, o * 0.15]);
      s.add(new h.OctahedronGeometry(0.06, 0).scale(1, 1.2, 0.4), [0, 1.175, o * 0.175]);
    } else
      [[-0.47, 0.3, 0.3], [-0.45, 0.42, -0.5], [0.47, 0.62, -0.25], [0.45, 0.75, 0.55], [0.2, 1.15, 0.9]].forEach(([r, l, d], c) => s.add(new h.OctahedronGeometry(0.05, 0).scale(0.2, 1.5 + e(c) * 0.5, 0.2), [r, l, o * 0.146], [0, 0, d]));
  }
  return s.done();
}
const aa = /* @__PURE__ */ new Map(), Jc = (i) => ct(`door_dressing_${i}`, () => i === "sewers" ? new h.MeshStandardMaterial({ color: 5073717, roughness: 1 }) : i === "prison" ? new h.MeshStandardMaterial({ color: 9062954, roughness: 0.85, metalness: 0.3 }) : i === "caves" ? new h.MeshStandardMaterial({ color: 9141232, emissive: 5981656, emissiveIntensity: 0.55, roughness: 0.25 }) : i === "metropolis" ? new h.MeshStandardMaterial({ color: 14199103, roughness: 0.35, metalness: 0.6, emissive: 7031312, emissiveIntensity: 0.25 }) : new h.MeshStandardMaterial({ color: 16742954, emissive: 16730640, emissiveIntensity: 1.2, roughness: 0.6 }));
function td(i, t = 0, e, s) {
  const o = (Math.floor(t) % Mi + Mi) % Mi, a = `${i}${o}`;
  let n = oa.get(a);
  n || oa.set(a, n = Qc(i, o));
  const r = i === "boss", l = r ? Et("door_wood_boss", "wood", 7034188, { roughness: 0.78, emissive: 2364948, emissiveIntensity: 0.26 }) : i === "locked" ? Et("door_wood_locked", "wood", 9662024, { roughness: 0.8, emissive: 2234126, emissiveIntensity: 0.22 }) : Et("door_wood", "wood", 11043416, { roughness: 0.8, emissive: 2497040, emissiveIntensity: 0.24 }), d = Et("door_iron", "metal", 7699850, { metalness: 0.52, roughness: 0.44, emissive: 1777704, emissiveIntensity: 0.22 }), c = new h.Group();
  if (c.add(new h.Mesh(n.frame, e ?? Et("door_stone", "stone", 10462120, { roughness: 0.85, emissive: 1580066, emissiveIntensity: 0.2 }))), s) {
    const f = `${s}${o}`;
    let g = aa.get(f);
    g || aa.set(f, g = Zc(s, o)), c.add(new h.Mesh(g, Jc(s)));
  }
  const u = new h.Group();
  if (u.position.x = Kc, u.add(new h.Mesh(n.wood, l), new h.Mesh(n.iron, d)), n.lock) {
    const f = r ? ct("door_seal", () => new h.MeshStandardMaterial({ color: 16281969, emissive: 14427686, emissiveIntensity: 1.1, roughness: 0.3 })) : ct("door_brass", () => new h.MeshStandardMaterial({ color: 14724424, emissive: 11817737, emissiveIntensity: 0.4, metalness: 0.55, roughness: 0.36 }));
    u.add(new h.Mesh(n.lock, f));
  }
  return c.add(u), { root: c, hinge: u };
}
function ed() {
  const i = new Se();
  i.add(new h.BoxGeometry(0.32, 0.46, 0.03), [0, 0.01, 0.02]).tint(0, 1316634);
  let t = i.count;
  for (const s of [-1, 1])
    i.add(yt(0.075, 0.23, 0.115, 0.012), [s * 0.192, -0.125, 0]), i.add(yt(0.085, 0.2, 0.115, 0.012), [s * 0.19, 0.095, 0]), i.add(yt(0.1, 0.15, 0.115, 0.012), [s * 0.142, 0.235, 0], [0, 0, s * 0.72]);
  i.add(yt(0.11, 0.13, 0.135, 0.014, 0.8), [0, 0.285, 0]), i.add(yt(0.5, 0.075, 0.17, 0.014), [0, -0.265, 0.02]), i.tint(t, 9278102), t = i.count, i.add(new h.CylinderGeometry(0.022, 0.026, 0.11, 7), [0.06, -0.175, 0.07]), i.add(new h.CylinderGeometry(0.03, 0.05, 0.018, 7), [0.06, -0.222, 0.06]), i.tint(t, 12168588);
  const e = i.done();
  return e.userData.shared = !1, e;
}
function H(i, t, e = 0.85, s = 0, o = {}) {
  return ct(`npc_${i}`, () => en(new h.MeshStandardMaterial({ color: t, roughness: e, metalness: s, ...o }), 11056320, 0.26));
}
function Ft(i, t, e = 1.6) {
  return ct(`npc_glow_${i}`, () => {
    const s = new h.MeshStandardMaterial({ color: t, emissive: t, emissiveIntensity: e, roughness: 0.4 });
    return s.userData.noAo = !0, s;
  });
}
function Jt(i) {
  const t = new h.Group(), e = i.h ?? 0.62, s = i.w ?? 0.15, o = i.hem ?? 0.22, a = i.hunch ?? 0, n = i.sleeve ?? i.coat;
  t.add(
    P(
      ys(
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
  ), t.add(P(new K(s * 0.98, 16, 10), i.coat, [0, e - 0.03, -a * 0.2], void 0, [1.05, 0.45, 0.78]));
  const r = e + 0.14;
  t.add(P(new K(0.092, 16, 12), i.skin, [0, r, a], void 0, [0.92, 1.05, 0.96]));
  const l = [s + 0.01, e - 0.04, 0], d = i.raiseR ? [s + 0.07, e - 0.14, 0.1] : [s + 0.04, e - 0.22, 0.05], c = i.raiseR ? [s + 0.08, e - 0.08, 0.2] : [s + 0.02, e - 0.34, 0.15], u = [-s - 0.01, e - 0.04, 0], f = [-s - 0.04, e - 0.22, 0.05], g = [-s - 0.02, e - 0.34, 0.15];
  return t.add(at(n, l, d, 0.048, 0.042), at(n, d, c, 0.042, 0.05)), t.add(at(n, u, f, 0.048, 0.042), at(n, f, g, 0.042, 0.05)), t.add(P(new K(0.034, 10, 8), i.skin, c), P(new K(0.034, 10, 8), i.skin, g)), { body: t, headY: r, handR: c, handL: g };
}
function Re(i, t, e, s, o = 0.034, a = 0.012) {
  i.add(P(new K(a, 8, 6), s, [o, t, e]), P(new K(a, 8, 6), s, [-o, t, e]));
}
function na(i, t, e, s = 8e-3) {
  return at(i, t, e, s, s * 0.4, 5);
}
function Lt(i, t, e = [], s = 0.62) {
  const o = new h.Group();
  return o.name = `npc:${i}`, o.add(sn(s)), Wt(t.body, e), o.add(t.body), o.userData.idle = !0, Ut(o);
}
function Ji(i, t) {
  i.userData.glow = t, i.userData.glowBaseScale = t.scale.clone();
}
function sd(i, t) {
  const e = i.userData.glow, s = i.userData.glowBaseScale;
  e && s && e.scale.copy(s).multiplyScalar(t);
}
function Mn() {
  const i = H("drowned_coat", 2502703, 0.62), t = H("drowned_skin", 8227974, 0.55), e = Jt({ coat: i, skin: t, h: 0.6, w: 0.14, hem: 0.2, hunch: 0.05, raiseR: !0, folds: 6 }), s = e.body, o = e.headY, a = H("drowned_hat", 1711902, 0.55);
  s.add(P(Ot([[0.2, -0.02], [0.17, 0], [0.1, 0.012], [0.085, 0.02]], 22), a, [0, o + 0.07, 0.05], [0.12, 0, 0])), s.add(P(Ot([[0.085, 0], [0.08, 0.07], [0.06, 0.1], [1e-3, 0.105]], 18), a, [0, o + 0.08, 0.04], [0.12, 0, 0])), Re(s, o + 0, 0.13, Ft("drowned_eye", 10477768, 1.3), 0.03, 0.01);
  const n = H("drowned_weed", 3099184, 0.7);
  for (let p = 0; p < 7; p++) {
    const y = -1.2 + p * 0.4, b = Math.sin(y) * 0.18, v = Math.cos(y) * 0.18 + 0.04;
    s.add(na(n, [b, o + 0.06, v], [b * 1.05, o - 0.08 - p % 3 * 0.05, v * 1.04]));
  }
  for (let p = 0; p < 5; p++) {
    const y = -0.14 + p * 0.07;
    s.add(na(n, [y, 0.56, -0.06 - Math.abs(y) * 0.3], [y * 1.1, 0.36 - p % 2 * 0.08, -0.1]));
  }
  s.add(P(new ht(0.15, 0.014, 6, 24), H("drowned_rope", 5917236, 0.95), [0, 0.32, 0], [Math.PI / 2, 0, 0], [1, 0.88, 1]));
  const r = H("drowned_pole", 3812642, 0.9), [l, , d] = e.handR;
  s.add(at(r, [l, 0.02, d], [l, 1.18, d], 0.017, 0.013));
  const c = H("drowned_iron", 3947062, 0.5, 0.65);
  s.add(P(new ht(0.06, 9e-3, 6, 14, Math.PI * 1.2), c, [l + 0.055, 1.17, d], [0, 0, Math.PI * 0.85]));
  const u = new h.Group();
  u.position.set(l + 0.11, 1, d);
  for (const p of Ui(c, [0, 0.17, 0], [0, 0.08, 0], 0.012, 3e-3)) u.add(p);
  u.add(P(new St(0.055, 0.04, 6), c, [0, 0.07, 0])), u.add(P(new Z(0.05, 0.045, 0.012, 6), c, [0, -0.045, 0]));
  for (let p = 0; p < 4; p++) {
    const y = p / 4 * Math.PI * 2 + Math.PI / 4;
    u.add(at(c, [Math.cos(y) * 0.045, -0.04, Math.sin(y) * 0.045], [Math.cos(y) * 0.048, 0.05, Math.sin(y) * 0.048], 5e-3));
  }
  u.add(
    P(
      new Z(0.04, 0.038, 0.085, 10),
      ct("npc_drowned_glass", () => {
        const p = new h.MeshStandardMaterial({ color: 12568736, transparent: !0, opacity: 0.35, roughness: 0.15, depthWrite: !1 });
        return p.userData.noAo = !0, p;
      }),
      [0, 0, 0]
    )
  );
  const f = P(new K(0.022, 10, 8), Ft("drowned_flame", 14205040, 2.4), [0, -5e-3, 0], void 0, [1, 1.5, 1]);
  u.add(f), s.add(u);
  const g = Lt("Drowned Lamplighter", e, [u]);
  return Ji(g, f), g.add(
    P(
      new h.CircleGeometry(0.3, 20),
      ct("npc_drowned_puddle", () => {
        const p = new h.MeshStandardMaterial({ color: 1712678, transparent: !0, opacity: 0.5, roughness: 0.05, metalness: 0.2, depthWrite: !1 });
        return p.userData.noAo = !0, p;
      }),
      [0.03, 6e-3, 0.04],
      [-Math.PI / 2, 0, 0],
      [1.2, 0.85, 1]
    )
  ), g;
}
function id() {
  const i = H("rod_robe", 3814214, 0.88), t = H("rod_skin", 12098176, 0.75), e = Jt({ coat: i, skin: t, h: 0.64, w: 0.14, hem: 0.21, folds: 9 }), s = e.body, o = e.headY;
  s.add(P(new K(0.125, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), i, [0, o + 0.02, -0.02], [-0.35, 0, 0], [1, 1.1, 1.1])), s.add(P(new St(0.05, 0.12, 10), i, [0, o + 0.1, -0.12], [-1.1, 0, 0])), Re(s, o + 5e-3, 0.08, H("rod_eye", 1118481, 0.3), 0.03, 9e-3), s.add(P(new St(0.05, 0.12, 10), H("rod_beard", 9210244, 0.95), [0, o - 0.08, 0.07], [Math.PI + 0.25, 0, 0]));
  const a = H("rod_leather", 4863012, 0.8);
  s.add(P(new W(0.03, 0.5, 0.02), a, [0, 0.47, 0.11], [0.2, 0, 0.62])), s.add(P(new Z(0.05, 0.045, 0.32, 12), a, [0.04, 0.56, -0.16], [0.25, 0, -0.35])), [12730636, 959977, 8141549, 6660877].forEach((p, y) => {
    const b = 0.04 + (y - 1.5) * 0.018;
    s.add(at(H("rod_wood", 5980976, 0.7), [b + 0.02, 0.66, -0.2], [b + 0.1, 0.86, -0.25], 7e-3, 6e-3)), s.add(P(new K(0.012, 8, 6), Ft(`rod_tip_${y}`, p, 0.9), [b + 0.1, 0.865, -0.25]));
  });
  const [r, l, d] = e.handR;
  s.add(at(H("rod_wood", 5980976, 0.7), [r - 0.02, l - 0.02, d - 0.02], [r + 0.05, l + 0.2, d + 0.1], 9e-3, 7e-3)), s.add(P(new K(0.018, 10, 8), Ft("rod_live", 9684477, 1.8), [r + 0.05, l + 0.21, d + 0.1]));
  const c = H("rod_iron", 4934479, 0.45, 0.75), [u, f, g] = e.handL;
  s.add(P(new ht(0.04, 0.012, 6, 14), c, [u, f + 0.05, g - 0.03], [Math.PI / 2 - 0.4, 0, 0]));
  for (const p of Ui(c, [u, f + 0.02, g - 0.03], [u - 0.02, f - 0.12, g - 0.02], 0.016, 4e-3)) s.add(p);
  return Lt("Exiled Rodwright", e);
}
function od() {
  const i = new h.Group(), t = H("ogre_skin", 7305813, 0.78), e = H("ogre_apron", 4861984, 0.82), s = H("ogre_cloth", 3947059, 0.95);
  i.add(at(s, [0.11, 0, 0], [0.12, 0.32, 0], 0.075, 0.08), at(s, [-0.11, 0, 0], [-0.12, 0.32, 0], 0.075, 0.08)), i.add(P(new W(0.13, 0.06, 0.18), H("ogre_boot", 2760986, 0.8), [0.11, 0.03, 0.03]), P(new W(0.13, 0.06, 0.18), H("ogre_boot", 2760986, 0.8), [-0.11, 0.03, 0.03])), i.add(P(new K(0.26, 20, 14), t, [0, 0.55, 0.02], void 0, [1.05, 1, 0.9])), i.add(P(new K(0.22, 18, 12), t, [0, 0.78, -0.02], void 0, [1.25, 0.8, 0.9])), i.add(P(Ot([[0.27, 0], [0.275, 0.2], [0.25, 0.42], [0.18, 0.55]], 24, -Math.PI * 0.42, Math.PI * 0.84), e, [0, 0.33, 0.03])), i.add(P(new W(0.12, 0.08, 0.02), H("ogre_soot", 2365972, 0.9), [0.06, 0.45, 0.28], [-0.15, 0, 0]));
  const o = 0.98;
  i.add(P(new K(0.12, 16, 12), t, [0, o, 0.08], void 0, [1.05, 0.95, 1])), i.add(P(new W(0.2, 0.04, 0.08), t, [0, o + 0.04, 0.16], [0.25, 0, 0])), Re(i, o + 0.01, 0.19, Ft("ogre_eye", 16757575, 0.6), 0.045, 0.012);
  const a = H("ogre_tusk", 15260864, 0.45);
  i.add(P(new St(0.018, 0.07, 8), a, [0.045, o - 0.06, 0.18], [-0.3, 0, -0.2]), P(new St(0.018, 0.07, 8), a, [-0.045, o - 0.06, 0.18], [-0.3, 0, 0.2])), i.add(at(t, [0.28, 0.84, 0], [0.36, 0.6, 0.06], 0.085, 0.07), at(t, [0.36, 0.6, 0.06], [0.3, 0.5, 0.2], 0.07, 0.065)), i.add(at(t, [-0.28, 0.84, 0], [-0.36, 0.6, 0.04], 0.085, 0.07), at(t, [-0.36, 0.6, 0.04], [-0.38, 0.4, 0.1], 0.07, 0.065)), i.add(P(new K(0.07, 12, 10), t, [0.3, 0.5, 0.2]), P(new K(0.07, 12, 10), t, [-0.38, 0.38, 0.1]));
  const n = H("ogre_haft", 4863782, 0.85), r = H("ogre_steel", 5592924, 0.4, 0.8);
  i.add(at(n, [0.3, 0.42, 0.22], [0.3, 0.92, 0], 0.022, 0.02)), i.add(P(new W(0.22, 0.11, 0.11), r, [0.3, 0.96, -0.02], [0.45, 0, 0])), i.add(P(new Z(0.075, 0.08, 0.1, 14), e, [-0.37, 0.47, 0.08], [0.2, 0, -0.1]));
  const l = new h.Group();
  l.position.set(-0.42, 0, 0.32), l.add(P(new W(0.16, 0.12, 0.12), r, [0, 0.06, 0])), l.add(P(new W(0.09, 0.1, 0.07), r, [0, 0.16, 0])), l.add(P(new W(0.26, 0.07, 0.12), r, [0.02, 0.24, 0])), l.add(P(new St(0.05, 0.12, 10), r, [0.2, 0.24, 0], [0, 0, -Math.PI / 2])), l.add(P(new K(0.014, 6, 5), Ft("ogre_ember", 16742954, 2.2), [-0.03, 0.28, 0.02])), l.add(P(new K(0.01, 6, 5), Ft("ogre_ember", 16742954, 2.2), [0.04, 0.28, -0.02])), i.add(l);
  const d = Lt("Ogre Smith", { body: i }, [l], 0.9);
  return d.userData.glow = null, d;
}
function ad() {
  const i = H("broker_coat", 2824748, 0.6), t = H("broker_skin", 10259066, 0.7), e = Jt({ coat: i, skin: t, h: 0.7, w: 0.13, hem: 0.17, folds: 5 }), s = e.body, o = e.headY, a = H("broker_gold", 13214282, 0.3, 0.85);
  s.add(P(new W(0.012, 0.6, 0.012), a, [0.035, 0.36, 0.125], [0.12, 0, 0])), s.add(P(new W(0.012, 0.6, 0.012), a, [-0.035, 0.36, 0.125], [0.12, 0, 0])), s.add(P(new W(0.07, 0.22, 0.02), H("broker_vest", 7020330, 0.55), [0, 0.56, 0.125]));
  const n = H("broker_mask", 15327958, 0.25);
  s.add(P(new K(0.088, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), n, [0, o, 0.018], [Math.PI / 2 - 0.1, 0, 0], [0.98, 0.6, 1.08]));
  const r = H("broker_ink", 1708050, 0.4);
  s.add(P(new ht(0.04, 7e-3, 6, 16, Math.PI * 0.9), r, [0, o - 0.022, 0.085], [0, 0, Math.PI * 1.05], [1.2, 0.8, 1])), s.add(P(new W(0.03, 6e-3, 0.01), r, [0.033, o + 0.025, 0.088], [0, 0, -0.25]), P(new W(0.03, 6e-3, 0.01), r, [-0.033, o + 0.025, 0.088], [0, 0, 0.25]));
  const l = H("broker_hat", 1380373, 0.5);
  s.add(P(new Z(0.13, 0.13, 0.012, 22), l, [0, o + 0.08, 0])), s.add(P(new Z(0.078, 0.072, 0.17, 20), l, [0, o + 0.17, 0])), s.add(P(new Z(0.074, 0.074, 0.025, 20), a, [0, o + 0.105, 0]));
  const [d, c, u] = e.handR;
  s.add(at(H("broker_cane", 1709078, 0.35, 0.2), [d + 0.02, 0, u + 0.06], [d, c + 0.02, u], 9e-3, 0.011)), s.add(P(new K(0.026, 12, 10), a, [d, c + 0.04, u])), s.add(P(new K(0.05, 12, 10), H("broker_purse", 4864546, 0.8), [-0.15, 0.32, 0.06], void 0, [1, 1.2, 0.8])), s.add(P(new K(0.014, 8, 6), a, [-0.15, 0.38, 0.1]));
  const [f, g, p] = e.handL;
  return s.add(P(new Z(0.02, 0.02, 4e-3, 14), a, [f, g + 0.04, p + 0.02], [Math.PI / 2, 0, 0.3])), Lt("Grinning Broker", e);
}
function nd() {
  const i = H("sluice_oilskin", 4147758, 0.42), t = H("sluice_skin", 12753532, 0.75), e = Jt({ coat: i, skin: t, h: 0.58, w: 0.17, hem: 0.23, folds: 5 }), s = e.body, o = e.headY;
  s.add(P(Ot([[0.1, 0], [0.098, 0.05], [0.075, 0.09], [1e-3, 0.1]], 18), i, [0, o + 0.04, -0.01], [-0.12, 0, 0])), s.add(P(Ot([[0.19, -0.035], [0.15, -0.012], [0.1, 0], [0.09, 5e-3]], 22), i, [0, o + 0.045, -0.04], [-0.28, 0, 0], [1, 1, 1.18])), Re(s, o + 5e-3, 0.086, H("sluice_eye", 1118481, 0.3), 0.032, 9e-3), s.add(P(new K(0.06, 12, 8), H("sluice_beard", 7031346, 0.95), [0, o - 0.06, 0.06], void 0, [1.1, 0.8, 0.8]));
  const a = H("sluice_rubber", 2040609, 0.35);
  s.add(P(new Z(0.24, 0.235, 0.14, 24), a, [0, 0.07, 0])), s.add(P(new ht(0.175, 0.02, 6, 24), H("sluice_belt", 3811868, 0.7), [0, 0.34, 0], [Math.PI / 2, 0, 0])), s.add(P(new W(0.05, 0.04, 0.02), H("sluice_brass", 11897402, 0.35, 0.8), [0, 0.34, 0.18]));
  const n = H("sluice_iron", 4867136, 0.5, 0.7), [r, l, d] = e.handR;
  return s.add(at(n, [r, l, d], [r - 0.08, l + 0.5, d - 0.3], 0.016)), s.add(at(n, [r - 0.16, l + 0.5, d - 0.3], [r + 0, l + 0.5, d - 0.3], 0.014)), s.add(P(new W(0.05, 0.05, 0.05), n, [r + 5e-3, l - 0.03, d + 0.02])), s.add(P(new ht(0.035, 6e-3, 6, 14), n, [-0.17, 0.3, 0.08], [0, 1.2, 0])), Lt("Sluice Warden", e);
}
function rd() {
  const i = H("widow_dress", 1512474, 0.7), t = H("widow_skin", 13351080, 0.7), e = Jt({ coat: i, skin: t, h: 0.6, w: 0.12, hem: 0.24, folds: 11 }), s = e.body, o = e.headY, a = ct("npc_widow_veil", () => en(new h.MeshStandardMaterial({ color: 854799, transparent: !0, opacity: 0.78, depthWrite: !1, roughness: 0.9, side: h.DoubleSide }), 11056320, 0.2));
  s.add(P(ys([[0.16, o - 0.2], [0.12, o - 0.05], [0.1, o + 0.06], [0.04, o + 0.11]], 9, 0.012, 22), a)), s.add(P(new Z(0.06, 0.07, 0.03, 16), i, [0, o + 0.1, 0])), s.add(P(new ht(0.075, 0.012, 6, 20), H("widow_lace", 4867664, 0.95), [0, 0.6, 0.01], [Math.PI / 2, 0, 0])), s.add(P(new K(0.016, 10, 8), H("widow_cameo", 14207152, 0.4), [0, 0.55, 0.12], void 0, [1, 1.2, 0.5]));
  const n = H("widow_iron", 5985356, 0.45, 0.75);
  s.add(P(new ht(0.05, 7e-3, 6, 16), n, [-0.13, 0.32, 0.12], [0.3, 0.6, 0]));
  for (let f = 0; f < 3; f++) s.add(P(new W(0.012, 0.07, 6e-3), n, [-0.13 + (f - 1) * 0.03, 0.26, 0.15], [0, 0, (f - 1) * 0.3]));
  const [r, l, d] = e.handR;
  s.add(P(new Z(0.04, 0.035, 0.012, 14), n, [r - 0.06, l + 0.02, d + 0.04])), s.add(P(new Z(0.014, 0.016, 0.06, 10), H("widow_wax", 15261896, 0.6), [r - 0.06, l + 0.055, d + 0.04]));
  const c = P(new K(0.012, 8, 6), Ft("widow_flame", 16760944, 2.6), [r - 0.06, l + 0.1, d + 0.04], void 0, [1, 1.7, 1]);
  s.add(c);
  const u = Lt("Turnkey's Widow", e, [c]);
  return Ji(u, c), u;
}
function ld() {
  const i = H("carto_coat", 4864554, 0.88), t = H("carto_skin", 13149318, 0.75), e = Jt({ coat: i, skin: t, h: 0.58, w: 0.14, hem: 0.19, hunch: 0.06, folds: 7 }), s = e.body, o = e.headY;
  s.add(P(Ot([[0.1, 0], [0.095, 0.04], [0.06, 0.07], [1e-3, 0.075]], 18), H("carto_cap", 2898490, 0.9), [0, o + 0.05, 0.05], [0.15, 0, 0.1])), s.add(at(H("carto_quill", 15262416, 0.6), [0.07, o + 0.08, 0.02], [0.16, o + 0.24, -0.08], 6e-3, 0.014, 6));
  const a = H("carto_brass", 11570506, 0.35, 0.8);
  s.add(P(new ht(0.02, 4e-3, 6, 14), a, [0.03, o + 0.01, 0.14]), P(new ht(0.02, 4e-3, 6, 14), a, [-0.03, o + 0.01, 0.14])), s.add(P(new K(0.07, 12, 8), H("carto_hair", 11841188, 0.95), [0, o - 0.02, 0], void 0, [1.3, 0.55, 1.1]));
  const n = H("carto_leather", 6177064, 0.8);
  s.add(P(new W(0.24, 0.26, 0.12), n, [0, 0.5, -0.17], [0.15, 0, 0]));
  for (let g = 0; g < 3; g++) s.add(P(new Z(0.03, 0.03, 0.32, 12), H("carto_case", 3812386, 0.6), [-0.07 + g * 0.07, 0.72, -0.2], [0.2, 0, 0.12 * (g - 1)]));
  s.add(P(new W(0.03, 0.4, 0.015), n, [0.09, 0.48, 0.05], [0.1, 0, 0]), P(new W(0.03, 0.4, 0.015), n, [-0.09, 0.48, 0.05], [0.1, 0, 0]));
  const r = H("carto_paper", 14207136, 0.9, 0, { side: h.DoubleSide }), [l, d, c] = e.handR, [u, , f] = e.handL;
  return s.add(P(new h.PlaneGeometry(Math.abs(l - u) + 0.04, 0.16), r, [(l + u) / 2, d + 0.03, (c + f) / 2 + 0.03], [-0.9, 0, 0])), s.add(P(new Z(0.018, 0.018, 0.17, 10), r, [l + 0.02, d + 0.03, c + 0.03], [0.67, 0, 0])), s.add(P(new W(0.05, 4e-3, 0.04), H("carto_ink", 7027242, 0.9), [l - 0.08, d + 0.05, c + 0.05], [-0.9, 0, 0.3])), Lt("Lost Cartographer", e);
}
function hd() {
  const i = H("fencer_coat", 5919824, 0.75), t = H("fencer_skin", 11049616, 0.7), e = Jt({ coat: i, skin: t, h: 0.66, w: 0.13, hem: 0.18, folds: 6, raiseR: !0 }), s = e.body, o = e.headY, a = H("fencer_hair", 14209736, 0.9);
  s.add(P(new K(0.096, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), a, [0, o + 0.02, -0.02], [-0.5, 0, 0], [1.05, 1, 1.15])), s.add(at(a, [0, o + 0.02, -0.09], [0, o - 0.16, -0.13], 0.03, 0.012, 8));
  for (const c of [-0.05, 0.05]) s.add(at(a, [c, o + 0.06, 0.03], [c * 1.6, o - 0.04, 0.02], 0.016, 6e-3, 6));
  s.add(P(new W(6e-3, 0.05, 4e-3), H("fencer_scar", 7023146, 0.7), [0.046, o - 0.04, 0.077], [0, 0, 0.3])), Re(s, o + 5e-3, 0.085, Ft("fencer_eye", 16752736, 0.5), 0.03, 9e-3), s.add(P(ys([[0.16, 0.3], [0.15, 0.45], [0.13, 0.62]], 5, 0.02, 18), H("fencer_cape", 2761762, 0.85), [-0.04, 0, -0.03], [0, 0.4, 0], [0.8, 1, 0.9]));
  for (let c = 0; c < 5; c++) {
    const u = 1.6 + c * 0.35;
    s.add(P(new K(9e-3, 6, 5), Ft("fencer_ember", 16738858, 2), [-0.04 + Math.cos(u) * 0.13, 0.3, Math.sin(u) * -0.12]));
  }
  s.add(P(new Z(0.07, 0.085, 0.07, 18, 1, !0), i, [0, 0.69, 0])), s.add(P(new ht(0.14, 0.018, 6, 24), H("fencer_sash", 8003359, 0.7), [0, 0.38, 0], [Math.PI / 2 + 0.15, 0, 0]));
  const n = H("fencer_steel", 13159634, 0.22, 0.9), [r, l, d] = e.handR;
  return s.add(P(new ht(0.035, 5e-3, 6, 14, Math.PI * 1.3), n, [r, l + 0.02, d + 0.02], [0, Math.PI / 2, 0])), s.add(at(n, [r, l + 0.02, d + 0.02], [r - 0.08, l + 0.62, d + 0.28], 6e-3, 3e-3, 6)), s.add(P(new K(0.016, 8, 6), n, [r + 5e-3, l - 0.04, d - 0.01])), Lt("Ashen Fencing Master", e);
}
function cd() {
  const i = H("lamp_coat", 3881562, 0.62), t = H("lamp_skin", 10519664, 0.7), e = Jt({ coat: i, skin: t, h: 0.6, w: 0.135, hem: 0.18, folds: 6 }), s = e.body, o = e.headY, a = H("lamp_brass", 11569726, 0.35, 0.8);
  s.add(P(new W(0.03, 0.5, 0.012), a, [0, 0.4, 0.13], [0.1, 0, 0.6])), s.add(P(new Z(0.1, 0.09, 0.05, 18), H("lamp_collar", 2763072, 0.6), [0, o - 0.08, 0])), s.add(P(new K(0.085, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), H("lamp_cap", 2302522, 0.7), [0, o + 0.03, -0.01], [-0.25, 0, 0])), s.add(P(new Z(0.018, 0.018, 6e-3, 12), a, [0, o + 0.07, 0.075], [Math.PI / 2 - 0.3, 0, 0]));
  const [n, r, l] = e.handR, d = H("lamp_pole", 3811868, 0.6);
  s.add(at(d, [n + 0.02, 0, l + 0.02], [n - 0.03, r + 0.55, l - 0.04], 8e-3, 7e-3)), s.add(P(new Z(4e-3, 0.026, 0.05, 12), a, [n - 0.033, r + 0.58, l - 0.045]));
  const [c, u, f] = e.handL;
  return s.add(P(new W(0.07, 0.09, 0.07), H("lamp_glass", 1844528, 0.15, 0.1), [c, u - 0.07, f + 0.02])), s.add(P(new Z(0.045, 0.045, 0.012, 12), a, [c, u - 0.02, f + 0.02])), s.add(P(new Z(0.045, 0.045, 0.012, 12), a, [c, u - 0.12, f + 0.02])), s.add(P(new ht(0.022, 4e-3, 6, 12), a, [c, u, f + 0.02])), Lt("Court Lamplighter", e);
}
function dd() {
  const i = H("scribe_robe", 4867136, 0.8), t = H("scribe_skin", 9402472, 0.7), e = Jt({ coat: i, skin: t, h: 0.64, w: 0.13, hem: 0.2, folds: 7 }), s = e.body, o = e.headY, a = H("scribe_ember", 16747066, 0.4, 0, { emissive: 16738842, emissiveIntensity: 1.2 });
  s.add(P(new ht(0.09, 0.03, 8, 16), H("scribe_hood", 3617327, 0.85), [0, o - 0.06, -0.03], [Math.PI / 2 + 0.3, 0, 0])), s.add(P(new Z(0.2, 0.2, 0.02, 20), H("scribe_ash", 2762018, 0.95), [0, 0.03, 0])), s.add(at(H("scribe_quill", 15261904, 0.6), [0.07, o + 0.02, -0.01], [0.11, o + 0.13, -0.05], 4e-3, 0.012, 6));
  const [n, r, l] = e.handR, [d, , c] = e.handL, u = (n + d) / 2, f = Math.max(l, c) + 0.05, g = H("scribe_cover", 3808788, 0.7), p = H("scribe_page", 14207920, 0.9);
  return s.add(P(new W(0.12, 0.012, 0.15), g, [u - 0.06, r, f], [0, 0, 0.25])), s.add(P(new W(0.12, 0.012, 0.15), g, [u + 0.06, r, f], [0, 0, -0.25])), s.add(P(new W(0.1, 0.01, 0.13), p, [u - 0.055, r + 0.012, f], [0, 0, 0.25])), s.add(P(new W(0.1, 0.01, 0.13), p, [u + 0.055, r + 0.012, f], [0, 0, -0.25])), s.add(P(new W(6e-3, 6e-3, 0.13), a, [u + 0.1, r + 0.035, f], [0, 0, -0.25])), Lt("Ember Scribe", e);
}
const ud = {
  "Court Lamplighter": cd,
  "Ember Scribe": dd,
  "Drowned Lamplighter": Mn,
  "Exiled Rodwright": id,
  "Ogre Smith": od,
  "Grinning Broker": ad,
  "Sluice Warden": nd,
  "Turnkey's Widow": rd,
  "Lost Cartographer": ld,
  "Ashen Fencing Master": hd
};
function pd(i) {
  return (ud[i] ?? Mn)();
}
function fd() {
  const i = new h.Group(), t = H("prisoner_rags", 7036492, 0.95), e = H("prisoner_skin", 12163710, 0.8), s = H("prisoner_iron", 4671050, 0.45, 0.75);
  i.add(at(t, [0.08, 0.04, -0.12], [0.08, 0.05, 0.08], 0.045), at(t, [-0.08, 0.04, -0.12], [-0.08, 0.05, 0.08], 0.045)), i.add(at(t, [0.08, 0.06, 0.08], [0.06, 0.24, -0.02], 0.05, 0.055), at(t, [-0.08, 0.06, 0.08], [-0.06, 0.24, -0.02], 0.05, 0.055)), i.add(P(ys([[0.13, 0.2], [0.12, 0.3], [0.1, 0.44], [0.05, 0.48]], 6, 0.02, 18), t, [0, 0, 0.02], [0.35, 0, 0])), i.add(P(new K(0.08, 14, 10), e, [0, 0.52, 0.16], void 0, [0.92, 1.05, 0.96])), i.add(P(new K(0.08, 12, 8), H("prisoner_hair", 3024416, 0.95), [0, 0.55, 0.14], void 0, [1.05, 0.8, 1.05])), i.add(at(e, [0.1, 0.42, 0.1], [0.04, 0.27, 0.2], 0.032, 0.028), at(e, [-0.1, 0.42, 0.1], [-0.04, 0.27, 0.2], 0.032, 0.028)), i.add(P(new ht(0.034, 0.012, 6, 14), s, [0.035, 0.27, 0.2], [0, Math.PI / 2, 0]), P(new ht(0.034, 0.012, 6, 14), s, [-0.035, 0.27, 0.2], [0, Math.PI / 2, 0])), i.add(P(new Z(0.05, 0.06, 0.03, 12), s, [0, 0.015, 0.36])), i.add(P(new ht(0.04, 0.01, 6, 14), s, [0, 0.05, 0.36], [0, 0, 0]));
  for (const a of Ui(s, [0, 0.06, 0.34], [0, 0.25, 0.21], 0.018, 5e-3)) i.add(a);
  const o = Lt("prisoner", { body: i }, [], 0.5);
  return o.userData.idle = !1, o;
}
function md() {
  const i = new h.Group(), t = H("explorer_cloth", 5991246, 0.92), e = H("explorer_leather", 7031342, 0.85), s = H("explorer_skin", 13148803, 0.8), o = H("explorer_bandage", 12143176, 0.9);
  i.add(at(t, [0.08, 0.05, 0], [0.09, 0.05, 0.3], 0.05, 0.045), at(t, [-0.08, 0.05, 0], [-0.06, 0.2, 0.16], 0.05, 0.045)), i.add(at(t, [-0.06, 0.2, 0.16], [-0.06, 0.04, 0.3], 0.045, 0.04)), i.add(P(new ht(0.052, 0.018, 6, 12), o, [0.085, 0.05, 0.16], [0, 0, Math.PI / 2])), i.add(P(ys([[0.13, 0.04], [0.13, 0.16], [0.11, 0.32], [0.05, 0.38]], 6, 0.02, 16), e, [0, 0, -0.04], [-0.3, 0, 0])), i.add(P(new W(0.26, 0.22, 0.14), H("explorer_pack", 4864552, 0.9), [0, 0.16, -0.2], [-0.2, 0, 0])), i.add(P(new K(0.075, 14, 10), s, [0, 0.44, -0.1], void 0, [0.92, 1.05, 0.96])), i.add(P(new K(0.08, 12, 8), H("explorer_hood", 4147767, 0.95), [0, 0.47, -0.12], void 0, [1.1, 0.9, 1.1])), i.add(at(s, [0.11, 0.32, -0.02], [0.09, 0.12, 0.14], 0.03, 0.026), at(s, [-0.11, 0.32, -0.02], [-0.2, 0.08, 0.06], 0.03, 0.026));
  const a = H("explorer_lamp", 9071931, 0.5, 0.6);
  i.add(P(new Z(0.04, 0.05, 0.1, 8), a, [0.28, 0.05, 0.08])), i.add(P(new K(0.03, 8, 6), new h.MeshBasicMaterial({ color: 16761963 }), [0.28, 0.12, 0.08]));
  const n = Lt("explorer", { body: i }, [], 0.5);
  return n.userData.idle = !1, n;
}
const ra = {
  quartermaster: { coat: 5913898, sleeve: 8017460, apron: 9071172, beard: 9077880, hat: 3811870, band: 9054750, feather: 13123626, ledger: 5971738, bearded: !0, head: "hat", tool: "ledger", lamp: 16761963, glow: 1.8 },
  armorer: { coat: 3879728, sleeve: 9267794, apron: 2826523, beard: 3810328, hat: 2761762, band: 14251839, feather: 14251839, ledger: 4868688, bearded: !0, head: "bald", tool: "hammer", lamp: 16747068, glow: 2.1 },
  alchemist: { coat: 3099194, sleeve: 4154192, apron: 12170382, beard: 14210244, hat: 2504749, band: 7319164, feather: 7319164, ledger: 3099194, bearded: !1, head: "cap", tool: "flask", lamp: 10350760, glow: 1.6 },
  arcanist: { coat: 3813212, sleeve: 5325692, apron: 2761284, beard: 13618144, hat: 2761284, band: 13938794, feather: 9404374, ledger: 3813212, bearded: !0, head: "circlet", tool: "orb", lamp: 12166911, glow: 1.9 },
  curio: { coat: 7221043, sleeve: 9192e3, apron: 11568958, beard: 2760214, hat: 13214286, band: 4161414, feather: 4161414, ledger: 7221043, bearded: !0, head: "turban", tool: "idol", lamp: 16765562, glow: 1.8 },
  peddler: { coat: 7036741, sleeve: 8220754, apron: 5529663, beard: 10721926, hat: 4999733, band: 5529663, feather: 10135646, ledger: 5529663, bearded: !0, head: "hood", tool: "staff", lamp: 16761963, glow: 1.6 },
  archivist: { coat: 3360602, sleeve: 4612216, apron: 2766658, beard: 14867920, hat: 2766658, band: 13219978, feather: 15260864, ledger: 3360602, bearded: !1, head: "cap", tool: "scroll", lamp: 16769710, glow: 2 },
  lampless: { coat: 1512735, sleeve: 2038826, apron: 1052438, beard: 1512735, hat: 1183769, band: 2893888, feather: 2893888, ledger: 1052438, bearded: !1, head: "hood", tool: "none", lamp: 7301808, glow: 0.5 }
};
function gd(i, t, e, s) {
  const o = H(`merchant_hat_${e}`, t.hat, 0.85), a = H(`merchant_band_${e}`, t.band, 0.5);
  switch (t.head) {
    case "cap":
      i.add(P(new Z(0.075, 0.1, 0.07, 18), o, [0, s + 0.085, -5e-3])), i.add(P(new ht(0.098, 0.01, 6, 22), a, [0, s + 0.055, 0], [Math.PI / 2, 0, 0]));
      break;
    case "hood":
      i.add(P(new K(0.125, 16, 12), o, [0, s + 0.03, -0.035], void 0, [1, 1.12, 0.95])), i.add(P(new ht(0.1, 0.018, 8, 22), o, [0, s + 0.01, 0.045]));
      break;
    case "circlet":
      i.add(P(new ht(0.095, 9e-3, 6, 24), H("merchant_circlet", t.band, 0.3, 0.85), [0, s + 0.05, 0], [Math.PI / 2, 0, 0])), i.add(P(new K(0.017, 10, 8), Ft("merchant_circlet_gem", t.lamp, 1.2), [0, s + 0.055, 0.095]));
      break;
    case "turban":
      for (const [n, r] of [[0.06, 0.092], [0.09, 0.08], [0.115, 0.055]]) i.add(P(new ht(r, 0.028, 8, 24), o, [0, s + n, 0], [Math.PI / 2 + 0.12, 0, 0]));
      i.add(P(new K(0.02, 10, 8), a, [0, s + 0.09, 0.105]));
      break;
    default:
      i.add(P(new ht(0.093, 0.013, 6, 22), a, [0, s + 0.045, 0], [Math.PI / 2, 0, 0]));
  }
}
function wd(i, t, e, s, o) {
  const a = H("merchant_wood", 5914664, 0.85), n = H("merchant_steel", 9146264, 0.35, 0.8), r = H("merchant_gold", 13936188, 0.3, 0.85);
  switch (t) {
    case "hammer":
      i.add(at(a, [e, s - 0.06, o], [e, s + 0.14, o + 0.03], 0.011)), i.add(P(new W(0.11, 0.055, 0.055), n, [e, s + 0.15, o + 0.03], [0.15, 0.3, 0]));
      break;
    case "flask":
      i.add(P(new K(0.045, 14, 10), Ft("merchant_flask", 8380556, 0.7), [e, s + 0.02, o + 0.03])), i.add(P(new Z(0.014, 0.018, 0.05, 10), H("merchant_glass", 13625564, 0.2), [e, s + 0.075, o + 0.03])), i.add(P(new Z(0.017, 0.017, 0.018, 8), a, [e, s + 0.105, o + 0.03]));
      break;
    case "orb":
      i.add(P(new ht(0.04, 7e-3, 6, 20), r, [e, s + 0.015, o + 0.03], [Math.PI / 2, 0, 0])), i.add(P(new K(0.042, 16, 12), Ft("merchant_orb", 10521855, 1.1), [e, s + 0.05, o + 0.03]));
      break;
    case "idol":
      i.add(P(new W(0.05, 0.02, 0.05), a, [e, s + 0.01, o + 0.03])), i.add(P(new Z(0.014, 0.028, 0.08, 10), r, [e, s + 0.055, o + 0.03])), i.add(P(new K(0.02, 10, 8), r, [e, s + 0.11, o + 0.03]));
      break;
    case "staff":
      i.add(at(a, [e, 0.02, o + 0.02], [e, s + 0.3, o + 0.02], 0.012)), i.add(P(new K(0.05, 12, 10), H("merchant_bundle", 9071172, 0.9), [e, s + 0.26, o - 0.03], void 0, [1.1, 0.85, 1]));
      break;
    case "scroll":
      i.add(P(new W(0.12, 4e-3, 0.13), H("merchant_page", 15260864, 0.9), [e + 0.04, s + 0.03, o + 0.03], [0.5, 0, 0.05]));
      for (const l of [-0.065, 0.065]) i.add(P(new Z(0.011, 0.011, 0.15, 8), a, [e + 0.04, s + 0.033 - l * 0.48, o + 0.03 + l * 0.88], [0, 0, Math.PI / 2]));
      break;
  }
}
function yd(i = "quartermaster") {
  const t = ra[i] ?? ra.quartermaster, e = H(`merchant_coat_${i}`, t.coat, 0.82), s = H("merchant_skin", 12884602, 0.75), o = Jt({ coat: e, skin: s, h: 0.6, w: 0.17, hem: 0.24, folds: 7, sleeve: H(`merchant_sleeve_${i}`, t.sleeve, 0.85) }), a = o.body, n = o.headY, r = H(`merchant_apron_${i}`, t.apron, 0.7);
  a.add(P(new W(0.2, 0.34, 0.02), r, [0, 0.3, 0.2], [0.18, 0, 0])), a.add(P(new W(0.1, 0.06, 0.02), H("merchant_pocket", 7032624, 0.75), [0, 0.24, 0.225], [0.18, 0, 0])), a.add(P(new ht(0.19, 0.018, 6, 26), H("merchant_belt", 3022872, 0.6), [0, 0.44, 0], [Math.PI / 2, 0, 0], [1, 0.82, 1]));
  const l = H("merchant_gold", 13936188, 0.3, 0.85);
  a.add(P(new K(0.016, 8, 6), l, [0, 0.44, 0.17])), a.add(P(new K(0.055, 12, 10), H("merchant_purse", 4863522, 0.85), [0.18, 0.36, 0.04], void 0, [1, 1.25, 0.85]));
  const d = H(`merchant_beard_${i}`, t.beard, 0.95);
  if (t.bearded && a.add(P(new K(0.07, 12, 10), d, [0, n - 0.06, 0.05], void 0, [1.1, 1.05, 0.8])), a.add(P(new K(0.022, 8, 6), s, [0, n, 0.09])), Re(a, n + 0.025, 0.08, H("merchant_eye", 1709072, 0.4), 0.032, 0.01), t.head === "hat") {
    const C = H(`merchant_hat_${i}`, t.hat, 0.8);
    a.add(P(new Z(0.17, 0.17, 0.014, 24), C, [0, n + 0.07, 0])), a.add(P(new Z(0.08, 0.095, 0.09, 20), C, [0, n + 0.12, 0])), a.add(P(new Z(0.097, 0.097, 0.02, 20), H(`merchant_band_${i}`, t.band, 0.6), [0, n + 0.09, 0])), a.add(at(H(`merchant_feather_${i}`, t.feather, 0.7), [-0.08, n + 0.1, -0.02], [-0.16, n + 0.26, -0.1], 0.016, 4e-3, 6));
  } else gd(a, t, i, n);
  const [c, u, f] = o.handL;
  t.tool === "ledger" ? (a.add(P(new W(0.12, 0.016, 0.09), H(`merchant_ledger_${i}`, t.ledger, 0.7), [c + 0.04, u + 0.03, f + 0.03], [0.5, 0, 0.1])), a.add(P(new W(0.11, 8e-3, 0.08), H("merchant_page", 15260864, 0.9), [c + 0.04, u + 0.042, f + 0.03], [0.5, 0, 0.1]))) : wd(a, t.tool, c, u, f);
  const [g, p, y] = o.handR, b = H("merchant_brass", 10517050, 0.4, 0.7);
  a.add(at(b, [g, p, y], [g, p - 0.08, y], 4e-3)), a.add(P(new Z(0.035, 0.04, 0.012, 10), b, [g, p - 0.08, y])), a.add(P(new Z(0.04, 0.04, 0.012, 10), b, [g, p - 0.17, y]));
  const v = P(new Z(0.03, 0.034, 0.075, 10), Ft(`merchant_lamp_${i}`, t.lamp, t.glow), [g, p - 0.125, y]), M = Lt(En[i]?.name ?? "Dungeon Merchant", o, [v], 0.7);
  return o.body.add(v), Ji(M, v), M;
}
const la = /* @__PURE__ */ new Map();
function Md(i, t) {
  if (typeof document > "u") return null;
  const e = `${i}:${t ?? ""}`, s = la.get(e);
  if (s) return s;
  const o = document.createElement("canvas");
  o.width = 128, o.height = 64;
  const a = o.getContext("2d");
  if (!a) return null;
  a.fillStyle = t ? "#f2d27a" : "#e9dcbc", a.fillRect(0, 0, 128, 64), a.strokeStyle = "#5b3a1e", a.lineWidth = 5, a.strokeRect(3, 3, 122, 58), a.fillStyle = "#2a1a0e", a.textAlign = "center", a.textBaseline = "middle", a.font = "bold 34px sans-serif", t ? (a.fillText(`${i}g`, 64, 40), a.font = "bold 18px sans-serif", a.fillStyle = "#8a2a1e", a.fillText(`${t}g`, 64, 15), a.fillRect(40, 14, 48, 3)) : a.fillText(`${i}g`, 64, 34);
  const n = new h.CanvasTexture(o);
  return n.colorSpace = h.SRGBColorSpace, la.set(e, n), n;
}
function Li(i) {
  const t = { "Old Brigid": [5200710, 13223099], Tallow: [7031348, 3811870], "Brother Corin": [5919048, 8018488], Mirella: [4867683, 2103322] }[i] ?? [5919048, 3811870], e = H(`camper_cloak_${t[0]}`, t[0], 0.92), s = H("camper_skin", 12424308, 0.78), o = Jt({ coat: e, skin: s, h: 0.55, w: 0.14, hem: 0.21, folds: 9, hunch: 0.05 }), a = o.body, n = o.headY;
  a.add(P(new K(0.096, 14, 10), H(`camper_hair_${t[1]}`, t[1], 0.95), [0, n + 0.025, 0.025], void 0, [1.02, 0.92, 0.95])), a.add(P(new ht(0.1, 0.035, 8, 20), e, [0, n - 0.1, 0.01], [Math.PI / 2.3, 0, 0], [1.15, 1, 1])), a.add(P(new Z(0.075, 0.075, 0.32, 12), H("camper_roll", 8219212, 0.95), [0, 0.44, -0.16], [0, 0, Math.PI / 2]));
  for (const r of [-0.09, 0.09]) a.add(P(new ht(0.077, 0.01, 6, 16), H("camper_strap", 3351834, 0.8), [r, 0.44, -0.16], [0, Math.PI / 2, 0]));
  return Re(a, n + 0.012, 0.135, H("camper_eye", 1709330, 0.4)), Lt(`camper ${i}`, o);
}
const Qt = 0.34, xn = [8006186, 2771562, 3824170, 6965786];
function xd(i, t, e = 0, s = !1) {
  const o = e % xn.length, a = i === void 0, n = tn(`stall:${s ? "show" : o}:${a}`, () => bd(o, s, a)), r = a ? null : Md(i, t);
  if (r) {
    const l = new h.Mesh(new h.PlaneGeometry(0.34, 0.17), new h.MeshBasicMaterial({ map: r }));
    l.position.set(0.14, Qt + 0.09, 0.2), l.rotation.x = -0.5, n.add(l);
  }
  return n;
}
function bd(i, t, e) {
  const s = new h.Group();
  s.name = "shop:stall";
  const o = H("stall_wood", 7031342, 0.88), a = H("stall_wood_dark", 4862496, 0.9), n = t ? H("stall_cloth_show", 3809098, 0.8) : H(`stall_cloth_${i}`, xn[i], 0.95);
  if (t) {
    const r = H("stall_gilt", 13936970, 0.35);
    s.add(P(new W(0.56, 0.01, 0.56), r, [0, Qt + 1e-3, 0]), P(new W(0.52, 0.02, 0.016), r, [0, Qt - 0.115, 0.258]));
  }
  s.add(P(new W(0.7, 0.05, 0.56), o, [0, Qt - 0.025, 0]));
  for (const r of [-1, 1]) for (const l of [-1, 1]) s.add(P(new W(0.05, Qt - 0.05, 0.05), a, [r * 0.3, (Qt - 0.05) / 2, l * 0.22]));
  return s.add(P(new W(0.62, 0.02, 0.05), a, [0, 0.1, 0.22]), P(new W(0.62, 0.02, 0.05), a, [0, 0.1, -0.22])), s.add(P(new W(0.5, 0.012, 0.5), n, [0, Qt + 4e-3, 0], void 0, e ? [0.85, 1, 0.7] : void 0)), s.add(P(new W(0.5, 0.12, 0.012), n, [0, Qt - 0.06, 0.255])), e || s.add(P(new W(0.02, 0.1, 0.015), a, [0.14, Qt + 0.04, 0.17], [-0.5, 0, 0])), s;
}
function Sd(i, t) {
  const e = new h.Group();
  e.name = "shop:rug";
  const s = H("shop_rug", 5907490, 0.98), o = H("shop_rug_trim", 11569722, 0.9);
  return e.add(P(new W(i, 0.012, t), s, [0, 8e-3, 0])), e.add(P(new W(i - 0.2, 0.014, t - 0.2), o, [0, 9e-3, 0])), e.add(P(new W(i - 0.3, 0.016, t - 0.3), s, [0, 0.01, 0])), e;
}
const Te = -1;
class Ct extends h.InstancedMesh {
  constructor(e, s, o) {
    super(e, s, o);
    S(this, "capacity");
    /** Instances drawn by the last pack (for the performance panel and tests). */
    S(this, "drawn", 0);
    S(this, "logicalMatrix");
    S(this, "logicalColor", null);
    S(this, "packedMatrix");
    S(this, "packedColor", null);
    /** Bounding radius of the geometry around the instance origin. */
    S(this, "radius");
    S(this, "lastMatrixVersion", -1);
    S(this, "lastColorVersion", -1);
    S(this, "lastVp", new Float64Array(16));
    S(this, "swapped", !1);
    S(this, "hiddenForDraw", !1);
    /** What each slot was last placed as; NaN = never placed. See place(). */
    S(this, "placed");
    S(this, "moved", !1);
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
    for (let y = 0; y < 16; y++) if (this.lastVp[y] !== o[y]) {
      n = !1;
      break;
    }
    if (n && this.lastMatrixVersion === this.logicalMatrix.version && this.lastColorVersion === a && (!this.logicalColor || this.packedColor)) return;
    this.lastVp.set(o), this.lastMatrixVersion = this.logicalMatrix.version, this.lastColorVersion = a;
    const r = this.logicalMatrix.array, l = this.packedMatrix.array, d = this.logicalColor ? this.logicalColor.array : null;
    d && (!this.packedColor || this.packedColor.array.length !== d.length) && (this.packedColor = new h.InstancedBufferAttribute(new Float32Array(d.length), 3), this.packedColor.setUsage(h.DynamicDrawUsage));
    const c = this.packedColor ? this.packedColor.array : null, u = Math.abs(o[0]) + Math.abs(o[4]) + Math.abs(o[8]), f = Math.abs(o[1]) + Math.abs(o[5]) + Math.abs(o[9]), g = Math.abs(o[3]) + Math.abs(o[7]) + Math.abs(o[11]);
    let p = 0;
    for (let y = 0; y < this.capacity; y++) {
      const b = y * 16, v = r[b + 13];
      if (v < -5) continue;
      const M = r[b] * r[b] + r[b + 1] * r[b + 1] + r[b + 2] * r[b + 2];
      if (M < 1e-4) continue;
      const C = r[b + 4] * r[b + 4] + r[b + 5] * r[b + 5] + r[b + 6] * r[b + 6];
      if (C < 1e-4) continue;
      const z = r[b + 8] * r[b + 8] + r[b + 9] * r[b + 9] + r[b + 10] * r[b + 10];
      if (z < 1e-4) continue;
      const L = r[b + 12], w = r[b + 14], x = this.radius * Math.sqrt(Math.max(M, C, z)), m = o[0] * L + o[4] * v + o[8] * w + o[12], k = o[1] * L + o[5] * v + o[9] * w + o[13], I = o[3] * L + o[7] * v + o[11] * w + o[15] + x * g;
      if (I <= 0) continue;
      const R = I * (1 + s), A = x * u, O = x * f;
      if (m - A > R || m + A < -R || k - O > R || k + O < -R) continue;
      const $ = p * 16;
      for (let V = 0; V < 16; V++) l[$ + V] = r[b + V];
      d && c && (c[p * 3] = d[y * 3], c[p * 3 + 1] = d[y * 3 + 1], c[p * 3 + 2] = d[y * 3 + 2]), p++;
    }
    this.drawn = p, p > 0 && (this.packedMatrix.clearUpdateRanges(), this.packedMatrix.addUpdateRange(0, p * 16), this.packedMatrix.needsUpdate = !0, this.packedColor && (this.packedColor.clearUpdateRanges(), this.packedColor.addUpdateRange(0, p * 3), this.packedColor.needsUpdate = !0));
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
const xi = new h.Matrix4();
function ha(i) {
  i.instanceMatrix.needsUpdate = !0, i.boundingSphere = null, i.boundingBox = null;
}
function ca(i, t, e) {
  t.updateMatrixWorld(), xi.multiplyMatrices(t.projectionMatrix, t.matrixWorldInverse), i.updateMatrixWorld(), ua(i.matrixWorld) || xi.multiply(i.matrixWorld);
  const s = [];
  for (const o of i.children)
    !(o instanceof Ct) || !o.visible || ua(o.matrix) && (o.pack(xi, e), o.begin(), s.push(o));
  return s;
}
function da(i) {
  for (const t of i) t.end();
}
function ua(i) {
  const t = i.elements;
  return t[0] === 1 && t[5] === 1 && t[10] === 1 && t[15] === 1 && t[1] === 0 && t[2] === 0 && t[3] === 0 && t[4] === 0 && t[6] === 0 && t[7] === 0 && t[8] === 0 && t[9] === 0 && t[11] === 0 && t[12] === 0 && t[13] === 0 && t[14] === 0;
}
const pa = {
  sewers: { rubble: 0.1, moss: 0.2, damp: 0.16, puddle: 0.05, roots: 0.06, web: 0.25, shackle: 0, bones: 0.02, mossHex: 4151860, rootHex: 3877920, stoneHex: 6975606 },
  prison: { rubble: 0.12, moss: 0.05, damp: 0.12, puddle: 0.03, roots: 0.02, web: 0.45, shackle: 0.07, bones: 0.05, mossHex: 4280634, rootHex: 3483935, stoneHex: 6581108 },
  caves: { rubble: 0.2, moss: 0.12, damp: 0.1, puddle: 0.04, roots: 0.1, web: 0.2, shackle: 0, bones: 0.03, mossHex: 4743226, rootHex: 4075042, stoneHex: 7235165 },
  metropolis: { rubble: 0.1, moss: 0.03, damp: 0.05, puddle: 0.02, roots: 0.02, web: 0.35, shackle: 0, bones: 0.02, mossHex: 4871744, rootHex: 3812642, stoneHex: 6973042 },
  halls: { rubble: 0.15, moss: 0, damp: 0, puddle: 0, roots: 0.07, web: 0.3, shackle: 0.02, bones: 0.06, mossHex: 3815984, rootHex: 1840402, stoneHex: 5914950 }
};
function Dt(i, t, e, s) {
  let o = i * 374761393 + t * 668265263 + e * 2246822519 + s * 3266489917 >>> 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177) >>> 0, ((o ^ o >>> 16) >>> 0) / 4294967296;
}
let gs = null;
function vd() {
  if (gs) return gs;
  try {
    return Pd();
  } catch {
    return null;
  }
}
function Pd() {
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
      const l = a[r], d = a[r + 1], c = e + Math.cos(l) * n, u = s + Math.sin(l) * n, f = e + Math.cos(d) * n, g = s + Math.sin(d) * n, p = e + Math.cos((l + d) / 2) * n * 0.9, y = s + Math.sin((l + d) / 2) * n * 0.9;
      t.moveTo(c, u), t.quadraticCurveTo(p, y, f, g);
    }
    t.stroke();
  }
  return gs = new h.CanvasTexture(i), gs.colorSpace = h.SRGBColorSpace, gs;
}
function kd() {
  const i = document.createElement("canvas");
  i.width = 8, i.height = 64;
  const t = i.getContext("2d");
  if (!t) return null;
  const e = t.createLinearGradient(0, 0, 0, 64);
  return e.addColorStop(0, "#fff"), e.addColorStop(0.55, "#999"), e.addColorStop(1, "#000"), t.fillStyle = e, t.fillRect(0, 0, 8, 64), new h.CanvasTexture(i);
}
function Id() {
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
  ), e = Cd(i, t);
  return i.dispose(), t.dispose(), e;
}
function Cd(i, t) {
  const e = i.index ? i.toNonIndexed() : i, s = t.index ? t.toNonIndexed() : t, o = new h.BufferGeometry();
  for (const a of ["position", "normal", "uv"]) {
    const n = e.getAttribute(a), r = s.getAttribute(a), l = new Float32Array(n.array.length + r.array.length);
    l.set(n.array, 0), l.set(r.array, n.array.length), o.setAttribute(a, new h.BufferAttribute(l, n.itemSize));
  }
  return e !== i && e.dispose(), s !== t && s.dispose(), o;
}
const _s = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0]
];
function Td(i, t) {
  const e = pa[i.region] ?? pa.sewers, s = i.width, o = i.height, a = i.depth, n = /* @__PURE__ */ new Map();
  t.forEach((m, k) => n.set(m.y * s + m.x, k));
  const r = (m, k) => m < 0 || k < 0 || m >= s || k >= o ? null : i.tiles[k * s + m].type, l = (m, k) => {
    const I = r(m, k);
    return I === D.Wall || I === D.DoorSecret;
  }, d = (m, k) => {
    for (let I = -2; I <= 2; I++) for (let R = -2; R <= 2; R++) if (r(m + R, k + I) === D.Water) return !0;
    return !1;
  }, c = new h.Object3D(), u = () => (c.updateMatrix(), c.matrix.clone()), f = new h.Color(e.stoneHex), g = (m, k, I, R, A = 0.22) => m.clone().multiplyScalar(1 - A / 2 + Dt(k, I, a, R) * A), p = [], y = [], b = [], v = [], M = [], C = [], z = [], L = [];
  for (let m = 0; m < o; m++)
    for (let k = 0; k < s; k++) {
      const I = i.tiles[m * s + k].type;
      if (I !== D.Floor && I !== D.Grass) continue;
      const R = m * s + k, A = d(k, m);
      for (let O = 0; O < 4; O++) {
        const [$, V] = _s[O];
        if (!l(k + $, m + V)) continue;
        const X = n.get((m + V) * s + (k + $));
        if (X === void 0) continue;
        const J = t[X], tt = Math.atan2($, V), B = k + $ * 0.5, T = m + V * 0.5, G = (E) => [-V * E, $ * E], F = (E) => Dt(k, m, a, O * 31 + E);
        if (F(1) < e.rubble * (J.h < 1 ? 3 : 1)) {
          const E = 3 + Math.floor(F(2) * 4);
          for (let _ = 0; _ < E; _++) {
            const [N, Y] = G((F(10 + _) - 0.5) * 0.8), q = 0.08 + F(20 + _) * 0.22, ft = 0.45 + F(30 + _) * 0.75 * (_ === 0 ? 1.4 : 1);
            c.position.set(B + N - $ * q, 0.035 * ft, T + Y - V * q), c.rotation.set(F(40 + _) * 3, F(50 + _) * 6.28, F(60 + _) * 3), c.scale.set(ft, ft * (0.55 + F(70 + _) * 0.4), ft * (0.8 + F(80 + _) * 0.4)), p.push({ idx: R, m: u(), col: g(f, k + _, m, 90 + O) });
          }
        }
        if (F(3) < e.bones)
          for (let E = 0; E < 3; E++) {
            const [_, N] = G((F(110 + E) - 0.5) * 0.7), Y = 0.12 + F(120 + E) * 0.25;
            c.position.set(B + _ - $ * Y, 0.018, T + N - V * Y), c.rotation.set(Math.PI / 2, 0, F(130 + E) * 6.28);
            const q = 0.7 + F(140 + E) * 0.5;
            c.scale.set(q, q, q), L.push({ idx: R, m: u(), col: g(new h.Color(13616814), k, m + E, 150) });
          }
        if (F(4) < e.moss * (A ? 2.2 : 1)) {
          const [E, _] = G((F(160) - 0.5) * 0.5);
          c.position.set(B + E - $ * 0.015, 0.05, T + _ - V * 0.015), c.rotation.set(0, tt, 0);
          const N = 0.8 + F(161) * 0.6;
          c.scale.set(0.42 * N, 0.2 * N * (0.7 + F(162) * 0.8), 0.07), y.push({ idx: R, m: u(), cut: [X], col: g(new h.Color(e.mossHex), k, m, 163, 0.35) }), c.position.set(B + E - $ * 0.1, 8e-3, T + _ - V * 0.1), c.scale.set(0.3 * N, 0.03, 0.14 * N), y.push({ idx: R, m: u(), col: g(new h.Color(e.mossHex), k, m, 164, 0.35) });
        }
        if (F(5) < e.damp * (A ? 2.5 : 1)) {
          const [E, _] = G((F(170) - 0.5) * 0.6), N = 0.45 + F(171) * 0.5;
          c.position.set(B + E - $ * 0.012, J.h - N / 2 - 0.02, T + _ - V * 0.012), c.rotation.set(0, tt + Math.PI, 0), c.scale.set(0.12 + F(172) * 0.18, N, 1), b.push({ idx: R, m: u(), cut: [X] });
        }
        if (F(6) < e.roots) {
          const E = 1 + Math.floor(F(180) * 3);
          for (let _ = 0; _ < E; _++) {
            const [N, Y] = G((F(181 + _) - 0.5) * 0.7);
            c.position.set(B + N - $ * 0.03, J.h - 0.02 - F(185 + _) * 0.15, T + Y - V * 0.03), c.rotation.set(0, tt + Math.PI + (F(188 + _) - 0.5) * 0.5, 0);
            const q = 0.7 + F(190 + _) * 0.6;
            c.scale.set(F(193 + _) < 0.5 ? -q : q, q, q), M.push({ idx: R, m: u(), cut: [X], col: g(new h.Color(e.rootHex), k + _, m, 196, 0.3) });
          }
        }
        if (F(7) < e.shackle) {
          const [E, _] = G((F(200) - 0.5) * 0.5);
          for (let N = 0; N < 2; N++)
            c.position.set(B + E + (N ? -V * 0.16 : 0) - $ * 0.03, 0.55 - N * 0.04, T + _ + (N ? $ * 0.16 : 0) - V * 0.03), c.rotation.set(0.25, tt, 0), c.scale.set(1, 1, 1), z.push({ idx: R, m: u(), cut: [X] });
        }
      }
      if (e.puddle > 0 && Dt(k, m, a, 300) < e.puddle * (d(k, m) ? 3 : 1)) {
        c.position.set(k + (Dt(k, m, a, 301) - 0.5) * 0.5, 4e-3, m + (Dt(k, m, a, 302) - 0.5) * 0.5), c.rotation.set(-Math.PI / 2, 0, Dt(k, m, a, 303) * 6.28);
        const O = 0.18 + Dt(k, m, a, 304) * 0.22;
        c.scale.set(O, O * (0.55 + Dt(k, m, a, 305) * 0.4), 1), v.push({ idx: R, m: u() });
      }
      for (let O = 0; O < 4; O++) {
        const [$, V] = _s[O], [X, J] = _s[(O + 1) % 4];
        if (!l(k + $, m + V) || !l(k + X, m + J) || Dt(k, m, a, 400 + O) >= e.web) continue;
        const tt = n.get((m + V) * s + (k + $)), B = n.get((m + J) * s + (k + X));
        if (tt === void 0 || B === void 0) continue;
        const T = Math.min(t[tt].h, t[B].h) - 0.04, G = k + ($ + X) * 0.5, F = m + (V + J) * 0.5;
        c.position.set(G - ($ + X) * 0.01, T, F - (V + J) * 0.01), c.rotation.set(0, 0, 0);
        const E = -($ + X), _ = -(V + J);
        c.rotation.y = E > 0 && _ > 0 ? 0 : E < 0 && _ > 0 ? -Math.PI / 2 : E < 0 && _ < 0 ? Math.PI : Math.PI / 2;
        const N = 0.6 + Dt(k, m, a, 410 + O) * 0.55;
        c.scale.set(N, N, N), C.push({ idx: R, m: u(), cut: [tt, B] });
      }
    }
  e.moss > 0 && t.forEach((m, k) => {
    if (Dt(m.x, m.y, a, 500) >= e.moss * 0.5) return;
    let I = -1;
    for (const [A, O] of _s) {
      const $ = r(m.x + A, m.y + O);
      if ($ !== null && $ !== D.Wall && $ !== D.DoorSecret && $ !== D.Void) {
        I = (m.y + O) * s + (m.x + A);
        break;
      }
    }
    if (I < 0) return;
    c.position.set(m.x + (Dt(m.x, m.y, a, 501) - 0.5) * 0.6, m.h + 0.072, m.y + (Dt(m.x, m.y, a, 502) - 0.5) * 0.6), c.rotation.set(0, Dt(m.x, m.y, a, 503) * 6.28, 0);
    const R = 0.8 + Dt(m.x, m.y, a, 504) * 0.9;
    c.scale.set(0.36 * R, 0.035, 0.26 * R), y.push({ idx: I, m: u(), cut: [k], col: g(new h.Color(e.mossHex), m.x, m.y, 505, 0.35) });
  });
  const w = [], x = (m, k, I, R = !1) => {
    if (I.length === 0) {
      m.dispose();
      const $ = k.alphaMap;
      $?.userData.ownedByMaterial && $.dispose(), k.dispose();
      return;
    }
    const A = new Ct(m, k, I.length);
    A.castShadow = R, A.receiveShadow = !0, A.instanceMatrix.setUsage(h.DynamicDrawUsage);
    const O = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0);
    I.forEach(($, V) => {
      A.setMatrixAt(V, O), $.col && A.setColorAt(V, $.col);
    }), w.push({ inst: A, items: I });
  };
  x(new h.DodecahedronGeometry(0.095, 0), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.92, metalness: 0.02 }), p, !1), x(new h.CapsuleGeometry(0.012, 0.11, 2, 5), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.8 }), L), x(new h.SphereGeometry(0.5, 10, 6), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.97, metalness: 0 }), y);
  {
    const m = new h.PlaneGeometry(1, 1);
    x(
      m,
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
            const k = kd();
            return k && (k.userData.ownedByMaterial = !0), k;
          } catch {
            return null;
          }
        })()
      }),
      b
    );
  }
  x(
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
  ), x(Id(), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.9 }), M, !1);
  {
    const m = new h.BufferGeometry();
    m.setAttribute("position", new h.BufferAttribute(new Float32Array([0.5, 0, 0, 0, 0, 0.5, 0, -0.5, 0]), 3)), m.setAttribute("uv", new h.BufferAttribute(new Float32Array([1, 0.5, 0.5, 1, 0, 0]), 2)), m.computeVertexNormals();
    const k = vd();
    x(
      m,
      new h.MeshStandardMaterial({
        color: 14080476,
        map: k,
        transparent: !0,
        opacity: k ? 0.55 : 0.12,
        side: h.DoubleSide,
        // a flat sheet has no back half to sort behind its front: two passes would only rebuild the program twice a frame
        forceSinglePass: !0,
        depthWrite: !1,
        roughness: 1
      }),
      C
    );
  }
  return x(new h.TorusGeometry(0.05, 0.011, 6, 14), new h.MeshStandardMaterial({ color: 4865590, roughness: 0.55, metalness: 0.7 }), z), w;
}
const Ye = (i, t, e = 0.9, s = 0) => ct(`station_${i}`, () => new h.MeshStandardMaterial({ color: t, roughness: e, metalness: s })), ne = (i, t, e = 1) => ct(`station_lit_${i}`, () => new h.MeshBasicMaterial({ color: t, transparent: e < 1, opacity: e, depthWrite: e >= 1 })), ye = () => Ye("wood", 6045993, 0.86), As = () => Ye("steel", 6119783, 0.42, 0.7), _e = () => Ye("iron", 3750720, 0.55, 0.6), to = () => Ye("stone", 7037786, 0.94), He = () => Ye("soot", 1446415, 1), zs = () => Ye("copper", 11035450, 0.35, 0.75);
function Xs(i, t, e) {
  Wt(i);
  const s = new h.Group();
  return s.name = e, s.add(sn(t), i), Ut(s);
}
function _d(i, t) {
  const e = new h.Group();
  if (i === "anvil") {
    e.add(P(new Z(0.24, 0.28, 0.3, 14), ye(), [0, 0.15, 0]));
    for (const o of [0.07, 0.24]) e.add(P(new ht(0.262 - o * 0.06, 0.014, 6, 24), _e(), [0, o, 0], [Math.PI / 2, 0, 0]));
    return e.add(P(new W(0.3, 0.07, 0.2), As(), [0, 0.335, 0])), e.add(P(new W(0.16, 0.12, 0.12), As(), [0, 0.42, 0])), e.add(P(new W(0.42, 0.11, 0.19), As(), [-0.02, 0.53, 0])), e.add(P(new St(0.075, 0.24, 14), As(), [0.3, 0.545, 0], [0, 0, -Math.PI / 2])), t ? (e.add(P(new W(0.012, 0.012, 0.17), He(), [-0.06, 0.586, 0], [0, 0.5, 0])), e.add(at(ye(), [0.2, 0.03, 0.3], [0.42, 0.03, 0.16], 0.016), P(new W(0.07, 0.07, 0.13), _e(), [0.2, 0.04, 0.3], [0, -0.6, 0]))) : (e.add(at(ye(), [-0.18, 0.61, 0.09], [0.1, 0.61, -0.05], 0.015), P(new W(0.07, 0.07, 0.13), _e(), [0.09, 0.625, -0.045], [0, 0.46, 0])), e.add(P(new W(0.09, 8e-3, 0.05), ne("hot", 16747060), [-0.12, 0.589, -0.04]))), Xs(e, 0.8, "station:anvil");
  }
  if (i === "brazier") {
    for (let o = 0; o < 3; o++) {
      const a = o / 3 * Math.PI * 2 + 0.5, n = Math.cos(a), r = Math.sin(a);
      e.add(at(_e(), [n * 0.29, 0.02, r * 0.29], [n * 0.15, 0.4, r * 0.15], 0.026, 0.02), P(new K(0.036, 8, 6), _e(), [n * 0.29, 0.03, r * 0.29]));
    }
    e.add(P(new ht(0.2, 0.012, 6, 24), _e(), [0, 0.2, 0], [Math.PI / 2, 0, 0])), e.add(P(Ot([[0.03, 0.38], [0.16, 0.41], [0.26, 0.5], [0.29, 0.58], [0.26, 0.58], [0.22, 0.52], [0, 0.49]], 24), zs()));
    for (let o = 0; o < 8; o++) {
      const a = o / 8 * Math.PI * 2;
      e.add(P(new W(0.035, 0.05, 0.012), t ? He() : ne("rune", 12033023), [Math.sin(a) * 0.277, 0.53, Math.cos(a) * 0.277], [0.35, a, 0]));
    }
    for (let o = 0; o < 7; o++) {
      const a = o * 0.9;
      e.add(P(new K(0.055, 8, 6), t ? He() : o % 2 ? ne("coal", 9268223) : _e(), [Math.cos(a) * 0.12 * (o ? 1 : 0), 0.54, Math.sin(a) * 0.12 * (o ? 1 : 0)], [o, o, 0], [1, 0.7, 1.1]));
    }
    return Xs(e, 0.75, "station:brazier");
  }
  e.add(P(new W(0.82, 0.05, 0.44), ye(), [0, 0.4, 0]));
  for (const o of [-0.35, 0.35]) for (const a of [-0.16, 0.16]) e.add(P(new W(0.055, 0.38, 0.055), ye(), [o, 0.19, a]));
  e.add(P(new W(0.7, 0.03, 0.05), ye(), [0, 0.12, 0])), e.add(P(new Z(0.13, 0.15, 0.06, 16), to(), [-0.2, 0.455, 0])), e.add(P(Ot([[0.06, 0], [0.13, 0.04], [0.145, 0.11], [0.1, 0.19], [0.04, 0.24], [0.035, 0.32], [0.05, 0.34], [0, 0.36]], 20), zs(), [-0.2, 0.485, 0])), e.add(at(zs(), [-0.19, 0.8, 0], [0.1, 0.74, 0], 0.022, 0.016), at(zs(), [0.1, 0.74, 0], [0.2, 0.6, 0], 0.016, 0.012));
  const s = ne("glass", 12572892, 0.38);
  if (e.add(P(new K(0.075, 14, 10), s, [0.21, 0.5, 0]), P(new Z(0.024, 0.03, 0.07, 12), s, [0.21, 0.58, 0])), t) e.add(P(new W(0.1, 6e-3, 0.12), He(), [0.02, 0.43, 0.1], [0, 0.4, 0]));
  else {
    e.add(P(new K(0.06, 12, 8), ne("elixir", 5887648), [0.21, 0.485, 0], void 0, [1, 0.72, 1]));
    for (const [o, a] of [[0.05, 13916762], [0.34, 5935060]])
      e.add(P(new Z(0.03, 0.034, 0.08, 10), ne(`vial_${a}`, a), [o, 0.465, 0.14]), P(new Z(0.014, 0.014, 0.03, 8), ye(), [o, 0.52, 0.14]));
    e.add(P(new St(0.03, 0.05, 8), ne("burner", 16752700), [-0.2, 0.45, 0.12]));
  }
  return Xs(e, 0.95, "station:distillation");
}
function Ad() {
  const i = new h.Group();
  for (let t = 0; t < 9; t++) {
    const e = t / 9 * Math.PI * 2;
    i.add(P(new K(0.07, 8, 6), to(), [Math.cos(e) * 0.28, 0.035, Math.sin(e) * 0.28], [0, t * 1.7, 0], [1.15, 0.75, 0.9]));
  }
  i.add(P(new Z(0.22, 0.22, 0.012, 18), He(), [0, 0.012, 0]));
  for (let t = 0; t < 4; t++) {
    const e = t / 4 * Math.PI * 2 + 0.4;
    i.add(at(ye(), [Math.cos(e) * 0.22, 0.03, Math.sin(e) * 0.22], [-Math.cos(e) * 0.03, 0.17, -Math.sin(e) * 0.03], 0.034, 0.026));
  }
  for (let t = 0; t < 5; t++) i.add(P(new K(0.028, 7, 5), ne("ember", 16742954), [Math.cos(t * 1.3) * 0.09, 0.035, Math.sin(t * 1.3) * 0.09]));
  return Xs(i, 0.8, "campfire");
}
function zd(i) {
  const t = new h.Group(), e = ne("flame_out", 16747052, 0.55), s = ne("flame_in", 16769696);
  for (const [o, a, n] of [[0, 0, 1], [0.07, 0.04, 0.66], [-0.06, 0.05, 0.58]])
    t.add(P(new St(0.09 * n, 0.36 * n, 10), e, [o, 0.08 + 0.18 * n, a])), t.add(P(new St(0.045 * n, 0.22 * n, 8), s, [o, 0.08 + 0.11 * n, a]));
  return Wt(t), t.userData.flicker = i, t;
}
function Dd(i) {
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
        const [l, d] = a[r - 1], [c, u] = a[r], f = Math.hypot(c - l, u - d);
        o.add(P(new W((n ? 0.016 : 0.03) * (1 - r * 0.09), f + 0.012, 0.014), He(), [(l + c) / 2, (d + u) / 2, 0.012], [0, 0, -Math.atan2(c - l, u - d)]));
      }
    });
    for (const [a, n, r] of [[-0.16, 0.1, 1], [0.05, 0.14, 0.7], [0.2, 0.08, 0.85], [-0.02, 0.07, 0.5]]) o.add(P(new W(0.07 * r, 0.045 * r, 0.06 * r), to(), [a, 0.02 * r, n], [0, a * 9, 0]));
    Wt(o), o.rotation.y = Math.atan2(s.dx, s.dz), o.position.set(s.dx * 0.5, 0, s.dz * 0.5), t.add(o);
  }
  return Ut(t);
}
const vt = (i, t, e = 0.9, s = 0) => ct(`secret_${i}`, () => new h.MeshStandardMaterial({ color: t, roughness: e, metalness: s })), st = {
  stone: () => vt("stone", 7300957),
  dark: () => vt("dark", 1907225, 1),
  wood: () => vt("wood", 5914665, 0.86),
  iron: () => vt("iron", 4474959, 0.5, 0.6),
  brass: () => vt("brass", 10123320, 0.4, 0.7),
  wax: () => vt("wax", 12756326, 0.55),
  copper: () => vt("copper", 6259826, 0.6, 0.45),
  glass: () => vt("glass", 1053722, 0.08, 0.3),
  paper: () => vt("paper", 13483933, 0.95),
  cloth: () => vt("cloth", 4998744, 0.96),
  pale: () => vt("pale", 12169380, 0.7),
  gold: () => vt("gold", 13673800, 0.35, 0.8)
};
function Rd(i, t, e, s) {
  const o = new h.Group();
  switch (i) {
    case "wax_seam":
      o.add(P(new W(0.05, 1, 0.03), st.wax(), [-0.26, 0.5, 0.02]), P(new W(0.05, 1, 0.03), st.wax(), [0.26, 0.5, 0.02]), P(new W(0.56, 0.05, 0.03), st.wax(), [0, 1, 0.02]));
      for (const [n, r, l] of [[-0.26, 0.3, 1], [0.27, 0.62, 0.8], [0.25, 0.14, 1.2]]) o.add(P(new K(0.045 * l, 10, 8), st.wax(), [n, r, 0.035], void 0, [0.8, t ? 2.2 : 1.4, 0.6]));
      break;
    case "fevered_door":
      o.add(P(new W(0.62, 1.02, 0.05), vt("hot_iron", t ? 4864566 : 6172450, 0.6, 0.5), [0, 0.51, 0.02]));
      for (const n of [0.2, 0.52, 0.84]) o.add(P(new W(0.64, 0.05, 0.03), st.iron(), [0, n, 0.055]));
      break;
    case "dead_contact":
      for (const n of [-0.14, 0.14]) {
        o.add(P(new W(0.2, 0.42, 0.03), st.copper(), [n, 0.62, 0.02]));
        for (const r of [0.46, 0.78]) o.add(P(new K(0.018, 8, 6), st.brass(), [n, r, 0.045]));
      }
      break;
    case "blind_glass":
      o.add(P(new W(0.5, 1, 0.02), st.glass(), [0, 0.52, 0.02]));
      for (const n of [-0.27, 0.27]) o.add(P(new W(0.04, 1.04, 0.05), st.stone(), [n, 0.52, 0.025]));
      break;
    case "night_door":
      o.add(P(new W(0.6, 1, 0.012), vt("unlit", 2894384, 1), [0, 0.5, 0.012]));
      break;
    case "hollow_wall":
      for (const [n, r, l, d] of [[-0.08, 0.6, 0.5, 0.42], [0.1, 0.42, -0.7, 0.3], [0.05, 0.8, 0.2, 0.26]]) o.add(P(new W(0.018, d, 0.012), st.dark(), [n, r, 0.012], [0, 0, l]));
      o.add(P(new St(0.13, 0.05, 10), vt("dust", 7827562, 1), [0.04, 0.025, 0.12]));
      break;
  }
  o.rotation.y = Math.atan2(e, s), o.position.set(e * 0.5, 0, s * 0.5);
  const a = new h.Group();
  return a.add(o), Ut(a);
}
function bi(i, t, e, s, o) {
  i.add(P(new St(s * 0.27, s * 0.8, 14), o, [t, s * 0.4, e]), P(new K(s * 0.13, 14, 10), o, [t, s * 0.86, e - 0.02], void 0, [1, 1.1, 1]), P(new K(s * 0.09, 12, 8), st.pale(), [t, s * 0.86, e + s * 0.06], void 0, [0.85, 1.1, 0.7]));
}
function Gd(i, t) {
  const e = new h.Group();
  switch (i) {
    case "chained_man":
      e.add(Li("Brother Corin"));
      for (let s = 0; s < 6; s++) e.add(P(new ht(0.035, 0.01, 6, 12), st.iron(), [0.2 + s * 0.05, 0.025, 0.12 + Math.sin(s) * 0.04], [Math.PI / 2, 0, s % 2 ? 0.8 : -0.4]));
      break;
    case "freed_man":
      e.add(Li("Brother Corin"));
      break;
    case "cold_camp":
      e.add(P(new Z(0.26, 0.3, 0.06, 14), st.stone(), [0, 0.03, 0]));
      for (let s = 0; s < 4; s++) e.add(P(new Z(0.03, 0.035, 0.42, 8), t ? st.dark() : st.wood(), [0, 0.12, 0], [Math.PI / 2.6, s * Math.PI / 2, 0]));
      break;
    case "procession":
      for (const [s, o, a] of [[-0.24, -0.2, 0.95], [0.24, -0.16, 1], [-0.22, 0.26, 0.9]]) bi(e, s, o, a, vt("shroud", 8357014, 0.95));
      break;
    case "counting_engine":
      e.add(P(new W(0.62, 0.7, 0.44), st.wood(), [0, 0.35, 0]), P(new Z(0.15, 0.15, 0.5, 18), st.brass(), [0, 0.8, 0.04], [0, 0, Math.PI / 2]), P(new St(0.13, 0.16, 14), st.brass(), [-0.18, 1.02, -0.06], [Math.PI, 0, 0])), e.add(P(new W(0.22, 0.09, 0.02), t ? st.dark() : st.paper(), [0, 0.8, 0.19]), P(new ht(0.1, 0.014, 8, 20), st.iron(), [0.37, 0.5, 0], [0, Math.PI / 2, 0]), P(new Z(0.014, 0.014, 0.12, 8), st.iron(), [0.42, 0.6, 0], [0, 0, Math.PI / 2]));
      break;
    case "unpaid_table":
      e.add(P(new W(0.92, 0.05, 0.56), st.wood(), [0, 0.46, 0]));
      for (const s of [-0.4, 0.4]) for (const o of [-0.22, 0.22]) e.add(P(new W(0.05, 0.44, 0.05), st.wood(), [s, 0.22, o]));
      if (!t) for (let s = 0; s < 7; s++) e.add(P(new St(0.06, 0.06, 10), st.gold(), [-0.36 + s * 0.12, 0.515, s % 2 ? 0.12 : -0.12]));
      break;
    case "blind_whelp":
    case "whelp_grown": {
      const s = i === "whelp_grown" ? 1.9 : 1, o = new h.Group();
      o.add(P(new K(0.16, 16, 12), st.pale(), [0, 0.16, -0.05], void 0, [0.9, 0.8, 1.35]), P(new K(0.095, 14, 10), st.pale(), [0, 0.2, 0.2], void 0, [0.9, 0.85, 1.2]));
      for (const a of [-0.1, 0.1]) for (const n of [-0.16, 0.1]) o.add(P(new Z(0.025, 0.035, 0.14, 8), st.pale(), [a, 0.07, n]), P(new St(0.028, 0.08, 6), st.dark(), [a, 0.02, n + 0.06], [Math.PI / 2, 0, 0]));
      o.scale.setScalar(s), e.add(o);
      break;
    }
    case "still_place":
      if (e.add(P(new Z(0.4, 0.46, 0.3, 18), st.stone(), [0, 0.15, 0]), P(new Z(0.3, 0.3, 0.02, 18), st.dark(), [0, 0.305, 0])), !t) for (let s = 0; s < 9; s++) e.add(P(new K(0.012, 6, 4), st.pale(), [Math.cos(s * 2.4) * 0.03 * s, 0.42 + s % 4 * 0.1, Math.sin(s * 2.4) * 0.03 * s]));
      break;
    case "collector":
      bi(e, 0, -0.16, 1.15, vt("clerk", 2499371, 0.95)), e.add(P(new W(0.5, 0.04, 0.3), st.wood(), [0, 0.42, 0.18]), P(new W(0.26, 0.03, 0.18), st.paper(), [0, 0.455, 0.18]));
      for (const s of [-0.21, 0.21]) e.add(P(new W(0.04, 0.4, 0.04), st.wood(), [s, 0.2, 0.18]));
      break;
    case "lender":
    case "lender_back":
      bi(e, 0, -0.26, 0.9, vt("lender", 4865848, 0.95)), e.add(P(new W(0.5, 0.04, 0.32), st.wood(), [0, 0.36, 0.08]), P(new W(0.44, 0.012, 0.28), vt("cloth", 5907760, 0.95), [0, 0.386, 0.08]));
      for (const s of [-0.21, 0.21]) e.add(P(new W(0.04, 0.34, 0.26), st.wood(), [s, 0.17, 0.08]));
      e.add(P(new Z(0.11, 0.13, 0.2, 14), st.wood(), [0, 0.1, 0.38])), i === "lender" && !t && e.add(P(new W(0.03, 0.02, 0.18), st.iron(), [-0.14, 0.4, 0.08]), P(new Z(0.02, 0.025, 0.09, 8), st.pale(), [0, 0.44, 0.08]), P(new K(0.035, 12, 8), st.brass(), [0.14, 0.42, 0.08]));
      break;
    case "thirsty_lamp":
      e.add(P(new Z(0.2, 0.26, 0.08, 16), st.iron(), [0, 0.04, 0]), P(new Z(0.045, 0.06, 0.55, 10), st.iron(), [0, 0.34, 0]), P(new Z(0.28, 0.13, 0.15, 18), st.iron(), [0, 0.68, 0]), P(new Z(0.24, 0.24, 0.01, 18), t ? st.gold() : st.dark(), [0, 0.752, 0])), t && e.add(P(new St(0.05, 0.16, 10), st.gold(), [0, 0.84, 0]));
      break;
    case "cage":
      e.add(P(new W(0.84, 0.05, 0.84), st.iron(), [0, 0.025, 0]), P(new W(0.84, 0.05, 0.84), st.iron(), [0, 1.05, 0]));
      for (let s = 0; s < 5; s++) for (const o of [-0.38, 0.38]) e.add(P(new Z(0.018, 0.018, 1, 8), st.iron(), [-0.38 + s * 0.19, 0.53, o]), P(new Z(0.018, 0.018, 1, 8), st.iron(), [o, 0.53, -0.38 + s * 0.19]));
      e.add(P(new K(0.24, 16, 12), st.dark(), [0, 0.32, -0.04], void 0, [1, 1.1, 0.9]), P(new W(0.09, 0.12, 0.05), st.brass(), [0, 0.55, 0.42]));
      for (const s of [-0.06, 0.06]) e.add(P(new K(0.02, 8, 6), st.gold(), [s, 0.44, 0.16]));
      break;
    case "seventh_guest":
      e.add(P(new W(0.36, 0.04, 0.36), st.wood(), [0, 0.36, 0]), P(new W(0.36, 0.5, 0.04), st.wood(), [0, 0.62, -0.17]), P(new W(0.2, 0.09, 0.14), st.paper(), [0, 0.43, 0]), P(new W(0.12, 0.08, 0.01), st.paper(), [0, 0.52, 0.02], [-0.3, 0, 0]));
      for (const s of [-0.15, 0.15]) for (const o of [-0.15, 0.15]) e.add(P(new W(0.04, 0.35, 0.04), st.wood(), [s, 0.17, o]));
      break;
  }
  return Ut(e);
}
const zt = (i, t, e = 0.9, s = 0) => ct(`disc_${i}`, () => new h.MeshStandardMaterial({ color: t, roughness: e, metalness: s })), $t = (i, t, e = 1) => ct(`disc_lit_${i}`, () => new h.MeshBasicMaterial({ color: t, transparent: e < 1, opacity: e, depthWrite: e >= 1 })), et = {
  stone: () => zt("stone", 7300957),
  dark: () => zt("dark", 2367775, 1),
  wood: () => zt("wood", 5914665, 0.86),
  iron: () => zt("iron", 4474959, 0.5, 0.6),
  bronze: () => zt("bronze", 9399350, 0.42, 0.7),
  cloth: () => zt("cloth", 7158580, 0.95),
  paper: () => zt("paper", 13483933, 0.95),
  soot: () => zt("soot", 1315087, 1)
};
function Ds(i, t, e, s, o) {
  i.add(P(new K(0.06 * e, 10, 8), $t(`core_${s}`, s), t, void 0, [1, 1.7, 1])), i.add(P(new K(0.11 * e, 10, 8), $t(`shell_${o}`, o, 0.4), [t[0], t[1] + 0.02 * e, t[2]], void 0, [1, 1.75, 1]));
}
function Si(i, t, e = 0.26) {
  i.add(P(new W(e * 2.4, 0.1, e * 2.4), et.stone(), [0, 0.05, 0])), i.add(P(new Z(e * 0.72, e * 0.86, t - 0.18, 10), et.stone(), [0, t / 2, 0])), i.add(P(new W(e * 2.1, 0.08, e * 2.1), et.stone(), [0, t - 0.05, 0]));
}
function Fd(i, t) {
  const e = new h.Group();
  switch (i) {
    case "wick_shrine": {
      Si(e, 0.62), e.add(P(new Z(0.3, 0.16, 0.16, 20), et.bronze(), [0, 0.7, 0])), e.add(P(new Z(0.25, 0.25, 0.02, 20), t ? $t("oil", 16756810) : et.soot(), [0, 0.775, 0])), e.add(P(new ht(0.16, 0.016, 8, 26), et.bronze(), [0, 0.38, 0.215])), t && Ds(e, [0, 0.86, 0], 1.1, 16773314, 16752700);
      break;
    }
    case "fractured_altar": {
      const s = t ? 5e-3 : 0.07;
      for (const o of [-1, 1])
        e.add(P(new W(0.38, 0.5, 0.56), et.stone(), [o * (0.19 + s), 0.25, 0], [0, 0, t ? 0 : o * -0.07])), e.add(P(new W(0.42, 0.07, 0.64), et.stone(), [o * (0.2 + s), 0.53, 0], [0, 0, t ? 0 : o * -0.07]));
      e.add(P(new W(t ? 0.012 : 0.05, 0.012, 0.6), $t("choir", 14714474), [0, 0.575, 0])), t || (e.add(P(new W(0.055, 0.72, 0.016), et.iron(), [0, 0.72, 0])), e.add(P(new W(0.24, 0.035, 0.045), et.bronze(), [0, 1.08, 0])), e.add(P(new Z(0.02, 0.02, 0.17, 8), et.wood(), [0, 1.18, 0])), e.add(P(new K(0.035, 8, 6), et.bronze(), [0, 1.28, 0])));
      break;
    }
    case "gilded_clock": {
      e.add(P(new W(0.5, 0.12, 0.36), et.iron(), [0, 0.06, 0])), e.add(P(new W(0.36, 0.72, 0.26), et.bronze(), [0, 0.48, 0])), e.add(P(new W(0.48, 0.44, 0.32), et.bronze(), [0, 1.04, 0])), e.add(P(new W(0.54, 0.05, 0.38), et.iron(), [0, 1.285, 0])), e.add(P(new Z(0.17, 0.17, 0.02, 24), et.paper(), [0, 1.04, 0.165], [Math.PI / 2, 0, 0])), e.add(P(new ht(0.175, 0.016, 8, 26), et.iron(), [0, 1.04, 0.172]));
      const s = (o, a) => e.add(P(new W(0.014, o, 8e-3), et.soot(), [Math.sin(a) * o / 2, 1.04 + Math.cos(a) * o / 2, 0.18], [0, 0, -a]));
      s(0.13, t ? 2.1 : -0.1), s(0.09, t ? 0.7 : -0.01), e.add(P(new W(0.18, 0.4, 0.01), et.soot(), [0, 0.48, 0.133])), e.add(P(new K(0.05, 10, 8), t ? $t("brass_hot", 16762726) : et.iron(), [t ? 0.05 : 0, 0.36, 0.142]));
      break;
    }
    case "peddlers_rest": {
      e.add(P(new W(0.84, 0.46, 0.4), et.wood(), [0, 0.23, 0])), e.add(P(new W(0.92, 0.05, 0.5), et.wood(), [0, 0.48, 0]));
      for (const s of [-0.41, 0.41]) e.add(P(new W(0.05, 0.72, 0.05), et.wood(), [s, 0.84, -0.16]));
      e.add(P(new W(0.96, 0.05, 0.5), et.cloth(), [0, 1.2, 0.02], [0.24, 0, 0])), e.add(P(new W(0.8, t ? 0.62 : 0.24, 0.03), et.wood(), [0, t ? 0.84 : 1.02, -0.16])), e.add(P(new W(0.18, 0.13, 0.14), et.iron(), [-0.27, 0.565, 0.04])), e.add(P(new W(0.2, 0.025, 0.16), et.paper(), [0.28, 0.515, 0.06], [0, 0.3, 0])), t || e.add(P(new W(0.17, 0.12, 0.13), et.paper(), [0.02, 0.56, 0.02], [0, 0.2, 0]));
      break;
    }
    case "sealed_grave": {
      e.add(P(new W(0.62, 0.34, 0.94), et.stone(), [0, 0.17, 0])), e.add(P(new W(0.46, 0.02, 0.78), et.soot(), [0, 0.345, 0]));
      const s = new h.Group();
      s.add(P(new W(0.68, 0.09, 1), et.stone()), P(new W(0.08, 0.03, 0.62), et.iron(), [0, 0.055, 0]), P(new W(0.34, 0.03, 0.08), et.iron(), [0, 0.055, -0.14])), t ? (s.position.set(0.44, 0.24, 0.02), s.rotation.z = -1.1) : s.position.set(0, 0.4, 0), e.add(s);
      break;
    }
    case "glass_flame": {
      if (Si(e, 0.5), t) {
        for (let s = 0; s < 7; s++) e.add(P(new W(0.05, 0.012, 0.09), $t("glass", 12572892, 0.4), [Math.cos(s * 0.9) * 0.17, 0.52, Math.sin(s * 0.9) * 0.17], [0.2, s, 0.3]));
        e.add(P(new Z(0.2, 0.2, 6e-3, 20), et.soot(), [0, 0.505, 0]));
      } else
        Ds(e, [0, 0.72, 0], 1.3, 16777215, 13624575), e.add(P(new Z(0.2, 0.2, 0.34, 20, 1, !0), $t("glass", 12572892, 0.4), [0, 0.68, 0])), e.add(P(new K(0.2, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), $t("glass", 12572892, 0.4), [0, 0.85, 0])), e.add(P(new K(0.035, 8, 6), et.bronze(), [0, 1.07, 0]));
      break;
    }
    case "unlit_library": {
      e.add(P(new W(0.1, 0.62, 0.1), et.wood(), [0, 0.31, 0]), P(new W(0.44, 0.07, 0.36), et.wood(), [0, 0.035, 0]));
      const s = new h.Group();
      if (s.add(P(new W(0.72, 0.05, 0.5), et.wood())), t) s.add(P(new W(0.3, 0.06, 0.36), et.cloth(), [0, 0.055, 0], [0, 0.15, 0]));
      else for (const o of [-1, 1]) s.add(P(new W(0.27, 0.035, 0.34), et.paper(), [o * 0.14, 0.045, 0], [0, 0, o * 0.09]));
      s.position.set(0, 0.68, 0), s.rotation.x = 0.34, e.add(s);
      break;
    }
    case "choir_circle": {
      e.add(P(new Z(0.34, 0.4, 0.3, 9), et.stone(), [0, 0.15, 0]));
      const s = t ? $t("choir", 14714474) : zt("chalk", 12433062);
      e.add(P(new h.TorusGeometry(0.22, 0.016, 6, 30, t ? Math.PI * 2 : Math.PI * 1.7), s, [0, 0.305, 0], [-Math.PI / 2, 0, 0.45])), e.add(P(new K(0.035, 8, 6), s, [0, 0.31, 0]));
      break;
    }
    case "black_hearth": {
      for (let s = 0; s < 9; s++) {
        const o = s / 9 * Math.PI * 2;
        e.add(P(new K(0.12, 8, 6), et.stone(), [Math.cos(o) * 0.33, 0.07, Math.sin(o) * 0.33], [0, o, 0], [1, 0.8, 1]));
      }
      for (let s = 0; s < 4; s++) e.add(P(new Z(0.04, 0.05, 0.5, 8), et.soot(), [0, 0.13, 0], [1.25, s * Math.PI / 4, 0]));
      if (t) for (const [s, o, a] of [[0, 0, 2], [0.11, 0.05, 1.3], [-0.1, -0.04, 1.4]]) Ds(e, [s, 0.24 + a * 0.05, o], a, 16773314, 16751162);
      else for (const [s, o, a] of [[0, 0, 2.1], [0.11, 0.05, 1.4], [-0.1, -0.04, 1.5]]) e.add(P(new St(0.1 * a, 0.32 * a, 10), $t("blackfire", 722706, 0.86), [s, 0.12 + 0.16 * a, o]), P(new St(0.12 * a, 0.35 * a, 10), $t("blackrim", 5982860, 0.22), [s, 0.12 + 0.17 * a, o]));
      break;
    }
    case "eternal_flame": {
      Si(e, 0.78, 0.22), e.add(P(new ht(0.24, 0.02, 8, 30), et.bronze(), [0, 1.06, 0])), e.add(P(new Z(0.14, 0.08, 0.12, 16), et.bronze(), [0, 0.84, 0])), t || Ds(e, [0, 1.04, 0], 2, 16777215, 16761962);
      break;
    }
    case "singing_stone": {
      e.add(P(new W(0.5, 1.36, 0.34), et.stone(), [0, 0.68, 0], [0, 0.2, 0.03])), e.add(P(new W(0.38, 0.22, 0.28), et.stone(), [0.02, 1.42, 0], [0, 0.35, 0.12])), e.add(P(new K(0.12, 14, 10), t ? $t("voice", 11122904) : zt("polished", 3947072, 0.25, 0.1), [0.035, 1.02, 0.165], [0, 0.2, 0], [1.2, 0.7, 0.3]));
      break;
    }
    case "tenth_camp": {
      e.add(P(new W(0.8, 0.14, 0.62), et.stone(), [0, 0.07, 0], [0, 0.12, 0]));
      for (let s = 0; s < 3; s++) e.add(P(new W(0.42 - s * 0.07, 6e-3, 0.022), et.dark(), [-0.05 + s * 0.02, 0.143, 0.1 + s * 0.07], [0, 0.12, 0]));
      t ? e.add(P(new W(0.3, 0.012, 0.24), et.paper(), [0.05, 0.148, -0.12], [0, 0.4, 0])) : (e.add(P(new W(0.26, 0.17, 0.2), et.paper(), [0.05, 0.225, -0.12], [0, 0.4, 0])), e.add(P(new W(0.27, 0.175, 0.025), et.cloth(), [0.05, 0.226, -0.12], [0, 0.4, 0]), P(new W(0.025, 0.175, 0.21), et.cloth(), [0.05, 0.226, -0.12], [0, 0.4, 0])));
      break;
    }
  }
  return Ut(e);
}
function Ld(i, t, e, s, o) {
  const a = new h.Group(), n = new h.MeshBasicMaterial({ color: 11450070, transparent: !0, opacity: t ? 0.12 : e ? 0.55 : 0.2, depthWrite: !1, fog: !1 }), r = (d, c) => {
    a.add(P(new W(0.05, c, 0.05), n, [-d / 2, c / 2, 0.03]), P(new W(0.05, c, 0.05), n, [d / 2, c / 2, 0.03]), P(new W(d + 0.05, 0.05, 0.05), n, [0, c, 0.03]));
  };
  if (i === "door")
    t || (r(0.62, 0.98), e && a.add(P(new W(0.54, 0.92, 0.03), et.dark(), [0, 0.47, 0.02]), P(new K(0.03, 8, 6), et.bronze(), [0.18, 0.46, 0.05])));
  else if (i === "shrine") {
    if (r(0.56, 0.96), e || t) {
      a.add(P(new K(0.17, 16, 12), zt("faceless", 10130574, 0.7), [0, 0.7, 0.05], void 0, [0.85, 1.15, 0.5]));
      for (const d of [-1, 1]) a.add(P(new K(0.08, 10, 8), zt("faceless", 10130574, 0.7), [d * 0.07, 0.33, 0.12], void 0, [1, 0.45, 0.8]));
      t || a.add(P(new St(0.07, 0.06, 10), zt("dust", 7828108, 1), [0, 0.38, 0.13]));
    }
  } else if (r(0.66, 1), e && !t) {
    a.add(P(new W(0.58, 0.96, 0.02), et.soot(), [0, 0.49, 0.015]));
    const d = zt("shawl", 4998744, 0.96);
    a.add(P(new St(0.2, 0.62, 14), d, [0.04, 0.31, 0.12]), P(new K(0.12, 14, 10), d, [0.04, 0.68, 0.12])), a.add(P(new K(0.085, 12, 8), zt("unface", 12038312, 0.8), [0.04, 0.67, 0.18], void 0, [0.85, 1.05, 0.7])), a.add(P(new W(0.12, 0.12, 0.1), et.wood(), [-0.17, 0.06, 0.16]));
  }
  a.rotation.y = Math.atan2(s, o), a.position.set(s * 0.5, 0, o * 0.5);
  const l = new h.Group();
  return l.add(a), Ut(l);
}
const Bd = { flame: 1511950, fire: 10194804, cold: 7309972, dark: 4867136, fray: 7170176 }, Ed = { flame: 14722136, fire: 15784352, cold: 11066602, dark: 11117513, fray: 12891624 };
function Od(i, t, e) {
  const s = new h.Group(), o = new h.MeshBasicMaterial({ color: t ? Ed[i] : Bd[i], transparent: !0, opacity: t ? 0.55 : 0.34, depthWrite: !1 });
  let a = e >>> 0;
  const n = () => ((a = Math.imul(a ^ a >>> 15, 2246822519) + 2654435769) >>> 0) / 4294967296;
  for (let r = 0; r < 4; r++)
    for (let l = -0.32; l < 0.3; ) {
      const d = 0.03 + n() * 0.08, c = new h.Mesh(new h.PlaneGeometry(d, 0.018 + n() * 0.05), o);
      c.rotation.set(-Math.PI / 2, 0, (n() - 0.5) * 0.35), c.position.set(l + d / 2, 0, -0.21 + r * 0.14 + (n() - 0.5) * 0.015), t || n() < 0.62 ? s.add(c) : c.geometry.dispose(), l += d + 0.025 + n() * 0.02;
    }
  return s.rotation.y = (n() - 0.5) * 0.5, s;
}
let ce = null;
function Wd() {
  if (ce) return ce;
  const i = on().image, t = new Uint8Array(i.data);
  for (let e = 0; e < i.height; e++) for (let s = 0; s < i.width; s++) {
    const o = (e * i.width + s) * 4, a = e / i.height;
    t.set([214, 224, 240, Math.round(t[o + 3] * (0.15 + 0.85 * Math.min(1, a / 0.55)))], o);
  }
  return ce = new h.DataTexture(t, i.width, i.height, h.RGBAFormat), ce.colorSpace = h.SRGBColorSpace, ce.magFilter = ce.minFilter = h.LinearFilter, ce.userData.shared = !0, ce.needsUpdate = !0, ce;
}
function Vd(i) {
  const t = new h.MeshBasicMaterial({ map: Wd(), transparent: !0, opacity: 0, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0, fog: !1 }), e = new h.PlaneGeometry(i ? 0.95 : 0.78, i ? 1.9 : 1.3);
  return e.translate(0, i ? 0.95 : 0.65, 0), new h.Mesh(e, t);
}
function $d(i) {
  const t = new h.Group(), e = zt("bone", 13221540, 0.82), s = new h.Group();
  s.add(P(new K(0.1, 14, 10), e, [0, 0.08, 0.3], [0.5, 0.3, 0], [1.05, 0.95, 1.1]));
  for (const o of [-0.036, 0.036]) s.add(P(new K(0.024, 8, 6), et.soot(), [o + 0.02, 0.105, 0.39]));
  for (let o = 0; o < 4; o++) s.add(P(new ht(0.11 - o * 0.012, 0.014, 6, 16), e, [0, 0.04, 0.14 - o * 0.07], [0, 0, 0], [1, 0.6, 1]));
  for (const [o, a, n, r] of [[-0.09, -0.3, 0.12, 0.34], [0.09, -0.28, -0.2, 0.32], [-0.23, 0.08, 0.7, 0.26], [0.24, 0.12, -0.9, 0.24]])
    s.add(P(new Z(0.017, 0.021, r, 8), e, [o, 0.028, a], [Math.PI / 2, 0, n]));
  return s.add(P(new W(0.42, 0.012, 0.6), et.cloth(), [0, 0.012, 0.02], [0, 0.2, 0])), s.add(P(new Z(0.022, 0.028, 0.36, 10), et.wood(), [0.36, 0.035, 0.2], [Math.PI / 2, 0, 0.5])), s.add(P(new K(0.05, 10, 8), et.soot(), [0.27, 0.05, 0.36])), s.rotation.y = i % 628 / 100, t.add(s), Ut(t);
}
const Ht = 6177065, _t = 4864040, bt = 4606544, kt = 10122296, Be = 13214282, se = 2038552, fa = 10261893, ie = 13616294, Nd = 13615778, Ae = [12075322, 5216858, 4880576], It = Math.PI / 2;
function ma(i, t, e, s, o) {
  i.put("cone", t, e, [0, o * 0.4, 0], [0.5, o * 0.85, 0.44]), i.put("ball", t, e, [0, o * 0.62, 0], [0.36, 0.26, 0.28]), i.put("ball", t, e, [0, o * 0.86, -0.02], [0.25, 0.28, 0.26]), i.put("ball", t === "glass" ? "glass" : "clay", s, [0, o * 0.85, 0.05], [0.17, 0.2, 0.18]);
  for (const a of [-0.17, 0.17])
    i.put("cyl", t, e, [a, o * 0.5, 0.1], [0.09, 0.26, 0.09], [1, 0, a > 0 ? -0.3 : 0.3]), i.put("ball", t === "glass" ? "glass" : "clay", s, [a * 0.7, o * 0.42, 0.22], 0.07);
}
function ga(i, t, e, s) {
  for (const o of [-t, t]) for (const a of [-e, e]) i.put("slab", "wood", _t, [o, s / 2, a], [0.05, s, 0.05]);
}
const Ud = {
  cabinet(i, t, e) {
    i.put("box", "wood", Ht, [0, 0.5, -0.2], [0.72, 1, 0.36]);
    for (const s of [-0.17, 0.17])
      i.put("slab", "wood", _t, [s, 0.5, -0.01], [0.31, 0.88, 0.02]), i.put("ball", "iron", kt, [s * 0.35, 0.5, 0.015], 0.035);
    i.put("slab", "cloth", Ae[e % 3], [0.17, 0.8, 0.012], [0.16, 0.1, 0.01]), i.put("slab", "wood", _t, [0, 1.02, -0.2], [0.8, 0.05, 0.42]);
  },
  gauge(i) {
    i.put("cyl", "iron", bt, [0, 0.45, -0.3], [0.08, 0.9, 0.08]), i.put("cyl", "iron", kt, [0, 0.98, -0.28], [0.42, 0.08, 0.42], [It, 0, 0]), i.put("cyl", "bone", ie, [0, 0.98, -0.235], [0.34, 0.02, 0.34], [It, 0, 0]), i.put("slab", "iron", se, [0.05, 1.03, -0.22], [0.02, 0.16, 0.01], [0, 0, -0.8]);
    for (let t = 0; t < 4; t++) i.put("slab", "stone", 9416872, [0, 0.24 + t * 0.2, -0.47], [0.9, 0.015, 0.01]);
  },
  figure: (i) => ma(i, "cloth", 5654586, 11898220, 0.95),
  ghost: (i) => ma(i, "glass", 10470616, 14676730, 1.25),
  eggs(i, t) {
    i.put("cyl", "iron", bt, [0, 0.3, 0], [0.05, 0.6, 0.05]), i.put("cone", "iron", kt, [0, 0.62, 0], [0.42, 0.34, 0.42]);
    for (let e = 0; e < 5; e++) {
      const s = e * 1.26 + t;
      i.put("ball", "glass", 12574916, [Math.cos(s) * 0.14, 0.42 - e % 2 * 0.08, Math.sin(s) * 0.14], [0.13, 0.18, 0.13]), i.put("ball", "dark", se, [Math.cos(s) * 0.14, 0.4 - e % 2 * 0.08, Math.sin(s) * 0.14], [0.04, 0.07, 0.04]);
    }
  },
  nameplates(i) {
    i.put("box", "stone", i.stone, [0, 0.55, -0.36], [0.92, 1.1, 0.16]);
    for (let t = 0; t < 6; t++) {
      const e = [t % 2 ? 0.21 : -0.21, 0.88 - Math.floor(t / 2) * 0.26, -0.275];
      i.put("slab", t === 5 ? "dark" : "iron", t === 5 ? se : Be, e, [0.34, 0.15, 0.015]);
    }
  },
  nameplate(i) {
    i.put("box", "iron", bt, [0, 0.11, 0], [0.42, 0.2, 0.24]), i.put("slab", "iron", bt, [0, 0.29, -0.15], [0.42, 0.22, 0.03], [-0.35, 0, 0]), i.put("slab", "iron", Be, [0, 0.22, 0.02], [0.28, 0.02, 0.13]), i.put("cyl", "wood", Ht, [0.34, 0.03, 0.08], [0.035, 0.3, 0.035], [It, 0, 0.5]);
  },
  chart(i) {
    i.put("slab", "wood", _t, [0, 0.8, -0.42], [0.86, 0.66, 0.04]), i.put("slab", "cloth", fa, [0, 0.8, -0.395], [0.76, 0.56, 0.01]);
    for (let t = 0; t < 3; t++)
      i.put("ring", "iron", Ae[t], [-0.22 + t * 0.22, 0.86, -0.385], [0.07, 0.07, 0.03]), i.put("slab", "dark", se, [-0.22 + t * 0.22, 0.68, -0.386], [0.012, 0.18, 6e-3]);
    for (const t of [-0.36, 0.36]) i.put("slab", "wood", _t, [t, 0.25, -0.42], [0.05, 0.5, 0.05]);
  },
  valve(i, t, e) {
    i.put("cyl", "iron", bt, [0, 0.3, 0], [0.16, 0.6, 0.16]);
    for (const s of [0.06, 0.5]) i.put("cyl", "iron", kt, [0, s, 0], [0.24, 0.05, 0.24]);
    i.put("ring", "iron", Ae[e % 3], [0, 0.68, 0], [0.2, 0.2, 0.22], [It, 0, 0]);
    for (const s of [0, It]) i.put("slab", "iron", Ae[e % 3], [0, 0.68, 0], [0.36, 0.025, 0.035], [0, s, 0]);
  },
  oven(i) {
    i.put("box", "stone", i.stone, [0, 0.42, -0.18], [0.86, 0.84, 0.5]), i.put("box", "dark", se, [0, 0.36, 0.06], [0.4, 0.34, 0.06]), i.put("slab", "iron", bt, [0.32, 0.36, 0.14], [0.03, 0.36, 0.3]), i.put("box", "stone", i.stone, [0, 1.05, -0.28], [0.34, 0.5, 0.3]), i.put("ball", "clay", 11106623, [0, 0.24, 0.05], [0.24, 0.12, 0.12]);
  },
  booth(i) {
    i.put("slab", "wood", _t, [0, 0.5, -0.1], [0.95, 0.06, 0.4]), i.put("slab", "wood", Ht, [0, 0.25, -0.1], [0.92, 0.5, 0.05]);
    for (let t = 0; t < 6; t++) i.put("cyl", "iron", bt, [-0.4 + t * 0.16, 0.85, -0.1], [0.03, 0.64, 0.03]);
    i.put("slab", "iron", bt, [0, 1.18, -0.1], [0.95, 0.05, 0.06]);
  },
  hooks(i, t, e) {
    i.put("slab", "wood", _t, [0, 0.95, -0.42], [0.95, 0.1, 0.05]);
    for (let s = 0; s < 4; s++) {
      const o = -0.36 + s * 0.24;
      if (i.put("ring", "iron", kt, [o, 0.9, -0.36], 0.05), e && s === 2) {
        i.put("slab", "cloth", fa, [o, 0.78, -0.37], [0.08, 0.12, 0.01]);
        continue;
      }
      i.put(s % 2 ? "box" : "cone", s % 2 ? "cloth" : "iron", [7036747, bt, 8014394, 5858411][(s + t) % 4], [o, 0.68, -0.36], [0.15, 0.3, 0.09]);
    }
  },
  target(i, t) {
    i.put("cyl", "wood", Ht, [0, 0.78, -0.3], [0.66, 0.08, 0.66], [It, 0, 0]), i.put("ring", "cloth", Ae[0], [0, 0.78, -0.25], [0.24, 0.24, 0.08]), i.put("cyl", "cloth", Ae[0], [0, 0.78, -0.255], [0.1, 0.02, 0.1], [It, 0, 0]), i.put("slab", "dark", se, [0.08, 0.86, -0.25], [0.02, 0.42, 0.01], [0, 0, 0.5 + t % 3 * 0.3]);
    for (const e of [-0.2, 0.2]) i.put("slab", "wood", _t, [e, 0.28, -0.32], [0.05, 0.56, 0.05]);
  },
  bench(i) {
    i.put("slab", "wood", Ht, [0, 0.34, 0], [0.95, 0.06, 0.32]), ga(i, 0.4, 0.1, 0.34);
    for (let t = 0; t < 9; t++) i.put("slab", "dark", se, [-0.36 + t * 0.09, 0.372, 0.02], [0.012, 4e-3, 0.14]);
  },
  specimen(i) {
    i.put("cyl", "stone", i.stone, [0, 0.3, 0], [0.44, 0.6, 0.44]), i.put("rock", "glass", 14866175, [0, 0.74, 0], [0.18, 0.28, 0.18]), i.put("ball", "glass", 14674674, [0, 0.74, 0], [0.42, 0.44, 0.42]), i.put("cyl", "iron", kt, [0, 0.61, 0], [0.48, 0.04, 0.48]);
  },
  tray(i, t, e) {
    i.put("slab", "wood", Ht, [0, 0.44, 0], [0.62, 0.05, 0.42]), ga(i, 0.26, 0.16, 0.44);
    for (let s = 0; s < 6; s++) i.put("rock", "glass", Ae[e % 3], [-0.2 + s % 3 * 0.2, 0.51, s < 3 ? -0.08 : 0.1], 0.11);
  },
  fossil(i, t, e) {
    if (i.put("box", "stone", i.stone, [0, 0.6, -0.4], [0.95, 1.05, 0.16]), e === 0) for (let s = 0; s < 4; s++) i.put("ring", "bone", ie, [s * 0.015, 0.62, -0.31], [0.32 - s * 0.075, 0.32 - s * 0.075, 0.1]);
    else if (e === 1) {
      for (let s = 0; s < 6; s++) i.put("slab", "bone", ie, [-0.3 + s * 0.12, 0.62 + Math.sin(s) * 0.05, -0.3], [0.1, 0.34 - s * 0.03, 0.03], [0, 0, 0.35]);
      i.put("cone", "bone", ie, [-0.38, 0.6, -0.3], [0.16, 0.22, 0.05], [0, 0, It]);
    } else {
      i.put("ball", "bone", ie, [0, 0.5, -0.3], [0.13, 0.2, 0.05]);
      for (const s of [-1, 1]) for (let o = 0; o < 3; o++) i.put("cyl", "bone", ie, [s * (0.2 + o * 0.03), 0.72 - o * 0.12, -0.3], [0.025, 0.38, 0.025], [0, 0, s * (0.9 + o * 0.25)]);
    }
  },
  lift(i) {
    i.put("slab", "wood", _t, [0, 0.1, 0], [0.92, 0.08, 0.92], [0.05, 0, 0.09]);
    for (const t of [-0.42, 0.42]) for (const e of [-0.42, 0.42]) i.put("slab", "iron", bt, [t, 0.66, e], [0.05, 1.15, 0.05], [0, 0, 0.09]);
    for (const t of [-0.42, 0.42]) i.put("slab", "iron", bt, [-0.05, 1.24, t], [0.92, 0.05, 0.05], [0, 0, 0.09]);
    i.put("cyl", "cloth", 8022604, [-0.05, 1.7, 0], [0.03, 0.95, 0.03]);
  },
  glassroot(i, t) {
    for (let e = 0; e < 7; e++) {
      const s = e * 0.9 + t, o = 0.3 + (e * 37 + t) % 5 * 0.11;
      i.put("cone", "glass", e % 2 ? 10479861 : 13104383, [Math.cos(s) * 0.2, o / 2, Math.sin(s) * 0.2], [0.1, o, 0.1], [Math.sin(s) * 0.35, 0, -Math.cos(s) * 0.35]);
    }
  },
  limb(i, t) {
    for (const e of [-0.3, 0.3]) i.put("slab", "wood", _t, [e, 0.14, -0.1], [0.07, 0.28, 0.4]);
    i.put("cyl", "iron", kt, [-0.16, 0.36, -0.1], [0.2, 0.46, 0.2], [0, 0, It]), i.put("ball", "iron", bt, [0.08, 0.36, -0.1], 0.24), i.put("cyl", "iron", kt, [0.27, 0.36, -0.1], [0.16, 0.32, 0.16], [0, 0, It]);
    for (let e = 0; e < 3; e++) i.put("slab", "iron", bt, [0.48, 0.36, -0.18 + e * 0.08], [0.18, 0.04, 0.05], [0, 0, (t % 2 ? 1 : -1) * 0.2]);
  },
  press(i, t, e) {
    i.put("box", "iron", bt, [0, 0.25, -0.2], [0.6, 0.5, 0.42]);
    for (const s of [-0.24, 0.24]) i.put("cyl", "iron", bt, [s, 0.8, -0.2], [0.07, 0.6, 0.07]);
    i.put("slab", "iron", bt, [0, 1.1, -0.2], [0.62, 0.1, 0.24]), i.put("cyl", "iron", kt, [0, 0.86, -0.2], [0.12, 0.42, 0.12]), i.put("cyl", "iron", Be, [0, 0.53, -0.1], [0.24 - e * 0.03, 0.04, 0.24 - e * 0.03]), i.put("slab", "wood", Ht, [0, 1.18, -0.2], [0.8, 0.04, 0.05], [0, 0.4 + e * 0.5, 0]);
  },
  clock(i) {
    i.put("box", "wood", Ht, [0, 0.6, -0.32], [0.42, 1.2, 0.26]), i.put("cone", "wood", _t, [0, 1.3, -0.32], [0.56, 0.22, 0.36]), i.put("cyl", "bone", ie, [0, 0.98, -0.18], [0.3, 0.02, 0.3], [It, 0, 0]), i.put("slab", "dark", se, [-0.045, 1, -0.165], [0.02, 0.1, 0.01], [0, 0, 1.3]), i.put("slab", "dark", se, [0.05, 1.02, -0.165], [0.015, 0.12, 0.01], [0, 0, -1.1]), i.put("cyl", "iron", kt, [0, 0.46, -0.18], [0.14, 0.02, 0.14], [It, 0, 0]), i.put("slab", "iron", kt, [0, 0.62, -0.18], [0.015, 0.3, 0.01]);
  },
  mirror(i) {
    i.put("cyl", "iron", bt, [0, 0.3, 0], [0.07, 0.6, 0.07]), i.put("cyl", "iron", bt, [0, 0.03, 0], [0.4, 0.06, 0.4]), i.put("cyl", "iron", kt, [0, 0.8, 0], [0.76, 0.05, 0.76], [0.95, 0, 0]), i.put("cyl", "glass", 15266807, [0, 0.82, 0.02], [0.68, 0.05, 0.68], [0.95, 0, 0]);
  },
  fern(i, t) {
    i.put("cyl", "clay", 9067068, [0, 0.12, 0], [0.3, 0.24, 0.3]);
    for (let e = 0; e < 8; e++) {
      const s = e * 0.785 + t;
      i.put("cone", "cloth", e % 2 ? 10271114 : 8363892, [Math.cos(s) * 0.17, 0.38, Math.sin(s) * 0.17], [0.07, 0.42, 0.025], [Math.sin(s) * 0.75, 0, -Math.cos(s) * 0.75]);
    }
  },
  brazier(i) {
    for (let t = 0; t < 3; t++) i.put("cyl", "iron", bt, [Math.cos(t * 2.1) * 0.16, 0.2, Math.sin(t * 2.1) * 0.16], [0.04, 0.42, 0.04]);
    i.put("cyl", "iron", bt, [0, 0.42, 0], [0.5, 0.14, 0.5]), i.put("ring", "iron", kt, [0, 0.49, 0], [0.26, 0.26, 0.3], [It, 0, 0]);
    for (let t = 0; t < 5; t++) i.put("rock", "glow", 16742954, [Math.cos(t * 1.3) * 0.12, 0.52, Math.sin(t * 1.3) * 0.12], 0.12);
    i.put("cone", "glow", 16752704, [0, 0.66, 0], [0.17, 0.3, 0.17]);
  },
  boat(i) {
    for (const t of [-1, 1]) for (let e = 0; e < 3; e++) i.put("slab", "wood", e % 2 ? _t : Ht, [t * (0.1 + e * 0.07), 0.08 + e * 0.09, 0], [0.09, 0.03, 0.92 - e * 0.04], [0, 0, t * (0.5 + e * 0.25)]);
    for (const t of [-0.25, 0.2]) i.put("slab", "wood", Ht, [0, 0.24, t], [0.44, 0.03, 0.1]);
    i.put("cone", "wood", _t, [0, 0.2, 0.52], [0.24, 0.24, 0.2], [It, 0, 0]);
  },
  mask(i, t, e) {
    i.put("box", "stone", i.stone, [0, 0.35, -0.2], [0.34, 0.7, 0.3]), i.put("ball", "glass", 2301995, [0, 0.95, -0.16], [0.32, 0.42, 0.16]);
    for (const s of [-0.07, 0.07]) (e !== 2 || s < 0) && i.put("slab", "bone", ie, [s, 1, -0.08], [0.07, e === 1 ? 0.012 : 0.035, 0.01]);
    i.put("slab", "bone", ie, [0, 0.86, -0.085], [0.08, e === 0 ? 0.08 : 0.015, 0.01]), i.put("slab", "iron", Be, [0, 0.55, -0.045], [0.24, 0.07, 0.01]);
  },
  crown(i, t, e) {
    i.put("cyl", "stone", i.stone, [0, 0.3, 0], [0.42, 0.6, 0.42]);
    const s = e === 0 ? "iron" : e === 1 ? "glass" : "bone", o = e === 0 ? Be : e === 1 ? 16770752 : ie;
    i.put("ring", s, o, [0, 0.67, 0], [0.17, 0.17, 0.24], [It + 0.12, 0, 0]);
    for (let a = 0; a < 5; a++) a !== e + 1 && i.put("cone", s, o, [Math.cos(a * 1.257) * 0.16, 0.76, Math.sin(a * 1.257) * 0.16], [0.06, 0.17, 0.06]);
  },
  plate(i) {
    i.put("cyl", "stone", i.stone, [0, 0.3, 0], [0.4, 0.6, 0.4]), i.put("cyl", "iron", kt, [0, 0.65, 0.02], [0.66, 0.05, 0.66], [0.3, 0, 0]);
    for (let t = 0; t < 4; t++) i.put("slab", "dark", se, [-0.12 + t % 2 * 0.24, 0.69 - (t > 1 ? 0.07 : 0), t > 1 ? 0.16 : -0.08], [0.16, 6e-3, 0.02], [0.3, t % 2 ? 0.5 : -0.3, 0]);
  },
  telescope(i) {
    for (let t = 0; t < 3; t++) i.put("cyl", "wood", Ht, [Math.cos(t * 2.1) * 0.14, 0.4, Math.sin(t * 2.1) * 0.14], [0.035, 0.84, 0.035], [-Math.sin(t * 2.1) * 0.3, 0, Math.cos(t * 2.1) * 0.3]);
    i.put("cyl", "iron", kt, [0, 0.9, 0.05], [0.13, 0.62, 0.13], [It - 0.25, 0, 0]), i.put("cyl", "iron", kt, [0, 0.98, 0.36], [0.17, 0.08, 0.17], [It - 0.25, 0, 0]), i.put("cyl", "glass", 13624558, [0, 0.99, 0.41], [0.14, 0.02, 0.14], [It - 0.25, 0, 0]);
  },
  mural(i, t) {
    i.put("slab", "stone", 9274480, [0, 0.72, -0.465], [0.9, 0.72, 0.03]);
    for (const e of [0.34, 1.1]) i.put("slab", "wood", _t, [0, e, -0.45], [0.98, 0.06, 0.07]);
    for (const e of [-0.46, 0.46]) i.put("slab", "wood", _t, [e, 0.72, -0.45], [0.06, 0.82, 0.07]);
    i.put("slab", "clay", 3100506, [0, 0.46, -0.435], [0.86, 0.17, 0.03]);
    for (let e = 0; e < 6; e++) {
      const s = -0.33 + e * 0.13;
      i.put("slab", "clay", [8007458, 4151860, 9071146][(e + t) % 3], [s, 0.66, -0.43], [0.08, 0.26, 0.03]), i.put("ball", "clay", 14200970, [s, 0.85, -0.425], [0.085, 0.09, 0.05]);
    }
    i.put("cone", "clay", 15249978, [0.02, 1, -0.425], [0.09, 0.13, 0.04]);
  },
  knots(i, t) {
    i.put("box", "stone", i.stone, [0, 0.4, -0.34], [0.26, 0.8, 0.2]), i.put("cyl", "cloth", 10521180, [0, 0.52, -0.21], [0.04, 0.5, 0.04]);
    for (let e = 0; e <= t % 3; e++) i.put("ball", "cloth", 11902056, [0, 0.64 - e * 0.14, -0.205], 0.09);
    i.put("ring", "cloth", 10521180, [0, 0.27, -0.2], [0.07, 0.07, 0.1]);
  },
  artwork(i, t) {
    i.put("cyl", "wood", _t, [0, 0.22, 0], [0.46, 0.44, 0.46]), i.put("cyl", "iron", kt, [0, 0.66, 0], [0.05, 0.44, 0.05]);
    for (let e = 0; e < 6; e++) {
      const s = e * 1.05 + t;
      i.put("cyl", "iron", kt, [Math.cos(s) * 0.1, 0.8 + e % 3 * 0.06, Math.sin(s) * 0.1], [0.02, 0.26, 0.02], [Math.sin(s), 0, -Math.cos(s)]), i.put(e % 2 ? "ball" : "slab", e % 2 ? "glass" : "iron", e % 2 ? 12447479 : Be, [Math.cos(s) * 0.22, 0.86 + e % 3 * 0.06, Math.sin(s) * 0.22], [0.06, 0.09, 0.03]);
    }
    i.put("ball", "clay", Nd, [0.16, 0.48, 0.1], 0.05);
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
function it(i, t) {
  return new h.Color(i).multiplyScalar(t).getHex();
}
function pt(i, t) {
  const e = Math.sin(i * 12.9898 + t * 78.233) * 43758.5453;
  return e - Math.floor(e);
}
function Ee(i, t, e = 0.11, s = 0) {
  const o = [s, 0, 0], a = (n, r, l) => Ys(t, o, n * e, r * e, l * e);
  i.put("ball", "bone", U.bone, t, [e * 1.15, e, e * 1.1], o), i.put("ball", "bone", U.boneOld, a(0, -0.35, 0.25), [e * 0.78, e * 0.42, e * 0.76], o);
  for (const n of [-1, 1])
    i.put("ball", "dark", U.char, a(n * 0.26, 0.02, 0.49), [e * 0.28, e * 0.3, e * 0.12], o), i.put("ball", "bone", U.bone, a(n * 0.4, -0.22, 0.35), [e * 0.24, e * 0.18, e * 0.3], o);
  i.put("ball", "dark", U.char, a(0, -0.2, 0.51), [e * 0.14, e * 0.18, e * 0.1], o), i.put("slab", "dark", U.char, a(0, -0.38, 0.52), [e * 0.46, e * 0.045, e * 0.06], o);
}
function Ys(i, t, e, s, o) {
  const a = new h.Vector3(e, s, o).applyEuler(new h.Euler(...t));
  return [i[0] + a.x, i[1] + a.y, i[2] + a.z];
}
function vi(i, t, e) {
  i.put("cyl", "bone", U.boneOld, Ys(t, e, 0, 0, -0.035), [0.025, 0.22, 0.025], e), i.put("cyl", "bone", U.bone, Ys(t, e, 0, 0, 0.055), [0.018, 0.16, 0.018], e);
  const s = new h.Euler().setFromQuaternion(
    new h.Quaternion().setFromEuler(new h.Euler(...e)).multiply(new h.Quaternion().setFromAxisAngle(new h.Vector3(1, 0, 0), Math.PI / 2))
  ), o = [s.x, s.y, s.z];
  for (let a = 0; a < 3; a++) {
    const n = 0.055 - a * 0.055, r = 0.18 - a * 0.015;
    i.put("ring", "bone", a === 1 ? U.boneOld : U.bone, Ys(t, e, 0, n, 5e-3), [r, 0.13, 0.13], o);
  }
}
function Bt(i, t, e, s, o = U.bone) {
  i.put("cyl", "bone", o, t, [0.035, e, 0.035], s);
}
const wa = {
  ...Ud,
  grave_open(i, t) {
    i.put("box", "stone", it(i.stone, 0.85), [-0.24, 0.07, 0], [0.09, 0.14, 0.86]), i.put("box", "stone", it(i.stone, 0.85), [0.24, 0.07, 0], [0.09, 0.14, 0.86]), i.put("box", "stone", it(i.stone, 0.8), [0, 0.07, 0.4], [0.42, 0.14, 0.08]), i.put("box", "stone", it(i.stone, 0.8), [0, 0.07, -0.4], [0.42, 0.14, 0.08]), i.put("slab", "dark", U.char, [0, 0.03, 0], [0.4, 0.02, 0.74]), i.put("slab", "stone", i.stone, [0.37, 0.12, 0.02 + pt(t, 1) * 0.04], [0.42, 0.05, 0.84], [0, 0, -0.5]);
  },
  shield(i, t) {
    i.put("cyl", "iron", U.iron, [0, 0.32, 0], [0.52, 0.04, 0.52], [Math.PI / 2 - 0.14, 0, 0]), i.put("ball", "iron", U.bronze, [0, 0.33, 0.035], [0.13, 0.13, 0.08]), i.put("ring", "iron", U.bronze, [0, 0.32, 0.015], [0.5, 0.5, 0.5], [-0.14, 0, 0]), i.put("cyl", "wood", U.woodOld, [0.1, 0.26, -0.18], [0.035, 0.66, 0.035], [0.7, 0, 0.1 + pt(t, 1) * 0.2]);
  },
  machine(i, t) {
    i.put("box", "iron", U.iron, [0, 0.16, -0.12], [0.62, 0.3, 0.34]), i.put("cyl", "iron", U.bronze, [-0.14, 0.42, -0.12], [0.2, 0.36, 0.2], [0, 0, 0.2]), i.put("ring", "iron", U.iron, [0.22, 0.4, 0], [0.4, 0.4, 0.4], [0.3, 0.5, 0]), i.put("cyl", "iron", U.bronze, [0.2, 0.05, 0.24], [0.06, 0.44, 0.06], [Math.PI / 2, 0, 1 + pt(t, 1)]), i.put("box", "iron", it(U.iron, 0.7), [-0.24, 0.04, 0.22], [0.16, 0.05, 0.12], [0, pt(t, 2) * 3, 0]);
  },
  candle_heap(i, t) {
    for (let e = 0; e < 13; e++) {
      const s = pt(t, e) * Math.PI * 2, o = 0.05 + pt(t, e + 20) * 0.27, a = 0.05 + pt(t, e + 40) * 0.1;
      i.put("cyl", "wax", it(U.wax, 0.7 + pt(t, e + 60) * 0.3), [Math.cos(s) * o, a / 2 + (0.3 - o) * 0.25, Math.sin(s) * o], [0.05, a, 0.05], e % 4 === 0 ? [1.4, s, 0] : [0, 0, 0]);
    }
  },
  brazier_cold(i) {
    i.put("cyl", "iron", U.iron, [0, 0.16, 0], [0.06, 0.3, 0.06]), i.put("cyl", "iron", U.iron, [0, 0.02, 0], [0.24, 0.04, 0.24]), i.put("cyl", "iron", it(U.iron, 0.85), [0, 0.34, 0], [0.32, 0.12, 0.32]), i.put("ball", "stone", 9273444, [0, 0.39, 0], [0.27, 0.09, 0.27]);
  },
  portrait(i, t) {
    const e = [-0.2, 0, (pt(t, 1) - 0.5) * 0.12];
    i.put("box", "wood", U.gold, [0, 0.34, -0.3], [0.46, 0.62, 0.05], e), i.put("box", "wood", it(U.woodOld, 0.7), [0, 0.34, -0.272], [0.36, 0.52, 0.04], e), i.put("ball", "wood", it(U.wood, 1.35), [0, 0.4, -0.262], [0.16, 0.2, 0.03], e), i.put("box", "cloth", 4927290, [0, 0.2, -0.245], [0.26, 0.14, 0.03], e);
  },
  torch_stub(i, t) {
    const e = pt(t, 1) * 3;
    i.put("cyl", "wood", U.woodOld, [0, 0.035, 0], [0.05, 0.2, 0.05], [Math.PI / 2, 0, e]), i.put("ball", "dark", U.char, [Math.sin(-e) * 0.1, 0.04, Math.cos(e) * 0.1], [0.08, 0.07, 0.08]);
  },
  vigil_lamp(i, t, e) {
    i.put("cyl", "stone", i.stone, [0, 0.03, 0], [0.28, 0.06, 0.28]), i.put("cyl", "wood", U.wood, [0, 0.3, 0], [0.08, 0.52, 0.08]), i.put("cyl", "iron", U.bronze, [0, 0.6, 0], [0.2, 0.08, 0.2]), i.put("ball", "glow", 16762219, [0, 0.69, 0], [0.07, 0.13, 0.07]);
    for (let s = 0; s <= e; s++) i.put("ring", "bone", U.chalk, [0, 0.18 + s * 0.085, 0], [0.13, 0.13, 0.1], [Math.PI / 2, 0, 0]);
  },
  skeleton_sit(i, t) {
    i.put("ball", "bone", U.boneOld, [0, 0.07, -0.12], [0.18, 0.1, 0.14]), vi(i, [0, 0.24, -0.16], [-0.35, 0, 0]), Ee(i, [0.05, 0.44, -0.1], 0.1, 0.5 + pt(t, 1) * 0.3), Bt(i, [-0.07, 0.05, 0.08], 0.36, [Math.PI / 2, 0, 0.15]), Bt(i, [0.07, 0.05, 0.08], 0.34, [Math.PI / 2, 0, -0.2]), Bt(i, [-0.15, 0.16, -0.06], 0.26, [0.6, 0, 0.5]), Bt(i, [0.16, 0.1, 0], 0.24, [1.2, 0, -0.4]);
  },
  skeleton_lie(i, t) {
    Ee(i, [0, 0.07, 0.36], 0.1, -1.2), vi(i, [0, 0.07, 0.1], [-Math.PI / 2, 0, 0.2]), i.put("ball", "bone", U.boneOld, [0, 0.05, -0.14], [0.17, 0.08, 0.12]), Bt(i, [-0.08, 0.03, -0.36], 0.36, [Math.PI / 2, 0, 0.1 + pt(t, 2) * 0.2]), Bt(i, [0.08, 0.03, -0.34], 0.34, [Math.PI / 2, 0, -0.15]), Bt(i, [-0.22, 0.03, 0.12], 0.28, [Math.PI / 2, 0, 0.9]), Bt(i, [0.24, 0.03, 0.2], 0.26, [Math.PI / 2, 0, -1.3 + pt(t, 3)]);
  },
  skeleton_kneel(i) {
    Bt(i, [-0.07, 0.06, -0.1], 0.3, [Math.PI / 2, 0, 0]), Bt(i, [0.07, 0.06, -0.1], 0.3, [Math.PI / 2, 0, 0]), i.put("ball", "bone", U.boneOld, [0, 0.16, -0.18], [0.17, 0.1, 0.13]), vi(i, [0, 0.22, 0.02], [1, 0, 0]), Ee(i, [0, 0.12, 0.22], 0.1, 1.2), Bt(i, [-0.12, 0.08, 0.16], 0.22, [1.4, 0, 0.2]), Bt(i, [0.12, 0.08, 0.16], 0.22, [1.4, 0, -0.2]);
  },
  barricade(i, t) {
    i.put("slab", "wood", U.wood, [0, 0.26, -0.2], [0.86, 0.5, 0.06], [0.08, pt(t, 1) * 0.2 - 0.1, 0]), i.put("cyl", "wood", U.woodOld, [-0.36, 0.24, -0.05], [0.05, 0.34, 0.05], [Math.PI / 2, 0, 0]), i.put("cyl", "wood", U.woodOld, [0.36, 0.24, -0.05], [0.05, 0.34, 0.05], [Math.PI / 2, 0, 0]);
    for (let e = 0; e < 3; e++)
      i.put("slab", "wood", it(U.wood, 0.85 + e * 0.12), [0, 0.1 + e * 0.16, -0.16], [0.82, 0.145, 0.025], [0.08, 0, 0]);
    i.put("slab", "wood", U.woodOld, [0, 0.26, -0.135], [0.07, 0.48, 0.025], [0.08, 0, -0.65]), i.put("box", "wood", it(U.wood, 1.2), [0.25, 0.16, 0.12], 0.3, [0, 0.4, 0]), i.put("slab", "wood", U.woodOld, [-0.15, 0.02, 0.25], [0.7, 0.03, 0.09], [0, 0.6, 0]), i.put("slab", "wood", U.woodOld, [-0.05, 0.045, 0.32], [0.6, 0.03, 0.08], [0, -0.3, 0]);
  },
  candle_out(i, t) {
    const e = 0.06 + pt(t, 1) * 0.08;
    i.put("cyl", "clay", U.wax, [0, e / 2, 0], [0.04, e, 0.04]), i.put("cyl", "dark", U.char, [0, e + 0.012, 0], [6e-3, 0.025, 6e-3]), i.put("cyl", "clay", it(U.wax, 0.9), [0, 4e-3, 0], [0.08, 8e-3, 0.08]);
  },
  shrine_broken(i, t) {
    i.put("box", "stone", it(i.stone, 0.85), [0, 0.22, 0], [0.42, 0.44, 0.34]), i.put("rock", "stone", i.stone, [0.12, 0.5, 0.02], 0.14), i.put("rock", "stone", it(i.stone, 0.8), [0.3, 0.06, 0.24], 0.12), i.put("cone", "stone", it(i.stone, 1.1), [-0.26, 0.07, 0.24], [0.12, 0.3, 0.12], [0, 0, Math.PI / 2 + pt(t, 4) * 0.3]), i.put("ball", "stone", it(i.stone, 1.08), [-0.42, 0.075, 0.24], [0.11, 0.12, 0.11]), i.put("slab", "stone", it(i.stone, 0.7), [-0.16, 0.08, 0.24], [0.035, 0.13, 0.14]), i.put("ring", "stone", it(i.stone, 1.15), [0, 0.3, 0.18], [0.12, 0.12, 0.04]);
  },
  bedroll(i) {
    i.put("slab", "cloth", U.cloth, [0, 0.025, 0], [0.42, 0.05, 0.9]), i.put("slab", "cloth", it(U.cloth, 1.15), [0, 0.054, -0.23], [0.32, 0.02, 0.22]), i.put("cyl", "cloth", it(U.cloth, 0.8), [0, 0.07, 0.4], [0.12, 0.42, 0.12], [0, 0, Math.PI / 2]);
    for (const t of [-0.13, 0.13]) i.put("slab", "cloth", U.clothDark, [t, 0.13, 0.4], [0.035, 0.012, 0.13]);
  },
  cold_fire(i, t) {
    for (let e = 0; e < 7; e++) {
      const s = e / 7 * Math.PI * 2;
      i.put("rock", "stone", it(i.stone, 0.7 + pt(t, e) * 0.3), [Math.cos(s) * 0.24, 0.04, Math.sin(s) * 0.24], 0.1);
    }
    i.put("cyl", "dark", U.ash, [0, 6e-3, 0], [0.36, 0.012, 0.36]), i.put("cyl", "dark", U.char, [0, 0.05, 0], [0.04, 0.3, 0.04], [Math.PI / 2, 0.5, 0.3]), i.put("cyl", "dark", U.char, [0.02, 0.05, 0.02], [0.035, 0.26, 0.035], [Math.PI / 2, 2.1, -0.3]);
  },
  pack(i) {
    i.put("box", "cloth", U.clothDark, [0, 0.13, 0], [0.26, 0.26, 0.18], [0.2, 0, 0]), i.put("slab", "cloth", U.cloth, [0, 0.22, 0.1], [0.24, 0.1, 0.025], [0.2, 0, 0]);
    for (const t of [-0.075, 0.075])
      i.put("slab", "cloth", it(U.clothDark, 0.65), [t, 0.15, 0.115], [0.025, 0.19, 0.018]), i.put("slab", "iron", U.iron, [t, 0.12, 0.127], [0.035, 0.025, 8e-3]);
    i.put("cyl", "cloth", U.cloth, [0, 0.29, -0.015], [0.065, 0.24, 0.065], [0, 0, Math.PI / 2]);
  },
  page(i) {
    i.put("slab", "cloth", 9275256, [0, 6e-3, 0], [0.18, 0.01, 0.24], [0, 0.3, 0]), i.put("rock", "stone", i.stone, [0.04, 0.035, 0.03], 0.07);
  },
  chains(i) {
    for (let t = 0; t < 2; t++) {
      const e = t ? 0.16 : -0.16;
      i.put("ring", "iron", U.iron, [e, 0.55, -0.44], [0.08, 0.08, 0.08]);
      for (let s = 0; s < 4; s++) i.put("ring", "iron", it(U.iron, 0.9), [e * (1 - s * 0.2), 0.45 - s * 0.11, -0.44 + s * 0.03], [0.05, 0.05, 0.05], [0, s % 2 ? Math.PI / 2 : 0, 0]);
      i.put("ring", "iron", U.iron, [e * 0.3, 0.02, -0.3], [0.08, 0.08, 0.08], [Math.PI / 2, 0, 0]);
    }
  },
  tally(i) {
    i.put("ring", "bone", U.chalk, [0, 0.72, -0.49], [0.1, 0.1, 0.01]), i.put("cone", "bone", U.chalk, [0, 0.72, -0.488], [0.04, 0.1, 0.01]);
    for (let t = 0; t < 2; t++) for (let e = 0; e < 6; e++) i.put("slab", "bone", U.chalk, [-0.15 + e * 0.06, 0.5 - t * 0.09, -0.488], [0.012, 0.06, 5e-3], [0, 0, 0.2]);
  },
  pick(i, t) {
    i.put("cyl", "wood", U.wood, [0, 0.03, 0], [0.03, 0.6, 0.03], [Math.PI / 2, 0, 0]), i.put("box", "iron", U.iron, [0, 0.035, 0.27], [0.075, 0.055, 0.07]);
    for (const e of [-1, 1]) i.put("cone", "iron", U.iron, [e * 0.1, 0.035, 0.27], [0.055, 0.2, 0.045], [0, 0, -e * (Math.PI / 2 + pt(t, 1) * 0.1)]);
  },
  lantern_crushed(i) {
    i.put("slab", "iron", U.iron, [0, 0.025, 0], [0.17, 0.025, 0.16], [0, 0.4, 0.1]), i.put("slab", "iron", U.iron, [0.02, 0.1, 0], [0.15, 0.025, 0.14], [0.25, 0.4, 0.3]);
    for (const t of [-0.06, 0.06]) i.put("cyl", "iron", U.iron, [t, 0.06, 0.055], [0.012, 0.1, 0.012], [0.3, 0, t < 0 ? 0.3 : -0.35]);
    i.put("ring", "iron", U.iron, [0, 0.11, 0], [0.06, 0.06, 0.06]), i.put("ball", "glass", 14209200, [0.12, 0.01, 0.08], [0.04, 0.01, 0.03]), i.put("ball", "glass", 14209200, [-0.1, 0.01, 0.1], [0.03, 0.01, 0.04]);
  },
  rubble(i, t) {
    for (let e = 0; e < 6; e++) {
      const s = pt(t, e) * Math.PI * 2, o = pt(t, e + 9) * 0.3;
      i.put("rock", "stone", it(i.stone, 0.75 + pt(t, e + 3) * 0.3), [Math.cos(s) * o, 0.08 + (e < 2 ? 0.1 : 0), Math.sin(s) * o], 0.14 + pt(t, e + 5) * 0.12);
    }
  },
  alembic(i, t) {
    i.put("ball", "glass", 10135706, [0, 0.62, 0], [0.12, 0.12, 0.12]), i.put("cone", "glass", 10135706, [0, 0.72, 0], [0.04, 0.14, 0.04], [0, 0, 0.6 + pt(t, 1)]), i.put("cyl", "dark", 2893344, [0, 0.58, 0], [0.13, 0.03, 0.13]);
  },
  stain(i, t) {
    i.put("cyl", "dark", 2300953, [0, 3e-3, 0], [0.5 + pt(t, 1) * 0.3, 4e-3, 0.36 + pt(t, 2) * 0.2]);
  },
  crate_broken(i, t) {
    i.put("slab", "wood", U.woodOld, [0, 0.02, 0], [0.34, 0.04, 0.34]), i.put("slab", "wood", U.wood, [-0.15, 0.14, 0], [0.035, 0.25, 0.34], [0, 0, 0.06]), i.put("slab", "wood", it(U.wood, 1.1), [0, 0.14, -0.15], [0.34, 0.25, 0.035]), i.put("slab", "wood", U.woodOld, [0.13, 0.09, 0], [0.035, 0.14, 0.3], [0, 0, -0.2]);
    for (const e of [0.07, 0.2]) i.put("slab", "wood", U.woodOld, [0, e, -0.13], [0.32, 0.025, 0.015]);
    i.put("slab", "wood", U.woodOld, [0.25, 0.015, 0.2], [0.36, 0.025, 0.08], [0, pt(t, 2) * 3, 0]), i.put("slab", "wood", U.woodOld, [-0.22, 0.015, 0.26], [0.32, 0.025, 0.07], [0, pt(t, 3) * 3, 0]), i.put("slab", "wood", it(U.woodOld, 0.8), [-0.05, 0.31, 0.05], [0.34, 0.025, 0.1], [0.4, 0.3, 0]);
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
      const s = pt(t, e) * Math.PI * 2, o = pt(t, e + 20) * 0.28;
      Bt(i, [Math.cos(s) * o, 0.03 + e % 3 * 0.03, Math.sin(s) * o], 0.2 + pt(t, e + 40) * 0.15, [Math.PI / 2, s, pt(t, e + 60) * 0.6], e % 2 ? U.bone : U.boneOld);
    }
    Ee(i, [0.05, 0.14, 0], 0.09, 0.8), Ee(i, [-0.18, 0.06, 0.15], 0.08, -0.6);
  },
  nest(i, t) {
    for (let e = 0; e < 14; e++) {
      const s = e / 14 * Math.PI * 2;
      i.put("cyl", "wood", it(7232058, 0.7 + pt(t, e) * 0.4), [Math.cos(s) * 0.3, 0.05, Math.sin(s) * 0.3], [0.025, 0.36, 0.025], [Math.PI / 2, -s + 0.4, 0.15]);
    }
    i.put("cyl", "cloth", 3945254, [0, 0.02, 0], [0.5, 0.03, 0.5]), Ee(i, [0.06, 0.07, -0.04], 0.07, 1.4);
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
      i.put("box", "cloth", 3812642, [e, 0.04, 0], [0.1, 0.08, 0.22], [0, pt(t, e > 0 ? 1 : 2) * 0.2 - 0.1, 0]), i.put("cyl", "dark", U.ash, [e, 0.085, -0.03], [0.07, 0.01, 0.09]);
  }
};
function Hd(i, t) {
  const e = t.width;
  for (const s of t.stories ?? [])
    [...s.props, ...s.room?.awayProp ? [s.room.awayProp] : []].forEach((o, a) => {
      const n = Math.round(o.x), r = Math.round(o.y), l = r * e + n, d = n * 31 + r * 17 + a;
      i.atPoint(o.x, o.y, o.r, l), wa[o.k]?.(i, d, o.v ?? 0);
    });
  [...t.strange?.props ?? [], ...t.meeting?.props ?? []].forEach((s, o) => {
    const a = Math.round(s.x), n = Math.round(s.y);
    i.atPoint(s.x, s.y, s.r, n * e + a), wa[s.k]?.(i, a * 31 + n * 17 + o, s.v ?? 0);
  });
}
function ae(i, t) {
  const e = [];
  return i.rows.forEach((s, o) => [...s].forEach((a, n) => a === t && e.push({ x: i.x + n, y: i.y + o }))), e;
}
function jd(i, t, e, s, o) {
  const a = t.landmark;
  if (!a) return;
  const n = t.width, r = a.x + (a.w - 1) / 2, l = a.y + (a.h - 1) / 2, d = Math.round(l) * n + Math.round(r), c = a.w >= a.h, u = c ? 0 : Math.PI / 2, f = ae(a, "X");
  switch (a.id) {
    case "weeping_culvert": {
      const g = f[0], p = g.y * n + g.x;
      i.atPoint(g.x, g.y, 0, p), i.put("cyl", "stone", it(i.stone, 0.8), [0, 0.12, 0], [0.62, 0.24, 0.62]);
      for (let y = 0; y < 6; y++) i.put("cyl", "glass", U.water, [0, 0.35 + y * 0.22, 0], [0.26 - y * 0.012, 0.24, 0.2 - y * 0.01]);
      i.put("ring", "glass", 15398648, [0, 0.08, 0], [0.46, 0.46, 0.2], [Math.PI / 2, 0, 0]), i.put("ring", "glass", 15398648, [0, 0.05, 0], [0.7, 0.7, 0.14], [Math.PI / 2, 0, 0]), i.put("box", "stone", it(i.stone, 0.7), [0, 1.72, 0], [0.7, 0.26, 0.7]), i.put("ring", "dark", U.char, [0, 1.58, 0], [0.24, 0.24, 0.3], [Math.PI / 2, 0, 0]), i.put("slab", "dark", U.char, [0.42, 0.9, 0], [0.04, 1.3, 0.16]), s.push({ kind: "drip", x: g.x, y: 1.5, z: g.y, idx: p, color: U.water }), s.push({ kind: "drip", x: g.x + 0.12, y: 1.5, z: g.y - 0.08, idx: p, color: U.water }), e.push({ x: g.x, y: 0.4, z: g.y, idx: p, color: 10476774, size: 1.1, flick: 0.15 });
      for (const y of ae(a, "~")) o.push({ x: y.x, z: y.y, idx: y.y * n + y.x, scale: 2.1 });
      break;
    }
    case "sunken_bell": {
      const g = f[0], p = g.y * n + g.x;
      i.atPoint(g.x, g.y, 0.6, p), i.put("cone", "iron", U.bronze, [0, 0.3, 0], [0.9, 0.95, 0.9], [0, 0, 1.25]), i.put("ring", "iron", it(U.bronze, 0.85), [-0.42, 0.12, 0], [0.48, 0.48, 0.5], [0, Math.PI / 2, 0.3]), i.put("ring", "iron", it(U.bronze, 1.15), [0.05, 0.42, 0], [0.2, 0.2, 0.3], [0, Math.PI / 2, 0]), i.put("ball", "iron", U.iron, [-0.48, 0.1, 0.12], 0.16);
      for (let y = 0; y < 5; y++) i.put("ring", "iron", U.iron, [-0.4 + y * 0.08, 0.06 + y % 2 * 0.02, 0.18 + y * 0.03], 0.06, [0, y % 2 ? Math.PI / 2 : 0, 0]);
      e.push({ x: g.x, y: 0.2, z: g.y, idx: p, color: 9425092, size: 0.7, flick: 0.05 });
      break;
    }
    case "warden_gate": {
      for (const p of f) {
        const y = p.y * n + p.x;
        i.atPoint(p.x, p.y, u, y), i.put("box", "stone", it(i.stone, 0.9), [0, 0.68, 0], [0.98, 1.36, 0.6]), i.put("slab", "stone", it(i.stone, 0.7), [0, 0.06, 0], [1, 0.12, 0.7]);
      }
      const g = ae(a, "G")[0];
      if (g) {
        const p = g.y * n + g.x;
        i.atPoint(g.x, g.y, u, p), i.put("slab", "stone", it(i.stone, 1.1), [0, 1.46, 0], [(a.w >= a.h, 5), 0.22, 0.72]), i.put("box", "iron", U.iron, [0, 0.62, 0.08], [0.22, 0.26, 0.08]), i.put("ring", "iron", U.iron, [0, 0.8, 0.08], [0.1, 0.1, 0.1]);
        for (const y of [-0.37, 0.37])
          i.put("ring", "iron", U.bronze, [-0.12, 1.46, y], [0.07, 0.07, 0.04]), i.put("slab", "iron", U.bronze, [0.04, 1.46, y], [0.24, 0.035, 0.02]);
      }
      break;
    }
    case "gaol_beacon": {
      const g = f[0], p = g.y * n + g.x;
      i.atPoint(g.x, g.y, 0, p), i.put("cyl", "stone", it(i.stone, 0.75), [0, 0.08, 0], [0.9, 0.16, 0.9]), i.put("cyl", "stone", it(i.stone, 0.95), [0, 0.95, 0], [0.42, 1.6, 0.42]);
      for (const y of [0.4, 1, 1.55]) i.put("ring", "iron", U.iron, [0, y, 0], [0.24, 0.24, 0.2], [Math.PI / 2, 0, 0]);
      i.put("cyl", "iron", U.iron, [0, 1.8, 0], [0.5, 0.06, 0.5]);
      for (let y = 0; y < 6; y++) {
        const b = y / 6 * Math.PI * 2;
        i.put("cyl", "iron", U.iron, [Math.cos(b) * 0.22, 2, Math.sin(b) * 0.22], [0.025, 0.38, 0.025]);
      }
      i.put("cone", "iron", it(U.iron, 0.8), [0, 2.3, 0], [0.56, 0.26, 0.56]), i.put("cyl", "dark", U.char, [0, 1.88, 0], [0.04, 0.08, 0.04]), i.put("cyl", "dark", U.ash, [0, 1.84, 0], [0.3, 0.02, 0.3]);
      break;
    }
    case "broken_span": {
      for (const p of ae(a, "b")) {
        const y = p.y * n + p.x, b = c ? Math.sign(r - p.x) : 0, v = c ? 0 : Math.sign(l - p.y);
        i.atPoint(p.x, p.y, Math.atan2(b, v), y), i.put("slab", "stone", it(i.stone, 0.9), [0, -0.04, 0.55], [0.8, 0.16, 1.1]);
        for (const M of [-0.36, 0.36])
          i.put("slab", "stone", it(i.stone, 0.8), [M, 0.18, 0.4], [0.1, 0.3, 0.8]), i.put("cyl", "stone", it(i.stone, 0.7), [M, 0.2, 0.02], [0.14, 0.4, 0.14]);
        i.put("rock", "stone", it(i.stone, 0.7), [0.2, -0.02, 1.12], 0.2), i.put("rock", "stone", it(i.stone, 0.6), [-0.15, -0.08, 1.15], 0.16), i.put("rock", "stone", it(i.stone, 0.75), [0, -0.3, 1], 0.22);
      }
      const g = ae(a, "b")[0];
      g && (i.atPoint(g.x, g.y, 0, g.y * n + g.x), i.put("ring", "stone", it(i.stone, 1.25), [0, 0.32, 0.03], [0.08, 0.08, 0.03], [Math.PI / 2, 0, 0]));
      break;
    }
    case "glimmer_garden": {
      const g = ae(a, "*");
      for (const p of [...ae(a, '"'), ...ae(a, ",")]) {
        const y = p.y * n + p.x, b = g.reduce((M, C) => Math.hypot(C.x - p.x, C.y - p.y) < Math.hypot(M.x - p.x, M.y - p.y) ? C : M, g[0]), v = Math.atan2(b.x - p.x, b.y - p.y);
        for (let M = 0; M < 3; M++) {
          const C = (pt(y, M) - 0.5) * 0.6, z = (pt(y, M + 7) - 0.5) * 0.6;
          i.atPoint(p.x + C, p.y + z, v, y);
          const L = 0.3 + pt(y, M + 3) * 0.3;
          i.put("cyl", "bone", 12175552, [0, L / 2, 0.04], [0.02, L, 0.02], [0.35, 0, 0]), i.put("ball", "glow", 7327712, [0, L, 0.12], 0.06);
        }
      }
      for (const p of g) e.push({ x: p.x, y: 0.5, z: p.y, idx: p.y * n + p.x, color: U.cyan, size: 1.2, flick: 0.1 });
      s.push({ kind: "magic", x: r, y: 0.2, z: l, idx: d, color: U.cyan });
      break;
    }
    case "sovereign_likeness": {
      const g = f.reduce((M, C) => M + C.x, 0) / f.length, p = f.reduce((M, C) => M + C.y, 0) / f.length, y = Math.round(p) * n + Math.round(g), b = t.rooms[a.roomId], v = b ? Math.atan2(b.x + b.w / 2 - g, b.y + b.h / 2 - p) : 0;
      i.atPoint(g, p, v, y), i.put("box", "stone", it(i.stone, 0.75), [0, 0.22, 0], [1.7, 0.44, 1.7]), i.put("slab", "iron", U.gold, [0, 0.45, 0.86], [1.5, 0.05, 0.03]), i.put("cone", "stone", it(i.stone, 1.05), [0, 1.2, 0], [1, 1.55, 0.9]), i.put("ball", "stone", it(i.stone, 1.05), [0, 1.95, 0], [0.8, 0.35, 0.55]), i.put("ball", "stone", it(i.stone, 1.1), [0, 2.28, 0.02], [0.32, 0.36, 0.32]), i.put("rock", "stone", it(i.stone, 0.85), [0, 2.48, 0], [0.26, 0.1, 0.26]), i.put("cyl", "stone", it(i.stone, 1.05), [0.3, 1.85, 0.4], [0.12, 0.7, 0.12], [1.25, 0, -0.25]), i.put("box", "stone", it(i.stone, 1.1), [0.36, 1.72, 0.76], [0.2, 0.06, 0.24]), e.push({ x: g, y: 0.6, z: p, idx: y, color: 16764794, size: 0.9, flick: 0.5 });
      break;
    }
    case "quiet_library": {
      const g = ae(a, "l")[0];
      if (g) {
        const p = g.y * n + g.x;
        i.atPoint(g.x, g.y, u, p), i.put("cyl", "wood", U.wood, [0, 0.22, 0], [0.08, 0.44, 0.08]), i.put("slab", "wood", U.wood, [0, 0.46, 0], [0.42, 0.04, 0.32], [0.35, 0, 0]), i.put("slab", "cloth", 13221798, [0, 0.49, 0.01], [0.36, 0.01, 0.26], [0.35, 0, 0]), i.put("cyl", "clay", 6969928, [0.2, 0.05, -0.18], [0.1, 0.1, 0.1]), e.push({ x: g.x, y: 0.5, z: g.y, idx: p, color: 15260864, size: 0.5, flick: 0 });
      }
      s.push({ kind: "dust", x: r, y: 1.2, z: l, idx: d, color: 14209216 });
      break;
    }
    case "ember_choir": {
      const g = f.reduce((p, y) => Math.hypot(p.x - r, p.y - l) < Math.hypot(y.x - r, y.y - l) ? p : y, f[0]);
      for (const p of f) {
        const y = p.y * n + p.x;
        if (p === g) {
          i.atPoint(p.x, p.y, 0, y), i.put("cyl", "iron", U.iron, [0, 0.3, 0], [0.12, 0.6, 0.12]), i.put("cyl", "iron", it(U.iron, 0.85), [0, 0.66, 0], [0.62, 0.14, 0.62]), i.put("rock", "dark", U.ash, [0, 0.74, 0], [0.46, 0.08, 0.46]), i.put("rock", "dark", U.char, [0.1, 0.78, 0.05], 0.1);
          continue;
        }
        i.atPoint(p.x, p.y, Math.atan2(g.x - p.x, g.y - p.y), y), i.put("box", "stone", it(i.stone, 0.85), [0, 0.18, -0.05], [0.46, 0.36, 0.5]), i.put("cone", "stone", it(i.stone, 0.95), [0, 0.6, 0], [0.48, 0.62, 0.42]), i.put("ball", "stone", it(i.stone, 1), [0, 0.98, 0.05], 0.24), i.put("ball", "dark", U.char, [0, 0.94, 0.16], [0.07, 0.09, 0.04]), i.put("cyl", "dark", U.ash, [0, 5e-3, 0.25], [0.3, 0.01, 0.2]);
      }
      s.push({ kind: "ember", x: g.x, y: 0.8, z: g.y, idx: g.y * n + g.x, color: 16752736 }), e.push({ x: g.x, y: 0.78, z: g.y, idx: g.y * n + g.x, color: 16747082, size: 0.55, flick: 0.6 });
      break;
    }
    case "heart_gate": {
      const [g, p] = f;
      if (!g || !p) break;
      const y = (g.x + p.x) / 2, b = (g.y + p.y) / 2, v = Math.round(b) * n + Math.round(y), M = Math.hypot(p.x - g.x, p.y - g.y) / 2, C = Math.atan2(p.x - g.x, p.y - g.y) + Math.PI / 2;
      i.atPoint(y, b, C, v), i.put("ring", "iron", U.glassDark, [0, 0, 0], [M * 2, M * 2.3, 1.6]);
      for (const z of [-M, M]) i.put("box", "iron", U.glassDark, [z, 0.3, 0], [0.42, 0.6, 0.42]);
      for (let z = 0; z < 5; z++) {
        const L = 0.25 + z * 0.12;
        i.put("slab", "glow", U.ember, [Math.cos(Math.PI * L) * M * 1.06, Math.sin(Math.PI * L) * M * 1.13, 0.1], [0.06, 0.24, 0.02], [0, 0, Math.PI * L + (z % 2 ? 0.5 : -0.4)]);
      }
      e.push({ x: y, y: M * 1.1, z: b, idx: v, color: U.ember, size: 1.3, flick: 0.35 }), s.push({ kind: "ember", x: y, y: 0.3, z: b, idx: v, color: U.ember });
      break;
    }
  }
}
function Xd(i) {
  const t = /* @__PURE__ */ new Set();
  i.strange && t.add(i.strange.y * i.width + i.strange.x), i.meeting && t.add(i.meeting.y * i.width + i.meeting.x);
  const e = i.landmark;
  if (!e) return t;
  for (const s of ae(e, "X")) t.add(s.y * i.width + s.x);
  return t;
}
const ya = {
  // camp = an expedition that got this far and no further; ritual = a chalk circle someone drew down here
  sewers: { flooded: 4, storage: 3, plain: 2, shrine: 1, guardpost: 1, collapsed: 1, burial: 0.5, camp: 1.2, ritual: 0.3 },
  prison: { cells: 4, guardpost: 3, plain: 2, storage: 1.5, burial: 1, collapsed: 1, flooded: 0.5, camp: 1, ritual: 0.6 },
  caves: { collapsed: 4, plain: 2, flooded: 1.5, burial: 1.5, storage: 1, shrine: 1, camp: 1.5, ritual: 0.8 },
  metropolis: { shrine: 3, burial: 2.5, plain: 2, storage: 1.5, guardpost: 1.5, collapsed: 1, camp: 0.8, ritual: 1.5 },
  halls: { burial: 3, shrine: 3, collapsed: 2.5, plain: 1.5, guardpost: 1, storage: 0.5, camp: 0.6, ritual: 2 }
}, Yd = {
  sewers: 10479832,
  prison: 12109055,
  caves: 9433343,
  metropolis: 16767114,
  halls: 16743018
}, Ma = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0]
];
function wt(i, t, e, s) {
  let o = i * 374761393 + t * 668265263 + e * 2246822519 + s * 3266489917 >>> 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177) >>> 0, ((o ^ o >>> 16) >>> 0) / 4294967296;
}
function bn(i) {
  const t = i.seed;
  return typeof t == "number" ? t >>> 0 : i.depth * 7919;
}
const Kd = {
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
}, qd = {
  collapsed: "collapsed",
  armory: "guardpost",
  nest: "storage",
  ritual: "ritual",
  sanctuary: "shrine",
  crypt: "burial",
  cells: "cells",
  flooded: "flooded"
}, Qd = /* @__PURE__ */ new Set(["standard", "trap", "statue", "timed_arena", "cursed_vault"]);
function Zd(i) {
  const t = /* @__PURE__ */ new Map(), e = bn(i), s = i.width;
  for (const o of i.rooms) {
    const a = Kd[o.kind];
    if (a) {
      t.set(o.id, a);
      continue;
    }
    if (o.landmark || o.story) {
      t.set(o.id, "plain");
      continue;
    }
    const n = o.feature ? qd[o.feature] : void 0;
    if (n) {
      t.set(o.id, n);
      continue;
    }
    if (!Qd.has(o.kind)) {
      t.set(o.id, "plain");
      continue;
    }
    let r = 0;
    for (let v = o.y; v < o.y + o.h; v++) for (let M = o.x; M < o.x + o.w; M++) i.tiles[v * s + M]?.type === D.Water && r++;
    if (r / (o.w * o.h) >= 0.18 && wt(o.x, o.y, e, 7) < (i.region === "sewers" ? 0.85 : 0.5)) {
      t.set(o.id, "flooded");
      continue;
    }
    const d = ya[i.region] ?? ya.sewers, c = ((i.depth - 1) % 5 + 5) % 5 / 4, u = Object.entries(d).map(([v, M]) => [v, v === "collapsed" ? M * (1 + c * 0.7) : v === "plain" ? M * (1 - c * 0.4) : v === "camp" ? M * (1 + c * 0.5) : M]), f = o.w * o.h < 12, g = u.filter(([v]) => !(f && (v === "burial" || v === "shrine" || v === "ritual"))), p = g.reduce((v, [, M]) => v + M, 0);
    let y = wt(o.x * 3 + o.w, o.y * 5 + o.h, e, i.depth) * p, b = "plain";
    for (const [v, M] of g)
      if (y -= M, y <= 0) {
        b = v;
        break;
      }
    t.set(o.id, b);
  }
  return t;
}
const Jd = {
  box: () => new W(1, 1, 1),
  slab: () => new h.BoxGeometry(1, 1, 1),
  cyl: () => new h.CylinderGeometry(0.5, 0.5, 1, 12),
  ball: () => new h.SphereGeometry(0.5, 12, 8),
  rock: () => new h.DodecahedronGeometry(0.5, 0),
  ring: () => new h.TorusGeometry(0.5, 0.12, 6, 14),
  cone: () => new h.ConeGeometry(0.5, 1, 8),
  // whole props baked into one piece, standing on y = 0 (use with 'timber', which reads their painted shades)
  cask: Fl,
  crate: Ll
}, tu = {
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
class eu {
  constructor(t) {
    S(this, "parts", []);
    S(this, "base", new h.Matrix4());
    S(this, "o", new h.Object3D());
    S(this, "idx", 0);
    S(this, "cut");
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
    const d = this.base.clone().multiply(l.matrix);
    this.parts.push({ geo: t, mat: e, m: d, col: new h.Color(s), idx: this.idx, cut: r ? this.cut : void 0 });
  }
  /** World position of a local point (for glows and emitters). */
  world(t) {
    return new h.Vector3(t[0], t[1], t[2]).applyMatrix4(this.base);
  }
  get stone() {
    return this.stoneHex;
  }
}
function ut(i, t, e = 0.2) {
  return new h.Color(i).multiplyScalar(1 - e / 2 + t * e).getHex();
}
function su(i, t) {
  const e = 1 + Math.floor(t(1) * 3);
  let s = 0;
  for (let o = 0; o < e; o++) {
    const a = (o === 0 ? 0.38 : 0.3) + t(2 + o) * 0.06, n = (t(5 + o) - 0.5) * 0.3, r = ut(o % 2 ? nt.woodPale : nt.wood, t(9 + o));
    if (i.put("crate", "timber", r, [n, s, 0.06 + a / 2], a, [0, (t(12 + o) - 0.5) * 0.5, 0]), s += a * 1.05, t(20 + o) < 0.35) break;
  }
  t(30) < 0.5 && (i.put("slab", "wood", ut(nt.woodPale, t(31)), [0.35, 0.012, 0.45], [0.4, 0.02, 0.08], [0, t(32) * 3, 0]), i.put("slab", "wood", ut(nt.wood, t(33)), [0.3, 0.012, 0.36], [0.36, 0.02, 0.07], [0, t(34) * 3, 0]));
}
function iu(i, t) {
  const e = 2 + Math.floor(t(1) * 3);
  for (let s = 0; s < e; s++) {
    const o = (s - (e - 1) / 2) * 0.2 + (t(2 + s) - 0.5) * 0.06, a = 0.2 + t(6 + s) * 0.06, n = ut(nt.cloth, t(9 + s), 0.3);
    i.put("ball", "cloth", n, [o, a * 0.42, 0.14 + t(12 + s) * 0.06], [a, a * 0.85, a * 0.9]), i.put("ball", "cloth", n, [o, a * 0.88, 0.14 + t(12 + s) * 0.06], [a * 0.35, a * 0.3, a * 0.35]);
  }
  t(20) < 0.5 && i.put("ball", "cloth", nt.straw, [0.15, 0.01, 0.38], [0.32, 0.02, 0.2], [0, t(21) * 3, 0]);
}
function ou(i, t) {
  const e = 1 + Math.floor(t(1) * 2);
  for (let s = 0; s < e; s++) {
    const o = (s - (e - 1) / 2) * 0.36, a = ut(nt.woodDark, t(2 + s));
    if (s === 1 && t(5) < 0.5) {
      i.put("cask", "timber", a, [o, 0.17, 0.1], 1, [Math.PI / 2, 0, t(6) - 0.5]), i.put("slab", "wood", a, [o + 0.2, 0.01, 0.55], [0.06, 0.02, 0.36], [0, t(7) * 3, 0]);
      continue;
    }
    i.put("cask", "timber", a, [o, 0, 0.2], 1, [0, t(8 + s) * 6, 0]);
  }
  t(10) < 0.5 && i.put("ring", "cloth", 9074e3, [0.42, 0.02, 0.42], [0.2, 0.2, 0.5], [Math.PI / 2, 0, 0]);
}
function xa(i, t) {
  i.put("cyl", "iron", nt.rust, [(t(1) - 0.5) * 0.4, 0.34, 0.06], [0.16, 0.18, 0.16], [Math.PI / 2, 0, 0], !0), i.put("ring", "iron", 5913130, [(t(1) - 0.5) * 0.4, 0.34, 0.15], [0.18, 0.18, 0.3], [0, 0, 0], !0), i.put("ball", "cloth", 3099186, [(t(1) - 0.5) * 0.4, 8e-3, 0.2], [0.3, 0.015, 0.22]);
}
function ba(i, t) {
  for (let e = 0; e < 4; e++)
    i.put("rock", "stone", ut(12104870, t(e)), [(t(4 + e) - 0.5) * 0.7, 0.02 + t(8 + e) * 0.35, 0.025], [0.12, 0.06 + t(12 + e) * 0.1, 0.04], [0, 0, t(16 + e)], !0);
}
function au(i, t, e, s, o) {
  const a = i.stone;
  i.put("box", "stone", ut(a, t(1), 0.1), [0, 0.2, 0.22], [0.72, 0.4, 0.34]), i.put("box", "stone", ut(a, t(2), 0.1), [0, 0.43, 0.22], [0.84, 0.06, 0.42]), i.put("slab", "cloth", t(3) < 0.5 ? 5906992 : 2898522, [0, 0.462, 0.22], [0.26, 0.012, 0.44]), i.put("slab", "cloth", t(3) < 0.5 ? 5906992 : 2898522, [0, 0.3, 0.442], [0.26, 0.3, 8e-3]), i.put("cyl", "stone", ut(a, t(4), 0.1), [0, 0.6, 0.1], [0.16, 0.26, 0.14]), i.put("ball", "stone", ut(a, t(5), 0.1), [0, 0.78, 0.1], [0.12, 0.13, 0.12]), i.put("cone", "stone", ut(a, t(6), 0.1), [0, 0.84, 0.09], [0.16, 0.12, 0.15]), i.put("cyl", "iron", 6969914, [0, 0.49, 0.3], [0.16, 0.04, 0.16]);
  const n = 3 + Math.floor(t(7) * 3);
  for (let l = 0; l < n; l++) {
    const d = (l / (n - 1) - 0.5) * 0.68 + (t(8 + l) - 0.5) * 0.04, c = 0.05 + t(14 + l) * 0.1, u = 0.16 + l % 2 * 0.14;
    i.put("cyl", "wax", nt.wax, [d, 0.465 + c / 2, u], [0.035, c, 0.035]);
    const f = i.world([d, 0.5 + c, u]);
    e.push({ x: f.x, y: f.y, z: f.z, idx: i.idx, color: 16757594, size: 0.55, flick: 0.9 });
  }
  const r = i.world([0, 0.9, 0.12]);
  s.push({ kind: "magic", x: r.x, y: r.y, z: r.z, idx: i.idx, color: o }), e.push({ x: r.x, y: 0.75, z: r.z, idx: i.idx, color: o, size: 1.1, flick: 0.15 });
  for (const l of [-0.22, 0.22]) i.put("cyl", "stone", ut(a, t(20), 0.15), [l, 0.02, 0.62], [0.2, 0.04, 0.16]);
}
function ls(i, t, e) {
  const s = 2 + Math.floor(t(1) * 4);
  for (let o = 0; o < s; o++) {
    const a = (t(2 + o) - 0.5) * 0.6, n = 0.06 + t(8 + o) * 0.16, r = 0.04 + t(14 + o) * 0.12;
    if (i.put("cyl", "wax", nt.wax, [a, r / 2, n], [0.04, r, 0.04]), i.put("cyl", "wax", nt.wax, [a, 3e-3, n], [0.09, 6e-3, 0.09]), t(20 + o) < 0.7) {
      const l = i.world([a, r + 0.03, n]);
      e.push({ x: l.x, y: l.y, z: l.z, idx: i.idx, color: 16757594, size: 0.5, flick: 1 });
    }
  }
}
function nu(i, t) {
  const e = (t(1) - 0.5) * 0.3;
  if (i.put("slab", "cloth", ut(6116416, t(2), 0.3), [0, 0.02, 0.3], [0.78, 0.04, 0.34], [0, e, 0]), i.put("cyl", "cloth", ut(7299656, t(3), 0.3), [-0.36, 0.07, 0.3], [0.12, 0.34, 0.12], [Math.PI / 2, e, 0]), i.put("box", "cloth", ut(5916208, t(4), 0.25), [0.42, 0.13, 0.12], [0.24, 0.26, 0.16], [0.12, (t(5) - 0.5) * 0.6, 0.05]), i.put("slab", "cloth", 4141346, [0.42, 0.27, 0.13], [0.24, 0.02, 0.17], [0.3, 0, 0]), t(6) < 0.6)
    for (let s = 0; s < 3; s++) i.put("slab", "wax", ut(13616035, t(7 + s), 0.2), [0.1 + t(10 + s) * 0.4, 6e-3, 0.45 + t(13 + s) * 0.12], [0.1, 4e-3, 0.13], [0, t(16 + s) * 3, 0]);
}
function ru(i, t) {
  i.put("cyl", "dark", 2762018, [0, 6e-3, 0.42], [0.32, 0.012, 0.32]);
  const s = 7;
  for (let o = 0; o < s; o++) {
    const a = o / s * Math.PI * 2 + t(1);
    i.put("rock", "stone", ut(nt.stoneDark, t(2 + o)), [Math.cos(a) * 0.2, 0.035, 0.42 + Math.sin(a) * 0.2], [0.09, 0.07, 0.08], [t(9 + o), t(12 + o) * 3, 0]);
  }
  for (let o = 0; o < 3; o++) i.put("cyl", "dark", 1841174, [(t(20 + o) - 0.5) * 0.12, 0.025, 0.42 + (t(23 + o) - 0.5) * 0.12], [0.028, 0.26, 0.028], [Math.PI / 2, t(26 + o) * 3, 0.2]);
  t(30) < 0.6 && i.put("cyl", "iron", nt.iron, [0.34, 0.07, 0.2], [0.16, 0.14, 0.16], [Math.PI / 2 - 0.2, t(31) * 3, 0]);
}
function lu(i, t) {
  i.put("box", "iron", nt.iron, [-0.25, 0.09, 0.14], [0.11, 0.16, 0.11]), i.put("cone", "iron", nt.iron, [-0.25, 0.2, 0.14], [0.08, 0.07, 0.08]), i.put("ring", "iron", nt.rust, [-0.25, 0.25, 0.14], [0.05, 0.05, 0.05]), t(1) < 0.55 ? (i.put("slab", "iron", 9080468, [0.18, 0.18, 0.18], [0.05, 0.34, 0.012], [0, 0, (t(2) - 0.5) * 0.25]), i.put("slab", "iron", nt.rust, [0.18, 0.36, 0.18], [0.18, 0.03, 0.03], [0, 0, (t(2) - 0.5) * 0.25]), i.put("cyl", "wood", nt.woodDark, [0.18, 0.43, 0.18], [0.025, 0.12, 0.025])) : i.put("ring", "cloth", 9074e3, [0.2, 0.02, 0.3], [0.2, 0.2, 0.5], [Math.PI / 2, 0, 0]);
}
function hu(i, t, e, s, o) {
  i.put("ring", "bone", o, [0, 6e-3, 0], [e, e, 0.05], [Math.PI / 2, 0, 0]), i.put("ring", "bone", o, [0, 6e-3, 0], [e * 0.72, e * 0.72, 0.035], [Math.PI / 2, 0, 0]);
  const a = 5;
  for (let n = 0; n < a; n++) {
    const r = n / a * Math.PI * 2 + t(1), l = Math.cos(r) * e * 0.5, d = Math.sin(r) * e * 0.5, c = (n + 2) / a * Math.PI * 2 + t(1), u = Math.cos(c) * e * 0.5, f = Math.sin(c) * e * 0.5, g = Math.hypot(u - l, f - d);
    i.put("slab", "bone", o, [(l + u) / 2, 5e-3, (d + f) / 2], [g, 3e-3, 0.025], [0, -Math.atan2(f - d, u - l), 0]);
    const p = 0.03 + t(4 + n) * 0.05;
    if (i.put("cyl", "wax", nt.wax, [l, p / 2, d], [0.035, p, 0.035]), t(10 + n) < 0.35) {
      const y = i.world([l, p + 0.025, d]);
      s.push({ x: y.x, y: y.y, z: y.z, idx: i.idx, color: 16755021, size: 0.42, flick: 1 });
    }
  }
}
function Sa(i, t) {
  for (const s of [-0.3, 0.3]) i.put("box", "wood", nt.woodDark, [s, 0.32, 0.1], [0.05, 0.64, 0.05]);
  i.put("box", "wood", nt.woodDark, [0, 0.56, 0.1], [0.66, 0.05, 0.05]), i.put("box", "wood", nt.woodDark, [0, 0.12, 0.1], [0.66, 0.04, 0.05]);
  const e = 1 + Math.floor(t(1) * 3);
  for (let s = 0; s < e; s++) {
    const o = -0.18 + s * 0.18, a = (t(2 + s) - 0.5) * 0.12;
    i.put("cyl", "wood", nt.wood, [o, 0.44, 0.13], [0.024, 0.86, 0.024], [0.08, 0, a]), i.put("cone", "iron", nt.iron, [o - a * 0.45, 0.92, 0.165], [0.045, 0.12, 0.03], [0.08, 0, a]);
  }
  t(9) < 0.6 && i.put("cyl", "wood", nt.wood, [0.05, 0.02, 0.5], [0.024, 0.9, 0.024], [0, t(10) * 0.6 - 0.3, Math.PI / 2]);
}
function cu(i, t) {
  const e = (t(1) - 0.5) * 0.5;
  i.put("box", "wood", ut(nt.wood, t(2)), [0, 0.26, 0.3], [0.78, 0.5, 0.05], [0, e, 0]);
  for (const s of [-0.3, 0.3])
    for (const o of [0.08, 0.44]) i.put("cyl", "wood", nt.woodDark, [s, o, 0.12], [0.04, 0.34, 0.04], [Math.PI / 2, 0, 0]);
  i.put("cyl", "wood", nt.woodPale, [0.4, 0.1, 0.58], [0.2, 0.04, 0.2], [Math.PI / 2, t(3), 0]), i.put("ball", "iron", nt.iron, [-0.32, 0.05, 0.56], [0.16, 0.13, 0.17], [0.3, t(4) * 3, 0]), i.put("slab", "bone", nt.bone, [-0.05, 0.015, 0.6], 0.03, [0, t(5), 0]), i.put("slab", "bone", nt.bone, [0.02, 0.015, 0.64], 0.03, [0, t(6), 0]), i.put("cyl", "iron", 6971216, [0.15, 0.06, 0.52], [0.07, 0.11, 0.07], [Math.PI / 2, 0, t(7)]);
}
function va(i, t, e, s, o) {
  for (let r = 0; r < 3; r++) {
    const l = r / 3 * Math.PI * 2;
    i.put("cyl", "iron", nt.iron, [Math.cos(l) * 0.09, 0.2, 0.3 + Math.sin(l) * 0.09], [0.022, 0.42, 0.022], [Math.sin(l) * 0.25, 0, -Math.cos(l) * 0.25]);
  }
  i.put("cyl", "iron", 3816770, [0, 0.42, 0.3], [0.3, 0.09, 0.3]), i.put("ring", "iron", 3816770, [0, 0.46, 0.3], [0.3, 0.3, 0.25], [Math.PI / 2, 0, 0]);
  for (let r = 0; r < 4; r++) i.put("rock", "dark", o ? 5904904 : 2761760, [(t(1 + r) - 0.5) * 0.14, 0.48, 0.3 + (t(5 + r) - 0.5) * 0.14], 0.07);
  const n = i.world([0, 0.52, 0.3]);
  o ? (e.push({ x: n.x, y: n.y + 0.05, z: n.z, idx: i.idx, color: 16747050, size: 1.4, flick: 1 }), s.push({ kind: "ember", x: n.x, y: n.y, z: n.z, idx: i.idx, color: 16752704 })) : e.push({ x: n.x, y: n.y, z: n.z, idx: i.idx, color: 11024912, size: 0.45, flick: 0.4 });
}
function Pa(i, t, e) {
  const s = i.stone, o = 8 + Math.floor(t(1) * 7);
  for (let n = 0; n < o; n++) {
    const r = t(2 + n) * Math.PI, l = Math.sqrt(t(30 + n)) * 0.5, d = 0.1 + t(60 + n) * 0.2 * (1 - l);
    i.put("rock", "stone", ut(s, t(90 + n), 0.3), [Math.cos(r) * l * 0.9, d * 0.35, 0.05 + Math.sin(r) * l * 0.75], [d, d * 0.7, d * 0.9], [t(120 + n) * 3, t(150 + n) * 6, 0]);
  }
  t(200) < 0.6 ? i.put("cyl", "stone", ut(s, t(201), 0.1), [(t(202) - 0.5) * 0.3, 0.16, 0.48], [0.32, 0.42, 0.32], [Math.PI / 2, 0, t(203) * 3]) : i.put("box", "wood", nt.woodDark, [(t(204) - 0.5) * 0.3, 0.45, 0.32], [0.12, 1, 0.12], [0.62, 0, (t(205) - 0.5) * 0.4]);
  const a = i.world([0, 1.15, 0.3]);
  e.push({ kind: "dust", x: a.x, y: a.y, z: a.z, idx: i.idx, color: 12103064 });
}
function du(i, t) {
  const e = i.stone;
  i.put("box", "stone", ut(e, t(1), 0.1), [0, 0.18, 0.24], [0.9, 0.36, 0.4]), i.put("box", "stone", ut(e, t(1), 0.1), [0, 0.03, 0.24], [0.96, 0.06, 0.46]);
  const s = t(2) < 0.45;
  i.put("box", "stone", ut(e, t(3), 0.08), [s ? 0.14 : 0, 0.39, s ? 0.3 : 0.24], [0.94, 0.07, 0.46], [0, s ? 0.22 : 0, 0]), i.put("box", "stone", ut(e, t(4), 0.1), [s ? 0.14 : 0, 0.45, s ? 0.3 : 0.24], [0.6, 0.05, 0.16], [0, s ? 0.22 : 0, 0]), i.put("ball", "stone", ut(e, t(5), 0.1), [(s ? 0.14 : 0) - 0.32, 0.47, s ? 0.27 : 0.24], [0.1, 0.06, 0.12]), s && i.put("slab", "dark", nt.niche, [-0.2, 0.425, 0.2], [0.5, 5e-3, 0.26]);
}
function uu(i, t) {
  for (let e = 0; e < 2; e++)
    for (let s = 0; s < 2; s++) {
      const o = (s - 0.5) * 0.44, a = 0.36 + e * 0.36;
      i.put("slab", "stone", ut(i.stone, t(40 + e * 2 + s), 0.1), [o, a - 0.115, 0.02], [0.42, 0.04, 0.05], [0, 0, 0], !0), i.put("slab", "stone", ut(i.stone, t(44 + e * 2 + s), 0.1), [o, a + 0.115, 0.02], [0.42, 0.04, 0.05], [0, 0, 0], !0), i.put("slab", "dark", nt.niche, [o, a, 5e-3], [0.34, 0.19, 0.02], [0, 0, 0], !0), t(e * 2 + s) < 0.6 && (i.put("ball", "bone", nt.bone, [o + (t(5 + s) - 0.5) * 0.1, a - 0.04, 0.04], [0.08, 0.075, 0.09], [0, 0, 0], !0), i.put("slab", "dark", 1709586, [o + (t(5 + s) - 0.5) * 0.1 - 0.018, a - 0.035, 0.082], [0.018, 0.018, 5e-3], [0, 0, 0], !0), i.put("slab", "dark", 1709586, [o + (t(5 + s) - 0.5) * 0.1 + 0.018, a - 0.035, 0.082], [0.018, 0.018, 5e-3], [0, 0, 0], !0));
    }
}
function Rs(i, t) {
  const e = 1 + Math.floor(t(1) * 3);
  for (let s = 0; s < e; s++) {
    const o = (t(2 + s) - 0.5) * 0.6, a = 0.1 + t(6 + s) * 0.1;
    t(10 + s) < 0.3 ? (i.put("ball", "clay", ut(nt.clay, t(14 + s)), [o, 0.06, a + 0.1], [0.2, 0.14, 0.17], [0, 0, Math.PI / 2]), i.put("slab", "clay", ut(nt.clay, t(18 + s)), [o + 0.14, 8e-3, a + 0.22], [0.08, 0.012, 0.06], [0, t(22 + s) * 3, 0])) : (i.put("ball", "clay", ut(nt.clay, t(14 + s)), [o, 0.12, a], [0.2, 0.22, 0.2]), i.put("cyl", "clay", ut(nt.clay, t(14 + s)), [o, 0.25, a], [0.1, 0.06, 0.1]));
  }
  i.put("ball", "bone", nt.bone, [0.2, 0.04, 0.42], [0.08, 0.075, 0.09], [0.3, t(30) * 3, 0]);
  for (let s = 0; s < 3; s++) i.put("cyl", "bone", ut(nt.bone, t(31 + s)), [(t(34 + s) - 0.5) * 0.5, 0.012, 0.32 + t(37 + s) * 0.2], [0.022, 0.24, 0.022], [Math.PI / 2, 0, t(40 + s) * 3]);
}
function pu(i, t) {
  for (let s = 0; s < 5; s++) i.put("ball", "cloth", ut(nt.straw, t(s), 0.3), [(t(5 + s) - 0.5) * 0.6, 0.02, 0.22 + (t(10 + s) - 0.5) * 0.18], [0.3, 0.05, 0.22], [0, t(15 + s) * 3, 0]);
  t(20) < 0.6 && (i.put("cyl", "wood", nt.woodDark, [0.35, 0.09, 0.12], [0.16, 0.18, 0.16]), i.put("ring", "iron", nt.rust, [0.35, 0.17, 0.12], [0.16, 0.16, 0.2], [Math.PI / 2, 0, 0]));
  const e = (t(21) - 0.5) * 0.3;
  i.put("ring", "iron", nt.rust, [e, 0.78, 0.03], [0.1, 0.1, 0.2], [0, 0, 0], !0);
  for (let s = 0; s < 4; s++)
    i.put("ring", "iron", nt.iron, [e, 0.68 - s * 0.075, 0.04], [0.06, 0.09, 0.2], [0, s % 2 ? Math.PI / 2 : 0, 0], !0);
  i.put("ring", "iron", nt.iron, [e + 0.02, 0.36, 0.06], [0.12, 0.12, 0.25], [1.2, 0, 0], !0);
}
function ka(i, t) {
  const e = i.stone;
  i.put("box", "stone", ut(e, 0.4, 0.1), [0, 0.06, 0.06], [0.36, 0.12, 0.2], [0, 0, 0], !0), i.put("cyl", "stone", ut(e, 0.6, 0.1), [0, t / 2, 0.04], [0.24, t - 0.2, 0.24], [0, 0, 0], !0), i.put("box", "stone", ut(e, 0.5, 0.1), [0, t - 0.08, 0.06], [0.36, 0.1, 0.2], [0, 0, 0], !0);
}
function fu(i, t, e) {
  i.put("cyl", "wood", nt.woodDark, [0, 0.98, 0.04], [0.025, 0.5, 0.025], [0, 0, Math.PI / 2], !0);
  const s = 0.5 + e(1) * 0.2;
  i.put("slab", "cloth", t, [0, 0.98 - s / 2, 0.035], [0.4, s, 0.012], [0.03, 0, 0], !0), i.put("cone", "cloth", t, [-0.1, 0.98 - s - 0.04, 0.035], [0.18, 0.1, 0.012], [Math.PI, 0, 0], !0), i.put("cone", "cloth", t, [0.1, 0.98 - s - 0.02, 0.035], [0.18, 0.06, 0.012], [Math.PI, 0, 0], !0);
}
const mu = {
  sewers: 3099194,
  prison: 3817295,
  caves: 3820122,
  metropolis: 8018458,
  halls: 5904922
}, Ia = {
  sewers: 8028808,
  prison: 7568004,
  caves: 8287852,
  metropolis: 9077880,
  halls: 6179404
}, gu = /* @__PURE__ */ new Set([
  D.DoorClosed,
  D.DoorOpen,
  D.DoorLocked,
  D.BossExitLocked,
  D.SealedDoor,
  D.VaultGate
]), Gs = /* @__PURE__ */ new Set([
  D.Floor,
  D.Grass,
  D.TrapHidden,
  D.TrapRevealed,
  D.TrapTriggered
]);
function wu(i, t, e) {
  const s = i.width, o = i.height, a = bn(i), n = Zd(i), r = i.region, l = new eu(Ia[r] ?? Ia.sewers), d = [], c = [], u = [], f = Yd[r] ?? 12109055, g = new Set((i.ambushes ?? []).map((A) => A.roomId)), p = new Map((i.encounters ?? []).map((A) => [A.roomId, A.id])), y = /* @__PURE__ */ new Map();
  t.forEach((A, O) => y.set(A.y * s + A.x, O));
  const b = (A, O) => A < 0 || O < 0 || A >= s || O >= o ? null : i.tiles[O * s + A].type, v = (A, O) => {
    const $ = b(A, O);
    return $ === D.Wall || $ === D.DoorSecret;
  }, M = /* @__PURE__ */ new Set(), C = (A, O) => M.add(O * s + A);
  for (const A of i.chests ?? []) C(A.x, A.y);
  for (const A of i.shrines ?? []) C(A.x, A.y);
  for (const A of i.barrels ?? []) C(A.x, A.y);
  i.questNpc && C(i.questNpc.x, i.questNpc.y);
  for (const A of i.torches ?? []) C(A.x, A.y);
  C(i.entrance.x, i.entrance.y), C(i.exit.x, i.exit.y);
  const z = (A, O) => {
    for (let $ = -1; $ <= 1; $++) for (let V = -1; V <= 1; V++) if (gu.has(b(A + V, O + $))) return !0;
    return !1;
  }, L = (A) => {
    const O = [];
    for (let $ = A.y; $ < A.y + A.h; $++)
      for (let V = A.x; V < A.x + A.w; V++) {
        const X = b(V, $);
        if (X === null || !Gs.has(X)) continue;
        const J = $ * s + V;
        if (!(M.has(J) || z(V, $)))
          for (const [tt, B] of Ma) {
            if (!v(V + tt, $ + B)) continue;
            const T = y.get(($ + B) * s + (V + tt));
            T !== void 0 && O.push({ x: V, y: $, dx: tt, dy: B, idx: J, wall: T });
          }
      }
    return O;
  };
  for (const A of i.rooms) {
    const O = n.get(A.id) ?? "plain", $ = L(A), V = (E, _) => (N) => wt(E.x * 13 + E.dx + 7, E.y * 17 + E.dy + 11, a + _, N), X = /* @__PURE__ */ new Set(), J = (E) => X.has(E.idx) ? !1 : (X.add(E.idx), !0), tt = (E, _ = !0) => l.at(E.x, E.y, E.dx, E.dy, E.idx, _ ? [E.wall] : void 0), B = A.w * A.h;
    if ((A.kind === "boss" || A.kind === "elite_sanctum" || A.kind === "exit" || B >= 42) && A.kind !== "secret") {
      const E = A.kind === "boss" ? 2 : 3;
      for (const _ of $) {
        if ((_.dx === 0 ? _.x - A.x : _.y - A.y) % E !== 1 || _.dx === 0 && (_.x === A.x || _.x === A.x + A.w - 1) || _.dy === 0 && (_.y === A.y || _.y === A.y + A.h - 1)) continue;
        const Y = t[_.wall]?.h ?? 1.1;
        tt(_), ka(l, Math.min(1.12, Y)), X.add(_.idx);
      }
      if (A.kind === "boss" || r === "metropolis" || r === "halls")
        for (const _ of $)
          (_.dx === 0 ? _.x - A.x : _.y - A.y) % 3 !== 2 || X.has(_.idx) || wt(_.x, _.y, a, 77) < 0.5 || (tt(_), fu(l, mu[r], V(_, 8)));
    }
    if (A.kind === "entrance") {
      const E = $.filter((_) => wt(_.x, _.y, a, 31) < 0.35).slice(0, 2);
      for (const _ of E)
        J(_) && (tt(_, !1), va(l, V(_, 3), d, c, !0));
      continue;
    }
    const G = (E, _) => $.filter((N) => !X.has(N.idx) && wt(N.x * 3 + N.dx, N.y * 3 + N.dy, a, _) < E);
    switch (O) {
      case "storage": {
        for (const E of G(0.42, 101)) {
          if (!J(E)) continue;
          tt(E, !1);
          const _ = wt(E.x, E.y, a, 102);
          _ < 0.4 ? su(l, V(E, 1)) : _ < 0.7 ? ou(l, V(E, 2)) : iu(l, V(E, 3));
        }
        break;
      }
      case "flooded": {
        for (const E of G(0.22, 201))
          J(E) && (tt(E), wt(E.x, E.y, a, 202) < 0.45 ? xa(l, V(E, 1)) : ba(l, V(E, 2)));
        for (const E of G(0.3, 203)) {
          const _ = t[E.wall]?.h ?? 1.1;
          c.push({ kind: "drip", x: E.x + E.dx * 0.38, y: _ + 0.05, z: E.y + E.dy * 0.38, idx: E.idx, color: 11061464 });
        }
        for (let E = A.y; E < A.y + A.h; E++)
          for (let _ = A.x; _ < A.x + A.w; _++) {
            const N = b(_, E);
            N === null || N === D.Wall || N === D.Void || N === D.Chasm || wt(_, E, a, 204) < 0.45 && u.push({ x: _ + (wt(_, E, a, 205) - 0.5) * 0.4, z: E + (wt(_, E, a, 206) - 0.5) * 0.4, idx: E * s + _, scale: 1.7 + wt(_, E, a, 207) * 0.9 });
          }
        break;
      }
      case "shrine": {
        const E = $.filter((_) => !X.has(_.idx)).map((_) => {
          const N = _.dx === 0 ? _.x - (A.x + (A.w - 1) / 2) : _.y - (A.y + (A.h - 1) / 2), Y = _.dx === 0 ? A.w : A.h;
          return { s: _, score: Math.abs(N) - Y * 0.5 };
        }).sort((_, N) => _.score - N.score);
        if (E.length) {
          const _ = E[0].s;
          J(_), tt(_, !1), au(l, V(_, 1), d, c, f);
        }
        for (const _ of G(0.2, 301))
          J(_) && (tt(_, !1), ls(l, V(_, 2), d));
        break;
      }
      case "guardpost": {
        let E = 0;
        for (const _ of G(0.3, 401)) {
          if (!J(_)) continue;
          tt(_, !1);
          const N = E++ % 3;
          N === 0 ? Sa(l, V(_, 1)) : N === 1 ? cu(l, V(_, 2)) : va(l, V(_, 3), d, c, wt(_.x, _.y, a, 402) < 0.4);
        }
        break;
      }
      case "collapsed": {
        G(0.24, 501).slice(0, Math.max(1, Math.floor(B / 14))).forEach((_) => {
          J(_) && (tt(_, !1), Pa(l, V(_, 1), c));
        });
        break;
      }
      case "burial": {
        let E = 0;
        for (const _ of G(0.36, 601)) {
          if (!J(_)) continue;
          const N = E++ % 3;
          N === 0 ? (tt(_, !1), du(l, V(_, 1))) : N === 1 ? (tt(_), uu(l, V(_, 2)), tt(_, !1), Rs(l, V(_, 3))) : (tt(_, !1), ls(l, V(_, 4), d));
        }
        break;
      }
      case "cells": {
        for (const E of G(0.26, 701))
          J(E) && (tt(E), pu(l, V(E, 1)));
        break;
      }
      case "camp": {
        G(0.5, 1001).slice(0, 3).forEach((_, N) => {
          J(_) && (tt(_, !1), N === 0 ? nu(l, V(_, 1)) : N === 1 ? ru(l, V(_, 2)) : lu(l, V(_, 3)));
        });
        break;
      }
      case "ritual": {
        const E = Math.round(A.x + (A.w - 1) / 2), _ = Math.round(A.y + (A.h - 1) / 2), N = b(E, _);
        if (N !== null && Gs.has(N)) {
          l.atPoint(A.x + (A.w - 1) / 2, A.y + (A.h - 1) / 2, wt(E, _, a, 1101) * Math.PI, _ * s + E);
          const q = Math.min(1.25, Math.max(0.7, Math.min(A.w, A.h) * 0.3));
          hu(l, (ft) => wt(E, _, a + 1102, ft), q, d, r === "halls" ? 10111548 : 14209730), c.push({ kind: "magic", x: E, y: 0.3, z: _, idx: _ * s + E, color: f });
        }
        let Y = 0;
        for (const q of G(0.22, 1103))
          J(q) && (tt(q, !1), Y++ % 2 === 0 ? ls(l, V(q, 4), d) : Rs(l, V(q, 5)));
        break;
      }
    }
    if (g.has(A.id)) {
      let E = 0;
      for (const _ of G(0.35, 930)) {
        if (E >= 2) break;
        J(_) && (tt(_, !1), E % 2 === 0 ? Rs(l, V(_, 91)) : Pa(l, V(_, 92), c), E++);
      }
    }
    const F = p.get(A.id);
    if (F) {
      for (const E of G(0.5, 940))
        if (J(E)) {
          tt(E, !1), F === "shield_wall" || F === "war_band" || F === "stone_guard" ? Sa(l, V(E, 93)) : F === "crypt_court" || F === "ember_choir" ? ls(l, V(E, 94), d) : Rs(l, V(E, 95));
          break;
        }
    }
    if (A.kind === "puzzle_vault")
      for (const E of i.puzzles ?? []) {
        if (E.roomId !== A.id) continue;
        const _ = [
          [E.leverX, E.leverY],
          [E.plateX, E.plateY],
          [E.gateX, E.gateY]
        ];
        for (const [N, Y] of _)
          N === void 0 || Y === void 0 || N < 0 || Y < 0 || N >= s || Y >= o || c.push({ kind: "magic", x: N, y: 0.35, z: Y, idx: Y * s + N, color: f });
      }
  }
  for (let A = 0; A < o; A++)
    for (let O = 0; O < s; O++) {
      const $ = A * s + O, V = i.tiles[$];
      if (!(!V || V.roomId !== -1 || !Gs.has(V.type) || M.has($) || z(O, A)) && !(wt(O, A, a, 811) >= 0.08))
        for (const [X, J] of Ma) {
          if (!v(O + X, A + J)) continue;
          const tt = y.get((A + J) * s + (O + X));
          if (tt === void 0) continue;
          const B = (G) => wt(O * 13 + X + 7, A * 17 + J + 11, a + 813, G), T = wt(O, A, a, 812);
          if (l.at(O, A, X, J, $, [tt]), (r === "sewers" || r === "prison") && T < 0.5)
            xa(l, B);
          else if (r === "caves" && T < 0.5)
            ba(l, B);
          else if ((r === "metropolis" || r === "halls") && T < 0.35)
            ls(l, B, d);
          else {
            const G = t[tt]?.h ?? 1.1;
            ka(l, Math.min(1.08, G));
          }
          break;
        }
    }
  const w = (A) => {
    const O = i.tiles[A]?.roomId;
    return O === void 0 || O < 0 ? "plain" : n.get(O) ?? "plain";
  }, x = [], m = new h.Object3D();
  for (let A = 0; A < o; A++)
    for (let O = 0; O < s; O++) {
      const $ = b(O, A);
      if ($ === null || !Gs.has($)) continue;
      const V = A * s + O, X = w(V), J = X === "collapsed" ? 0.5 : X === "shrine" ? 0.04 : 0.13;
      if (wt(O, A, a, 901) < J) {
        m.position.set(O + (wt(O, A, a, 902) - 0.5) * 0.3, 3e-3, A + (wt(O, A, a, 903) - 0.5) * 0.3), m.rotation.set(-Math.PI / 2, 0, wt(O, A, a, 904) * 6.28);
        const tt = 0.55 + wt(O, A, a, 905) * 0.5;
        m.scale.set(tt, tt, 1), m.updateMatrix(), x.push({ idx: V, m: m.matrix.clone() });
      }
      if (wt(O, A, a, 910) < (X === "collapsed" ? 0.25 : 0.05) && !z(O, A) && !M.has(V)) {
        const tt = (wt(O, A, a, 911) - 0.5) * 0.6, B = (wt(O, A, a, 912) - 0.5) * 0.6;
        l.atPoint(O + tt, A + B, wt(O, A, a, 913) * 6.28, V), l.put("slab", "stone", ut(new h.Color(l.stone).multiplyScalar(0.62).getHex(), wt(O, A, a, 914), 0.25), [0, 6e-3, 0], [0.26, 0.03, 0.2], [0.07, 0, 0.04]), X === "collapsed" && l.put("rock", "stone", ut(l.stone, wt(O, A, a, 915), 0.25), [0.16, 0.03, 0.05], 0.08);
      }
    }
  Hd(l, i), jd(l, i, d, c, u);
  const k = /* @__PURE__ */ new Map();
  for (const A of l.parts) {
    const O = `${A.geo}|${A.mat}`;
    let $ = k.get(O);
    $ || k.set(O, $ = []), $.push(A);
  }
  const I = [], R = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0);
  for (const [A, O] of k) {
    const [$, V] = A.split("|"), X = new Ct(Jd[$](), tu[V](), O.length);
    X.castShadow = ($ === "box" || $ === "crate" || $ === "cask") && V !== "wax" && V !== "glass" && V !== "glow", X.receiveShadow = !0, X.instanceMatrix.setUsage(h.DynamicDrawUsage), X.name = `theme:${A}`;
    const J = O.map((tt, B) => (X.setMatrixAt(B, R), X.setColorAt(B, tt.col), { idx: tt.idx, m: tt.m, cut: tt.cut, col: tt.col }));
    I.push({ inst: X, items: J });
  }
  if (x.length) {
    const A = new h.PlaneGeometry(1, 1), O = yu(), $ = new h.MeshStandardMaterial({
      color: 789774,
      ...O ? { alphaMap: O } : {},
      transparent: !0,
      opacity: O ? 0.7 : 0,
      roughness: 1,
      depthWrite: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -2
    }), V = new Ct(A, $, x.length);
    V.name = "theme:cracks", V.receiveShadow = !0, V.renderOrder = 1, V.instanceMatrix.setUsage(h.DynamicDrawUsage), x.forEach((X, J) => V.setMatrixAt(J, R)), I.push({ inst: V, items: x });
  }
  return { themes: n, insts: I, emitters: c, glows: d, mist: u };
}
let Oe;
function yu() {
  if (Oe !== void 0) return Oe;
  if (Oe = null, typeof document > "u") return null;
  try {
    const i = document.createElement("canvas");
    i.width = i.height = 128;
    const t = i.getContext("2d");
    if (!t || typeof t.fillRect != "function") return null;
    t.fillStyle = "#000", t.fillRect(0, 0, 128, 128), t.strokeStyle = "#fff", t.lineCap = "round";
    let e = 12345;
    const s = () => (e = e * 16807 % 2147483647) / 2147483647, o = (a, n, r, l, d, c) => {
      t.lineWidth = d, t.beginPath(), t.moveTo(a, n);
      for (let u = 0; u < l; u++)
        r += (s() - 0.5) * 0.9, a += Math.cos(r) * 4, n += Math.sin(r) * 4, t.lineTo(a, n), c < 2 && s() < 0.08 && (t.stroke(), o(a, n, r + (s() < 0.5 ? 0.9 : -0.9), l * 0.4, d * 0.6, c + 1), t.lineWidth = d, t.beginPath(), t.moveTo(a, n));
      t.stroke();
    };
    o(20, 64, -0.1, 24, 2.2, 0), o(64, 30, 1.6, 14, 1.6, 1), Oe = new h.CanvasTexture(i);
  } catch {
    Oe = null;
  }
  return Oe;
}
function Mu(i) {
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
function xu(i, t, e, s, o) {
  const a = t > 0 ? Math.min(1, Math.max(0, i) / t) : 0, n = e === "smash" ? 1.35 : e === "jab2" || e === "bite" ? 0.8 : 1, r = s === "stone" || s === "metal" ? 0.5 : s === "bone" ? 0.8 : 1;
  return Math.min(0.25, (0.07 + a * 0.16) * n * r * (o ? 1.3 : 1));
}
const Bi = { drink: 0.6, read: 0.65, eat: 0.55, pour: 0.5, open: 0.45, unlock: 0.45, help: 0.8, give: 0.5, land: 0.32 }, be = (i) => i * i * (3 - 2 * i), hs = (i, t, e) => i < t ? be(i / t) : i > 1 - e ? be((1 - i) / e) : 1;
function bu(i, t) {
  const e = Math.max(0, Math.min(1, t)), s = hs(e, 0.28, 0.24), o = [0.2, 0.42, 0.12], a = (r, l, d) => [o[0] + (r - o[0]) * s, o[1] + (l - o[1]) * s, o[2] + (d - o[2]) * s], n = { tilt: 0, roll: 0, open: 0, bend: 0, sink: 0 };
  switch (i) {
    case "drink":
      return { ...n, hand: a(0.05, 0.74, 0.19), tilt: -1.9 * hs(e, 0.45, 0.25), bend: -0.12 * s };
    case "eat": {
      const r = e > 0.28 && e < 0.76 ? Math.abs(Math.sin((e - 0.28) / 0.48 * Math.PI * 2)) : 0;
      return { ...n, hand: a(0.03, 0.69 + r * 0.03, 0.2 - r * 0.04), bend: 0.05 * s + r * 0.05 };
    }
    case "read":
      return { ...n, hand: a(0, 0.55 + 0.1 * be(e), 0.27), tilt: -0.7, open: s, bend: 0.07 * s };
    case "pour":
      return { ...n, hand: a(-0.08, 0.72, 0.24), tilt: 2.1 * hs(e, 0.4, 0.25), bend: 0.04 * s };
    case "open":
      return { ...n, hand: a(0.12, 0.3 + 0.38 * be(Math.max(0, (e - 0.35) / 0.65)), 0.38), bend: 0.32 * hs(e, 0.25, 0.5), sink: 0.06 * s };
    case "unlock":
      return { ...n, hand: a(0.07, 0.5, 0.3 + 0.12 * hs(e, 0.3, 0.25)), roll: 1.57 * be(Math.max(0, Math.min(1, (e - 0.35) / 0.3))), bend: 0.12 * s };
    case "help":
      return { ...n, hand: a(0.1, 0.24, 0.42), bend: 0.36 * s, sink: 0.24 * s };
    case "give":
      return { ...n, hand: a(0.06, 0.52, 0.5), bend: 0.12 * s };
    case "land":
      return { ...n, hand: o, bend: 0.16 * (1 - be(e)), sink: 0.17 * (1 - be(e)) };
  }
}
function Su(i, t, e, s) {
  const o = Math.hypot(e, s), a = Math.hypot(i, t);
  return o > 0.2 && o < 2.6 && a > 0 && (i * e + t * s) / (o * a) < -0.6;
}
function vu(i, t = 0.55) {
  return be(Math.max(0, Math.min(1, i / t)));
}
const ze = (i, t, e = 0.6, s = 0) => ct(`gesture_${i}`, () => new h.MeshStandardMaterial({ color: t, roughness: e, metalness: s })), Ca = /* @__PURE__ */ new Map();
function qt(i, t) {
  let e = Ca.get(i);
  return e || (e = t(), e.userData.shared = !0, Ca.set(i, e)), e;
}
function Pu(i, t) {
  const e = new h.Group();
  if (e.name = `gesture:${i}`, i === "drink" || i === "pour") {
    const s = new h.Color(t ?? "#c0563b").getHex();
    e.add(P(qt("flask", () => new K(0.06, 10, 8)), ze(`flask_${s.toString(16)}`, s, 0.25), [0, 0, 0])), e.add(P(qt("neck", () => new Z(0.018, 0.022, 0.07, 8)), ze("glass", 14214374, 0.2), [0, 0.075, 0]));
  } else if (i === "eat") {
    const s = new h.Color(t ?? "#b98a4a").getHex();
    e.add(P(qt("bite", () => new W(0.11, 0.05, 0.08)), ze(`food_${s.toString(16)}`, s, 0.9), [0, 0, 0]));
  } else if (i === "read") {
    const s = P(qt("sheet", () => new h.BoxGeometry(0.3, 0.2, 6e-3)), ze("paper", 14865840, 0.95), [0, 0, 0]);
    s.name = "sheet", e.add(s);
    for (const o of [-1, 1]) {
      const a = P(qt("roll", () => new Z(0.02, 0.02, 0.24, 8)), ze("rod", 7030054, 0.7), [0, 0, 0]);
      a.name = o < 0 ? "rollL" : "rollR", e.add(a);
    }
  } else if (i === "unlock") {
    const s = ze("key", 10133672, 0.4, 0.7);
    e.add(P(qt("shaft", () => new Z(0.011, 0.011, 0.15, 8)), s, [0, 0, 0.05], [Math.PI / 2, 0, 0])), e.add(P(qt("bow", () => new ht(0.032, 0.01, 6, 12)), s, [0, 0, -0.05])), e.add(P(qt("bit", () => new W(0.035, 0.012, 0.02)), s, [0.022, 0, 0.11]));
  } else if (i === "give")
    e.add(P(qt("parcel", () => new W(0.13, 0.1, 0.1)), ze("parcel", 9071171, 0.9), [0, 0, 0]));
  else return null;
  return e;
}
function ku(i, t) {
  i.position.set(t.hand[0], t.hand[1], t.hand[2]), i.rotation.set(t.tilt, 0, t.roll);
  const e = i.getObjectByName("sheet");
  e && (e.scale.x = Math.max(0.08, t.open), i.getObjectByName("rollL")?.position.setX(-0.15 * t.open - 0.012), i.getObjectByName("rollR")?.position.setX(0.15 * t.open + 0.012));
}
function Iu(i, t) {
  const e = new h.Group(), s = ct(`ward_wall_${i}`, () => new h.MeshBasicMaterial({ color: 11006928, transparent: !0, opacity: 0.08 + i * 0.022, side: h.DoubleSide, depthWrite: !1 })), o = ct("ward_line", () => new h.MeshBasicMaterial({ color: 13761253, transparent: !0, opacity: 0.8 }));
  for (const [a, n] of t) {
    const r = [0, a ? Math.PI / 2 : 0, 0];
    e.add(P(qt("wardWall", () => new h.PlaneGeometry(1, 0.8)), s, [a * 0.5, 0.4, n * 0.5], r));
    for (const l of [0.025, 0.8]) e.add(P(qt("wardLine", () => new h.BoxGeometry(1.02, 0.022, 0.022)), o, [a * 0.5, l, n * 0.5], r));
  }
  return e;
}
function Cu(i, t, e) {
  const s = (o, a) => {
    let n = 0;
    for (let r = -1; r <= 1; r++) for (let l = -1; l <= 1; l++) (l || r) && i(o + l, a + r) && n++;
    return n >= 5;
  };
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([o, a]) => !i(t + o, e + a) && !s(t + o, e + a));
}
const Sn = /* @__PURE__ */ new Set([D.Floor, D.Embers, D.Grass, D.TrapHidden, D.TrapRevealed, D.TrapTriggered, D.PressurePlate]), Ta = {
  caves: { type: D.Crystal, hex: 8369919, radius: 3.2, strength: 1.4 },
  sewers: { type: D.Water, hex: 6277560, radius: 1.8, strength: 0.45 }
};
function jt(i, t, e, s) {
  let o = i * 374761393 + t * 668265263 + e * 2246822519 + s * 3266489917 >>> 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177) >>> 0, ((o ^ o >>> 16) >>> 0) / 4294967296;
}
function _a(i, t, e = 4) {
  const { width: s, height: o, tiles: a } = i, n = new Uint8Array(s * o).fill(255);
  let r = [];
  for (let l = 0; l < a.length; l++) t(a[l].type) && (n[l] = 0, r.push(l));
  for (let l = 1; l <= e && r.length; l++) {
    const d = [];
    for (const c of r) {
      const u = c % s, f = c / s | 0;
      for (let g = -1; g <= 1; g++) for (let p = -1; p <= 1; p++) {
        const y = u + p, b = f + g;
        if (y < 0 || b < 0 || y >= s || b >= o) continue;
        const v = b * s + y;
        n[v] !== 255 || !Sn.has(a[v].type) || (n[v] = l, d.push(v));
      }
    }
    r = d;
  }
  return n;
}
const Tu = {
  sewers: { rate: [0.4, 0.18, 0.08], featureRate: 0.4, feature: D.Water, wall: [3, 5, 1.5, 0], open: [3, 0, 4, 1.2], near: [5, 3, 1, 0], round: /* @__PURE__ */ new Set([0, 3]), glow: [[0.35, 0.4], [0, 0], [0, 0], [0, 0]] },
  prison: { rate: [0.4, 0.17, 0.08], wall: [5, 3, 1, 1.2], open: [1, 3, 4, 2.5], round: /* @__PURE__ */ new Set([0, 3]), glow: [[0, 0], [0, 0], [0, 0], [0, 0]] },
  caves: { rate: [0.4, 0.18, 0.09], featureRate: 0.55, feature: D.Crystal, wall: [4, 1, 3, 2], open: [1.5, 1.5, 3, 4], near: [6, 4, 0.5, 0.5], round: /* @__PURE__ */ new Set([1, 3]), glow: [[0.8, 0.45], [0.45, 0.35], [0, 0], [0, 0]] },
  metropolis: { rate: [0.32, 0.16, 0.1], wall: [0, 3, 3, 4], open: [1.6, 3, 3, 2], round: /* @__PURE__ */ new Set([0, 3]), glow: [[0.3, 0.3], [0.18, 0.2], [0, 0], [0, 0]] }
};
function _u(i, t) {
  const e = i.reduce((o, a) => o + a, 0);
  let s = 0;
  for (let o = 0; o < i.length; o++)
    if (s += i[o] / e, t < s) return o;
  return i.length - 1;
}
function Au(i, t) {
  const e = Tu[i.region];
  if (!e) return [];
  const { width: s, height: o, tiles: a } = i, n = (f) => f === D.Wall, r = _a(i, n, 3), l = e.feature !== void 0 ? _a(i, (f) => f === e.feature, 2) : null, d = /* @__PURE__ */ new Set();
  for (const f of i.rooms) d.add((f.y + (f.h >> 1)) * s + f.x + (f.w >> 1));
  const c = [], u = /* @__PURE__ */ new Set();
  for (let f = 0; f < o; f++) for (let g = 0; g < s; g++) {
    const p = f * s + g;
    if (!Sn.has(a[p].type)) continue;
    const y = r[p], b = l ? l[p] : 255, v = b <= 2, M = i.region === "metropolis" && d.has(p) && jt(g, f, t, 11) < 0.7;
    let C = y <= 1 ? e.rate[0] : y === 2 ? e.rate[1] : e.rate[2];
    if (v && e.featureRate && (C = Math.max(C, e.featureRate * (b <= 1 ? 1 : 0.6))), !M && jt(g, f, t, 1) >= C || !M && (u.has(p - 1) || u.has(p - s) || u.has(p - s - 1) || u.has(p - s + 1))) continue;
    u.add(p);
    const z = v && e.near ? e.near : y <= 1 ? e.wall : e.open, L = M ? 0 : _u(z, jt(g, f, t, 9));
    let w = 0, x = 0;
    const m = v ? (X) => X === e.feature : n;
    for (let X = -2; X <= 2; X++) for (let J = -2; J <= 2; J++) {
      const tt = g + J, B = f + X;
      if (!J && !X || tt < 0 || B < 0 || tt >= s || B >= o || !m(a[B * s + tt].type)) continue;
      const T = 1 / (J * J + X * X);
      w -= J * T, x -= X * T;
    }
    const k = e.round.has(L), I = !k && (w || x), R = I ? Math.atan2(x, w) + (jt(g, f, t, 2) - 0.5) * 0.7 : jt(g, f, t, 3) * Math.PI * 2, A = I && (y <= 1 || v) ? 0.32 : 0, O = 0.7 + jt(g, f, t, 6) * 0.4, [$, V] = e.glow[L];
    c.push({
      idx: p,
      x: g - Math.cos(R) * A + (jt(g, f, t, 4) - 0.5) * (k ? 0.35 : 0.2),
      z: f - Math.sin(R) * A + (jt(g, f, t, 5) - 0.5) * (k ? 0.35 : 0.2),
      angle: R,
      len: M ? 1.35 : k ? O : O + 0.25,
      width: M ? 1.35 : k ? O * (0.85 + jt(g, f, t, 7) * 0.3) : 0.45 + jt(g, f, t, 7) * 0.3,
      heat: $ > 0 ? $ + jt(g, f, t, 8) * V * (v ? 1.3 : 1) : 0,
      variant: L
    });
  }
  return c;
}
function zu(i) {
  let t = i;
  return () => (t = t * 16807 % 2147483647) / 2147483647;
}
function cs(i, t, e, s, o, a, n, r = 0.26) {
  const l = [], d = (c, u, f, g, p, y) => {
    const b = f;
    let v = 0;
    for (let M = 0; M < g; M++) {
      v = v * 0.72 + (i() - 0.5) * 0.42, f = b + (f - b + v) * 0.9;
      const C = (3 + i() * 2.5) * (t / 128), z = c + Math.cos(f) * C, L = u + Math.sin(f) * C;
      if (z < 3 || L < 3 || z > t - 3 || L > t - 3) break;
      const w = 1 - M / g;
      if (l.push({ x0: c, y0: u, x1: z, y1: L, w: p * (0.15 + 0.85 * w * w) * (0.75 + i() * 0.5) }), c = z, u = L, y < 2 && i() < (y ? 0.12 : r)) {
        const x = i() < 0.5 ? -1 : 1;
        d(c, u, f + x * (0.6 + i() * 0.6), Math.floor((g - M) * (0.35 + i() * 0.3)), p * 0.5, y + 1);
      }
    }
  };
  return d(e, s, o, a, n, 0), l;
}
function Gt(i, t, e, s, o, a = 0) {
  i.strokeStyle = e, i.lineCap = "round", i.lineJoin = "round";
  for (const n of t)
    n.w < a || (i.lineWidth = Math.max(0.6, n.w * s + o), i.beginPath(), i.moveTo(n.x0, n.y0), i.lineTo(n.x1, n.y1), i.stroke());
}
function me(i, t, e, s, o, a, n = 9, r = 4) {
  i.save(), i.filter = `blur(${r}px)`, i.fillStyle = a;
  for (let l = 0; l < n; l++) {
    const d = t() * Math.PI * 2, c = t() * o * 0.55;
    i.beginPath(), i.ellipse(e + Math.cos(d) * c, s + Math.sin(d) * c, o * (0.3 + t() * 0.35), o * (0.22 + t() * 0.3), t() * Math.PI, 0, Math.PI * 2), i.fill();
  }
  i.restore();
}
function ds(i, t, e, s, o, a, n, r) {
  i.fillStyle = a;
  for (let l = 0; l < n; l++) {
    const d = t() * Math.PI * 2, c = Math.sqrt(t()) * o;
    i.beginPath(), i.arc(e + Math.cos(d) * c, s + Math.sin(d) * c, r * (0.4 + t() * 0.8), 0, Math.PI * 2), i.fill();
  }
}
function Du(i, t, e, s, o) {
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
const Ru = {
  sewers: [
    // 0 algae: green-black slime, a few bioluminescent flecks
    (i, t, e, s) => {
      me(i, e, s / 2, s / 2, s * 0.4, "rgba(26,48,30,0.42)", 10, s / 32), me(i, e, s / 2, s / 2, s * 0.22, "rgba(38,70,40,0.5)", 7, s / 40), ds(i, e, s / 2, s / 2, s * 0.36, "rgba(70,104,60,0.55)", 26, s / 70), t.save(), t.filter = `blur(${s / 100}px)`, ds(t, e, s / 2, s / 2, s * 0.3, "rgb(60,200,170)", 9, s / 80), t.restore();
    },
    // 1 seep: a wet dark run out from the wall foot with a pale mineral rim
    (i, t, e, s) => Du(i, e, s, "rgba(14,22,26,0.42)", "rgba(196,206,196,0.22)"),
    // 2 mossy crack
    (i, t, e, s) => {
      const o = cs(e, s, 6, s / 2 + (e() - 0.5) * s * 0.15, (e() - 0.5) * 0.3, 30, s / 22);
      i.save(), i.filter = `blur(${s / 50}px)`, Gt(i, o, "rgba(40,74,40,0.5)", 2.2, 3), i.restore(), Gt(i, o, "rgba(10,12,10,0.9)", 0.9, 0.8);
    },
    // 3 drain grate: a round iron grille with a rust halo
    (i, t, e, s) => {
      const o = s / 2, a = s * 0.26;
      me(i, e, o, o, s * 0.4, "rgba(70,40,20,0.28)", 8, s / 28), i.fillStyle = "rgba(8,9,10,0.95)", i.beginPath(), i.arc(o, o, a, 0, Math.PI * 2), i.fill(), i.strokeStyle = "rgba(58,56,54,1)", i.lineWidth = s / 26, i.beginPath(), i.arc(o, o, a, 0, Math.PI * 2), i.stroke(), i.lineWidth = s / 42;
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
      me(i, e, s / 2, s / 2, s * 0.38, "rgba(96,46,18,0.36)", 10, s / 30), me(i, e, s / 2, s / 2, s * 0.18, "rgba(120,58,22,0.45)", 6, s / 46), ds(i, e, s / 2, s / 2, s * 0.42, "rgba(110,52,20,0.5)", 18, s / 80);
    },
    // 1 chain scrapes: parallel gouges with a bright worn edge
    (i, t, e, s) => {
      const o = 3 + Math.floor(e() * 3), a = (e() - 0.5) * s * 0.2;
      for (let n = 0; n < o; n++) {
        const r = s * 0.36 + n * s * 0.28 / o + (e() - 0.5) * 4, l = 6 + e() * s * 0.15, d = s * (0.7 + e() * 0.25);
        i.strokeStyle = "rgba(12,12,14,0.75)", i.lineWidth = s / 70, i.beginPath(), i.moveTo(l, r), i.quadraticCurveTo((l + d) / 2, r + a, d, r + a * 0.3), i.stroke(), i.strokeStyle = "rgba(200,196,186,0.32)", i.lineWidth = s / 160, i.beginPath(), i.moveTo(l, r + s / 90), i.quadraticCurveTo((l + d) / 2, r + a + s / 90, d, r + a * 0.3 + s / 90), i.stroke();
      }
    },
    // 2 impact crack: a star of cracks from a chipped point
    (i, t, e, s) => {
      const o = s / 2;
      i.fillStyle = "rgba(14,14,16,0.6)", i.beginPath(), i.arc(o, o, s / 30, 0, Math.PI * 2), i.fill();
      for (let a = 0; a < 5; a++) {
        const n = a / 5 * Math.PI * 2 + e() * 0.6, r = cs(e, s, o, o, n, 12 + Math.floor(e() * 10), s / 40, 0.15);
        Gt(i, r, "rgba(10,10,12,0.9)", 0.9, 0.6);
      }
    },
    // 3 old stain: a dark splash with droplets
    (i, t, e, s) => {
      me(i, e, s / 2, s / 2, s * 0.3, "rgba(38,20,15,0.42)", 9, s / 36), ds(i, e, s / 2, s / 2, s * 0.45, "rgba(38,20,15,0.5)", 14, s / 60);
    }
  ],
  caves: [
    // 0 crystal vein: a branching crack whose core glows blue-violet
    (i, t, e, s) => {
      const o = cs(e, s, 5, s / 2 + (e() - 0.5) * s * 0.15, (e() - 0.5) * 0.3, 34, s / 19);
      i.save(), i.filter = `blur(${s / 64}px)`, Gt(i, o, "rgba(30,36,60,0.3)", 1.6, 3), i.restore(), Gt(i, o, "rgba(14,16,26,0.95)", 1.1, 1), Gt(i, o, "rgba(90,120,190,1)", 0.45, 0, s / 64), t.save(), t.filter = `blur(${s / 85}px)`, Gt(t, o, "rgb(60,90,200)", 0.7, 0, s / 64), t.restore(), Gt(t, o, "rgb(140,200,255)", 0.25, 0, s / 40), Gt(t, o, "rgb(220,240,255)", 0.08, 0, s / 22);
    },
    // 1 shard glints: little angular crystal flakes catching the light
    (i, t, e, s) => {
      me(i, e, s / 2, s / 2, s * 0.3, "rgba(24,26,36,0.12)", 7, s / 30);
      for (let o = 0; o < 9; o++) {
        const a = e() * Math.PI * 2, n = Math.sqrt(e()) * s * 0.3, r = s / 2 + Math.cos(a) * n, l = s / 2 + Math.sin(a) * n, d = s * (0.025 + e() * 0.045), c = e() * Math.PI, u = [0, 1, 2, 3].map((f) => [r + Math.cos(c + f * 1.57 + e() * 0.4) * d * (f % 2 ? 0.45 : 1), l + Math.sin(c + f * 1.57 + e() * 0.4) * d * (f % 2 ? 0.45 : 1)]);
        for (const [f, g] of [[i, "rgba(150,180,230,0.85)"], [t, "rgb(90,150,240)"]]) {
          f.fillStyle = g, f.beginPath(), f.moveTo(u[0][0], u[0][1]);
          for (const p of u.slice(1)) f.lineTo(p[0], p[1]);
          f.closePath(), f.fill();
        }
        i.strokeStyle = "rgba(20,24,40,0.8)", i.lineWidth = s / 200, i.stroke();
      }
    },
    // 2 mineral crack: ochre seepage along a fracture
    (i, t, e, s) => {
      const o = cs(e, s, 6, s / 2 + (e() - 0.5) * s * 0.15, (e() - 0.5) * 0.3, 30, s / 24);
      i.save(), i.filter = `blur(${s / 40}px)`, Gt(i, o, "rgba(120,84,40,0.4)", 2.6, 4), i.restore(), Gt(i, o, "rgba(14,12,10,0.92)", 0.9, 0.8);
    },
    // 3 gravel: pebbles with a little shadow each
    (i, t, e, s) => {
      for (let o = 0; o < 26; o++) {
        const a = e() * Math.PI * 2, n = Math.sqrt(e()) * s * 0.36, r = s / 2 + Math.cos(a) * n, l = s / 2 + Math.sin(a) * n, d = s * (0.012 + e() * 0.03), c = e() * Math.PI;
        i.fillStyle = "rgba(8,8,10,0.55)", i.beginPath(), i.ellipse(r + d * 0.3, l + d * 0.35, d, d * 0.7, c, 0, Math.PI * 2), i.fill();
        const u = 70 + Math.floor(e() * 50);
        i.fillStyle = `rgba(${u},${u - 6},${u - 12},0.95)`, i.beginPath(), i.ellipse(r, l, d, d * 0.7, c, 0, Math.PI * 2), i.fill();
      }
    }
  ],
  metropolis: [
    // 0 worn rune circle: engraved rings and glyph ticks, gold in the grooves
    (i, t, e, s) => {
      const o = s / 2, a = s * 0.42;
      for (const [n, r, l] of [[i, "rgba(22,16,8,0.7)", s / 70], [i, "rgba(170,128,48,0.75)", s / 160], [t, "rgb(190,140,50)", s / 120]]) {
        n.strokeStyle = r, n.lineWidth = l;
        for (const d of [a, a * 0.82, a * 0.34]) {
          let c = e() * Math.PI * 2;
          const u = c + Math.PI * 2;
          for (; c < u; ) {
            const f = 0.5 + e() * 1.4;
            n.beginPath(), n.arc(o, o, d, c, Math.min(u, c + f)), n.stroke(), c += f + 0.08 + e() * 0.25;
          }
        }
        for (let d = 0; d < 12; d++) {
          const c = d / 12 * Math.PI * 2, u = a * 0.84, f = a * (0.92 + d % 3 * 0.02);
          n.beginPath(), n.moveTo(o + Math.cos(c) * u, o + Math.sin(c) * u), n.lineTo(o + Math.cos(c + 0.12) * f, o + Math.sin(c + 0.12) * f), n.lineTo(o + Math.cos(c + 0.22) * u, o + Math.sin(c + 0.22) * u), n.stroke();
        }
        n.beginPath();
        for (let d = 0; d < 3; d++) {
          const c = d / 3 * Math.PI * 2 - Math.PI / 2, u = [o + Math.cos(c) * a * 0.78, o + Math.sin(c) * a * 0.78];
          d ? n.lineTo(u[0], u[1]) : n.moveTo(u[0], u[1]);
        }
        n.closePath(), n.stroke();
      }
    },
    // 1 kintsugi crack: a fracture filled with gold
    (i, t, e, s) => {
      const o = cs(e, s, 6, s / 2 + (e() - 0.5) * s * 0.15, (e() - 0.5) * 0.3, 30, s / 26, 0.2);
      Gt(i, o, "rgba(16,12,8,0.85)", 1.2, 1), Gt(i, o, "rgba(196,152,62,1)", 0.55, 0.4), Gt(t, o, "rgb(150,105,30)", 0.5, 0.3);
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
            const d = s * (0.1 + e() * 0.25);
            i.beginPath(), i.moveTo(l, o + r + n), i.lineTo(Math.min(s - 8, l + d), o + r + n), i.stroke(), l += d + s * (0.02 + e() * 0.06);
          }
        }
        i.beginPath(), i.moveTo(o - s * 0.12, o + n), i.lineTo(o, o - s * 0.1 + n), i.lineTo(o + s * 0.12, o + n), i.lineTo(o, o + s * 0.1 + n), i.closePath(), i.stroke();
      }
    },
    // 3 soot: a smoky scorch with ash flecks
    (i, t, e, s) => {
      me(i, e, s / 2, s / 2, s * 0.38, "rgba(10,9,8,0.4)", 10, s / 24), ds(i, e, s / 2, s / 2, s * 0.36, "rgba(150,142,130,0.3)", 16, s / 110);
    }
  ]
}, Pi = /* @__PURE__ */ new Map();
function Gu(i) {
  if (Pi.has(i)) return Pi.get(i);
  const t = Ru[i];
  let e = null;
  if (t && typeof document < "u")
    try {
      const a = () => {
        const c = document.createElement("canvas");
        return c.width = c.height = 512, c;
      }, n = a(), r = a(), l = n.getContext("2d"), d = r.getContext("2d");
      if (l && d && typeof l.fillRect == "function") {
        l.clearRect(0, 0, 512, 512), d.fillStyle = "#000", d.fillRect(0, 0, 512, 512);
        const c = zu(4231 + i.length * 977);
        t.forEach((g, p) => {
          const y = p % 2 * 256, b = Math.floor(p / 2) * 256;
          for (const v of [l, d])
            v.save(), v.beginPath(), v.rect(y, b, 256, 256), v.clip(), v.translate(y, b);
          g(l, d, c, 256), l.restore(), d.restore();
        });
        const u = new h.CanvasTexture(n);
        u.colorSpace = h.SRGBColorSpace;
        const f = new h.CanvasTexture(r);
        f.colorSpace = h.SRGBColorSpace;
        for (const g of [u, f])
          g.magFilter = h.LinearFilter, g.minFilter = h.LinearMipmapLinearFilter, g.anisotropy = 4;
        e = { map: u, glow: f };
      }
    } catch {
      e = null;
    }
  return Pi.set(i, e), e;
}
function Fu(i, t, e) {
  const s = Gu(i.region);
  if (!s) return null;
  const o = Au(i, t);
  if (!o.length) return null;
  const a = new h.PlaneGeometry(1, 1);
  a.rotateX(-Math.PI / 2);
  const n = a.getAttribute("uv");
  for (let f = 0; f < n.count; f++) n.setXY(f, n.getX(f) * 0.5, 0.5 + n.getY(f) * 0.5);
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
  r.onBeforeCompile = (f) => {
    f.uniforms.uDetailPulse = e, f.vertexShader = f.vertexShader.replace("#include <uv_vertex>", `#include <uv_vertex>
      #if defined( USE_INSTANCING_COLOR ) && defined( USE_MAP )
        {
          float cell = floor(instanceColor.b * 3.0 + 0.5);
          vec2 cellOff = vec2(mod(cell, 2.0) * 0.5, cell < 2.0 ? 0.0 : -0.5);
          vMapUv += cellOff;
          #ifdef USE_EMISSIVEMAP
            vEmissiveMapUv += cellOff;
          #endif
        }
      #endif`), f.fragmentShader = f.fragmentShader.replace("#include <common>", `#include <common>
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
  const l = new Ct(a, r, o.length);
  l.name = `ground-detail:${i.region}`, l.receiveShadow = !0, l.renderOrder = 1, l.instanceMatrix.setUsage(h.DynamicDrawUsage);
  const d = new h.Object3D(), c = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0), u = o.map((f, g) => {
    d.position.set(f.x, 3e-3, f.z), d.rotation.set(0, -f.angle, 0), d.scale.set(f.len, 1, f.width), d.updateMatrix();
    const p = new h.Color(1, f.heat, f.variant / 3);
    return l.setMatrixAt(g, c), l.setColorAt(g, p), { idx: f.idx, m: d.matrix.clone(), col: p };
  });
  return { inst: l, items: u };
}
const Aa = () => new h.MeshDepthMaterial({ depthPacking: h.RGBADepthPacking });
let za = null, Da = null;
function Lu(i) {
  i.traverse((t) => {
    t.isInstancedMesh && vn(t);
  });
}
function vn(i) {
  const t = i.customDepthMaterial;
  !i.castShadow || t && t !== za && t !== Da || (Array.isArray(i.material) ? i.material : [i.material]).some((s) => s.alphaTest > 0) || (i.customDepthMaterial = i.instanceColor ? Da ?? (Da = Aa()) : za ?? (za = Aa()));
}
function Bu(i) {
  i.traverseVisible((t) => {
    const e = t;
    e.isMesh && !Array.isArray(e.material) && Eu(e.material, e.geometry) && (e.material.forceSinglePass = !0);
  });
}
function Eu(i, t) {
  if (!i.transparent || i.forceSinglePass || i.side !== h.DoubleSide || i.depthWrite) return !1;
  const e = i;
  if (!e.isMeshBasicMaterial) return !1;
  const s = !e.map && !e.alphaMap && !e.vertexColors && !e.envMap, o = t.type === "PlaneGeometry" && t.attributes.position?.count === 4;
  return s || o || e.blending === h.AdditiveBlending;
}
class Ou {
  constructor(t, e = 48) {
    S(this, "kept", /* @__PURE__ */ new Map());
    S(this, "keptMaterials", /* @__PURE__ */ new Set());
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
    for (Vu(t, s.uniforms), this.kept.set(o, t), this.keptMaterials.add(t); this.kept.size > this.limit; ) {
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
const Wu = [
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
function Vu(i, t) {
  const e = i;
  for (const s of Object.keys(e)) {
    const o = e[s];
    o && typeof o == "object" && o.isTexture && (e[s] = null);
  }
  if (!(!t || i.isShaderMaterial))
    for (const s of Wu) {
      const o = t[s];
      o && o.value?.isTexture && (o.value = null);
    }
}
const Ei = /* @__PURE__ */ new Set();
function $u(i) {
  for (const t of Ei) if (t.retire(i)) return !0;
  return !1;
}
const Ra = { sovereign_auric: 0.3, gilded_chaplain: 0.26, shard_caller: 0.25, dwarf_warlock: 0.24, shaman: 0.24 }, Pn = new h.CircleGeometry(1, 20).rotateX(Math.PI / 2), kn = new h.MeshBasicMaterial({ color: 854546 });
Pn.userData.shared = kn.userData.shared = !0;
const us = new h.Box3(), Nu = new h.Box3(), In = new h.Vector3();
function Uu(i) {
  us.makeEmpty(), i.updateMatrixWorld(!0);
  const t = i.matrixWorld.clone().invert();
  return i.traverse((e) => {
    const s = e;
    !s.isMesh || !s.geometry || (s.geometry.boundingBox || s.geometry.computeBoundingBox(), us.union(Nu.copy(s.geometry.boundingBox).applyMatrix4(s.matrixWorld).applyMatrix4(t)));
  }), us.isEmpty() ? us.set(In.set(-0.3, 0, -0.3), new h.Vector3(0.3, 1, 0.3)) : us;
}
function Hu(i, t, e, s = Math.random()) {
  const { root: o, body: a, joints: n, baseScale: r, kind: l } = i, d = M0(l), c = Math.atan2(t.x, t.z), u = a.rotation.y, f = Uu(a);
  let g;
  for (const m of o.children)
    m.name === "shadow" ? g = m : m !== a && (m.visible = !1);
  const p = new h.Group();
  if (p.rotation.order = "YXZ", o.rotation.set(0, 0, 0), o.add(p), p.add(a), a.position.set(0, 0, 0), l in Ra) {
    const m = new h.Mesh(Pn, kn);
    m.scale.setScalar(Ra[l]), m.position.y = 0.03, a.add(m);
  }
  const y = Math.sin(c - u), b = d === "keel" && Math.abs(y) > 0.3 ? -Math.sign(y) : s < 0.5 ? 1 : -1, v = S0(l), M = d === "keel" ? u : d === "crumble" ? c + b * Math.PI / 2 : c;
  let C, z;
  if (d === "keel") {
    const m = (I, R) => -(b * I * Math.sin(v) + R * Math.cos(v)), k = [f.min.x, f.max.x].flatMap((I) => [f.min.y, f.max.y].map((R) => m(I, R)));
    C = Math.max(...k), z = -Math.min(...k);
  } else {
    const m = u - M, k = [f.min.x, f.max.x].flatMap((I) => [f.min.z, f.max.z].map((R) => -I * Math.sin(m) + R * Math.cos(m)));
    C = Math.max(...k), z = -Math.min(...k);
  }
  const L = d === "keel" ? 0.82 : 0.6, w = v < 0.6 ? -0.22 * r : Math.max(0.03, Math.min(l === "scorpio" ? 0.24 : 1, C * L) * r), x = v < 0.6 ? f.max.y * r : w + Math.max(0.1, z * r);
  return { root: o, body: a, frame: p, shadow: g, joints: n, style: d, shape: { turn: v, rest: w, thick: x }, baseScale: r, duration: x0(d, e), blow: c, yaw: M, facing: u, side: b, from: o.position.clone() };
}
function ju(i, t, e) {
  var n;
  const s = b0(i.style, t, i.side, i.shape), o = i.style === "crumble" && !!i.joints;
  i.joints && !o && sr(i.joints, e), i.frame.rotation.set(o ? 0 : -s.pitch, i.yaw, o ? 0 : s.roll), i.body.rotation.set(0, i.facing - i.yaw + (o ? 0 : s.spin), 0);
  const a = Math.max(0, (t - 0.76) / 0.24);
  if (i.frame.position.y = o ? -0.55 * a ** 1.6 : s.sink, i.body.scale.set(i.baseScale * s.scaleXZ, i.baseScale * Math.max(0.02, s.scaleY), i.baseScale * s.scaleXZ), o && qu(i, t), i.root.position.set(i.from.x + Math.sin(i.blow) * s.slide, i.from.y, i.from.z + Math.cos(i.blow) * s.slide), i.shadow) {
    const r = o ? 0 : -s.pitch * 0.2;
    i.shadow.position.x = Math.sin(i.yaw) * r, i.shadow.position.z = Math.cos(i.yaw) * r, (n = i.shadow.userData).size ?? (n.size = i.shadow.scale.x), i.shadow.scale.setScalar(i.shadow.userData.size * Math.max(1e-3, 1 - a));
  }
}
const Xu = {
  legL: { at: [-0.12, 0.05, 0.12], turn: [-1.5, 0.5, 0], start: 0.1 },
  legR: { at: [0.16, 0.05, 0.02], turn: [-1.5, -0.7, 0], start: 0.13 },
  armL: { at: [-0.3, 0.08, 0], turn: [0, 0.6, -1.4], start: 0.2 },
  armR: { at: [0.3, 0.08, 0.06], turn: [0, -0.5, 1.45], start: 0.24 },
  head: { at: [0.06, 0.1, 0.5], turn: [0.5, 0.4, 1.3], start: 0.28 }
}, Yu = new h.Matrix4(), Ga = new h.Matrix4(), ki = new h.Vector3(), Ii = new h.Quaternion(), Ku = new h.Matrix4(), Fa = new h.Vector3(), La = new h.Quaternion(), Ba = new h.Euler(), Ea = new h.Vector3(1, 1, 1);
function qu(i, t) {
  const e = i.joints, s = (e.head ?? e.armL ?? e.legL)?.parent, o = Math.min(1, Math.max(0, (t - 0.16) / 0.26)) ** 2, a = e.legL?.userData.rest?.y ?? 0.3;
  ki.set(0, -a * 0.86 * o, 0), Ii.setFromEuler(Ba.set(-0.5 * o, 0, 0.75 * o * i.side)), Ga.copy(Yu.compose(ki, Ii, Ea)).invert(), i.body.position.y = ki.y * i.baseScale, i.body.quaternion.multiply(Ii);
  for (const n in e) {
    const r = e[n], l = Xu[n];
    if (!l || r.parent !== s) {
      r.rotation.set(r.rotation.x * 0.9, r.rotation.y * 0.9, r.rotation.z * 0.9);
      continue;
    }
    const d = r.userData.rest, c = Math.min(1, Math.max(0, (t - l.start) / 0.3));
    if (c === 0) continue;
    const u = Math.min(1, Math.max(0, (t - l.start - 0.3) / 0.16)), f = Math.sin(Math.PI * u) * (n === "head" ? 0.09 : 0.03), g = n === "head" ? i.side : 1;
    Fa.set(d.x + (l.at[0] * g - d.x) * c, d.y + (l.at[1] - d.y) * c * c + f, d.z + (l.at[2] - d.z) * c), La.setFromEuler(Ba.set(l.turn[0] * c, l.turn[1] * c * g, l.turn[2] * c * g)), Ku.compose(Fa, La, Ea).premultiply(Ga).decompose(r.position, r.quaternion, In);
  }
}
const Fs = [
  // creatures, plain and armoured, and a chest's lid
  ["skinned", "lit", "model"],
  ["skinned", "lit", "model", "metal"],
  ["skinned", "lit", "model", "both"],
  // cloth
  ["lit", "model", "shadowed", "map", "normalMap"],
  // a fight: slashes, rings, halos, marks over heads
  ["clear", "both"],
  ["clear", "both", "colours"],
  ["clear", "inside"],
  ["both"],
  ["clear", "both", "map"],
  ["clear", "untoned"],
  // a slash's: the only user of its shader, which was built anew for every blow
  ["skinned"],
  // a creature in one flat colour as it is hit
  ["sprite", "clear", "map"],
  ["sprite", "clear", "map", "untoned"],
  // room themes, fittings, planting
  ["lit", "shadowed", "colours"],
  ["lit", "shadowed", "colours", "relief"],
  ["lit", "clear"],
  ["map"],
  ["instanced"],
  ["instanced", "clear", "map"],
  ["instanced", "lit", "colours"],
  ["instanced", "lit", "shadowed"],
  ["instanced", "lit", "shadowed", "metal"],
  ["instanced", "lit", "shadowed", "colours", "relief"],
  ["instanced", "lit", "shadowed", "clear", "both", "map"],
  ["instanced", "tinted", "lit", "shadowed", "colours"],
  ["instanced", "tinted", "lit", "shadowed", "clear"],
  ["instanced", "tinted", "lit", "shadowed", "metal", "map", "relief"]
];
function Oa(i, t, e) {
  const s = (d) => i.includes(d), o = s("map") ? t : null;
  if (s("sprite")) return new h.Sprite(new h.SpriteMaterial({ map: o, toneMapped: !s("untoned") }));
  const a = { map: o, vertexColors: s("colours"), transparent: s("clear"), side: s("both") ? h.DoubleSide : s("inside") ? h.BackSide : h.FrontSide }, n = e ?? (s("lit") ? new h.MeshStandardMaterial({
    ...a,
    metalness: s("metal") ? 1 : 0,
    normalMap: s("relief") || s("normalMap") ? t : null,
    roughnessMap: s("relief") ? t : null
  }) : new h.MeshBasicMaterial({ ...a, toneMapped: !s("untoned") }));
  e || (n.forceSinglePass = s("clear") && s("both"));
  const r = new h.BufferGeometry();
  r.setAttribute("position", new h.BufferAttribute(new Float32Array(9), 3)), r.setAttribute("normal", new h.BufferAttribute(new Float32Array(9), 3)), r.setAttribute("uv", new h.BufferAttribute(new Float32Array(6), 2)), s("colours") && r.setAttribute("color", new h.BufferAttribute(new Float32Array(9), 3));
  const l = s("instanced") ? new h.InstancedMesh(r, n, 1) : s("skinned") ? new h.SkinnedMesh(r, n) : new h.Mesh(r, n);
  return s("tinted") && l.setColorAt(0, new h.Color()), l.receiveShadow = s("shadowed"), s("model") ? Ut(l) : l;
}
class Qu {
  /**
   * `prepare` does to a material what the scene does before it draws one, since that changes the shader. `grounds` make
   * the surfaces with shaders of their own (water, lava, seams), which no combination of switches can stand in for.
   */
  constructor(t, e, s = []) {
    S(this, "held", []);
    S(this, "pixel", null);
    this.renderer = t, this.prepare = e, this.grounds = s;
  }
  get done() {
    return this.held.length === Fs.length + this.grounds.length;
  }
  /** Hand the driver the next kind. `target` is what the scene is drawn to: the shaders for the screen differ. */
  step(t, e, s) {
    if (this.done) return;
    this.pixel ?? (this.pixel = new h.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1));
    const o = this.held.length, a = o < Fs.length ? Oa(Fs[o], this.pixel) : Oa(["instanced", "tinted", "shadowed"], this.pixel, this.grounds[o - Fs.length](this.pixel));
    this.held.push(a), this.prepare(a.material);
    const n = this.renderer.getRenderTarget();
    this.renderer.setRenderTarget(s), this.renderer.compile(a, e, t), this.renderer.setRenderTarget(n);
  }
  /** Lights or shadows have changed, and every shader with them, or the graphics chip lost them all: start again. */
  reset() {
    for (const t of this.held) {
      const { geometry: e, material: s } = t;
      e.dispose(), s.dispose(), t.dispose?.();
    }
    this.held.length = 0;
  }
  dispose() {
    this.reset(), this.pixel?.dispose(), this.pixel = null;
  }
}
const Zu = 2e4;
class Ju {
  constructor(t, e, s, o, a, n) {
    S(this, "waiting", []);
    S(this, "made", []);
    /** How many of those the driver has finished and three.js has opened. */
    S(this, "opened", 0);
    S(this, "stage");
    S(this, "offscreen");
    S(this, "startedAt");
    this.renderer = t, this.look = a, this.startedAt = n, this.offscreen = a.post ? new h.WebGLRenderTarget(1, 1) : null;
    const r = /* @__PURE__ */ new Set();
    e.traverse((d) => {
      const c = d.material;
      if (c)
        for (const u of Array.isArray(c) ? c : [c]) {
          const f = this.live(u).currentProgram;
          if (!f) continue;
          const p = a.reflections && (u.metalness ?? 0) >= Fi ? u : f;
          r.has(p) || (r.add(p), this.waiting.push({ object: d, material: u }));
        }
    });
    const l = [];
    e.traverseVisible((d) => {
      d.isLight && d !== o && !s.includes(d) && l.push(d);
    }), l.push(Object.create(o, { castShadow: { value: a.shadows } }));
    for (let d = 0; d < a.points; d++) l.push(new h.PointLight());
    this.stage = Object.create(e, { traverseVisible: { value: (d) => l.forEach(d) } });
  }
  live(t) {
    const e = this.renderer.properties;
    return e.has?.(t) ? e.get(t) : {};
  }
  get left() {
    return this.waiting.length;
  }
  /** Hand the driver the next shaders, for at most `budgetMs` of the page's time. */
  step(t, e) {
    if (!this.waiting.length) return this.open(e);
    const { renderer: s, look: o } = this, a = s.getRenderTarget(), n = s.shadowMap.enabled, r = performance.now();
    s.setRenderTarget(this.offscreen), s.shadowMap.enabled = o.shadows;
    try {
      do {
        const { object: l, material: d } = this.waiting.shift(), c = this.copyOf(d);
        this.made.push(c);
        const u = Object.create(l, { material: { value: c } }), f = { isScene: !1, traverse: (g) => g(u), traverseVisible: () => {
        } };
        s.compile(f, t, this.stage);
      } while (this.waiting.length && performance.now() - r < e);
    } finally {
      s.shadowMap.enabled = n, s.setRenderTarget(a);
    }
  }
  /**
   * Opening a finished shader reads its list of inputs, which waits for the driver. Where the browser can't say whether
   * one is finished (no KHR_parallel_shader_compile) that is the whole wait, so there it comes one shader at a time.
   */
  open(t) {
    const e = performance.now();
    for (; this.opened < this.made.length && performance.now() - e < t; ) {
      const s = this.live(this.made[this.opened]).currentProgram;
      if (s && !s.isReady()) return;
      s?.getUniforms(), s?.getAttributes(), this.opened++;
    }
  }
  copyOf(t) {
    const e = t.clone();
    e.onBeforeCompile = (a, n) => t.onBeforeCompile(a, n), e.customProgramCacheKey = () => t.customProgramCacheKey();
    const s = wn(), o = e;
    return s && o.envMap === s && !this.look.reflections ? o.envMap = null : this.look.reflections && !o.envMap && o.isMeshStandardMaterial && o.metalness >= Fi && (o.envMap = s), e;
  }
  /** Whether the change can be made without waiting for the driver. */
  ready(t) {
    return t - this.startedAt > Zu ? !0 : !this.waiting.length && this.opened === this.made.length;
  }
  /** Let go of the copies: only once the new level has been drawn, since shaders nobody holds are thrown away. */
  dispose() {
    this.waiting.length = 0;
    for (const t of this.made) t.dispose();
    this.made.length = this.opened = 0, this.offscreen?.dispose();
  }
}
const Ls = 24, Ks = 7, ge = Ks + 1, Wa = 6, Va = 0.55, tp = 0.018;
class ep {
  constructor() {
    S(this, "mesh");
    S(this, "slots", Array.from({ length: Ls }, () => null));
    S(this, "position", new h.BufferAttribute(new Float32Array(Ls * ge * 3), 3));
    S(this, "color", new h.BufferAttribute(new Float32Array(Ls * ge * 4), 4));
    S(this, "tint", new h.Color());
    S(this, "warm", !1);
    const t = [];
    for (let o = 0; o < Ls; o++) {
      const a = o * ge;
      for (let n = 0; n < Ks; n++) t.push(a, a + 1 + n, a + 1 + (n + 1) % Ks);
    }
    const e = new h.BufferGeometry();
    e.setIndex(t), e.setAttribute("position", this.position.setUsage(h.DynamicDrawUsage)), e.setAttribute("color", this.color.setUsage(h.DynamicDrawUsage));
    const s = new h.MeshBasicMaterial({ vertexColors: !0, transparent: !0, depthWrite: !1 });
    this.mesh = new h.Mesh(e, s), this.mesh.name = "floorSplats", this.mesh.frustumCulled = !1, this.mesh.onAfterRender = () => {
      this.warm = !0;
    };
  }
  get count() {
    return this.slots.reduce((t, e) => t + (e ? 1 : 0), 0);
  }
  add(t, e, s, o = Math.random) {
    let a = this.slots.indexOf(null);
    a < 0 && (a = this.slots.reduce((d, c, u) => c.age > this.slots[d].age ? u : d, 0));
    const n = 0.16 + o() * 0.14, r = t + (o() - 0.5) * 0.3, l = e + (o() - 0.5) * 0.3;
    this.slots[a] = { x: r, z: l, age: 0 }, this.tint.setHex(s);
    for (let d = 0; d < ge; d++) {
      const c = (d - 1) / Ks * Math.PI * 2, u = d === 0 ? 0 : n;
      this.position.setXYZ(a * ge + d, r + Math.cos(c) * u, tp, l - Math.sin(c) * u), this.color.setXYZW(a * ge + d, this.tint.r, this.tint.g, this.tint.b, Va);
    }
    this.position.needsUpdate = !0, this.color.needsUpdate = !0, this.mesh.visible = !0;
  }
  /** Fade by `dt` seconds, and drop the ones whose tile `seen` no longer shows. */
  update(t, e) {
    this.mesh.visible && (this.slots.forEach((s, o) => {
      if (!s) return;
      s.age += t;
      const a = s.age >= Wa || !e(Math.round(s.x), Math.round(s.z));
      a && (this.slots[o] = null);
      const n = a ? 0 : Va * (1 - s.age / Wa);
      for (let r = 0; r < ge; r++) this.color.setW(o * ge + r, n);
    }), this.color.needsUpdate = !0, this.mesh.visible = !this.warm || this.slots.some(Boolean));
  }
  clear() {
    this.slots.fill(null), this.mesh.visible = !this.warm;
    for (let t = 0; t < this.color.count; t++) this.color.setW(t, 0);
    this.color.needsUpdate = !0;
  }
  dispose() {
    this.mesh.geometry.dispose(), this.mesh.material.dispose();
  }
}
const At = class At {
  constructor(t = 0) {
    S(this, "frameStats", { drawn: 0, skipped: 0, idle: !1 });
    S(this, "modalPaused", !1);
    S(this, "wakePending", !1);
    S(this, "lastActivityAt", 0);
    S(this, "lastCamSig", "");
    S(this, "lastDrawTime", 0);
    S(this, "perf", {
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
    return this.modalPaused === s ? !1 : (this.modalPaused = s, this.resetPerfWindow(), s ? (this.wakePending = !1, this.frameStats.idle = !0, !1) : (this.wakePending = !0, this.lastActivityAt = e, this.lastDrawTime = e, !0));
  }
  /** One more picture even behind a full window: what it shows at its edges has changed. */
  drawOnce() {
    this.wakePending = !0;
  }
  /** Mark the scene as active: full frame rate for ACTIVE_HOLD_MS. */
  poke(t = typeof performance < "u" ? performance.now() : 0) {
    this.lastActivityAt = t;
  }
  isRecentActivity(t) {
    return t - this.lastActivityAt < At.ACTIVE_HOLD_MS;
  }
  /** Returns true if camera parameters changed since the previous check (and refreshes activity). */
  checkCameraSignature(t, e) {
    return t !== this.lastCamSig ? (this.lastCamSig = t, this.lastActivityAt = e, !0) : !1;
  }
  /** Target idle FPS given time since last activity and reduced-motion preference. */
  targetIdleFps(t, e) {
    return t - this.lastActivityAt >= At.AWAY_AFTER_MS ? At.AWAY_FPS : t - this.lastActivityAt >= At.DEEP_IDLE_AFTER_MS ? e ? At.REDUCED_MOTION_DEEP_IDLE_FPS : At.DEEP_IDLE_FPS : At.IDLE_FPS;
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
    if (this.modalPaused && !this.wakePending)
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
S(At, "ACTIVE_HOLD_MS", 1200), /** Initial idle frame rate while ambient transitions settle. */
S(At, "IDLE_FPS", 30), /** Calm-dungeon deep-idle frame rate once nothing has moved for DEEP_IDLE_AFTER_MS. */
S(At, "DEEP_IDLE_FPS", 15), /** Further lowered deep-idle cadence when the user enabled reduced motion. */
S(At, "REDUCED_MOTION_DEEP_IDLE_FPS", 10), /** Nobody has touched it for a good while: just enough that the flames still move, for a phone's battery. */
S(At, "AWAY_FPS", 8), S(At, "AWAY_AFTER_MS", 45e3), /** Milliseconds of calm after last activity before stepping down from IDLE_FPS to DEEP_IDLE_FPS. */
S(At, "DEEP_IDLE_AFTER_MS", 4e3);
let Oi = At;
const sp = [
  "map",
  "alphaMap",
  "normalMap",
  "roughnessMap",
  "metalnessMap",
  "emissiveMap",
  "aoMap",
  "bumpMap"
];
function Wi(i) {
  const t = i;
  for (const e of sp) {
    const s = t[e];
    s?.isTexture && s.userData?.ownedByMaterial && s.dispose();
  }
  $u(i) || i.dispose();
}
function $a(i) {
  return i && (i.userData.ownedByMaterial = !0), i;
}
function Mt(i) {
  i.traverse((t) => {
    const e = t;
    t.isInstancedMesh && t.dispose(), t.isSkinnedMesh && t.skeleton.dispose(), e.geometry && !t.isSprite && !e.geometry.userData?.shared && e.geometry.dispose();
    const s = e.material;
    s && !Array.isArray(s) && s.userData?.fireClone ? s.dispose() : Array.isArray(s) ? s.forEach((a) => !a.userData?.shared && Wi(a)) : s && !s.userData?.shared && Wi(s);
    const o = t;
    o.isLight && o.dispose();
  });
}
function ip(i, t, e) {
  const s = new h.BoxGeometry(i, t, e), o = s.getIndex(), a = s.groups, n = [], r = [];
  for (const l of a) {
    const d = l.materialIndex === 2 ? r : l.materialIndex === 3 ? null : n;
    if (d)
      for (let c = l.start; c < l.start + l.count; c++) d.push(o.getX(c));
  }
  return s.setIndex([...n, ...r]), s.clearGroups(), s.addGroup(0, n.length, 0), s.addGroup(n.length, r.length, 1), s;
}
function We() {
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
    wall: ip(1.005, 1.12, 1.005),
    wallCap: new W(1.05, 0.075, 1.05),
    pillar: new W(0.3, 1.3, 0.3),
    pillarCap: new W(0.38, 0.07, 0.38),
    niche: ed(),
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
function Na(i, t) {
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
function op() {
  return { uLavaTime: { value: 0 }, uLavaDetail: { value: 2 }, uLavaMask: { value: null }, uLavaSize: { value: new h.Vector2(1, 1) } };
}
function ap(i, t) {
  const e = new Uint8Array(i * t * 4), s = new h.DataTexture(e, i, t, h.RGBAFormat, h.UnsignedByteType);
  return s.magFilter = h.LinearFilter, s.minFilter = h.LinearFilter, s.generateMipmaps = !1, s.wrapS = s.wrapT = h.ClampToEdgeWrapping, s.colorSpace = h.NoColorSpace, s.needsUpdate = !0, { data: e, texture: s };
}
function np(i, t, e) {
  let s = !1;
  for (let o = 0; o < t; o++) {
    const a = e(o) ? 255 : 0, n = o * 4;
    i.data[n] !== a && (i.data[n] = i.data[n + 1] = i.data[n + 2] = a, i.data[n + 3] = 255, s = !0);
  }
  return s && (i.texture.needsUpdate = !0), s;
}
const rp = (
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
function Ua(i) {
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
        ${rp}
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
function Ha(i, t, e = 2.6) {
  const { width: s, height: o } = i, a = new Float32Array(s * o), n = Math.ceil(e);
  for (let r = 0; r < o; r++) for (let l = 0; l < s; l++) {
    const d = r * s + l;
    if (t(d))
      for (let c = -n; c <= n; c++) for (let u = -n; u <= n; u++) {
        const f = l + u, g = r + c;
        if (f < 0 || g < 0 || f >= s || g >= o || !u && !c) continue;
        const p = Math.pow(Math.max(0, 1 - Math.hypot(u, c) / (e + 0.4)), 1.6), y = g * s + f;
        a[y] = 1 - (1 - a[y]) * (1 - p * 0.7);
      }
  }
  for (let r = 0; r < a.length; r++) t(r) && (a[r] = 0);
  return a;
}
const Cn = /* @__PURE__ */ new Set([D.Floor, D.Embers, D.Grass, D.TrapHidden, D.TrapRevealed, D.TrapTriggered, D.PressurePlate]);
function oe(i, t, e, s) {
  let o = i * 374761393 + t * 668265263 + e * 2246822519 + s * 3266489917 >>> 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177) >>> 0, ((o ^ o >>> 16) >>> 0) / 4294967296;
}
function lp(i, t = 4) {
  const { width: e, height: s, tiles: o } = i, a = new Uint8Array(e * s).fill(255);
  let n = [];
  for (let r = 0; r < o.length; r++) o[r].type === D.Lava && (a[r] = 0, n.push(r));
  for (let r = 1; r <= t && n.length; r++) {
    const l = [];
    for (const d of n) {
      const c = d % e, u = d / e | 0;
      for (let f = -1; f <= 1; f++) for (let g = -1; g <= 1; g++) {
        const p = c + g, y = u + f;
        if (p < 0 || y < 0 || p >= e || y >= s) continue;
        const b = y * e + p;
        a[b] !== 255 || !Cn.has(o[b].type) || (a[b] = r, l.push(b));
      }
    }
    n = l;
  }
  return a;
}
function hp(i, t) {
  const { width: e, height: s, tiles: o } = i, a = lp(i, 4), n = [], r = /* @__PURE__ */ new Set(), l = [0, 0.26, 0.12, 0.05, 0.02];
  for (let d = 0; d < s; d++) for (let c = 0; c < e; c++) {
    const u = d * e + c;
    if (!Cn.has(o[u].type)) continue;
    const f = a[u], g = f <= 4 ? l[f] : 8e-3;
    if (oe(c, d, t, 1) >= g || r.has(u - 1) || r.has(u - e) || r.has(u - e - 1) || r.has(u - e + 1)) continue;
    r.add(u);
    let p = 0, y = 0;
    if (f <= 4)
      for (let z = -3; z <= 3; z++) for (let L = -3; L <= 3; L++) {
        const w = c + L, x = d + z;
        if (w < 0 || x < 0 || w >= e || x >= s || o[x * e + w].type !== D.Lava) continue;
        const m = 1 / (L * L + z * z);
        p -= L * m, y -= z * m;
      }
    const b = (oe(c, d, t, 2) - 0.5) * 0.9, v = (p || y ? Math.atan2(y, p) : oe(c, d, t, 3) * Math.PI * 2) + b, M = f <= 4 ? 1 - (f - 1) / 4 : 0, C = f <= 2 ? 0.3 : 0;
    n.push({
      idx: u,
      x: c - Math.cos(v) * C + (oe(c, d, t, 4) - 0.5) * 0.2,
      z: d - Math.sin(v) * C + (oe(c, d, t, 5) - 0.5) * 0.2,
      angle: v,
      len: 0.85 + M * 0.45 + oe(c, d, t, 6) * 0.35,
      width: 0.45 + M * 0.25 + oe(c, d, t, 7) * 0.2,
      heat: f <= 4 ? Math.max(0.1, M * M * (0.55 + oe(c, d, t, 8) * 0.45)) : 0.05 + oe(c, d, t, 8) * 0.08,
      variant: Math.floor(oe(c, d, t, 9) * 4)
    });
  }
  return n;
}
let Ve;
function cp() {
  if (Ve !== void 0) return Ve;
  if (Ve = null, typeof document > "u") return null;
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
      const f = u % 2 * 128, g = Math.floor(u / 2) * 128, p = [], y = (v, M, C, z, L, w) => {
        let x = 0;
        for (let m = 0; m < z; m++) {
          x = x * 0.72 + (l() - 0.5) * 0.42, C = (C + x) * 0.9;
          const k = 3 + l() * 2.5, I = v + Math.cos(C) * k, R = M + Math.sin(C) * k;
          if (I < 3 || R < 3 || I > 125 || R > 125) break;
          const A = 1 - m / z;
          if (p.push({ x0: v, y0: M, x1: I, y1: R, w: L * (0.12 + 0.88 * A * A) * (0.75 + l() * 0.5) }), v = I, M = R, w < 2 && l() < (w ? 0.12 : 0.26)) {
            const O = l() < 0.5 ? -1 : 1;
            y(v, M, C + O * (0.6 + l() * 0.6), Math.floor((z - m) * (0.35 + l() * 0.3)), L * 0.5, w + 1);
          }
        }
      };
      y(5, 128 / 2 + (l() - 0.5) * 20, (l() - 0.5) * 0.3, 34, 6 + l() * 2.5, 0);
      const b = (v, M, C, z, L = 0) => {
        v.strokeStyle = M, v.lineCap = "round", v.lineJoin = "round";
        for (const w of p)
          w.w < L || (v.lineWidth = Math.max(0.6, w.w * C + z), v.beginPath(), v.moveTo(f + w.x0, g + w.y0), v.lineTo(f + w.x1, g + w.y1), v.stroke());
      };
      a.save(), a.beginPath(), a.rect(f, g, 128, 128), a.clip(), a.filter = "blur(2px)", b(a, "rgba(14,9,7,0.26)", 1.5, 3), a.filter = "none", b(a, "rgba(8,5,4,0.95)", 1.15, 1.2), b(a, "rgba(46,14,6,1)", 0.55, 0, 2.2), a.restore(), n.save(), n.beginPath(), n.rect(f, g, 128, 128), n.clip(), n.filter = "blur(1.5px)", b(n, "rgb(120,36,6)", 0.6, 0, 2.6), n.filter = "blur(0.6px)", b(n, "rgb(230,110,24)", 0.28, 0, 3.6), n.filter = "none", b(n, "rgb(255,200,120)", 0.1, 0, 6.2), n.restore();
    }
    const d = new h.CanvasTexture(s);
    d.colorSpace = h.SRGBColorSpace;
    const c = new h.CanvasTexture(o);
    c.colorSpace = h.SRGBColorSpace;
    for (const u of [d, c])
      u.magFilter = h.LinearFilter, u.minFilter = h.LinearMipmapLinearFilter, u.anisotropy = 4;
    Ve = { map: d, glow: c };
  } catch {
    Ve = null;
  }
  return Ve;
}
function Tn(i, t) {
  const e = new h.MeshStandardMaterial({
    map: i.map,
    emissiveMap: i.glow,
    emissive: 16777215,
    emissiveIntensity: 1,
    transparent: !0,
    depthWrite: !1,
    roughness: 0.95,
    metalness: 0,
    polygonOffset: !0,
    polygonOffsetFactor: -3
  });
  return e.onBeforeCompile = (s) => {
    s.uniforms.uFissurePulse = t, s.vertexShader = s.vertexShader.replace("#include <uv_vertex>", `#include <uv_vertex>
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
        #endif`), s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
uniform float uFissurePulse;`).replace("#include <color_fragment>", `
        #if defined( USE_COLOR )
          diffuseColor.rgb *= vec3(vColor.r);
        #endif`).replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        #if defined( USE_COLOR )
          // heat from instance green; a remembered fissure (red halved) keeps only a dull ember
          totalEmissiveRadiance *= vColor.g * mix(0.12, 1.0, clamp(vColor.r * 2.0 - 1.0, 0.0, 1.0)) * uFissurePulse * 0.8;
        #endif`);
  }, e.customProgramCacheKey = () => "volcanic-fissure-v3", e;
}
function dp(i, t, e) {
  const s = cp();
  if (!s) return null;
  const o = hp(i, t);
  if (!o.length) return null;
  const a = new h.PlaneGeometry(1, 1);
  a.rotateX(-Math.PI / 2);
  const n = a.getAttribute("uv");
  for (let f = 0; f < n.count; f++) n.setXY(f, n.getX(f) * 0.5, 0.5 + n.getY(f) * 0.5);
  const r = Tn(s, e), l = new Ct(a, r, o.length);
  l.name = "volcanic:fissures", l.receiveShadow = !0, l.renderOrder = 1, l.instanceMatrix.setUsage(h.DynamicDrawUsage);
  const d = new h.Object3D(), c = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0), u = o.map((f, g) => {
    d.position.set(f.x, 4e-3, f.z), d.rotation.set(0, -f.angle, 0), d.scale.set(f.len, 1, f.width), d.updateMatrix();
    const p = new h.Color(1, f.heat, f.variant / 3);
    return l.setMatrixAt(g, c), l.setColorAt(g, p), { idx: f.idx, m: d.matrix.clone(), col: p };
  });
  return { inst: l, items: u };
}
const up = 2.8, _n = 34, Vi = (i) => Math.max(up, Math.min(_n, i));
function pp(i) {
  if (!i || typeof i != "object") return null;
  const t = i, e = (l) => typeof l == "number" && Number.isFinite(l) ? l : null, s = e(t.yaw), o = e(t.zoom);
  if (s === null || o === null) return null;
  const a = e(t.panX) ?? 0, n = e(t.panZ) ?? 0, r = (l) => Math.max(-60, Math.min(60, l));
  return { yaw: Math.atan2(Math.sin(s), Math.cos(s)), zoom: Vi(o), panX: r(a), panZ: r(n), follow: t.follow !== !1 };
}
function fp(i, t, e, s, o) {
  var Tt;
  const a = i.actorPositions.get(t);
  if (!a) return;
  const n = a.curX, r = a.curZ, l = e === i.heroVisual ? v0(i.animSpeed, i.heroContinuousWalk, i.heroAutoWalking) : i.animSpeed, d = a.thrown ? P0(a, s * Math.max(0.5, i.animSpeed), i.reduceMotion) : null, c = d ? 0 : k0(a, s, l), u = a.curX - n, f = a.curZ - r, g = i.engine.getFloor(), p = Math.round(a.curX), y = Math.round(a.curZ), b = p >= 0 && y >= 0 && p < g.width && y < g.height ? g.tiles[y * g.width + p] : void 0, v = b?.type === D.Water;
  if (!i.reduceMotion && e.root.visible && b?.visible && v && c > 0) {
    const j = e.root.userData.waterStride, Q = (j ?? 0) + c;
    j === void 0 || Q >= 0.5 ? (e.root.userData.waterStride = j === void 0 ? 0 : Q % 0.5, i.wadeFx(e, a.curX, a.curZ, u, f, j === void 0)) : e.root.userData.waterStride = Q;
  } else (!b?.visible || !v || !e.root.visible) && (e.root.userData.waterStride = void 0);
  const M = I0(a.vel, l) * (i.reduceMotion ? 0.5 : 1);
  if (e.breath === void 0) {
    let j = 0;
    for (let Q = 0; Q < t.length; Q++) j = (j * 31 + t.charCodeAt(Q)) % 997;
    e.breath = j / 997 * Math.PI * 2;
  }
  const C = e.root.userData.facing;
  let z = null, L = 9;
  if (e.aim && e.aim.hold > 0)
    e.aim.hold -= s, z = e.aim.yaw, L = 22;
  else if (C && (C.x || C.y))
    z = Math.atan2(C.x, C.y), L = 10;
  else if (c > 1e-4) {
    z = Math.atan2(u, f), L = 15;
    const j = e === i.heroVisual ? i.nearestThreat(a.curX, a.curZ) : null;
    j && Su(u, f, j.x - a.curX, j.y - a.curZ) && (z = Math.atan2(j.x - a.curX, j.y - a.curZ));
  }
  e.body.rotation.y -= e.attackTwist ?? 0, e.attackTwist = 0, e.poseRoll && (e.body.rotation.z -= e.poseRoll, e.poseRoll = 0), z !== null && (e.body.rotation.y = i.reduceMotion ? z : C0(e.body.rotation.y, z, s, L));
  let w = 0, x = 0, m = 0, k = 0, I = null;
  i.reduceMotion && (e.lunge.t = 0), e.lunge.t > 0 && (e.lunge.t = Math.max(0, e.lunge.t - s * (e.lunge.speed ?? 3)), I = Qa(e.lunge.style ?? "lunge", 1 - e.lunge.t, e.missed), w = e.lunge.dx * I.reach, x = e.lunge.dz * I.reach, m = I.pitch, k = I.lift);
  let R = null;
  e.react && (e.react.t -= s / ir[e.react.kind] * i.animSpeed, e.react.t <= 0 || i.reduceMotion ? e.react = void 0 : R = or(e.kind, e.joints, e.react.kind, xs.pulse(1 - e.react.t, 0.25) * (1 - Math.max(I?.wind ?? 0, I?.strike ?? 0)), e.react.side));
  let A = e.kind === "slime" && !i.reduceMotion ? ro(e.kind, void 0, a.stride ?? 0, M) : null;
  if (e.joints) {
    e.hold = ar(e.hold ?? 0, e.ready ?? 0, I?.phase ?? null, s, i.reduceMotion);
    const j = nr(e.kind, I && e.jarred && I.phase !== "windup" && I.phase !== "strike" ? rr(I) : I, e.hold, i.reduceMotion ? 0 : Math.sin(i.elapsed * 4.5 + (e.breath ?? 0))), Q = lr(j, R, R ? 1 - 0.7 * xs.pulse(1 - (e.react?.t ?? 0), 0.25) : 1), rt = Math.max(I?.wind ?? 0, I?.strike ?? 0, e.hold * 0.7);
    A = ro(e.kind, e.joints, a.stride ?? 0, i.reduceMotion ? 0 : M, i.elapsed + (e.breath ?? 0), i.reduceMotion ? 1 : rt), A && I && (e.joints.legL ? A.joints = { legL: [I.stance, 0, 0], legR: [-I.stance, 0, 0] } : e.joints.legFL && (A.joints = {})), hr(e.joints, Q, A), Q && (m += Q.pitch, k += Q.lift);
  }
  const O = (Tt = e.root.userData).bowString ?? (Tt.bowString = e.body.getObjectByName("bowString") ?? null);
  O && cr(O, I && e.lunge.style === "draw" ? dr(1 - e.lunge.t) : 0), I && !i.reduceMotion && (e.attackTwist = I.twist, e.body.rotation.y += I.twist);
  let $ = 0, V = 0;
  if (e.flinch && e.flinch.t > 0) {
    e.flinch.t = Math.max(0, e.flinch.t - s * e.flinch.speed * i.animSpeed);
    const j = xs.pulse(1 - e.flinch.t, 0.2), Q = e.flinch.stagger ?? 1;
    w += e.flinch.dx * j, x += e.flinch.dz * j, $ = e.flinch.dz * j * 1.9 * Q, V = -e.flinch.dx * j * 1.9 * Q;
  }
  if (e.dodge && e.dodge.t > 0) {
    e.dodge.t = Math.max(0, e.dodge.t - s * 3.4 * i.animSpeed);
    const j = xs.pulse(1 - e.dodge.t, 0.3);
    w += e.dodge.px * 0.26 * j, x += e.dodge.pz * 0.26 * j, $ += e.dodge.pz * j * 0.45, V += -e.dodge.px * j * 0.45;
  }
  if (e.blockT && e.blockT > 0 && (e.blockT = Math.max(0, e.blockT - s * 3.2 * i.animSpeed)), c > 1e-4 && !i.reduceMotion) {
    const j = Math.hypot(u, f) || 1;
    $ += f / j * 0.06 * M, V += -(u / j) * 0.06 * M;
  }
  const X = T0(e.root.userData.mood);
  if (X.lean !== 0 && !i.reduceMotion && !I) {
    const j = i.heroVisual.root.position, Q = j.x - e.root.position.x, rt = j.z - e.root.position.z, gt = Math.hypot(Q, rt);
    gt > 0.3 && gt < 9 && ($ += rt / gt * X.lean, V += -(Q / gt) * X.lean);
  }
  if (d && a.thrown) {
    const j = a.thrown.toX - a.thrown.fromX, Q = a.thrown.toZ - a.thrown.fromZ, rt = Math.hypot(j, Q) || 1;
    $ += Q / rt * 0.6 * d.tilt, V += -(j / rt) * 0.6 * d.tilt, k += d.lift;
  }
  e.root.rotation.x = $, e.root.rotation.z = V;
  const J = a.stride ?? 0, tt = 1 - M, B = i.reduceMotion ? 0 : Math.sin(i.elapsed * 2.1 * X.breathRate + e.breath), T = e.root.userData.gait === "hover", G = (A ? A.lift : M * Math.abs(Math.sin(J)) * 0.075) + (T ? Math.sin(i.elapsed * 3.2 + e.breath) * 0.04 : tt * B * 8e-3), F = a.curX + w, E = a.curZ + x;
  e.root.position.set(F, i.groundYAt(F, E), E), e.wardenAura && ur(e.root, e.wardenAura, a.targetX, a.targetZ);
  const _ = v && !T ? -0.09 : 0, N = e.root.userData.wade ?? _;
  if (e.root.userData.wade = N + (_ - N) * Math.min(1, s * 12), e.body.position.y = G + k + e.root.userData.wade, !e.leftLeg && e.root.userData.gait === "waddle" && (e.body.rotation.z = i.reduceMotion ? 0 : A ? A.roll : Math.sin(J) * 0.12 * M), e.leftLeg && e.rightLeg) {
    const j = _0(J, M, v, i.reduceMotion);
    e.leftLeg.rotation.x = I ? I.stance : j.left, e.rightLeg.rotation.x = I ? -I.stance - I.kick : j.right;
  }
  if (e.weaponPivot) {
    const j = e.weaponPivot.rotation;
    if (I)
      j.x = I.weaponX, j.z = I.weaponZ;
    else {
      const Q = e === i.heroVisual && i.nearestThreat(a.curX, a.curZ, 6) ? -0.26 : 0, rt = i.reduceMotion ? Q : Q + M * Math.sin(J) * -0.14 + tt * Math.sin(i.elapsed * 1.3 + e.breath) * 0.04, gt = Math.min(1, s * 12);
      j.x += (rt - j.x) * gt, j.z += (0 - j.z) * gt;
    }
  }
  const Y = e.body.userData.mimicLid;
  if (Y) {
    e.body.userData.mimicAge === void 0 && (Y.rotation.x = 0);
    const j = e.body.userData.mimicAge = (e.body.userData.mimicAge ?? 0) + s;
    let Q;
    if (i.reduceMotion) Q = si;
    else if (I) Q = si * (1 - Math.min(1, I.reach * 1.4)) - 0.05 * (1 - I.reach);
    else {
      const rt = si + Math.sin(i.elapsed * 3.1 + e.breath) * 0.07 * tt;
      Q = j < 0.45 ? rt * (1 - Math.exp(-j * 11) * Math.cos(j * 13)) : rt;
    }
    Y.rotation.x = i.reduceMotion ? Q : Y.rotation.x + (Q - Y.rotation.x) * Math.min(1, s * (I ? 30 : 16));
  }
  if (e.shieldPivot && e !== i.heroVisual) {
    const j = A0(e.blockT ?? 0), Q = I ? I.offhandY : 0, rt = I ? I.offhandX : 0;
    e.shieldPivot.rotation.y += ((j ? -0.12 : -0.54 + Q) - e.shieldPivot.rotation.y) * Math.min(1, s * 14), e.shieldPivot.rotation.x += (-0.32 + rt - e.shieldPivot.rotation.x) * Math.min(1, s * 14);
  }
  if (e.statusRing && e.statusRing.visible) {
    const j = 1 + Math.sin(i.elapsed * 5.5) * 0.08;
    e.statusRing.scale.setScalar(j);
  }
  if (e.sleepSprite && e.sleepSprite.visible && (e.sleepSprite.position.y = (e.root.userData.overheadY ?? 1.05) - 0.03 + Math.sin(i.elapsed * 2.6 + a.curX) * 0.08), e.alertSprite && (e.alertTimer ?? 0) > 0) {
    e.alertTimer = Math.max(0, (e.alertTimer ?? 0) - o);
    const j = Math.min(1, (1.6 - (e.alertTimer ?? 0)) * 6), Q = Math.sin(j * Math.PI * 0.75) * 0.15;
    e.alertSprite.position.y = (e.root.userData.overheadY ?? 1.05) + 0.56 + Q, e.alertSprite.material.opacity = Math.min(1, (e.alertTimer ?? 0) * 1.5), (e.alertTimer ?? 0) <= 0 && (e.alertSprite.visible = !1);
  }
  const q = e.windupKind ?? "none";
  if (q !== "none") {
    const j = i.reduceMotion ? 0 : Math.sin(i.elapsed * (q === "critical" ? 9 : 4.5)), Q = e.joints !== void 0 && pr(e.kind), rt = Q || e.aspect && q === "critical" ? 0 : q === "melee" ? -0.2 + j * 0.04 : q === "ranged" ? 0.1 + j * 0.03 : -0.24 + j * 0.06;
    if (e.basePitch = (e.basePitch ?? 0) + (rt - (e.basePitch ?? 0)) * Math.min(1, s * 8), e.body.rotation.x = e.basePitch + m, !Q && (q === "aoe" || q === "critical") && (e.body.position.y += Math.abs(j) * 0.05), e.windupOrb && (e.windupOrb.visible = !e.aspect && (q === "ranged" || q === "aoe" || q === "critical"), e.windupOrb.visible)) {
      const gt = 0.94 + Math.abs(j) * 0.22;
      e.windupOrb.scale.setScalar(gt), i.reduceMotion || (e.windupOrb.rotation.z += s * 1.4);
      const Pt = e.windupOrb.material;
      Pt.color.setHex(q === "critical" ? 15680580 : q === "aoe" ? 3800852 : 15235577), Pt.opacity = 0.42 + Math.abs(j) * 0.3;
    }
  } else
    e.basePitch = (e.basePitch ?? 0) * Math.max(0, 1 - s * 10), e.body.rotation.x = e.basePitch + m, e.windupOrb && (e.windupOrb.visible = !1);
  if (e.allyRing && e.allyRing.visible && e.allyRing.scale.setScalar(1 + Math.sin(i.elapsed * 5) * 0.08), e.upgradeGlow && e.upgradeGlow.scale.setScalar(1 + Math.sin(i.elapsed * 4) * 0.07), e.hitFlash > 0) {
    e.hitFlash = Math.max(0, e.hitFlash - s * 6);
    const j = 1 + Math.sin(e.hitFlash * Math.PI) * (e.aspect ? 0.07 : 0.18);
    e.body.scale.set(e.baseScale * j, e.baseScale * (2 - j * 0.95), e.baseScale * j);
  } else {
    const j = I ? 0 : B * 0.014 * X.breathAmp * tt, Q = I ? 0 : X.crouch * (i.reduceMotion ? 0.5 : 1);
    e.body.scale.set(e.baseScale * (1 - j * 0.4 + Q * 0.3), e.baseScale * (1 + j - Q), e.baseScale * (1 - j * 0.4 + Q * 0.3));
  }
  const ft = (A?.squash ?? 0) + (R?.squash ?? 0);
  if (ft && (e.body.scale.y *= 1 - ft, e.body.scale.x *= 1 + ft * 0.5, e.body.scale.z *= 1 + ft * 0.5), e.aspect) {
    const j = i.engine.getFloor().enemies.find((gt) => gt.id === t), Q = j?.windup;
    e.body.position.x = 0, e.body.position.z = 0;
    const rt = (gt) => {
      xr(e.body, gt, e.body.rotation.y), e.poseRoll = gt.roll, e.attackTwist = (e.attackTwist ?? 0) + gt.yaw;
    };
    if (e.rising !== void 0 && !e.release && !Q)
      e.rising += s / fr, e.rising >= 1 ? e.rising = void 0 : i.reduceMotion || rt(mr(e.rising));
    else if (e.release)
      e.release.u += s / gr, e.release.u >= 1 ? e.release = void 0 : rt(wr(e.release.pose, e.release.result, i.reduceMotion ? e.release.u * 0.5 + 0.5 : e.release.u));
    else if (Q?.pose) {
      const gt = Math.max(1, Q.total ?? 1);
      rt(yr(Q.pose, (gt - (Q.turns ?? 1) + 1) / gt, i.elapsed, i.reduceMotion));
    }
    j && Mr(e.aspect, i.bossMood.get(t) ?? [], j.bossPhase ?? 1, i.elapsed, i.reduceMotion);
  }
  if (e.gesture) {
    const j = e.gesture;
    if (j.t += s, j.t >= Bi[j.kind] || I) i.endGesture(e);
    else {
      const Q = bu(j.kind, i.reduceMotion ? 0.5 : j.t / Bi[j.kind]);
      e.body.rotation.x += Q.bend, e.body.scale.y *= 1 - Q.sink, j.prop && ku(j.prop, Q);
    }
  }
  if (e.rise !== void 0) {
    e.rise += s;
    const j = i.reduceMotion ? 1 : vu(e.rise);
    j >= 1 ? e.rise = void 0 : e.body.scale.y *= Math.max(0.06, j);
  }
  if (e.hpBarBg && e.hpBarBg.quaternion.copy(i.rig.view.quaternion), e.stageWard?.visible && (i.reduceMotion || (e.stageWard.rotation.y = i.elapsed * 0.5), e.stageWard.material.opacity = i.reduceMotion ? 0.55 : 0.5 + Math.sin(i.elapsed * 3) * 0.15), e.stageShards && !i.reduceMotion && (e.stageShards.rotation.y = -i.elapsed * 0.9), e.telegraphRing && e.telegraphRing.visible) {
    const j = 1 + Math.sin(i.elapsed * 10) * 0.06;
    e.telegraphRing.scale.setScalar(j);
  }
  if (e.eliteRing && e.eliteRing.visible) {
    const j = 1 + Math.sin(i.elapsed * 4.5) * 0.08;
    e.eliteRing.scale.setScalar(j);
  }
}
const ja = 7, Bs = 8;
function mp(i) {
  const { hero: t, floor: e, foes: s, maxLean: o } = i;
  if (o <= 0) return { x: 0, z: 0 };
  const a = (f, g) => f >= 0 && g >= 0 && f < e.width && g < e.height && !!e.tiles[g * e.width + f]?.visible;
  let n = 0, r = 0, l = 0;
  for (const f of s) {
    if (f.hp <= 0 || f.isAlly || f.aiState === "sleeping") continue;
    const g = Math.max(Math.abs(f.x - t.x), Math.abs(f.y - t.y));
    g === 0 || g > ja || !a(f.x, f.y) || (n += f.x - t.x, r += f.y - t.y, l++);
  }
  let d, c;
  if (l > 0)
    d = n / l * 0.5, c = r / l * 0.5;
  else if (i.rangedTarget && a(i.rangedTarget.x, i.rangedTarget.y)) {
    const f = i.rangedTarget.x - t.x, g = i.rangedTarget.y - t.y, p = Math.hypot(f, g);
    p > 0 && p <= ja + 4 ? (d = f * 0.28, c = g * 0.28) : (d = 0, c = 0);
  } else {
    let f = t.x, g = t.x, p = t.y, y = t.y;
    for (let v = t.y - Bs; v <= t.y + Bs; v++)
      for (let M = t.x - Bs; M <= t.x + Bs; M++) {
        if (!a(M, v)) continue;
        const C = e.tiles[v * e.width + M];
        i.solid.has(C.type) || (M < f && (f = M), M > g && (g = M), v < p && (p = v), v > y && (y = v));
      }
    if (d = ((f + g) / 2 - t.x) * 0.4, c = ((p + y) / 2 - t.y) * 0.4, i.doorTypes && i.doorTypes.size > 0) {
      let v = 0, M = 0, C = 0;
      for (let z = t.y - 2; z <= t.y + 2; z++)
        for (let L = t.x - 2; L <= t.x + 2; L++) {
          if (L === t.x && z === t.y || !a(L, z)) continue;
          const w = e.tiles[z * e.width + L];
          i.doorTypes.has(w.type) && (v += L - t.x, M += z - t.y, C++);
        }
      C > 0 && (d += v / C * 0.22, c += M / C * 0.22);
    }
    const b = (i.points ?? []).filter((v) => a(v.x, v.y) && Math.max(Math.abs(v.x - t.x), Math.abs(v.y - t.y)) <= 5);
    if (b.length) {
      let v = 0, M = 0;
      for (const C of b)
        v += C.x - t.x, M += C.y - t.y;
      d += v / b.length * 0.15, c += M / b.length * 0.15;
    }
  }
  const u = Math.hypot(d, c);
  return u > o && (d *= o / u, c *= o / u), { x: Math.round(d * 4) / 4, z: Math.round(c * 4) / 4 };
}
const $i = (i, t) => i.tiles[t.y * i.width + t.x]?.roomId ?? -1;
function gp(i, t) {
  const e = $i(i, t), s = (a) => !!i.tiles[a.y * i.width + a.x]?.visible, o = [{ x: t.x, y: t.y }];
  i.tiles.forEach((a, n) => {
    (e >= 0 ? a.explored && a.roomId === e : a.visible) && o.push({ x: n % i.width, y: Math.floor(n / i.width) });
  });
  for (const a of i.enemies)
    if (!(a.hp <= 0 || !s(a)) && (o.push(a), !a.isAlly))
      for (const n of a.windup?.tiles ?? []) s(n) && o.push(n);
  return o;
}
function wp(i, t, e) {
  const s = Math.cos(e.yaw), o = Math.sin(e.yaw), a = Math.max(0.2, Math.sin(e.pitch)), n = (C) => C.x * s - C.y * o, r = (C) => (-C.x * o - C.y * s) * a;
  let l = 1 / 0, d = -1 / 0, c = 1 / 0, u = -1 / 0;
  for (const C of i)
    l = Math.min(l, n(C)), d = Math.max(d, n(C)), c = Math.min(c, r(C)), u = Math.max(u, r(C));
  const f = 1.1, g = 1.4 * Math.cos(e.pitch);
  l -= f, d += f, c -= f * a, u += f * a + g;
  const p = Math.min(1, Math.max(0.4, e.usable ?? 1)), y = Math.min(_n, Math.max(e.least, (u - c) / p, (d - l) / Math.max(0.2, e.aspect))), b = (C, z, L) => Math.min(z + L, Math.max(z - L, C)), v = b((l + d) / 2, n(t), y * e.aspect / 2 * 0.75), M = b((c + u) / 2, r(t), y * p / 2 * 0.75) / a;
  return { x: v * s - M * o, z: -v * o - M * s, size: y };
}
const we = {
  classic: { pitch: Math.atan2(21, 24), zoom: 1 },
  topdown: { pitch: 1.4, zoom: 1.08 },
  close: { pitch: 0.5, zoom: 0.68 }
}, Ci = Math.hypot(24, 21), yp = /* @__PURE__ */ new Set([D.Wall, D.DoorSecret, D.Chasm]), Mp = /* @__PURE__ */ new Set([D.DoorOpen]);
function xp(i, t) {
  const e = i / Math.max(1, t);
  return i >= 1e3 && t >= 700 ? 9.5 : t < 500 && i > t * 1.5 ? 8 : e < 0.85 ? Math.min(18, Math.max(12.5, 8.2 / Math.max(0.42, e))) : 11.5;
}
class bp {
  constructor(t) {
    S(this, "ortho");
    /** Close 3/4 view uses a true perspective camera (#2584 item 6); the orthographic one stays for the other modes. */
    S(this, "persp", new h.PerspectiveCamera(38, 1, 0.1, 300));
    S(this, "yaw", Math.PI / 4);
    S(this, "targetYaw", Math.PI / 4);
    /** The point on the ground in the middle of the picture. */
    S(this, "target", new h.Vector3());
    S(this, "frustumSize");
    S(this, "photoMode", !1);
    S(this, "followHero", !0);
    /** Impact shake, 0 to 1. */
    S(this, "trauma", 0);
    S(this, "mode", "classic");
    S(this, "pitch", we.classic.pitch);
    S(this, "pitchTarget", we.classic.pitch);
    S(this, "modeZoom", 1);
    S(this, "modeZoomTarget", 1);
    S(this, "hudInsetTop", 0);
    S(this, "hudInsetBottom", 0);
    S(this, "panOffset", new h.Vector3());
    /** Camera composition lean (cameraComposition.ts): the goal for this turn and the eased value in use. */
    S(this, "composeGoal", new h.Vector3());
    S(this, "composeNow", new h.Vector3());
    S(this, "composeKey", "");
    /** World building: a newly seen landmark holds the camera's lean for a moment (world tiles, elapsed seconds). */
    S(this, "landmark", null);
    /** The whole room in one picture (roomView.ts) while it is on; `depth` and `id` are where it was opened. */
    S(this, "roomView", null);
    /** Arriving in a new region: a slow look to the side and back. */
    S(this, "sweepLeft", 0);
    S(this, "sweepFrom", 0);
    S(this, "want", new h.Vector3());
    S(this, "look", new h.Vector3());
    S(this, "dir", new h.Vector3());
    this.host = t;
    const { w: e, h: s } = this.size(), o = this.frustumSize = xp(e, s);
    this.ortho = new h.OrthographicCamera(-o * e / s / 2, o * e / s / 2, o / 2, -o / 2, 0.1, 120);
  }
  size() {
    return { w: Math.max(1, this.host.container.clientWidth), h: Math.max(1, this.host.container.clientHeight) };
  }
  /** The camera the picture is drawn with. */
  get view() {
    return this.mode === "close" && !this.photoMode ? this.persp : this.ortho;
  }
  /** Tiles from the bottom to the top of the picture. */
  get worldHeight() {
    return (this.ortho.top - this.ortho.bottom) / this.ortho.zoom;
  }
  setHeight(t, e, s) {
    this.ortho.left = -t * e / s / 2, this.ortho.right = t * e / s / 2, this.ortho.top = t / 2, this.ortho.bottom = -t / 2;
  }
  /** Fit the picture to the window, the zoom and what the HUD covers. */
  project() {
    this.host.poke();
    const { w: t, h: e } = this.size();
    this.setHeight(this.frustumSize * this.modeZoom, t, e);
    const s = Math.max(-e * 0.15, Math.min(e * 0.15, (this.hudInsetBottom - this.hudInsetTop) / 2));
    Math.abs(s) >= 2 ? this.ortho.setViewOffset(t, e, 0, Math.round(s), t, e) : this.ortho.clearViewOffset(), this.ortho.updateProjectionMatrix();
  }
  setMode(t) {
    const e = we[t] ?? we.classic;
    this.mode = t, this.roomView = null, this.photoMode || (this.pitchTarget = e.pitch), this.modeZoomTarget = e.zoom;
  }
  /** Photo mode (#2584 item 11): free tilt (0 = low, 1 = overhead); leaving it restores the camera mode's tilt. */
  setPhotoMode(t, e) {
    this.photoMode = t, t && this.endRoomView(), this.pitchTarget = t ? 0.3 + Math.max(0, Math.min(1, e)) * 1.1 : we[this.mode].pitch;
  }
  /** Screen space the HUD covers at the top and bottom, so the hero sits in the middle of the free area (#2586). */
  setHudInsets(t, e) {
    const s = Math.max(0, Math.round(t)), o = Math.max(0, Math.round(e));
    s === this.hudInsetTop && o === this.hudInsetBottom || (this.hudInsetTop = s, this.hudInsetBottom = o, this.project());
  }
  // --- the whole room ---
  /** Show all of the room and everyone in sight, or go back to the hero. Returns whether it is on now. */
  toggleRoomView() {
    if (this.roomView) this.endRoomView();
    else if (!this.photoMode) {
      const t = this.host.engine.getFloor();
      this.roomView = { depth: t.depth, id: $i(t, this.host.engine.state.hero), key: "", x: 0, z: 0 }, this.frameRoom();
    }
    return this.host.poke(), this.roomView !== null;
  }
  endRoomView() {
    this.roomView && (this.roomView = null, this.modeZoomTarget = we[this.mode].zoom, this.composeKey = "", this.host.reduceMotion && this.jumpZoom());
  }
  jumpZoom() {
    this.modeZoom = this.modeZoomTarget, this.project();
  }
  /** Keep the room in the picture as foes move and the view turns; leaving the room ends it. */
  frameRoom() {
    const t = this.roomView;
    if (!t) return;
    const e = this.host.engine.state, s = this.host.engine.getFloor(), o = e.hero, { w: a, h: n } = this.size(), r = `${s.depth}|${e.turn}|${o.x},${o.y}|${this.targetYaw.toFixed(2)}|${this.pitchTarget.toFixed(2)}|${a}x${n}|${this.hudInsetTop},${this.hudInsetBottom}|${this.frustumSize.toFixed(2)}`;
    if (r === t.key) return;
    if (s.depth !== t.depth || $i(s, o) !== t.id) return this.endRoomView();
    const l = wp(gp(s, o), o, {
      yaw: this.targetYaw,
      pitch: this.pitchTarget,
      aspect: a / n,
      usable: 1 - (this.hudInsetTop + this.hudInsetBottom) / n,
      least: this.frustumSize * we[this.mode].zoom
    });
    this.modeZoomTarget = l.size / this.frustumSize, this.roomView = { ...t, key: r, x: l.x, z: l.z }, this.host.reduceMotion && this.jumpZoom();
  }
  // --- the player's own framing ---
  /** The player takes the camera in hand: carry on from the picture on the screen, not from the one before the room view. */
  takeInHand() {
    if (!this.roomView) return;
    const t = we[this.mode].zoom;
    this.frustumSize = Vi(this.frustumSize * this.modeZoom / t), this.modeZoom = t, this.endRoomView();
  }
  rotateBy(t) {
    this.targetYaw += t;
  }
  zoomBy(t) {
    this.takeInHand(), this.setZoom(this.frustumSize + t);
  }
  /** Zoom by a proportion, the same at any distance: over 1 is further away. */
  zoomTimes(t) {
    this.takeInHand(), this.setZoom(this.frustumSize * t);
  }
  setZoom(t) {
    this.frustumSize = Vi(t), this.project();
  }
  /** A pan begins. From the room view it starts where that camera stood. */
  startPan() {
    if (this.roomView) {
      const t = this.host.engine.state.hero;
      this.takeInHand(), this.panOffset.set(this.target.x - t.x, 0, this.target.z - t.y);
    }
    this.followHero = !1;
  }
  panBy(t, e) {
    this.startPan();
    const s = this.frustumSize * this.modeZoom / this.size().h, o = Math.sin(this.yaw), a = Math.cos(this.yaw), n = -t * s, r = e * s * 1.4;
    this.panOffset.x += a * n - o * r, this.panOffset.z += -o * n - a * r;
  }
  recenter(t = !1) {
    this.endRoomView(), this.followHero = !0, this.panOffset.set(0, 0, 0);
    const e = this.host.engine.state.hero;
    t && this.target.set(e.x, 0, e.y);
  }
  /**
   * The player's own framing (turn, zoom, pan), saved with the run's checkpoint so a reload or a phone discarding
   * the tab comes back to the same view. Camera mode and tilt live in the settings.
   */
  snapshot() {
    return { yaw: this.targetYaw, zoom: this.frustumSize, panX: this.panOffset.x, panZ: this.panOffset.z, follow: this.followHero };
  }
  /** Restore a saved framing instantly (no sweep), after setEngine has placed the hero. Bad values are ignored. */
  restore(t) {
    const e = pp(t);
    if (!e) return !1;
    this.endRoomView(), this.targetYaw = this.yaw = e.yaw, this.setZoom(e.zoom), this.followHero = e.follow, this.panOffset.set(e.follow ? 0 : e.panX, 0, e.follow ? 0 : e.panZ);
    const s = this.host.engine.state.hero;
    return this.target.set(s.x + this.panOffset.x, 0, s.y + this.panOffset.z), !0;
  }
  // --- what the dungeon does to it ---
  /** Lean toward a landmark the hero has just seen. */
  noticeLandmark(t, e) {
    this.landmark = { x: t, z: e, until: this.host.elapsed + (this.host.reduceMotion ? 1.2 : 2.6) };
  }
  sweep() {
    this.host.reduceMotion || (this.sweepLeft = 1.4, this.sweepFrom = this.targetYaw);
  }
  /** The hero falls: pull back and drift round. `ease` runs from 0 to 1. */
  pullBack(t, e) {
    const { w: s, h: o } = this.size();
    this.setHeight(this.frustumSize * (1 + t * 0.32), s, o), this.ortho.updateProjectionMatrix(), this.yaw += e * 0.14 * (1 - t * 0.5);
  }
  /** Whether the picture is still on its way somewhere by itself. */
  get moving() {
    return this.trauma > 0 || this.composeNow.distanceToSquared(this.composeGoal) > 1e-5;
  }
  /** Changes when the player's framing does. */
  get signature() {
    return `${this.yaw.toFixed(3)}|${this.ortho.zoom.toFixed(3)}|${this.pitchTarget.toFixed(3)}|${this.panOffset.x.toFixed(2)},${this.panOffset.z.toFixed(2)}|${this.followHero}`;
  }
  /** Stand still with no lean, for a picture that has to come out the same every time. */
  settle() {
    this.landmark = null, this.composeKey = "", this.composeGoal.set(0, 0, 0), this.composeNow.set(0, 0, 0), this.trauma = 0;
  }
  // --- each frame ---
  /** Turn toward the wanted yaw. Returns whether the view turned enough to change which walls stand in the way. */
  turn(t) {
    const e = this.yaw;
    return this.yaw += (this.targetYaw - this.yaw) * Math.min(1, t * 10), Math.abs(this.yaw - e) > 0.01;
  }
  /**
   * Place the camera for this frame. `hero` is where the hero is drawn, `dt` the scene's time (slowed by a hit stop),
   * `rawDt` the real time and `frameSec` the real time without its cap.
   */
  update(t, e, s, o) {
    this.sweepLeft > 0 && (this.sweepLeft = Math.max(0, this.sweepLeft - s), this.yaw = this.sweepFrom + Math.sin(this.sweepLeft / 1.4 * Math.PI) * 0.16), this.frameRoom(), this.lean(s);
    const { roomView: a, followHero: n, target: r, ortho: l, persp: d } = this;
    a ? this.want.set(a.x, 0, a.z) : this.want.set(t.x, 0, t.z).add(n ? this.composeNow : this.panOffset);
    const c = a ? this.host.reduceMotion ? 1e3 : 6 : n ? 14 : 8;
    r.lerp(this.want, e < s ? Math.min(1, e * 8) : 1 - Math.exp(-c * Math.min(0.5, o)));
    let u = 0, f = 0;
    if (this.trauma > 0 && !this.host.reduceMotion) {
      this.trauma = Math.max(0, this.trauma - s * 2.1);
      const C = this.trauma * this.trauma * 0.42;
      u = (Math.sin(this.host.elapsed * 58) + (Math.random() - 0.5)) * C, f = (Math.cos(this.host.elapsed * 63) + (Math.random() - 0.5)) * C;
    }
    this.pitch += (this.pitchTarget - this.pitch) * Math.min(1, s * 6), Math.abs(this.modeZoomTarget - this.modeZoom) > 2e-3 && (this.modeZoom += (this.modeZoomTarget - this.modeZoom) * Math.min(1, s * 6), this.project());
    const g = Math.cos(this.pitch) * Ci, p = this.look.set(r.x + u, 0, r.z + f);
    if (l.position.set(p.x + Math.sin(this.yaw) * g, Math.sin(this.pitch) * Ci, p.z + Math.cos(this.yaw) * g), l.lookAt(p), this.view !== d) return;
    const y = this.worldHeight / 2 / Math.tan(h.MathUtils.degToRad(d.fov / 2));
    d.position.copy(p).addScaledVector(this.dir.copy(l.position).sub(p).normalize(), y), d.lookAt(p);
    const { w: b, h: v } = this.size(), M = l.view;
    d.aspect = b / v, M && M.enabled ? d.setViewOffset(b, v, M.offsetX, M.offsetY, b, v) : d.clearViewOffset(), d.updateProjectionMatrix();
  }
  /**
   * Following the hero, the target leans a little toward nearby foes or the room's middle (cameraComposition.ts);
   * recomputed per turn, eased slowly, so fast turns don't make it swim.
   */
  lean(t) {
    const e = this.host.engine.state, s = this.host.engine.getFloor(), o = e.hero, a = (l) => Math.max(Math.abs(l.x - o.x), Math.abs(l.y - o.y)), n = this.frustumSize * this.modeZoom / Math.max(0.1, this.ortho.zoom);
    if (this.followHero) {
      const l = `${e.turn}|${o.x},${o.y}|${s.depth}|${this.ortho.zoom.toFixed(2)}`;
      if (l !== this.composeKey) {
        this.composeKey = l;
        const d = mp({
          hero: o,
          floor: s,
          foes: s.enemies,
          points: [s.exit, ...s.chests.filter((c) => !c.opened)],
          maxLean: n * 0.16,
          solid: yp,
          doorTypes: Mp,
          rangedTarget: s.enemies.find((c) => c.hp > 0 && !c.isAlly && s.tiles[c.y * s.width + c.x]?.visible && a(c) > 1.6) ?? null
        });
        this.composeGoal.set(d.x, 0, d.z);
      }
    } else this.composeGoal.set(0, 0, 0);
    const r = this.landmark;
    if (r) {
      const l = s.enemies.some((d) => d.hp > 0 && !d.isAlly && d.aiState === "hunting" && a(d) <= 7);
      if (this.host.elapsed > r.until || l || !this.followHero)
        this.landmark = null, this.composeKey = "";
      else {
        const d = r.x - o.x, c = r.z - o.y, u = Math.hypot(d, c), f = n * 0.24, g = u > f ? f / u : 0.7;
        this.composeGoal.set(d * g, 0, c * g);
      }
    }
    this.composeNow.lerp(this.composeGoal, 1 - Math.exp(-2.6 * Math.min(0.5, t))), this.composeNow.distanceToSquared(this.composeGoal) < 1e-5 && this.composeNow.copy(this.composeGoal);
  }
  /** Where distance fog begins and ends, so the hero's room stays clear and far corridors recede. */
  fogRange() {
    const t = this.view === this.persp, e = Math.max(0, Math.max(this.frustumSize, this.roomView ? this.frustumSize * this.modeZoom : 0) - 24) * 0.6, s = (t ? this.persp.position.distanceTo(this.target) : Ci) + e;
    return { near: s + (t ? 5.5 : 7.5), far: s + (t ? 22 : 30) };
  }
}
const Ti = 44, Xa = 10, Sp = /* @__PURE__ */ new Set(["fire", "gas", "steam", "trap", "vent", "oil", "breath", "flare"]);
function vp(i) {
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
const lt = class lt {
  constructor(t, e, s) {
    S(this, "container");
    S(this, "engine");
    S(this, "callbacks");
    S(this, "renderer");
    S(this, "composer");
    S(this, "composerTarget");
    S(this, "bloomPass");
    S(this, "outputPass");
    /** Kicked kegs under way. The keg itself already stands where it will stop, out of sight until the roll gets there. */
    S(this, "kegRolls", []);
    S(this, "doorSwingAnims", /* @__PURE__ */ new Map());
    /** Chest lids swinging open, by tile "x,y"; the glints spill out once the lid has cracked (glinted). */
    S(this, "chestOpenAnims", /* @__PURE__ */ new Map());
    S(this, "fpsSampleFrames", 0);
    S(this, "fpsSampleTime", 0);
    S(this, "fpsAutoChecked", !1);
    /** Auto graphics (phase 6 §3): null when the player picked a preset themselves. */
    S(this, "autoGov", null);
    S(this, "autoHold", !1);
    /** A level Auto graphics has chosen, and its shaders being built while this one goes on drawing (REL-20). */
    S(this, "rehearsal", null);
    /** The copies of the last one, kept until the new level has drawn with their shaders. */
    S(this, "rehearsed", null);
    S(this, "lastFrameBusy", !1);
    S(this, "isSoftwareRenderer", !1);
    S(this, "contextLossCount", 0);
    S(this, "scene");
    S(this, "textures");
    S(this, "staticFloorGeos", null);
    // Groups
    S(this, "worldGroup", new h.Group());
    S(this, "works", new Oh());
    /** The next region's stone showing through near the stairs to it. */
    S(this, "stain", null);
    /** Gates on their way down: tile key, seconds since. */
    S(this, "gateFalls", /* @__PURE__ */ new Map());
    S(this, "propsGroup", new h.Group());
    S(this, "actorsGroup", new h.Group());
    S(this, "fxGroup", new h.Group());
    S(this, "overlayGroup", new h.Group());
    S(this, "coopGroup", new h.Group());
    /** Phase 6 Relic Rush: relics on the ground and extraction gates (rebuilt with the overlay, spun in the loop). */
    S(this, "matchGroup", new h.Group());
    S(this, "matchSpin", []);
    /** The Last Flame: a shroud over the dark tiles and a pulsing red film over the soon-dark ones. */
    S(this, "flameGroup", new h.Group());
    S(this, "flameKey", "");
    S(this, "flameWarn", null);
    S(this, "allyVisuals", /* @__PURE__ */ new Map());
    // Instanced geometry for walls, floors, water & lava
    S(this, "wallInst", null);
    S(this, "wallPillarInst", null);
    /** A cap stone on each pillar, wider than the shaft, so pillar tops read as finished. */
    S(this, "wallPillarCapInst", null);
    S(this, "wallPillarCoords", []);
    S(this, "wallNicheInst", null);
    S(this, "wallNicheCoords", []);
    S(this, "floorInsts", []);
    S(this, "floorBuckets", []);
    S(this, "waterInst", null);
    /** Rings on the water, and everything the water, its banks and the wet stone beside it share (waterMaterial.ts). */
    S(this, "waterRings", new Th());
    S(this, "waterUniforms", Rh(this.waterRings.uniforms));
    /** Distance to the banks this viewer knows of, and the preset of each pool. */
    S(this, "waterField", null);
    S(this, "waterPresets", new Uint8Array(0));
    /** Props that may turn out to stand in a pool: they get a water tile (after waterCoords in the mesh) instead of a slab. */
    S(this, "wadingPropCoords", []);
    S(this, "inPool", new Uint8Array(0));
    /** Rough stone kerbs along every known edge of a pool. */
    S(this, "bankInst", null);
    S(this, "bankCoords", []);
    S(this, "metalReflections", new lc());
    /** Projected-size model LOD: threshold in device pixels (0 = full detail), refreshed four times a second. */
    S(this, "lodPixels", 0);
    S(this, "lodTimer", 0);
    S(this, "lodCulled", 0);
    S(this, "lodPoint", new h.Vector3());
    S(this, "lodBuffer", new h.Vector2());
    S(this, "memoryEstimate", null);
    S(this, "gpuTimer", null);
    S(this, "lightOcclusion");
    /** Phase 7: floor/water light (fog of war, torch pools, light leak) as a smooth per-tile lightmap, not stepped instance colours. */
    S(this, "tileLight", null);
    /** Sight + memory as one smooth per-tile field every lit material reads (visionField.ts); null = old instance-colour fog. */
    S(this, "vision", null);
    S(this, "visionInstant", !0);
    S(this, "wallOcclusion", null);
    S(this, "wallOcclusionUniforms", { uWallOcclusion: { value: null }, uWallOcclusionStrength: { value: 0.42 } });
    S(this, "tileLightUniforms", { uTileLight: { value: null }, uTileSize: { value: new h.Vector2(1, 1) } });
    S(this, "albedo", new h.Color());
    S(this, "lavaInst", null);
    /** Volcanic floors: shared magma shader uniforms, the known-lava bank mask and warm light it throws (render/volcanic.ts). */
    S(this, "lavaUniforms", op());
    S(this, "lavaMask", null);
    S(this, "lavaBake", new Float32Array(0));
    S(this, "lavaTint", new h.Color(16747068));
    /** Known feature-glow tiles the current bake was made from (-1 = not baked yet). */
    S(this, "featureGlowKnown", -1);
    /** Branching fissures around the lava banks; their molten cores breathe with `fissurePulse`. */
    S(this, "fissures", null);
    S(this, "fissurePulse", { value: 1 });
    S(this, "lavaEmberTimer", 0);
    /** Shore strips (#2584 item 9): foam on water, a charred rim on lava, along every edge that meets dry ground. */
    S(this, "shoreInst", null);
    S(this, "shoreCoords", []);
    S(this, "waterDepthSeen", new Float32Array(0));
    S(this, "waterTileMemory", new Uint8Array(0));
    S(this, "visualTopology", new Uint8Array(0));
    /** Last observed terrain, encoded as type + 1; zero means unknown to this viewer. */
    S(this, "visualTileTypes", new Uint8Array(0));
    S(this, "builtTerrainMask", new Uint8Array(0));
    S(this, "visualViewerId", "");
    S(this, "terrainMemory", /* @__PURE__ */ new Map());
    S(this, "soloTerrainMemory", !0);
    S(this, "visualFloor", null);
    S(this, "shoreTex", null);
    S(this, "hiddenMatrix", new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0));
    /** h: weathered wall height; tint: per-block stone tone (damp walls darker); crumb: a broken-down wall top. */
    /** cw/cd/cox/coz: capstone size and offset, overhanging only the sides that face open floor (phase 7: no z-fighting). */
    S(this, "wallCoords", []);
    /** Capstone coping along every wall top (a beveled ledge with a shadow line), displaced on crumbled walls. */
    S(this, "wallCapInst", null);
    S(this, "wallScales", new Float32Array(0));
    S(this, "wallCutawayKey", "");
    S(this, "wallCutawaySettled", !1);
    S(this, "litSpanTmp", new h.Vector3());
    S(this, "floorCoords", []);
    S(this, "waterCoords", []);
    S(this, "lavaCoords", []);
    /** Localized floor-hugging mist patches over damp water, room corners, and distant corridors. */
    S(this, "mistInst", null);
    S(this, "mistTex", null);
    S(this, "mistPatches", []);
    S(this, "mistHadVisible", !1);
    /** Crystal / pylon tiles collected once per floor so updateTileVisibility avoids scanning the full grid. */
    S(this, "glowFeatureCoords", []);
    /** Dirty-driven shadow map updates: static walls/props cast shadows, actors use contact discs. */
    S(this, "shadowDirty", !0);
    S(this, "shadowLastR", NaN);
    S(this, "shadowLastU", NaN);
    S(this, "shadowTmp", new h.Vector3());
    S(this, "shadowSnappedTmp", new h.Vector3());
    /** Skip full-scene drawInOnePass traversal unless scene groups actually gained children. */
    S(this, "singlePassDirty", !0);
    S(this, "lastSceneCounts", [-1, -1, -1, -1]);
    /** Global allowance keeps many burning tiles from emitting unbounded ambient smoke. */
    S(this, "fireSmokeAllowance", 0);
    S(this, "fireEmberAllowance", 0);
    /** Fires mid-transition (catching, dying down) this frame: the loop stays at full rate so the fades are smooth. */
    S(this, "fireTransitions", 0);
    /** Burning or dying fire tiles this frame, for their halos (x, z, glow 0..1, size). */
    S(this, "fireHalos", []);
    /** Tiles a seen fire burnt out on this floor: a faint scorch mark stays (cosmetic; never a hazard). */
    S(this, "scorchTiles", /* @__PURE__ */ new Set());
    S(this, "fireHaloCol", new h.Color(16742954).multiplyScalar(0.5));
    /** Region floor/wall storytelling instanced props gated by tile exploration so nothing floats in unexplored darkness. */
    /** placed: per instance, 0 = not written yet, 1 = hidden, 2 = shown; tint: the brightness its colour was written at. */
    S(this, "decorInsts", []);
    /** 1 where a wall is cut away in front of the hero this turn: props hung on it hide with it. */
    S(this, "wallCutNow", new Uint8Array(0));
    /** Room purposes on this floor (room id → theme) and what they give off: candle/brazier halos, drips, dust, motes. */
    S(this, "roomThemes", /* @__PURE__ */ new Map());
    /** Statue tiles a landmark draws itself (their stock statue mesh is skipped). */
    S(this, "landmarkBody", /* @__PURE__ */ new Set());
    S(this, "themeGlows", []);
    S(this, "themeEmitters", []);
    /** Pooled expanding rings for drips landing and water stirring (cosmetic only). */
    S(this, "ripples", []);
    S(this, "rippleTimer", 0);
    /** Where the ambience is coming from, refreshed a few times a second for the soundscape. */
    S(this, "ambientTimer", 0);
    S(this, "pendingDrips", []);
    S(this, "tmpV3", new h.Vector3());
    // Dynamic lights
    S(this, "hemiLight");
    S(this, "dirLight");
    S(this, "rimLight");
    S(this, "heroLight");
    /** Eased 0..1 share of the hero's torchlight for the current stance (phase 2). */
    S(this, "torchGlow", 1);
    /** Torch burn-out state (torchLighting.ts torchFrame): sputter timeline, ember/smoke timers, who it belongs to. */
    S(this, "torchState", { glow: 1, outTimer: 0, wasOut: !1, emberAcc: 0, smokeAcc: 0, heroId: "" });
    /** Region ambient as built; the cool dark fill is mixed in from these each frame. */
    S(this, "hemiBase", { sky: new h.Color(9280166), ground: new h.Color(3485223), intensity: 0.92 });
    /** Torchlight reflected off the flagstones: a low, soft warm fill that lifts wall bases and undersides near the hero. */
    S(this, "bounceLight");
    /** Every torch on the floor (flame + sconce/stick); `lit` is the set of tiles its light reaches without passing a wall. */
    S(this, "torchLights", []);
    S(this, "torchPool", []);
    S(this, "torchPoolTimer", 0);
    S(this, "torchWanted", /* @__PURE__ */ new Set());
    /** Baked warm torch light per tile (0..1), from a wall-stopping flood around each torch (#2584 item 3). */
    S(this, "torchBake", new Float32Array(0));
    // Additive glow halos that work on every preset (#2584 item 5): one Points draw call, radial falloff in the shader.
    S(this, "glowGeo", new h.BufferGeometry());
    S(this, "glowPoints");
    S(this, "glowMat");
    S(this, "glowStatic", []);
    S(this, "builtRegion", "sewers");
    // Actor visuals
    S(this, "heroVisual");
    S(this, "enemyVisuals", /* @__PURE__ */ new Map());
    S(this, "actorPositions", /* @__PURE__ */ new Map());
    // Overlay markers
    S(this, "hoverMarker");
    S(this, "hoverTarget");
    S(this, "hoverTile", null);
    /** Aiming a throw / wand / weapon art / kick: eligible foes get a sigil, a line shows where it will land. */
    S(this, "targeting", null);
    S(this, "aimRivals", []);
    S(this, "targetingGroup", new h.Group());
    S(this, "aimGroup", new h.Group());
    S(this, "aimKey", "");
    S(this, "lastHoverSig", "");
    /** The last press was a finger's. */
    S(this, "byTouch", !1);
    S(this, "hadProjectedFloaters", !1);
    S(this, "pathMarkers", []);
    S(this, "previewPath", []);
    S(this, "previewPathSig", "");
    S(this, "previewStepInst", null);
    S(this, "previewDestMesh", null);
    S(this, "previewStepGeo", new h.CircleGeometry(0.05, 10));
    S(this, "previewStepMat", new h.MeshBasicMaterial({ color: 15391152, transparent: !0, opacity: 0.4, depthWrite: !1 }));
    S(this, "telegraphGroup", new h.Group());
    S(this, "telegraphMeshes", []);
    /** Where the view stands and what it frames (cameraRig.ts). */
    S(this, "rig");
    /** Holds the last material of each compiled shader so floor rebuilds reuse programs instead of relinking them. */
    S(this, "programKeeper");
    S(this, "shaderWarmup");
    S(this, "renderPass", null);
    S(this, "litSpanTick", 0);
    /** level-up flare of the hero's light, 1 → 0 over 1.6 s */
    S(this, "levelGlow", 0);
    /** Uncapped seconds since the previous frame (camera catch-up on slow frames). */
    S(this, "lastFrameSec", 0);
    S(this, "hitStopTime", 0);
    S(this, "reduceMotion", !1);
    S(this, "combatShake", !0);
    S(this, "combatHitStop", !0);
    S(this, "combatParticles", !0);
    S(this, "combatFlashes", !0);
    S(this, "combatParticleIntensity", 1);
    // Input / Raycasting
    S(this, "raycaster", new h.Raycaster());
    S(this, "pointer", new h.Vector2());
    S(this, "groundPlane", new h.Plane(new h.Vector3(0, 1, 0), 0));
    S(this, "dragging", "none");
    S(this, "dragStart", { x: 0, y: 0 });
    S(this, "dragMoved", !1);
    /** The pointer that went down on the dungeon itself, until it comes up again. */
    S(this, "pressedHere", null);
    S(this, "activeTouches", /* @__PURE__ */ new Map());
    S(this, "wasPinching", !1);
    /** Midpoint drift of the current two-finger gesture; it only pans (and stops following the hero) past a threshold. */
    S(this, "pinchDrift", { x: 0, y: 0 });
    S(this, "pinchPanning", !1);
    /** Twist of the current two-finger gesture (#2769); it only turns the view once past TWIST_START. */
    S(this, "pinchTwist", 0);
    S(this, "pinchTwisting", !1);
    S(this, "gfxQuality", "high");
    S(this, "graphicsOverrides", {});
    S(this, "effectiveGraphicsKey", "");
    S(this, "particleQuality", "high");
    S(this, "textureDetail", "detailed");
    S(this, "atmosphereEnabled", !0);
    S(this, "postEnabled", !0);
    // Animations & FX
    S(this, "projectiles", []);
    S(this, "projectilePool", new wl());
    S(this, "lightPool");
    /** One pooled particle system for bursts, drips, trails, embers and region motes (#2584 item 10). */
    S(this, "pool");
    S(this, "emberHex", 16757575);
    S(this, "emberCol", new h.Color());
    S(this, "emberTint", new h.Color());
    S(this, "regionMote", { region: "", color: 13358561, size: 0.044, alpha: 0.3 });
    S(this, "slashes", []);
    S(this, "transientFx", []);
    S(this, "regionParticles", []);
    S(this, "floorSplats", new ep());
    S(this, "dyingActors", []);
    /** Ward flare when the hero's magical shield turns a blow (decays in the loop). */
    S(this, "shieldFlare", 0);
    S(this, "shieldFade", 0);
    S(this, "bleedDripAccum", 0);
    S(this, "heroDeathProgress", 0);
    S(this, "heroEquipSig", "");
    S(this, "ambientMotes", []);
    S(this, "floaters", []);
    S(this, "floaterSeq", 1);
    S(this, "animSpeed", 1);
    // Loop
    S(this, "rafId", 0);
    S(this, "lastTime", 0);
    S(this, "elapsed", 0);
    S(this, "unsub", null);
    S(this, "builtDepth", -1);
    /** Foes already on this floor, so a new one can be shown arriving. */
    S(this, "knownFoes", /* @__PURE__ */ new Set());
    /** Creatures on this floor that nobody has seen yet, and so have no model. */
    S(this, "unseenFoes", /* @__PURE__ */ new Map());
    S(this, "lastEventAt", 0);
    S(this, "lastPreparedAt", 0);
    /** A floor was built and has not been drawn yet, and whether its tiles need another look after that. */
    S(this, "justArrived", !1);
    S(this, "tilesDue", !1);
    /** Something has changed that the next frame should show before anything is added to it. */
    S(this, "showFirst", !1);
    S(this, "knownDepth", -1);
    S(this, "builtFloorSeed", null);
    S(this, "snapAlliesOnNextOverlay", !1);
    S(this, "builtHeroClass", "");
    S(this, "resizeObserver");
    S(this, "tmpObj", new h.Object3D());
    S(this, "tmpColor", new h.Color());
    /** Board intent pips over awake foes (gameplay depth phase 1); a setting can hide them. */
    S(this, "intentPips", !0);
    /** Shapes on colour-coded threat tiles (✕ melee, ○ ranged, ◇ area), for colour-vision accessibility. */
    S(this, "shapeCues", !1);
    /** What a frayed mind sees, and whether the hero's flame holds still. Looks only: the rules never read these. */
    S(this, "mindEffects", "full");
    S(this, "steadyFlame", !1);
    S(this, "heroContinuousWalk", !1);
    S(this, "heroAutoWalking", !1);
    /** Classic (angled), Top-down (clearest on phones) or Close (lower tilt, tighter framing) (#2584 item 6). */
    /** Half-size of the shadow box in tiles: tighter in the Close view, where it is seen up close (#2588 item 5). */
    S(this, "shadowBound", 14);
    /** Materials whose emissive veins pulse (#2588 item 8). */
    S(this, "veinMats", []);
    /** Brightness multiplier for remembered (not visible) stone in regions with dark stone. */
    S(this, "memoryLift", 1);
    /** Pulse uniform of the Crystal Warren wall seams, which glow by the torchlight on them. */
    S(this, "seamPulse", null);
    S(this, "glowBufSize", new h.Vector2());
    S(this, "bossGlowCol", new h.Color(16726832).multiplyScalar(0.42));
    /** A competitive match is on: weapon arts have no Moment there. */
    S(this, "inMatch", !1);
    /** Enemy attacks of one turn play one after another (#2588 item 7), so you can see who hit you. */
    S(this, "staggerQueue", []);
    S(this, "batchAttacks", 0);
    S(this, "batchDelay", 0);
    S(this, "batchOpen", !1);
    // ---------------------------------------------------------------- Phase 3: combat presentation
    /** Cosmetic contact cues advance on the same clock as weapon poses and projectiles. */
    S(this, "pendingImpacts", new Sl());
    /** Teammates' weapons (from the co-op overlay), so their swings match their gear like yours do. */
    S(this, "allyWeapons", /* @__PURE__ */ new Map());
    S(this, "attackSequence", new hl());
    /** The shot most recently loosed and when it lands, so its attack result shows on arrival. */
    S(this, "lastShot", { x: NaN, y: NaN, at: -1 / 0, lands: 0 });
    /** A brief additive light bloom at a point (chest light, pickups, alarms), through the glow-halo channel. */
    S(this, "glowPulses", []);
    /** The colour the player chose for the hero's cloak, or null for the class's own. */
    S(this, "heroCloak", null);
    S(this, "mood", null);
    S(this, "moodIn", 0);
    S(this, "moodTint", new h.Color());
    /** Seconds of victory embers left, and the clock for the next volley. */
    S(this, "celebrateLeft", 0);
    S(this, "celebrateNext", 0);
    /** Names the current bake ('' = bake again). Short, because the light mask compares it every frame. */
    S(this, "lightKey", "");
    /** The blockers and sources that bake was made from: thousands of characters on a big floor. */
    S(this, "lightBakeKey", "");
    S(this, "lightBakes", 0);
    /** Explored tiles in a clear line from the hero, through ground this viewer knows is open (no radius limit). */
    S(this, "torchSightLine", /* @__PURE__ */ new Set());
    S(this, "torchTint", new h.Color(16752704));
    /** Per tile: 1 = a wall this viewer knows, bordering open floor they have explored. As of the last visibility pass. */
    S(this, "wallShown", new Uint8Array(0));
    /** Shared prop geometry/materials, built once per floor (#2588 item 1). Marked shared so disposeObject skips them. */
    S(this, "propRes", null);
    /** Live props by key ('door:3,4', 'item:<id>'), with the signature they were built from (#2588 item 1). */
    S(this, "propMap", /* @__PURE__ */ new Map());
    S(this, "propOriginIdx", -1);
    S(this, "propSeen", /* @__PURE__ */ new Set());
    /** Props built in the last rebuild (for the perf panel and tests). */
    S(this, "propStats", { built: 0, kept: 0, removed: 0 });
    /**
     * New props of one update get PROP_BUDGET_MS; the rest are built in the frames after it. Arriving on a floor, or
     * opening the door to a full room, built them all before anything could be drawn.
     */
    S(this, "propDeadline", 1 / 0);
    S(this, "propsLate", !1);
    /** Whose eyes the tiles were last looked at through, and from where. */
    S(this, "tilesFrom", "");
    S(this, "lastSplash", { x: 0, z: 0, at: -1 });
    /** What makes each guardian on the floor weak or strong now (bossConditions), for its aspect. */
    S(this, "bossMood", /* @__PURE__ */ new Map());
    /** The foe's own "!!", over the hero while a blow is coming down on this tile. */
    S(this, "heroWarning", null);
    S(this, "brews", []);
    /** The area marks each foe had out at the last sync. */
    S(this, "markedBy", /* @__PURE__ */ new Map());
    /** Frame pacing, modal pause, idle throttling, and rolling perf-window stats (framePacer.ts). */
    S(this, "pacer", new Oi());
    /** Frames actually drawn and frames skipped while idle or modal-paused, for the perf panel. */
    S(this, "frameStats", this.pacer.frameStats);
    S(this, "contextLost", !1);
    S(this, "contextLostTimer", 0);
    S(this, "recoveryBanner", new u0());
    S(this, "moteSpawnAccum", 0);
    S(this, "onContextLost", (t) => this.handleContextLost(t));
    S(this, "onContextRestored", () => this.handleContextRestored());
    S(this, "gpuNameCached", "");
    /** Self-healing (render crash): a frame or a sim event that throws must not kill the view (the loop would
     * throw every frame) nor the engine (EventBus listeners run inside engine actions). */
    S(this, "crashed", !1);
    S(this, "frameErrorTimes", []);
    S(this, "recoverySteps", 0);
    S(this, "lastFrameErrorAt", 0);
    /** Last few event types and when they arrived, for the context-loss report (GPU crashes leave no stack). */
    S(this, "recentEvents", []);
    S(this, "onSimEvent", (t) => {
      if (!this.crashed) {
        this.recentEvents.push(`${t.type}@${Math.round(this.elapsed * 10) / 10}`), this.recentEvents.length > 12 && this.recentEvents.shift();
        try {
          this.handleSimEvent(t);
        } catch (e) {
          this.onFrameError(e);
        }
      }
    });
    S(this, "loop", (t) => {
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
    const o = Math.max(1, t.clientWidth), a = Math.max(1, t.clientHeight);
    this.rig = new bp(this);
    const n = qe(), r = n || s.initialQuality === "low", l = r ? "" : On(), d = r || g0(l);
    this.renderer = new h.WebGLRenderer({ antialias: !d, powerPreference: "high-performance" }), this.renderer.debug.checkShaderErrors = !1, this.lightOcclusion = new Zh(this.renderer, this.scene, (x) => this.metalReflections.apply(x)), this.programKeeper = new Ou(this.renderer), Ei.add(this.programKeeper), this.shaderWarmup = new Qu(this.renderer, (x) => {
      this.metalReflections.apply(x), mn(x, this.renderer, this.scene);
    }, [
      () => No(this.waterUniforms, this.tileLightUniforms, this.wallOcclusionUniforms),
      (x) => {
        const m = new h.MeshStandardMaterial({ map: x, normalMap: x, roughnessMap: x });
        return Js(m, this.tileLightUniforms, this.wallOcclusionUniforms), m;
      },
      (x) => {
        const m = new h.MeshStandardMaterial({ map: x, normalMap: x, roughnessMap: x });
        return Na(m, x), m;
      },
      () => Ua(this.lavaUniforms),
      (x) => Tn({ map: x, glow: x }, { value: 1 })
    ]);
    try {
      this.gpuName();
    } catch {
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, n ? 1 : 2)), this.renderer.setSize(o, a), this.renderer.shadowMap.enabled = !0, this.renderer.shadowMap.autoUpdate = !1, this.renderer.shadowMap.type = d ? h.PCFShadowMap : h.PCFSoftShadowMap, this.renderer.toneMapping = h.ACESFilmicToneMapping, this.renderer.toneMappingExposure = 1.18, this.renderer.info.autoReset = !1, this.renderer.domElement.addEventListener("webglcontextlost", this.onContextLost, !1), this.renderer.domElement.addEventListener("webglcontextrestored", this.onContextRestored, !1), t.appendChild(this.renderer.domElement);
    const c = this.renderer.getContext(), u = this.renderer.capabilities.isWebGL2 ? Math.min(4, Number(c.getParameter(c.MAX_SAMPLES)) || 0) : 0, f = c.getExtension("WEBGL_debug_renderer_info"), g = String(
      (f ? c.getParameter(f.UNMASKED_RENDERER_WEBGL) : c.getParameter(c.RENDERER)) || ""
    ), p = /SwiftShader|llvmpipe|Software/i.test(g);
    this.isSoftwareRenderer = p, this.gpuTimer = this.renderer.capabilities.isWebGL2 ? new jo(c, eo(n, g)) : null;
    const y = p ? "low" : s.initialQuality ?? "high", b = p ? {} : wo(s.initialOverrides ?? {}), v = yo(y, b, {
      pixelRatio: window.devicePixelRatio || 1,
      mobile: n,
      software: p,
      maxSamples: u
    });
    this.gfxQuality = y, this.graphicsOverrides = b, this.effectiveGraphicsKey = JSON.stringify([y, v]), this.particleQuality = v.particleQuality, this.textureDetail = v.textureDetail, this.atmosphereEnabled = v.atmosphere, this.metalReflections.enabled = v.reflections, this.lodPixels = v.modelDetail === "full" ? 0 : Zo[y], this.postEnabled = v.postProcessing, this.waterUniforms.uWaterReflection.value = v.reflections ? 1 : 0, this.waterUniforms.uWaterDetail.value = y === "low" ? 0 : y === "medium" ? 1 : 2, this.lavaUniforms.uLavaDetail.value = y === "low" ? 0 : y === "medium" ? 1 : 2, this.wallOcclusionUniforms.uWallOcclusionStrength.value = v.ambientOcclusion ? 0.42 : 0, this.renderer.setPixelRatio(v.pixelRatio), this.renderer.shadowMap.enabled = v.shadowSize > 0;
    const M = this.postEnabled ? o : 1, C = this.postEnabled ? a : 1;
    this.composerTarget = new h.WebGLRenderTarget(M, C, {
      samples: this.postEnabled ? v.postSamples : 0
    }), this.bloomPass = new ve(new h.Vector2(M, C), 0.16, 0.24, 0.88), this.composer = this.buildComposer(this.composerTarget), this.textures = Eo("sewers"), this.hemiLight = new h.HemisphereLight(9280166, 3485223, 0.92), this.scene.add(this.hemiLight);
    const z = v.shadowSize || 512;
    this.dirLight = new h.DirectionalLight(11121595, 0.6), this.dirLight.position.set(14, 24, 12), this.dirLight.castShadow = v.shadowSize > 0, this.dirLight.shadow.mapSize.set(z, z), this.dirLight.shadow.camera.near = 2, this.dirLight.shadow.camera.far = 60;
    const L = 14;
    this.dirLight.shadow.camera.left = -L, this.dirLight.shadow.camera.right = L, this.dirLight.shadow.camera.top = L, this.dirLight.shadow.camera.bottom = -L, this.dirLight.shadow.bias = -8e-4, this.dirLight.shadow.normalBias = 0.025, this.dirLight.shadow.radius = 2.8, this.scene.add(this.dirLight, this.dirLight.target), this.rimLight = new h.DirectionalLight(9346219, 0.4), this.rimLight.position.set(-16, 10, -14), this.scene.add(this.rimLight, this.rimLight.target), this.pool = new Sc(wi[this.particleQuality], Ti), this.scene.add(this.pool.points, this.floorSplats.mesh), this.lightPool = new gl(this.fxGroup, this.particleQuality === "low" ? 0 : this.particleQuality === "medium" ? 1 : 3);
    for (let x = 0; x < 18; x++)
      this.ambientMotes.push({
        slot: x,
        torchIdx: x % 6,
        offX: (Math.random() - 0.5) * 0.14,
        offZ: (Math.random() - 0.5) * 0.14,
        speed: 0.55 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2
      });
    this.heroLight = new h.PointLight(16749616, 7.6, lt.HERO_LIGHT_RANGE + 1, 1.82), this.heroLight.position.set(0, 1.68, 0), this.scene.add(this.heroLight), this.bounceLight = new h.PointLight(14189386, 1.15, 4.2, 2), this.bounceLight.position.set(0, 0.22, 0), this.scene.add(this.bounceLight);
    const w = lt.GLOW_CAP;
    this.glowGeo.setAttribute("position", new h.BufferAttribute(new Float32Array(w * 3), 3)), this.glowGeo.setAttribute("color", new h.BufferAttribute(new Float32Array(w * 3), 3)), this.glowGeo.setAttribute("size", new h.BufferAttribute(new Float32Array(w), 1)), this.glowGeo.setDrawRange(0, 0), this.glowMat = new h.ShaderMaterial({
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
    }), this.previewStepGeo.userData.shared = !0, this.previewStepMat.userData.shared = !0, this.glowPoints = new h.Points(this.glowGeo, this.glowMat), this.glowPoints.frustumCulled = !1, this.glowPoints.renderOrder = 5, this.scene.add(this.glowPoints), this.glowMat.uniforms.uStrength.value = this.postEnabled ? 0.5 : 0.72, this.resizeTorchPool(v.torchBudget), this.scene.add(this.works.group, this.worldGroup, this.propsGroup, this.actorsGroup, this.fxGroup, this.overlayGroup, this.coopGroup, this.matchGroup, this.flameGroup), this.overlayGroup.add(this.telegraphGroup), this.overlayGroup.add(this.aimGroup), this.builtHeroClass = this.engine.state.hero.heroClass, this.heroVisual = Ze(this.engine.state.hero.heroClass), this.actorsGroup.add(this.heroVisual.root), this.hoverMarker = te("hover", 15261649, 0.96, 0.5), this.hoverMarker.rotation.x = -Math.PI / 2, this.hoverMarker.position.y = 0.04, this.hoverMarker.visible = !1, this.hoverTarget = ee("target", 13660239, 0.46, 0.85), this.hoverTarget.rotation.x = -Math.PI / 2, this.hoverTarget.visible = !1, this.overlayGroup.add(this.hoverTarget), this.overlayGroup.add(this.targetingGroup), this.overlayGroup.add(this.hoverMarker), this.bindEvents(), this.rebuildFloor(), this.syncEntities(!0), this.rig.recenter(!0), this.unsub = this.engine.events.subscribe(this.onSimEvent), this.resizeObserver = new ResizeObserver(() => this.handleResize()), this.resizeObserver.observe(t), this.lastTime = performance.now(), this.pacer.syncDrawTime(this.lastTime), this.rafId = requestAnimationFrame(this.loop);
  }
  setIntentPips(t) {
    this.intentPips = t;
  }
  setShapeCues(t) {
    this.shapeCues !== t && (this.shapeCues = t, this.engine && this.syncEnemyTelegraphs());
  }
  setReduceMotion(t) {
    this.reduceMotion = t, t && (this.rig.trauma = 0, this.hitStopTime = 0);
  }
  setMindEffects(t, e) {
    this.mindEffects = t, this.steadyFlame = e;
  }
  /** A shape at the edge of sight: a soft-edged standing shadow that thickens, holds and thins away. */
  spawnFigment(t, e, s, o) {
    const a = new h.MeshBasicMaterial({ map: on(), color: 16777215, transparent: !0, opacity: 0, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0, fog: !1 }), n = new h.Mesh(new h.PlaneGeometry(0.9, 1.5), a);
    n.position.set(t, 0.76, e), n.rotation.y = this.rig.yaw, this.fxGroup.add(n);
    const r = this.mindEffects === "reduced" ? 0.55 : 1;
    this.transientFx.push({ mesh: n, age: 0, life: s === "shadow" ? 1.1 : 1.9, kind: "figment", peak: (0.5 + o * 0.08) * r, spin: s === "shadow" ? t % 2 ? 0.9 : -0.9 : 0 });
  }
  /** A moment the stone kept (core/echoes.ts): pale figures walk their paths and are gone. The board plays on. */
  spawnEcho(t) {
    if (this.mindEffects === "off") return;
    const e = this.mindEffects === "reduced" ? 0.4 : 0.62;
    for (const s of t) {
      const o = this.reduceMotion ? [s.path[Math.floor(s.path.length / 2)]] : s.path, a = Vd(s.pose === "tall");
      a.position.set(o[0].x, 0, o[0].y), a.rotation.y = this.rig.yaw, this.fxGroup.add(a), this.transientFx.push({ mesh: a, age: -s.delay, life: s.secs, kind: "echo", peak: e, path: o, pose: s.pose });
    }
  }
  setCombatFeedback(t, e, s, o, a) {
    this.combatShake = t, this.combatHitStop = e, this.combatParticles = s, this.combatFlashes = o, this.combatParticleIntensity = Number.isFinite(a) ? Math.max(0, Math.min(1, a)) : 1, o || (this.shieldFlare = 0), t || (this.rig.trauma = 0), e || (this.hitStopTime = 0);
  }
  triggerImpact(t, e = 0) {
    this.reduceMotion || (this.combatShake && (this.rig.trauma = Math.min(1, this.rig.trauma + t)), this.combatHitStop && e > 0 && this.animSpeed <= 2.5 && (this.hitStopTime = Math.max(this.hitStopTime, e)));
  }
  setEngine(t) {
    this.unsub?.(), this.terrainMemory.clear(), this.visualFloor = null, this.visualViewerId = "", this.soloTerrainMemory = !0, this.engine = t, this.actorsGroup.remove(this.heroVisual.root), Mt(this.heroVisual.root), this.builtHeroClass = t.state.hero.heroClass, this.heroVisual = Ze(t.state.hero.heroClass), this.actorsGroup.add(this.heroVisual.root), this.builtDepth = -1, this.rebuildFloor(), this.syncEntities(!0), this.rig.recenter(!0), this.unsub = this.engine.events.subscribe(this.onSimEvent);
  }
  /**
   * Smoothly applies an authoritative server state update in Co-op mode without snapping
   * the camera or rebuilding static geometry unless the floor depth actually changed.
   */
  applyExternalState(t, e = []) {
    this.soloTerrainMemory && (this.soloTerrainMemory = !1, this.terrainMemory.clear(), this.visualFloor = null, this.visualViewerId = "\0");
    const s = this.builtDepth, o = this.builtFloorSeed, a = t.state.currentDepth, n = t.getFloor().seed, r = t.state.hero.heroClass, l = this.visualViewerId !== t.state.hero.id;
    this.engine = t, r !== this.builtHeroClass && (this.actorsGroup.remove(this.heroVisual.root), Mt(this.heroVisual.root), this.builtHeroClass = r, this.heroVisual = Ze(r), this.actorsGroup.add(this.heroVisual.root)), s !== a || o !== n ? (this.flushImpacts(0, !0), this.builtDepth = -1, this.builtFloorSeed = null, this.snapAlliesOnNextOverlay = !0, this.rebuildFloor(), this.syncEntities(!0), this.rig.recenter(!0)) : (l && (this.snapAlliesOnNextOverlay = !0), this.syncEntities(l), this.updateTileVisibility(), l && this.rig.recenter(!0));
    for (const c of e)
      c.type !== "state_updated" && c.type !== "floor_changed" && this.handleSimEvent(c);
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
      this.autoGov = null, this.dropRehearsal();
      return;
    }
    const e = performance.now() / 1e3;
    this.autoGov ? this.autoGov.quality !== this.gfxQuality && this.autoGov.sync(this.gfxQuality, e) : (this.autoGov = new fs(this.gfxQuality), this.contextLossCount && this.autoGov.capAt("low"));
  }
  /** What Auto graphics is doing, for the perf panel and diagnostics. */
  autoQualityStatus() {
    return this.autoGov ? { enabled: !0, quality: this.autoGov.quality, lastFps: this.autoGov.lastFps, windows: this.autoGov.windows } : { enabled: !1 };
  }
  settingsFor(t, e) {
    const s = this.renderer.getContext(), o = this.renderer.capabilities.isWebGL2 ? Math.min(4, Number(s.getParameter(s.MAX_SAMPLES)) || 0) : 0;
    return yo(t, e, {
      pixelRatio: window.devicePixelRatio || 1,
      mobile: qe(),
      software: this.isSoftwareRenderer,
      maxSamples: o
    });
  }
  /** Auto graphics wants another level: build its shaders first and change to it when they are there. */
  rehearse(t, e) {
    this.dropRehearsal();
    const s = this.settingsFor(t.quality, {}), o = s.particleQuality === "low" ? 0 : s.particleQuality === "medium" ? 1 : 3;
    this.rehearsal = {
      change: t,
      shaders: new Ju(this.renderer, this.scene, [...this.torchPool.map((a) => a.light), ...this.lightPool.all], this.dirLight, {
        points: s.torchBudget + o,
        shadows: s.shadowSize > 0,
        post: s.postProcessing,
        reflections: s.reflections
      }, e)
    };
  }
  stepRehearsal(t) {
    if (this.rehearsed && t > this.rehearsed.until && (this.rehearsed.shaders.dispose(), this.rehearsed = null), !this.rehearsal) return;
    const { shaders: e, change: s } = this.rehearsal;
    e.step(this.rig.view, 3), e.ready(t) && (this.rehearsal = null, this.setGraphicsQuality(s.quality, {}), this.rehearsed = { shaders: e, until: t + 5e3 }, this.autoGov?.sync(s.quality, t / 1e3), this.callbacks.onAutoQualityChange?.(s.quality, s.fps, s.direction));
  }
  dropRehearsal() {
    this.rehearsal?.shaders.dispose(), this.rehearsed?.shaders.dispose(), this.rehearsal = this.rehearsed = null;
  }
  setGraphicsQuality(t, e) {
    this.rehearsal && this.dropRehearsal(), e !== void 0 && (this.graphicsOverrides = wo(e));
    const s = this.settingsFor(t, this.graphicsOverrides), o = JSON.stringify([t, s]);
    this.gfxQuality = t;
    const a = s.postProcessing ? s.postSamples : 0;
    if (o === this.effectiveGraphicsKey && this.composerTarget.samples === a) return;
    this.effectiveGraphicsKey = o, this.gpuTimer?.reset(), this.particleQuality = s.particleQuality, this.lightPool?.setMaxLights(this.particleQuality === "low" ? 0 : this.particleQuality === "medium" ? 1 : 3);
    const n = this.textureDetail !== s.textureDetail;
    if (this.textureDetail = s.textureDetail, n) {
      for (const y of this.floorInsts) {
        const b = this.textureDetail === "detailed" ? y.userData.variantIdx : 0, v = y.material;
        v.normalMap = this.textures.floorNormalVariants[b], v.roughnessMap = this.textures.floorRoughnessVariants[b], v.needsUpdate = !0;
      }
      if (this.textureDetail === "shared")
        for (let y = 1; y < this.textures.floorNormalVariants.length; y++)
          this.textures.floorNormalVariants[y].dispose(), this.textures.floorRoughnessVariants[y].dispose();
    }
    this.atmosphereEnabled = s.atmosphere, this.metalReflections.enabled = s.reflections, this.lodPixels = s.modelDetail === "full" ? 0 : Zo[t], this.lodTimer = 0, this.waterUniforms.uWaterReflection.value = s.reflections ? 1 : 0, this.waterUniforms.uWaterDetail.value = t === "low" ? 0 : t === "medium" ? 1 : 2, this.lavaUniforms.uLavaDetail.value = t === "low" ? 0 : t === "medium" ? 1 : 2, this.memoryEstimate = null;
    const r = this.postEnabled;
    this.postEnabled = s.postProcessing, this.wallOcclusionUniforms.uWallOcclusionStrength.value = s.ambientOcclusion ? 0.42 : 0, s.ambientOcclusion && this.wallOcclusion && ea(this.wallOcclusion, this.engine.getFloor(), this.visualTopology), this.pool && this.pool.capacity !== Math.max(Ti + 8, wi[s.particleQuality]) && (this.pool.resize(wi[s.particleQuality], Ti), this.regionParticles = []);
    const l = this.renderer.shadowMap.enabled, d = this.torchPool.length;
    this.renderer.setPixelRatio(s.pixelRatio), this.renderer.shadowMap.enabled = s.shadowSize > 0, this.dirLight.castShadow = s.shadowSize > 0, s.shadowSize && this.dirLight.shadow.mapSize.x !== s.shadowSize && (this.dirLight.shadow.map?.dispose(), this.dirLight.shadow.map = null, this.dirLight.shadow.mapSize.set(s.shadowSize, s.shadowSize), this.dirLight.shadow.needsUpdate = !0), this.renderer.shadowMap.enabled && (this.shadowDirty = !0, this.shadowLastR = NaN, this.shadowLastU = NaN);
    const c = Math.max(1, this.container.clientWidth), u = Math.max(1, this.container.clientHeight), f = this.postEnabled ? s.postSamples : 0, g = this.postEnabled ? c : 1, p = this.postEnabled ? u : 1;
    (this.composerTarget.samples !== f || this.postEnabled !== r && (this.composerTarget.width !== g || this.composerTarget.height !== p)) && (this.composerTarget.dispose(), this.bloomPass.dispose(), this.outputPass.dispose(), this.composer.dispose(), this.composerTarget = new h.WebGLRenderTarget(g, p, { samples: f }), this.bloomPass = new ve(new h.Vector2(g, p), 0.16, 0.24, 0.88), this.composer = this.buildComposer(this.composerTarget)), this.handleResize(), this.resizeTorchPool(s.torchBudget), (this.renderer.shadowMap.enabled !== l || this.torchPool.length !== d) && (this.programKeeper.clear(), this.shaderWarmup.reset()), this.mistInst && (this.mistInst.visible = s.atmosphere), this.glowMat.uniforms.uStrength.value = s.postProcessing ? 0.5 : 0.72, this.poke();
  }
  /** The hero's melee move from the equipped weapon's family (#2584 item 8). */
  heroAttackStyle() {
    const t = so(this.engine.state.hero.equipment.weapon ?? null).family;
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
    const s = 2 * this.shadowBound / this.dirLight.shadow.mapSize.x, o = Math.max(s, Math.round(0.4 / s) * s), a = this.shadowTmp.set(t, 0, e), n = lt.SHADOW_RIGHT, r = lt.SHADOW_UP, l = lt.SHADOW_DIR, d = Math.round(a.dot(n) / o) * o, c = Math.round(a.dot(r) / o) * o;
    if (d === this.shadowLastR && c === this.shadowLastU) return;
    this.shadowLastR = d, this.shadowLastU = c;
    const u = a.dot(l), f = this.shadowSnappedTmp.set(0, 0, 0).addScaledVector(n, d).addScaledVector(r, c).addScaledVector(l, u);
    this.dirLight.target.position.copy(f), this.dirLight.position.copy(f).addScaledVector(l, Math.hypot(12, 22, 10)), this.shadowDirty = !0;
  }
  setCameraMode(t) {
    this.rig.setMode(t), this.setShadowBound(t === "close" ? 8 : 14);
  }
  /** Render a frame now and return it as a PNG data URL with a caption strip (seed · floor · class). */
  capturePng(t, e = "none") {
    this.tilesDue && this.updateTileVisibility(), this.placeLateProps(!0), this.syncPointLightOcclusion(), this.shadowDirty && this.renderer.shadowMap.enabled && (this.renderer.shadowMap.needsUpdate = !0, this.shadowDirty = !1);
    const s = ca(this.worldGroup, this.rig.view);
    try {
      this.postEnabled ? this.composer.render() : this.renderer.render(this.scene, this.rig.view);
    } finally {
      da(s);
    }
    const o = this.renderer.domElement, a = document.createElement("canvas");
    a.width = o.width, a.height = o.height;
    const n = a.getContext("2d");
    if (!n) return o.toDataURL("image/png");
    n.filter = e, n.drawImage(o, 0, 0), n.filter = "none";
    const r = Math.round(a.height * 0.018), l = Math.max(12, Math.round(a.height * 0.026));
    n.font = `700 ${l}px system-ui, sans-serif`;
    const d = n.measureText(t).width;
    return n.fillStyle = "rgba(8, 10, 14, 0.62)", n.fillRect(r, a.height - l - r * 3, d + r * 2, l + r * 2), n.fillStyle = "#f5e6c8", n.textBaseline = "top", n.fillText(t, r * 2, a.height - l - r * 2), a.toDataURL("image/png");
  }
  /**
   * RenderPass + bloom + OutputPass. RenderPass draws into a linear render target, so without the OutputPass the
   * renderer's ACES tone mapping, exposure and sRGB conversion were skipped and High looked darker than Medium (#2584).
   */
  buildComposer(t) {
    const e = new ih(this.renderer, t);
    return this.renderPass = new oh(this.scene, this.rig.ortho), e.addPass(this.renderPass), e.addPass(this.bloomPass), this.outputPass = new nh(), e.addPass(this.outputPass), e;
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
    const e = Es[this.engine.getFloor().region]?.torchHex ?? 16751158;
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
        const l = Go(this.elapsed, r.phase, this.reduceMotion);
        a.light.intensity = (rh + l) * a.level;
      } else
        a.light.intensity = 0;
    }
  }
  /** Fill the halo buffer: static sources from updateTileVisibility (flickered here) plus bosses where they stand. */
  updateGlow() {
    const t = this.glowGeo.getAttribute("position"), e = this.glowGeo.getAttribute("color"), s = this.glowGeo.getAttribute("size"), o = lt.GLOW_CAP;
    let a = 0;
    const n = (d, c, u, f, g, p) => {
      a >= o || (t.setXYZ(a, d, c, u), e.setXYZ(a, f.r * p, f.g * p, f.b * p), s.setX(a, g), a++);
    };
    for (let d = 0; d < this.glowStatic.length; d++) {
      const c = this.glowStatic[d], u = c.flick ? 1 + (Math.sin(this.elapsed * 9 + d * 1.7) * 0.14 + Math.cos(this.elapsed * 15 + d) * 0.07) * c.flick : 1;
      n(c.x, c.y, c.z, c.c, c.size * (0.94 + 0.06 * u), u);
    }
    const r = this.engine.getFloor();
    for (const d of r.enemies) {
      if (!d.isBoss) continue;
      const c = this.enemyVisuals.get(d.id);
      if (!c || !c.root.visible || !r.tiles[d.y * r.width + d.x]?.visible) continue;
      const u = c.root.position;
      n(u.x, 1.05, u.z, this.bossGlowCol, 2.4, 0.85 + 0.15 * Math.sin(this.elapsed * 3));
    }
    for (const d of this.fireHalos) d.k > 0.01 && n(d.x, 0.3, d.z, this.fireHaloCol, 2.1 * d.s, d.k);
    for (let d = this.glowPulses.length - 1; d >= 0; d--) {
      const c = this.glowPulses[d], u = (this.elapsed - c.born) / c.life;
      if (u >= 1 || u < 0 || !dt(r, Math.round(c.x), Math.round(c.z))) {
        this.glowPulses.splice(d, 1);
        continue;
      }
      const f = u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85;
      n(c.x, c.y, c.z, c.c, c.size * (1 + 0.4 * u), f * f);
    }
    this.glowGeo.setDrawRange(0, a), a > 0 && (t.needsUpdate = !0, e.needsUpdate = !0, s.needsUpdate = !0), this.renderer.getDrawingBufferSize(this.glowBufSize);
    const l = this.rig.worldHeight;
    this.glowMat.uniforms.uScale.value = l > 0 ? this.glowBufSize.y / l : 40;
  }
  setCoopOverlay(t, e, s, o, a) {
    this.inMatch = a !== void 0;
    const n = /* @__PURE__ */ new Set();
    for (const u of t) {
      if (u.dead) continue;
      n.add(u.id), this.allyWeapons.set(u.id, u.equipment?.weapon ?? null);
      let f = this.allyVisuals.get(u.id);
      const g = a === void 0 ? u.equipment : void 0, p = lo(g);
      f && (f.kind !== u.heroClass || f.gearSig !== p) && (this.actorsGroup.remove(f.root), Mt(f.root), this.allyVisuals.delete(u.id), f = void 0);
      const y = a !== void 0 && (u.team ?? 0) !== a;
      if (f) {
        const b = this.actorPositions.get(u.id);
        this.snapAlliesOnNextOverlay ? (b.curX = b.targetX = u.x, b.curZ = b.targetZ = u.y, f.root.position.set(u.x, 0, u.y)) : (b.targetX = u.x, b.targetZ = u.y);
      } else {
        f = Ze(u.heroClass, g && p !== "::" ? { weapon: null, armor: null, head: g.head, hands: g.hands, feet: g.feet } : void 0), f.kind = u.heroClass, f.gearSig = p;
        const b = ee("ally", new h.Color(y ? "#ef4444" : u.color), y ? 0.56 : 0.48, 0.9);
        b.rotation.x = -Math.PI / 2, b.position.y = 0.035, f.root.add(b);
        const v = document.createElement("canvas");
        v.width = 256, v.height = 64;
        const M = v.getContext("2d"), C = `${y ? "⚔ " : ""}${u.playerName.slice(0, 14)}`;
        M.font = '600 24px Georgia, "Times New Roman", serif';
        const L = Math.min(200, M.measureText(C).width) + 46, w = 128 - L / 2;
        M.fillStyle = "rgba(10, 9, 8, 0.66)", M.beginPath(), M.roundRect(w, 14, L, 34, 8), M.fill(), M.fillStyle = y ? "#ef4444" : u.color, M.globalAlpha = 0.9, M.fillRect(w + 10, 44, L - 20, 2), M.beginPath(), M.arc(w + 16, 31, 5, 0, Math.PI * 2), M.fill(), M.globalAlpha = 1, M.fillStyle = "#ede4d3", M.textAlign = "left", M.textBaseline = "middle", M.fillText(C, w + 28, 31, 200);
        const x = $a(new h.CanvasTexture(v));
        x.colorSpace = h.SRGBColorSpace;
        const m = new h.Sprite(new h.SpriteMaterial({ map: x, transparent: !0, depthTest: !1 }));
        m.position.set(0, 1.34, 0), m.scale.set(1, 0.25, 1), f.root.add(m), this.actorsGroup.add(f.root), this.allyVisuals.set(u.id, f), this.actorPositions.set(u.id, { curX: u.x, curZ: u.y, targetX: u.x, targetZ: u.y }), f.root.position.set(u.x, 0, u.y);
      }
      if (f.root.userData.downed = !!u.downed, f.body.rotation.z = u.downed ? Math.PI / 2.2 : 0, yi(f.root, u.downed ? [] : u.statuses), f.statusRing) {
        const b = this.getPrimaryStatusColor(u.statuses);
        f.statusRing.visible = b !== null && !u.downed, b !== null && f.statusRing.material.color.setHex(b);
      }
    }
    for (const [u, f] of this.allyVisuals.entries())
      n.has(u) || (this.actorsGroup.remove(f.root), Mt(f.root), this.allyVisuals.delete(u), this.actorPositions.delete(u));
    this.clearGroup(this.coopGroup);
    const r = /* @__PURE__ */ new Map(), l = this.engine.state.hero;
    r.set(l.id, { x: l.x, y: l.y, color: "#38bdf8" });
    for (const u of t)
      r.set(u.id, { x: u.x, y: u.y, color: u.color });
    for (const u of Object.values(e)) {
      if (u.targetX === void 0 || u.targetY === void 0) continue;
      const f = u.confirmed ? 4906624 : 16436245, g = new h.Mesh(
        new h.RingGeometry(0.24, 0.36, 16),
        new h.MeshBasicMaterial({ color: f, side: h.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: 0.85 })
      );
      g.rotation.x = -Math.PI / 2, g.position.set(u.targetX, 0.08, u.targetY), this.coopGroup.add(g);
      const p = r.get(u.heroId);
      if (p && (p.x !== u.targetX || p.y !== u.targetY)) {
        const y = [
          new h.Vector3(p.x, 0.35, p.y),
          new h.Vector3(
            (p.x + u.targetX) * 0.5,
            0.55,
            (p.y + u.targetY) * 0.5
          ),
          new h.Vector3(u.targetX, 0.2, u.targetY)
        ], b = new h.QuadraticBezierCurve3(y[0], y[1], y[2]), v = new h.BufferGeometry().setFromPoints(b.getPoints(12)), M = new h.LineBasicMaterial({ color: f, transparent: !0, opacity: 0.85 });
        this.coopGroup.add(new h.Line(v, M));
        const C = new h.Mesh(
          new h.ConeGeometry(0.11, 0.24, 6),
          new h.MeshBasicMaterial({ color: f })
        );
        C.position.set(u.targetX, 0.22, u.targetY);
        const z = Math.atan2(u.targetX - p.x, u.targetY - p.y);
        C.rotation.x = Math.PI / 2, C.rotation.z = -z, this.coopGroup.add(C);
      }
    }
    const d = Date.now(), c = {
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
      if (u.depth !== o || d - u.createdAt > 6e3) continue;
      const f = new h.Mesh(
        new h.CylinderGeometry(0.08, 0.28, 1.4, 8, 1, !0),
        new h.MeshBasicMaterial({
          color: c[u.kind],
          side: h.DoubleSide,
          transparent: !0,
          opacity: 0.55
        })
      );
      f.position.set(u.x, 0.7, u.y), this.coopGroup.add(f);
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
    const n = (r, l, d, c) => {
      if (!r.length) return null;
      const u = new h.PlaneGeometry(1, 1);
      u.rotateX(-Math.PI / 2);
      const f = new h.InstancedMesh(u, new h.MeshBasicMaterial({ color: l, transparent: !0, opacity: d, depthWrite: !1 }), r.length), g = new h.Matrix4();
      return r.forEach((p, y) => {
        g.makeTranslation(p % t, c, Math.floor(p / t)), f.setMatrixAt(y, g);
      }), f.instanceMatrix.needsUpdate = !0, f.renderOrder = 3, this.flameGroup.add(f), f;
    };
    n(e, 328458, 0.72, 0.06), this.flameWarn = n(s, 14427686, 0.3, 0.05), this.poke();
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
    const e = this.engine.getFloor(), s = this.engine.state.hero, o = e.enemies.filter((a) => a.hp > 0 && !a.isAlly && e.tiles[a.y * e.width + a.x]?.visible);
    return t.kind === "enemy" ? [...Wn(e, s, t.range ?? 1, o), ...this.aimRivals.filter((a) => !Os(e, s, t.range ?? 1, a.x, a.y))] : t.kind === "adjacent" ? t.kicks ?? [...o, ...this.aimRivals].filter((a) => Math.max(Math.abs(a.x - s.x), Math.abs(a.y - s.y)) === 1) : [...o, ...this.aimRivals];
  }
  refreshTargeting() {
    if (this.clearGroup(this.targetingGroup), !this.targeting) return;
    if (this.targeting.kind !== "line") {
      const s = this.engine.getFloor(), o = this.engine.state.hero;
      for (const { x: a, y: n } of _p(s, o, this.targeting)) {
        const r = te("hover", 13214826, 0.94, 0.22);
        r.rotation.x = -Math.PI / 2, r.position.set(a, 0.043, n), r.userData.rangeRing = !0, this.targetingGroup.add(r);
      }
    }
    const t = this.engine.getFloor(), e = this.engine.state.hero;
    if (this.targeting.strikesKegs)
      for (const s of t.barrels ?? []) {
        if (!s.intact || s.kind !== "explosive" || !Vn(t, e, s)) continue;
        const o = ee("target", 16750405, 0.49, 0.95);
        o.rotation.x = -Math.PI / 2, o.position.set(s.x, 0.06, s.y), this.targetingGroup.add(o);
      }
    for (const s of this.aimTargets()) {
      const o = !this.inMatch && this.targeting.kind === "enemy" && "hp" in s && $n(t, e, s, { surprise: Nn(t, e, s) }).active, a = ee("target", o ? 16498468 : 13214826, s.isBoss ? 0.7 : 0.44, o ? 0.9 : 0.6);
      if (a.rotation.x = -Math.PI / 2, a.position.set(s.x, 0.05, s.y), this.targetingGroup.add(a), this.targeting.kind === "line") continue;
      const n = this.targeting.kicks?.find((d) => d.x === s.x && d.y === s.y)?.outcome;
      n && n.kind !== "unknown" && n.kind !== "heavy" && this.markLanding(this.targetingGroup, s, n);
      const r = ee("target", o ? 16639626 : 15255946, s.isBoss ? 0.7 : 0.44, o ? 0.58 : 0.35), l = r.material;
      l.depthTest = !1, r.renderOrder = 20, r.rotation.x = -Math.PI / 2, r.position.set(s.x, 0.06, s.y), this.targetingGroup.add(r);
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
      if (u && !$e(u.type) && u.explored) return null;
    }
    const n = this.renderer.domElement.getBoundingClientRect(), r = t - n.left, l = e - n.top, d = (u, f, g) => {
      const p = new h.Vector3(u, f, g).project(this.rig.view);
      return { x: (p.x + 1) / 2 * n.width, y: (1 - p.y) / 2 * n.height };
    };
    let c = null;
    for (const u of this.aimTargets()) {
      const f = d(u.x, 0, u.y), g = d(u.x, 1.1 * (u.scale ?? 1), u.y), p = d(u.x + 0.5, 0, u.y), y = Math.max(30, Math.hypot(p.x - f.x, p.y - f.y) * (u.isBoss ? 1.4 : 0.9)), b = Cp(r, l, f.x, f.y, g.x, g.y);
      b <= y && (!c || b < c.d) && (c = { x: u.x, y: u.y, d: b });
    }
    return c ? { x: c.x, y: c.y } : null;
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
  /** Where a kicked foe lands, and an arrow to it. */
  markLanding(t, e, s) {
    const o = s.kind === "open" ? 15851444 : 16750405, a = te(s.kind === "open" ? "hover" : "aoe", o, 0.9, 0.85);
    a.rotation.x = -Math.PI / 2, a.position.set(s.x, 0.047, s.y), t.add(a);
    const n = s.x - e.x, r = s.y - e.y, l = Math.hypot(n, r);
    if (l <= 0) return;
    const d = new h.Group();
    d.position.set(e.x, 0.19, e.y), d.rotation.y = Math.atan2(n, r);
    const c = new h.MeshBasicMaterial({ color: o, depthTest: !1, transparent: !0, opacity: 0.95 }), u = new h.Mesh(new h.BoxGeometry(0.07, 0.04, l - 0.65), c);
    u.position.z = l / 2;
    const f = new h.Mesh(new h.ConeGeometry(0.15, 0.29, 6), c);
    f.rotation.x = Math.PI / 2, f.position.z = l - 0.2, d.add(u, f), t.add(d);
  }
  /** A foe the ground could finish (TW-403): boot prints where to stand, and where the kick sends it. Only the foe pointed at, or for a finger the nearest within two tiles. */
  updateKickSpot(t) {
    const e = this.engine.getFloor(), s = this.engine.state.hero, o = s.hp > 0 && Math.max(Math.abs(t.x - s.x), Math.abs(t.y - s.y)) <= Tp ? e.enemies.find((g) => g.x === t.x && g.y === t.y && g.hp > 0 && !g.isAlly && e.tiles[g.y * e.width + g.x]?.visible) : void 0, a = o ? Un(e, s, o, { heroes: [s, ...this.aimRivals] }) : null, n = o && a ? `kick|${s.x},${s.y}|${o.id}@${o.x},${o.y}|${a.x},${a.y}` : "";
    if (n === this.aimKey || (this.aimKey = n, this.clearGroup(this.aimGroup), !o || !a) || (this.markLanding(this.aimGroup, o, a.out), a.now)) return;
    const r = te("hover", 16765562, 0.94, 0.95);
    r.rotation.x = -Math.PI / 2, r.position.set(a.x, 0.05, a.y);
    const l = new h.Mesh(new h.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2), new h.MeshBasicMaterial({ color: 16757575, transparent: !0, opacity: 0.38, depthWrite: !1 }));
    l.position.set(a.x, 0.045, a.y);
    const d = ho(16769702, 1, Math.atan2(a.x - o.x, a.y - o.y));
    d.position.set(a.x, 0.055, a.y), d.scale.setScalar(1.5), d.material.depthTest = !1, d.renderOrder = 11;
    const c = o.x - a.x, u = o.y - a.y, f = new h.Mesh(new h.BoxGeometry(0.05, 0.03, Math.hypot(c, u)), new h.MeshBasicMaterial({ color: 16765562, depthTest: !1, transparent: !0, opacity: 0.6 }));
    f.position.set(a.x + c / 2, 0.12, a.y + u / 2), f.rotation.y = Math.atan2(c, u), this.aimGroup.add(l, r, d, f);
  }
  /** The aim preview: flight pips + blast targets for throws/wands, or secondary splash targets for weapon arts. */
  updateAim(t) {
    const e = this.targeting;
    if (!e) return this.updateKickSpot(t);
    const s = this.engine.state.hero, o = Hn(s.equipment.weapon) ?? "sword", a = e && (e.kind === "line" || e.kind === "enemy") ? `${e.kind}:${o}|${s.x},${s.y}>${t.x},${t.y}|${e.aoe ?? 0}` : "";
    if (a === this.aimKey || (this.aimKey = a, this.clearGroup(this.aimGroup), !e || t.x === s.x && t.y === s.y)) return;
    const n = this.engine.getFloor();
    if (e.kind === "enemy") {
      const p = n.enemies.find((b) => b.x === t.x && b.y === t.y && b.hp > 0 && !b.isAlly);
      if (!p || Os(n, s, e.range ?? 1, t.x, t.y) !== null) return;
      const y = [];
      if (o === "sword") {
        for (const b of n.enemies)
          if (!(b.id === p.id || b.hp <= 0 || b.isAlly) && Math.max(Math.abs(b.x - s.x), Math.abs(b.y - s.y)) <= 1 && Os(n, s, 1, b.x, b.y) === null && (y.push(b), y.length >= 2))
            break;
      } else if (o === "spear" && Math.max(Math.abs(t.x - s.x), Math.abs(t.y - s.y)) === 2) {
        const b = s.x + Math.sign(t.x - s.x), v = s.y + Math.sign(t.y - s.y), M = n.enemies.find((C) => C.x === b && C.y === v && C.hp > 0 && !C.isAlly && C.id !== p.id);
        M && y.push(M);
      }
      for (const b of y) {
        const v = ee("target", 16498468, b.isBoss ? 0.68 : 0.44, 0.85);
        v.rotation.x = -Math.PI / 2, v.position.set(b.x, 0.056, b.y), this.aimGroup.add(v);
      }
      return;
    }
    if (e.kind !== "line") return;
    const r = Ka(s.x, s.y, t.x, t.y);
    let l = { x: s.x, y: s.y };
    for (let p = 1; p < r.length; p++) {
      const y = r[p], b = n.tiles[y.y * n.width + y.x];
      if (!b?.visible) return;
      if (jn(b) || (l = y, n.enemies.some((v) => v.x === y.x && v.y === y.y && v.hp > 0) || this.aimRivals.some((v) => v.x === y.x && v.y === y.y))) break;
    }
    const d = 15391152;
    for (let p = 1; p < r.length; p++) {
      const y = r[p];
      if (l.x === s.x && l.y === s.y || y.x === l.x && y.y === l.y) break;
      const b = te("aim", d, 0.42, 0.55);
      b.rotation.x = -Math.PI / 2, b.position.set(y.x, 0.045, y.y), this.aimGroup.add(b);
    }
    const c = e.strikesKegs && l.x === t.x && l.y === t.y ? Xn(n, l.x, l.y) : [], u = Math.max(e.aoe ?? 0, c.length ? 1 : 0), f = [], g = /* @__PURE__ */ new Set();
    for (const p of c.length ? c : [l]) {
      const y = p.x === l.x && p.y === l.y ? u : 1;
      for (let b = p.y - y; b <= p.y + y; b++)
        for (let v = p.x - y; v <= p.x + y; v++) {
          if (v < 0 || b < 0 || v >= n.width || b >= n.height) continue;
          const M = b * n.width + v, C = n.tiles[M];
          if (!C?.visible || $e(C.type) || g.has(M)) continue;
          g.add(M);
          const z = u > 0 && (e.hurtsYou || c.length > 0) && v === s.x && b === s.y, L = te(u > 0 ? "aoe" : "hover", z ? 15680580 : u > 0 ? 11132159 : 15851444, 0.96, u > 0 ? 0.95 : 0.8);
          u > 0 && !z && f.push({ x: v, y: b }), L.rotation.x = -Math.PI / 2, L.position.set(v, 0.046, b), this.aimGroup.add(L);
        }
    }
    if (f.length) {
      const p = new h.InstancedMesh(new h.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2), new h.MeshBasicMaterial({ color: 8176885, transparent: !0, opacity: 0.2, depthWrite: !1 }), f.length);
      f.forEach((y, b) => p.setMatrixAt(b, new h.Matrix4().makeTranslation(y.x, 0.044, y.y))), p.instanceMatrix.needsUpdate = !0, p.frustumCulled = !1, this.aimGroup.add(p);
    }
    if (u > 0) {
      const p = te("hover", 15851444, 0.96, 0.8);
      p.rotation.x = -Math.PI / 2, p.position.set(l.x, 0.048, l.y), this.aimGroup.add(p);
      for (const y of [...n.enemies.filter((b) => b.hp > 0 && !b.isAlly), ...this.aimRivals]) {
        const b = n.tiles[y.y * n.width + y.x];
        if (!(!b?.visible || $e(b.type)) && g.has(y.y * n.width + y.x)) {
          const v = ee("target", 15680580, "isBoss" in y && y.isBoss ? 0.72 : 0.48, 0.92);
          v.rotation.x = -Math.PI / 2, v.position.set(y.x, 0.056, y.y), this.aimGroup.add(v);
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
    if (this.previewPath = t, this.lastHoverSig = "", this.pathMarkers?.length)
      for (const a of this.pathMarkers)
        a !== this.previewStepInst && a !== this.previewDestMesh && (this.overlayGroup.remove(a), Mt(a));
    const e = t.length === 0 ? "" : t.map((a) => `${a.x},${a.y}`).join(";");
    if (e === this.previewPathSig && this.previewDestMesh && t.length > 0) {
      this.pathMarkers = [], this.previewStepInst && t.length > 1 && this.pathMarkers.push(this.previewStepInst), this.pathMarkers.push(this.previewDestMesh);
      return;
    }
    if (this.previewPathSig = e, this.pathMarkers = [], t.length === 0) {
      this.previewStepInst && (this.previewStepInst.count = 0, this.previewStepInst.visible = !1), this.previewDestMesh && (this.previewDestMesh.visible = !1);
      return;
    }
    const s = t.length - 1;
    if (s > 0) {
      const a = Math.max(64, s);
      if (!this.previewStepInst || this.previewStepInst.instanceMatrix.count < s) {
        this.previewStepInst && (this.overlayGroup.remove(this.previewStepInst), this.previewStepInst.dispose()), this.previewStepGeo.userData.shared = !0, this.previewStepMat.userData.shared = !0;
        const r = new h.InstancedMesh(this.previewStepGeo, this.previewStepMat, a);
        r.frustumCulled = !1, r.instanceMatrix.setUsage(h.DynamicDrawUsage), this.previewStepInst = r;
      }
      this.previewStepInst.parent !== this.overlayGroup && this.overlayGroup.add(this.previewStepInst);
      const n = new h.Matrix4().makeRotationX(-Math.PI / 2);
      for (let r = 0; r < s; r++) {
        const l = t[r];
        n.setPosition(l.x, 0.05, l.y), this.previewStepInst.setMatrixAt(r, n);
      }
      this.previewStepInst.count = s, this.previewStepInst.visible = !0, this.previewStepInst.instanceMatrix.needsUpdate = !0, this.pathMarkers.push(this.previewStepInst);
    } else this.previewStepInst && (this.previewStepInst.count = 0, this.previewStepInst.visible = !1);
    if (!this.previewDestMesh) {
      const a = ee("target", 15851444, 0.36, 0.75);
      a.geometry.userData.shared = !0, a.material.userData.shared = !0, a.rotation.x = -Math.PI / 2, this.previewDestMesh = a;
    }
    this.previewDestMesh.parent !== this.overlayGroup && this.overlayGroup.add(this.previewDestMesh);
    const o = t[t.length - 1];
    this.previewDestMesh.position.set(o.x, 0.05, o.y), this.previewDestMesh.visible = !0, this.pathMarkers.push(this.previewDestMesh);
  }
  handleResize() {
    this.rig.project();
    const t = Math.max(1, this.container.clientWidth), e = Math.max(1, this.container.clientHeight);
    this.renderer.setSize(t, e), this.postEnabled && (this.composer.setPixelRatio(this.renderer.getPixelRatio()), this.composer.setSize(t, e));
  }
  bindEvents() {
    const t = this.renderer.domElement;
    t.style.touchAction = "none", t.addEventListener("contextmenu", (e) => e.preventDefault()), t.addEventListener("pointerdown", (e) => {
      if (this.poke(), this.byTouch = e.pointerType === "touch", e.pointerType === "touch") {
        try {
          t.setPointerCapture(e.pointerId);
        } catch {
        }
        if (this.activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY }), this.activeTouches.size === 2) {
          this.pinchDrift = { x: 0, y: 0 }, this.pinchPanning = !1, this.pinchTwist = 0, this.pinchTwisting = !1, this.wasPinching = !0, this.dragMoved = !0;
          return;
        }
      }
      this.dragStart = { x: e.clientX, y: e.clientY }, this.dragMoved = !1, this.pressedHere = e.pointerId, e.button === 2 ? this.dragging = "rotate" : e.button === 1 || e.button === 0 && e.shiftKey ? (this.dragging = "pan", this.rig.startPan()) : this.dragging = "none";
    }), t.addEventListener("pointermove", (e) => {
      if (this.poke(), e.pointerType === "mouse" && e.buttons === 0 && (this.dragging = "none", this.pressedHere = null), e.pointerType === "touch" && this.activeTouches.has(e.pointerId)) {
        const l = [...this.activeTouches.values()];
        if (this.activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY }), this.activeTouches.size === 2) {
          const d = [...this.activeTouches.values()], c = _c([l[0], l[1]], [d[0], d[1]]);
          this.pinchPanning ? this.rig.panBy(c.dx, c.dy) : (this.pinchDrift.x += c.dx, this.pinchDrift.y += c.dy, Math.hypot(this.pinchDrift.x, this.pinchDrift.y) > 14 && (this.pinchPanning = !0, this.rig.panBy(this.pinchDrift.x, this.pinchDrift.y))), c.zoomFactor !== 1 && this.rig.zoomTimes(c.zoomFactor), this.pinchTwisting ? this.rig.targetYaw += c.rotation : (this.pinchTwist += c.rotation, Math.abs(this.pinchTwist) > Pp && (this.pinchTwisting = !0, this.rig.targetYaw += this.pinchTwist)), this.wasPinching = !0, this.dragMoved = !0;
          return;
        }
      }
      const s = e.clientX - this.dragStart.x, o = e.clientY - this.dragStart.y;
      if (Math.hypot(s, o) > 5 && (this.dragMoved = !0), this.dragging === "rotate") {
        this.rig.targetYaw -= s * 8e-3, this.dragStart = { x: e.clientX, y: e.clientY };
        return;
      }
      if (this.dragging === "pan") {
        this.rig.panBy(s, o), this.dragStart = { x: e.clientX, y: e.clientY };
        return;
      }
      const a = this.pickTile(e.clientX, e.clientY), n = this.targeting, r = a ? `${a.x},${a.y}|${this.engine.state.turn}|${this.builtDepth}|${n ? `${n.kind}:${n.range ?? 0}:${n.aoe ?? 0}` : ""}` : "";
      r !== this.lastHoverSig && (this.showHover(a), a && this.callbacks.onTileHover(a.x, a.y), this.lastHoverSig = r);
    }), t.addEventListener("pointerup", (e) => {
      if (this.poke(), e.pointerType === "touch" && (this.activeTouches.delete(e.pointerId), this.wasPinching)) {
        this.activeTouches.size === 0 && (this.wasPinching = !1), this.dragging = "none";
        return;
      }
      const s = this.dragging !== "none" && this.dragMoved, o = this.pressedHere === e.pointerId;
      if (this.pressedHere = null, this.dragging = "none", !o || s || e.pointerType === "mouse" && e.button !== 0 || e.shiftKey) return;
      const a = this.pickTile(e.clientX, e.clientY);
      a || this.callbacks.onTapNowhere?.(), a && this.callbacks.onTileClick(a.x, a.y);
    }), t.addEventListener("pointercancel", (e) => {
      this.activeTouches.delete(e.pointerId), this.activeTouches.size === 0 && (this.wasPinching = !1);
    }), t.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault(), this.rig.zoomBy(e.deltaY > 0 ? 1.1 : -1.1);
      },
      { passive: !1 }
    );
  }
  pickTile(t, e) {
    const s = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = (t - s.left) / s.width * 2 - 1, this.pointer.y = -((e - s.top) / s.height) * 2 + 1, this.raycaster.setFromCamera(this.pointer, this.rig.view);
    const o = this.raycaster.ray, a = new h.Vector3();
    if (!o.intersectPlane(this.groundPlane, a)) return null;
    const n = this.engine.getFloor(), r = Math.round(a.x), l = Math.round(a.z), d = r < 0 || l < 0 || r >= n.width || l >= n.height ? null : { x: r, y: l };
    if (this.targeting) {
      const u = this.snapAim(t, e, d);
      if (u) return u;
    }
    const c = Ip(n, o.origin, o.direction, this.engine.getVisibleEnemies(), this.wallCoords, this.wallScales);
    return c || d;
  }
  handleSimEvent(t) {
    this.poke(), this.lastEventAt = performance.now(), this.batchOpen || (this.batchOpen = !0, queueMicrotask(() => {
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
    if (!Tc(this.engine.getFloor(), t)) return;
    const e = this.blastWait(t);
    if (e > 0) {
      this.queueImpact(e + 0.01, void 0, () => this.applySimEvent(t));
      return;
    }
    switch (t.type) {
      case "floor_changed":
        this.clearKegRolls(), this.pendingImpacts.clear(), this.staggerQueue.length = 0, this.clearGroup(this.fxGroup), this.projectiles.length = this.slashes.length = this.transientFx.length = 0, this.floorSplats.clear(), this.projectilePool.clear(), this.lightPool.clear();
        for (const s of this.dyingActors)
          this.actorsGroup.remove(s.root), Mt(s.root);
        this.dyingActors.length = this.floaters.length = this.glowPulses.length = 0, this.pool.clear(), this.builtDepth = -1, this.rebuildFloor(), this.syncEntities(!0), this.rig.recenter(!0), this.arrivalFx(), this.justArrived = !0;
        break;
      case "actor_moved": {
        const s = this.actorPositions.get(t.actorId);
        s && Math.max(Math.abs(t.toX - t.fromX), Math.abs(t.toY - t.fromY)) > 2 && (this.jumpFx(t.fromX, t.fromY, !1), this.jumpFx(t.toX, t.toY, !0)), s && (s.targetX = t.toX, s.targetZ = t.toY, t.shoved && this.throwFx(t.actorId, s, t.toX, t.toY));
        break;
      }
      case "kick": {
        this.showKick(t);
        break;
      }
      case "attack": {
        this.showAttack(t);
        break;
      }
      case "damage": {
        const s = (t.source || "").toLowerCase(), o = s.includes("bleed"), a = s.includes("poison") || s.includes("toxic") || s.includes("corros") || s.includes("caustic"), n = s.includes("burn") || s.includes("fire") || s.includes("lava");
        if (o || a || n || s.includes("trap") || s.includes("fall") || s.includes("starv")) {
          const l = t.targetId === this.engine.state.hero.id || t.targetId === "hero" ? this.heroVisual : this.enemyVisuals.get(t.targetId) ?? this.allyVisuals.get(t.targetId);
          l && (l.hitFlash = 0.85), o ? (this.addFloater(`-${t.amount}`, "#ef4444", t.x, 1.05, t.y, 0.9, "bleed"), ot(this.pool, "bleed", { x: t.x, z: t.y }), (t.targetId === this.engine.state.hero.id || t.targetId === "hero") && this.triggerImpact(0.22, 0)) : a ? (this.addFloater(`-${t.amount}`, "#a3e635", t.x, 1.02, t.y, 0.9, "poison"), ot(this.pool, "poison", { x: t.x, z: t.y, intensity: 0.65 })) : n ? (this.addFloater(`-${t.amount}`, "#fb923c", t.x, 1.02, t.y, 0.9, "burn"), ot(this.pool, "fire", { x: t.x, z: t.y, intensity: 0.6 })) : (this.addFloater(`-${t.amount}`, "#f87171", t.x, 1, t.y, 1, "hurt"), this.spawnBurst(t.x, 0.45, t.y, 15680580, 6));
        }
        break;
      }
      case "heal":
        this.addFloater(`+${t.amount}`, "#86efac", t.x, 1, t.y, t.amount >= 3 ? 1 : 0.8, "heal"), ot(this.pool, "holy", { x: t.x, z: t.y, intensity: t.amount >= 3 ? 0.9 : 0.25 });
        break;
      case "death": {
        const s = this.impactDueFor(t.actorId);
        s > 0 ? this.queueImpact(s + 0.01, void 0, () => this.showDeath(t)) : this.showDeath(t);
        break;
      }
      case "projectile": {
        const s = Math.hypot(t.toX - t.fromX, t.toY - t.fromY), o = _i(bs(s, t.style), this.animSpeed, this.reduceMotion);
        if (o === 0) break;
        const a = this.engine.state.hero;
        let n = 0;
        const r = t.actorId ? this.visualFor(t.actorId) : t.fromX === a.x && t.fromY === a.y ? this.heroVisual : void 0;
        if (r && (t.toX !== t.fromX || t.toY !== t.fromY)) {
          const b = t.toX - t.fromX, v = t.toY - t.fromY, M = Math.hypot(b, v) || 1, C = r !== this.heroVisual && !this.allyVisuals.has(t.actorId ?? ""), z = t.style === "arrow" ? "draw" : C ? oo(r.kind ?? "", !0) : "flick", L = Xt[z].duration / this.animSpeed;
          z === "draw" && (n = Xt.draw.impactAt * L), r.lunge.t <= 0 && !this.reduceMotion && (r.lunge = { dx: b / M * Xt[z].reach, dz: v / M * Xt[z].reach, t: 1, style: z, speed: 1 / L }, r.missed = !1), r.aim = { yaw: Math.atan2(b, v), hold: Math.max(r.aim?.hold ?? 0, L + 0.12) };
        }
        const l = new h.Color(t.color).getHex(), d = this.projectilePool.acquire(l, t.style, Sr()), c = t.style && t.style !== "arrow" && t.style !== "bolt";
        if (!d.getObjectByName("flightRibbon")) {
          if (t.style === "arrow" || t.style === "bolt") {
            const b = this.engine.state.hero.equipment.weapon?.enchant, v = vo(b, !1, !1), M = Po(v);
            M.name = "flightRibbon", d.add(M);
          } else if (c) {
            const b = t.style === "shadow" || t.style === "corruption" ? 11032055 : l, v = Po(b, 0.58, 0.095, 0.48);
            v.name = "flightRibbon", d.add(v);
          }
        }
        const u = this.getProjectileOrigin(r, t.fromX, t.fromY, t.toX, t.toY), f = new h.Vector3(t.toX, 0.4, t.toY);
        d.position.copy(u), d.lookAt(f), this.fxGroup.add(d);
        const g = t.style === "shadow" || t.style === "corruption" ? 8141549 : l, p = c ? this.floorGlow(u.x, u.z, g, 0.65, 0.52) : void 0, y = c && this.combatFlashes ? this.lightPool.spawn(u.x, u.y + 0.15, u.z, g, 1.35, 3.2, o + 0.12) : null;
        this.projectiles.push({
          mesh: d,
          from: u,
          to: f,
          t: -n / o,
          duration: o,
          color: l,
          trailAccum: 0,
          style: t.style,
          glow: p,
          light: y
        }), d.visible = n === 0, this.lastShot = { x: t.toX, y: t.toY, at: performance.now(), lands: n + o };
        break;
      }
      case "zap_fx": {
        const s = new h.Color(t.color).getHex(), o = this.getProjectileOrigin(this.heroVisual, t.fromX, t.fromY, t.toX, t.toY), a = new h.Vector3(t.toX, 0.4, t.toY), n = Math.hypot(t.toX - t.fromX, t.toY - t.fromY), r = t.wandKind === "wand_fireblast" ? "fire" : t.wandKind === "wand_frost" ? "frost" : t.wandKind === "wand_lightning" ? "lightning" : t.wandKind === "wand_corruption" || t.wandKind === "wand_hush" ? "shadow" : "arcane", l = _i(bs(n, r), this.animSpeed, this.reduceMotion);
        if (t.wandKind === "wand_fireblast") {
          const d = Math.max(1, o.distanceTo(a)), c = new h.Mesh(
            new h.ConeGeometry(0.75, d, 10, 1, !0),
            new h.MeshBasicMaterial({ color: 16347926, transparent: !0, opacity: 0.55, side: h.DoubleSide, forceSinglePass: !0, depthWrite: !1, blending: h.AdditiveBlending })
          );
          c.position.copy(o).lerp(a, 0.5), c.lookAt(a), c.rotateX(-Math.PI / 2), c.userData.effectPath = [t.fromX, t.fromY, t.toX, t.toY], this.fxGroup.add(c), this.transientFx.push({ mesh: c, age: 0, life: 0.36, kind: "cone" }), this.queueImpact(l, void 0, () => {
            dt(this.engine.getFloor(), t.toX, t.toY) && (ot(this.pool, "fire", { x: t.toX, z: t.toY, intensity: 1.35 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.65, t.toY, 16347926, 1.8, 3.8, 0.45));
          });
        } else if (t.wandKind === "wand_frost")
          this.queueImpact(l, void 0, () => {
            if (!dt(this.engine.getFloor(), t.toX, t.toY)) return;
            const d = new h.Mesh(
              new h.CircleGeometry(0.9, 12),
              new h.MeshBasicMaterial({ color: 12248829, transparent: !0, opacity: 0.6, depthWrite: !1 })
            );
            d.rotation.x = -Math.PI / 2, d.position.set(t.toX, 0.045, t.toY), this.fxGroup.add(d), this.transientFx.push({ mesh: d, age: 0, life: 1.2, kind: "patch" }), ot(this.pool, "frost", { x: t.toX, z: t.toY, intensity: 1.6 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.55, t.toY, 3718648, 1.5, 3.4, 0.35);
          });
        else if (t.wandKind === "wand_corruption")
          this.queueImpact(l, void 0, () => {
            dt(this.engine.getFloor(), t.toX, t.toY) && (ot(this.pool, "shadow", { x: t.toX, z: t.toY, intensity: 1.6 }), this.spawnShockwaveRing(t.toX, t.toY, 11032055, 0.38), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 11032055, 1.4, 3.2, 0.35));
          });
        else if (t.wandKind === "wand_blast_wave")
          this.queueImpact(l, void 0, () => {
            dt(this.engine.getFloor(), t.toX, t.toY) && (this.spawnShockwaveRing(t.toX, t.toY, 14870768, 0.42), this.spawnBurst(t.toX, 0.35, t.toY, 13358561, 14), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 14870768, 1.6, 3.5, 0.28));
          });
        else if (t.wandKind === "wand_tides" || t.wandKind === "wand_dawn" || t.wandKind === "wand_hush") {
          const d = t.wandKind;
          this.queueImpact(l, void 0, () => {
            dt(this.engine.getFloor(), t.toX, t.toY) && (ot(this.pool, d === "wand_dawn" ? "holy" : d === "wand_tides" ? "frost" : "arcane", { x: t.toX, z: t.toY, color: s, intensity: d === "wand_hush" ? 0.7 : 1.3 }), (d === "wand_tides" || d === "wand_dawn") && this.spawnShockwaveRing(t.toX, t.toY, s, d === "wand_dawn" ? 1.1 : 0.7), d === "wand_dawn" && this.combatFlashes && this.lightPool.spawn(t.toX, 0.8, t.toY, s, 2, 4.5, 0.5));
          });
        } else if (t.wandKind === "wand_regrowth")
          this.queueImpact(l, void 0, () => {
            dt(this.engine.getFloor(), t.toX, t.toY) && (ot(this.pool, "poison", { x: t.toX, z: t.toY, color: 2278750, intensity: 1.3 }), this.spawnBurst(t.toX, 0.45, t.toY, 12513892, 10));
          });
        else if (t.wandKind === "wand_warding")
          this.queueImpact(l, void 0, () => {
            dt(this.engine.getFloor(), t.toX, t.toY) && (this.spawnShockwaveRing(t.toX, t.toY, 3003583, 0.55), ot(this.pool, "arcane", { x: t.toX, z: t.toY, color: 3003583, intensity: 1.3 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 3003583, 1.4, 3.2, 0.38));
          });
        else if (t.wandKind === "wand_disintegration") {
          const d = Math.max(0.5, o.distanceTo(a)), c = new h.Mesh(
            new h.CylinderGeometry(0.08, 0.08, d, 8),
            new h.MeshBasicMaterial({ color: 15235577, transparent: !0, opacity: 0.9, depthWrite: !1, blending: h.AdditiveBlending })
          );
          c.position.copy(o).lerp(a, 0.5), c.lookAt(a), c.rotateX(Math.PI / 2), c.userData.effectPath = [t.fromX, t.fromY, t.toX, t.toY], this.fxGroup.add(c), this.transientFx.push({ mesh: c, age: 0, life: 0.38, kind: "beam" }), this.queueImpact(l * 0.4, void 0, () => {
            dt(this.engine.getFloor(), t.toX, t.toY) && (this.spawnBurst(t.toX, 0.5, t.toY, 15235577, 14), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 15235577, 1.6, 3.5, 0.32));
          });
        } else
          this.queueImpact(l, void 0, () => {
            dt(this.engine.getFloor(), t.toX, t.toY) && (ot(this.pool, t.wandKind === "tome" ? "holy" : "arcane", { x: t.toX, z: t.toY, color: s, intensity: 1.2 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, s, 1.4, 3.2, 0.32));
          });
        break;
      }
      case "lightning_arc": {
        const s = t.points, o = new h.Color(t.color).getHex();
        for (let a = 0; a < s.length - 1; a++) {
          const n = new h.Vector3(s[a].x, 0.55, s[a].y), r = new h.Vector3(s[a + 1].x, 0.55, s[a + 1].y), l = [n], d = 5;
          for (let M = 1; M < d; M++) {
            const C = n.clone().lerp(r, M / d);
            C.x += (Math.random() - 0.5) * 0.28, C.y += (Math.random() - 0.5) * 0.2, C.z += (Math.random() - 0.5) * 0.28, l.push(C);
          }
          l.push(r);
          const c = new h.BufferGeometry().setFromPoints(l), u = new h.LineBasicMaterial({ color: o, transparent: !0, opacity: 1 }), f = new h.Line(c, u);
          f.userData.effectPath = [s[a].x, s[a].y, s[a + 1].x, s[a + 1].y], this.fxGroup.add(f), this.transientFx.push({ mesh: f, age: 0, life: 0.36, kind: "beam" });
          const g = l[Math.floor(l.length / 2)], p = g.clone().add(new h.Vector3((Math.random() - 0.5) * 0.75, (Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.75)), y = g.clone().lerp(p, 0.5).add(new h.Vector3((Math.random() - 0.5) * 0.2, 0.08, (Math.random() - 0.5) * 0.2)), b = new h.BufferGeometry().setFromPoints([g, y, p]), v = new h.Line(b, new h.LineBasicMaterial({ color: 14742270, transparent: !0, opacity: 0.85 }));
          v.userData.effectPath = [s[a].x, s[a].y, s[a + 1].x, s[a + 1].y], this.fxGroup.add(v), this.transientFx.push({ mesh: v, age: 0, life: 0.24, kind: "beam" }), ot(this.pool, "lightning", { x: s[a + 1].x, z: s[a + 1].y, intensity: 0.85 }), this.waterImpact(s[a + 1].x, s[a + 1].y, 0.6), this.combatFlashes && this.lightPool.spawn(s[a + 1].x, 0.75, s[a + 1].y, o, 1.7, 3.8, 0.22);
        }
        break;
      }
      case "enemy_alert": {
        const s = this.expectEnemy(t.enemyId);
        s && s.alertSprite && (s.alertSprite.material.map = br(t.state), s.alertSprite.material.needsUpdate = !0, s.alertSprite.visible = !0, s.alertKind = t.state, s.alertTimer = 1.6);
        break;
      }
      case "boss_awake": {
        const s = this.expectEnemy(t.enemyId);
        s && (s.rising = 0), this.spawnShockwaveRing(t.x, t.y, 16486972, 0.9), this.triggerImpact(0.5, 0.05);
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
        const s = this.reduceMotion ? 6 : t.phase === "hunt" ? 22 : 16;
        for (let o = 0; o < s; o++) {
          const a = o / s * Math.PI * 2;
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
        this.rig.sweep();
        break;
      }
      case "gear_trigger": {
        const s = new h.Color(Yn[t.theme].color).getHex();
        this.glowPulse(t.x, 0.7, t.y, s, 0.9), this.reduceMotion || this.spawnBurst(t.x, 0.5, t.y, s, 6);
        break;
      }
      case "item_upgraded": {
        const s = t.kind === "upgrade" ? 16436245 : 12616956;
        this.spawnShockwaveRing(t.x, t.y, s, 0.55), this.spawnBurst(t.x, 0.65, t.y, s, 22), this.addFloater(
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
        const s = bl(t.kind);
        this.fxGroup.add(s), this.kegRolls.push({ ...xl(t, this.animSpeed), mesh: s, key: `barrel:${t.toX},${t.toY}` }), Io(s, this.kegRolls[this.kegRolls.length - 1]);
        break;
      }
      case "level_up": {
        this.addFloater(`Level ${t.level}`, "#facc15", t.x, 1.35, t.y, 1.25, "level"), t.statsText && this.addFloater(t.statsText, "#fef08a", t.x, 1.05, t.y), this.spawnRune(t.x, t.y, 15909997, 1.25, 1.9, 0.12, [0.35, 1.25], 0.85), this.spawnRune(t.x, t.y, 16769696, 0.62, 1.6, -0.22, [0.2, 0.95], 0.7);
        const s = this.floorGlow(t.x, t.y, 16103746, 1.9, 0);
        this.transientFx.push({ mesh: s, age: 0, life: 1.8, kind: "glow", peak: 0.55, grow: [0.6, 1.15] });
        const o = new h.Group();
        o.position.set(t.x, 0, t.y), this.fxGroup.add(o), this.transientFx.push({ mesh: o, age: 0, life: 1.2, kind: "embers", color: 16103746, left: this.reduceMotion ? 10 : 34 }), this.levelGlow = 1;
        break;
      }
      case "search_pulse":
        t.found > 0 && this.addFloater(`Found ${t.found}`, "#38bdf8", t.x, 1, t.y, 1, "info");
        break;
      case "discovery": {
        t.landmark && (this.rig.noticeLandmark(t.x, t.y), this.glowPulse(t.x, 1.2, t.y, 16048824, 1.6));
        break;
      }
      case "sconce_lit": {
        const s = t.wx + (t.x - t.wx) * 0.7, o = t.wy + (t.y - t.wy) * 0.7;
        this.glowPulse(s, 1.08, o, 16757575, 1.1), ot(this.pool, "sconceSparks", { x: s, z: o });
        break;
      }
      case "door_toggled":
        this.doorSwingAnims.set(`${t.x},${t.y}`, { age: 0, duration: 0.3 / Math.min(2.5, this.animSpeed), opening: !!t.open }), this.dustPuff(t.x, t.y, 5), ot(this.pool, "doorDust", { x: t.x, z: t.y });
        break;
      case "door_battered":
        this.dustPuff(t.x, t.y, t.broken ? 9 : 5), this.spawnBurst(t.x, 0.6, t.y, 9132587, t.broken ? 20 : 6);
        break;
      case "region_fx":
        t.kind === "gate_down" ? (this.reduceMotion || this.gateFalls.set(`${t.x},${t.y}`, 0), this.dustPuff(t.x, t.y, 9), this.spawnBurst(t.x, 0.1, t.y, 16498468, 8)) : t.kind === "gate_up" ? this.dustPuff(t.x, t.y, 5) : t.kind === "gate_broken" ? (this.dustPuff(t.x, t.y, 12), this.spawnBurst(t.x, 0.6, t.y, 9741240, 22)) : t.kind === "crystal" ? this.spawnBurst(t.x, 0.5, t.y, 10873087, this.reduceMotion ? 3 : 8) : t.kind === "watcher" ? (this.spawnShockwaveRing(t.x, t.y, 16106577, 0.7), this.spawnBurst(t.x, 1.1, t.y, 16106577, 10)) : t.kind === "vent" ? this.spawnBurst(t.x, 0.3, t.y, 16747069, this.reduceMotion ? 3 : 9) : t.kind === "sweep" && !this.reduceMotion && ot(this.pool, "water", { x: t.x, y: Kt, z: t.y, dx: 0, dz: 0, color: 12902107, intensity: 0.5, scale: 0.55 });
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
        const s = /\bgold\b/i.test(t.itemName);
        t.gold && this.addFloater(`+${t.gold}`, "#f3cf74", t.x, 0.9, t.y, t.hoard ? 1.25 : 0.85), t.hoard && (this.spawnShockwaveRing(t.x, t.y, 15978356, 0.6), ot(this.pool, "pickupGlint", { x: t.x, z: t.y, color: 16771496, intensity: 2 }));
        const o = t.rarity ?? 0, a = [15129803, 6280074, 6990335, 12946687, 16105546, 16743001][Math.min(5, o)], n = s ? 15978356 : a;
        ot(this.pool, "pickupGlint", { x: t.x, z: t.y, color: n, intensity: s ? 1.2 : 0.8 + Math.max(0, o - 1) * 0.3 }), this.glowPulse(t.x, 0.3, t.y, n, 0.35 + Math.max(0, o - 1) * 0.12), o >= 2 && !s && (o >= 4 && this.spawnShockwaveRing(t.x, t.y, n, 0.5), this.addFloater(["", "", "Rare!", "Epic!", "Legendary!", "Mythic!"][o], `#${n.toString(16).padStart(6, "0")}`, t.x, 1.1, t.y, o >= 4 ? 1.1 : 0.9));
        break;
      }
      case "trap_triggered": {
        const o = { poison_dart: 8037194, fire: 15764028, alarm: 15123306, chilling: 10473702, toxic_vent: 7049018, gripping: 9141082 }[t.kind] ?? 13358561;
        this.spawnShockwaveRing(t.x, t.y, o, 0.35), this.dustPuff(t.x, t.y, 6), t.kind === "fire" ? ot(this.pool, "trapFlames", { x: t.x, z: t.y, color: o }) : t.kind === "toxic_vent" ? ot(this.pool, "trapFumes", { x: t.x, z: t.y, color: o }) : t.kind === "chilling" ? ot(this.pool, "trapChill", { x: t.x, z: t.y, color: o }) : t.kind === "alarm" ? this.glowPulse(t.x, 0.6, t.y, o, 0.7) : ot(this.pool, "trapSparks", { x: t.x, z: t.y, color: o }), this.triggerImpact(0.18, 0);
        break;
      }
      case "status_applied": {
        const s = z0(t.kind);
        if (!s) break;
        if (!this.floaters.some((a) => a.text === s.text && a.age < 0.6 && Math.abs(a.worldX - t.x) < 0.5 && Math.abs(a.worldZ - t.y) < 0.5) && (this.addFloater(s.text, s.color, t.x, 1.25, t.y, 0.72), !this.reduceMotion)) {
          const a = new h.Color(s.color).getHex(), n = this.particleQuality === "low" ? 0.35 : 0.7;
          t.kind === "burning" ? ot(this.pool, "fire", { x: t.x, z: t.y, intensity: n }) : t.kind === "poison" || t.kind === "corrosion" ? ot(this.pool, "poison", { x: t.x, z: t.y, intensity: n }) : t.kind === "paralysis" ? ot(this.pool, "lightning", { x: t.x, z: t.y, intensity: n }) : t.kind === "slow" ? ot(this.pool, "frost", { x: t.x, z: t.y, intensity: n }) : t.kind === "shielding" || t.kind === "magic_immunity" ? ot(this.pool, "arcane", { x: t.x, z: t.y, intensity: n }) : t.kind === "invisibility" || t.kind === "terror" || t.kind === "blindness" ? ot(this.pool, "shadow", { x: t.x, z: t.y, intensity: n }) : t.kind === "healing" ? ot(this.pool, "holy", { x: t.x, z: t.y, intensity: n }) : t.kind === "bleeding" ? ot(this.pool, "bleed", { x: t.x, z: t.y, y: -0.1, color: 10369076, intensity: this.particleQuality === "low" ? 0.5 : 0.85, scale: 0.7 }) : ot(this.pool, "statusWisps", { x: t.x, z: t.y, color: a, intensity: this.particleQuality === "low" ? 0.5 : 1 });
        }
        break;
      }
      case "boss_attack": {
        const s = this.enemyVisuals.get(t.enemyId);
        s && t.pose && (s.release = { pose: t.pose, result: t.result, u: 0 }), t.result === "broken" ? (this.addFloater("Broken!", "#facc15", t.x, 1.5, t.y), this.spawnShockwaveRing(t.x, t.y, 16639626, 0.5), this.triggerImpact(0.6, 0.06)) : (t.pose === "slam" || t.pose === "swell" || t.pose === "charge") && (this.spawnShockwaveRing(t.x, t.y, 14078929, 0.7), this.triggerImpact(0.7, 0.06));
        break;
      }
      case "sconce_snuffed":
        ot(this.pool, "shadow", { x: t.x, z: t.y, intensity: 0.8 });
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
        this.syncEntities(!1), this.justArrived || this.sameView() ? this.tilesDue || (this.tilesDue = this.showFirst = !0) : this.updateTileVisibility();
        break;
    }
  }
  /** Seconds this event must wait for the rolling keg that causes it: the bang, and what it does to whoever stands there. */
  blastWait(t) {
    if (t.type !== "explosion" && t.type !== "damage" && t.type !== "death" && t.type !== "status_applied") return 0;
    let e = 0;
    for (const s of this.kegRolls)
      s.blasts.some((o) => Kn(o.x, o.y, t.x, t.y) <= 1) && (e = Math.max(e, s.duration - s.age), t.type === "explosion" && s.blasts.push({ x: t.x, y: t.y }));
    return e;
  }
  tickKegRolls(t) {
    this.kegRolls.length && (this.shadowDirty = !0, this.kegRolls = this.kegRolls.filter((e) => {
      e.age += t;
      const s = this.propMap.get(e.key)?.obj, o = e.age >= e.duration;
      return s && (s.visible = o), o ? (this.fxGroup.remove(e.mesh), Mt(e.mesh), !1) : (Io(e.mesh, e), !0);
    }));
  }
  clearKegRolls() {
    this.tickKegRolls(1 / 0);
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
      const d = this.lastShot, c = a - d.at < 40 && Math.abs(d.x - t.x) < 0.5 && Math.abs(d.y - t.y) < 0.5;
      return { start: 0, from: 0, swingDelay: o.swingDelay, impactDelay: c ? d.lands : o.impactDelay };
    }
    const n = this.attackSequence.slotFor(t, a, this.animSpeed, this.reduceMotion || this.animSpeed > 2.5), r = n.again && n.delay > 0 ? Xt[e].impactAt * 0.72 : 0, l = r * Xt[e].duration / this.animSpeed;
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
    ot(this.pool, "dust", { x: t, z: e, color: o, intensity: s / 6 });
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
        const d = new h.Vector3();
        if (l.getWorldPosition(d), Number.isFinite(d.x) && Number.isFinite(d.y) && Number.isFinite(d.z))
          return d;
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
      return D0(so(a).family, e, n);
    }
    const s = this.enemyVisuals.get(t)?.kind ?? this.engine.getFloor().enemies.find((o) => o.id === t)?.kind ?? "";
    return oo(s, e);
  }
  /**
   * How an attack event will be shown (move, timing, what was struck), so the sound layer can voice the same swing
   * at the same strike frame. Read-only; safe to call before or after the renderer handles the event.
   */
  describeAttack(t) {
    const e = this.visualFor(t.attackerId), s = this.visualFor(t.defenderId), o = this.tileOf(t.attackerId, e), a = this.tileOf(t.defenderId, s) ?? { x: t.x, z: t.y }, n = o ? Math.hypot(a.x - o.x, a.z - o.z) : 1, r = n > 1.6, l = this.moveFor(t.attackerId, r), d = this.isHeroId(t.defenderId), c = Mo(t, { move: l, ranged: r, speed: this.animSpeed, reducedMotion: this.reduceMotion, defenderIsHero: d, shielded: !1, projectileDuration: bs(n) }), u = this.attackTiming(t, l, r, c), f = !this.isHeroId(t.attackerId), g = t.attackerId === "hero" || t.attackerId === this.engine.state.hero.id, p = f ? null : g ? this.engine.state.hero.equipment.weapon ?? null : this.allyWeapons.get(t.attackerId) ?? null, y = f ? l === "bite" ? "natural" : l === "cast" ? "wand" : l === "draw" ? "bow" : l === "thrust" ? "spear" : l === "smash" ? "hammer" : "sword" : ol(p?.templateId), b = d ? void 0 : this.engine.getFloor().enemies.find((z) => z.id === t.defenderId), v = d ? t.defenderId === "hero" || t.defenderId === this.engine.state.hero.id ? this.engine.state.hero.hp : 1 : b?.hp ?? 1, M = t.hit && t.damage > 0 && v <= 0, C = p ? qn(Qn(p)) : 0;
    return {
      move: l,
      ranged: r,
      impactDelay: u.impactDelay,
      swingDelay: u.swingDelay,
      defenderMaterial: d ? "flesh" : Ms(s?.kind ?? b?.kind ?? ""),
      defenderIsHero: d,
      attackerIsEnemy: f,
      attackerKind: f ? e?.kind ?? "" : "",
      weaponCategory: y,
      upgradeLevel: p?.level ?? 0,
      rarityRank: C,
      isLegendary: C >= 4,
      enchant: p?.enchant,
      distance: n,
      killingBlow: M,
      defenderKind: d ? void 0 : s?.kind ?? b?.kind
    };
  }
  /**
   * One authoritative attack, shown as a move: the attacker turns to the target, winds up, strikes and recovers; the
   * outcome the server/engine decided (hit, crit, block, miss, dodge) appears at the strike frame, never before.
   * Presentation only: nothing here waits on or feeds back into the game.
   */
  showAttack(t) {
    const e = this.visualFor(t.attackerId), s = this.tileOf(t.attackerId, e), o = s && dt(this.engine.getFloor(), s.x, s.z) ? e : void 0, a = this.visualFor(t.defenderId), n = t.defenderId === "hero" || t.defenderId === this.engine.state.hero.id, r = this.isHeroId(t.defenderId), l = s, d = this.tileOf(t.defenderId, a) ?? { x: t.x, z: t.y };
    let c = 0, u = 0, f = 1;
    if (l) {
      const z = d.x - l.x, L = d.z - l.z;
      f = Math.hypot(z, L), f > 0.01 && (c = z / f, u = L / f);
    }
    const g = f > 1.6, p = this.moveFor(t.attackerId, g), y = Xt[p], b = n && this.engine.state.hero.shield > 0, v = Mo(t, { move: p, ranged: g, speed: this.animSpeed, reducedMotion: this.reduceMotion, defenderIsHero: r, shielded: b, projectileDuration: bs(f) }), M = v.duration, C = this.attackTiming(t, p, g, v);
    if (o) {
      if (!this.reduceMotion) {
        const z = () => {
          o.lunge = { dx: c * y.reach, dz: u * y.reach, t: 1 - C.from, style: p, speed: 1 / M }, o.missed = !t.hit, o.jarred = !1;
        };
        C.start > 0 ? this.queueImpact(C.start, t.attackerId, z) : z();
      }
      if (o.aim = { yaw: Math.atan2(c, u), hold: C.start + M + 0.12 }, !g && !this.reduceMotion) {
        const L = t.attackerId === "hero" || t.attackerId === this.engine.state.hero.id ? this.engine.state.hero.equipment.weapon?.enchant : this.allyWeapons.get(t.attackerId)?.enchant;
        this.queueImpact(C.swingDelay, t.attackerId, () => {
          dt(this.engine.getFloor(), Math.round(o.root.position.x), Math.round(o.root.position.z)) && this.spawnTrail(o, c, u, p, v.outcome, r, L);
        });
      }
      if (o !== this.heroVisual && !this.allyVisuals.has(t.attackerId) && n && t.hit && t.damage > 0) {
        const z = o.root.position.x, L = o.root.position.z;
        this.queueImpact(C.impactDelay, void 0, () => {
          dt(this.engine.getFloor(), Math.round(z), Math.round(L)) && this.spawnShockwaveRing(z, L, 12080172, 0.3);
        });
      }
    }
    this.queueImpact(C.impactDelay, t.defenderId, () => this.showImpact(t, o, a, c, u, p, v.outcome, g, n));
  }
  /** A kick: the leg goes out, and what it hits jolts as the boot lands. Where that sends it is throwFx. */
  showKick(t) {
    const e = this.visualFor(t.actorId), s = Math.hypot(t.dx, t.dy) || 1, o = t.dx / s, a = t.dy / s, { duration: n, impactAt: r, reach: l } = Xt.kick, d = n / Math.max(0.5, this.animSpeed);
    if (e && (this.reduceMotion || (e.lunge = { dx: o * l, dz: a * l, t: 1, style: "kick", speed: 1 / d }), e.missed = !1, e.jarred = !1, e.aim = { yaw: Math.atan2(o, a), hold: d + 0.12 }), !t.targetId) return;
    const c = this.visualFor(t.targetId);
    this.queueImpact(this.reduceMotion ? 0 : d * r, t.targetId, () => {
      c && (c.hitFlash = 0.7, !this.reduceMotion && (c.flinch = { dx: o * 0.1, dz: a * 0.1, t: 1, speed: 4, stagger: 1.2 }, this.dustPuff(c.root.position.x, c.root.position.z, 5)));
    });
  }
  /** Something kicked or shoved leaves the ground when the boot reaches it, and raises dust where it comes down. */
  throwFx(t, e, s, o) {
    const a = Math.max(0.5, this.animSpeed);
    R0(e, s, o, this.reduceMotion ? 0 : Xt.kick.duration * Xt.kick.impactAt);
    const n = ((e.thrown?.fly ?? 0) - (e.thrown?.age ?? 0)) / a;
    this.queueImpact(n, t, () => {
      !this.reduceMotion && dt(this.engine.getFloor(), s, o) && this.dustPuff(s, o, 7);
    });
  }
  showImpact(t, e, s, o, a, n, r, l, d) {
    if (!dt(this.engine.getFloor(), t.x, t.y)) return;
    const c = e ? this.tileOf(t.attackerId, e) : null;
    (!c || !dt(this.engine.getFloor(), c.x, c.z)) && (e = void 0, o = 0, a = 0), r !== "miss" && r !== "dodge" && this.waterImpact(t.x, t.y, r === "crit" ? 0.8 : r === "block" ? 0.35 : 0.5, o, a);
    const u = this.isHeroId(t.defenderId), g = t.attackerId === "hero" || t.attackerId === this.engine.state.hero.id ? this.engine.state.hero.equipment.weapon?.enchant : this.allyWeapons.get(t.attackerId)?.enchant, p = Mu(r), y = t.x - o * 0.28, b = t.y - a * 0.28;
    s && (!s.aim || s.aim.hold <= 0) && (s.aim = { yaw: Math.atan2(-o, -a), hold: 0.45 });
    const v = u ? "" : s?.kind ?? this.engine.getFloor().enemies.find((z) => z.id === t.defenderId)?.kind ?? "", M = u ? "flesh" : Ms(v), C = d ? this.engine.state.hero.maxHp : this.engine.getFloor().enemies.find((z) => z.id === t.defenderId)?.maxHp ?? 0;
    if (s && !u && !this.reduceMotion) {
      const z = r === "dodge" ? "miss" : r === "parry" ? "block" : r;
      s.react = { kind: z, t: 1, side: (Math.round(t.x * 3 + t.y) + t.defenderId.length) % 2 ? 1 : -1 };
    }
    if (e && !l && r === "block" && (e.jarred = !0), r === "hit" || r === "crit") {
      if (s) {
        s.hitFlash = 1;
        const w = xu(t.damage, C, n, M, r === "crit"), x = M === "stone" || M === "metal" ? 0.55 : 1;
        s.flinch = { dx: o * w, dz: a * w, t: 1, speed: r === "crit" ? 2.4 : 4.6, stagger: (r === "crit" ? 1.45 : 1) * x }, s.lastHit = { x: o, z: a };
      }
      const z = ao(M), L = Math.round(z.count * (r === "crit" ? 1.6 : 1));
      if (this.combatParticles && z.shape === "spark") ot(this.pool, "impactSparks", { x: y, z: b, dx: o, dz: a, color: z.color, intensity: L / 8 * this.combatParticleIntensity });
      else if (this.combatParticles && z.shape === "wisp") ot(this.pool, "impactWisps", { x: t.x, z: t.y, color: z.color, intensity: L / 6 * this.combatParticleIntensity });
      else if (this.combatParticles && z.shape !== "spark" && z.shape !== "wisp") {
        const w = z.surface === "stone" ? "stoneImpact" : z.surface === "wood" ? "woodImpact" : z.surface === "crystal" ? "crystalImpact" : "impact";
        ot(this.pool, w, { x: y, z: b, dx: o, dz: a, color: z.color, intensity: L / 8 * this.combatParticleIntensity });
      }
      if (this.combatParticles && !l && g) {
        const w = g === "blazing" ? "fire" : g === "chilling" ? "frost" : g === "shocking" ? "lightning" : g === "venomous" ? "poison" : g === "vampiric" ? "bleed" : g === "lucky" ? "holy" : null;
        w && ot(this.pool, w, { x: y, z: b, dx: o, dz: a, intensity: 0.75 * this.combatParticleIntensity });
      }
      if ((z.shape === "blood" || z.shape === "splash") && this.spawnFloorSplat(t.x + o * 0.25, t.y + a * 0.25, z.shape === "splash" ? 4153130 : d ? 8001046 : 6231060), r === "crit") {
        this.combatParticles && ot(this.pool, "critical", { x: y, y: 0.1, z: b, dx: o, dz: a, intensity: 0.55 * this.combatParticleIntensity }), this.spawnShockwaveRing(t.x, t.y, 16638023, 0.34), this.combatFlashes && this.lightPool.spawn(t.x, 0.65, t.y, 16638023, 1.5, 3.2, 0.24);
        const w = $s({ hit: !0, crit: !0, damage: t.damage, maxHp: C, defenderIsHero: d, speed: this.animSpeed, reducedMotion: this.reduceMotion });
        this.triggerImpact(0.5, w);
      } else if (d) {
        const w = $s({ hit: !0, crit: !1, damage: t.damage, maxHp: C, defenderIsHero: !0, speed: this.animSpeed, reducedMotion: this.reduceMotion });
        this.triggerImpact(0.3, w);
      } else if (t.surprise) {
        const w = $s({ hit: !0, crit: !1, damage: t.damage, maxHp: C, surprise: !0, speed: this.animSpeed, reducedMotion: this.reduceMotion });
        this.triggerImpact(0.36, w);
      }
    } else if (r === "block")
      s && (s.blockT = 1, s.flinch = { dx: o * 0.06, dz: a * 0.06, t: 1, speed: 6 }), this.combatParticles && ot(this.pool, "block", { x: y, y: 0.08, z: b, dx: -o, dz: -a, intensity: this.combatParticleIntensity }), this.combatFlashes && d && this.engine.state.hero.shield > 0 && (this.shieldFlare = 1);
    else {
      const z = (t.defenderId.length + Math.round(t.x * 3 + t.y)) % 2 ? 1 : -1;
      s && r === "dodge" ? s.dodge = { px: -a * z, pz: o * z, t: 1 } : s && p.defenderTilt === 0 && (s.dodge = { px: -a * z * 0.5, pz: o * z * 0.5, t: 1 }), this.combatParticles && this.dustPuff(t.x - a * z * 0.2, t.y + o * z * 0.2, 5 * this.combatParticleIntensity);
    }
    if (r === "dodge") this.addFloater("Dodged", "#9cc9e0", t.x, 0.95, t.y, 0.95, "miss");
    else if (r === "miss") this.addFloater("Miss", "#8f949c", t.x, 0.9, t.y, 0.85, "miss");
    else if (r === "block" && t.damage <= 0) this.addFloater(u ? "Blocked" : "No harm", u ? "#9cc9e0" : "#a8a29e", t.x, 0.95, t.y, 0.9, "block");
    else {
      const z = d ? this.engine.state.hero.maxHp : this.engine.getFloor()?.enemies.find((R) => R.id === t.defenderId)?.maxHp ?? 0, L = z > 0 ? Math.min(1, t.damage / z) : 0, w = (t.crit ? 1.45 : t.surprise ? 1.3 : 1) * (1 + L * 0.6);
      if (t.graze) {
        this.addFloater(`Graze ${t.damage}`, u ? "#d39a8f" : "#c9c2b4", t.x, 0.92, t.y, 0.82);
        return;
      }
      const x = t.crit ? `Crit ${t.damage}!` : t.surprise ? `${t.damage}!` : `${t.damage}`, m = n === "cast" || l && n === "flick", k = u ? "#f87171" : t.crit ? "#fde047" : m ? "#c4b5fd" : t.surprise ? "#facc15" : "#f5efe6", I = t.crit ? "crit" : u ? "hurt" : m ? "magic" : "hit";
      this.addFloater(x, k, t.x, 0.95, t.y, w, I);
    }
  }
  /** A restrained weapon trail per move: a flat sweep for swords, a vertical arc for smashes, a streak for stabs. */
  spawnTrail(t, e, s, o, a, n, r) {
    if (o === "draw" || o === "flick" || o === "cast") return;
    const l = a === "crit", d = vo(r, l, n), c = a === "miss" || a === "dodge" ? 0.28 : l ? 0.72 : 0.5, u = t.root.position.x, f = t.root.position.z;
    let g;
    if (o === "arc" || o === "lunge")
      g = co(d), g.position.set(u + e * 0.44, 0.55, f + s * 0.44), g.rotation.z = -Math.atan2(s, e);
    else if (o === "smash")
      g = co(d), g.rotation.order = "YXZ", g.rotation.set(0, Math.atan2(-s, e), 0), g.position.set(u + e * 0.18, 0.5, f + s * 0.18);
    else if (o === "bite") {
      g = new h.Mesh(
        new h.PlaneGeometry(0.42, 0.035),
        new h.MeshBasicMaterial({ color: d, transparent: !0, opacity: c, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0 })
      );
      for (const b of [-0.09, 0.09]) {
        const v = new h.Mesh(g.geometry.clone(), g.material.clone());
        v.position.set(0, b, 0), g.add(v);
      }
      g.rotation.order = "YXZ", g.rotation.set(-Math.PI / 2 + 0.5, Math.atan2(e, s) + Math.PI / 2, 0), g.position.set(u + e * 0.62, 0.42, f + s * 0.62);
    } else
      g = new h.Mesh(
        new h.PlaneGeometry(0.62, 0.05),
        new h.MeshBasicMaterial({ color: d, transparent: !0, opacity: c, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0 })
      ), g.rotation.order = "YXZ", g.rotation.set(-Math.PI / 2, Math.atan2(e, s) + Math.PI / 2, 0), g.position.set(u + e * 0.6, 0.55, f + s * 0.6);
    g.material.opacity = c, this.fxGroup.add(g);
    const p = g.rotation.z, y = o === "arc" || o === "lunge" ? -0.65 : o === "smash" ? 0.35 : 0;
    this.slashes.push({ mesh: g, age: 0, duration: (o === "smash" ? 0.26 : 0.2) / Math.min(2.5, this.animSpeed), alpha: c, sweepBaseZ: p, sweepZ: y });
  }
  /** A death that matches the body: fall away from the killing blow, slump, crumble or fade. */
  showDeath(t) {
    if (!dt(this.engine.getFloor(), t.x, t.y)) return;
    if (this.waterImpact(t.x, t.y, t.isBoss ? 1.4 : 0.95), t.isHero) {
      this.combatParticles && ot(this.pool, "heroDeath", { x: t.x, z: t.y, intensity: this.combatParticleIntensity }), this.triggerImpact(0.75, 0.075);
      return;
    }
    const e = this.enemyVisuals.get(t.actorId), s = e?.kind ?? this.engine.getFloor().enemies.find((l) => l.id === t.actorId)?.kind ?? "", o = G0(s), a = o.style, n = ao(Ms(s));
    let r = e?.lastHit;
    if (!r) {
      const l = this.heroVisual.root.position, d = t.x - l.x, c = t.y - l.z, u = Math.hypot(d, c) || 1;
      r = { x: d / u, z: c / u };
    }
    if (this.combatParticles)
      if (o.particleKind === "bone_scatter") {
        ot(this.pool, "deathCrumble", { x: t.x, z: t.y, color: 15197668, intensity: (t.isBoss ? 1.8 : 1.1) * this.combatParticleIntensity });
        for (let l = 0; l < 8; l++) {
          const d = l / 8 * Math.PI * 2 + Math.random() * 0.4, c = 1.2 + Math.random() * 1.4;
          this.pool.emit(t.x, 0.38, t.y, Math.cos(d) * c, 1.4 + Math.random() * 1.1, Math.sin(d) * c, l % 2 === 0 ? 15197668 : 14078929, 0.055, 0.52, 9.2, { shape: "chip" });
        }
        this.dustPuff(t.x, t.y, 6 * this.combatParticleIntensity);
      } else if (o.particleKind === "spark_short") {
        ot(this.pool, "deathCrumble", { x: t.x, z: t.y, color: 6583435, intensity: this.combatParticleIntensity });
        for (let l = 0; l < 10; l++) {
          const d = Math.random() * Math.PI * 2, c = 1.6 + Math.random() * 1.8;
          this.pool.emit(t.x, 0.45, t.y, Math.cos(d) * c, 1.2 + Math.random() * 1.4, Math.sin(d) * c, l % 2 === 0 ? 16707722 : 3718648, 0.05, 0.32, 4.5, { shape: "spark" });
        }
      } else if (o.particleKind === "shadow_wisp") {
        ot(this.pool, "deathDissolve", { x: t.x, z: t.y, color: 4988309, intensity: (t.isBoss ? 22 / 12 : 1) * this.combatParticleIntensity });
        for (let l = 0; l < 8; l++) {
          const d = l / 8 * Math.PI * 2;
          this.pool.emit(t.x + Math.cos(d) * 0.16, 0.25 + Math.random() * 0.35, t.y + Math.sin(d) * 0.16, Math.cos(d) * 0.22, 0.8 + Math.random() * 0.6, Math.sin(d) * 0.22, l % 2 === 0 ? 7153881 : 1973067, 0.11, 0.75, -0.6, { shape: "soft", sizeCurve: "expand", turbulence: 0.3, opacity: 0.65 });
        }
      } else a === "dissolve" ? ot(this.pool, "deathDissolve", { x: t.x, z: t.y, color: n.color, intensity: (t.isBoss ? 22 / 12 : 1) * this.combatParticleIntensity }) : a === "crumble" ? (ot(this.pool, "deathCrumble", { x: t.x, z: t.y, color: n.color, intensity: (t.isBoss ? 1.8 : 1) * this.combatParticleIntensity }), this.dustPuff(t.x, t.y, 8 * this.combatParticleIntensity)) : a === "collapse" ? ot(this.pool, "deathCollapse", { x: t.x, z: t.y, color: n.color, intensity: this.combatParticleIntensity }) : a === "topple" && ot(this.pool, "deathFall", { x: t.x, z: t.y, dx: r.x, dz: r.z, color: n.color, intensity: (t.isBoss ? 2 : 1) * this.combatParticleIntensity });
    if (t.isBoss && this.spawnShockwaveRing(t.x, t.y, 12747834, 0.6), e) {
      this.enemyVisuals.delete(t.actorId), this.actorPositions.delete(t.actorId);
      const l = Hu({ ...e, kind: s }, r, !!t.isBoss);
      this.dyingActors.push({ root: e.root, fall: l, age: 0, duration: l.duration / Math.min(2.5, this.animSpeed), dust: a !== "dissolve" });
    }
    this.triggerImpact(t.isBoss ? 0.9 : 0.3, t.isBoss ? 0.09 : 0.045);
  }
  /** The light and glints of a chest giving up its loot: brief, so an emptied chest is left dark. */
  chestGlintBurst(t, e) {
    this.glowPulse(t, 0.42, e, 15843965, 0.75), ot(this.pool, "chestGlint", { x: t, z: e });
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
    this.endGesture(o), s?.toX !== void 0 && s.toY !== void 0 && (s.toX !== s.x || s.toY !== s.y) && (o.aim = { yaw: Math.atan2(s.toX - s.x, s.toY - s.y), hold: Bi[e] });
    const a = Pu(e, s?.color);
    a && o.body.add(a), o.gesture = { kind: e, t: 0, prop: a ?? void 0 };
  }
  endGesture(t) {
    t.gesture?.prop?.removeFromParent(), t.gesture = void 0;
  }
  /** One end of a teleport, kept inside its own tile. */
  jumpFx(t, e, s) {
    dt(this.engine.getFloor(), t, e) && (s && (this.onWater(t, e) ? this.waterImpact(t, e, 0.8) : this.ripple(t, e, 0.42, 0.05)), ot(this.pool, "arcane", { x: t, z: e, intensity: s ? 0.9 : 0.45, scale: s ? 0.7 : 0.45 }));
  }
  addFloater(t, e, s, o, a, n = 1, r = "info") {
    const l = this.floaters.filter((g) => g.age < 0.5 && Math.abs(g.worldX - s) < 0.5 && Math.abs(g.worldZ - a) < 0.5), d = l.length, c = t.length > 4 || l.some((g) => g.text.length > 4), u = d === 0 || c ? 0 : (d % 2 ? 1 : -1) * Math.ceil(d / 2) * 18, f = c ? Math.min(d, 4) * 22 : 0;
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
      lift: f,
      kind: r
    });
  }
  spawnFloorSplat(t, e, s) {
    this.onWater(t, e) || this.floorSplats.add(t, e, s);
  }
  setHeroCloak(t) {
    this.heroCloak = t;
  }
  concludeMood(t) {
    this.mood = t, this.moodIn = t && this.reduceMotion ? 1 : 0;
  }
  applyMood(t) {
    if (!this.mood) return;
    const e = lt.MOODS[this.mood];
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
      t.remove(e), Mt(e);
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
    const e = Uh(t, this.engine.state);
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
    this.rememberTerrain(), this.builtDepth = t.depth, this.builtFloorSeed = t.seed, this.visualFloor = { depth: t.depth, seed: t.seed, width: t.width, height: t.height }, e || (this.resetProps(), this.knownDepth = -1, this.scorchTiles.clear());
    const o = Es[t.region];
    this.builtRegion !== t.region && (this.textures.dispose(), this.staticFloorGeos?.dispose(), this.staticFloorGeos = null, this.textures = Eo(t.region), this.builtRegion = t.region);
    const a = t.depth >= 18 ? Math.min(1, (t.depth - 17) / 8) : 0, n = new h.Color(o.bgHex), r = new h.Color(o.fogHex);
    if (a > 0) {
      const T = new h.Color(2494476);
      n.lerp(T, a * 0.35), r.lerp(T, a * 0.4);
    }
    this.scene.background = n, this.scene.fog = new h.Fog(r.getHex(), 38, 62), this.hemiLight.color.setHex(o.ambientSky), this.hemiLight.groundColor.setHex(o.ambientGround), a > 0 && this.hemiLight.groundColor.lerp(new h.Color(5382676), a * 0.35), this.dirLight.color.setHex(o.dirHex), this.rimLight.color.setHex(Di[t.region].rim), this.stain = Mh(t), this.clearGroup(this.worldGroup), this.torchLights = [], this.wallCoords = [], this.floorCoords = [], this.waterCoords = [], this.wadingPropCoords = [], this.inPool = new Uint8Array(t.tiles.length), this.waterDepthSeen = new Float32Array(0), this.waterTileMemory = new Uint8Array(t.tiles.length), this.visualTopology = new Uint8Array(t.tiles.length), this.visualTileTypes = new Uint8Array(t.tiles.length);
    const l = s ?? (this.soloTerrainMemory && this.visualViewerId === this.engine.state.hero.id ? this.terrainMemory.get(t.depth) : void 0), d = l && l.seed === t.seed && l.width === t.width && l.height === t.height ? l : void 0;
    if (d)
      for (let T = 0; T < t.tiles.length; T++) {
        const G = t.tiles[T].explored ? d.types[T] : 0;
        if (!G) continue;
        const F = G - 1;
        this.visualTileTypes[T] = G, this.visualTopology[T] = dn(F) ? 3 : Zs(F) ? 2 : 1, this.waterTileMemory[T] = F === D.Water ? 2 : 1;
      }
    this.lavaCoords = [], this.glowFeatureCoords = [], this.builtTerrainMask = new Uint8Array(t.tiles.length);
    for (let T = 0; T < t.height; T++)
      for (let G = 0; G < t.width; G++) {
        const F = T * t.width + G, E = t.tiles[F].type;
        (E === D.Crystal || E === D.PylonActive || E === D.PylonInactive) && this.glowFeatureCoords.push({ x: G, y: T, idx: F });
        const _ = as(E) | as((this.visualTileTypes[F] || 0) - 1);
        if (this.builtTerrainMask[F] = _, _ & 1) {
          const N = (G * 2654435761 ^ T * 40503 ^ t.depth * 97) >>> 0;
          this.wallCoords.push({ x: G, y: T, idx: F, h: 1.12 * (0.965 + (N >>> 3) % 9 * 9e-3), tint: 0.9 + (N >>> 7) % 8 * 0.018, crumb: !1, cw: 1.05, cd: 1.05, cox: 0, coz: 0 });
        }
        _ & 2 ? this.waterCoords.push({ x: G, y: T, idx: F }) : $o((N, Y) => t.tiles[Y * t.width + N]?.type ?? -1, G, T) && this.wadingPropCoords.push({ x: G, y: T, idx: F }), _ & 4 && this.lavaCoords.push({ x: G, y: T, idx: F }), _ & 8 && this.floorCoords.push({ x: G, y: T, idx: F });
      }
    this.wallScales = new Float32Array(this.wallCoords.length).fill(1), this.wallCutawayKey = "", this.wallCutawaySettled = !1, this.ambientMotes.length > 0 && (this.emberHex = o.torchHex);
    const c = Di[t.region];
    this.memoryLift = c.memoryLift ?? 1, this.hemiLight.intensity = c.hemi ?? 0.92, this.hemiBase.sky.copy(this.hemiLight.color), this.hemiBase.ground.copy(this.hemiLight.groundColor), this.hemiBase.intensity = this.hemiLight.intensity;
    const f = (this.staticFloorGeos ?? (this.staticFloorGeos = We())).wall, g = new h.MeshStandardMaterial({
      map: this.textures.wall,
      normalMap: this.textures.wallNormal,
      normalScale: new h.Vector2(0.95, 0.95),
      roughnessMap: this.textures.wallRoughness,
      roughness: c.wallRough,
      metalness: c.wallMetal
    });
    this.veinMats = [], this.seamPulse = null, c.wallVeins && this.textures.veins && (this.seamPulse = Na(g, this.textures.veins));
    const p = [
      g,
      // Recessed cut-stone cap darker than walkable floors so room boundaries and wall height pop cleanly.
      // Share wallRoughness so wall sides, caps, coping, and pilasters compile to one instanced PBR program.
      new h.MeshStandardMaterial({
        map: this.textures.wallTop,
        normalMap: this.textures.wallNormal,
        normalScale: new h.Vector2(0.5, 0.5),
        roughnessMap: this.textures.wallRoughness,
        color: c.capColor,
        roughness: c.capMetal > 0 ? 0.48 : 0.96,
        metalness: c.capMetal
      })
    ];
    this.wallInst = new Ct(f, p, Math.max(1, this.wallCoords.length)), this.wallInst.castShadow = !0, this.wallInst.receiveShadow = !0, this.wallInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallInst), this.wallPillarCoords = [], this.wallNicheCoords = [];
    const y = (T, G) => {
      if (T < 0 || G < 0 || T >= t.width || G >= t.height) return !0;
      const F = t.tiles[G * t.width + T].type;
      return F === D.Wall || F === D.DoorSecret;
    }, b = (T, G) => {
      if (T < 0 || G < 0 || T >= t.width || G >= t.height) return !1;
      const F = t.tiles[G * t.width + T].type;
      return F === D.DoorClosed || F === D.DoorOpen || F === D.DoorLocked;
    }, v = (T, G) => {
      if (T < 0 || G < 0 || T >= t.width || G >= t.height) return !1;
      const F = t.tiles[G * t.width + T].type;
      return F !== D.Wall && F !== D.DoorSecret && F !== D.Void && F !== D.Chasm;
    };
    for (const T of this.wallCoords) {
      const { x: G, y: F, idx: E } = T, _ = y(G, F - 1), N = y(G, F + 1), Y = y(G + 1, F), q = y(G - 1, F), ft = (_ ? 1 : 0) + (N ? 1 : 0) + (Y ? 1 : 0) + (q ? 1 : 0), Tt = b(G, F - 1) || b(G, F + 1) || b(G + 1, F) || b(G - 1, F), j = ft === 2 && !(_ && N || Y && q), Q = ft <= 1, rt = ft === 3;
      {
        const Pt = (Ke) => Ke ? 0.5 : 0.525, Rt = Pt(q), Ie = Pt(Y), Vt = Pt(_), Ge = Pt(N);
        T.cw = Rt + Ie, T.cd = Vt + Ge, T.cox = (Ie - Rt) / 2, T.coz = (Ge - Vt) / 2;
      }
      {
        const Pt = (G * 19349663 ^ F * 83492791 ^ t.depth * 31) >>> 0;
        ft === 2 && !j && !Tt && Pt % 9 === 0 && (T.crumb = !0, T.h = 1.12 * (0.8 + (Pt >>> 5) % 4 * 0.035)), [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([Ie, Vt]) => {
          const Ge = G + Ie, Ke = F + Vt;
          return Ge >= 0 && Ke >= 0 && Ge < t.width && Ke < t.height && je(t.tiles[Ke * t.width + Ge].type) === D.Water;
        }) && (T.tint *= 0.84);
      }
      const gt = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].some(([Pt, Rt]) => v(G + Pt, F + Rt));
      (j || Q || rt || Tt) && gt ? this.wallPillarCoords.push({ x: G, y: F, wx: G, wz: F, idx: E, top: T.h }) : ft === 2 && ((G * 73856093 ^ F * 19349663 ^ t.depth * 2654435761) >>> 0) % 7 === 0 && (Y && q && v(G, F + 1) ? this.wallNicheCoords.push({ x: G, y: F, wx: G, wz: F + 0.48, idx: E, rotY: 0 }) : Y && q && v(G, F - 1) ? this.wallNicheCoords.push({ x: G, y: F, wx: G, wz: F - 0.48, idx: E, rotY: Math.PI }) : _ && N && v(G + 1, F) ? this.wallNicheCoords.push({ x: G, y: F, wx: G + 0.48, wz: F, idx: E, rotY: Math.PI / 2 }) : _ && N && v(G - 1, F) && this.wallNicheCoords.push({ x: G, y: F, wx: G - 0.48, wz: F, idx: E, rotY: -Math.PI / 2 }));
    }
    const M = new h.MeshStandardMaterial({
      map: this.textures.wallTop,
      normalMap: this.textures.wallNormal,
      normalScale: new h.Vector2(0.55, 0.55),
      roughnessMap: this.textures.wallRoughness,
      color: c.capMetal > 0 ? c.capColor : 10134688,
      roughness: c.capMetal > 0 ? 0.5 : 0.95,
      metalness: c.capMetal
    });
    {
      const T = (this.staticFloorGeos ?? (this.staticFloorGeos = We())).wallCap, G = new h.MeshStandardMaterial({
        map: this.textures.wallTop,
        normalMap: this.textures.wallNormal,
        normalScale: new h.Vector2(0.7, 0.7),
        roughnessMap: this.textures.wallRoughness,
        color: c.capMetal > 0 ? c.capColor : 9410194,
        roughness: c.capMetal > 0 ? 0.5 : 0.98,
        metalness: c.capMetal
      });
      this.wallCapInst = new Ct(T, G, Math.max(1, this.wallCoords.length)), this.wallCapInst.castShadow = !1, this.wallCapInst.receiveShadow = !0, this.wallCapInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallCapInst);
    }
    if (this.wallPillarCoords.length > 0) {
      const T = this.staticFloorGeos ?? (this.staticFloorGeos = We());
      this.wallPillarInst = new Ct(T.pillar, M, this.wallPillarCoords.length), this.wallPillarInst.castShadow = !0, this.wallPillarInst.receiveShadow = !0, this.wallPillarInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallPillarInst), this.wallPillarCapInst = new Ct(T.pillarCap, M, this.wallPillarCoords.length), this.wallPillarCapInst.castShadow = !1, this.wallPillarCapInst.receiveShadow = !0, this.wallPillarCapInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallPillarCapInst);
    } else
      this.wallPillarInst = null, this.wallPillarCapInst = null;
    if (this.wallNicheCoords.length > 0) {
      const T = (this.staticFloorGeos ?? (this.staticFloorGeos = We())).niche, G = new h.MeshStandardMaterial({ vertexColors: !0, roughness: 0.94, metalness: 0.03 });
      this.wallNicheInst = new Ct(T, G, this.wallNicheCoords.length), this.wallNicheInst.receiveShadow = !0, this.wallNicheInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallNicheInst);
    } else
      this.wallNicheInst = null;
    const C = (this.staticFloorGeos ?? (this.staticFloorGeos = We())).beveledFloor, z = this.textures.floorVariants.length;
    this.floorBuckets = Array.from({ length: z }, () => []);
    for (const T of this.floorCoords) {
      const G = (T.x * 73856093 ^ T.y * 19349663 ^ t.depth * 83492791) >>> 0, F = G % z, E = (G >>> 4 & 3) * (Math.PI / 2), _ = 0.93 + (G >>> 8 & 15) / 15 * 0.14;
      this.floorBuckets[F].push({ ...T, rot: E, tint: _ });
    }
    this.floorInsts = [], this.tileLight?.texture.dispose(), this.wallOcclusion?.texture.dispose(), this.wallOcclusion = bc(t.width, t.height), this.wallOcclusionUniforms.uWallOcclusion.value = this.wallOcclusion.texture, this.tileLight = xh(t.width, t.height), this.vision?.texture.dispose(), this.vision = Jh(t.width, t.height), this.visionInstant = !0, this.lightOcclusion.setVision(this.vision.texture, sc(this.memoryLift), this.scene.background instanceof h.Color ? this.scene.background : void 0), this.tileLightUniforms.uTileLight.value = this.tileLight.texture, this.tileLightUniforms.uTileSize.value.set(t.width, t.height);
    for (let T = 0; T < z; T++) {
      const G = this.floorBuckets[T];
      if (G.length === 0) continue;
      const F = new h.MeshStandardMaterial({
        map: this.textures.floorVariants[T],
        normalMap: this.textures.floorNormalVariants[this.textureDetail === "detailed" ? T : 0],
        normalScale: new h.Vector2(0.75, 0.75),
        roughnessMap: this.textures.floorRoughnessVariants[this.textureDetail === "detailed" ? T : 0],
        roughness: c.floorRough,
        metalness: Math.min(0.1, c.floorMetal),
        // only some flagstones carry the glowing veins, so a whole floor doesn't read as one repeated texture
        ...c.floorVeins && this.textures.veins && T % 3 === 0 ? { emissiveMap: this.textures.veins, emissive: new h.Color(16777215), emissiveIntensity: 0.75 } : {}
      });
      c.floorVeins && this.textures.veins && T % 3 === 0 && this.veinMats.push(F), Js(F, this.tileLightUniforms, this.wallOcclusionUniforms), this.waterCoords.length > 0 && Gh(F, this.waterUniforms);
      const E = new Ct(C, F, G.length);
      E.receiveShadow = !0, E.userData.variantIdx = T, this.worldGroup.add(E), this.floorInsts.push(E);
    }
    this.waterDepthSeen = new Float32Array(this.waterCoords.length);
    const L = new Map(d?.depths ?? []);
    for (let T = 0; T < this.waterCoords.length; T++) this.waterDepthSeen[T] = L.get(this.waterCoords[T].idx) ?? 0;
    if (this.waterField?.texture.dispose(), this.waterField = null, this.waterUniforms.uWaterField.value = null, this.waterRings.clear(), this.bankCoords = [], this.bankInst = null, this.waterInst = null, this.waterCoords.length > 0) {
      this.waterField = Ih(t.width, t.height), this.waterUniforms.uWaterField.value = this.waterField.texture, this.waterUniforms.uWaterSize.value.set(t.width, t.height), this.waterUniforms.uWaterNormal.value = this.textures.waterNormal, this.waterUniforms.uWaterBed.value = this.textures.floorVariants[1] ?? this.textures.floorVariants[0] ?? null;
      const T = (this.staticFloorGeos ?? (this.staticFloorGeos = We())).water;
      this.waterInst = new Ct(T, No(this.waterUniforms, this.tileLightUniforms, this.wallOcclusionUniforms), this.waterCoords.length + this.wadingPropCoords.length), this.waterInst.receiveShadow = !0, this.worldGroup.add(this.waterInst);
      for (const { x: G, y: F, idx: E } of [...this.waterCoords, ...this.wadingPropCoords])
        for (const [_, N] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
          const Y = G + _, q = F + N;
          Y < 0 || q < 0 || Y >= t.width || q >= t.height || (this.tmpObj.position.set(G + _ * 0.5, 0, F + N * 0.5), this.tmpObj.rotation.set(0, Math.atan2(-_, -N), 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.bankCoords.push({ idx: E, neighbour: q * t.width + Y, m: this.tmpObj.matrix.clone() }));
        }
      this.tmpObj.rotation.set(0, 0, 0), this.bankInst = new h.InstancedMesh(Fh(), Lh(this.waterUniforms.uWaterBed.value, this.tileLightUniforms), this.bankCoords.length), this.bankInst.name = "water:banks", this.bankInst.count = 0, this.bankInst.frustumCulled = !1, this.bankInst.receiveShadow = !0, this.worldGroup.add(this.bankInst);
    }
    if (this.lavaMask?.texture.dispose(), this.lavaMask = null, this.lavaBake = new Float32Array(t.tiles.length), this.featureGlowKnown = -1, this.lavaTint.set(Ta[t.region]?.hex ?? 16747068), this.lavaCoords.length > 0 && (this.lavaMask = ap(t.width, t.height), this.lavaUniforms.uLavaMask.value = this.lavaMask.texture, this.lavaUniforms.uLavaSize.value.set(t.width, t.height)), this.lavaCoords.length > 0) {
      const T = new h.BoxGeometry(1, 0.08, 1), G = Ua(this.lavaUniforms);
      this.lavaInst = new Ct(T, G, this.lavaCoords.length), this.lavaInst.receiveShadow = !0, this.worldGroup.add(this.lavaInst);
    } else
      this.lavaInst = null;
    this.shoreCoords = [], this.shoreInst = null;
    const w = [], x = new Map((d?.shores ?? []).map(([T, G, F]) => [`${T}:${G}`, F])), m = /* @__PURE__ */ new Set();
    for (const { x: T, y: G, idx: F } of [...this.waterCoords, ...this.lavaCoords]) {
      if (m.has(F)) continue;
      m.add(F);
      const E = this.visualTileTypes[F] ? this.visualTileTypes[F] === D.Lava + 1 : t.tiles[F].type === D.Lava;
      for (const _ of [
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0]
      ]) {
        const N = T + _[0], Y = G + _[1];
        if (N < 0 || Y < 0 || N >= t.width || Y >= t.height) continue;
        this.tmpObj.position.set(T + _[0] * 0.37, -0.012, G + _[1] * 0.37), this.tmpObj.rotation.set(0, Math.atan2(_[0], _[1]), 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), w.push(this.tmpObj.matrix.clone());
        const q = Y * t.width + N, ft = `${F}:${q}`;
        this.shoreCoords.push({ idx: F, neighbour: q, lava: x.get(ft) ?? E, m: w[w.length - 1], remembered: x.has(ft) });
      }
    }
    if (this.tmpObj.rotation.set(0, 0, 0), w.length > 0) {
      this.shoreTex || (this.shoreTex = pi(kh(16, 32), 16, 32, !0));
      const T = new h.PlaneGeometry(1.2, 0.26);
      T.rotateX(-Math.PI / 2);
      const G = new h.MeshBasicMaterial({ color: 16777215, alphaMap: this.shoreTex, transparent: !0, depthWrite: !1 });
      Bh(G, this.waterUniforms.uWaterTime), this.shoreInst = new h.InstancedMesh(T, G, w.length);
      const F = new h.Color(0, 0, 0);
      this.shoreInst.setColorAt(0, F), this.shoreInst.count = 0, this.shoreInst.frustumCulled = !1, this.shoreInst.renderOrder = 2, this.worldGroup.add(this.shoreInst);
    }
    const k = new h.CylinderGeometry(0.038, 0.024, 0.34, 6), I = new h.MeshStandardMaterial({ color: 6045224, roughness: 0.82 }), R = new h.TorusGeometry(0.055, 0.016, 5, 8), A = new h.MeshStandardMaterial({ color: 3883597, metalness: 0.72, roughness: 0.42 }), O = new h.LatheGeometry([
      new h.Vector2(0, -0.09),
      new h.Vector2(0.057, -0.07),
      new h.Vector2(0.09, -0.015),
      new h.Vector2(0.08, 0.045),
      new h.Vector2(0.052, 0.11),
      new h.Vector2(0, 0.19)
    ], 7), $ = new h.LatheGeometry([
      new h.Vector2(0, -0.06),
      new h.Vector2(0.038, -0.035),
      new h.Vector2(0.047, 5e-3),
      new h.Vector2(0.027, 0.065),
      new h.Vector2(0, 0.12)
    ], 6), V = new h.ConeGeometry(0.035, 0.13, 5), X = new h.MeshBasicMaterial({
      color: o.torchHex,
      transparent: !0,
      opacity: 0.82,
      blending: h.AdditiveBlending,
      depthWrite: !1
    }), J = new h.MeshBasicMaterial({
      color: new h.Color(o.torchHex).lerp(new h.Color(16769696), 0.35),
      transparent: !0,
      opacity: 0.6,
      blending: h.AdditiveBlending,
      depthWrite: !1
    }), tt = new h.MeshBasicMaterial({ color: 16774092 });
    t.torches.forEach((T, G) => {
      const F = new h.Group();
      F.position.set(T.x, 0.72, T.y);
      const E = new h.Mesh(k, I);
      E.rotation.z = 0.22;
      const _ = new h.Mesh(R, A);
      _.rotation.x = Math.PI / 2, _.position.set(-0.025, 0.09, 0), F.add(E, _);
      const N = new h.Group();
      N.position.set(T.x - 0.04, 0.93, T.y);
      const Y = new h.Mesh(O, X);
      Y.scale.set(0.9, 1.35, 0.9);
      const q = new h.Mesh($, tt);
      q.position.y = -0.015, q.scale.set(0.85, 1.2, 0.85), q.renderOrder = 1;
      const ft = new h.Mesh(V, J);
      ft.position.y = 0.16, N.add(Y, q, ft), this.worldGroup.add(F, N), this.torchLights.push({ x: T.x, y: T.y, stick: F, flame: N, phase: G * 1.7, lit: /* @__PURE__ */ new Set() });
    });
    for (const T of this.torchPool)
      T.light.color.setHex(o.torchHex), T.torch = -1, T.level = 0, T.light.intensity = 0;
    if (this.torchWanted = /* @__PURE__ */ new Set(), this.torchPoolTimer = 0, this.lightKey = "", this.torchTint.setHex(o.torchHex), this.decorInsts = [], t.region === "sewers") {
      const T = [], G = [], F = [];
      for (const _ of t.rooms) {
        if (_.kind === "entrance" || _.kind === "exit") continue;
        const N = (_.x * 73856093 ^ _.y * 19349663 ^ t.depth * 2654435761) >>> 0, Y = _.x + 1 + N % Math.max(1, _.w - 2), q = _.y + 1 + (N >>> 4) % Math.max(1, _.h - 2), ft = q * t.width + Y, Tt = t.tiles[ft];
        Tt && Tt.type === D.Floor && N % 3 !== 0 && T.push({ x: Y, y: q, idx: ft });
        const j = [
          { x: _.x, y: _.y, ox: -0.34, oz: -0.34 },
          { x: _.x + _.w - 1, y: _.y, ox: 0.34, oz: -0.34 },
          { x: _.x, y: _.y + _.h - 1, ox: -0.34, oz: 0.34 },
          { x: _.x + _.w - 1, y: _.y + _.h - 1, ox: 0.34, oz: 0.34 }
        ];
        for (let Q = 0; Q < j.length; Q++) {
          const rt = j[Q], gt = rt.y * t.width + rt.x, Pt = t.tiles[gt];
          if (!Pt || Pt.type !== D.Floor) continue;
          const Rt = N + Q * 1013904223 >>> 0;
          Rt % 3 === 0 ? G.push({ x: rt.x + rt.ox, y: rt.y + rt.oz, idx: gt, rot: Rt % 6 * 0.5, s: 0.75 + Rt % 4 * 0.12 }) : Rt % 5 === 1 && F.push({ x: rt.x, y: rt.y, idx: gt, offX: rt.ox * 0.85, offZ: rt.oz * 0.85 });
        }
      }
      if (T.length > 0) {
        const _ = new h.InstancedMesh(To(), ps(), T.length);
        _.receiveShadow = !0;
        const N = [];
        T.forEach((Y, q) => {
          this.tmpObj.position.set(Y.x, 0.012, Y.y), this.tmpObj.rotation.set(0, 0, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), N.push({ idx: Y.idx, m: this.tmpObj.matrix.clone() }), _.setMatrixAt(q, this.hiddenMatrix);
        }), _.instanceMatrix.needsUpdate = !0, this.worldGroup.add(_), this.decorInsts.push({ inst: _, items: N });
      }
      if (G.length > 0) {
        const _ = new h.InstancedMesh(Rl(), di(), G.length), N = [];
        G.forEach((Y, q) => {
          this.tmpObj.position.set(Y.x, 0.015, Y.y), this.tmpObj.rotation.set(0, Y.rot, 0), this.tmpObj.scale.set(Y.s, Y.s, Y.s), this.tmpObj.updateMatrix(), N.push({ idx: Y.idx, m: this.tmpObj.matrix.clone() }), _.setMatrixAt(q, this.hiddenMatrix);
        }), _.instanceMatrix.needsUpdate = !0, this.worldGroup.add(_), this.decorInsts.push({ inst: _, items: N });
      }
      if (F.length > 0) {
        const _ = new h.InstancedMesh(_o(!0), zl(), F.length), N = [];
        F.forEach((Y, q) => {
          this.tmpObj.position.set(Y.x + Y.offX, 0, Y.y + Y.offZ), this.tmpObj.rotation.set(0, q * 1.1, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), N.push({ idx: Y.idx, m: this.tmpObj.matrix.clone() }), _.setMatrixAt(q, this.hiddenMatrix);
        }), _.instanceMatrix.needsUpdate = !0, this.worldGroup.add(_), this.decorInsts.push({ inst: _, items: N });
      }
      const E = [];
      for (const _ of this.waterCoords)
        ((_.x * 73856093 ^ _.y * 19349663) >>> 0) % 5 === 0 && (_.y > 0 && t.tiles[(_.y - 1) * t.width + _.x]?.type === D.Wall ? E.push({ x: _.x, y: _.y - 0.44, idx: _.idx, rotY: 0 }) : _.x > 0 && t.tiles[_.y * t.width + (_.x - 1)]?.type === D.Wall && E.push({ x: _.x - 0.44, y: _.y, idx: _.idx, rotY: Math.PI / 2 }));
      if (E.length > 0) {
        const _ = new h.InstancedMesh(Dl(), ps(), E.length), N = [];
        E.forEach((Y, q) => {
          this.tmpObj.position.set(Y.x, 0.32, Y.y), this.tmpObj.rotation.set(0, Y.rotY, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), N.push({ idx: Y.idx, m: this.tmpObj.matrix.clone() }), _.setMatrixAt(q, this.hiddenMatrix);
        }), _.instanceMatrix.needsUpdate = !0, this.worldGroup.add(_), this.decorInsts.push({ inst: _, items: N });
      }
      this.tmpObj.rotation.set(0, 0, 0);
    }
    for (const T of Td(t, this.wallCoords))
      this.worldGroup.add(T.inst), this.decorInsts.push(T);
    const B = wu(t, this.wallCoords);
    this.landmarkBody = Xd(t);
    for (const T of B.insts)
      this.worldGroup.add(T.inst), this.decorInsts.push(T);
    this.fissures = Es[t.region].isLava ? dp(t, t.seed, this.fissurePulse) : Fu(t, t.seed, this.fissurePulse), this.fissures && this.worldGroup.add(this.fissures.inst), this.roomThemes = B.themes, this.themeGlows = B.glows, this.themeEmitters = B.emitters.map((T, G) => ({ ...T, next: G * 0.37 % 2 }));
    for (const T of this.ripples) T.mesh.visible = !1;
    if (this.waterField) {
      const T = new Set(this.wadingPropCoords.map((F) => F.idx)), G = new Set(this.waterCoords.map((F) => F.idx));
      this.waterPresets = zh(t, (F) => G.has(F) || T.has(F), this.roomThemes);
    }
    this.mistPatches = [], this.mistInst = null;
    for (const T of this.waterCoords) {
      const G = (T.x * 73856093 ^ T.y * 19349663 ^ t.depth * 83492791) >>> 0;
      G % 2 === 0 && this.mistPatches.push({
        x: T.x + ((G >> 4) % 7 - 3) * 0.08,
        z: T.y + ((G >> 8) % 7 - 3) * 0.08,
        idx: T.idx,
        scale: 1.8 + (G >> 12) % 7 * 0.16,
        phase: G % 628 / 100,
        speed: 0.24 + (G >> 16) % 5 * 0.05,
        baseY: 0.1 + (G >> 20) % 4 * 0.04,
        damp: !0
      });
    }
    for (const T of this.lavaCoords) {
      const G = (T.x * 73856093 ^ T.y * 19349663 ^ t.depth * 83492791) >>> 0;
      G % 3 === 0 && this.mistPatches.push({
        x: T.x + ((G >> 4) % 7 - 3) * 0.08,
        z: T.y + ((G >> 8) % 7 - 3) * 0.08,
        idx: T.idx,
        scale: 1.6 + (G >> 12) % 7 * 0.14,
        phase: G % 628 / 100,
        speed: 0.3 + (G >> 16) % 5 * 0.05,
        baseY: 0.22 + (G >> 20) % 4 * 0.05,
        damp: !1
      });
    }
    for (const T of B.mist) {
      const G = (T.idx * 2654435761 ^ t.depth * 97) >>> 0;
      this.mistPatches.push({
        x: T.x,
        z: T.z,
        idx: T.idx,
        scale: T.scale,
        phase: G % 628 / 100,
        speed: 0.16 + (G >> 9) % 5 * 0.03,
        baseY: 0.08 + (G >> 13) % 4 * 0.03,
        damp: !0
      });
    }
    if (this.mistPatches.length > 0) {
      this.mistTex || (this.mistTex = pi(Ph(64), 64, 64, !1));
      const T = {
        sewers: 10662570,
        prison: 10135973,
        caves: 10202540,
        metropolis: 12759704,
        halls: 4867136
      }, G = new h.PlaneGeometry(1, 1);
      G.rotateX(-Math.PI / 2);
      const F = new h.MeshBasicMaterial({
        map: this.mistTex ?? void 0,
        color: T[t.region] ?? 10077404,
        transparent: !0,
        // thin over open water: thicker, it hid the surface it is meant to rise from
        opacity: this.waterCoords.length ? 0.08 : 0.14,
        depthWrite: !1,
        fog: !0
      });
      this.mistInst = new Ct(G, F, this.mistPatches.length), this.mistInst.renderOrder = 3, this.mistInst.visible = this.atmosphereEnabled;
      for (let E = 0; E < this.mistPatches.length; E++)
        this.mistInst.setMatrixAt(E, this.hiddenMatrix);
      this.mistInst.instanceMatrix.needsUpdate = !0, this.mistHadVisible = !1, this.worldGroup.add(this.mistInst);
    }
    this.shadowDirty = !0, this.shadowLastR = NaN, this.shadowLastU = NaN, this.singlePassDirty = !0, this.applySoakHide(), this.updateTileVisibility(), Lu(this.worldGroup);
  }
  /** GPU soak test (soakFlags.ts): park the suspect objects on a layer the camera never draws. */
  applySoakHide() {
    const t = (e, s) => {
      e && (s ? e.layers.set(io) : e.layers.isEnabled(io) && e.layers.set(0));
    };
    t(this.waterInst, Le.water), t(this.bankInst, Le.water), t(this.mistInst, Le.water);
    for (const e of this.ripples) t(e.mesh, Le.water);
    t(this.lavaInst, Le.lava), t(this.fissures?.inst, Le.lava);
  }
  /** One line of GPU-side numbers for the dev diagnostics heartbeat: the trend before a context loss. */
  diagSnapshot() {
    const t = this.getPerfStats(), e = this.renderer.info;
    let s = 0, o = 0, a = 0;
    const n = this.engine.getFloor();
    for (const r of n.tiles)
      r.visible && (je(r.type) === D.Water ? s++ : r.type === D.Lava && o++, r.fire > 0 && a++);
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
    const e = [...this.torchLights, ...dh(t)], s = hh(t, e, this.visualTopology);
    if (this.lightKey && s === this.lightBakeKey && this.torchBake.length === t.tiles.length) return;
    this.lightBakeKey = s, this.lightKey = `v${++this.lightBakes}`;
    const o = ch(t, e, lh, this.visualTopology);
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
    return n === D.Ledge ? js * Math.min(1, (0.5 - Math.max(Math.abs(t - o), Math.abs(e - a))) / 0.15) : n === D.Water ? (Kt + 0.02) * Math.min(1, (0.5 - Math.max(Math.abs(t - o), Math.abs(e - a))) / 0.18) : n !== D.StairsDown ? 0 : vr(e - a);
  }
  leakShade(t, e, s, o, a, n) {
    if (t.tiles[e].visible || this.vision) return 1;
    let r = 1;
    const l = lt.HERO_LIGHT_RANGE + lt.HERO_LIGHT_OFFSET, d = Math.hypot(s - a, o - n);
    d <= l && (r = Math.min(r, 1 - 0.34 * (1 - d / l)));
    for (const c of this.torchPool) {
      if (c.torch < 0 || c.level < 0.05) continue;
      const u = this.torchLights[c.torch];
      if (!u || u.lit.has(e)) continue;
      const f = Math.hypot(s - u.x, o - u.y);
      f <= 7 && (r = Math.min(r, 1 - 0.28 * c.level * (1 - f / 7)));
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
    return this.tmpColor.setRGB(this.tmpColor.r / Math.max(a.r, 1e-3), this.tmpColor.g / Math.max(a.g, 1e-3), this.tmpColor.b / Math.max(a.b, 1e-3)), Sh(this.tileLight, t, this.tmpColor, o), this.setColorIfChanged(s, e, a);
  }
  updateTorchSightLine(t) {
    const e = this.engine.state.hero, s = this.visualTopology;
    s.length === t.tiles.length && zi(t, s), this.torchSightLine = this.torchLights.length && s.length === t.tiles.length ? Ni(t, e.x, e.y, 14, (o, a, n) => s[n * t.width + a] !== 1) : /* @__PURE__ */ new Set();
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
    tc(s, t, this.visualTopology, o, this.visionInstant || e), this.visionInstant = !1;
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
    var f, g;
    this.wallCutawaySettled = !1, this.tilesDue = !1;
    const t = this.engine.getFloor(), e = this.engine.state.hero;
    this.tilesFrom = this.viewKey();
    const s = this.floaters.length, o = this.visualViewerId !== "" && this.visualViewerId !== e.id;
    if (o) {
      this.pendingImpacts.clear(), this.staggerQueue.length = 0, this.pendingDrips.length = 0, this.terrainMemory.clear(), this.clearKegRolls(), this.doorSwingAnims.clear(), this.chestOpenAnims.clear(), this.resetProps(), this.glowPulses.length = 0, this.floaters.length = 0, this.pool.clear(!0);
      for (const p of [this.projectiles, this.slashes, this.transientFx]) {
        for (const y of p)
          this.fxGroup.remove(y.mesh), Mt(y.mesh);
        p.length = 0;
      }
      this.floorSplats.clear();
      for (const p of this.dyingActors)
        this.actorsGroup.remove(p.root), Mt(p.root);
      this.dyingActors.length = 0;
      for (const p of this.ripples) p.mesh.visible = !1;
      this.waterRings.clear();
    }
    if (this.visualViewerId !== e.id) {
      this.visualViewerId = e.id, this.visualTopology.fill(0), this.visualTileTypes.fill(0), this.waterTileMemory.fill(0), this.waterDepthSeen.fill(0);
      for (const p of this.shoreCoords) p.remembered = !1;
      this.lightKey = "";
    }
    let a = !1;
    for (let p = 0; p < t.tiles.length; p++) {
      const y = t.tiles[p];
      if (!y?.explored) this.visualTileTypes[p] = 0;
      else if (y.visible) {
        this.visualTileTypes[p] = je(y.type) + 1;
        const b = as(y.type);
        b && !(this.builtTerrainMask[p] & b) && (a = !0);
      }
    }
    if (a) {
      this.builtDepth = -1, this.rebuildFloor();
      return;
    }
    if (this.lavaMask) {
      const p = (y) => this.visualTileTypes[y] === D.Lava + 1;
      np(this.lavaMask, t.tiles.length, p) && (this.lavaBake = Ha(t, p));
    } else {
      const p = Ta[t.region];
      if (p) {
        const y = p.type + 1;
        let b = 0;
        for (let v = 0; v < t.tiles.length; v++) this.visualTileTypes[v] === y && b++;
        if (b !== this.featureGlowKnown) {
          this.featureGlowKnown = b;
          const v = b ? Ha(t, (M) => this.visualTileTypes[M] === y, p.radius) : new Float32Array(t.tiles.length);
          if (p.strength !== 1) for (let M = 0; M < v.length; M++) v[M] *= p.strength;
          this.lavaBake = v;
        }
      }
    }
    for (const p of this.doorSwingAnims.keys()) {
      const [y, b] = p.split(",").map(Number);
      dt(t, y, b) || this.doorSwingAnims.delete(p);
    }
    for (const p of this.chestOpenAnims.keys()) {
      const [y, b] = p.split(",").map(Number);
      dt(t, y, b) || this.chestOpenAnims.delete(p);
    }
    for (let p = this.projectiles.length - 1; p >= 0; p--) {
      const y = this.projectiles[p];
      Ue(t, y.from.x, y.from.z, y.to.x, y.to.z) || (this.fxGroup.remove(y.mesh), Mt(y.mesh), this.projectiles.splice(p, 1));
    }
    for (let p = this.transientFx.length - 1; p >= 0; p--) {
      const y = this.transientFx[p], b = y.mesh.userData.effectPath, v = y.kind === "ring" ? 0.34 * y.mesh.scale.x : y.kind === "patch" ? 0.9 : 0;
      (b ? Ue(t, ...b) : ns(t, y.mesh.position.x, y.mesh.position.z, v)) || (this.fxGroup.remove(y.mesh), Mt(y.mesh), this.transientFx.splice(p, 1));
    }
    for (let p = this.slashes.length - 1; p >= 0; p--) {
      const y = this.slashes[p];
      dt(t, Math.round(y.mesh.position.x), Math.round(y.mesh.position.z)) || (this.fxGroup.remove(y.mesh), Mt(y.mesh), this.slashes.splice(p, 1));
    }
    this.floorSplats.update(0, (p, y) => dt(t, p, y));
    for (const p of this.dyingActors)
      dt(t, Math.round(p.root.position.x), Math.round(p.root.position.z)) || (p.root.visible = !1);
    this.floaters = this.floaters.filter((p) => dt(t, Math.round(p.worldX), Math.round(p.worldZ))), this.floaters.length < s && this.floaters.length === 0 && (this.hadProjectedFloaters = !1, this.callbacks.onFloatersUpdate?.([])), this.pendingDrips = this.pendingDrips.filter((p) => dt(t, Math.round(p.x), Math.round(p.z))), this.pool.cullInvisible(t);
    for (const p of this.ambientMotes) this.pool.setStatic(p.slot, 0, 0, 0, 0, 0, 0);
    this.pool.points.geometry.getAttribute("alpha").needsUpdate = !0;
    for (const p of this.ripples)
      p.mesh.visible && !ns(t, p.mesh.position.x, p.mesh.position.z, p.mesh.scale.x) && (p.mesh.visible = !1);
    this.updateTorchSightLine(t);
    for (const p of this.torchLights) p.flame.visible = this.torchFlameSeen(t, p);
    if (uh(this.torchPool, this.torchLights, this.torchWanted) && (this.torchPoolTimer = 0), this.rebakeTorchLight(t), this.updateVisionTargets(t, o), this.wallOcclusion && this.wallOcclusionUniforms.uWallOcclusionStrength.value > 0 && ea(this.wallOcclusion, t, this.visualTopology), this.updateWallShown(t), this.updateWallCutaway(t, !0), this.wadingPropCoords.length) {
      const p = (y, b) => y < 0 || b < 0 || y >= t.width || b >= t.height ? -1 : (this.visualTileTypes[b * t.width + y] || 0) - 1;
      for (const y of this.wadingPropCoords) this.inPool[y.idx] = $o(p, y.x, y.y) ? 1 : 0;
    }
    this.tileLight && bh(this.tileLight), this.waterCoords.length && jh(t, this.waterTileMemory);
    for (const p of this.floorInsts) {
      const y = this.floorBuckets[p.userData.variantIdx] ?? [];
      let b = !1;
      for (let v = 0; v < y.length; v++) {
        const { x: M, y: C, idx: z, rot: L, tint: w } = y[v], x = t.tiles[z], m = (this.visualTileTypes[z] || 0) - 1;
        if (!x.explored || this.inPool[z] || as(m) !== 8 || m === D.CollapsingBridge || m === D.StairsDown || x.type === D.StairsDown) {
          p.place(v, Te) && p.setMatrixAt(v, this.hiddenMatrix);
          continue;
        }
        p.place(v, 1) && (this.tmpObj.position.set(M, -0.07, C), this.tmpObj.rotation.set(0, L, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), p.setMatrixAt(v, this.tmpObj.matrix));
        const k = this.visualTileTypes[z] - 1, I = this.seenLook(x.visible);
        k === D.Embers ? (this.tmpColor.setHex(I ? 9066566 : 4600107), this.albedo.setHex(9066566)) : k === D.Grass ? (this.tmpColor.setHex(I ? 7251554 : 4152130), this.albedo.setHex(7251554)) : k === D.Pedestal ? (this.tmpColor.setHex(I ? 14730360 : 8155216), this.albedo.setHex(14730360)) : (this.tmpColor.setHex(I ? 15724782 : 6975867), I || this.tmpColor.multiplyScalar(this.memoryLift), this.albedo.setHex(15724782)), this.tmpColor.multiplyScalar(w * this.leakShade(t, z, M, C, e.x, e.y)), this.stainStone(M, C), this.applyTorchBake(z, I), this.albedo.multiplyScalar(w), this.writeLight(z, v, p) && (b = !0);
      }
      p.placedAll(), b && p.instanceColor && (p.instanceColor.needsUpdate = !0);
    }
    if (this.tmpObj.rotation.set(0, 0, 0), this.waterInst) {
      let p = !1;
      for (let y = 0; y < this.waterCoords.length; y++) {
        const { x: b, y: v, idx: M } = this.waterCoords[y], C = t.tiles[M], z = C.visible && C.waterDepth === void 0 ? Yh(this.waterTileMemory, t.width, t.height, b, v) : 0;
        if (this.waterDepthSeen[y] = Kh(C, this.waterDepthSeen[y], z), !C.explored || this.visualTileTypes[M] !== D.Water + 1) {
          this.waterInst.place(y, Te) && this.waterInst.setMatrixAt(y, this.hiddenMatrix);
          continue;
        }
        this.waterInst.place(y, 1) && (this.tmpObj.position.set(b, Kt, v), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.waterInst.setMatrixAt(y, this.tmpObj.matrix)), this.tmpColor.setHex(this.seenLook(C.visible) ? 11847108 : 4872539), this.albedo.setHex(11847108), this.writeLight(M, y, this.waterInst, this.waterDepthSeen[y]) && (p = !0);
      }
      for (let y = 0; y < this.wadingPropCoords.length; y++) {
        const { x: b, y: v, idx: M } = this.wadingPropCoords[y], C = this.waterCoords.length + y;
        if (!this.inPool[M]) {
          this.waterInst.place(C, Te) && this.waterInst.setMatrixAt(C, this.hiddenMatrix);
          continue;
        }
        this.waterInst.place(C, 1) && (this.tmpObj.position.set(b, Kt, v), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.waterInst.setMatrixAt(C, this.tmpObj.matrix)), this.tmpColor.setHex(this.seenLook(t.tiles[M].visible) ? 11847108 : 4872539), this.albedo.setHex(11847108), this.writeLight(M, C, this.waterInst, 0.5) && (p = !0);
      }
      this.waterInst.placedAll(), p && this.waterInst.instanceColor && (this.waterInst.instanceColor.needsUpdate = !0);
    }
    if (this.tileLight && vh(this.tileLight), this.waterField) {
      const p = (y) => {
        const b = (this.visualTileTypes[y] || 0) - 1;
        return b < 0 ? de.Unknown : b === D.Water || this.inPool[y] ? de.Water : b === D.Wall || b === D.DoorSecret ? de.Wall : Zs(b) || b === D.Statue || b === D.Crystal ? de.Solid : de.Ground;
      };
      if (Ch(this.waterField, p, this.waterPresets) && this.bankInst) {
        const y = this.waterField.kinds;
        let b = 0;
        for (const v of this.bankCoords)
          y[v.idx] !== de.Water || y[v.neighbour] === de.Water || y[v.neighbour] === de.Unknown || this.bankInst.setMatrixAt(b++, v.m);
        this.bankInst.count = b, this.bankInst.instanceMatrix.needsUpdate = !0;
      }
      this.waterRings.keep((y, b) => dt(t, Math.round(y), Math.round(b)));
    }
    if (this.lavaInst) {
      let p = !1;
      for (let y = 0; y < this.lavaCoords.length; y++) {
        const { x: b, y: v, idx: M } = this.lavaCoords[y], C = t.tiles[M];
        if (!C.explored || this.visualTileTypes[M] !== D.Lava + 1) {
          this.lavaInst.place(y, Te) && this.lavaInst.setMatrixAt(y, this.hiddenMatrix);
          continue;
        }
        this.lavaInst.place(y, 1) && (this.tmpObj.position.set(b, -0.06, v), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.lavaInst.setMatrixAt(y, this.tmpObj.matrix)), this.tmpColor.setHex(this.seenLook(C.visible) ? 16777215 : 6184542), this.setColorIfChanged(this.lavaInst, y, this.tmpColor) && (p = !0);
      }
      this.lavaInst.placedAll(), p && this.lavaInst.instanceColor && (this.lavaInst.instanceColor.needsUpdate = !0);
    }
    if (this.shoreInst) {
      const p = new h.Color(1839632);
      let y = 0;
      for (const b of this.shoreCoords) {
        const v = t.tiles[b.idx], M = t.tiles[b.neighbour];
        b.remembered = Hh(v, M, b.remembered), v?.visible && M?.visible && (b.lava = v.type === D.Lava), !(!b.remembered || !b.lava) && (this.shoreInst.setMatrixAt(y, b.m), this.tmpColor.copy(p).multiplyScalar(v.visible ? 1 : 0.8), this.shoreInst.setColorAt(y, this.tmpColor), y++);
      }
      this.shoreInst.count = y, this.shoreInst.instanceColor && (this.shoreInst.instanceColor.needsUpdate = !0), this.shoreInst.instanceMatrix.needsUpdate = !0;
    }
    if (this.updateDecor(t, !0), this.fissures) {
      const { inst: p, items: y } = this.fissures, b = (f = this.fissures).placed ?? (f.placed = new Uint8Array(y.length)), v = (g = this.fissures).tint ?? (g.tint = new Float32Array(y.length));
      let M = !1, C = !1;
      for (let z = 0; z < y.length; z++) {
        const L = y[z], w = t.tiles[L.idx], x = !!w?.explored && as((this.visualTileTypes[L.idx] || 0) - 1) === 8, m = x ? 2 : 1;
        if (b[z] !== m && (b[z] = m, p.setMatrixAt(z, x ? L.m : this.hiddenMatrix), M = !0), x) {
          const k = this.seenLook(w.visible) ? 1 : 0.5;
          v[z] !== k && (v[z] = k, p.setColorAt(z, this.tmpColor.setRGB(k, L.col.g, L.col.b)), C = !0);
        }
      }
      M && (p instanceof Ct ? p.instanceMatrix.needsUpdate = !0 : ha(p)), C && p.instanceColor && (p.instanceColor.needsUpdate = !0);
    }
    const n = this.glowStatic;
    n.length = 0;
    const r = new h.Color(this.torchTint).multiplyScalar(0.68), l = new h.Color(this.torchTint).multiplyScalar(0.22);
    this.torchLights.forEach((p) => {
      const b = !!t.tiles[p.y * t.width + p.x]?.explored && this.visualTileTypes[p.y * t.width + p.x] !== 0;
      p.stick.visible = b, p.flame.visible = this.torchFlameSeen(t, p), b && p.flame.visible && (n.push({ x: p.x - 0.04, y: 0.94, z: p.y, c: r, size: 1.55, flick: 1 }), n.push({ x: p.x - 0.04, y: 0.88, z: p.y, c: l, size: 3.1, flick: 0.65 }));
    });
    for (const p of t.sconces ?? []) {
      if (!p.lit || !t.tiles[p.fy * t.width + p.fx]?.visible) continue;
      const b = p.x + (p.fx - p.x) * 0.7, v = p.y + (p.fy - p.y) * 0.7;
      n.push({ x: b, y: 1.08, z: v, c: r, size: 1.5, flick: 1 }), n.push({ x: b, y: 1, z: v, c: l, size: 3.4, flick: 0.65 });
    }
    for (const p of t.flares ?? []) {
      if (p.turns <= 0 || !t.tiles[p.y * t.width + p.x]?.visible) continue;
      const y = p.turns <= (p.candle ? 8 : 2) ? 0.55 : 1, b = new h.Color(p.candle ? 16757854 : 16748346);
      n.push({ x: p.x, y: p.candle ? 0.5 : 0.42, z: p.y, c: b.clone().multiplyScalar(0.6 * y), size: 1.1, flick: 0.6 }), n.push({ x: p.x, y: 1, z: p.y, c: b.multiplyScalar(0.26 * y), size: 3.4, flick: 0.3 });
    }
    for (const p of t.rituals ?? [])
      p.done || !t.tiles[p.y * t.width + p.x]?.visible || n.push({ x: p.x, y: 0.7, z: p.y, c: new h.Color(8141549).multiplyScalar(0.35), size: 1.8, flick: 0.4 });
    for (const p of this.themeGlows) {
      const y = t.tiles[p.idx];
      if (!y?.explored || this.visualTileTypes[p.idx] === 0) continue;
      const b = new h.Color(p.color).multiplyScalar(y.visible ? 0.5 : 0.12);
      n.push({ x: p.x, y: p.y, z: p.z, c: b, size: y.visible ? p.size : p.size * 0.6, flick: p.flick });
    }
    const d = new h.Color(16742948).multiplyScalar(0.2), c = new h.Color(8246268).multiplyScalar(0.4), u = new h.Color(10980346).multiplyScalar(0.5);
    for (const { x: p, y, idx: b } of this.lavaCoords)
      t.tiles[b].visible && (p + y) % 2 === 0 && n.push({ x: p, y: 0.05, z: y, c: d, size: 1.7, flick: 0.3 });
    for (const { x: p, y, idx: b } of this.glowFeatureCoords) {
      const v = t.tiles[b];
      v?.visible && (v.type === D.Crystal ? n.push({ x: p, y: 0.6, z: y, c, size: 1.6, flick: 0 }) : v.type === D.PylonActive && n.push({ x: p, y: 0.9, z: y, c: u, size: 1.8, flick: 0.5 }));
    }
    for (const p of t.groundItems) {
      if (!t.tiles[p.y * t.width + p.x]?.visible) continue;
      const y = new h.Color(this.engine.getItemDisplayColor(p.item)).multiplyScalar(0.3);
      n.push({ x: p.x, y: 0.2, z: p.y, c: y, size: 1, flick: 0 });
    }
    this.updateGlow(), this.syncProps(t, Xa), this.showFirst = this.propsLate, this.works.sync(t);
  }
  /**
   * Walls, pillars and niches: which are cut down because they stand between the camera and something worth seeing.
   * `colours` also writes their light. A camera turn leaves that out: it can't change the light, nor what is known.
   */
  updateWallCutaway(t, e) {
    const s = this.engine.state.hero, o = -Math.sin(this.rig.yaw), a = -Math.cos(this.rig.yaw);
    this.wallCutNow.length !== this.wallCoords.length ? this.wallCutNow = new Uint8Array(this.wallCoords.length) : this.wallCutNow.fill(0);
    const n = [];
    {
      const l = (d) => Math.max(Math.abs(d.x - s.x), Math.abs(d.y - s.y)) <= 8 && !!t.tiles[d.y * t.width + d.x]?.visible;
      for (const d of t.enemies) d.hp > 0 && l(d) && n.push(d);
      for (const d of t.chests) !d.opened && l(d) && n.push(d);
      for (const d of t.groundItems) l(d) && n.push(d);
    }
    const r = (l, d) => {
      const c = l - s.x, u = d - s.y;
      if (c * o + u * a < -0.2 && Math.hypot(c, u) < 5.2) return !0;
      for (const f of n) {
        const g = l - f.x, p = d - f.y, y = g * o + p * a;
        if (y < -0.2 && y > -2.4 && Math.abs(g * a - p * o) < 0.95) return !0;
      }
      return !1;
    };
    if (this.wallInst) {
      let l = !1, d = !1;
      for (let c = 0; c < this.wallCoords.length; c++) {
        const { x: u, y: f, idx: g } = this.wallCoords[c], p = t.tiles[g];
        if (!this.wallShown[g]) {
          this.wallInst.place(c, Te) && (this.wallInst.setMatrixAt(c, this.hiddenMatrix), this.wallCapInst?.setMatrixAt(c, this.hiddenMatrix));
          continue;
        }
        const y = r(u, f), b = y ? 0.22 : 1;
        y && (this.wallCutNow[c] = 1), this.placeWall(c, b), e && (this.seenLook(p.visible) ? this.tmpColor.setHex(16119282) : this.tmpColor.setHex(6120300).multiplyScalar(this.memoryLift), this.tmpColor.multiplyScalar(this.wallCoords[c].tint * this.leakShade(t, g, u, f, s.x, s.y)), this.stainStone(u, f), this.applyTorchBake(g, this.seenLook(p.visible)), this.setColorIfChanged(this.wallInst, c, this.tmpColor) && (l = !0), this.wallCapInst && this.setColorIfChanged(this.wallCapInst, c, this.tmpColor) && (d = !0));
      }
      this.wallInst.placementsPending && (this.shadowDirty = !0), this.flushWalls(), l && this.wallInst.instanceColor && (this.wallInst.instanceColor.needsUpdate = !0), d && this.wallCapInst?.instanceColor && (this.wallCapInst.instanceColor.needsUpdate = !0);
    }
    if (this.wallPillarInst) {
      let l = !1, d = !1;
      for (let c = 0; c < this.wallPillarCoords.length; c++) {
        const { x: u, y: f, wx: g, wz: p, idx: y, top: b } = this.wallPillarCoords[c], v = t.tiles[y];
        if (!(this.wallShown[y] === 1)) {
          this.wallPillarInst.place(c, Te) && (this.wallPillarInst.setMatrixAt(c, this.hiddenMatrix), this.wallPillarCapInst?.setMatrixAt(c, this.hiddenMatrix));
          continue;
        }
        const z = r(u, f) ? 0.22 : 1;
        if (this.wallPillarInst.place(c, z)) {
          const w = b * z + 0.11;
          this.tmpObj.position.set(g, w / 2, p), this.tmpObj.rotation.set(0, 0, 0), this.tmpObj.scale.set(1, w / 1.3, 1), this.tmpObj.updateMatrix(), this.wallPillarInst.setMatrixAt(c, this.tmpObj.matrix), this.wallPillarCapInst && (this.tmpObj.position.set(g, w + 0.025, p), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.wallPillarCapInst.setMatrixAt(c, this.tmpObj.matrix));
        }
        if (!e) continue;
        const L = this.seenLook(v.visible);
        this.tmpColor.setHex(L ? 16119282 : 6120300), L || this.tmpColor.multiplyScalar(this.memoryLift), this.tmpColor.multiplyScalar(this.leakShade(t, y, u, f, s.x, s.y)), this.applyTorchBake(y, L), this.setColorIfChanged(this.wallPillarInst, c, this.tmpColor) && (l = !0), this.wallPillarCapInst && this.setColorIfChanged(this.wallPillarCapInst, c, this.tmpColor) && (d = !0);
      }
      this.wallPillarInst.placementsPending && (this.shadowDirty = !0, this.wallPillarCapInst && (this.wallPillarCapInst.instanceMatrix.needsUpdate = !0)), this.wallPillarInst.placedAll(), l && this.wallPillarInst.instanceColor && (this.wallPillarInst.instanceColor.needsUpdate = !0), d && this.wallPillarCapInst?.instanceColor && (this.wallPillarCapInst.instanceColor.needsUpdate = !0);
    }
    if (this.wallNicheInst) {
      let l = !1;
      for (let d = 0; d < this.wallNicheCoords.length; d++) {
        const { x: c, y: u, wx: f, wz: g, idx: p, rotY: y } = this.wallNicheCoords[d], b = t.tiles[p], v = this.wallShown[p] === 1, M = v && r(c, u);
        !v || M ? this.wallNicheInst.place(d, Te) && this.wallNicheInst.setMatrixAt(d, this.hiddenMatrix) : this.wallNicheInst.place(d, 1) && (this.tmpObj.position.set(f, 0.56, g), this.tmpObj.rotation.set(0, y, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.wallNicheInst.setMatrixAt(d, this.tmpObj.matrix)), !(!e || !v) && (this.tmpColor.setHex(this.seenLook(b.visible) ? 15790317 : 5199197), this.setColorIfChanged(this.wallNicheInst, d, this.tmpColor) && (l = !0));
      }
      this.wallNicheInst.placedAll(), l && this.wallNicheInst.instanceColor && (this.wallNicheInst.instanceColor.needsUpdate = !0);
    }
  }
  /** Scenery on known ground. A piece hung on a wall goes when updateWallCutaway, which runs first, cuts that wall down. */
  updateDecor(t, e) {
    for (const s of this.decorInsts) {
      if (!e && !s.items.some((l) => l.cut)) continue;
      let o = !1, a = !1;
      const n = s.placed ?? (s.placed = new Uint8Array(s.items.length)), r = s.tint ?? (s.tint = new Float32Array(s.items.length));
      for (let l = 0; l < s.items.length; l++) {
        const d = s.items[l], c = t.tiles[d.idx], u = d.cut ? d.cut.some((p) => this.wallCutNow[p] === 1) : !1, f = !!c?.explored && this.visualTileTypes[d.idx] !== 0, g = f && !u ? 2 : 1;
        if (n[l] !== g && (n[l] = g, s.inst.setMatrixAt(l, g === 2 ? d.m : this.hiddenMatrix), a = !0), e && d.col && f) {
          const p = this.seenLook(c.visible) ? 1 : 0.5;
          r[l] !== p && (r[l] = p, this.tmpColor.copy(d.col).multiplyScalar(p), s.inst.setColorAt(l, this.tmpColor), o = !0);
        }
      }
      a && (s.inst instanceof Ct ? s.inst.instanceMatrix.needsUpdate = !0 : ha(s.inst), s.inst.castShadow && (this.shadowDirty = !0)), o && s.inst.instanceColor && (s.inst.instanceColor.needsUpdate = !0, vn(s.inst));
    }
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
      t.tiles[n].explored && (this.visualTileTypes[n] === D.Wall + 1 || this.visualTileTypes[n] === D.DoorSecret + 1) && this.hasExploredOpenNeighbor(t, o, a) && (this.wallShown[n] = 1);
    }
  }
  hasExploredOpenNeighbor(t, e, s) {
    for (let o = -1; o <= 1; o++)
      for (let a = -1; a <= 1; a++) {
        if (a === 0 && o === 0) continue;
        const n = e + a, r = s + o;
        if (n < 0 || r < 0 || n >= t.width || r >= t.height) continue;
        const l = r * t.width + n, d = this.visualTileTypes[l];
        if (t.tiles[l].explored && d && d !== D.Wall + 1 && d !== D.DoorSecret + 1) return !0;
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
    const s = $a(pi(e, t, t, !0)), o = {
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
        t.isMaterial ? Wi(t) : t.dispose();
      this.propRes = null;
    }
  }
  static applyPropShadows(t, e) {
    const s = lt.SHADOW_CASTING_PROPS.has(e);
    t.traverse((o) => {
      const a = o;
      if (!a.isMesh) return;
      const n = Array.isArray(a.material) ? a.material[0] : a.material, r = !!n && n.isMeshStandardMaterial === !0 && !n.transparent;
      a.castShadow = s && r, r && (a.receiveShadow = !0);
    });
  }
  viewKey() {
    const { id: t, x: e, y: s } = this.engine.state.hero, { depth: o, seed: a } = this.engine.getFloor();
    return `${t}|${e},${s}|${o}|${a}`;
  }
  sameView() {
    return this.tilesFrom === this.viewKey();
  }
  /**
   * Start of a frame: what the arrival or a big new room left for later. Not in the frame that shows the change itself:
   * the browser shows a picture only when all of its frame's work is done, whatever the order.
   */
  catchUp() {
    this.justArrived = !1, this.showFirst ? this.showFirst = !1 : this.tilesDue ? this.updateTileVisibility() : this.placeLateProps();
  }
  /** Build some more of what the last update left over, or with `all` the whole of it. */
  placeLateProps(t = !1) {
    if (!this.propsLate) return;
    const e = this.engine.getFloor();
    e.depth !== this.builtDepth || e.seed !== this.builtFloorSeed || this.syncProps(e, t ? 1 / 0 : Xa);
  }
  syncProps(t, e) {
    this.propsLate = !1, this.propDeadline = performance.now() + e, this.rebuildProps(t), (this.propStats.built > 0 || this.propStats.removed > 0) && (this.shadowDirty = !0, this.singlePassDirty = !0);
  }
  placeProp(t, e, s) {
    this.propSeen.add(t);
    const o = this.propMap.get(t);
    if (!o && this.propStats.built > 0 && performance.now() > this.propDeadline && !Sp.has(t.slice(0, t.indexOf(":")))) {
      this.propsLate = !0;
      return;
    }
    if (o && o.sig === e) {
      this.propStats.kept++;
      return;
    }
    o && (this.propsGroup.remove(o.obj), Mt(o.obj));
    const a = s();
    lt.applyPropShadows(a, t.slice(0, t.indexOf(":"))), this.propsGroup.add(a), this.propMap.set(t, { obj: a, sig: e, idx: this.propOriginIdx }), this.propStats.built++;
  }
  /**
   * Doors, grass, stairs, traps, fire, gas, chests, items and the rest. Called on every tile update, so it only
   * builds what is new or changed and keeps the rest (#2588 item 1): before, every prop on the floor was thrown
   * away and rebuilt, with new geometry and materials, each step.
   */
  rebuildProps(t) {
    const e = this.sharedRes(), s = (w) => e[w], o = (w) => e[w], a = () => ({ light: o("coverStoneMat"), dark: o("coverStoneDarkMat") }), n = (w, x, m) => (w.position.set(x, 0, m), w);
    this.propSeen.clear(), this.propStats = { built: 0, kept: 0, removed: 0 };
    let r = !1;
    try {
      const w = this.engine.getDotForecast();
      r = w.gas > 0 && w.lethal;
    } catch {
      r = !1;
    }
    const l = this.engine.state.hero, d = [], c = Zn(t, l), u = (w, x) => w < 0 || x < 0 || w >= t.width || x >= t.height ? -1 : (this.visualTileTypes[x * t.width + w] || 0) - 1;
    for (let w = 0; w < t.height; w++)
      for (let x = 0; x < t.width; x++) {
        const m = w * t.width + x, k = t.tiles[m];
        if (!k.explored) continue;
        if (!k.visible) {
          (this.visualTileTypes[m] === D.Chasm + 1 || this.visualTileTypes[m] === D.CollapsingBridge + 1) && d.push({ x, y: w });
          continue;
        }
        this.propOriginIdx = m;
        const I = `${x},${w}`, R = this.inPool[m] === 1, A = (B) => (R && (B.position.y = Kt - 0.05), B);
        if (k.trail && k.type === D.Floor) {
          const B = k.trail / 12;
          let T = 0, G = 0;
          const F = l.x - x, E = l.y - w;
          if (k.trail >= 11 && Math.abs(F) <= 1 && Math.abs(E) <= 1 && (F !== 0 || E !== 0))
            T = F, G = E;
          else {
            let Y = k.trail;
            for (let q = -1; q <= 1; q++)
              for (let ft = -1; ft <= 1; ft++) {
                if (ft === 0 && q === 0) continue;
                const Tt = x + ft, j = w + q;
                if (Tt < 0 || j < 0 || Tt >= t.width || j >= t.height) continue;
                const Q = t.tiles[j * t.width + Tt].trail ?? 0;
                Q > Y && (Y = Q, T = ft, G = q);
              }
          }
          const _ = T !== 0 || G !== 0 ? Math.atan2(-T, -G) : 0, N = Math.round(_ / Math.PI * 4);
          this.placeProp(`trail:${I}`, `t${Math.ceil(k.trail / 3)}:${N}`, () => {
            const Y = ho(16486972, 0.16 + 0.54 * B, _, (x + w & 1) === 1);
            return Y.position.set(x, 0.03, w), Y;
          });
        }
        if (k.type === D.DoorClosed || k.type === D.DoorOpen || k.type === D.DoorLocked || k.type === D.BossExitLocked)
          this.placeProp(`door:${I}`, `${k.type}:${u(x - 1, w) === D.Wall}`, () => {
            const B = x > 0 && u(x - 1, w) === D.Wall, T = k.type === D.DoorLocked ? "locked" : k.type === D.BossExitLocked ? "boss" : "wood", { root: G, hinge: F } = td(T, x * 7 + w * 13, o("doorFrameMat"), t.region);
            G.position.set(x, 0, w), G.rotation.y = B ? 0 : -Math.PI / 2;
            const E = this.doorSwingAnims.get(I);
            let _ = k.type === D.DoorOpen ? 1 : k.ajar ? 0.32 : 0;
            if (E) {
              const N = Math.min(1, E.age / E.duration), Y = 1 - Math.pow(1 - N, 3);
              _ = E.opening ? Y : 1 - Y;
            }
            return F.rotation.y = _ * ia, G.userData.doorKey = I, G.userData.doorHinge = F, G.userData.doorBaseYaw = 0, G;
          });
        else if (k.type === D.Chasm)
          d.push({ x, y: w });
        else if (k.type === D.HighGrass)
          this.placeProp(`grass:${I}`, "g", () => Pl(x, w, {
            blade: s("grassGeo"),
            moss: s("mossGeo"),
            mushroomStem: s("shroomStemGeo"),
            mushroomCap: s("shroomCapGeo"),
            grasses: [o("grassMat"), o("grassMatLight"), o("grassMatOlive")],
            mushroomStemMaterial: o("shroomStemMat"),
            mushroomCapMaterial: o("shroomCapMat")
          }));
        else if (k.type === D.StairsDown || k.type === D.StairsUp) {
          const B = !!t.perilousStairs && t.perilousStairs.x === x && t.perilousStairs.y === w;
          this.placeProp(`stairs:${I}`, `${k.type}:${B}:${t.region}`, () => {
            const T = Pr(k.type === D.StairsDown, t.region);
            return T.position.set(x, 0, w), B && (kr(T), T.add(new h.Mesh(Vl(), ps()))), T;
          });
        } else if (k.type === D.AlchemyPot)
          this.placeProp(`pot:${I}`, "p", () => {
            const B = Ir();
            return B.position.set(x, 0, w), B;
          });
        else if (k.type === D.Ledge)
          this.placeProp(`ledge:${I}`, "l", () => n(Wc(m, a()), x, w));
        else if (k.type === D.Crate) {
          const B = t.mimicDisguises?.some((T) => T.x === x && T.y === w) ?? !1;
          this.placeProp(`crate:${I}`, `c:${B}`, () => n(Dc(m, B), x, w));
        } else if (k.type === D.Pillar)
          this.placeProp(`pillar:${I}`, R ? "pl~" : "pl", () => A(n(Gc(m, a()), x, w)));
        else if (k.type === D.Brazier)
          this.placeProp(`brazier:${I}`, "br", () => {
            const B = Bc(m), T = [];
            for (const [G, F, E, _] of [["fireGeo", "fireMat", 0.8, 0.55], ["fireCoreGeo", "fireCoreMat", 0.8, 0.7]]) {
              const N = new h.Mesh(s(G), o(F));
              N.position.y = Lc, N.scale.set(E, _, E), N.userData.base = [E, _], N.userData.ph = m + T.length * 1.7, N.renderOrder = 3, B.add(N), T.push(N);
            }
            return B.userData.fireLayers = T, n(B, x, w);
          });
        else if (k.type === D.Fungus)
          this.placeProp(`fungus:${I}`, "fg", () => n(Hc(m), x, w));
        else if (k.type === D.PuffShroom)
          this.placeProp(`shroom:${I}`, "sh", () => n(Xc(m), x, w));
        else if (k.type === D.Mirror)
          this.placeProp(`mirror:${I}`, R ? "mr~" : "mr", () => A(n(Oc(a()), x, w)));
        else if (k.type === D.Basin)
          this.placeProp(`basin:${I}`, "p", () => n($c(m, a()), x, w));
        else if (k.type === D.Barricade)
          this.placeProp(`bar:${I}`, "b", () => {
            const B = Cr();
            return B.position.set(x, 0, w), B;
          });
        else if (k.type === D.Bookshelf)
          this.placeProp(`shelf:${I}`, "s", () => {
            const B = Tr();
            return B.position.set(x, 0, w), B;
          });
        else if (k.type === D.IronBars && t.works?.gates?.some((B) => B.wx === x && B.wy === w || B.x === x && B.y === w)) {
          const B = t.works.gates.find((T) => T.wx === x && T.wy === w);
          if (B) {
            const T = B.down ? "down" : B.winding ? "winding" : "ready";
            this.placeProp(`winch:${I}`, T, () => n(Wh(T), x, w));
          }
        } else if (k.type === D.IronBars)
          this.placeProp(`bars:${I}`, "i", () => {
            const B = _r();
            return B.position.set(x, 0, w), B;
          });
        else if (k.type === D.Crystal) {
          const B = !!t.works?.glow?.[m];
          this.placeProp(`crys:${I}`, `${R ? "c~" : "c"}${B}`, () => {
            const T = Ar(B);
            return T.position.set(x, 0, w), A(T);
          });
        } else if (k.type === D.Statue && !this.landmarkBody.has(w * t.width + x)) {
          const B = t.works?.watchers?.find((T) => T.x === x && T.y === w);
          this.placeProp(`statue:${I}`, `${R ? "s~" : "s"}${B ? `w${!!B.rest}` : ""}`, () => {
            const T = B ? Eh(B.dx, B.dy, !!B.rest) : Ja();
            return T.position.set(x, 0, w), A(T);
          });
        } else if (k.type === D.PylonInactive || k.type === D.PylonActive)
          this.placeProp(`pylon:${I}`, `${k.type}`, () => {
            const B = zr(k.type === D.PylonActive);
            return B.position.set(x, 0, w), k.type === D.PylonActive && (B.userData.bob = x + w), B;
          });
        else if (k.type === D.Floor && t.region === "sewers") {
          const B = (x * 73856093 ^ w * 19349663) >>> 0, T = x > 0 && u(x - 1, w) === D.Water || x + 1 < t.width && u(x + 1, w) === D.Water || w > 0 && u(x, w - 1) === D.Water || w + 1 < t.height && u(x, w + 1) === D.Water, G = w > 0 && u(x, w - 1) === D.Wall;
          T && B % 7 === 0 ? this.placeProp(`grate:${I}`, "g", () => {
            const F = new h.Mesh(To(), ps());
            return F.position.set(x, 6e-3, w), F.scale.setScalar(0.84), F;
          }) : G && B % 11 === 0 && this.placeProp(`shroom:${I}`, "m", () => {
            const F = new h.Mesh(_o(!1), di());
            return F.position.set(x + (B % 5 - 2) * 0.12, 0, w - 0.38), F;
          });
        } else if (k.type === D.TrapRevealed) {
          const B = k.trap?.kind || "dart";
          this.placeProp(`trap:${I}`, `t:${B}`, () => {
            const T = Do(B);
            return T.position.set(x, 0, w), T;
          });
        } else if (k.type === D.LeverOff || k.type === D.LeverOn) {
          const B = t.puzzles?.some((T) => T.kind === "sluice" && T.leverX === x && T.leverY === w) || t.rooms.some((T) => T.kind === "boss" && T.id === k.roomId);
          this.placeProp(`lever:${I}`, `${k.type}:${B}`, () => {
            const T = B ? Dr(k.type === D.LeverOn) : Rr(k.type === D.LeverOn);
            return T.position.set(x, 0, w), T;
          });
        } else if (k.type === D.PressurePlate)
          this.placeProp(`plate:${I}`, "p", () => {
            const B = Gr();
            return B.position.set(x, 0, w), B;
          });
        else if (k.type === D.PushBlock)
          this.placeProp(`push:${I}`, "p", () => {
            const B = Fr();
            return B.position.set(x, 0, w), B;
          });
        else if (k.type === D.SealedDoor)
          this.placeProp(`seal:${I}`, `g:${u(x - 1, w) === D.Wall}:${u(x + 1, w) === D.Wall}`, () => {
            const B = x > 0 && u(x - 1, w) === D.Wall, T = x < t.width - 1 && u(x + 1, w) === D.Wall, G = Lr();
            return G.position.set(x, 0, w), G.rotation.y = B || T ? 0 : Math.PI / 2, G;
          });
        else if (k.type === D.VaultGate) {
          const B = t.puzzles?.some((G) => G.kind === "sluice" && G.gateX === x && G.gateY === w), T = u(x - 1, w) === D.Wall || u(x + 1, w) === D.Wall;
          this.placeProp(`gate:${I}`, `g:${B}:${T}`, () => {
            const G = Br(B);
            return G.position.set(x, 0, w), G.rotation.y = T ? 0 : Math.PI / 2, G;
          });
        } else k.type === D.CollapsingBridge && (d.push({ x, y: w }), this.placeProp(`plank:${I}`, "p", () => {
          const B = Er();
          B.position.set(x, 0, w);
          const T = (G, F) => G >= 0 && F >= 0 && G < t.width && F < t.height && u(G, F) === D.Chasm;
          return (T(x, w - 1) || T(x, w + 1)) && (B.rotation.y = Math.PI / 2), B;
        }));
        if (k.visible && k.bonePile && this.placeProp(`bone:${I}`, `b:${k.bonePile}`, () => {
          const B = new h.Mesh(Gl(), di());
          return B.position.set(x, 0, w), B.rotation.y = (x * 5 + w * 3) % 6, B;
        }), k.visible && k.fire > 0) {
          this.placeProp(`fire:${I}`, "f", () => {
            const T = new h.Group();
            T.position.set(x, 0, w);
            const G = x * 7.31 + w * 3.17, F = (Q) => {
              const rt = o(Q).clone();
              return rt.userData = { fireClone: !0 }, rt;
            }, E = F("fireBedMat"), _ = F("fireGlowMat"), N = F("emberMat");
            T.userData.fireMats = { bed: E, glow: _, ember: N }, T.userData.fireLife = Hl(k.fire), T.userData.fireKey = `fire:${I}`;
            const Y = new h.Mesh(s("fireBedGeo"), E);
            Y.position.y = 0.012;
            const q = new h.Mesh(s("fireBedGeo"), _);
            q.position.y = 0.016, q.scale.setScalar(1.1), T.userData.fireGlow = q, T.userData.firePhase = G, T.add(Y, q);
            const ft = this.gfxQuality === "low" || qe();
            for (let Q = 0; Q < (ft ? 2 : 5); Q++) {
              const rt = G + Q * 1.26, gt = new h.Mesh(s("emberGeo"), N);
              gt.position.set(Math.cos(rt) * (0.12 + Q % 3 * 0.07), 0.02, Math.sin(rt) * (0.12 + Q % 3 * 0.07)), gt.rotation.set(rt, rt * 2, 0), T.add(gt);
            }
            const Tt = [], j = (Q, rt, gt, Pt, Rt, Ie) => {
              const Vt = new h.Mesh(s(Q), o(rt));
              Vt.position.set(gt, 0.02, Pt), Vt.scale.set(Rt, Ie, Rt), Vt.userData.base = [Rt, Ie], Vt.userData.ph = G + Tt.length * 1.7, Vt.renderOrder = 3, T.add(Vt), Tt.push(Vt);
            };
            if (j("fireGeo", "fireMat", 0, 0, 1.05, 1), !ft) {
              for (let Q = 0; Q < 3; Q++) {
                const rt = G + Q * 2.09;
                j("fireGeo", "fireMidMat", Math.cos(rt) * 0.12, Math.sin(rt) * 0.12, 0.6, 0.55 + Q * 37 % 3 * 0.12);
              }
              j("fireGeo", "fireMidMat", 0, 0, 0.7, 0.85);
            }
            return j("fireCoreGeo", "fireCoreMat", 0, 0, 1, 1), T.userData.fireLayers = Tt, T;
          });
          const B = this.propMap.get(`fire:${I}`)?.obj.userData.fireLife;
          B && jl(B, k.fire), this.scorchTiles.delete(I);
        } else k.visible && this.scorchTiles.has(I) && k.type !== D.Water && !this.propMap.has(`fire:${I}`) && this.placeProp(`scorch:${I}`, "s", () => {
          const B = new h.Mesh(s("fireBedGeo"), o("scorchMat"));
          return B.position.set(x, 9e-3, w), B.rotation.y = (x * 1.7 + w * 2.3) % Math.PI, B.scale.setScalar(0.85), B;
        });
        if (k.visible && k.toxicGas > 0.5) {
          const B = Math.min(10, Math.round(k.toxicGas)), T = r && Math.max(Math.abs(x - l.x), Math.abs(w - l.y)) <= 2 && k.toxicGas > 0.8;
          this.placeProp(`gas:${I}`, `${B}:${T}`, () => {
            const G = Or(x * 7 + w, k.toxicGas, T);
            return G.position.set(x, 0, w), G;
          });
        }
        if (k.visible && (k.steam ?? 0) > 0) {
          const B = k.steam ?? 0;
          this.placeProp(`steam:${I}`, `${B}`, () => {
            const T = Wr(x * 11 + w, B);
            return T.position.set(x, 0, w), T;
          });
        }
        if (k.visible && (k.ward ?? 0) > 0) {
          const B = Math.min(8, k.ward), T = Cu((G, F) => (t.tiles[F * t.width + G]?.ward ?? 0) > 0, x, w);
          this.placeProp(`ward:${I}`, `${B}:${T.join(";")}`, () => {
            const G = Iu(B, T);
            return G.position.set(x, 0, w), G;
          });
        }
        if (k.visible && k.type === D.Ice) {
          const B = (k.ice ?? 0) <= Jn;
          this.placeProp(`ice:${I}`, `${B}`, () => n(uo(m, B), x, w));
        }
        const O = t.works?.gates?.find((B) => B.x === x && B.y === w);
        O && this.placeProp(`dropgate:${I}`, `${!!O.down}`, () => {
          const B = n(Vh(!!O.down), x, w);
          return B.rotation.y = Nh(t, x, w) ? 0 : Math.PI / 2, B;
        });
        const $ = t.works?.vents?.find((B) => B.x === x && B.y === w);
        $ && this.placeProp(`vent:${I}`, `${k.heat ?? 0}:${!!$.iced}`, () => n($h(k.heat ?? 0, !!$.iced, m), x, w));
        const V = k.visible ? t.seeps?.find((B) => B.x === x && B.y === w) : void 0;
        if (V && this.placeProp(`seep:${I}`, V.state ?? "open", () => {
          const B = Do("toxic_vent");
          return V.state === "iced" && B.add(uo(m, !1)), n(B, x, w);
        }), k.visible && (k.oil ?? 0) > 0) {
          const B = k.oil ?? 0;
          this.placeProp(`oil:${I}`, `${B}`, () => {
            const T = Vr(x * 13 + w, B);
            return T.position.set(x, 0, w), T;
          });
        }
        const X = t.flares?.find((B) => B.x === x && B.y === w && B.turns > 0);
        k.visible && X && this.placeProp(`flare:${I}`, X.candle ? `candle${X.turns <= 8 ? ":low" : ""}` : `${X.turns}`, () => {
          const B = X.candle ? $r(X.turns <= 8) : Nr(x * 17 + w, X.turns);
          return B.position.set(x, 0, w), B;
        });
        const J = c.find((B) => B.x === x && B.y === w);
        J && this.placeProp(`gloam:${I}`, J.kind, () => {
          const B = Ur(J.kind);
          return B.position.set(x, 0.03, w), B;
        });
        const tt = t.signs?.find((B) => B.x === x && B.y === w);
        if (tt) {
          const B = t0(tt.id)?.by ?? "flame";
          this.placeProp(`sign:${I}`, `${B}:${!!tt.read}`, () => {
            const T = Od(B, !!tt.read, x * 7919 + w * 104729);
            return T.position.set(x, 0.026, w), T;
          });
        }
        if (k.type === D.DoorSecret) {
          const B = [
            { dx: 1, dz: 0 },
            { dx: -1, dz: 0 },
            { dx: 0, dz: 1 },
            { dx: 0, dz: -1 }
          ];
          for (const T of B) {
            const G = x + T.dx, F = w + T.dz;
            if (G < 0 || F < 0 || G >= t.width || F >= t.height) continue;
            const E = t.tiles[F * t.width + G], _ = u(G, F);
            if (!(!E || !E.explored || _ < 0 || _ === D.Wall || _ === D.Void || _ === D.DoorSecret)) {
              this.placeProp(`crack:${I}`, `${T.dx},${T.dz}`, () => {
                const N = new h.Mesh(Wl((x + w) % 3), o("crackMat"));
                return N.rotation.y = Math.atan2(T.dx, T.dz), N.position.set(x + T.dx * 0.512, 0.52, w + T.dz * 0.512), N;
              }), E.visible && this.placeProp(`draft:${I}`, `${T.dx},${T.dz}`, () => {
                const N = o("draftMat").clone();
                N.userData.shared = !1;
                const Y = new h.Mesh(s("draftGeo"), N);
                return Y.position.set(x + T.dx * 0.54, 0.42, w + T.dz * 0.54), Y.userData.secretDraft = {
                  bx: x + T.dx * 0.52,
                  bz: w + T.dz * 0.52,
                  dx: T.dx,
                  dz: T.dz,
                  phase: (x * 1.7 + w * 2.3) % 6.28
                }, Y;
              });
              break;
            }
          }
        }
      }
    if (this.propOriginIdx = -1, d.length) {
      const w = d.map(({ x: m, y: k }) => `${m},${k}`).join(";");
      this.placeProp("rim:batch", w, () => Ul(d, s("rimGeo"), o("rimMat")));
      const x = El(d, (m, k) => {
        const I = u(m, k);
        return I < 0 || I === D.Void ? null : I === D.Chasm || I === D.CollapsingBridge;
      });
      this.placeProp("rimedge:batch", x.map((m) => `${m.x},${m.y},${m.dx},${m.dy}`).join(";"), () => Ol(x));
    }
    for (const w of t.chests)
      !t.tiles[w.y * t.width + w.x]?.visible || w.opened && w.isMimic || (this.propOriginIdx = w.y * t.width + w.x, this.placeProp(`chest:${w.id}`, `${w.x},${w.y}:${w.opened}:${!!w.isMimic}:${!!w.cursed}`, () => {
        const m = Hr(w.opened, !!w.isMimic), k = `${w.x},${w.y}`;
        m.userData.chestTile = k;
        const I = this.chestOpenAnims.get(k);
        if (I && w.opened && (m.userData.chestLid.rotation.x = po(I.age * I.speed)), w.cursed && !w.opened) {
          const R = new h.Mesh(
            new h.RingGeometry(0.36, 0.44, 6),
            new h.MeshBasicMaterial({ color: 9133302, side: h.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: 0.55, depthWrite: !1 })
          );
          R.rotation.x = -Math.PI / 2, R.position.y = 0.025, m.add(R);
        }
        return m.position.set(w.x, 0, w.y), m;
      }));
    for (const w of t.shrines ?? [])
      t.tiles[w.y * t.width + w.x]?.visible && (this.propOriginIdx = w.y * t.width + w.x, this.placeProp(`shrine:${w.x},${w.y}`, `${w.kind}:${w.used}:${!!w.isMimic}`, () => {
        const m = jr(w.kind, w.used);
        if (!w.used && w.isMimic) {
          const k = new h.Mesh(
            new h.RingGeometry(0.32, 0.42, 24),
            new h.MeshBasicMaterial({ color: 15680580, side: h.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: 0.45, depthWrite: !1 })
          );
          k.rotation.x = -Math.PI / 2, k.position.y = 0.025, m.add(k);
        }
        return m.position.set(w.x, 0, w.y), m;
      }));
    for (const w of t.stations ?? []) {
      const x = w.y * t.width + w.x;
      t.tiles[x]?.explored && (this.propOriginIdx = x, this.placeProp(`station:${w.id}`, `${w.kind}:${w.used}`, () => n(_d(w.kind, w.used), w.x, w.y)));
    }
    for (const w of t.campfires ?? []) {
      const x = w.y * t.width + w.x;
      !t.tiles[x]?.explored || t.strange?.x === w.x && t.strange.y === w.y || (this.propOriginIdx = x, this.placeProp(`campfire:${w.id}`, "", () => n(Ad(), w.x, w.y)), t.tiles[x].visible && (this.placeProp(`campflame:${w.id}`, "", () => n(zd(w.x * 1.7 + w.y), w.x, w.y)), w.npc && !w.npc.traded && this.placeProp(`camper:${w.id}`, w.npc.name, () => {
        const m = Li(w.npc.name);
        return m.position.set(w.x + 0.34, 0, w.y - 0.3), m.userData.phase = w.x + w.y, m;
      })));
    }
    for (const w of t.weakWalls ?? []) {
      if (w.breached || !w.seen) continue;
      const x = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([m, k]) => {
        const I = t.tiles[(w.y + k) * t.width + w.x + m];
        return I?.explored && qa(I.type);
      });
      x.length && (this.propOriginIdx = (w.y + x[0][1]) * t.width + w.x + x[0][0], this.placeProp(`weakwall:${w.x},${w.y}`, x.join(";"), () => n(Dd(x.map(([m, k]) => ({ dx: m, dz: k }))), w.x, w.y)));
    }
    for (const w of t.barrels ?? [])
      !w.intact || !t.tiles[w.y * t.width + w.x]?.visible || (this.propOriginIdx = w.y * t.width + w.x, this.placeProp(`barrel:${w.x},${w.y}`, `${w.kind}`, () => {
        const m = Za(w.kind);
        return m.position.set(w.x, 0, w.y), m;
      }));
    for (const w of t.groundItems) {
      if (!t.tiles[w.y * t.width + w.x]?.visible) continue;
      this.propOriginIdx = w.y * t.width + w.x;
      const m = this.engine.getItemDisplayColor(w.item);
      this.placeProp(`item:${w.item.id}`, `${w.x},${w.y}:${m}:${w.item.templateId}:${w.item.quantity}`, () => {
        const k = fo(w.item, m);
        return k.position.set(w.x, 0, w.y), k.userData.bob = w.x * 2 + w.y, k;
      });
    }
    const f = /* @__PURE__ */ new Map();
    for (const w of t.shopItems) f.set(w.y * t.width + w.x, w);
    const g = t.merchant ? new Set(t.merchant.slots.map((w) => w.y * t.width + w.x)) : null;
    for (const w of t.rooms) {
      if (w.kind !== "shop" || t.merchant?.closed) continue;
      const x = [];
      let m = !1;
      for (let R = w.y + 1; R < w.y + w.h - 1; R++)
        for (let A = w.x + 1; A < w.x + w.w - 1; A++) {
          const O = R * t.width + A;
          t.tiles[O]?.explored && this.visualTileTypes[O] !== 0 && (m = !0), t.tiles[O]?.type === D.Floor && (g ? g.has(O) : f.has(O)) && x.push(O);
        }
      if (!m) continue;
      this.propOriginIdx = -1, this.placeProp(`shop:rug:${w.id}`, `${w.x},${w.y},${w.w},${w.h}`, () => {
        const R = Sd(Math.max(1, w.w - 2.4), Math.max(1, w.h - 2.4));
        return R.position.set(w.x + (w.w - 1) / 2, 0, w.y + (w.h - 1) / 2), R;
      }), x.forEach((R, A) => {
        const O = R % t.width, $ = Math.floor(R / t.width), V = f.get(R);
        t.tiles[R]?.visible && (this.propOriginIdx = R, this.placeProp(`shop:stall:${R}`, V ? `${V.price}:${V.originalPrice ?? ""}:${V.showpiece ?? ""}` : "sold", () => {
          const X = xd(V?.price, V?.isDeal ? V.originalPrice : void 0, A, V?.showpiece);
          return X.position.set(O, 0, $), X;
        }));
      });
      const k = e0(t, w), I = k ? k.y * t.width + k.x : -1;
      if (I >= 0 && t.tiles[I]?.visible) {
        this.propOriginIdx = I;
        const R = I % t.width, A = Math.floor(I / t.width), O = t.merchant?.kind;
        this.placeProp(`shop:merchant:${w.id}`, `${R},${A},${O ?? ""}`, () => {
          const $ = yd(O);
          return $.position.set(R + 0.22, 0, A + 0.22), $.userData.phase = R * 1.3 + A, $;
        });
      }
    }
    for (const w of t.shopItems) {
      if (!t.tiles[w.y * t.width + w.x]?.visible) continue;
      this.propOriginIdx = w.y * t.width + w.x;
      const m = this.engine.getItemDisplayColor(w.item);
      this.placeProp(`shop:${w.item.id}`, `${w.x},${w.y}:${m}`, () => {
        const k = fo(w.item, m);
        return k.position.set(w.x - 0.06, Qt + 0.04, w.y - 0.06), k.scale.setScalar(0.85), k.userData.bob = w.x + w.y, k.userData.bobBase = Qt + 0.04, k.userData.bobAmp = 0.03, k;
      });
    }
    if (t.questNpc && !t.questNpc.rewardClaimed) {
      const w = t.questNpc;
      t.tiles[w.y * t.width + w.x]?.visible && (this.propOriginIdx = w.y * t.width + w.x, this.placeProp("npc", `${w.x},${w.y}:${w.npcName}`, () => {
        const m = pd(w.npcName);
        return m.position.set(w.x, 0, w.y), m.userData.phase = w.x * 1.3 + w.y, m;
      }));
    }
    for (const w of t.sconces ?? [])
      t.tiles[w.fy * t.width + w.fx]?.visible && (this.propOriginIdx = w.fy * t.width + w.fx, this.placeProp(`sconce:${w.id}`, `${w.lit}`, () => {
        const m = Xr(w.lit, w.fx - w.x, w.fy - w.y);
        return m.position.set(w.x, 0, w.y), m;
      }));
    const p = t.inscription;
    p?.seen && (this.propOriginIdx = p.fy * t.width + p.fx, this.placeProp("inscription", `${p.entry}:${!!p.read}:${p.x},${p.y}`, () => {
      const w = Yr(s0(p), !!p.read, p.fx - p.x, p.fy - p.y);
      return w.position.set(p.x, 0, p.y), w;
    }));
    const y = t.wayside;
    y && (t.tiles[y.fy * t.width + y.fx]?.visible || t.tiles[y.y * t.width + y.x]?.visible) && (this.propOriginIdx = y.fy * t.width + y.fx, this.placeProp(`wayside:${y.id}`, `${y.kind}:${!!y.used}`, () => {
      const w = Kr(y.kind, !!y.used, y.fx - y.x, y.fy - y.y);
      return w.position.set(y.x, 0, y.y), w;
    }));
    const b = t.strange;
    b && t.tiles[b.y * t.width + b.x]?.explored && (this.propOriginIdx = b.y * t.width + b.x, this.placeProp(`strange:${b.id}`, `${!!b.done}`, () => {
      const w = Fd(b.id, !!b.done);
      return w.position.set(b.x, 0, b.y), w;
    }));
    const v = t.legacy;
    v && t.tiles[v.y * t.width + v.x]?.explored && (this.propOriginIdx = v.y * t.width + v.x, this.placeProp(`legacy:${v.who.id}`, "", () => {
      const w = $d(i0(v.who.id));
      return w.position.set(v.x, 0, v.y), w;
    }));
    for (const w of t.ways ?? [])
      !w.seen || w.open || !t.tiles[w.fy * t.width + w.fx]?.explored || (this.propOriginIdx = w.fy * t.width + w.fx, this.placeProp(`way:${w.id}`, `${w.worked ?? 0}`, () => {
        const x = Rd(w.id, (w.worked ?? 0) > 0, w.fx - w.x, w.fy - w.y);
        return x.position.set(w.x, 0, w.y), x;
      }));
    const M = t.meeting;
    M && !(M.done && o0(M.id)?.leaves) && t.tiles[M.y * t.width + M.x]?.explored && (this.propOriginIdx = M.y * t.width + M.x, this.placeProp(`meeting:${M.id}`, `${!!M.done}`, () => {
      const w = Gd(M.id, !!M.done);
      return w.position.set(M.x, 0, M.y), w;
    }));
    const C = t.veiled;
    if (C?.seen && t.tiles[C.fy * t.width + C.fx]?.visible) {
      const w = a0(this.engine.state.hero);
      this.propOriginIdx = C.fy * t.width + C.fx, this.placeProp(`veiled:${C.kind}`, `${!!C.used}:${w}`, () => {
        const x = Ld(C.kind, !!C.used, w, C.fx - C.x, C.fy - C.y);
        return x.position.set(C.x, 0, C.y), x;
      });
    }
    for (const w of t.power?.sockets ?? []) {
      if (!t.tiles[w.fy * t.width + w.fx]?.visible) continue;
      this.propOriginIdx = w.fy * t.width + w.fx;
      const x = n0[w.kind].cost, m = t.power.left >= x;
      this.placeProp(`socket:${w.kind}`, `${!!w.on}:${m}`, () => {
        const k = Ac(w.kind, x, !!w.on, m, w.fx - w.x, w.fy - w.y);
        return k.position.set(w.x, 0, w.y), k;
      });
    }
    if (t.breathing) {
      const w = r0(t.breathing);
      for (const [x, m, k, I, R] of [
        ["now", w.now, "aoe", 11006928, 0.55],
        ["next", w.next, "hover", 16639626, w.inTurns <= 1 ? 0.95 : 0.6]
      ])
        t.tiles[m.y * t.width + m.x]?.visible && (this.propOriginIdx = m.y * t.width + m.x, this.placeProp(`breath:${x}`, `${m.x},${m.y}:${R}`, () => {
          const A = te(k, I, 2.9, R);
          return A.rotation.x = -Math.PI / 2, A.position.set(m.x, 0.05, m.y), A;
        }));
    }
    const z = t.explorer;
    z && z.state === "waiting" && t.tiles[z.y * t.width + z.x]?.visible && (this.propOriginIdx = z.y * t.width + z.x, this.placeProp("explorer", `${z.x},${z.y}`, () => {
      const w = md();
      return w.position.set(z.x, 0.02, z.y), w;
    }));
    const L = t.questNpc;
    if (L && L.prisonerX !== void 0 && L.prisonerY !== void 0 && !L.prisonerFreed) {
      const w = L.prisonerX, x = L.prisonerY;
      t.tiles[x * t.width + w]?.visible && (this.propOriginIdx = x * t.width + w, this.placeProp("prisoner", `${w},${x}`, () => {
        const m = fd();
        return m.position.set(w, 0.02, x), m;
      }));
    }
    for (const [w, x] of this.propMap) {
      if (this.propSeen.has(w)) continue;
      const m = t.tiles[x.idx];
      if (!(w.startsWith("fire:") || w.startsWith("gas:") || w.startsWith("draft:")) && m?.explored && !m.visible) continue;
      const I = x.obj.userData.fireLife;
      if (I && m?.visible && I.outAge < ql) {
        Xl(I), this.propSeen.add(w);
        continue;
      }
      this.propsGroup.remove(x.obj), Mt(x.obj), this.propMap.delete(w), this.propStats.removed++;
    }
  }
  /** An additive pool of light lying on the floor (a spell's glow, the level-up's warmth); caller owns it. */
  floorGlow(t, e, s, o, a) {
    const n = ee("glow", s, o, a), r = n.material;
    return r.blending = h.AdditiveBlending, r.depthWrite = !1, n.rotation.x = -Math.PI / 2, n.position.set(t, 0.035, e), n.renderOrder = 3, this.fxGroup.add(n), n;
  }
  /** A turning rune circle on the floor that spreads and fades (level-up). */
  spawnRune(t, e, s, o, a, n, r, l) {
    const d = ee("rune", s, o, 0), c = d.material;
    c.blending = h.AdditiveBlending, d.rotation.x = -Math.PI / 2, d.position.set(t, 0.05, e), d.renderOrder = 4, this.fxGroup.add(d), this.transientFx.push({ mesh: d, age: 0, life: a, kind: "rune", spin: n, grow: r, peak: l });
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
    return this.tmpV3.set(t, 0.3, e).project(this.rig.view), Math.max(-1, Math.min(1, this.tmpV3.x));
  }
  /** The preset of the pool under a point this viewer can see, or null off the water. */
  onWater(t, e) {
    const s = this.engine.getFloor(), o = Math.round(t), a = Math.round(e);
    if (o < 0 || a < 0 || o >= s.width || a >= s.height) return null;
    const n = a * s.width + o, r = s.tiles[n];
    return !r?.visible || r.type !== D.Water ? null : un[ei[this.waterPresets[n]] ?? "sewer"];
  }
  /** One footfall in water: a ring that leans the way the body moves, and droplets kicked ahead of it. */
  wadeFx(t, e, s, o, a, n) {
    const r = this.onWater(e, s);
    if (!r) return;
    const l = t.root.userData.gait === "hover", d = Ms(t.kind ?? ""), c = Math.max(0.6, Math.min(2, t.baseScale)) * (d === "stone" || d === "metal" ? 1.4 : 1), u = c >= 1.3, f = Math.hypot(o, a) || 1, g = t.root.userData.waterFoot = (t.root.userData.waterFoot ?? 1) * -1;
    this.waterRings.add(e - a / f * 0.09 * g, s + o / f * 0.09 * g, (l ? 0.12 : 0.34 * c) * (n ? 1.5 : 1), o, a), !(l || this.particleQuality === "low") && (ot(this.pool, "water", { x: e, y: Kt, z: s, dx: o / f * 0.7, dz: a / f * 0.7, color: r.splash, intensity: (n ? 0.8 : 0.4) * c, scale: 0.5 + 0.12 * c }), u && t !== this.heroVisual && this.splashCue(e, s, n ? 0.7 : 0.45));
  }
  /** Something struck or fell into water: a ring and a splash by its weight. Several cues for one blow count once. */
  waterImpact(t, e, s, o = 0, a = 0) {
    const n = this.onWater(t, e);
    if (!n || this.reduceMotion) return;
    const r = this.lastSplash;
    if (this.elapsed - r.at < 0.12 && Math.hypot(r.x - t, r.z - e) < 0.6) return;
    this.lastSplash = { x: t, z: e, at: this.elapsed }, this.waterRings.add(t, e, s, o, a);
    const l = Math.hypot(o, a) || 1;
    this.combatParticles && ot(this.pool, "water", { x: t, y: Kt, z: e, dx: o / l * 0.5, dz: a / l * 0.5, color: n.splash, intensity: (0.5 + s) * this.combatParticleIntensity * (this.particleQuality === "low" ? 0.5 : 1), scale: 0.6 + s * 0.5 }), this.splashCue(t, e, Math.min(1, s));
  }
  splashCue(t, e, s) {
    const o = this.heroVisual.root.position, a = 1 - Math.hypot(t - o.x, e - o.z) / 10;
    a > 0 && this.callbacks.onAmbientCue?.("splash", this.panOf(t, e), s * a);
  }
  ripple(t, e, s, o = 0.012) {
    if (!ns(this.engine.getFloor(), t, e, 0.03)) return;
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
      const c = 0.03 + (1 - (1 - l) * (1 - l)) * a.max;
      if (!ns(e, a.mesh.position.x, a.mesh.position.z, c)) {
        a.mesh.visible = !1;
        continue;
      }
      a.mesh.scale.setScalar(c), a.mesh.material.opacity = 0.42 * (1 - l) * (1 - l);
    }
    if (this.ambientTimer -= t, this.ambientTimer <= 0 && this.callbacks.onAmbientField) {
      this.ambientTimer = 0.4;
      let a = 1 / 0, n = s.x, r = s.z;
      for (const v of this.torchLights) {
        if (!v.flame.visible) continue;
        const M = Math.hypot(v.x - s.x, v.y - s.z);
        M < a && (a = M, n = v.x, r = v.y);
      }
      for (const v of this.themeGlows) {
        if (v.flick < 0.9 || v.size < 1 || !e.tiles[v.idx]?.visible) continue;
        const M = Math.hypot(v.x - s.x, v.z - s.z);
        M < a && (a = M, n = v.x, r = v.z);
      }
      let l = 0;
      for (const v of this.waterCoords)
        Math.abs(v.x - s.x) > 5 || Math.abs(v.y - s.z) > 5 || e.tiles[v.idx].visible && l++;
      const d = Math.round(s.x), c = Math.round(s.z), u = e.tiles[c * e.width + d], f = u && u.roomId >= 0 ? e.rooms.find((v) => v.id === u.roomId) : void 0, g = e.landmark;
      let p, y = 0, b = 0;
      if (g?.found) {
        const v = g.x + (g.w - 1) / 2, M = g.y + (g.h - 1) / 2, C = Math.hypot(v - s.x, M - s.z);
        C < 10 && (p = l0(g.id)?.sound, y = Math.max(0, 1 - C / 10), b = this.panOf(v, M));
      }
      this.callbacks.onAmbientField({
        landmark: p,
        landmarkNear: y,
        landmarkPan: b,
        torch: a === 1 / 0 ? 0 : Math.max(0, 1 - a / 7),
        torchPan: a === 1 / 0 ? 0 : this.panOf(n, r),
        water: Math.min(1, l / 10),
        theme: f ? this.roomThemes.get(f.id) ?? "plain" : "plain",
        space: f ? Math.min(1, f.w * f.h / 70) : 0.1
      });
    }
    for (let a = this.pendingDrips.length - 1; a >= 0; a--) {
      const n = this.pendingDrips[a];
      if (this.elapsed < n.at) continue;
      this.pendingDrips.splice(a, 1);
      const r = Math.round(n.x), l = Math.round(n.z);
      if ((r >= 0 && l >= 0 && r < e.width && l < e.height ? e.tiles[l * e.width + r] : void 0)?.visible) {
        const u = this.onWater(n.x, n.z);
        u ? this.waterRings.add(n.x, n.z, 0.2) : this.ripple(n.x, n.z, 0.22), ot(this.pool, "water", { x: n.x, y: u ? Kt : 0, z: n.z, color: u?.splash, intensity: 0.25, scale: 0.45 });
      }
      const c = Math.hypot(n.x - s.x, n.z - s.z);
      c < 9 && this.callbacks.onAmbientCue?.("drip", this.panOf(n.x, n.z), 1 - c / 9);
    }
    if (!this.atmosphereEnabled || this.particleQuality === "low" || this.reduceMotion) return;
    const o = vc(this.particleQuality, qe());
    if (this.moteSpawnAccum += t, this.moteSpawnAccum >= 0.35) {
      this.moteSpawnAccum = 0;
      const a = Math.round(s.x), n = Math.round(s.z), r = a >= 0 && n >= 0 && a < e.width && n < e.height ? e.tiles[n * e.width + a] : void 0, l = r && r.roomId >= 0 ? this.roomThemes.get(r.roomId) : void 0;
      if (this.builtRegion === "halls" && o.ashEmbers > 0) {
        const d = Math.max(1, Math.round(o.ashEmbers / 14));
        for (let c = 0; c < d; c++) {
          const u = s.x + (Math.random() - 0.5) * 9, f = s.z + (Math.random() - 0.5) * 9, g = Math.round(u), p = Math.round(f), y = g >= 0 && p >= 0 && g < e.width && p < e.height ? e.tiles[p * e.width + g] : void 0;
          if (!y?.visible || y.type === D.Wall || y.type === D.Chasm) continue;
          const b = c % 2 === 0;
          this.pool.emit(u, 0.12 + Math.random() * 0.4, f, (Math.random() - 0.5) * 0.18, 0.45 + Math.random() * 0.4, (Math.random() - 0.5) * 0.18, b ? 7893356 : 16347926, b ? 0.045 : 0.036, 1.8 + Math.random() * 0.8, -0.18, { shape: "soft", turbulence: 0.22, opacity: b ? 0.42 : 0.72 });
        }
      } else if (o.dustMotes > 0 && (l === "collapsed" || l === "shrine" || this.builtRegion === "prison" || this.builtRegion === "metropolis")) {
        const d = Math.max(1, Math.round(o.dustMotes / 12));
        for (let c = 0; c < d; c++) {
          const u = s.x + (Math.random() - 0.5) * 7.5, f = s.z + (Math.random() - 0.5) * 7.5, g = Math.round(u), p = Math.round(f), y = g >= 0 && p >= 0 && g < e.width && p < e.height ? e.tiles[p * e.width + g] : void 0;
          !y?.visible || y.type === D.Wall || y.type === D.Chasm || this.pool.emit(u, 0.45 + Math.random() * 1.15, f, (Math.random() - 0.5) * 0.06, 0.04 + Math.random() * 0.06, (Math.random() - 0.5) * 0.06, 16708551, 0.032, 2.4 + Math.random() * 1, 0, { shape: "soft", turbulence: 0.15, opacity: 0.3 });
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
        const r = n.x + (Math.random() - 0.5) * 0.7, l = n.y + (Math.random() - 0.5) * 0.7, d = this.onWater(r, l);
        if (!d) continue;
        const c = Math.random();
        if (c < d.drips * 0.65) {
          const u = 1.7 + Math.random() * 0.4, f = Math.sqrt(2 * (u - Kt) / 9);
          this.pool.emit(r, u, l, 0, 0, 0, d.splash, 0.03, f + 0.02, 9), this.pendingDrips.push({ x: r, z: l, at: this.elapsed + f });
        } else if (c > 1 - d.bubbles * 0.65) {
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
          const d = Math.random() < 0.7 ? 16756810 : 16769184;
          this.pool.emit(r, 0.02, l, (Math.random() - 0.5) * 0.1, 0.4 + Math.random() * 0.45, (Math.random() - 0.5) * 0.1, d, 0.022 + Math.random() * 0.012, 1.4 + Math.random() * 1, -0.12, { turbulence: 0.22, shape: "spark", opacity: 0.85 });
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
    const e = this.engine.getFloor(), s = this.engine.state.hero, o = qr(s);
    this.heroCloak && (o.hasCloak = !0);
    const a = s.equipment, n = `${s.heroClass}|${a.weapon?.templateId ?? ""}:${s.equipment.weapon?.level ?? 0}:${s.equipment.weapon?.enchant ?? ""}|${a.armor?.templateId ?? ""}:${s.equipment.armor?.tier ?? 1}:${s.equipment.armor?.level ?? 0}|${o.hasShield ? 1 : 0}:${o.hasHelm ? 1 : 0}:${o.hasCloak ? 1 : 0}:${o.hasLantern ? 1 : 0}:${o.lanternLit ? 1 : 0}|${this.heroCloak ?? ""}|${lo(a)}`;
    if (n !== this.heroEquipSig) {
      this.heroEquipSig = n;
      const c = this.heroVisual.root.position.clone(), u = this.heroVisual.body.rotation.y;
      if (this.actorsGroup.remove(this.heroVisual.root), Mt(this.heroVisual.root), this.heroVisual = Ze(s.heroClass, a, 3718648, o), this.heroCloak) {
        const f = this.heroCloak;
        this.heroVisual.root.traverse((g) => {
          (g.name === "heroCape" || g.name === "equippedCloak") && g.material.color.set(f);
        });
      }
      this.heroVisual.root.position.copy(c), this.heroVisual.body.rotation.y = u, this.actorsGroup.add(this.heroVisual.root);
    }
    let r = this.actorPositions.get(s.id);
    if (!r || t ? (r = { curX: s.x, curZ: s.y, targetX: s.x, targetZ: s.y }, this.actorPositions.set(s.id, r), this.heroVisual.root.position.set(s.x, 0, s.y)) : (r.targetX = s.x, r.targetZ = s.y), yi(this.heroVisual.root, s.statuses), this.heroVisual.statusRing) {
      const c = this.getPrimaryStatusColor(s.statuses);
      this.heroVisual.statusRing.visible = c !== null, c !== null && this.heroVisual.statusRing.material.color.setHex(c);
    }
    this.knownDepth !== e.depth && (this.knownFoes = new Set(e.enemies.map((c) => c.id))), this.knownDepth = e.depth;
    const l = /* @__PURE__ */ new Set(), d = [...this.unseenFoes.keys()];
    this.unseenFoes.clear();
    for (const c of e.enemies) {
      if (c.hp <= 0) continue;
      l.add(c.id);
      const u = e.tiles[c.y * e.width + c.x];
      let f = this.actorPositions.get(c.id), g = !1;
      f || (this.actorPositions.set(c.id, f = { curX: c.x, curZ: c.y, targetX: c.x, targetZ: c.y }), g = !this.knownFoes.has(c.id) && dt(e, c.x, c.y), this.knownFoes.add(c.id));
      let p = this.enemyVisuals.get(c.id);
      if ((t || !p && !u?.visible) && (f.thrown = void 0, f.curX = c.x, f.curZ = c.y), f.targetX = c.x, f.targetZ = c.y, p)
        t && p.root.position.set(c.x, 0, c.y);
      else {
        if (!u?.visible) {
          this.unseenFoes.set(c.id, c);
          continue;
        }
        p = this.addEnemyVisual(c), g && (p.rise = 0, this.jumpFx(c.x, c.y, !0));
      }
      if (p.root.visible = !!u?.visible, p.wardenAura && (p.wardenAura.visible = !c.isAlly), p.root.userData.facing = c.facingX !== void 0 || c.facingY !== void 0 ? { x: c.facingX ?? 0, y: c.facingY ?? 0 } : null, p.hpBarBg && p.hpBarFill) {
        const b = Math.max(0.01, c.hp / c.maxHp), v = Qr(c);
        p.hpBarBg.visible = v.visible, p.hpBarFill.material.color.setHex(v.color), p.hpBarFill.scale.x = b, p.hpBarFill.position.x = -(1 - b) * 0.29;
      }
      if (c.isBoss && p.stageWard && p.stageShards) {
        const b = c.bossPhase ?? 1;
        p.baseScale = c.scale * (1 + (b - 1) * 0.07), p.stageWard.visible = !!c.stageWard, p.stageShards.children.forEach((v, M) => v.visible = M < (b - 1) * 2);
      }
      if (c.isBoss && p.aspect && this.bossMood.set(c.id, h0(e, c).map((b) => b.id)), p.telegraphRing && (p.telegraphRing.visible = c.pumpedUp > 0, p.telegraphRing.material.color.setHex(c.pumpedUp >= 2 ? 15680580 : 3800852)), yi(p.root, c.statuses), p.root.userData.mood = F0(c), p.statusRing) {
        const b = this.getPrimaryStatusColor(c.statuses);
        p.statusRing.visible = b !== null, b !== null && p.statusRing.material.color.setHex(b);
      }
      p.sleepSprite && (p.sleepSprite.visible = c.aiState === "sleeping");
      const y = u?.visible && this.engine.state.status === "playing" ? c0(c, e, this.engine.state.hero).kind : null;
      if (p.ready = y ? Zr(y) : 0, p.aims = y === "ranged" || y === "pull", p.intentSprite) {
        const b = this.intentPips && y ? vp(y) : null;
        if (p.intentSprite.visible = b !== null, b) {
          const v = p.intentSprite.material, M = mo(b);
          v.map !== M && (v.map = M, v.needsUpdate = !0);
        }
      }
      p.allyRing && (p.allyRing.visible = !!c.isAlly);
    }
    for (const c of d) !l.has(c) && !this.enemyVisuals.has(c) && this.actorPositions.delete(c);
    for (const [c, u] of this.enemyVisuals.entries())
      if (l.has(c))
        u.root.userData.goneAt !== void 0 && delete u.root.userData.goneAt;
      else {
        if (t) {
          this.dropEnemyVisual(c, u);
          continue;
        }
        u.root.userData.goneAt === void 0 && (u.root.userData.goneAt = performance.now());
        for (const f of [u.hpBarBg, u.statusRing, u.sleepSprite, u.telegraphRing, u.alertSprite, u.intentSprite, u.windupOrb, u.eliteRing, u.allyRing])
          f && (f.visible = !1);
        u.alertTimer = 0;
      }
    if (this.syncEnemyTelegraphs(), this.lastHoverSig = "", this.targeting)
      this.refreshTargeting(), this.aimKey = "", this.hoverTile && this.showHover(this.hoverTile);
    else if (this.byTouch) {
      const c = this.engine.state.hero;
      this.updateKickSpot(this.nearestThreat(c.x, c.y, 2) ?? c);
    }
  }
  addEnemyVisual(t) {
    const e = Jr(t), s = this.actorPositions.get(t.id);
    return e.root.position.set(s?.curX ?? t.x, 0, s?.curZ ?? t.y), this.actorsGroup.add(e.root), this.enemyVisuals.set(t.id, e), this.unseenFoes.delete(t.id), e;
  }
  /** A creature's model; made now if it had none, for one that is about to come into sight. */
  expectEnemy(t) {
    const e = this.unseenFoes.get(t);
    if (!e) return this.enemyVisuals.get(t);
    const s = this.addEnemyVisual(e);
    return s.root.visible = !1, s;
  }
  /**
   * Sculpt the nearest kind of creature this floor still hides, if any. On arrival only those in sight are made: all of
   * a floor's creatures at once took a third of a second.
   */
  sculptAhead() {
    const t = this.engine.state.hero;
    let e, s = 1 / 0;
    for (const o of this.unseenFoes.values()) {
      const a = Math.max(Math.abs(o.x - t.x), Math.abs(o.y - t.y));
      a < s && !tl(o) && (s = a, e = o);
    }
    return e && el(e), !!e;
  }
  /** Get something ready for later, if nothing has happened for a moment and nothing is waiting to be shown. */
  prepareAhead(t) {
    t - this.lastEventAt < 200 || t - this.lastPreparedAt < 90 || this.propsLate || this.contextLost || (!this.sculptAhead() && !this.callbacks.onQuiet?.() && !this.shaderWarmup.done && this.shaderWarmup.step(this.scene, this.rig.view, this.postEnabled ? this.composerTarget : null), this.lastPreparedAt = performance.now());
  }
  dropEnemyVisual(t, e) {
    this.actorsGroup.remove(e.root), Mt(e.root), this.enemyVisuals.delete(t), this.actorPositions.delete(t);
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
    const s = t.enemies.find((f) => f.isBoss && f.hp > 0 && f.windup?.turns);
    if (!s) return;
    const o = e.filter((f) => f.sourceEnemyId === s.id), a = new Set(o.map((f) => f.y * t.width + f.x)), n = [];
    for (const f of o)
      for (const [g, p] of [[1, 0], [-1, 0], [0, 1], [0, -1]])
        a.has((f.y + p) * t.width + f.x + g) || n.push({ x: f.x + g * 0.48, z: f.y + p * 0.48, across: p !== 0 });
    if (!n.length) return;
    const r = o.some((f) => f.severity === "critical"), l = s.windup?.pose === "command", d = new h.InstancedMesh(
      new h.PlaneGeometry(1, r ? 0.13 : 0.06).rotateX(-Math.PI / 2),
      new h.MeshBasicMaterial({ color: l ? 12891645 : r ? 16731453 : 16757575, transparent: !0, opacity: r ? 0.95 : 0.8, depthWrite: !1, toneMapped: !1 }),
      n.length
    ), c = new h.Matrix4(), u = new h.Matrix4().makeRotationY(Math.PI / 2);
    n.forEach((f, g) => {
      c.identity(), f.across || c.copy(u), c.setPosition(f.x, 0.05, f.z), d.setMatrixAt(g, c);
    }), d.renderOrder = 3, d.frustumCulled = !1, this.telegraphGroup.add(d);
  }
  syncEnemyTelegraphs() {
    for (const o of [...this.telegraphGroup.children])
      this.telegraphGroup.remove(o), o instanceof h.Mesh && (o.geometry.dispose(), o.material.dispose());
    this.telegraphMeshes = [];
    for (const o of this.enemyVisuals.values())
      o.windupKind = o.aims ? "ranged" : o.ready ? "melee" : "none";
    const t = this.engine.state.status === "playing", e = this.engine.getFloor();
    this.addWardTethers(e);
    const s = t ? d0(e, this.engine.state.hero) : [];
    if (this.fadeBrokenMarks(e, s), this.warnHero(s.find((o) => o.kind === "aoe" && o.x === this.engine.state.hero.x && o.y === this.engine.state.hero.y)?.severity ?? null), s.length !== 0) {
      this.outlineGuardianMarks(e, s);
      for (const o of s) {
        const a = this.enemyVisuals.get(o.sourceEnemyId);
        a && (o.severity === "critical" ? a.windupKind = "critical" : o.kind === "aoe" && a.windupKind !== "critical" ? a.windupKind = "aoe" : o.kind === "ranged" && a.windupKind === "none" ? a.windupKind = "ranged" : o.kind === "melee" && a.windupKind === "none" && (a.windupKind = "melee"));
        const n = o.kind === "aoe" ? o.severity === "critical" ? 14239534 : 12607791 : o.kind === "ranged" ? 12945978 : 11879727, r = o.severity === "critical" ? 0.92 : o.kind === "aoe" ? 0.78 : 0.68, l = o.kind === "ranged" ? "hazard_rune" : "hazard_cracked", d = te(l, n, o.kind === "ranged" ? 0.86 : 0.94, r);
        if (d.renderOrder = 2, d.rotation.x = -Math.PI / 2, d.position.set(o.x, 0.032, o.y), this.telegraphGroup.add(d), this.telegraphMeshes.push({
          mesh: d,
          baseOpacity: r,
          speed: o.severity === "critical" ? 4.2 : 2.2,
          phase: (o.x * 0.7 + o.y * 0.9) % 6.28
        }), this.shapeCues) {
          const c = new h.MeshBasicMaterial({ color: 16775149, transparent: !0, opacity: 0.85, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0 }), u = o.kind === "ranged" ? [{ geo: new h.RingGeometry(0.15, 0.21, 20), z: 0 }] : o.kind === "melee" ? [
            { geo: new h.PlaneGeometry(0.46, 0.065), z: Math.PI / 4 },
            { geo: new h.PlaneGeometry(0.46, 0.065), z: -Math.PI / 4 }
          ] : [{ geo: new h.RingGeometry(0.12, 0.19, 4), z: 0 }];
          for (const f of u) {
            const g = new h.Mesh(f.geo, c);
            g.rotation.x = -Math.PI / 2, g.rotation.z = f.z, g.position.set(o.x, 0.044, o.y), this.telegraphGroup.add(g);
          }
        }
      }
    }
  }
  /**
   * "Am I standing in it?" The hero's own body hides the mark underfoot, and people misread it (roadmap TW-104). So that
   * tile is filled as well as marked, and while the blow lands next turn the foe's badge stands over the hero too. Only
   * for what can be stepped out of: a neighbour's plain blow marks the tile as before.
   */
  warnHero(t) {
    const e = t === "critical";
    if (e && !this.heroWarning && (this.heroWarning = new h.Sprite(new h.SpriteMaterial({ map: mo("charge"), transparent: !0, depthTest: !1, toneMapped: !1 })), this.heroWarning.scale.set(0.46, 0.46, 1), this.heroWarning.renderOrder = 12), this.heroWarning && (this.heroWarning.visible = e, e && this.heroWarning.parent !== this.heroVisual.root && this.heroVisual.root.add(this.heroWarning), this.heroWarning.position.set(0, 1.42, 0)), !t) return;
    const s = this.engine.state.hero, o = e ? 0.62 : 0.3, a = new h.Mesh(new h.PlaneGeometry(0.96, 0.96), new h.MeshBasicMaterial({ color: 16726815, transparent: !0, opacity: o, depthWrite: !1, toneMapped: !1 }));
    a.renderOrder = 2, a.rotation.x = -Math.PI / 2, a.position.set(s.x, 0.034, s.y), this.telegraphGroup.add(a), this.telegraphMeshes.push({ mesh: a, baseOpacity: o, speed: e ? 4.2 : 2.2, phase: (s.x * 0.7 + s.y * 0.9) % 6.28 });
  }
  /** #2726: the pot rises a step with each ingredient, then flares once in the colour of what came out and settles. */
  animateBrews(t) {
    for (let e = this.brews.length - 1; e >= 0; e--) {
      const s = this.brews[e], o = s.age;
      s.age += t * this.animSpeed;
      const a = this.engine.getFloor(), n = this.propMap.get(`pot:${s.y * a.width + s.x}`)?.obj.getObjectByName("potLiquid"), r = 0.16 * s.parts, l = s.age >= r + 0.9;
      if (n) {
        const d = Math.min(s.parts, Math.floor(s.age / 0.16) + 1), c = Math.max(0, Math.min(1, (s.age - r - 0.35) / 0.5));
        n.position.y = l || this.reduceMotion ? 0 : d / s.parts * 0.05 * (1 - c);
        const u = n.children[0].material, f = l ? 0 : Math.max(0, Math.min(1, (s.age - r) / 0.12)) * (1 - c);
        u.color.setHex(go.color).lerp(new h.Color(s.color), f), u.emissive.setHex(go.emissive).lerp(new h.Color(s.color), f * 0.8);
      }
      if (o < r && s.age >= r && a.tiles[s.y * a.width + s.x]?.visible) {
        if (this.combatParticles) for (let d = 0; d < 9; d++) this.pool.emit(s.x + (Math.random() - 0.5) * 0.3, 0.55, s.y + (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.5, 0.9 + Math.random() * 0.6, (Math.random() - 0.5) * 0.5, s.color, 0.05, 0.6, 1.2, { shape: "soft" });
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
        for (const { x: l, y: d } of a) {
          if (!t.tiles[d * t.width + l]?.visible) continue;
          const c = te("hazard_cracked", 9147297, 0.94, 0.6);
          c.rotation.x = -Math.PI / 2, c.position.set(l, 0.034, d), this.fxGroup.add(c), this.transientFx.push({ mesh: c, age: 0, life: 0.45, kind: "rune", peak: 0.6, grow: [1, 0.35] });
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
        memory: ta(this.scene)
      }));
    } catch {
    }
    this.contextLost = !0, this.contextLossCount++, this.autoGov?.capAt("low"), this.dropRehearsal(), this.programKeeper.clear(), this.shaderWarmup.reset(), this.gpuTimer?.dispose(), this.gpuTimer = null, this.recoveryBanner.show("Restoring dungeon view…"), this.callbacks.onContextLost?.(), this.armContextWatch();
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
    this.contextLost = !1, this.programKeeper.clear(), this.shaderWarmup.reset();
    const t = this.renderer.getContext();
    this.gpuTimer = this.renderer.capabilities.isWebGL2 ? new jo(t, eo(qe(), this.gpuNameCached)) : null, window.clearTimeout(this.contextLostTimer), this.scene.traverse((r) => {
      const l = r.material, d = Array.isArray(l) ? l : l ? [l] : [];
      for (const c of d) {
        const u = c;
        for (const f of [u.map, u.normalMap, u.emissiveMap, u.roughnessMap, u.metalnessMap, u.alphaMap, u.aoMap, u.bumpMap, u.envMap])
          f && (f.needsUpdate = !0);
      }
    }), this.tileLight && (this.tileLight.texture.needsUpdate = !0), this.lavaMask && (this.lavaMask.texture.needsUpdate = !0), this.wallOcclusion && (this.wallOcclusion.texture.needsUpdate = !0), this.vision && (this.vision.texture.needsUpdate = !0), this.shoreTex && (this.shoreTex.needsUpdate = !0), this.waterField && (this.waterField.texture.needsUpdate = !0), this.textures.waterNormal.needsUpdate = !0, this.mistTex && (this.mistTex.needsUpdate = !0);
    const e = Math.max(1, this.container.clientWidth), s = Math.max(1, this.container.clientHeight), o = this.postEnabled ? e : 1, a = this.postEnabled ? s : 1, n = this.postEnabled ? this.composerTarget.samples : 0;
    this.composerTarget.dispose(), this.bloomPass.dispose(), this.outputPass.dispose(), this.composer.dispose(), this.composerTarget = new h.WebGLRenderTarget(o, a, { samples: n }), this.bloomPass = new ve(new h.Vector2(o, a), 0.16, 0.24, 0.88), this.composer = this.buildComposer(this.composerTarget), this.handleResize(), this.builtDepth = -1, this.shadowDirty = !0, this.singlePassDirty = !0, this.rebuildFloor(), this.poke(), this.recoveryBanner.hide(), this.callbacks.onContextRestored?.();
  }
  /**
   * On-device benchmark (§16): for each preset, render continuously for `seconds` while the camera orbits the hero
   * and particle bursts stand in for combat, then report rendered-frame timing and load. Restores quality and
   * camera afterwards; automatic quality step-down is held off while it runs. Presentation only.
   */
  async runBenchmark(t, e, s) {
    const o = this.gfxQuality, a = { ...this.graphicsOverrides }, n = this.rig.targetYaw, r = this.fpsAutoChecked, l = this.isModalPaused();
    l && this.setModalPaused(!1), this.fpsAutoChecked = !0, this.autoHold = !0;
    const d = [];
    try {
      for (let c = 0; c < t.length; c++) {
        const u = t[c];
        this.setGraphicsQuality(u, {}), await new Promise((z) => setTimeout(z, 1500));
        const f = [];
        let g = 0, p = 0, y = 0, b = 0, v = 0, M = 0;
        await new Promise((z) => {
          const L = (w) => {
            M || (M = w), b && f.push(w - b), b = w;
            const x = (w - M) / 1e3;
            if (this.rig.targetYaw = n + x * 0.35, this.poke(), x - v >= 0.5) {
              v = x;
              const k = this.engine.state.hero, I = x * 3;
              ot(this.pool, x % 2 < 1 ? "impactSparks" : "fire", { x: k.x + Math.cos(I), z: k.y + Math.sin(I), intensity: 2 });
            }
            const m = this.pacer.getPerfSnapshot();
            m.cpuMs && (g += m.cpuMs, p++), y = Math.max(y, this.pool.live), s?.(u, (c + Math.min(1, x / e)) / t.length), x >= e && f.length > 0 ? z() : requestAnimationFrame(L);
          };
          requestAnimationFrame(L);
        }), this.memoryEstimate = null;
        const C = this.getPerfStats();
        d.push({
          quality: u,
          seconds: e,
          frames: al(f),
          cpuMs: p ? Math.round(g / p * 10) / 10 : 0,
          gpuMs: C.gpuMs,
          calls: C.calls,
          triangles: C.triangles,
          resolution: C.resolution,
          memoryMiB: (C.memory.textureBytes + C.memory.geometryBytes + C.memory.targetBytes) / 1048576,
          peakParticles: y
        });
      }
    } finally {
      this.rig.targetYaw = n, this.fpsAutoChecked = r, this.setGraphicsQuality(o, a), this.autoHold = !1, this.autoGov?.sync(o, performance.now() / 1e3), l ? this.setModalPaused(!0) : this.poke();
    }
    return d;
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
    const e = this.rig.view;
    let s = 0;
    const o = (a) => {
      a && (a.root.getWorldPosition(this.lodPoint), s += pc(a.root, fc(e, this.lodPoint, this.lodBuffer.y), this.lodPixels));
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
      const r = this.renderer.shadowMap.enabled && this.dirLight.castShadow ? this.dirLight.shadow.mapSize.x * this.dirLight.shadow.mapSize.y * 4 : 0, l = this.postEnabled ? xc(this.composerTarget) + n.x * n.y * 4 * 2 * (1 + 1 / 3) : 0, d = Math.round(n.x * n.y * 8 + r + l);
      this.memoryEstimate = { ...ta(this.scene), targetBytes: d, at: e };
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
    const s = new h.Vector3(t, 0.5, e).project(this.rig.view);
    return Number.isFinite(s.x) ? Math.max(-1, Math.min(1, s.x * 0.8)) : 0;
  }
  /** Page (client) pixel position of tile (x, y) at item height, or null when it's off screen. */
  screenPoint(t, e) {
    const s = new h.Vector3(t, 0.45, e).project(this.rig.view);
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
   * waiting for input; warm idle targets 30 fps and calm deep idle steps down to 15 fps, and to 8 once nobody has touched it for 45 s (framePacer.ts).
   */
  isBusy(t) {
    return !!(!this.fpsAutoChecked || this.rig.photoMode || this.pacer.isRecentActivity(t) || this.projectiles.length || this.brews.length || this.transientFx.length || this.dyingActors.length || this.floaters.length || this.staggerQueue.length || this.pendingImpacts.length || this.slashes.length || this.fireTransitions > 0 || this.propsLate || this.rig.moving || this.kegRolls.length || this.doorSwingAnims.size || this.chestOpenAnims.size || this.hitStopTime > 0 || this.pacer.checkCameraSignature(this.rig.signature, t));
  }
  onFrameError(t) {
    const e = performance.now();
    if (this.lastFrameErrorAt = e, this.frameErrorTimes = this.frameErrorTimes.filter((s) => e - s < 4e3), this.frameErrorTimes.push(e), this.frameErrorTimes.length === 1 && console.error("[torchworn] render error", t), !(this.frameErrorTimes.length < 3)) {
      if (this.frameErrorTimes = [], this.recoverySteps++, this.recoverySteps === 1)
        try {
          const s = this.postEnabled ? this.gfxQuality === "low" ? "low" : "medium" : void 0;
          s && this.setGraphicsQuality(s, {}), this.resetProps(), this.builtDepth = -1, this.rebuildFloor(), this.syncEntities(!0), this.rig.recenter(!0), this.poke(), this.callbacks.onRenderRecover?.(s);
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
      o.reason === "modal" && (this.lastFrameBusy = !1, this.prepareAhead(t), (this.justArrived || this.tilesDue || this.propsLate) && (this.catchUp(), !this.tilesDue && !this.propsLate && this.pacer.drawOnce()));
      return;
    }
    const a = performance.now();
    this.catchUp(), this.flushStaggered(a);
    const { frameSec: n, rawDt: r } = this.pacer.consumeFrameDelta(t);
    if (this.lastFrameSec = n, this.lastTime = t, !this.fpsAutoChecked && n > 1e-3 && n < 0.25 && (this.fpsSampleFrames += 1, this.fpsSampleTime += n, this.fpsSampleFrames >= 120 && (this.fpsAutoChecked = !0)), this.autoGov && !this.autoHold && !this.rehearsal) {
      const x = this.autoGov.sample(n, t / 1e3, s && this.lastFrameBusy);
      x && this.rehearse(x, t);
    }
    (this.rehearsal || this.rehearsed) && this.stepRehearsal(t), this.lastFrameBusy = s;
    let l = r;
    this.hitStopTime > 0 && !this.reduceMotion && (this.hitStopTime = Math.max(0, this.hitStopTime - r), l = r * 0.08), this.tickKegRolls(l), this.pendingImpacts.advance(l), this.lightPool.step(r), this.elapsed += l, this.flameWarn && (this.flameWarn.material.opacity = 0.22 + 0.14 * Math.sin(this.elapsed * 4));
    for (const x of this.matchSpin)
      x.rotation.y += l * 1.6, x.position.y = x.userData.baseY + Math.sin(this.elapsed * 2.4 + x.position.x) * 0.05;
    if (this.telegraphMeshes.length > 0)
      for (const x of this.telegraphMeshes) {
        const m = x.mesh.material;
        this.reduceMotion ? m.opacity = x.baseOpacity : m.opacity = x.baseOpacity * (0.8 + 0.2 * Math.sin(this.elapsed * x.speed + x.phase));
      }
    this.rig.turn(l) && (this.wallCutawaySettled = !1, this.updateWallCutaway(this.engine.getFloor(), !1), this.updateDecor(this.engine.getFloor(), !1));
    const d = (x, m) => fp(this, x, m, l, r);
    d(this.engine.state.hero.id, this.heroVisual), this.engine.state.hero.sneaking && this.heroDeathProgress === 0 && (this.heroVisual.body.scale.y = this.heroVisual.baseScale * 0.84);
    const u = (this.engine.state.hero.shield > 0 || this.engine.state.hero.statuses.some((x) => x.kind === "barkskin")) && this.heroDeathProgress === 0 ? 1 : 0;
    if (this.shieldFade += (u - this.shieldFade) * Math.min(1, r * 5), this.shieldFlare = Math.max(0, this.shieldFlare - r * 3), this.heroVisual.shieldBarrier) {
      this.heroVisual.shieldBarrier.visible = this.shieldFade > 0.02;
      const x = this.heroVisual.shieldBarrier.material;
      x.uniforms?.uTime && (x.uniforms.uTime.value = this.elapsed), x.uniforms?.uFade && (x.uniforms.uFade.value = this.shieldFade), x.uniforms?.uFlare && (x.uniforms.uFlare.value = this.shieldFlare);
    }
    if (this.heroVisual.shieldPivot && this.heroDeathProgress === 0) {
      const x = (this.heroVisual.blockT ?? 0) > 0 || this.heroVisual.hitFlash > 0.4, m = this.heroVisual.lunge.t > 0 && !this.reduceMotion ? Qa(this.heroVisual.lunge.style ?? "lunge", 1 - this.heroVisual.lunge.t, this.heroVisual.missed) : null, k = x ? -0.18 : -0.54 + (m?.offhandY ?? 0), I = -0.32 + (m?.offhandX ?? 0), R = x ? 0.27 : 0.2;
      this.heroVisual.shieldPivot.rotation.y += (k - this.heroVisual.shieldPivot.rotation.y) * Math.min(1, l * 12), this.heroVisual.shieldPivot.rotation.x += (I - this.heroVisual.shieldPivot.rotation.x) * Math.min(1, l * 12), this.heroVisual.shieldPivot.position.z += (R - this.heroVisual.shieldPivot.position.z) * Math.min(1, l * 12);
    }
    if (this.engine.state.hero.hp <= 0 || this.engine.state.status === "dead") {
      this.heroDeathProgress = Math.min(1, this.heroDeathProgress + r * 0.85);
      const x = 1 - Math.pow(1 - this.heroDeathProgress, 3);
      this.heroVisual.body.rotation.z = x * (Math.PI / 2.05), this.heroVisual.body.position.y = -x * 0.14, this.reduceMotion || this.rig.pullBack(x, r);
    } else this.heroDeathProgress > 0 && (this.heroDeathProgress = 0, this.heroVisual.body.rotation.z = 0, this.handleResize());
    for (const [x, m] of this.allyVisuals.entries())
      if (d(x, m), m.root.userData.downed) {
        const k = L0(this.elapsed, m.breath ?? 0, this.reduceMotion);
        m.body.rotation.z = k.roll, m.body.scale.set(m.baseScale * (1 - k.breath * 0.4), m.baseScale * (1 + k.breath), m.baseScale * (1 - k.breath * 0.4));
      }
    const g = performance.now();
    for (const [x, m] of this.enemyVisuals.entries()) {
      const k = m.root.userData.goneAt;
      if (k !== void 0 && g - k > 1500) {
        this.dropEnemyVisual(x, m);
        continue;
      }
      d(x, m);
    }
    for (let x = this.dyingActors.length - 1; x >= 0; x--) {
      const m = this.dyingActors[x];
      m.age += l;
      const k = Math.min(1, m.age / m.duration);
      ju(m.fall, k, l);
      const { x: I, z: R } = m.root.position;
      m.root.visible = dt(this.engine.getFloor(), Math.round(I), Math.round(R)), m.root.visible && m.dust && k > B0(m.fall.style) && (m.dust = !1, this.dustPuff(I + Math.sin(m.fall.blow) * 0.3, R + Math.cos(m.fall.blow) * 0.3, 5)), k >= 1 && (this.actorsGroup.remove(m.root), Mt(m.root), this.dyingActors.splice(x, 1));
    }
    if (this.bleedDripAccum += l, this.bleedDripAccum >= 0.42) {
      this.bleedDripAccum = 0;
      const x = this.engine.state.hero;
      if (x.hp > 0 && x.statuses.some((k) => k.kind === "bleeding")) {
        const k = this.heroVisual.root.position;
        this.spawnBurst(k.x, 0.38, k.z, 14427686, 2);
      }
      const m = this.engine.getFloor();
      for (const k of m.enemies)
        if (k.hp > 0 && k.statuses.some((I) => I.kind === "bleeding")) {
          const I = this.enemyVisuals.get(k.id);
          I && I.root.visible && this.spawnBurst(I.root.position.x, 0.35, I.root.position.z, 14427686, 2);
        }
    }
    const p = this.heroVisual.root.position;
    this.heroLight.position.set(
      p.x + Math.sin(this.rig.yaw) * lt.HERO_LIGHT_OFFSET,
      1.68,
      p.z + Math.cos(this.rig.yaw) * lt.HERO_LIGHT_OFFSET
    );
    const y = this.engine.state.hero, b = ph(this.torchState, {
      heroId: y.id,
      stance: m0(y),
      guttering: f0(y),
      fuel: p0(y),
      dimAt: w0,
      dt: r,
      time: this.elapsed,
      reducedMotion: this.reduceMotion || this.steadyFlame
    });
    this.torchGlow = b.glow;
    const v = b.flicker, M = b.dark;
    if (this.levelGlow = Math.max(0, this.levelGlow - r / 1.6), this.heroLight.intensity = Math.max(0, 7.6 + v) * this.torchGlow * b.sputter + this.levelGlow * this.levelGlow * 6, this.heroLight.distance = (lt.HERO_LIGHT_RANGE + 1) * (0.45 + 0.55 * this.torchGlow), this.heroLight.color.copy(lt.TORCH_WARM).lerp(lt.TORCH_EMBER, Math.max(0, Math.min(1, (0.35 - this.torchGlow) / 0.3))), this.levelGlow > 0 && this.heroLight.color.lerp(lt.LEVEL_GOLD, this.levelGlow * 0.7), this.bounceLight.position.set(p.x, 0.22, p.z), this.bounceLight.color.copy(lt.BOUNCE_WARM).lerp(lt.BOUNCE_COOL, M), this.bounceLight.intensity = Math.max((1.15 + v * 0.12) * (0.35 + 0.65 * this.torchGlow) * b.sputter, 0.62 * M), this.hemiLight.color.copy(this.hemiBase.sky).lerp(lt.DARK_SKY, M * 0.65), this.hemiLight.groundColor.copy(this.hemiBase.ground).lerp(lt.DARK_GROUND, M * 0.5), this.hemiLight.intensity = this.hemiBase.intensity, this.applyMood(r), this.vision && ec(this.vision, r, b.visionFade), !this.reduceMotion && this.heroVisual.root.visible) {
      const x = p.x + Math.sin(this.rig.yaw) * 0.32 + Math.cos(this.rig.yaw) * 0.18, m = p.z + Math.cos(this.rig.yaw) * 0.32 - Math.sin(this.rig.yaw) * 0.18;
      for (let k = 0; k < b.embers; k++)
        this.pool.emit(
          x + (Math.random() - 0.5) * 0.12,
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
      for (let k = 0; k < b.smoke; k++)
        this.pool.emit(
          x + (Math.random() - 0.5) * 0.08,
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
    if (this.placeShadowLight(p.x, p.z), this.rimLight.target.position.set(p.x, 0.4, p.z), this.rimLight.position.set(
      p.x - Math.sin(this.rig.yaw + 0.42) * 16,
      9.5,
      p.z - Math.cos(this.rig.yaw + 0.42) * 16
    ), this.atmosphereEnabled && this.mistInst && this.mistPatches.length > 0) {
      const x = this.engine.getFloor();
      let m = !1;
      for (let k = 0; k < this.mistPatches.length; k++) {
        const I = this.mistPatches[k];
        if (!x.tiles[I.idx]?.visible) {
          this.mistHadVisible && this.mistInst.setMatrixAt(k, this.hiddenMatrix);
          continue;
        }
        m = !0;
        const A = this.reduceMotion ? 0 : Math.sin(this.elapsed * I.speed + I.phase) * 0.32, O = this.reduceMotion ? 0 : Math.cos(this.elapsed * I.speed * 0.8 + I.phase * 1.3) * 0.28, $ = this.reduceMotion ? 1 : 0.92 + Math.sin(this.elapsed * 0.75 + I.phase) * 0.1, V = I.scale * $;
        this.tmpObj.position.set(I.x + A, I.baseY, I.z + O), this.tmpObj.rotation.set(0, I.phase + (this.reduceMotion ? 0 : this.elapsed * 0.04), 0), this.tmpObj.scale.set(V, 1, V), this.tmpObj.updateMatrix(), this.mistInst.setMatrixAt(k, this.tmpObj.matrix);
      }
      (m || this.mistHadVisible) && (this.mistInst.instanceMatrix.needsUpdate = !0, this.mistHadVisible = m), this.tmpObj.rotation.set(0, 0, 0);
    }
    for (let x = 0; x < this.veinMats.length; x++)
      this.veinMats[x].emissiveIntensity = 0.55 + Math.sin(this.elapsed * 1.6 + x) * 0.35;
    if (this.seamPulse && (this.seamPulse.value = this.reduceMotion ? 1 : 1 + Math.sin(this.elapsed * 1.6) * 0.22), this.waterUniforms.uWaterTime.value = this.reduceMotion ? 0 : this.elapsed, this.waterUniforms.uWaterSwell.value = this.reduceMotion ? 0 : 1, this.waterRings.step(l), this.textures.lava.offset.set(this.elapsed * 0.05, -this.elapsed * 0.04), this.lavaUniforms.uLavaTime.value = this.reduceMotion ? 0 : this.elapsed, this.fissurePulse.value = this.reduceMotion ? 1 : 0.9 + Math.sin(this.elapsed * 0.9) * 0.1, this.wallInst && this.wallScales.length === this.wallCoords.length) {
      const x = this.engine.getFloor();
      let m = "";
      if (this.allyVisuals.size > 0)
        for (const I of this.allyVisuals.values())
          m += `|${I.root.position.x * 20 | 0},${I.root.position.z * 20 | 0}`;
      const k = `${this.builtDepth}|${this.engine.state.turn}|${p.x * 20 | 0},${p.z * 20 | 0}|${this.rig.yaw * 100 | 0}${m}`;
      if (k !== this.wallCutawayKey && (this.wallCutawayKey = k, this.wallCutawaySettled = !1), !this.wallCutawaySettled) {
        const I = x.inscription, R = I?.seen && this.propMap.get("inscription")?.obj, A = -Math.sin(this.rig.yaw), O = -Math.cos(this.rig.yaw);
        let $ = !1;
        const V = Math.min(1, l * 10);
        for (let X = 0; X < this.wallCoords.length; X++) {
          const { x: J, y: tt, idx: B } = this.wallCoords[X];
          if (!this.wallShown[B]) continue;
          const T = J - p.x, G = tt - p.z;
          let F = T * A + G * O < -0.2 && T * T + G * G < 27.04;
          if (!F && this.allyVisuals.size > 0)
            for (const N of this.allyVisuals.values()) {
              const Y = J - N.root.position.x, q = tt - N.root.position.z;
              if (Y * A + q * O < -0.2 && Y * Y + q * q < 12.96) {
                F = !0;
                break;
              }
            }
          const E = F ? 0.22 : 1, _ = this.wallScales[X];
          if (Math.abs(E - _) > 5e-3) {
            const N = _ + (E - _) * V;
            this.wallScales[X] = N, this.placeWall(X, N), $ = !0;
          }
          R && I.x === J && I.y === tt && (R.scale.y = this.wallScales[X]);
        }
        $ ? (this.flushWalls(), this.shadowDirty = !0) : this.wallCutawaySettled = !0;
      }
    }
    for (const x of this.ambientMotes) {
      const m = this.torchPool.length ? this.torchPool[x.torchIdx % this.torchPool.length] : null, k = m && m.torch >= 0 && m.level > 0.3 ? this.torchLights[m.torch] : void 0;
      if (this.atmosphereEnabled && !this.reduceMotion && this.particleQuality !== "low" && !!(k && k.flame.visible) && k) {
        const R = (this.elapsed * x.speed + x.phase) % 1;
        this.emberCol.setHex(16773572).lerp(this.emberTint.setHex(this.emberHex), Math.min(1, R * 1.8)), R > 0.6 && this.emberCol.multiplyScalar(1 - (R - 0.6) * 1.2);
        const A = 0.04 + R * 0.08, O = Math.min(1, R * 8);
        this.pool.setStatic(
          x.slot,
          k.x - 0.04 + x.offX + Math.sin(this.elapsed * 3.5 + x.phase) * A,
          1.02 + R * 0.6 + R * R * 0.15,
          k.y + x.offZ + Math.cos(this.elapsed * 3 + x.phase) * A,
          this.emberCol.getHex(),
          0.05 * O * Math.max(0.1, 1 - R),
          0.85 * (1 - R * R)
        );
      } else
        this.pool.setStatic(x.slot, 0, 0, 0, 0, 0, 0);
    }
    for (let x = this.slashes.length - 1; x >= 0; x--) {
      const m = this.slashes[x];
      if (m.age += l, m.age >= m.duration || !dt(this.engine.getFloor(), Math.round(m.mesh.position.x), Math.round(m.mesh.position.z)))
        this.fxGroup.remove(m.mesh), Mt(m.mesh), this.slashes.splice(x, 1);
      else {
        const k = m.age / m.duration;
        m.mesh.scale.setScalar(0.9 + k * 0.35), m.sweepZ && m.sweepBaseZ !== void 0 && (m.mesh.rotation.z = m.sweepBaseZ + m.sweepZ * (k - 0.5));
        const I = (m.alpha ?? 1) * Math.pow(1 - k, 1.5);
        m.mesh.material.opacity = I;
        for (const R of m.mesh.children) R.material.opacity = I;
      }
    }
    for (const x of this.torchLights) {
      if (!x.flame.visible) continue;
      if (this.reduceMotion) {
        x.flame.scale.setScalar(1), x.flame.rotation.set(0, 0, 0);
        continue;
      }
      const m = this.elapsed, k = x.phase, I = Go(m, k, !1), R = I * 0.32 + Math.sin(m * 23.7 + k * 2.1) * 0.04, A = 1 + I * 0.16, O = 1 - I * 0.055;
      x.flame.scale.set(O, A, O), x.flame.rotation.z = Math.sin(m * 2.3 + k) * 0.09 + Math.sin(m * 6.1 + k * 1.7) * 0.04, x.flame.rotation.x = Math.cos(m * 1.9 + k * 0.8) * 0.06;
      const [$, V, X] = x.flame.children;
      $ && ($.rotation.y = m * 1.6 + k), V && (V.rotation.y = -m * 2.4 + k, V.scale.set(0.85, 1.2 + Math.sin(m * 19 + k) * 0.1, 0.85)), X && (X.position.x = Math.sin(m * 7.3 + k * 1.9) * 0.02, X.position.y = 0.15 + Math.sin(m * 11 + k) * 0.025, X.scale.y = 0.8 + Math.max(0, R) * 1.4);
    }
    if (this.updateTorchPool(l), this.updateCelebration(l), this.updateGlow(), this.doorSwingAnims.size > 0) {
      this.shadowDirty = !0;
      for (const [x, m] of this.doorSwingAnims.entries()) {
        m.age += r;
        const k = Math.min(1, m.age / m.duration), I = 1 - Math.pow(1 - k, 3), R = m.opening ? I : 1 - I;
        for (const A of this.propsGroup.children)
          if (A.userData.doorKey === x) {
            const O = A.userData.doorHinge ?? A;
            O.rotation.y = A.userData.doorBaseYaw + R * ia;
          }
        k >= 1 && this.doorSwingAnims.delete(x);
      }
    }
    if (this.chestOpenAnims.size > 0) {
      this.shadowDirty = !0;
      for (const [x, m] of this.chestOpenAnims.entries()) {
        m.age += r;
        const k = m.age * m.speed;
        if (!m.glinted && k >= sl) {
          m.glinted = !0;
          const [I, R] = x.split(",").map(Number);
          this.chestGlintBurst(I, R);
        }
        for (const I of this.propsGroup.children) {
          if (I.userData.chestTile !== x) continue;
          const R = I.userData.chestLid;
          R && (R.rotation.x = po(k));
        }
        k >= il && this.chestOpenAnims.delete(x);
      }
    }
    this.works.tick(this.elapsed, this.reduceMotion), this.gateFalls.size > 0 && (this.shadowDirty = !0);
    for (const [x, m] of this.gateFalls) {
      const k = this.propMap.get(`dropgate:${x}`)?.obj, I = Math.min(1, (m + l) / 0.22);
      k && (k.position.y = 1.02 * (1 - I * I)), I >= 1 || !k ? this.gateFalls.delete(x) : this.gateFalls.set(x, m + l);
    }
    this.fireSmokeAllowance = Math.min(2, this.fireSmokeAllowance + l * 4), this.fireEmberAllowance = Math.min(4, this.fireEmberAllowance + l * 8), this.fireTransitions = 0, this.fireHalos.length = 0;
    const C = [];
    let z = null;
    for (const x of this.propsGroup.children)
      if (x.userData.bob !== void 0)
        x.position.y = (x.userData.bobBase ?? 0.05) + Math.sin(this.elapsed * 3.5 + x.userData.bob) * (x.userData.bobAmp ?? 0.06), x.rotation.y += l * 1.4;
      else if (x.userData.idle !== void 0) {
        const m = x.userData.phase ?? 0, k = x.children[1];
        if (k && !this.reduceMotion && (k.scale.y = 1 + Math.sin(this.elapsed * 1.7 + m) * 0.012), x.userData.idle) {
          const R = this.heroVisual.root.position;
          let O = Math.atan2(R.x - x.position.x, R.z - x.position.z) - x.rotation.y;
          O = Math.atan2(Math.sin(O), Math.cos(O)), x.rotation.y += O * Math.min(1, l * 2.2);
        }
        if (x.userData.glow) {
          const R = this.reduceMotion ? 1 : 1 + Math.sin(this.elapsed * 13 + m) * 0.12 + Math.sin(this.elapsed * 23.7 + m * 2) * 0.07;
          sd(x, R);
        }
      } else if (x.userData.swayGroup) {
        const m = x.userData.grassTile;
        m && (z ?? (z = this.thingsInView()), Cl(x, Il(m.x, m.y, z, this.rig.yaw), l, this.reduceMotion)), Tl(x, this.elapsed, this.reduceMotion) || vl(x, this.elapsed, this.reduceMotion);
      } else if (x.userData.fireLayers) {
        const m = x.userData.fireLife, k = m ? Kl(m, Math.min(0.5, this.lastFrameSec)) : null, I = x.userData.fireLayers, R = x.userData.fireGlow, A = x.userData.fireMats, O = k ? k.flame : 1;
        if (k && k.stage !== "burning" && k.stage !== "diminishing" && this.fireTransitions++, k?.stage === "out") {
          C.push(x);
          continue;
        }
        if (R) {
          const F = x.userData.firePhase, E = this.reduceMotion ? 1 : 1 + 0.035 * Math.sin(this.elapsed * 7 + F) + 0.025 * Math.sin(this.elapsed * 13.1 + F * 1.7);
          R.scale.setScalar(1.1 * E * (k ? k.glowScale : 1));
        }
        A && k && (A.glow.opacity = 0.9 * k.glowOpacity, A.bed.opacity = 0.6 * k.scorch, A.ember.color.setRGB(0.16 + 0.84 * k.ember, 0.08 + 0.4 * k.ember, 0.05 + 0.09 * k.ember));
        for (const F of I) {
          const [E, _] = F.userData.base, N = F.userData.ph;
          if (F.visible = O > 0.02, !F.visible) continue;
          const Y = this.reduceMotion ? 0 : Math.sin(this.elapsed * 11 + N) * 0.14 + Math.sin(this.elapsed * 17.3 + N * 1.9) * 0.08, q = E * (0.55 + 0.45 * O);
          F.scale.set(q * (1 - Y * 0.35), _ * O * (1 + Y), q * (1 - Y * 0.35)), this.reduceMotion || (F.rotation.x = Math.sin(this.elapsed * 3.1 + N) * 0.09, F.rotation.z = Math.cos(this.elapsed * 2.7 + N) * 0.09);
        }
        const $ = x.position, V = this.engine.getFloor(), X = Math.round($.x), J = Math.round($.z), tt = X >= 0 && J >= 0 && X < V.width && J < V.height && V.tiles[J * V.width + X]?.visible;
        tt && k && this.fireHalos.push({ x: $.x, z: $.z, k: k.glowOpacity * 0.55, s: k.glowScale });
        const B = k ? k.sparkRate : 2.5, T = k ? k.smokeRate : 2, G = 0.2 + 0.25 * Math.max(0.3, O);
        if (tt && this.fireEmberAllowance >= 1 && this.particleQuality !== "low" && !this.reduceMotion && Math.random() < l * B && (this.fireEmberAllowance--, this.pool.emit($.x + (Math.random() - 0.5) * 0.3, G, $.z + (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3, 0.6 + Math.random() * 0.6 + O * 0.4, (Math.random() - 0.5) * 0.3, Math.random() < 0.5 ? 16756800 : 16738848, 0.05, 0.7 + Math.random() * 0.4, -0.6)), tt && this.fireSmokeAllowance >= 1 && this.particleQuality !== "low" && !this.reduceMotion && Math.random() < l * T) {
          this.fireSmokeAllowance--;
          const F = k ? k.stage === "embers" || k.stage === "smoke" : !1;
          this.pool.emit(
            $.x + (Math.random() - 0.5) * 0.16,
            F ? 0.18 : 0.72 * Math.max(0.5, O),
            $.z + (Math.random() - 0.5) * 0.16,
            (Math.random() - 0.5) * 0.18,
            0.38 + Math.random() * 0.2,
            (Math.random() - 0.5) * 0.18,
            F ? 5788236 : 6906202,
            0.09,
            0.9 + Math.random() * 0.4,
            -0.06,
            { opacity: F ? 0.22 : 0.28, turbulence: 0.12, sizeCurve: "expand" }
          );
        }
      } else if (x.userData.flicker !== void 0)
        x.scale.y = 0.85 + Math.sin(this.elapsed * 16 + x.userData.flicker) * 0.25;
      else if (x.userData.poisonSwirl !== void 0) {
        x.rotation.y += l * 0.55;
        for (const m of x.children) {
          const k = m.userData.puffPhase ?? 0, I = m.userData.puffBaseY ?? 0.45, R = m.userData.puffBaseScale ?? 0.65;
          m.position.y = I + Math.sin(this.elapsed * 1.9 + k) * 0.09;
          const A = R * (0.9 + Math.sin(this.elapsed * 1.4 + k) * 0.14);
          m.scale.set(A, A, 1);
        }
      } else if (x.userData.secretDraft) {
        const m = x.userData.secretDraft, k = (this.elapsed * 0.65 + m.phase) % 1;
        x.position.set(
          m.bx + m.dx * k * 0.42 + Math.sin(this.elapsed * 3 + m.phase) * 0.04,
          0.32 + k * 0.25,
          m.bz + m.dz * k * 0.42 + Math.cos(this.elapsed * 3 + m.phase) * 0.04
        );
        const I = x.material;
        I.opacity = Math.sin(k * Math.PI) * 0.36;
      }
    for (const x of C) {
      const m = x.userData.fireKey, k = this.propMap.get(m);
      if (k?.obj !== x) continue;
      this.propsGroup.remove(x), Mt(x), this.propMap.delete(m);
      const I = m.slice(5), [R, A] = I.split(",").map(Number);
      if (this.engine.getFloor().tiles[A * this.engine.getFloor().width + R]?.type === D.Water) continue;
      this.scorchTiles.add(I);
      const O = this.sharedRes(), $ = new h.Mesh(O.fireBedGeo, O.scorchMat);
      $.position.set(R, 9e-3, A), $.rotation.y = (R * 1.7 + A * 2.3) % Math.PI, $.scale.setScalar(0.85), this.propsGroup.add($), this.propMap.set(`scorch:${I}`, { obj: $, sig: "s", idx: k.idx });
    }
    for (let x = this.projectiles.length - 1; x >= 0; x--) {
      const m = this.projectiles[x], k = () => {
        m.glow && (this.fxGroup.remove(m.glow), Mt(m.glow), m.glow = void 0);
      };
      if (!Ue(this.engine.getFloor(), m.from.x, m.from.z, m.to.x, m.to.z)) {
        this.fxGroup.remove(m.mesh), this.projectilePool.release(m.mesh), k(), this.projectiles.splice(x, 1);
        continue;
      }
      if (m.t += l / m.duration, !(m.t < 0))
        if (m.mesh.visible = !0, m.t >= 1)
          this.fxGroup.remove(m.mesh), this.projectilePool.release(m.mesh), k(), this.projectiles.splice(x, 1), this.waterImpact(m.to.x, m.to.z, m.style === "arrow" || m.style === "bolt" ? 0.45 : 0.8, m.to.x - m.from.x, m.to.z - m.from.z);
        else {
          dl(m.mesh, m.from, m.to, m.t, m.style), fl(m.mesh, m.style, this.elapsed, this.reduceMotion || !this.combatFlashes), m.light && m.light.position.set(m.mesh.position.x, m.mesh.position.y + 0.15, m.mesh.position.z), m.glow && (m.glow.position.set(m.mesh.position.x, 0.035, m.mesh.position.z), m.glow.material.opacity = 0.5 * Math.min(1, m.t * 4));
          const I = ml(m.style, m.color);
          if (m.trailAccum += l, m.trailAccum >= I.every) {
            m.trailAccum = 0;
            const R = m.mesh.position;
            this.pool.emit(R.x, R.y, R.z, (Math.random() - 0.5) * I.spread, I.rise, (Math.random() - 0.5) * I.spread, I.color, I.size, I.life, I.gravity, { shape: I.shape });
          }
        }
    }
    this.animateBrews(l);
    for (let x = this.transientFx.length - 1; x >= 0; x--) {
      const m = this.transientFx[x];
      m.age += r;
      const k = m.mesh.userData.effectPath, I = m.kind === "ring" ? 0.34 * (1 + Math.min(1, m.age / m.life) * 3.8) : m.kind === "patch" ? 0.9 : 0, R = k ? Ue(this.engine.getFloor(), ...k) : ns(this.engine.getFloor(), m.mesh.position.x, m.mesh.position.z, I);
      if (m.kind === "echo" && (m.mesh.visible = R), m.age >= m.life || !R && m.kind !== "echo")
        this.fxGroup.remove(m.mesh), Mt(m.mesh), this.transientFx.splice(x, 1);
      else {
        const A = m.age / m.life;
        if (m.kind === "echo") {
          const O = m.mesh, $ = Math.max(0, A);
          O.material.opacity = m.age < 0 ? 0 : (m.peak ?? 0.5) * Math.min(1, $ / 0.18) * Math.min(1, (1 - $) / 0.3);
          const V = m.path, X = $ * (V.length - 1), J = Math.min(V.length - 2, Math.floor(X));
          J >= 0 && O.position.set(V[J].x + (V[J + 1].x - V[J].x) * (X - J), 0, V[J].y + (V[J + 1].y - V[J].y) * (X - J)), O.rotation.y = this.rig.yaw, m.pose === "kneel" ? O.scale.y = 0.72 - 0.1 * Math.sin(Math.min(1, $ * 1.6) * Math.PI) : !this.reduceMotion && m.pose === "work" ? O.rotation.z = 0.28 * Math.sin(m.age * 5.2) : !this.reduceMotion && m.pose === "walk" && V.length > 1 && (O.position.y = Math.abs(Math.sin(m.age * 6.5)) * 0.035);
        } else if (m.kind === "figment") {
          const O = m.mesh;
          O.material.opacity = (m.peak ?? 0.5) * Math.min(1, A / 0.3) * Math.min(1, (1 - A) / 0.45), O.rotation.y = this.rig.yaw, !this.reduceMotion && m.spin && (O.position.x += Math.cos(this.rig.yaw) * m.spin * r, O.position.z -= Math.sin(this.rig.yaw) * m.spin * r);
        } else if (m.kind === "ring")
          m.mesh.scale.setScalar(1 + A * 3.8), m.mesh.material.opacity = 0.85 * (1 - A);
        else if (m.kind === "pillar")
          m.mesh.scale.set(1 + A * 0.5, 1, 1 + A * 0.5), m.mesh.material.opacity = 0.5 * (1 - A);
        else if (m.kind === "rune" || m.kind === "glow") {
          const [O, $] = m.grow ?? [1, 1], V = 1 - Math.pow(1 - A, 3);
          m.mesh.scale.setScalar(O + ($ - O) * V), m.spin && !this.reduceMotion && (m.mesh.rotation.z += m.spin * Math.PI * 2 * r);
          const X = Math.min(1, A / 0.2) * Math.min(1, (1 - A) / 0.5);
          m.mesh.material.opacity = (m.peak ?? 0.8) * X;
        } else if (m.kind === "embers") {
          const O = Math.ceil((m.left ?? 0) * (1 - A)), $ = m.mesh.position;
          for (; (m.left ?? 0) > O; ) {
            m.left = (m.left ?? 0) - 1;
            const V = Math.random() * Math.PI * 2, X = 0.15 + Math.random() * 0.55;
            this.pool.emit($.x + Math.cos(V) * X, 0.1 + Math.random() * 0.3, $.z + Math.sin(V) * X, Math.cos(V) * 0.12, 0.9 + Math.random() * 0.9, Math.sin(V) * 0.12, Math.random() < 0.3 ? 16774084 : m.color ?? 16103746, 0.06 + Math.random() * 0.05, 0.9 + Math.random() * 0.6, -0.3, { shape: "soft", turbulence: 0.25 });
          }
        } else if (m.kind === "cone" || m.kind === "patch")
          m.mesh.material.opacity = (this.combatFlashes ? 0.58 : 0.2) * (1 - A);
        else if (m.kind === "beam") {
          const O = m.mesh.material;
          O.opacity = (this.combatFlashes ? 1 : 0.2) * (1 - A);
        }
      }
    }
    this.ensureRegionParticles();
    const L = this.engine.getFloor();
    for (const x of this.regionParticles) {
      this.builtRegion === "metropolis" ? (x.y += r * x.speed * 0.85, x.y > 2.2 && (x.y = 0.2)) : this.builtRegion === "halls" ? (x.y -= r * x.speed * 0.55, x.y < 0.15 && (x.y = 2.2)) : x.y = Math.max(0.2, Math.min(1.9, x.y + Math.sin(this.elapsed * 1.4 + x.phase) * r * 0.18));
      const m = p.x + x.offX + Math.sin(this.elapsed * 0.7 + x.phase) * 0.28, k = p.z + x.offZ + Math.cos(this.elapsed * 0.65 + x.phase) * 0.28, I = Math.round(m), R = Math.round(k), A = I >= 0 && R >= 0 && I < L.width && R < L.height ? L.tiles[R * L.width + I] : null, O = !!(A && A.visible && A.type !== D.Wall && A.type !== D.DoorSecret && A.type !== D.Chasm), $ = this.regionMote;
      this.pool.setStatic(x.slot, m, Math.max(0.15, x.y), k, $.color, $.size, O ? $.alpha : 0);
    }
    this.updateAmbientLife(r, L, p), this.pool.update(l, this.glowMat.uniforms.uScale.value, L), this.floorSplats.update(r, (x, m) => dt(L, x, m)), this.rig.update(p, l, r, this.lastFrameSec), this.renderPass && (this.renderPass.camera = this.rig.view), this.scene.fog instanceof h.Fog && Object.assign(this.scene.fog, this.rig.fogRange()), this.updateModelLod(t), this.syncPointLightOcclusion(), (this.singlePassDirty || this.lastSceneCounts[0] !== this.fxGroup.children.length || this.lastSceneCounts[1] !== this.propsGroup.children.length || this.lastSceneCounts[2] !== this.actorsGroup.children.length || this.lastSceneCounts[3] !== this.worldGroup.children.length) && (Bu(this.scene), this.singlePassDirty = !1, this.lastSceneCounts[0] = this.fxGroup.children.length, this.lastSceneCounts[1] = this.propsGroup.children.length, this.lastSceneCounts[2] = this.actorsGroup.children.length, this.lastSceneCounts[3] = this.worldGroup.children.length), this.renderer.info.reset(), this.gpuTimer?.begin(t);
    const w = ca(this.worldGroup, this.rig.view);
    this.shadowDirty && this.renderer.shadowMap.enabled && (this.renderer.shadowMap.needsUpdate = !0, this.shadowDirty = !1);
    try {
      this.postEnabled ? this.composer.render() : this.renderer.render(this.scene, this.rig.view);
    } finally {
      da(w), this.gpuTimer?.end();
    }
    if (this.pacer.recordDrawnFrame(t, performance.now() - a), this.prepareAhead(t), this.litSpanTick++ % 30 === 1) {
      const x = this.engine.getFloor();
      let m = 1 / 0, k = -1 / 0;
      const I = this.litSpanTmp;
      for (let R = 0; R < x.tiles.length; R++) {
        const A = x.tiles[R];
        !A.visible || $e(A.type) || (I.set(R % x.width, 0, Math.floor(R / x.width)).project(this.rig.view), I.x < m && (m = I.x), I.x > k && (k = I.x));
      }
      k > m && (this.container.dataset.litSpan = (Math.min(1, k) - Math.max(-1, m)) / 2 + "");
    }
    if (this.callbacks.onFloatersUpdate && this.floaters.length > 0) {
      const x = this.container.clientWidth, m = this.container.clientHeight, k = [];
      for (let I = this.floaters.length - 1; I >= 0; I--) {
        const R = this.floaters[I];
        if (R.age += l, R.age >= R.duration || !dt(this.engine.getFloor(), Math.round(R.worldX), Math.round(R.worldZ))) {
          this.floaters.splice(I, 1);
          continue;
        }
        const A = R.age / R.duration, O = 1 - (1 - A) * (1 - A), $ = new h.Vector3(R.worldX, R.worldY + O * 0.75, R.worldZ);
        $.project(this.rig.view);
        const V = this.reduceMotion || R.age >= 0.14 ? 1 : 1 + (1 - R.age / 0.14) * 0.55;
        k.push({
          id: R.id,
          text: R.text,
          color: R.color,
          x: ($.x * 0.5 + 0.5) * x + R.drift * Math.min(1, R.age / 0.2),
          y: (-$.y * 0.5 + 0.5) * m + R.lift,
          opacity: A < 0.66 ? 1 : Math.max(0, (1 - A) / 0.34),
          scale: R.scale * V,
          kind: R.kind
        });
      }
      this.hadProjectedFloaters = k.length > 0, this.callbacks.onFloatersUpdate(k);
    } else this.callbacks.onFloatersUpdate && this.hadProjectedFloaters && (this.hadProjectedFloaters = !1, this.callbacks.onFloatersUpdate([]));
  }
  dispose() {
    cancelAnimationFrame(this.rafId), Ei.delete(this.programKeeper), this.programKeeper.dispose(), this.shaderWarmup.dispose(), this.dropRehearsal(), this.works.clear(), window.clearTimeout(this.contextLostTimer), this.crashed = !0, this.hadProjectedFloaters && this.callbacks.onFloatersUpdate?.([]), this.hadProjectedFloaters = !1, this.renderer.domElement.removeEventListener("webglcontextlost", this.onContextLost), this.renderer.domElement.removeEventListener("webglcontextrestored", this.onContextRestored), this.resetProps();
    for (const t of [this.worldGroup, this.actorsGroup, this.fxGroup, this.overlayGroup, this.coopGroup, this.matchGroup, this.flameGroup])
      this.clearGroup(t);
    this.pathMarkers = [], this.previewPathSig = "", this.previewStepInst && (this.previewStepInst.dispose(), this.previewStepInst = null), this.previewDestMesh && (this.previewDestMesh.geometry.dispose(), this.previewDestMesh.material.dispose(), this.previewDestMesh = null), this.unsub?.(), this.resizeObserver.disconnect(), this.textures.dispose(), this.staticFloorGeos?.dispose(), this.staticFloorGeos = null, this.mistTex?.dispose(), this.tileLight?.texture.dispose(), this.lavaMask?.texture.dispose(), this.wallOcclusion?.texture.dispose(), this.vision?.texture.dispose(), this.shoreTex?.dispose(), this.waterField?.texture.dispose(), this.dirLight.shadow.map?.dispose(), this.previewStepGeo.dispose(), this.previewStepMat.dispose(), this.composerTarget.dispose(), this.bloomPass.dispose(), this.outputPass.dispose(), this.composer.dispose(), this.glowGeo.dispose(), this.pool.dispose(), this.floorSplats.dispose(), this.projectilePool.clear(), this.lightPool.dispose(), this.glowMat.dispose(), this.resizeTorchPool(0), this.gpuTimer?.dispose(), this.gpuTimer = null, this.lightOcclusion.dispose(), this.recoveryBanner.dispose(), this.renderer.renderLists?.dispose(), this.renderer.dispose(), this.renderer.domElement.parentElement === this.container && this.container.removeChild(this.renderer.domElement);
  }
};
S(lt, "DARK_SKY", new h.Color(5073576)), S(lt, "DARK_GROUND", new h.Color(1778227)), S(lt, "TORCH_WARM", new h.Color(16749616)), S(lt, "TORCH_EMBER", new h.Color(16733208)), S(lt, "LEVEL_GOLD", new h.Color(16765562)), S(lt, "BOUNCE_WARM", new h.Color(14189386)), S(lt, "BOUNCE_COOL", new h.Color(8361932)), S(lt, "HERO_LIGHT_RANGE", 9.5), S(lt, "HERO_LIGHT_OFFSET", 0.72), S(lt, "GLOW_CAP", 600), S(lt, "SHADOW_DIR", new h.Vector3(12, 22, 10).normalize()), S(lt, "SHADOW_RIGHT", new h.Vector3().crossVectors(new h.Vector3(0, 1, 0), lt.SHADOW_DIR).normalize()), S(lt, "SHADOW_UP", new h.Vector3().crossVectors(lt.SHADOW_DIR, lt.SHADOW_RIGHT).normalize()), /** How the room's light answers the end of a run (endings.ts moods); eased in, and lifted for the next run. */
S(lt, "MOODS", {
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
S(lt, "SHADOW_CASTING_PROPS", /* @__PURE__ */ new Set([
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
let Ya = lt;
const Pp = 0.14;
function kp(i, t, e) {
  const s = i.tiles[e * i.width + t];
  if (!s || !s.explored) return 0;
  switch (s.type) {
    case D.DoorClosed:
    case D.DoorLocked:
    case D.DoorOpen:
    case D.SealedDoor:
    case D.VaultGate:
      return 1.6;
    case D.AlchemyPot:
      return 1;
    case D.Bookshelf:
      return 1.4;
    case D.Pillar:
    case D.Mirror:
      return 1.2;
    case D.Brazier:
      return 0.8;
    case D.Crate:
      return 0.7;
  }
  const o = i.questNpc;
  if (o && !o.rewardClaimed && o.x === t && o.y === e) return 1.5;
  if (o && !o.prisonerFreed && o.prisonerX === t && o.prisonerY === e) return 1.4;
  const a = i.explorer;
  return a && a.state === "waiting" && a.x === t && a.y === e ? 0.9 : i.shrines?.some((n) => !n.used && n.x === t && n.y === e) ? 0.95 : i.meeting && !i.meeting.done && i.meeting.x === t && i.meeting.y === e ? 1.4 : i.chests.some((n) => !n.opened && n.x === t && n.y === e) ? 0.8 : i.barrels?.some((n) => n.intact && n.x === t && n.y === e) ? 0.9 : 0;
}
function Ip(i, t, e, s = [], o = [], a) {
  const n = new h.Ray(t, e), r = new h.Box3(), l = new h.Vector3();
  let d = null;
  const c = (w, x, m = !1) => {
    if (!n.intersectBox(r, l)) return;
    const k = l.distanceToSquared(t);
    (!d || k < d.d) && (d = { x: w, y: x, d: k, wall: m ? { px: l.x, pz: l.z } : void 0 });
  }, u = (w, x, m, k = 0.45, I = !1) => {
    m <= 0 || (r.min.set(w - k, 0.05, x - k), r.max.set(w + k, m, x + k), c(w, x, I));
  };
  for (let w = 0; w < i.height; w++)
    for (let x = 0; x < i.width; x++) u(x, w, kp(i, x, w));
  for (const w of s) w.hp > 0 && u(w.x, w.y, 1.1 * (w.scale ?? 1));
  const f = i.inscription;
  let g = 1.12;
  for (let w = 0; w < o.length; w++) {
    const x = o[w], m = x.h * (a ? a[w] ?? 1 : 1);
    i.tiles[x.y * i.width + x.x]?.explored && u(x.x, x.y, m - 0.05, 0.5, !0), f?.x === x.x && f.y === x.y && (g = m);
  }
  if (f?.seen) {
    const w = f.fx - f.x, x = f.fy - f.y;
    if (e.x * w + e.z * x < 0) {
      const m = f.x + w * 0.56, k = f.y + x * 0.56, I = w ? 0.09 : 0.45, R = x ? 0.09 : 0.45;
      r.min.set(m - I, 0.1 * g, k - R), r.max.set(m + I, 0.94 * g, k + R), c(f.x, f.y);
    }
  }
  const p = d;
  if (!p) return null;
  if (!p.wall) return { x: p.x, y: p.y };
  const y = p.wall.px - p.x, b = p.wall.pz - p.y;
  let v = 0, M = 0;
  Math.abs(y) > 0.49 || Math.abs(b) > 0.49 ? Math.abs(y) >= Math.abs(b) ? v = Math.sign(y) : M = Math.sign(b) : Math.abs(e.x) >= Math.abs(e.z) ? v = -Math.sign(e.x) : M = -Math.sign(e.z);
  const C = p.x + v, z = p.y + M, L = i.tiles[z * i.width + C];
  return C >= 0 && z >= 0 && C < i.width && z < i.height && L?.explored && qa(L.type) ? { x: C, y: z } : null;
}
function Cp(i, t, e, s, o, a) {
  const n = o - e, r = a - s, l = n * n + r * r, d = l > 0 ? Math.max(0, Math.min(1, ((i - e) * n + (t - s) * r) / l)) : 0;
  return Math.hypot(i - (e + d * n), t - (s + d * r));
}
const Tp = 6;
function _p(i, t, e) {
  if (e.kind === "line") return [];
  const s = e.kind === "adjacent" ? 1 : Math.max(1, e.range ?? 1), o = [];
  for (let a = t.y - s; a <= t.y + s; a++)
    for (let n = t.x - s; n <= t.x + s; n++) {
      if (n < 0 || a < 0 || n >= i.width || a >= i.height) continue;
      const r = i.tiles[a * i.width + n];
      !r?.visible || $e(r.type) || Os(i, t, s, n, a) === null && o.push({ x: n, y: a });
    }
  return o;
}
export {
  Ya as DungeonRenderer,
  _p as aimReachTiles,
  Wi as disposeMaterial,
  $a as ownedTexture,
  Ip as pickTallTile,
  pp as sanitizeCameraSnapshot
};
