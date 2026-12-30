var En = Object.defineProperty;
var Bn = (i, t, e) => t in i ? En(i, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : i[t] = e;
var x = (i, t, e) => Bn(i, typeof t != "symbol" ? t + "" : t, e);
import { ei as z, ej as Oe, ek as Ui, av as Gs, el as On, em as Wn, en as Vn, eo as De, ep as $n, eq as Nn, d$ as cs, er as en, b4 as Un, es as Hn, dd as ze, et as jn, eu as io, ev as Xn, ew as Yn, ex as Kn, ey as qn, ez as oo, eA as Qn, eB as Fs, eC as Zn, eD as Jn, eE as t0, eF as e0, eG as s0, eH as i0, eI as o0, eJ as a0, eK as n0, bw as r0, bv as l0, eL as h0, eM as c0, eN as d0, eO as sn, eP as u0, dS as p0, ah as f0, ap as m0, eQ as g0, eR as w0, eS as y0, eT as M0, eU as x0, eV as b0, eW as S0, eX as v0, d_ as P0, eY as k0, e1 as I0, eZ as T0, e_ as ao, e$ as Re, f0 as C0 } from "./torchworn-chunk-gameNightEntry-DtfwYJkn.js";
import { M as Wt, a as _0, d as A0, b as D0, c as z0, e as R0, h as G0, s as F0, f as L0, g as E0, t as B0, i as on, j as O0, m as W0, w as V0, k as $0, l as N0, n as no, o as U0, p as fs, S as H0, q as j0, r as X0, u as Y0, v as K0, x as q0, y as ro } from "./torchworn-chunk-combatAnim-Cq5Lq75w.js";
import * as h from "./torchworn-three.js";
import { Mesh as Q0, OrthographicCamera as Z0, BufferGeometry as J0, Float32BufferAttribute as lo, ShaderMaterial as We, UniformsUtils as js, Vector2 as ae, WebGLRenderTarget as Ls, HalfFloatType as Es, NoBlending as tr, Clock as er, Color as Xs, Vector3 as je, AdditiveBlending as sr, MeshBasicMaterial as ir, RawShaderMaterial as or, ColorManagement as ar, SRGBTransfer as nr, LinearToneMapping as rr, ReinhardToneMapping as lr, CineonToneMapping as hr, ACESFilmicToneMapping as cr, AgXToneMapping as dr, NeutralToneMapping as ur, CustomToneMapping as pr } from "./torchworn-three.js";
import { c as an, m as nn, s as ht, a as Et, B, S as Q, f as Nt, b as rn, p as v, l as Bt, d as q, e as Ot, g as ln, h as lt, i as at, r as us, j as Hi, k as hn, n as cn, o as Pt, q as dn, t as fr, M as _i, u as un, v as mr, w as ho, R as gr, x as wr, E as ms, y as co, z as yr, A as Mr, C as xr, D as br, F as Sr, G as vr, H as Pr, I as kr, J as Js, K as Ir, L as Tr, N as Cr, O as _r, P as Ar, Q as Dr, T as zr, U as Rr, V as Gr, W as Xe, X as Zt, Y as Jt, Z as gs, _ as uo, $ as po, a0 as Fr, a1 as Lr, a2 as fo, a3 as Er, a4 as Br, a5 as mo, a6 as go, a7 as Or, a8 as Wr, a9 as Vr, aa as $r, ab as Nr, ac as Ur, ad as Hr, ae as jr, af as Xr, ag as Yr, ah as Kr, ai as qr, aj as Qr, ak as Zr, al as Jr, am as tl, an as wo, ao as el, ap as sl, aq as il, ar as ol, as as al, at as yo, au as nl, av as ti, aw as Mo, ax as rl, ay as ll, az as hl, aA as cl, aB as dl, aC as ul, aD as xo, aE as pl, aF as fl, aG as ml, aH as bo, aI as gl, aJ as wl } from "./torchworn-chunk-opening-B3NohdaG.js";
import { s as So, r as vo } from "./torchworn-chunk-graphicsQuality-CF8MnuQM.js";
import { w as yl } from "./torchworn-chunk-combatFoley-ohgoc8Ot.js";
import { s as Ml } from "./torchworn-chunk-benchmark-B6dxeczD.js";
const xl = 0.11, bl = 0.55, Sl = 40;
class vl {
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
    e - this.lastAt > Sl && (this.count = 0, this.lastAttacker = "");
    const r = { delay: o ? 0 : Math.min(this.count * xl, bl) / Math.max(0.1, s), again: this.count > 0 && this.lastAttacker === t.attackerId };
    return this.slots.set(t, r), this.count++, this.lastAt = e, this.lastAttacker = t.attackerId, r;
  }
}
function Bs(i) {
  if (!i.hit || i.reducedMotion || !Number.isFinite(i.speed) || i.speed > 2.5) return 0;
  const t = i.maxHp ?? 0, e = t > 0 ? Math.min(1, Math.max(0, i.damage) / t) : 0;
  return i.crit ? Number((0.04 + e * 0.02).toFixed(4)) : i.isBoss && i.isKill ? 0.06 : i.defenderIsHero && i.damage >= Math.max(8, t * 0.18) ? 0.045 : i.surprise ? 0.04 : 0;
}
function Po(i, t) {
  const e = Number.isFinite(t.speed) && t.speed > 0 ? t.speed : 1, s = Wt[t.move], o = s.duration / e, a = t.reducedMotion || e > 2.5, n = _0(i, t.defenderIsHero, t.shielded);
  return {
    duration: o,
    swingDelay: a ? 0 : s.impactAt * o * 0.7,
    impactDelay: a ? 0 : t.ranged ? Ai(t.projectileDuration, e, t.reducedMotion) : s.impactAt * o,
    outcome: n,
    hitStopSec: Bs({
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
function ws(i, t) {
  const e = Number.isFinite(i) ? Math.max(0.5, i) : 1, s = t === "lightning" ? 0.78 : t === "arrow" || t === "bolt" ? 0.88 : 1, o = (0.16 + e * 0.032) * s;
  return Math.max(0.18, Math.min(0.46, o));
}
let ei = null, si = null, ii = null, oi = null, ai = null, ni = null, ri = null;
const Ye = /* @__PURE__ */ new Map(), Ke = /* @__PURE__ */ new Map(), qe = /* @__PURE__ */ new Map(), Qe = /* @__PURE__ */ new Map();
function qt(i) {
  return i.userData.shared = !0, i;
}
function Pl(i, t) {
  const e = t === "arrow" || t === "bolt" || t === "lightning";
  e && !ei && (ei = qt(new h.CylinderGeometry(0.035, 0.055, 0.42, 6).rotateX(Math.PI / 2))), !e && !si && (si = qt(new h.SphereGeometry(0.11, 8, 8)));
  let s = Ye.get(i);
  if (!s) {
    if (Ye.size >= 64) {
      for (const o of Ye.values()) o.dispose();
      Ye.clear();
    }
    s = qt(new h.MeshBasicMaterial({ color: i })), Ye.set(i, s);
  }
  return new h.Mesh(e ? ei : si, s);
}
function kl(i, t, e, s, o) {
  const a = Math.max(0, Math.min(1, s));
  i.position.lerpVectors(t, e, a);
  const n = o === "lightning" || o === "disintegration" ? 0.04 : o === "fire" || o === "blast" ? 0.22 : o === "arrow" || o === "bolt" ? 0.35 : 0.32;
  i.position.y += Math.sin(a * Math.PI) * n;
}
function Il(i, t) {
  let e = Ke.get(i);
  if (!e) {
    if (Ke.size >= 48) {
      for (const o of Ke.values()) o.dispose();
      Ke.clear();
    }
    const s = {
      color: i,
      transparent: !0,
      opacity: 0.88,
      blending: h.AdditiveBlending,
      depthWrite: !1
    };
    t && (s.map = t), e = qt(new h.SpriteMaterial(s)), Ke.set(i, e);
  }
  return e;
}
function ne(i) {
  let t = qe.get(i);
  if (!t) {
    if (qe.size >= 48) {
      for (const e of qe.values()) e.dispose();
      qe.clear();
    }
    t = qt(new h.MeshBasicMaterial({ color: i })), qe.set(i, t);
  }
  return t;
}
function Ze(i) {
  let t = Qe.get(i);
  if (!t) {
    if (Qe.size >= 48) {
      for (const e of Qe.values()) e.dispose();
      Qe.clear();
    }
    t = qt(new h.MeshBasicMaterial({
      color: i,
      transparent: !0,
      opacity: 0.42,
      blending: h.AdditiveBlending,
      depthWrite: !1
    })), Qe.set(i, t);
  }
  return t;
}
function ys(i, t = 0.45) {
  return new h.Color(i).lerp(new h.Color(16777215), t).getHex();
}
function li() {
  return ni || (ni = qt(new h.TorusGeometry(0.16, 0.022, 6, 16))), ni;
}
function ko() {
  return ai || (ai = qt(new h.IcosahedronGeometry(0.17, 0))), ai;
}
function Io() {
  return ri || (ri = qt(new h.OctahedronGeometry(0.13, 0).scale(0.85, 0.85, 1.45))), ri;
}
function Tl(i, t, e, s) {
  if (!e || e === "arrow" || e === "bolt") return;
  const o = e === "shadow" || e === "corruption" ? 12616956 : t, a = new h.Sprite(Il(o, s));
  a.name = "halo";
  const n = e === "fire" ? 1.05 : e === "lightning" ? 0.9 : e === "shadow" || e === "corruption" ? 1.05 : e === "holy" ? 1 : 0.9;
  if (a.scale.setScalar(n), a.userData.base = n, i.add(a), e === "frost") {
    ii || (ii = qt(new h.OctahedronGeometry(0.11, 0).scale(0.72, 0.72, 2))), i.geometry = ii, i.material = ne(ys(t, 0.55));
    const r = new h.Mesh(Io(), Ze(12248829));
    r.name = "shell", i.add(r);
  } else if (e === "fire") {
    i.material = ne(16774084), i.scale.setScalar(0.88);
    const r = new h.Mesh(ko(), Ze(16347926));
    r.name = "shell", i.add(r);
  } else if (e === "shadow" || e === "corruption") {
    i.material = ne(1181212), i.scale.setScalar(1.05);
    const r = new h.Mesh(li(), ne(14239471));
    r.name = "edgeRing", i.add(r);
  } else if (e === "poison") {
    i.material = ne(14285213), i.scale.setScalar(0.85);
    const r = new h.Mesh(ko(), Ze(6660877));
    r.name = "shell", i.add(r);
  } else if (e === "holy") {
    i.geometry = Io(), i.material = ne(16777215);
    const r = new h.Mesh(li(), Ze(16638023));
    r.name = "edgeRing", i.add(r);
  } else if (e === "blast" || e === "disintegration") {
    i.material = ne(ys(t, 0.6)), i.scale.setScalar(0.92);
    const r = new h.Mesh(li(), Ze(t));
    r.name = "edgeRing", i.add(r);
  } else if (i.material = ne(ys(t, 0.5)), i.scale.setScalar(e === "lightning" ? 1 : 0.8), e !== "lightning") {
    oi || (oi = qt(new h.SphereGeometry(0.038, 6, 6)));
    for (let r = 0; r < 3; r++) {
      const l = new h.Mesh(oi, ne(ys(t, 0.65)));
      l.name = "mote", l.userData.phase = r / 3 * Math.PI * 2, i.add(l);
    }
  }
}
function Cl(i, t, e, s) {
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
function _l(i, t) {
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
const To = {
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
function Co(i, t = !1, e = !1) {
  return i && To[i] !== void 0 ? To[i] : t ? 15909997 : e ? 11041132 : 13814717;
}
function _o(i, t = 0.72, e = 0.075, s = 0.55) {
  const a = new Float32Array(42), n = new Float32Array(42), r = [], l = new h.Color(i);
  for (let u = 0; u <= 6; u++) {
    const f = u / 6, g = -f * t, p = e * 0.5 * (1 - f * 0.85), M = Math.pow(1 - f, 1.4), b = u * 2;
    if (a[b * 3] = -p, a[b * 3 + 1] = 0, a[b * 3 + 2] = g, a[(b + 1) * 3] = p, a[(b + 1) * 3 + 1] = 0, a[(b + 1) * 3 + 2] = g, n[b * 3] = l.r * M, n[b * 3 + 1] = l.g * M, n[b * 3 + 2] = l.b * M, n[(b + 1) * 3] = l.r * M, n[(b + 1) * 3 + 1] = l.g * M, n[(b + 1) * 3 + 2] = l.b * M, u < 6) {
      const P = b, w = b + 1, C = b + 2, R = b + 3;
      r.push(P, C, w, w, C, R);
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
class Al {
  constructor(t, e = 3) {
    x(this, "lights", []);
    x(this, "active", 0);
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
class Dl {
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
    const r = Pl(t, e);
    return Tl(r, t, e, s), r.userData.poolKey = o, r;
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
const pn = 0.26, Ao = 0.26, zl = 0.13, fn = 0.09, Rl = 0.14;
function Gl(i, t) {
  const e = Math.max(1, Math.min(2.5, t)), s = Math.max(Math.abs(i.toX - i.fromX), Math.abs(i.toY - i.fromY)), o = (fn + s * zl) / e;
  return { fromX: i.fromX, fromY: i.fromY, toX: i.toX, toY: i.toY, smashed: i.smashed, blasts: i.smashed ? [{ x: i.toX, y: i.toY }] : [], age: 0, rolling: o, duration: o + (i.smashed ? 0 : Rl / e) };
}
function Fl(i) {
  const t = new h.Group(), e = new h.Group(), s = new h.Group(), o = an(i), a = o.children[0];
  return o.remove(a), t.add(a), o.position.y = -pn, s.add(o), e.add(s), t.add(e), t.userData.lean = e, t.userData.spin = s, t;
}
function Do(i, t) {
  const e = t.toX - t.fromX, s = t.toY - t.fromY, o = Math.hypot(e, s) || 1, a = Math.min(1, t.age / t.rolling), n = t.smashed ? a : 1 - (1 - a) ** 1.7, r = Math.min(1, t.age / fn) * (t.age <= t.rolling ? 1 : 1 - Math.min(1, (t.age - t.rolling) / Math.max(1e-3, t.duration - t.rolling)));
  i.position.set(t.fromX + e * n, 0, t.fromY + s * n);
  const l = i.userData.lean, c = i.userData.spin, d = new h.Vector3(-s / o, 0, e / o), u = new h.Vector3(0, 1, 0);
  l.quaternion.slerpQuaternions(new h.Quaternion(), new h.Quaternion().setFromUnitVectors(u, d), r);
  const f = r * Math.PI / 2;
  l.position.y = pn * Math.cos(f) + Ao * Math.sin(f), c.rotation.y = -(o * n) / Ao;
}
class Ll {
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
function El(i, t, e) {
  for (const s of i.children) {
    const o = s.userData.sway;
    if (typeof o != "number" || !Number.isFinite(o)) continue;
    const a = typeof s.userData.swayBase == "number" ? s.userData.swayBase : 0;
    s.rotation.z = a + (e ? 0 : Math.sin(t * 2.4 + o) * 0.12);
  }
}
function Bl(i, t, e) {
  const s = new h.Group(), o = (i * 73856093 ^ t * 19349663) >>> 0, a = new h.Mesh(e.moss, e.grasses[2]);
  a.scale.set(1.45, 0.38, 1.35), a.position.set(i + (o % 7 - 3) * 0.02, 0.03, t + ((o >> 3) % 7 - 3) * 0.02), s.add(a);
  const n = [];
  for (let l = 0; l < 7; l++) {
    const c = o + l * 2654435761 >>> 0, d = l / 7 * Math.PI * 2 + c % 100 / 100 * 0.55, u = 0.06 + (c >> 4) % 10 * 0.026, f = 0.65 + (c >> 8) % 10 * 0.085, g = new h.Object3D();
    g.scale.set(0.85 + (c >> 12) % 4 * 0.15, f, 1), g.position.set(i + Math.cos(d) * u, 0.2 * f, t + Math.sin(d) * u), g.rotation.set(Math.sin(d) * 0.32, d, -Math.cos(d) * 0.32), n.push({ pose: g, phase: l * 1.15 + i * 0.7 + t * 0.9, material: (l + (c & 3)) % e.grasses.length });
  }
  const r = [];
  for (let l = 0; l < e.grasses.length; l++) {
    const c = n.filter((u) => u.material === l);
    if (!c.length) continue;
    const d = new h.InstancedMesh(e.blade, e.grasses[l], c.length);
    d.instanceMatrix.setUsage(h.DynamicDrawUsage), c.forEach(({ pose: u, phase: f }, g) => {
      u.updateMatrix(), d.setMatrixAt(g, u.matrix), r.push({ mesh: d, index: g, pose: u, phase: f, baseZ: u.rotation.z, height: u.scale.y });
    }), d.instanceMatrix.needsUpdate = !0, d.computeBoundingSphere(), d.boundingSphere && (d.boundingSphere.radius += 0.1), s.add(d);
  }
  if (o % 3 === 0) {
    const l = i + ((o >> 5) % 5 - 2) * 0.07, c = t + ((o >> 9) % 5 - 2) * 0.07, d = new h.Mesh(e.mushroomStem, e.mushroomStemMaterial), u = new h.Mesh(e.mushroomCap, e.mushroomCapMaterial);
    d.position.set(l, 0.045, c), u.position.set(l, 0.085, c), s.add(d, u);
  }
  return s.userData.swayGroup = !0, s.userData.grassTile = { x: i, y: t }, s.userData.instancedGrassBlades = r, s;
}
const Ol = 0.62;
function Wl(i, t, e, s) {
  const o = Math.sin(s), a = Math.cos(s);
  return e.some((n) => {
    const r = i - n.x, l = t - n.y, c = r * o + l * a, d = r * a - l * o;
    return c > -0.6 && c < 1.5 && Math.abs(d) < 0.8;
  });
}
function Vl(i, t, e, s) {
  const o = i.userData.parted ?? 0, a = t ? 1 : 0;
  i.userData.parted = s || Math.abs(a - o) < 0.01 ? a : o + (a - o) * Math.min(1, e * 7);
}
function $l(i, t, e) {
  const s = i.userData.instancedGrassBlades;
  if (!s) return !1;
  const o = 1 - Ol * (i.userData.parted ?? 0);
  for (const a of s)
    a.pose.scale.y = a.height * o, a.pose.position.y = 0.2 * a.height * o, a.pose.rotation.z = a.baseZ + (e ? 0 : Math.sin(t * 2.4 + a.phase) * 0.12), a.pose.updateMatrix(), a.mesh.setMatrixAt(a.index, a.pose.matrix), a.mesh.instanceMatrix.needsUpdate = !0;
  return !0;
}
function be(i) {
  return (t) => {
    const e = Math.sin((i + 1) * 12.9898 + t * 78.233) * 43758.5453;
    return e - Math.floor(e);
  };
}
function wt(i, t, e, s = Math.min(i, t, e) * 0.2, o = 1, a = 0) {
  const n = [i / 2, t / 2, e / 2], r = [], l = [], c = [], d = new h.Vector3(), u = new h.Vector3(), f = new h.Vector3(), g = new h.Vector3(), p = (P) => {
    const w = P.map(([y, _, I]) => new h.Vector3(y * (1 + (o - 1) * (0.5 - _ / t)), _, I));
    g.set(0, 0, 0);
    for (const y of w) g.add(y);
    f.crossVectors(d.subVectors(w[1], w[0]), u.subVectors(w[2], w[0])).normalize(), f.dot(g) < 0 && (w.reverse(), f.negate());
    const C = Math.abs(f.x), R = Math.abs(f.y), E = Math.abs(f.z);
    for (let y = 1; y < w.length - 1; y++)
      for (const _ of [w[0], w[y], w[y + 1]])
        r.push(_.x, _.y, _.z), l.push(f.x, f.y, f.z), R > C && R > E ? c.push(_.x + a * 0.37, _.z + a * 0.61) : C > E ? c.push(_.z + a * 0.37, _.y + a * 0.61) : c.push(_.x + a * 0.37, _.y + a * 0.61);
  }, M = (P, w, C, R) => {
    const E = [0, 0, 0];
    return E[P] = w * n[P], E[(P + 1) % 3] = C * (n[(P + 1) % 3] - s), E[(P + 2) % 3] = R * (n[(P + 2) % 3] - s), E;
  };
  for (let P = 0; P < 3; P++)
    for (const w of [-1, 1]) {
      p([M(P, w, -1, -1), M(P, w, 1, -1), M(P, w, 1, 1), M(P, w, -1, 1)]);
      for (const C of [-1, 1]) p([M(P, w, C, -1), M(P, w, C, 1), M((P + 1) % 3, C, 1, w), M((P + 1) % 3, C, -1, w)]);
    }
  for (const P of [-1, 1]) for (const w of [-1, 1]) for (const C of [-1, 1]) p([M(0, P, w, C), M(1, w, C, P), M(2, C, P, w)]);
  const b = new h.BufferGeometry();
  return b.setAttribute("position", new h.Float32BufferAttribute(r, 3)), b.setAttribute("normal", new h.Float32BufferAttribute(l, 3)), b.setAttribute("uv", new h.Float32BufferAttribute(c, 2)), b;
}
class Me {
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
    const t = nn(this.parts, !1);
    t.userData.shared = !0, t.userData.parts = this.parts.length;
    for (const e of this.parts) e.dispose();
    return t;
  }
}
const zo = /* @__PURE__ */ new Map();
function $t(i, t) {
  let e = zo.get(i);
  if (!e) {
    const s = new Me();
    t(s), zo.set(i, e = s.done());
  }
  return e;
}
const mn = (i, t, e, s) => {
  const o = Et(i, t, 16777215, { roughness: e, metalness: s });
  return o.vertexColors = !0, o;
}, rs = () => mn("floor_iron", "metal", 0.72, 0.4), Nl = () => mn("floor_stone", "stone", 0.94, 0.02), Ul = () => ht("floor_plain", () => new h.MeshStandardMaterial({ vertexColors: !0, roughness: 0.92 })), hi = Ul, Hl = () => ht("floor_fungus", () => new h.MeshStandardMaterial({ vertexColors: !0, emissive: 1740672, emissiveIntensity: 0.4, roughness: 0.65 })), St = (i, t, e) => new h.BoxGeometry(i, t, e), Ro = () => $t("grate", (i) => {
  i.paint(460810, (t) => t.add(St(0.46, 0.012, 0.46), [0, 1e-3, 0])), i.paint(5914672, (t) => {
    for (const e of [-1, 1])
      t.add(wt(0.56, 0.034, 0.066, 8e-3), [0, 0.01, e * 0.247]), t.add(wt(0.066, 0.034, 0.43, 8e-3), [e * 0.247, 0.01, 0]);
  }), i.paint(4930096, (t) => {
    for (let e = -2; e <= 2; e++) t.add(St(0.03, 0.02, 0.45), [e * 0.083, 0.011, 0], [0, e === 1 ? 0.13 : 0, 0]);
    t.add(St(0.45, 0.014, 0.03), [0, 0.014, 0.05]);
  }), i.paint(8018498, (t) => {
    for (const e of [-1, 1]) for (const s of [-1, 1]) t.add(new h.CylinderGeometry(0.016, 0.02, 0.014, 6), [e * 0.247, 0.032, s * 0.247]);
  });
}), jl = () => $t("pipe", (i) => {
  const t = [Math.PI / 2, 0, 0];
  i.paint(7029810, (e) => e.add(new h.CylinderGeometry(0.08, 0.08, 0.24, 10, 1, !0), [0, 0, 0.02], t)), i.paint(8213824, (e) => {
    e.add(new h.CylinderGeometry(0.125, 0.125, 0.035, 10), [0, 0, -0.035], t), e.add(new h.TorusGeometry(0.082, 0.017, 5, 10), [0, 0, 0.14]);
  }), i.paint(4863275, (e) => {
    for (let s = 0; s < 4; s++) e.add(St(0.026, 0.026, 0.03), [Math.cos(s * 1.571 + 0.785) * 0.104, Math.sin(s * 1.571 + 0.785) * 0.104, -0.01]);
  }), i.paint(460810, (e) => e.add(new h.CircleGeometry(0.078, 10), [0, 0, 0.125])), i.paint(5582879, (e) => e.add(St(0.05, 0.16, 0.012), [0.012, -0.17, -0.05]));
}), Xl = () => $t("moss", (i) => {
  const t = be(4);
  for (let e = 0; e < 5; e++) {
    const s = e * 1.35, o = e ? 0.09 : 0;
    i.paint(e % 2 ? 5012037 : 3892036, (a) => a.add(new h.IcosahedronGeometry(e ? 0.05 + t(e) * 0.025 : 0.1, 0).scale(1, 0.55, 1), [Math.cos(s) * o, 0, Math.sin(s) * o], [0, t(e + 7) * 3, 0]));
  }
}), Go = (i) => $t(`mushroom${i}`, (t) => {
  [[0, 0, 1], [0.085, 0.035, 0.72], [-0.05, 0.07, 0.55]].forEach(([s, o, a], n) => {
    const r = (n - 1) * 0.14;
    t.paint(i ? 10471869 : 13616040, (l) => l.add(new h.CylinderGeometry(0.014 * a, 0.022 * a, 0.09 * a, 5), [s, 0.045 * a, o], [0, 0, r])), t.paint(i ? 6220500 : 10111794, (l) => l.add(new h.SphereGeometry(0.062 * a, 8, 3, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1, 0.8, 1), [s - r * 0.06, 0.082 * a, o], [0, n, r])), t.paint(i ? 3116932 : 12167564, (l) => l.add(new h.CircleGeometry(0.06 * a, 8), [s - r * 0.06, 0.083 * a, o], [Math.PI / 2, 0, 0]));
  });
}), Yl = () => $t("bones", (i) => {
  i.paint(14275524, (t) => {
    for (const [e, s, o, a] of [[-0.08, 0.06, 0.6, 0.024], [0.09, -0.04, -0.7, 0.03], [0.03, 0.12, 1.4, 0.046]]) {
      t.add(new h.CylinderGeometry(0.017, 0.017, 0.27, 6), [e, a, s], [0, o, Math.PI / 2]);
      for (const n of [-1, 1]) t.add(new h.IcosahedronGeometry(0.031, 0), [e + n * Math.cos(o) * 0.14, a + 4e-3, s - n * Math.sin(o) * 0.14]);
    }
    for (let e = 0; e < 3; e++) t.add(new h.TorusGeometry(0.07, 0.01, 4, 6, Math.PI * 0.8), [0.15 + e * 0.045, 0, 0.09 - e * 0.02], [0, 1.2, 0]);
  }), i.paint(15196884, (t) => {
    t.add(new h.IcosahedronGeometry(0.082, 1).scale(0.92, 0.95, 1.1), [-0.1, 0.085, -0.1], [0, 0.5, 0]), t.add(wt(0.075, 0.05, 0.06, 0.012), [-0.068, 0.035, -0.037], [0, 0.5, 0]);
  }), i.paint(1709844, (t) => {
    for (const e of [-1, 1]) t.add(new h.OctahedronGeometry(0.021, 0), [-0.062 + e * 0.03, 0.09, -0.024 - e * 0.016]);
  });
}), ge = (i) => new h.Color(i, i, i).getHex(h.LinearSRGBColorSpace), gn = new h.Color(0.42, 0.55, 0.85).getHex(h.LinearSRGBColorSpace), Kl = () => $t("cask", (i) => {
  const t = be(17), e = 12, s = [[0.142, 0], [0.166, 0.11], [0.175, 0.22], [0.166, 0.33], [0.142, 0.44]];
  for (let o = 0; o < e; o++)
    i.paint(ge(0.74 + t(o) * 0.26), (a) => {
      a.add(new h.LatheGeometry(s.map(([n, r]) => new h.Vector2(n, r)), 1, o / e * Math.PI * 2, Math.PI * 2 / e), [0, 0, 0]);
    });
  i.paint(gn, (o) => {
    for (const [a, n, r] of [[0.035, 0.152, 0.157], [0.125, 0.171, 0.174], [0.315, 0.174, 0.171], [0.405, 0.157, 0.152]]) o.add(new h.CylinderGeometry(r, n, 0.034, e, 1, !0), [0, a, 0]);
  }), i.paint(ge(0.42), (o) => o.add(new h.CircleGeometry(0.14, e), [0, 0.422, 0], [-Math.PI / 2, 0, 0])), i.paint(ge(0.85), (o) => {
    for (let a = -1; a < 2; a++) o.add(St(0.072, 8e-3, a ? 0.21 : 0.265), [a * 0.077, 0.424, 0]);
    o.add(new h.CylinderGeometry(0.02, 0.024, 0.02, 6), [0, 0.22, 0.177], [Math.PI / 2, 0, 0]);
  });
}), ql = () => $t("storecrate", (i) => {
  const t = be(29);
  i.paint(ge(0.14), (e) => e.add(St(0.88, 0.9, 0.88), [0, 0.48, 0]));
  for (let e = 0; e < 4; e++) {
    const s = e * Math.PI / 2, o = Math.sin(s), a = Math.cos(s), n = (r, l, c, d, u = 0) => {
      u && r.rotateZ(u), i.add(r, [a * l + o * d, c, -o * l + a * d], [0, s, 0]);
    };
    for (let r = 0; r < 4; r++) i.paint(ge(0.72 + t(e * 4 + r) * 0.28), () => n(St(0.84, 0.17, 0.05), 0, 0.2 + r * 0.2, 0.445));
    i.paint(ge(0.56), () => {
      for (const r of [0.075, 0.925]) n(St(0.84, 0.13, 0.05), 0, r, 0.468);
      n(St(0.98, 0.1, 0.035), 0, 0.5, 0.472, (e % 2 ? 1 : -1) * 0.72), n(St(0.13, 1, 0.13), 0.432, 0.5, 0.432);
    }), i.paint(gn, () => {
      for (const r of [0.09, 0.91]) n(St(0.17, 0.1, 0.17), 0.425, r, 0.425);
    });
  }
  for (let e = 0; e < 5; e++) i.paint(ge(0.74 + t(e + 40) * 0.26), (s) => s.add(St(0.178, 0.05, 0.98), [(e - 2) * 0.19, 1 + t(e + 50) * 0.012, 0]));
  i.paint(ge(0.56), (e) => {
    for (const s of [-0.3, 0.3]) e.add(St(0.96, 0.035, 0.11), [0, 1.035, s]);
  });
}), wn = 0.95, Ql = (i) => $t(`chasm${i}`, (t) => {
  const e = be(i * 31 + 8), s = [5130821, 3486255, 2039325, 855568], o = wn / s.length;
  s.forEach((n, r) => t.paint(n, (l) => l.add(St(1, o, 0.04), [0, -0.012 - o * (r + 0.5), -0.5])));
  let a = -0.5;
  for (let n = 0; n < 4; n++) {
    const r = n === 3 ? 0.5 - a : 0.2 + e(n) * 0.09, l = 0.06 + e(n + 5) * 0.09, c = 0.1 + e(n + 9) * 0.05;
    t.paint(n % 2 ? 8354417 : 7170401, (d) => d.add(wt(r - 0.012, c, l + 0.04, 0.016, 1, n), [a + r / 2, -0.012 - c / 2, -0.52 + (l + 0.04) / 2], [e(n + 13) * 0.09, (e(n + 17) - 0.5) * 0.12, 0])), a += r;
  }
  for (let n = 0; n < 5; n++) {
    const r = -0.24 - n * 0.12;
    t.paint(s[Math.min(3, 1 + (n >> 1))], (l) => l.add(wt(0.2 + e(n + 20) * 0.16, 0.09, 0.07 + e(n + 25) * 0.05, 0.014), [(e(n + 30) - 0.5) * 0.66, r, -0.465]));
  }
}), Fo = 3;
function Zl(i, t) {
  const e = [];
  for (const { x: s, y: o } of i) for (const [a, n] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) t(s + a, o + n) === !1 && e.push({ x: s, y: o, dx: a, dy: n });
  return e;
}
function Jl(i) {
  const t = new h.Group(), e = Array.from({ length: Fo }, () => []);
  for (const o of i) e[(o.x * 7 + o.y * 13 + o.dx * 3 + o.dy * 5 + 80) % Fo].push(o);
  const s = new h.Matrix4();
  return e.forEach((o, a) => {
    if (!o.length) return;
    const n = new h.InstancedMesh(Ql(a), Nl(), o.length);
    o.forEach((r, l) => n.setMatrixAt(l, s.makeRotationY(Math.atan2(-r.dx, -r.dy)).setPosition(r.x, 0, r.y))), n.instanceMatrix.needsUpdate = !0, n.computeBoundingSphere(), t.add(n);
  }), t;
}
const th = (i) => $t(`crack${i}`, (t) => {
  const e = be(i * 11 + 2), s = (a, n, r) => {
    const l = [];
    for (let d = 0; d < a.length - 1; d++) {
      const [u, f] = a[d], [g, p] = a[d + 1], M = Math.hypot(g - u, p - f), b = -(p - f) / M, P = (g - u) / M, w = n + (r - n) * d / (a.length - 1), C = n + (r - n) * (d + 1) / (a.length - 1);
      l.push(u - b * w, f - P * w, 0, g - b * C, p - P * C, 0, g + b * C, p + P * C, 0), l.push(u - b * w, f - P * w, 0, g + b * C, p + P * C, 0, u + b * w, f + P * w, 0);
    }
    const c = new h.BufferGeometry();
    c.setAttribute("position", new h.Float32BufferAttribute(l, 3)), c.computeVertexNormals(), t.add(c, [0, 0, 0]);
  }, o = [];
  for (let a = 0; a <= 7; a++) o.push([(a % 2 ? 1 : -1) * (0.02 + e(a) * 0.045) + (a - 3.5) * 0.018, -0.38 + a * 0.108]);
  s(o, 0.017, 6e-3), s([o[2], [o[2][0] - 0.1, o[2][1] + 0.07], [o[2][0] - 0.13, o[2][1] + 0.17]], 0.01, 3e-3), s([o[4], [o[4][0] + 0.09, o[4][1] + 0.05], [o[4][0] + 0.15, o[4][1] + 0.03]], 9e-3, 3e-3);
}), eh = () => $t("spikes", (i) => {
  const t = be(6);
  for (let e = 0; e < 8; e++) {
    const s = e / 8 * Math.PI * 2, o = 0.26 + t(e) * 0.12, a = Math.cos(s) * 0.46, n = Math.sin(s) * 0.46;
    i.paint(4866118, (r) => r.add(new h.ConeGeometry(0.036, o, 4), [a, o / 2, n], [Math.sin(s) * 0.22, s, -Math.cos(s) * 0.22])), i.paint(3024939, (r) => r.add(wt(0.1, 0.05, 0.1, 0.014), [a, 0.022, n], [0, s, 0]));
  }
}), Lo = {
  poison_dart: [8843180, 1483594],
  fire: [16347926, 15357964],
  alarm: [16096779, 14251782],
  chilling: [3718648, 165063],
  toxic_vent: [4906624, 1483594],
  gripping: [15680580, 12131356]
};
function sh(i, t) {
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
    for (let o = 0; o < 3; o++) i.add(St(0.03, 0.016, 0.4), [0, 0.05, 0], [0, o * Math.PI / 3, 0]);
    for (let o = 0; o < 6; o++) i.add(new h.OctahedronGeometry(0.03, 0).scale(1, 1.9, 1), [Math.sin(o * Math.PI / 3) * 0.19, 0.07, Math.cos(o * Math.PI / 3) * 0.19]);
  } else if (t === "toxic_vent")
    for (let o = -2; o <= 2; o++) i.add(St(0.04, 8e-3, 0.36 - Math.abs(o) * 0.06), [o * 0.085, 0.04, 0]);
  else t === "alarm" ? (s(0.25, 0.014), i.add(new h.IcosahedronGeometry(0.036, 0), [0, 0.19, 0])) : i.add(new h.CylinderGeometry(0.055, 0.06, 0.02, 8), [0, 0.056, 0]);
}
function ih(i, t) {
  i.paint(4869458, (s) => {
    for (const o of [-1, 1])
      s.add(wt(0.68, 0.046, 0.085, 0.01), [0, 0.018, o * 0.2975]), s.add(wt(0.085, 0.046, 0.51, 0.01), [o * 0.2975, 0.018, 0]);
  });
  const e = t === "fire" ? 2761248 : t === "chilling" ? 3885653 : t === "toxic_vent" ? 1318938 : 3948614;
  i.paint(e, (s) => s.add(St(0.52, 0.03, 0.52), [0, 0.016, 0])), i.paint(7041664, (s) => {
    if (t === "poison_dart")
      for (const [o, a] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14], [0, 0]])
        s.add(new h.CylinderGeometry(0.012, 0.02, 0.12, 5), [o, 0.085, a]), s.add(new h.CylinderGeometry(0.05, 0.056, 0.016, 8), [o, 0.036, a]);
    else if (t === "toxic_vent") {
      for (const o of [-1, 1]) s.add(St(0.48, 0.026, 0.035), [0, 0.046, o * 0.12]);
      for (let o = -2; o <= 3; o++) s.add(wt(0.036, 0.034, 0.48, 6e-3), [o * 0.085 - 0.0425, 0.046, 0]);
    } else if (t === "gripping") {
      s.add(St(0.5, 0.022, 0.05), [0, 0.04, 0]);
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
    for (const o of [-1, 1]) s.add(St(0.44, 0.012, 0.022), [0, 0.038, 0], [0, o * 0.785, 0]);
  }), i.paint(10122304, (s) => {
    for (const o of [-1, 1]) for (const a of [-1, 1]) s.add(wt(0.05, 0.03, 0.05, 0.01), [o * 0.2975, 0.045, a * 0.2975]);
  });
}
function Eo(i) {
  const t = i && i in Lo ? i : "poison_dart", [e, s] = Lo[t], o = new h.Group();
  return o.add(
    new h.Mesh($t(`trap_${t}`, (a) => ih(a, t)), rs()),
    new h.Mesh($t(`trapglow_${t}`, (a) => sh(a, t)), ht(`trap_glow_${t}`, () => new h.MeshStandardMaterial({ color: e, emissive: s, emissiveIntensity: 0.72, roughness: 0.35 })))
  ), o;
}
function oh(i, t, e) {
  const s = new h.InstancedMesh(t, e, i.length), o = new h.Matrix4();
  return i.forEach(({ x: a, y: n }, r) => {
    s.setMatrixAt(r, o.makeTranslation(a, -wn, n));
  }), s.instanceMatrix.needsUpdate = !0, s.computeBoundingSphere(), s;
}
const qs = 0.45, ds = 1.5, ji = 1.7, Di = 0.5;
function ah(i) {
  const t = Math.max(1, i), e = t >= 3;
  return { remaining: t, peak: Math.max(3, t), level: e ? 0 : yn(t, 3), age: e ? 0 : qs, outAge: -1 };
}
function yn(i, t) {
  if (i <= 0) return 0;
  const e = Math.max(3, t), s = Math.min(1, Math.max(0, (i - 1) / Math.max(1, e - 1)));
  return Di + (1 - Di) * s;
}
function nh(i, t) {
  t > 0 && i.outAge >= 0 && (i.outAge = -1, i.age = Math.min(i.age, qs * 0.5)), i.remaining = Math.max(0, t), t > i.peak && (i.peak = t);
}
function rh(i) {
  i.outAge < 0 && (i.outAge = 0, i.remaining = 0);
}
function lh(i) {
  return i.outAge >= 0 ? i.outAge < ds ? "embers" : i.outAge < ds + ji ? "smoke" : "out" : i.age < qs ? "ignition" : i.remaining / Math.max(3, i.peak) >= 0.6 ? "burning" : "diminishing";
}
const Ms = (i) => {
  const t = Math.min(1, Math.max(0, i));
  return t * t * (3 - 2 * t);
};
function hh(i, t) {
  i.age += t, i.outAge >= 0 && (i.outAge += t);
  const e = i.outAge >= 0 ? 0 : yn(i.remaining, i.peak), s = 1 - Math.exp(-t * (e > i.level ? 9 : 4.5));
  i.level += (e - i.level) * s;
  const o = lh(i), a = i.level;
  switch (o) {
    case "ignition": {
      const n = i.age / qs, r = Math.sin(Math.PI * Math.min(1, n)) * 0.35, l = Ms(n * 1.6);
      return { stage: o, flame: Math.max(a, l) * (1 + r), glowScale: 0.6 + 0.7 * l + r, glowOpacity: Math.min(1, 0.4 + l * 0.8), ember: l, scorch: l, sparkRate: 14 * (1 - n) + 2, smokeRate: 0.5 };
    }
    case "burning":
    case "diminishing":
      return { stage: o, flame: a, glowScale: 0.55 + 0.55 * a, glowOpacity: 0.35 + 0.65 * a, ember: 0.7 + 0.3 * a, scorch: 1, sparkRate: 2.5 * a * a, smokeRate: 1.2 + 1.2 * (1 - a) };
    case "embers": {
      const n = i.outAge / ds, r = Math.max(0, 1 - n * 4) * Math.min(a + 0.15, Di) * 0.6;
      return { stage: o, flame: r, glowScale: 0.55 - 0.15 * n, glowOpacity: 0.32 * (1 - Ms(n)), ember: 0.75 * (1 - Ms(n)) + 0.08, scorch: 1, sparkRate: 0.9 * (1 - n), smokeRate: 2.2 };
    }
    case "smoke": {
      const n = (i.outAge - ds) / ji;
      return { stage: o, flame: 0, glowScale: 0.4, glowOpacity: 0, ember: 0.08 * (1 - n), scorch: 1 - 0.45 * Ms(n), sparkRate: 0, smokeRate: 1.4 * (1 - n) };
    }
    default:
      return { stage: o, flame: 0, glowScale: 0.4, glowOpacity: 0, ember: 0, scorch: 0.55, sparkRate: 0, smokeRate: 0 };
  }
}
const ch = ds + ji, Os = {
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
class Ue {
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
const dh = new Z0(-1, 1, 1, -1, 0, 1);
class uh extends J0 {
  constructor() {
    super(), this.setAttribute("position", new lo([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3)), this.setAttribute("uv", new lo([0, 2, 0, 0, 2, 0], 2));
  }
}
const ph = new uh();
class Xi {
  /**
   * Constructs a new full screen quad.
   *
   * @param {?Material} material - The material to render te full screen quad with.
   */
  constructor(t) {
    this._mesh = new Q0(ph, t);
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
    t.render(this._mesh, dh);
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
class fh extends Ue {
  /**
   * Constructs a new shader pass.
   *
   * @param {Object|ShaderMaterial} [shader] - A shader object holding vertex and fragment shader as well as
   * defines and uniforms. It's also valid to pass a custom shader material.
   * @param {string} [textureID='tDiffuse'] - The name of the texture uniform that should sample
   * the read buffer.
   */
  constructor(t, e = "tDiffuse") {
    super(), this.textureID = e, this.uniforms = null, this.material = null, t instanceof We ? (this.uniforms = t.uniforms, this.material = t) : t && (this.uniforms = js.clone(t.uniforms), this.material = new We({
      name: t.name !== void 0 ? t.name : "unspecified",
      defines: Object.assign({}, t.defines),
      uniforms: this.uniforms,
      vertexShader: t.vertexShader,
      fragmentShader: t.fragmentShader
    })), this._fsQuad = new Xi(this.material);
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
class Bo extends Ue {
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
class mh extends Ue {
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
class gh {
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
      const s = t.getSize(new ae());
      this._width = s.width, this._height = s.height, e = new Ls(this._width * this._pixelRatio, this._height * this._pixelRatio, { type: Es }), e.texture.name = "EffectComposer.rt1";
    } else
      this._width = e.width, this._height = e.height;
    this.renderTarget1 = e, this.renderTarget2 = e.clone(), this.renderTarget2.texture.name = "EffectComposer.rt2", this.writeBuffer = this.renderTarget1, this.readBuffer = this.renderTarget2, this.renderToScreen = !0, this.passes = [], this.copyPass = new fh(Os), this.copyPass.material.blending = tr, this.clock = new er();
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
        Bo !== void 0 && (n instanceof Bo ? s = !0 : n instanceof mh && (s = !1));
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
      const e = this.renderer.getSize(new ae());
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
class wh extends Ue {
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
    super(), this.scene = t, this.camera = e, this.overrideMaterial = s, this.clearColor = o, this.clearAlpha = a, this.clear = !0, this.clearDepth = !1, this.needsSwap = !1, this._oldClearColor = new Xs();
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
const yh = {
  uniforms: {
    tDiffuse: { value: null },
    luminosityThreshold: { value: 1 },
    smoothWidth: { value: 1 },
    defaultColor: { value: new Xs(0) },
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
class xe extends Ue {
  /**
   * Constructs a new Unreal Bloom pass.
   *
   * @param {Vector2} [resolution] - The effect's resolution.
   * @param {number} [strength=1] - The Bloom strength.
   * @param {number} radius - The Bloom radius.
   * @param {number} threshold - The luminance threshold limits which bright areas contribute to the Bloom effect.
   */
  constructor(t, e = 1, s, o) {
    super(), this.strength = e, this.radius = s, this.threshold = o, this.resolution = t !== void 0 ? new ae(t.x, t.y) : new ae(256, 256), this.clearColor = new Xs(0, 0, 0), this.needsSwap = !1, this.renderTargetsHorizontal = [], this.renderTargetsVertical = [], this.nMips = 5;
    let a = Math.round(this.resolution.x / 2), n = Math.round(this.resolution.y / 2);
    this.renderTargetBright = new Ls(a, n, { type: Es }), this.renderTargetBright.texture.name = "UnrealBloomPass.bright", this.renderTargetBright.texture.generateMipmaps = !1;
    for (let d = 0; d < this.nMips; d++) {
      const u = new Ls(a, n, { type: Es });
      u.texture.name = "UnrealBloomPass.h" + d, u.texture.generateMipmaps = !1, this.renderTargetsHorizontal.push(u);
      const f = new Ls(a, n, { type: Es });
      f.texture.name = "UnrealBloomPass.v" + d, f.texture.generateMipmaps = !1, this.renderTargetsVertical.push(f), a = Math.round(a / 2), n = Math.round(n / 2);
    }
    const r = yh;
    this.highPassUniforms = js.clone(r.uniforms), this.highPassUniforms.luminosityThreshold.value = o, this.highPassUniforms.smoothWidth.value = 0.01, this.materialHighPassFilter = new We({
      uniforms: this.highPassUniforms,
      vertexShader: r.vertexShader,
      fragmentShader: r.fragmentShader
    }), this.separableBlurMaterials = [];
    const l = [3, 5, 7, 9, 11];
    a = Math.round(this.resolution.x / 2), n = Math.round(this.resolution.y / 2);
    for (let d = 0; d < this.nMips; d++)
      this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[d])), this.separableBlurMaterials[d].uniforms.invSize.value = new ae(1 / a, 1 / n), a = Math.round(a / 2), n = Math.round(n / 2);
    this.compositeMaterial = this._getCompositeMaterial(this.nMips), this.compositeMaterial.uniforms.blurTexture1.value = this.renderTargetsVertical[0].texture, this.compositeMaterial.uniforms.blurTexture2.value = this.renderTargetsVertical[1].texture, this.compositeMaterial.uniforms.blurTexture3.value = this.renderTargetsVertical[2].texture, this.compositeMaterial.uniforms.blurTexture4.value = this.renderTargetsVertical[3].texture, this.compositeMaterial.uniforms.blurTexture5.value = this.renderTargetsVertical[4].texture, this.compositeMaterial.uniforms.bloomStrength.value = e, this.compositeMaterial.uniforms.bloomRadius.value = 0.1;
    const c = [1, 0.8, 0.6, 0.4, 0.2];
    this.compositeMaterial.uniforms.bloomFactors.value = c, this.bloomTintColors = [new je(1, 1, 1), new je(1, 1, 1), new je(1, 1, 1), new je(1, 1, 1), new je(1, 1, 1)], this.compositeMaterial.uniforms.bloomTintColors.value = this.bloomTintColors, this.copyUniforms = js.clone(Os.uniforms), this.blendMaterial = new We({
      uniforms: this.copyUniforms,
      vertexShader: Os.vertexShader,
      fragmentShader: Os.fragmentShader,
      blending: sr,
      depthTest: !1,
      depthWrite: !1,
      transparent: !0
    }), this._oldClearColor = new Xs(), this._oldClearAlpha = 1, this._basic = new ir(), this._fsQuad = new Xi(null);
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
      this.renderTargetsHorizontal[a].setSize(s, o), this.renderTargetsVertical[a].setSize(s, o), this.separableBlurMaterials[a].uniforms.invSize.value = new ae(1 / s, 1 / o), s = Math.round(s / 2), o = Math.round(o / 2);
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
      this._fsQuad.material = this.separableBlurMaterials[l], this.separableBlurMaterials[l].uniforms.colorTexture.value = r.texture, this.separableBlurMaterials[l].uniforms.direction.value = xe.BlurDirectionX, t.setRenderTarget(this.renderTargetsHorizontal[l]), t.clear(), this._fsQuad.render(t), this.separableBlurMaterials[l].uniforms.colorTexture.value = this.renderTargetsHorizontal[l].texture, this.separableBlurMaterials[l].uniforms.direction.value = xe.BlurDirectionY, t.setRenderTarget(this.renderTargetsVertical[l]), t.clear(), this._fsQuad.render(t), r = this.renderTargetsVertical[l];
    this._fsQuad.material = this.compositeMaterial, this.compositeMaterial.uniforms.bloomStrength.value = this.strength, this.compositeMaterial.uniforms.bloomRadius.value = this.radius, this.compositeMaterial.uniforms.bloomTintColors.value = this.bloomTintColors, t.setRenderTarget(this.renderTargetsHorizontal[0]), t.clear(), this._fsQuad.render(t), this._fsQuad.material = this.blendMaterial, this.copyUniforms.tDiffuse.value = this.renderTargetsHorizontal[0].texture, a && t.state.buffers.stencil.setTest(!0), this.renderToScreen ? (t.setRenderTarget(null), this._fsQuad.render(t)) : (t.setRenderTarget(s), this._fsQuad.render(t)), t.setClearColor(this._oldClearColor, this._oldClearAlpha), t.autoClear = n;
  }
  // internals
  _getSeparableBlurMaterial(t) {
    const e = [];
    for (let s = 0; s < t; s++)
      e.push(0.39894 * Math.exp(-0.5 * s * s / (t * t)) / t);
    return new We({
      defines: {
        KERNEL_RADIUS: t
      },
      uniforms: {
        colorTexture: { value: null },
        invSize: { value: new ae(0.5, 0.5) },
        // inverse texture size
        direction: { value: new ae(0.5, 0.5) },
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
    return new We({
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
xe.BlurDirectionX = new ae(1, 0);
xe.BlurDirectionY = new ae(0, 1);
const xs = {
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
class Mh extends Ue {
  /**
   * Constructs a new output pass.
   */
  constructor() {
    super(), this.uniforms = js.clone(xs.uniforms), this.material = new or({
      name: xs.name,
      uniforms: this.uniforms,
      vertexShader: xs.vertexShader,
      fragmentShader: xs.fragmentShader
    }), this._fsQuad = new Xi(this.material), this._outputColorSpace = null, this._toneMapping = null;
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
    this.uniforms.tDiffuse.value = s.texture, this.uniforms.toneMappingExposure.value = t.toneMappingExposure, (this._outputColorSpace !== t.outputColorSpace || this._toneMapping !== t.toneMapping) && (this._outputColorSpace = t.outputColorSpace, this._toneMapping = t.toneMapping, this.material.defines = {}, ar.getTransfer(this._outputColorSpace) === nr && (this.material.defines.SRGB_TRANSFER = ""), this._toneMapping === rr ? this.material.defines.LINEAR_TONE_MAPPING = "" : this._toneMapping === lr ? this.material.defines.REINHARD_TONE_MAPPING = "" : this._toneMapping === hr ? this.material.defines.CINEON_TONE_MAPPING = "" : this._toneMapping === cr ? this.material.defines.ACES_FILMIC_TONE_MAPPING = "" : this._toneMapping === dr ? this.material.defines.AGX_TONE_MAPPING = "" : this._toneMapping === ur ? this.material.defines.NEUTRAL_TONE_MAPPING = "" : this._toneMapping === pr && (this.material.defines.CUSTOM_TONE_MAPPING = ""), this.material.needsUpdate = !0), this.renderToScreen === !0 ? (t.setRenderTarget(null), this._fsQuad.render(t)) : (t.setRenderTarget(e), this.clear && t.clear(t.autoClearColor, t.autoClearDepth, t.autoClearStencil), this._fsQuad.render(t));
  }
  /**
   * Frees the GPU-related resources allocated by this instance. Call this
   * method whenever the pass is no longer used in your app.
   */
  dispose() {
    this.material.dispose(), this._fsQuad.dispose();
  }
}
function Ys(i) {
  return i !== z.HighGrass && Oe(i);
}
function Mn(i) {
  return i === z.Wall || i === z.DoorSecret || i === z.DoorClosed || i === z.DoorLocked || i === z.BossExitLocked || i === z.SealedDoor;
}
function zi(i, t) {
  if (t.length !== i.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  for (let e = 0; e < t.length; e++) {
    const s = i.tiles[e];
    s?.explored ? s.visible && (t[e] = Mn(s.type) ? 3 : Ys(s.type) ? 2 : 1) : t[e] = 0;
  }
}
function Yi(i) {
  return !i.visible || Ys(i.type);
}
function Oo(i, t, e) {
  return e ? 0 : Math.sin(i * 9 + t) * 0.5 + Math.cos(i * 15.3 + t * 1.3) * 0.24 - Math.max(0, Math.sin(i * 0.9 + t * 0.7) - 0.92) * 9;
}
const xh = 12, bh = 6.5;
function Sh(i, t, e) {
  if (e && e.length !== i.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  const s = [];
  for (let a = 0; a < i.tiles.length; a++) (e ? e[a] !== 1 : Yi(i.tiles[a])) && s.push(a);
  const o = t.map(({ x: a, y: n }) => {
    const r = a >= 0 && n >= 0 && a < i.width && n < i.height;
    return `${a},${n},${r && i.tiles[n * i.width + a]?.visible ? 1 : 0}`;
  });
  return `${i.width}x${i.height}|${s.join(",")}|${o.join(";")}`;
}
function vh(i, t, e = 5.5, s) {
  if (s && s.length !== i.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  const o = new Float32Array(i.tiles.length), a = t.map(({ x: n, y: r }) => {
    if (n < 0 || r < 0 || n >= i.width || r >= i.height || !i.tiles[r * i.width + n]?.visible)
      return /* @__PURE__ */ new Set();
    const l = Ui(i, n, r, Math.ceil(e), (c, d, u) => s ? s[u * i.width + d] !== 1 : Yi(c));
    for (const c of l) {
      const d = Math.hypot(c % i.width - n, Math.floor(c / i.width) - r), u = Math.pow(Math.max(0, 1 - d / (e + 0.45)), 1.65);
      u > o[c] && (o[c] = u);
    }
    return l;
  });
  return { strength: o, visibleTiles: a };
}
function Ph(i) {
  return [
    ...(i.sconces ?? []).filter((t) => t.lit).map((t) => ({ x: t.fx, y: t.fy })),
    ...(i.flares ?? []).filter((t) => t.turns > 0).map((t) => ({ x: t.x, y: t.y })),
    ...(i.campfires ?? []).map((t) => ({ x: t.x, y: t.y })),
    ...(i.stations ?? []).filter((t) => t.kind === "brazier" && !t.used).map((t) => ({ x: t.x, y: t.y }))
  ];
}
function kh(i, t, e) {
  let s = !1;
  for (const o of i)
    o.torch < 0 || t[o.torch]?.flame.visible || (e.delete(o.torch), o.torch = -1, o.level = 0, o.light.intensity = 0, s = !0);
  return s;
}
const Wo = { bright: 1, low: 0.62, doused: 0.22, out: 0.05 }, Vo = 2.2;
function Ih(i, t) {
  const e = t.guttering ? Wo.out : Wo[t.stance], s = Math.max(0, Math.min(0.1, t.dt));
  i.heroId !== t.heroId && (i.heroId = t.heroId, i.glow = e, i.outTimer = 0, i.wasOut = t.guttering, i.emberAcc = i.smokeAcc = 0), t.guttering && !i.wasOut && (i.outTimer = Vo), t.guttering || (i.outTimer = 0), i.wasOut = t.guttering;
  const o = i.outTimer > 0, a = i.glow < e ? 3.2 : o ? 1.05 : 2.4;
  i.glow += (e - i.glow) * Math.min(1, s * a), i.outTimer = Math.max(0, i.outTimer - s);
  const n = t.time, r = !t.guttering && t.fuel > 0 && t.fuel <= t.dimAt ? 1 - t.fuel / t.dimAt : 0, l = o ? 1 - i.outTimer / Vo : 0;
  let c = 0, d = 1;
  if (!t.reducedMotion) {
    const p = 0.7 + 0.3 * Math.sin(n * 0.83 + 1.1) * Math.sin(n * 0.31) + 0.25 * Math.sin(n * 2.17 + Math.sin(n * 0.57) * 2.4);
    c = (Math.sin(n * 6.4) * 0.26 + Math.cos(n * 11.7) * 0.13 + Math.sin(n * 19.1 + 0.6) * 0.06 * (1 + r)) * p * (1 + r * 1.6 + l * 2);
    const M = Math.max(0, Math.sin(n * 17.3) * Math.sin(n * 5.9 + 1.7)), b = o ? 0.35 + 0.55 * l : r * 0.45;
    d = Math.max(0.12, 1 - b * Math.pow(M, o ? 0.6 : 1.4));
  }
  const u = Math.max(0, Math.min(1, (0.4 - i.glow) / 0.35));
  let f = 0, g = 0;
  if (!t.reducedMotion) {
    const p = o ? 16 * (1 - l) + 2 : r > 0 ? 0.4 + 2.2 * r : 0, M = o ? 3 + 8 * l : t.guttering ? 0.7 : 0;
    i.emberAcc += p * s, i.smokeAcc += M * s, f = Math.floor(i.emberAcc), g = Math.floor(i.smokeAcc), i.emberAcc -= f, i.smokeAcc -= g;
  }
  return { glow: i.glow, flicker: c, sputter: d, dark: u, embers: f, smoke: g, visionFade: o ? 0.7 : 1.6 };
}
function jt(i, t, e = {}) {
  const s = document.createElement("canvas");
  s.width = i, s.height = i;
  const o = s.getContext("2d");
  o.imageSmoothingEnabled = !1, t(o, i);
  const a = new h.CanvasTexture(s);
  return a.magFilter = h.NearestFilter, a.minFilter = h.NearestMipmapLinearFilter, e.srgb !== !1 && (a.colorSpace = h.SRGBColorSpace), e.repeat && (a.wrapS = h.RepeatWrapping, a.wrapT = h.RepeatWrapping), a.needsUpdate = !0, a;
}
function Th(i) {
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
  return jt(32, (n) => {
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
function $o(i, t = 2.6) {
  const e = i.image, s = e.width, a = e.getContext("2d").getImageData(0, 0, s, s).data, n = (M, b) => {
    const P = (M % s + s) % s, C = ((b % s + s) % s * s + P) * 4;
    return (a[C] * 0.299 + a[C + 1] * 0.587 + a[C + 2] * 0.114) / 255;
  }, r = document.createElement("canvas");
  r.width = s, r.height = s;
  const l = r.getContext("2d"), c = l.createImageData(s, s), d = document.createElement("canvas");
  d.width = s, d.height = s;
  const u = d.getContext("2d"), f = u.createImageData(s, s);
  for (let M = 0; M < s; M++)
    for (let b = 0; b < s; b++) {
      const P = n(b - 1, M), w = n(b + 1, M), C = n(b, M - 1), R = n(b, M + 1), E = (P - w) * t, y = (C - R) * t, _ = 1, I = Math.hypot(E, y, _) || 1, S = (M * s + b) * 4;
      c.data[S] = Math.round((E / I * 0.5 + 0.5) * 255), c.data[S + 1] = Math.round((y / I * 0.5 + 0.5) * 255), c.data[S + 2] = Math.round((_ / I * 0.5 + 0.5) * 255), c.data[S + 3] = 255;
      const m = n(b, M), T = Math.max(154, Math.min(248, Math.round(248 - m * 92)));
      f.data[S] = T, f.data[S + 1] = T, f.data[S + 2] = T, f.data[S + 3] = 255;
    }
  l.putImageData(c, 0, 0), u.putImageData(f, 0, 0);
  const g = new h.CanvasTexture(r);
  g.magFilter = h.LinearFilter, g.minFilter = h.LinearMipmapLinearFilter, g.needsUpdate = !0;
  const p = new h.CanvasTexture(d);
  return p.magFilter = h.LinearFilter, p.minFilter = h.LinearMipmapLinearFilter, p.needsUpdate = !0, { normal: g, roughness: p };
}
let Ch = null;
function _h() {
  const t = document.createElement("canvas");
  t.width = t.height = 128;
  const e = t.getContext("2d"), s = e.createImageData(128, 128);
  let o = 90173;
  const a = () => (o = o * 16807 % 2147483647) / 2147483647, n = Array.from({ length: 18 }, (c, d) => {
    const u = d * 2.399963 + a() * 0.5, f = 2 + d * 0.55 + a(), g = Math.round(Math.cos(u) * f), p = Math.round(Math.sin(u) * f);
    return { fx: g || (p ? 0 : 1), fy: p, phase: a() * Math.PI * 2, amp: 1.5 / (2 + d * 0.55) };
  }), r = new Float32Array(16384);
  for (let c = 0; c < 128; c++) for (let d = 0; d < 128; d++) {
    let u = 0;
    for (const f of n) {
      const g = Math.sin((d * f.fx + c * f.fy) / 128 * Math.PI * 2 + f.phase);
      u += f.amp * (g + 0.25 * g * g);
    }
    r[c * 128 + d] = u;
  }
  const l = (c, d) => r[(d + 128) % 128 * 128 + (c + 128) % 128];
  for (let c = 0; c < 128; c++) for (let d = 0; d < 128; d++) {
    const u = (l(d - 1, c) - l(d + 1, c)) * 1.5, f = (l(d, c - 1) - l(d, c + 1)) * 1.5, g = Math.hypot(u, f, 1), p = (c * 128 + d) * 4;
    s.data[p] = Math.round((u / g * 0.5 + 0.5) * 255), s.data[p + 1] = Math.round((f / g * 0.5 + 0.5) * 255), s.data[p + 2] = Math.round((1 / g * 0.5 + 0.5) * 255), s.data[p + 3] = 255;
  }
  return e.putImageData(s, 0, 0), t;
}
function Ah() {
  const i = new h.CanvasTexture(Ch ?? (Ch = _h()));
  return i.wrapS = i.wrapT = h.RepeatWrapping, i.magFilter = h.LinearFilter, i.minFilter = h.LinearMipmapLinearFilter, i.colorSpace = h.NoColorSpace, i.needsUpdate = !0, i;
}
function No(i = "sewers") {
  const t = Gs[i], e = jt(64, (w) => {
    w.fillStyle = t.wallBase, w.fillRect(0, 0, 64, 64);
    let C = i.charCodeAt(0) * 1291 + 47 >>> 0;
    const R = () => (C = C * 1664525 + 1013904223 >>> 0, C / 4294967296), E = [0, 16, 32, 48];
    for (let _ = 0; _ < E.length; _++) {
      const I = E[_], S = _ % 2 === 0 ? 0 : 16;
      for (let m = S - 32; m < 64; m += 32) {
        const T = Math.max(0, m), k = Math.min(64, m + 32) - T;
        if (k <= 0) continue;
        const A = (R() - 0.45) * 0.16;
        w.fillStyle = A >= 0 ? `rgba(235,240,248,${A.toFixed(3)})` : `rgba(8,12,18,${(-A).toFixed(3)})`, w.fillRect(T + 1, I + 1, Math.max(0, k - 2), 14), w.fillStyle = "rgba(255,252,244,0.05)", w.fillRect(T + 3, I + 3, Math.max(0, k - 6), 8);
      }
      w.fillStyle = "rgba(240,246,255,0.14)", w.fillRect(0, I + 2, 64, 1), w.fillStyle = "rgba(240,246,255,0.06)", w.fillRect(0, I + 3, 64, 1), w.fillStyle = "rgba(6,9,14,0.46)", w.fillRect(0, I + 14, 64, 2);
      for (let m = S; m < 64; m += 32)
        w.fillStyle = "rgba(6,9,14,0.48)", w.fillRect(m, I, 2, 16), w.fillStyle = "rgba(240,246,255,0.10)", w.fillRect(m + 2, I + 2, 1, 11);
    }
    for (let _ = 0; _ < 85; _++) {
      const I = Math.floor(R() * 62) + 1, S = Math.floor(R() * 62) + 1, m = R() < 0.72 ? 1 : 2;
      w.fillStyle = R() < 0.5 ? "rgba(6,9,14,0.20)" : "rgba(230,238,248,0.09)", w.fillRect(I, S, m, m);
    }
    if (w.fillStyle = "rgba(6,9,14,0.34)", w.fillRect(12, 8, 4, 2), w.fillRect(42, 22, 5, 2), w.fillRect(22, 38, 4, 3), w.fillRect(50, 52, 4, 2), i === "sewers")
      w.fillStyle = "rgba(42, 84, 58, 0.50)", w.fillRect(4, 36, 10, 8), w.fillRect(8, 44, 4, 10), w.fillRect(42, 48, 12, 8), w.fillStyle = "rgba(84, 142, 92, 0.42)", w.fillRect(6, 38, 6, 4), w.fillRect(44, 50, 6, 4);
    else if (i === "prison") {
      w.fillStyle = "#1b2028", w.fillRect(20, 20, 24, 10), w.fillStyle = "#8b99ad";
      for (let _ = 24; _ <= 40; _ += 6) w.fillRect(_, 20, 2, 10);
    } else if (i === "caves")
      w.fillStyle = "rgba(94, 178, 212, 0.42)", w.fillRect(10, 20, 4, 6), w.fillRect(46, 6, 4, 6), w.fillStyle = "rgba(204, 242, 255, 0.42)", w.fillRect(11, 22, 2, 2);
    else if (i === "metropolis")
      w.fillStyle = t.wallAccent, w.fillRect(0, 0, 64, 5), w.fillRect(0, 55, 64, 5), w.fillStyle = "#fde68a", w.fillRect(0, 2, 64, 2), w.fillRect(0, 57, 64, 2);
    else if (i === "halls") {
      w.fillStyle = "rgba(18, 14, 13, 0.55)", w.fillRect(24, 20, 16, 4), w.fillRect(30, 16, 4, 16), w.fillRect(24, 28, 16, 4), w.fillStyle = "rgba(170, 160, 150, 0.16)", w.fillRect(24, 20, 16, 1), w.fillRect(24, 28, 16, 1);
      const _ = w.createLinearGradient(0, 40, 0, 64);
      _.addColorStop(0, "rgba(120, 52, 24, 0)"), _.addColorStop(1, "rgba(120, 52, 24, 0.16)"), w.fillStyle = _, w.fillRect(0, 40, 64, 24);
    }
    w.fillStyle = "rgba(220,234,248,0.12)", w.fillRect(0, 0, 64, 2);
    const y = w.createLinearGradient(0, 50, 0, 64);
    y.addColorStop(0, "rgba(0,0,0,0)"), y.addColorStop(1, "rgba(4,7,12,0.38)"), w.fillStyle = y, w.fillRect(0, 50, 64, 14);
  }), s = jt(
    32,
    (w) => {
      w.fillStyle = "#c8c8c8", w.fillRect(0, 0, 32, 32);
      const C = [0, 8, 16, 24];
      for (let R = 0; R < C.length; R++) {
        const E = C[R];
        w.fillStyle = "#282828", w.fillRect(0, E + 7, 32, 1);
        const y = R % 2 === 0 ? 0 : 8;
        for (let _ = y; _ < 32; _ += 16)
          w.fillRect(_, E, 1, 8);
      }
    },
    { srgb: !1 }
  ), o = jt(64, (w) => {
    w.fillStyle = t.wallBase, w.fillRect(0, 0, 64, 64), w.fillStyle = "rgba(255,255,255,0.09)", w.fillRect(2, 2, 60, 10), w.fillRect(2, 52, 60, 10), w.fillRect(2, 12, 10, 40), w.fillRect(52, 12, 10, 40), w.fillStyle = "rgba(0,0,0,0.38)";
    for (const R of [0, 62])
      w.fillRect(0, R, 64, 2), w.fillRect(R, 0, 2, 64);
    w.fillRect(12, 12, 40, 2), w.fillRect(12, 50, 40, 2), w.fillRect(12, 12, 2, 40), w.fillRect(50, 12, 2, 40);
    for (const R of [20, 42])
      w.fillRect(R, 0, 2, 12), w.fillRect(R + 4, 52, 2, 12), w.fillRect(0, R + 2, 12, 2), w.fillRect(52, R - 2, 12, 2);
    w.fillStyle = "rgba(0,0,0,0.16)", w.fillRect(14, 14, 36, 36);
    const C = [
      [16, 16, 15, 14],
      [33, 16, 15, 16],
      [16, 32, 17, 16],
      [35, 34, 13, 14]
    ];
    for (const [R, E, y, _] of C)
      w.fillStyle = "rgba(255,255,255,0.06)", w.fillRect(R, E, y, _), w.fillStyle = "rgba(0,0,0,0.22)", w.fillRect(R, E + _ - 1, y, 1), w.fillRect(R + y - 1, E, 1, _);
    w.fillStyle = t.wallAccent, w.globalAlpha = 0.45, w.fillRect(4, 4, 7, 5), w.fillRect(51, 53, 8, 6), w.globalAlpha = 1;
  }, { repeat: !0 }), a = (w) => jt(64, (C) => {
    C.fillStyle = t.floorBase, C.fillRect(0, 0, 64, 64);
    let R = i.charCodeAt(0) * 977 + 131 + w * 7919 >>> 0;
    const E = () => (R = R * 1664525 + 1013904223 >>> 0, R / 4294967296), y = [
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
    ], _ = y[w % y.length];
    for (const I of _) {
      const S = (E() - 0.44) * 0.14;
      C.fillStyle = S >= 0 ? `rgba(242,248,255,${S.toFixed(3)})` : `rgba(8,12,18,${(-S).toFixed(3)})`, C.fillRect(I.x, I.y, I.w, I.h), I.w > 12 && I.h > 12 && (C.fillStyle = "rgba(255,250,242,0.045)", C.fillRect(I.x + 3, I.y + 3, I.w - 6, I.h - 6)), C.fillStyle = "rgba(235,244,255,0.11)", C.fillRect(I.x, I.y, I.w, 1), C.fillRect(I.x, I.y, 1, I.h), C.fillStyle = "rgba(6,10,16,0.28)", C.fillRect(I.x, I.y + I.h, I.w + 1, 1), C.fillRect(I.x + I.w, I.y, 1, I.h + 1);
    }
    for (let I = 0; I < 80; I++) {
      const S = Math.floor(E() * 62) + 1, m = Math.floor(E() * 62) + 1, T = E() < 0.72 ? 1 : 2;
      C.fillStyle = E() < 0.5 ? "rgba(6,10,16,0.16)" : "rgba(235,242,250,0.08)", C.fillRect(S, m, T, T);
    }
    if (w === 1 || w === 5) {
      C.fillStyle = "rgba(0,0,0,0.34)";
      let I = 12 + Math.floor(E() * 24), S = 8 + Math.floor(E() * 16);
      for (let m = 0; m < 20; m++)
        C.fillRect(I, S, 1, 1), I += E() < 0.65 ? 1 : 0, S += E() < 0.55 ? 1 : -1;
    }
    if (w === 2 || w === 6) {
      C.fillStyle = i === "sewers" ? "rgba(62,118,74,0.42)" : "rgba(72,96,68,0.28)";
      for (let I = 0; I < 4; I++) {
        const S = Math.floor(E() * 48) + 4, m = Math.floor(E() * 48) + 4;
        C.fillRect(S, m, 5 + Math.floor(E() * 6), 3 + Math.floor(E() * 4));
      }
    }
    if (w === 3 || w === 7) {
      C.fillStyle = "rgba(18,32,38,0.22)";
      const I = 10 + Math.floor(E() * 22), S = 10 + Math.floor(E() * 22);
      C.fillRect(I, S, 18, 14), C.fillStyle = "rgba(180,220,215,0.06)", C.fillRect(I + 3, S + 2, 8, 3);
    }
    if (w === 4 && (C.fillStyle = i === "halls" ? "rgba(150,142,134,0.2)" : "rgba(84,72,56,0.24)", C.fillRect(2, 42, 22, 20), C.fillRect(10, 36, 14, 10)), i === "halls") {
      for (const I of _) {
        C.fillStyle = "rgba(160,152,144,0.13)", C.fillRect(I.x, I.y + I.h, I.w + 1, 1), C.fillRect(I.x + I.w, I.y, 1, I.h + 1);
        const S = E();
        if (S < 0.22) {
          const m = C.createRadialGradient(I.x + I.w * 0.5, I.y + I.h * 0.5, 1, I.x + I.w * 0.5, I.y + I.h * 0.5, Math.max(I.w, I.h) * 0.6);
          m.addColorStop(0, "rgba(10,8,7,0.34)"), m.addColorStop(1, "rgba(10,8,7,0)"), C.fillStyle = m, C.fillRect(I.x, I.y, I.w, I.h);
        } else if (S < 0.36) {
          const m = C.createRadialGradient(I.x + I.w * 0.4, I.y + I.h * 0.6, 1, I.x + I.w * 0.4, I.y + I.h * 0.6, Math.max(I.w, I.h) * 0.55);
          m.addColorStop(0, "rgba(128,62,30,0.2)"), m.addColorStop(1, "rgba(128,62,30,0)"), C.fillStyle = m, C.fillRect(I.x, I.y, I.w, I.h);
        }
      }
      for (let I = 0; I < 46; I++) {
        const S = Math.floor(E() * 62) + 1, m = Math.floor(E() * 62) + 1;
        C.fillStyle = E() < 0.6 ? "rgba(6,5,5,0.3)" : "rgba(176,168,160,0.12)", C.fillRect(S, m, 1, 1);
      }
    } else {
      const S = {
        // silt and slime in the joints, damp-dark slabs, algae blooms, pale lime flecks
        sewers: { joint: "rgba(34,58,40,0.22)", stains: [[0.24, "rgba(10,22,24,0.3)"], [0.14, "rgba(46,86,50,0.22)"]], grain: ["rgba(4,10,10,0.26)", "rgba(200,214,196,0.1)"] },
        // grime in the joints, rust blooms and old dark stains; slabs worn pale down the middle where feet go
        prison: {
          joint: "rgba(8,8,10,0.3)",
          stains: [[0.16, "rgba(112,54,24,0.22)"], [0.12, "rgba(26,16,13,0.28)"]],
          grain: ["rgba(6,6,8,0.28)", "rgba(196,192,186,0.1)"],
          extra: (m) => {
            E() < 0.3 && m.w > 14 && m.h > 14 && (C.fillStyle = "rgba(220,214,204,0.06)", C.fillRect(m.x + m.w * 0.3, m.y + 2, m.w * 0.4, m.h - 4));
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
          extra: (m) => {
            if (E() < 0.45) {
              C.strokeStyle = "rgba(236,228,214,0.13)", C.lineWidth = 0.7, C.beginPath();
              let T = m.x + E() * m.w * 0.3, k = m.y + E() * m.h;
              C.moveTo(T, k);
              for (let A = 0; A < 4; A++)
                T += m.w * (0.15 + E() * 0.2), k += (E() - 0.5) * m.h * 0.4, C.lineTo(Math.min(m.x + m.w, T), Math.max(m.y, Math.min(m.y + m.h, k)));
              C.stroke();
            }
          }
        }
      }[i];
      if (S) {
        for (const m of _) {
          C.fillStyle = S.joint, C.fillRect(m.x, m.y + m.h, m.w + 1, 1), C.fillRect(m.x + m.w, m.y, 1, m.h + 1);
          let T = E();
          for (const [k, A] of S.stains) {
            if (T < k) {
              const D = m.x + m.w * (0.3 + E() * 0.4), G = m.y + m.h * (0.3 + E() * 0.4), O = C.createRadialGradient(D, G, 1, D, G, Math.max(m.w, m.h) * 0.6);
              O.addColorStop(0, A), O.addColorStop(1, A.replace(/[\d.]+\)$/, "0)")), C.fillStyle = O, C.fillRect(m.x, m.y, m.w, m.h);
              break;
            }
            T -= k;
          }
          S.extra?.(m);
        }
        for (let m = 0; m < 46; m++) {
          const T = Math.floor(E() * 62) + 1, k = Math.floor(E() * 62) + 1;
          C.fillStyle = E() < 0.6 ? S.grain[0] : S.grain[1], C.fillRect(T, k, 1, 1);
        }
      }
    }
  }, { repeat: !0 }), n = Array.from({ length: 8 }, (w, C) => a(C)), r = n[0], l = jt(
    64,
    (w) => {
      w.fillStyle = "#c4c4c4", w.fillRect(0, 0, 64, 64), w.fillStyle = "#2a2a2a", w.fillRect(0, 0, 64, 2), w.fillRect(0, 0, 2, 64), w.fillRect(32, 0, 2, 34), w.fillRect(28, 30, 2, 34), w.fillRect(0, 30, 32, 2), w.fillRect(30, 34, 34, 2), w.fillRect(10, 12, 8, 1), w.fillRect(17, 13, 4, 2), w.fillRect(42, 46, 9, 1);
    },
    { srgb: !1 }
  ), c = Ah(), d = jt(
    32,
    (w) => {
      w.fillStyle = "#991b1b", w.fillRect(0, 0, 32, 32), w.fillStyle = "#ea580c", w.fillRect(2, 4, 14, 5), w.fillRect(16, 16, 14, 6), w.fillRect(4, 24, 12, 4), w.fillStyle = "#facc15", w.fillRect(5, 6, 7, 2), w.fillRect(19, 18, 8, 2), w.fillRect(7, 25, 5, 1);
    },
    { repeat: !0 }
  ), u = jt(32, (w) => {
    w.fillStyle = "#9c663a", w.fillRect(0, 0, 32, 32), w.fillStyle = "#b47a49";
    for (let C = 2; C < 32; C += 6) w.fillRect(C, 0, 3, 32);
    w.fillStyle = "#633c1e";
    for (let C = 0; C < 32; C += 6) w.fillRect(C, 0, 1, 32);
    w.fillStyle = "#47515e", w.fillRect(0, 6, 32, 3), w.fillRect(0, 22, 32, 3), w.fillStyle = "#7b8a9c", w.fillRect(0, 6, 32, 1), w.fillRect(0, 22, 32, 1), w.fillStyle = "#fbbf24", w.fillRect(23, 14, 4, 4);
  }), f = jt(32, (w) => {
    w.fillStyle = "#5c6675", w.fillRect(0, 0, 32, 32), w.fillStyle = "#363e4a", w.fillRect(0, 0, 32, 3), w.fillRect(0, 29, 32, 3), w.fillRect(4, 3, 3, 26), w.fillRect(25, 3, 3, 26), w.fillStyle = "#7c8899", w.fillRect(7, 4, 18, 2), w.fillStyle = "#fbbf24", w.fillRect(14, 12, 4, 8);
  }), g = jt(32, (w) => {
    w.fillStyle = "#242022", w.fillRect(0, 0, 32, 32), w.fillStyle = "#3d2a26", w.fillRect(4, 4, 24, 24), w.fillStyle = "#f97316", w.fillRect(8, 10, 4, 3), w.fillRect(19, 20, 4, 2);
  }), p = jt(32, (w) => {
    w.fillStyle = "#524e46", w.fillRect(0, 0, 32, 32), w.fillStyle = "#8f836a", w.fillRect(3, 3, 26, 26), w.fillStyle = "#d4b464", w.fillRect(7, 7, 18, 18);
  }), M = i === "caves" ? Th(7) : null, b = $o(e, 3), P = n.map((w) => $o(w, 2.2));
  return {
    wall: e,
    wallTop: o,
    wallBump: s,
    wallNormal: b.normal,
    wallRoughness: b.roughness,
    floor: r,
    floorVariants: n,
    floorBump: l,
    floorNormal: P[0].normal,
    floorRoughness: P[0].roughness,
    floorNormalVariants: P.map((w) => w.normal),
    floorRoughnessVariants: P.map((w) => w.roughness),
    waterNormal: c,
    lava: d,
    doorWood: u,
    doorLocked: f,
    embers: g,
    pedestal: p,
    veins: M,
    dispose() {
      M?.dispose(), e.dispose(), o.dispose(), s.dispose(), b.normal.dispose(), b.roughness.dispose(), r.dispose();
      for (let w = 1; w < n.length; w++) n[w].dispose();
      l.dispose();
      for (const w of P)
        w.normal.dispose(), w.roughness.dispose();
      c.dispose(), d.dispose(), u.dispose(), f.dispose(), g.dispose(), p.dispose();
    }
  };
}
const Ri = {
  sewers: { floorRough: 0.72, floorMetal: 0.04, wallRough: 0.84, wallMetal: 0.02, capColor: 6451325, capMetal: 0, wallVeins: !1, floorVeins: !1, rim: 9346219, stain: [0.8, 1.04, 0.95] },
  prison: { floorRough: 0.84, floorMetal: 0.02, wallRough: 0.85, wallMetal: 0.06, capColor: 5858677, capMetal: 0, wallVeins: !1, floorVeins: !1, rim: 9411240, stain: [0.86, 0.94, 1.12] },
  caves: { floorRough: 0.82, floorMetal: 0.02, wallRough: 0.78, wallMetal: 0.04, capColor: 7038072, capMetal: 0, wallVeins: !0, floorVeins: !1, rim: 9086132, stain: [0.95, 0.88, 1.2] },
  metropolis: { floorRough: 0.7, floorMetal: 0.08, wallRough: 0.76, wallMetal: 0.12, capColor: 13214282, capMetal: 0.55, wallVeins: !1, floorVeins: !1, rim: 10726588, stain: [1.2, 1.04, 0.74] },
  // basalt is darker than other regions' stone: remembered tiles and the cool fill are lifted so explored halls
  // still read with a guttering torch, without touching how bright lit stone looks
  halls: { floorRough: 0.86, floorMetal: 0.02, wallRough: 0.9, wallMetal: 0.02, capColor: 4867138, capMetal: 0, wallVeins: !1, floorVeins: !1, memoryLift: 1.6, hemi: 1.1, rim: 9345712, stain: [1.14, 0.78, 0.66] }
}, ci = ["sewers", "prison", "caves", "metropolis", "halls"], Dh = 15;
function zh(i) {
  const t = ci.indexOf(i.region), e = i.depth % 5 === 4 && t < ci.length - 1, s = i.depth % 5 === 1 && i.depth > 1 && t > 0;
  if (i.plainSenses || !e && !s) return null;
  const o = e ? i.exit : i.entrance, a = e ? 0.85 : 0.65;
  return {
    stain: Ri[ci[t + (e ? 1 : -1)]].stain,
    at: (n, r) => {
      const l = 1 - Math.hypot(n - o.x, r - o.y) / Dh;
      if (l <= 0) return 0;
      const c = ((n * 73856093 ^ r * 19349663) >>> 0) % 100;
      return a * Math.min(1, l * (0.75 + c / 160));
    }
  };
}
const Ws = 2;
function Rh(i, t) {
  const e = new Uint8Array(i * t * 4), s = new h.DataTexture(e, i, t, h.RGBAFormat, h.UnsignedByteType);
  return s.magFilter = h.LinearFilter, s.minFilter = h.LinearFilter, s.generateMipmaps = !1, s.wrapS = h.ClampToEdgeWrapping, s.wrapT = h.ClampToEdgeWrapping, s.colorSpace = h.NoColorSpace, s.needsUpdate = !0, { width: i, height: t, data: e, set: new Uint8Array(i * t), texture: s };
}
function Gh(i) {
  i.set.fill(0);
}
function Fh(i, t, e, s = 0) {
  const o = t * 4;
  i.data[o] = Math.max(0, Math.min(255, Math.round(e.r / Ws * 255))), i.data[o + 1] = Math.max(0, Math.min(255, Math.round(e.g / Ws * 255))), i.data[o + 2] = Math.max(0, Math.min(255, Math.round(e.b / Ws * 255))), i.data[o + 3] = Math.round(Math.max(0, Math.min(1, s)) * 255), i.set[t] = 1;
}
function Lh(i) {
  const { width: t, height: e, data: s, set: o } = i;
  for (let a = 0; a < e; a++)
    for (let n = 0; n < t; n++) {
      const r = a * t + n;
      if (o[r]) continue;
      let l = 0, c = 0, d = 0, u = 0, f = 0;
      for (let p = -1; p <= 1; p++)
        for (let M = -1; M <= 1; M++) {
          const b = n + M, P = a + p;
          if (b < 0 || P < 0 || b >= t || P >= e) continue;
          const w = P * t + b;
          o[w] && (l += s[w * 4], c += s[w * 4 + 1], d += s[w * 4 + 2], u += s[w * 4 + 3], f++);
        }
      const g = r * 4;
      f > 0 ? (s[g] = Math.round(l / f), s[g + 1] = Math.round(c / f), s[g + 2] = Math.round(d / f), s[g + 3] = Math.round(u / f)) : s[g] = s[g + 1] = s[g + 2] = s[g + 3] = 0;
    }
  i.texture.needsUpdate = !0;
}
function Ks(i, t, e) {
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
  diffuseColor.rgb *= texture2D(uTileLight, vTileUv).rgb * ${Ws.toFixed(1)};`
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
function Eh(i) {
  const t = new Float32Array(i * i), e = [
    [0.5, 0.5, 0.46, 0.65],
    [0.34, 0.4, 0.3, 0.42],
    [0.66, 0.58, 0.3, 0.42]
  ];
  for (let s = 0; s < i; s++)
    for (let o = 0; o < i; o++) {
      const a = (o + 0.5) / i, n = (s + 0.5) / i;
      let r = 0;
      for (const [d, u, f, g] of e) {
        const p = Math.hypot(a - d, n - u) / f;
        if (p < 1) {
          const M = 1 - p;
          r = r + g * M * M * (1 - r);
        }
      }
      const l = Math.hypot(a - 0.5, n - 0.5) * 2, c = l >= 1 ? 0 : 1 - l * l * (3 - 2 * l);
      t[s * i + o] = r * c;
    }
  return t;
}
function Bh(i, t) {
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
function di(i, t, e, s) {
  const o = new Uint8Array(t * e * 4);
  for (let n = 0; n < t * e; n++) {
    const r = Math.round(Math.max(0, Math.min(1, i[n])) * 255);
    o[n * 4] = o[n * 4 + 1] = o[n * 4 + 2] = s ? r : 255, o[n * 4 + 3] = s ? 255 : r;
  }
  const a = new h.DataTexture(o, t, e, h.RGBAFormat, h.UnsignedByteType);
  return a.magFilter = h.LinearFilter, a.minFilter = h.LinearFilter, a.generateMipmaps = !1, a.needsUpdate = !0, a;
}
const ce = 4, Ki = 0.75, qi = 3, bs = 3;
var he = /* @__PURE__ */ ((i) => (i[i.Unknown = 0] = "Unknown", i[i.Ground = 1] = "Ground", i[i.Solid = 2] = "Solid", i[i.Wall = 3] = "Wall", i[i.Water = 4] = "Water", i))(he || {});
function Oh(i, t) {
  const e = i * ce, s = t * ce, o = new Uint8Array(e * s * 4), a = new h.DataTexture(o, e, s, h.RGBAFormat, h.UnsignedByteType);
  return a.magFilter = a.minFilter = h.LinearFilter, a.wrapS = a.wrapT = h.ClampToEdgeWrapping, a.generateMipmaps = !1, a.colorSpace = h.NoColorSpace, a.needsUpdate = !0, { width: i, height: t, kinds: new Uint8Array(i * t), presets: new Uint8Array(i * t).fill(255), data: o, texture: a, baked: !1 };
}
const Uo = (i) => Math.max(0, Math.min(255, Math.round((i + Ki) / qi * 255))), Ho = (i, t, e, s) => Math.hypot(Math.max(0, Math.abs(i - e) - 0.5), Math.max(0, Math.abs(t - s) - 0.5));
function Wh(i, t, e) {
  const { width: s, height: o, kinds: a, data: n } = i;
  let r = !i.baked;
  for (let u = 0; u < a.length; u++) {
    const f = t(u);
    a[u] !== f && (a[u] = f, r = !0), i.presets[u] !== e[u] && (i.presets[u] = e[u], r = !0);
  }
  if (!r) return !1;
  i.baked = !0;
  const l = [], c = [], d = s * ce * 4;
  for (let u = 0; u < o; u++) for (let f = 0; f < s; f++) {
    const g = a[u * s + f];
    l.length = c.length = 0;
    let p = g === 4;
    for (let P = -1; !p && P <= 1; P++) for (let w = -1; w <= 1; w++) {
      const C = f + w, R = u + P;
      C >= 0 && R >= 0 && C < s && R < o && a[R * s + C] === 4 && (p = !0);
    }
    const M = g === 3 ? 255 : 0, b = g === 1 || g === 2 || g === 3;
    if (p)
      for (let P = -bs; P <= bs; P++) for (let w = -bs; w <= bs; w++) {
        const C = f + w, R = u + P;
        if (C < 0 || R < 0 || C >= s || R >= o) continue;
        const E = R * s + C, y = a[E];
        y === 4 ? Math.abs(w) <= 1 && Math.abs(P) <= 1 && c.push(C, R, i.presets[E]) : y !== 0 && l.push(C, R, y);
      }
    for (let P = 0; P < ce; P++) for (let w = 0; w < ce; w++) {
      const C = (u * ce + P) * d + (f * ce + w) * 4;
      if (!p) {
        n[C] = n[C + 1] = 0, n[C + 2] = M, n[C + 3] = 0;
        continue;
      }
      const R = f - 0.5 + (w + 0.5) / ce, E = u - 0.5 + (P + 0.5) / ce;
      let y = 1 / 0, _ = 0;
      for (let m = 0; m < c.length; m += 3) {
        const T = Ho(R, E, c[m], c[m + 1]);
        T < y && (y = T, _ = c[m + 2]);
      }
      let I = qi - Ki, S = I;
      for (let m = 0; m < l.length; m += 3) {
        const T = Ho(R, E, l[m], l[m + 1]);
        T < I && (I = T), l[m + 2] === 1 && T < S && (S = T);
      }
      b && (I = -y), g === 1 && (S = -y), n[C] = Uo(I), n[C + 1] = Uo(S), n[C + 2] = M, n[C + 3] = Math.round((Math.min(7, _) + 0.5) / 8 * 255);
    }
  }
  return i.texture.needsUpdate = !0, !0;
}
const we = 16;
class Vh {
  constructor() {
    x(this, "uniforms", {
      uWaterRings: { value: Array.from({ length: we }, () => new h.Vector4()) },
      uWaterRingDirs: { value: Array.from({ length: we }, () => new h.Vector4()) },
      uWaterRingCount: { value: 0 }
    });
    x(this, "life", new Float32Array(we));
  }
  get count() {
    return this.uniforms.uWaterRingCount.value;
  }
  /** `strength` 0.1 a drip, 0.4 a footstep, 1 a heavy body. When full, the ring nearest its end makes way. */
  add(t, e, s, o = 0, a = 0) {
    if (!(s > 0) || !Number.isFinite(t + e)) return;
    const n = Math.min(1.4, s), r = this.uniforms.uWaterRings.value;
    let l = this.count;
    if (l >= we) {
      l = 0;
      for (let u = 1; u < we; u++) r[u].w * (1 - r[u].z) < r[l].w * (1 - r[l].z) && (l = u);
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
const Qs = ["sewer", "crypt", "spring", "flooded", "deep", "corrupt"], xn = {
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
}, $h = 26;
function Nh(i, t, e, s) {
  return i.eclipse || i.region === "halls" || s === "ritual" || e?.feature === "ritual" || e?.kind === "cursed_vault" ? "corrupt" : e?.kind === "garden" || e?.feature === "sanctuary" ? "spring" : s === "burial" || e?.feature === "crypt" ? "crypt" : i.modifier === "flooded" || e?.feature === "flooded" ? "flooded" : i.region === "sewers" ? "sewer" : t >= $h ? "deep" : i.region === "prison" ? "crypt" : i.region === "caves" ? "spring" : "deep";
}
function Uh(i, t, e) {
  const { width: s, height: o, tiles: a } = i, n = new Uint8Array(s * o).fill(255), r = [], l = [];
  for (let c = 0; c < a.length; c++) {
    if (n[c] !== 255 || !t(c)) continue;
    l.length = 0, r.push(c), n[c] = 254;
    const d = /* @__PURE__ */ new Map();
    for (; r.length; ) {
      const M = r.pop();
      l.push(M);
      const b = a[M].roomId;
      b >= 0 && d.set(b, (d.get(b) ?? 0) + 1);
      const P = M % s, w = M / s | 0;
      for (let C = -1; C <= 1; C++) for (let R = -1; R <= 1; R++) {
        const E = P + R, y = w + C;
        if (E < 0 || y < 0 || E >= s || y >= o) continue;
        const _ = y * s + E;
        n[_] !== 255 || !t(_) || (n[_] = 254, r.push(_));
      }
    }
    let u = -1, f = 0;
    for (const [M, b] of d) b > f && (f = b, u = M);
    const g = u >= 0 ? i.rooms.find((M) => M.id === u) : void 0, p = Qs.indexOf(Nh(i, l.length, g, e?.get(u)));
    for (const M of l) n[M] = p;
  }
  return n;
}
const jo = /* @__PURE__ */ new Set([z.Statue, z.Pillar, z.Crystal, z.Mirror]);
function Xo(i, t, e) {
  if (!jo.has(i(t, e))) return !1;
  let s = 0;
  for (const [o, a] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const n = i(t + o, e + a);
    if (n === z.Water) s++;
    else if (n >= 0 && n !== z.Wall && n !== z.DoorSecret && !jo.has(n)) return !1;
  }
  return s >= 2;
}
function Hh() {
  const i = new h.Color(), t = Qs.map((e) => xn[e]);
  return {
    uWpDeep: { value: t.map((e) => (i.setHex(e.deep), new h.Vector4(i.r, i.g, i.b, e.turbidity))) },
    uWpFilm: { value: t.map((e) => (i.setHex(e.film), new h.Vector4(i.r, i.g, i.b, e.filmCover))) },
    uWpMotion: { value: t.map((e) => new h.Vector4(e.wave, e.speed, e.roughness, e.caustics)) },
    uWpLook: { value: t.map((e) => new h.Vector4(e.opacity, e.sheen, e.foam, e.glow)) },
    uWpGlow: { value: t.map((e) => (i.setHex(e.glowColor), new h.Vector3(i.r, i.g, i.b))) }
  };
}
const Xt = -0.085;
function jh(i) {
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
), Gi = `* ${qi.toFixed(1)} - ${Ki.toFixed(2)}`;
function Yo(i, t, e) {
  const s = new h.MeshStandardMaterial({ color: 16777215, roughness: 0.2, metalness: 0 });
  Ks(s, t, e);
  const o = s.onBeforeCompile, a = Hh(), n = Qs.length;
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
        uniform vec4 uWaterRings[${we}];
        uniform vec4 uWaterRingDirs[${we}];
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
          for (int i = 0; i < ${we}; i++) {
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
          float edge = field.r ${Gi};
          float bank = field.g ${Gi};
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
function Xh(i, t) {
  const e = i.onBeforeCompile, s = i.customProgramCacheKey();
  i.onBeforeCompile = (o, a) => {
    e.call(i, o, a), o.uniforms.uWaterField = t.uWaterField, o.uniforms.uWaterReflection = t.uWaterReflection, o.fragmentShader = o.fragmentShader.replace("#include <common>", `#include <common>
        uniform sampler2D uWaterField;
        uniform float uWaterReflection;
        float wtWet;
        ${Qi}`).replace("#include <color_fragment>", `#include <color_fragment>
        {
          float dry = -(texture2D(uWaterField, vTileUv).r ${Gi});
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
const Ss = 7;
function Yh() {
  const i = [], t = [], e = [], s = [[-0.03, -6e-3, 0], [0, -0.016, 1], [0.025, -0.24, 1]];
  for (const [n, r, l] of s) for (let c = 0; c <= Ss; c++)
    i.push((c / Ss - 0.5) * 1.1, r, n), t.push(l);
  const o = Ss + 1;
  for (let n = 0; n < 2; n++) for (let r = 0; r < Ss; r++) {
    const l = n * o + r, c = l + 1, d = l + o, u = d + 1;
    e.push(l, d, c, c, d, u);
  }
  const a = new h.BufferGeometry();
  return a.setAttribute("position", new h.Float32BufferAttribute(i, 3)), a.setAttribute("bankReach", new h.Float32BufferAttribute(t, 1)), a.setIndex(e), a.computeVertexNormals(), a.boundingSphere = new h.Sphere(new h.Vector3(0, -0.1, 0.05), 0.65), a;
}
function Kh(i, t) {
  const e = new h.MeshStandardMaterial({ color: 16777215, roughness: 0.5, metalness: 0, flatShading: !0 });
  Ks(e, t);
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
          diffuseColor.rgb *= stone * mix(0.3, 0.62, smoothstep(${(Xt - 0.01).toFixed(3)}, -0.01, vBankAt.y));
        }`);
  }, e.customProgramCacheKey = () => "water-bank-v1", e;
}
function qh(i, t) {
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
let re = null, Pe = null;
function Ko() {
  if (re) return re;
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
  return re = new h.DataTexture(t, i, i), re.wrapS = re.wrapT = h.RepeatWrapping, re.magFilter = re.minFilter = h.LinearFilter, re.needsUpdate = !0, re;
}
function bn() {
  if (Pe) return Pe;
  const i = 64, t = new Uint8Array(i * i * 4);
  for (let e = 0; e < i; e++) for (let s = 0; s < i; s++) {
    const o = Math.hypot(s - 31.5, e - 31.5) / 32, a = (e * i + s) * 4;
    t[a] = t[a + 1] = t[a + 2] = 255, t[a + 3] = Math.round(Math.max(0, 1 - o) ** 2 * 255);
  }
  return Pe = new h.DataTexture(t, i, i), Pe.magFilter = Pe.minFilter = h.LinearFilter, Pe.needsUpdate = !0, Pe;
}
function Qh(i, t, e) {
  const s = new h.Group();
  s.add(rn());
  const o = ht("watcher_gilt", () => new h.MeshStandardMaterial({ color: 14263868, emissive: 5913096, emissiveIntensity: 0.5, metalness: 0.7, roughness: 0.34 })), a = ht(`watcher_eye_${e}`, () => new h.MeshBasicMaterial({ color: e ? 4930076 : 16773296 })), n = new h.Box3().setFromObject(s).max.y, r = new h.Group(), l = new h.Mesh(new B(0.26, 0.3, 0.09), o);
  l.position.z = 0.15;
  const c = new h.Mesh(new h.TorusGeometry(0.19, 0.022, 6, 20), o);
  c.position.set(0, 0.1, -0.02), r.add(l, c);
  for (const d of [-1, 1]) {
    const u = new h.Mesh(new B(0.065, 0.035, 0.03), a);
    u.position.set(d * 0.062, 0.035, 0.205), r.add(u);
  }
  return r.position.y = n - 0.14, s.add(r), s.rotation.y = Math.atan2(i, t), Nt(s);
}
const Vs = (i, t) => new h.PlaneGeometry(i, t).rotateX(-Math.PI / 2);
class Zh {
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
    const s = t.width, o = (u) => t.tiles[u]?.explored, a = (e.flow ?? []).filter(([u]) => t.tiles[u]?.visible && On(t, u % s, Math.floor(u / s))), n = Wn(t).filter(o), r = n.length ? t.tiles.reduce((u, f, g) => f.visible ? u * 31 + g | 0 : u, 7) : 0, l = [...new Set((e.watchers ?? []).filter((u) => u.seen && !u.rest).flatMap((u) => Vn(t, u)))].filter((u) => t.tiles[u].visible), c = `${t.seed}:${t.depth}|${a.map(([u, f]) => `${u}>${f}`).join()}|${n.join()}:${r}|${l.join()}`;
    if (c === this.sig) return;
    this.clear(), this.sig = c;
    const d = new h.Object3D();
    if (a.length) {
      this.foamMat = new h.MeshBasicMaterial({ map: Ko(), color: 12902107, transparent: !0, opacity: 0.34, depthWrite: !1 });
      const u = new h.InstancedMesh(Vs(1, 1), this.foamMat, a.length);
      a.forEach(([f, g], p) => {
        d.position.set(f % s, Xt + 0.012, Math.floor(f / s)), d.rotation.y = Math.atan2(-(g % s - f % s), -(Math.floor(g / s) - Math.floor(f / s))), d.scale.setScalar(1), d.updateMatrix(), u.setMatrixAt(p, d.matrix);
      }), this.add(u, "flow");
    }
    if (n.length) {
      const u = /* @__PURE__ */ new Map();
      for (const f of n) {
        const g = f % s, p = Math.floor(f / s);
        for (let M = Math.max(0, p - De); M <= Math.min(t.height - 1, p + De); M++)
          for (let b = Math.max(0, g - De); b <= Math.min(s - 1, g + De); b++) {
            const P = M * s + b, w = 1 - Math.hypot(b - g, M - p) / (De + 0.5);
            w <= 0 || !t.tiles[P].visible || $n(t.tiles[P].type) || !Nn(t, g, p, b, M, De + 1) || u.set(P, Math.max(u.get(P) ?? 0, w));
          }
      }
      if (u.size) {
        this.haloMat = new h.MeshBasicMaterial({ map: bn(), transparent: !0, opacity: 0.4, depthWrite: !1, blending: h.AdditiveBlending });
        const f = new h.InstancedMesh(Vs(1.9, 1.9), this.haloMat, u.size), g = new h.Color();
        let p = 0;
        for (const [M, b] of u)
          d.position.set(M % s, 0.035, Math.floor(M / s)), d.rotation.y = 0, d.updateMatrix(), f.setMatrixAt(p, d.matrix), f.setColorAt(p++, g.setHex(6012904).multiplyScalar(b));
        this.add(f, "glow");
      }
    }
    if (l.length) {
      this.gazeMat = new h.MeshBasicMaterial({ color: 16106577, transparent: !0, opacity: 0.24, depthWrite: !1 });
      const u = new h.InstancedMesh(Vs(0.86, 0.86), this.gazeMat, l.length);
      l.forEach((f, g) => {
        d.position.set(f % s, 0.03, Math.floor(f / s)), d.rotation.y = 0, d.updateMatrix(), u.setMatrixAt(g, d.matrix);
      }), this.add(u, "gaze");
    }
  }
  add(t, e) {
    t.name = `works_${e}`, t.frustumCulled = !1, t.renderOrder = 2, this.group.add(t);
  }
  tick(t, e) {
    e || (this.foamMat && (Ko().offset.y = t * 0.45 % 1), this.haloMat && (this.haloMat.opacity = 0.4 + Math.sin(t * 1.7) * 0.07), this.gazeMat && (this.gazeMat.opacity = 0.24 + Math.sin(t * 2.1) * 0.06));
  }
}
const ls = () => ht("gate_iron", () => new h.MeshStandardMaterial({ color: 4937059, metalness: 0.75, roughness: 0.46 })), qo = () => ht("winch_oak", () => new h.MeshStandardMaterial({ color: 5979428, roughness: 0.86 }));
function Jh(i) {
  const t = new h.Group();
  for (const n of [-1, 1]) {
    const r = new h.Mesh(new B(0.1, 0.62, 0.3), qo());
    r.position.set(n * 0.26, 0.31, 0), t.add(r);
  }
  const e = new h.Mesh(new Q(i === "ready" ? 0.17 : 0.11, i === "ready" ? 0.17 : 0.11, 0.42, 12), ls());
  e.rotation.z = Math.PI / 2, e.position.y = 0.5;
  const s = new h.Mesh(new B(0.05, 0.3, 0.05), ls());
  s.position.set(0.36, i === "ready" ? 0.62 : 0.38, 0);
  const o = new h.Mesh(new Q(0.03, 0.03, 0.16, 8), qo());
  o.rotation.z = Math.PI / 2, o.position.set(0.43, i === "ready" ? 0.76 : 0.24, 0);
  const a = new h.Mesh(new B(0.12, 0.2, 0.02), ht(`winch_rag_${i === "ready"}`, () => new h.MeshStandardMaterial({ color: i === "ready" ? 11813167 : 5722958, roughness: 0.95 })));
  return a.position.set(-0.26, 0.56, 0.17), t.add(e, s, o, a), Nt(t);
}
function tc(i) {
  const t = new h.Group(), e = i ? 0 : 1.02;
  for (let s = -2; s <= 2; s++) {
    const o = new h.Mesh(new B(0.055, i ? 1.12 : 0.2, 0.055), ls());
    o.position.set(s * 0.19, i ? 0.56 : e + 0.1, 0);
    const a = new h.Mesh(new h.ConeGeometry(0.045, 0.12, 4).rotateX(Math.PI), ls());
    a.position.set(s * 0.19, i ? 0.02 : e - 0.04, 0), t.add(o, a);
  }
  for (const s of i ? [0.3, 0.66, 1.02] : [e + 0.12]) {
    const o = new h.Mesh(new B(0.94, 0.06, 0.08), ls());
    o.position.y = s, t.add(o);
  }
  return Nt(t);
}
function ec(i, t, e) {
  const s = new h.Group(), o = t ? 0 : i === 1 ? 2 : i === 2 ? 1 : 0, a = ht("vent_lip", () => new h.MeshStandardMaterial({ color: 1643539, roughness: 0.95 })), n = ht(`vent_core_${t ? "ice" : o}`, () => new h.MeshBasicMaterial({ color: t ? 13626108 : [4855306, 12730636, 16747050][o] }));
  let r = -0.5, l = (e * 7 % 5 - 2) * 0.05;
  for (let c = 0; c < 7; c++) {
    const d = r + 0.14285714285714285, u = (e * (c + 3) * 13 % 7 - 3) * 0.04, f = Math.hypot(d - r, u - l) + 0.04, g = -Math.atan2(u - l, d - r);
    for (const [p, M, b] of [[a, 0.13, 0.012], [n, 0.035 + o * 0.012, 0.018]]) {
      const P = new h.Mesh(new h.BoxGeometry(f, 0.012, M), p);
      P.position.set((r + d) / 2, b, (l + u) / 2), P.rotation.y = g, s.add(P);
    }
    r = d, l = u;
  }
  if (o) {
    const c = new h.Mesh(Vs(1.5, 1.5), ht(`vent_glow_${o}`, () => new h.MeshBasicMaterial({ map: bn(), color: 16738847, transparent: !0, opacity: o === 2 ? 0.85 : 0.45, depthWrite: !1, blending: h.AdditiveBlending })));
    c.position.y = 0.04, s.add(c);
  }
  return s;
}
function sc(i, t, e) {
  const s = (o, a) => {
    const n = i.tiles[a * i.width + o]?.type;
    return n === z.Wall || n === z.IronBars || n === z.Pillar || n === z.Void;
  };
  return s(t - 1, e) || s(t + 1, e);
}
const Ne = (i) => i === z.Ice ? z.Water : i;
function Je(i) {
  return i === z.Wall || i === z.DoorSecret ? 1 : i === z.Water || i === z.Ice ? 2 : i === z.Lava ? 4 : i === z.Void || i === z.Chasm || i < 0 ? 0 : 8;
}
function ic(i, t) {
  if (!i || typeof i != "object") return [];
  const e = i;
  if (e.version !== 1 || e.runSeed !== t.config.seed || e.viewerId !== t.hero.id || !Array.isArray(e.floors)) return [];
  const s = [], o = /* @__PURE__ */ new Set();
  for (const a of e.floors) {
    if (!a || !Number.isInteger(a.depth) || o.has(a.depth)) continue;
    const n = t.floors[a.depth];
    if (!n || n.seed !== a.seed || n.width !== a.width || n.height !== a.height || !Number.isInteger(n.width) || !Number.isInteger(n.height) || n.width <= 0 || n.height <= 0 || !Array.isArray(n.tiles) || n.tiles.length !== n.width * n.height || !Array.isArray(a.types) || a.types.length !== n.tiles.length) continue;
    const r = Array.from(a.types, (f, g) => n.tiles[g]?.explored && Number.isInteger(f) && f > 0 && f <= z.SealedDoor + 1 ? f : 0), l = [], c = /* @__PURE__ */ new Set();
    if (Array.isArray(a.depths) && a.depths.length <= n.tiles.length) for (const f of a.depths) {
      if (!Array.isArray(f) || f.length !== 2) continue;
      const [g, p] = f;
      !Number.isInteger(g) || g < 0 || g >= r.length || c.has(g) || r[g] !== z.Water + 1 || typeof p != "number" || !Number.isFinite(p) || p < 0 || p > 1 || (c.add(g), l.push([g, p]));
    }
    const d = [], u = /* @__PURE__ */ new Set();
    if (Array.isArray(a.shores) && a.shores.length <= n.tiles.length * 4) for (const f of a.shores) {
      if (!Array.isArray(f) || f.length !== 3) continue;
      const [g, p, M] = f;
      if (!Number.isInteger(g) || !Number.isInteger(p) || g < 0 || p < 0 || g >= r.length || p >= r.length || !r[g] || !r[p] || typeof M != "boolean" || Math.abs(g % n.width - p % n.width) + Math.abs(Math.floor(g / n.width) - Math.floor(p / n.width)) !== 1) continue;
      const b = `${g}:${p}`;
      u.has(b) || (u.add(b), d.push([g, p, M]));
    }
    s.push({ depth: n.depth, seed: n.seed, width: n.width, height: n.height, types: r, depths: l, shores: d }), o.add(a.depth);
  }
  return s;
}
function oc(i, t, e) {
  if (!i?.explored || !t?.explored) return !1;
  const s = Ne(i.type) === z.Water || i.type === z.Lava, o = Ne(t.type) !== z.Water && t.type !== z.Lava && t.type !== z.Wall && t.type !== z.DoorSecret && t.type !== z.Void;
  return i.visible && !s || t.visible && !o ? !1 : !i.visible || !t.visible ? e : s && o;
}
function ac(i, t) {
  if (t.length !== i.tiles.length) throw new Error("Water observation dimensions do not match the floor");
  for (let e = 0; e < t.length; e++) {
    const s = i.tiles[e];
    s?.explored ? s.visible && (t[e] = Ne(s.type) === z.Water ? 2 : 1) : t[e] = 0;
  }
}
const nc = [[-1, 0], [1, 0], [0, -1], [0, 1]];
function rc(i, t, e, s, o) {
  let a = 0;
  for (const [n, r] of nc) {
    const l = s + n, c = o + r;
    l >= 0 && c >= 0 && l < t && c < e && i[c * t + l] === 2 && a++;
  }
  return a >= 4 ? 1 : a === 3 ? 0.6 : a === 2 ? 0.2 : 0;
}
function lc(i, t, e = 0) {
  return i?.explored ? i.visible ? i.waterDepth === void 0 ? Number.isFinite(e) ? Math.max(0, Math.min(1, e)) : 0 : typeof i.waterDepth == "number" && Number.isFinite(i.waterDepth) && i.waterDepth > 1 ? 1 : 0 : t : 0;
}
class Qo {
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
const Sn = 10;
function hc(i, t) {
  const e = new Uint8Array(i * t * 4), s = new h.DataTexture(e, i, t, h.RGBAFormat, h.UnsignedByteType);
  return s.magFilter = s.minFilter = h.NearestFilter, s.wrapS = s.wrapT = h.ClampToEdgeWrapping, s.generateMipmaps = !1, s.colorSpace = h.NoColorSpace, s.needsUpdate = !0, { width: i, height: t, data: e, texture: s };
}
function cc(i, t, e, s) {
  if (s && s.length !== t.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  i.data.fill(0), e.slice(0, Sn).forEach((o, a) => {
    if (!o || o.x < 0 || o.y < 0 || o.x >= t.width || o.y >= t.height) return;
    const n = a < 2 ? 11 : 9, r = Ui(t, o.x, o.y, n, (d, u, f) => s ? s[f * t.width + u] !== 1 : Yi(d)), l = Math.floor(a / 8), c = 1 << a % 8;
    for (const d of r) i.data[d * 4 + l] |= c;
  }), i.texture.needsUpdate = !0;
}
const Fi = /* @__PURE__ */ new WeakMap(), ui = /* @__PURE__ */ new WeakSet(), Zo = /* @__PURE__ */ new WeakMap();
function vn(i, t, e) {
  if (!i.isMeshStandardMaterial) return;
  const s = Zo.get(i);
  if (s && i.onBeforeCompile === s.compile && i.onBeforeRender === s.beforeRender) return;
  const o = s && i.onBeforeCompile === s.compile ? s.originalCompile : i.onBeforeCompile, a = s && i.onBeforeRender === s.beforeRender ? s.originalRender : i.onBeforeRender, n = i.customProgramCacheKey(), r = n.endsWith("|point-mask-v2") ? n.slice(0, -14) : n, l = ui.has(i.onBeforeCompile) || n.endsWith("|point-mask-v2"), c = s && n === `${s.originalKey}|point-mask-v2` ? s.originalKey : l ? r : n, d = {
    uPointMask: { value: null },
    uPointMaskSize: { value: new h.Vector2(1, 1) },
    uPointMaskEnabled: { value: 0 },
    uVision: { value: null },
    uVisionEnabled: { value: 0 },
    uMemTint: { value: new h.Vector3(0.16, 0.18, 0.21) },
    uVoidColor: { value: new h.Color(856858) }
  }, u = (p, M) => {
    const b = Fi.get(p), P = b?.scene === M && !!b.texture;
    d.uPointMask.value = P ? b.texture : null, P && d.uPointMaskSize.value.copy(b.size), d.uPointMaskEnabled.value = P ? 1 : 0;
    const w = P ? b.vision : null;
    d.uVision.value = w?.texture ?? null, d.uVisionEnabled.value = w?.texture ? 1 : 0, w?.texture && (d.uMemTint.value.copy(w.memTint), d.uVoidColor.value.copy(w.voidColor));
  }, f = function(p, M) {
    if (o.call(i, p, M), Object.assign(p.uniforms, d), p.vertexShader.includes("vPointMaskWorld")) return;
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
      #if UNROLLED_LOOP_INDEX < ${Sn}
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
  }, g = function(p, M, b, P, w, C) {
    a.call(i, p, M, b, P, w, C), u(p, M);
  };
  ui.add(f), ui.add(g), i.onBeforeCompile = f, i.onBeforeRender = g, i.customProgramCacheKey = () => `${c}|point-mask-v2`, Zo.set(i, { compile: f, beforeRender: g, originalCompile: o, originalRender: a, originalKey: c }), u(t, e), i.needsUpdate = !0;
}
class dc {
  /** onMaterial runs for every material drawn in this scene, before the mask patch (e.g. metal reflections). */
  constructor(t, e, s) {
    x(this, "mask", null);
    x(this, "key", "");
    x(this, "context");
    x(this, "originalRender");
    this.renderer = t, this.context = { scene: e, texture: null, size: new h.Vector2(1, 1), vision: { texture: null, memTint: new h.Vector3(0.16, 0.18, 0.21), voidColor: new h.Color(856858) } }, Fi.set(t, this.context), this.originalRender = t.renderBufferDirect;
    const o = this.originalRender;
    t.renderBufferDirect = function(a, n, r, l, c, d) {
      n === e && (s?.(l), vn(l, t, e)), o.call(t, a, n, r, l, c, d);
    };
  }
  update(t, e, s, o, a) {
    const n = `${o}|${e.x},${e.y}|${s.map((r) => r ? `${r.x},${r.y}` : "-").join(";")}`;
    this.key === n && this.mask || ((!this.mask || this.mask.width !== t.width || this.mask.height !== t.height) && (this.mask?.texture.dispose(), this.mask = hc(t.width, t.height), this.context.texture = this.mask.texture, this.context.size.set(t.width, t.height)), this.key = n, cc(this.mask, t, [e, e, ...s], a));
  }
  /** Hand the vision field (or null to switch it off) and its look to every patched material. */
  setVision(t, e, s) {
    this.context.vision.texture = t, e && this.context.vision.memTint.copy(e), s && this.context.vision.voidColor.copy(s);
  }
  dispose() {
    this.renderer.renderBufferDirect = this.originalRender, Fi.delete(this.renderer), this.mask?.texture.dispose(), this.mask = null;
  }
}
const pi = { reveal: 5, fade: 1.6, remember: 2.5 }, Jo = [0.5, 0.82];
function uc(i, t) {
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
function pc(i, t, e, s = [], o = !1) {
  const { width: a, height: n, visTarget: r, memTarget: l } = i;
  if (t.width !== a || t.height !== n || e.length !== a * n) throw new Error("Vision field dimensions do not match the floor");
  const c = a * n;
  for (let f = 0; f < c; f++) {
    const g = t.tiles[f];
    l[f] = g?.explored ? 1 : 0, r[f] = g?.visible ? 1 : 0;
  }
  const d = (f) => e[f] !== 2 && e[f] !== 3, u = new Uint8Array(c);
  for (let f = 0; f < n; f++) for (let g = 0; g < a; g++) {
    const p = f * a + g;
    !r[p] || !d(p) || (g > 0 && !r[p - 1] && d(p - 1) || g < a - 1 && !r[p + 1] && d(p + 1) || f > 0 && !r[p - a] && d(p - a) || f < n - 1 && !r[p + a] && d(p + a)) && (u[p] = 1);
  }
  for (let f = 0; f < n; f++) for (let g = 0; g < a; g++) {
    const p = f * a + g;
    u[p] || !r[p] || !d(p) || (g > 0 && u[p - 1] === 1 || g < a - 1 && u[p + 1] === 1 || f > 0 && u[p - a] === 1 || f < n - 1 && u[p + a] === 1) && (u[p] = 2);
  }
  for (let f = 0; f < c; f++) u[f] && (r[f] = Jo[u[f] - 1]);
  for (let f = 0; f < n; f++) for (let g = 0; g < a; g++) {
    const p = f * a + g;
    if (!r[p] || d(p)) continue;
    let M = 0, b = !1;
    const P = (w) => {
      r[w] && d(w) && (b = !0, M = Math.max(M, u[w] ? Jo[u[w] - 1] : 1));
    };
    g > 0 && P(p - 1), g < a - 1 && P(p + 1), f > 0 && P(p - a), f < n - 1 && P(p + a), b && (r[p] = M);
  }
  for (const f of s) f >= 0 && f < c && t.tiles[f]?.visible && (r[f] = 1);
  if (o) {
    i.vis.set(r), i.mem.set(l), Pn(i), i.settled = !0;
    return;
  }
  i.settled = !1;
}
function fc(i, t, e = pi.fade) {
  if (i.settled) return !1;
  const { vis: s, mem: o, visTarget: a, memTarget: n } = i, r = pi.reveal * t, l = e * t, c = pi.remember * t;
  let d = !1;
  for (let u = 0; u < s.length; u++) {
    const f = a[u];
    let g = s[u];
    g !== f && (g = g < f ? Math.min(f, g + r) : Math.max(f, g - l), s[u] = g, g !== f && (d = !0));
    const p = n[u];
    let M = o[u];
    M !== p && (M = M < p ? Math.min(p, M + c) : p, o[u] = M, M !== p && (d = !0));
  }
  return Pn(i), i.settled = !d, !0;
}
function Pn(i) {
  const { vis: t, mem: e, data: s } = i;
  for (let o = 0; o < t.length; o++) {
    const a = o * 4;
    s[a] = Math.round(t[o] * 255), s[a + 1] = Math.round(e[o] * 255);
  }
  i.texture.needsUpdate = !0;
}
function mc(i, t = new h.Vector3()) {
  const e = 0.2 * i;
  return t.set(0.78 * e, 0.88 * e, 1.06 * e);
}
const ta = 7, gc = 0.07, ea = { low: 3, medium: 1.5, high: 1, ultra: 0 }, sa = new h.Sphere(), vs = new h.Vector3(), wc = new h.Vector3(), yc = new h.Quaternion();
function Mc(i) {
  if (i.isInstancedMesh || i.userData.lodKeep) return 0;
  const t = Array.isArray(i.material) ? i.material : [i.material];
  for (const o of t) {
    if (!o || o.transparent) return 0;
    const a = o.emissive;
    if (a && o.emissiveIntensity > 0 && a.r + a.g + a.b > 0.02) return 0;
  }
  const e = i.geometry;
  if (!e) return 0;
  e.boundingSphere || e.computeBoundingSphere(), sa.copy(e.boundingSphere), i.matrixWorld.decompose(wc, yc, vs);
  const s = sa.radius * Math.max(Math.abs(vs.x), Math.abs(vs.y), Math.abs(vs.z));
  return s > 0 && s <= gc ? s : 0;
}
function xc(i, t, e) {
  let s = 0;
  return i.traverse((o) => {
    const a = o;
    if (!a.isMesh) return;
    const n = a.layers.isEnabled(ta) && !a.layers.isEnabled(0), r = e > 0 ? Mc(a) : 0;
    r > 0 && r * 2 * t < e ? (n || a.layers.set(ta), s++) : n && a.layers.set(0);
  }), s;
}
function bc(i, t, e) {
  const s = i;
  if (s.isOrthographicCamera) return e / Math.max(1e-6, (s.top - s.bottom) / s.zoom);
  const o = i, a = Math.max(0.01, o.position.distanceTo(t));
  return e / (2 * Math.tan(h.MathUtils.degToRad(o.fov / 2)) * a / o.zoom);
}
function Sc(i) {
  const t = i.format === h.RedFormat ? 1 : i.format === h.RGFormat ? 2 : 4, e = i.type === h.FloatType ? 4 : i.type === h.HalfFloatType ? 2 : 1;
  return t * e;
}
function vc(i) {
  const t = i;
  return t ? [t.width ?? t.videoWidth ?? 0, t.height ?? t.videoHeight ?? 0] : [0, 0];
}
function Pc(i) {
  const t = i.isCubeTexture, e = t ? i.image?.[0] : i.image, [s, o] = vc(e);
  if (!s || !o) return 0;
  const a = i.generateMipmaps && i.minFilter !== h.NearestFilter && i.minFilter !== h.LinearFilter ? 4 / 3 : 1;
  return Math.round(s * o * Sc(i) * a * (t ? 6 : 1));
}
function kc(i) {
  let t = i.index ? i.index.array.byteLength : 0;
  for (const e in i.attributes) {
    const s = i.attributes[e];
    t += s.isInterleavedBufferAttribute ? s.data.array.byteLength : s.array.byteLength;
  }
  return t;
}
const Ic = ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap", "emissiveMap", "alphaMap", "bumpMap", "envMap", "lightMap", "displacementMap"];
function ia(i, t = []) {
  const e = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set();
  let o = 0;
  const a = (l) => {
    const c = l;
    for (const u of Ic) {
      const f = c[u];
      f?.isTexture && e.add(f);
    }
    const d = l.uniforms;
    if (d) for (const u in d) {
      const f = d[u]?.value;
      f?.isTexture && e.add(f);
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
  for (const l of e) n += Pc(l);
  for (const l of s) r += kc(l);
  return { textureBytes: n, geometryBytes: r, textures: e.size, geometries: s.size };
}
function Tc(i, t = 4) {
  if (!i) return 0;
  const e = Math.max(1, i.samples || 1);
  return i.width * i.height * t * e;
}
function Cc(i, t) {
  const e = new Uint8Array(i * t * 4), s = new h.DataTexture(e, i, t, h.RGBAFormat, h.UnsignedByteType);
  return s.magFilter = s.minFilter = h.NearestFilter, s.wrapS = s.wrapT = h.ClampToEdgeWrapping, s.generateMipmaps = !1, s.colorSpace = h.NoColorSpace, s.needsUpdate = !0, { width: i, height: t, data: e, observed: new Uint8Array(i * t), texture: s };
}
function oa(i, t, e) {
  if (i.width !== t.width || i.height !== t.height || e && e.length !== t.tiles.length) throw new Error("Wall occlusion dimensions do not match the floor");
  e || zi(t, i.observed);
  const s = e ?? i.observed;
  let o = !1;
  const a = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (let n = 0; n < t.height; n++) for (let r = 0; r < t.width; r++) {
    const l = t.tiles[n * t.width + r], c = !!(l?.visible || l?.explored);
    for (let d = 0; d < 4; d++) {
      const u = r + a[d][0], f = n + a[d][1], g = c && u >= 0 && f >= 0 && u < t.width && f < t.height && s[f * t.width + u] === 3 ? 255 : 0, p = (n * t.width + r) * 4 + d;
      i.data[p] !== g && (i.data[p] = g, o = !0);
    }
  }
  return o && (i.texture.needsUpdate = !0), o;
}
class _c {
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
    const f = Math.max(0, Math.min(1, u?.opacity ?? 1));
    if (f <= 0 || c <= 0 || l <= 0) return;
    const g = this.next;
    this.next = this.next + 1 >= this.cap ? this.staticCount : this.next + 1, this.pos[g * 3] = t, this.pos[g * 3 + 1] = e, this.pos[g * 3 + 2] = s, this.vel[g * 3] = o, this.vel[g * 3 + 1] = a, this.vel[g * 3 + 2] = n, this.tmp.setHex(r), this.col[g * 3] = this.tmp.r, this.col[g * 3 + 1] = this.tmp.g, this.col[g * 3 + 2] = this.tmp.b, this.baseSize[g] = l, this.size[g] = l, this.alpha[g] = f, this.baseAlpha[g] = f, this.turbulence[g] = u?.turbulence ?? 0, this.expanding[g] = u?.sizeCurve === "expand" ? 1 : 0, this.shape[g] = u?.shape === "shard" ? 1 : u?.shape === "spark" ? 2 : u?.shape === "drop" ? 3 : u?.shape === "chip" ? 4 : u?.shape === "splinter" ? 5 : 0, this.age[g] = 0, this.life[g] = c, this.grav[g] = d;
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
const fi = { low: 150, medium: 400, high: 1e3, ultra: 1400 };
function Ac(i, t) {
  if (i === "low") return { dustMotes: 0, ashEmbers: 0 };
  const e = i === "ultra" ? 30 : i === "high" ? 24 : 12, s = i === "ultra" ? 34 : i === "high" ? 28 : 14;
  return {
    dustMotes: t ? Math.floor(e * 0.5) : e,
    ashEmbers: t ? Math.floor(s * 0.5) : s
  };
}
const ft = (i) => ({ count: 8, color: 11905688, speed: 1, spread: 1, gravity: 7, size: 0.07, life: 0.5, height: 0.5, rise: 0.8, radius: 0, opacity: 1, turbulence: 0, sizeCurve: "shrink", shape: "soft", ...i }), Dc = {
  impact: { label: "Physical impact", category: "combat", layers: [ft({ speed: 1.5, spread: 0.75, gravity: 8 })] },
  stoneImpact: { label: "Stone chips", category: "combat", layers: [ft({ shape: "chip", size: 0.09, speed: 1.5, spread: 0.55, gravity: 8 })] },
  woodImpact: { label: "Wood splinters", category: "combat", layers: [ft({ shape: "splinter", size: 0.09, speed: 1.5, spread: 0.7, gravity: 8 })] },
  crystalImpact: { label: "Crystal fragments", category: "combat", layers: [ft({ shape: "shard", size: 0.055, speed: 1.5, spread: 0.85, gravity: 8 })] },
  block: { label: "Shield block", category: "combat", layers: [ft({ color: 16767388, count: 7, speed: 2.2, gravity: 9, size: 0.045, life: 0.26, shape: "spark" })] },
  critical: { label: "Critical impact", category: "combat", layers: [ft({ color: 13088929, count: 10, speed: 1.8 }), ft({ color: 15980442, count: 6, speed: 2.8, spread: 0.5, gravity: 6, size: 0.045, life: 0.25, shape: "spark" })] },
  dust: { label: "Dust", category: "environment", layers: [ft({ color: 9076592, count: 6, height: 0.06, radius: 0.12, speed: 0.9, gravity: 1.4, size: 0.09, rise: 0.4 })] },
  fire: { label: "Fire embers and smoke", category: "environment", layers: [ft({ color: 14056504, count: 9, height: 0.15, radius: 0.18, speed: 0.25, gravity: -0.25, size: 0.055, life: 0.9, rise: 0.9 }), ft({ color: 7235680, count: 5, height: 0.4, radius: 0.15, speed: 0.2, gravity: -0.1, size: 0.13, life: 1.1, rise: 0.5, opacity: 0.35, turbulence: 0.14, sizeCurve: "expand" })] },
  water: { label: "Water splash", category: "environment", layers: [ft({ color: 7904155, count: 9, height: 0.05, speed: 0.9, gravity: 4, size: 0.05, life: 0.55, shape: "drop" })] },
  frost: { label: "Frost fragments", category: "magic", layers: [ft({ color: 11060676, speed: 1.3, gravity: 3, size: 0.055, life: 0.65, shape: "shard" })] },
  lightning: { label: "Lightning sparks", category: "magic", layers: [ft({ color: 14210469, count: 12, speed: 2.5, gravity: 1, size: 0.04, life: 0.18, shape: "spark" })] },
  poison: { label: "Poison vapor", category: "magic", layers: [ft({ color: 7832666, count: 8, speed: 0.2, gravity: -0.1, radius: 0.25, size: 0.11, life: 1.1, rise: 0.45, opacity: 0.5, turbulence: 0.12, sizeCurve: "expand" })] },
  arcane: { label: "Arcane motes", category: "magic", layers: [ft({ color: 10063028, speed: 0.4, gravity: -0.2, size: 0.06, life: 0.8, rise: 0.6 })] },
  holy: { label: "Holy motes", category: "magic", layers: [ft({ color: 14141329, speed: 0.25, gravity: -0.2, size: 0.05, life: 0.9, rise: 0.8 })] },
  shadow: { label: "Shadow wisps", category: "magic", layers: [ft({ color: 6642547, speed: 0.25, gravity: -0.2, size: 0.1, life: 1, rise: 0.6, opacity: 0.5, turbulence: 0.14, sizeCurve: "expand" })] },
  // Gameplay events that used the scene's ad-hoc spray/wisp emitters (overhaul brief §9). Parameters match the old calls.
  bleed: { label: "Bleeding", category: "combat", layers: [ft({ count: 6, color: 9379101, speed: 0.9, spread: 1, gravity: 7.5, size: 0.07, life: 0.42, height: 0.5, rise: 1.1, shape: "drop" })] },
  impactSparks: { label: "Metal sparks", category: "combat", layers: [ft({ count: 8, color: 16765562, speed: 2.4, spread: 0.9, gravity: 9, size: 0.05, life: 0.3, height: 0.55, rise: 0.5, shape: "spark" })] },
  impactWisps: { label: "Spectral hit", category: "combat", layers: [ft({ count: 6, color: 10135495, speed: 1.2, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.95, height: 0.5, radius: 0.25, rise: 0.62, opacity: 0.8, sizeCurve: "expand" })] },
  heroDeath: { label: "Hero falls", category: "combat", layers: [ft({ count: 10, color: 8001046, speed: 1.2, spread: 1, gravity: 8, size: 0.08, life: 0.42, height: 0.45, rise: 1, shape: "drop" })] },
  deathFall: { label: "Death: falls away", category: "combat", layers: [ft({ count: 9, color: 9379101, speed: 1.3, spread: 0.8, gravity: 8, size: 0.075, life: 0.42, height: 0.45, rise: 1, shape: "drop" })] },
  deathCrumble: { label: "Death: crumbles", category: "combat", layers: [ft({ count: 10, color: 10129796, speed: 1.2, spread: 1, gravity: 9, size: 0.08, life: 0.42, height: 0.5, rise: 1, shape: "chip" })] },
  deathCollapse: { label: "Death: slumps", category: "combat", layers: [ft({ count: 8, color: 8215100, speed: 1, spread: 1, gravity: 9, size: 0.07, life: 0.42, height: 0.3, rise: 1 })] },
  deathDissolve: { label: "Death: dissolves", category: "magic", layers: [ft({ count: 12, color: 11056336, speed: 1.4, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.95, height: 0.5, radius: 0.25, rise: 0.62, opacity: 0.8, sizeCurve: "expand" })] },
  statusWisps: { label: "Status motes", category: "magic", layers: [ft({ count: 6, color: 13222580, speed: 0.8, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.95, height: 0.5, radius: 0.25, rise: 0.62, opacity: 0.8, sizeCurve: "expand" })] },
  sconceSparks: { label: "Sconce catches", category: "environment", layers: [ft({ count: 8, color: 16761963, speed: 0.7, spread: 1.2, gravity: 3, size: 0.04, life: 0.6, height: 1.08, rise: 1.3, shape: "spark" })] },
  doorDust: { label: "Door frame dust", category: "environment", layers: [ft({ count: 4, color: 9273971, speed: 0.4, spread: 1, gravity: 5, size: 0.05, life: 0.6, height: 1.05, rise: 2 })] },
  // gold catching the light as the lid lifts: a few sparks out of the box, then slow motes that drift and fade
  chestGlint: { label: "Chest glints", category: "environment", layers: [
    ft({ count: 7, color: 15779960, speed: 0.8, spread: 0.55, gravity: 3.2, size: 0.045, life: 0.75, height: 0.3, radius: 0.16, rise: 1, shape: "spark" }),
    ft({ count: 6, color: 15252842, speed: 0.25, spread: 0.6, gravity: -0.15, size: 0.035, life: 1.5, height: 0.33, radius: 0.18, rise: 0.38, opacity: 0.7, turbulence: 0.05, shape: "spark" })
  ] },
  pickupGlint: { label: "Pickup glints", category: "environment", layers: [ft({ count: 5, color: 15129803, speed: 1.4, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.95, height: 0.5, radius: 0.25, rise: 0.62, opacity: 0.8, sizeCurve: "expand", shape: "spark" })] },
  trapSparks: { label: "Trap fires", category: "environment", layers: [ft({ count: 6, color: 13358561, speed: 1.6, spread: 0.6, gravity: 9, size: 0.05, life: 0.42, height: 0.4, rise: 0.8, shape: "spark" })] },
  trapChill: { label: "Chilling trap", category: "environment", layers: [ft({ count: 10, color: 10473702, speed: 1.2, spread: 1, gravity: 3, size: 0.06, life: 0.8, height: 0.3, rise: 0.9, shape: "shard" })] },
  trapFumes: { label: "Trap fumes", category: "environment", layers: [ft({ count: 12, color: 7049018, speed: 0.8, spread: 0.35, gravity: -0.2, size: 0.08, life: 1.1, height: 0.45, radius: 0.25, rise: 0.62, opacity: 0.7, turbulence: 0.12, sizeCurve: "expand" })] },
  trapFlames: { label: "Fire trap", category: "environment", layers: [ft({ count: 10, color: 15764028, speed: 2, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.8, height: 0.45, radius: 0.2, rise: 0.62, opacity: 0.85, sizeCurve: "shrink" })] }
};
function it(i, t, e) {
  const s = e.random ?? Math.random, o = (u) => Number.isFinite(u) ? Math.max(0, u) : 1, a = o(e.scale), n = o(e.intensity), r = o(e.speedMultiplier), l = o(e.spreadMultiplier), c = o(e.lifeMultiplier), d = o(e.gravityMultiplier);
  for (const u of Dc[t].layers) {
    const f = { opacity: u.opacity, turbulence: u.turbulence * a, sizeCurve: u.sizeCurve, shape: u.shape };
    for (let g = 0; g < Math.min(1e3, Math.round(u.count * n)); g++) {
      const p = s() * Math.PI * 2, M = s() * u.spread * l * u.speed * r * 0.6, b = s() * u.radius * a;
      i.emit(
        e.x + Math.cos(p) * b,
        (e.y ?? 0) + u.height * a,
        e.z + Math.sin(p) * b,
        ((e.dx ?? 0) * u.speed * r + Math.cos(p) * M) * a,
        u.rise * r * (0.75 + s() * 0.5) * a,
        ((e.dz ?? 0) * u.speed * r + Math.sin(p) * M) * a,
        e.color ?? u.color,
        u.size * a * (0.7 + s() * 0.6),
        u.life * c * (0.75 + s() * 0.5),
        u.gravity * d * a,
        f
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
function zc(i) {
  const t = { burning: 0, bleeding: 1, poison: 2, corrosion: 3, paralysis: 4, slow: 5, crippled: 6 };
  return [...new Set(i.filter((s) => s.duration > 0 && cs[s.kind]).map((s) => s.kind))].sort((s, o) => (t[s] ?? 10) - (t[o] ?? 10) || (s < o ? -1 : 1)).slice(0, 4).map((s) => ({ kind: s, shape: Zi[s], color: Number.parseInt(cs[s].color.slice(1), 16) }));
}
const Rc = [
  [16347926, ["burning"]],
  [14427686, ["bleeding"]],
  [4906624, ["poison", "corrosion"]],
  [15381256, ["paralysis"]],
  [3718648, ["slow", "crippled"]]
];
function Gc(i) {
  const t = i.filter((e) => e.duration > 0 && cs[e.kind]?.positive === !1);
  return t.length ? Rc.find(([, e]) => t.some((s) => e.includes(s.kind)))?.[0] ?? 11032055 : null;
}
const Fc = new Map(Object.keys(Zi).map((i, t) => [i, 2 ** t])), Lc = {
  flame: [[0, 1, -0.7, -0.8, 0.7, -0.8]],
  drop: [[0, 1, -0.65, -0.1, 0, -0.9], [0, 1, 0, -0.9, 0.65, -0.1]],
  diamond: [[0, 1, -0.8, 0, 0, -1], [0, 1, 0, -1, 0.8, 0]],
  bolt: [[-0.3, 1, -0.8, -0.1, 0, -0.1], [0, 0.15, 0.75, 0.15, 0.15, -1]],
  cross: [[-0.23, 1, 0.23, 1, 0.23, -1], [-0.23, 1, 0.23, -1, -0.23, -1], [-0.85, 0.22, 0.85, 0.22, 0.85, -0.22], [-0.85, 0.22, 0.85, -0.22, -0.85, -0.22]],
  ward: [[-0.8, 0.75, 0.8, 0.75, 0, -1]],
  wisp: [[-0.7, -0.8, 0.15, -0.45, 0.7, 0.8], [-0.7, -0.8, 0.7, 0.8, -0.2, 0.45]],
  thorn: [[0, 1, -0.65, -1, 0, -0.35], [0, 1, 0, -0.35, 0.65, -1]]
};
function mi(i, t, e = !1) {
  let s = 0;
  for (const c of t) c.duration > 0 && !(e && cs[c.kind]?.positive) && (s |= Fc.get(c.kind) ?? 0);
  let o = i.userData.statusMarks;
  if (o && o.userData.membership === s) return;
  const a = zc(e ? t.filter((c) => !cs[c.kind]?.positive) : t), n = a.map((c) => c.kind).join("|");
  if (!o && !a.length || (o || (o = new h.Mesh(new h.BufferGeometry(), new h.MeshBasicMaterial({ vertexColors: !0, transparent: !0, opacity: 0.8, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0 })), o.renderOrder = 3, o.frustumCulled = !1, i.add(o), i.userData.statusMarks = o), o.visible = a.length > 0, o.userData.membership = s, o.userData.signature === n)) return;
  o.userData.signature = n;
  const r = [], l = [];
  for (let c = 0; c < a.length; c++) {
    const d = c * Math.PI / 2 + Math.PI / 4, u = Math.cos(d) * 0.39, f = Math.sin(d) * 0.39, g = new h.Color(a[c].color);
    for (const p of Lc[a[c].shape]) for (let M = 0; M < 3; M++)
      r.push(u + p[M * 2] * 0.075, 0.72, f + p[M * 2 + 1] * 0.075), l.push(g.r, g.g, g.b);
  }
  o.geometry.dispose(), o.geometry.setAttribute("position", new h.Float32BufferAttribute(r, 3)), o.geometry.setAttribute("color", new h.Float32BufferAttribute(l, 3)), o.geometry.computeBoundingSphere();
}
function ct(i, t, e) {
  return !Number.isInteger(t) || !Number.isInteger(e) || t < 0 || e < 0 || t >= i.width || e >= i.height ? !1 : i.tiles[e * i.width + t]?.visible === !0;
}
function ts(i, t, e, s) {
  if (!Number.isFinite(t) || !Number.isFinite(e) || !Number.isFinite(s) || s < 0 || s > Math.max(i.width, i.height)) return !1;
  const o = Math.ceil(t - s - 0.5), a = Math.floor(t + s + 0.5), n = Math.ceil(e - s - 0.5), r = Math.floor(e + s + 0.5);
  for (let l = n; l <= r; l++) for (let c = o; c <= a; c++) {
    const d = Math.max(0, Math.abs(t - c) - 0.5), u = Math.max(0, Math.abs(e - l) - 0.5);
    if (d * d + u * u <= s * s && !ct(i, c, l)) return !1;
  }
  return !0;
}
function Ve(i, t, e, s, o) {
  const [a, n, r, l] = [t, e, s, o].map(Math.round);
  return !ct(i, a, n) || !ct(i, r, l) ? !1 : en(a, n, r, l).every(({ x: c, y: d }) => ct(i, c, d));
}
function Ec(i, t) {
  switch (t.type) {
    case "projectile":
    case "zap_fx":
    case "barrel_rolled":
      return Ve(i, t.fromX, t.fromY, t.toX, t.toY);
    case "lightning_arc":
      return t.points.every((e, s) => ct(i, e.x, e.y) && (s === 0 || Ve(i, t.points[s - 1].x, t.points[s - 1].y, e.x, e.y)));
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
      return ct(i, t.x, t.y);
    case "region_fx":
      return t.kind === "gate_down" || t.kind === "gate_broken" || t.kind === "watcher" || ct(i, t.x, t.y);
    case "psyche":
      return t.cue === "silhouette" || t.cue === "shadow" ? ct(i, t.x, t.y) : !0;
    default:
      return !0;
  }
}
function Bc(i, t) {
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
const aa = { lights: 16761963, exit: 8176872, chest: 13936428 };
function Oc(i, t, e, s, o, a) {
  const n = new h.Group(), r = new h.MeshStandardMaterial({ color: 7037529, roughness: 0.9 }), l = new h.MeshStandardMaterial({ color: 3817286, metalness: 0.7, roughness: 0.42 }), c = new h.MeshStandardMaterial({
    color: aa[i],
    emissive: aa[i],
    emissiveIntensity: e ? 1.4 : s ? 0.35 : 0.03,
    roughness: 0.25
  }), d = (f, g, p, M, b, P = 0) => {
    const w = new h.Mesh(f, g);
    w.position.set(p, M, b), P && (w.rotation.x = P), w.castShadow = !0, w.receiveShadow = !0, n.add(w);
  };
  d(new h.BoxGeometry(0.5, 0.72, 0.06), r, 0, 0.72, 0.03), d(new h.CylinderGeometry(0.16, 0.18, 0.06, 20), l, 0, 0.8, 0.08, Math.PI / 2), d(new h.SphereGeometry(0.105, 18, 12), c, 0, 0.8, 0.09);
  for (const f of [0.42, 1.02]) for (const g of [-0.2, 0.2]) d(new h.CylinderGeometry(0.022, 0.022, 0.03, 8), l, g, f, 0.07, Math.PI / 2);
  for (let f = 0; f < t; f++) d(new h.BoxGeometry(0.06, 0.1, 0.03), c, (f - (t - 1) / 2) * 0.1, 0.52, 0.075);
  i === "chest" && (d(new h.BoxGeometry(0.36, 0.24, 0.16), l, 0, 0.2, 0.09), e ? d(new h.BoxGeometry(0.32, 0.02, 0.18), r, 0, 0.09, 0.25) : d(new h.BoxGeometry(0.05, 0.07, 0.02), c, 0, 0.2, 0.18)), n.rotation.y = Math.atan2(o, a), n.position.set(o * 0.5, 0, a * 0.5);
  const u = new h.Group();
  return u.add(n), u;
}
const Wc = 6, $s = 0.17, Se = () => ({
  light: Et("cover_stone", "stone", 9079430, { roughness: 0.92 }),
  dark: Et("cover_stone_dark", "stone", 5987680, { roughness: 0.96 })
}), kn = () => Et("cover_iron", "metal", 4936284, { metalness: 0.7, roughness: 0.46 }), Ji = () => ht("cover_moss", () => new h.MeshStandardMaterial({ color: 4874036, roughness: 1 }));
function de(i) {
  return (t) => {
    const e = Math.sin((i + 1) * 12.9898 + t * 78.233) * 43758.5453;
    return e - Math.floor(e);
  };
}
function _e(i, t, e, s) {
  const o = de(t), a = Math.floor(o(97) * Wc), n = ln(`cover:${i}:${a}`, () => e(a));
  if (s) {
    const r = Se();
    n.traverse((l) => {
      const c = l;
      c.material === r.light ? c.material = s.light : c.material === r.dark && (c.material = s.dark);
    });
  }
  return n.rotation.y = Math.floor(o(98) * 4) * (Math.PI / 2), n;
}
function Vc(i = 0, t = !1) {
  const e = _e(t ? "crate:mimic" : "crate", i, (s) => $c(s, t));
  return e.rotation.y += (de(i)(99) - 0.5) * 0.24, e;
}
function $c(i, t) {
  const e = new h.Group(), s = de(i), o = Et("crate_wood", "wood", 8876111, { roughness: 0.9 }), a = Et("crate_wood_pale", "wood", 10521190, { roughness: 0.88 }), n = Et("crate_wood_dark", "wood", 5719343, { roughness: 0.93 }), r = ht("crate_gap", () => new h.MeshStandardMaterial({ color: 1380363, roughness: 1 })), l = kn(), c = 0.7, d = 0.62, u = c / 2;
  e.add(v(new h.BoxGeometry(c - 0.07, d - 0.06, c - 0.07), r, [0, d / 2 + 0.02, 0]));
  for (let f = 0; f < 4; f++) {
    const g = f * Math.PI / 2, p = (b, P, w, C, R, E = 0) => {
      e.add(v(b, P, [Math.cos(g) * w + Math.sin(g) * R, C, -Math.sin(g) * w + Math.cos(g) * R], [0, g, E]));
    };
    for (let b = 0; b < 4; b++) {
      const P = f * 4 + b, w = 0.112 + s(P) * 0.012;
      p(new B(c - 0.08, w, 0.03), s(P + 20) > 0.6 ? a : o, 0, 0.12 + b * 0.132, u - 0.03, (s(P + 40) - 0.5) * 0.02);
    }
    for (const b of [0.075, d - 0.035]) p(new B(c - 0.1, 0.075, 0.035), n, 0, b, u - 8e-3);
    const M = Math.atan2(d - 0.22, c - 0.2) * (f % 2 ? 1 : -1);
    p(new B(Math.hypot(d - 0.22, c - 0.2), 0.07, 0.024), n, 0, d / 2 + 0.02, u - 4e-3, M);
    for (const b of [-1, 1]) p(new q(0.013, 8, 6), l, b * 0.21, d / 2 + 0.02 + b * Math.tan(M) * 0.21, u + 9e-3);
    p(new B(0.085, d + 0.01, 0.085), n, u - 0.03, d / 2 + 0.01, u - 0.03);
    for (const b of [0.075, d - 0.05]) p(new B(0.1, 0.1, 0.1), l, u - 0.03, b, u - 0.03);
  }
  for (let f = 0; f < 5; f++)
    e.add(v(new B(0.142, 0.035, c + 0.02), s(f + 60) > 0.5 ? a : o, [(f - 2) * 0.146, d + 0.032 + s(f + 70) * 6e-3, 0], [0, (s(f + 80) - 0.5) * 0.03, 0]));
  for (const f of [-0.22, 0.22]) {
    e.add(v(new B(c, 0.026, 0.08), n, [0, d + 0.06, f]));
    for (let g = 0; g < 5; g++) e.add(v(new q(0.012, 8, 6), l, [(g - 2) * 0.146, d + 0.074, f]));
  }
  if (t) {
    const f = ht("crate_mimic_seam", () => new h.MeshStandardMaterial({ color: 6033167, emissive: 10425878, emissiveIntensity: 0.75, roughness: 0.4 }));
    e.add(v(new h.BoxGeometry(c - 0.02, 0.014, c - 0.02), f, [0, d + 0.01, 0]));
  }
  return Ot(e), e;
}
function Nc(i = 0, t = Se()) {
  return _e("pillar", i, Uc, t);
}
function Uc(i) {
  const t = new h.Group(), e = Se(), s = de(i);
  t.add(v(new B(0.74, 0.1, 0.74), e.dark, [0, 0.05, 0])), t.add(v(new B(0.64, 0.07, 0.64), e.light, [0, 0.135, 0])), t.add(v(new lt(0.245, 0.04, 8, 24), e.light, [0, 0.2, 0], [Math.PI / 2, 0, 0]));
  const o = new h.CylinderGeometry(0.215, 0.245, 0.74, 48, 4), a = o.attributes.position;
  for (let n = 0; n < a.count; n++) {
    const r = a.getX(n), l = a.getZ(n), c = 1 - 0.05 * (1 + Math.cos(Math.atan2(l, r) * 12));
    a.setX(n, r * c), a.setZ(n, l * c);
  }
  o.computeVertexNormals(), t.add(v(o, e.light, [0, 0.57, 0])), t.add(v(new Q(0.226, 0.23, 0.018, 24), e.dark, [0, 0.5 + s(1) * 0.12, 0])), t.add(v(new lt(0.215, 0.026, 8, 24), e.dark, [0, 0.93, 0], [Math.PI / 2, 0, 0])), t.add(v(Bt([[0.2, 0], [0.22, 0.03], [0.29, 0.08], [0.3, 0.1], [0, 0.1]], 24), e.light, [0, 0.935, 0])), t.add(v(new B(0.64, 0.085, 0.64), e.light, [0, 1.075, 0], [0, (s(2) - 0.5) * 0.06, 0]));
  for (let n = 0; n < 4; n++) {
    const r = s(n + 10) * Math.PI * 2, l = 0.36 + s(n + 20) * 0.08;
    t.add(v(new h.DodecahedronGeometry(0.03 + s(n + 30) * 0.035, 0), n % 2 ? e.dark : e.light, [Math.cos(r) * l, 0.025, Math.sin(r) * l], [r, r * 2, 0]));
  }
  return Ot(t), t;
}
const Hc = 0.56;
function jc(i = 0) {
  return _e("brazier", i, Xc);
}
function Xc(i) {
  const t = new h.Group(), e = de(i), s = kn(), o = ht("brazier_coal", () => new h.MeshStandardMaterial({ color: 1840402, roughness: 1 })), a = ht("brazier_hot", () => new h.MeshStandardMaterial({ color: 14239759, emissive: 16081679, emissiveIntensity: 1.3, roughness: 0.8 }));
  t.add(v(Bt([[0, 0], [0.1, 0.01], [0.2, 0.06], [0.27, 0.15], [0.29, 0.2], [0.265, 0.2], [0.24, 0.14], [0, 0.1]], 28), s, [0, 0.36, 0])), t.add(v(new lt(0.28, 0.018, 8, 28), s, [0, 0.56, 0], [Math.PI / 2, 0, 0]));
  for (let n = 0; n < 3; n++) {
    const r = n / 3 * Math.PI * 2 + 0.4, l = (c, d) => [Math.cos(r) * c, d, Math.sin(r) * c];
    t.add(at(s, l(0.3, 0.02), l(0.15, 0.26), 0.02, 0.022)), t.add(at(s, l(0.15, 0.26), l(0.27, 0.5), 0.022, 0.018)), t.add(v(new q(0.034, 12, 8), s, l(0.3, 0.03))), t.add(v(new q(0.028, 12, 8), s, l(0.292, 0.58)));
  }
  t.add(v(new lt(0.17, 0.013, 8, 24), s, [0, 0.24, 0], [Math.PI / 2, 0, 0]));
  for (let n = 0; n < 16; n++) {
    const r = n * 2.4, l = 0.055 * Math.sqrt(n), c = 0.045 + e(n) * 0.02;
    t.add(v(new h.DodecahedronGeometry(c, 0), n % 3 === 0 ? o : a, [Math.cos(r) * l, 0.575 - l * 0.22, Math.sin(r) * l], [r, n, 0]));
  }
  return Ot(t), t;
}
function Yc(i = Se()) {
  const t = new h.Group(), e = Et("mirror_bronze", "metal", 9728058, { metalness: 0.76, roughness: 0.36 }), s = ht("mirror_glass", () => new h.MeshStandardMaterial({
    color: 13622760,
    metalness: 0.9,
    roughness: 0.1,
    emissive: 8246268,
    emissiveIntensity: 0.14
  }));
  t.add(v(new B(0.68, 0.1, 0.68), i.dark, [0, 0.05, 0])), t.add(v(new h.CylinderGeometry(0.29, 0.33, 0.08, 8), i.light, [0, 0.14, 0], [0, Math.PI / 8, 0]));
  const o = new h.CylinderGeometry(0.235, 0.235, 0.84, 8, 1).toNonIndexed();
  o.computeVertexNormals(), t.add(v(o, s, [0, 0.6, 0], [0, Math.PI / 8, 0]));
  for (let a = 0; a < 8; a++) {
    const n = (a + 0.5) / 8 * Math.PI * 2;
    t.add(v(new B(0.034, 0.86, 0.034), e, [Math.cos(n) * 0.237, 0.6, Math.sin(n) * 0.237], [0, -n, 0]));
  }
  for (const a of [0.2, 0.6, 1.02]) {
    const n = a === 0.6 ? 0.245 : 0.27;
    t.add(v(new h.CylinderGeometry(n, n, a === 0.6 ? 0.03 : 0.055, 8), e, [0, a, 0], [0, Math.PI / 8, 0]));
  }
  return t.add(v(Bt([[0.24, 0], [0.2, 0.05], [0.07, 0.1], [0.05, 0.13], [0, 0.13]], 24), e, [0, 1.045, 0])), t.add(v(new q(0.055, 14, 10), s, [0, 1.21, 0])), Ot(t), t;
}
function Kc(i = 0, t = Se()) {
  return _e("ledge", i, qc, t);
}
function qc(i) {
  const t = new h.Group(), e = Se(), s = de(i), o = 0.055;
  for (const l of [-0.24, 0.24]) {
    const c = (l < 0 ? -0.12 : 0.14) + (s(l < 0 ? 1 : 2) - 0.5) * 0.12;
    for (const [d, u] of [[-0.46, c - 8e-3], [c + 8e-3, 0.46]])
      t.add(v(new B(u - d, $s - o, 0.44), e.dark, [(d + u) / 2, ($s - o) / 2, l]));
  }
  const a = new h.Group(), n = (s(3) - 0.5) * 0.2, r = (l, c, d, u, f) => {
    const g = s(f + 10) * 0.01;
    a.add(v(
      new B(c - l - 0.014, o, u - d - 0.014),
      s(f + 20) > 0.7 ? e.dark : e.light,
      [(l + c) / 2, $s - o / 2 - g, (d + u) / 2],
      [(s(f + 30) - 0.5) * 0.014, 0, (s(f + 40) - 0.5) * 0.014]
    ));
  };
  r(-0.485, 0.485, -0.485, -0.02, 0), r(-0.485, n, -0.02, 0.485, 1), r(n, 0.485, -0.02, 0.485, 2), Ot(a), a.rotation.y = Math.floor(s(4) * 4) * (Math.PI / 2), t.add(a);
  for (let l = 0; l < 6; l++) {
    const c = s(l + 50) * Math.PI * 2, d = 0.47 / Math.max(Math.abs(Math.cos(c)), Math.abs(Math.sin(c))), u = [Math.cos(c) * d, 0.02, Math.sin(c) * d];
    l < 3 ? t.add(v(new h.DodecahedronGeometry(0.026 + s(l + 60) * 0.022, 0), e.light, u, [c, l, 0])) : t.add(v(new q(0.07 + s(l + 60) * 0.03, 10, 6), Ji(), u, [0, c, 0], [1.2, 0.35, 0.9]));
  }
  return Ot(t), t;
}
function Qc(i = 0, t = Se()) {
  return _e("basin", i, Zc, t);
}
function Zc(i) {
  const t = new h.Group(), e = Se(), s = de(i), o = ht("basin_water", () => new h.MeshStandardMaterial({ color: 1785161, roughness: 0.12, metalness: 0.25 })), a = ht("basin_deep", () => new h.MeshBasicMaterial({ color: 330511, transparent: !0, opacity: 0.55, depthWrite: !1 }));
  t.add(v(new h.CircleGeometry(0.37, 32), o, [0, 0.014, 0], [-Math.PI / 2, 0, 0])), t.add(v(new h.CircleGeometry(0.23, 28), a, [0, 0.018, 0], [-Math.PI / 2, 0, 0]));
  const n = 11;
  for (let r = 0; r < n; r++) {
    const l = r / n * Math.PI * 2, c = 0.21 + s(r) * 0.025;
    t.add(v(new B(c, 0.05 + s(r + 20) * 0.014, 0.1), s(r + 40) > 0.65 ? e.dark : e.light, [Math.sin(l) * 0.405, 0.022, Math.cos(l) * 0.405], [0, l + (s(r + 60) - 0.5) * 0.08, 0]));
  }
  for (let r = 0; r < 3; r++) {
    const l = s(r + 80) * Math.PI * 2;
    t.add(v(new q(0.05, 10, 6), Ji(), [Math.cos(l) * 0.4, 0.045, Math.sin(l) * 0.4], [0, l, 0], [1.4, 0.35, 0.9]));
  }
  return Ot(t), t;
}
function Jc(i, t, e, s, o, a, n, r) {
  const l = s + Math.cos(r) * a * 0.18, c = o + Math.sin(r) * a * 0.18;
  i.add(at(e, [s, 0, o], [l, a, c], n * 0.3, n * 0.2, 8));
  const d = [Math.sin(r) * 0.22, 0, -Math.cos(r) * 0.22];
  i.add(v(Bt([[n * 0.2, 0], [n * 0.92, -n * 0.1], [n, 0], [n * 0.88, n * 0.32], [n * 0.5, n * 0.6], [0, n * 0.7]], 16), t, [l, a, c], d));
}
function td(i = 0) {
  return _e("fungus", i, ed);
}
function ed(i) {
  const t = new h.Group(), e = de(i), s = ht("fungus_cap", () => new h.MeshStandardMaterial({ color: 3844541, emissive: 2282478, emissiveIntensity: 0.62, roughness: 0.5 })), o = ht("fungus_stem", () => new h.MeshStandardMaterial({ color: 11127238, emissive: 1400437, emissiveIntensity: 0.4, roughness: 0.8 }));
  for (let a = 0; a < 7; a++) {
    const n = a * 2.4 + i, r = 0.075 * Math.sqrt(a);
    Jc(t, s, o, Math.cos(n) * r, Math.sin(n) * r, 0.24 - a * 0.024 + e(a) * 0.05, 0.085 - a * 6e-3 + e(a + 9) * 0.015, n);
  }
  for (let a = 0; a < 3; a++) t.add(v(new q(0.09, 10, 6), Ji(), [Math.cos(a * 2.1 + i) * 0.12, 8e-3, Math.sin(a * 2.1 + i) * 0.12], void 0, [1.3, 0.3, 1]));
  return Ot(t), t;
}
function sd(i = 0) {
  return _e("puff", i, id);
}
function id(i) {
  const t = new h.Group(), e = de(i), s = ht("puff_sac", () => new h.MeshStandardMaterial({ color: 14271626, emissive: 12158232, emissiveIntensity: 0.26, roughness: 0.75 })), o = ht("puff_wart", () => new h.MeshStandardMaterial({ color: 9399092, roughness: 0.9 })), a = ht("puff_vent", () => new h.MeshStandardMaterial({ color: 3088656, roughness: 1 })), n = [[0, 0, 0.17], [0.2, 0.09, 0.105], [-0.14, 0.17, 0.09], [0.04, -0.2, 0.075]];
  for (const [r, [l, c, d]] of n.entries()) {
    const u = d * (0.92 + e(r) * 0.16);
    t.add(v(Bt([[0, 0], [u * 0.45, 0], [u * 0.6, u * 0.25], [u, u * 0.85], [u * 0.9, u * 1.35], [u * 0.5, u * 1.7], [u * 0.2, u * 1.76]], 20), s, [l, 0, c])), t.add(v(new Q(u * 0.24, u * 0.2, u * 0.1, 12), a, [l, u * 1.75, c]));
    const f = d > 0.1 ? 9 : 5;
    for (let g = 0; g < f; g++) {
      const p = g / f * Math.PI * 2 + r, M = g % 2 ? 1.3 : 0.95, b = u * (g % 2 ? 0.9 : 0.98);
      t.add(v(new q(u * 0.12, 8, 6), o, [l + Math.cos(p) * b, u * M, c + Math.sin(p) * b]));
    }
  }
  return Ot(t), t;
}
const od = -0.44, na = Math.PI * 0.48, gi = 3, Ps = 1.02, es = 0.86;
function ad(i, t) {
  const e = new Me(), s = t ? 0.33 : 0.29;
  for (const o of [-1, 1]) {
    e.add(wt(0.18, 0.13, s + 0.05, 0.02, 1, o + 2), [o * 0.455, 0.065, 0]);
    let a = 0.13;
    const n = [0.3 + i(o + 3) * 0.05, 0.3 + i(o + 7) * 0.05];
    [n[0], n[1], 0.93 - n[0] - n[1]].forEach((l, c) => {
      e.add(wt(0.13 + c % 2 * 0.018, l - 8e-3, s - (c % 2 ? 0 : 0.02), 0.016, 1, c + o * 5 + 9), [o * (0.47 - c % 2 * 4e-3), a + l / 2, 0]), a += l;
    });
  }
  e.add(new h.BoxGeometry(1.02, 0.13, s - 0.05), [0, 1.135, 0]);
  for (const o of [-2, -1, 1, 2])
    e.add(wt(0.205, 0.18, s, 0.016, 0.9, o + 20), [o * 0.205 + Math.sign(o) * 0.012, 1.145 + i(o + 30) * 6e-3, 0], [0, 0, -o * 0.055]);
  return e.add(wt(0.17, 0.25, s + 0.05, 0.02, 0.76, 31), [0, 1.165, 0]), e.done();
}
function nd(i, t) {
  const e = be(t * 17 + (i === "boss" ? 5 : i === "locked" ? 11 : 0)), s = i === "boss", o = new Me(), a = new Me(), n = Ps / 2 + 0.02, r = 0.44;
  o.add(new h.BoxGeometry(es - 0.02, Ps - 0.03, 0.03), [r, n, 0]);
  const l = Array.from({ length: 5 }, (b, P) => 1 + (e(P) - 0.5) * 0.36), c = l.reduce((b, P) => b + P, 0);
  let d = r - es / 2;
  l.forEach((b, P) => {
    const w = b / c * es, C = e(P + 10) * 0.022;
    o.add(wt(w - 8e-3, Ps - C, 0.074 + e(P + 20) * 0.012, 0.012, 1, P * 3 + t), [d + w / 2, n + C / 2, 0]), d += w;
  });
  for (const b of [0.16, 0.9]) o.add(wt(es - 0.05, 0.085, 0.118, 0.012, 1, b * 10), [r, b, 0], [0, 0, (e(b * 50) - 0.5) * 0.012]);
  const u = 0.58, f = es - 0.16;
  o.add(wt(Math.hypot(u, f), 0.07, 0.106, 0.012, 1, 40), [r, 0.53, 0], [0, 0, Math.atan2(u, f)]);
  const g = s ? [0.27, 0.53, 0.79] : [0.29, 0.77], p = s ? 0.085 : 0.06;
  for (const b of g) {
    a.add(wt(0.68, p, 0.132, 8e-3), [0.36, b, 0]), a.add(wt(p * 0.95, p * 0.95, 0.13, 8e-3), [0.71, b, 0], [0, 0, Math.PI / 4]), a.add(new h.CylinderGeometry(0.026, 0.026, p + 0.05, 6), [0, b, 0.04]);
    for (const P of [0.14, 0.38, 0.62])
      for (const w of [-1, 1]) a.add(new h.ConeGeometry(0.021, 0.018, 4), [P, b, w * 0.073], [w * Math.PI / 2, 0, 0]);
  }
  if (a.add(wt(0.085, 0.16, 0.128, 0.01), [0.77, 0.53, 0]), i === "wood") for (const b of [-1, 1]) a.add(new h.TorusGeometry(0.044, 0.01, 5, 10), [0.77, 0.5, b * 0.078], [b * -0.16, 0, 0]);
  let M = null;
  if (i === "locked") {
    a.add(wt(0.84, 0.07, 0.17, 0.01), [r, 0.53, 0]);
    for (const b of [-1, 1]) a.add(new h.TorusGeometry(0.05, 0.013, 5, 6, Math.PI), [r, 0.55, b * 0.105]);
    M = new Me(), M.add(wt(0.165, 0.15, 0.26, 0.022), [r, 0.475, 0]);
    for (const b of [-1, 1]) a.add(new h.BoxGeometry(0.034, 0.062, 0.012), [r, 0.468, b * 0.132]);
  } else if (s) {
    a.add(wt(0.07, Ps - 0.06, 0.126, 0.01), [r, n, 0]), M = new Me();
    for (const b of [-1, 1])
      a.add(new h.CylinderGeometry(0.18, 0.2, 0.03, 8), [r, 0.53, b * 0.078], [b * Math.PI / 2, 0, 0]), M.add(new h.OctahedronGeometry(0.115, 0).scale(1, 1.3, 0.4), [r, 0.53, b * 0.1]);
  }
  return { frame: ad(e, s), wood: o.done(), iron: a.done(), lock: M?.done() ?? null };
}
const ra = /* @__PURE__ */ new Map();
function rd(i, t) {
  const e = be(t * 23 + 3), s = new Me();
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
const la = /* @__PURE__ */ new Map(), ld = (i) => ht(`door_dressing_${i}`, () => i === "sewers" ? new h.MeshStandardMaterial({ color: 5073717, roughness: 1 }) : i === "prison" ? new h.MeshStandardMaterial({ color: 9062954, roughness: 0.85, metalness: 0.3 }) : i === "caves" ? new h.MeshStandardMaterial({ color: 9141232, emissive: 5981656, emissiveIntensity: 0.55, roughness: 0.25 }) : i === "metropolis" ? new h.MeshStandardMaterial({ color: 14199103, roughness: 0.35, metalness: 0.6, emissive: 7031312, emissiveIntensity: 0.25 }) : new h.MeshStandardMaterial({ color: 16742954, emissive: 16730640, emissiveIntensity: 1.2, roughness: 0.6 }));
function hd(i, t = 0, e, s) {
  const o = (Math.floor(t) % gi + gi) % gi, a = `${i}${o}`;
  let n = ra.get(a);
  n || ra.set(a, n = nd(i, o));
  const r = i === "boss", l = r ? Et("door_wood_boss", "wood", 7034188, { roughness: 0.78, emissive: 2364948, emissiveIntensity: 0.26 }) : i === "locked" ? Et("door_wood_locked", "wood", 9662024, { roughness: 0.8, emissive: 2234126, emissiveIntensity: 0.22 }) : Et("door_wood", "wood", 11043416, { roughness: 0.8, emissive: 2497040, emissiveIntensity: 0.24 }), c = Et("door_iron", "metal", 7699850, { metalness: 0.52, roughness: 0.44, emissive: 1777704, emissiveIntensity: 0.22 }), d = new h.Group();
  if (d.add(new h.Mesh(n.frame, e ?? Et("door_stone", "stone", 10462120, { roughness: 0.85, emissive: 1580066, emissiveIntensity: 0.2 }))), s) {
    const f = `${s}${o}`;
    let g = la.get(f);
    g || la.set(f, g = rd(s, o)), d.add(new h.Mesh(g, ld(s)));
  }
  const u = new h.Group();
  if (u.position.x = od, u.add(new h.Mesh(n.wood, l), new h.Mesh(n.iron, c)), n.lock) {
    const f = r ? ht("door_seal", () => new h.MeshStandardMaterial({ color: 16281969, emissive: 14427686, emissiveIntensity: 1.1, roughness: 0.3 })) : ht("door_brass", () => new h.MeshStandardMaterial({ color: 14724424, emissive: 11817737, emissiveIntensity: 0.4, metalness: 0.55, roughness: 0.36 }));
    u.add(new h.Mesh(n.lock, f));
  }
  return d.add(u), { root: d, hinge: u };
}
function cd() {
  const i = new Me();
  i.add(new h.BoxGeometry(0.32, 0.46, 0.03), [0, 0.01, 0.02]).tint(0, 1316634);
  let t = i.count;
  for (const s of [-1, 1])
    i.add(wt(0.075, 0.23, 0.115, 0.012), [s * 0.192, -0.125, 0]), i.add(wt(0.085, 0.2, 0.115, 0.012), [s * 0.19, 0.095, 0]), i.add(wt(0.1, 0.15, 0.115, 0.012), [s * 0.142, 0.235, 0], [0, 0, s * 0.72]);
  i.add(wt(0.11, 0.13, 0.135, 0.014, 0.8), [0, 0.285, 0]), i.add(wt(0.5, 0.075, 0.17, 0.014), [0, -0.265, 0.02]), i.tint(t, 9278102), t = i.count, i.add(new h.CylinderGeometry(0.022, 0.026, 0.11, 7), [0.06, -0.175, 0.07]), i.add(new h.CylinderGeometry(0.03, 0.05, 0.018, 7), [0.06, -0.222, 0.06]), i.tint(t, 12168588);
  const e = i.done();
  return e.userData.shared = !1, e;
}
function N(i, t, e = 0.85, s = 0, o = {}) {
  return ht(`npc_${i}`, () => hn(new h.MeshStandardMaterial({ color: t, roughness: e, metalness: s, ...o }), 11056320, 0.26));
}
function Gt(i, t, e = 1.6) {
  return ht(`npc_glow_${i}`, () => {
    const s = new h.MeshStandardMaterial({ color: t, emissive: t, emissiveIntensity: e, roughness: 0.4 });
    return s.userData.noAo = !0, s;
  });
}
function Qt(i) {
  const t = new h.Group(), e = i.h ?? 0.62, s = i.w ?? 0.15, o = i.hem ?? 0.22, a = i.hunch ?? 0, n = i.sleeve ?? i.coat;
  t.add(
    v(
      us(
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
  ), t.add(v(new q(s * 0.98, 16, 10), i.coat, [0, e - 0.03, -a * 0.2], void 0, [1.05, 0.45, 0.78]));
  const r = e + 0.14;
  t.add(v(new q(0.092, 16, 12), i.skin, [0, r, a], void 0, [0.92, 1.05, 0.96]));
  const l = [s + 0.01, e - 0.04, 0], c = i.raiseR ? [s + 0.07, e - 0.14, 0.1] : [s + 0.04, e - 0.22, 0.05], d = i.raiseR ? [s + 0.08, e - 0.08, 0.2] : [s + 0.02, e - 0.34, 0.15], u = [-s - 0.01, e - 0.04, 0], f = [-s - 0.04, e - 0.22, 0.05], g = [-s - 0.02, e - 0.34, 0.15];
  return t.add(at(n, l, c, 0.048, 0.042), at(n, c, d, 0.042, 0.05)), t.add(at(n, u, f, 0.048, 0.042), at(n, f, g, 0.042, 0.05)), t.add(v(new q(0.034, 10, 8), i.skin, d), v(new q(0.034, 10, 8), i.skin, g)), { body: t, headY: r, handR: d, handL: g };
}
function Ae(i, t, e, s, o = 0.034, a = 0.012) {
  i.add(v(new q(a, 8, 6), s, [o, t, e]), v(new q(a, 8, 6), s, [-o, t, e]));
}
function ha(i, t, e, s = 8e-3) {
  return at(i, t, e, s, s * 0.4, 5);
}
function Ft(i, t, e = [], s = 0.62) {
  const o = new h.Group();
  return o.name = `npc:${i}`, o.add(cn(s)), Ot(t.body, e), o.add(t.body), o.userData.idle = !0, Nt(o);
}
function to(i, t) {
  i.userData.glow = t, i.userData.glowBaseScale = t.scale.clone();
}
function dd(i, t) {
  const e = i.userData.glow, s = i.userData.glowBaseScale;
  e && s && e.scale.copy(s).multiplyScalar(t);
}
function In() {
  const i = N("drowned_coat", 2502703, 0.62), t = N("drowned_skin", 8227974, 0.55), e = Qt({ coat: i, skin: t, h: 0.6, w: 0.14, hem: 0.2, hunch: 0.05, raiseR: !0, folds: 6 }), s = e.body, o = e.headY, a = N("drowned_hat", 1711902, 0.55);
  s.add(v(Bt([[0.2, -0.02], [0.17, 0], [0.1, 0.012], [0.085, 0.02]], 22), a, [0, o + 0.07, 0.05], [0.12, 0, 0])), s.add(v(Bt([[0.085, 0], [0.08, 0.07], [0.06, 0.1], [1e-3, 0.105]], 18), a, [0, o + 0.08, 0.04], [0.12, 0, 0])), Ae(s, o + 0, 0.13, Gt("drowned_eye", 10477768, 1.3), 0.03, 0.01);
  const n = N("drowned_weed", 3099184, 0.7);
  for (let p = 0; p < 7; p++) {
    const M = -1.2 + p * 0.4, b = Math.sin(M) * 0.18, P = Math.cos(M) * 0.18 + 0.04;
    s.add(ha(n, [b, o + 0.06, P], [b * 1.05, o - 0.08 - p % 3 * 0.05, P * 1.04]));
  }
  for (let p = 0; p < 5; p++) {
    const M = -0.14 + p * 0.07;
    s.add(ha(n, [M, 0.56, -0.06 - Math.abs(M) * 0.3], [M * 1.1, 0.36 - p % 2 * 0.08, -0.1]));
  }
  s.add(v(new lt(0.15, 0.014, 6, 24), N("drowned_rope", 5917236, 0.95), [0, 0.32, 0], [Math.PI / 2, 0, 0], [1, 0.88, 1]));
  const r = N("drowned_pole", 3812642, 0.9), [l, , c] = e.handR;
  s.add(at(r, [l, 0.02, c], [l, 1.18, c], 0.017, 0.013));
  const d = N("drowned_iron", 3947062, 0.5, 0.65);
  s.add(v(new lt(0.06, 9e-3, 6, 14, Math.PI * 1.2), d, [l + 0.055, 1.17, c], [0, 0, Math.PI * 0.85]));
  const u = new h.Group();
  u.position.set(l + 0.11, 1, c);
  for (const p of Hi(d, [0, 0.17, 0], [0, 0.08, 0], 0.012, 3e-3)) u.add(p);
  u.add(v(new Pt(0.055, 0.04, 6), d, [0, 0.07, 0])), u.add(v(new Q(0.05, 0.045, 0.012, 6), d, [0, -0.045, 0]));
  for (let p = 0; p < 4; p++) {
    const M = p / 4 * Math.PI * 2 + Math.PI / 4;
    u.add(at(d, [Math.cos(M) * 0.045, -0.04, Math.sin(M) * 0.045], [Math.cos(M) * 0.048, 0.05, Math.sin(M) * 0.048], 5e-3));
  }
  u.add(
    v(
      new Q(0.04, 0.038, 0.085, 10),
      ht("npc_drowned_glass", () => {
        const p = new h.MeshStandardMaterial({ color: 12568736, transparent: !0, opacity: 0.35, roughness: 0.15, depthWrite: !1 });
        return p.userData.noAo = !0, p;
      }),
      [0, 0, 0]
    )
  );
  const f = v(new q(0.022, 10, 8), Gt("drowned_flame", 14205040, 2.4), [0, -5e-3, 0], void 0, [1, 1.5, 1]);
  u.add(f), s.add(u);
  const g = Ft("Drowned Lamplighter", e, [u]);
  return to(g, f), g.add(
    v(
      new h.CircleGeometry(0.3, 20),
      ht("npc_drowned_puddle", () => {
        const p = new h.MeshStandardMaterial({ color: 1712678, transparent: !0, opacity: 0.5, roughness: 0.05, metalness: 0.2, depthWrite: !1 });
        return p.userData.noAo = !0, p;
      }),
      [0.03, 6e-3, 0.04],
      [-Math.PI / 2, 0, 0],
      [1.2, 0.85, 1]
    )
  ), g;
}
function ud() {
  const i = N("rod_robe", 3814214, 0.88), t = N("rod_skin", 12098176, 0.75), e = Qt({ coat: i, skin: t, h: 0.64, w: 0.14, hem: 0.21, folds: 9 }), s = e.body, o = e.headY;
  s.add(v(new q(0.125, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), i, [0, o + 0.02, -0.02], [-0.35, 0, 0], [1, 1.1, 1.1])), s.add(v(new Pt(0.05, 0.12, 10), i, [0, o + 0.1, -0.12], [-1.1, 0, 0])), Ae(s, o + 5e-3, 0.08, N("rod_eye", 1118481, 0.3), 0.03, 9e-3), s.add(v(new Pt(0.05, 0.12, 10), N("rod_beard", 9210244, 0.95), [0, o - 0.08, 0.07], [Math.PI + 0.25, 0, 0]));
  const a = N("rod_leather", 4863012, 0.8);
  s.add(v(new B(0.03, 0.5, 0.02), a, [0, 0.47, 0.11], [0.2, 0, 0.62])), s.add(v(new Q(0.05, 0.045, 0.32, 12), a, [0.04, 0.56, -0.16], [0.25, 0, -0.35])), [12730636, 959977, 8141549, 6660877].forEach((p, M) => {
    const b = 0.04 + (M - 1.5) * 0.018;
    s.add(at(N("rod_wood", 5980976, 0.7), [b + 0.02, 0.66, -0.2], [b + 0.1, 0.86, -0.25], 7e-3, 6e-3)), s.add(v(new q(0.012, 8, 6), Gt(`rod_tip_${M}`, p, 0.9), [b + 0.1, 0.865, -0.25]));
  });
  const [r, l, c] = e.handR;
  s.add(at(N("rod_wood", 5980976, 0.7), [r - 0.02, l - 0.02, c - 0.02], [r + 0.05, l + 0.2, c + 0.1], 9e-3, 7e-3)), s.add(v(new q(0.018, 10, 8), Gt("rod_live", 9684477, 1.8), [r + 0.05, l + 0.21, c + 0.1]));
  const d = N("rod_iron", 4934479, 0.45, 0.75), [u, f, g] = e.handL;
  s.add(v(new lt(0.04, 0.012, 6, 14), d, [u, f + 0.05, g - 0.03], [Math.PI / 2 - 0.4, 0, 0]));
  for (const p of Hi(d, [u, f + 0.02, g - 0.03], [u - 0.02, f - 0.12, g - 0.02], 0.016, 4e-3)) s.add(p);
  return Ft("Exiled Rodwright", e);
}
function pd() {
  const i = new h.Group(), t = N("ogre_skin", 7305813, 0.78), e = N("ogre_apron", 4861984, 0.82), s = N("ogre_cloth", 3947059, 0.95);
  i.add(at(s, [0.11, 0, 0], [0.12, 0.32, 0], 0.075, 0.08), at(s, [-0.11, 0, 0], [-0.12, 0.32, 0], 0.075, 0.08)), i.add(v(new B(0.13, 0.06, 0.18), N("ogre_boot", 2760986, 0.8), [0.11, 0.03, 0.03]), v(new B(0.13, 0.06, 0.18), N("ogre_boot", 2760986, 0.8), [-0.11, 0.03, 0.03])), i.add(v(new q(0.26, 20, 14), t, [0, 0.55, 0.02], void 0, [1.05, 1, 0.9])), i.add(v(new q(0.22, 18, 12), t, [0, 0.78, -0.02], void 0, [1.25, 0.8, 0.9])), i.add(v(Bt([[0.27, 0], [0.275, 0.2], [0.25, 0.42], [0.18, 0.55]], 24, -Math.PI * 0.42, Math.PI * 0.84), e, [0, 0.33, 0.03])), i.add(v(new B(0.12, 0.08, 0.02), N("ogre_soot", 2365972, 0.9), [0.06, 0.45, 0.28], [-0.15, 0, 0]));
  const o = 0.98;
  i.add(v(new q(0.12, 16, 12), t, [0, o, 0.08], void 0, [1.05, 0.95, 1])), i.add(v(new B(0.2, 0.04, 0.08), t, [0, o + 0.04, 0.16], [0.25, 0, 0])), Ae(i, o + 0.01, 0.19, Gt("ogre_eye", 16757575, 0.6), 0.045, 0.012);
  const a = N("ogre_tusk", 15260864, 0.45);
  i.add(v(new Pt(0.018, 0.07, 8), a, [0.045, o - 0.06, 0.18], [-0.3, 0, -0.2]), v(new Pt(0.018, 0.07, 8), a, [-0.045, o - 0.06, 0.18], [-0.3, 0, 0.2])), i.add(at(t, [0.28, 0.84, 0], [0.36, 0.6, 0.06], 0.085, 0.07), at(t, [0.36, 0.6, 0.06], [0.3, 0.5, 0.2], 0.07, 0.065)), i.add(at(t, [-0.28, 0.84, 0], [-0.36, 0.6, 0.04], 0.085, 0.07), at(t, [-0.36, 0.6, 0.04], [-0.38, 0.4, 0.1], 0.07, 0.065)), i.add(v(new q(0.07, 12, 10), t, [0.3, 0.5, 0.2]), v(new q(0.07, 12, 10), t, [-0.38, 0.38, 0.1]));
  const n = N("ogre_haft", 4863782, 0.85), r = N("ogre_steel", 5592924, 0.4, 0.8);
  i.add(at(n, [0.3, 0.42, 0.22], [0.3, 0.92, 0], 0.022, 0.02)), i.add(v(new B(0.22, 0.11, 0.11), r, [0.3, 0.96, -0.02], [0.45, 0, 0])), i.add(v(new Q(0.075, 0.08, 0.1, 14), e, [-0.37, 0.47, 0.08], [0.2, 0, -0.1]));
  const l = new h.Group();
  l.position.set(-0.42, 0, 0.32), l.add(v(new B(0.16, 0.12, 0.12), r, [0, 0.06, 0])), l.add(v(new B(0.09, 0.1, 0.07), r, [0, 0.16, 0])), l.add(v(new B(0.26, 0.07, 0.12), r, [0.02, 0.24, 0])), l.add(v(new Pt(0.05, 0.12, 10), r, [0.2, 0.24, 0], [0, 0, -Math.PI / 2])), l.add(v(new q(0.014, 6, 5), Gt("ogre_ember", 16742954, 2.2), [-0.03, 0.28, 0.02])), l.add(v(new q(0.01, 6, 5), Gt("ogre_ember", 16742954, 2.2), [0.04, 0.28, -0.02])), i.add(l);
  const c = Ft("Ogre Smith", { body: i }, [l], 0.9);
  return c.userData.glow = null, c;
}
function fd() {
  const i = N("broker_coat", 2824748, 0.6), t = N("broker_skin", 10259066, 0.7), e = Qt({ coat: i, skin: t, h: 0.7, w: 0.13, hem: 0.17, folds: 5 }), s = e.body, o = e.headY, a = N("broker_gold", 13214282, 0.3, 0.85);
  s.add(v(new B(0.012, 0.6, 0.012), a, [0.035, 0.36, 0.125], [0.12, 0, 0])), s.add(v(new B(0.012, 0.6, 0.012), a, [-0.035, 0.36, 0.125], [0.12, 0, 0])), s.add(v(new B(0.07, 0.22, 0.02), N("broker_vest", 7020330, 0.55), [0, 0.56, 0.125]));
  const n = N("broker_mask", 15327958, 0.25);
  s.add(v(new q(0.088, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), n, [0, o, 0.018], [Math.PI / 2 - 0.1, 0, 0], [0.98, 0.6, 1.08]));
  const r = N("broker_ink", 1708050, 0.4);
  s.add(v(new lt(0.04, 7e-3, 6, 16, Math.PI * 0.9), r, [0, o - 0.022, 0.085], [0, 0, Math.PI * 1.05], [1.2, 0.8, 1])), s.add(v(new B(0.03, 6e-3, 0.01), r, [0.033, o + 0.025, 0.088], [0, 0, -0.25]), v(new B(0.03, 6e-3, 0.01), r, [-0.033, o + 0.025, 0.088], [0, 0, 0.25]));
  const l = N("broker_hat", 1380373, 0.5);
  s.add(v(new Q(0.13, 0.13, 0.012, 22), l, [0, o + 0.08, 0])), s.add(v(new Q(0.078, 0.072, 0.17, 20), l, [0, o + 0.17, 0])), s.add(v(new Q(0.074, 0.074, 0.025, 20), a, [0, o + 0.105, 0]));
  const [c, d, u] = e.handR;
  s.add(at(N("broker_cane", 1709078, 0.35, 0.2), [c + 0.02, 0, u + 0.06], [c, d + 0.02, u], 9e-3, 0.011)), s.add(v(new q(0.026, 12, 10), a, [c, d + 0.04, u])), s.add(v(new q(0.05, 12, 10), N("broker_purse", 4864546, 0.8), [-0.15, 0.32, 0.06], void 0, [1, 1.2, 0.8])), s.add(v(new q(0.014, 8, 6), a, [-0.15, 0.38, 0.1]));
  const [f, g, p] = e.handL;
  return s.add(v(new Q(0.02, 0.02, 4e-3, 14), a, [f, g + 0.04, p + 0.02], [Math.PI / 2, 0, 0.3])), Ft("Grinning Broker", e);
}
function md() {
  const i = N("sluice_oilskin", 4147758, 0.42), t = N("sluice_skin", 12753532, 0.75), e = Qt({ coat: i, skin: t, h: 0.58, w: 0.17, hem: 0.23, folds: 5 }), s = e.body, o = e.headY;
  s.add(v(Bt([[0.1, 0], [0.098, 0.05], [0.075, 0.09], [1e-3, 0.1]], 18), i, [0, o + 0.04, -0.01], [-0.12, 0, 0])), s.add(v(Bt([[0.19, -0.035], [0.15, -0.012], [0.1, 0], [0.09, 5e-3]], 22), i, [0, o + 0.045, -0.04], [-0.28, 0, 0], [1, 1, 1.18])), Ae(s, o + 5e-3, 0.086, N("sluice_eye", 1118481, 0.3), 0.032, 9e-3), s.add(v(new q(0.06, 12, 8), N("sluice_beard", 7031346, 0.95), [0, o - 0.06, 0.06], void 0, [1.1, 0.8, 0.8]));
  const a = N("sluice_rubber", 2040609, 0.35);
  s.add(v(new Q(0.24, 0.235, 0.14, 24), a, [0, 0.07, 0])), s.add(v(new lt(0.175, 0.02, 6, 24), N("sluice_belt", 3811868, 0.7), [0, 0.34, 0], [Math.PI / 2, 0, 0])), s.add(v(new B(0.05, 0.04, 0.02), N("sluice_brass", 11897402, 0.35, 0.8), [0, 0.34, 0.18]));
  const n = N("sluice_iron", 4867136, 0.5, 0.7), [r, l, c] = e.handR;
  return s.add(at(n, [r, l, c], [r - 0.08, l + 0.5, c - 0.3], 0.016)), s.add(at(n, [r - 0.16, l + 0.5, c - 0.3], [r + 0, l + 0.5, c - 0.3], 0.014)), s.add(v(new B(0.05, 0.05, 0.05), n, [r + 5e-3, l - 0.03, c + 0.02])), s.add(v(new lt(0.035, 6e-3, 6, 14), n, [-0.17, 0.3, 0.08], [0, 1.2, 0])), Ft("Sluice Warden", e);
}
function gd() {
  const i = N("widow_dress", 1512474, 0.7), t = N("widow_skin", 13351080, 0.7), e = Qt({ coat: i, skin: t, h: 0.6, w: 0.12, hem: 0.24, folds: 11 }), s = e.body, o = e.headY, a = ht("npc_widow_veil", () => hn(new h.MeshStandardMaterial({ color: 854799, transparent: !0, opacity: 0.78, depthWrite: !1, roughness: 0.9, side: h.DoubleSide }), 11056320, 0.2));
  s.add(v(us([[0.16, o - 0.2], [0.12, o - 0.05], [0.1, o + 0.06], [0.04, o + 0.11]], 9, 0.012, 22), a)), s.add(v(new Q(0.06, 0.07, 0.03, 16), i, [0, o + 0.1, 0])), s.add(v(new lt(0.075, 0.012, 6, 20), N("widow_lace", 4867664, 0.95), [0, 0.6, 0.01], [Math.PI / 2, 0, 0])), s.add(v(new q(0.016, 10, 8), N("widow_cameo", 14207152, 0.4), [0, 0.55, 0.12], void 0, [1, 1.2, 0.5]));
  const n = N("widow_iron", 5985356, 0.45, 0.75);
  s.add(v(new lt(0.05, 7e-3, 6, 16), n, [-0.13, 0.32, 0.12], [0.3, 0.6, 0]));
  for (let f = 0; f < 3; f++) s.add(v(new B(0.012, 0.07, 6e-3), n, [-0.13 + (f - 1) * 0.03, 0.26, 0.15], [0, 0, (f - 1) * 0.3]));
  const [r, l, c] = e.handR;
  s.add(v(new Q(0.04, 0.035, 0.012, 14), n, [r - 0.06, l + 0.02, c + 0.04])), s.add(v(new Q(0.014, 0.016, 0.06, 10), N("widow_wax", 15261896, 0.6), [r - 0.06, l + 0.055, c + 0.04]));
  const d = v(new q(0.012, 8, 6), Gt("widow_flame", 16760944, 2.6), [r - 0.06, l + 0.1, c + 0.04], void 0, [1, 1.7, 1]);
  s.add(d);
  const u = Ft("Turnkey's Widow", e, [d]);
  return to(u, d), u;
}
function wd() {
  const i = N("carto_coat", 4864554, 0.88), t = N("carto_skin", 13149318, 0.75), e = Qt({ coat: i, skin: t, h: 0.58, w: 0.14, hem: 0.19, hunch: 0.06, folds: 7 }), s = e.body, o = e.headY;
  s.add(v(Bt([[0.1, 0], [0.095, 0.04], [0.06, 0.07], [1e-3, 0.075]], 18), N("carto_cap", 2898490, 0.9), [0, o + 0.05, 0.05], [0.15, 0, 0.1])), s.add(at(N("carto_quill", 15262416, 0.6), [0.07, o + 0.08, 0.02], [0.16, o + 0.24, -0.08], 6e-3, 0.014, 6));
  const a = N("carto_brass", 11570506, 0.35, 0.8);
  s.add(v(new lt(0.02, 4e-3, 6, 14), a, [0.03, o + 0.01, 0.14]), v(new lt(0.02, 4e-3, 6, 14), a, [-0.03, o + 0.01, 0.14])), s.add(v(new q(0.07, 12, 8), N("carto_hair", 11841188, 0.95), [0, o - 0.02, 0], void 0, [1.3, 0.55, 1.1]));
  const n = N("carto_leather", 6177064, 0.8);
  s.add(v(new B(0.24, 0.26, 0.12), n, [0, 0.5, -0.17], [0.15, 0, 0]));
  for (let g = 0; g < 3; g++) s.add(v(new Q(0.03, 0.03, 0.32, 12), N("carto_case", 3812386, 0.6), [-0.07 + g * 0.07, 0.72, -0.2], [0.2, 0, 0.12 * (g - 1)]));
  s.add(v(new B(0.03, 0.4, 0.015), n, [0.09, 0.48, 0.05], [0.1, 0, 0]), v(new B(0.03, 0.4, 0.015), n, [-0.09, 0.48, 0.05], [0.1, 0, 0]));
  const r = N("carto_paper", 14207136, 0.9, 0, { side: h.DoubleSide }), [l, c, d] = e.handR, [u, , f] = e.handL;
  return s.add(v(new h.PlaneGeometry(Math.abs(l - u) + 0.04, 0.16), r, [(l + u) / 2, c + 0.03, (d + f) / 2 + 0.03], [-0.9, 0, 0])), s.add(v(new Q(0.018, 0.018, 0.17, 10), r, [l + 0.02, c + 0.03, d + 0.03], [0.67, 0, 0])), s.add(v(new B(0.05, 4e-3, 0.04), N("carto_ink", 7027242, 0.9), [l - 0.08, c + 0.05, d + 0.05], [-0.9, 0, 0.3])), Ft("Lost Cartographer", e);
}
function yd() {
  const i = N("fencer_coat", 5919824, 0.75), t = N("fencer_skin", 11049616, 0.7), e = Qt({ coat: i, skin: t, h: 0.66, w: 0.13, hem: 0.18, folds: 6, raiseR: !0 }), s = e.body, o = e.headY, a = N("fencer_hair", 14209736, 0.9);
  s.add(v(new q(0.096, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), a, [0, o + 0.02, -0.02], [-0.5, 0, 0], [1.05, 1, 1.15])), s.add(at(a, [0, o + 0.02, -0.09], [0, o - 0.16, -0.13], 0.03, 0.012, 8));
  for (const d of [-0.05, 0.05]) s.add(at(a, [d, o + 0.06, 0.03], [d * 1.6, o - 0.04, 0.02], 0.016, 6e-3, 6));
  s.add(v(new B(6e-3, 0.05, 4e-3), N("fencer_scar", 7023146, 0.7), [0.046, o - 0.04, 0.077], [0, 0, 0.3])), Ae(s, o + 5e-3, 0.085, Gt("fencer_eye", 16752736, 0.5), 0.03, 9e-3), s.add(v(us([[0.16, 0.3], [0.15, 0.45], [0.13, 0.62]], 5, 0.02, 18), N("fencer_cape", 2761762, 0.85), [-0.04, 0, -0.03], [0, 0.4, 0], [0.8, 1, 0.9]));
  for (let d = 0; d < 5; d++) {
    const u = 1.6 + d * 0.35;
    s.add(v(new q(9e-3, 6, 5), Gt("fencer_ember", 16738858, 2), [-0.04 + Math.cos(u) * 0.13, 0.3, Math.sin(u) * -0.12]));
  }
  s.add(v(new Q(0.07, 0.085, 0.07, 18, 1, !0), i, [0, 0.69, 0])), s.add(v(new lt(0.14, 0.018, 6, 24), N("fencer_sash", 8003359, 0.7), [0, 0.38, 0], [Math.PI / 2 + 0.15, 0, 0]));
  const n = N("fencer_steel", 13159634, 0.22, 0.9), [r, l, c] = e.handR;
  return s.add(v(new lt(0.035, 5e-3, 6, 14, Math.PI * 1.3), n, [r, l + 0.02, c + 0.02], [0, Math.PI / 2, 0])), s.add(at(n, [r, l + 0.02, c + 0.02], [r - 0.08, l + 0.62, c + 0.28], 6e-3, 3e-3, 6)), s.add(v(new q(0.016, 8, 6), n, [r + 5e-3, l - 0.04, c - 0.01])), Ft("Ashen Fencing Master", e);
}
function Md() {
  const i = N("lamp_coat", 3881562, 0.62), t = N("lamp_skin", 10519664, 0.7), e = Qt({ coat: i, skin: t, h: 0.6, w: 0.135, hem: 0.18, folds: 6 }), s = e.body, o = e.headY, a = N("lamp_brass", 11569726, 0.35, 0.8);
  s.add(v(new B(0.03, 0.5, 0.012), a, [0, 0.4, 0.13], [0.1, 0, 0.6])), s.add(v(new Q(0.1, 0.09, 0.05, 18), N("lamp_collar", 2763072, 0.6), [0, o - 0.08, 0])), s.add(v(new q(0.085, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), N("lamp_cap", 2302522, 0.7), [0, o + 0.03, -0.01], [-0.25, 0, 0])), s.add(v(new Q(0.018, 0.018, 6e-3, 12), a, [0, o + 0.07, 0.075], [Math.PI / 2 - 0.3, 0, 0]));
  const [n, r, l] = e.handR, c = N("lamp_pole", 3811868, 0.6);
  s.add(at(c, [n + 0.02, 0, l + 0.02], [n - 0.03, r + 0.55, l - 0.04], 8e-3, 7e-3)), s.add(v(new Q(4e-3, 0.026, 0.05, 12), a, [n - 0.033, r + 0.58, l - 0.045]));
  const [d, u, f] = e.handL;
  return s.add(v(new B(0.07, 0.09, 0.07), N("lamp_glass", 1844528, 0.15, 0.1), [d, u - 0.07, f + 0.02])), s.add(v(new Q(0.045, 0.045, 0.012, 12), a, [d, u - 0.02, f + 0.02])), s.add(v(new Q(0.045, 0.045, 0.012, 12), a, [d, u - 0.12, f + 0.02])), s.add(v(new lt(0.022, 4e-3, 6, 12), a, [d, u, f + 0.02])), Ft("Court Lamplighter", e);
}
function xd() {
  const i = N("scribe_robe", 4867136, 0.8), t = N("scribe_skin", 9402472, 0.7), e = Qt({ coat: i, skin: t, h: 0.64, w: 0.13, hem: 0.2, folds: 7 }), s = e.body, o = e.headY, a = N("scribe_ember", 16747066, 0.4, 0, { emissive: 16738842, emissiveIntensity: 1.2 });
  s.add(v(new lt(0.09, 0.03, 8, 16), N("scribe_hood", 3617327, 0.85), [0, o - 0.06, -0.03], [Math.PI / 2 + 0.3, 0, 0])), s.add(v(new Q(0.2, 0.2, 0.02, 20), N("scribe_ash", 2762018, 0.95), [0, 0.03, 0])), s.add(at(N("scribe_quill", 15261904, 0.6), [0.07, o + 0.02, -0.01], [0.11, o + 0.13, -0.05], 4e-3, 0.012, 6));
  const [n, r, l] = e.handR, [c, , d] = e.handL, u = (n + c) / 2, f = Math.max(l, d) + 0.05, g = N("scribe_cover", 3808788, 0.7), p = N("scribe_page", 14207920, 0.9);
  return s.add(v(new B(0.12, 0.012, 0.15), g, [u - 0.06, r, f], [0, 0, 0.25])), s.add(v(new B(0.12, 0.012, 0.15), g, [u + 0.06, r, f], [0, 0, -0.25])), s.add(v(new B(0.1, 0.01, 0.13), p, [u - 0.055, r + 0.012, f], [0, 0, 0.25])), s.add(v(new B(0.1, 0.01, 0.13), p, [u + 0.055, r + 0.012, f], [0, 0, -0.25])), s.add(v(new B(6e-3, 6e-3, 0.13), a, [u + 0.1, r + 0.035, f], [0, 0, -0.25])), Ft("Ember Scribe", e);
}
const bd = {
  "Court Lamplighter": Md,
  "Ember Scribe": xd,
  "Drowned Lamplighter": In,
  "Exiled Rodwright": ud,
  "Ogre Smith": pd,
  "Grinning Broker": fd,
  "Sluice Warden": md,
  "Turnkey's Widow": gd,
  "Lost Cartographer": wd,
  "Ashen Fencing Master": yd
};
function Sd(i) {
  return (bd[i] ?? In)();
}
function vd() {
  const i = new h.Group(), t = N("prisoner_rags", 7036492, 0.95), e = N("prisoner_skin", 12163710, 0.8), s = N("prisoner_iron", 4671050, 0.45, 0.75);
  i.add(at(t, [0.08, 0.04, -0.12], [0.08, 0.05, 0.08], 0.045), at(t, [-0.08, 0.04, -0.12], [-0.08, 0.05, 0.08], 0.045)), i.add(at(t, [0.08, 0.06, 0.08], [0.06, 0.24, -0.02], 0.05, 0.055), at(t, [-0.08, 0.06, 0.08], [-0.06, 0.24, -0.02], 0.05, 0.055)), i.add(v(us([[0.13, 0.2], [0.12, 0.3], [0.1, 0.44], [0.05, 0.48]], 6, 0.02, 18), t, [0, 0, 0.02], [0.35, 0, 0])), i.add(v(new q(0.08, 14, 10), e, [0, 0.52, 0.16], void 0, [0.92, 1.05, 0.96])), i.add(v(new q(0.08, 12, 8), N("prisoner_hair", 3024416, 0.95), [0, 0.55, 0.14], void 0, [1.05, 0.8, 1.05])), i.add(at(e, [0.1, 0.42, 0.1], [0.04, 0.27, 0.2], 0.032, 0.028), at(e, [-0.1, 0.42, 0.1], [-0.04, 0.27, 0.2], 0.032, 0.028)), i.add(v(new lt(0.034, 0.012, 6, 14), s, [0.035, 0.27, 0.2], [0, Math.PI / 2, 0]), v(new lt(0.034, 0.012, 6, 14), s, [-0.035, 0.27, 0.2], [0, Math.PI / 2, 0])), i.add(v(new Q(0.05, 0.06, 0.03, 12), s, [0, 0.015, 0.36])), i.add(v(new lt(0.04, 0.01, 6, 14), s, [0, 0.05, 0.36], [0, 0, 0]));
  for (const a of Hi(s, [0, 0.06, 0.34], [0, 0.25, 0.21], 0.018, 5e-3)) i.add(a);
  const o = Ft("prisoner", { body: i }, [], 0.5);
  return o.userData.idle = !1, o;
}
function Pd() {
  const i = new h.Group(), t = N("explorer_cloth", 5991246, 0.92), e = N("explorer_leather", 7031342, 0.85), s = N("explorer_skin", 13148803, 0.8), o = N("explorer_bandage", 12143176, 0.9);
  i.add(at(t, [0.08, 0.05, 0], [0.09, 0.05, 0.3], 0.05, 0.045), at(t, [-0.08, 0.05, 0], [-0.06, 0.2, 0.16], 0.05, 0.045)), i.add(at(t, [-0.06, 0.2, 0.16], [-0.06, 0.04, 0.3], 0.045, 0.04)), i.add(v(new lt(0.052, 0.018, 6, 12), o, [0.085, 0.05, 0.16], [0, 0, Math.PI / 2])), i.add(v(us([[0.13, 0.04], [0.13, 0.16], [0.11, 0.32], [0.05, 0.38]], 6, 0.02, 16), e, [0, 0, -0.04], [-0.3, 0, 0])), i.add(v(new B(0.26, 0.22, 0.14), N("explorer_pack", 4864552, 0.9), [0, 0.16, -0.2], [-0.2, 0, 0])), i.add(v(new q(0.075, 14, 10), s, [0, 0.44, -0.1], void 0, [0.92, 1.05, 0.96])), i.add(v(new q(0.08, 12, 8), N("explorer_hood", 4147767, 0.95), [0, 0.47, -0.12], void 0, [1.1, 0.9, 1.1])), i.add(at(s, [0.11, 0.32, -0.02], [0.09, 0.12, 0.14], 0.03, 0.026), at(s, [-0.11, 0.32, -0.02], [-0.2, 0.08, 0.06], 0.03, 0.026));
  const a = N("explorer_lamp", 9071931, 0.5, 0.6);
  i.add(v(new Q(0.04, 0.05, 0.1, 8), a, [0.28, 0.05, 0.08])), i.add(v(new q(0.03, 8, 6), new h.MeshBasicMaterial({ color: 16761963 }), [0.28, 0.12, 0.08]));
  const n = Ft("explorer", { body: i }, [], 0.5);
  return n.userData.idle = !1, n;
}
const ca = {
  quartermaster: { coat: 5913898, sleeve: 8017460, apron: 9071172, beard: 9077880, hat: 3811870, band: 9054750, feather: 13123626, ledger: 5971738, bearded: !0, head: "hat", tool: "ledger", lamp: 16761963, glow: 1.8 },
  armorer: { coat: 3879728, sleeve: 9267794, apron: 2826523, beard: 3810328, hat: 2761762, band: 14251839, feather: 14251839, ledger: 4868688, bearded: !0, head: "bald", tool: "hammer", lamp: 16747068, glow: 2.1 },
  alchemist: { coat: 3099194, sleeve: 4154192, apron: 12170382, beard: 14210244, hat: 2504749, band: 7319164, feather: 7319164, ledger: 3099194, bearded: !1, head: "cap", tool: "flask", lamp: 10350760, glow: 1.6 },
  arcanist: { coat: 3813212, sleeve: 5325692, apron: 2761284, beard: 13618144, hat: 2761284, band: 13938794, feather: 9404374, ledger: 3813212, bearded: !0, head: "circlet", tool: "orb", lamp: 12166911, glow: 1.9 },
  curio: { coat: 7221043, sleeve: 9192e3, apron: 11568958, beard: 2760214, hat: 13214286, band: 4161414, feather: 4161414, ledger: 7221043, bearded: !0, head: "turban", tool: "idol", lamp: 16765562, glow: 1.8 },
  peddler: { coat: 7036741, sleeve: 8220754, apron: 5529663, beard: 10721926, hat: 4999733, band: 5529663, feather: 10135646, ledger: 5529663, bearded: !0, head: "hood", tool: "staff", lamp: 16761963, glow: 1.6 },
  archivist: { coat: 3360602, sleeve: 4612216, apron: 2766658, beard: 14867920, hat: 2766658, band: 13219978, feather: 15260864, ledger: 3360602, bearded: !1, head: "cap", tool: "scroll", lamp: 16769710, glow: 2 },
  lampless: { coat: 1512735, sleeve: 2038826, apron: 1052438, beard: 1512735, hat: 1183769, band: 2893888, feather: 2893888, ledger: 1052438, bearded: !1, head: "hood", tool: "none", lamp: 7301808, glow: 0.5 }
};
function kd(i, t, e, s) {
  const o = N(`merchant_hat_${e}`, t.hat, 0.85), a = N(`merchant_band_${e}`, t.band, 0.5);
  switch (t.head) {
    case "cap":
      i.add(v(new Q(0.075, 0.1, 0.07, 18), o, [0, s + 0.085, -5e-3])), i.add(v(new lt(0.098, 0.01, 6, 22), a, [0, s + 0.055, 0], [Math.PI / 2, 0, 0]));
      break;
    case "hood":
      i.add(v(new q(0.125, 16, 12), o, [0, s + 0.03, -0.035], void 0, [1, 1.12, 0.95])), i.add(v(new lt(0.1, 0.018, 8, 22), o, [0, s + 0.01, 0.045]));
      break;
    case "circlet":
      i.add(v(new lt(0.095, 9e-3, 6, 24), N("merchant_circlet", t.band, 0.3, 0.85), [0, s + 0.05, 0], [Math.PI / 2, 0, 0])), i.add(v(new q(0.017, 10, 8), Gt("merchant_circlet_gem", t.lamp, 1.2), [0, s + 0.055, 0.095]));
      break;
    case "turban":
      for (const [n, r] of [[0.06, 0.092], [0.09, 0.08], [0.115, 0.055]]) i.add(v(new lt(r, 0.028, 8, 24), o, [0, s + n, 0], [Math.PI / 2 + 0.12, 0, 0]));
      i.add(v(new q(0.02, 10, 8), a, [0, s + 0.09, 0.105]));
      break;
    default:
      i.add(v(new lt(0.093, 0.013, 6, 22), a, [0, s + 0.045, 0], [Math.PI / 2, 0, 0]));
  }
}
function Id(i, t, e, s, o) {
  const a = N("merchant_wood", 5914664, 0.85), n = N("merchant_steel", 9146264, 0.35, 0.8), r = N("merchant_gold", 13936188, 0.3, 0.85);
  switch (t) {
    case "hammer":
      i.add(at(a, [e, s - 0.06, o], [e, s + 0.14, o + 0.03], 0.011)), i.add(v(new B(0.11, 0.055, 0.055), n, [e, s + 0.15, o + 0.03], [0.15, 0.3, 0]));
      break;
    case "flask":
      i.add(v(new q(0.045, 14, 10), Gt("merchant_flask", 8380556, 0.7), [e, s + 0.02, o + 0.03])), i.add(v(new Q(0.014, 0.018, 0.05, 10), N("merchant_glass", 13625564, 0.2), [e, s + 0.075, o + 0.03])), i.add(v(new Q(0.017, 0.017, 0.018, 8), a, [e, s + 0.105, o + 0.03]));
      break;
    case "orb":
      i.add(v(new lt(0.04, 7e-3, 6, 20), r, [e, s + 0.015, o + 0.03], [Math.PI / 2, 0, 0])), i.add(v(new q(0.042, 16, 12), Gt("merchant_orb", 10521855, 1.1), [e, s + 0.05, o + 0.03]));
      break;
    case "idol":
      i.add(v(new B(0.05, 0.02, 0.05), a, [e, s + 0.01, o + 0.03])), i.add(v(new Q(0.014, 0.028, 0.08, 10), r, [e, s + 0.055, o + 0.03])), i.add(v(new q(0.02, 10, 8), r, [e, s + 0.11, o + 0.03]));
      break;
    case "staff":
      i.add(at(a, [e, 0.02, o + 0.02], [e, s + 0.3, o + 0.02], 0.012)), i.add(v(new q(0.05, 12, 10), N("merchant_bundle", 9071172, 0.9), [e, s + 0.26, o - 0.03], void 0, [1.1, 0.85, 1]));
      break;
    case "scroll":
      i.add(v(new B(0.12, 4e-3, 0.13), N("merchant_page", 15260864, 0.9), [e + 0.04, s + 0.03, o + 0.03], [0.5, 0, 0.05]));
      for (const l of [-0.065, 0.065]) i.add(v(new Q(0.011, 0.011, 0.15, 8), a, [e + 0.04, s + 0.033 - l * 0.48, o + 0.03 + l * 0.88], [0, 0, Math.PI / 2]));
      break;
  }
}
function Td(i = "quartermaster") {
  const t = ca[i] ?? ca.quartermaster, e = N(`merchant_coat_${i}`, t.coat, 0.82), s = N("merchant_skin", 12884602, 0.75), o = Qt({ coat: e, skin: s, h: 0.6, w: 0.17, hem: 0.24, folds: 7, sleeve: N(`merchant_sleeve_${i}`, t.sleeve, 0.85) }), a = o.body, n = o.headY, r = N(`merchant_apron_${i}`, t.apron, 0.7);
  a.add(v(new B(0.2, 0.34, 0.02), r, [0, 0.3, 0.2], [0.18, 0, 0])), a.add(v(new B(0.1, 0.06, 0.02), N("merchant_pocket", 7032624, 0.75), [0, 0.24, 0.225], [0.18, 0, 0])), a.add(v(new lt(0.19, 0.018, 6, 26), N("merchant_belt", 3022872, 0.6), [0, 0.44, 0], [Math.PI / 2, 0, 0], [1, 0.82, 1]));
  const l = N("merchant_gold", 13936188, 0.3, 0.85);
  a.add(v(new q(0.016, 8, 6), l, [0, 0.44, 0.17])), a.add(v(new q(0.055, 12, 10), N("merchant_purse", 4863522, 0.85), [0.18, 0.36, 0.04], void 0, [1, 1.25, 0.85]));
  const c = N(`merchant_beard_${i}`, t.beard, 0.95);
  if (t.bearded && a.add(v(new q(0.07, 12, 10), c, [0, n - 0.06, 0.05], void 0, [1.1, 1.05, 0.8])), a.add(v(new q(0.022, 8, 6), s, [0, n, 0.09])), Ae(a, n + 0.025, 0.08, N("merchant_eye", 1709072, 0.4), 0.032, 0.01), t.head === "hat") {
    const C = N(`merchant_hat_${i}`, t.hat, 0.8);
    a.add(v(new Q(0.17, 0.17, 0.014, 24), C, [0, n + 0.07, 0])), a.add(v(new Q(0.08, 0.095, 0.09, 20), C, [0, n + 0.12, 0])), a.add(v(new Q(0.097, 0.097, 0.02, 20), N(`merchant_band_${i}`, t.band, 0.6), [0, n + 0.09, 0])), a.add(at(N(`merchant_feather_${i}`, t.feather, 0.7), [-0.08, n + 0.1, -0.02], [-0.16, n + 0.26, -0.1], 0.016, 4e-3, 6));
  } else kd(a, t, i, n);
  const [d, u, f] = o.handL;
  t.tool === "ledger" ? (a.add(v(new B(0.12, 0.016, 0.09), N(`merchant_ledger_${i}`, t.ledger, 0.7), [d + 0.04, u + 0.03, f + 0.03], [0.5, 0, 0.1])), a.add(v(new B(0.11, 8e-3, 0.08), N("merchant_page", 15260864, 0.9), [d + 0.04, u + 0.042, f + 0.03], [0.5, 0, 0.1]))) : Id(a, t.tool, d, u, f);
  const [g, p, M] = o.handR, b = N("merchant_brass", 10517050, 0.4, 0.7);
  a.add(at(b, [g, p, M], [g, p - 0.08, M], 4e-3)), a.add(v(new Q(0.035, 0.04, 0.012, 10), b, [g, p - 0.08, M])), a.add(v(new Q(0.04, 0.04, 0.012, 10), b, [g, p - 0.17, M]));
  const P = v(new Q(0.03, 0.034, 0.075, 10), Gt(`merchant_lamp_${i}`, t.lamp, t.glow), [g, p - 0.125, M]), w = Ft(Un[i]?.name ?? "Dungeon Merchant", o, [P], 0.7);
  return o.body.add(P), to(w, P), w;
}
const da = /* @__PURE__ */ new Map();
function Cd(i, t) {
  if (typeof document > "u") return null;
  const e = `${i}:${t ?? ""}`, s = da.get(e);
  if (s) return s;
  const o = document.createElement("canvas");
  o.width = 128, o.height = 64;
  const a = o.getContext("2d");
  if (!a) return null;
  a.fillStyle = t ? "#f2d27a" : "#e9dcbc", a.fillRect(0, 0, 128, 64), a.strokeStyle = "#5b3a1e", a.lineWidth = 5, a.strokeRect(3, 3, 122, 58), a.fillStyle = "#2a1a0e", a.textAlign = "center", a.textBaseline = "middle", a.font = "bold 34px sans-serif", t ? (a.fillText(`${i}g`, 64, 40), a.font = "bold 18px sans-serif", a.fillStyle = "#8a2a1e", a.fillText(`${t}g`, 64, 15), a.fillRect(40, 14, 48, 3)) : a.fillText(`${i}g`, 64, 34);
  const n = new h.CanvasTexture(o);
  return n.colorSpace = h.SRGBColorSpace, da.set(e, n), n;
}
function Li(i) {
  const t = { "Old Brigid": [5200710, 13223099], Tallow: [7031348, 3811870], "Brother Corin": [5919048, 8018488], Mirella: [4867683, 2103322] }[i] ?? [5919048, 3811870], e = N(`camper_cloak_${t[0]}`, t[0], 0.92), s = N("camper_skin", 12424308, 0.78), o = Qt({ coat: e, skin: s, h: 0.55, w: 0.14, hem: 0.21, folds: 9, hunch: 0.05 }), a = o.body, n = o.headY;
  a.add(v(new q(0.096, 14, 10), N(`camper_hair_${t[1]}`, t[1], 0.95), [0, n + 0.025, 0.025], void 0, [1.02, 0.92, 0.95])), a.add(v(new lt(0.1, 0.035, 8, 20), e, [0, n - 0.1, 0.01], [Math.PI / 2.3, 0, 0], [1.15, 1, 1])), a.add(v(new Q(0.075, 0.075, 0.32, 12), N("camper_roll", 8219212, 0.95), [0, 0.44, -0.16], [0, 0, Math.PI / 2]));
  for (const r of [-0.09, 0.09]) a.add(v(new lt(0.077, 0.01, 6, 16), N("camper_strap", 3351834, 0.8), [r, 0.44, -0.16], [0, Math.PI / 2, 0]));
  return Ae(a, n + 0.012, 0.135, N("camper_eye", 1709330, 0.4)), Ft(`camper ${i}`, o);
}
const Kt = 0.34, Tn = [8006186, 2771562, 3824170, 6965786];
function _d(i, t, e = 0, s = !1) {
  const o = e % Tn.length, a = i === void 0, n = ln(`stall:${s ? "show" : o}:${a}`, () => Ad(o, s, a)), r = a ? null : Cd(i, t);
  if (r) {
    const l = new h.Mesh(new h.PlaneGeometry(0.34, 0.17), new h.MeshBasicMaterial({ map: r }));
    l.position.set(0.14, Kt + 0.09, 0.2), l.rotation.x = -0.5, n.add(l);
  }
  return n;
}
function Ad(i, t, e) {
  const s = new h.Group();
  s.name = "shop:stall";
  const o = N("stall_wood", 7031342, 0.88), a = N("stall_wood_dark", 4862496, 0.9), n = t ? N("stall_cloth_show", 3809098, 0.8) : N(`stall_cloth_${i}`, Tn[i], 0.95);
  if (t) {
    const r = N("stall_gilt", 13936970, 0.35);
    s.add(v(new B(0.56, 0.01, 0.56), r, [0, Kt + 1e-3, 0]), v(new B(0.52, 0.02, 0.016), r, [0, Kt - 0.115, 0.258]));
  }
  s.add(v(new B(0.7, 0.05, 0.56), o, [0, Kt - 0.025, 0]));
  for (const r of [-1, 1]) for (const l of [-1, 1]) s.add(v(new B(0.05, Kt - 0.05, 0.05), a, [r * 0.3, (Kt - 0.05) / 2, l * 0.22]));
  return s.add(v(new B(0.62, 0.02, 0.05), a, [0, 0.1, 0.22]), v(new B(0.62, 0.02, 0.05), a, [0, 0.1, -0.22])), s.add(v(new B(0.5, 0.012, 0.5), n, [0, Kt + 4e-3, 0], void 0, e ? [0.85, 1, 0.7] : void 0)), s.add(v(new B(0.5, 0.12, 0.012), n, [0, Kt - 0.06, 0.255])), e || s.add(v(new B(0.02, 0.1, 0.015), a, [0.14, Kt + 0.04, 0.17], [-0.5, 0, 0])), s;
}
function Dd(i, t) {
  const e = new h.Group();
  e.name = "shop:rug";
  const s = N("shop_rug", 5907490, 0.98), o = N("shop_rug_trim", 11569722, 0.9);
  return e.add(v(new B(i, 0.012, t), s, [0, 8e-3, 0])), e.add(v(new B(i - 0.2, 0.014, t - 0.2), o, [0, 9e-3, 0])), e.add(v(new B(i - 0.3, 0.016, t - 0.3), s, [0, 0.01, 0])), e;
}
const ke = -1;
class bt extends h.InstancedMesh {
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
    for (let M = 0; M < 16; M++) if (this.lastVp[M] !== o[M]) {
      n = !1;
      break;
    }
    if (n && this.lastMatrixVersion === this.logicalMatrix.version && this.lastColorVersion === a && (!this.logicalColor || this.packedColor)) return;
    this.lastVp.set(o), this.lastMatrixVersion = this.logicalMatrix.version, this.lastColorVersion = a;
    const r = this.logicalMatrix.array, l = this.packedMatrix.array, c = this.logicalColor ? this.logicalColor.array : null;
    c && (!this.packedColor || this.packedColor.array.length !== c.length) && (this.packedColor = new h.InstancedBufferAttribute(new Float32Array(c.length), 3), this.packedColor.setUsage(h.DynamicDrawUsage));
    const d = this.packedColor ? this.packedColor.array : null, u = Math.abs(o[0]) + Math.abs(o[4]) + Math.abs(o[8]), f = Math.abs(o[1]) + Math.abs(o[5]) + Math.abs(o[9]), g = Math.abs(o[3]) + Math.abs(o[7]) + Math.abs(o[11]);
    let p = 0;
    for (let M = 0; M < this.capacity; M++) {
      const b = M * 16, P = r[b + 13];
      if (P < -5) continue;
      const w = r[b] * r[b] + r[b + 1] * r[b + 1] + r[b + 2] * r[b + 2];
      if (w < 1e-4) continue;
      const C = r[b + 4] * r[b + 4] + r[b + 5] * r[b + 5] + r[b + 6] * r[b + 6];
      if (C < 1e-4) continue;
      const R = r[b + 8] * r[b + 8] + r[b + 9] * r[b + 9] + r[b + 10] * r[b + 10];
      if (R < 1e-4) continue;
      const E = r[b + 12], y = r[b + 14], _ = this.radius * Math.sqrt(Math.max(w, C, R)), I = o[0] * E + o[4] * P + o[8] * y + o[12], S = o[1] * E + o[5] * P + o[9] * y + o[13], m = o[3] * E + o[7] * P + o[11] * y + o[15] + _ * g;
      if (m <= 0) continue;
      const T = m * (1 + s), k = _ * u, A = _ * f;
      if (I - k > T || I + k < -T || S - A > T || S + A < -T) continue;
      const D = p * 16;
      for (let G = 0; G < 16; G++) l[D + G] = r[b + G];
      c && d && (d[p * 3] = c[M * 3], d[p * 3 + 1] = c[M * 3 + 1], d[p * 3 + 2] = c[M * 3 + 2]), p++;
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
const wi = new h.Matrix4();
function ua(i) {
  i.instanceMatrix.needsUpdate = !0, i.boundingSphere = null, i.boundingBox = null;
}
function pa(i, t, e) {
  t.updateMatrixWorld(), wi.multiplyMatrices(t.projectionMatrix, t.matrixWorldInverse), i.updateMatrixWorld(), ma(i.matrixWorld) || wi.multiply(i.matrixWorld);
  const s = [];
  for (const o of i.children)
    !(o instanceof bt) || !o.visible || ma(o.matrix) && (o.pack(wi, e), o.begin(), s.push(o));
  return s;
}
function fa(i) {
  for (const t of i) t.end();
}
function ma(i) {
  const t = i.elements;
  return t[0] === 1 && t[5] === 1 && t[10] === 1 && t[15] === 1 && t[1] === 0 && t[2] === 0 && t[3] === 0 && t[4] === 0 && t[6] === 0 && t[7] === 0 && t[8] === 0 && t[9] === 0 && t[11] === 0 && t[12] === 0 && t[13] === 0 && t[14] === 0;
}
const ga = {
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
let hs = null;
function zd() {
  if (hs) return hs;
  try {
    return Rd();
  } catch {
    return null;
  }
}
function Rd() {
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
      const l = a[r], c = a[r + 1], d = e + Math.cos(l) * n, u = s + Math.sin(l) * n, f = e + Math.cos(c) * n, g = s + Math.sin(c) * n, p = e + Math.cos((l + c) / 2) * n * 0.9, M = s + Math.sin((l + c) / 2) * n * 0.9;
      t.moveTo(d, u), t.quadraticCurveTo(p, M, f, g);
    }
    t.stroke();
  }
  return hs = new h.CanvasTexture(i), hs.colorSpace = h.SRGBColorSpace, hs;
}
function Gd() {
  const i = document.createElement("canvas");
  i.width = 8, i.height = 64;
  const t = i.getContext("2d");
  if (!t) return null;
  const e = t.createLinearGradient(0, 0, 0, 64);
  return e.addColorStop(0, "#fff"), e.addColorStop(0.55, "#999"), e.addColorStop(1, "#000"), t.fillStyle = e, t.fillRect(0, 0, 8, 64), new h.CanvasTexture(i);
}
function Fd() {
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
  ), e = Ld(i, t);
  return i.dispose(), t.dispose(), e;
}
function Ld(i, t) {
  const e = i.index ? i.toNonIndexed() : i, s = t.index ? t.toNonIndexed() : t, o = new h.BufferGeometry();
  for (const a of ["position", "normal", "uv"]) {
    const n = e.getAttribute(a), r = s.getAttribute(a), l = new Float32Array(n.array.length + r.array.length);
    l.set(n.array, 0), l.set(r.array, n.array.length), o.setAttribute(a, new h.BufferAttribute(l, n.itemSize));
  }
  return e !== i && e.dispose(), s !== t && s.dispose(), o;
}
const ks = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0]
];
function Ed(i, t) {
  const e = ga[i.region] ?? ga.sewers, s = i.width, o = i.height, a = i.depth, n = /* @__PURE__ */ new Map();
  t.forEach((I, S) => n.set(I.y * s + I.x, S));
  const r = (I, S) => I < 0 || S < 0 || I >= s || S >= o ? null : i.tiles[S * s + I].type, l = (I, S) => {
    const m = r(I, S);
    return m === z.Wall || m === z.DoorSecret;
  }, c = (I, S) => {
    for (let m = -2; m <= 2; m++) for (let T = -2; T <= 2; T++) if (r(I + T, S + m) === z.Water) return !0;
    return !1;
  }, d = new h.Object3D(), u = () => (d.updateMatrix(), d.matrix.clone()), f = new h.Color(e.stoneHex), g = (I, S, m, T, k = 0.22) => I.clone().multiplyScalar(1 - k / 2 + Dt(S, m, a, T) * k), p = [], M = [], b = [], P = [], w = [], C = [], R = [], E = [];
  for (let I = 0; I < o; I++)
    for (let S = 0; S < s; S++) {
      const m = i.tiles[I * s + S].type;
      if (m !== z.Floor && m !== z.Grass) continue;
      const T = I * s + S, k = c(S, I);
      for (let A = 0; A < 4; A++) {
        const [D, G] = ks[A];
        if (!l(S + D, I + G)) continue;
        const O = n.get((I + G) * s + (S + D));
        if (O === void 0) continue;
        const U = t[O], X = Math.atan2(D, G), F = S + D * 0.5, V = I + G * 0.5, K = (W) => [-G * W, D * W], Y = (W) => Dt(S, I, a, A * 31 + W);
        if (Y(1) < e.rubble * (U.h < 1 ? 3 : 1)) {
          const W = 3 + Math.floor(Y(2) * 4);
          for (let L = 0; L < W; L++) {
            const [H, ot] = K((Y(10 + L) - 0.5) * 0.8), et = 0.08 + Y(20 + L) * 0.22, pt = 0.45 + Y(30 + L) * 0.75 * (L === 0 ? 1.4 : 1);
            d.position.set(F + H - D * et, 0.035 * pt, V + ot - G * et), d.rotation.set(Y(40 + L) * 3, Y(50 + L) * 6.28, Y(60 + L) * 3), d.scale.set(pt, pt * (0.55 + Y(70 + L) * 0.4), pt * (0.8 + Y(80 + L) * 0.4)), p.push({ idx: T, m: u(), col: g(f, S + L, I, 90 + A) });
          }
        }
        if (Y(3) < e.bones)
          for (let W = 0; W < 3; W++) {
            const [L, H] = K((Y(110 + W) - 0.5) * 0.7), ot = 0.12 + Y(120 + W) * 0.25;
            d.position.set(F + L - D * ot, 0.018, V + H - G * ot), d.rotation.set(Math.PI / 2, 0, Y(130 + W) * 6.28);
            const et = 0.7 + Y(140 + W) * 0.5;
            d.scale.set(et, et, et), E.push({ idx: T, m: u(), col: g(new h.Color(13616814), S, I + W, 150) });
          }
        if (Y(4) < e.moss * (k ? 2.2 : 1)) {
          const [W, L] = K((Y(160) - 0.5) * 0.5);
          d.position.set(F + W - D * 0.015, 0.05, V + L - G * 0.015), d.rotation.set(0, X, 0);
          const H = 0.8 + Y(161) * 0.6;
          d.scale.set(0.42 * H, 0.2 * H * (0.7 + Y(162) * 0.8), 0.07), M.push({ idx: T, m: u(), cut: [O], col: g(new h.Color(e.mossHex), S, I, 163, 0.35) }), d.position.set(F + W - D * 0.1, 8e-3, V + L - G * 0.1), d.scale.set(0.3 * H, 0.03, 0.14 * H), M.push({ idx: T, m: u(), col: g(new h.Color(e.mossHex), S, I, 164, 0.35) });
        }
        if (Y(5) < e.damp * (k ? 2.5 : 1)) {
          const [W, L] = K((Y(170) - 0.5) * 0.6), H = 0.45 + Y(171) * 0.5;
          d.position.set(F + W - D * 0.012, U.h - H / 2 - 0.02, V + L - G * 0.012), d.rotation.set(0, X + Math.PI, 0), d.scale.set(0.12 + Y(172) * 0.18, H, 1), b.push({ idx: T, m: u(), cut: [O] });
        }
        if (Y(6) < e.roots) {
          const W = 1 + Math.floor(Y(180) * 3);
          for (let L = 0; L < W; L++) {
            const [H, ot] = K((Y(181 + L) - 0.5) * 0.7);
            d.position.set(F + H - D * 0.03, U.h - 0.02 - Y(185 + L) * 0.15, V + ot - G * 0.03), d.rotation.set(0, X + Math.PI + (Y(188 + L) - 0.5) * 0.5, 0);
            const et = 0.7 + Y(190 + L) * 0.6;
            d.scale.set(Y(193 + L) < 0.5 ? -et : et, et, et), w.push({ idx: T, m: u(), cut: [O], col: g(new h.Color(e.rootHex), S + L, I, 196, 0.3) });
          }
        }
        if (Y(7) < e.shackle) {
          const [W, L] = K((Y(200) - 0.5) * 0.5);
          for (let H = 0; H < 2; H++)
            d.position.set(F + W + (H ? -G * 0.16 : 0) - D * 0.03, 0.55 - H * 0.04, V + L + (H ? D * 0.16 : 0) - G * 0.03), d.rotation.set(0.25, X, 0), d.scale.set(1, 1, 1), R.push({ idx: T, m: u(), cut: [O] });
        }
      }
      if (e.puddle > 0 && Dt(S, I, a, 300) < e.puddle * (c(S, I) ? 3 : 1)) {
        d.position.set(S + (Dt(S, I, a, 301) - 0.5) * 0.5, 4e-3, I + (Dt(S, I, a, 302) - 0.5) * 0.5), d.rotation.set(-Math.PI / 2, 0, Dt(S, I, a, 303) * 6.28);
        const A = 0.18 + Dt(S, I, a, 304) * 0.22;
        d.scale.set(A, A * (0.55 + Dt(S, I, a, 305) * 0.4), 1), P.push({ idx: T, m: u() });
      }
      for (let A = 0; A < 4; A++) {
        const [D, G] = ks[A], [O, U] = ks[(A + 1) % 4];
        if (!l(S + D, I + G) || !l(S + O, I + U) || Dt(S, I, a, 400 + A) >= e.web) continue;
        const X = n.get((I + G) * s + (S + D)), F = n.get((I + U) * s + (S + O));
        if (X === void 0 || F === void 0) continue;
        const V = Math.min(t[X].h, t[F].h) - 0.04, K = S + (D + O) * 0.5, Y = I + (G + U) * 0.5;
        d.position.set(K - (D + O) * 0.01, V, Y - (G + U) * 0.01), d.rotation.set(0, 0, 0);
        const W = -(D + O), L = -(G + U);
        d.rotation.y = W > 0 && L > 0 ? 0 : W < 0 && L > 0 ? -Math.PI / 2 : W < 0 && L < 0 ? Math.PI : Math.PI / 2;
        const H = 0.6 + Dt(S, I, a, 410 + A) * 0.55;
        d.scale.set(H, H, H), C.push({ idx: T, m: u(), cut: [X, F] });
      }
    }
  e.moss > 0 && t.forEach((I, S) => {
    if (Dt(I.x, I.y, a, 500) >= e.moss * 0.5) return;
    let m = -1;
    for (const [k, A] of ks) {
      const D = r(I.x + k, I.y + A);
      if (D !== null && D !== z.Wall && D !== z.DoorSecret && D !== z.Void) {
        m = (I.y + A) * s + (I.x + k);
        break;
      }
    }
    if (m < 0) return;
    d.position.set(I.x + (Dt(I.x, I.y, a, 501) - 0.5) * 0.6, I.h + 0.072, I.y + (Dt(I.x, I.y, a, 502) - 0.5) * 0.6), d.rotation.set(0, Dt(I.x, I.y, a, 503) * 6.28, 0);
    const T = 0.8 + Dt(I.x, I.y, a, 504) * 0.9;
    d.scale.set(0.36 * T, 0.035, 0.26 * T), M.push({ idx: m, m: u(), cut: [S], col: g(new h.Color(e.mossHex), I.x, I.y, 505, 0.35) });
  });
  const y = [], _ = (I, S, m, T = !1) => {
    if (m.length === 0) {
      I.dispose();
      const D = S.alphaMap;
      D?.userData.ownedByMaterial && D.dispose(), S.dispose();
      return;
    }
    const k = new bt(I, S, m.length);
    k.castShadow = T, k.receiveShadow = !0, k.instanceMatrix.setUsage(h.DynamicDrawUsage);
    const A = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0);
    m.forEach((D, G) => {
      k.setMatrixAt(G, A), D.col && k.setColorAt(G, D.col);
    }), y.push({ inst: k, items: m });
  };
  _(new h.DodecahedronGeometry(0.095, 0), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.92, metalness: 0.02 }), p, !1), _(new h.CapsuleGeometry(0.012, 0.11, 2, 5), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.8 }), E), _(new h.SphereGeometry(0.5, 10, 6), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.97, metalness: 0 }), M);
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
            const S = Gd();
            return S && (S.userData.ownedByMaterial = !0), S;
          } catch {
            return null;
          }
        })()
      }),
      b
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
    P
  ), _(Fd(), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.9 }), w, !1);
  {
    const I = new h.BufferGeometry();
    I.setAttribute("position", new h.BufferAttribute(new Float32Array([0.5, 0, 0, 0, 0, 0.5, 0, -0.5, 0]), 3)), I.setAttribute("uv", new h.BufferAttribute(new Float32Array([1, 0.5, 0.5, 1, 0, 0]), 2)), I.computeVertexNormals();
    const S = zd();
    _(
      I,
      new h.MeshStandardMaterial({
        color: 14080476,
        map: S,
        transparent: !0,
        opacity: S ? 0.55 : 0.12,
        side: h.DoubleSide,
        // a flat sheet has no back half to sort behind its front: two passes would only rebuild the program twice a frame
        forceSinglePass: !0,
        depthWrite: !1,
        roughness: 1
      }),
      C
    );
  }
  return _(new h.TorusGeometry(0.05, 0.011, 6, 14), new h.MeshStandardMaterial({ color: 4865590, roughness: 0.55, metalness: 0.7 }), R), y;
}
const He = (i, t, e = 0.9, s = 0) => ht(`station_${i}`, () => new h.MeshStandardMaterial({ color: t, roughness: e, metalness: s })), oe = (i, t, e = 1) => ht(`station_lit_${i}`, () => new h.MeshBasicMaterial({ color: t, transparent: e < 1, opacity: e, depthWrite: e >= 1 })), me = () => He("wood", 6045993, 0.86), Is = () => He("steel", 6119783, 0.42, 0.7), Ie = () => He("iron", 3750720, 0.55, 0.6), eo = () => He("stone", 7037786, 0.94), $e = () => He("soot", 1446415, 1), Ts = () => He("copper", 11035450, 0.35, 0.75);
function Ns(i, t, e) {
  Ot(i);
  const s = new h.Group();
  return s.name = e, s.add(cn(t), i), Nt(s);
}
function Bd(i, t) {
  const e = new h.Group();
  if (i === "anvil") {
    e.add(v(new Q(0.24, 0.28, 0.3, 14), me(), [0, 0.15, 0]));
    for (const o of [0.07, 0.24]) e.add(v(new lt(0.262 - o * 0.06, 0.014, 6, 24), Ie(), [0, o, 0], [Math.PI / 2, 0, 0]));
    return e.add(v(new B(0.3, 0.07, 0.2), Is(), [0, 0.335, 0])), e.add(v(new B(0.16, 0.12, 0.12), Is(), [0, 0.42, 0])), e.add(v(new B(0.42, 0.11, 0.19), Is(), [-0.02, 0.53, 0])), e.add(v(new Pt(0.075, 0.24, 14), Is(), [0.3, 0.545, 0], [0, 0, -Math.PI / 2])), t ? (e.add(v(new B(0.012, 0.012, 0.17), $e(), [-0.06, 0.586, 0], [0, 0.5, 0])), e.add(at(me(), [0.2, 0.03, 0.3], [0.42, 0.03, 0.16], 0.016), v(new B(0.07, 0.07, 0.13), Ie(), [0.2, 0.04, 0.3], [0, -0.6, 0]))) : (e.add(at(me(), [-0.18, 0.61, 0.09], [0.1, 0.61, -0.05], 0.015), v(new B(0.07, 0.07, 0.13), Ie(), [0.09, 0.625, -0.045], [0, 0.46, 0])), e.add(v(new B(0.09, 8e-3, 0.05), oe("hot", 16747060), [-0.12, 0.589, -0.04]))), Ns(e, 0.8, "station:anvil");
  }
  if (i === "brazier") {
    for (let o = 0; o < 3; o++) {
      const a = o / 3 * Math.PI * 2 + 0.5, n = Math.cos(a), r = Math.sin(a);
      e.add(at(Ie(), [n * 0.29, 0.02, r * 0.29], [n * 0.15, 0.4, r * 0.15], 0.026, 0.02), v(new q(0.036, 8, 6), Ie(), [n * 0.29, 0.03, r * 0.29]));
    }
    e.add(v(new lt(0.2, 0.012, 6, 24), Ie(), [0, 0.2, 0], [Math.PI / 2, 0, 0])), e.add(v(Bt([[0.03, 0.38], [0.16, 0.41], [0.26, 0.5], [0.29, 0.58], [0.26, 0.58], [0.22, 0.52], [0, 0.49]], 24), Ts()));
    for (let o = 0; o < 8; o++) {
      const a = o / 8 * Math.PI * 2;
      e.add(v(new B(0.035, 0.05, 0.012), t ? $e() : oe("rune", 12033023), [Math.sin(a) * 0.277, 0.53, Math.cos(a) * 0.277], [0.35, a, 0]));
    }
    for (let o = 0; o < 7; o++) {
      const a = o * 0.9;
      e.add(v(new q(0.055, 8, 6), t ? $e() : o % 2 ? oe("coal", 9268223) : Ie(), [Math.cos(a) * 0.12 * (o ? 1 : 0), 0.54, Math.sin(a) * 0.12 * (o ? 1 : 0)], [o, o, 0], [1, 0.7, 1.1]));
    }
    return Ns(e, 0.75, "station:brazier");
  }
  e.add(v(new B(0.82, 0.05, 0.44), me(), [0, 0.4, 0]));
  for (const o of [-0.35, 0.35]) for (const a of [-0.16, 0.16]) e.add(v(new B(0.055, 0.38, 0.055), me(), [o, 0.19, a]));
  e.add(v(new B(0.7, 0.03, 0.05), me(), [0, 0.12, 0])), e.add(v(new Q(0.13, 0.15, 0.06, 16), eo(), [-0.2, 0.455, 0])), e.add(v(Bt([[0.06, 0], [0.13, 0.04], [0.145, 0.11], [0.1, 0.19], [0.04, 0.24], [0.035, 0.32], [0.05, 0.34], [0, 0.36]], 20), Ts(), [-0.2, 0.485, 0])), e.add(at(Ts(), [-0.19, 0.8, 0], [0.1, 0.74, 0], 0.022, 0.016), at(Ts(), [0.1, 0.74, 0], [0.2, 0.6, 0], 0.016, 0.012));
  const s = oe("glass", 12572892, 0.38);
  if (e.add(v(new q(0.075, 14, 10), s, [0.21, 0.5, 0]), v(new Q(0.024, 0.03, 0.07, 12), s, [0.21, 0.58, 0])), t) e.add(v(new B(0.1, 6e-3, 0.12), $e(), [0.02, 0.43, 0.1], [0, 0.4, 0]));
  else {
    e.add(v(new q(0.06, 12, 8), oe("elixir", 5887648), [0.21, 0.485, 0], void 0, [1, 0.72, 1]));
    for (const [o, a] of [[0.05, 13916762], [0.34, 5935060]])
      e.add(v(new Q(0.03, 0.034, 0.08, 10), oe(`vial_${a}`, a), [o, 0.465, 0.14]), v(new Q(0.014, 0.014, 0.03, 8), me(), [o, 0.52, 0.14]));
    e.add(v(new Pt(0.03, 0.05, 8), oe("burner", 16752700), [-0.2, 0.45, 0.12]));
  }
  return Ns(e, 0.95, "station:distillation");
}
function Od() {
  const i = new h.Group();
  for (let t = 0; t < 9; t++) {
    const e = t / 9 * Math.PI * 2;
    i.add(v(new q(0.07, 8, 6), eo(), [Math.cos(e) * 0.28, 0.035, Math.sin(e) * 0.28], [0, t * 1.7, 0], [1.15, 0.75, 0.9]));
  }
  i.add(v(new Q(0.22, 0.22, 0.012, 18), $e(), [0, 0.012, 0]));
  for (let t = 0; t < 4; t++) {
    const e = t / 4 * Math.PI * 2 + 0.4;
    i.add(at(me(), [Math.cos(e) * 0.22, 0.03, Math.sin(e) * 0.22], [-Math.cos(e) * 0.03, 0.17, -Math.sin(e) * 0.03], 0.034, 0.026));
  }
  for (let t = 0; t < 5; t++) i.add(v(new q(0.028, 7, 5), oe("ember", 16742954), [Math.cos(t * 1.3) * 0.09, 0.035, Math.sin(t * 1.3) * 0.09]));
  return Ns(i, 0.8, "campfire");
}
function Wd(i) {
  const t = new h.Group(), e = oe("flame_out", 16747052, 0.55), s = oe("flame_in", 16769696);
  for (const [o, a, n] of [[0, 0, 1], [0.07, 0.04, 0.66], [-0.06, 0.05, 0.58]])
    t.add(v(new Pt(0.09 * n, 0.36 * n, 10), e, [o, 0.08 + 0.18 * n, a])), t.add(v(new Pt(0.045 * n, 0.22 * n, 8), s, [o, 0.08 + 0.11 * n, a]));
  return Ot(t), t.userData.flicker = i, t;
}
function Vd(i) {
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
        const [l, c] = a[r - 1], [d, u] = a[r], f = Math.hypot(d - l, u - c);
        o.add(v(new B((n ? 0.016 : 0.03) * (1 - r * 0.09), f + 0.012, 0.014), $e(), [(l + d) / 2, (c + u) / 2, 0.012], [0, 0, -Math.atan2(d - l, u - c)]));
      }
    });
    for (const [a, n, r] of [[-0.16, 0.1, 1], [0.05, 0.14, 0.7], [0.2, 0.08, 0.85], [-0.02, 0.07, 0.5]]) o.add(v(new B(0.07 * r, 0.045 * r, 0.06 * r), eo(), [a, 0.02 * r, n], [0, a * 9, 0]));
    Ot(o), o.rotation.y = Math.atan2(s.dx, s.dz), o.position.set(s.dx * 0.5, 0, s.dz * 0.5), t.add(o);
  }
  return Nt(t);
}
const kt = (i, t, e = 0.9, s = 0) => ht(`secret_${i}`, () => new h.MeshStandardMaterial({ color: t, roughness: e, metalness: s })), tt = {
  stone: () => kt("stone", 7300957),
  dark: () => kt("dark", 1907225, 1),
  wood: () => kt("wood", 5914665, 0.86),
  iron: () => kt("iron", 4474959, 0.5, 0.6),
  brass: () => kt("brass", 10123320, 0.4, 0.7),
  wax: () => kt("wax", 12756326, 0.55),
  copper: () => kt("copper", 6259826, 0.6, 0.45),
  glass: () => kt("glass", 1053722, 0.08, 0.3),
  paper: () => kt("paper", 13483933, 0.95),
  cloth: () => kt("cloth", 4998744, 0.96),
  pale: () => kt("pale", 12169380, 0.7),
  gold: () => kt("gold", 13673800, 0.35, 0.8)
};
function $d(i, t, e, s) {
  const o = new h.Group();
  switch (i) {
    case "wax_seam":
      o.add(v(new B(0.05, 1, 0.03), tt.wax(), [-0.26, 0.5, 0.02]), v(new B(0.05, 1, 0.03), tt.wax(), [0.26, 0.5, 0.02]), v(new B(0.56, 0.05, 0.03), tt.wax(), [0, 1, 0.02]));
      for (const [n, r, l] of [[-0.26, 0.3, 1], [0.27, 0.62, 0.8], [0.25, 0.14, 1.2]]) o.add(v(new q(0.045 * l, 10, 8), tt.wax(), [n, r, 0.035], void 0, [0.8, t ? 2.2 : 1.4, 0.6]));
      break;
    case "fevered_door":
      o.add(v(new B(0.62, 1.02, 0.05), kt("hot_iron", t ? 4864566 : 6172450, 0.6, 0.5), [0, 0.51, 0.02]));
      for (const n of [0.2, 0.52, 0.84]) o.add(v(new B(0.64, 0.05, 0.03), tt.iron(), [0, n, 0.055]));
      break;
    case "dead_contact":
      for (const n of [-0.14, 0.14]) {
        o.add(v(new B(0.2, 0.42, 0.03), tt.copper(), [n, 0.62, 0.02]));
        for (const r of [0.46, 0.78]) o.add(v(new q(0.018, 8, 6), tt.brass(), [n, r, 0.045]));
      }
      break;
    case "blind_glass":
      o.add(v(new B(0.5, 1, 0.02), tt.glass(), [0, 0.52, 0.02]));
      for (const n of [-0.27, 0.27]) o.add(v(new B(0.04, 1.04, 0.05), tt.stone(), [n, 0.52, 0.025]));
      break;
    case "night_door":
      o.add(v(new B(0.6, 1, 0.012), kt("unlit", 2894384, 1), [0, 0.5, 0.012]));
      break;
    case "hollow_wall":
      for (const [n, r, l, c] of [[-0.08, 0.6, 0.5, 0.42], [0.1, 0.42, -0.7, 0.3], [0.05, 0.8, 0.2, 0.26]]) o.add(v(new B(0.018, c, 0.012), tt.dark(), [n, r, 0.012], [0, 0, l]));
      o.add(v(new Pt(0.13, 0.05, 10), kt("dust", 7827562, 1), [0.04, 0.025, 0.12]));
      break;
  }
  o.rotation.y = Math.atan2(e, s), o.position.set(e * 0.5, 0, s * 0.5);
  const a = new h.Group();
  return a.add(o), Nt(a);
}
function yi(i, t, e, s, o) {
  i.add(v(new Pt(s * 0.27, s * 0.8, 14), o, [t, s * 0.4, e]), v(new q(s * 0.13, 14, 10), o, [t, s * 0.86, e - 0.02], void 0, [1, 1.1, 1]), v(new q(s * 0.09, 12, 8), tt.pale(), [t, s * 0.86, e + s * 0.06], void 0, [0.85, 1.1, 0.7]));
}
function Nd(i, t) {
  const e = new h.Group();
  switch (i) {
    case "chained_man":
      e.add(Li("Brother Corin"));
      for (let s = 0; s < 6; s++) e.add(v(new lt(0.035, 0.01, 6, 12), tt.iron(), [0.2 + s * 0.05, 0.025, 0.12 + Math.sin(s) * 0.04], [Math.PI / 2, 0, s % 2 ? 0.8 : -0.4]));
      break;
    case "freed_man":
      e.add(Li("Brother Corin"));
      break;
    case "cold_camp":
      e.add(v(new Q(0.26, 0.3, 0.06, 14), tt.stone(), [0, 0.03, 0]));
      for (let s = 0; s < 4; s++) e.add(v(new Q(0.03, 0.035, 0.42, 8), t ? tt.dark() : tt.wood(), [0, 0.12, 0], [Math.PI / 2.6, s * Math.PI / 2, 0]));
      break;
    case "procession":
      for (const [s, o, a] of [[-0.24, -0.2, 0.95], [0.24, -0.16, 1], [-0.22, 0.26, 0.9]]) yi(e, s, o, a, kt("shroud", 8357014, 0.95));
      break;
    case "counting_engine":
      e.add(v(new B(0.62, 0.7, 0.44), tt.wood(), [0, 0.35, 0]), v(new Q(0.15, 0.15, 0.5, 18), tt.brass(), [0, 0.8, 0.04], [0, 0, Math.PI / 2]), v(new Pt(0.13, 0.16, 14), tt.brass(), [-0.18, 1.02, -0.06], [Math.PI, 0, 0])), e.add(v(new B(0.22, 0.09, 0.02), t ? tt.dark() : tt.paper(), [0, 0.8, 0.19]), v(new lt(0.1, 0.014, 8, 20), tt.iron(), [0.37, 0.5, 0], [0, Math.PI / 2, 0]), v(new Q(0.014, 0.014, 0.12, 8), tt.iron(), [0.42, 0.6, 0], [0, 0, Math.PI / 2]));
      break;
    case "unpaid_table":
      e.add(v(new B(0.92, 0.05, 0.56), tt.wood(), [0, 0.46, 0]));
      for (const s of [-0.4, 0.4]) for (const o of [-0.22, 0.22]) e.add(v(new B(0.05, 0.44, 0.05), tt.wood(), [s, 0.22, o]));
      if (!t) for (let s = 0; s < 7; s++) e.add(v(new Pt(0.06, 0.06, 10), tt.gold(), [-0.36 + s * 0.12, 0.515, s % 2 ? 0.12 : -0.12]));
      break;
    case "blind_whelp":
    case "whelp_grown": {
      const s = i === "whelp_grown" ? 1.9 : 1, o = new h.Group();
      o.add(v(new q(0.16, 16, 12), tt.pale(), [0, 0.16, -0.05], void 0, [0.9, 0.8, 1.35]), v(new q(0.095, 14, 10), tt.pale(), [0, 0.2, 0.2], void 0, [0.9, 0.85, 1.2]));
      for (const a of [-0.1, 0.1]) for (const n of [-0.16, 0.1]) o.add(v(new Q(0.025, 0.035, 0.14, 8), tt.pale(), [a, 0.07, n]), v(new Pt(0.028, 0.08, 6), tt.dark(), [a, 0.02, n + 0.06], [Math.PI / 2, 0, 0]));
      o.scale.setScalar(s), e.add(o);
      break;
    }
    case "still_place":
      if (e.add(v(new Q(0.4, 0.46, 0.3, 18), tt.stone(), [0, 0.15, 0]), v(new Q(0.3, 0.3, 0.02, 18), tt.dark(), [0, 0.305, 0])), !t) for (let s = 0; s < 9; s++) e.add(v(new q(0.012, 6, 4), tt.pale(), [Math.cos(s * 2.4) * 0.03 * s, 0.42 + s % 4 * 0.1, Math.sin(s * 2.4) * 0.03 * s]));
      break;
    case "collector":
      yi(e, 0, -0.16, 1.15, kt("clerk", 2499371, 0.95)), e.add(v(new B(0.5, 0.04, 0.3), tt.wood(), [0, 0.42, 0.18]), v(new B(0.26, 0.03, 0.18), tt.paper(), [0, 0.455, 0.18]));
      for (const s of [-0.21, 0.21]) e.add(v(new B(0.04, 0.4, 0.04), tt.wood(), [s, 0.2, 0.18]));
      break;
    case "lender":
    case "lender_back":
      yi(e, 0, -0.26, 0.9, kt("lender", 4865848, 0.95)), e.add(v(new B(0.5, 0.04, 0.32), tt.wood(), [0, 0.36, 0.08]), v(new B(0.44, 0.012, 0.28), kt("cloth", 5907760, 0.95), [0, 0.386, 0.08]));
      for (const s of [-0.21, 0.21]) e.add(v(new B(0.04, 0.34, 0.26), tt.wood(), [s, 0.17, 0.08]));
      e.add(v(new Q(0.11, 0.13, 0.2, 14), tt.wood(), [0, 0.1, 0.38])), i === "lender" && !t && e.add(v(new B(0.03, 0.02, 0.18), tt.iron(), [-0.14, 0.4, 0.08]), v(new Q(0.02, 0.025, 0.09, 8), tt.pale(), [0, 0.44, 0.08]), v(new q(0.035, 12, 8), tt.brass(), [0.14, 0.42, 0.08]));
      break;
    case "thirsty_lamp":
      e.add(v(new Q(0.2, 0.26, 0.08, 16), tt.iron(), [0, 0.04, 0]), v(new Q(0.045, 0.06, 0.55, 10), tt.iron(), [0, 0.34, 0]), v(new Q(0.28, 0.13, 0.15, 18), tt.iron(), [0, 0.68, 0]), v(new Q(0.24, 0.24, 0.01, 18), t ? tt.gold() : tt.dark(), [0, 0.752, 0])), t && e.add(v(new Pt(0.05, 0.16, 10), tt.gold(), [0, 0.84, 0]));
      break;
    case "cage":
      e.add(v(new B(0.84, 0.05, 0.84), tt.iron(), [0, 0.025, 0]), v(new B(0.84, 0.05, 0.84), tt.iron(), [0, 1.05, 0]));
      for (let s = 0; s < 5; s++) for (const o of [-0.38, 0.38]) e.add(v(new Q(0.018, 0.018, 1, 8), tt.iron(), [-0.38 + s * 0.19, 0.53, o]), v(new Q(0.018, 0.018, 1, 8), tt.iron(), [o, 0.53, -0.38 + s * 0.19]));
      e.add(v(new q(0.24, 16, 12), tt.dark(), [0, 0.32, -0.04], void 0, [1, 1.1, 0.9]), v(new B(0.09, 0.12, 0.05), tt.brass(), [0, 0.55, 0.42]));
      for (const s of [-0.06, 0.06]) e.add(v(new q(0.02, 8, 6), tt.gold(), [s, 0.44, 0.16]));
      break;
    case "seventh_guest":
      e.add(v(new B(0.36, 0.04, 0.36), tt.wood(), [0, 0.36, 0]), v(new B(0.36, 0.5, 0.04), tt.wood(), [0, 0.62, -0.17]), v(new B(0.2, 0.09, 0.14), tt.paper(), [0, 0.43, 0]), v(new B(0.12, 0.08, 0.01), tt.paper(), [0, 0.52, 0.02], [-0.3, 0, 0]));
      for (const s of [-0.15, 0.15]) for (const o of [-0.15, 0.15]) e.add(v(new B(0.04, 0.35, 0.04), tt.wood(), [s, 0.17, o]));
      break;
  }
  return Nt(e);
}
const At = (i, t, e = 0.9, s = 0) => ht(`disc_${i}`, () => new h.MeshStandardMaterial({ color: t, roughness: e, metalness: s })), Vt = (i, t, e = 1) => ht(`disc_lit_${i}`, () => new h.MeshBasicMaterial({ color: t, transparent: e < 1, opacity: e, depthWrite: e >= 1 })), J = {
  stone: () => At("stone", 7300957),
  dark: () => At("dark", 2367775, 1),
  wood: () => At("wood", 5914665, 0.86),
  iron: () => At("iron", 4474959, 0.5, 0.6),
  bronze: () => At("bronze", 9399350, 0.42, 0.7),
  cloth: () => At("cloth", 7158580, 0.95),
  paper: () => At("paper", 13483933, 0.95),
  soot: () => At("soot", 1315087, 1)
};
function Cs(i, t, e, s, o) {
  i.add(v(new q(0.06 * e, 10, 8), Vt(`core_${s}`, s), t, void 0, [1, 1.7, 1])), i.add(v(new q(0.11 * e, 10, 8), Vt(`shell_${o}`, o, 0.4), [t[0], t[1] + 0.02 * e, t[2]], void 0, [1, 1.75, 1]));
}
function Mi(i, t, e = 0.26) {
  i.add(v(new B(e * 2.4, 0.1, e * 2.4), J.stone(), [0, 0.05, 0])), i.add(v(new Q(e * 0.72, e * 0.86, t - 0.18, 10), J.stone(), [0, t / 2, 0])), i.add(v(new B(e * 2.1, 0.08, e * 2.1), J.stone(), [0, t - 0.05, 0]));
}
function Ud(i, t) {
  const e = new h.Group();
  switch (i) {
    case "wick_shrine": {
      Mi(e, 0.62), e.add(v(new Q(0.3, 0.16, 0.16, 20), J.bronze(), [0, 0.7, 0])), e.add(v(new Q(0.25, 0.25, 0.02, 20), t ? Vt("oil", 16756810) : J.soot(), [0, 0.775, 0])), e.add(v(new lt(0.16, 0.016, 8, 26), J.bronze(), [0, 0.38, 0.215])), t && Cs(e, [0, 0.86, 0], 1.1, 16773314, 16752700);
      break;
    }
    case "fractured_altar": {
      const s = t ? 5e-3 : 0.07;
      for (const o of [-1, 1])
        e.add(v(new B(0.38, 0.5, 0.56), J.stone(), [o * (0.19 + s), 0.25, 0], [0, 0, t ? 0 : o * -0.07])), e.add(v(new B(0.42, 0.07, 0.64), J.stone(), [o * (0.2 + s), 0.53, 0], [0, 0, t ? 0 : o * -0.07]));
      e.add(v(new B(t ? 0.012 : 0.05, 0.012, 0.6), Vt("choir", 14714474), [0, 0.575, 0])), t || (e.add(v(new B(0.055, 0.72, 0.016), J.iron(), [0, 0.72, 0])), e.add(v(new B(0.24, 0.035, 0.045), J.bronze(), [0, 1.08, 0])), e.add(v(new Q(0.02, 0.02, 0.17, 8), J.wood(), [0, 1.18, 0])), e.add(v(new q(0.035, 8, 6), J.bronze(), [0, 1.28, 0])));
      break;
    }
    case "gilded_clock": {
      e.add(v(new B(0.5, 0.12, 0.36), J.iron(), [0, 0.06, 0])), e.add(v(new B(0.36, 0.72, 0.26), J.bronze(), [0, 0.48, 0])), e.add(v(new B(0.48, 0.44, 0.32), J.bronze(), [0, 1.04, 0])), e.add(v(new B(0.54, 0.05, 0.38), J.iron(), [0, 1.285, 0])), e.add(v(new Q(0.17, 0.17, 0.02, 24), J.paper(), [0, 1.04, 0.165], [Math.PI / 2, 0, 0])), e.add(v(new lt(0.175, 0.016, 8, 26), J.iron(), [0, 1.04, 0.172]));
      const s = (o, a) => e.add(v(new B(0.014, o, 8e-3), J.soot(), [Math.sin(a) * o / 2, 1.04 + Math.cos(a) * o / 2, 0.18], [0, 0, -a]));
      s(0.13, t ? 2.1 : -0.1), s(0.09, t ? 0.7 : -0.01), e.add(v(new B(0.18, 0.4, 0.01), J.soot(), [0, 0.48, 0.133])), e.add(v(new q(0.05, 10, 8), t ? Vt("brass_hot", 16762726) : J.iron(), [t ? 0.05 : 0, 0.36, 0.142]));
      break;
    }
    case "peddlers_rest": {
      e.add(v(new B(0.84, 0.46, 0.4), J.wood(), [0, 0.23, 0])), e.add(v(new B(0.92, 0.05, 0.5), J.wood(), [0, 0.48, 0]));
      for (const s of [-0.41, 0.41]) e.add(v(new B(0.05, 0.72, 0.05), J.wood(), [s, 0.84, -0.16]));
      e.add(v(new B(0.96, 0.05, 0.5), J.cloth(), [0, 1.2, 0.02], [0.24, 0, 0])), e.add(v(new B(0.8, t ? 0.62 : 0.24, 0.03), J.wood(), [0, t ? 0.84 : 1.02, -0.16])), e.add(v(new B(0.18, 0.13, 0.14), J.iron(), [-0.27, 0.565, 0.04])), e.add(v(new B(0.2, 0.025, 0.16), J.paper(), [0.28, 0.515, 0.06], [0, 0.3, 0])), t || e.add(v(new B(0.17, 0.12, 0.13), J.paper(), [0.02, 0.56, 0.02], [0, 0.2, 0]));
      break;
    }
    case "sealed_grave": {
      e.add(v(new B(0.62, 0.34, 0.94), J.stone(), [0, 0.17, 0])), e.add(v(new B(0.46, 0.02, 0.78), J.soot(), [0, 0.345, 0]));
      const s = new h.Group();
      s.add(v(new B(0.68, 0.09, 1), J.stone()), v(new B(0.08, 0.03, 0.62), J.iron(), [0, 0.055, 0]), v(new B(0.34, 0.03, 0.08), J.iron(), [0, 0.055, -0.14])), t ? (s.position.set(0.44, 0.24, 0.02), s.rotation.z = -1.1) : s.position.set(0, 0.4, 0), e.add(s);
      break;
    }
    case "glass_flame": {
      if (Mi(e, 0.5), t) {
        for (let s = 0; s < 7; s++) e.add(v(new B(0.05, 0.012, 0.09), Vt("glass", 12572892, 0.4), [Math.cos(s * 0.9) * 0.17, 0.52, Math.sin(s * 0.9) * 0.17], [0.2, s, 0.3]));
        e.add(v(new Q(0.2, 0.2, 6e-3, 20), J.soot(), [0, 0.505, 0]));
      } else
        Cs(e, [0, 0.72, 0], 1.3, 16777215, 13624575), e.add(v(new Q(0.2, 0.2, 0.34, 20, 1, !0), Vt("glass", 12572892, 0.4), [0, 0.68, 0])), e.add(v(new q(0.2, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), Vt("glass", 12572892, 0.4), [0, 0.85, 0])), e.add(v(new q(0.035, 8, 6), J.bronze(), [0, 1.07, 0]));
      break;
    }
    case "unlit_library": {
      e.add(v(new B(0.1, 0.62, 0.1), J.wood(), [0, 0.31, 0]), v(new B(0.44, 0.07, 0.36), J.wood(), [0, 0.035, 0]));
      const s = new h.Group();
      if (s.add(v(new B(0.72, 0.05, 0.5), J.wood())), t) s.add(v(new B(0.3, 0.06, 0.36), J.cloth(), [0, 0.055, 0], [0, 0.15, 0]));
      else for (const o of [-1, 1]) s.add(v(new B(0.27, 0.035, 0.34), J.paper(), [o * 0.14, 0.045, 0], [0, 0, o * 0.09]));
      s.position.set(0, 0.68, 0), s.rotation.x = 0.34, e.add(s);
      break;
    }
    case "choir_circle": {
      e.add(v(new Q(0.34, 0.4, 0.3, 9), J.stone(), [0, 0.15, 0]));
      const s = t ? Vt("choir", 14714474) : At("chalk", 12433062);
      e.add(v(new h.TorusGeometry(0.22, 0.016, 6, 30, t ? Math.PI * 2 : Math.PI * 1.7), s, [0, 0.305, 0], [-Math.PI / 2, 0, 0.45])), e.add(v(new q(0.035, 8, 6), s, [0, 0.31, 0]));
      break;
    }
    case "black_hearth": {
      for (let s = 0; s < 9; s++) {
        const o = s / 9 * Math.PI * 2;
        e.add(v(new q(0.12, 8, 6), J.stone(), [Math.cos(o) * 0.33, 0.07, Math.sin(o) * 0.33], [0, o, 0], [1, 0.8, 1]));
      }
      for (let s = 0; s < 4; s++) e.add(v(new Q(0.04, 0.05, 0.5, 8), J.soot(), [0, 0.13, 0], [1.25, s * Math.PI / 4, 0]));
      if (t) for (const [s, o, a] of [[0, 0, 2], [0.11, 0.05, 1.3], [-0.1, -0.04, 1.4]]) Cs(e, [s, 0.24 + a * 0.05, o], a, 16773314, 16751162);
      else for (const [s, o, a] of [[0, 0, 2.1], [0.11, 0.05, 1.4], [-0.1, -0.04, 1.5]]) e.add(v(new Pt(0.1 * a, 0.32 * a, 10), Vt("blackfire", 722706, 0.86), [s, 0.12 + 0.16 * a, o]), v(new Pt(0.12 * a, 0.35 * a, 10), Vt("blackrim", 5982860, 0.22), [s, 0.12 + 0.17 * a, o]));
      break;
    }
    case "eternal_flame": {
      Mi(e, 0.78, 0.22), e.add(v(new lt(0.24, 0.02, 8, 30), J.bronze(), [0, 1.06, 0])), e.add(v(new Q(0.14, 0.08, 0.12, 16), J.bronze(), [0, 0.84, 0])), t || Cs(e, [0, 1.04, 0], 2, 16777215, 16761962);
      break;
    }
    case "singing_stone": {
      e.add(v(new B(0.5, 1.36, 0.34), J.stone(), [0, 0.68, 0], [0, 0.2, 0.03])), e.add(v(new B(0.38, 0.22, 0.28), J.stone(), [0.02, 1.42, 0], [0, 0.35, 0.12])), e.add(v(new q(0.12, 14, 10), t ? Vt("voice", 11122904) : At("polished", 3947072, 0.25, 0.1), [0.035, 1.02, 0.165], [0, 0.2, 0], [1.2, 0.7, 0.3]));
      break;
    }
    case "tenth_camp": {
      e.add(v(new B(0.8, 0.14, 0.62), J.stone(), [0, 0.07, 0], [0, 0.12, 0]));
      for (let s = 0; s < 3; s++) e.add(v(new B(0.42 - s * 0.07, 6e-3, 0.022), J.dark(), [-0.05 + s * 0.02, 0.143, 0.1 + s * 0.07], [0, 0.12, 0]));
      t ? e.add(v(new B(0.3, 0.012, 0.24), J.paper(), [0.05, 0.148, -0.12], [0, 0.4, 0])) : (e.add(v(new B(0.26, 0.17, 0.2), J.paper(), [0.05, 0.225, -0.12], [0, 0.4, 0])), e.add(v(new B(0.27, 0.175, 0.025), J.cloth(), [0.05, 0.226, -0.12], [0, 0.4, 0]), v(new B(0.025, 0.175, 0.21), J.cloth(), [0.05, 0.226, -0.12], [0, 0.4, 0])));
      break;
    }
  }
  return Nt(e);
}
function Hd(i, t, e, s, o) {
  const a = new h.Group(), n = new h.MeshBasicMaterial({ color: 11450070, transparent: !0, opacity: t ? 0.12 : e ? 0.55 : 0.2, depthWrite: !1, fog: !1 }), r = (c, d) => {
    a.add(v(new B(0.05, d, 0.05), n, [-c / 2, d / 2, 0.03]), v(new B(0.05, d, 0.05), n, [c / 2, d / 2, 0.03]), v(new B(c + 0.05, 0.05, 0.05), n, [0, d, 0.03]));
  };
  if (i === "door")
    t || (r(0.62, 0.98), e && a.add(v(new B(0.54, 0.92, 0.03), J.dark(), [0, 0.47, 0.02]), v(new q(0.03, 8, 6), J.bronze(), [0.18, 0.46, 0.05])));
  else if (i === "shrine") {
    if (r(0.56, 0.96), e || t) {
      a.add(v(new q(0.17, 16, 12), At("faceless", 10130574, 0.7), [0, 0.7, 0.05], void 0, [0.85, 1.15, 0.5]));
      for (const c of [-1, 1]) a.add(v(new q(0.08, 10, 8), At("faceless", 10130574, 0.7), [c * 0.07, 0.33, 0.12], void 0, [1, 0.45, 0.8]));
      t || a.add(v(new Pt(0.07, 0.06, 10), At("dust", 7828108, 1), [0, 0.38, 0.13]));
    }
  } else if (r(0.66, 1), e && !t) {
    a.add(v(new B(0.58, 0.96, 0.02), J.soot(), [0, 0.49, 0.015]));
    const c = At("shawl", 4998744, 0.96);
    a.add(v(new Pt(0.2, 0.62, 14), c, [0.04, 0.31, 0.12]), v(new q(0.12, 14, 10), c, [0.04, 0.68, 0.12])), a.add(v(new q(0.085, 12, 8), At("unface", 12038312, 0.8), [0.04, 0.67, 0.18], void 0, [0.85, 1.05, 0.7])), a.add(v(new B(0.12, 0.12, 0.1), J.wood(), [-0.17, 0.06, 0.16]));
  }
  a.rotation.y = Math.atan2(s, o), a.position.set(s * 0.5, 0, o * 0.5);
  const l = new h.Group();
  return l.add(a), Nt(l);
}
const jd = { flame: 1511950, fire: 10194804, cold: 7309972, dark: 4867136, fray: 7170176 }, Xd = { flame: 14722136, fire: 15784352, cold: 11066602, dark: 11117513, fray: 12891624 };
function Yd(i, t, e) {
  const s = new h.Group(), o = new h.MeshBasicMaterial({ color: t ? Xd[i] : jd[i], transparent: !0, opacity: t ? 0.55 : 0.34, depthWrite: !1 });
  let a = e >>> 0;
  const n = () => ((a = Math.imul(a ^ a >>> 15, 2246822519) + 2654435769) >>> 0) / 4294967296;
  for (let r = 0; r < 4; r++)
    for (let l = -0.32; l < 0.3; ) {
      const c = 0.03 + n() * 0.08, d = new h.Mesh(new h.PlaneGeometry(c, 0.018 + n() * 0.05), o);
      d.rotation.set(-Math.PI / 2, 0, (n() - 0.5) * 0.35), d.position.set(l + c / 2, 0, -0.21 + r * 0.14 + (n() - 0.5) * 0.015), t || n() < 0.62 ? s.add(d) : d.geometry.dispose(), l += c + 0.025 + n() * 0.02;
    }
  return s.rotation.y = (n() - 0.5) * 0.5, s;
}
let le = null;
function Kd() {
  if (le) return le;
  const i = dn().image, t = new Uint8Array(i.data);
  for (let e = 0; e < i.height; e++) for (let s = 0; s < i.width; s++) {
    const o = (e * i.width + s) * 4, a = e / i.height;
    t.set([214, 224, 240, Math.round(t[o + 3] * (0.15 + 0.85 * Math.min(1, a / 0.55)))], o);
  }
  return le = new h.DataTexture(t, i.width, i.height, h.RGBAFormat), le.colorSpace = h.SRGBColorSpace, le.magFilter = le.minFilter = h.LinearFilter, le.userData.shared = !0, le.needsUpdate = !0, le;
}
function qd(i) {
  const t = new h.MeshBasicMaterial({ map: Kd(), transparent: !0, opacity: 0, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0, fog: !1 }), e = new h.PlaneGeometry(i ? 0.95 : 0.78, i ? 1.9 : 1.3);
  return e.translate(0, i ? 0.95 : 0.65, 0), new h.Mesh(e, t);
}
function Qd(i) {
  const t = new h.Group(), e = At("bone", 13221540, 0.82), s = new h.Group();
  s.add(v(new q(0.1, 14, 10), e, [0, 0.08, 0.3], [0.5, 0.3, 0], [1.05, 0.95, 1.1]));
  for (const o of [-0.036, 0.036]) s.add(v(new q(0.024, 8, 6), J.soot(), [o + 0.02, 0.105, 0.39]));
  for (let o = 0; o < 4; o++) s.add(v(new lt(0.11 - o * 0.012, 0.014, 6, 16), e, [0, 0.04, 0.14 - o * 0.07], [0, 0, 0], [1, 0.6, 1]));
  for (const [o, a, n, r] of [[-0.09, -0.3, 0.12, 0.34], [0.09, -0.28, -0.2, 0.32], [-0.23, 0.08, 0.7, 0.26], [0.24, 0.12, -0.9, 0.24]])
    s.add(v(new Q(0.017, 0.021, r, 8), e, [o, 0.028, a], [Math.PI / 2, 0, n]));
  return s.add(v(new B(0.42, 0.012, 0.6), J.cloth(), [0, 0.012, 0.02], [0, 0.2, 0])), s.add(v(new Q(0.022, 0.028, 0.36, 10), J.wood(), [0.36, 0.035, 0.2], [Math.PI / 2, 0, 0.5])), s.add(v(new q(0.05, 10, 8), J.soot(), [0.27, 0.05, 0.36])), s.rotation.y = i % 628 / 100, t.add(s), Nt(t);
}
const Ut = 6177065, _t = 4864040, vt = 4606544, It = 10122296, Ge = 13214282, te = 2038552, wa = 10261893, ee = 13616294, Zd = 13615778, Te = [12075322, 5216858, 4880576], Tt = Math.PI / 2;
function ya(i, t, e, s, o) {
  i.put("cone", t, e, [0, o * 0.4, 0], [0.5, o * 0.85, 0.44]), i.put("ball", t, e, [0, o * 0.62, 0], [0.36, 0.26, 0.28]), i.put("ball", t, e, [0, o * 0.86, -0.02], [0.25, 0.28, 0.26]), i.put("ball", t === "glass" ? "glass" : "clay", s, [0, o * 0.85, 0.05], [0.17, 0.2, 0.18]);
  for (const a of [-0.17, 0.17])
    i.put("cyl", t, e, [a, o * 0.5, 0.1], [0.09, 0.26, 0.09], [1, 0, a > 0 ? -0.3 : 0.3]), i.put("ball", t === "glass" ? "glass" : "clay", s, [a * 0.7, o * 0.42, 0.22], 0.07);
}
function Ma(i, t, e, s) {
  for (const o of [-t, t]) for (const a of [-e, e]) i.put("slab", "wood", _t, [o, s / 2, a], [0.05, s, 0.05]);
}
const Jd = {
  cabinet(i, t, e) {
    i.put("box", "wood", Ut, [0, 0.5, -0.2], [0.72, 1, 0.36]);
    for (const s of [-0.17, 0.17])
      i.put("slab", "wood", _t, [s, 0.5, -0.01], [0.31, 0.88, 0.02]), i.put("ball", "iron", It, [s * 0.35, 0.5, 0.015], 0.035);
    i.put("slab", "cloth", Te[e % 3], [0.17, 0.8, 0.012], [0.16, 0.1, 0.01]), i.put("slab", "wood", _t, [0, 1.02, -0.2], [0.8, 0.05, 0.42]);
  },
  gauge(i) {
    i.put("cyl", "iron", vt, [0, 0.45, -0.3], [0.08, 0.9, 0.08]), i.put("cyl", "iron", It, [0, 0.98, -0.28], [0.42, 0.08, 0.42], [Tt, 0, 0]), i.put("cyl", "bone", ee, [0, 0.98, -0.235], [0.34, 0.02, 0.34], [Tt, 0, 0]), i.put("slab", "iron", te, [0.05, 1.03, -0.22], [0.02, 0.16, 0.01], [0, 0, -0.8]);
    for (let t = 0; t < 4; t++) i.put("slab", "stone", 9416872, [0, 0.24 + t * 0.2, -0.47], [0.9, 0.015, 0.01]);
  },
  figure: (i) => ya(i, "cloth", 5654586, 11898220, 0.95),
  ghost: (i) => ya(i, "glass", 10470616, 14676730, 1.25),
  eggs(i, t) {
    i.put("cyl", "iron", vt, [0, 0.3, 0], [0.05, 0.6, 0.05]), i.put("cone", "iron", It, [0, 0.62, 0], [0.42, 0.34, 0.42]);
    for (let e = 0; e < 5; e++) {
      const s = e * 1.26 + t;
      i.put("ball", "glass", 12574916, [Math.cos(s) * 0.14, 0.42 - e % 2 * 0.08, Math.sin(s) * 0.14], [0.13, 0.18, 0.13]), i.put("ball", "dark", te, [Math.cos(s) * 0.14, 0.4 - e % 2 * 0.08, Math.sin(s) * 0.14], [0.04, 0.07, 0.04]);
    }
  },
  nameplates(i) {
    i.put("box", "stone", i.stone, [0, 0.55, -0.36], [0.92, 1.1, 0.16]);
    for (let t = 0; t < 6; t++) {
      const e = [t % 2 ? 0.21 : -0.21, 0.88 - Math.floor(t / 2) * 0.26, -0.275];
      i.put("slab", t === 5 ? "dark" : "iron", t === 5 ? te : Ge, e, [0.34, 0.15, 0.015]);
    }
  },
  nameplate(i) {
    i.put("box", "iron", vt, [0, 0.11, 0], [0.42, 0.2, 0.24]), i.put("slab", "iron", vt, [0, 0.29, -0.15], [0.42, 0.22, 0.03], [-0.35, 0, 0]), i.put("slab", "iron", Ge, [0, 0.22, 0.02], [0.28, 0.02, 0.13]), i.put("cyl", "wood", Ut, [0.34, 0.03, 0.08], [0.035, 0.3, 0.035], [Tt, 0, 0.5]);
  },
  chart(i) {
    i.put("slab", "wood", _t, [0, 0.8, -0.42], [0.86, 0.66, 0.04]), i.put("slab", "cloth", wa, [0, 0.8, -0.395], [0.76, 0.56, 0.01]);
    for (let t = 0; t < 3; t++)
      i.put("ring", "iron", Te[t], [-0.22 + t * 0.22, 0.86, -0.385], [0.07, 0.07, 0.03]), i.put("slab", "dark", te, [-0.22 + t * 0.22, 0.68, -0.386], [0.012, 0.18, 6e-3]);
    for (const t of [-0.36, 0.36]) i.put("slab", "wood", _t, [t, 0.25, -0.42], [0.05, 0.5, 0.05]);
  },
  valve(i, t, e) {
    i.put("cyl", "iron", vt, [0, 0.3, 0], [0.16, 0.6, 0.16]);
    for (const s of [0.06, 0.5]) i.put("cyl", "iron", It, [0, s, 0], [0.24, 0.05, 0.24]);
    i.put("ring", "iron", Te[e % 3], [0, 0.68, 0], [0.2, 0.2, 0.22], [Tt, 0, 0]);
    for (const s of [0, Tt]) i.put("slab", "iron", Te[e % 3], [0, 0.68, 0], [0.36, 0.025, 0.035], [0, s, 0]);
  },
  oven(i) {
    i.put("box", "stone", i.stone, [0, 0.42, -0.18], [0.86, 0.84, 0.5]), i.put("box", "dark", te, [0, 0.36, 0.06], [0.4, 0.34, 0.06]), i.put("slab", "iron", vt, [0.32, 0.36, 0.14], [0.03, 0.36, 0.3]), i.put("box", "stone", i.stone, [0, 1.05, -0.28], [0.34, 0.5, 0.3]), i.put("ball", "clay", 11106623, [0, 0.24, 0.05], [0.24, 0.12, 0.12]);
  },
  booth(i) {
    i.put("slab", "wood", _t, [0, 0.5, -0.1], [0.95, 0.06, 0.4]), i.put("slab", "wood", Ut, [0, 0.25, -0.1], [0.92, 0.5, 0.05]);
    for (let t = 0; t < 6; t++) i.put("cyl", "iron", vt, [-0.4 + t * 0.16, 0.85, -0.1], [0.03, 0.64, 0.03]);
    i.put("slab", "iron", vt, [0, 1.18, -0.1], [0.95, 0.05, 0.06]);
  },
  hooks(i, t, e) {
    i.put("slab", "wood", _t, [0, 0.95, -0.42], [0.95, 0.1, 0.05]);
    for (let s = 0; s < 4; s++) {
      const o = -0.36 + s * 0.24;
      if (i.put("ring", "iron", It, [o, 0.9, -0.36], 0.05), e && s === 2) {
        i.put("slab", "cloth", wa, [o, 0.78, -0.37], [0.08, 0.12, 0.01]);
        continue;
      }
      i.put(s % 2 ? "box" : "cone", s % 2 ? "cloth" : "iron", [7036747, vt, 8014394, 5858411][(s + t) % 4], [o, 0.68, -0.36], [0.15, 0.3, 0.09]);
    }
  },
  target(i, t) {
    i.put("cyl", "wood", Ut, [0, 0.78, -0.3], [0.66, 0.08, 0.66], [Tt, 0, 0]), i.put("ring", "cloth", Te[0], [0, 0.78, -0.25], [0.24, 0.24, 0.08]), i.put("cyl", "cloth", Te[0], [0, 0.78, -0.255], [0.1, 0.02, 0.1], [Tt, 0, 0]), i.put("slab", "dark", te, [0.08, 0.86, -0.25], [0.02, 0.42, 0.01], [0, 0, 0.5 + t % 3 * 0.3]);
    for (const e of [-0.2, 0.2]) i.put("slab", "wood", _t, [e, 0.28, -0.32], [0.05, 0.56, 0.05]);
  },
  bench(i) {
    i.put("slab", "wood", Ut, [0, 0.34, 0], [0.95, 0.06, 0.32]), Ma(i, 0.4, 0.1, 0.34);
    for (let t = 0; t < 9; t++) i.put("slab", "dark", te, [-0.36 + t * 0.09, 0.372, 0.02], [0.012, 4e-3, 0.14]);
  },
  specimen(i) {
    i.put("cyl", "stone", i.stone, [0, 0.3, 0], [0.44, 0.6, 0.44]), i.put("rock", "glass", 14866175, [0, 0.74, 0], [0.18, 0.28, 0.18]), i.put("ball", "glass", 14674674, [0, 0.74, 0], [0.42, 0.44, 0.42]), i.put("cyl", "iron", It, [0, 0.61, 0], [0.48, 0.04, 0.48]);
  },
  tray(i, t, e) {
    i.put("slab", "wood", Ut, [0, 0.44, 0], [0.62, 0.05, 0.42]), Ma(i, 0.26, 0.16, 0.44);
    for (let s = 0; s < 6; s++) i.put("rock", "glass", Te[e % 3], [-0.2 + s % 3 * 0.2, 0.51, s < 3 ? -0.08 : 0.1], 0.11);
  },
  fossil(i, t, e) {
    if (i.put("box", "stone", i.stone, [0, 0.6, -0.4], [0.95, 1.05, 0.16]), e === 0) for (let s = 0; s < 4; s++) i.put("ring", "bone", ee, [s * 0.015, 0.62, -0.31], [0.32 - s * 0.075, 0.32 - s * 0.075, 0.1]);
    else if (e === 1) {
      for (let s = 0; s < 6; s++) i.put("slab", "bone", ee, [-0.3 + s * 0.12, 0.62 + Math.sin(s) * 0.05, -0.3], [0.1, 0.34 - s * 0.03, 0.03], [0, 0, 0.35]);
      i.put("cone", "bone", ee, [-0.38, 0.6, -0.3], [0.16, 0.22, 0.05], [0, 0, Tt]);
    } else {
      i.put("ball", "bone", ee, [0, 0.5, -0.3], [0.13, 0.2, 0.05]);
      for (const s of [-1, 1]) for (let o = 0; o < 3; o++) i.put("cyl", "bone", ee, [s * (0.2 + o * 0.03), 0.72 - o * 0.12, -0.3], [0.025, 0.38, 0.025], [0, 0, s * (0.9 + o * 0.25)]);
    }
  },
  lift(i) {
    i.put("slab", "wood", _t, [0, 0.1, 0], [0.92, 0.08, 0.92], [0.05, 0, 0.09]);
    for (const t of [-0.42, 0.42]) for (const e of [-0.42, 0.42]) i.put("slab", "iron", vt, [t, 0.66, e], [0.05, 1.15, 0.05], [0, 0, 0.09]);
    for (const t of [-0.42, 0.42]) i.put("slab", "iron", vt, [-0.05, 1.24, t], [0.92, 0.05, 0.05], [0, 0, 0.09]);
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
    i.put("cyl", "iron", It, [-0.16, 0.36, -0.1], [0.2, 0.46, 0.2], [0, 0, Tt]), i.put("ball", "iron", vt, [0.08, 0.36, -0.1], 0.24), i.put("cyl", "iron", It, [0.27, 0.36, -0.1], [0.16, 0.32, 0.16], [0, 0, Tt]);
    for (let e = 0; e < 3; e++) i.put("slab", "iron", vt, [0.48, 0.36, -0.18 + e * 0.08], [0.18, 0.04, 0.05], [0, 0, (t % 2 ? 1 : -1) * 0.2]);
  },
  press(i, t, e) {
    i.put("box", "iron", vt, [0, 0.25, -0.2], [0.6, 0.5, 0.42]);
    for (const s of [-0.24, 0.24]) i.put("cyl", "iron", vt, [s, 0.8, -0.2], [0.07, 0.6, 0.07]);
    i.put("slab", "iron", vt, [0, 1.1, -0.2], [0.62, 0.1, 0.24]), i.put("cyl", "iron", It, [0, 0.86, -0.2], [0.12, 0.42, 0.12]), i.put("cyl", "iron", Ge, [0, 0.53, -0.1], [0.24 - e * 0.03, 0.04, 0.24 - e * 0.03]), i.put("slab", "wood", Ut, [0, 1.18, -0.2], [0.8, 0.04, 0.05], [0, 0.4 + e * 0.5, 0]);
  },
  clock(i) {
    i.put("box", "wood", Ut, [0, 0.6, -0.32], [0.42, 1.2, 0.26]), i.put("cone", "wood", _t, [0, 1.3, -0.32], [0.56, 0.22, 0.36]), i.put("cyl", "bone", ee, [0, 0.98, -0.18], [0.3, 0.02, 0.3], [Tt, 0, 0]), i.put("slab", "dark", te, [-0.045, 1, -0.165], [0.02, 0.1, 0.01], [0, 0, 1.3]), i.put("slab", "dark", te, [0.05, 1.02, -0.165], [0.015, 0.12, 0.01], [0, 0, -1.1]), i.put("cyl", "iron", It, [0, 0.46, -0.18], [0.14, 0.02, 0.14], [Tt, 0, 0]), i.put("slab", "iron", It, [0, 0.62, -0.18], [0.015, 0.3, 0.01]);
  },
  mirror(i) {
    i.put("cyl", "iron", vt, [0, 0.3, 0], [0.07, 0.6, 0.07]), i.put("cyl", "iron", vt, [0, 0.03, 0], [0.4, 0.06, 0.4]), i.put("cyl", "iron", It, [0, 0.8, 0], [0.76, 0.05, 0.76], [0.95, 0, 0]), i.put("cyl", "glass", 15266807, [0, 0.82, 0.02], [0.68, 0.05, 0.68], [0.95, 0, 0]);
  },
  fern(i, t) {
    i.put("cyl", "clay", 9067068, [0, 0.12, 0], [0.3, 0.24, 0.3]);
    for (let e = 0; e < 8; e++) {
      const s = e * 0.785 + t;
      i.put("cone", "cloth", e % 2 ? 10271114 : 8363892, [Math.cos(s) * 0.17, 0.38, Math.sin(s) * 0.17], [0.07, 0.42, 0.025], [Math.sin(s) * 0.75, 0, -Math.cos(s) * 0.75]);
    }
  },
  brazier(i) {
    for (let t = 0; t < 3; t++) i.put("cyl", "iron", vt, [Math.cos(t * 2.1) * 0.16, 0.2, Math.sin(t * 2.1) * 0.16], [0.04, 0.42, 0.04]);
    i.put("cyl", "iron", vt, [0, 0.42, 0], [0.5, 0.14, 0.5]), i.put("ring", "iron", It, [0, 0.49, 0], [0.26, 0.26, 0.3], [Tt, 0, 0]);
    for (let t = 0; t < 5; t++) i.put("rock", "glow", 16742954, [Math.cos(t * 1.3) * 0.12, 0.52, Math.sin(t * 1.3) * 0.12], 0.12);
    i.put("cone", "glow", 16752704, [0, 0.66, 0], [0.17, 0.3, 0.17]);
  },
  boat(i) {
    for (const t of [-1, 1]) for (let e = 0; e < 3; e++) i.put("slab", "wood", e % 2 ? _t : Ut, [t * (0.1 + e * 0.07), 0.08 + e * 0.09, 0], [0.09, 0.03, 0.92 - e * 0.04], [0, 0, t * (0.5 + e * 0.25)]);
    for (const t of [-0.25, 0.2]) i.put("slab", "wood", Ut, [0, 0.24, t], [0.44, 0.03, 0.1]);
    i.put("cone", "wood", _t, [0, 0.2, 0.52], [0.24, 0.24, 0.2], [Tt, 0, 0]);
  },
  mask(i, t, e) {
    i.put("box", "stone", i.stone, [0, 0.35, -0.2], [0.34, 0.7, 0.3]), i.put("ball", "glass", 2301995, [0, 0.95, -0.16], [0.32, 0.42, 0.16]);
    for (const s of [-0.07, 0.07]) (e !== 2 || s < 0) && i.put("slab", "bone", ee, [s, 1, -0.08], [0.07, e === 1 ? 0.012 : 0.035, 0.01]);
    i.put("slab", "bone", ee, [0, 0.86, -0.085], [0.08, e === 0 ? 0.08 : 0.015, 0.01]), i.put("slab", "iron", Ge, [0, 0.55, -0.045], [0.24, 0.07, 0.01]);
  },
  crown(i, t, e) {
    i.put("cyl", "stone", i.stone, [0, 0.3, 0], [0.42, 0.6, 0.42]);
    const s = e === 0 ? "iron" : e === 1 ? "glass" : "bone", o = e === 0 ? Ge : e === 1 ? 16770752 : ee;
    i.put("ring", s, o, [0, 0.67, 0], [0.17, 0.17, 0.24], [Tt + 0.12, 0, 0]);
    for (let a = 0; a < 5; a++) a !== e + 1 && i.put("cone", s, o, [Math.cos(a * 1.257) * 0.16, 0.76, Math.sin(a * 1.257) * 0.16], [0.06, 0.17, 0.06]);
  },
  plate(i) {
    i.put("cyl", "stone", i.stone, [0, 0.3, 0], [0.4, 0.6, 0.4]), i.put("cyl", "iron", It, [0, 0.65, 0.02], [0.66, 0.05, 0.66], [0.3, 0, 0]);
    for (let t = 0; t < 4; t++) i.put("slab", "dark", te, [-0.12 + t % 2 * 0.24, 0.69 - (t > 1 ? 0.07 : 0), t > 1 ? 0.16 : -0.08], [0.16, 6e-3, 0.02], [0.3, t % 2 ? 0.5 : -0.3, 0]);
  },
  telescope(i) {
    for (let t = 0; t < 3; t++) i.put("cyl", "wood", Ut, [Math.cos(t * 2.1) * 0.14, 0.4, Math.sin(t * 2.1) * 0.14], [0.035, 0.84, 0.035], [-Math.sin(t * 2.1) * 0.3, 0, Math.cos(t * 2.1) * 0.3]);
    i.put("cyl", "iron", It, [0, 0.9, 0.05], [0.13, 0.62, 0.13], [Tt - 0.25, 0, 0]), i.put("cyl", "iron", It, [0, 0.98, 0.36], [0.17, 0.08, 0.17], [Tt - 0.25, 0, 0]), i.put("cyl", "glass", 13624558, [0, 0.99, 0.41], [0.14, 0.02, 0.14], [Tt - 0.25, 0, 0]);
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
    i.put("cyl", "wood", _t, [0, 0.22, 0], [0.46, 0.44, 0.46]), i.put("cyl", "iron", It, [0, 0.66, 0], [0.05, 0.44, 0.05]);
    for (let e = 0; e < 6; e++) {
      const s = e * 1.05 + t;
      i.put("cyl", "iron", It, [Math.cos(s) * 0.1, 0.8 + e % 3 * 0.06, Math.sin(s) * 0.1], [0.02, 0.26, 0.02], [Math.sin(s), 0, -Math.cos(s)]), i.put(e % 2 ? "ball" : "slab", e % 2 ? "glass" : "iron", e % 2 ? 12447479 : Ge, [Math.cos(s) * 0.22, 0.86 + e % 3 * 0.06, Math.sin(s) * 0.22], [0.06, 0.09, 0.03]);
    }
    i.put("ball", "clay", Zd, [0.16, 0.48, 0.1], 0.05);
  }
}, $ = {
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
function ut(i, t) {
  const e = Math.sin(i * 12.9898 + t * 78.233) * 43758.5453;
  return e - Math.floor(e);
}
function Fe(i, t, e = 0.11, s = 0) {
  const o = [s, 0, 0], a = (n, r, l) => Us(t, o, n * e, r * e, l * e);
  i.put("ball", "bone", $.bone, t, [e * 1.15, e, e * 1.1], o), i.put("ball", "bone", $.boneOld, a(0, -0.35, 0.25), [e * 0.78, e * 0.42, e * 0.76], o);
  for (const n of [-1, 1])
    i.put("ball", "dark", $.char, a(n * 0.26, 0.02, 0.49), [e * 0.28, e * 0.3, e * 0.12], o), i.put("ball", "bone", $.bone, a(n * 0.4, -0.22, 0.35), [e * 0.24, e * 0.18, e * 0.3], o);
  i.put("ball", "dark", $.char, a(0, -0.2, 0.51), [e * 0.14, e * 0.18, e * 0.1], o), i.put("slab", "dark", $.char, a(0, -0.38, 0.52), [e * 0.46, e * 0.045, e * 0.06], o);
}
function Us(i, t, e, s, o) {
  const a = new h.Vector3(e, s, o).applyEuler(new h.Euler(...t));
  return [i[0] + a.x, i[1] + a.y, i[2] + a.z];
}
function xi(i, t, e) {
  i.put("cyl", "bone", $.boneOld, Us(t, e, 0, 0, -0.035), [0.025, 0.22, 0.025], e), i.put("cyl", "bone", $.bone, Us(t, e, 0, 0, 0.055), [0.018, 0.16, 0.018], e);
  const s = new h.Euler().setFromQuaternion(
    new h.Quaternion().setFromEuler(new h.Euler(...e)).multiply(new h.Quaternion().setFromAxisAngle(new h.Vector3(1, 0, 0), Math.PI / 2))
  ), o = [s.x, s.y, s.z];
  for (let a = 0; a < 3; a++) {
    const n = 0.055 - a * 0.055, r = 0.18 - a * 0.015;
    i.put("ring", "bone", a === 1 ? $.boneOld : $.bone, Us(t, e, 0, n, 5e-3), [r, 0.13, 0.13], o);
  }
}
function Lt(i, t, e, s, o = $.bone) {
  i.put("cyl", "bone", o, t, [0.035, e, 0.035], s);
}
const xa = {
  ...Jd,
  grave_open(i, t) {
    i.put("box", "stone", st(i.stone, 0.85), [-0.24, 0.07, 0], [0.09, 0.14, 0.86]), i.put("box", "stone", st(i.stone, 0.85), [0.24, 0.07, 0], [0.09, 0.14, 0.86]), i.put("box", "stone", st(i.stone, 0.8), [0, 0.07, 0.4], [0.42, 0.14, 0.08]), i.put("box", "stone", st(i.stone, 0.8), [0, 0.07, -0.4], [0.42, 0.14, 0.08]), i.put("slab", "dark", $.char, [0, 0.03, 0], [0.4, 0.02, 0.74]), i.put("slab", "stone", i.stone, [0.37, 0.12, 0.02 + ut(t, 1) * 0.04], [0.42, 0.05, 0.84], [0, 0, -0.5]);
  },
  shield(i, t) {
    i.put("cyl", "iron", $.iron, [0, 0.32, 0], [0.52, 0.04, 0.52], [Math.PI / 2 - 0.14, 0, 0]), i.put("ball", "iron", $.bronze, [0, 0.33, 0.035], [0.13, 0.13, 0.08]), i.put("ring", "iron", $.bronze, [0, 0.32, 0.015], [0.5, 0.5, 0.5], [-0.14, 0, 0]), i.put("cyl", "wood", $.woodOld, [0.1, 0.26, -0.18], [0.035, 0.66, 0.035], [0.7, 0, 0.1 + ut(t, 1) * 0.2]);
  },
  machine(i, t) {
    i.put("box", "iron", $.iron, [0, 0.16, -0.12], [0.62, 0.3, 0.34]), i.put("cyl", "iron", $.bronze, [-0.14, 0.42, -0.12], [0.2, 0.36, 0.2], [0, 0, 0.2]), i.put("ring", "iron", $.iron, [0.22, 0.4, 0], [0.4, 0.4, 0.4], [0.3, 0.5, 0]), i.put("cyl", "iron", $.bronze, [0.2, 0.05, 0.24], [0.06, 0.44, 0.06], [Math.PI / 2, 0, 1 + ut(t, 1)]), i.put("box", "iron", st($.iron, 0.7), [-0.24, 0.04, 0.22], [0.16, 0.05, 0.12], [0, ut(t, 2) * 3, 0]);
  },
  candle_heap(i, t) {
    for (let e = 0; e < 13; e++) {
      const s = ut(t, e) * Math.PI * 2, o = 0.05 + ut(t, e + 20) * 0.27, a = 0.05 + ut(t, e + 40) * 0.1;
      i.put("cyl", "wax", st($.wax, 0.7 + ut(t, e + 60) * 0.3), [Math.cos(s) * o, a / 2 + (0.3 - o) * 0.25, Math.sin(s) * o], [0.05, a, 0.05], e % 4 === 0 ? [1.4, s, 0] : [0, 0, 0]);
    }
  },
  brazier_cold(i) {
    i.put("cyl", "iron", $.iron, [0, 0.16, 0], [0.06, 0.3, 0.06]), i.put("cyl", "iron", $.iron, [0, 0.02, 0], [0.24, 0.04, 0.24]), i.put("cyl", "iron", st($.iron, 0.85), [0, 0.34, 0], [0.32, 0.12, 0.32]), i.put("ball", "stone", 9273444, [0, 0.39, 0], [0.27, 0.09, 0.27]);
  },
  portrait(i, t) {
    const e = [-0.2, 0, (ut(t, 1) - 0.5) * 0.12];
    i.put("box", "wood", $.gold, [0, 0.34, -0.3], [0.46, 0.62, 0.05], e), i.put("box", "wood", st($.woodOld, 0.7), [0, 0.34, -0.272], [0.36, 0.52, 0.04], e), i.put("ball", "wood", st($.wood, 1.35), [0, 0.4, -0.262], [0.16, 0.2, 0.03], e), i.put("box", "cloth", 4927290, [0, 0.2, -0.245], [0.26, 0.14, 0.03], e);
  },
  torch_stub(i, t) {
    const e = ut(t, 1) * 3;
    i.put("cyl", "wood", $.woodOld, [0, 0.035, 0], [0.05, 0.2, 0.05], [Math.PI / 2, 0, e]), i.put("ball", "dark", $.char, [Math.sin(-e) * 0.1, 0.04, Math.cos(e) * 0.1], [0.08, 0.07, 0.08]);
  },
  vigil_lamp(i, t, e) {
    i.put("cyl", "stone", i.stone, [0, 0.03, 0], [0.28, 0.06, 0.28]), i.put("cyl", "wood", $.wood, [0, 0.3, 0], [0.08, 0.52, 0.08]), i.put("cyl", "iron", $.bronze, [0, 0.6, 0], [0.2, 0.08, 0.2]), i.put("ball", "glow", 16762219, [0, 0.69, 0], [0.07, 0.13, 0.07]);
    for (let s = 0; s <= e; s++) i.put("ring", "bone", $.chalk, [0, 0.18 + s * 0.085, 0], [0.13, 0.13, 0.1], [Math.PI / 2, 0, 0]);
  },
  skeleton_sit(i, t) {
    i.put("ball", "bone", $.boneOld, [0, 0.07, -0.12], [0.18, 0.1, 0.14]), xi(i, [0, 0.24, -0.16], [-0.35, 0, 0]), Fe(i, [0.05, 0.44, -0.1], 0.1, 0.5 + ut(t, 1) * 0.3), Lt(i, [-0.07, 0.05, 0.08], 0.36, [Math.PI / 2, 0, 0.15]), Lt(i, [0.07, 0.05, 0.08], 0.34, [Math.PI / 2, 0, -0.2]), Lt(i, [-0.15, 0.16, -0.06], 0.26, [0.6, 0, 0.5]), Lt(i, [0.16, 0.1, 0], 0.24, [1.2, 0, -0.4]);
  },
  skeleton_lie(i, t) {
    Fe(i, [0, 0.07, 0.36], 0.1, -1.2), xi(i, [0, 0.07, 0.1], [-Math.PI / 2, 0, 0.2]), i.put("ball", "bone", $.boneOld, [0, 0.05, -0.14], [0.17, 0.08, 0.12]), Lt(i, [-0.08, 0.03, -0.36], 0.36, [Math.PI / 2, 0, 0.1 + ut(t, 2) * 0.2]), Lt(i, [0.08, 0.03, -0.34], 0.34, [Math.PI / 2, 0, -0.15]), Lt(i, [-0.22, 0.03, 0.12], 0.28, [Math.PI / 2, 0, 0.9]), Lt(i, [0.24, 0.03, 0.2], 0.26, [Math.PI / 2, 0, -1.3 + ut(t, 3)]);
  },
  skeleton_kneel(i) {
    Lt(i, [-0.07, 0.06, -0.1], 0.3, [Math.PI / 2, 0, 0]), Lt(i, [0.07, 0.06, -0.1], 0.3, [Math.PI / 2, 0, 0]), i.put("ball", "bone", $.boneOld, [0, 0.16, -0.18], [0.17, 0.1, 0.13]), xi(i, [0, 0.22, 0.02], [1, 0, 0]), Fe(i, [0, 0.12, 0.22], 0.1, 1.2), Lt(i, [-0.12, 0.08, 0.16], 0.22, [1.4, 0, 0.2]), Lt(i, [0.12, 0.08, 0.16], 0.22, [1.4, 0, -0.2]);
  },
  barricade(i, t) {
    i.put("slab", "wood", $.wood, [0, 0.26, -0.2], [0.86, 0.5, 0.06], [0.08, ut(t, 1) * 0.2 - 0.1, 0]), i.put("cyl", "wood", $.woodOld, [-0.36, 0.24, -0.05], [0.05, 0.34, 0.05], [Math.PI / 2, 0, 0]), i.put("cyl", "wood", $.woodOld, [0.36, 0.24, -0.05], [0.05, 0.34, 0.05], [Math.PI / 2, 0, 0]);
    for (let e = 0; e < 3; e++)
      i.put("slab", "wood", st($.wood, 0.85 + e * 0.12), [0, 0.1 + e * 0.16, -0.16], [0.82, 0.145, 0.025], [0.08, 0, 0]);
    i.put("slab", "wood", $.woodOld, [0, 0.26, -0.135], [0.07, 0.48, 0.025], [0.08, 0, -0.65]), i.put("box", "wood", st($.wood, 1.2), [0.25, 0.16, 0.12], 0.3, [0, 0.4, 0]), i.put("slab", "wood", $.woodOld, [-0.15, 0.02, 0.25], [0.7, 0.03, 0.09], [0, 0.6, 0]), i.put("slab", "wood", $.woodOld, [-0.05, 0.045, 0.32], [0.6, 0.03, 0.08], [0, -0.3, 0]);
  },
  candle_out(i, t) {
    const e = 0.06 + ut(t, 1) * 0.08;
    i.put("cyl", "clay", $.wax, [0, e / 2, 0], [0.04, e, 0.04]), i.put("cyl", "dark", $.char, [0, e + 0.012, 0], [6e-3, 0.025, 6e-3]), i.put("cyl", "clay", st($.wax, 0.9), [0, 4e-3, 0], [0.08, 8e-3, 0.08]);
  },
  shrine_broken(i, t) {
    i.put("box", "stone", st(i.stone, 0.85), [0, 0.22, 0], [0.42, 0.44, 0.34]), i.put("rock", "stone", i.stone, [0.12, 0.5, 0.02], 0.14), i.put("rock", "stone", st(i.stone, 0.8), [0.3, 0.06, 0.24], 0.12), i.put("cone", "stone", st(i.stone, 1.1), [-0.26, 0.07, 0.24], [0.12, 0.3, 0.12], [0, 0, Math.PI / 2 + ut(t, 4) * 0.3]), i.put("ball", "stone", st(i.stone, 1.08), [-0.42, 0.075, 0.24], [0.11, 0.12, 0.11]), i.put("slab", "stone", st(i.stone, 0.7), [-0.16, 0.08, 0.24], [0.035, 0.13, 0.14]), i.put("ring", "stone", st(i.stone, 1.15), [0, 0.3, 0.18], [0.12, 0.12, 0.04]);
  },
  bedroll(i) {
    i.put("slab", "cloth", $.cloth, [0, 0.025, 0], [0.42, 0.05, 0.9]), i.put("slab", "cloth", st($.cloth, 1.15), [0, 0.054, -0.23], [0.32, 0.02, 0.22]), i.put("cyl", "cloth", st($.cloth, 0.8), [0, 0.07, 0.4], [0.12, 0.42, 0.12], [0, 0, Math.PI / 2]);
    for (const t of [-0.13, 0.13]) i.put("slab", "cloth", $.clothDark, [t, 0.13, 0.4], [0.035, 0.012, 0.13]);
  },
  cold_fire(i, t) {
    for (let e = 0; e < 7; e++) {
      const s = e / 7 * Math.PI * 2;
      i.put("rock", "stone", st(i.stone, 0.7 + ut(t, e) * 0.3), [Math.cos(s) * 0.24, 0.04, Math.sin(s) * 0.24], 0.1);
    }
    i.put("cyl", "dark", $.ash, [0, 6e-3, 0], [0.36, 0.012, 0.36]), i.put("cyl", "dark", $.char, [0, 0.05, 0], [0.04, 0.3, 0.04], [Math.PI / 2, 0.5, 0.3]), i.put("cyl", "dark", $.char, [0.02, 0.05, 0.02], [0.035, 0.26, 0.035], [Math.PI / 2, 2.1, -0.3]);
  },
  pack(i) {
    i.put("box", "cloth", $.clothDark, [0, 0.13, 0], [0.26, 0.26, 0.18], [0.2, 0, 0]), i.put("slab", "cloth", $.cloth, [0, 0.22, 0.1], [0.24, 0.1, 0.025], [0.2, 0, 0]);
    for (const t of [-0.075, 0.075])
      i.put("slab", "cloth", st($.clothDark, 0.65), [t, 0.15, 0.115], [0.025, 0.19, 0.018]), i.put("slab", "iron", $.iron, [t, 0.12, 0.127], [0.035, 0.025, 8e-3]);
    i.put("cyl", "cloth", $.cloth, [0, 0.29, -0.015], [0.065, 0.24, 0.065], [0, 0, Math.PI / 2]);
  },
  page(i) {
    i.put("slab", "cloth", 9275256, [0, 6e-3, 0], [0.18, 0.01, 0.24], [0, 0.3, 0]), i.put("rock", "stone", i.stone, [0.04, 0.035, 0.03], 0.07);
  },
  chains(i) {
    for (let t = 0; t < 2; t++) {
      const e = t ? 0.16 : -0.16;
      i.put("ring", "iron", $.iron, [e, 0.55, -0.44], [0.08, 0.08, 0.08]);
      for (let s = 0; s < 4; s++) i.put("ring", "iron", st($.iron, 0.9), [e * (1 - s * 0.2), 0.45 - s * 0.11, -0.44 + s * 0.03], [0.05, 0.05, 0.05], [0, s % 2 ? Math.PI / 2 : 0, 0]);
      i.put("ring", "iron", $.iron, [e * 0.3, 0.02, -0.3], [0.08, 0.08, 0.08], [Math.PI / 2, 0, 0]);
    }
  },
  tally(i) {
    i.put("ring", "bone", $.chalk, [0, 0.72, -0.49], [0.1, 0.1, 0.01]), i.put("cone", "bone", $.chalk, [0, 0.72, -0.488], [0.04, 0.1, 0.01]);
    for (let t = 0; t < 2; t++) for (let e = 0; e < 6; e++) i.put("slab", "bone", $.chalk, [-0.15 + e * 0.06, 0.5 - t * 0.09, -0.488], [0.012, 0.06, 5e-3], [0, 0, 0.2]);
  },
  pick(i, t) {
    i.put("cyl", "wood", $.wood, [0, 0.03, 0], [0.03, 0.6, 0.03], [Math.PI / 2, 0, 0]), i.put("box", "iron", $.iron, [0, 0.035, 0.27], [0.075, 0.055, 0.07]);
    for (const e of [-1, 1]) i.put("cone", "iron", $.iron, [e * 0.1, 0.035, 0.27], [0.055, 0.2, 0.045], [0, 0, -e * (Math.PI / 2 + ut(t, 1) * 0.1)]);
  },
  lantern_crushed(i) {
    i.put("slab", "iron", $.iron, [0, 0.025, 0], [0.17, 0.025, 0.16], [0, 0.4, 0.1]), i.put("slab", "iron", $.iron, [0.02, 0.1, 0], [0.15, 0.025, 0.14], [0.25, 0.4, 0.3]);
    for (const t of [-0.06, 0.06]) i.put("cyl", "iron", $.iron, [t, 0.06, 0.055], [0.012, 0.1, 0.012], [0.3, 0, t < 0 ? 0.3 : -0.35]);
    i.put("ring", "iron", $.iron, [0, 0.11, 0], [0.06, 0.06, 0.06]), i.put("ball", "glass", 14209200, [0.12, 0.01, 0.08], [0.04, 0.01, 0.03]), i.put("ball", "glass", 14209200, [-0.1, 0.01, 0.1], [0.03, 0.01, 0.04]);
  },
  rubble(i, t) {
    for (let e = 0; e < 6; e++) {
      const s = ut(t, e) * Math.PI * 2, o = ut(t, e + 9) * 0.3;
      i.put("rock", "stone", st(i.stone, 0.75 + ut(t, e + 3) * 0.3), [Math.cos(s) * o, 0.08 + (e < 2 ? 0.1 : 0), Math.sin(s) * o], 0.14 + ut(t, e + 5) * 0.12);
    }
  },
  alembic(i, t) {
    i.put("ball", "glass", 10135706, [0, 0.62, 0], [0.12, 0.12, 0.12]), i.put("cone", "glass", 10135706, [0, 0.72, 0], [0.04, 0.14, 0.04], [0, 0, 0.6 + ut(t, 1)]), i.put("cyl", "dark", 2893344, [0, 0.58, 0], [0.13, 0.03, 0.13]);
  },
  stain(i, t) {
    i.put("cyl", "dark", 2300953, [0, 3e-3, 0], [0.5 + ut(t, 1) * 0.3, 4e-3, 0.36 + ut(t, 2) * 0.2]);
  },
  crate_broken(i, t) {
    i.put("slab", "wood", $.woodOld, [0, 0.02, 0], [0.34, 0.04, 0.34]), i.put("slab", "wood", $.wood, [-0.15, 0.14, 0], [0.035, 0.25, 0.34], [0, 0, 0.06]), i.put("slab", "wood", st($.wood, 1.1), [0, 0.14, -0.15], [0.34, 0.25, 0.035]), i.put("slab", "wood", $.woodOld, [0.13, 0.09, 0], [0.035, 0.14, 0.3], [0, 0, -0.2]);
    for (const e of [0.07, 0.2]) i.put("slab", "wood", $.woodOld, [0, e, -0.13], [0.32, 0.025, 0.015]);
    i.put("slab", "wood", $.woodOld, [0.25, 0.015, 0.2], [0.36, 0.025, 0.08], [0, ut(t, 2) * 3, 0]), i.put("slab", "wood", $.woodOld, [-0.22, 0.015, 0.26], [0.32, 0.025, 0.07], [0, ut(t, 3) * 3, 0]), i.put("slab", "wood", st($.woodOld, 0.8), [-0.05, 0.31, 0.05], [0.34, 0.025, 0.1], [0.4, 0.3, 0]);
  },
  chalk_circle(i) {
    for (let e = 0; e < 16; e++) {
      if (e === 3 || e === 4) continue;
      const s = e / 16 * Math.PI * 2;
      i.put("slab", "bone", $.chalk, [Math.cos(s) * 0.95, 4e-3, Math.sin(s) * 0.95], [0.38, 6e-3, 0.035], [0, -s + Math.PI / 2, 0]);
    }
    i.put("cyl", "bone", $.chalk, [0, 4e-3, 0], [0.12, 6e-3, 0.12]);
  },
  bone_pile(i, t) {
    for (let e = 0; e < 9; e++) {
      const s = ut(t, e) * Math.PI * 2, o = ut(t, e + 20) * 0.28;
      Lt(i, [Math.cos(s) * o, 0.03 + e % 3 * 0.03, Math.sin(s) * o], 0.2 + ut(t, e + 40) * 0.15, [Math.PI / 2, s, ut(t, e + 60) * 0.6], e % 2 ? $.bone : $.boneOld);
    }
    Fe(i, [0.05, 0.14, 0], 0.09, 0.8), Fe(i, [-0.18, 0.06, 0.15], 0.08, -0.6);
  },
  nest(i, t) {
    for (let e = 0; e < 14; e++) {
      const s = e / 14 * Math.PI * 2;
      i.put("cyl", "wood", st(7232058, 0.7 + ut(t, e) * 0.4), [Math.cos(s) * 0.3, 0.05, Math.sin(s) * 0.3], [0.025, 0.36, 0.025], [Math.PI / 2, -s + 0.4, 0.15]);
    }
    i.put("cyl", "cloth", 3945254, [0, 0.02, 0], [0.5, 0.03, 0.5]), Fe(i, [0.06, 0.07, -0.04], 0.07, 1.4);
  },
  lamp_pole(i) {
    i.put("cyl", "wood", $.wood, [0, 0.03, 0], [0.03, 0.95, 0.03], [Math.PI / 2, 0, 0]), i.put("ring", "iron", $.iron, [0, 0.04, 0.5], [0.05, 0.05, 0.05], [Math.PI / 2, 0, 0]), i.put("ring", "iron", $.bronze, [0.18, 0.01, -0.12], [0.05, 0.05, 0.05], [Math.PI / 2, 0, 0]);
  },
  desk(i) {
    i.put("slab", "wood", $.wood, [0, 0.5, -0.2], [0.8, 0.05, 0.42]);
    for (const [t, e] of [[-0.36, -0.38], [0.36, -0.38], [-0.36, -0.02], [0.36, -0.02]]) i.put("slab", "wood", $.woodOld, [t, 0.25, e], [0.05, 0.5, 0.05]);
    i.put("slab", "cloth", 10261893, [0.05, 0.53, -0.2], [0.34, 6e-3, 0.26], [0, 0.15, 0]), i.put("cyl", "dark", $.char, [-0.28, 0.56, -0.28], [0.05, 0.07, 0.05]);
  },
  table_long(i) {
    i.put("slab", "wood", $.wood, [0, 0.5, 0], [1.6, 0.06, 0.62]);
    for (const t of [-0.72, 0.72]) for (const e of [-0.24, 0.24]) i.put("slab", "wood", $.woodOld, [t, 0.25, e], [0.06, 0.5, 0.06]);
    i.put("slab", "cloth", 5910058, [0, 0.535, 0], [1.4, 8e-3, 0.3]);
  },
  goblet(i) {
    i.put("cyl", "iron", $.gold, [0, 0.58, 0], [0.045, 0.08, 0.045]), i.put("cyl", "iron", $.gold, [0, 0.54, 0], [0.06, 0.01, 0.06]);
  },
  chair_turned(i) {
    i.put("slab", "wood", $.wood, [0, 0.3, 0], [0.4, 0.05, 0.4]), i.put("slab", "wood", $.wood, [0, 0.62, -0.18], [0.4, 0.6, 0.05]);
    for (const [t, e] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) i.put("slab", "wood", $.woodOld, [t, 0.15, e], [0.04, 0.3, 0.04]);
  },
  shoes(i, t) {
    for (const e of [-0.07, 0.07])
      i.put("box", "cloth", 3812642, [e, 0.04, 0], [0.1, 0.08, 0.22], [0, ut(t, e > 0 ? 1 : 2) * 0.2 - 0.1, 0]), i.put("cyl", "dark", $.ash, [e, 0.085, -0.03], [0.07, 0.01, 0.09]);
  }
};
function tu(i, t) {
  const e = t.width;
  for (const s of t.stories ?? [])
    [...s.props, ...s.room?.awayProp ? [s.room.awayProp] : []].forEach((o, a) => {
      const n = Math.round(o.x), r = Math.round(o.y), l = r * e + n, c = n * 31 + r * 17 + a;
      i.atPoint(o.x, o.y, o.r, l), xa[o.k]?.(i, c, o.v ?? 0);
    });
  [...t.strange?.props ?? [], ...t.meeting?.props ?? []].forEach((s, o) => {
    const a = Math.round(s.x), n = Math.round(s.y);
    i.atPoint(s.x, s.y, s.r, n * e + a), xa[s.k]?.(i, a * 31 + n * 17 + o, s.v ?? 0);
  });
}
function ie(i, t) {
  const e = [];
  return i.rows.forEach((s, o) => [...s].forEach((a, n) => a === t && e.push({ x: i.x + n, y: i.y + o }))), e;
}
function eu(i, t, e, s, o) {
  const a = t.landmark;
  if (!a) return;
  const n = t.width, r = a.x + (a.w - 1) / 2, l = a.y + (a.h - 1) / 2, c = Math.round(l) * n + Math.round(r), d = a.w >= a.h, u = d ? 0 : Math.PI / 2, f = ie(a, "X");
  switch (a.id) {
    case "weeping_culvert": {
      const g = f[0], p = g.y * n + g.x;
      i.atPoint(g.x, g.y, 0, p), i.put("cyl", "stone", st(i.stone, 0.8), [0, 0.12, 0], [0.62, 0.24, 0.62]);
      for (let M = 0; M < 6; M++) i.put("cyl", "glass", $.water, [0, 0.35 + M * 0.22, 0], [0.26 - M * 0.012, 0.24, 0.2 - M * 0.01]);
      i.put("ring", "glass", 15398648, [0, 0.08, 0], [0.46, 0.46, 0.2], [Math.PI / 2, 0, 0]), i.put("ring", "glass", 15398648, [0, 0.05, 0], [0.7, 0.7, 0.14], [Math.PI / 2, 0, 0]), i.put("box", "stone", st(i.stone, 0.7), [0, 1.72, 0], [0.7, 0.26, 0.7]), i.put("ring", "dark", $.char, [0, 1.58, 0], [0.24, 0.24, 0.3], [Math.PI / 2, 0, 0]), i.put("slab", "dark", $.char, [0.42, 0.9, 0], [0.04, 1.3, 0.16]), s.push({ kind: "drip", x: g.x, y: 1.5, z: g.y, idx: p, color: $.water }), s.push({ kind: "drip", x: g.x + 0.12, y: 1.5, z: g.y - 0.08, idx: p, color: $.water }), e.push({ x: g.x, y: 0.4, z: g.y, idx: p, color: 10476774, size: 1.1, flick: 0.15 });
      for (const M of ie(a, "~")) o.push({ x: M.x, z: M.y, idx: M.y * n + M.x, scale: 2.1 });
      break;
    }
    case "sunken_bell": {
      const g = f[0], p = g.y * n + g.x;
      i.atPoint(g.x, g.y, 0.6, p), i.put("cone", "iron", $.bronze, [0, 0.3, 0], [0.9, 0.95, 0.9], [0, 0, 1.25]), i.put("ring", "iron", st($.bronze, 0.85), [-0.42, 0.12, 0], [0.48, 0.48, 0.5], [0, Math.PI / 2, 0.3]), i.put("ring", "iron", st($.bronze, 1.15), [0.05, 0.42, 0], [0.2, 0.2, 0.3], [0, Math.PI / 2, 0]), i.put("ball", "iron", $.iron, [-0.48, 0.1, 0.12], 0.16);
      for (let M = 0; M < 5; M++) i.put("ring", "iron", $.iron, [-0.4 + M * 0.08, 0.06 + M % 2 * 0.02, 0.18 + M * 0.03], 0.06, [0, M % 2 ? Math.PI / 2 : 0, 0]);
      e.push({ x: g.x, y: 0.2, z: g.y, idx: p, color: 9425092, size: 0.7, flick: 0.05 });
      break;
    }
    case "warden_gate": {
      for (const p of f) {
        const M = p.y * n + p.x;
        i.atPoint(p.x, p.y, u, M), i.put("box", "stone", st(i.stone, 0.9), [0, 0.68, 0], [0.98, 1.36, 0.6]), i.put("slab", "stone", st(i.stone, 0.7), [0, 0.06, 0], [1, 0.12, 0.7]);
      }
      const g = ie(a, "G")[0];
      if (g) {
        const p = g.y * n + g.x;
        i.atPoint(g.x, g.y, u, p), i.put("slab", "stone", st(i.stone, 1.1), [0, 1.46, 0], [(a.w >= a.h, 5), 0.22, 0.72]), i.put("box", "iron", $.iron, [0, 0.62, 0.08], [0.22, 0.26, 0.08]), i.put("ring", "iron", $.iron, [0, 0.8, 0.08], [0.1, 0.1, 0.1]);
        for (const M of [-0.37, 0.37])
          i.put("ring", "iron", $.bronze, [-0.12, 1.46, M], [0.07, 0.07, 0.04]), i.put("slab", "iron", $.bronze, [0.04, 1.46, M], [0.24, 0.035, 0.02]);
      }
      break;
    }
    case "gaol_beacon": {
      const g = f[0], p = g.y * n + g.x;
      i.atPoint(g.x, g.y, 0, p), i.put("cyl", "stone", st(i.stone, 0.75), [0, 0.08, 0], [0.9, 0.16, 0.9]), i.put("cyl", "stone", st(i.stone, 0.95), [0, 0.95, 0], [0.42, 1.6, 0.42]);
      for (const M of [0.4, 1, 1.55]) i.put("ring", "iron", $.iron, [0, M, 0], [0.24, 0.24, 0.2], [Math.PI / 2, 0, 0]);
      i.put("cyl", "iron", $.iron, [0, 1.8, 0], [0.5, 0.06, 0.5]);
      for (let M = 0; M < 6; M++) {
        const b = M / 6 * Math.PI * 2;
        i.put("cyl", "iron", $.iron, [Math.cos(b) * 0.22, 2, Math.sin(b) * 0.22], [0.025, 0.38, 0.025]);
      }
      i.put("cone", "iron", st($.iron, 0.8), [0, 2.3, 0], [0.56, 0.26, 0.56]), i.put("cyl", "dark", $.char, [0, 1.88, 0], [0.04, 0.08, 0.04]), i.put("cyl", "dark", $.ash, [0, 1.84, 0], [0.3, 0.02, 0.3]);
      break;
    }
    case "broken_span": {
      for (const p of ie(a, "b")) {
        const M = p.y * n + p.x, b = d ? Math.sign(r - p.x) : 0, P = d ? 0 : Math.sign(l - p.y);
        i.atPoint(p.x, p.y, Math.atan2(b, P), M), i.put("slab", "stone", st(i.stone, 0.9), [0, -0.04, 0.55], [0.8, 0.16, 1.1]);
        for (const w of [-0.36, 0.36])
          i.put("slab", "stone", st(i.stone, 0.8), [w, 0.18, 0.4], [0.1, 0.3, 0.8]), i.put("cyl", "stone", st(i.stone, 0.7), [w, 0.2, 0.02], [0.14, 0.4, 0.14]);
        i.put("rock", "stone", st(i.stone, 0.7), [0.2, -0.02, 1.12], 0.2), i.put("rock", "stone", st(i.stone, 0.6), [-0.15, -0.08, 1.15], 0.16), i.put("rock", "stone", st(i.stone, 0.75), [0, -0.3, 1], 0.22);
      }
      const g = ie(a, "b")[0];
      g && (i.atPoint(g.x, g.y, 0, g.y * n + g.x), i.put("ring", "stone", st(i.stone, 1.25), [0, 0.32, 0.03], [0.08, 0.08, 0.03], [Math.PI / 2, 0, 0]));
      break;
    }
    case "glimmer_garden": {
      const g = ie(a, "*");
      for (const p of [...ie(a, '"'), ...ie(a, ",")]) {
        const M = p.y * n + p.x, b = g.reduce((w, C) => Math.hypot(C.x - p.x, C.y - p.y) < Math.hypot(w.x - p.x, w.y - p.y) ? C : w, g[0]), P = Math.atan2(b.x - p.x, b.y - p.y);
        for (let w = 0; w < 3; w++) {
          const C = (ut(M, w) - 0.5) * 0.6, R = (ut(M, w + 7) - 0.5) * 0.6;
          i.atPoint(p.x + C, p.y + R, P, M);
          const E = 0.3 + ut(M, w + 3) * 0.3;
          i.put("cyl", "bone", 12175552, [0, E / 2, 0.04], [0.02, E, 0.02], [0.35, 0, 0]), i.put("ball", "glow", 7327712, [0, E, 0.12], 0.06);
        }
      }
      for (const p of g) e.push({ x: p.x, y: 0.5, z: p.y, idx: p.y * n + p.x, color: $.cyan, size: 1.2, flick: 0.1 });
      s.push({ kind: "magic", x: r, y: 0.2, z: l, idx: c, color: $.cyan });
      break;
    }
    case "sovereign_likeness": {
      const g = f.reduce((w, C) => w + C.x, 0) / f.length, p = f.reduce((w, C) => w + C.y, 0) / f.length, M = Math.round(p) * n + Math.round(g), b = t.rooms[a.roomId], P = b ? Math.atan2(b.x + b.w / 2 - g, b.y + b.h / 2 - p) : 0;
      i.atPoint(g, p, P, M), i.put("box", "stone", st(i.stone, 0.75), [0, 0.22, 0], [1.7, 0.44, 1.7]), i.put("slab", "iron", $.gold, [0, 0.45, 0.86], [1.5, 0.05, 0.03]), i.put("cone", "stone", st(i.stone, 1.05), [0, 1.2, 0], [1, 1.55, 0.9]), i.put("ball", "stone", st(i.stone, 1.05), [0, 1.95, 0], [0.8, 0.35, 0.55]), i.put("ball", "stone", st(i.stone, 1.1), [0, 2.28, 0.02], [0.32, 0.36, 0.32]), i.put("rock", "stone", st(i.stone, 0.85), [0, 2.48, 0], [0.26, 0.1, 0.26]), i.put("cyl", "stone", st(i.stone, 1.05), [0.3, 1.85, 0.4], [0.12, 0.7, 0.12], [1.25, 0, -0.25]), i.put("box", "stone", st(i.stone, 1.1), [0.36, 1.72, 0.76], [0.2, 0.06, 0.24]), e.push({ x: g, y: 0.6, z: p, idx: M, color: 16764794, size: 0.9, flick: 0.5 });
      break;
    }
    case "quiet_library": {
      const g = ie(a, "l")[0];
      if (g) {
        const p = g.y * n + g.x;
        i.atPoint(g.x, g.y, u, p), i.put("cyl", "wood", $.wood, [0, 0.22, 0], [0.08, 0.44, 0.08]), i.put("slab", "wood", $.wood, [0, 0.46, 0], [0.42, 0.04, 0.32], [0.35, 0, 0]), i.put("slab", "cloth", 13221798, [0, 0.49, 0.01], [0.36, 0.01, 0.26], [0.35, 0, 0]), i.put("cyl", "clay", 6969928, [0.2, 0.05, -0.18], [0.1, 0.1, 0.1]), e.push({ x: g.x, y: 0.5, z: g.y, idx: p, color: 15260864, size: 0.5, flick: 0 });
      }
      s.push({ kind: "dust", x: r, y: 1.2, z: l, idx: c, color: 14209216 });
      break;
    }
    case "ember_choir": {
      const g = f.reduce((p, M) => Math.hypot(p.x - r, p.y - l) < Math.hypot(M.x - r, M.y - l) ? p : M, f[0]);
      for (const p of f) {
        const M = p.y * n + p.x;
        if (p === g) {
          i.atPoint(p.x, p.y, 0, M), i.put("cyl", "iron", $.iron, [0, 0.3, 0], [0.12, 0.6, 0.12]), i.put("cyl", "iron", st($.iron, 0.85), [0, 0.66, 0], [0.62, 0.14, 0.62]), i.put("rock", "dark", $.ash, [0, 0.74, 0], [0.46, 0.08, 0.46]), i.put("rock", "dark", $.char, [0.1, 0.78, 0.05], 0.1);
          continue;
        }
        i.atPoint(p.x, p.y, Math.atan2(g.x - p.x, g.y - p.y), M), i.put("box", "stone", st(i.stone, 0.85), [0, 0.18, -0.05], [0.46, 0.36, 0.5]), i.put("cone", "stone", st(i.stone, 0.95), [0, 0.6, 0], [0.48, 0.62, 0.42]), i.put("ball", "stone", st(i.stone, 1), [0, 0.98, 0.05], 0.24), i.put("ball", "dark", $.char, [0, 0.94, 0.16], [0.07, 0.09, 0.04]), i.put("cyl", "dark", $.ash, [0, 5e-3, 0.25], [0.3, 0.01, 0.2]);
      }
      s.push({ kind: "ember", x: g.x, y: 0.8, z: g.y, idx: g.y * n + g.x, color: 16752736 }), e.push({ x: g.x, y: 0.78, z: g.y, idx: g.y * n + g.x, color: 16747082, size: 0.55, flick: 0.6 });
      break;
    }
    case "heart_gate": {
      const [g, p] = f;
      if (!g || !p) break;
      const M = (g.x + p.x) / 2, b = (g.y + p.y) / 2, P = Math.round(b) * n + Math.round(M), w = Math.hypot(p.x - g.x, p.y - g.y) / 2, C = Math.atan2(p.x - g.x, p.y - g.y) + Math.PI / 2;
      i.atPoint(M, b, C, P), i.put("ring", "iron", $.glassDark, [0, 0, 0], [w * 2, w * 2.3, 1.6]);
      for (const R of [-w, w]) i.put("box", "iron", $.glassDark, [R, 0.3, 0], [0.42, 0.6, 0.42]);
      for (let R = 0; R < 5; R++) {
        const E = 0.25 + R * 0.12;
        i.put("slab", "glow", $.ember, [Math.cos(Math.PI * E) * w * 1.06, Math.sin(Math.PI * E) * w * 1.13, 0.1], [0.06, 0.24, 0.02], [0, 0, Math.PI * E + (R % 2 ? 0.5 : -0.4)]);
      }
      e.push({ x: M, y: w * 1.1, z: b, idx: P, color: $.ember, size: 1.3, flick: 0.35 }), s.push({ kind: "ember", x: M, y: 0.3, z: b, idx: P, color: $.ember });
      break;
    }
  }
}
function su(i) {
  const t = /* @__PURE__ */ new Set();
  i.strange && t.add(i.strange.y * i.width + i.strange.x), i.meeting && t.add(i.meeting.y * i.width + i.meeting.x);
  const e = i.landmark;
  if (!e) return t;
  for (const s of ie(e, "X")) t.add(s.y * i.width + s.x);
  return t;
}
const ba = {
  // camp = an expedition that got this far and no further; ritual = a chalk circle someone drew down here
  sewers: { flooded: 4, storage: 3, plain: 2, shrine: 1, guardpost: 1, collapsed: 1, burial: 0.5, camp: 1.2, ritual: 0.3 },
  prison: { cells: 4, guardpost: 3, plain: 2, storage: 1.5, burial: 1, collapsed: 1, flooded: 0.5, camp: 1, ritual: 0.6 },
  caves: { collapsed: 4, plain: 2, flooded: 1.5, burial: 1.5, storage: 1, shrine: 1, camp: 1.5, ritual: 0.8 },
  metropolis: { shrine: 3, burial: 2.5, plain: 2, storage: 1.5, guardpost: 1.5, collapsed: 1, camp: 0.8, ritual: 1.5 },
  halls: { burial: 3, shrine: 3, collapsed: 2.5, plain: 1.5, guardpost: 1, storage: 0.5, camp: 0.6, ritual: 2 }
}, iu = {
  sewers: 10479832,
  prison: 12109055,
  caves: 9433343,
  metropolis: 16767114,
  halls: 16743018
}, Sa = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0]
];
function gt(i, t, e, s) {
  let o = i * 374761393 + t * 668265263 + e * 2246822519 + s * 3266489917 >>> 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177) >>> 0, ((o ^ o >>> 16) >>> 0) / 4294967296;
}
function Cn(i) {
  const t = i.seed;
  return typeof t == "number" ? t >>> 0 : i.depth * 7919;
}
const ou = {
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
}, au = {
  collapsed: "collapsed",
  armory: "guardpost",
  nest: "storage",
  ritual: "ritual",
  sanctuary: "shrine",
  crypt: "burial",
  cells: "cells",
  flooded: "flooded"
}, nu = /* @__PURE__ */ new Set(["standard", "trap", "statue", "timed_arena", "cursed_vault"]);
function ru(i) {
  const t = /* @__PURE__ */ new Map(), e = Cn(i), s = i.width;
  for (const o of i.rooms) {
    const a = ou[o.kind];
    if (a) {
      t.set(o.id, a);
      continue;
    }
    if (o.landmark || o.story) {
      t.set(o.id, "plain");
      continue;
    }
    const n = o.feature ? au[o.feature] : void 0;
    if (n) {
      t.set(o.id, n);
      continue;
    }
    if (!nu.has(o.kind)) {
      t.set(o.id, "plain");
      continue;
    }
    let r = 0;
    for (let P = o.y; P < o.y + o.h; P++) for (let w = o.x; w < o.x + o.w; w++) i.tiles[P * s + w]?.type === z.Water && r++;
    if (r / (o.w * o.h) >= 0.18 && gt(o.x, o.y, e, 7) < (i.region === "sewers" ? 0.85 : 0.5)) {
      t.set(o.id, "flooded");
      continue;
    }
    const c = ba[i.region] ?? ba.sewers, d = ((i.depth - 1) % 5 + 5) % 5 / 4, u = Object.entries(c).map(([P, w]) => [P, P === "collapsed" ? w * (1 + d * 0.7) : P === "plain" ? w * (1 - d * 0.4) : P === "camp" ? w * (1 + d * 0.5) : w]), f = o.w * o.h < 12, g = u.filter(([P]) => !(f && (P === "burial" || P === "shrine" || P === "ritual"))), p = g.reduce((P, [, w]) => P + w, 0);
    let M = gt(o.x * 3 + o.w, o.y * 5 + o.h, e, i.depth) * p, b = "plain";
    for (const [P, w] of g)
      if (M -= w, M <= 0) {
        b = P;
        break;
      }
    t.set(o.id, b);
  }
  return t;
}
const lu = {
  box: () => new B(1, 1, 1),
  slab: () => new h.BoxGeometry(1, 1, 1),
  cyl: () => new h.CylinderGeometry(0.5, 0.5, 1, 12),
  ball: () => new h.SphereGeometry(0.5, 12, 8),
  rock: () => new h.DodecahedronGeometry(0.5, 0),
  ring: () => new h.TorusGeometry(0.5, 0.12, 6, 14),
  cone: () => new h.ConeGeometry(0.5, 1, 8),
  // whole props baked into one piece, standing on y = 0 (use with 'timber', which reads their painted shades)
  cask: Kl,
  crate: ql
}, hu = {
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
class cu {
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
function dt(i, t, e = 0.2) {
  return new h.Color(i).multiplyScalar(1 - e / 2 + t * e).getHex();
}
function du(i, t) {
  const e = 1 + Math.floor(t(1) * 3);
  let s = 0;
  for (let o = 0; o < e; o++) {
    const a = (o === 0 ? 0.38 : 0.3) + t(2 + o) * 0.06, n = (t(5 + o) - 0.5) * 0.3, r = dt(o % 2 ? nt.woodPale : nt.wood, t(9 + o));
    if (i.put("crate", "timber", r, [n, s, 0.06 + a / 2], a, [0, (t(12 + o) - 0.5) * 0.5, 0]), s += a * 1.05, t(20 + o) < 0.35) break;
  }
  t(30) < 0.5 && (i.put("slab", "wood", dt(nt.woodPale, t(31)), [0.35, 0.012, 0.45], [0.4, 0.02, 0.08], [0, t(32) * 3, 0]), i.put("slab", "wood", dt(nt.wood, t(33)), [0.3, 0.012, 0.36], [0.36, 0.02, 0.07], [0, t(34) * 3, 0]));
}
function uu(i, t) {
  const e = 2 + Math.floor(t(1) * 3);
  for (let s = 0; s < e; s++) {
    const o = (s - (e - 1) / 2) * 0.2 + (t(2 + s) - 0.5) * 0.06, a = 0.2 + t(6 + s) * 0.06, n = dt(nt.cloth, t(9 + s), 0.3);
    i.put("ball", "cloth", n, [o, a * 0.42, 0.14 + t(12 + s) * 0.06], [a, a * 0.85, a * 0.9]), i.put("ball", "cloth", n, [o, a * 0.88, 0.14 + t(12 + s) * 0.06], [a * 0.35, a * 0.3, a * 0.35]);
  }
  t(20) < 0.5 && i.put("ball", "cloth", nt.straw, [0.15, 0.01, 0.38], [0.32, 0.02, 0.2], [0, t(21) * 3, 0]);
}
function pu(i, t) {
  const e = 1 + Math.floor(t(1) * 2);
  for (let s = 0; s < e; s++) {
    const o = (s - (e - 1) / 2) * 0.36, a = dt(nt.woodDark, t(2 + s));
    if (s === 1 && t(5) < 0.5) {
      i.put("cask", "timber", a, [o, 0.17, 0.1], 1, [Math.PI / 2, 0, t(6) - 0.5]), i.put("slab", "wood", a, [o + 0.2, 0.01, 0.55], [0.06, 0.02, 0.36], [0, t(7) * 3, 0]);
      continue;
    }
    i.put("cask", "timber", a, [o, 0, 0.2], 1, [0, t(8 + s) * 6, 0]);
  }
  t(10) < 0.5 && i.put("ring", "cloth", 9074e3, [0.42, 0.02, 0.42], [0.2, 0.2, 0.5], [Math.PI / 2, 0, 0]);
}
function va(i, t) {
  i.put("cyl", "iron", nt.rust, [(t(1) - 0.5) * 0.4, 0.34, 0.06], [0.16, 0.18, 0.16], [Math.PI / 2, 0, 0], !0), i.put("ring", "iron", 5913130, [(t(1) - 0.5) * 0.4, 0.34, 0.15], [0.18, 0.18, 0.3], [0, 0, 0], !0), i.put("ball", "cloth", 3099186, [(t(1) - 0.5) * 0.4, 8e-3, 0.2], [0.3, 0.015, 0.22]);
}
function Pa(i, t) {
  for (let e = 0; e < 4; e++)
    i.put("rock", "stone", dt(12104870, t(e)), [(t(4 + e) - 0.5) * 0.7, 0.02 + t(8 + e) * 0.35, 0.025], [0.12, 0.06 + t(12 + e) * 0.1, 0.04], [0, 0, t(16 + e)], !0);
}
function fu(i, t, e, s, o) {
  const a = i.stone;
  i.put("box", "stone", dt(a, t(1), 0.1), [0, 0.2, 0.22], [0.72, 0.4, 0.34]), i.put("box", "stone", dt(a, t(2), 0.1), [0, 0.43, 0.22], [0.84, 0.06, 0.42]), i.put("slab", "cloth", t(3) < 0.5 ? 5906992 : 2898522, [0, 0.462, 0.22], [0.26, 0.012, 0.44]), i.put("slab", "cloth", t(3) < 0.5 ? 5906992 : 2898522, [0, 0.3, 0.442], [0.26, 0.3, 8e-3]), i.put("cyl", "stone", dt(a, t(4), 0.1), [0, 0.6, 0.1], [0.16, 0.26, 0.14]), i.put("ball", "stone", dt(a, t(5), 0.1), [0, 0.78, 0.1], [0.12, 0.13, 0.12]), i.put("cone", "stone", dt(a, t(6), 0.1), [0, 0.84, 0.09], [0.16, 0.12, 0.15]), i.put("cyl", "iron", 6969914, [0, 0.49, 0.3], [0.16, 0.04, 0.16]);
  const n = 3 + Math.floor(t(7) * 3);
  for (let l = 0; l < n; l++) {
    const c = (l / (n - 1) - 0.5) * 0.68 + (t(8 + l) - 0.5) * 0.04, d = 0.05 + t(14 + l) * 0.1, u = 0.16 + l % 2 * 0.14;
    i.put("cyl", "wax", nt.wax, [c, 0.465 + d / 2, u], [0.035, d, 0.035]);
    const f = i.world([c, 0.5 + d, u]);
    e.push({ x: f.x, y: f.y, z: f.z, idx: i.idx, color: 16757594, size: 0.55, flick: 0.9 });
  }
  const r = i.world([0, 0.9, 0.12]);
  s.push({ kind: "magic", x: r.x, y: r.y, z: r.z, idx: i.idx, color: o }), e.push({ x: r.x, y: 0.75, z: r.z, idx: i.idx, color: o, size: 1.1, flick: 0.15 });
  for (const l of [-0.22, 0.22]) i.put("cyl", "stone", dt(a, t(20), 0.15), [l, 0.02, 0.62], [0.2, 0.04, 0.16]);
}
function ss(i, t, e) {
  const s = 2 + Math.floor(t(1) * 4);
  for (let o = 0; o < s; o++) {
    const a = (t(2 + o) - 0.5) * 0.6, n = 0.06 + t(8 + o) * 0.16, r = 0.04 + t(14 + o) * 0.12;
    if (i.put("cyl", "wax", nt.wax, [a, r / 2, n], [0.04, r, 0.04]), i.put("cyl", "wax", nt.wax, [a, 3e-3, n], [0.09, 6e-3, 0.09]), t(20 + o) < 0.7) {
      const l = i.world([a, r + 0.03, n]);
      e.push({ x: l.x, y: l.y, z: l.z, idx: i.idx, color: 16757594, size: 0.5, flick: 1 });
    }
  }
}
function mu(i, t) {
  const e = (t(1) - 0.5) * 0.3;
  if (i.put("slab", "cloth", dt(6116416, t(2), 0.3), [0, 0.02, 0.3], [0.78, 0.04, 0.34], [0, e, 0]), i.put("cyl", "cloth", dt(7299656, t(3), 0.3), [-0.36, 0.07, 0.3], [0.12, 0.34, 0.12], [Math.PI / 2, e, 0]), i.put("box", "cloth", dt(5916208, t(4), 0.25), [0.42, 0.13, 0.12], [0.24, 0.26, 0.16], [0.12, (t(5) - 0.5) * 0.6, 0.05]), i.put("slab", "cloth", 4141346, [0.42, 0.27, 0.13], [0.24, 0.02, 0.17], [0.3, 0, 0]), t(6) < 0.6)
    for (let s = 0; s < 3; s++) i.put("slab", "wax", dt(13616035, t(7 + s), 0.2), [0.1 + t(10 + s) * 0.4, 6e-3, 0.45 + t(13 + s) * 0.12], [0.1, 4e-3, 0.13], [0, t(16 + s) * 3, 0]);
}
function gu(i, t) {
  i.put("cyl", "dark", 2762018, [0, 6e-3, 0.42], [0.32, 0.012, 0.32]);
  const s = 7;
  for (let o = 0; o < s; o++) {
    const a = o / s * Math.PI * 2 + t(1);
    i.put("rock", "stone", dt(nt.stoneDark, t(2 + o)), [Math.cos(a) * 0.2, 0.035, 0.42 + Math.sin(a) * 0.2], [0.09, 0.07, 0.08], [t(9 + o), t(12 + o) * 3, 0]);
  }
  for (let o = 0; o < 3; o++) i.put("cyl", "dark", 1841174, [(t(20 + o) - 0.5) * 0.12, 0.025, 0.42 + (t(23 + o) - 0.5) * 0.12], [0.028, 0.26, 0.028], [Math.PI / 2, t(26 + o) * 3, 0.2]);
  t(30) < 0.6 && i.put("cyl", "iron", nt.iron, [0.34, 0.07, 0.2], [0.16, 0.14, 0.16], [Math.PI / 2 - 0.2, t(31) * 3, 0]);
}
function wu(i, t) {
  i.put("box", "iron", nt.iron, [-0.25, 0.09, 0.14], [0.11, 0.16, 0.11]), i.put("cone", "iron", nt.iron, [-0.25, 0.2, 0.14], [0.08, 0.07, 0.08]), i.put("ring", "iron", nt.rust, [-0.25, 0.25, 0.14], [0.05, 0.05, 0.05]), t(1) < 0.55 ? (i.put("slab", "iron", 9080468, [0.18, 0.18, 0.18], [0.05, 0.34, 0.012], [0, 0, (t(2) - 0.5) * 0.25]), i.put("slab", "iron", nt.rust, [0.18, 0.36, 0.18], [0.18, 0.03, 0.03], [0, 0, (t(2) - 0.5) * 0.25]), i.put("cyl", "wood", nt.woodDark, [0.18, 0.43, 0.18], [0.025, 0.12, 0.025])) : i.put("ring", "cloth", 9074e3, [0.2, 0.02, 0.3], [0.2, 0.2, 0.5], [Math.PI / 2, 0, 0]);
}
function yu(i, t, e, s, o) {
  i.put("ring", "bone", o, [0, 6e-3, 0], [e, e, 0.05], [Math.PI / 2, 0, 0]), i.put("ring", "bone", o, [0, 6e-3, 0], [e * 0.72, e * 0.72, 0.035], [Math.PI / 2, 0, 0]);
  const a = 5;
  for (let n = 0; n < a; n++) {
    const r = n / a * Math.PI * 2 + t(1), l = Math.cos(r) * e * 0.5, c = Math.sin(r) * e * 0.5, d = (n + 2) / a * Math.PI * 2 + t(1), u = Math.cos(d) * e * 0.5, f = Math.sin(d) * e * 0.5, g = Math.hypot(u - l, f - c);
    i.put("slab", "bone", o, [(l + u) / 2, 5e-3, (c + f) / 2], [g, 3e-3, 0.025], [0, -Math.atan2(f - c, u - l), 0]);
    const p = 0.03 + t(4 + n) * 0.05;
    if (i.put("cyl", "wax", nt.wax, [l, p / 2, c], [0.035, p, 0.035]), t(10 + n) < 0.35) {
      const M = i.world([l, p + 0.025, c]);
      s.push({ x: M.x, y: M.y, z: M.z, idx: i.idx, color: 16755021, size: 0.42, flick: 1 });
    }
  }
}
function ka(i, t) {
  for (const s of [-0.3, 0.3]) i.put("box", "wood", nt.woodDark, [s, 0.32, 0.1], [0.05, 0.64, 0.05]);
  i.put("box", "wood", nt.woodDark, [0, 0.56, 0.1], [0.66, 0.05, 0.05]), i.put("box", "wood", nt.woodDark, [0, 0.12, 0.1], [0.66, 0.04, 0.05]);
  const e = 1 + Math.floor(t(1) * 3);
  for (let s = 0; s < e; s++) {
    const o = -0.18 + s * 0.18, a = (t(2 + s) - 0.5) * 0.12;
    i.put("cyl", "wood", nt.wood, [o, 0.44, 0.13], [0.024, 0.86, 0.024], [0.08, 0, a]), i.put("cone", "iron", nt.iron, [o - a * 0.45, 0.92, 0.165], [0.045, 0.12, 0.03], [0.08, 0, a]);
  }
  t(9) < 0.6 && i.put("cyl", "wood", nt.wood, [0.05, 0.02, 0.5], [0.024, 0.9, 0.024], [0, t(10) * 0.6 - 0.3, Math.PI / 2]);
}
function Mu(i, t) {
  const e = (t(1) - 0.5) * 0.5;
  i.put("box", "wood", dt(nt.wood, t(2)), [0, 0.26, 0.3], [0.78, 0.5, 0.05], [0, e, 0]);
  for (const s of [-0.3, 0.3])
    for (const o of [0.08, 0.44]) i.put("cyl", "wood", nt.woodDark, [s, o, 0.12], [0.04, 0.34, 0.04], [Math.PI / 2, 0, 0]);
  i.put("cyl", "wood", nt.woodPale, [0.4, 0.1, 0.58], [0.2, 0.04, 0.2], [Math.PI / 2, t(3), 0]), i.put("ball", "iron", nt.iron, [-0.32, 0.05, 0.56], [0.16, 0.13, 0.17], [0.3, t(4) * 3, 0]), i.put("slab", "bone", nt.bone, [-0.05, 0.015, 0.6], 0.03, [0, t(5), 0]), i.put("slab", "bone", nt.bone, [0.02, 0.015, 0.64], 0.03, [0, t(6), 0]), i.put("cyl", "iron", 6971216, [0.15, 0.06, 0.52], [0.07, 0.11, 0.07], [Math.PI / 2, 0, t(7)]);
}
function Ia(i, t, e, s, o) {
  for (let r = 0; r < 3; r++) {
    const l = r / 3 * Math.PI * 2;
    i.put("cyl", "iron", nt.iron, [Math.cos(l) * 0.09, 0.2, 0.3 + Math.sin(l) * 0.09], [0.022, 0.42, 0.022], [Math.sin(l) * 0.25, 0, -Math.cos(l) * 0.25]);
  }
  i.put("cyl", "iron", 3816770, [0, 0.42, 0.3], [0.3, 0.09, 0.3]), i.put("ring", "iron", 3816770, [0, 0.46, 0.3], [0.3, 0.3, 0.25], [Math.PI / 2, 0, 0]);
  for (let r = 0; r < 4; r++) i.put("rock", "dark", o ? 5904904 : 2761760, [(t(1 + r) - 0.5) * 0.14, 0.48, 0.3 + (t(5 + r) - 0.5) * 0.14], 0.07);
  const n = i.world([0, 0.52, 0.3]);
  o ? (e.push({ x: n.x, y: n.y + 0.05, z: n.z, idx: i.idx, color: 16747050, size: 1.4, flick: 1 }), s.push({ kind: "ember", x: n.x, y: n.y, z: n.z, idx: i.idx, color: 16752704 })) : e.push({ x: n.x, y: n.y, z: n.z, idx: i.idx, color: 11024912, size: 0.45, flick: 0.4 });
}
function Ta(i, t, e) {
  const s = i.stone, o = 8 + Math.floor(t(1) * 7);
  for (let n = 0; n < o; n++) {
    const r = t(2 + n) * Math.PI, l = Math.sqrt(t(30 + n)) * 0.5, c = 0.1 + t(60 + n) * 0.2 * (1 - l);
    i.put("rock", "stone", dt(s, t(90 + n), 0.3), [Math.cos(r) * l * 0.9, c * 0.35, 0.05 + Math.sin(r) * l * 0.75], [c, c * 0.7, c * 0.9], [t(120 + n) * 3, t(150 + n) * 6, 0]);
  }
  t(200) < 0.6 ? i.put("cyl", "stone", dt(s, t(201), 0.1), [(t(202) - 0.5) * 0.3, 0.16, 0.48], [0.32, 0.42, 0.32], [Math.PI / 2, 0, t(203) * 3]) : i.put("box", "wood", nt.woodDark, [(t(204) - 0.5) * 0.3, 0.45, 0.32], [0.12, 1, 0.12], [0.62, 0, (t(205) - 0.5) * 0.4]);
  const a = i.world([0, 1.15, 0.3]);
  e.push({ kind: "dust", x: a.x, y: a.y, z: a.z, idx: i.idx, color: 12103064 });
}
function xu(i, t) {
  const e = i.stone;
  i.put("box", "stone", dt(e, t(1), 0.1), [0, 0.18, 0.24], [0.9, 0.36, 0.4]), i.put("box", "stone", dt(e, t(1), 0.1), [0, 0.03, 0.24], [0.96, 0.06, 0.46]);
  const s = t(2) < 0.45;
  i.put("box", "stone", dt(e, t(3), 0.08), [s ? 0.14 : 0, 0.39, s ? 0.3 : 0.24], [0.94, 0.07, 0.46], [0, s ? 0.22 : 0, 0]), i.put("box", "stone", dt(e, t(4), 0.1), [s ? 0.14 : 0, 0.45, s ? 0.3 : 0.24], [0.6, 0.05, 0.16], [0, s ? 0.22 : 0, 0]), i.put("ball", "stone", dt(e, t(5), 0.1), [(s ? 0.14 : 0) - 0.32, 0.47, s ? 0.27 : 0.24], [0.1, 0.06, 0.12]), s && i.put("slab", "dark", nt.niche, [-0.2, 0.425, 0.2], [0.5, 5e-3, 0.26]);
}
function bu(i, t) {
  for (let e = 0; e < 2; e++)
    for (let s = 0; s < 2; s++) {
      const o = (s - 0.5) * 0.44, a = 0.36 + e * 0.36;
      i.put("slab", "stone", dt(i.stone, t(40 + e * 2 + s), 0.1), [o, a - 0.115, 0.02], [0.42, 0.04, 0.05], [0, 0, 0], !0), i.put("slab", "stone", dt(i.stone, t(44 + e * 2 + s), 0.1), [o, a + 0.115, 0.02], [0.42, 0.04, 0.05], [0, 0, 0], !0), i.put("slab", "dark", nt.niche, [o, a, 5e-3], [0.34, 0.19, 0.02], [0, 0, 0], !0), t(e * 2 + s) < 0.6 && (i.put("ball", "bone", nt.bone, [o + (t(5 + s) - 0.5) * 0.1, a - 0.04, 0.04], [0.08, 0.075, 0.09], [0, 0, 0], !0), i.put("slab", "dark", 1709586, [o + (t(5 + s) - 0.5) * 0.1 - 0.018, a - 0.035, 0.082], [0.018, 0.018, 5e-3], [0, 0, 0], !0), i.put("slab", "dark", 1709586, [o + (t(5 + s) - 0.5) * 0.1 + 0.018, a - 0.035, 0.082], [0.018, 0.018, 5e-3], [0, 0, 0], !0));
    }
}
function _s(i, t) {
  const e = 1 + Math.floor(t(1) * 3);
  for (let s = 0; s < e; s++) {
    const o = (t(2 + s) - 0.5) * 0.6, a = 0.1 + t(6 + s) * 0.1;
    t(10 + s) < 0.3 ? (i.put("ball", "clay", dt(nt.clay, t(14 + s)), [o, 0.06, a + 0.1], [0.2, 0.14, 0.17], [0, 0, Math.PI / 2]), i.put("slab", "clay", dt(nt.clay, t(18 + s)), [o + 0.14, 8e-3, a + 0.22], [0.08, 0.012, 0.06], [0, t(22 + s) * 3, 0])) : (i.put("ball", "clay", dt(nt.clay, t(14 + s)), [o, 0.12, a], [0.2, 0.22, 0.2]), i.put("cyl", "clay", dt(nt.clay, t(14 + s)), [o, 0.25, a], [0.1, 0.06, 0.1]));
  }
  i.put("ball", "bone", nt.bone, [0.2, 0.04, 0.42], [0.08, 0.075, 0.09], [0.3, t(30) * 3, 0]);
  for (let s = 0; s < 3; s++) i.put("cyl", "bone", dt(nt.bone, t(31 + s)), [(t(34 + s) - 0.5) * 0.5, 0.012, 0.32 + t(37 + s) * 0.2], [0.022, 0.24, 0.022], [Math.PI / 2, 0, t(40 + s) * 3]);
}
function Su(i, t) {
  for (let s = 0; s < 5; s++) i.put("ball", "cloth", dt(nt.straw, t(s), 0.3), [(t(5 + s) - 0.5) * 0.6, 0.02, 0.22 + (t(10 + s) - 0.5) * 0.18], [0.3, 0.05, 0.22], [0, t(15 + s) * 3, 0]);
  t(20) < 0.6 && (i.put("cyl", "wood", nt.woodDark, [0.35, 0.09, 0.12], [0.16, 0.18, 0.16]), i.put("ring", "iron", nt.rust, [0.35, 0.17, 0.12], [0.16, 0.16, 0.2], [Math.PI / 2, 0, 0]));
  const e = (t(21) - 0.5) * 0.3;
  i.put("ring", "iron", nt.rust, [e, 0.78, 0.03], [0.1, 0.1, 0.2], [0, 0, 0], !0);
  for (let s = 0; s < 4; s++)
    i.put("ring", "iron", nt.iron, [e, 0.68 - s * 0.075, 0.04], [0.06, 0.09, 0.2], [0, s % 2 ? Math.PI / 2 : 0, 0], !0);
  i.put("ring", "iron", nt.iron, [e + 0.02, 0.36, 0.06], [0.12, 0.12, 0.25], [1.2, 0, 0], !0);
}
function Ca(i, t) {
  const e = i.stone;
  i.put("box", "stone", dt(e, 0.4, 0.1), [0, 0.06, 0.06], [0.36, 0.12, 0.2], [0, 0, 0], !0), i.put("cyl", "stone", dt(e, 0.6, 0.1), [0, t / 2, 0.04], [0.24, t - 0.2, 0.24], [0, 0, 0], !0), i.put("box", "stone", dt(e, 0.5, 0.1), [0, t - 0.08, 0.06], [0.36, 0.1, 0.2], [0, 0, 0], !0);
}
function vu(i, t, e) {
  i.put("cyl", "wood", nt.woodDark, [0, 0.98, 0.04], [0.025, 0.5, 0.025], [0, 0, Math.PI / 2], !0);
  const s = 0.5 + e(1) * 0.2;
  i.put("slab", "cloth", t, [0, 0.98 - s / 2, 0.035], [0.4, s, 0.012], [0.03, 0, 0], !0), i.put("cone", "cloth", t, [-0.1, 0.98 - s - 0.04, 0.035], [0.18, 0.1, 0.012], [Math.PI, 0, 0], !0), i.put("cone", "cloth", t, [0.1, 0.98 - s - 0.02, 0.035], [0.18, 0.06, 0.012], [Math.PI, 0, 0], !0);
}
const Pu = {
  sewers: 3099194,
  prison: 3817295,
  caves: 3820122,
  metropolis: 8018458,
  halls: 5904922
}, _a = {
  sewers: 8028808,
  prison: 7568004,
  caves: 8287852,
  metropolis: 9077880,
  halls: 6179404
}, ku = /* @__PURE__ */ new Set([
  z.DoorClosed,
  z.DoorOpen,
  z.DoorLocked,
  z.BossExitLocked,
  z.SealedDoor,
  z.VaultGate
]), As = /* @__PURE__ */ new Set([
  z.Floor,
  z.Grass,
  z.TrapHidden,
  z.TrapRevealed,
  z.TrapTriggered
]);
function Iu(i, t, e) {
  const s = i.width, o = i.height, a = Cn(i), n = ru(i), r = i.region, l = new cu(_a[r] ?? _a.sewers), c = [], d = [], u = [], f = iu[r] ?? 12109055, g = new Set((i.ambushes ?? []).map((k) => k.roomId)), p = new Map((i.encounters ?? []).map((k) => [k.roomId, k.id])), M = /* @__PURE__ */ new Map();
  t.forEach((k, A) => M.set(k.y * s + k.x, A));
  const b = (k, A) => k < 0 || A < 0 || k >= s || A >= o ? null : i.tiles[A * s + k].type, P = (k, A) => {
    const D = b(k, A);
    return D === z.Wall || D === z.DoorSecret;
  }, w = /* @__PURE__ */ new Set(), C = (k, A) => w.add(A * s + k);
  for (const k of i.chests ?? []) C(k.x, k.y);
  for (const k of i.shrines ?? []) C(k.x, k.y);
  for (const k of i.barrels ?? []) C(k.x, k.y);
  i.questNpc && C(i.questNpc.x, i.questNpc.y);
  for (const k of i.torches ?? []) C(k.x, k.y);
  C(i.entrance.x, i.entrance.y), C(i.exit.x, i.exit.y);
  const R = (k, A) => {
    for (let D = -1; D <= 1; D++) for (let G = -1; G <= 1; G++) if (ku.has(b(k + G, A + D))) return !0;
    return !1;
  }, E = (k) => {
    const A = [];
    for (let D = k.y; D < k.y + k.h; D++)
      for (let G = k.x; G < k.x + k.w; G++) {
        const O = b(G, D);
        if (O === null || !As.has(O)) continue;
        const U = D * s + G;
        if (!(w.has(U) || R(G, D)))
          for (const [X, F] of Sa) {
            if (!P(G + X, D + F)) continue;
            const V = M.get((D + F) * s + (G + X));
            V !== void 0 && A.push({ x: G, y: D, dx: X, dy: F, idx: U, wall: V });
          }
      }
    return A;
  };
  for (const k of i.rooms) {
    const A = n.get(k.id) ?? "plain", D = E(k), G = (W, L) => (H) => gt(W.x * 13 + W.dx + 7, W.y * 17 + W.dy + 11, a + L, H), O = /* @__PURE__ */ new Set(), U = (W) => O.has(W.idx) ? !1 : (O.add(W.idx), !0), X = (W, L = !0) => l.at(W.x, W.y, W.dx, W.dy, W.idx, L ? [W.wall] : void 0), F = k.w * k.h;
    if ((k.kind === "boss" || k.kind === "elite_sanctum" || k.kind === "exit" || F >= 42) && k.kind !== "secret") {
      const W = k.kind === "boss" ? 2 : 3;
      for (const L of D) {
        if ((L.dx === 0 ? L.x - k.x : L.y - k.y) % W !== 1 || L.dx === 0 && (L.x === k.x || L.x === k.x + k.w - 1) || L.dy === 0 && (L.y === k.y || L.y === k.y + k.h - 1)) continue;
        const ot = t[L.wall]?.h ?? 1.1;
        X(L), Ca(l, Math.min(1.12, ot)), O.add(L.idx);
      }
      if (k.kind === "boss" || r === "metropolis" || r === "halls")
        for (const L of D)
          (L.dx === 0 ? L.x - k.x : L.y - k.y) % 3 !== 2 || O.has(L.idx) || gt(L.x, L.y, a, 77) < 0.5 || (X(L), vu(l, Pu[r], G(L, 8)));
    }
    if (k.kind === "entrance") {
      const W = D.filter((L) => gt(L.x, L.y, a, 31) < 0.35).slice(0, 2);
      for (const L of W)
        U(L) && (X(L, !1), Ia(l, G(L, 3), c, d, !0));
      continue;
    }
    const K = (W, L) => D.filter((H) => !O.has(H.idx) && gt(H.x * 3 + H.dx, H.y * 3 + H.dy, a, L) < W);
    switch (A) {
      case "storage": {
        for (const W of K(0.42, 101)) {
          if (!U(W)) continue;
          X(W, !1);
          const L = gt(W.x, W.y, a, 102);
          L < 0.4 ? du(l, G(W, 1)) : L < 0.7 ? pu(l, G(W, 2)) : uu(l, G(W, 3));
        }
        break;
      }
      case "flooded": {
        for (const W of K(0.22, 201))
          U(W) && (X(W), gt(W.x, W.y, a, 202) < 0.45 ? va(l, G(W, 1)) : Pa(l, G(W, 2)));
        for (const W of K(0.3, 203)) {
          const L = t[W.wall]?.h ?? 1.1;
          d.push({ kind: "drip", x: W.x + W.dx * 0.38, y: L + 0.05, z: W.y + W.dy * 0.38, idx: W.idx, color: 11061464 });
        }
        for (let W = k.y; W < k.y + k.h; W++)
          for (let L = k.x; L < k.x + k.w; L++) {
            const H = b(L, W);
            H === null || H === z.Wall || H === z.Void || H === z.Chasm || gt(L, W, a, 204) < 0.45 && u.push({ x: L + (gt(L, W, a, 205) - 0.5) * 0.4, z: W + (gt(L, W, a, 206) - 0.5) * 0.4, idx: W * s + L, scale: 1.7 + gt(L, W, a, 207) * 0.9 });
          }
        break;
      }
      case "shrine": {
        const W = D.filter((L) => !O.has(L.idx)).map((L) => {
          const H = L.dx === 0 ? L.x - (k.x + (k.w - 1) / 2) : L.y - (k.y + (k.h - 1) / 2), ot = L.dx === 0 ? k.w : k.h;
          return { s: L, score: Math.abs(H) - ot * 0.5 };
        }).sort((L, H) => L.score - H.score);
        if (W.length) {
          const L = W[0].s;
          U(L), X(L, !1), fu(l, G(L, 1), c, d, f);
        }
        for (const L of K(0.2, 301))
          U(L) && (X(L, !1), ss(l, G(L, 2), c));
        break;
      }
      case "guardpost": {
        let W = 0;
        for (const L of K(0.3, 401)) {
          if (!U(L)) continue;
          X(L, !1);
          const H = W++ % 3;
          H === 0 ? ka(l, G(L, 1)) : H === 1 ? Mu(l, G(L, 2)) : Ia(l, G(L, 3), c, d, gt(L.x, L.y, a, 402) < 0.4);
        }
        break;
      }
      case "collapsed": {
        K(0.24, 501).slice(0, Math.max(1, Math.floor(F / 14))).forEach((L) => {
          U(L) && (X(L, !1), Ta(l, G(L, 1), d));
        });
        break;
      }
      case "burial": {
        let W = 0;
        for (const L of K(0.36, 601)) {
          if (!U(L)) continue;
          const H = W++ % 3;
          H === 0 ? (X(L, !1), xu(l, G(L, 1))) : H === 1 ? (X(L), bu(l, G(L, 2)), X(L, !1), _s(l, G(L, 3))) : (X(L, !1), ss(l, G(L, 4), c));
        }
        break;
      }
      case "cells": {
        for (const W of K(0.26, 701))
          U(W) && (X(W), Su(l, G(W, 1)));
        break;
      }
      case "camp": {
        K(0.5, 1001).slice(0, 3).forEach((L, H) => {
          U(L) && (X(L, !1), H === 0 ? mu(l, G(L, 1)) : H === 1 ? gu(l, G(L, 2)) : wu(l, G(L, 3)));
        });
        break;
      }
      case "ritual": {
        const W = Math.round(k.x + (k.w - 1) / 2), L = Math.round(k.y + (k.h - 1) / 2), H = b(W, L);
        if (H !== null && As.has(H)) {
          l.atPoint(k.x + (k.w - 1) / 2, k.y + (k.h - 1) / 2, gt(W, L, a, 1101) * Math.PI, L * s + W);
          const et = Math.min(1.25, Math.max(0.7, Math.min(k.w, k.h) * 0.3));
          yu(l, (pt) => gt(W, L, a + 1102, pt), et, c, r === "halls" ? 10111548 : 14209730), d.push({ kind: "magic", x: W, y: 0.3, z: L, idx: L * s + W, color: f });
        }
        let ot = 0;
        for (const et of K(0.22, 1103))
          U(et) && (X(et, !1), ot++ % 2 === 0 ? ss(l, G(et, 4), c) : _s(l, G(et, 5)));
        break;
      }
    }
    if (g.has(k.id)) {
      let W = 0;
      for (const L of K(0.35, 930)) {
        if (W >= 2) break;
        U(L) && (X(L, !1), W % 2 === 0 ? _s(l, G(L, 91)) : Ta(l, G(L, 92), d), W++);
      }
    }
    const Y = p.get(k.id);
    if (Y) {
      for (const W of K(0.5, 940))
        if (U(W)) {
          X(W, !1), Y === "shield_wall" || Y === "war_band" || Y === "stone_guard" ? ka(l, G(W, 93)) : Y === "crypt_court" || Y === "ember_choir" ? ss(l, G(W, 94), c) : _s(l, G(W, 95));
          break;
        }
    }
    if (k.kind === "puzzle_vault")
      for (const W of i.puzzles ?? []) {
        if (W.roomId !== k.id) continue;
        const L = [
          [W.leverX, W.leverY],
          [W.plateX, W.plateY],
          [W.gateX, W.gateY]
        ];
        for (const [H, ot] of L)
          H === void 0 || ot === void 0 || H < 0 || ot < 0 || H >= s || ot >= o || d.push({ kind: "magic", x: H, y: 0.35, z: ot, idx: ot * s + H, color: f });
      }
  }
  for (let k = 0; k < o; k++)
    for (let A = 0; A < s; A++) {
      const D = k * s + A, G = i.tiles[D];
      if (!(!G || G.roomId !== -1 || !As.has(G.type) || w.has(D) || R(A, k)) && !(gt(A, k, a, 811) >= 0.08))
        for (const [O, U] of Sa) {
          if (!P(A + O, k + U)) continue;
          const X = M.get((k + U) * s + (A + O));
          if (X === void 0) continue;
          const F = (K) => gt(A * 13 + O + 7, k * 17 + U + 11, a + 813, K), V = gt(A, k, a, 812);
          if (l.at(A, k, O, U, D, [X]), (r === "sewers" || r === "prison") && V < 0.5)
            va(l, F);
          else if (r === "caves" && V < 0.5)
            Pa(l, F);
          else if ((r === "metropolis" || r === "halls") && V < 0.35)
            ss(l, F, c);
          else {
            const K = t[X]?.h ?? 1.1;
            Ca(l, Math.min(1.08, K));
          }
          break;
        }
    }
  const y = (k) => {
    const A = i.tiles[k]?.roomId;
    return A === void 0 || A < 0 ? "plain" : n.get(A) ?? "plain";
  }, _ = [], I = new h.Object3D();
  for (let k = 0; k < o; k++)
    for (let A = 0; A < s; A++) {
      const D = b(A, k);
      if (D === null || !As.has(D)) continue;
      const G = k * s + A, O = y(G), U = O === "collapsed" ? 0.5 : O === "shrine" ? 0.04 : 0.13;
      if (gt(A, k, a, 901) < U) {
        I.position.set(A + (gt(A, k, a, 902) - 0.5) * 0.3, 3e-3, k + (gt(A, k, a, 903) - 0.5) * 0.3), I.rotation.set(-Math.PI / 2, 0, gt(A, k, a, 904) * 6.28);
        const X = 0.55 + gt(A, k, a, 905) * 0.5;
        I.scale.set(X, X, 1), I.updateMatrix(), _.push({ idx: G, m: I.matrix.clone() });
      }
      if (gt(A, k, a, 910) < (O === "collapsed" ? 0.25 : 0.05) && !R(A, k) && !w.has(G)) {
        const X = (gt(A, k, a, 911) - 0.5) * 0.6, F = (gt(A, k, a, 912) - 0.5) * 0.6;
        l.atPoint(A + X, k + F, gt(A, k, a, 913) * 6.28, G), l.put("slab", "stone", dt(new h.Color(l.stone).multiplyScalar(0.62).getHex(), gt(A, k, a, 914), 0.25), [0, 6e-3, 0], [0.26, 0.03, 0.2], [0.07, 0, 0.04]), O === "collapsed" && l.put("rock", "stone", dt(l.stone, gt(A, k, a, 915), 0.25), [0.16, 0.03, 0.05], 0.08);
      }
    }
  tu(l, i), eu(l, i, c, d, u);
  const S = /* @__PURE__ */ new Map();
  for (const k of l.parts) {
    const A = `${k.geo}|${k.mat}`;
    let D = S.get(A);
    D || S.set(A, D = []), D.push(k);
  }
  const m = [], T = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0);
  for (const [k, A] of S) {
    const [D, G] = k.split("|"), O = new bt(lu[D](), hu[G](), A.length);
    O.castShadow = (D === "box" || D === "crate" || D === "cask") && G !== "wax" && G !== "glass" && G !== "glow", O.receiveShadow = !0, O.instanceMatrix.setUsage(h.DynamicDrawUsage), O.name = `theme:${k}`;
    const U = A.map((X, F) => (O.setMatrixAt(F, T), O.setColorAt(F, X.col), { idx: X.idx, m: X.m, cut: X.cut, col: X.col }));
    m.push({ inst: O, items: U });
  }
  if (_.length) {
    const k = new h.PlaneGeometry(1, 1), A = Tu(), D = new h.MeshStandardMaterial({
      color: 789774,
      ...A ? { alphaMap: A } : {},
      transparent: !0,
      opacity: A ? 0.7 : 0,
      roughness: 1,
      depthWrite: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -2
    }), G = new bt(k, D, _.length);
    G.name = "theme:cracks", G.receiveShadow = !0, G.renderOrder = 1, G.instanceMatrix.setUsage(h.DynamicDrawUsage), _.forEach((O, U) => G.setMatrixAt(U, T)), m.push({ inst: G, items: _ });
  }
  return { themes: n, insts: m, emitters: d, glows: c, mist: u };
}
let Le;
function Tu() {
  if (Le !== void 0) return Le;
  if (Le = null, typeof document > "u") return null;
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
    o(20, 64, -0.1, 24, 2.2, 0), o(64, 30, 1.6, 14, 1.6, 1), Le = new h.CanvasTexture(i);
  } catch {
    Le = null;
  }
  return Le;
}
function Cu(i) {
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
function _u(i, t, e, s, o) {
  const a = t > 0 ? Math.min(1, Math.max(0, i) / t) : 0, n = e === "smash" ? 1.35 : e === "jab2" || e === "bite" ? 0.8 : 1, r = s === "stone" || s === "metal" ? 0.5 : s === "bone" ? 0.8 : 1;
  return Math.min(0.25, (0.07 + a * 0.16) * n * r * (o ? 1.3 : 1));
}
const Ei = { drink: 0.6, read: 0.65, eat: 0.55, pour: 0.5, open: 0.45, unlock: 0.45, help: 0.8, give: 0.5, land: 0.32 }, ye = (i) => i * i * (3 - 2 * i), is = (i, t, e) => i < t ? ye(i / t) : i > 1 - e ? ye((1 - i) / e) : 1;
function Au(i, t) {
  const e = Math.max(0, Math.min(1, t)), s = is(e, 0.28, 0.24), o = [0.2, 0.42, 0.12], a = (r, l, c) => [o[0] + (r - o[0]) * s, o[1] + (l - o[1]) * s, o[2] + (c - o[2]) * s], n = { tilt: 0, roll: 0, open: 0, bend: 0, sink: 0 };
  switch (i) {
    case "drink":
      return { ...n, hand: a(0.05, 0.74, 0.19), tilt: -1.9 * is(e, 0.45, 0.25), bend: -0.12 * s };
    case "eat": {
      const r = e > 0.28 && e < 0.76 ? Math.abs(Math.sin((e - 0.28) / 0.48 * Math.PI * 2)) : 0;
      return { ...n, hand: a(0.03, 0.69 + r * 0.03, 0.2 - r * 0.04), bend: 0.05 * s + r * 0.05 };
    }
    case "read":
      return { ...n, hand: a(0, 0.55 + 0.1 * ye(e), 0.27), tilt: -0.7, open: s, bend: 0.07 * s };
    case "pour":
      return { ...n, hand: a(-0.08, 0.72, 0.24), tilt: 2.1 * is(e, 0.4, 0.25), bend: 0.04 * s };
    case "open":
      return { ...n, hand: a(0.12, 0.3 + 0.38 * ye(Math.max(0, (e - 0.35) / 0.65)), 0.38), bend: 0.32 * is(e, 0.25, 0.5), sink: 0.06 * s };
    case "unlock":
      return { ...n, hand: a(0.07, 0.5, 0.3 + 0.12 * is(e, 0.3, 0.25)), roll: 1.57 * ye(Math.max(0, Math.min(1, (e - 0.35) / 0.3))), bend: 0.12 * s };
    case "help":
      return { ...n, hand: a(0.1, 0.24, 0.42), bend: 0.36 * s, sink: 0.24 * s };
    case "give":
      return { ...n, hand: a(0.06, 0.52, 0.5), bend: 0.12 * s };
    case "land":
      return { ...n, hand: o, bend: 0.16 * (1 - ye(e)), sink: 0.17 * (1 - ye(e)) };
  }
}
function Du(i, t, e, s) {
  const o = Math.hypot(e, s), a = Math.hypot(i, t);
  return o > 0.2 && o < 2.6 && a > 0 && (i * e + t * s) / (o * a) < -0.6;
}
function zu(i, t = 0.55) {
  return ye(Math.max(0, Math.min(1, i / t)));
}
const Ce = (i, t, e = 0.6, s = 0) => ht(`gesture_${i}`, () => new h.MeshStandardMaterial({ color: t, roughness: e, metalness: s })), Aa = /* @__PURE__ */ new Map();
function Yt(i, t) {
  let e = Aa.get(i);
  return e || (e = t(), e.userData.shared = !0, Aa.set(i, e)), e;
}
function Ru(i, t) {
  const e = new h.Group();
  if (e.name = `gesture:${i}`, i === "drink" || i === "pour") {
    const s = new h.Color(t ?? "#c0563b").getHex();
    e.add(v(Yt("flask", () => new q(0.06, 10, 8)), Ce(`flask_${s.toString(16)}`, s, 0.25), [0, 0, 0])), e.add(v(Yt("neck", () => new Q(0.018, 0.022, 0.07, 8)), Ce("glass", 14214374, 0.2), [0, 0.075, 0]));
  } else if (i === "eat") {
    const s = new h.Color(t ?? "#b98a4a").getHex();
    e.add(v(Yt("bite", () => new B(0.11, 0.05, 0.08)), Ce(`food_${s.toString(16)}`, s, 0.9), [0, 0, 0]));
  } else if (i === "read") {
    const s = v(Yt("sheet", () => new h.BoxGeometry(0.3, 0.2, 6e-3)), Ce("paper", 14865840, 0.95), [0, 0, 0]);
    s.name = "sheet", e.add(s);
    for (const o of [-1, 1]) {
      const a = v(Yt("roll", () => new Q(0.02, 0.02, 0.24, 8)), Ce("rod", 7030054, 0.7), [0, 0, 0]);
      a.name = o < 0 ? "rollL" : "rollR", e.add(a);
    }
  } else if (i === "unlock") {
    const s = Ce("key", 10133672, 0.4, 0.7);
    e.add(v(Yt("shaft", () => new Q(0.011, 0.011, 0.15, 8)), s, [0, 0, 0.05], [Math.PI / 2, 0, 0])), e.add(v(Yt("bow", () => new lt(0.032, 0.01, 6, 12)), s, [0, 0, -0.05])), e.add(v(Yt("bit", () => new B(0.035, 0.012, 0.02)), s, [0.022, 0, 0.11]));
  } else if (i === "give")
    e.add(v(Yt("parcel", () => new B(0.13, 0.1, 0.1)), Ce("parcel", 9071171, 0.9), [0, 0, 0]));
  else return null;
  return e;
}
function Gu(i, t) {
  i.position.set(t.hand[0], t.hand[1], t.hand[2]), i.rotation.set(t.tilt, 0, t.roll);
  const e = i.getObjectByName("sheet");
  e && (e.scale.x = Math.max(0.08, t.open), i.getObjectByName("rollL")?.position.setX(-0.15 * t.open - 0.012), i.getObjectByName("rollR")?.position.setX(0.15 * t.open + 0.012));
}
function Fu(i, t) {
  const e = new h.Group(), s = ht(`ward_wall_${i}`, () => new h.MeshBasicMaterial({ color: 11006928, transparent: !0, opacity: 0.08 + i * 0.022, side: h.DoubleSide, depthWrite: !1 })), o = ht("ward_line", () => new h.MeshBasicMaterial({ color: 13761253, transparent: !0, opacity: 0.8 }));
  for (const [a, n] of t) {
    const r = [0, a ? Math.PI / 2 : 0, 0];
    e.add(v(Yt("wardWall", () => new h.PlaneGeometry(1, 0.8)), s, [a * 0.5, 0.4, n * 0.5], r));
    for (const l of [0.025, 0.8]) e.add(v(Yt("wardLine", () => new h.BoxGeometry(1.02, 0.022, 0.022)), o, [a * 0.5, l, n * 0.5], r));
  }
  return e;
}
function Lu(i, t, e) {
  const s = (o, a) => {
    let n = 0;
    for (let r = -1; r <= 1; r++) for (let l = -1; l <= 1; l++) (l || r) && i(o + l, a + r) && n++;
    return n >= 5;
  };
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([o, a]) => !i(t + o, e + a) && !s(t + o, e + a));
}
const _n = /* @__PURE__ */ new Set([z.Floor, z.Embers, z.Grass, z.TrapHidden, z.TrapRevealed, z.TrapTriggered, z.PressurePlate]), Da = {
  caves: { type: z.Crystal, hex: 8369919, radius: 3.2, strength: 1.4 },
  sewers: { type: z.Water, hex: 6277560, radius: 1.8, strength: 0.45 }
};
function Ht(i, t, e, s) {
  let o = i * 374761393 + t * 668265263 + e * 2246822519 + s * 3266489917 >>> 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177) >>> 0, ((o ^ o >>> 16) >>> 0) / 4294967296;
}
function za(i, t, e = 4) {
  const { width: s, height: o, tiles: a } = i, n = new Uint8Array(s * o).fill(255);
  let r = [];
  for (let l = 0; l < a.length; l++) t(a[l].type) && (n[l] = 0, r.push(l));
  for (let l = 1; l <= e && r.length; l++) {
    const c = [];
    for (const d of r) {
      const u = d % s, f = d / s | 0;
      for (let g = -1; g <= 1; g++) for (let p = -1; p <= 1; p++) {
        const M = u + p, b = f + g;
        if (M < 0 || b < 0 || M >= s || b >= o) continue;
        const P = b * s + M;
        n[P] !== 255 || !_n.has(a[P].type) || (n[P] = l, c.push(P));
      }
    }
    r = c;
  }
  return n;
}
const Eu = {
  sewers: { rate: [0.4, 0.18, 0.08], featureRate: 0.4, feature: z.Water, wall: [3, 5, 1.5, 0], open: [3, 0, 4, 1.2], near: [5, 3, 1, 0], round: /* @__PURE__ */ new Set([0, 3]), glow: [[0.35, 0.4], [0, 0], [0, 0], [0, 0]] },
  prison: { rate: [0.4, 0.17, 0.08], wall: [5, 3, 1, 1.2], open: [1, 3, 4, 2.5], round: /* @__PURE__ */ new Set([0, 3]), glow: [[0, 0], [0, 0], [0, 0], [0, 0]] },
  caves: { rate: [0.4, 0.18, 0.09], featureRate: 0.55, feature: z.Crystal, wall: [4, 1, 3, 2], open: [1.5, 1.5, 3, 4], near: [6, 4, 0.5, 0.5], round: /* @__PURE__ */ new Set([1, 3]), glow: [[0.8, 0.45], [0.45, 0.35], [0, 0], [0, 0]] },
  metropolis: { rate: [0.32, 0.16, 0.1], wall: [0, 3, 3, 4], open: [1.6, 3, 3, 2], round: /* @__PURE__ */ new Set([0, 3]), glow: [[0.3, 0.3], [0.18, 0.2], [0, 0], [0, 0]] }
};
function Bu(i, t) {
  const e = i.reduce((o, a) => o + a, 0);
  let s = 0;
  for (let o = 0; o < i.length; o++)
    if (s += i[o] / e, t < s) return o;
  return i.length - 1;
}
function Ou(i, t) {
  const e = Eu[i.region];
  if (!e) return [];
  const { width: s, height: o, tiles: a } = i, n = (f) => f === z.Wall, r = za(i, n, 3), l = e.feature !== void 0 ? za(i, (f) => f === e.feature, 2) : null, c = /* @__PURE__ */ new Set();
  for (const f of i.rooms) c.add((f.y + (f.h >> 1)) * s + f.x + (f.w >> 1));
  const d = [], u = /* @__PURE__ */ new Set();
  for (let f = 0; f < o; f++) for (let g = 0; g < s; g++) {
    const p = f * s + g;
    if (!_n.has(a[p].type)) continue;
    const M = r[p], b = l ? l[p] : 255, P = b <= 2, w = i.region === "metropolis" && c.has(p) && Ht(g, f, t, 11) < 0.7;
    let C = M <= 1 ? e.rate[0] : M === 2 ? e.rate[1] : e.rate[2];
    if (P && e.featureRate && (C = Math.max(C, e.featureRate * (b <= 1 ? 1 : 0.6))), !w && Ht(g, f, t, 1) >= C || !w && (u.has(p - 1) || u.has(p - s) || u.has(p - s - 1) || u.has(p - s + 1))) continue;
    u.add(p);
    const R = P && e.near ? e.near : M <= 1 ? e.wall : e.open, E = w ? 0 : Bu(R, Ht(g, f, t, 9));
    let y = 0, _ = 0;
    const I = P ? (O) => O === e.feature : n;
    for (let O = -2; O <= 2; O++) for (let U = -2; U <= 2; U++) {
      const X = g + U, F = f + O;
      if (!U && !O || X < 0 || F < 0 || X >= s || F >= o || !I(a[F * s + X].type)) continue;
      const V = 1 / (U * U + O * O);
      y -= U * V, _ -= O * V;
    }
    const S = e.round.has(E), m = !S && (y || _), T = m ? Math.atan2(_, y) + (Ht(g, f, t, 2) - 0.5) * 0.7 : Ht(g, f, t, 3) * Math.PI * 2, k = m && (M <= 1 || P) ? 0.32 : 0, A = 0.7 + Ht(g, f, t, 6) * 0.4, [D, G] = e.glow[E];
    d.push({
      idx: p,
      x: g - Math.cos(T) * k + (Ht(g, f, t, 4) - 0.5) * (S ? 0.35 : 0.2),
      z: f - Math.sin(T) * k + (Ht(g, f, t, 5) - 0.5) * (S ? 0.35 : 0.2),
      angle: T,
      len: w ? 1.35 : S ? A : A + 0.25,
      width: w ? 1.35 : S ? A * (0.85 + Ht(g, f, t, 7) * 0.3) : 0.45 + Ht(g, f, t, 7) * 0.3,
      heat: D > 0 ? D + Ht(g, f, t, 8) * G * (P ? 1.3 : 1) : 0,
      variant: E
    });
  }
  return d;
}
function Wu(i) {
  let t = i;
  return () => (t = t * 16807 % 2147483647) / 2147483647;
}
function os(i, t, e, s, o, a, n, r = 0.26) {
  const l = [], c = (d, u, f, g, p, M) => {
    const b = f;
    let P = 0;
    for (let w = 0; w < g; w++) {
      P = P * 0.72 + (i() - 0.5) * 0.42, f = b + (f - b + P) * 0.9;
      const C = (3 + i() * 2.5) * (t / 128), R = d + Math.cos(f) * C, E = u + Math.sin(f) * C;
      if (R < 3 || E < 3 || R > t - 3 || E > t - 3) break;
      const y = 1 - w / g;
      if (l.push({ x0: d, y0: u, x1: R, y1: E, w: p * (0.15 + 0.85 * y * y) * (0.75 + i() * 0.5) }), d = R, u = E, M < 2 && i() < (M ? 0.12 : r)) {
        const _ = i() < 0.5 ? -1 : 1;
        c(d, u, f + _ * (0.6 + i() * 0.6), Math.floor((g - w) * (0.35 + i() * 0.3)), p * 0.5, M + 1);
      }
    }
  };
  return c(e, s, o, a, n, 0), l;
}
function Rt(i, t, e, s, o, a = 0) {
  i.strokeStyle = e, i.lineCap = "round", i.lineJoin = "round";
  for (const n of t)
    n.w < a || (i.lineWidth = Math.max(0.6, n.w * s + o), i.beginPath(), i.moveTo(n.x0, n.y0), i.lineTo(n.x1, n.y1), i.stroke());
}
function ue(i, t, e, s, o, a, n = 9, r = 4) {
  i.save(), i.filter = `blur(${r}px)`, i.fillStyle = a;
  for (let l = 0; l < n; l++) {
    const c = t() * Math.PI * 2, d = t() * o * 0.55;
    i.beginPath(), i.ellipse(e + Math.cos(c) * d, s + Math.sin(c) * d, o * (0.3 + t() * 0.35), o * (0.22 + t() * 0.3), t() * Math.PI, 0, Math.PI * 2), i.fill();
  }
  i.restore();
}
function as(i, t, e, s, o, a, n, r) {
  i.fillStyle = a;
  for (let l = 0; l < n; l++) {
    const c = t() * Math.PI * 2, d = Math.sqrt(t()) * o;
    i.beginPath(), i.arc(e + Math.cos(c) * d, s + Math.sin(c) * d, r * (0.4 + t() * 0.8), 0, Math.PI * 2), i.fill();
  }
}
function Vu(i, t, e, s, o) {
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
const $u = {
  sewers: [
    // 0 algae: green-black slime, a few bioluminescent flecks
    (i, t, e, s) => {
      ue(i, e, s / 2, s / 2, s * 0.4, "rgba(26,48,30,0.42)", 10, s / 32), ue(i, e, s / 2, s / 2, s * 0.22, "rgba(38,70,40,0.5)", 7, s / 40), as(i, e, s / 2, s / 2, s * 0.36, "rgba(70,104,60,0.55)", 26, s / 70), t.save(), t.filter = `blur(${s / 100}px)`, as(t, e, s / 2, s / 2, s * 0.3, "rgb(60,200,170)", 9, s / 80), t.restore();
    },
    // 1 seep: a wet dark run out from the wall foot with a pale mineral rim
    (i, t, e, s) => Vu(i, e, s, "rgba(14,22,26,0.42)", "rgba(196,206,196,0.22)"),
    // 2 mossy crack
    (i, t, e, s) => {
      const o = os(e, s, 6, s / 2 + (e() - 0.5) * s * 0.15, (e() - 0.5) * 0.3, 30, s / 22);
      i.save(), i.filter = `blur(${s / 50}px)`, Rt(i, o, "rgba(40,74,40,0.5)", 2.2, 3), i.restore(), Rt(i, o, "rgba(10,12,10,0.9)", 0.9, 0.8);
    },
    // 3 drain grate: a round iron grille with a rust halo
    (i, t, e, s) => {
      const o = s / 2, a = s * 0.26;
      ue(i, e, o, o, s * 0.4, "rgba(70,40,20,0.28)", 8, s / 28), i.fillStyle = "rgba(8,9,10,0.95)", i.beginPath(), i.arc(o, o, a, 0, Math.PI * 2), i.fill(), i.strokeStyle = "rgba(58,56,54,1)", i.lineWidth = s / 26, i.beginPath(), i.arc(o, o, a, 0, Math.PI * 2), i.stroke(), i.lineWidth = s / 42;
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
      ue(i, e, s / 2, s / 2, s * 0.38, "rgba(96,46,18,0.36)", 10, s / 30), ue(i, e, s / 2, s / 2, s * 0.18, "rgba(120,58,22,0.45)", 6, s / 46), as(i, e, s / 2, s / 2, s * 0.42, "rgba(110,52,20,0.5)", 18, s / 80);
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
        const n = a / 5 * Math.PI * 2 + e() * 0.6, r = os(e, s, o, o, n, 12 + Math.floor(e() * 10), s / 40, 0.15);
        Rt(i, r, "rgba(10,10,12,0.9)", 0.9, 0.6);
      }
    },
    // 3 old stain: a dark splash with droplets
    (i, t, e, s) => {
      ue(i, e, s / 2, s / 2, s * 0.3, "rgba(38,20,15,0.42)", 9, s / 36), as(i, e, s / 2, s / 2, s * 0.45, "rgba(38,20,15,0.5)", 14, s / 60);
    }
  ],
  caves: [
    // 0 crystal vein: a branching crack whose core glows blue-violet
    (i, t, e, s) => {
      const o = os(e, s, 5, s / 2 + (e() - 0.5) * s * 0.15, (e() - 0.5) * 0.3, 34, s / 19);
      i.save(), i.filter = `blur(${s / 64}px)`, Rt(i, o, "rgba(30,36,60,0.3)", 1.6, 3), i.restore(), Rt(i, o, "rgba(14,16,26,0.95)", 1.1, 1), Rt(i, o, "rgba(90,120,190,1)", 0.45, 0, s / 64), t.save(), t.filter = `blur(${s / 85}px)`, Rt(t, o, "rgb(60,90,200)", 0.7, 0, s / 64), t.restore(), Rt(t, o, "rgb(140,200,255)", 0.25, 0, s / 40), Rt(t, o, "rgb(220,240,255)", 0.08, 0, s / 22);
    },
    // 1 shard glints: little angular crystal flakes catching the light
    (i, t, e, s) => {
      ue(i, e, s / 2, s / 2, s * 0.3, "rgba(24,26,36,0.12)", 7, s / 30);
      for (let o = 0; o < 9; o++) {
        const a = e() * Math.PI * 2, n = Math.sqrt(e()) * s * 0.3, r = s / 2 + Math.cos(a) * n, l = s / 2 + Math.sin(a) * n, c = s * (0.025 + e() * 0.045), d = e() * Math.PI, u = [0, 1, 2, 3].map((f) => [r + Math.cos(d + f * 1.57 + e() * 0.4) * c * (f % 2 ? 0.45 : 1), l + Math.sin(d + f * 1.57 + e() * 0.4) * c * (f % 2 ? 0.45 : 1)]);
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
      const o = os(e, s, 6, s / 2 + (e() - 0.5) * s * 0.15, (e() - 0.5) * 0.3, 30, s / 24);
      i.save(), i.filter = `blur(${s / 40}px)`, Rt(i, o, "rgba(120,84,40,0.4)", 2.6, 4), i.restore(), Rt(i, o, "rgba(14,12,10,0.92)", 0.9, 0.8);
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
            const f = 0.5 + e() * 1.4;
            n.beginPath(), n.arc(o, o, c, d, Math.min(u, d + f)), n.stroke(), d += f + 0.08 + e() * 0.25;
          }
        }
        for (let c = 0; c < 12; c++) {
          const d = c / 12 * Math.PI * 2, u = a * 0.84, f = a * (0.92 + c % 3 * 0.02);
          n.beginPath(), n.moveTo(o + Math.cos(d) * u, o + Math.sin(d) * u), n.lineTo(o + Math.cos(d + 0.12) * f, o + Math.sin(d + 0.12) * f), n.lineTo(o + Math.cos(d + 0.22) * u, o + Math.sin(d + 0.22) * u), n.stroke();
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
      const o = os(e, s, 6, s / 2 + (e() - 0.5) * s * 0.15, (e() - 0.5) * 0.3, 30, s / 26, 0.2);
      Rt(i, o, "rgba(16,12,8,0.85)", 1.2, 1), Rt(i, o, "rgba(196,152,62,1)", 0.55, 0.4), Rt(t, o, "rgb(150,105,30)", 0.5, 0.3);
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
      ue(i, e, s / 2, s / 2, s * 0.38, "rgba(10,9,8,0.4)", 10, s / 24), as(i, e, s / 2, s / 2, s * 0.36, "rgba(150,142,130,0.3)", 16, s / 110);
    }
  ]
}, bi = /* @__PURE__ */ new Map();
function Nu(i) {
  if (bi.has(i)) return bi.get(i);
  const t = $u[i];
  let e = null;
  if (t && typeof document < "u")
    try {
      const a = () => {
        const d = document.createElement("canvas");
        return d.width = d.height = 512, d;
      }, n = a(), r = a(), l = n.getContext("2d"), c = r.getContext("2d");
      if (l && c && typeof l.fillRect == "function") {
        l.clearRect(0, 0, 512, 512), c.fillStyle = "#000", c.fillRect(0, 0, 512, 512);
        const d = Wu(4231 + i.length * 977);
        t.forEach((g, p) => {
          const M = p % 2 * 256, b = Math.floor(p / 2) * 256;
          for (const P of [l, c])
            P.save(), P.beginPath(), P.rect(M, b, 256, 256), P.clip(), P.translate(M, b);
          g(l, c, d, 256), l.restore(), c.restore();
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
  return bi.set(i, e), e;
}
function Uu(i, t, e) {
  const s = Nu(i.region);
  if (!s) return null;
  const o = Ou(i, t);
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
  const l = new bt(a, r, o.length);
  l.name = `ground-detail:${i.region}`, l.receiveShadow = !0, l.renderOrder = 1, l.instanceMatrix.setUsage(h.DynamicDrawUsage);
  const c = new h.Object3D(), d = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0), u = o.map((f, g) => {
    c.position.set(f.x, 3e-3, f.z), c.rotation.set(0, -f.angle, 0), c.scale.set(f.len, 1, f.width), c.updateMatrix();
    const p = new h.Color(1, f.heat, f.variant / 3);
    return l.setMatrixAt(g, d), l.setColorAt(g, p), { idx: f.idx, m: c.matrix.clone(), col: p };
  });
  return { inst: l, items: u };
}
const Ra = () => new h.MeshDepthMaterial({ depthPacking: h.RGBADepthPacking });
let Ga = null, Fa = null;
function Hu(i) {
  i.traverse((t) => {
    t.isInstancedMesh && An(t);
  });
}
function An(i) {
  const t = i.customDepthMaterial;
  !i.castShadow || t && t !== Ga && t !== Fa || (Array.isArray(i.material) ? i.material : [i.material]).some((s) => s.alphaTest > 0) || (i.customDepthMaterial = i.instanceColor ? Fa ?? (Fa = Ra()) : Ga ?? (Ga = Ra()));
}
function La(i) {
  i.traverseVisible((t) => {
    const e = t;
    e.isMesh && !Array.isArray(e.material) && ju(e.material, e.geometry) && (e.material.forceSinglePass = !0);
  });
}
function ju(i, t) {
  if (!i.transparent || i.forceSinglePass || i.side !== h.DoubleSide || i.depthWrite) return !1;
  const e = i;
  if (!e.isMeshBasicMaterial) return !1;
  const s = !e.map && !e.alphaMap && !e.vertexColors && !e.envMap, o = t.type === "PlaneGeometry" && t.attributes.position?.count === 4;
  return s || o || e.blending === h.AdditiveBlending;
}
class Xu {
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
    for (Ku(t, s.uniforms), this.kept.set(o, t), this.keptMaterials.add(t); this.kept.size > this.limit; ) {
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
const Yu = [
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
function Ku(i, t) {
  const e = i;
  for (const s of Object.keys(e)) {
    const o = e[s];
    o && typeof o == "object" && o.isTexture && (e[s] = null);
  }
  if (!(!t || i.isShaderMaterial))
    for (const s of Yu) {
      const o = t[s];
      o && o.value?.isTexture && (o.value = null);
    }
}
const Bi = /* @__PURE__ */ new Set();
function qu(i) {
  for (const t of Bi) if (t.retire(i)) return !0;
  return !1;
}
const Ea = { sovereign_auric: 0.3, gilded_chaplain: 0.26, shard_caller: 0.25, dwarf_warlock: 0.24, shaman: 0.24 }, Dn = new h.CircleGeometry(1, 20).rotateX(Math.PI / 2), zn = new h.MeshBasicMaterial({ color: 854546 });
Dn.userData.shared = zn.userData.shared = !0;
const ns = new h.Box3(), Qu = new h.Box3(), Rn = new h.Vector3();
function Zu(i) {
  ns.makeEmpty(), i.updateMatrixWorld(!0);
  const t = i.matrixWorld.clone().invert();
  return i.traverse((e) => {
    const s = e;
    !s.isMesh || !s.geometry || (s.geometry.boundingBox || s.geometry.computeBoundingBox(), ns.union(Qu.copy(s.geometry.boundingBox).applyMatrix4(s.matrixWorld).applyMatrix4(t)));
  }), ns.isEmpty() ? ns.set(Rn.set(-0.3, 0, -0.3), new h.Vector3(0.3, 1, 0.3)) : ns;
}
function Ju(i, t, e, s = Math.random()) {
  const { root: o, body: a, joints: n, baseScale: r, kind: l } = i, c = A0(l), d = Math.atan2(t.x, t.z), u = a.rotation.y, f = Zu(a);
  let g;
  for (const I of o.children)
    I.name === "shadow" ? g = I : I !== a && (I.visible = !1);
  const p = new h.Group();
  if (p.rotation.order = "YXZ", o.rotation.set(0, 0, 0), o.add(p), p.add(a), a.position.set(0, 0, 0), l in Ea) {
    const I = new h.Mesh(Dn, zn);
    I.scale.setScalar(Ea[l]), I.position.y = 0.03, a.add(I);
  }
  const M = Math.sin(d - u), b = c === "keel" && Math.abs(M) > 0.3 ? -Math.sign(M) : s < 0.5 ? 1 : -1, P = R0(l), w = c === "keel" ? u : c === "crumble" ? d + b * Math.PI / 2 : d;
  let C, R;
  if (c === "keel") {
    const I = (m, T) => -(b * m * Math.sin(P) + T * Math.cos(P)), S = [f.min.x, f.max.x].flatMap((m) => [f.min.y, f.max.y].map((T) => I(m, T)));
    C = Math.max(...S), R = -Math.min(...S);
  } else {
    const I = u - w, S = [f.min.x, f.max.x].flatMap((m) => [f.min.z, f.max.z].map((T) => -m * Math.sin(I) + T * Math.cos(I)));
    C = Math.max(...S), R = -Math.min(...S);
  }
  const E = c === "keel" ? 0.82 : 0.6, y = P < 0.6 ? -0.22 * r : Math.max(0.03, Math.min(l === "scorpio" ? 0.24 : 1, C * E) * r), _ = P < 0.6 ? f.max.y * r : y + Math.max(0.1, R * r);
  return { root: o, body: a, frame: p, shadow: g, joints: n, style: c, shape: { turn: P, rest: y, thick: _ }, baseScale: r, duration: D0(c, e), blow: d, yaw: w, facing: u, side: b, from: o.position.clone() };
}
function tp(i, t, e) {
  var n;
  const s = z0(i.style, t, i.side, i.shape), o = i.style === "crumble" && !!i.joints;
  i.joints && !o && fr(i.joints, e), i.frame.rotation.set(o ? 0 : -s.pitch, i.yaw, o ? 0 : s.roll), i.body.rotation.set(0, i.facing - i.yaw + (o ? 0 : s.spin), 0);
  const a = Math.max(0, (t - 0.76) / 0.24);
  if (i.frame.position.y = o ? -0.55 * a ** 1.6 : s.sink, i.body.scale.set(i.baseScale * s.scaleXZ, i.baseScale * Math.max(0.02, s.scaleY), i.baseScale * s.scaleXZ), o && op(i, t), i.root.position.set(i.from.x + Math.sin(i.blow) * s.slide, i.from.y, i.from.z + Math.cos(i.blow) * s.slide), i.shadow) {
    const r = o ? 0 : -s.pitch * 0.2;
    i.shadow.position.x = Math.sin(i.yaw) * r, i.shadow.position.z = Math.cos(i.yaw) * r, (n = i.shadow.userData).size ?? (n.size = i.shadow.scale.x), i.shadow.scale.setScalar(i.shadow.userData.size * Math.max(1e-3, 1 - a));
  }
}
const ep = {
  legL: { at: [-0.12, 0.05, 0.12], turn: [-1.5, 0.5, 0], start: 0.1 },
  legR: { at: [0.16, 0.05, 0.02], turn: [-1.5, -0.7, 0], start: 0.13 },
  armL: { at: [-0.3, 0.08, 0], turn: [0, 0.6, -1.4], start: 0.2 },
  armR: { at: [0.3, 0.08, 0.06], turn: [0, -0.5, 1.45], start: 0.24 },
  head: { at: [0.06, 0.1, 0.5], turn: [0.5, 0.4, 1.3], start: 0.28 }
}, sp = new h.Matrix4(), Ba = new h.Matrix4(), Si = new h.Vector3(), vi = new h.Quaternion(), ip = new h.Matrix4(), Oa = new h.Vector3(), Wa = new h.Quaternion(), Va = new h.Euler(), $a = new h.Vector3(1, 1, 1);
function op(i, t) {
  const e = i.joints, s = (e.head ?? e.armL ?? e.legL)?.parent, o = Math.min(1, Math.max(0, (t - 0.16) / 0.26)) ** 2, a = e.legL?.userData.rest?.y ?? 0.3;
  Si.set(0, -a * 0.86 * o, 0), vi.setFromEuler(Va.set(-0.5 * o, 0, 0.75 * o * i.side)), Ba.copy(sp.compose(Si, vi, $a)).invert(), i.body.position.y = Si.y * i.baseScale, i.body.quaternion.multiply(vi);
  for (const n in e) {
    const r = e[n], l = ep[n];
    if (!l || r.parent !== s) {
      r.rotation.set(r.rotation.x * 0.9, r.rotation.y * 0.9, r.rotation.z * 0.9);
      continue;
    }
    const c = r.userData.rest, d = Math.min(1, Math.max(0, (t - l.start) / 0.3));
    if (d === 0) continue;
    const u = Math.min(1, Math.max(0, (t - l.start - 0.3) / 0.16)), f = Math.sin(Math.PI * u) * (n === "head" ? 0.09 : 0.03), g = n === "head" ? i.side : 1;
    Oa.set(c.x + (l.at[0] * g - c.x) * d, c.y + (l.at[1] - c.y) * d * d + f, c.z + (l.at[2] - c.z) * d), Wa.setFromEuler(Va.set(l.turn[0] * d, l.turn[1] * d * g, l.turn[2] * d * g)), ip.compose(Oa, Wa, $a).premultiply(Ba).decompose(r.position, r.quaternion, Rn);
  }
}
const Na = 3e4, ap = 4, Pi = (i) => [i.material ?? []].flat();
function Ua(i, t) {
  const e = [], s = [], o = new h.Frustum();
  i.updateMatrixWorld(), t.updateMatrixWorld();
  const a = new h.Matrix4().multiplyMatrices(t.projectionMatrix, t.matrixWorldInverse);
  return o.setFromProjectionMatrix(a), i.traverseVisible((n) => {
    if (!n.material) return;
    let r;
    n instanceof bt ? (n.pack(a), r = n.drawn > 0) : r = !n.frustumCulled || n.isInstancedMesh || (n.isSprite ? o.intersectsSprite(n) : o.intersectsObject(n)), (r ? e : s).push(n);
  }), { inView: e, beside: s };
}
class np {
  /**
   * `prepare` does to a material what the scene does before it draws one, since that changes the shader. `glow` gives the
   * full-screen passes that follow the scene, if there are any; the last of them is the one that goes to the screen.
   */
  constructor(t, e, s = () => []) {
    x(this, "waiting", null);
    /** Out of view at first: asked for once the picture stands, so that it comes sooner. */
    x(this, "beside", []);
    x(this, "asked", []);
    x(this, "ready", 0);
    x(this, "opened", 0);
    x(this, "startedAt", 0);
    x(this, "rounds", 0);
    x(this, "sentAt", 0);
    x(this, "fence", null);
    x(this, "finished", !1);
    this.renderer = t, this.prepare = e, this.glow = s;
  }
  get done() {
    return this.finished;
  }
  /** The graphics level has changed, or the chip has lost everything: what was asked for no longer fits. */
  restart() {
    this.waiting = null, this.beside = [], this.asked = [], this.ready = this.opened = this.rounds = this.sentAt = 0, this.fence = null, this.finished = !1;
  }
  /** Go on for at most about `budgetMs`. True once the picture can be drawn without waiting. `target` is what the scene is drawn to. */
  step(t, e, s, o, a = 50) {
    if (this.finished) return !0;
    if (!this.waiting) {
      this.startedAt = t;
      const l = (u) => Pi(u).some((f) => (f.metalness ?? 0) >= _i), { inView: c, beside: d } = Ua(e, s);
      this.beside = d, this.waiting = [...c.filter(l), ...c.filter((u) => !l(u))], this.askGlow();
    }
    if (t - this.startedAt > Na) return this.finish();
    const n = performance.now(), r = () => performance.now() - n < a;
    if (this.waiting.length)
      return this.ask(this.waiting, e, s, o, r), this.waiting.length || (this.asked = [...this.renderer.info.programs ?? []]), !1;
    for (; this.ready < this.asked.length; ) {
      if (!this.asked[this.ready].isReady()) return !1;
      this.ready++;
    }
    for (; this.opened < this.asked.length; ) {
      if (!r()) return !1;
      const l = this.asked[this.opened];
      l.getUniforms(), l.getAttributes(), this.opened++;
    }
    return this.finish();
  }
  /**
   * Just before the picture is drawn: has something turned up that no shader was asked for? The dungeon goes on being
   * furnished meanwhile. If so, wait for that as well.
   */
  settled(t, e) {
    if (this.sentAt || this.rounds >= ap) return !0;
    const s = this.renderer.properties, o = Ua(t, e).inView.filter((a) => Pi(a).some((n) => !s.get(n).currentProgram));
    return o.length ? (this.rounds++, this.waiting = o, this.asked = [], this.ready = this.opened = 0, this.finished = !1, !1) : !0;
  }
  /** The picture has been handed over. The chip may work on it for seconds yet: some drivers finish shaders as they are first used. */
  sent(t) {
    const e = this.renderer.getContext();
    this.sentAt = t, this.fence = e.fenceSync?.(e.SYNC_GPU_COMMANDS_COMPLETE, 0) ?? null, e.flush();
  }
  /** Whether the chip has finished it, asked in passing: from here on questions to it are answered at once. */
  arrived(t) {
    if (!this.sentAt) return !1;
    if (this.fence) {
      const e = this.renderer.getContext();
      if (t - this.sentAt < Na && e.getSyncParameter(this.fence, e.SYNC_STATUS) === e.UNSIGNALED) return !1;
      e.deleteSync(this.fence), this.fence = null;
    }
    return !0;
  }
  /** After that, in quiet moments: the shaders of what stood beside the picture. False once there is nothing left to ask for. */
  askBeside(t, e, s) {
    if (!this.beside.length) return !1;
    const o = performance.now();
    return this.ask(this.beside, t, e, s, () => performance.now() - o < 6), !0;
  }
  /** The passes have a quad and a light state (none) of their own. */
  askGlow() {
    const t = this.glow();
    if (!t.length) return;
    const { renderer: e } = this, s = e.getRenderTarget(), o = new h.WebGLRenderTarget(1, 1), a = new h.PlaneGeometry(2, 2), n = new h.OrthographicCamera();
    e.setRenderTarget(o), t.forEach((r, l) => {
      l === t.length - 1 && e.setRenderTarget(null), e.compile(new h.Mesh(a, r), n);
    }), e.setRenderTarget(s), o.dispose(), a.dispose();
  }
  ask(t, e, s, o, a) {
    const { renderer: n } = this, r = n.getRenderTarget();
    n.setRenderTarget(o);
    try {
      do {
        const l = t.splice(0, 8);
        for (const c of l) Pi(c).forEach(this.prepare);
        n.compile({ traverse: (c) => l.forEach(c), traverseVisible: () => {
        } }, s, e);
      } while (t.length && a());
    } finally {
      n.setRenderTarget(r);
    }
  }
  finish() {
    return this.asked = [], this.finished = !0;
  }
}
const Ds = [
  // creatures and heroes, cloth seen from both sides, what a mimic is made of, and a chest's lid
  ["skinned", "painted"],
  ["skinned", "painted", "both"],
  ["painted"],
  ["painted", "shadowed"],
  ["painted", "both"],
  ["lit", "model", "shadowed"],
  ["skinned", "lit", "model"],
  ["skinned", "lit", "model", "metal"],
  ["skinned", "lit", "model", "both"],
  // cloth
  ["lit", "model", "shadowed", "map", "normalMap"],
  // a fight: slashes, rings, halos, marks over heads
  ["clear"],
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
function Ha(i, t, e) {
  const s = (c) => i.includes(c), o = s("map") ? t : null;
  if (s("sprite")) return new h.Sprite(new h.SpriteMaterial({ map: o, toneMapped: !s("untoned") }));
  const a = { map: o, vertexColors: s("colours"), transparent: s("clear"), side: s("both") ? h.DoubleSide : s("inside") ? h.BackSide : h.FrontSide }, n = e ?? (s("painted") ? un(s("both") ? h.DoubleSide : h.FrontSide) : s("lit") ? new h.MeshStandardMaterial({
    ...a,
    metalness: s("metal") ? 1 : 0,
    normalMap: s("relief") || s("normalMap") ? t : null,
    roughnessMap: s("relief") ? t : null
  }) : new h.MeshBasicMaterial({ ...a, toneMapped: !s("untoned") }));
  e || (n.forceSinglePass = s("clear") && s("both"));
  const r = new h.BufferGeometry();
  r.setAttribute("position", new h.BufferAttribute(new Float32Array(9), 3)), r.setAttribute("normal", new h.BufferAttribute(new Float32Array(9), 3)), r.setAttribute("uv", new h.BufferAttribute(new Float32Array(6), 2)), (s("colours") || s("painted")) && r.setAttribute("color", new h.BufferAttribute(new Float32Array(9), 3));
  const l = s("instanced") ? new h.InstancedMesh(r, n, 1) : s("skinned") ? new h.SkinnedMesh(r, n) : new h.Mesh(r, n);
  return s("tinted") && l.setColorAt(0, new h.Color()), l.receiveShadow = s("shadowed"), s("model") ? Nt(l) : l;
}
class rp {
  /**
   * `prepare` does to a material what the scene does before it draws one, since that changes the shader. `grounds` make
   * the surfaces with shaders of their own (water, lava, seams), which no combination of switches can stand in for.
   */
  constructor(t, e, s = []) {
    x(this, "held", []);
    x(this, "pixel", null);
    this.renderer = t, this.prepare = e, this.grounds = s;
  }
  get done() {
    return this.held.length === Ds.length + this.grounds.length;
  }
  /** Hand the driver the next kind. `target` is what the scene is drawn to: the shaders for the screen differ. */
  step(t, e, s) {
    if (this.done) return;
    this.pixel ?? (this.pixel = new h.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1));
    const o = this.held.length, a = o < Ds.length ? Ha(Ds[o], this.pixel) : Ha(["instanced", "tinted", "shadowed"], this.pixel, this.grounds[o - Ds.length](this.pixel));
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
const lp = 2e4;
class hp {
  constructor(t, e, s, o, a, n) {
    x(this, "waiting", []);
    x(this, "made", []);
    /** How many of those the driver has finished and three.js has opened. */
    x(this, "opened", 0);
    x(this, "stage");
    x(this, "offscreen");
    x(this, "startedAt");
    this.renderer = t, this.look = a, this.startedAt = n, this.offscreen = a.post ? new h.WebGLRenderTarget(1, 1) : null;
    const r = /* @__PURE__ */ new Set();
    e.traverse((c) => {
      const d = c.material;
      if (d)
        for (const u of Array.isArray(d) ? d : [d]) {
          const f = this.live(u).currentProgram;
          if (!f) continue;
          const p = a.reflections && (u.metalness ?? 0) >= _i ? u : f;
          r.has(p) || (r.add(p), this.waiting.push({ object: c, material: u }));
        }
    });
    const l = [];
    e.traverseVisible((c) => {
      c.isLight && c !== o && !s.includes(c) && l.push(c);
    }), l.push(Object.create(o, { castShadow: { value: a.shadows } }));
    for (let c = 0; c < a.points; c++) l.push(new h.PointLight());
    this.stage = Object.create(e, { traverseVisible: { value: (c) => l.forEach(c) } });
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
        const { object: l, material: c } = this.waiting.shift(), d = this.copyOf(c);
        this.made.push(d);
        const u = Object.create(l, { material: { value: d } }), f = { isScene: !1, traverse: (g) => g(u), traverseVisible: () => {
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
    const s = mr(), o = e;
    return s && o.envMap === s && !this.look.reflections ? o.envMap = null : this.look.reflections && !o.envMap && o.isMeshStandardMaterial && o.metalness >= _i && (o.envMap = s), e;
  }
  /** Whether the change can be made without waiting for the driver. */
  ready(t) {
    return t - this.startedAt > lp ? !0 : !this.waiting.length && this.opened === this.made.length;
  }
  /** Let go of the copies: only once the new level has been drawn, since shaders nobody holds are thrown away. */
  dispose() {
    this.waiting.length = 0;
    for (const t of this.made) t.dispose();
    this.made.length = this.opened = 0, this.offscreen?.dispose();
  }
}
const zs = 24, Hs = 7, pe = Hs + 1, ja = 6, Xa = 0.55, cp = 0.018;
class dp {
  constructor() {
    x(this, "mesh");
    x(this, "slots", Array.from({ length: zs }, () => null));
    x(this, "position", new h.BufferAttribute(new Float32Array(zs * pe * 3), 3));
    x(this, "color", new h.BufferAttribute(new Float32Array(zs * pe * 4), 4));
    x(this, "tint", new h.Color());
    x(this, "warm", !1);
    const t = [];
    for (let o = 0; o < zs; o++) {
      const a = o * pe;
      for (let n = 0; n < Hs; n++) t.push(a, a + 1 + n, a + 1 + (n + 1) % Hs);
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
    a < 0 && (a = this.slots.reduce((c, d, u) => d.age > this.slots[c].age ? u : c, 0));
    const n = 0.16 + o() * 0.14, r = t + (o() - 0.5) * 0.3, l = e + (o() - 0.5) * 0.3;
    this.slots[a] = { x: r, z: l, age: 0 }, this.tint.setHex(s);
    for (let c = 0; c < pe; c++) {
      const d = (c - 1) / Hs * Math.PI * 2, u = c === 0 ? 0 : n;
      this.position.setXYZ(a * pe + c, r + Math.cos(d) * u, cp, l - Math.sin(d) * u), this.color.setXYZW(a * pe + c, this.tint.r, this.tint.g, this.tint.b, Xa);
    }
    this.position.needsUpdate = !0, this.color.needsUpdate = !0, this.mesh.visible = !0;
  }
  /** Fade by `dt` seconds, and drop the ones whose tile `seen` no longer shows. */
  update(t, e) {
    this.mesh.visible && (this.slots.forEach((s, o) => {
      if (!s) return;
      s.age += t;
      const a = s.age >= ja || !e(Math.round(s.x), Math.round(s.z));
      a && (this.slots[o] = null);
      const n = a ? 0 : Xa * (1 - s.age / ja);
      for (let r = 0; r < pe; r++) this.color.setW(o * pe + r, n);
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
const zt = class zt {
  constructor() {
    x(this, "on", !0);
    /** One picture every so many beats. */
    x(this, "every", 1);
    x(this, "beat", 0);
    x(this, "lastOffer", 0);
    x(this, "lightOffer", !1);
    /** Gaps between offers after a frame without a picture: nothing delayed them, so they show the screen's own beat. */
    x(this, "light", []);
    x(this, "any", []);
    x(this, "played", 0);
    x(this, "pictures", 0);
    x(this, "late", 0);
    x(this, "bad", 0);
    x(this, "trialFrom", 0);
    x(this, "changedAt", 0);
    x(this, "aloneUntil", 0);
  }
  /** Beats for one picture. The beat can grow after it was chosen (a battery saver halves the screen's rate, a busy computer
   *  offers fewer frames), so the floor is kept here too: seen on a laptop on 29 December, two beats of 33 ms, 15 a second. */
  get hold() {
    if (!this.on) return 1;
    let t = this.every;
    for (; t > 1 && this.beat * t > 1e3 / zt.SLOWEST_FPS; ) t--;
    return t;
  }
  /** The screen's beat in ms, or 0 while unknown. */
  get beatMs() {
    return this.beat;
  }
  /** Pictures a second while held, or 0. */
  get heldFps() {
    return this.hold > 1 && this.beat ? 1e3 / (this.beat * this.every) : 0;
  }
  setOn(t) {
    this.on !== t && (this.on = t, this.freshStart());
  }
  /** The work has changed (another graphics level): what was learnt about the full rate no longer counts. */
  freshStart() {
    this.every = 1, this.trialFrom = this.aloneUntil = this.bad = 0, this.clear();
  }
  /** The browser offers a frame. */
  offer(t) {
    const e = t - this.lastOffer;
    this.lastOffer = t;
    const s = this.lightOffer ? this.light : this.any;
    if (this.lightOffer = !0, e < 3 || e > 40 || (s.push(e), s.length < 30)) return;
    const o = s.splice(0).sort((a, n) => a - n);
    s === this.light ? this.beat = o[15] : (!this.beat || o[6] < this.beat * 0.9) && (this.beat = o[6]);
  }
  pause() {
    this.lastOffer = 0, this.lightOffer = !1;
  }
  /** May the next picture of a movement be drawn, `gap` ms after the last? */
  due(t) {
    return this.hold === 1 || !this.beat || t >= (this.hold - 0.5) * this.beat;
  }
  /** A picture was drawn. `gap` is the time since the last one if both belong to a movement, else 0. */
  drew(t, e) {
    this.lightOffer = !1, !(!this.on || !this.beat || e <= 0 || e > 250) && (this.played += e, this.pictures++, e > (this.hold + 0.5) * this.beat && this.late++, this.played >= zt.WINDOW_MS && this.judge(t));
  }
  judge(t) {
    const e = this.late > this.pictures * zt.LATE_SHARE, s = this.pictures * 1e3 / this.played;
    if (this.clear(), this.trialFrom) {
      e && (this.every = this.trialFrom, this.aloneUntil = t + zt.LEAVE_ALONE_MS), this.trialFrom = 0, this.changedAt = t, this.bad = 0;
      return;
    }
    this.bad = e ? this.bad + 1 : 0;
    const o = 1e3 / (this.beat * (this.every + 1));
    this.bad >= 2 && this.every < 3 && o >= zt.SLOWEST_FPS && s <= o * zt.WORTH_IT ? (this.every++, this.changedAt = t, this.bad = 0) : this.every > 1 && !e && t - this.changedAt >= zt.RETRY_MS && t >= this.aloneUntil && (this.trialFrom = this.every--);
  }
  clear() {
    this.played = this.pictures = this.late = 0;
  }
};
/** Play between two judgements. */
x(zt, "WINDOW_MS", 3e3), /** More than this share of late pictures makes a bad window; two in a row slow the beat. */
x(zt, "LATE_SHARE", 0.2), x(zt, "RETRY_MS", 2e4), x(zt, "LEAVE_ALONE_MS", 3e5), x(zt, "SLOWEST_FPS", 28), /** Not held if that gave up more than this: 52 pictures a second look better than an even 30. */
x(zt, "WORTH_IT", 1.6);
let Oi = zt;
const ki = [14, 20, 28, 36, 50, 100], Ct = class Ct {
  constructor(t = 0) {
    x(this, "frameStats", { drawn: 0, skipped: 0, idle: !1 });
    x(this, "rhythm", new Oi());
    x(this, "modalPaused", !1);
    /** Did the last picture belong to a movement? */
    x(this, "lastBusy", !1);
    x(this, "span", Ct.emptySpan());
    x(this, "wakePending", !1);
    /** Nothing has been shown yet, so no window may stop the work on it: opening one drops a pending wake. */
    x(this, "firstOwed", !1);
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
  static emptySpan() {
    return { gaps: [...ki.map(() => 0), 0], late: 0, resting: 0, drawn: 0, updateMs: 0, drawMs: 0 };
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
    return t - this.lastActivityAt < Ct.ACTIVE_HOLD_MS;
  }
  /** Returns true if camera parameters changed since the previous check (and refreshes activity). */
  checkCameraSignature(t, e) {
    return t !== this.lastCamSig ? (this.lastCamSig = t, this.lastActivityAt = e, !0) : !1;
  }
  /** Target idle FPS given time since last activity and reduced-motion preference. */
  targetIdleFps(t, e) {
    return t - this.lastActivityAt >= Ct.AWAY_AFTER_MS ? Ct.AWAY_FPS : t - this.lastActivityAt >= Ct.DEEP_IDLE_AFTER_MS ? e ? Ct.REDUCED_MOTION_DEEP_IDLE_FPS : Ct.DEEP_IDLE_FPS : Ct.IDLE_FPS;
  }
  resetPerfWindow() {
    this.perf.start = 0, this.perf.lastDraw = 0;
  }
  /** Track browser requestAnimationFrame cadence; resets window cleanly while suspended. */
  beginBrowserFrame(t, e) {
    const s = this.perf;
    if (e || this.modalPaused) {
      this.rhythm.pause(), s.start = 0, s.lastDraw = 0;
      return;
    }
    this.rhythm.offer(t), s.start || (s.start = t, s.frames = 0, s.browserFrames = 0, s.cpuAcc = 0, s.frameTimes = []), s.browserFrames++;
  }
  /**
   * Decide whether this tick should perform a GPU render pass or skip it.
   * Updates frameStats.idle / drawn / skipped consistently.
   */
  shouldDraw(t, e) {
    if (e.hidden || e.contextLost)
      return { draw: !1, reason: "hidden" };
    if (this.modalPaused && this.firstOwed && (this.wakePending = !0), this.modalPaused && !this.wakePending)
      return this.frameStats.idle = !0, this.frameStats.skipped++, { draw: !1, reason: "modal" };
    if (this.wakePending)
      return this.wakePending = !1, this.frameStats.idle = !1, this.frameStats.drawn++, { draw: !0, reason: "wake" };
    if (this.frameStats.idle = !e.busy, e.busy) {
      if (this.lastBusy && !this.rhythm.due(t - this.lastDrawTime))
        return this.frameStats.skipped++, { draw: !1, reason: "beat" };
    } else {
      const s = this.targetIdleFps(t, e.reduceMotion);
      if (t - this.lastDrawTime < 1e3 / s - 2)
        return this.frameStats.skipped++, { draw: !1, reason: "throttled" };
    }
    return this.frameStats.drawn++, { draw: !0, reason: "draw" };
  }
  /** The picture just granted can't be drawn yet: it doesn't count, and the next tick asks again, even behind a window. */
  notYet() {
    this.frameStats.drawn--, this.frameStats.skipped++, this.wakePending = !0;
  }
  /** Advance draw timestamp and return both wall frame interval and clamped simulation dt. */
  consumeFrameDelta(t) {
    const e = Math.max(0, (t - this.lastDrawTime) / 1e3), s = Math.min(0.05, e);
    return this.lastDrawTime = t, { frameSec: e, rawDt: s };
  }
  syncDrawTime(t) {
    this.lastDrawTime = t;
  }
  /**
   * Record a completed frame's CPU time and roll the 1-second perf window when elapsed. `busy`: something was moving.
   * Only the time between two such pictures is a frame time: at rest the game waits 66 ms or more on purpose, and
   * counted as slow frames those waits were half of all the "rough" moments reported from phones.
   */
  recordDrawnFrame(t, e, s = !0, o = 0) {
    const a = this.perf, n = this.span, r = s && this.lastBusy && a.lastDraw > 0 ? Math.max(0, t - a.lastDraw) : 0;
    if (this.lastBusy = s, this.rhythm.drew(t, r), n.drawn++, n.updateMs += e - o, n.drawMs += o, s || n.resting++, r > 0) {
      const l = ki.findIndex((c) => r <= c);
      n.gaps[l < 0 ? ki.length : l]++, this.rhythm.beatMs && r > (this.rhythm.hold + 0.5) * this.rhythm.beatMs && n.late++;
    }
    if (a.start || (a.start = t, a.frames = 0, a.browserFrames = 0, a.cpuAcc = 0, a.frameTimes = []), a.frames++, r > 0 && a.frameTimes.push(r), a.lastDraw = t, a.cpuAcc += e, t - a.start >= 1e3) {
      a.fps = Math.round(a.frames * 1e3 / Math.max(1, t - a.start)), a.cpuMs = +(a.cpuAcc / Math.max(1, a.frames)).toFixed(1), a.browserFps = Math.round(a.browserFrames * 1e3 / Math.max(1, t - a.start));
      const l = a.frameTimes.sort((c, d) => c - d);
      a.avgMs = l.length ? +(l.reduce((c, d) => c + d, 0) / l.length).toFixed(1) : 0, a.p95Ms = l.length ? +l[Math.ceil(l.length * 0.95) - 1].toFixed(1) : 0, a.frameTimes = [], a.browserFrames = 0, a.start = t, a.frames = 0, a.cpuAcc = 0;
    }
  }
  /** What was drawn since this was last asked. */
  takeSpan() {
    const t = this.span, e = (s) => +(s / Math.max(1, t.drawn)).toFixed(2);
    return this.span = Ct.emptySpan(), { ...t, updateMs: e(t.updateMs), drawMs: e(t.drawMs), beat: +this.rhythm.beatMs.toFixed(1), hold: this.rhythm.hold };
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
x(Ct, "ACTIVE_HOLD_MS", 1200), /** Initial idle frame rate while ambient transitions settle. */
x(Ct, "IDLE_FPS", 30), /** Calm-dungeon deep-idle frame rate once nothing has moved for DEEP_IDLE_AFTER_MS. */
x(Ct, "DEEP_IDLE_FPS", 15), /** Further lowered deep-idle cadence when the user enabled reduced motion. */
x(Ct, "REDUCED_MOTION_DEEP_IDLE_FPS", 10), /** Nobody has touched it for a good while: just enough that the flames still move, for a phone's battery. */
x(Ct, "AWAY_FPS", 8), x(Ct, "AWAY_AFTER_MS", 45e3), /** Milliseconds of calm after last activity before stepping down from IDLE_FPS to DEEP_IDLE_FPS. */
x(Ct, "DEEP_IDLE_AFTER_MS", 4e3);
let Wi = Ct;
const up = [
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
  for (const e of up) {
    const s = t[e];
    s?.isTexture && s.userData?.ownedByMaterial && s.dispose();
  }
  qu(i) || i.dispose();
}
function Ya(i) {
  return i && (i.userData.ownedByMaterial = !0), i;
}
function xt(i) {
  i.traverse((t) => {
    const e = t;
    t.isInstancedMesh && t.dispose(), t.isSkinnedMesh && t.skeleton.dispose(), e.geometry && !t.isSprite && !e.geometry.userData?.shared && e.geometry.dispose();
    const s = e.material;
    s && !Array.isArray(s) && s.userData?.fireClone ? s.dispose() : Array.isArray(s) ? s.forEach((a) => !a.userData?.shared && Vi(a)) : s && !s.userData?.shared && Vi(s);
    const o = t;
    o.isLight && o.dispose();
  });
}
function pp(i, t, e) {
  const s = new h.BoxGeometry(i, t, e), o = s.getIndex(), a = s.groups, n = [], r = [];
  for (const l of a) {
    const c = l.materialIndex === 2 ? r : l.materialIndex === 3 ? null : n;
    if (c)
      for (let d = l.start; d < l.start + l.count; d++) c.push(o.getX(d));
  }
  return s.setIndex([...n, ...r]), s.clearGroups(), s.addGroup(0, n.length, 0), s.addGroup(n.length, r.length, 1), s;
}
function Ee() {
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
    wall: pp(1.005, 1.12, 1.005),
    wallCap: new B(1.05, 0.075, 1.05),
    pillar: new B(0.3, 1.3, 0.3),
    pillarCap: new B(0.38, 0.07, 0.38),
    niche: cd(),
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
function Ka(i, t) {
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
function fp() {
  return { uLavaTime: { value: 0 }, uLavaDetail: { value: 2 }, uLavaMask: { value: null }, uLavaSize: { value: new h.Vector2(1, 1) } };
}
function mp(i, t) {
  const e = new Uint8Array(i * t * 4), s = new h.DataTexture(e, i, t, h.RGBAFormat, h.UnsignedByteType);
  return s.magFilter = h.LinearFilter, s.minFilter = h.LinearFilter, s.generateMipmaps = !1, s.wrapS = s.wrapT = h.ClampToEdgeWrapping, s.colorSpace = h.NoColorSpace, s.needsUpdate = !0, { data: e, texture: s };
}
function gp(i, t, e) {
  let s = !1;
  for (let o = 0; o < t; o++) {
    const a = e(o) ? 255 : 0, n = o * 4;
    i.data[n] !== a && (i.data[n] = i.data[n + 1] = i.data[n + 2] = a, i.data[n + 3] = 255, s = !0);
  }
  return s && (i.texture.needsUpdate = !0), s;
}
const wp = (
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
function qa(i) {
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
        ${wp}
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
function Qa(i, t, e = 2.6) {
  const { width: s, height: o } = i, a = new Float32Array(s * o), n = Math.ceil(e);
  for (let r = 0; r < o; r++) for (let l = 0; l < s; l++) {
    const c = r * s + l;
    if (t(c))
      for (let d = -n; d <= n; d++) for (let u = -n; u <= n; u++) {
        const f = l + u, g = r + d;
        if (f < 0 || g < 0 || f >= s || g >= o || !u && !d) continue;
        const p = Math.pow(Math.max(0, 1 - Math.hypot(u, d) / (e + 0.4)), 1.6), M = g * s + f;
        a[M] = 1 - (1 - a[M]) * (1 - p * 0.7);
      }
  }
  for (let r = 0; r < a.length; r++) t(r) && (a[r] = 0);
  return a;
}
const Gn = /* @__PURE__ */ new Set([z.Floor, z.Embers, z.Grass, z.TrapHidden, z.TrapRevealed, z.TrapTriggered, z.PressurePlate]);
function se(i, t, e, s) {
  let o = i * 374761393 + t * 668265263 + e * 2246822519 + s * 3266489917 >>> 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177) >>> 0, ((o ^ o >>> 16) >>> 0) / 4294967296;
}
function yp(i, t = 4) {
  const { width: e, height: s, tiles: o } = i, a = new Uint8Array(e * s).fill(255);
  let n = [];
  for (let r = 0; r < o.length; r++) o[r].type === z.Lava && (a[r] = 0, n.push(r));
  for (let r = 1; r <= t && n.length; r++) {
    const l = [];
    for (const c of n) {
      const d = c % e, u = c / e | 0;
      for (let f = -1; f <= 1; f++) for (let g = -1; g <= 1; g++) {
        const p = d + g, M = u + f;
        if (p < 0 || M < 0 || p >= e || M >= s) continue;
        const b = M * e + p;
        a[b] !== 255 || !Gn.has(o[b].type) || (a[b] = r, l.push(b));
      }
    }
    n = l;
  }
  return a;
}
function Mp(i, t) {
  const { width: e, height: s, tiles: o } = i, a = yp(i, 4), n = [], r = /* @__PURE__ */ new Set(), l = [0, 0.26, 0.12, 0.05, 0.02];
  for (let c = 0; c < s; c++) for (let d = 0; d < e; d++) {
    const u = c * e + d;
    if (!Gn.has(o[u].type)) continue;
    const f = a[u], g = f <= 4 ? l[f] : 8e-3;
    if (se(d, c, t, 1) >= g || r.has(u - 1) || r.has(u - e) || r.has(u - e - 1) || r.has(u - e + 1)) continue;
    r.add(u);
    let p = 0, M = 0;
    if (f <= 4)
      for (let R = -3; R <= 3; R++) for (let E = -3; E <= 3; E++) {
        const y = d + E, _ = c + R;
        if (y < 0 || _ < 0 || y >= e || _ >= s || o[_ * e + y].type !== z.Lava) continue;
        const I = 1 / (E * E + R * R);
        p -= E * I, M -= R * I;
      }
    const b = (se(d, c, t, 2) - 0.5) * 0.9, P = (p || M ? Math.atan2(M, p) : se(d, c, t, 3) * Math.PI * 2) + b, w = f <= 4 ? 1 - (f - 1) / 4 : 0, C = f <= 2 ? 0.3 : 0;
    n.push({
      idx: u,
      x: d - Math.cos(P) * C + (se(d, c, t, 4) - 0.5) * 0.2,
      z: c - Math.sin(P) * C + (se(d, c, t, 5) - 0.5) * 0.2,
      angle: P,
      len: 0.85 + w * 0.45 + se(d, c, t, 6) * 0.35,
      width: 0.45 + w * 0.25 + se(d, c, t, 7) * 0.2,
      heat: f <= 4 ? Math.max(0.1, w * w * (0.55 + se(d, c, t, 8) * 0.45)) : 0.05 + se(d, c, t, 8) * 0.08,
      variant: Math.floor(se(d, c, t, 9) * 4)
    });
  }
  return n;
}
let Be;
function xp() {
  if (Be !== void 0) return Be;
  if (Be = null, typeof document > "u") return null;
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
      const f = u % 2 * 128, g = Math.floor(u / 2) * 128, p = [], M = (P, w, C, R, E, y) => {
        let _ = 0;
        for (let I = 0; I < R; I++) {
          _ = _ * 0.72 + (l() - 0.5) * 0.42, C = (C + _) * 0.9;
          const S = 3 + l() * 2.5, m = P + Math.cos(C) * S, T = w + Math.sin(C) * S;
          if (m < 3 || T < 3 || m > 125 || T > 125) break;
          const k = 1 - I / R;
          if (p.push({ x0: P, y0: w, x1: m, y1: T, w: E * (0.12 + 0.88 * k * k) * (0.75 + l() * 0.5) }), P = m, w = T, y < 2 && l() < (y ? 0.12 : 0.26)) {
            const A = l() < 0.5 ? -1 : 1;
            M(P, w, C + A * (0.6 + l() * 0.6), Math.floor((R - I) * (0.35 + l() * 0.3)), E * 0.5, y + 1);
          }
        }
      };
      M(5, 128 / 2 + (l() - 0.5) * 20, (l() - 0.5) * 0.3, 34, 6 + l() * 2.5, 0);
      const b = (P, w, C, R, E = 0) => {
        P.strokeStyle = w, P.lineCap = "round", P.lineJoin = "round";
        for (const y of p)
          y.w < E || (P.lineWidth = Math.max(0.6, y.w * C + R), P.beginPath(), P.moveTo(f + y.x0, g + y.y0), P.lineTo(f + y.x1, g + y.y1), P.stroke());
      };
      a.save(), a.beginPath(), a.rect(f, g, 128, 128), a.clip(), a.filter = "blur(2px)", b(a, "rgba(14,9,7,0.26)", 1.5, 3), a.filter = "none", b(a, "rgba(8,5,4,0.95)", 1.15, 1.2), b(a, "rgba(46,14,6,1)", 0.55, 0, 2.2), a.restore(), n.save(), n.beginPath(), n.rect(f, g, 128, 128), n.clip(), n.filter = "blur(1.5px)", b(n, "rgb(120,36,6)", 0.6, 0, 2.6), n.filter = "blur(0.6px)", b(n, "rgb(230,110,24)", 0.28, 0, 3.6), n.filter = "none", b(n, "rgb(255,200,120)", 0.1, 0, 6.2), n.restore();
    }
    const c = new h.CanvasTexture(s);
    c.colorSpace = h.SRGBColorSpace;
    const d = new h.CanvasTexture(o);
    d.colorSpace = h.SRGBColorSpace;
    for (const u of [c, d])
      u.magFilter = h.LinearFilter, u.minFilter = h.LinearMipmapLinearFilter, u.anisotropy = 4;
    Be = { map: c, glow: d };
  } catch {
    Be = null;
  }
  return Be;
}
function Fn(i, t) {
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
function bp(i, t, e) {
  const s = xp();
  if (!s) return null;
  const o = Mp(i, t);
  if (!o.length) return null;
  const a = new h.PlaneGeometry(1, 1);
  a.rotateX(-Math.PI / 2);
  const n = a.getAttribute("uv");
  for (let f = 0; f < n.count; f++) n.setXY(f, n.getX(f) * 0.5, 0.5 + n.getY(f) * 0.5);
  const r = Fn(s, e), l = new bt(a, r, o.length);
  l.name = "volcanic:fissures", l.receiveShadow = !0, l.renderOrder = 1, l.instanceMatrix.setUsage(h.DynamicDrawUsage);
  const c = new h.Object3D(), d = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0), u = o.map((f, g) => {
    c.position.set(f.x, 4e-3, f.z), c.rotation.set(0, -f.angle, 0), c.scale.set(f.len, 1, f.width), c.updateMatrix();
    const p = new h.Color(1, f.heat, f.variant / 3);
    return l.setMatrixAt(g, d), l.setColorAt(g, p), { idx: f.idx, m: c.matrix.clone(), col: p };
  });
  return { inst: l, items: u };
}
const Ii = new h.Matrix4().makeScale(0, 0, 0).setPosition(0, -10, 0);
class Sp {
  constructor(t, e) {
    x(this, "torches", []);
    x(this, "sticks");
    x(this, "flames");
    const s = new h.Mesh(new h.CylinderGeometry(0.038, 0.024, 0.34, 6), new h.MeshStandardMaterial({ color: 6045224, roughness: 0.82 }));
    s.rotation.z = 0.22;
    const o = new h.Mesh(new h.TorusGeometry(0.055, 0.016, 5, 8), new h.MeshStandardMaterial({ color: 3883597, metalness: 0.72, roughness: 0.42 }));
    o.rotation.x = Math.PI / 2, o.position.set(-0.025, 0.09, 0);
    for (const l of [s, o]) l.updateMatrix();
    this.sticks = new bt(nn([ho(s), ho(o)]), un(), t.length);
    const a = new h.LatheGeometry([
      new h.Vector2(0, -0.09),
      new h.Vector2(0.057, -0.07),
      new h.Vector2(0.09, -0.015),
      new h.Vector2(0.08, 0.045),
      new h.Vector2(0.052, 0.11),
      new h.Vector2(0, 0.19)
    ], 7), n = new h.LatheGeometry([
      new h.Vector2(0, -0.06),
      new h.Vector2(0.038, -0.035),
      new h.Vector2(0.047, 5e-3),
      new h.Vector2(0.027, 0.065),
      new h.Vector2(0, 0.12)
    ], 6), r = { transparent: !0, blending: h.AdditiveBlending, depthWrite: !1 };
    this.flames = [
      new bt(a, new h.MeshBasicMaterial({ color: e, opacity: 0.82, ...r }), t.length),
      new bt(n, new h.MeshBasicMaterial({ color: 16774092 }), t.length),
      new bt(new h.ConeGeometry(0.035, 0.13, 5), new h.MeshBasicMaterial({ color: new h.Color(e).lerp(new h.Color(16769696), 0.35), opacity: 0.6, ...r }), t.length)
    ], this.flames[1].renderOrder = 1;
    for (const l of this.meshes) l.userData.wallTorch = !0;
    t.forEach((l, c) => {
      const d = new h.Group();
      d.position.set(l.x - 0.04, 0.93, l.y);
      const u = new h.Object3D(), f = new h.Object3D(), g = new h.Object3D();
      u.scale.set(0.9, 1.35, 0.9), f.position.y = -0.015, f.scale.set(0.85, 1.2, 0.85), g.position.y = 0.16, d.add(u, f, g), d.visible = !1, this.torches.push({ x: l.x, y: l.y, stick: { visible: !1 }, flame: d, phase: c * 1.7, lit: /* @__PURE__ */ new Set() });
      for (const p of this.meshes) p.setMatrixAt(c, Ii);
    });
  }
  get meshes() {
    return [this.sticks, ...this.flames];
  }
  /** Bring the drawn parts to where the torches have them now. */
  draw() {
    const t = new h.Matrix4();
    let e = !1;
    if (this.torches.forEach((s, o) => {
      this.sticks.place(o, s.stick.visible ? 1 : -1) && this.sticks.setMatrixAt(o, s.stick.visible ? t.makeTranslation(s.x, 0.72, s.y) : Ii), !(!s.flame.visible && s.flame.userData.away) && (s.flame.userData.away = !s.flame.visible, s.flame.visible && s.flame.updateMatrixWorld(), this.flames.forEach((a, n) => a.setMatrixAt(o, s.flame.visible ? s.flame.children[n].matrixWorld : Ii)), e = !0);
    }), this.sticks.placedAll(), e) for (const s of this.flames) s.instanceMatrix.needsUpdate = !0;
  }
}
const vp = 2.8, Ln = 34, $i = (i) => Math.max(vp, Math.min(Ln, i));
function Pp(i) {
  if (!i || typeof i != "object") return null;
  const t = i, e = (l) => typeof l == "number" && Number.isFinite(l) ? l : null, s = e(t.yaw), o = e(t.zoom);
  if (s === null || o === null) return null;
  const a = e(t.panX) ?? 0, n = e(t.panZ) ?? 0, r = (l) => Math.max(-60, Math.min(60, l));
  return { yaw: Math.atan2(Math.sin(s), Math.cos(s)), zoom: $i(o), panX: r(a), panZ: r(n), follow: t.follow !== !1 };
}
function kp(i, t, e, s, o) {
  var Mt;
  const a = i.actorPositions.get(t);
  if (!a) return;
  const n = a.curX, r = a.curZ, l = e === i.heroVisual ? G0(i.animSpeed, i.heroContinuousWalk, i.heroAutoWalking) : i.animSpeed, c = a.thrown ? F0(a, s * Math.max(0.5, i.animSpeed), i.reduceMotion) : null, d = c ? 0 : L0(a, s, l), u = a.curX - n, f = a.curZ - r, g = i.engine.getFloor(), p = Math.round(a.curX), M = Math.round(a.curZ), b = p >= 0 && M >= 0 && p < g.width && M < g.height ? g.tiles[M * g.width + p] : void 0, P = b?.type === z.Water;
  if (!i.reduceMotion && e.root.visible && b?.visible && P && d > 0) {
    const j = e.root.userData.waterStride, Z = (j ?? 0) + d;
    j === void 0 || Z >= 0.5 ? (e.root.userData.waterStride = j === void 0 ? 0 : Z % 0.5, i.wadeFx(e, a.curX, a.curZ, u, f, j === void 0)) : e.root.userData.waterStride = Z;
  } else (!b?.visible || !P || !e.root.visible) && (e.root.userData.waterStride = void 0);
  const w = E0(a.vel, l) * (i.reduceMotion ? 0.5 : 1);
  if (e.breath === void 0) {
    let j = 0;
    for (let Z = 0; Z < t.length; Z++) j = (j * 31 + t.charCodeAt(Z)) % 997;
    e.breath = j / 997 * Math.PI * 2;
  }
  const C = e.root.userData.facing;
  let R = null, E = 9;
  if (e.aim && e.aim.hold > 0)
    e.aim.hold -= s, R = e.aim.yaw, E = 22;
  else if (C && (C.x || C.y))
    R = Math.atan2(C.x, C.y), E = 10;
  else if (d > 1e-4) {
    R = Math.atan2(u, f), E = 15;
    const j = e === i.heroVisual ? i.nearestThreat(a.curX, a.curZ) : null;
    j && Du(u, f, j.x - a.curX, j.y - a.curZ) && (R = Math.atan2(j.x - a.curX, j.y - a.curZ));
  }
  e.body.rotation.y -= e.attackTwist ?? 0, e.attackTwist = 0, e.poseRoll && (e.body.rotation.z -= e.poseRoll, e.poseRoll = 0), R !== null && (e.body.rotation.y = i.reduceMotion ? R : B0(e.body.rotation.y, R, s, E));
  let y = 0, _ = 0, I = 0, S = 0, m = null;
  e.lunge.t > 0 && (e.lunge.t = Math.max(0, e.lunge.t - s * (e.lunge.speed ?? 3)), i.reduceMotion ? e.lunge.t > 0 && (m = O0(e.lunge.style ?? "lunge")) : m = on(e.lunge.style ?? "lunge", 1 - e.lunge.t, e.missed)), m && (y = e.lunge.dx * m.reach, _ = e.lunge.dz * m.reach, I = m.pitch, S = m.lift);
  let T = null;
  e.react && (e.react.t -= s / gr[e.react.kind] * i.animSpeed, e.react.t <= 0 || i.reduceMotion ? e.react = void 0 : T = wr(e.kind, e.joints, e.react.kind, ms.pulse(1 - e.react.t, 0.25) * (1 - Math.max(m?.wind ?? 0, m?.strike ?? 0)), e.react.side));
  let k = e.kind === "slime" && !i.reduceMotion ? co(e.kind, void 0, a.stride ?? 0, w) : null;
  if (e.joints) {
    e.hold = yr(e.hold ?? 0, e.ready ?? 0, m?.phase ?? null, s, i.reduceMotion);
    const j = Mr(e.kind, m && e.jarred && m.phase !== "windup" && m.phase !== "strike" ? xr(m) : m, e.hold, i.reduceMotion ? 0 : Math.sin(i.elapsed * 4.5 + (e.breath ?? 0))), Z = br(j, T, T ? 1 - 0.7 * ms.pulse(1 - (e.react?.t ?? 0), 0.25) : 1), mt = Math.max(m?.wind ?? 0, m?.strike ?? 0, e.hold * 0.7);
    k = co(e.kind, e.joints, a.stride ?? 0, i.reduceMotion ? 0 : w, i.elapsed + (e.breath ?? 0), i.reduceMotion ? 1 : mt), k && m && (e.joints.legL ? k.joints = { legL: [m.stance, 0, 0], legR: [-m.stance, 0, 0] } : e.joints.legFL && (k.joints = {})), Sr(e.joints, Z, k), Z && (I += Z.pitch, S += Z.lift);
  }
  const A = (Mt = e.root.userData).bowString ?? (Mt.bowString = e.body.getObjectByName("bowString") ?? null);
  A && vr(A, m && e.lunge.style === "draw" ? Pr(i.reduceMotion ? Wt.draw.impactAt * 0.9 : 1 - e.lunge.t) : 0), m && !i.reduceMotion && (e.attackTwist = m.twist, e.body.rotation.y += m.twist);
  let D = 0, G = 0;
  if (e.flinch && e.flinch.t > 0) {
    e.flinch.t = Math.max(0, e.flinch.t - s * e.flinch.speed * i.animSpeed);
    const j = ms.pulse(1 - e.flinch.t, 0.2), Z = e.flinch.stagger ?? 1;
    y += e.flinch.dx * j, _ += e.flinch.dz * j, D = e.flinch.dz * j * 1.9 * Z, G = -e.flinch.dx * j * 1.9 * Z;
  }
  if (e.dodge && e.dodge.t > 0) {
    e.dodge.t = Math.max(0, e.dodge.t - s * 3.4 * i.animSpeed);
    const j = ms.pulse(1 - e.dodge.t, 0.3);
    y += e.dodge.px * 0.26 * j, _ += e.dodge.pz * 0.26 * j, D += e.dodge.pz * j * 0.45, G += -e.dodge.px * j * 0.45;
  }
  if (e.blockT && e.blockT > 0 && (e.blockT = Math.max(0, e.blockT - s * 3.2 * i.animSpeed)), d > 1e-4 && !i.reduceMotion) {
    const j = Math.hypot(u, f) || 1;
    D += f / j * 0.06 * w, G += -(u / j) * 0.06 * w;
  }
  const O = W0(e.root.userData.mood);
  if (O.lean !== 0 && !i.reduceMotion && !m) {
    const j = i.heroVisual.root.position, Z = j.x - e.root.position.x, mt = j.z - e.root.position.z, yt = Math.hypot(Z, mt);
    yt > 0.3 && yt < 9 && (D += mt / yt * O.lean, G += -(Z / yt) * O.lean);
  }
  if (c && a.thrown) {
    const j = a.thrown.toX - a.thrown.fromX, Z = a.thrown.toZ - a.thrown.fromZ, mt = Math.hypot(j, Z) || 1;
    D += Z / mt * 0.6 * c.tilt, G += -(j / mt) * 0.6 * c.tilt, S += c.lift;
  }
  e.root.rotation.x = D, e.root.rotation.z = G;
  const U = a.stride ?? 0, X = 1 - w, F = i.reduceMotion ? 0 : Math.sin(i.elapsed * 2.1 * O.breathRate + e.breath), V = e.root.userData.gait === "hover", K = (k ? k.lift : w * Math.abs(Math.sin(U)) * 0.075) + (V ? Math.sin(i.elapsed * 3.2 + e.breath) * 0.04 : X * F * 8e-3), Y = a.curX + y, W = a.curZ + _;
  e.root.position.set(Y, i.groundYAt(Y, W), W), e.wardenAura && kr(e.root, e.wardenAura, a.targetX, a.targetZ);
  const L = P && !V ? -0.09 : 0, H = e.root.userData.wade ?? L;
  if (e.root.userData.wade = H + (L - H) * Math.min(1, s * 12), e.body.position.y = K + S + e.root.userData.wade, !e.leftLeg && e.root.userData.gait === "waddle" && (e.body.rotation.z = i.reduceMotion ? 0 : k ? k.roll : Math.sin(U) * 0.12 * w), e.leftLeg && e.rightLeg) {
    const j = V0(U, w, P, i.reduceMotion);
    e.leftLeg.rotation.x = m ? m.stance : j.left, e.rightLeg.rotation.x = m ? -m.stance - m.kick : j.right;
  }
  if (e.weaponPivot) {
    const j = e.weaponPivot.rotation;
    if (m)
      j.x = m.weaponX, j.z = m.weaponZ;
    else {
      const Z = e === i.heroVisual && i.nearestThreat(a.curX, a.curZ, 6) ? -0.26 : 0, mt = i.reduceMotion ? Z : Z + w * Math.sin(U) * -0.14 + X * Math.sin(i.elapsed * 1.3 + e.breath) * 0.04, yt = Math.min(1, s * 12);
      j.x += (mt - j.x) * yt, j.z += (0 - j.z) * yt;
    }
  }
  const ot = e.body.userData.mimicLid;
  if (ot) {
    e.body.userData.mimicAge === void 0 && (ot.rotation.x = 0);
    const j = e.body.userData.mimicAge = (e.body.userData.mimicAge ?? 0) + s;
    let Z;
    if (i.reduceMotion) Z = Js;
    else if (m) Z = Js * (1 - Math.min(1, m.reach * 1.4)) - 0.05 * (1 - m.reach);
    else {
      const mt = Js + Math.sin(i.elapsed * 3.1 + e.breath) * 0.07 * X;
      Z = j < 0.45 ? mt * (1 - Math.exp(-j * 11) * Math.cos(j * 13)) : mt;
    }
    ot.rotation.x = i.reduceMotion ? Z : ot.rotation.x + (Z - ot.rotation.x) * Math.min(1, s * (m ? 30 : 16));
  }
  if (e.shieldPivot && e !== i.heroVisual) {
    const j = $0(e.blockT ?? 0), Z = m ? m.offhandY : 0, mt = m ? m.offhandX : 0;
    e.shieldPivot.rotation.y += ((j ? -0.12 : -0.54 + Z) - e.shieldPivot.rotation.y) * Math.min(1, s * 14), e.shieldPivot.rotation.x += (-0.32 + mt - e.shieldPivot.rotation.x) * Math.min(1, s * 14);
  }
  if (e.statusRing && e.statusRing.visible) {
    const j = 1 + Math.sin(i.elapsed * 5.5) * 0.08;
    e.statusRing.scale.setScalar(j);
  }
  if (e.sleepSprite && e.sleepSprite.visible && (e.sleepSprite.position.y = (e.root.userData.overheadY ?? 1.05) - 0.03 + Math.sin(i.elapsed * 2.6 + a.curX) * 0.08), e.alertSprite && (e.alertTimer ?? 0) > 0) {
    e.alertTimer = Math.max(0, (e.alertTimer ?? 0) - o);
    const j = Math.min(1, (1.6 - (e.alertTimer ?? 0)) * 6), Z = Math.sin(j * Math.PI * 0.75) * 0.15;
    e.alertSprite.position.y = (e.root.userData.overheadY ?? 1.05) + 0.56 + Z, e.alertSprite.material.opacity = Math.min(1, (e.alertTimer ?? 0) * 1.5), (e.alertTimer ?? 0) <= 0 && (e.alertSprite.visible = !1);
  }
  const et = e.windupKind ?? "none";
  if (et !== "none") {
    const j = i.reduceMotion ? 0 : Math.sin(i.elapsed * (et === "critical" ? 9 : 4.5)), Z = e.joints !== void 0 && Ir(e.kind), mt = Z || e.aspect && et === "critical" ? 0 : et === "melee" ? -0.2 + j * 0.04 : et === "ranged" ? 0.1 + j * 0.03 : -0.24 + j * 0.06;
    if (e.basePitch = (e.basePitch ?? 0) + (mt - (e.basePitch ?? 0)) * Math.min(1, s * 8), e.body.rotation.x = e.basePitch + I, !Z && (et === "aoe" || et === "critical") && (e.body.position.y += Math.abs(j) * 0.05), e.windupOrb && (e.windupOrb.visible = !e.aspect && (et === "ranged" || et === "aoe" || et === "critical"), e.windupOrb.visible)) {
      const yt = 0.94 + Math.abs(j) * 0.22;
      e.windupOrb.scale.setScalar(yt), i.reduceMotion || (e.windupOrb.rotation.z += s * 1.4);
      const ps = e.windupOrb.material;
      ps.color.setHex(et === "critical" ? 15680580 : et === "aoe" ? 3800852 : 15235577), ps.opacity = 0.42 + Math.abs(j) * 0.3;
    }
  } else
    e.basePitch = (e.basePitch ?? 0) * Math.max(0, 1 - s * 10), e.body.rotation.x = e.basePitch + I, e.windupOrb && (e.windupOrb.visible = !1);
  if (e.allyRing && e.allyRing.visible && e.allyRing.scale.setScalar(1 + Math.sin(i.elapsed * 5) * 0.08), e.upgradeGlow && e.upgradeGlow.scale.setScalar(1 + Math.sin(i.elapsed * 4) * 0.07), e.hitFlash > 0) {
    e.hitFlash = Math.max(0, e.hitFlash - s * 6);
    const j = 1 + Math.sin(e.hitFlash * Math.PI) * (e.aspect ? 0.07 : 0.18);
    e.body.scale.set(e.baseScale * j, e.baseScale * (2 - j * 0.95), e.baseScale * j);
  } else {
    const j = m ? 0 : F * 0.014 * O.breathAmp * X, Z = m ? 0 : O.crouch * (i.reduceMotion ? 0.5 : 1);
    e.body.scale.set(e.baseScale * (1 - j * 0.4 + Z * 0.3), e.baseScale * (1 + j - Z), e.baseScale * (1 - j * 0.4 + Z * 0.3));
  }
  const pt = (k?.squash ?? 0) + (T?.squash ?? 0);
  if (pt && (e.body.scale.y *= 1 - pt, e.body.scale.x *= 1 + pt * 0.5, e.body.scale.z *= 1 + pt * 0.5), e.aspect) {
    const j = i.engine.getFloor().enemies.find((yt) => yt.id === t), Z = j?.windup;
    e.body.position.x = 0, e.body.position.z = 0;
    const mt = (yt) => {
      Rr(e.body, yt, e.body.rotation.y), e.poseRoll = yt.roll, e.attackTwist = (e.attackTwist ?? 0) + yt.yaw;
    };
    if (e.rising !== void 0 && !e.release && !Z)
      e.rising += s / Tr, e.rising >= 1 ? e.rising = void 0 : i.reduceMotion || mt(Cr(e.rising));
    else if (e.release)
      e.release.u += s / _r, e.release.u >= 1 ? e.release = void 0 : mt(Ar(e.release.pose, e.release.result, i.reduceMotion ? e.release.u * 0.5 + 0.5 : e.release.u));
    else if (Z?.pose) {
      const yt = Math.max(1, Z.total ?? 1);
      mt(Dr(Z.pose, (yt - (Z.turns ?? 1) + 1) / yt, i.elapsed, i.reduceMotion));
    }
    j && zr(e.aspect, i.bossMood.get(t) ?? [], j.bossPhase ?? 1, i.elapsed, i.reduceMotion);
  }
  if (e.gesture) {
    const j = e.gesture;
    if (j.t += s, j.t >= Ei[j.kind] || m) i.endGesture(e);
    else {
      const Z = Au(j.kind, i.reduceMotion ? 0.5 : j.t / Ei[j.kind]);
      e.body.rotation.x += Z.bend, e.body.scale.y *= 1 - Z.sink, j.prop && Gu(j.prop, Z);
    }
  }
  if (e.rise !== void 0) {
    e.rise += s;
    const j = i.reduceMotion ? 1 : zu(e.rise);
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
const Za = 7, Rs = 8;
function Ip(i) {
  const { hero: t, floor: e, foes: s, maxLean: o } = i;
  if (o <= 0) return { x: 0, z: 0 };
  const a = (f, g) => f >= 0 && g >= 0 && f < e.width && g < e.height && !!e.tiles[g * e.width + f]?.visible;
  let n = 0, r = 0, l = 0;
  for (const f of s) {
    if (f.hp <= 0 || f.isAlly || f.aiState === "sleeping") continue;
    const g = Math.max(Math.abs(f.x - t.x), Math.abs(f.y - t.y));
    g === 0 || g > Za || !a(f.x, f.y) || (n += f.x - t.x, r += f.y - t.y, l++);
  }
  let c, d;
  if (l > 0)
    c = n / l * 0.5, d = r / l * 0.5;
  else if (i.rangedTarget && a(i.rangedTarget.x, i.rangedTarget.y)) {
    const f = i.rangedTarget.x - t.x, g = i.rangedTarget.y - t.y, p = Math.hypot(f, g);
    p > 0 && p <= Za + 4 ? (c = f * 0.28, d = g * 0.28) : (c = 0, d = 0);
  } else {
    let f = t.x, g = t.x, p = t.y, M = t.y;
    for (let P = t.y - Rs; P <= t.y + Rs; P++)
      for (let w = t.x - Rs; w <= t.x + Rs; w++) {
        if (!a(w, P)) continue;
        const C = e.tiles[P * e.width + w];
        i.solid.has(C.type) || (w < f && (f = w), w > g && (g = w), P < p && (p = P), P > M && (M = P));
      }
    if (c = ((f + g) / 2 - t.x) * 0.4, d = ((p + M) / 2 - t.y) * 0.4, i.doorTypes && i.doorTypes.size > 0) {
      let P = 0, w = 0, C = 0;
      for (let R = t.y - 2; R <= t.y + 2; R++)
        for (let E = t.x - 2; E <= t.x + 2; E++) {
          if (E === t.x && R === t.y || !a(E, R)) continue;
          const y = e.tiles[R * e.width + E];
          i.doorTypes.has(y.type) && (P += E - t.x, w += R - t.y, C++);
        }
      C > 0 && (c += P / C * 0.22, d += w / C * 0.22);
    }
    const b = (i.points ?? []).filter((P) => a(P.x, P.y) && Math.max(Math.abs(P.x - t.x), Math.abs(P.y - t.y)) <= 5);
    if (b.length) {
      let P = 0, w = 0;
      for (const C of b)
        P += C.x - t.x, w += C.y - t.y;
      c += P / b.length * 0.15, d += w / b.length * 0.15;
    }
  }
  const u = Math.hypot(c, d);
  return u > o && (c *= o / u, d *= o / u), { x: Math.round(c * 4) / 4, z: Math.round(d * 4) / 4 };
}
const Ni = (i, t) => i.tiles[t.y * i.width + t.x]?.roomId ?? -1;
function Tp(i, t) {
  const e = Ni(i, t), s = (a) => !!i.tiles[a.y * i.width + a.x]?.visible, o = [{ x: t.x, y: t.y }];
  i.tiles.forEach((a, n) => {
    (e >= 0 ? a.explored && a.roomId === e : a.visible) && o.push({ x: n % i.width, y: Math.floor(n / i.width) });
  });
  for (const a of i.enemies)
    if (!(a.hp <= 0 || !s(a)) && (o.push(a), !a.isAlly))
      for (const n of a.windup?.tiles ?? []) s(n) && o.push(n);
  return o;
}
function Cp(i, t, e) {
  const s = Math.cos(e.yaw), o = Math.sin(e.yaw), a = Math.max(0.2, Math.sin(e.pitch)), n = (C) => C.x * s - C.y * o, r = (C) => (-C.x * o - C.y * s) * a;
  let l = 1 / 0, c = -1 / 0, d = 1 / 0, u = -1 / 0;
  for (const C of i)
    l = Math.min(l, n(C)), c = Math.max(c, n(C)), d = Math.min(d, r(C)), u = Math.max(u, r(C));
  const f = 1.1, g = 1.4 * Math.cos(e.pitch);
  l -= f, c += f, d -= f * a, u += f * a + g;
  const p = Math.min(1, Math.max(0.4, e.usable ?? 1)), M = Math.min(Ln, Math.max(e.least, (u - d) / p, (c - l) / Math.max(0.2, e.aspect))), b = (C, R, E) => Math.min(R + E, Math.max(R - E, C)), P = b((l + c) / 2, n(t), M * e.aspect / 2 * 0.75), w = b((d + u) / 2, r(t), M * p / 2 * 0.75) / a;
  return { x: P * s - w * o, z: -P * o - w * s, size: M };
}
const fe = {
  classic: { pitch: Math.atan2(21, 24), zoom: 1 },
  topdown: { pitch: 1.4, zoom: 1.08 },
  close: { pitch: 0.5, zoom: 0.68 }
}, Ti = Math.hypot(24, 21), _p = /* @__PURE__ */ new Set([z.Wall, z.DoorSecret, z.Chasm]), Ap = /* @__PURE__ */ new Set([z.DoorOpen]);
function Dp(i, t) {
  const e = i / Math.max(1, t);
  return i >= 1e3 && t >= 700 ? 9.5 : t < 500 && i > t * 1.5 ? 8 : e < 0.85 ? Math.min(18, Math.max(12.5, 8.2 / Math.max(0.42, e))) : 11.5;
}
class zp {
  constructor(t) {
    x(this, "ortho");
    /** Close 3/4 view uses a true perspective camera (#2584 item 6); the orthographic one stays for the other modes. */
    x(this, "persp", new h.PerspectiveCamera(38, 1, 0.1, 300));
    x(this, "yaw", Math.PI / 4);
    x(this, "targetYaw", Math.PI / 4);
    /** The point on the ground in the middle of the picture. */
    x(this, "target", new h.Vector3());
    x(this, "frustumSize");
    x(this, "photoMode", !1);
    x(this, "followHero", !0);
    /** Impact shake, 0 to 1. */
    x(this, "trauma", 0);
    x(this, "mode", "classic");
    x(this, "pitch", fe.classic.pitch);
    x(this, "pitchTarget", fe.classic.pitch);
    x(this, "modeZoom", 1);
    x(this, "modeZoomTarget", 1);
    x(this, "hudInsetTop", 0);
    x(this, "hudInsetBottom", 0);
    x(this, "panOffset", new h.Vector3());
    /** Camera composition lean (cameraComposition.ts): the goal for this turn and the eased value in use. */
    x(this, "composeGoal", new h.Vector3());
    x(this, "composeNow", new h.Vector3());
    x(this, "composeKey", "");
    /** World building: a newly seen landmark holds the camera's lean for a moment (world tiles, elapsed seconds). */
    x(this, "landmark", null);
    /** The whole room in one picture (roomView.ts) while it is on; `depth` and `id` are where it was opened. */
    x(this, "roomView", null);
    /** Arriving in a new region: a slow look to the side and back. */
    x(this, "sweepLeft", 0);
    x(this, "sweepFrom", 0);
    x(this, "want", new h.Vector3());
    x(this, "look", new h.Vector3());
    x(this, "dir", new h.Vector3());
    this.host = t;
    const { w: e, h: s } = this.size(), o = this.frustumSize = Dp(e, s);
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
    const e = fe[t] ?? fe.classic;
    this.mode = t, this.roomView = null, this.photoMode || (this.pitchTarget = e.pitch), this.modeZoomTarget = e.zoom;
  }
  /** Photo mode (#2584 item 11): free tilt (0 = low, 1 = overhead); leaving it restores the camera mode's tilt. */
  setPhotoMode(t, e) {
    this.photoMode = t, t && this.endRoomView(), this.pitchTarget = t ? 0.3 + Math.max(0, Math.min(1, e)) * 1.1 : fe[this.mode].pitch;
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
      this.roomView = { depth: t.depth, id: Ni(t, this.host.engine.state.hero), key: "", x: 0, z: 0 }, this.frameRoom();
    }
    return this.host.poke(), this.roomView !== null;
  }
  endRoomView() {
    this.roomView && (this.roomView = null, this.modeZoomTarget = fe[this.mode].zoom, this.composeKey = "", this.host.reduceMotion && this.jumpZoom());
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
    if (s.depth !== t.depth || Ni(s, o) !== t.id) return this.endRoomView();
    const l = Cp(Tp(s, o), o, {
      yaw: this.targetYaw,
      pitch: this.pitchTarget,
      aspect: a / n,
      usable: 1 - (this.hudInsetTop + this.hudInsetBottom) / n,
      least: this.frustumSize * fe[this.mode].zoom
    });
    this.modeZoomTarget = l.size / this.frustumSize, this.roomView = { ...t, key: r, x: l.x, z: l.z }, this.host.reduceMotion && this.jumpZoom();
  }
  // --- the player's own framing ---
  /** The player takes the camera in hand: carry on from the picture on the screen, not from the one before the room view. */
  takeInHand() {
    if (!this.roomView) return;
    const t = fe[this.mode].zoom;
    this.frustumSize = $i(this.frustumSize * this.modeZoom / t), this.modeZoom = t, this.endRoomView();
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
    this.frustumSize = $i(t), this.project();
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
    const e = Pp(t);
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
    const { roomView: a, followHero: n, target: r, ortho: l, persp: c } = this;
    a ? this.want.set(a.x, 0, a.z) : this.want.set(t.x, 0, t.z).add(n ? this.composeNow : this.panOffset);
    const d = a ? this.host.reduceMotion ? 1e3 : 6 : n ? 14 : 8;
    r.lerp(this.want, e < s ? Math.min(1, e * 8) : 1 - Math.exp(-d * Math.min(0.5, o)));
    let u = 0, f = 0;
    if (this.trauma > 0 && !this.host.reduceMotion) {
      this.trauma = Math.max(0, this.trauma - s * 2.1);
      const C = this.trauma * this.trauma * 0.42;
      u = (Math.sin(this.host.elapsed * 58) + (Math.random() - 0.5)) * C, f = (Math.cos(this.host.elapsed * 63) + (Math.random() - 0.5)) * C;
    }
    this.pitch += (this.pitchTarget - this.pitch) * Math.min(1, s * 6), Math.abs(this.modeZoomTarget - this.modeZoom) > 2e-3 && (this.modeZoom += (this.modeZoomTarget - this.modeZoom) * Math.min(1, s * 6), this.project());
    const g = Math.cos(this.pitch) * Ti, p = this.look.set(r.x + u, 0, r.z + f);
    if (l.position.set(p.x + Math.sin(this.yaw) * g, Math.sin(this.pitch) * Ti, p.z + Math.cos(this.yaw) * g), l.lookAt(p), this.view !== c) return;
    const M = this.worldHeight / 2 / Math.tan(h.MathUtils.degToRad(c.fov / 2));
    c.position.copy(p).addScaledVector(this.dir.copy(l.position).sub(p).normalize(), M), c.lookAt(p);
    const { w: b, h: P } = this.size(), w = l.view;
    c.aspect = b / P, w && w.enabled ? c.setViewOffset(b, P, w.offsetX, w.offsetY, b, P) : c.clearViewOffset(), c.updateProjectionMatrix();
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
        const c = Ip({
          hero: o,
          floor: s,
          foes: s.enemies,
          points: [s.exit, ...s.chests.filter((d) => !d.opened)],
          maxLean: n * 0.16,
          solid: _p,
          doorTypes: Ap,
          rangedTarget: s.enemies.find((d) => d.hp > 0 && !d.isAlly && s.tiles[d.y * s.width + d.x]?.visible && a(d) > 1.6) ?? null
        });
        this.composeGoal.set(c.x, 0, c.z);
      }
    } else this.composeGoal.set(0, 0, 0);
    const r = this.landmark;
    if (r) {
      const l = s.enemies.some((c) => c.hp > 0 && !c.isAlly && c.aiState === "hunting" && a(c) <= 7);
      if (this.host.elapsed > r.until || l || !this.followHero)
        this.landmark = null, this.composeKey = "";
      else {
        const c = r.x - o.x, d = r.z - o.y, u = Math.hypot(c, d), f = n * 0.24, g = u > f ? f / u : 0.7;
        this.composeGoal.set(c * g, 0, d * g);
      }
    }
    this.composeNow.lerp(this.composeGoal, 1 - Math.exp(-2.6 * Math.min(0.5, t))), this.composeNow.distanceToSquared(this.composeGoal) < 1e-5 && this.composeNow.copy(this.composeGoal);
  }
  /** Where distance fog begins and ends, so the hero's room stays clear and far corridors recede. */
  fogRange() {
    const t = this.view === this.persp, e = Math.max(0, Math.max(this.frustumSize, this.roomView ? this.frustumSize * this.modeZoom : 0) - 24) * 0.6, s = (t ? this.persp.position.distanceTo(this.target) : Ti) + e;
    return { near: s + (t ? 5.5 : 7.5), far: s + (t ? 22 : 30) };
  }
}
const Ci = 44, Ja = 10, Rp = /* @__PURE__ */ new Set(["fire", "gas", "steam", "trap", "vent", "oil", "breath", "flare"]);
function Gp(i) {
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
const rt = class rt {
  constructor(t, e, s) {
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
    x(this, "evenBeat", !0);
    x(this, "autoSteps", Hn);
    /** A phone's picture at 1.5 pixels a point (Automatic's own step, graphicsQuality.ts). */
    x(this, "sharp", !1);
    x(this, "autoHold", !1);
    /** A level Auto graphics has chosen, and its shaders being built while this one goes on drawing (REL-20). */
    x(this, "rehearsal", null);
    /** The copies of the last one, kept until the new level has drawn with their shaders. */
    x(this, "rehearsed", null);
    x(this, "lastFrameBusy", !1);
    x(this, "isSoftwareRenderer", !1);
    x(this, "contextLossCount", 0);
    x(this, "scene");
    x(this, "textures");
    x(this, "staticFloorGeos", null);
    // Groups
    x(this, "worldGroup", new h.Group());
    x(this, "works", new Zh());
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
    x(this, "waterRings", new Vh());
    x(this, "waterUniforms", jh(this.waterRings.uniforms));
    /** Distance to the banks this viewer knows of, and the preset of each pool. */
    x(this, "waterField", null);
    x(this, "waterPresets", new Uint8Array(0));
    /** Props that may turn out to stand in a pool: they get a water tile (after waterCoords in the mesh) instead of a slab. */
    x(this, "wadingPropCoords", []);
    x(this, "inPool", new Uint8Array(0));
    /** Rough stone kerbs along every known edge of a pool. */
    x(this, "bankInst", null);
    x(this, "bankCoords", []);
    x(this, "metalReflections", new Gr());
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
    x(this, "lavaUniforms", fp());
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
    x(this, "litSpanTmp", new h.Vector3());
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
    x(this, "wallTorches", null);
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
    /** The last press was a finger's. */
    x(this, "byTouch", !1);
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
    /** Where the view stands and what it frames (cameraRig.ts). */
    x(this, "rig");
    /** Holds the last material of each compiled shader so floor rebuilds reuse programs instead of relinking them. */
    x(this, "programKeeper");
    x(this, "shaderWarmup");
    x(this, "firstPicture");
    /** The first picture has been handed to the graphics chip; and the chip has finished it. */
    x(this, "openingSent", !1);
    x(this, "openingDrawn", !1);
    x(this, "renderPass", null);
    x(this, "litSpanTick", 0);
    /** level-up flare of the hero's light, 1 → 0 over 1.6 s */
    x(this, "levelGlow", 0);
    /** Uncapped seconds since the previous frame (camera catch-up on slow frames). */
    x(this, "lastFrameSec", 0);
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
    /** The pointer that went down on the dungeon itself, until it comes up again. */
    x(this, "pressedHere", null);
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
    x(this, "projectilePool", new Dl());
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
    x(this, "floorSplats", new dp());
    x(this, "dyingActors", []);
    /** Ward flare when the hero's magical shield turns a blow (decays in the loop). */
    x(this, "shieldFlare", 0);
    x(this, "shieldFade", 0);
    x(this, "bleedDripAccum", 0);
    x(this, "heroDeathProgress", 0);
    x(this, "heroEquipSig", "");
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
    /** Creatures on this floor that nobody has seen yet, and so have no model. */
    x(this, "unseenFoes", /* @__PURE__ */ new Map());
    x(this, "lastEventAt", 0);
    x(this, "lastPreparedAt", 0);
    /** A floor was built and has not been drawn yet, and whether its tiles need another look after that. */
    x(this, "justArrived", !1);
    x(this, "tilesDue", !1);
    /** Something has changed that the next frame should show before anything is added to it. */
    x(this, "showFirst", !1);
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
    x(this, "pendingImpacts", new Ll());
    /** Teammates' weapons (from the co-op overlay), so their swings match their gear like yours do. */
    x(this, "allyWeapons", /* @__PURE__ */ new Map());
    x(this, "attackSequence", new vl());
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
    /**
     * New props of one update get PROP_BUDGET_MS; the rest are built in the frames after it. Arriving on a floor, or
     * opening the door to a full room, built them all before anything could be drawn.
     */
    x(this, "propDeadline", 1 / 0);
    x(this, "propsLate", !1);
    /** Whose eyes the tiles were last looked at through, and from where. */
    x(this, "tilesFrom", "");
    x(this, "lastSplash", { x: 0, z: 0, at: -1 });
    /** What makes each guardian on the floor weak or strong now (bossConditions), for its aspect. */
    x(this, "bossMood", /* @__PURE__ */ new Map());
    /** The foe's own "!!", over the hero while a blow is coming down on this tile. */
    x(this, "heroWarning", null);
    x(this, "brews", []);
    /** The area marks each foe had out at the last sync. */
    x(this, "markedBy", /* @__PURE__ */ new Map());
    /** Frame pacing, modal pause, idle throttling, and rolling perf-window stats (framePacer.ts). */
    x(this, "pacer", new Wi());
    /** Frames actually drawn and frames skipped while idle or modal-paused, for the perf panel. */
    x(this, "frameStats", this.pacer.frameStats);
    x(this, "contextLost", !1);
    x(this, "contextLostTimer", 0);
    x(this, "recoveryBanner", new v0());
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
    const o = Math.max(1, t.clientWidth), a = Math.max(1, t.clientHeight);
    this.rig = new zp(this);
    const n = ze(), r = n || s.initialQuality === "low", l = r ? "" : jn(), c = r || T0(l);
    this.renderer = new h.WebGLRenderer({ antialias: !c, powerPreference: "high-performance" }), this.renderer.debug.checkShaderErrors = !1, this.lightOcclusion = new dc(this.renderer, this.scene, (I) => this.metalReflections.apply(I)), this.programKeeper = new Xu(this.renderer), Bi.add(this.programKeeper);
    const d = (I) => {
      this.metalReflections.apply(I), vn(I, this.renderer, this.scene);
    };
    this.firstPicture = new np(this.renderer, d, () => this.postEnabled ? [this.bloomPass.materialHighPassFilter, ...this.bloomPass.separableBlurMaterials, this.bloomPass.compositeMaterial, this.bloomPass.blendMaterial, this.lastPass()] : []), this.renderer.capabilities.getMaxAnisotropy();
    for (const I of ["WEBGL_multisampled_render_to_texture", "OES_texture_float_linear", "EXT_color_buffer_float"]) this.renderer.extensions.has(I);
    this.shaderWarmup = new rp(this.renderer, d, [
      () => Yo(this.waterUniforms, this.tileLightUniforms, this.wallOcclusionUniforms),
      (I) => {
        const S = new h.MeshStandardMaterial({ map: I, normalMap: I, roughnessMap: I });
        return Ks(S, this.tileLightUniforms, this.wallOcclusionUniforms), S;
      },
      (I) => {
        const S = new h.MeshStandardMaterial({ map: I, normalMap: I, roughnessMap: I });
        return Ka(S, I), S;
      },
      () => qa(this.lavaUniforms),
      (I) => Fn({ map: I, glow: I }, { value: 1 })
    ]);
    try {
      this.gpuName();
    } catch {
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, n ? 1 : 2)), this.renderer.setSize(o, a), this.renderer.shadowMap.enabled = !0, this.renderer.shadowMap.autoUpdate = !1, this.renderer.shadowMap.type = c ? h.PCFShadowMap : h.PCFSoftShadowMap, this.renderer.toneMapping = h.ACESFilmicToneMapping, this.renderer.toneMappingExposure = 1.18, this.renderer.info.autoReset = !1, this.renderer.domElement.addEventListener("webglcontextlost", this.onContextLost, !1), this.renderer.domElement.addEventListener("webglcontextrestored", this.onContextRestored, !1), t.appendChild(this.renderer.domElement);
    const u = this.renderer.getContext(), f = this.renderer.capabilities.isWebGL2 ? Math.min(4, Number(u.getParameter(u.MAX_SAMPLES)) || 0) : 0, g = u.getExtension("WEBGL_debug_renderer_info"), p = String(
      (g ? u.getParameter(g.UNMASKED_RENDERER_WEBGL) : u.getParameter(u.RENDERER)) || ""
    ), M = /SwiftShader|llvmpipe|Software/i.test(p);
    this.isSoftwareRenderer = M, this.gpuTimer = this.renderer.capabilities.isWebGL2 ? new Qo(u, io(n, p)) : null;
    const b = M ? "low" : s.initialQuality ?? "high", P = M ? {} : So(s.initialOverrides ?? {}), w = vo(b, P, {
      pixelRatio: window.devicePixelRatio || 1,
      mobile: n,
      software: M,
      maxSamples: f,
      sharp: s.initialSharp
    });
    this.sharp = !!s.initialSharp, this.gfxQuality = b, this.graphicsOverrides = P, this.effectiveGraphicsKey = JSON.stringify([b, w]), this.particleQuality = w.particleQuality, this.textureDetail = w.textureDetail, this.atmosphereEnabled = w.atmosphere, this.metalReflections.enabled = w.reflections, this.lodPixels = w.modelDetail === "full" ? 0 : ea[b], this.postEnabled = w.postProcessing, this.waterUniforms.uWaterReflection.value = w.reflections ? 1 : 0, this.waterUniforms.uWaterDetail.value = b === "low" ? 0 : b === "medium" ? 1 : 2, this.lavaUniforms.uLavaDetail.value = b === "low" ? 0 : b === "medium" ? 1 : 2, this.wallOcclusionUniforms.uWallOcclusionStrength.value = w.ambientOcclusion ? 0.42 : 0, this.renderer.setPixelRatio(w.pixelRatio), this.renderer.shadowMap.enabled = w.shadowSize > 0;
    const C = this.postEnabled ? o : 1, R = this.postEnabled ? a : 1;
    this.composerTarget = new h.WebGLRenderTarget(C, R, {
      samples: this.postEnabled ? w.postSamples : 0
    }), this.bloomPass = new xe(new h.Vector2(C, R), 0.16, 0.24, 0.88), this.composer = this.buildComposer(this.composerTarget), this.textures = No("sewers"), this.hemiLight = new h.HemisphereLight(9280166, 3485223, 0.92), this.scene.add(this.hemiLight);
    const E = w.shadowSize || 512;
    this.dirLight = new h.DirectionalLight(11121595, 0.6), this.dirLight.position.set(14, 24, 12), this.dirLight.castShadow = w.shadowSize > 0, this.dirLight.shadow.mapSize.set(E, E), this.dirLight.shadow.camera.near = 2, this.dirLight.shadow.camera.far = 60;
    const y = 14;
    this.dirLight.shadow.camera.left = -y, this.dirLight.shadow.camera.right = y, this.dirLight.shadow.camera.top = y, this.dirLight.shadow.camera.bottom = -y, this.dirLight.shadow.bias = -8e-4, this.dirLight.shadow.normalBias = 0.025, this.dirLight.shadow.radius = 2.8, this.scene.add(this.dirLight, this.dirLight.target), this.rimLight = new h.DirectionalLight(9346219, 0.4), this.rimLight.position.set(-16, 10, -14), this.scene.add(this.rimLight, this.rimLight.target), this.pool = new _c(fi[this.particleQuality], Ci), this.scene.add(this.pool.points, this.floorSplats.mesh), this.lightPool = new Al(this.fxGroup, this.particleQuality === "low" ? 0 : this.particleQuality === "medium" ? 1 : 3);
    for (let I = 0; I < 18; I++)
      this.ambientMotes.push({
        slot: I,
        torchIdx: I % 6,
        offX: (Math.random() - 0.5) * 0.14,
        offZ: (Math.random() - 0.5) * 0.14,
        speed: 0.55 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2
      });
    this.heroLight = new h.PointLight(16749616, 7.6, rt.HERO_LIGHT_RANGE + 1, 1.82), this.heroLight.position.set(0, 1.68, 0), this.scene.add(this.heroLight), this.bounceLight = new h.PointLight(14189386, 1.15, 4.2, 2), this.bounceLight.position.set(0, 0.22, 0), this.scene.add(this.bounceLight);
    const _ = rt.GLOW_CAP;
    this.glowGeo.setAttribute("position", new h.BufferAttribute(new Float32Array(_ * 3), 3)), this.glowGeo.setAttribute("color", new h.BufferAttribute(new Float32Array(_ * 3), 3)), this.glowGeo.setAttribute("size", new h.BufferAttribute(new Float32Array(_), 1)), this.glowGeo.setDrawRange(0, 0), this.glowMat = new h.ShaderMaterial({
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
    }), this.previewStepGeo.userData.shared = !0, this.previewStepMat.userData.shared = !0, this.glowPoints = new h.Points(this.glowGeo, this.glowMat), this.glowPoints.frustumCulled = !1, this.glowPoints.renderOrder = 5, this.scene.add(this.glowPoints), this.glowMat.uniforms.uStrength.value = this.postEnabled ? 0.5 : 0.72, this.resizeTorchPool(w.torchBudget), this.scene.add(this.works.group, this.worldGroup, this.propsGroup, this.actorsGroup, this.fxGroup, this.overlayGroup, this.coopGroup, this.matchGroup, this.flameGroup), this.overlayGroup.add(this.telegraphGroup), this.overlayGroup.add(this.aimGroup), this.builtHeroClass = this.engine.state.hero.heroClass, this.heroVisual = Xe(this.engine.state.hero.heroClass), this.actorsGroup.add(this.heroVisual.root), this.hoverMarker = Zt("hover", 15261649, 0.96, 0.5), this.hoverMarker.rotation.x = -Math.PI / 2, this.hoverMarker.position.y = 0.04, this.hoverMarker.visible = !1, this.hoverTarget = Jt("target", 13660239, 0.46, 0.85), this.hoverTarget.rotation.x = -Math.PI / 2, this.hoverTarget.visible = !1, this.overlayGroup.add(this.hoverTarget), this.overlayGroup.add(this.targetingGroup), this.overlayGroup.add(this.hoverMarker), this.bindEvents(), this.rebuildFloor(), this.syncEntities(!0), this.rig.recenter(!0), this.unsub = this.engine.events.subscribe(this.onSimEvent), this.resizeObserver = new ResizeObserver(() => this.handleResize()), this.resizeObserver.observe(t), this.lastTime = performance.now(), this.pacer.syncDrawTime(this.lastTime), gs(this, !0), this.pacer.firstOwed = !0, this.callbacks.onOpening?.(!0), this.rafId = requestAnimationFrame(this.loop);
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
    const a = new h.MeshBasicMaterial({ map: dn(), color: 16777215, transparent: !0, opacity: 0, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0, fog: !1 }), n = new h.Mesh(new h.PlaneGeometry(0.9, 1.5), a);
    n.position.set(t, 0.76, e), n.rotation.y = this.rig.yaw, this.fxGroup.add(n);
    const r = this.mindEffects === "reduced" ? 0.55 : 1;
    this.transientFx.push({ mesh: n, age: 0, life: s === "shadow" ? 1.1 : 1.9, kind: "figment", peak: (0.5 + o * 0.08) * r, spin: s === "shadow" ? t % 2 ? 0.9 : -0.9 : 0 });
  }
  /** A moment the stone kept (core/echoes.ts): pale figures walk their paths and are gone. The board plays on. */
  spawnEcho(t) {
    if (this.mindEffects === "off") return;
    const e = this.mindEffects === "reduced" ? 0.4 : 0.62;
    for (const s of t) {
      const o = this.reduceMotion ? [s.path[Math.floor(s.path.length / 2)]] : s.path, a = qd(s.pose === "tall");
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
    this.unsub?.(), this.terrainMemory.clear(), this.visualFloor = null, this.visualViewerId = "", this.soloTerrainMemory = !0, this.engine = t, this.actorsGroup.remove(this.heroVisual.root), xt(this.heroVisual.root), this.builtHeroClass = t.state.hero.heroClass, this.heroVisual = Xe(t.state.hero.heroClass), this.actorsGroup.add(this.heroVisual.root), this.builtDepth = -1, this.rebuildFloor(), this.syncEntities(!0), this.rig.recenter(!0), this.unsub = this.engine.events.subscribe(this.onSimEvent);
  }
  /**
   * Smoothly applies an authoritative server state update in Co-op mode without snapping
   * the camera or rebuilding static geometry unless the floor depth actually changed.
   */
  applyExternalState(t, e = []) {
    this.soloTerrainMemory && (this.soloTerrainMemory = !1, this.terrainMemory.clear(), this.visualFloor = null, this.visualViewerId = "\0");
    const s = this.builtDepth, o = this.builtFloorSeed, a = t.state.currentDepth, n = t.getFloor().seed, r = t.state.hero.heroClass, l = this.visualViewerId !== t.state.hero.id;
    this.engine = t, r !== this.builtHeroClass && (this.actorsGroup.remove(this.heroVisual.root), xt(this.heroVisual.root), this.builtHeroClass = r, this.heroVisual = Xe(r), this.actorsGroup.add(this.heroVisual.root)), s !== a || o !== n ? (this.flushImpacts(0, !0), this.builtDepth = -1, this.builtFloorSeed = null, this.snapAlliesOnNextOverlay = !0, this.rebuildFloor(), this.syncEntities(!0), this.rig.recenter(!0)) : (l && (this.snapAlliesOnNextOverlay = !0), this.syncEntities(l), this.updateTileVisibility(), l && this.rig.recenter(!0));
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
  /**
   * Turn Auto graphics on (from the current preset) or off. An outside preset change re-syncs it. `sharper` lets a phone
   * draw a sharper picture; `ceiling` is the highest step it may use, when a higher one has cost this device its view.
   */
  setAutoQuality(t, e = {}) {
    if (!t) {
      const r = this.autoGov?.small;
      this.autoGov = null, this.dropRehearsal(), r && this.setGraphicsQuality(this.gfxQuality);
      return;
    }
    const s = ze(), o = Xn(s, e.sharper, window.devicePixelRatio);
    !this.autoGov || this.autoSteps !== o ? (this.dropRehearsal(), this.autoSteps = o, this.autoGov = new Yn(this.gfxQuality, s ? Kn : qn, o, this.sharp), this.contextLossCount && this.autoGov.capAt(0)) : this.autoGov.isAt(this.gfxQuality, this.sharp) || this.autoGov.sync(this.gfxQuality, this.sharp, performance.now() / 1e3), e.ceiling !== void 0 && this.autoGov.capAt(e.ceiling);
    const { quality: a, sharp: n } = this.autoGov;
    !this.contextLost && !this.autoGov.isAt(this.gfxQuality, this.sharp) && (this.setGraphicsQuality(a, {}, n), this.callbacks.onAutoQualityChange?.(a, 0, "start", n));
  }
  /** Draw at an even beat when the screen's full rate isn't reached (frameRhythm.ts), or as fast as it goes. */
  setEvenBeat(t) {
    this.evenBeat = t, this.pacer.rhythm.setOn(t && !this.autoHold);
  }
  heldRate() {
    const { heldFps: t, hold: e } = this.pacer.rhythm;
    return t ? { fps: t, every: e } : void 0;
  }
  /** What Auto graphics is doing, for the perf panel and diagnostics. */
  autoQualityStatus() {
    return this.autoGov ? { enabled: !0, quality: this.autoGov.quality, sharp: this.autoGov.sharp, small: this.autoGov.small, lastFps: this.autoGov.lastFps, windows: this.autoGov.windows } : { enabled: !1 };
  }
  settingsFor(t, e, s) {
    const o = this.renderer.getContext(), a = this.renderer.capabilities.isWebGL2 ? Math.min(4, Number(o.getParameter(o.MAX_SAMPLES)) || 0) : 0;
    return this.autoGov?.small && t === "low" && (e = { resolutionScale: 0.75, ...e }), vo(t, e, {
      pixelRatio: window.devicePixelRatio || 1,
      mobile: ze(),
      software: this.isSoftwareRenderer,
      maxSamples: a,
      sharp: s
    });
  }
  /** Auto graphics wants another level: build its shaders first and change to it when they are there. */
  rehearse(t, e) {
    if (this.dropRehearsal(), t.quality === this.gfxQuality) {
      this.changeLevel(t, e);
      return;
    }
    const s = this.settingsFor(t.quality, {}, t.sharp), o = s.particleQuality === "low" ? 0 : s.particleQuality === "medium" ? 1 : 3;
    this.rehearsal = {
      change: t,
      shaders: new hp(this.renderer, this.scene, [...this.torchPool.map((a) => a.light), ...this.lightPool.all], this.dirLight, {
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
    e.step(this.rig.view, 3), e.ready(t) && (this.rehearsal = null, this.changeLevel(s, t), this.rehearsed = { shaders: e, until: t + 5e3 });
  }
  changeLevel(t, e) {
    this.setGraphicsQuality(t.quality, {}, t.sharp), this.autoGov?.sync(t.quality, t.sharp, e / 1e3), this.pacer.rhythm.freshStart(), this.callbacks.onAutoQualityChange?.(t.quality, t.fps, t.direction, t.sharp, t.small);
  }
  dropRehearsal() {
    this.rehearsal?.shaders.dispose(), this.rehearsed?.shaders.dispose(), this.rehearsal = this.rehearsed = null;
  }
  setGraphicsQuality(t, e, s = this.sharp) {
    this.rehearsal && this.dropRehearsal(), e !== void 0 && (this.graphicsOverrides = So(e)), this.sharp = s;
    const o = this.settingsFor(t, this.graphicsOverrides, s), a = JSON.stringify([t, o]);
    this.gfxQuality = t;
    const n = o.postProcessing ? o.postSamples : 0;
    if (a === this.effectiveGraphicsKey && this.composerTarget.samples === n) return;
    this.effectiveGraphicsKey = a, this.gpuTimer?.reset(), this.particleQuality = o.particleQuality, this.lightPool?.setMaxLights(this.particleQuality === "low" ? 0 : this.particleQuality === "medium" ? 1 : 3);
    const r = this.textureDetail !== o.textureDetail;
    if (this.textureDetail = o.textureDetail, r) {
      for (const b of this.floorInsts) {
        const P = this.textureDetail === "detailed" ? b.userData.variantIdx : 0, w = b.material;
        w.normalMap = this.textures.floorNormalVariants[P], w.roughnessMap = this.textures.floorRoughnessVariants[P], w.needsUpdate = !0;
      }
      if (this.textureDetail === "shared")
        for (let b = 1; b < this.textures.floorNormalVariants.length; b++)
          this.textures.floorNormalVariants[b].dispose(), this.textures.floorRoughnessVariants[b].dispose();
    }
    this.atmosphereEnabled = o.atmosphere, this.metalReflections.enabled = o.reflections, this.lodPixels = o.modelDetail === "full" ? 0 : ea[t], this.lodTimer = 0, this.waterUniforms.uWaterReflection.value = o.reflections ? 1 : 0, this.waterUniforms.uWaterDetail.value = t === "low" ? 0 : t === "medium" ? 1 : 2, this.lavaUniforms.uLavaDetail.value = t === "low" ? 0 : t === "medium" ? 1 : 2, this.memoryEstimate = null;
    const l = this.postEnabled;
    this.postEnabled = o.postProcessing, this.wallOcclusionUniforms.uWallOcclusionStrength.value = o.ambientOcclusion ? 0.42 : 0, o.ambientOcclusion && this.wallOcclusion && oa(this.wallOcclusion, this.engine.getFloor(), this.visualTopology), this.pool && this.pool.capacity !== Math.max(Ci + 8, fi[o.particleQuality]) && (this.pool.resize(fi[o.particleQuality], Ci), this.regionParticles = []);
    const c = this.renderer.shadowMap.enabled, d = this.torchPool.length;
    this.renderer.setPixelRatio(o.pixelRatio), this.renderer.shadowMap.enabled = o.shadowSize > 0, this.dirLight.castShadow = o.shadowSize > 0, o.shadowSize && this.dirLight.shadow.mapSize.x !== o.shadowSize && (this.dirLight.shadow.map?.dispose(), this.dirLight.shadow.map = null, this.dirLight.shadow.mapSize.set(o.shadowSize, o.shadowSize), this.dirLight.shadow.needsUpdate = !0), this.renderer.shadowMap.enabled && (this.shadowDirty = !0, this.shadowLastR = NaN, this.shadowLastU = NaN);
    const u = Math.max(1, this.container.clientWidth), f = Math.max(1, this.container.clientHeight), g = this.postEnabled ? o.postSamples : 0, p = this.postEnabled ? u : 1, M = this.postEnabled ? f : 1;
    (this.composerTarget.samples !== g || this.postEnabled !== l && (this.composerTarget.width !== p || this.composerTarget.height !== M)) && (this.composerTarget.dispose(), this.bloomPass.dispose(), this.outputPass.dispose(), this.composer.dispose(), this.composerTarget = new h.WebGLRenderTarget(p, M, { samples: g }), this.bloomPass = new xe(new h.Vector2(p, M), 0.16, 0.24, 0.88), this.composer = this.buildComposer(this.composerTarget)), this.handleResize(), this.resizeTorchPool(o.torchBudget), (this.renderer.shadowMap.enabled !== c || this.torchPool.length !== d) && (this.programKeeper.clear(), this.shaderWarmup.reset()), this.firstPicture.done || this.firstPicture.restart(), this.mistInst && (this.mistInst.visible = o.atmosphere), this.glowMat.uniforms.uStrength.value = o.postProcessing ? 0.5 : 0.72, this.poke();
  }
  /** The hero's melee move from the equipped weapon's family (#2584 item 8). */
  heroAttackStyle() {
    const t = oo(this.engine.state.hero.equipment.weapon ?? null).family;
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
    const s = 2 * this.shadowBound / this.dirLight.shadow.mapSize.x, o = Math.max(s, Math.round(0.4 / s) * s), a = this.shadowTmp.set(t, 0, e), n = rt.SHADOW_RIGHT, r = rt.SHADOW_UP, l = rt.SHADOW_DIR, c = Math.round(a.dot(n) / o) * o, d = Math.round(a.dot(r) / o) * o;
    if (c === this.shadowLastR && d === this.shadowLastU) return;
    this.shadowLastR = c, this.shadowLastU = d;
    const u = a.dot(l), f = this.shadowSnappedTmp.set(0, 0, 0).addScaledVector(n, c).addScaledVector(r, d).addScaledVector(l, u);
    this.dirLight.target.position.copy(f), this.dirLight.position.copy(f).addScaledVector(l, Math.hypot(12, 22, 10)), this.shadowDirty = !0;
  }
  setCameraMode(t) {
    this.rig.setMode(t), this.setShadowBound(t === "close" ? 8 : 14);
  }
  /** Render a frame now and return it as a PNG data URL with a caption strip (seed · floor · class). */
  capturePng(t, e = "none") {
    this.tilesDue && this.updateTileVisibility(), this.placeLateProps(!0), this.syncPointLightOcclusion(), this.shadowDirty && this.renderer.shadowMap.enabled && (this.renderer.shadowMap.needsUpdate = !0, this.shadowDirty = !1);
    const s = pa(this.worldGroup, this.rig.view);
    try {
      this.postEnabled ? this.composer.render() : this.renderer.render(this.scene, this.rig.view);
    } finally {
      fa(s);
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
  /** The pass to the screen, with the switches it would only set itself as it draws. */
  lastPass() {
    const { material: t } = this.outputPass;
    return t.defines = { SRGB_TRANSFER: "", ACES_FILMIC_TONE_MAPPING: "" }, t;
  }
  /**
   * RenderPass + bloom + OutputPass. RenderPass draws into a linear render target, so without the OutputPass the
   * renderer's ACES tone mapping, exposure and sRGB conversion were skipped and High looked darker than Medium (#2584).
   */
  buildComposer(t) {
    const e = new gh(this.renderer, t);
    return this.renderPass = new wh(this.scene, this.rig.ortho), e.addPass(this.renderPass), e.addPass(this.bloomPass), this.outputPass = new Mh(), e.addPass(this.outputPass), e;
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
    const e = Gs[this.engine.getFloor().region]?.torchHex ?? 16751158;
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
        const l = Oo(this.elapsed, r.phase, this.reduceMotion);
        a.light.intensity = (xh + l) * a.level;
      } else
        a.light.intensity = 0;
    }
  }
  /** Fill the halo buffer: static sources from updateTileVisibility (flickered here) plus bosses where they stand. */
  updateGlow() {
    const t = this.glowGeo.getAttribute("position"), e = this.glowGeo.getAttribute("color"), s = this.glowGeo.getAttribute("size"), o = rt.GLOW_CAP;
    let a = 0;
    const n = (c, d, u, f, g, p) => {
      a >= o || (t.setXYZ(a, c, d, u), e.setXYZ(a, f.r * p, f.g * p, f.b * p), s.setX(a, g), a++);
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
      if (u >= 1 || u < 0 || !ct(r, Math.round(d.x), Math.round(d.z))) {
        this.glowPulses.splice(c, 1);
        continue;
      }
      const f = u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85;
      n(d.x, d.y, d.z, d.c, d.size * (1 + 0.4 * u), f * f);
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
      const g = a === void 0 ? u.equipment : void 0, p = uo(g);
      f && (f.kind !== u.heroClass || f.gearSig !== p) && (this.actorsGroup.remove(f.root), xt(f.root), this.allyVisuals.delete(u.id), f = void 0);
      const M = a !== void 0 && (u.team ?? 0) !== a;
      if (f) {
        const b = this.actorPositions.get(u.id);
        this.snapAlliesOnNextOverlay ? (b.curX = b.targetX = u.x, b.curZ = b.targetZ = u.y, f.root.position.set(u.x, 0, u.y)) : (b.targetX = u.x, b.targetZ = u.y);
      } else {
        f = Xe(u.heroClass, g && p !== "::" ? { weapon: null, armor: null, head: g.head, hands: g.hands, feet: g.feet } : void 0), f.kind = u.heroClass, f.gearSig = p;
        const b = Jt("ally", new h.Color(M ? "#ef4444" : u.color), M ? 0.56 : 0.48, 0.9);
        b.rotation.x = -Math.PI / 2, b.position.y = 0.035, f.root.add(b);
        const P = document.createElement("canvas");
        P.width = 256, P.height = 64;
        const w = P.getContext("2d"), C = `${M ? "⚔ " : ""}${u.playerName.slice(0, 14)}`;
        w.font = '600 24px Georgia, "Times New Roman", serif';
        const E = Math.min(200, w.measureText(C).width) + 46, y = 128 - E / 2;
        w.fillStyle = "rgba(10, 9, 8, 0.66)", w.beginPath(), w.roundRect(y, 14, E, 34, 8), w.fill(), w.fillStyle = M ? "#ef4444" : u.color, w.globalAlpha = 0.9, w.fillRect(y + 10, 44, E - 20, 2), w.beginPath(), w.arc(y + 16, 31, 5, 0, Math.PI * 2), w.fill(), w.globalAlpha = 1, w.fillStyle = "#ede4d3", w.textAlign = "left", w.textBaseline = "middle", w.fillText(C, y + 28, 31, 200);
        const _ = Ya(new h.CanvasTexture(P));
        _.colorSpace = h.SRGBColorSpace;
        const I = new h.Sprite(new h.SpriteMaterial({ map: _, transparent: !0, depthTest: !1 }));
        I.position.set(0, 1.34, 0), I.scale.set(1, 0.25, 1), f.root.add(I), this.actorsGroup.add(f.root), this.allyVisuals.set(u.id, f), this.actorPositions.set(u.id, { curX: u.x, curZ: u.y, targetX: u.x, targetZ: u.y }), f.root.position.set(u.x, 0, u.y);
      }
      f.root.userData.downed = !!u.downed, f.body.rotation.z = u.downed ? Math.PI / 2.2 : 0, mi(f.root, u.downed ? [] : u.statuses, !0);
    }
    for (const [u, f] of this.allyVisuals.entries())
      n.has(u) || (this.actorsGroup.remove(f.root), xt(f.root), this.allyVisuals.delete(u), this.actorPositions.delete(u));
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
        const M = [
          new h.Vector3(p.x, 0.35, p.y),
          new h.Vector3(
            (p.x + u.targetX) * 0.5,
            0.55,
            (p.y + u.targetY) * 0.5
          ),
          new h.Vector3(u.targetX, 0.2, u.targetY)
        ], b = new h.QuadraticBezierCurve3(M[0], M[1], M[2]), P = new h.BufferGeometry().setFromPoints(b.getPoints(12)), w = new h.LineBasicMaterial({ color: f, transparent: !0, opacity: 0.85 });
        this.coopGroup.add(new h.Line(P, w));
        const C = new h.Mesh(
          new h.ConeGeometry(0.11, 0.24, 6),
          new h.MeshBasicMaterial({ color: f })
        );
        C.position.set(u.targetX, 0.22, u.targetY);
        const R = Math.atan2(u.targetX - p.x, u.targetY - p.y);
        C.rotation.x = Math.PI / 2, C.rotation.z = -R, this.coopGroup.add(C);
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
      const f = new h.Mesh(
        new h.CylinderGeometry(0.08, 0.28, 1.4, 8, 1, !0),
        new h.MeshBasicMaterial({
          color: d[u.kind],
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
    const n = (r, l, c, d) => {
      if (!r.length) return null;
      const u = new h.PlaneGeometry(1, 1);
      u.rotateX(-Math.PI / 2);
      const f = new h.InstancedMesh(u, new h.MeshBasicMaterial({ color: l, transparent: !0, opacity: c, depthWrite: !1 }), r.length), g = new h.Matrix4();
      return r.forEach((p, M) => {
        g.makeTranslation(p % t, d, Math.floor(p / t)), f.setMatrixAt(M, g);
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
    return t.kind === "enemy" ? [...Qn(e, s, t.range ?? 1, o), ...this.aimRivals.filter((a) => !Fs(e, s, t.range ?? 1, a.x, a.y))] : t.kind === "adjacent" ? t.kicks ?? [...o, ...this.aimRivals].filter((a) => Math.max(Math.abs(a.x - s.x), Math.abs(a.y - s.y)) === 1) : [...o, ...this.aimRivals];
  }
  refreshTargeting() {
    if (this.clearGroup(this.targetingGroup), !this.targeting) return;
    if (this.targeting.kind !== "line") {
      const s = this.engine.getFloor(), o = this.engine.state.hero;
      for (const { x: a, y: n } of Wp(s, o, this.targeting)) {
        const r = Zt("hover", 13214826, 0.94, 0.22);
        r.rotation.x = -Math.PI / 2, r.position.set(a, 0.043, n), r.userData.rangeRing = !0, this.targetingGroup.add(r);
      }
    }
    const t = this.engine.getFloor(), e = this.engine.state.hero;
    if (this.targeting.strikesKegs)
      for (const s of t.barrels ?? []) {
        if (!s.intact || s.kind !== "explosive" || !Zn(t, e, s)) continue;
        const o = Jt("target", 16750405, 0.49, 0.95);
        o.rotation.x = -Math.PI / 2, o.position.set(s.x, 0.06, s.y), this.targetingGroup.add(o);
      }
    for (const s of this.aimTargets()) {
      const o = !this.inMatch && this.targeting.kind === "enemy" && "hp" in s && Jn(t, e, s, { surprise: t0(t, e, s) }).active, a = Jt("target", o ? 16498468 : 13214826, s.isBoss ? 0.7 : 0.44, o ? 0.9 : 0.6);
      if (a.rotation.x = -Math.PI / 2, a.position.set(s.x, 0.05, s.y), this.targetingGroup.add(a), this.targeting.kind === "line") continue;
      const n = this.targeting.kicks?.find((c) => c.x === s.x && c.y === s.y)?.outcome;
      n && n.kind !== "unknown" && n.kind !== "heavy" && this.markLanding(this.targetingGroup, s, n);
      const r = Jt("target", o ? 16639626 : 15255946, s.isBoss ? 0.7 : 0.44, o ? 0.58 : 0.35), l = r.material;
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
      if (u && !Oe(u.type) && u.explored) return null;
    }
    const n = this.renderer.domElement.getBoundingClientRect(), r = t - n.left, l = e - n.top, c = (u, f, g) => {
      const p = new h.Vector3(u, f, g).project(this.rig.view);
      return { x: (p.x + 1) / 2 * n.width, y: (1 - p.y) / 2 * n.height };
    };
    let d = null;
    for (const u of this.aimTargets()) {
      const f = c(u.x, 0, u.y), g = c(u.x, 1.1 * (u.scale ?? 1), u.y), p = c(u.x + 0.5, 0, u.y), M = Math.max(30, Math.hypot(p.x - f.x, p.y - f.y) * (u.isBoss ? 1.4 : 0.9)), b = Bp(r, l, f.x, f.y, g.x, g.y);
      b <= M && (!d || b < d.d) && (d = { x: u.x, y: u.y, d: b });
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
  /** Where a kicked foe lands, and an arrow to it. */
  markLanding(t, e, s) {
    const o = s.kind === "open" ? 15851444 : 16750405, a = Zt(s.kind === "open" ? "hover" : "aoe", o, 0.9, 0.85);
    a.rotation.x = -Math.PI / 2, a.position.set(s.x, 0.047, s.y), t.add(a);
    const n = s.x - e.x, r = s.y - e.y, l = Math.hypot(n, r);
    if (l <= 0) return;
    const c = new h.Group();
    c.position.set(e.x, 0.19, e.y), c.rotation.y = Math.atan2(n, r);
    const d = new h.MeshBasicMaterial({ color: o, depthTest: !1, transparent: !0, opacity: 0.95 }), u = new h.Mesh(new h.BoxGeometry(0.07, 0.04, l - 0.65), d);
    u.position.z = l / 2;
    const f = new h.Mesh(new h.ConeGeometry(0.15, 0.29, 6), d);
    f.rotation.x = Math.PI / 2, f.position.z = l - 0.2, c.add(u, f), t.add(c);
  }
  /** A foe the ground could finish (TW-403): boot prints where to stand, and where the kick sends it. Only the foe pointed at, or for a finger the nearest within two tiles. */
  updateKickSpot(t) {
    const e = this.engine.getFloor(), s = this.engine.state.hero, o = s.hp > 0 && Math.max(Math.abs(t.x - s.x), Math.abs(t.y - s.y)) <= Op ? e.enemies.find((g) => g.x === t.x && g.y === t.y && g.hp > 0 && !g.isAlly && e.tiles[g.y * e.width + g.x]?.visible) : void 0, a = o ? e0(e, s, o, { heroes: [s, ...this.aimRivals] }) : null, n = o && a ? `kick|${s.x},${s.y}|${o.id}@${o.x},${o.y}|${a.x},${a.y}` : "";
    if (n === this.aimKey || (this.aimKey = n, this.clearGroup(this.aimGroup), !o || !a) || (this.markLanding(this.aimGroup, o, a.out), a.now)) return;
    const r = Zt("hover", 16765562, 0.94, 0.95);
    r.rotation.x = -Math.PI / 2, r.position.set(a.x, 0.05, a.y);
    const l = new h.Mesh(new h.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2), new h.MeshBasicMaterial({ color: 16757575, transparent: !0, opacity: 0.38, depthWrite: !1 }));
    l.position.set(a.x, 0.045, a.y);
    const c = po(16769702, 1, Math.atan2(a.x - o.x, a.y - o.y));
    c.position.set(a.x, 0.055, a.y), c.scale.setScalar(1.5), c.material.depthTest = !1, c.renderOrder = 11;
    const d = o.x - a.x, u = o.y - a.y, f = new h.Mesh(new h.BoxGeometry(0.05, 0.03, Math.hypot(d, u)), new h.MeshBasicMaterial({ color: 16765562, depthTest: !1, transparent: !0, opacity: 0.6 }));
    f.position.set(a.x + d / 2, 0.12, a.y + u / 2), f.rotation.y = Math.atan2(d, u), this.aimGroup.add(l, r, c, f);
  }
  /** The aim preview: flight pips + blast targets for throws/wands, or secondary splash targets for weapon arts. */
  updateAim(t) {
    const e = this.targeting;
    if (!e) return this.updateKickSpot(t);
    const s = this.engine.state.hero, o = s0(s.equipment.weapon) ?? "sword", a = e && (e.kind === "line" || e.kind === "enemy") ? `${e.kind}:${o}|${s.x},${s.y}>${t.x},${t.y}|${e.aoe ?? 0}` : "";
    if (a === this.aimKey || (this.aimKey = a, this.clearGroup(this.aimGroup), !e || t.x === s.x && t.y === s.y)) return;
    const n = this.engine.getFloor();
    if (e.kind === "enemy") {
      const p = n.enemies.find((b) => b.x === t.x && b.y === t.y && b.hp > 0 && !b.isAlly);
      if (!p || Fs(n, s, e.range ?? 1, t.x, t.y) !== null) return;
      const M = [];
      if (o === "sword") {
        for (const b of n.enemies)
          if (!(b.id === p.id || b.hp <= 0 || b.isAlly) && Math.max(Math.abs(b.x - s.x), Math.abs(b.y - s.y)) <= 1 && Fs(n, s, 1, b.x, b.y) === null && (M.push(b), M.length >= 2))
            break;
      } else if (o === "spear" && Math.max(Math.abs(t.x - s.x), Math.abs(t.y - s.y)) === 2) {
        const b = s.x + Math.sign(t.x - s.x), P = s.y + Math.sign(t.y - s.y), w = n.enemies.find((C) => C.x === b && C.y === P && C.hp > 0 && !C.isAlly && C.id !== p.id);
        w && M.push(w);
      }
      for (const b of M) {
        const P = Jt("target", 16498468, b.isBoss ? 0.68 : 0.44, 0.85);
        P.rotation.x = -Math.PI / 2, P.position.set(b.x, 0.056, b.y), this.aimGroup.add(P);
      }
      return;
    }
    if (e.kind !== "line") return;
    const r = en(s.x, s.y, t.x, t.y);
    let l = { x: s.x, y: s.y };
    for (let p = 1; p < r.length; p++) {
      const M = r[p], b = n.tiles[M.y * n.width + M.x];
      if (!b?.visible) return;
      if (i0(b) || (l = M, n.enemies.some((P) => P.x === M.x && P.y === M.y && P.hp > 0) || this.aimRivals.some((P) => P.x === M.x && P.y === M.y))) break;
    }
    const c = 15391152;
    for (let p = 1; p < r.length; p++) {
      const M = r[p];
      if (l.x === s.x && l.y === s.y || M.x === l.x && M.y === l.y) break;
      const b = Zt("aim", c, 0.42, 0.55);
      b.rotation.x = -Math.PI / 2, b.position.set(M.x, 0.045, M.y), this.aimGroup.add(b);
    }
    const d = e.strikesKegs && l.x === t.x && l.y === t.y ? o0(n, l.x, l.y) : [], u = Math.max(e.aoe ?? 0, d.length ? 1 : 0), f = [], g = /* @__PURE__ */ new Set();
    for (const p of d.length ? d : [l]) {
      const M = p.x === l.x && p.y === l.y ? u : 1;
      for (let b = p.y - M; b <= p.y + M; b++)
        for (let P = p.x - M; P <= p.x + M; P++) {
          if (P < 0 || b < 0 || P >= n.width || b >= n.height) continue;
          const w = b * n.width + P, C = n.tiles[w];
          if (!C?.visible || Oe(C.type) || g.has(w)) continue;
          g.add(w);
          const R = u > 0 && (e.hurtsYou || d.length > 0) && P === s.x && b === s.y, E = Zt(u > 0 ? "aoe" : "hover", R ? 15680580 : u > 0 ? 11132159 : 15851444, 0.96, u > 0 ? 0.95 : 0.8);
          u > 0 && !R && f.push({ x: P, y: b }), E.rotation.x = -Math.PI / 2, E.position.set(P, 0.046, b), this.aimGroup.add(E);
        }
    }
    if (f.length) {
      const p = new h.InstancedMesh(new h.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2), new h.MeshBasicMaterial({ color: 8176885, transparent: !0, opacity: 0.2, depthWrite: !1 }), f.length);
      f.forEach((M, b) => p.setMatrixAt(b, new h.Matrix4().makeTranslation(M.x, 0.044, M.y))), p.instanceMatrix.needsUpdate = !0, p.frustumCulled = !1, this.aimGroup.add(p);
    }
    if (u > 0) {
      const p = Zt("hover", 15851444, 0.96, 0.8);
      p.rotation.x = -Math.PI / 2, p.position.set(l.x, 0.048, l.y), this.aimGroup.add(p);
      for (const M of [...n.enemies.filter((b) => b.hp > 0 && !b.isAlly), ...this.aimRivals]) {
        const b = n.tiles[M.y * n.width + M.x];
        if (!(!b?.visible || Oe(b.type)) && g.has(M.y * n.width + M.x)) {
          const P = Jt("target", 15680580, "isBoss" in M && M.isBoss ? 0.72 : 0.48, 0.92);
          P.rotation.x = -Math.PI / 2, P.position.set(M.x, 0.056, M.y), this.aimGroup.add(P);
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
        a !== this.previewStepInst && a !== this.previewDestMesh && (this.overlayGroup.remove(a), xt(a));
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
      const a = Jt("target", 15851444, 0.36, 0.75);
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
          const c = [...this.activeTouches.values()], d = Bc([l[0], l[1]], [c[0], c[1]]);
          this.pinchPanning ? this.rig.panBy(d.dx, d.dy) : (this.pinchDrift.x += d.dx, this.pinchDrift.y += d.dy, Math.hypot(this.pinchDrift.x, this.pinchDrift.y) > 14 && (this.pinchPanning = !0, this.rig.panBy(this.pinchDrift.x, this.pinchDrift.y))), d.zoomFactor !== 1 && this.rig.zoomTimes(d.zoomFactor), this.pinchTwisting ? this.rig.targetYaw += d.rotation : (this.pinchTwist += d.rotation, Math.abs(this.pinchTwist) > Fp && (this.pinchTwisting = !0, this.rig.targetYaw += this.pinchTwist)), this.wasPinching = !0, this.dragMoved = !0;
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
    const n = this.engine.getFloor(), r = Math.round(a.x), l = Math.round(a.z), c = r < 0 || l < 0 || r >= n.width || l >= n.height ? null : { x: r, y: l };
    if (this.targeting) {
      const u = this.snapAim(t, e, c);
      if (u) return u;
    }
    const d = Ep(n, o.origin, o.direction, this.engine.getVisibleEnemies(), this.wallCoords, this.wallScales);
    return d || c;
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
    if (!Ec(this.engine.getFloor(), t)) return;
    const e = this.blastWait(t);
    if (e > 0) {
      this.queueImpact(e + 0.01, void 0, () => this.applySimEvent(t));
      return;
    }
    switch (t.type) {
      case "floor_changed":
        this.clearKegRolls(), this.pendingImpacts.clear(), this.staggerQueue.length = 0, this.clearGroup(this.fxGroup), this.projectiles.length = this.slashes.length = this.transientFx.length = 0, this.floorSplats.clear(), this.projectilePool.clear(), this.lightPool.clear();
        for (const s of this.dyingActors)
          this.actorsGroup.remove(s.root), xt(s.root);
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
        const s = (t.source || "").toLowerCase(), o = s.includes("bleed"), a = s.includes("poison") || s.includes("toxic") || s.includes("corros") || s.includes("caustic") || s.includes("acid"), n = s.includes("burn") || s.includes("fire") || s.includes("lava");
        if (o || a || n || s.includes("trap") || s.includes("fall") || s.includes("starv")) {
          const l = t.targetId === this.engine.state.hero.id || t.targetId === "hero" ? this.heroVisual : this.enemyVisuals.get(t.targetId) ?? this.allyVisuals.get(t.targetId);
          l && (l.hitFlash = 0.85), o ? (this.addFloater(`-${t.amount}`, "#ef4444", t.x, 1.05, t.y, 0.9, "bleed"), it(this.pool, "bleed", { x: t.x, z: t.y }), (t.targetId === this.engine.state.hero.id || t.targetId === "hero") && this.triggerImpact(0.22, 0)) : a ? (this.addFloater(`-${t.amount}`, "#a3e635", t.x, 1.02, t.y, 0.9, "poison"), it(this.pool, "poison", { x: t.x, z: t.y, intensity: 0.65 })) : n ? (this.addFloater(`-${t.amount}`, "#fb923c", t.x, 1.02, t.y, 0.9, "burn"), it(this.pool, "fire", { x: t.x, z: t.y, intensity: 0.6 })) : (this.addFloater(`-${t.amount}`, "#f87171", t.x, 1, t.y, 1, "hurt"), this.spawnBurst(t.x, 0.45, t.y, 15680580, 6));
        }
        break;
      }
      case "heal":
        this.addFloater(`+${t.amount}`, "#86efac", t.x, 1, t.y, t.amount >= 3 ? 1 : 0.8, "heal"), it(this.pool, "holy", { x: t.x, z: t.y, intensity: t.amount >= 3 ? 0.9 : 0.25 });
        break;
      case "death": {
        const s = this.impactDueFor(t.actorId);
        s > 0 ? this.queueImpact(s + 0.01, void 0, () => this.showDeath(t)) : this.showDeath(t);
        break;
      }
      case "projectile": {
        const s = Math.hypot(t.toX - t.fromX, t.toY - t.fromY), o = Ai(ws(s, t.style), this.animSpeed, this.reduceMotion);
        if (o === 0) break;
        const a = this.engine.state.hero;
        let n = 0;
        const r = t.actorId ? this.visualFor(t.actorId) : t.fromX === a.x && t.fromY === a.y ? this.heroVisual : void 0;
        if (r && (t.toX !== t.fromX || t.toY !== t.fromY)) {
          const b = t.toX - t.fromX, P = t.toY - t.fromY, w = Math.hypot(b, P) || 1, C = r !== this.heroVisual && !this.allyVisuals.has(t.actorId ?? ""), R = t.style === "arrow" ? "draw" : C ? no(r.kind ?? "", !0) : "flick", E = Wt[R].duration / this.animSpeed;
          R === "draw" && (n = Wt.draw.impactAt * E), r.lunge.t <= 0 && !this.reduceMotion && (r.lunge = { dx: b / w * Wt[R].reach, dz: P / w * Wt[R].reach, t: 1, style: R, speed: 1 / E }, r.missed = !1), r.aim = { yaw: Math.atan2(b, P), hold: Math.max(r.aim?.hold ?? 0, E + 0.12) };
        }
        const l = new h.Color(t.color).getHex(), c = this.projectilePool.acquire(l, t.style, Lr()), d = t.style && t.style !== "arrow" && t.style !== "bolt";
        if (!c.getObjectByName("flightRibbon")) {
          if (t.style === "arrow" || t.style === "bolt") {
            const b = this.engine.state.hero.equipment.weapon?.enchant, P = Co(b, !1, !1), w = _o(P);
            w.name = "flightRibbon", c.add(w);
          } else if (d) {
            const b = t.style === "shadow" || t.style === "corruption" ? 11032055 : l, P = _o(b, 0.58, 0.095, 0.48);
            P.name = "flightRibbon", c.add(P);
          }
        }
        const u = this.getProjectileOrigin(r, t.fromX, t.fromY, t.toX, t.toY), f = new h.Vector3(t.toX, 0.4, t.toY);
        c.position.copy(u), c.lookAt(f), this.fxGroup.add(c);
        const g = t.style === "shadow" || t.style === "corruption" ? 8141549 : l, p = d ? this.floorGlow(u.x, u.z, g, 0.65, 0.52) : void 0, M = d && this.combatFlashes ? this.lightPool.spawn(u.x, u.y + 0.15, u.z, g, 1.35, 3.2, o + 0.12) : null;
        this.projectiles.push({
          mesh: c,
          from: u,
          to: f,
          t: -n / o,
          duration: o,
          color: l,
          trailAccum: 0,
          style: t.style,
          glow: p,
          light: M
        }), c.visible = n === 0, this.lastShot = { x: t.toX, y: t.toY, at: performance.now(), lands: n + o };
        break;
      }
      case "zap_fx": {
        const s = new h.Color(t.color).getHex(), o = this.getProjectileOrigin(this.heroVisual, t.fromX, t.fromY, t.toX, t.toY), a = new h.Vector3(t.toX, 0.4, t.toY), n = Math.hypot(t.toX - t.fromX, t.toY - t.fromY), r = t.wandKind === "wand_fireblast" ? "fire" : t.wandKind === "wand_frost" ? "frost" : t.wandKind === "wand_lightning" ? "lightning" : t.wandKind === "wand_corruption" || t.wandKind === "wand_hush" ? "shadow" : "arcane", l = Ai(ws(n, r), this.animSpeed, this.reduceMotion);
        if (t.wandKind === "wand_fireblast") {
          const c = Math.max(1, o.distanceTo(a)), d = new h.Mesh(
            new h.ConeGeometry(0.75, c, 10, 1, !0),
            new h.MeshBasicMaterial({ color: 16347926, transparent: !0, opacity: 0.55, side: h.DoubleSide, forceSinglePass: !0, depthWrite: !1, blending: h.AdditiveBlending })
          );
          d.position.copy(o).lerp(a, 0.5), d.lookAt(a), d.rotateX(-Math.PI / 2), d.userData.effectPath = [t.fromX, t.fromY, t.toX, t.toY], this.fxGroup.add(d), this.transientFx.push({ mesh: d, age: 0, life: 0.36, kind: "cone" }), this.queueImpact(l, void 0, () => {
            ct(this.engine.getFloor(), t.toX, t.toY) && (it(this.pool, "fire", { x: t.toX, z: t.toY, intensity: 1.35 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.65, t.toY, 16347926, 1.8, 3.8, 0.45));
          });
        } else if (t.wandKind === "wand_frost")
          this.queueImpact(l, void 0, () => {
            if (!ct(this.engine.getFloor(), t.toX, t.toY)) return;
            const c = new h.Mesh(
              new h.CircleGeometry(0.9, 12),
              new h.MeshBasicMaterial({ color: 12248829, transparent: !0, opacity: 0.6, depthWrite: !1 })
            );
            c.rotation.x = -Math.PI / 2, c.position.set(t.toX, 0.045, t.toY), this.fxGroup.add(c), this.transientFx.push({ mesh: c, age: 0, life: 1.2, kind: "patch" }), it(this.pool, "frost", { x: t.toX, z: t.toY, intensity: 1.6 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.55, t.toY, 3718648, 1.5, 3.4, 0.35);
          });
        else if (t.wandKind === "wand_corruption")
          this.queueImpact(l, void 0, () => {
            ct(this.engine.getFloor(), t.toX, t.toY) && (it(this.pool, "shadow", { x: t.toX, z: t.toY, intensity: 1.6 }), this.spawnShockwaveRing(t.toX, t.toY, 11032055, 0.38), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 11032055, 1.4, 3.2, 0.35));
          });
        else if (t.wandKind === "wand_blast_wave")
          this.queueImpact(l, void 0, () => {
            ct(this.engine.getFloor(), t.toX, t.toY) && (this.spawnShockwaveRing(t.toX, t.toY, 14870768, 0.42), this.spawnBurst(t.toX, 0.35, t.toY, 13358561, 14), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 14870768, 1.6, 3.5, 0.28));
          });
        else if (t.wandKind === "wand_tides" || t.wandKind === "wand_dawn" || t.wandKind === "wand_hush") {
          const c = t.wandKind;
          this.queueImpact(l, void 0, () => {
            ct(this.engine.getFloor(), t.toX, t.toY) && (it(this.pool, c === "wand_dawn" ? "holy" : c === "wand_tides" ? "frost" : "arcane", { x: t.toX, z: t.toY, color: s, intensity: c === "wand_hush" ? 0.7 : 1.3 }), (c === "wand_tides" || c === "wand_dawn") && this.spawnShockwaveRing(t.toX, t.toY, s, c === "wand_dawn" ? 1.1 : 0.7), c === "wand_dawn" && this.combatFlashes && this.lightPool.spawn(t.toX, 0.8, t.toY, s, 2, 4.5, 0.5));
          });
        } else if (t.wandKind === "wand_regrowth")
          this.queueImpact(l, void 0, () => {
            ct(this.engine.getFloor(), t.toX, t.toY) && (it(this.pool, "poison", { x: t.toX, z: t.toY, color: 2278750, intensity: 1.3 }), this.spawnBurst(t.toX, 0.45, t.toY, 12513892, 10));
          });
        else if (t.wandKind === "wand_warding")
          this.queueImpact(l, void 0, () => {
            ct(this.engine.getFloor(), t.toX, t.toY) && (this.spawnShockwaveRing(t.toX, t.toY, 3003583, 0.55), it(this.pool, "arcane", { x: t.toX, z: t.toY, color: 3003583, intensity: 1.3 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 3003583, 1.4, 3.2, 0.38));
          });
        else if (t.wandKind === "wand_disintegration") {
          const c = Math.max(0.5, o.distanceTo(a)), d = new h.Mesh(
            new h.CylinderGeometry(0.08, 0.08, c, 8),
            new h.MeshBasicMaterial({ color: 15235577, transparent: !0, opacity: 0.9, depthWrite: !1, blending: h.AdditiveBlending })
          );
          d.position.copy(o).lerp(a, 0.5), d.lookAt(a), d.rotateX(Math.PI / 2), d.userData.effectPath = [t.fromX, t.fromY, t.toX, t.toY], this.fxGroup.add(d), this.transientFx.push({ mesh: d, age: 0, life: 0.38, kind: "beam" }), this.queueImpact(l * 0.4, void 0, () => {
            ct(this.engine.getFloor(), t.toX, t.toY) && (this.spawnBurst(t.toX, 0.5, t.toY, 15235577, 14), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 15235577, 1.6, 3.5, 0.32));
          });
        } else
          this.queueImpact(l, void 0, () => {
            ct(this.engine.getFloor(), t.toX, t.toY) && (it(this.pool, t.wandKind === "tome" ? "holy" : "arcane", { x: t.toX, z: t.toY, color: s, intensity: 1.2 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, s, 1.4, 3.2, 0.32));
          });
        break;
      }
      case "lightning_arc": {
        const s = t.points, o = new h.Color(t.color).getHex();
        for (let a = 0; a < s.length - 1; a++) {
          const n = new h.Vector3(s[a].x, 0.55, s[a].y), r = new h.Vector3(s[a + 1].x, 0.55, s[a + 1].y), l = [n], c = 5;
          for (let w = 1; w < c; w++) {
            const C = n.clone().lerp(r, w / c);
            C.x += (Math.random() - 0.5) * 0.28, C.y += (Math.random() - 0.5) * 0.2, C.z += (Math.random() - 0.5) * 0.28, l.push(C);
          }
          l.push(r);
          const d = new h.BufferGeometry().setFromPoints(l), u = new h.LineBasicMaterial({ color: o, transparent: !0, opacity: 1 }), f = new h.Line(d, u);
          f.userData.effectPath = [s[a].x, s[a].y, s[a + 1].x, s[a + 1].y], this.fxGroup.add(f), this.transientFx.push({ mesh: f, age: 0, life: 0.36, kind: "beam" });
          const g = l[Math.floor(l.length / 2)], p = g.clone().add(new h.Vector3((Math.random() - 0.5) * 0.75, (Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.75)), M = g.clone().lerp(p, 0.5).add(new h.Vector3((Math.random() - 0.5) * 0.2, 0.08, (Math.random() - 0.5) * 0.2)), b = new h.BufferGeometry().setFromPoints([g, M, p]), P = new h.Line(b, new h.LineBasicMaterial({ color: 14742270, transparent: !0, opacity: 0.85 }));
          P.userData.effectPath = [s[a].x, s[a].y, s[a + 1].x, s[a + 1].y], this.fxGroup.add(P), this.transientFx.push({ mesh: P, age: 0, life: 0.24, kind: "beam" }), it(this.pool, "lightning", { x: s[a + 1].x, z: s[a + 1].y, intensity: 0.85 }), this.waterImpact(s[a + 1].x, s[a + 1].y, 0.6), this.combatFlashes && this.lightPool.spawn(s[a + 1].x, 0.75, s[a + 1].y, o, 1.7, 3.8, 0.22);
        }
        break;
      }
      case "enemy_alert": {
        const s = this.expectEnemy(t.enemyId);
        s && s.alertSprite && (s.alertSprite.material.map = Fr(t.state), s.alertSprite.material.needsUpdate = !0, s.alertSprite.visible = !0, s.alertKind = t.state, s.alertTimer = 1.6);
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
        const s = new h.Color(a0[t.theme].color).getHex();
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
        const s = Fl(t.kind);
        this.fxGroup.add(s), this.kegRolls.push({ ...Gl(t, this.animSpeed), mesh: s, key: `barrel:${t.toX},${t.toY}` }), Do(s, this.kegRolls[this.kegRolls.length - 1]);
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
        this.glowPulse(s, 1.08, o, 16757575, 1.1), it(this.pool, "sconceSparks", { x: s, z: o });
        break;
      }
      case "door_toggled":
        this.doorSwingAnims.set(`${t.x},${t.y}`, { age: 0, duration: 0.3 / Math.min(2.5, this.animSpeed), opening: !!t.open }), this.dustPuff(t.x, t.y, 5), it(this.pool, "doorDust", { x: t.x, z: t.y });
        break;
      case "door_battered":
        this.dustPuff(t.x, t.y, t.broken ? 9 : 5), this.spawnBurst(t.x, 0.6, t.y, 9132587, t.broken ? 20 : 6);
        break;
      case "region_fx":
        t.kind === "gate_down" ? (this.reduceMotion || this.gateFalls.set(`${t.x},${t.y}`, 0), this.dustPuff(t.x, t.y, 9), this.spawnBurst(t.x, 0.1, t.y, 16498468, 8)) : t.kind === "gate_up" ? this.dustPuff(t.x, t.y, 5) : t.kind === "gate_broken" ? (this.dustPuff(t.x, t.y, 12), this.spawnBurst(t.x, 0.6, t.y, 9741240, 22)) : t.kind === "crystal" ? this.spawnBurst(t.x, 0.5, t.y, 10873087, this.reduceMotion ? 3 : 8) : t.kind === "watcher" ? (this.spawnShockwaveRing(t.x, t.y, 16106577, 0.7), this.spawnBurst(t.x, 1.1, t.y, 16106577, 10)) : t.kind === "vent" ? this.spawnBurst(t.x, 0.3, t.y, 16747069, this.reduceMotion ? 3 : 9) : t.kind === "sweep" && !this.reduceMotion && it(this.pool, "water", { x: t.x, y: Xt, z: t.y, dx: 0, dz: 0, color: 12902107, intensity: 0.5, scale: 0.55 });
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
        t.gold && this.addFloater(`+${t.gold}`, "#f3cf74", t.x, 0.9, t.y, t.hoard ? 1.25 : 0.85), t.hoard && (this.spawnShockwaveRing(t.x, t.y, 15978356, 0.6), it(this.pool, "pickupGlint", { x: t.x, z: t.y, color: 16771496, intensity: 2 }));
        const o = t.rarity ?? 0, a = [15129803, 6280074, 6990335, 12946687, 16105546, 16743001][Math.min(5, o)], n = s ? 15978356 : a;
        it(this.pool, "pickupGlint", { x: t.x, z: t.y, color: n, intensity: s ? 1.2 : 0.8 + Math.max(0, o - 1) * 0.3 }), this.glowPulse(t.x, 0.3, t.y, n, 0.35 + Math.max(0, o - 1) * 0.12), o >= 2 && !s && (o >= 4 && this.spawnShockwaveRing(t.x, t.y, n, 0.5), this.addFloater(["", "", "Rare!", "Epic!", "Legendary!", "Mythic!"][o], `#${n.toString(16).padStart(6, "0")}`, t.x, 1.1, t.y, o >= 4 ? 1.1 : 0.9));
        break;
      }
      case "trap_triggered": {
        const o = { poison_dart: 8037194, fire: 15764028, alarm: 15123306, chilling: 10473702, toxic_vent: 7049018, gripping: 9141082 }[t.kind] ?? 13358561;
        this.spawnShockwaveRing(t.x, t.y, o, 0.35), this.dustPuff(t.x, t.y, 6), t.kind === "fire" ? it(this.pool, "trapFlames", { x: t.x, z: t.y, color: o }) : t.kind === "toxic_vent" ? it(this.pool, "trapFumes", { x: t.x, z: t.y, color: o }) : t.kind === "chilling" ? it(this.pool, "trapChill", { x: t.x, z: t.y, color: o }) : t.kind === "alarm" ? this.glowPulse(t.x, 0.6, t.y, o, 0.7) : it(this.pool, "trapSparks", { x: t.x, z: t.y, color: o }), this.triggerImpact(0.18, 0);
        break;
      }
      case "status_applied": {
        const s = N0(t.kind);
        if (!s) break;
        if (!this.floaters.some((a) => a.text === s.text && a.age < 0.6 && Math.abs(a.worldX - t.x) < 0.5 && Math.abs(a.worldZ - t.y) < 0.5) && (this.addFloater(s.text, s.color, t.x, 1.25, t.y, 0.72), !this.reduceMotion)) {
          const a = new h.Color(s.color).getHex(), n = this.particleQuality === "low" ? 0.35 : 0.7;
          t.kind === "burning" ? it(this.pool, "fire", { x: t.x, z: t.y, intensity: n }) : t.kind === "poison" || t.kind === "corrosion" ? it(this.pool, "poison", { x: t.x, z: t.y, intensity: n }) : t.kind === "paralysis" ? it(this.pool, "lightning", { x: t.x, z: t.y, intensity: n }) : t.kind === "slow" ? it(this.pool, "frost", { x: t.x, z: t.y, intensity: n }) : t.kind === "shielding" || t.kind === "magic_immunity" ? it(this.pool, "arcane", { x: t.x, z: t.y, intensity: n }) : t.kind === "invisibility" || t.kind === "terror" || t.kind === "blindness" ? it(this.pool, "shadow", { x: t.x, z: t.y, intensity: n }) : t.kind === "healing" ? it(this.pool, "holy", { x: t.x, z: t.y, intensity: n }) : t.kind === "bleeding" ? it(this.pool, "bleed", { x: t.x, z: t.y, y: -0.1, color: 10369076, intensity: this.particleQuality === "low" ? 0.5 : 0.85, scale: 0.7 }) : it(this.pool, "statusWisps", { x: t.x, z: t.y, color: a, intensity: this.particleQuality === "low" ? 0.5 : 1 });
        }
        break;
      }
      case "boss_attack": {
        const s = this.enemyVisuals.get(t.enemyId);
        s && t.pose && (s.release = { pose: t.pose, result: t.result, u: 0 }), t.result === "broken" ? (this.addFloater("Broken!", "#facc15", t.x, 1.5, t.y), this.spawnShockwaveRing(t.x, t.y, 16639626, 0.5), this.triggerImpact(0.6, 0.06)) : (t.pose === "slam" || t.pose === "swell" || t.pose === "charge") && (this.spawnShockwaveRing(t.x, t.y, 14078929, 0.7), this.triggerImpact(0.7, 0.06));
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
        this.syncEntities(!1), this.justArrived || this.sameView() ? this.tilesDue || (this.tilesDue = this.showFirst = !0) : this.updateTileVisibility();
        break;
    }
  }
  /** Seconds this event must wait for the rolling keg that causes it: the bang, and what it does to whoever stands there. */
  blastWait(t) {
    if (t.type !== "explosion" && t.type !== "damage" && t.type !== "death" && t.type !== "status_applied") return 0;
    let e = 0;
    for (const s of this.kegRolls)
      s.blasts.some((o) => n0(o.x, o.y, t.x, t.y) <= 1) && (e = Math.max(e, s.duration - s.age), t.type === "explosion" && s.blasts.push({ x: t.x, y: t.y }));
    return e;
  }
  tickKegRolls(t) {
    this.kegRolls.length && (this.shadowDirty = !0, this.kegRolls = this.kegRolls.filter((e) => {
      e.age += t;
      const s = this.propMap.get(e.key)?.obj, o = e.age >= e.duration;
      return s && (s.visible = o), o ? (this.fxGroup.remove(e.mesh), xt(e.mesh), !1) : (Do(e.mesh, e), !0);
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
      const c = this.lastShot, d = a - c.at < 40 && Math.abs(c.x - t.x) < 0.5 && Math.abs(c.y - t.y) < 0.5;
      return { start: 0, from: 0, swingDelay: o.swingDelay, impactDelay: d ? c.lands : o.impactDelay };
    }
    const n = this.attackSequence.slotFor(t, a, this.animSpeed, this.reduceMotion || this.animSpeed > 2.5), r = n.again && n.delay > 0 ? Wt[e].impactAt * 0.72 : 0, l = r * Wt[e].duration / this.animSpeed;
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
      return U0(oo(a).family, e, n);
    }
    const s = this.enemyVisuals.get(t)?.kind ?? this.engine.getFloor().enemies.find((o) => o.id === t)?.kind ?? "";
    return no(s, e);
  }
  /**
   * How an attack event will be shown (move, timing, what was struck), so the sound layer can voice the same swing
   * at the same strike frame. Read-only; safe to call before or after the renderer handles the event.
   */
  describeAttack(t) {
    const e = this.visualFor(t.attackerId), s = this.visualFor(t.defenderId), o = this.tileOf(t.attackerId, e), a = this.tileOf(t.defenderId, s) ?? { x: t.x, z: t.y }, n = o ? Math.hypot(a.x - o.x, a.z - o.z) : 1, r = n > 1.6, l = this.moveFor(t.attackerId, r), c = this.isHeroId(t.defenderId), d = Po(t, { move: l, ranged: r, speed: this.animSpeed, reducedMotion: this.reduceMotion, defenderIsHero: c, shielded: !1, projectileDuration: ws(n) }), u = this.attackTiming(t, l, r, d), f = !this.isHeroId(t.attackerId), g = t.attackerId === "hero" || t.attackerId === this.engine.state.hero.id, p = f ? null : g ? this.engine.state.hero.equipment.weapon ?? null : this.allyWeapons.get(t.attackerId) ?? null, M = f ? l === "bite" ? "natural" : l === "cast" ? "wand" : l === "draw" ? "bow" : l === "thrust" ? "spear" : l === "smash" ? "hammer" : "sword" : yl(p?.templateId), b = c ? void 0 : this.engine.getFloor().enemies.find((R) => R.id === t.defenderId), P = c ? t.defenderId === "hero" || t.defenderId === this.engine.state.hero.id ? this.engine.state.hero.hp : 1 : b?.hp ?? 1, w = t.hit && t.damage > 0 && P <= 0, C = p ? r0(l0(p)) : 0;
    return {
      move: l,
      ranged: r,
      impactDelay: u.impactDelay,
      swingDelay: u.swingDelay,
      defenderMaterial: c ? "flesh" : fs(s?.kind ?? b?.kind ?? ""),
      defenderIsHero: c,
      attackerIsEnemy: f,
      attackerKind: f ? e?.kind ?? "" : "",
      weaponCategory: M,
      upgradeLevel: p?.level ?? 0,
      rarityRank: C,
      isLegendary: C >= 4,
      enchant: p?.enchant,
      distance: n,
      killingBlow: w,
      defenderKind: c ? void 0 : s?.kind ?? b?.kind
    };
  }
  /**
   * One authoritative attack, shown as a move: the attacker turns to the target, winds up, strikes and recovers; the
   * outcome the server/engine decided (hit, crit, block, miss, dodge) appears at the strike frame, never before.
   * Presentation only: nothing here waits on or feeds back into the game.
   */
  showAttack(t) {
    const e = this.visualFor(t.attackerId), s = this.tileOf(t.attackerId, e), o = s && ct(this.engine.getFloor(), s.x, s.z) ? e : void 0, a = this.visualFor(t.defenderId), n = t.defenderId === "hero" || t.defenderId === this.engine.state.hero.id, r = this.isHeroId(t.defenderId), l = s, c = this.tileOf(t.defenderId, a) ?? { x: t.x, z: t.y };
    let d = 0, u = 0, f = 1;
    if (l) {
      const R = c.x - l.x, E = c.z - l.z;
      f = Math.hypot(R, E), f > 0.01 && (d = R / f, u = E / f);
    }
    const g = f > 1.6, p = this.moveFor(t.attackerId, g), M = Wt[p], b = n && this.engine.state.hero.shield > 0, P = Po(t, { move: p, ranged: g, speed: this.animSpeed, reducedMotion: this.reduceMotion, defenderIsHero: r, shielded: b, projectileDuration: ws(f) }), w = P.duration, C = this.attackTiming(t, p, g, P);
    if (o) {
      if (this.reduceMotion)
        this.holdStillPose(o, p);
      else {
        const R = () => {
          o.lunge = { dx: d * M.reach, dz: u * M.reach, t: 1 - C.from, style: p, speed: 1 / w }, o.missed = !t.hit, o.jarred = !1;
        };
        C.start > 0 ? this.queueImpact(C.start, t.attackerId, R) : R();
      }
      if (o.aim = { yaw: Math.atan2(d, u), hold: C.start + w + 0.12 }, !g && !this.reduceMotion) {
        const E = t.attackerId === "hero" || t.attackerId === this.engine.state.hero.id ? this.engine.state.hero.equipment.weapon?.enchant : this.allyWeapons.get(t.attackerId)?.enchant;
        this.queueImpact(C.swingDelay, t.attackerId, () => {
          ct(this.engine.getFloor(), Math.round(o.root.position.x), Math.round(o.root.position.z)) && this.spawnTrail(o, d, u, p, P.outcome, r, E);
        });
      }
      if (o !== this.heroVisual && !this.allyVisuals.has(t.attackerId) && n && t.hit && t.damage > 0) {
        const R = o.root.position.x, E = o.root.position.z;
        this.queueImpact(C.impactDelay, void 0, () => {
          ct(this.engine.getFloor(), Math.round(R), Math.round(E)) && this.spawnShockwaveRing(R, E, 12080172, 0.3);
        });
      }
    }
    this.queueImpact(C.impactDelay, t.defenderId, () => this.showImpact(t, o, a, d, u, p, P.outcome, g, n));
  }
  /** Reduced motion: a blow is one still picture of it instead of a lunge (#2749). */
  holdStillPose(t, e) {
    t.lunge = { dx: 0, dz: 0, t: 1, style: e, speed: Math.max(1, this.animSpeed) / H0 }, t.missed = !1, t.jarred = !1;
  }
  /** A kick: the leg goes out, and what it hits jolts as the boot lands. Where that sends it is throwFx. */
  showKick(t) {
    const e = this.visualFor(t.actorId), s = Math.hypot(t.dx, t.dy) || 1, o = t.dx / s, a = t.dy / s, { duration: n, impactAt: r, reach: l } = Wt.kick, c = n / Math.max(0.5, this.animSpeed);
    if (e && (this.reduceMotion ? this.holdStillPose(e, "kick") : e.lunge = { dx: o * l, dz: a * l, t: 1, style: "kick", speed: 1 / c }, e.missed = !1, e.jarred = !1, e.aim = { yaw: Math.atan2(o, a), hold: c + 0.12 }), !t.targetId) return;
    const d = this.visualFor(t.targetId);
    this.queueImpact(this.reduceMotion ? 0 : c * r, t.targetId, () => {
      d && (d.hitFlash = 0.7, !this.reduceMotion && (d.flinch = { dx: o * 0.1, dz: a * 0.1, t: 1, speed: 4, stagger: 1.2 }, this.dustPuff(d.root.position.x, d.root.position.z, 5)));
    });
  }
  /** Something kicked or shoved leaves the ground when the boot reaches it, and raises dust where it comes down. */
  throwFx(t, e, s, o) {
    const a = Math.max(0.5, this.animSpeed);
    j0(e, s, o, this.reduceMotion ? 0 : Wt.kick.duration * Wt.kick.impactAt);
    const n = ((e.thrown?.fly ?? 0) - (e.thrown?.age ?? 0)) / a;
    this.queueImpact(n, t, () => {
      !this.reduceMotion && ct(this.engine.getFloor(), s, o) && this.dustPuff(s, o, 7);
    });
  }
  showImpact(t, e, s, o, a, n, r, l, c) {
    if (!ct(this.engine.getFloor(), t.x, t.y)) return;
    const d = e ? this.tileOf(t.attackerId, e) : null;
    (!d || !ct(this.engine.getFloor(), d.x, d.z)) && (e = void 0, o = 0, a = 0), r !== "miss" && r !== "dodge" && this.waterImpact(t.x, t.y, r === "crit" ? 0.8 : r === "block" ? 0.35 : 0.5, o, a);
    const u = this.isHeroId(t.defenderId), g = t.attackerId === "hero" || t.attackerId === this.engine.state.hero.id ? this.engine.state.hero.equipment.weapon?.enchant : this.allyWeapons.get(t.attackerId)?.enchant, p = Cu(r), M = t.x - o * 0.28, b = t.y - a * 0.28;
    s && (!s.aim || s.aim.hold <= 0) && (s.aim = { yaw: Math.atan2(-o, -a), hold: 0.45 });
    const P = u ? "" : s?.kind ?? this.engine.getFloor().enemies.find((R) => R.id === t.defenderId)?.kind ?? "", w = u ? "flesh" : fs(P), C = c ? this.engine.state.hero.maxHp : this.engine.getFloor().enemies.find((R) => R.id === t.defenderId)?.maxHp ?? 0;
    if (s && !u && !this.reduceMotion) {
      const R = r === "dodge" ? "miss" : r === "parry" ? "block" : r;
      s.react = { kind: R, t: 1, side: (Math.round(t.x * 3 + t.y) + t.defenderId.length) % 2 ? 1 : -1 };
    }
    if (e && !l && r === "block" && (e.jarred = !0), r === "hit" || r === "crit") {
      if (s) {
        s.hitFlash = 1;
        const y = _u(t.damage, C, n, w, r === "crit"), _ = w === "stone" || w === "metal" ? 0.55 : 1;
        s.flinch = { dx: o * y, dz: a * y, t: 1, speed: r === "crit" ? 2.4 : 4.6, stagger: (r === "crit" ? 1.45 : 1) * _ }, s.lastHit = { x: o, z: a };
      }
      const R = ro(w), E = Math.round(R.count * (r === "crit" ? 1.6 : 1));
      if (this.combatParticles && R.shape === "spark") it(this.pool, "impactSparks", { x: M, z: b, dx: o, dz: a, color: R.color, intensity: E / 8 * this.combatParticleIntensity });
      else if (this.combatParticles && R.shape === "wisp") it(this.pool, "impactWisps", { x: t.x, z: t.y, color: R.color, intensity: E / 6 * this.combatParticleIntensity });
      else if (this.combatParticles && R.shape !== "spark" && R.shape !== "wisp") {
        const y = R.surface === "stone" ? "stoneImpact" : R.surface === "wood" ? "woodImpact" : R.surface === "crystal" ? "crystalImpact" : "impact";
        it(this.pool, y, { x: M, z: b, dx: o, dz: a, color: R.color, intensity: E / 8 * this.combatParticleIntensity });
      }
      if (this.combatParticles && !l && g) {
        const y = g === "blazing" ? "fire" : g === "chilling" ? "frost" : g === "shocking" ? "lightning" : g === "venomous" ? "poison" : g === "vampiric" ? "bleed" : g === "lucky" ? "holy" : null;
        y && it(this.pool, y, { x: M, z: b, dx: o, dz: a, intensity: 0.75 * this.combatParticleIntensity });
      }
      if ((R.shape === "blood" || R.shape === "splash") && this.spawnFloorSplat(t.x + o * 0.25, t.y + a * 0.25, R.shape === "splash" ? 4153130 : c ? 8001046 : 6231060), r === "crit") {
        this.combatParticles && it(this.pool, "critical", { x: M, y: 0.1, z: b, dx: o, dz: a, intensity: 0.55 * this.combatParticleIntensity }), this.spawnShockwaveRing(t.x, t.y, 16638023, 0.34), this.combatFlashes && this.lightPool.spawn(t.x, 0.65, t.y, 16638023, 1.5, 3.2, 0.24);
        const y = Bs({ hit: !0, crit: !0, damage: t.damage, maxHp: C, defenderIsHero: c, speed: this.animSpeed, reducedMotion: this.reduceMotion });
        this.triggerImpact(0.5, y);
      } else if (c) {
        const y = Bs({ hit: !0, crit: !1, damage: t.damage, maxHp: C, defenderIsHero: !0, speed: this.animSpeed, reducedMotion: this.reduceMotion });
        this.triggerImpact(0.3, y);
      } else if (t.surprise) {
        const y = Bs({ hit: !0, crit: !1, damage: t.damage, maxHp: C, surprise: !0, speed: this.animSpeed, reducedMotion: this.reduceMotion });
        this.triggerImpact(0.36, y);
      }
    } else if (r === "block")
      s && (s.blockT = 1, s.flinch = { dx: o * 0.06, dz: a * 0.06, t: 1, speed: 6 }), this.combatParticles && it(this.pool, "block", { x: M, y: 0.08, z: b, dx: -o, dz: -a, intensity: this.combatParticleIntensity }), this.combatFlashes && c && this.engine.state.hero.shield > 0 && (this.shieldFlare = 1);
    else {
      const R = (t.defenderId.length + Math.round(t.x * 3 + t.y)) % 2 ? 1 : -1;
      s && r === "dodge" ? s.dodge = { px: -a * R, pz: o * R, t: 1 } : s && p.defenderTilt === 0 && (s.dodge = { px: -a * R * 0.5, pz: o * R * 0.5, t: 1 }), this.combatParticles && this.dustPuff(t.x - a * R * 0.2, t.y + o * R * 0.2, 5 * this.combatParticleIntensity);
    }
    if (r === "dodge") this.addFloater("Dodged", "#9cc9e0", t.x, 0.95, t.y, 0.95, "miss");
    else if (r === "miss") this.addFloater("Miss", "#8f949c", t.x, 0.9, t.y, 0.85, "miss");
    else if (r === "block" && t.damage <= 0) this.addFloater(u ? "Blocked" : "No harm", u ? "#9cc9e0" : "#a8a29e", t.x, 0.95, t.y, 0.9, "block");
    else {
      const R = c ? this.engine.state.hero.maxHp : this.engine.getFloor()?.enemies.find((T) => T.id === t.defenderId)?.maxHp ?? 0, E = R > 0 ? Math.min(1, t.damage / R) : 0, y = (t.crit ? 1.45 : t.surprise ? 1.3 : 1) * (1 + E * 0.6);
      if (t.graze) {
        this.addFloater(`Graze ${t.damage}`, u ? "#d39a8f" : "#c9c2b4", t.x, 0.92, t.y, 0.82);
        return;
      }
      const _ = t.crit ? `Crit ${t.damage}!` : t.surprise ? `${t.damage}!` : `${t.damage}`, I = n === "cast" || l && n === "flick", S = u ? "#f87171" : t.crit ? "#fde047" : I ? "#c4b5fd" : t.surprise ? "#facc15" : "#f5efe6", m = t.crit ? "crit" : u ? "hurt" : I ? "magic" : "hit";
      this.addFloater(_, S, t.x, 0.95, t.y, y, m);
    }
  }
  /** A restrained weapon trail per move: a flat sweep for swords, a vertical arc for smashes, a streak for stabs. */
  spawnTrail(t, e, s, o, a, n, r) {
    if (o === "draw" || o === "flick" || o === "cast") return;
    const l = a === "crit", c = Co(r, l, n), d = a === "miss" || a === "dodge" ? 0.28 : l ? 0.72 : 0.5, u = t.root.position.x, f = t.root.position.z;
    let g;
    if (o === "arc" || o === "lunge")
      g = fo(c), g.position.set(u + e * 0.44, 0.55, f + s * 0.44), g.rotation.z = -Math.atan2(s, e);
    else if (o === "smash")
      g = fo(c), g.rotation.order = "YXZ", g.rotation.set(0, Math.atan2(-s, e), 0), g.position.set(u + e * 0.18, 0.5, f + s * 0.18);
    else if (o === "bite") {
      g = new h.Mesh(
        new h.PlaneGeometry(0.42, 0.035),
        new h.MeshBasicMaterial({ color: c, transparent: !0, opacity: d, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0 })
      );
      for (const b of [-0.09, 0.09]) {
        const P = new h.Mesh(g.geometry.clone(), g.material.clone());
        P.position.set(0, b, 0), g.add(P);
      }
      g.rotation.order = "YXZ", g.rotation.set(-Math.PI / 2 + 0.5, Math.atan2(e, s) + Math.PI / 2, 0), g.position.set(u + e * 0.62, 0.42, f + s * 0.62);
    } else
      g = new h.Mesh(
        new h.PlaneGeometry(0.62, 0.05),
        new h.MeshBasicMaterial({ color: c, transparent: !0, opacity: d, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0 })
      ), g.rotation.order = "YXZ", g.rotation.set(-Math.PI / 2, Math.atan2(e, s) + Math.PI / 2, 0), g.position.set(u + e * 0.6, 0.55, f + s * 0.6);
    g.material.opacity = d, this.fxGroup.add(g);
    const p = g.rotation.z, M = o === "arc" || o === "lunge" ? -0.65 : o === "smash" ? 0.35 : 0;
    this.slashes.push({ mesh: g, age: 0, duration: (o === "smash" ? 0.26 : 0.2) / Math.min(2.5, this.animSpeed), alpha: d, sweepBaseZ: p, sweepZ: M });
  }
  /** A death that matches the body: fall away from the killing blow, slump, crumble or fade. */
  showDeath(t) {
    if (!ct(this.engine.getFloor(), t.x, t.y)) return;
    if (this.waterImpact(t.x, t.y, t.isBoss ? 1.4 : 0.95), t.isHero) {
      this.combatParticles && it(this.pool, "heroDeath", { x: t.x, z: t.y, intensity: this.combatParticleIntensity }), this.triggerImpact(0.75, 0.075);
      return;
    }
    const e = this.enemyVisuals.get(t.actorId), s = e?.kind ?? this.engine.getFloor().enemies.find((l) => l.id === t.actorId)?.kind ?? "", o = X0(s), a = o.style, n = ro(fs(s));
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
      const l = Ju({ ...e, kind: s }, r, !!t.isBoss);
      this.dyingActors.push({ root: e.root, fall: l, age: 0, duration: l.duration / Math.min(2.5, this.animSpeed), dust: a !== "dissolve" });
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
    this.endGesture(o), s?.toX !== void 0 && s.toY !== void 0 && (s.toX !== s.x || s.toY !== s.y) && (o.aim = { yaw: Math.atan2(s.toX - s.x, s.toY - s.y), hold: Ei[e] });
    const a = Ru(e, s?.color);
    a && o.body.add(a), o.gesture = { kind: e, t: 0, prop: a ?? void 0 };
  }
  endGesture(t) {
    t.gesture?.prop?.removeFromParent(), t.gesture = void 0;
  }
  /** One end of a teleport, kept inside its own tile. */
  jumpFx(t, e, s) {
    ct(this.engine.getFloor(), t, e) && (s && (this.onWater(t, e) ? this.waterImpact(t, e, 0.8) : this.ripple(t, e, 0.42, 0.05)), it(this.pool, "arcane", { x: t, z: e, intensity: s ? 0.9 : 0.45, scale: s ? 0.7 : 0.45 }));
  }
  addFloater(t, e, s, o, a, n = 1, r = "info") {
    const l = this.floaters.filter((g) => g.age < 0.5 && Math.abs(g.worldX - s) < 0.5 && Math.abs(g.worldZ - a) < 0.5), c = l.length, d = t.length > 4 || l.some((g) => g.text.length > 4), u = c === 0 || d ? 0 : (c % 2 ? 1 : -1) * Math.ceil(c / 2) * 18, f = d ? Math.min(c, 4) * 22 : 0;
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
    const e = rt.MOODS[this.mood];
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
      t.remove(e), xt(e);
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
    const e = ic(t, this.engine.state);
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
    const o = Gs[t.region];
    this.builtRegion !== t.region && (this.textures.dispose(), this.staticFloorGeos?.dispose(), this.staticFloorGeos = null, this.textures = No(t.region), this.builtRegion = t.region);
    const a = t.depth >= 18 ? Math.min(1, (t.depth - 17) / 8) : 0, n = new h.Color(o.bgHex), r = new h.Color(o.fogHex);
    if (a > 0) {
      const m = new h.Color(2494476);
      n.lerp(m, a * 0.35), r.lerp(m, a * 0.4);
    }
    this.scene.background = n, this.scene.fog = new h.Fog(r.getHex(), 38, 62), this.hemiLight.color.setHex(o.ambientSky), this.hemiLight.groundColor.setHex(o.ambientGround), a > 0 && this.hemiLight.groundColor.lerp(new h.Color(5382676), a * 0.35), this.dirLight.color.setHex(o.dirHex), this.rimLight.color.setHex(Ri[t.region].rim), this.stain = zh(t), this.clearGroup(this.worldGroup), this.torchLights = [], this.wallTorches = null, this.wallCoords = [], this.floorCoords = [], this.waterCoords = [], this.wadingPropCoords = [], this.inPool = new Uint8Array(t.tiles.length), this.waterDepthSeen = new Float32Array(0), this.waterTileMemory = new Uint8Array(t.tiles.length), this.visualTopology = new Uint8Array(t.tiles.length), this.visualTileTypes = new Uint8Array(t.tiles.length);
    const l = s ?? (this.soloTerrainMemory && this.visualViewerId === this.engine.state.hero.id ? this.terrainMemory.get(t.depth) : void 0), c = l && l.seed === t.seed && l.width === t.width && l.height === t.height ? l : void 0;
    if (c)
      for (let m = 0; m < t.tiles.length; m++) {
        const T = t.tiles[m].explored ? c.types[m] : 0;
        if (!T) continue;
        const k = T - 1;
        this.visualTileTypes[m] = T, this.visualTopology[m] = Mn(k) ? 3 : Ys(k) ? 2 : 1, this.waterTileMemory[m] = k === z.Water ? 2 : 1;
      }
    this.lavaCoords = [], this.glowFeatureCoords = [], this.builtTerrainMask = new Uint8Array(t.tiles.length);
    for (let m = 0; m < t.height; m++)
      for (let T = 0; T < t.width; T++) {
        const k = m * t.width + T, A = t.tiles[k].type;
        (A === z.Crystal || A === z.PylonActive || A === z.PylonInactive) && this.glowFeatureCoords.push({ x: T, y: m, idx: k });
        const D = Je(A) | Je((this.visualTileTypes[k] || 0) - 1);
        if (this.builtTerrainMask[k] = D, D & 1) {
          const G = (T * 2654435761 ^ m * 40503 ^ t.depth * 97) >>> 0;
          this.wallCoords.push({ x: T, y: m, idx: k, h: 1.12 * (0.965 + (G >>> 3) % 9 * 9e-3), tint: 0.9 + (G >>> 7) % 8 * 0.018, crumb: !1, cw: 1.05, cd: 1.05, cox: 0, coz: 0 });
        }
        D & 2 ? this.waterCoords.push({ x: T, y: m, idx: k }) : Xo((G, O) => t.tiles[O * t.width + G]?.type ?? -1, T, m) && this.wadingPropCoords.push({ x: T, y: m, idx: k }), D & 4 && this.lavaCoords.push({ x: T, y: m, idx: k }), D & 8 && this.floorCoords.push({ x: T, y: m, idx: k });
      }
    this.wallScales = new Float32Array(this.wallCoords.length).fill(1), this.wallCutawayKey = "", this.wallCutawaySettled = !1, this.ambientMotes.length > 0 && (this.emberHex = o.torchHex);
    const d = Ri[t.region];
    this.memoryLift = d.memoryLift ?? 1, this.hemiLight.intensity = d.hemi ?? 0.92, this.hemiBase.sky.copy(this.hemiLight.color), this.hemiBase.ground.copy(this.hemiLight.groundColor), this.hemiBase.intensity = this.hemiLight.intensity;
    const f = (this.staticFloorGeos ?? (this.staticFloorGeos = Ee())).wall, g = new h.MeshStandardMaterial({
      map: this.textures.wall,
      normalMap: this.textures.wallNormal,
      normalScale: new h.Vector2(0.95, 0.95),
      roughnessMap: this.textures.wallRoughness,
      roughness: d.wallRough,
      metalness: d.wallMetal
    });
    this.veinMats = [], this.seamPulse = null, d.wallVeins && this.textures.veins && (this.seamPulse = Ka(g, this.textures.veins));
    const p = [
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
    this.wallInst = new bt(f, p, Math.max(1, this.wallCoords.length)), this.wallInst.castShadow = !0, this.wallInst.receiveShadow = !0, this.wallInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallInst), this.wallPillarCoords = [], this.wallNicheCoords = [];
    const M = (m, T) => {
      if (m < 0 || T < 0 || m >= t.width || T >= t.height) return !0;
      const k = t.tiles[T * t.width + m].type;
      return k === z.Wall || k === z.DoorSecret;
    }, b = (m, T) => {
      if (m < 0 || T < 0 || m >= t.width || T >= t.height) return !1;
      const k = t.tiles[T * t.width + m].type;
      return k === z.DoorClosed || k === z.DoorOpen || k === z.DoorLocked;
    }, P = (m, T) => {
      if (m < 0 || T < 0 || m >= t.width || T >= t.height) return !1;
      const k = t.tiles[T * t.width + m].type;
      return k !== z.Wall && k !== z.DoorSecret && k !== z.Void && k !== z.Chasm;
    };
    for (const m of this.wallCoords) {
      const { x: T, y: k, idx: A } = m, D = M(T, k - 1), G = M(T, k + 1), O = M(T + 1, k), U = M(T - 1, k), X = (D ? 1 : 0) + (G ? 1 : 0) + (O ? 1 : 0) + (U ? 1 : 0), F = b(T, k - 1) || b(T, k + 1) || b(T + 1, k) || b(T - 1, k), V = X === 2 && !(D && G || O && U), K = X <= 1, Y = X === 3;
      {
        const L = (Mt) => Mt ? 0.5 : 0.525, H = L(U), ot = L(O), et = L(D), pt = L(G);
        m.cw = H + ot, m.cd = et + pt, m.cox = (ot - H) / 2, m.coz = (pt - et) / 2;
      }
      {
        const L = (T * 19349663 ^ k * 83492791 ^ t.depth * 31) >>> 0;
        X === 2 && !V && !F && L % 9 === 0 && (m.crumb = !0, m.h = 1.12 * (0.8 + (L >>> 5) % 4 * 0.035)), [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([ot, et]) => {
          const pt = T + ot, Mt = k + et;
          return pt >= 0 && Mt >= 0 && pt < t.width && Mt < t.height && Ne(t.tiles[Mt * t.width + pt].type) === z.Water;
        }) && (m.tint *= 0.84);
      }
      const W = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].some(([L, H]) => P(T + L, k + H));
      (V || K || Y || F) && W ? this.wallPillarCoords.push({ x: T, y: k, wx: T, wz: k, idx: A, top: m.h }) : X === 2 && ((T * 73856093 ^ k * 19349663 ^ t.depth * 2654435761) >>> 0) % 7 === 0 && (O && U && P(T, k + 1) ? this.wallNicheCoords.push({ x: T, y: k, wx: T, wz: k + 0.48, idx: A, rotY: 0 }) : O && U && P(T, k - 1) ? this.wallNicheCoords.push({ x: T, y: k, wx: T, wz: k - 0.48, idx: A, rotY: Math.PI }) : D && G && P(T + 1, k) ? this.wallNicheCoords.push({ x: T, y: k, wx: T + 0.48, wz: k, idx: A, rotY: Math.PI / 2 }) : D && G && P(T - 1, k) && this.wallNicheCoords.push({ x: T, y: k, wx: T - 0.48, wz: k, idx: A, rotY: -Math.PI / 2 }));
    }
    const w = new h.MeshStandardMaterial({
      map: this.textures.wallTop,
      normalMap: this.textures.wallNormal,
      normalScale: new h.Vector2(0.55, 0.55),
      roughnessMap: this.textures.wallRoughness,
      color: d.capMetal > 0 ? d.capColor : 10134688,
      roughness: d.capMetal > 0 ? 0.5 : 0.95,
      metalness: d.capMetal
    });
    {
      const m = (this.staticFloorGeos ?? (this.staticFloorGeos = Ee())).wallCap, T = new h.MeshStandardMaterial({
        map: this.textures.wallTop,
        normalMap: this.textures.wallNormal,
        normalScale: new h.Vector2(0.7, 0.7),
        roughnessMap: this.textures.wallRoughness,
        color: d.capMetal > 0 ? d.capColor : 9410194,
        roughness: d.capMetal > 0 ? 0.5 : 0.98,
        metalness: d.capMetal
      });
      this.wallCapInst = new bt(m, T, Math.max(1, this.wallCoords.length)), this.wallCapInst.castShadow = !1, this.wallCapInst.receiveShadow = !0, this.wallCapInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallCapInst);
    }
    if (this.wallPillarCoords.length > 0) {
      const m = this.staticFloorGeos ?? (this.staticFloorGeos = Ee());
      this.wallPillarInst = new bt(m.pillar, w, this.wallPillarCoords.length), this.wallPillarInst.castShadow = !0, this.wallPillarInst.receiveShadow = !0, this.wallPillarInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallPillarInst), this.wallPillarCapInst = new bt(m.pillarCap, w, this.wallPillarCoords.length), this.wallPillarCapInst.castShadow = !1, this.wallPillarCapInst.receiveShadow = !0, this.wallPillarCapInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallPillarCapInst);
    } else
      this.wallPillarInst = null, this.wallPillarCapInst = null;
    if (this.wallNicheCoords.length > 0) {
      const m = (this.staticFloorGeos ?? (this.staticFloorGeos = Ee())).niche, T = new h.MeshStandardMaterial({ vertexColors: !0, roughness: 0.94, metalness: 0.03 });
      this.wallNicheInst = new bt(m, T, this.wallNicheCoords.length), this.wallNicheInst.receiveShadow = !0, this.wallNicheInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallNicheInst);
    } else
      this.wallNicheInst = null;
    const C = (this.staticFloorGeos ?? (this.staticFloorGeos = Ee())).beveledFloor, R = this.textures.floorVariants.length;
    this.floorBuckets = Array.from({ length: R }, () => []);
    for (const m of this.floorCoords) {
      const T = (m.x * 73856093 ^ m.y * 19349663 ^ t.depth * 83492791) >>> 0, k = T % R, A = (T >>> 4 & 3) * (Math.PI / 2), D = 0.93 + (T >>> 8 & 15) / 15 * 0.14;
      this.floorBuckets[k].push({ ...m, rot: A, tint: D });
    }
    this.floorInsts = [], this.tileLight?.texture.dispose(), this.wallOcclusion?.texture.dispose(), this.wallOcclusion = Cc(t.width, t.height), this.wallOcclusionUniforms.uWallOcclusion.value = this.wallOcclusion.texture, this.tileLight = Rh(t.width, t.height), this.vision?.texture.dispose(), this.vision = uc(t.width, t.height), this.visionInstant = !0, this.lightOcclusion.setVision(this.vision.texture, mc(this.memoryLift), this.scene.background instanceof h.Color ? this.scene.background : void 0), this.tileLightUniforms.uTileLight.value = this.tileLight.texture, this.tileLightUniforms.uTileSize.value.set(t.width, t.height);
    for (let m = 0; m < R; m++) {
      const T = this.floorBuckets[m];
      if (T.length === 0) continue;
      const k = new h.MeshStandardMaterial({
        map: this.textures.floorVariants[m],
        normalMap: this.textures.floorNormalVariants[this.textureDetail === "detailed" ? m : 0],
        normalScale: new h.Vector2(0.75, 0.75),
        roughnessMap: this.textures.floorRoughnessVariants[this.textureDetail === "detailed" ? m : 0],
        roughness: d.floorRough,
        metalness: Math.min(0.1, d.floorMetal),
        // only some flagstones carry the glowing veins, so a whole floor doesn't read as one repeated texture
        ...d.floorVeins && this.textures.veins && m % 3 === 0 ? { emissiveMap: this.textures.veins, emissive: new h.Color(16777215), emissiveIntensity: 0.75 } : {}
      });
      d.floorVeins && this.textures.veins && m % 3 === 0 && this.veinMats.push(k), Ks(k, this.tileLightUniforms, this.wallOcclusionUniforms), this.waterCoords.length > 0 && Xh(k, this.waterUniforms);
      const A = new bt(C, k, T.length);
      A.receiveShadow = !0, A.userData.variantIdx = m, this.worldGroup.add(A), this.floorInsts.push(A);
    }
    this.waterDepthSeen = new Float32Array(this.waterCoords.length);
    const E = new Map(c?.depths ?? []);
    for (let m = 0; m < this.waterCoords.length; m++) this.waterDepthSeen[m] = E.get(this.waterCoords[m].idx) ?? 0;
    if (this.waterField?.texture.dispose(), this.waterField = null, this.waterUniforms.uWaterField.value = null, this.waterRings.clear(), this.bankCoords = [], this.bankInst = null, this.waterInst = null, this.waterCoords.length > 0) {
      this.waterField = Oh(t.width, t.height), this.waterUniforms.uWaterField.value = this.waterField.texture, this.waterUniforms.uWaterSize.value.set(t.width, t.height), this.waterUniforms.uWaterNormal.value = this.textures.waterNormal, this.waterUniforms.uWaterBed.value = this.textures.floorVariants[1] ?? this.textures.floorVariants[0] ?? null;
      const m = (this.staticFloorGeos ?? (this.staticFloorGeos = Ee())).water;
      this.waterInst = new bt(m, Yo(this.waterUniforms, this.tileLightUniforms, this.wallOcclusionUniforms), this.waterCoords.length + this.wadingPropCoords.length), this.waterInst.receiveShadow = !0, this.worldGroup.add(this.waterInst);
      for (const { x: T, y: k, idx: A } of [...this.waterCoords, ...this.wadingPropCoords])
        for (const [D, G] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
          const O = T + D, U = k + G;
          O < 0 || U < 0 || O >= t.width || U >= t.height || (this.tmpObj.position.set(T + D * 0.5, 0, k + G * 0.5), this.tmpObj.rotation.set(0, Math.atan2(-D, -G), 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.bankCoords.push({ idx: A, neighbour: U * t.width + O, m: this.tmpObj.matrix.clone() }));
        }
      this.tmpObj.rotation.set(0, 0, 0), this.bankInst = new h.InstancedMesh(Yh(), Kh(this.waterUniforms.uWaterBed.value, this.tileLightUniforms), this.bankCoords.length), this.bankInst.name = "water:banks", this.bankInst.count = 0, this.bankInst.frustumCulled = !1, this.bankInst.receiveShadow = !0, this.worldGroup.add(this.bankInst);
    }
    if (this.lavaMask?.texture.dispose(), this.lavaMask = null, this.lavaBake = new Float32Array(t.tiles.length), this.featureGlowKnown = -1, this.lavaTint.set(Da[t.region]?.hex ?? 16747068), this.lavaCoords.length > 0 && (this.lavaMask = mp(t.width, t.height), this.lavaUniforms.uLavaMask.value = this.lavaMask.texture, this.lavaUniforms.uLavaSize.value.set(t.width, t.height)), this.lavaCoords.length > 0) {
      const m = new h.BoxGeometry(1, 0.08, 1), T = qa(this.lavaUniforms);
      this.lavaInst = new bt(m, T, this.lavaCoords.length), this.lavaInst.receiveShadow = !0, this.worldGroup.add(this.lavaInst);
    } else
      this.lavaInst = null;
    this.shoreCoords = [], this.shoreInst = null;
    const y = [], _ = new Map((c?.shores ?? []).map(([m, T, k]) => [`${m}:${T}`, k])), I = /* @__PURE__ */ new Set();
    for (const { x: m, y: T, idx: k } of [...this.waterCoords, ...this.lavaCoords]) {
      if (I.has(k)) continue;
      I.add(k);
      const A = this.visualTileTypes[k] ? this.visualTileTypes[k] === z.Lava + 1 : t.tiles[k].type === z.Lava;
      for (const D of [
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0]
      ]) {
        const G = m + D[0], O = T + D[1];
        if (G < 0 || O < 0 || G >= t.width || O >= t.height) continue;
        this.tmpObj.position.set(m + D[0] * 0.37, -0.012, T + D[1] * 0.37), this.tmpObj.rotation.set(0, Math.atan2(D[0], D[1]), 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), y.push(this.tmpObj.matrix.clone());
        const U = O * t.width + G, X = `${k}:${U}`;
        this.shoreCoords.push({ idx: k, neighbour: U, lava: _.get(X) ?? A, m: y[y.length - 1], remembered: _.has(X) });
      }
    }
    if (this.tmpObj.rotation.set(0, 0, 0), y.length > 0) {
      this.shoreTex || (this.shoreTex = di(Bh(16, 32), 16, 32, !0));
      const m = new h.PlaneGeometry(1.2, 0.26);
      m.rotateX(-Math.PI / 2);
      const T = new h.MeshBasicMaterial({ color: 16777215, alphaMap: this.shoreTex, transparent: !0, depthWrite: !1 });
      qh(T, this.waterUniforms.uWaterTime), this.shoreInst = new h.InstancedMesh(m, T, y.length);
      const k = new h.Color(0, 0, 0);
      this.shoreInst.setColorAt(0, k), this.shoreInst.count = 0, this.shoreInst.frustumCulled = !1, this.shoreInst.renderOrder = 2, this.worldGroup.add(this.shoreInst);
    }
    this.wallTorches = t.torches.length ? new Sp(t.torches, o.torchHex) : null, this.torchLights = this.wallTorches?.torches ?? [], this.wallTorches && this.worldGroup.add(...this.wallTorches.meshes);
    for (const m of this.torchPool)
      m.light.color.setHex(o.torchHex), m.torch = -1, m.level = 0, m.light.intensity = 0;
    if (this.torchWanted = /* @__PURE__ */ new Set(), this.torchPoolTimer = 0, this.lightKey = "", this.torchTint.setHex(o.torchHex), this.decorInsts = [], t.region === "sewers") {
      const m = [], T = [], k = [];
      for (const D of t.rooms) {
        if (D.kind === "entrance" || D.kind === "exit") continue;
        const G = (D.x * 73856093 ^ D.y * 19349663 ^ t.depth * 2654435761) >>> 0, O = D.x + 1 + G % Math.max(1, D.w - 2), U = D.y + 1 + (G >>> 4) % Math.max(1, D.h - 2), X = U * t.width + O, F = t.tiles[X];
        F && F.type === z.Floor && G % 3 !== 0 && m.push({ x: O, y: U, idx: X });
        const V = [
          { x: D.x, y: D.y, ox: -0.34, oz: -0.34 },
          { x: D.x + D.w - 1, y: D.y, ox: 0.34, oz: -0.34 },
          { x: D.x, y: D.y + D.h - 1, ox: -0.34, oz: 0.34 },
          { x: D.x + D.w - 1, y: D.y + D.h - 1, ox: 0.34, oz: 0.34 }
        ];
        for (let K = 0; K < V.length; K++) {
          const Y = V[K], W = Y.y * t.width + Y.x, L = t.tiles[W];
          if (!L || L.type !== z.Floor) continue;
          const H = G + K * 1013904223 >>> 0;
          H % 3 === 0 ? T.push({ x: Y.x + Y.ox, y: Y.y + Y.oz, idx: W, rot: H % 6 * 0.5, s: 0.75 + H % 4 * 0.12 }) : H % 5 === 1 && k.push({ x: Y.x, y: Y.y, idx: W, offX: Y.ox * 0.85, offZ: Y.oz * 0.85 });
        }
      }
      if (m.length > 0) {
        const D = new h.InstancedMesh(Ro(), rs(), m.length);
        D.receiveShadow = !0;
        const G = [];
        m.forEach((O, U) => {
          this.tmpObj.position.set(O.x, 0.012, O.y), this.tmpObj.rotation.set(0, 0, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), G.push({ idx: O.idx, m: this.tmpObj.matrix.clone() }), D.setMatrixAt(U, this.hiddenMatrix);
        }), D.instanceMatrix.needsUpdate = !0, this.worldGroup.add(D), this.decorInsts.push({ inst: D, items: G });
      }
      if (T.length > 0) {
        const D = new h.InstancedMesh(Xl(), hi(), T.length), G = [];
        T.forEach((O, U) => {
          this.tmpObj.position.set(O.x, 0.015, O.y), this.tmpObj.rotation.set(0, O.rot, 0), this.tmpObj.scale.set(O.s, O.s, O.s), this.tmpObj.updateMatrix(), G.push({ idx: O.idx, m: this.tmpObj.matrix.clone() }), D.setMatrixAt(U, this.hiddenMatrix);
        }), D.instanceMatrix.needsUpdate = !0, this.worldGroup.add(D), this.decorInsts.push({ inst: D, items: G });
      }
      if (k.length > 0) {
        const D = new h.InstancedMesh(Go(!0), Hl(), k.length), G = [];
        k.forEach((O, U) => {
          this.tmpObj.position.set(O.x + O.offX, 0, O.y + O.offZ), this.tmpObj.rotation.set(0, U * 1.1, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), G.push({ idx: O.idx, m: this.tmpObj.matrix.clone() }), D.setMatrixAt(U, this.hiddenMatrix);
        }), D.instanceMatrix.needsUpdate = !0, this.worldGroup.add(D), this.decorInsts.push({ inst: D, items: G });
      }
      const A = [];
      for (const D of this.waterCoords)
        ((D.x * 73856093 ^ D.y * 19349663) >>> 0) % 5 === 0 && (D.y > 0 && t.tiles[(D.y - 1) * t.width + D.x]?.type === z.Wall ? A.push({ x: D.x, y: D.y - 0.44, idx: D.idx, rotY: 0 }) : D.x > 0 && t.tiles[D.y * t.width + (D.x - 1)]?.type === z.Wall && A.push({ x: D.x - 0.44, y: D.y, idx: D.idx, rotY: Math.PI / 2 }));
      if (A.length > 0) {
        const D = new h.InstancedMesh(jl(), rs(), A.length), G = [];
        A.forEach((O, U) => {
          this.tmpObj.position.set(O.x, 0.32, O.y), this.tmpObj.rotation.set(0, O.rotY, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), G.push({ idx: O.idx, m: this.tmpObj.matrix.clone() }), D.setMatrixAt(U, this.hiddenMatrix);
        }), D.instanceMatrix.needsUpdate = !0, this.worldGroup.add(D), this.decorInsts.push({ inst: D, items: G });
      }
      this.tmpObj.rotation.set(0, 0, 0);
    }
    for (const m of Ed(t, this.wallCoords))
      this.worldGroup.add(m.inst), this.decorInsts.push(m);
    const S = Iu(t, this.wallCoords);
    this.landmarkBody = su(t);
    for (const m of S.insts)
      this.worldGroup.add(m.inst), this.decorInsts.push(m);
    this.fissures = Gs[t.region].isLava ? bp(t, t.seed, this.fissurePulse) : Uu(t, t.seed, this.fissurePulse), this.fissures && this.worldGroup.add(this.fissures.inst), this.roomThemes = S.themes, this.themeGlows = S.glows, this.themeEmitters = S.emitters.map((m, T) => ({ ...m, next: T * 0.37 % 2 }));
    for (const m of this.ripples) m.mesh.visible = !1;
    if (this.waterField) {
      const m = new Set(this.wadingPropCoords.map((k) => k.idx)), T = new Set(this.waterCoords.map((k) => k.idx));
      this.waterPresets = Uh(t, (k) => T.has(k) || m.has(k), this.roomThemes);
    }
    this.mistPatches = [], this.mistInst = null;
    for (const m of this.waterCoords) {
      const T = (m.x * 73856093 ^ m.y * 19349663 ^ t.depth * 83492791) >>> 0;
      T % 2 === 0 && this.mistPatches.push({
        x: m.x + ((T >> 4) % 7 - 3) * 0.08,
        z: m.y + ((T >> 8) % 7 - 3) * 0.08,
        idx: m.idx,
        scale: 1.8 + (T >> 12) % 7 * 0.16,
        phase: T % 628 / 100,
        speed: 0.24 + (T >> 16) % 5 * 0.05,
        baseY: 0.1 + (T >> 20) % 4 * 0.04,
        damp: !0
      });
    }
    for (const m of this.lavaCoords) {
      const T = (m.x * 73856093 ^ m.y * 19349663 ^ t.depth * 83492791) >>> 0;
      T % 3 === 0 && this.mistPatches.push({
        x: m.x + ((T >> 4) % 7 - 3) * 0.08,
        z: m.y + ((T >> 8) % 7 - 3) * 0.08,
        idx: m.idx,
        scale: 1.6 + (T >> 12) % 7 * 0.14,
        phase: T % 628 / 100,
        speed: 0.3 + (T >> 16) % 5 * 0.05,
        baseY: 0.22 + (T >> 20) % 4 * 0.05,
        damp: !1
      });
    }
    for (const m of S.mist) {
      const T = (m.idx * 2654435761 ^ t.depth * 97) >>> 0;
      this.mistPatches.push({
        x: m.x,
        z: m.z,
        idx: m.idx,
        scale: m.scale,
        phase: T % 628 / 100,
        speed: 0.16 + (T >> 9) % 5 * 0.03,
        baseY: 0.08 + (T >> 13) % 4 * 0.03,
        damp: !0
      });
    }
    if (this.mistPatches.length > 0) {
      this.mistTex || (this.mistTex = di(Eh(64), 64, 64, !1));
      const m = {
        sewers: 10662570,
        prison: 10135973,
        caves: 10202540,
        metropolis: 12759704,
        halls: 4867136
      }, T = new h.PlaneGeometry(1, 1);
      T.rotateX(-Math.PI / 2);
      const k = new h.MeshBasicMaterial({
        map: this.mistTex ?? void 0,
        color: m[t.region] ?? 10077404,
        transparent: !0,
        // thin over open water: thicker, it hid the surface it is meant to rise from
        opacity: this.waterCoords.length ? 0.08 : 0.14,
        depthWrite: !1,
        fog: !0
      });
      this.mistInst = new bt(T, k, this.mistPatches.length), this.mistInst.renderOrder = 3, this.mistInst.visible = this.atmosphereEnabled;
      for (let A = 0; A < this.mistPatches.length; A++)
        this.mistInst.setMatrixAt(A, this.hiddenMatrix);
      this.mistInst.instanceMatrix.needsUpdate = !0, this.mistHadVisible = !1, this.worldGroup.add(this.mistInst);
    }
    this.shadowDirty = !0, this.shadowLastR = NaN, this.shadowLastU = NaN, this.singlePassDirty = !0, this.applySoakHide(), this.updateTileVisibility(), Hu(this.worldGroup);
  }
  /** GPU soak test (soakFlags.ts): park the suspect objects on a layer the camera never draws. */
  applySoakHide() {
    const t = (e, s) => {
      e && (s ? e.layers.set(ao) : e.layers.isEnabled(ao) && e.layers.set(0));
    };
    t(this.waterInst, Re.water), t(this.bankInst, Re.water), t(this.mistInst, Re.water);
    for (const e of this.ripples) t(e.mesh, Re.water);
    t(this.lavaInst, Re.lava), t(this.fissures?.inst, Re.lava);
  }
  /** One line of GPU-side numbers for the dev diagnostics heartbeat: the trend before a context loss. */
  diagSnapshot() {
    const t = this.getPerfStats(), e = this.renderer.info;
    let s = 0, o = 0, a = 0;
    const n = this.engine.getFloor(), r = n.enemies.filter((l) => !l.isAlly && l.hp > 0 && l.aiState !== "sleeping" && n.tiles[l.y * n.width + l.x]?.visible).length;
    for (const l of n.tiles)
      l.visible && (Ne(l.type) === z.Water ? s++ : l.type === z.Lava && o++, l.fire > 0 && a++);
    return {
      floor: n.depth,
      region: n.region,
      quality: t.quality,
      overrides: this.graphicsOverrides,
      auto: !!this.autoGov,
      sharp: this.sharp,
      ratio: this.renderer.getPixelRatio(),
      dpr: window.devicePixelRatio || 1,
      idle: t.idle,
      foes: r,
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
      seen: { water: s, lava: o, fire: a },
      small: !!this.autoGov?.small,
      span: this.pacer.takeSpan()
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
    const e = [...this.torchLights, ...Ph(t)], s = Sh(t, e, this.visualTopology);
    if (this.lightKey && s === this.lightBakeKey && this.torchBake.length === t.tiles.length) return;
    this.lightBakeKey = s, this.lightKey = `v${++this.lightBakes}`;
    const o = vh(t, e, bh, this.visualTopology);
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
    return n === z.Ledge ? $s * Math.min(1, (0.5 - Math.max(Math.abs(t - o), Math.abs(e - a))) / 0.15) : n === z.Water ? (Xt + 0.02) * Math.min(1, (0.5 - Math.max(Math.abs(t - o), Math.abs(e - a))) / 0.18) : n !== z.StairsDown ? 0 : Er(e - a);
  }
  leakShade(t, e, s, o, a, n) {
    if (t.tiles[e].visible || this.vision) return 1;
    let r = 1;
    const l = rt.HERO_LIGHT_RANGE + rt.HERO_LIGHT_OFFSET, c = Math.hypot(s - a, o - n);
    c <= l && (r = Math.min(r, 1 - 0.34 * (1 - c / l)));
    for (const d of this.torchPool) {
      if (d.torch < 0 || d.level < 0.05) continue;
      const u = this.torchLights[d.torch];
      if (!u || u.lit.has(e)) continue;
      const f = Math.hypot(s - u.x, o - u.y);
      f <= 7 && (r = Math.min(r, 1 - 0.28 * d.level * (1 - f / 7)));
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
    return this.tmpColor.setRGB(this.tmpColor.r / Math.max(a.r, 1e-3), this.tmpColor.g / Math.max(a.g, 1e-3), this.tmpColor.b / Math.max(a.b, 1e-3)), Fh(this.tileLight, t, this.tmpColor, o), this.setColorIfChanged(s, e, a);
  }
  updateTorchSightLine(t) {
    const e = this.engine.state.hero, s = this.visualTopology;
    s.length === t.tiles.length && zi(t, s), this.torchSightLine = this.torchLights.length && s.length === t.tiles.length ? Ui(t, e.x, e.y, 14, (o, a, n) => s[n * t.width + a] !== 1) : /* @__PURE__ */ new Set();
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
    pc(s, t, this.visualTopology, o, this.visionInstant || e), this.visionInstant = !1;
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
        for (const M of p)
          this.fxGroup.remove(M.mesh), xt(M.mesh);
        p.length = 0;
      }
      this.floorSplats.clear();
      for (const p of this.dyingActors)
        this.actorsGroup.remove(p.root), xt(p.root);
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
      const M = t.tiles[p];
      if (!M?.explored) this.visualTileTypes[p] = 0;
      else if (M.visible) {
        this.visualTileTypes[p] = Ne(M.type) + 1;
        const b = Je(M.type);
        b && !(this.builtTerrainMask[p] & b) && (a = !0);
      }
    }
    if (a) {
      this.builtDepth = -1, this.rebuildFloor();
      return;
    }
    if (this.lavaMask) {
      const p = (M) => this.visualTileTypes[M] === z.Lava + 1;
      gp(this.lavaMask, t.tiles.length, p) && (this.lavaBake = Qa(t, p));
    } else {
      const p = Da[t.region];
      if (p) {
        const M = p.type + 1;
        let b = 0;
        for (let P = 0; P < t.tiles.length; P++) this.visualTileTypes[P] === M && b++;
        if (b !== this.featureGlowKnown) {
          this.featureGlowKnown = b;
          const P = b ? Qa(t, (w) => this.visualTileTypes[w] === M, p.radius) : new Float32Array(t.tiles.length);
          if (p.strength !== 1) for (let w = 0; w < P.length; w++) P[w] *= p.strength;
          this.lavaBake = P;
        }
      }
    }
    for (const p of this.doorSwingAnims.keys()) {
      const [M, b] = p.split(",").map(Number);
      ct(t, M, b) || this.doorSwingAnims.delete(p);
    }
    for (const p of this.chestOpenAnims.keys()) {
      const [M, b] = p.split(",").map(Number);
      ct(t, M, b) || this.chestOpenAnims.delete(p);
    }
    for (let p = this.projectiles.length - 1; p >= 0; p--) {
      const M = this.projectiles[p];
      Ve(t, M.from.x, M.from.z, M.to.x, M.to.z) || (this.fxGroup.remove(M.mesh), xt(M.mesh), this.projectiles.splice(p, 1));
    }
    for (let p = this.transientFx.length - 1; p >= 0; p--) {
      const M = this.transientFx[p], b = M.mesh.userData.effectPath, P = M.kind === "ring" ? 0.34 * M.mesh.scale.x : M.kind === "patch" ? 0.9 : 0;
      (b ? Ve(t, ...b) : ts(t, M.mesh.position.x, M.mesh.position.z, P)) || (this.fxGroup.remove(M.mesh), xt(M.mesh), this.transientFx.splice(p, 1));
    }
    for (let p = this.slashes.length - 1; p >= 0; p--) {
      const M = this.slashes[p];
      ct(t, Math.round(M.mesh.position.x), Math.round(M.mesh.position.z)) || (this.fxGroup.remove(M.mesh), xt(M.mesh), this.slashes.splice(p, 1));
    }
    this.floorSplats.update(0, (p, M) => ct(t, p, M));
    for (const p of this.dyingActors)
      ct(t, Math.round(p.root.position.x), Math.round(p.root.position.z)) || (p.root.visible = !1);
    this.floaters = this.floaters.filter((p) => ct(t, Math.round(p.worldX), Math.round(p.worldZ))), this.floaters.length < s && this.floaters.length === 0 && (this.hadProjectedFloaters = !1, this.callbacks.onFloatersUpdate?.([])), this.pendingDrips = this.pendingDrips.filter((p) => ct(t, Math.round(p.x), Math.round(p.z))), this.pool.cullInvisible(t);
    for (const p of this.ambientMotes) this.pool.setStatic(p.slot, 0, 0, 0, 0, 0, 0);
    this.pool.points.geometry.getAttribute("alpha").needsUpdate = !0;
    for (const p of this.ripples)
      p.mesh.visible && !ts(t, p.mesh.position.x, p.mesh.position.z, p.mesh.scale.x) && (p.mesh.visible = !1);
    this.updateTorchSightLine(t);
    for (const p of this.torchLights) p.flame.visible = this.torchFlameSeen(t, p);
    if (kh(this.torchPool, this.torchLights, this.torchWanted) && (this.torchPoolTimer = 0), this.rebakeTorchLight(t), this.updateVisionTargets(t, o), this.wallOcclusion && this.wallOcclusionUniforms.uWallOcclusionStrength.value > 0 && oa(this.wallOcclusion, t, this.visualTopology), this.updateWallShown(t), this.updateWallCutaway(t, !0), this.wadingPropCoords.length) {
      const p = (M, b) => M < 0 || b < 0 || M >= t.width || b >= t.height ? -1 : (this.visualTileTypes[b * t.width + M] || 0) - 1;
      for (const M of this.wadingPropCoords) this.inPool[M.idx] = Xo(p, M.x, M.y) ? 1 : 0;
    }
    this.tileLight && Gh(this.tileLight), this.waterCoords.length && ac(t, this.waterTileMemory);
    for (const p of this.floorInsts) {
      const M = this.floorBuckets[p.userData.variantIdx] ?? [];
      let b = !1;
      for (let P = 0; P < M.length; P++) {
        const { x: w, y: C, idx: R, rot: E, tint: y } = M[P], _ = t.tiles[R], I = (this.visualTileTypes[R] || 0) - 1;
        if (!_.explored || this.inPool[R] || Je(I) !== 8 || I === z.CollapsingBridge || I === z.StairsDown || _.type === z.StairsDown) {
          p.place(P, ke) && p.setMatrixAt(P, this.hiddenMatrix);
          continue;
        }
        p.place(P, 1) && (this.tmpObj.position.set(w, -0.07, C), this.tmpObj.rotation.set(0, E, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), p.setMatrixAt(P, this.tmpObj.matrix));
        const S = this.visualTileTypes[R] - 1, m = this.seenLook(_.visible);
        S === z.Embers ? (this.tmpColor.setHex(m ? 9066566 : 4600107), this.albedo.setHex(9066566)) : S === z.Grass ? (this.tmpColor.setHex(m ? 7251554 : 4152130), this.albedo.setHex(7251554)) : S === z.Pedestal ? (this.tmpColor.setHex(m ? 14730360 : 8155216), this.albedo.setHex(14730360)) : (this.tmpColor.setHex(m ? 15724782 : 6975867), m || this.tmpColor.multiplyScalar(this.memoryLift), this.albedo.setHex(15724782)), this.tmpColor.multiplyScalar(y * this.leakShade(t, R, w, C, e.x, e.y)), this.stainStone(w, C), this.applyTorchBake(R, m), this.albedo.multiplyScalar(y), this.writeLight(R, P, p) && (b = !0);
      }
      p.placedAll(), b && p.instanceColor && (p.instanceColor.needsUpdate = !0);
    }
    if (this.tmpObj.rotation.set(0, 0, 0), this.waterInst) {
      let p = !1;
      for (let M = 0; M < this.waterCoords.length; M++) {
        const { x: b, y: P, idx: w } = this.waterCoords[M], C = t.tiles[w], R = C.visible && C.waterDepth === void 0 ? rc(this.waterTileMemory, t.width, t.height, b, P) : 0;
        if (this.waterDepthSeen[M] = lc(C, this.waterDepthSeen[M], R), !C.explored || this.visualTileTypes[w] !== z.Water + 1) {
          this.waterInst.place(M, ke) && this.waterInst.setMatrixAt(M, this.hiddenMatrix);
          continue;
        }
        this.waterInst.place(M, 1) && (this.tmpObj.position.set(b, Xt, P), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.waterInst.setMatrixAt(M, this.tmpObj.matrix)), this.tmpColor.setHex(this.seenLook(C.visible) ? 11847108 : 4872539), this.albedo.setHex(11847108), this.writeLight(w, M, this.waterInst, this.waterDepthSeen[M]) && (p = !0);
      }
      for (let M = 0; M < this.wadingPropCoords.length; M++) {
        const { x: b, y: P, idx: w } = this.wadingPropCoords[M], C = this.waterCoords.length + M;
        if (!this.inPool[w]) {
          this.waterInst.place(C, ke) && this.waterInst.setMatrixAt(C, this.hiddenMatrix);
          continue;
        }
        this.waterInst.place(C, 1) && (this.tmpObj.position.set(b, Xt, P), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.waterInst.setMatrixAt(C, this.tmpObj.matrix)), this.tmpColor.setHex(this.seenLook(t.tiles[w].visible) ? 11847108 : 4872539), this.albedo.setHex(11847108), this.writeLight(w, C, this.waterInst, 0.5) && (p = !0);
      }
      this.waterInst.placedAll(), p && this.waterInst.instanceColor && (this.waterInst.instanceColor.needsUpdate = !0);
    }
    if (this.tileLight && Lh(this.tileLight), this.waterField) {
      const p = (M) => {
        const b = (this.visualTileTypes[M] || 0) - 1;
        return b < 0 ? he.Unknown : b === z.Water || this.inPool[M] ? he.Water : b === z.Wall || b === z.DoorSecret ? he.Wall : Ys(b) || b === z.Statue || b === z.Crystal ? he.Solid : he.Ground;
      };
      if (Wh(this.waterField, p, this.waterPresets) && this.bankInst) {
        const M = this.waterField.kinds;
        let b = 0;
        for (const P of this.bankCoords)
          M[P.idx] !== he.Water || M[P.neighbour] === he.Water || M[P.neighbour] === he.Unknown || this.bankInst.setMatrixAt(b++, P.m);
        this.bankInst.count = b, this.bankInst.instanceMatrix.needsUpdate = !0;
      }
      this.waterRings.keep((M, b) => ct(t, Math.round(M), Math.round(b)));
    }
    if (this.lavaInst) {
      let p = !1;
      for (let M = 0; M < this.lavaCoords.length; M++) {
        const { x: b, y: P, idx: w } = this.lavaCoords[M], C = t.tiles[w];
        if (!C.explored || this.visualTileTypes[w] !== z.Lava + 1) {
          this.lavaInst.place(M, ke) && this.lavaInst.setMatrixAt(M, this.hiddenMatrix);
          continue;
        }
        this.lavaInst.place(M, 1) && (this.tmpObj.position.set(b, -0.06, P), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.lavaInst.setMatrixAt(M, this.tmpObj.matrix)), this.tmpColor.setHex(this.seenLook(C.visible) ? 16777215 : 6184542), this.setColorIfChanged(this.lavaInst, M, this.tmpColor) && (p = !0);
      }
      this.lavaInst.placedAll(), p && this.lavaInst.instanceColor && (this.lavaInst.instanceColor.needsUpdate = !0);
    }
    if (this.shoreInst) {
      const p = new h.Color(1839632);
      let M = 0;
      for (const b of this.shoreCoords) {
        const P = t.tiles[b.idx], w = t.tiles[b.neighbour];
        b.remembered = oc(P, w, b.remembered), P?.visible && w?.visible && (b.lava = P.type === z.Lava), !(!b.remembered || !b.lava) && (this.shoreInst.setMatrixAt(M, b.m), this.tmpColor.copy(p).multiplyScalar(P.visible ? 1 : 0.8), this.shoreInst.setColorAt(M, this.tmpColor), M++);
      }
      this.shoreInst.count = M, this.shoreInst.instanceColor && (this.shoreInst.instanceColor.needsUpdate = !0), this.shoreInst.instanceMatrix.needsUpdate = !0;
    }
    if (this.updateDecor(t, !0), this.fissures) {
      const { inst: p, items: M } = this.fissures, b = (f = this.fissures).placed ?? (f.placed = new Uint8Array(M.length)), P = (g = this.fissures).tint ?? (g.tint = new Float32Array(M.length));
      let w = !1, C = !1;
      for (let R = 0; R < M.length; R++) {
        const E = M[R], y = t.tiles[E.idx], _ = !!y?.explored && Je((this.visualTileTypes[E.idx] || 0) - 1) === 8, I = _ ? 2 : 1;
        if (b[R] !== I && (b[R] = I, p.setMatrixAt(R, _ ? E.m : this.hiddenMatrix), w = !0), _) {
          const S = this.seenLook(y.visible) ? 1 : 0.5;
          P[R] !== S && (P[R] = S, p.setColorAt(R, this.tmpColor.setRGB(S, E.col.g, E.col.b)), C = !0);
        }
      }
      w && (p instanceof bt ? p.instanceMatrix.needsUpdate = !0 : ua(p)), C && p.instanceColor && (p.instanceColor.needsUpdate = !0);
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
      const b = p.x + (p.fx - p.x) * 0.7, P = p.y + (p.fy - p.y) * 0.7;
      n.push({ x: b, y: 1.08, z: P, c: r, size: 1.5, flick: 1 }), n.push({ x: b, y: 1, z: P, c: l, size: 3.4, flick: 0.65 });
    }
    for (const p of t.flares ?? []) {
      if (p.turns <= 0 || !t.tiles[p.y * t.width + p.x]?.visible) continue;
      const M = p.turns <= (p.candle ? 8 : 2) ? 0.55 : 1, b = new h.Color(p.candle ? 16757854 : 16748346);
      n.push({ x: p.x, y: p.candle ? 0.5 : 0.42, z: p.y, c: b.clone().multiplyScalar(0.6 * M), size: 1.1, flick: 0.6 }), n.push({ x: p.x, y: 1, z: p.y, c: b.multiplyScalar(0.26 * M), size: 3.4, flick: 0.3 });
    }
    for (const p of t.rituals ?? [])
      p.done || !t.tiles[p.y * t.width + p.x]?.visible || n.push({ x: p.x, y: 0.7, z: p.y, c: new h.Color(8141549).multiplyScalar(0.35), size: 1.8, flick: 0.4 });
    for (const p of this.themeGlows) {
      const M = t.tiles[p.idx];
      if (!M?.explored || this.visualTileTypes[p.idx] === 0) continue;
      const b = new h.Color(p.color).multiplyScalar(M.visible ? 0.5 : 0.12);
      n.push({ x: p.x, y: p.y, z: p.z, c: b, size: M.visible ? p.size : p.size * 0.6, flick: p.flick });
    }
    const c = new h.Color(16742948).multiplyScalar(0.2), d = new h.Color(8246268).multiplyScalar(0.4), u = new h.Color(10980346).multiplyScalar(0.5);
    for (const { x: p, y: M, idx: b } of this.lavaCoords)
      t.tiles[b].visible && (p + M) % 2 === 0 && n.push({ x: p, y: 0.05, z: M, c, size: 1.7, flick: 0.3 });
    for (const { x: p, y: M, idx: b } of this.glowFeatureCoords) {
      const P = t.tiles[b];
      P?.visible && (P.type === z.Crystal ? n.push({ x: p, y: 0.6, z: M, c: d, size: 1.6, flick: 0 }) : P.type === z.PylonActive && n.push({ x: p, y: 0.9, z: M, c: u, size: 1.8, flick: 0.5 }));
    }
    for (const p of t.groundItems) {
      if (!t.tiles[p.y * t.width + p.x]?.visible) continue;
      const M = new h.Color(this.engine.getItemDisplayColor(p.item)).multiplyScalar(0.3);
      n.push({ x: p.x, y: 0.2, z: p.y, c: M, size: 1, flick: 0 });
    }
    this.updateGlow(), this.syncProps(t, Ja), this.showFirst = this.propsLate, this.works.sync(t);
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
      const l = (c) => Math.max(Math.abs(c.x - s.x), Math.abs(c.y - s.y)) <= 8 && !!t.tiles[c.y * t.width + c.x]?.visible;
      for (const c of t.enemies) c.hp > 0 && l(c) && n.push(c);
      for (const c of t.chests) !c.opened && l(c) && n.push(c);
      for (const c of t.groundItems) l(c) && n.push(c);
    }
    const r = (l, c) => {
      const d = l - s.x, u = c - s.y;
      if (d * o + u * a < -0.2 && Math.hypot(d, u) < 5.2) return !0;
      for (const f of n) {
        const g = l - f.x, p = c - f.y, M = g * o + p * a;
        if (M < -0.2 && M > -2.4 && Math.abs(g * a - p * o) < 0.95) return !0;
      }
      return !1;
    };
    if (this.wallInst) {
      let l = !1, c = !1;
      for (let d = 0; d < this.wallCoords.length; d++) {
        const { x: u, y: f, idx: g } = this.wallCoords[d], p = t.tiles[g];
        if (!this.wallShown[g]) {
          this.wallInst.place(d, ke) && (this.wallInst.setMatrixAt(d, this.hiddenMatrix), this.wallCapInst?.setMatrixAt(d, this.hiddenMatrix));
          continue;
        }
        const M = r(u, f), b = M ? 0.22 : 1;
        M && (this.wallCutNow[d] = 1), this.placeWall(d, b), e && (this.seenLook(p.visible) ? this.tmpColor.setHex(16119282) : this.tmpColor.setHex(6120300).multiplyScalar(this.memoryLift), this.tmpColor.multiplyScalar(this.wallCoords[d].tint * this.leakShade(t, g, u, f, s.x, s.y)), this.stainStone(u, f), this.applyTorchBake(g, this.seenLook(p.visible)), this.setColorIfChanged(this.wallInst, d, this.tmpColor) && (l = !0), this.wallCapInst && this.setColorIfChanged(this.wallCapInst, d, this.tmpColor) && (c = !0));
      }
      this.wallInst.placementsPending && (this.shadowDirty = !0), this.flushWalls(), l && this.wallInst.instanceColor && (this.wallInst.instanceColor.needsUpdate = !0), c && this.wallCapInst?.instanceColor && (this.wallCapInst.instanceColor.needsUpdate = !0);
    }
    if (this.wallPillarInst) {
      let l = !1, c = !1;
      for (let d = 0; d < this.wallPillarCoords.length; d++) {
        const { x: u, y: f, wx: g, wz: p, idx: M, top: b } = this.wallPillarCoords[d], P = t.tiles[M];
        if (!(this.wallShown[M] === 1)) {
          this.wallPillarInst.place(d, ke) && (this.wallPillarInst.setMatrixAt(d, this.hiddenMatrix), this.wallPillarCapInst?.setMatrixAt(d, this.hiddenMatrix));
          continue;
        }
        const R = r(u, f) ? 0.22 : 1;
        if (this.wallPillarInst.place(d, R)) {
          const y = b * R + 0.11;
          this.tmpObj.position.set(g, y / 2, p), this.tmpObj.rotation.set(0, 0, 0), this.tmpObj.scale.set(1, y / 1.3, 1), this.tmpObj.updateMatrix(), this.wallPillarInst.setMatrixAt(d, this.tmpObj.matrix), this.wallPillarCapInst && (this.tmpObj.position.set(g, y + 0.025, p), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.wallPillarCapInst.setMatrixAt(d, this.tmpObj.matrix));
        }
        if (!e) continue;
        const E = this.seenLook(P.visible);
        this.tmpColor.setHex(E ? 16119282 : 6120300), E || this.tmpColor.multiplyScalar(this.memoryLift), this.tmpColor.multiplyScalar(this.leakShade(t, M, u, f, s.x, s.y)), this.applyTorchBake(M, E), this.setColorIfChanged(this.wallPillarInst, d, this.tmpColor) && (l = !0), this.wallPillarCapInst && this.setColorIfChanged(this.wallPillarCapInst, d, this.tmpColor) && (c = !0);
      }
      this.wallPillarInst.placementsPending && (this.shadowDirty = !0, this.wallPillarCapInst && (this.wallPillarCapInst.instanceMatrix.needsUpdate = !0)), this.wallPillarInst.placedAll(), l && this.wallPillarInst.instanceColor && (this.wallPillarInst.instanceColor.needsUpdate = !0), c && this.wallPillarCapInst?.instanceColor && (this.wallPillarCapInst.instanceColor.needsUpdate = !0);
    }
    if (this.wallNicheInst) {
      let l = !1;
      for (let c = 0; c < this.wallNicheCoords.length; c++) {
        const { x: d, y: u, wx: f, wz: g, idx: p, rotY: M } = this.wallNicheCoords[c], b = t.tiles[p], P = this.wallShown[p] === 1, w = P && r(d, u);
        !P || w ? this.wallNicheInst.place(c, ke) && this.wallNicheInst.setMatrixAt(c, this.hiddenMatrix) : this.wallNicheInst.place(c, 1) && (this.tmpObj.position.set(f, 0.56, g), this.tmpObj.rotation.set(0, M, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.wallNicheInst.setMatrixAt(c, this.tmpObj.matrix)), !(!e || !P) && (this.tmpColor.setHex(this.seenLook(b.visible) ? 15790317 : 5199197), this.setColorIfChanged(this.wallNicheInst, c, this.tmpColor) && (l = !0));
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
        const c = s.items[l], d = t.tiles[c.idx], u = c.cut ? c.cut.some((p) => this.wallCutNow[p] === 1) : !1, f = !!d?.explored && this.visualTileTypes[c.idx] !== 0, g = f && !u ? 2 : 1;
        if (n[l] !== g && (n[l] = g, s.inst.setMatrixAt(l, g === 2 ? c.m : this.hiddenMatrix), a = !0), e && c.col && f) {
          const p = this.seenLook(d.visible) ? 1 : 0.5;
          r[l] !== p && (r[l] = p, this.tmpColor.copy(c.col).multiplyScalar(p), s.inst.setColorAt(l, this.tmpColor), o = !0);
        }
      }
      a && (s.inst instanceof bt ? s.inst.instanceMatrix.needsUpdate = !0 : ua(s.inst), s.inst.castShadow && (this.shadowDirty = !0)), o && s.inst.instanceColor && (s.inst.instanceColor.needsUpdate = !0, An(s.inst));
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
      t.tiles[n].explored && (this.visualTileTypes[n] === z.Wall + 1 || this.visualTileTypes[n] === z.DoorSecret + 1) && this.hasExploredOpenNeighbor(t, o, a) && (this.wallShown[n] = 1);
    }
  }
  hasExploredOpenNeighbor(t, e, s) {
    for (let o = -1; o <= 1; o++)
      for (let a = -1; a <= 1; a++) {
        if (a === 0 && o === 0) continue;
        const n = e + a, r = s + o;
        if (n < 0 || r < 0 || n >= t.width || r >= t.height) continue;
        const l = r * t.width + n, c = this.visualTileTypes[l];
        if (t.tiles[l].explored && c && c !== z.Wall + 1 && c !== z.DoorSecret + 1) return !0;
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
    const s = Ya(di(e, t, t, !0)), o = {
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
    const s = rt.SHADOW_CASTING_PROPS.has(e);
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
    e.depth !== this.builtDepth || e.seed !== this.builtFloorSeed || this.syncProps(e, t ? 1 / 0 : Ja);
  }
  syncProps(t, e) {
    this.propsLate = !1, this.propDeadline = performance.now() + e, this.rebuildProps(t), (this.propStats.built > 0 || this.propStats.removed > 0) && (this.shadowDirty = !0, this.singlePassDirty = !0);
  }
  placeProp(t, e, s) {
    this.propSeen.add(t);
    const o = this.propMap.get(t);
    if (!o && this.propStats.built > 0 && performance.now() > this.propDeadline && !Rp.has(t.slice(0, t.indexOf(":")))) {
      this.propsLate = !0;
      return;
    }
    if (o && o.sig === e) {
      this.propStats.kept++;
      return;
    }
    o && (this.propsGroup.remove(o.obj), xt(o.obj));
    const a = s();
    rt.applyPropShadows(a, t.slice(0, t.indexOf(":"))), this.propsGroup.add(a), this.propMap.set(t, { obj: a, sig: e, idx: this.propOriginIdx }), this.propStats.built++;
  }
  /**
   * Doors, grass, stairs, traps, fire, gas, chests, items and the rest. Called on every tile update, so it only
   * builds what is new or changed and keeps the rest (#2588 item 1): before, every prop on the floor was thrown
   * away and rebuilt, with new geometry and materials, each step.
   */
  rebuildProps(t) {
    const e = this.sharedRes(), s = (y) => e[y], o = (y) => e[y], a = () => ({ light: o("coverStoneMat"), dark: o("coverStoneDarkMat") }), n = (y, _, I) => (y.position.set(_, 0, I), y);
    this.propSeen.clear(), this.propStats = { built: 0, kept: 0, removed: 0 };
    let r = !1;
    try {
      const y = this.engine.getDotForecast();
      r = y.gas > 0 && y.lethal;
    } catch {
      r = !1;
    }
    const l = this.engine.state.hero, c = [], d = h0(t, l), u = (y, _) => y < 0 || _ < 0 || y >= t.width || _ >= t.height ? -1 : (this.visualTileTypes[_ * t.width + y] || 0) - 1;
    for (let y = 0; y < t.height; y++)
      for (let _ = 0; _ < t.width; _++) {
        const I = y * t.width + _, S = t.tiles[I];
        if (!S.explored) continue;
        if (!S.visible) {
          (this.visualTileTypes[I] === z.Chasm + 1 || this.visualTileTypes[I] === z.CollapsingBridge + 1) && c.push({ x: _, y });
          continue;
        }
        this.propOriginIdx = I;
        const m = `${_},${y}`, T = this.inPool[I] === 1, k = (F) => (T && (F.position.y = Xt - 0.05), F);
        if (S.trail && S.type === z.Floor) {
          const F = S.trail / 12;
          let V = 0, K = 0;
          const Y = l.x - _, W = l.y - y;
          if (S.trail >= 11 && Math.abs(Y) <= 1 && Math.abs(W) <= 1 && (Y !== 0 || W !== 0))
            V = Y, K = W;
          else {
            let ot = S.trail;
            for (let et = -1; et <= 1; et++)
              for (let pt = -1; pt <= 1; pt++) {
                if (pt === 0 && et === 0) continue;
                const Mt = _ + pt, j = y + et;
                if (Mt < 0 || j < 0 || Mt >= t.width || j >= t.height) continue;
                const Z = t.tiles[j * t.width + Mt].trail ?? 0;
                Z > ot && (ot = Z, V = pt, K = et);
              }
          }
          const L = V !== 0 || K !== 0 ? Math.atan2(-V, -K) : 0, H = Math.round(L / Math.PI * 4);
          this.placeProp(`trail:${m}`, `t${Math.ceil(S.trail / 3)}:${H}`, () => {
            const ot = po(16486972, 0.16 + 0.54 * F, L, (_ + y & 1) === 1);
            return ot.position.set(_, 0.03, y), ot;
          });
        }
        if ((S.type === z.DoorOpen || S.type === z.DoorClosed) && Br(t, _, y)) {
          const F = u(_ - 1, y) === z.Wall || u(_ + 1, y) === z.Wall;
          this.placeProp(`gate:${m}`, `${S.type}:${F}`, () => {
            const V = mo();
            V.position.set(_, 0, y), V.rotation.y = F ? 0 : Math.PI / 2;
            const K = this.doorSwingAnims.get(m), Y = K ? Math.min(1, K.age / K.duration) : 1, W = S.type === z.DoorOpen;
            return go(V, W === Y >= 1 ? 1 : 0), V.userData.gateKey = m, V;
          });
        } else if (S.type === z.DoorClosed || S.type === z.DoorOpen || S.type === z.DoorLocked || S.type === z.BossExitLocked)
          this.placeProp(`door:${m}`, `${S.type}:${u(_ - 1, y) === z.Wall}`, () => {
            const F = _ > 0 && u(_ - 1, y) === z.Wall, V = S.type === z.DoorLocked ? "locked" : S.type === z.BossExitLocked ? "boss" : "wood", { root: K, hinge: Y } = hd(V, _ * 7 + y * 13, o("doorFrameMat"), t.region);
            K.position.set(_, 0, y), K.rotation.y = F ? 0 : -Math.PI / 2;
            const W = this.doorSwingAnims.get(m);
            let L = S.type === z.DoorOpen ? 1 : S.ajar ? 0.32 : 0;
            if (W) {
              const H = Math.min(1, W.age / W.duration), ot = 1 - Math.pow(1 - H, 3);
              L = W.opening ? ot : 1 - ot;
            }
            return Y.rotation.y = L * na, K.userData.doorKey = m, K.userData.doorHinge = Y, K.userData.doorBaseYaw = 0, K;
          });
        else if (S.type === z.Chasm)
          c.push({ x: _, y });
        else if (S.type === z.HighGrass)
          this.placeProp(`grass:${m}`, "g", () => Bl(_, y, {
            blade: s("grassGeo"),
            moss: s("mossGeo"),
            mushroomStem: s("shroomStemGeo"),
            mushroomCap: s("shroomCapGeo"),
            grasses: [o("grassMat"), o("grassMatLight"), o("grassMatOlive")],
            mushroomStemMaterial: o("shroomStemMat"),
            mushroomCapMaterial: o("shroomCapMat")
          }));
        else if (S.type === z.StairsDown || S.type === z.StairsUp) {
          const F = !!t.perilousStairs && t.perilousStairs.x === _ && t.perilousStairs.y === y;
          this.placeProp(`stairs:${m}`, `${S.type}:${F}:${t.region}`, () => {
            const V = Or(S.type === z.StairsDown, t.region);
            return V.position.set(_, 0, y), F && (Wr(V), V.add(new h.Mesh(eh(), rs()))), V;
          });
        } else if (S.type === z.AlchemyPot)
          this.placeProp(`pot:${m}`, "p", () => {
            const F = Vr();
            return F.position.set(_, 0, y), F;
          });
        else if (S.type === z.Ledge)
          this.placeProp(`ledge:${m}`, "l", () => n(Kc(I, a()), _, y));
        else if (S.type === z.Crate) {
          const F = t.mimicDisguises?.some((V) => V.x === _ && V.y === y) ?? !1;
          this.placeProp(`crate:${m}`, `c:${F}`, () => n(Vc(I, F), _, y));
        } else if (S.type === z.Pillar)
          this.placeProp(`pillar:${m}`, T ? "pl~" : "pl", () => k(n(Nc(I, a()), _, y)));
        else if (S.type === z.Brazier)
          this.placeProp(`brazier:${m}`, "br", () => {
            const F = jc(I), V = [];
            for (const [K, Y, W, L] of [["fireGeo", "fireMat", 0.8, 0.55], ["fireCoreGeo", "fireCoreMat", 0.8, 0.7]]) {
              const H = new h.Mesh(s(K), o(Y));
              H.position.y = Hc, H.scale.set(W, L, W), H.userData.base = [W, L], H.userData.ph = I + V.length * 1.7, H.renderOrder = 3, F.add(H), V.push(H);
            }
            return F.userData.fireLayers = V, n(F, _, y);
          });
        else if (S.type === z.Fungus)
          this.placeProp(`fungus:${m}`, "fg", () => n(td(I), _, y));
        else if (S.type === z.PuffShroom)
          this.placeProp(`shroom:${m}`, "sh", () => n(sd(I), _, y));
        else if (S.type === z.Mirror)
          this.placeProp(`mirror:${m}`, T ? "mr~" : "mr", () => k(n(Yc(a()), _, y)));
        else if (S.type === z.Basin)
          this.placeProp(`basin:${m}`, "p", () => n(Qc(I, a()), _, y));
        else if (S.type === z.Barricade)
          this.placeProp(`bar:${m}`, "b", () => {
            const F = $r();
            return F.position.set(_, 0, y), F;
          });
        else if (S.type === z.Bookshelf)
          this.placeProp(`shelf:${m}`, "s", () => {
            const F = Nr();
            return F.position.set(_, 0, y), F;
          });
        else if (S.type === z.IronBars && t.works?.gates?.some((F) => F.wx === _ && F.wy === y || F.x === _ && F.y === y)) {
          const F = t.works.gates.find((V) => V.wx === _ && V.wy === y);
          if (F) {
            const V = F.down ? "down" : F.winding ? "winding" : "ready";
            this.placeProp(`winch:${m}`, V, () => n(Jh(V), _, y));
          }
        } else if (S.type === z.IronBars)
          this.placeProp(`bars:${m}`, "i", () => {
            const F = Ur();
            return F.position.set(_, 0, y), F;
          });
        else if (S.type === z.Crystal) {
          const F = !!t.works?.glow?.[I];
          this.placeProp(`crys:${m}`, `${T ? "c~" : "c"}${F}`, () => {
            const V = Hr(F);
            return V.position.set(_, 0, y), k(V);
          });
        } else if (S.type === z.Statue && !this.landmarkBody.has(y * t.width + _)) {
          const F = t.works?.watchers?.find((V) => V.x === _ && V.y === y);
          this.placeProp(`statue:${m}`, `${T ? "s~" : "s"}${F ? `w${!!F.rest}` : ""}`, () => {
            const V = F ? Qh(F.dx, F.dy, !!F.rest) : rn();
            return V.position.set(_, 0, y), k(V);
          });
        } else if (S.type === z.PylonInactive || S.type === z.PylonActive)
          this.placeProp(`pylon:${m}`, `${S.type}`, () => {
            const F = jr(S.type === z.PylonActive);
            return F.position.set(_, 0, y), S.type === z.PylonActive && (F.userData.bob = _ + y), F;
          });
        else if (S.type === z.Floor && t.region === "sewers") {
          const F = (_ * 73856093 ^ y * 19349663) >>> 0, V = _ > 0 && u(_ - 1, y) === z.Water || _ + 1 < t.width && u(_ + 1, y) === z.Water || y > 0 && u(_, y - 1) === z.Water || y + 1 < t.height && u(_, y + 1) === z.Water, K = y > 0 && u(_, y - 1) === z.Wall;
          V && F % 7 === 0 ? this.placeProp(`grate:${m}`, "g", () => {
            const Y = new h.Mesh(Ro(), rs());
            return Y.position.set(_, 6e-3, y), Y.scale.setScalar(0.84), Y;
          }) : K && F % 11 === 0 && this.placeProp(`shroom:${m}`, "m", () => {
            const Y = new h.Mesh(Go(!1), hi());
            return Y.position.set(_ + (F % 5 - 2) * 0.12, 0, y - 0.38), Y;
          });
        } else if (S.type === z.TrapRevealed) {
          const F = S.trap?.kind || "dart";
          this.placeProp(`trap:${m}`, `t:${F}`, () => {
            const V = Eo(F);
            return V.position.set(_, 0, y), V;
          });
        } else if (S.type === z.LeverOff || S.type === z.LeverOn) {
          const F = t.puzzles?.some((V) => V.kind === "sluice" && V.leverX === _ && V.leverY === y) || t.rooms.some((V) => V.kind === "boss" && V.id === S.roomId);
          this.placeProp(`lever:${m}`, `${S.type}:${F}`, () => {
            const V = F ? Xr(S.type === z.LeverOn) : Yr(S.type === z.LeverOn);
            return V.position.set(_, 0, y), V;
          });
        } else if (S.type === z.PressurePlate)
          this.placeProp(`plate:${m}`, "p", () => {
            const F = Kr();
            return F.position.set(_, 0, y), F;
          });
        else if (S.type === z.PushBlock)
          this.placeProp(`push:${m}`, "p", () => {
            const F = qr();
            return F.position.set(_, 0, y), F;
          });
        else if (S.type === z.SealedDoor)
          this.placeProp(`seal:${m}`, `g:${u(_ - 1, y) === z.Wall}:${u(_ + 1, y) === z.Wall}`, () => {
            const F = _ > 0 && u(_ - 1, y) === z.Wall, V = _ < t.width - 1 && u(_ + 1, y) === z.Wall, K = Qr();
            return K.position.set(_, 0, y), K.rotation.y = F || V ? 0 : Math.PI / 2, K;
          });
        else if (S.type === z.VaultGate) {
          const F = t.puzzles?.some((K) => K.kind === "sluice" && K.gateX === _ && K.gateY === y), V = u(_ - 1, y) === z.Wall || u(_ + 1, y) === z.Wall;
          this.placeProp(`gate:${m}`, `g:${F}:${V}`, () => {
            const K = mo(F);
            return K.position.set(_, 0, y), K.rotation.y = V ? 0 : Math.PI / 2, K;
          });
        } else S.type === z.CollapsingBridge && (c.push({ x: _, y }), this.placeProp(`plank:${m}`, "p", () => {
          const F = Zr();
          F.position.set(_, 0, y);
          const V = (K, Y) => K >= 0 && Y >= 0 && K < t.width && Y < t.height && u(K, Y) === z.Chasm;
          return (V(_, y - 1) || V(_, y + 1)) && (F.rotation.y = Math.PI / 2), F;
        }));
        if (S.visible && S.bonePile && this.placeProp(`bone:${m}`, `b:${S.bonePile}`, () => {
          const F = new h.Mesh(Yl(), hi());
          return F.position.set(_, 0, y), F.rotation.y = (_ * 5 + y * 3) % 6, F;
        }), S.visible && S.fire > 0) {
          this.placeProp(`fire:${m}`, "f", () => {
            const V = new h.Group();
            V.position.set(_, 0, y);
            const K = _ * 7.31 + y * 3.17, Y = (Z) => {
              const mt = o(Z).clone();
              return mt.userData = { fireClone: !0 }, mt;
            }, W = Y("fireBedMat"), L = Y("fireGlowMat"), H = Y("emberMat");
            V.userData.fireMats = { bed: W, glow: L, ember: H }, V.userData.fireLife = ah(S.fire), V.userData.fireKey = `fire:${m}`;
            const ot = new h.Mesh(s("fireBedGeo"), W);
            ot.position.y = 0.012;
            const et = new h.Mesh(s("fireBedGeo"), L);
            et.position.y = 0.016, et.scale.setScalar(1.1), V.userData.fireGlow = et, V.userData.firePhase = K, V.add(ot, et);
            const pt = this.gfxQuality === "low" || ze();
            for (let Z = 0; Z < (pt ? 2 : 5); Z++) {
              const mt = K + Z * 1.26, yt = new h.Mesh(s("emberGeo"), H);
              yt.position.set(Math.cos(mt) * (0.12 + Z % 3 * 0.07), 0.02, Math.sin(mt) * (0.12 + Z % 3 * 0.07)), yt.rotation.set(mt, mt * 2, 0), V.add(yt);
            }
            const Mt = [], j = (Z, mt, yt, ps, Zs, so) => {
              const ve = new h.Mesh(s(Z), o(mt));
              ve.position.set(yt, 0.02, ps), ve.scale.set(Zs, so, Zs), ve.userData.base = [Zs, so], ve.userData.ph = K + Mt.length * 1.7, ve.renderOrder = 3, V.add(ve), Mt.push(ve);
            };
            if (j("fireGeo", "fireMat", 0, 0, 1.05, 1), !pt) {
              for (let Z = 0; Z < 3; Z++) {
                const mt = K + Z * 2.09;
                j("fireGeo", "fireMidMat", Math.cos(mt) * 0.12, Math.sin(mt) * 0.12, 0.6, 0.55 + Z * 37 % 3 * 0.12);
              }
              j("fireGeo", "fireMidMat", 0, 0, 0.7, 0.85);
            }
            return j("fireCoreGeo", "fireCoreMat", 0, 0, 1, 1), V.userData.fireLayers = Mt, V;
          });
          const F = this.propMap.get(`fire:${m}`)?.obj.userData.fireLife;
          F && nh(F, S.fire), this.scorchTiles.delete(m);
        } else S.visible && this.scorchTiles.has(m) && S.type !== z.Water && !this.propMap.has(`fire:${m}`) && this.placeProp(`scorch:${m}`, "s", () => {
          const F = new h.Mesh(s("fireBedGeo"), o("scorchMat"));
          return F.position.set(_, 9e-3, y), F.rotation.y = (_ * 1.7 + y * 2.3) % Math.PI, F.scale.setScalar(0.85), F;
        });
        if (S.visible && S.toxicGas > 0.5) {
          const F = Math.min(10, Math.round(S.toxicGas)), V = r && Math.max(Math.abs(_ - l.x), Math.abs(y - l.y)) <= 2 && S.toxicGas > 0.8;
          this.placeProp(`gas:${m}`, `${F}:${V}`, () => {
            const K = Jr(_ * 7 + y, S.toxicGas, V);
            return K.position.set(_, 0, y), K;
          });
        }
        if (S.visible && (S.steam ?? 0) > 0) {
          const F = S.steam ?? 0;
          this.placeProp(`steam:${m}`, `${F}`, () => {
            const V = tl(_ * 11 + y, F);
            return V.position.set(_, 0, y), V;
          });
        }
        if (S.visible && (S.ward ?? 0) > 0) {
          const F = Math.min(8, S.ward), V = Lu((K, Y) => (t.tiles[Y * t.width + K]?.ward ?? 0) > 0, _, y);
          this.placeProp(`ward:${m}`, `${F}:${V.join(";")}`, () => {
            const K = Fu(F, V);
            return K.position.set(_, 0, y), K;
          });
        }
        if (S.visible && S.type === z.Ice) {
          const F = (S.ice ?? 0) <= c0;
          this.placeProp(`ice:${m}`, `${F}`, () => n(wo(I, F), _, y));
        }
        const A = t.works?.gates?.find((F) => F.x === _ && F.y === y);
        A && this.placeProp(`dropgate:${m}`, `${!!A.down}`, () => {
          const F = n(tc(!!A.down), _, y);
          return F.rotation.y = sc(t, _, y) ? 0 : Math.PI / 2, F;
        });
        const D = t.works?.vents?.find((F) => F.x === _ && F.y === y);
        D && this.placeProp(`vent:${m}`, `${S.heat ?? 0}:${!!D.iced}`, () => n(ec(S.heat ?? 0, !!D.iced, I), _, y));
        const G = S.visible ? t.seeps?.find((F) => F.x === _ && F.y === y) : void 0;
        if (G && this.placeProp(`seep:${m}`, G.state ?? "open", () => {
          const F = Eo("toxic_vent");
          return G.state === "iced" && F.add(wo(I, !1)), n(F, _, y);
        }), S.visible && (S.oil ?? 0) > 0) {
          const F = S.oil ?? 0;
          this.placeProp(`oil:${m}`, `${F}`, () => {
            const V = el(_ * 13 + y, F);
            return V.position.set(_, 0, y), V;
          });
        }
        const O = t.flares?.find((F) => F.x === _ && F.y === y && F.turns > 0);
        S.visible && O && this.placeProp(`flare:${m}`, O.candle ? `candle${O.turns <= 8 ? ":low" : ""}` : `${O.turns}`, () => {
          const F = O.candle ? sl(O.turns <= 8) : il(_ * 17 + y, O.turns);
          return F.position.set(_, 0, y), F;
        });
        const U = d.find((F) => F.x === _ && F.y === y);
        U && this.placeProp(`gloam:${m}`, U.kind, () => {
          const F = ol(U.kind);
          return F.position.set(_, 0.03, y), F;
        });
        const X = t.signs?.find((F) => F.x === _ && F.y === y);
        if (X) {
          const F = d0(X.id)?.by ?? "flame";
          this.placeProp(`sign:${m}`, `${F}:${!!X.read}`, () => {
            const V = Yd(F, !!X.read, _ * 7919 + y * 104729);
            return V.position.set(_, 0.026, y), V;
          });
        }
        if (S.type === z.DoorSecret) {
          const F = [
            { dx: 1, dz: 0 },
            { dx: -1, dz: 0 },
            { dx: 0, dz: 1 },
            { dx: 0, dz: -1 }
          ];
          for (const V of F) {
            const K = _ + V.dx, Y = y + V.dz;
            if (K < 0 || Y < 0 || K >= t.width || Y >= t.height) continue;
            const W = t.tiles[Y * t.width + K], L = u(K, Y);
            if (!(!W || !W.explored || L < 0 || L === z.Wall || L === z.Void || L === z.DoorSecret)) {
              this.placeProp(`crack:${m}`, `${V.dx},${V.dz}`, () => {
                const H = new h.Mesh(th((_ + y) % 3), o("crackMat"));
                return H.rotation.y = Math.atan2(V.dx, V.dz), H.position.set(_ + V.dx * 0.512, 0.52, y + V.dz * 0.512), H;
              }), W.visible && this.placeProp(`draft:${m}`, `${V.dx},${V.dz}`, () => {
                const H = o("draftMat").clone();
                H.userData.shared = !1;
                const ot = new h.Mesh(s("draftGeo"), H);
                return ot.position.set(_ + V.dx * 0.54, 0.42, y + V.dz * 0.54), ot.userData.secretDraft = {
                  bx: _ + V.dx * 0.52,
                  bz: y + V.dz * 0.52,
                  dx: V.dx,
                  dz: V.dz,
                  phase: (_ * 1.7 + y * 2.3) % 6.28
                }, ot;
              });
              break;
            }
          }
        }
      }
    if (this.propOriginIdx = -1, c.length) {
      const y = c.map(({ x: I, y: S }) => `${I},${S}`).join(";");
      this.placeProp("rim:batch", y, () => oh(c, s("rimGeo"), o("rimMat")));
      const _ = Zl(c, (I, S) => {
        const m = u(I, S);
        return m < 0 || m === z.Void ? null : m === z.Chasm || m === z.CollapsingBridge;
      });
      this.placeProp("rimedge:batch", _.map((I) => `${I.x},${I.y},${I.dx},${I.dy}`).join(";"), () => Jl(_));
    }
    for (const y of t.chests)
      !t.tiles[y.y * t.width + y.x]?.visible || y.opened && y.isMimic || (this.propOriginIdx = y.y * t.width + y.x, this.placeProp(`chest:${y.id}`, `${y.x},${y.y}:${y.opened}:${!!y.isMimic}:${!!y.cursed}`, () => {
        const I = al(y.opened, !!y.isMimic), S = `${y.x},${y.y}`;
        I.userData.chestTile = S;
        const m = this.chestOpenAnims.get(S);
        if (m && y.opened && (I.userData.chestLid.rotation.x = yo(m.age * m.speed)), y.cursed && !y.opened) {
          const T = new h.Mesh(
            new h.RingGeometry(0.36, 0.44, 6),
            new h.MeshBasicMaterial({ color: 9133302, side: h.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: 0.55, depthWrite: !1 })
          );
          T.rotation.x = -Math.PI / 2, T.position.y = 0.025, I.add(T);
        }
        return I.position.set(y.x, 0, y.y), I;
      }));
    for (const y of t.shrines ?? [])
      t.tiles[y.y * t.width + y.x]?.visible && (this.propOriginIdx = y.y * t.width + y.x, this.placeProp(`shrine:${y.x},${y.y}`, `${y.kind}:${y.used}:${!!y.isMimic}`, () => {
        const I = nl(y.kind, y.used);
        if (!y.used && y.isMimic) {
          const S = new h.Mesh(
            new h.RingGeometry(0.32, 0.42, 24),
            new h.MeshBasicMaterial({ color: 15680580, side: h.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: 0.45, depthWrite: !1 })
          );
          S.rotation.x = -Math.PI / 2, S.position.y = 0.025, I.add(S);
        }
        return I.position.set(y.x, 0, y.y), I;
      }));
    for (const y of t.stations ?? []) {
      const _ = y.y * t.width + y.x;
      t.tiles[_]?.explored && (this.propOriginIdx = _, this.placeProp(`station:${y.id}`, `${y.kind}:${y.used}`, () => n(Bd(y.kind, y.used), y.x, y.y)));
    }
    for (const y of t.campfires ?? []) {
      const _ = y.y * t.width + y.x;
      !t.tiles[_]?.explored || t.strange?.x === y.x && t.strange.y === y.y || (this.propOriginIdx = _, this.placeProp(`campfire:${y.id}`, "", () => n(Od(), y.x, y.y)), t.tiles[_].visible && (this.placeProp(`campflame:${y.id}`, "", () => n(Wd(y.x * 1.7 + y.y), y.x, y.y)), y.npc && !y.npc.traded && this.placeProp(`camper:${y.id}`, y.npc.name, () => {
        const I = Li(y.npc.name);
        return I.position.set(y.x + 0.34, 0, y.y - 0.3), I.userData.phase = y.x + y.y, I;
      })));
    }
    for (const y of t.weakWalls ?? []) {
      if (y.breached || !y.seen) continue;
      const _ = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([I, S]) => {
        const m = t.tiles[(y.y + S) * t.width + y.x + I];
        return m?.explored && sn(m.type);
      });
      _.length && (this.propOriginIdx = (y.y + _[0][1]) * t.width + y.x + _[0][0], this.placeProp(`weakwall:${y.x},${y.y}`, _.join(";"), () => n(Vd(_.map(([I, S]) => ({ dx: I, dz: S }))), y.x, y.y)));
    }
    for (const y of t.barrels ?? [])
      !y.intact || !t.tiles[y.y * t.width + y.x]?.visible || (this.propOriginIdx = y.y * t.width + y.x, this.placeProp(`barrel:${y.x},${y.y}`, `${y.kind}`, () => {
        const I = an(y.kind);
        return I.position.set(y.x, 0, y.y), I;
      }));
    for (const y of t.groundItems) {
      if (!t.tiles[y.y * t.width + y.x]?.visible) continue;
      this.propOriginIdx = y.y * t.width + y.x;
      const I = this.engine.getItemDisplayColor(y.item);
      this.placeProp(`item:${y.item.id}`, `${y.x},${y.y}:${I}:${y.item.templateId}:${y.item.quantity}`, () => {
        const S = ti(Mo(y.item, I));
        return S.position.set(y.x, 0, y.y), S.userData.bob = y.x * 2 + y.y, S;
      });
    }
    const f = /* @__PURE__ */ new Map();
    for (const y of t.shopItems) f.set(y.y * t.width + y.x, y);
    const g = t.merchant ? new Set(t.merchant.slots.map((y) => y.y * t.width + y.x)) : null;
    for (const y of t.rooms) {
      if (y.kind !== "shop" || t.merchant?.closed) continue;
      const _ = [];
      let I = !1;
      for (let T = y.y + 1; T < y.y + y.h - 1; T++)
        for (let k = y.x + 1; k < y.x + y.w - 1; k++) {
          const A = T * t.width + k;
          t.tiles[A]?.explored && this.visualTileTypes[A] !== 0 && (I = !0), t.tiles[A]?.type === z.Floor && (g ? g.has(A) : f.has(A)) && _.push(A);
        }
      if (!I) continue;
      this.propOriginIdx = -1, this.placeProp(`shop:rug:${y.id}`, `${y.x},${y.y},${y.w},${y.h}`, () => {
        const T = ti(Dd(Math.max(1, y.w - 2.4), Math.max(1, y.h - 2.4)));
        return T.position.set(y.x + (y.w - 1) / 2, 0, y.y + (y.h - 1) / 2), T;
      }), _.forEach((T, k) => {
        const A = T % t.width, D = Math.floor(T / t.width), G = f.get(T);
        t.tiles[T]?.visible && (this.propOriginIdx = T, this.placeProp(`shop:stall:${T}`, G ? `${G.price}:${G.originalPrice ?? ""}:${G.showpiece ?? ""}` : "sold", () => {
          const O = _d(G?.price, G?.isDeal ? G.originalPrice : void 0, k, G?.showpiece);
          return O.position.set(A, 0, D), O;
        }));
      });
      const S = u0(t, y), m = S ? S.y * t.width + S.x : -1;
      if (m >= 0 && t.tiles[m]?.visible) {
        this.propOriginIdx = m;
        const T = m % t.width, k = Math.floor(m / t.width), A = t.merchant?.kind;
        this.placeProp(`shop:merchant:${y.id}`, `${T},${k},${A ?? ""}`, () => {
          const D = Td(A);
          return D.position.set(T + 0.22, 0, k + 0.22), D.userData.phase = T * 1.3 + k, D;
        });
      }
    }
    for (const y of t.shopItems) {
      if (!t.tiles[y.y * t.width + y.x]?.visible) continue;
      this.propOriginIdx = y.y * t.width + y.x;
      const I = this.engine.getItemDisplayColor(y.item);
      this.placeProp(`shop:${y.item.id}`, `${y.x},${y.y}:${I}`, () => {
        const S = ti(Mo(y.item, I));
        return S.position.set(y.x - 0.06, Kt + 0.04, y.y - 0.06), S.scale.setScalar(0.85), S.userData.bob = y.x + y.y, S.userData.bobBase = Kt + 0.04, S.userData.bobAmp = 0.03, S;
      });
    }
    if (t.questNpc && !t.questNpc.rewardClaimed) {
      const y = t.questNpc;
      t.tiles[y.y * t.width + y.x]?.visible && (this.propOriginIdx = y.y * t.width + y.x, this.placeProp("npc", `${y.x},${y.y}:${y.npcName}`, () => {
        const I = Sd(y.npcName);
        return I.position.set(y.x, 0, y.y), I.userData.phase = y.x * 1.3 + y.y, I;
      }));
    }
    for (const y of t.sconces ?? [])
      t.tiles[y.fy * t.width + y.fx]?.visible && (this.propOriginIdx = y.fy * t.width + y.fx, this.placeProp(`sconce:${y.id}`, `${y.lit}`, () => {
        const I = rl(y.lit, y.fx - y.x, y.fy - y.y);
        return I.position.set(y.x, 0, y.y), I;
      }));
    const p = t.inscription;
    p?.seen && (this.propOriginIdx = p.fy * t.width + p.fx, this.placeProp("inscription", `${p.entry}:${!!p.read}:${p.x},${p.y}`, () => {
      const y = ll(p0(p), !!p.read, p.fx - p.x, p.fy - p.y);
      return y.position.set(p.x, 0, p.y), y;
    }));
    const M = t.wayside;
    M && (t.tiles[M.fy * t.width + M.fx]?.visible || t.tiles[M.y * t.width + M.x]?.visible) && (this.propOriginIdx = M.fy * t.width + M.fx, this.placeProp(`wayside:${M.id}`, `${M.kind}:${!!M.used}`, () => {
      const y = hl(M.kind, !!M.used, M.fx - M.x, M.fy - M.y);
      return y.position.set(M.x, 0, M.y), y;
    }));
    const b = t.strange;
    b && t.tiles[b.y * t.width + b.x]?.explored && (this.propOriginIdx = b.y * t.width + b.x, this.placeProp(`strange:${b.id}`, `${!!b.done}`, () => {
      const y = Ud(b.id, !!b.done);
      return y.position.set(b.x, 0, b.y), y;
    }));
    const P = t.legacy;
    P && t.tiles[P.y * t.width + P.x]?.explored && (this.propOriginIdx = P.y * t.width + P.x, this.placeProp(`legacy:${P.who.id}`, "", () => {
      const y = Qd(f0(P.who.id));
      return y.position.set(P.x, 0, P.y), y;
    }));
    for (const y of t.ways ?? [])
      !y.seen || y.open || !t.tiles[y.fy * t.width + y.fx]?.explored || (this.propOriginIdx = y.fy * t.width + y.fx, this.placeProp(`way:${y.id}`, `${y.worked ?? 0}`, () => {
        const _ = $d(y.id, (y.worked ?? 0) > 0, y.fx - y.x, y.fy - y.y);
        return _.position.set(y.x, 0, y.y), _;
      }));
    const w = t.meeting;
    w && !(w.done && m0(w.id)?.leaves) && t.tiles[w.y * t.width + w.x]?.explored && (this.propOriginIdx = w.y * t.width + w.x, this.placeProp(`meeting:${w.id}`, `${!!w.done}`, () => {
      const y = Nd(w.id, !!w.done);
      return y.position.set(w.x, 0, w.y), y;
    }));
    const C = t.veiled;
    if (C?.seen && t.tiles[C.fy * t.width + C.fx]?.visible) {
      const y = g0(this.engine.state.hero);
      this.propOriginIdx = C.fy * t.width + C.fx, this.placeProp(`veiled:${C.kind}`, `${!!C.used}:${y}`, () => {
        const _ = Hd(C.kind, !!C.used, y, C.fx - C.x, C.fy - C.y);
        return _.position.set(C.x, 0, C.y), _;
      });
    }
    for (const y of t.power?.sockets ?? []) {
      if (!t.tiles[y.fy * t.width + y.fx]?.visible) continue;
      this.propOriginIdx = y.fy * t.width + y.fx;
      const _ = w0[y.kind].cost, I = t.power.left >= _;
      this.placeProp(`socket:${y.kind}`, `${!!y.on}:${I}`, () => {
        const S = Oc(y.kind, _, !!y.on, I, y.fx - y.x, y.fy - y.y);
        return S.position.set(y.x, 0, y.y), S;
      });
    }
    if (t.breathing) {
      const y = y0(t.breathing);
      for (const [_, I, S, m, T] of [
        ["now", y.now, "aoe", 11006928, 0.55],
        ["next", y.next, "hover", 16639626, y.inTurns <= 1 ? 0.95 : 0.6]
      ])
        t.tiles[I.y * t.width + I.x]?.visible && (this.propOriginIdx = I.y * t.width + I.x, this.placeProp(`breath:${_}`, `${I.x},${I.y}:${T}`, () => {
          const k = Zt(S, m, 2.9, T);
          return k.rotation.x = -Math.PI / 2, k.position.set(I.x, 0.05, I.y), k;
        }));
    }
    const R = t.explorer;
    R && R.state === "waiting" && t.tiles[R.y * t.width + R.x]?.visible && (this.propOriginIdx = R.y * t.width + R.x, this.placeProp("explorer", `${R.x},${R.y}`, () => {
      const y = Pd();
      return y.position.set(R.x, 0.02, R.y), y;
    }));
    const E = t.questNpc;
    if (E && E.prisonerX !== void 0 && E.prisonerY !== void 0 && !E.prisonerFreed) {
      const y = E.prisonerX, _ = E.prisonerY;
      t.tiles[_ * t.width + y]?.visible && (this.propOriginIdx = _ * t.width + y, this.placeProp("prisoner", `${y},${_}`, () => {
        const I = vd();
        return I.position.set(y, 0.02, _), I;
      }));
    }
    for (const [y, _] of this.propMap) {
      if (this.propSeen.has(y)) continue;
      const I = t.tiles[_.idx];
      if (!(y.startsWith("fire:") || y.startsWith("gas:") || y.startsWith("draft:")) && I?.explored && !I.visible) continue;
      const m = _.obj.userData.fireLife;
      if (m && I?.visible && m.outAge < ch) {
        rh(m), this.propSeen.add(y);
        continue;
      }
      this.propsGroup.remove(_.obj), xt(_.obj), this.propMap.delete(y), this.propStats.removed++;
    }
  }
  /** An additive pool of light lying on the floor (a spell's glow, the level-up's warmth); caller owns it. */
  floorGlow(t, e, s, o, a) {
    const n = Jt("glow", s, o, a), r = n.material;
    return r.blending = h.AdditiveBlending, r.depthWrite = !1, n.rotation.x = -Math.PI / 2, n.position.set(t, 0.035, e), n.renderOrder = 3, this.fxGroup.add(n), n;
  }
  /** A turning rune circle on the floor that spreads and fades (level-up). */
  spawnRune(t, e, s, o, a, n, r, l) {
    const c = Jt("rune", s, o, 0), d = c.material;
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
    return this.tmpV3.set(t, 0.3, e).project(this.rig.view), Math.max(-1, Math.min(1, this.tmpV3.x));
  }
  /** The preset of the pool under a point this viewer can see, or null off the water. */
  onWater(t, e) {
    const s = this.engine.getFloor(), o = Math.round(t), a = Math.round(e);
    if (o < 0 || a < 0 || o >= s.width || a >= s.height) return null;
    const n = a * s.width + o, r = s.tiles[n];
    return !r?.visible || r.type !== z.Water ? null : xn[Qs[this.waterPresets[n]] ?? "sewer"];
  }
  /** One footfall in water: a ring that leans the way the body moves, and droplets kicked ahead of it. */
  wadeFx(t, e, s, o, a, n) {
    const r = this.onWater(e, s);
    if (!r) return;
    const l = t.root.userData.gait === "hover", c = fs(t.kind ?? ""), d = Math.max(0.6, Math.min(2, t.baseScale)) * (c === "stone" || c === "metal" ? 1.4 : 1), u = d >= 1.3, f = Math.hypot(o, a) || 1, g = t.root.userData.waterFoot = (t.root.userData.waterFoot ?? 1) * -1;
    this.waterRings.add(e - a / f * 0.09 * g, s + o / f * 0.09 * g, (l ? 0.12 : 0.34 * d) * (n ? 1.5 : 1), o, a), !(l || this.particleQuality === "low") && (it(this.pool, "water", { x: e, y: Xt, z: s, dx: o / f * 0.7, dz: a / f * 0.7, color: r.splash, intensity: (n ? 0.8 : 0.4) * d, scale: 0.5 + 0.12 * d }), u && t !== this.heroVisual && this.splashCue(e, s, n ? 0.7 : 0.45));
  }
  /** Something struck or fell into water: a ring and a splash by its weight. Several cues for one blow count once. */
  waterImpact(t, e, s, o = 0, a = 0) {
    const n = this.onWater(t, e);
    if (!n || this.reduceMotion) return;
    const r = this.lastSplash;
    if (this.elapsed - r.at < 0.12 && Math.hypot(r.x - t, r.z - e) < 0.6) return;
    this.lastSplash = { x: t, z: e, at: this.elapsed }, this.waterRings.add(t, e, s, o, a);
    const l = Math.hypot(o, a) || 1;
    this.combatParticles && it(this.pool, "water", { x: t, y: Xt, z: e, dx: o / l * 0.5, dz: a / l * 0.5, color: n.splash, intensity: (0.5 + s) * this.combatParticleIntensity * (this.particleQuality === "low" ? 0.5 : 1), scale: 0.6 + s * 0.5 }), this.splashCue(t, e, Math.min(1, s));
  }
  splashCue(t, e, s) {
    const o = this.heroVisual.root.position, a = 1 - Math.hypot(t - o.x, e - o.z) / 10;
    a > 0 && this.callbacks.onAmbientCue?.("splash", this.panOf(t, e), s * a);
  }
  ripple(t, e, s, o = 0.012) {
    if (!ts(this.engine.getFloor(), t, e, 0.03)) return;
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
      if (!ts(e, a.mesh.position.x, a.mesh.position.z, d)) {
        a.mesh.visible = !1;
        continue;
      }
      a.mesh.scale.setScalar(d), a.mesh.material.opacity = 0.42 * (1 - l) * (1 - l);
    }
    if (this.ambientTimer -= t, this.ambientTimer <= 0 && this.callbacks.onAmbientField) {
      this.ambientTimer = 0.4;
      let a = 1 / 0, n = s.x, r = s.z;
      for (const P of this.torchLights) {
        if (!P.flame.visible) continue;
        const w = Math.hypot(P.x - s.x, P.y - s.z);
        w < a && (a = w, n = P.x, r = P.y);
      }
      for (const P of this.themeGlows) {
        if (P.flick < 0.9 || P.size < 1 || !e.tiles[P.idx]?.visible) continue;
        const w = Math.hypot(P.x - s.x, P.z - s.z);
        w < a && (a = w, n = P.x, r = P.z);
      }
      let l = 0;
      for (const P of this.waterCoords)
        Math.abs(P.x - s.x) > 5 || Math.abs(P.y - s.z) > 5 || e.tiles[P.idx].visible && l++;
      const c = Math.round(s.x), d = Math.round(s.z), u = e.tiles[d * e.width + c], f = u && u.roomId >= 0 ? e.rooms.find((P) => P.id === u.roomId) : void 0, g = e.landmark;
      let p, M = 0, b = 0;
      if (g?.found) {
        const P = g.x + (g.w - 1) / 2, w = g.y + (g.h - 1) / 2, C = Math.hypot(P - s.x, w - s.z);
        C < 10 && (p = M0(g.id)?.sound, M = Math.max(0, 1 - C / 10), b = this.panOf(P, w));
      }
      this.callbacks.onAmbientField({
        landmark: p,
        landmarkNear: M,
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
        u ? this.waterRings.add(n.x, n.z, 0.2) : this.ripple(n.x, n.z, 0.22), it(this.pool, "water", { x: n.x, y: u ? Xt : 0, z: n.z, color: u?.splash, intensity: 0.25, scale: 0.45 });
      }
      const d = Math.hypot(n.x - s.x, n.z - s.z);
      d < 9 && this.callbacks.onAmbientCue?.("drip", this.panOf(n.x, n.z), 1 - d / 9);
    }
    if (!this.atmosphereEnabled || this.particleQuality === "low" || this.reduceMotion) return;
    const o = Ac(this.particleQuality, ze());
    if (this.moteSpawnAccum += t, this.moteSpawnAccum >= 0.35) {
      this.moteSpawnAccum = 0;
      const a = Math.round(s.x), n = Math.round(s.z), r = a >= 0 && n >= 0 && a < e.width && n < e.height ? e.tiles[n * e.width + a] : void 0, l = r && r.roomId >= 0 ? this.roomThemes.get(r.roomId) : void 0;
      if (this.builtRegion === "halls" && o.ashEmbers > 0) {
        const c = Math.max(1, Math.round(o.ashEmbers / 14));
        for (let d = 0; d < c; d++) {
          const u = s.x + (Math.random() - 0.5) * 9, f = s.z + (Math.random() - 0.5) * 9, g = Math.round(u), p = Math.round(f), M = g >= 0 && p >= 0 && g < e.width && p < e.height ? e.tiles[p * e.width + g] : void 0;
          if (!M?.visible || M.type === z.Wall || M.type === z.Chasm) continue;
          const b = d % 2 === 0;
          this.pool.emit(u, 0.12 + Math.random() * 0.4, f, (Math.random() - 0.5) * 0.18, 0.45 + Math.random() * 0.4, (Math.random() - 0.5) * 0.18, b ? 7893356 : 16347926, b ? 0.045 : 0.036, 1.8 + Math.random() * 0.8, -0.18, { shape: "soft", turbulence: 0.22, opacity: b ? 0.42 : 0.72 });
        }
      } else if (o.dustMotes > 0 && (l === "collapsed" || l === "shrine" || this.builtRegion === "prison" || this.builtRegion === "metropolis")) {
        const c = Math.max(1, Math.round(o.dustMotes / 12));
        for (let d = 0; d < c; d++) {
          const u = s.x + (Math.random() - 0.5) * 7.5, f = s.z + (Math.random() - 0.5) * 7.5, g = Math.round(u), p = Math.round(f), M = g >= 0 && p >= 0 && g < e.width && p < e.height ? e.tiles[p * e.width + g] : void 0;
          !M?.visible || M.type === z.Wall || M.type === z.Chasm || this.pool.emit(u, 0.45 + Math.random() * 1.15, f, (Math.random() - 0.5) * 0.06, 0.04 + Math.random() * 0.06, (Math.random() - 0.5) * 0.06, 16708551, 0.032, 2.4 + Math.random() * 1, 0, { shape: "soft", turbulence: 0.15, opacity: 0.3 });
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
          const u = 1.7 + Math.random() * 0.4, f = Math.sqrt(2 * (u - Xt) / 9);
          this.pool.emit(r, u, l, 0, 0, 0, c.splash, 0.03, f + 0.02, 9), this.pendingDrips.push({ x: r, z: l, at: this.elapsed + f });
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
    const e = this.engine.getFloor(), s = this.engine.state.hero, o = cl(s);
    this.heroCloak && (o.hasCloak = !0);
    const a = s.equipment, n = `${s.heroClass}|${a.weapon?.templateId ?? ""}:${s.equipment.weapon?.level ?? 0}:${s.equipment.weapon?.enchant ?? ""}|${a.armor?.templateId ?? ""}:${s.equipment.armor?.tier ?? 1}:${s.equipment.armor?.level ?? 0}|${o.hasShield ? 1 : 0}:${o.hasHelm ? 1 : 0}:${o.hasCloak ? 1 : 0}:${o.hasLantern ? 1 : 0}:${o.lanternLit ? 1 : 0}|${this.heroCloak ?? ""}|${uo(a)}`;
    if (n !== this.heroEquipSig) {
      this.heroEquipSig = n;
      const d = this.heroVisual.root.position.clone(), u = this.heroVisual.body.rotation.y;
      if (this.actorsGroup.remove(this.heroVisual.root), xt(this.heroVisual.root), this.heroVisual = Xe(s.heroClass, a, 3718648, o), this.heroCloak) {
        const f = this.heroCloak;
        this.heroVisual.root.traverse((g) => {
          (g.name === "heroCape" || g.name === "equippedCloak") && g.material.color.set(f);
        });
      }
      this.heroVisual.root.position.copy(d), this.heroVisual.body.rotation.y = u, this.actorsGroup.add(this.heroVisual.root);
    }
    let r = this.actorPositions.get(s.id);
    !r || t ? (r = { curX: s.x, curZ: s.y, targetX: s.x, targetZ: s.y }, this.actorPositions.set(s.id, r), this.heroVisual.root.position.set(s.x, 0, s.y)) : (r.targetX = s.x, r.targetZ = s.y), mi(this.heroVisual.root, s.statuses, !0), this.knownDepth !== e.depth && (this.knownFoes = new Set(e.enemies.map((d) => d.id))), this.knownDepth = e.depth;
    const l = /* @__PURE__ */ new Set(), c = [...this.unseenFoes.keys()];
    this.unseenFoes.clear();
    for (const d of e.enemies) {
      if (d.hp <= 0) continue;
      l.add(d.id);
      const u = e.tiles[d.y * e.width + d.x];
      let f = this.actorPositions.get(d.id), g = !1;
      f || (this.actorPositions.set(d.id, f = { curX: d.x, curZ: d.y, targetX: d.x, targetZ: d.y }), g = !this.knownFoes.has(d.id) && ct(e, d.x, d.y), this.knownFoes.add(d.id));
      let p = this.enemyVisuals.get(d.id);
      if ((t || !p && !u?.visible) && (f.thrown = void 0, f.curX = d.x, f.curZ = d.y), f.targetX = d.x, f.targetZ = d.y, p)
        t && p.root.position.set(d.x, 0, d.y);
      else {
        if (!u?.visible) {
          this.unseenFoes.set(d.id, d);
          continue;
        }
        p = this.addEnemyVisual(d), g && (p.rise = 0, this.jumpFx(d.x, d.y, !0));
      }
      if (p.root.visible = !!u?.visible, p.wardenAura && (p.wardenAura.visible = !d.isAlly), p.root.userData.facing = d.facingX !== void 0 || d.facingY !== void 0 ? { x: d.facingX ?? 0, y: d.facingY ?? 0 } : null, p.hpBarBg && p.hpBarFill) {
        const b = Math.max(0.01, d.hp / d.maxHp), P = dl(d);
        p.hpBarBg.visible = P.visible, p.hpBarFill.material.color.setHex(P.color), p.hpBarFill.scale.x = b, p.hpBarFill.position.x = -(1 - b) * 0.29;
      }
      if (d.isBoss && p.stageWard && p.stageShards) {
        const b = d.bossPhase ?? 1;
        p.baseScale = d.scale * (1 + (b - 1) * 0.07), p.stageWard.visible = !!d.stageWard, p.stageShards.children.forEach((P, w) => P.visible = w < (b - 1) * 2);
      }
      if (d.isBoss && p.aspect && this.bossMood.set(d.id, x0(e, d).map((b) => b.id)), p.telegraphRing && (p.telegraphRing.visible = d.pumpedUp > 0, p.telegraphRing.material.color.setHex(d.pumpedUp >= 2 ? 15680580 : 3800852)), mi(p.root, d.statuses), p.root.userData.mood = Y0(d), p.statusRing) {
        const b = Gc(d.statuses);
        p.statusRing.visible = b !== null, b !== null && p.statusRing.material.color.setHex(b);
      }
      p.sleepSprite && (p.sleepSprite.visible = d.aiState === "sleeping");
      const M = u?.visible && this.engine.state.status === "playing" ? b0(d, e, this.engine.state.hero).kind : null;
      if (p.ready = M ? ul(M) : 0, p.aims = M === "ranged" || M === "pull", p.intentSprite) {
        const b = this.intentPips && M ? Gp(M) : null;
        if (p.intentSprite.visible = b !== null, b) {
          const P = p.intentSprite.material, w = xo(b);
          P.map !== w && (P.map = w, P.needsUpdate = !0);
        }
      }
      p.allyRing && (p.allyRing.visible = !!d.isAlly);
    }
    for (const d of c) !l.has(d) && !this.enemyVisuals.has(d) && this.actorPositions.delete(d);
    for (const [d, u] of this.enemyVisuals.entries())
      if (l.has(d))
        u.root.userData.goneAt !== void 0 && delete u.root.userData.goneAt;
      else {
        if (t) {
          this.dropEnemyVisual(d, u);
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
      const d = this.engine.state.hero;
      this.updateKickSpot(this.nearestThreat(d.x, d.y, 2) ?? d);
    }
  }
  addEnemyVisual(t) {
    const e = pl(t), s = this.actorPositions.get(t.id);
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
      a < s && !fl(o) && (s = a, e = o);
    }
    return e && ml(e), !!e;
  }
  /** Get something ready for later, if nothing has happened for a moment and nothing is waiting to be shown. */
  prepareAhead(t) {
    if (!this.openingDrawn || t - this.lastEventAt < 200 || t - this.lastPreparedAt < 90 || this.propsLate || this.contextLost) return;
    const e = this.postEnabled ? this.composerTarget : null;
    !this.firstPicture.askBeside(this.scene, this.rig.view, e) && !this.sculptAhead() && !this.callbacks.onQuiet?.() && !this.shaderWarmup.done && this.shaderWarmup.step(this.scene, this.rig.view, e), this.lastPreparedAt = performance.now();
  }
  dropEnemyVisual(t, e) {
    this.actorsGroup.remove(e.root), xt(e.root), this.enemyVisuals.delete(t), this.actorPositions.delete(t);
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
    const r = o.some((f) => f.severity === "critical"), l = s.windup?.pose === "command", c = new h.InstancedMesh(
      new h.PlaneGeometry(1, r ? 0.13 : 0.06).rotateX(-Math.PI / 2),
      new h.MeshBasicMaterial({ color: l ? 12891645 : r ? 16731453 : 16757575, transparent: !0, opacity: r ? 0.95 : 0.8, depthWrite: !1, toneMapped: !1 }),
      n.length
    ), d = new h.Matrix4(), u = new h.Matrix4().makeRotationY(Math.PI / 2);
    n.forEach((f, g) => {
      d.identity(), f.across || d.copy(u), d.setPosition(f.x, 0.05, f.z), c.setMatrixAt(g, d);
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
    const s = t ? S0(e, this.engine.state.hero) : [];
    if (this.fadeBrokenMarks(e, s), this.warnHero(s.find((o) => o.kind === "aoe" && o.x === this.engine.state.hero.x && o.y === this.engine.state.hero.y)?.severity ?? null), s.length !== 0) {
      this.outlineGuardianMarks(e, s);
      for (const o of s) {
        const a = this.enemyVisuals.get(o.sourceEnemyId);
        a && (o.severity === "critical" ? a.windupKind = "critical" : o.kind === "aoe" && a.windupKind !== "critical" ? a.windupKind = "aoe" : o.kind === "ranged" && a.windupKind === "none" ? a.windupKind = "ranged" : o.kind === "melee" && a.windupKind === "none" && (a.windupKind = "melee"));
        const n = o.kind === "aoe" ? o.severity === "critical" ? 14239534 : 12607791 : o.kind === "ranged" ? 12945978 : 11879727, r = o.severity === "critical" ? 0.92 : o.kind === "aoe" ? 0.78 : 0.68, l = o.kind === "ranged" ? "hazard_rune" : "hazard_cracked", c = Zt(l, n, o.kind === "ranged" ? 0.86 : 0.94, r);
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
          for (const f of u) {
            const g = new h.Mesh(f.geo, d);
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
    if (e && !this.heroWarning && (this.heroWarning = new h.Sprite(new h.SpriteMaterial({ map: xo("charge"), transparent: !0, depthTest: !1, toneMapped: !1 })), this.heroWarning.scale.set(0.46, 0.46, 1), this.heroWarning.renderOrder = 12), this.heroWarning && (this.heroWarning.visible = e, e && this.heroWarning.parent !== this.heroVisual.root && this.heroVisual.root.add(this.heroWarning), this.heroWarning.position.set(0, 1.42, 0)), !t) return;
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
        const c = Math.min(s.parts, Math.floor(s.age / 0.16) + 1), d = Math.max(0, Math.min(1, (s.age - r - 0.35) / 0.5));
        n.position.y = l || this.reduceMotion ? 0 : c / s.parts * 0.05 * (1 - d);
        const u = n.children[0].material, f = l ? 0 : Math.max(0, Math.min(1, (s.age - r) / 0.12)) * (1 - d);
        u.color.setHex(bo.color).lerp(new h.Color(s.color), f), u.emissive.setHex(bo.emissive).lerp(new h.Color(s.color), f * 0.8);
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
          const d = Zt("hazard_cracked", 9147297, 0.94, 0.6);
          d.rotation.x = -Math.PI / 2, d.position.set(l, 0.034, c), this.fxGroup.add(d), this.transientFx.push({ mesh: d, age: 0, life: 0.45, kind: "rune", peak: 0.6, grow: [1, 0.35] });
        }
    }
    this.markedBy = s;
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
        memory: ia(this.scene)
      }));
    } catch {
    }
    this.contextLost = !0, this.contextLossCount++, this.autoGov?.capAt(0), this.dropRehearsal(), this.programKeeper.clear(), this.shaderWarmup.reset(), this.firstPicture.restart(), this.gpuTimer?.dispose(), this.gpuTimer = null, this.recoveryBanner.show("Restoring dungeon view…"), this.callbacks.onContextLost?.({ quality: this.gfxQuality, sharp: this.sharp, elapsed: this.elapsed }), this.armContextWatch();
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
    this.gpuTimer = this.renderer.capabilities.isWebGL2 ? new Qo(t, io(ze(), this.gpuNameCached)) : null, window.clearTimeout(this.contextLostTimer), this.scene.traverse((r) => {
      const l = r.material, c = Array.isArray(l) ? l : l ? [l] : [];
      for (const d of c) {
        const u = d;
        for (const f of [u.map, u.normalMap, u.emissiveMap, u.roughnessMap, u.metalnessMap, u.alphaMap, u.aoMap, u.bumpMap, u.envMap])
          f && (f.needsUpdate = !0);
      }
    }), this.tileLight && (this.tileLight.texture.needsUpdate = !0), this.lavaMask && (this.lavaMask.texture.needsUpdate = !0), this.wallOcclusion && (this.wallOcclusion.texture.needsUpdate = !0), this.vision && (this.vision.texture.needsUpdate = !0), this.shoreTex && (this.shoreTex.needsUpdate = !0), this.waterField && (this.waterField.texture.needsUpdate = !0), this.textures.waterNormal.needsUpdate = !0, this.mistTex && (this.mistTex.needsUpdate = !0);
    const e = Math.max(1, this.container.clientWidth), s = Math.max(1, this.container.clientHeight), o = this.postEnabled ? e : 1, a = this.postEnabled ? s : 1, n = this.postEnabled ? this.composerTarget.samples : 0;
    this.composerTarget.dispose(), this.bloomPass.dispose(), this.outputPass.dispose(), this.composer.dispose(), this.composerTarget = new h.WebGLRenderTarget(o, a, { samples: n }), this.bloomPass = new xe(new h.Vector2(o, a), 0.16, 0.24, 0.88), this.composer = this.buildComposer(this.composerTarget), this.handleResize(), this.builtDepth = -1, this.shadowDirty = !0, this.singlePassDirty = !0, this.rebuildFloor(), this.poke(), this.recoveryBanner.hide(), this.callbacks.onContextRestored?.();
  }
  /**
   * On-device benchmark (§16): for each preset, render continuously for `seconds` while the camera orbits the hero
   * and particle bursts stand in for combat, then report rendered-frame timing and load. Restores quality and
   * camera afterwards; automatic quality step-down is held off while it runs. Presentation only.
   */
  async runBenchmark(t, e, s) {
    const o = this.gfxQuality, a = { ...this.graphicsOverrides }, n = this.rig.targetYaw, r = this.fpsAutoChecked, l = this.isModalPaused();
    l && this.setModalPaused(!1), this.fpsAutoChecked = !0, this.autoHold = !0, this.setEvenBeat(this.evenBeat);
    const c = [];
    try {
      for (let d = 0; d < t.length; d++) {
        const u = t[d];
        this.setGraphicsQuality(u, {}), await new Promise((R) => setTimeout(R, 1500));
        const f = [];
        let g = 0, p = 0, M = 0, b = 0, P = 0, w = 0;
        await new Promise((R) => {
          const E = (y) => {
            w || (w = y), b && f.push(y - b), b = y;
            const _ = (y - w) / 1e3;
            if (this.rig.targetYaw = n + _ * 0.35, this.poke(), _ - P >= 0.5) {
              P = _;
              const S = this.engine.state.hero, m = _ * 3;
              it(this.pool, _ % 2 < 1 ? "impactSparks" : "fire", { x: S.x + Math.cos(m), z: S.y + Math.sin(m), intensity: 2 });
            }
            const I = this.pacer.getPerfSnapshot();
            I.cpuMs && (g += I.cpuMs, p++), M = Math.max(M, this.pool.live), s?.(u, (d + Math.min(1, _ / e)) / t.length), _ >= e && f.length > 0 ? R() : requestAnimationFrame(E);
          };
          requestAnimationFrame(E);
        }), this.memoryEstimate = null;
        const C = this.getPerfStats();
        c.push({
          quality: u,
          seconds: e,
          frames: Ml(f),
          cpuMs: p ? Math.round(g / p * 10) / 10 : 0,
          gpuMs: C.gpuMs,
          calls: C.calls,
          triangles: C.triangles,
          resolution: C.resolution,
          memoryMiB: (C.memory.textureBytes + C.memory.geometryBytes + C.memory.targetBytes) / 1048576,
          peakParticles: M
        });
      }
    } finally {
      this.rig.targetYaw = n, this.fpsAutoChecked = r, this.setGraphicsQuality(o, a), this.autoHold = !1, this.setEvenBeat(this.evenBeat), this.autoGov?.sync(o, this.sharp, performance.now() / 1e3), l ? this.setModalPaused(!0) : this.poke();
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
    const e = this.rig.view;
    let s = 0;
    const o = (a) => {
      a && (a.root.getWorldPosition(this.lodPoint), s += xc(a.root, bc(e, this.lodPoint, this.lodBuffer.y), this.lodPixels));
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
      const r = this.renderer.shadowMap.enabled && this.dirLight.castShadow ? this.dirLight.shadow.mapSize.x * this.dirLight.shadow.mapSize.y * 4 : 0, l = this.postEnabled ? Tc(this.composerTarget) + n.x * n.y * 4 * 2 * (1 + 1 / 3) : 0, c = Math.round(n.x * n.y * 8 + r + l);
      this.memoryEstimate = { ...ia(this.scene), targetBytes: c, at: e };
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
          s && this.setGraphicsQuality(s, {}, !1), this.resetProps(), this.builtDepth = -1, this.rebuildFloor(), this.syncEntities(!0), this.rig.recenter(!0), this.poke(), this.callbacks.onRenderRecover?.(s);
          return;
        } catch (s) {
          console.error("[torchworn] in-place rebuild failed", s);
        }
      this.giveUp(t);
    }
  }
  /** Stop drawing and ask the host for a brand-new renderer. */
  giveUp(t) {
    this.crashed || (this.crashed = !0, gs(this, !1), this.callbacks.onOpening?.(!1), console.error("[torchworn] renderer gave up; host will rebuild it", t), this.callbacks.onRenderCrash?.(t));
  }
  frame(t) {
    !this.contextLost && this.renderer.getContext().isContextLost?.() && (this.contextLost = !0, this.armContextWatch()), this.openingSent && !this.openingDrawn && this.firstPicture.arrived(t) && (this.openingDrawn = !0, gs(this, !1));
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
    if (this.catchUp(), this.flushStaggered(a), !this.firstPicture.done) {
      if (La(this.scene), !this.firstPicture.step(t, this.scene, this.rig.view, this.postEnabled ? this.composerTarget : null)) {
        this.pacer.notYet();
        return;
      }
      this.openingDrawn = this.openingSent = !1;
    }
    const { frameSec: n, rawDt: r } = this.pacer.consumeFrameDelta(t);
    if (this.lastFrameSec = n, this.lastTime = t, !this.fpsAutoChecked && n > 1e-3 && n < 0.25 && (this.fpsSampleFrames += 1, this.fpsSampleTime += n, this.fpsSampleFrames >= 120 && (this.fpsAutoChecked = !0)), this.autoGov && !this.autoHold && !this.rehearsal) {
      const S = this.autoGov.sample(n, t / 1e3, s && this.lastFrameBusy, this.heldRate());
      S && this.rehearse(S, t);
    }
    (this.rehearsal || this.rehearsed) && this.stepRehearsal(t), this.lastFrameBusy = s;
    let l = r;
    this.hitStopTime > 0 && !this.reduceMotion && (this.hitStopTime = Math.max(0, this.hitStopTime - r), l = r * 0.08), this.tickKegRolls(l), this.pendingImpacts.advance(l), this.lightPool.step(r), this.elapsed += l, this.flameWarn && (this.flameWarn.material.opacity = 0.22 + 0.14 * Math.sin(this.elapsed * 4));
    for (const S of this.matchSpin)
      S.rotation.y += l * 1.6, S.position.y = S.userData.baseY + Math.sin(this.elapsed * 2.4 + S.position.x) * 0.05;
    if (this.telegraphMeshes.length > 0)
      for (const S of this.telegraphMeshes) {
        const m = S.mesh.material;
        this.reduceMotion ? m.opacity = S.baseOpacity : m.opacity = S.baseOpacity * (0.8 + 0.2 * Math.sin(this.elapsed * S.speed + S.phase));
      }
    this.rig.turn(l) && (this.wallCutawaySettled = !1, this.updateWallCutaway(this.engine.getFloor(), !1), this.updateDecor(this.engine.getFloor(), !1));
    const c = (S, m) => kp(this, S, m, l, r);
    c(this.engine.state.hero.id, this.heroVisual), this.engine.state.hero.sneaking && this.heroDeathProgress === 0 && (this.heroVisual.body.scale.y = this.heroVisual.baseScale * 0.84);
    const u = (this.engine.state.hero.shield > 0 || this.engine.state.hero.statuses.some((S) => S.kind === "barkskin")) && this.heroDeathProgress === 0 ? 1 : 0;
    if (this.shieldFade += (u - this.shieldFade) * Math.min(1, r * 5), this.shieldFlare = Math.max(0, this.shieldFlare - r * 3), this.heroVisual.shieldBarrier) {
      this.heroVisual.shieldBarrier.visible = this.shieldFade > 0.02;
      const S = this.heroVisual.shieldBarrier.material;
      S.uniforms?.uTime && (S.uniforms.uTime.value = this.elapsed), S.uniforms?.uFade && (S.uniforms.uFade.value = this.shieldFade), S.uniforms?.uFlare && (S.uniforms.uFlare.value = this.shieldFlare);
    }
    if (this.heroVisual.shieldPivot && this.heroDeathProgress === 0) {
      const S = (this.heroVisual.blockT ?? 0) > 0 || this.heroVisual.hitFlash > 0.4, m = this.heroVisual.lunge.t > 0 && !this.reduceMotion ? on(this.heroVisual.lunge.style ?? "lunge", 1 - this.heroVisual.lunge.t, this.heroVisual.missed) : null, T = S ? -0.18 : -0.54 + (m?.offhandY ?? 0), k = -0.32 + (m?.offhandX ?? 0), A = S ? 0.27 : 0.2;
      this.heroVisual.shieldPivot.rotation.y += (T - this.heroVisual.shieldPivot.rotation.y) * Math.min(1, l * 12), this.heroVisual.shieldPivot.rotation.x += (k - this.heroVisual.shieldPivot.rotation.x) * Math.min(1, l * 12), this.heroVisual.shieldPivot.position.z += (A - this.heroVisual.shieldPivot.position.z) * Math.min(1, l * 12);
    }
    if (this.engine.state.hero.hp <= 0 || this.engine.state.status === "dead") {
      this.heroDeathProgress = Math.min(1, this.heroDeathProgress + r * 0.85);
      const S = 1 - Math.pow(1 - this.heroDeathProgress, 3);
      this.heroVisual.body.rotation.z = S * (Math.PI / 2.05), this.heroVisual.body.position.y = -S * 0.14, this.reduceMotion || this.rig.pullBack(S, r);
    } else this.heroDeathProgress > 0 && (this.heroDeathProgress = 0, this.heroVisual.body.rotation.z = 0, this.handleResize());
    for (const [S, m] of this.allyVisuals.entries())
      if (c(S, m), m.root.userData.downed) {
        const T = K0(this.elapsed, m.breath ?? 0, this.reduceMotion);
        m.body.rotation.z = T.roll, m.body.scale.set(m.baseScale * (1 - T.breath * 0.4), m.baseScale * (1 + T.breath), m.baseScale * (1 - T.breath * 0.4));
      }
    const g = performance.now();
    for (const [S, m] of this.enemyVisuals.entries()) {
      const T = m.root.userData.goneAt;
      if (T !== void 0 && g - T > 1500) {
        this.dropEnemyVisual(S, m);
        continue;
      }
      c(S, m);
    }
    for (let S = this.dyingActors.length - 1; S >= 0; S--) {
      const m = this.dyingActors[S];
      m.age += l;
      const T = Math.min(1, m.age / m.duration);
      tp(m.fall, T, l);
      const { x: k, z: A } = m.root.position;
      m.root.visible = ct(this.engine.getFloor(), Math.round(k), Math.round(A)), m.root.visible && m.dust && T > q0(m.fall.style) && (m.dust = !1, this.dustPuff(k + Math.sin(m.fall.blow) * 0.3, A + Math.cos(m.fall.blow) * 0.3, 5)), T >= 1 && (this.actorsGroup.remove(m.root), xt(m.root), this.dyingActors.splice(S, 1));
    }
    if (this.bleedDripAccum += l, this.bleedDripAccum >= 0.42) {
      this.bleedDripAccum = 0;
      const S = this.engine.state.hero;
      if (S.hp > 0 && S.statuses.some((T) => T.kind === "bleeding")) {
        const T = this.heroVisual.root.position;
        this.spawnBurst(T.x, 0.38, T.z, 14427686, 2);
      }
      const m = this.engine.getFloor();
      for (const T of m.enemies)
        if (T.hp > 0 && T.statuses.some((k) => k.kind === "bleeding")) {
          const k = this.enemyVisuals.get(T.id);
          k && k.root.visible && this.spawnBurst(k.root.position.x, 0.35, k.root.position.z, 14427686, 2);
        }
    }
    const p = this.heroVisual.root.position;
    this.heroLight.position.set(
      p.x + Math.sin(this.rig.yaw) * rt.HERO_LIGHT_OFFSET,
      1.68,
      p.z + Math.cos(this.rig.yaw) * rt.HERO_LIGHT_OFFSET
    );
    const M = this.engine.state.hero, b = Ih(this.torchState, {
      heroId: M.id,
      stance: I0(M),
      guttering: k0(M),
      fuel: P0(M),
      dimAt: C0,
      dt: r,
      time: this.elapsed,
      reducedMotion: this.reduceMotion || this.steadyFlame
    });
    this.torchGlow = b.glow;
    const P = b.flicker, w = b.dark;
    if (this.levelGlow = Math.max(0, this.levelGlow - r / 1.6), this.heroLight.intensity = Math.max(0, 7.6 + P) * this.torchGlow * b.sputter + this.levelGlow * this.levelGlow * 6, this.heroLight.distance = (rt.HERO_LIGHT_RANGE + 1) * (0.45 + 0.55 * this.torchGlow), this.heroLight.color.copy(rt.TORCH_WARM).lerp(rt.TORCH_EMBER, Math.max(0, Math.min(1, (0.35 - this.torchGlow) / 0.3))), this.levelGlow > 0 && this.heroLight.color.lerp(rt.LEVEL_GOLD, this.levelGlow * 0.7), this.bounceLight.position.set(p.x, 0.22, p.z), this.bounceLight.color.copy(rt.BOUNCE_WARM).lerp(rt.BOUNCE_COOL, w), this.bounceLight.intensity = Math.max((1.15 + P * 0.12) * (0.35 + 0.65 * this.torchGlow) * b.sputter, 0.62 * w), this.hemiLight.color.copy(this.hemiBase.sky).lerp(rt.DARK_SKY, w * 0.65), this.hemiLight.groundColor.copy(this.hemiBase.ground).lerp(rt.DARK_GROUND, w * 0.5), this.hemiLight.intensity = this.hemiBase.intensity, this.applyMood(r), this.vision && fc(this.vision, r, b.visionFade), !this.reduceMotion && this.heroVisual.root.visible) {
      const S = p.x + Math.sin(this.rig.yaw) * 0.32 + Math.cos(this.rig.yaw) * 0.18, m = p.z + Math.cos(this.rig.yaw) * 0.32 - Math.sin(this.rig.yaw) * 0.18;
      for (let T = 0; T < b.embers; T++)
        this.pool.emit(
          S + (Math.random() - 0.5) * 0.12,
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
      for (let T = 0; T < b.smoke; T++)
        this.pool.emit(
          S + (Math.random() - 0.5) * 0.08,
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
      const S = this.engine.getFloor();
      let m = !1;
      for (let T = 0; T < this.mistPatches.length; T++) {
        const k = this.mistPatches[T];
        if (!S.tiles[k.idx]?.visible) {
          this.mistHadVisible && this.mistInst.setMatrixAt(T, this.hiddenMatrix);
          continue;
        }
        m = !0;
        const D = this.reduceMotion ? 0 : Math.sin(this.elapsed * k.speed + k.phase) * 0.32, G = this.reduceMotion ? 0 : Math.cos(this.elapsed * k.speed * 0.8 + k.phase * 1.3) * 0.28, O = this.reduceMotion ? 1 : 0.92 + Math.sin(this.elapsed * 0.75 + k.phase) * 0.1, U = k.scale * O;
        this.tmpObj.position.set(k.x + D, k.baseY, k.z + G), this.tmpObj.rotation.set(0, k.phase + (this.reduceMotion ? 0 : this.elapsed * 0.04), 0), this.tmpObj.scale.set(U, 1, U), this.tmpObj.updateMatrix(), this.mistInst.setMatrixAt(T, this.tmpObj.matrix);
      }
      (m || this.mistHadVisible) && (this.mistInst.instanceMatrix.needsUpdate = !0, this.mistHadVisible = m), this.tmpObj.rotation.set(0, 0, 0);
    }
    for (let S = 0; S < this.veinMats.length; S++)
      this.veinMats[S].emissiveIntensity = 0.55 + Math.sin(this.elapsed * 1.6 + S) * 0.35;
    if (this.seamPulse && (this.seamPulse.value = this.reduceMotion ? 1 : 1 + Math.sin(this.elapsed * 1.6) * 0.22), this.waterUniforms.uWaterTime.value = this.reduceMotion ? 0 : this.elapsed, this.waterUniforms.uWaterSwell.value = this.reduceMotion ? 0 : 1, this.waterRings.step(l), this.textures.lava.offset.set(this.elapsed * 0.05, -this.elapsed * 0.04), this.lavaUniforms.uLavaTime.value = this.reduceMotion ? 0 : this.elapsed, this.fissurePulse.value = this.reduceMotion ? 1 : 0.9 + Math.sin(this.elapsed * 0.9) * 0.1, this.wallInst && this.wallScales.length === this.wallCoords.length) {
      const S = this.engine.getFloor();
      let m = "";
      if (this.allyVisuals.size > 0)
        for (const k of this.allyVisuals.values())
          m += `|${k.root.position.x * 20 | 0},${k.root.position.z * 20 | 0}`;
      const T = `${this.builtDepth}|${this.engine.state.turn}|${p.x * 20 | 0},${p.z * 20 | 0}|${this.rig.yaw * 100 | 0}${m}`;
      if (T !== this.wallCutawayKey && (this.wallCutawayKey = T, this.wallCutawaySettled = !1), !this.wallCutawaySettled) {
        const k = S.inscription, A = k?.seen && this.propMap.get("inscription")?.obj, D = -Math.sin(this.rig.yaw), G = -Math.cos(this.rig.yaw);
        let O = !1;
        const U = Math.min(1, l * 10);
        for (let X = 0; X < this.wallCoords.length; X++) {
          const { x: F, y: V, idx: K } = this.wallCoords[X];
          if (!this.wallShown[K]) continue;
          const Y = F - p.x, W = V - p.z;
          let L = Y * D + W * G < -0.2 && Y * Y + W * W < 27.04;
          if (!L && this.allyVisuals.size > 0)
            for (const et of this.allyVisuals.values()) {
              const pt = F - et.root.position.x, Mt = V - et.root.position.z;
              if (pt * D + Mt * G < -0.2 && pt * pt + Mt * Mt < 12.96) {
                L = !0;
                break;
              }
            }
          const H = L ? 0.22 : 1, ot = this.wallScales[X];
          if (Math.abs(H - ot) > 5e-3) {
            const et = ot + (H - ot) * U;
            this.wallScales[X] = et, this.placeWall(X, et), O = !0;
          }
          A && k.x === F && k.y === V && (A.scale.y = this.wallScales[X]);
        }
        O ? (this.flushWalls(), this.shadowDirty = !0) : this.wallCutawaySettled = !0;
      }
    }
    for (const S of this.ambientMotes) {
      const m = this.torchPool.length ? this.torchPool[S.torchIdx % this.torchPool.length] : null, T = m && m.torch >= 0 && m.level > 0.3 ? this.torchLights[m.torch] : void 0;
      if (this.atmosphereEnabled && !this.reduceMotion && this.particleQuality !== "low" && !!(T && T.flame.visible) && T) {
        const A = (this.elapsed * S.speed + S.phase) % 1;
        this.emberCol.setHex(16773572).lerp(this.emberTint.setHex(this.emberHex), Math.min(1, A * 1.8)), A > 0.6 && this.emberCol.multiplyScalar(1 - (A - 0.6) * 1.2);
        const D = 0.04 + A * 0.08, G = Math.min(1, A * 8);
        this.pool.setStatic(
          S.slot,
          T.x - 0.04 + S.offX + Math.sin(this.elapsed * 3.5 + S.phase) * D,
          1.02 + A * 0.6 + A * A * 0.15,
          T.y + S.offZ + Math.cos(this.elapsed * 3 + S.phase) * D,
          this.emberCol.getHex(),
          0.05 * G * Math.max(0.1, 1 - A),
          0.85 * (1 - A * A)
        );
      } else
        this.pool.setStatic(S.slot, 0, 0, 0, 0, 0, 0);
    }
    for (let S = this.slashes.length - 1; S >= 0; S--) {
      const m = this.slashes[S];
      if (m.age += l, m.age >= m.duration || !ct(this.engine.getFloor(), Math.round(m.mesh.position.x), Math.round(m.mesh.position.z)))
        this.fxGroup.remove(m.mesh), xt(m.mesh), this.slashes.splice(S, 1);
      else {
        const T = m.age / m.duration;
        m.mesh.scale.setScalar(0.9 + T * 0.35), m.sweepZ && m.sweepBaseZ !== void 0 && (m.mesh.rotation.z = m.sweepBaseZ + m.sweepZ * (T - 0.5));
        const k = (m.alpha ?? 1) * Math.pow(1 - T, 1.5);
        m.mesh.material.opacity = k;
        for (const A of m.mesh.children) A.material.opacity = k;
      }
    }
    for (const S of this.torchLights) {
      if (!S.flame.visible) continue;
      if (this.reduceMotion) {
        S.flame.scale.setScalar(1), S.flame.rotation.set(0, 0, 0);
        continue;
      }
      const m = this.elapsed, T = S.phase, k = Oo(m, T, !1), A = k * 0.32 + Math.sin(m * 23.7 + T * 2.1) * 0.04, D = 1 + k * 0.16, G = 1 - k * 0.055;
      S.flame.scale.set(G, D, G), S.flame.rotation.z = Math.sin(m * 2.3 + T) * 0.09 + Math.sin(m * 6.1 + T * 1.7) * 0.04, S.flame.rotation.x = Math.cos(m * 1.9 + T * 0.8) * 0.06;
      const [O, U, X] = S.flame.children;
      O && (O.rotation.y = m * 1.6 + T), U && (U.rotation.y = -m * 2.4 + T, U.scale.set(0.85, 1.2 + Math.sin(m * 19 + T) * 0.1, 0.85)), X && (X.position.x = Math.sin(m * 7.3 + T * 1.9) * 0.02, X.position.y = 0.15 + Math.sin(m * 11 + T) * 0.025, X.scale.y = 0.8 + Math.max(0, A) * 1.4);
    }
    if (this.wallTorches?.draw(), this.updateTorchPool(l), this.updateCelebration(l), this.updateGlow(), this.doorSwingAnims.size > 0) {
      this.shadowDirty = !0;
      for (const [S, m] of this.doorSwingAnims.entries()) {
        m.age += r;
        const T = Math.min(1, m.age / m.duration), k = 1 - Math.pow(1 - T, 3), A = m.opening ? k : 1 - k;
        for (const D of this.propsGroup.children)
          if (D.userData.doorKey === S) {
            const G = D.userData.doorHinge ?? D;
            G.rotation.y = D.userData.doorBaseYaw + A * na;
          } else D.userData.gateKey === S && go(D, A);
        T >= 1 && this.doorSwingAnims.delete(S);
      }
    }
    if (this.chestOpenAnims.size > 0) {
      this.shadowDirty = !0;
      for (const [S, m] of this.chestOpenAnims.entries()) {
        m.age += r;
        const T = m.age * m.speed;
        if (!m.glinted && T >= gl) {
          m.glinted = !0;
          const [k, A] = S.split(",").map(Number);
          this.chestGlintBurst(k, A);
        }
        for (const k of this.propsGroup.children) {
          if (k.userData.chestTile !== S) continue;
          const A = k.userData.chestLid;
          A && (A.rotation.x = yo(T));
        }
        T >= wl && this.chestOpenAnims.delete(S);
      }
    }
    this.works.tick(this.elapsed, this.reduceMotion), this.gateFalls.size > 0 && (this.shadowDirty = !0);
    for (const [S, m] of this.gateFalls) {
      const T = this.propMap.get(`dropgate:${S}`)?.obj, k = Math.min(1, (m + l) / 0.22);
      T && (T.position.y = 1.02 * (1 - k * k)), k >= 1 || !T ? this.gateFalls.delete(S) : this.gateFalls.set(S, m + l);
    }
    this.fireSmokeAllowance = Math.min(2, this.fireSmokeAllowance + l * 4), this.fireEmberAllowance = Math.min(4, this.fireEmberAllowance + l * 8), this.fireTransitions = 0, this.fireHalos.length = 0;
    const C = [];
    let R = null;
    for (const S of this.propsGroup.children)
      if (S.userData.bob !== void 0)
        S.position.y = (S.userData.bobBase ?? 0.05) + Math.sin(this.elapsed * 3.5 + S.userData.bob) * (S.userData.bobAmp ?? 0.06), S.rotation.y += l * 1.4;
      else if (S.userData.idle !== void 0) {
        const m = S.userData.phase ?? 0, T = S.children[1];
        if (T && !this.reduceMotion && (T.scale.y = 1 + Math.sin(this.elapsed * 1.7 + m) * 0.012), S.userData.idle) {
          const A = this.heroVisual.root.position;
          let G = Math.atan2(A.x - S.position.x, A.z - S.position.z) - S.rotation.y;
          G = Math.atan2(Math.sin(G), Math.cos(G)), S.rotation.y += G * Math.min(1, l * 2.2);
        }
        if (S.userData.glow) {
          const A = this.reduceMotion ? 1 : 1 + Math.sin(this.elapsed * 13 + m) * 0.12 + Math.sin(this.elapsed * 23.7 + m * 2) * 0.07;
          dd(S, A);
        }
      } else if (S.userData.swayGroup) {
        const m = S.userData.grassTile;
        m && (R ?? (R = this.thingsInView()), Vl(S, Wl(m.x, m.y, R, this.rig.yaw), l, this.reduceMotion)), $l(S, this.elapsed, this.reduceMotion) || El(S, this.elapsed, this.reduceMotion);
      } else if (S.userData.fireLayers) {
        const m = S.userData.fireLife, T = m ? hh(m, Math.min(0.5, this.lastFrameSec)) : null, k = S.userData.fireLayers, A = S.userData.fireGlow, D = S.userData.fireMats, G = T ? T.flame : 1;
        if (T && T.stage !== "burning" && T.stage !== "diminishing" && this.fireTransitions++, T?.stage === "out") {
          C.push(S);
          continue;
        }
        if (A) {
          const L = S.userData.firePhase, H = this.reduceMotion ? 1 : 1 + 0.035 * Math.sin(this.elapsed * 7 + L) + 0.025 * Math.sin(this.elapsed * 13.1 + L * 1.7);
          A.scale.setScalar(1.1 * H * (T ? T.glowScale : 1));
        }
        D && T && (D.glow.opacity = 0.9 * T.glowOpacity, D.bed.opacity = 0.6 * T.scorch, D.ember.color.setRGB(0.16 + 0.84 * T.ember, 0.08 + 0.4 * T.ember, 0.05 + 0.09 * T.ember));
        for (const L of k) {
          const [H, ot] = L.userData.base, et = L.userData.ph;
          if (L.visible = G > 0.02, !L.visible) continue;
          const pt = this.reduceMotion ? 0 : Math.sin(this.elapsed * 11 + et) * 0.14 + Math.sin(this.elapsed * 17.3 + et * 1.9) * 0.08, Mt = H * (0.55 + 0.45 * G);
          L.scale.set(Mt * (1 - pt * 0.35), ot * G * (1 + pt), Mt * (1 - pt * 0.35)), this.reduceMotion || (L.rotation.x = Math.sin(this.elapsed * 3.1 + et) * 0.09, L.rotation.z = Math.cos(this.elapsed * 2.7 + et) * 0.09);
        }
        const O = S.position, U = this.engine.getFloor(), X = Math.round(O.x), F = Math.round(O.z), V = X >= 0 && F >= 0 && X < U.width && F < U.height && U.tiles[F * U.width + X]?.visible;
        V && T && this.fireHalos.push({ x: O.x, z: O.z, k: T.glowOpacity * 0.55, s: T.glowScale });
        const K = T ? T.sparkRate : 2.5, Y = T ? T.smokeRate : 2, W = 0.2 + 0.25 * Math.max(0.3, G);
        if (V && this.fireEmberAllowance >= 1 && this.particleQuality !== "low" && !this.reduceMotion && Math.random() < l * K && (this.fireEmberAllowance--, this.pool.emit(O.x + (Math.random() - 0.5) * 0.3, W, O.z + (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3, 0.6 + Math.random() * 0.6 + G * 0.4, (Math.random() - 0.5) * 0.3, Math.random() < 0.5 ? 16756800 : 16738848, 0.05, 0.7 + Math.random() * 0.4, -0.6)), V && this.fireSmokeAllowance >= 1 && this.particleQuality !== "low" && !this.reduceMotion && Math.random() < l * Y) {
          this.fireSmokeAllowance--;
          const L = T ? T.stage === "embers" || T.stage === "smoke" : !1;
          this.pool.emit(
            O.x + (Math.random() - 0.5) * 0.16,
            L ? 0.18 : 0.72 * Math.max(0.5, G),
            O.z + (Math.random() - 0.5) * 0.16,
            (Math.random() - 0.5) * 0.18,
            0.38 + Math.random() * 0.2,
            (Math.random() - 0.5) * 0.18,
            L ? 5788236 : 6906202,
            0.09,
            0.9 + Math.random() * 0.4,
            -0.06,
            { opacity: L ? 0.22 : 0.28, turbulence: 0.12, sizeCurve: "expand" }
          );
        }
      } else if (S.userData.flicker !== void 0)
        S.scale.y = 0.85 + Math.sin(this.elapsed * 16 + S.userData.flicker) * 0.25;
      else if (S.userData.poisonSwirl !== void 0) {
        S.rotation.y += l * 0.55;
        for (const m of S.children) {
          const T = m.userData.puffPhase ?? 0, k = m.userData.puffBaseY ?? 0.45, A = m.userData.puffBaseScale ?? 0.65;
          m.position.y = k + Math.sin(this.elapsed * 1.9 + T) * 0.09;
          const D = A * (0.9 + Math.sin(this.elapsed * 1.4 + T) * 0.14);
          m.scale.set(D, D, 1);
        }
      } else if (S.userData.secretDraft) {
        const m = S.userData.secretDraft, T = (this.elapsed * 0.65 + m.phase) % 1;
        S.position.set(
          m.bx + m.dx * T * 0.42 + Math.sin(this.elapsed * 3 + m.phase) * 0.04,
          0.32 + T * 0.25,
          m.bz + m.dz * T * 0.42 + Math.cos(this.elapsed * 3 + m.phase) * 0.04
        );
        const k = S.material;
        k.opacity = Math.sin(T * Math.PI) * 0.36;
      }
    for (const S of C) {
      const m = S.userData.fireKey, T = this.propMap.get(m);
      if (T?.obj !== S) continue;
      this.propsGroup.remove(S), xt(S), this.propMap.delete(m);
      const k = m.slice(5), [A, D] = k.split(",").map(Number);
      if (this.engine.getFloor().tiles[D * this.engine.getFloor().width + A]?.type === z.Water) continue;
      this.scorchTiles.add(k);
      const G = this.sharedRes(), O = new h.Mesh(G.fireBedGeo, G.scorchMat);
      O.position.set(A, 9e-3, D), O.rotation.y = (A * 1.7 + D * 2.3) % Math.PI, O.scale.setScalar(0.85), this.propsGroup.add(O), this.propMap.set(`scorch:${k}`, { obj: O, sig: "s", idx: T.idx });
    }
    for (let S = this.projectiles.length - 1; S >= 0; S--) {
      const m = this.projectiles[S], T = () => {
        m.glow && (this.fxGroup.remove(m.glow), xt(m.glow), m.glow = void 0);
      };
      if (!Ve(this.engine.getFloor(), m.from.x, m.from.z, m.to.x, m.to.z)) {
        this.fxGroup.remove(m.mesh), this.projectilePool.release(m.mesh), T(), this.projectiles.splice(S, 1);
        continue;
      }
      if (m.t += l / m.duration, !(m.t < 0))
        if (m.mesh.visible = !0, m.t >= 1)
          this.fxGroup.remove(m.mesh), this.projectilePool.release(m.mesh), T(), this.projectiles.splice(S, 1), this.waterImpact(m.to.x, m.to.z, m.style === "arrow" || m.style === "bolt" ? 0.45 : 0.8, m.to.x - m.from.x, m.to.z - m.from.z);
        else {
          kl(m.mesh, m.from, m.to, m.t, m.style), Cl(m.mesh, m.style, this.elapsed, this.reduceMotion || !this.combatFlashes), m.light && m.light.position.set(m.mesh.position.x, m.mesh.position.y + 0.15, m.mesh.position.z), m.glow && (m.glow.position.set(m.mesh.position.x, 0.035, m.mesh.position.z), m.glow.material.opacity = 0.5 * Math.min(1, m.t * 4));
          const k = _l(m.style, m.color);
          if (m.trailAccum += l, m.trailAccum >= k.every) {
            m.trailAccum = 0;
            const A = m.mesh.position;
            this.pool.emit(A.x, A.y, A.z, (Math.random() - 0.5) * k.spread, k.rise, (Math.random() - 0.5) * k.spread, k.color, k.size, k.life, k.gravity, { shape: k.shape });
          }
        }
    }
    this.animateBrews(l);
    for (let S = this.transientFx.length - 1; S >= 0; S--) {
      const m = this.transientFx[S];
      m.age += r;
      const T = m.mesh.userData.effectPath, k = m.kind === "ring" ? 0.34 * (1 + Math.min(1, m.age / m.life) * 3.8) : m.kind === "patch" ? 0.9 : 0, A = T ? Ve(this.engine.getFloor(), ...T) : ts(this.engine.getFloor(), m.mesh.position.x, m.mesh.position.z, k);
      if (m.kind === "echo" && (m.mesh.visible = A), m.age >= m.life || !A && m.kind !== "echo")
        this.fxGroup.remove(m.mesh), xt(m.mesh), this.transientFx.splice(S, 1);
      else {
        const D = m.age / m.life;
        if (m.kind === "echo") {
          const G = m.mesh, O = Math.max(0, D);
          G.material.opacity = m.age < 0 ? 0 : (m.peak ?? 0.5) * Math.min(1, O / 0.18) * Math.min(1, (1 - O) / 0.3);
          const U = m.path, X = O * (U.length - 1), F = Math.min(U.length - 2, Math.floor(X));
          F >= 0 && G.position.set(U[F].x + (U[F + 1].x - U[F].x) * (X - F), 0, U[F].y + (U[F + 1].y - U[F].y) * (X - F)), G.rotation.y = this.rig.yaw, m.pose === "kneel" ? G.scale.y = 0.72 - 0.1 * Math.sin(Math.min(1, O * 1.6) * Math.PI) : !this.reduceMotion && m.pose === "work" ? G.rotation.z = 0.28 * Math.sin(m.age * 5.2) : !this.reduceMotion && m.pose === "walk" && U.length > 1 && (G.position.y = Math.abs(Math.sin(m.age * 6.5)) * 0.035);
        } else if (m.kind === "figment") {
          const G = m.mesh;
          G.material.opacity = (m.peak ?? 0.5) * Math.min(1, D / 0.3) * Math.min(1, (1 - D) / 0.45), G.rotation.y = this.rig.yaw, !this.reduceMotion && m.spin && (G.position.x += Math.cos(this.rig.yaw) * m.spin * r, G.position.z -= Math.sin(this.rig.yaw) * m.spin * r);
        } else if (m.kind === "ring")
          m.mesh.scale.setScalar(1 + D * 3.8), m.mesh.material.opacity = 0.85 * (1 - D);
        else if (m.kind === "pillar")
          m.mesh.scale.set(1 + D * 0.5, 1, 1 + D * 0.5), m.mesh.material.opacity = 0.5 * (1 - D);
        else if (m.kind === "rune" || m.kind === "glow") {
          const [G, O] = m.grow ?? [1, 1], U = 1 - Math.pow(1 - D, 3);
          m.mesh.scale.setScalar(G + (O - G) * U), m.spin && !this.reduceMotion && (m.mesh.rotation.z += m.spin * Math.PI * 2 * r);
          const X = Math.min(1, D / 0.2) * Math.min(1, (1 - D) / 0.5);
          m.mesh.material.opacity = (m.peak ?? 0.8) * X;
        } else if (m.kind === "embers") {
          const G = Math.ceil((m.left ?? 0) * (1 - D)), O = m.mesh.position;
          for (; (m.left ?? 0) > G; ) {
            m.left = (m.left ?? 0) - 1;
            const U = Math.random() * Math.PI * 2, X = 0.15 + Math.random() * 0.55;
            this.pool.emit(O.x + Math.cos(U) * X, 0.1 + Math.random() * 0.3, O.z + Math.sin(U) * X, Math.cos(U) * 0.12, 0.9 + Math.random() * 0.9, Math.sin(U) * 0.12, Math.random() < 0.3 ? 16774084 : m.color ?? 16103746, 0.06 + Math.random() * 0.05, 0.9 + Math.random() * 0.6, -0.3, { shape: "soft", turbulence: 0.25 });
          }
        } else if (m.kind === "cone" || m.kind === "patch")
          m.mesh.material.opacity = (this.combatFlashes ? 0.58 : 0.2) * (1 - D);
        else if (m.kind === "beam") {
          const G = m.mesh.material;
          G.opacity = (this.combatFlashes ? 1 : 0.2) * (1 - D);
        }
      }
    }
    this.ensureRegionParticles();
    const E = this.engine.getFloor();
    for (const S of this.regionParticles) {
      this.builtRegion === "metropolis" ? (S.y += r * S.speed * 0.85, S.y > 2.2 && (S.y = 0.2)) : this.builtRegion === "halls" ? (S.y -= r * S.speed * 0.55, S.y < 0.15 && (S.y = 2.2)) : S.y = Math.max(0.2, Math.min(1.9, S.y + Math.sin(this.elapsed * 1.4 + S.phase) * r * 0.18));
      const m = p.x + S.offX + Math.sin(this.elapsed * 0.7 + S.phase) * 0.28, T = p.z + S.offZ + Math.cos(this.elapsed * 0.65 + S.phase) * 0.28, k = Math.round(m), A = Math.round(T), D = k >= 0 && A >= 0 && k < E.width && A < E.height ? E.tiles[A * E.width + k] : null, G = !!(D && D.visible && D.type !== z.Wall && D.type !== z.DoorSecret && D.type !== z.Chasm), O = this.regionMote;
      this.pool.setStatic(S.slot, m, Math.max(0.15, S.y), T, O.color, O.size, G ? O.alpha : 0);
    }
    if (this.updateAmbientLife(r, E, p), this.pool.update(l, this.glowMat.uniforms.uScale.value, E), this.floorSplats.update(r, (S, m) => ct(E, S, m)), this.rig.update(p, l, r, this.lastFrameSec), this.renderPass && (this.renderPass.camera = this.rig.view), this.scene.fog instanceof h.Fog && Object.assign(this.scene.fog, this.rig.fogRange()), this.updateModelLod(t), this.syncPointLightOcclusion(), (this.singlePassDirty || this.lastSceneCounts[0] !== this.fxGroup.children.length || this.lastSceneCounts[1] !== this.propsGroup.children.length || this.lastSceneCounts[2] !== this.actorsGroup.children.length || this.lastSceneCounts[3] !== this.worldGroup.children.length) && (La(this.scene), this.singlePassDirty = !1, this.lastSceneCounts[0] = this.fxGroup.children.length, this.lastSceneCounts[1] = this.propsGroup.children.length, this.lastSceneCounts[2] = this.actorsGroup.children.length, this.lastSceneCounts[3] = this.worldGroup.children.length), !this.openingDrawn && !this.firstPicture.settled(this.scene, this.rig.view)) {
      this.pacer.notYet();
      return;
    }
    const y = performance.now();
    this.renderer.info.reset(), this.gpuTimer?.begin(t);
    const _ = pa(this.worldGroup, this.rig.view);
    this.shadowDirty && this.renderer.shadowMap.enabled && (this.renderer.shadowMap.needsUpdate = !0, this.shadowDirty = !1);
    try {
      this.postEnabled ? this.composer.render() : this.renderer.render(this.scene, this.rig.view);
    } finally {
      fa(_), this.gpuTimer?.end();
    }
    const I = performance.now();
    if (this.pacer.recordDrawnFrame(t, I - a, s, I - y), !this.openingDrawn && !this.openingSent && (this.openingSent = !0, this.pacer.firstOwed = !1, this.callbacks.onOpening?.(!1), this.firstPicture.sent(t)), this.prepareAhead(t), this.litSpanTick++ % 30 === 1) {
      const S = this.engine.getFloor();
      let m = 1 / 0, T = -1 / 0;
      const k = this.litSpanTmp;
      for (let A = 0; A < S.tiles.length; A++) {
        const D = S.tiles[A];
        !D.visible || Oe(D.type) || (k.set(A % S.width, 0, Math.floor(A / S.width)).project(this.rig.view), k.x < m && (m = k.x), k.x > T && (T = k.x));
      }
      T > m && (this.container.dataset.litSpan = (Math.min(1, T) - Math.max(-1, m)) / 2 + "");
    }
    if (this.callbacks.onFloatersUpdate && this.floaters.length > 0) {
      const S = this.container.clientWidth, m = this.container.clientHeight, T = [];
      for (let k = this.floaters.length - 1; k >= 0; k--) {
        const A = this.floaters[k];
        if (A.age += l, A.age >= A.duration || !ct(this.engine.getFloor(), Math.round(A.worldX), Math.round(A.worldZ))) {
          this.floaters.splice(k, 1);
          continue;
        }
        const D = A.age / A.duration, G = 1 - (1 - D) * (1 - D), O = new h.Vector3(A.worldX, A.worldY + G * 0.75, A.worldZ);
        O.project(this.rig.view);
        const U = this.reduceMotion || A.age >= 0.14 ? 1 : 1 + (1 - A.age / 0.14) * 0.55;
        T.push({
          id: A.id,
          text: A.text,
          color: A.color,
          x: (O.x * 0.5 + 0.5) * S + A.drift * Math.min(1, A.age / 0.2),
          y: (-O.y * 0.5 + 0.5) * m + A.lift,
          opacity: D < 0.66 ? 1 : Math.max(0, (1 - D) / 0.34),
          scale: A.scale * U,
          big: A.scale >= 1.4,
          kind: A.kind
        });
      }
      this.hadProjectedFloaters = T.length > 0, this.callbacks.onFloatersUpdate(T);
    } else this.callbacks.onFloatersUpdate && this.hadProjectedFloaters && (this.hadProjectedFloaters = !1, this.callbacks.onFloatersUpdate([]));
  }
  dispose() {
    cancelAnimationFrame(this.rafId), gs(this, !1), this.openingSent || this.callbacks.onOpening?.(!1), Bi.delete(this.programKeeper), this.programKeeper.dispose(), this.shaderWarmup.dispose(), this.dropRehearsal(), this.works.clear(), window.clearTimeout(this.contextLostTimer), this.crashed = !0, this.hadProjectedFloaters && this.callbacks.onFloatersUpdate?.([]), this.hadProjectedFloaters = !1, this.renderer.domElement.removeEventListener("webglcontextlost", this.onContextLost), this.renderer.domElement.removeEventListener("webglcontextrestored", this.onContextRestored), this.resetProps();
    for (const t of [this.worldGroup, this.actorsGroup, this.fxGroup, this.overlayGroup, this.coopGroup, this.matchGroup, this.flameGroup])
      this.clearGroup(t);
    this.pathMarkers = [], this.previewPathSig = "", this.previewStepInst && (this.previewStepInst.dispose(), this.previewStepInst = null), this.previewDestMesh && (this.previewDestMesh.geometry.dispose(), this.previewDestMesh.material.dispose(), this.previewDestMesh = null), this.unsub?.(), this.resizeObserver.disconnect(), this.textures.dispose(), this.staticFloorGeos?.dispose(), this.staticFloorGeos = null, this.mistTex?.dispose(), this.tileLight?.texture.dispose(), this.lavaMask?.texture.dispose(), this.wallOcclusion?.texture.dispose(), this.vision?.texture.dispose(), this.shoreTex?.dispose(), this.waterField?.texture.dispose(), this.dirLight.shadow.map?.dispose(), this.previewStepGeo.dispose(), this.previewStepMat.dispose(), this.composerTarget.dispose(), this.bloomPass.dispose(), this.outputPass.dispose(), this.composer.dispose(), this.glowGeo.dispose(), this.pool.dispose(), this.floorSplats.dispose(), this.projectilePool.clear(), this.lightPool.dispose(), this.glowMat.dispose(), this.resizeTorchPool(0), this.gpuTimer?.dispose(), this.gpuTimer = null, this.lightOcclusion.dispose(), this.recoveryBanner.dispose(), this.renderer.renderLists?.dispose(), this.renderer.dispose(), this.renderer.domElement.parentElement === this.container && this.container.removeChild(this.renderer.domElement);
  }
};
x(rt, "DARK_SKY", new h.Color(5073576)), x(rt, "DARK_GROUND", new h.Color(1778227)), x(rt, "TORCH_WARM", new h.Color(16749616)), x(rt, "TORCH_EMBER", new h.Color(16733208)), x(rt, "LEVEL_GOLD", new h.Color(16765562)), x(rt, "BOUNCE_WARM", new h.Color(14189386)), x(rt, "BOUNCE_COOL", new h.Color(8361932)), x(rt, "HERO_LIGHT_RANGE", 9.5), x(rt, "HERO_LIGHT_OFFSET", 0.72), x(rt, "GLOW_CAP", 600), x(rt, "SHADOW_DIR", new h.Vector3(12, 22, 10).normalize()), x(rt, "SHADOW_RIGHT", new h.Vector3().crossVectors(new h.Vector3(0, 1, 0), rt.SHADOW_DIR).normalize()), x(rt, "SHADOW_UP", new h.Vector3().crossVectors(rt.SHADOW_DIR, rt.SHADOW_RIGHT).normalize()), /** How the room's light answers the end of a run (endings.ts moods); eased in, and lifted for the next run. */
x(rt, "MOODS", {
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
x(rt, "SHADOW_CASTING_PROPS", /* @__PURE__ */ new Set([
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
let tn = rt;
const Fp = 0.14;
function Lp(i, t, e) {
  const s = i.tiles[e * i.width + t];
  if (!s || !s.explored) return 0;
  switch (s.type) {
    case z.DoorClosed:
    case z.DoorLocked:
    case z.DoorOpen:
    case z.SealedDoor:
    case z.VaultGate:
      return 1.6;
    case z.AlchemyPot:
      return 1;
    case z.Bookshelf:
      return 1.4;
    case z.Pillar:
    case z.Mirror:
      return 1.2;
    case z.Brazier:
      return 0.8;
    case z.Crate:
      return 0.7;
  }
  const o = i.questNpc;
  if (o && !o.rewardClaimed && o.x === t && o.y === e) return 1.5;
  if (o && !o.prisonerFreed && o.prisonerX === t && o.prisonerY === e) return 1.4;
  const a = i.explorer;
  return a && a.state === "waiting" && a.x === t && a.y === e ? 0.9 : i.shrines?.some((n) => !n.used && n.x === t && n.y === e) ? 0.95 : i.meeting && !i.meeting.done && i.meeting.x === t && i.meeting.y === e ? 1.4 : i.chests.some((n) => !n.opened && n.x === t && n.y === e) ? 0.8 : i.barrels?.some((n) => n.intact && n.x === t && n.y === e) ? 0.9 : 0;
}
function Ep(i, t, e, s = [], o = [], a) {
  const n = new h.Ray(t, e), r = new h.Box3(), l = new h.Vector3();
  let c = null;
  const d = (y, _, I = !1) => {
    if (!n.intersectBox(r, l)) return;
    const S = l.distanceToSquared(t);
    (!c || S < c.d) && (c = { x: y, y: _, d: S, wall: I ? { px: l.x, pz: l.z } : void 0 });
  }, u = (y, _, I, S = 0.45, m = !1) => {
    I <= 0 || (r.min.set(y - S, 0.05, _ - S), r.max.set(y + S, I, _ + S), d(y, _, m));
  };
  for (let y = 0; y < i.height; y++)
    for (let _ = 0; _ < i.width; _++) u(_, y, Lp(i, _, y));
  for (const y of s) y.hp > 0 && u(y.x, y.y, 1.1 * (y.scale ?? 1));
  const f = i.inscription;
  let g = 1.12;
  for (let y = 0; y < o.length; y++) {
    const _ = o[y], I = _.h * (a ? a[y] ?? 1 : 1);
    i.tiles[_.y * i.width + _.x]?.explored && u(_.x, _.y, I - 0.05, 0.5, !0), f?.x === _.x && f.y === _.y && (g = I);
  }
  if (f?.seen) {
    const y = f.fx - f.x, _ = f.fy - f.y;
    if (e.x * y + e.z * _ < 0) {
      const I = f.x + y * 0.56, S = f.y + _ * 0.56, m = y ? 0.09 : 0.45, T = _ ? 0.09 : 0.45;
      r.min.set(I - m, 0.1 * g, S - T), r.max.set(I + m, 0.94 * g, S + T), d(f.x, f.y);
    }
  }
  const p = c;
  if (!p) return null;
  if (!p.wall) return { x: p.x, y: p.y };
  const M = p.wall.px - p.x, b = p.wall.pz - p.y;
  let P = 0, w = 0;
  Math.abs(M) > 0.49 || Math.abs(b) > 0.49 ? Math.abs(M) >= Math.abs(b) ? P = Math.sign(M) : w = Math.sign(b) : Math.abs(e.x) >= Math.abs(e.z) ? P = -Math.sign(e.x) : w = -Math.sign(e.z);
  const C = p.x + P, R = p.y + w, E = i.tiles[R * i.width + C];
  return C >= 0 && R >= 0 && C < i.width && R < i.height && E?.explored && sn(E.type) ? { x: C, y: R } : null;
}
function Bp(i, t, e, s, o, a) {
  const n = o - e, r = a - s, l = n * n + r * r, c = l > 0 ? Math.max(0, Math.min(1, ((i - e) * n + (t - s) * r) / l)) : 0;
  return Math.hypot(i - (e + c * n), t - (s + c * r));
}
const Op = 6;
function Wp(i, t, e) {
  if (e.kind === "line") return [];
  const s = e.kind === "adjacent" ? 1 : Math.max(1, e.range ?? 1), o = [];
  for (let a = t.y - s; a <= t.y + s; a++)
    for (let n = t.x - s; n <= t.x + s; n++) {
      if (n < 0 || a < 0 || n >= i.width || a >= i.height) continue;
      const r = i.tiles[a * i.width + n];
      !r?.visible || Oe(r.type) || Fs(i, t, s, n, a) === null && o.push({ x: n, y: a });
    }
  return o;
}
export {
  tn as DungeonRenderer,
  Wp as aimReachTiles,
  Vi as disposeMaterial,
  Ya as ownedTexture,
  Ep as pickTallTile,
  Pp as sanitizeCameraSnapshot
};
