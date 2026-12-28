var N0 = Object.defineProperty;
var U0 = (i, t, s) => t in i ? N0(i, t, { enumerable: !0, configurable: !0, writable: !0, value: s }) : i[t] = s;
var b = (i, t, s) => U0(i, typeof t != "symbol" ? t + "" : t, s);
import { M as ke, a as H0, c as d0, m as j0, s as ut, b as Ut, B as V, S as Z, f as Qt, d as u0, p as S, l as Ht, e as q, g as jt, h as p0, i as dt, j as at, r as Cs, k as Qi, n as f0, o as m0, q as Tt, t as g0, u as X0, v as Y0, w as K0, x as q0, y as Q0, z as as, A as le, C as he, D as xo, E as bo, F as Z0, G as J0, H as So, I as tn, J as en, K as Ds, L as vo, N as sn, O as on, P as an, Q as nn, R as rn, T as ln, U as hn, V as cn, W as dn, X as un, Y as pn, Z as fn, _ as mn, $ as gn, a0 as wn, a1 as yn, a2 as Mn, a3 as xn, a4 as bn, a5 as Po, a6 as Sn, a7 as vn, a8 as Pn, a9 as kn, aa as In, ab as ko, ac as Cn, ad as Io, ae as Tn, af as _n, ag as zn, ah as Dn, ai as An, aj as Rn, ak as Gn, al as Co, am as Fn, an as Ln, ao as Bn, ap as To, aq as _o, ar as En, as as On, at as Wn, au as Vn, av as zo, aw as $n, ax as Nn, ay as Un, az as Hn, aA as jn, aB as Xn, aC as As, aD as Do, aE as Yn, aF as Kn, aG as qn, aH as Qn, aI as Zn, aJ as Jn, aK as tr, aL as er, aM as sr, aN as ir, aO as pi, aP as or, aQ as ar, aR as nr, aS as rr, aT as lr, aU as hr, aV as cr, aW as dr, aX as ur } from "./shattered-chunk-models-BIV56Ycp.js";
import { dT as B, e7 as Ke, e8 as Zi, av as Ks, e9 as pr, ea as fr, eb as mr, ec as $e, ed as gr, ee as wr, dO as yr, ef as w0, b4 as Mr, eg as ns, eh as xr, ei as Ao, ej as Ro, ek as br, el as qs, em as Sr, en as vr, eo as Pr, ep as kr, eq as Ir, er as Cr, es as Tr, et as _r, eu as zr, bw as Dr, bv as Ar, ev as Rr, ew as Gr, ex as Fr, ey as y0, ez as Lr, dF as Br, ah as Er, ap as Or, eA as Wr, eB as Vr, eC as $r, eD as Nr, eE as Ur, eF as Hr, eG as jr, eH as Xr, dN as Yr, eI as Kr, dP as qr, eJ as Qr, eK as Go, eL as Ne, eM as Zr } from "./shattered-chunk-gameNightEntry-BnObG7UT.js";
import * as h from "./shattered-three.js";
import { Mesh as Jr, OrthographicCamera as tl, BufferGeometry as el, Float32BufferAttribute as Fo, ShaderMaterial as qe, UniformsUtils as li, Vector2 as me, WebGLRenderTarget as Qs, HalfFloatType as Zs, NoBlending as sl, Clock as il, Color as hi, Vector3 as rs, AdditiveBlending as ol, MeshBasicMaterial as al, RawShaderMaterial as nl, ColorManagement as rl, SRGBTransfer as ll, LinearToneMapping as hl, ReinhardToneMapping as cl, CineonToneMapping as dl, ACESFilmicToneMapping as ul, AgXToneMapping as pl, NeutralToneMapping as fl, CustomToneMapping as ml } from "./shattered-three.js";
import { s as Lo, r as Bo } from "./shattered-chunk-graphicsQuality-D0qfmKq3.js";
import { w as gl } from "./shattered-chunk-combatFoley-ohgoc8Ot.js";
import { s as wl } from "./shattered-chunk-benchmark-B6dxeczD.js";
const yl = 0.11, Ml = 0.55, xl = 40;
class bl {
  constructor() {
    b(this, "slots", /* @__PURE__ */ new WeakMap());
    b(this, "count", 0);
    b(this, "lastAt", -1 / 0);
    b(this, "lastAttacker", "");
  }
  /** The same event always gets the same slot: the sound and the picture both ask. */
  slotFor(t, s, e, o) {
    const a = this.slots.get(t);
    if (a) return a;
    s - this.lastAt > xl && (this.count = 0, this.lastAttacker = "");
    const r = { delay: o ? 0 : Math.min(this.count * yl, Ml) / Math.max(0.1, e), again: this.count > 0 && this.lastAttacker === t.attackerId };
    return this.slots.set(t, r), this.count++, this.lastAt = s, this.lastAttacker = t.attackerId, r;
  }
}
function Js(i) {
  if (!i.hit || i.reducedMotion || !Number.isFinite(i.speed) || i.speed > 2.5) return 0;
  const t = i.maxHp ?? 0, s = t > 0 ? Math.min(1, Math.max(0, i.damage) / t) : 0;
  return i.crit ? Number((0.04 + s * 0.02).toFixed(4)) : i.isBoss && i.isKill ? 0.06 : i.defenderIsHero && i.damage >= Math.max(8, t * 0.18) ? 0.045 : i.surprise ? 0.04 : 0;
}
function Eo(i, t) {
  const s = Number.isFinite(t.speed) && t.speed > 0 ? t.speed : 1, e = ke[t.move], o = e.duration / s, a = t.reducedMotion || s > 2.5, n = H0(i, t.defenderIsHero, t.shielded);
  return {
    duration: o,
    swingDelay: a ? 0 : e.impactAt * o * 0.7,
    impactDelay: a ? 0 : t.ranged ? Wi(t.projectileDuration, s, t.reducedMotion) : e.impactAt * o,
    outcome: n,
    hitStopSec: Js({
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
function Wi(i, t, s) {
  const e = Number.isFinite(t) && t > 0 ? t : 1;
  return s || e > 2.5 ? 0 : Math.max(0, i) / e;
}
function Rs(i, t) {
  const s = Number.isFinite(i) ? Math.max(0.5, i) : 1, e = t === "lightning" ? 0.78 : t === "arrow" || t === "bolt" ? 0.88 : 1, o = (0.16 + s * 0.032) * e;
  return Math.max(0.18, Math.min(0.46, o));
}
let fi = null, mi = null, gi = null, wi = null, yi = null, Mi = null, xi = null;
const ls = /* @__PURE__ */ new Map(), hs = /* @__PURE__ */ new Map(), cs = /* @__PURE__ */ new Map(), ds = /* @__PURE__ */ new Map();
function oe(i) {
  return i.userData.shared = !0, i;
}
function Sl(i, t) {
  const s = t === "arrow" || t === "bolt" || t === "lightning";
  s && !fi && (fi = oe(new h.CylinderGeometry(0.035, 0.055, 0.42, 6).rotateX(Math.PI / 2))), !s && !mi && (mi = oe(new h.SphereGeometry(0.11, 8, 8)));
  let e = ls.get(i);
  if (!e) {
    if (ls.size >= 64) {
      for (const o of ls.values()) o.dispose();
      ls.clear();
    }
    e = oe(new h.MeshBasicMaterial({ color: i })), ls.set(i, e);
  }
  return new h.Mesh(s ? fi : mi, e);
}
function vl(i, t, s, e, o) {
  const a = Math.max(0, Math.min(1, e));
  i.position.lerpVectors(t, s, a);
  const n = o === "lightning" || o === "disintegration" ? 0.04 : o === "fire" || o === "blast" ? 0.22 : o === "arrow" || o === "bolt" ? 0.35 : 0.32;
  i.position.y += Math.sin(a * Math.PI) * n;
}
function Pl(i, t) {
  let s = hs.get(i);
  if (!s) {
    if (hs.size >= 48) {
      for (const o of hs.values()) o.dispose();
      hs.clear();
    }
    const e = {
      color: i,
      transparent: !0,
      opacity: 0.88,
      blending: h.AdditiveBlending,
      depthWrite: !1
    };
    t && (e.map = t), s = oe(new h.SpriteMaterial(e)), hs.set(i, s);
  }
  return s;
}
function ge(i) {
  let t = cs.get(i);
  if (!t) {
    if (cs.size >= 48) {
      for (const s of cs.values()) s.dispose();
      cs.clear();
    }
    t = oe(new h.MeshBasicMaterial({ color: i })), cs.set(i, t);
  }
  return t;
}
function us(i) {
  let t = ds.get(i);
  if (!t) {
    if (ds.size >= 48) {
      for (const s of ds.values()) s.dispose();
      ds.clear();
    }
    t = oe(new h.MeshBasicMaterial({
      color: i,
      transparent: !0,
      opacity: 0.42,
      blending: h.AdditiveBlending,
      depthWrite: !1
    })), ds.set(i, t);
  }
  return t;
}
function Gs(i, t = 0.45) {
  return new h.Color(i).lerp(new h.Color(16777215), t).getHex();
}
function bi() {
  return Mi || (Mi = oe(new h.TorusGeometry(0.16, 0.022, 6, 16))), Mi;
}
function Oo() {
  return yi || (yi = oe(new h.IcosahedronGeometry(0.17, 0))), yi;
}
function Wo() {
  return xi || (xi = oe(new h.OctahedronGeometry(0.13, 0).scale(0.85, 0.85, 1.45))), xi;
}
function kl(i, t, s, e) {
  if (!s || s === "arrow" || s === "bolt") return;
  const o = s === "shadow" || s === "corruption" ? 12616956 : t, a = new h.Sprite(Pl(o, e));
  a.name = "halo";
  const n = s === "fire" ? 1.05 : s === "lightning" ? 0.9 : s === "shadow" || s === "corruption" ? 1.05 : s === "holy" ? 1 : 0.9;
  if (a.scale.setScalar(n), a.userData.base = n, i.add(a), s === "frost") {
    gi || (gi = oe(new h.OctahedronGeometry(0.11, 0).scale(0.72, 0.72, 2))), i.geometry = gi, i.material = ge(Gs(t, 0.55));
    const r = new h.Mesh(Wo(), us(12248829));
    r.name = "shell", i.add(r);
  } else if (s === "fire") {
    i.material = ge(16774084), i.scale.setScalar(0.88);
    const r = new h.Mesh(Oo(), us(16347926));
    r.name = "shell", i.add(r);
  } else if (s === "shadow" || s === "corruption") {
    i.material = ge(1181212), i.scale.setScalar(1.05);
    const r = new h.Mesh(bi(), ge(14239471));
    r.name = "edgeRing", i.add(r);
  } else if (s === "poison") {
    i.material = ge(14285213), i.scale.setScalar(0.85);
    const r = new h.Mesh(Oo(), us(6660877));
    r.name = "shell", i.add(r);
  } else if (s === "holy") {
    i.geometry = Wo(), i.material = ge(16777215);
    const r = new h.Mesh(bi(), us(16638023));
    r.name = "edgeRing", i.add(r);
  } else if (s === "blast" || s === "disintegration") {
    i.material = ge(Gs(t, 0.6)), i.scale.setScalar(0.92);
    const r = new h.Mesh(bi(), us(t));
    r.name = "edgeRing", i.add(r);
  } else if (i.material = ge(Gs(t, 0.5)), i.scale.setScalar(s === "lightning" ? 1 : 0.8), s !== "lightning") {
    wi || (wi = oe(new h.SphereGeometry(0.038, 6, 6)));
    for (let r = 0; r < 3; r++) {
      const l = new h.Mesh(wi, ge(Gs(t, 0.65)));
      l.name = "mote", l.userData.phase = r / 3 * Math.PI * 2, i.add(l);
    }
  }
}
function Il(i, t, s, e) {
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
    for (const d of i.children) {
      if (d.name !== "mote") continue;
      const c = s * 14 + d.userData.phase;
      d.position.set(Math.cos(c) * 0.17, Math.sin(c) * 0.17, Math.sin(c * 0.5 + l) * 0.05), l++;
    }
    o && o.scale.setScalar(a * (0.92 + Math.sin(s * 15) * 0.08));
  }
}
function Cl(i, t) {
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
const Vo = {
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
function $o(i, t = !1, s = !1) {
  return i && Vo[i] !== void 0 ? Vo[i] : t ? 15909997 : s ? 11041132 : 13814717;
}
function No(i, t = 0.72, s = 0.075, e = 0.55) {
  const a = new Float32Array(42), n = new Float32Array(42), r = [], l = new h.Color(i);
  for (let u = 0; u <= 6; u++) {
    const f = u / 6, g = -f * t, p = s * 0.5 * (1 - f * 0.85), w = Math.pow(1 - f, 1.4), x = u * 2;
    if (a[x * 3] = -p, a[x * 3 + 1] = 0, a[x * 3 + 2] = g, a[(x + 1) * 3] = p, a[(x + 1) * 3 + 1] = 0, a[(x + 1) * 3 + 2] = g, n[x * 3] = l.r * w, n[x * 3 + 1] = l.g * w, n[x * 3 + 2] = l.b * w, n[(x + 1) * 3] = l.r * w, n[(x + 1) * 3 + 1] = l.g * w, n[(x + 1) * 3 + 2] = l.b * w, u < 6) {
      const v = x, M = x + 1, I = x + 2, E = x + 3;
      r.push(v, I, M, M, I, E);
    }
  }
  const d = new h.BufferGeometry();
  d.setAttribute("position", new h.BufferAttribute(a, 3)), d.setAttribute("color", new h.BufferAttribute(n, 3)), d.setIndex(r);
  const c = new h.MeshBasicMaterial({
    vertexColors: !0,
    transparent: !0,
    opacity: e,
    depthWrite: !1,
    side: h.DoubleSide,
    forceSinglePass: !0,
    blending: h.AdditiveBlending
  });
  return new h.Mesh(d, c);
}
class Tl {
  constructor(t, s = 3) {
    b(this, "lights", []);
    b(this, "active", 0);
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
    let l = this.lights.find((d) => d.age >= d.life);
    return l || (l = this.lights.reduce((d, c) => d.age / d.life > c.age / c.life ? d : c)), l.light.color.setHex(o), l.light.distance = n, l.light.position.set(t, s, e), l.light.intensity = a, l.age = 0, l.life = r, l.peak = a, this.active = Math.min(this.maxLights, this.active + 1), l.light;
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
class _l {
  constructor() {
    b(this, "free", /* @__PURE__ */ new Map());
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
    const r = Sl(t, s);
    return kl(r, t, s, e), r.userData.poolKey = o, r;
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
const M0 = 0.26, Uo = 0.26, zl = 0.13, x0 = 0.09, Dl = 0.14;
function Al(i, t) {
  const s = Math.max(1, Math.min(2.5, t)), e = Math.max(Math.abs(i.toX - i.fromX), Math.abs(i.toY - i.fromY)), o = (x0 + e * zl) / s;
  return { fromX: i.fromX, fromY: i.fromY, toX: i.toX, toY: i.toY, smashed: i.smashed, blasts: i.smashed ? [{ x: i.toX, y: i.toY }] : [], age: 0, rolling: o, duration: o + (i.smashed ? 0 : Dl / s) };
}
function Rl(i) {
  const t = new h.Group(), s = new h.Group(), e = new h.Group(), o = d0(i), a = o.children[0];
  return o.remove(a), t.add(a), o.position.y = -M0, e.add(o), s.add(e), t.add(s), t.userData.lean = s, t.userData.spin = e, t;
}
function Ho(i, t) {
  const s = t.toX - t.fromX, e = t.toY - t.fromY, o = Math.hypot(s, e) || 1, a = Math.min(1, t.age / t.rolling), n = t.smashed ? a : 1 - (1 - a) ** 1.7, r = Math.min(1, t.age / x0) * (t.age <= t.rolling ? 1 : 1 - Math.min(1, (t.age - t.rolling) / Math.max(1e-3, t.duration - t.rolling)));
  i.position.set(t.fromX + s * n, 0, t.fromY + e * n);
  const l = i.userData.lean, d = i.userData.spin, c = new h.Vector3(-e / o, 0, s / o), u = new h.Vector3(0, 1, 0);
  l.quaternion.slerpQuaternions(new h.Quaternion(), new h.Quaternion().setFromUnitVectors(u, c), r);
  const f = r * Math.PI / 2;
  l.position.y = M0 * Math.cos(f) + Uo * Math.sin(f), d.rotation.y = -(o * n) / Uo;
}
class Gl {
  constructor() {
    b(this, "now", 0);
    // A stalled renderer or a burst of turns must not build an unbounded backlog.
    b(this, "capacity", 128);
    b(this, "entries", []);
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
function Fl(i, t, s) {
  for (const e of i.children) {
    const o = e.userData.sway;
    if (typeof o != "number" || !Number.isFinite(o)) continue;
    const a = typeof e.userData.swayBase == "number" ? e.userData.swayBase : 0;
    e.rotation.z = a + (s ? 0 : Math.sin(t * 2.4 + o) * 0.12);
  }
}
function Ll(i, t, s) {
  const e = new h.Group(), o = (i * 73856093 ^ t * 19349663) >>> 0, a = new h.Mesh(s.moss, s.grasses[2]);
  a.scale.set(1.45, 0.38, 1.35), a.position.set(i + (o % 7 - 3) * 0.02, 0.03, t + ((o >> 3) % 7 - 3) * 0.02), e.add(a);
  const n = [];
  for (let l = 0; l < 7; l++) {
    const d = o + l * 2654435761 >>> 0, c = l / 7 * Math.PI * 2 + d % 100 / 100 * 0.55, u = 0.06 + (d >> 4) % 10 * 0.026, f = 0.65 + (d >> 8) % 10 * 0.085, g = new h.Object3D();
    g.scale.set(0.85 + (d >> 12) % 4 * 0.15, f, 1), g.position.set(i + Math.cos(c) * u, 0.2 * f, t + Math.sin(c) * u), g.rotation.set(Math.sin(c) * 0.32, c, -Math.cos(c) * 0.32), n.push({ pose: g, phase: l * 1.15 + i * 0.7 + t * 0.9, material: (l + (d & 3)) % s.grasses.length });
  }
  const r = [];
  for (let l = 0; l < s.grasses.length; l++) {
    const d = n.filter((u) => u.material === l);
    if (!d.length) continue;
    const c = new h.InstancedMesh(s.blade, s.grasses[l], d.length);
    c.instanceMatrix.setUsage(h.DynamicDrawUsage), d.forEach(({ pose: u, phase: f }, g) => {
      u.updateMatrix(), c.setMatrixAt(g, u.matrix), r.push({ mesh: c, index: g, pose: u, phase: f, baseZ: u.rotation.z, height: u.scale.y });
    }), c.instanceMatrix.needsUpdate = !0, c.computeBoundingSphere(), c.boundingSphere && (c.boundingSphere.radius += 0.1), e.add(c);
  }
  if (o % 3 === 0) {
    const l = i + ((o >> 5) % 5 - 2) * 0.07, d = t + ((o >> 9) % 5 - 2) * 0.07, c = new h.Mesh(s.mushroomStem, s.mushroomStemMaterial), u = new h.Mesh(s.mushroomCap, s.mushroomCapMaterial);
    c.position.set(l, 0.045, d), u.position.set(l, 0.085, d), e.add(c, u);
  }
  return e.userData.swayGroup = !0, e.userData.grassTile = { x: i, y: t }, e.userData.instancedGrassBlades = r, e;
}
const Bl = 0.62;
function El(i, t, s, e) {
  const o = Math.sin(e), a = Math.cos(e);
  return s.some((n) => {
    const r = i - n.x, l = t - n.y, d = r * o + l * a, c = r * a - l * o;
    return d > -0.6 && d < 1.5 && Math.abs(c) < 0.8;
  });
}
function Ol(i, t, s, e) {
  const o = i.userData.parted ?? 0, a = t ? 1 : 0;
  i.userData.parted = e || Math.abs(a - o) < 0.01 ? a : o + (a - o) * Math.min(1, s * 7);
}
function Wl(i, t, s) {
  const e = i.userData.instancedGrassBlades;
  if (!e) return !1;
  const o = 1 - Bl * (i.userData.parted ?? 0);
  for (const a of e)
    a.pose.scale.y = a.height * o, a.pose.position.y = 0.2 * a.height * o, a.pose.rotation.z = a.baseZ + (s ? 0 : Math.sin(t * 2.4 + a.phase) * 0.12), a.pose.updateMatrix(), a.mesh.setMatrixAt(a.index, a.pose.matrix), a.mesh.instanceMatrix.needsUpdate = !0;
  return !0;
}
function Ae(i) {
  return (t) => {
    const s = Math.sin((i + 1) * 12.9898 + t * 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
}
function bt(i, t, s, e = Math.min(i, t, s) * 0.2, o = 1, a = 0) {
  const n = [i / 2, t / 2, s / 2], r = [], l = [], d = [], c = new h.Vector3(), u = new h.Vector3(), f = new h.Vector3(), g = new h.Vector3(), p = (v) => {
    const M = v.map(([y, C, k]) => new h.Vector3(y * (1 + (o - 1) * (0.5 - C / t)), C, k));
    g.set(0, 0, 0);
    for (const y of M) g.add(y);
    f.crossVectors(c.subVectors(M[1], M[0]), u.subVectors(M[2], M[0])).normalize(), f.dot(g) < 0 && (M.reverse(), f.negate());
    const I = Math.abs(f.x), E = Math.abs(f.y), W = Math.abs(f.z);
    for (let y = 1; y < M.length - 1; y++)
      for (const C of [M[0], M[y], M[y + 1]])
        r.push(C.x, C.y, C.z), l.push(f.x, f.y, f.z), E > I && E > W ? d.push(C.x + a * 0.37, C.z + a * 0.61) : I > W ? d.push(C.z + a * 0.37, C.y + a * 0.61) : d.push(C.x + a * 0.37, C.y + a * 0.61);
  }, w = (v, M, I, E) => {
    const W = [0, 0, 0];
    return W[v] = M * n[v], W[(v + 1) % 3] = I * (n[(v + 1) % 3] - e), W[(v + 2) % 3] = E * (n[(v + 2) % 3] - e), W;
  };
  for (let v = 0; v < 3; v++)
    for (const M of [-1, 1]) {
      p([w(v, M, -1, -1), w(v, M, 1, -1), w(v, M, 1, 1), w(v, M, -1, 1)]);
      for (const I of [-1, 1]) p([w(v, M, I, -1), w(v, M, I, 1), w((v + 1) % 3, I, 1, M), w((v + 1) % 3, I, -1, M)]);
    }
  for (const v of [-1, 1]) for (const M of [-1, 1]) for (const I of [-1, 1]) p([w(0, v, M, I), w(1, M, I, v), w(2, I, v, M)]);
  const x = new h.BufferGeometry();
  return x.setAttribute("position", new h.Float32BufferAttribute(r, 3)), x.setAttribute("normal", new h.Float32BufferAttribute(l, 3)), x.setAttribute("uv", new h.Float32BufferAttribute(d, 2)), x;
}
class ze {
  constructor() {
    b(this, "parts", []);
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
    const t = j0(this.parts, !1);
    t.userData.shared = !0, t.userData.parts = this.parts.length;
    for (const s of this.parts) s.dispose();
    return t;
  }
}
const jo = /* @__PURE__ */ new Map();
function qt(i, t) {
  let s = jo.get(i);
  if (!s) {
    const e = new ze();
    t(e), jo.set(i, s = e.done());
  }
  return s;
}
const b0 = (i, t, s, e) => {
  const o = Ut(i, t, 16777215, { roughness: s, metalness: e });
  return o.vertexColors = !0, o;
}, Ss = () => b0("floor_iron", "metal", 0.72, 0.4), Vl = () => b0("floor_stone", "stone", 0.94, 0.02), $l = () => ut("floor_plain", () => new h.MeshStandardMaterial({ vertexColors: !0, roughness: 0.92 })), Si = $l, Nl = () => ut("floor_fungus", () => new h.MeshStandardMaterial({ vertexColors: !0, emissive: 1740672, emissiveIntensity: 0.4, roughness: 0.65 })), It = (i, t, s) => new h.BoxGeometry(i, t, s), Xo = () => qt("grate", (i) => {
  i.paint(460810, (t) => t.add(It(0.46, 0.012, 0.46), [0, 1e-3, 0])), i.paint(5914672, (t) => {
    for (const s of [-1, 1])
      t.add(bt(0.56, 0.034, 0.066, 8e-3), [0, 0.01, s * 0.247]), t.add(bt(0.066, 0.034, 0.43, 8e-3), [s * 0.247, 0.01, 0]);
  }), i.paint(4930096, (t) => {
    for (let s = -2; s <= 2; s++) t.add(It(0.03, 0.02, 0.45), [s * 0.083, 0.011, 0], [0, s === 1 ? 0.13 : 0, 0]);
    t.add(It(0.45, 0.014, 0.03), [0, 0.014, 0.05]);
  }), i.paint(8018498, (t) => {
    for (const s of [-1, 1]) for (const e of [-1, 1]) t.add(new h.CylinderGeometry(0.016, 0.02, 0.014, 6), [s * 0.247, 0.032, e * 0.247]);
  });
}), Ul = () => qt("pipe", (i) => {
  const t = [Math.PI / 2, 0, 0];
  i.paint(7029810, (s) => s.add(new h.CylinderGeometry(0.08, 0.08, 0.24, 10, 1, !0), [0, 0, 0.02], t)), i.paint(8213824, (s) => {
    s.add(new h.CylinderGeometry(0.125, 0.125, 0.035, 10), [0, 0, -0.035], t), s.add(new h.TorusGeometry(0.082, 0.017, 5, 10), [0, 0, 0.14]);
  }), i.paint(4863275, (s) => {
    for (let e = 0; e < 4; e++) s.add(It(0.026, 0.026, 0.03), [Math.cos(e * 1.571 + 0.785) * 0.104, Math.sin(e * 1.571 + 0.785) * 0.104, -0.01]);
  }), i.paint(460810, (s) => s.add(new h.CircleGeometry(0.078, 10), [0, 0, 0.125])), i.paint(5582879, (s) => s.add(It(0.05, 0.16, 0.012), [0.012, -0.17, -0.05]));
}), Hl = () => qt("moss", (i) => {
  const t = Ae(4);
  for (let s = 0; s < 5; s++) {
    const e = s * 1.35, o = s ? 0.09 : 0;
    i.paint(s % 2 ? 5012037 : 3892036, (a) => a.add(new h.IcosahedronGeometry(s ? 0.05 + t(s) * 0.025 : 0.1, 0).scale(1, 0.55, 1), [Math.cos(e) * o, 0, Math.sin(e) * o], [0, t(s + 7) * 3, 0]));
  }
}), Yo = (i) => qt(`mushroom${i}`, (t) => {
  [[0, 0, 1], [0.085, 0.035, 0.72], [-0.05, 0.07, 0.55]].forEach(([e, o, a], n) => {
    const r = (n - 1) * 0.14;
    t.paint(i ? 10471869 : 13616040, (l) => l.add(new h.CylinderGeometry(0.014 * a, 0.022 * a, 0.09 * a, 5), [e, 0.045 * a, o], [0, 0, r])), t.paint(i ? 6220500 : 10111794, (l) => l.add(new h.SphereGeometry(0.062 * a, 8, 3, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1, 0.8, 1), [e - r * 0.06, 0.082 * a, o], [0, n, r])), t.paint(i ? 3116932 : 12167564, (l) => l.add(new h.CircleGeometry(0.06 * a, 8), [e - r * 0.06, 0.083 * a, o], [Math.PI / 2, 0, 0]));
  });
}), jl = () => qt("bones", (i) => {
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
}), Ce = (i) => new h.Color(i, i, i).getHex(h.LinearSRGBColorSpace), S0 = new h.Color(0.42, 0.55, 0.85).getHex(h.LinearSRGBColorSpace), Xl = () => qt("cask", (i) => {
  const t = Ae(17), s = 12, e = [[0.142, 0], [0.166, 0.11], [0.175, 0.22], [0.166, 0.33], [0.142, 0.44]];
  for (let o = 0; o < s; o++)
    i.paint(Ce(0.74 + t(o) * 0.26), (a) => {
      a.add(new h.LatheGeometry(e.map(([n, r]) => new h.Vector2(n, r)), 1, o / s * Math.PI * 2, Math.PI * 2 / s), [0, 0, 0]);
    });
  i.paint(S0, (o) => {
    for (const [a, n, r] of [[0.035, 0.152, 0.157], [0.125, 0.171, 0.174], [0.315, 0.174, 0.171], [0.405, 0.157, 0.152]]) o.add(new h.CylinderGeometry(r, n, 0.034, s, 1, !0), [0, a, 0]);
  }), i.paint(Ce(0.42), (o) => o.add(new h.CircleGeometry(0.14, s), [0, 0.422, 0], [-Math.PI / 2, 0, 0])), i.paint(Ce(0.85), (o) => {
    for (let a = -1; a < 2; a++) o.add(It(0.072, 8e-3, a ? 0.21 : 0.265), [a * 0.077, 0.424, 0]);
    o.add(new h.CylinderGeometry(0.02, 0.024, 0.02, 6), [0, 0.22, 0.177], [Math.PI / 2, 0, 0]);
  });
}), Yl = () => qt("storecrate", (i) => {
  const t = Ae(29);
  i.paint(Ce(0.14), (s) => s.add(It(0.88, 0.9, 0.88), [0, 0.48, 0]));
  for (let s = 0; s < 4; s++) {
    const e = s * Math.PI / 2, o = Math.sin(e), a = Math.cos(e), n = (r, l, d, c, u = 0) => {
      u && r.rotateZ(u), i.add(r, [a * l + o * c, d, -o * l + a * c], [0, e, 0]);
    };
    for (let r = 0; r < 4; r++) i.paint(Ce(0.72 + t(s * 4 + r) * 0.28), () => n(It(0.84, 0.17, 0.05), 0, 0.2 + r * 0.2, 0.445));
    i.paint(Ce(0.56), () => {
      for (const r of [0.075, 0.925]) n(It(0.84, 0.13, 0.05), 0, r, 0.468);
      n(It(0.98, 0.1, 0.035), 0, 0.5, 0.472, (s % 2 ? 1 : -1) * 0.72), n(It(0.13, 1, 0.13), 0.432, 0.5, 0.432);
    }), i.paint(S0, () => {
      for (const r of [0.09, 0.91]) n(It(0.17, 0.1, 0.17), 0.425, r, 0.425);
    });
  }
  for (let s = 0; s < 5; s++) i.paint(Ce(0.74 + t(s + 40) * 0.26), (e) => e.add(It(0.178, 0.05, 0.98), [(s - 2) * 0.19, 1 + t(s + 50) * 0.012, 0]));
  i.paint(Ce(0.56), (s) => {
    for (const e of [-0.3, 0.3]) s.add(It(0.96, 0.035, 0.11), [0, 1.035, e]);
  });
}), v0 = 0.95, Kl = (i) => qt(`chasm${i}`, (t) => {
  const s = Ae(i * 31 + 8), e = [5130821, 3486255, 2039325, 855568], o = v0 / e.length;
  e.forEach((n, r) => t.paint(n, (l) => l.add(It(1, o, 0.04), [0, -0.012 - o * (r + 0.5), -0.5])));
  let a = -0.5;
  for (let n = 0; n < 4; n++) {
    const r = n === 3 ? 0.5 - a : 0.2 + s(n) * 0.09, l = 0.06 + s(n + 5) * 0.09, d = 0.1 + s(n + 9) * 0.05;
    t.paint(n % 2 ? 8354417 : 7170401, (c) => c.add(bt(r - 0.012, d, l + 0.04, 0.016, 1, n), [a + r / 2, -0.012 - d / 2, -0.52 + (l + 0.04) / 2], [s(n + 13) * 0.09, (s(n + 17) - 0.5) * 0.12, 0])), a += r;
  }
  for (let n = 0; n < 5; n++) {
    const r = -0.24 - n * 0.12;
    t.paint(e[Math.min(3, 1 + (n >> 1))], (l) => l.add(bt(0.2 + s(n + 20) * 0.16, 0.09, 0.07 + s(n + 25) * 0.05, 0.014), [(s(n + 30) - 0.5) * 0.66, r, -0.465]));
  }
}), Ko = 3;
function ql(i, t) {
  const s = [];
  for (const { x: e, y: o } of i) for (const [a, n] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) t(e + a, o + n) === !1 && s.push({ x: e, y: o, dx: a, dy: n });
  return s;
}
function Ql(i) {
  const t = new h.Group(), s = Array.from({ length: Ko }, () => []);
  for (const o of i) s[(o.x * 7 + o.y * 13 + o.dx * 3 + o.dy * 5 + 80) % Ko].push(o);
  const e = new h.Matrix4();
  return s.forEach((o, a) => {
    if (!o.length) return;
    const n = new h.InstancedMesh(Kl(a), Vl(), o.length);
    o.forEach((r, l) => n.setMatrixAt(l, e.makeRotationY(Math.atan2(-r.dx, -r.dy)).setPosition(r.x, 0, r.y))), n.instanceMatrix.needsUpdate = !0, n.computeBoundingSphere(), t.add(n);
  }), t;
}
const Zl = (i) => qt(`crack${i}`, (t) => {
  const s = Ae(i * 11 + 2), e = (a, n, r) => {
    const l = [];
    for (let c = 0; c < a.length - 1; c++) {
      const [u, f] = a[c], [g, p] = a[c + 1], w = Math.hypot(g - u, p - f), x = -(p - f) / w, v = (g - u) / w, M = n + (r - n) * c / (a.length - 1), I = n + (r - n) * (c + 1) / (a.length - 1);
      l.push(u - x * M, f - v * M, 0, g - x * I, p - v * I, 0, g + x * I, p + v * I, 0), l.push(u - x * M, f - v * M, 0, g + x * I, p + v * I, 0, u + x * M, f + v * M, 0);
    }
    const d = new h.BufferGeometry();
    d.setAttribute("position", new h.Float32BufferAttribute(l, 3)), d.computeVertexNormals(), t.add(d, [0, 0, 0]);
  }, o = [];
  for (let a = 0; a <= 7; a++) o.push([(a % 2 ? 1 : -1) * (0.02 + s(a) * 0.045) + (a - 3.5) * 0.018, -0.38 + a * 0.108]);
  e(o, 0.017, 6e-3), e([o[2], [o[2][0] - 0.1, o[2][1] + 0.07], [o[2][0] - 0.13, o[2][1] + 0.17]], 0.01, 3e-3), e([o[4], [o[4][0] + 0.09, o[4][1] + 0.05], [o[4][0] + 0.15, o[4][1] + 0.03]], 9e-3, 3e-3);
}), Jl = () => qt("spikes", (i) => {
  const t = Ae(6);
  for (let s = 0; s < 8; s++) {
    const e = s / 8 * Math.PI * 2, o = 0.26 + t(s) * 0.12, a = Math.cos(e) * 0.46, n = Math.sin(e) * 0.46;
    i.paint(4866118, (r) => r.add(new h.ConeGeometry(0.036, o, 4), [a, o / 2, n], [Math.sin(e) * 0.22, e, -Math.cos(e) * 0.22])), i.paint(3024939, (r) => r.add(bt(0.1, 0.05, 0.1, 0.014), [a, 0.022, n], [0, e, 0]));
  }
}), qo = {
  poison_dart: [8843180, 1483594],
  fire: [16347926, 15357964],
  alarm: [16096779, 14251782],
  chilling: [3718648, 165063],
  toxic_vent: [4906624, 1483594],
  gripping: [15680580, 12131356]
};
function th(i, t) {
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
function eh(i, t) {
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
function Qo(i) {
  const t = i && i in qo ? i : "poison_dart", [s, e] = qo[t], o = new h.Group();
  return o.add(
    new h.Mesh(qt(`trap_${t}`, (a) => eh(a, t)), Ss()),
    new h.Mesh(qt(`trapglow_${t}`, (a) => th(a, t)), ut(`trap_glow_${t}`, () => new h.MeshStandardMaterial({ color: s, emissive: e, emissiveIntensity: 0.72, roughness: 0.35 })))
  ), o;
}
function sh(i, t, s) {
  const e = new h.InstancedMesh(t, s, i.length), o = new h.Matrix4();
  return i.forEach(({ x: a, y: n }, r) => {
    e.setMatrixAt(r, o.makeTranslation(a, -v0, n));
  }), e.instanceMatrix.needsUpdate = !0, e.computeBoundingSphere(), e;
}
const di = 0.45, Is = 1.5, Ji = 1.7, Vi = 0.5;
function ih(i) {
  const t = Math.max(1, i), s = t >= 3;
  return { remaining: t, peak: Math.max(3, t), level: s ? 0 : P0(t, 3), age: s ? 0 : di, outAge: -1 };
}
function P0(i, t) {
  if (i <= 0) return 0;
  const s = Math.max(3, t), e = Math.min(1, Math.max(0, (i - 1) / Math.max(1, s - 1)));
  return Vi + (1 - Vi) * e;
}
function oh(i, t) {
  t > 0 && i.outAge >= 0 && (i.outAge = -1, i.age = Math.min(i.age, di * 0.5)), i.remaining = Math.max(0, t), t > i.peak && (i.peak = t);
}
function ah(i) {
  i.outAge < 0 && (i.outAge = 0, i.remaining = 0);
}
function nh(i) {
  return i.outAge >= 0 ? i.outAge < Is ? "embers" : i.outAge < Is + Ji ? "smoke" : "out" : i.age < di ? "ignition" : i.remaining / Math.max(3, i.peak) >= 0.6 ? "burning" : "diminishing";
}
const Fs = (i) => {
  const t = Math.min(1, Math.max(0, i));
  return t * t * (3 - 2 * t);
};
function rh(i, t) {
  i.age += t, i.outAge >= 0 && (i.outAge += t);
  const s = i.outAge >= 0 ? 0 : P0(i.remaining, i.peak), e = 1 - Math.exp(-t * (s > i.level ? 9 : 4.5));
  i.level += (s - i.level) * e;
  const o = nh(i), a = i.level;
  switch (o) {
    case "ignition": {
      const n = i.age / di, r = Math.sin(Math.PI * Math.min(1, n)) * 0.35, l = Fs(n * 1.6);
      return { stage: o, flame: Math.max(a, l) * (1 + r), glowScale: 0.6 + 0.7 * l + r, glowOpacity: Math.min(1, 0.4 + l * 0.8), ember: l, scorch: l, sparkRate: 14 * (1 - n) + 2, smokeRate: 0.5 };
    }
    case "burning":
    case "diminishing":
      return { stage: o, flame: a, glowScale: 0.55 + 0.55 * a, glowOpacity: 0.35 + 0.65 * a, ember: 0.7 + 0.3 * a, scorch: 1, sparkRate: 2.5 * a * a, smokeRate: 1.2 + 1.2 * (1 - a) };
    case "embers": {
      const n = i.outAge / Is, r = Math.max(0, 1 - n * 4) * Math.min(a + 0.15, Vi) * 0.6;
      return { stage: o, flame: r, glowScale: 0.55 - 0.15 * n, glowOpacity: 0.32 * (1 - Fs(n)), ember: 0.75 * (1 - Fs(n)) + 0.08, scorch: 1, sparkRate: 0.9 * (1 - n), smokeRate: 2.2 };
    }
    case "smoke": {
      const n = (i.outAge - Is) / Ji;
      return { stage: o, flame: 0, glowScale: 0.4, glowOpacity: 0, ember: 0.08 * (1 - n), scorch: 1 - 0.45 * Fs(n), sparkRate: 0, smokeRate: 1.4 * (1 - n) };
    }
    default:
      return { stage: o, flame: 0, glowScale: 0.4, glowOpacity: 0, ember: 0, scorch: 0.55, sparkRate: 0, smokeRate: 0 };
  }
}
const lh = Is + Ji, ps = ["low", "medium", "high"], hh = {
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
class vs {
  constructor(t, s = hh) {
    b(this, "level");
    b(this, "ceiling");
    b(this, "frames", 0);
    b(this, "time", 0);
    b(this, "slowFrames", 0);
    b(this, "slow", 0);
    b(this, "fast", 0);
    b(this, "lastChangeAt", -1 / 0);
    /** Seconds at which each level was last dropped from. */
    b(this, "droppedAt", ps.map(() => -1 / 0));
    b(this, "lastFps", 0);
    b(this, "windows", 0);
    this.cfg = s, this.level = vs.indexOf(t), this.ceiling = ps.length - 1;
  }
  static indexOf(t) {
    return t === "ultra" ? ps.length - 1 : Math.max(0, ps.indexOf(t));
  }
  get quality() {
    return ps[this.level];
  }
  /** Never climb above this (after a GPU context loss, for example). Lowers the current level if needed. */
  capAt(t) {
    this.ceiling = vs.indexOf(t), this.level > this.ceiling && (this.level = this.ceiling);
  }
  /** Follow an outside change (benchmark, recovery) without counting it as the governor's own. */
  sync(t, s) {
    this.level = Math.min(this.ceiling, vs.indexOf(t)), this.lastChangeAt = s, this.resetWindow(), this.slow = this.fast = 0;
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
const ti = {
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
class ts {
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
const ch = new tl(-1, 1, 1, -1, 0, 1);
class dh extends el {
  constructor() {
    super(), this.setAttribute("position", new Fo([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3)), this.setAttribute("uv", new Fo([0, 2, 0, 0, 2, 0], 2));
  }
}
const uh = new dh();
class to {
  /**
   * Constructs a new full screen quad.
   *
   * @param {?Material} material - The material to render te full screen quad with.
   */
  constructor(t) {
    this._mesh = new Jr(uh, t);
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
    t.render(this._mesh, ch);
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
class ph extends ts {
  /**
   * Constructs a new shader pass.
   *
   * @param {Object|ShaderMaterial} [shader] - A shader object holding vertex and fragment shader as well as
   * defines and uniforms. It's also valid to pass a custom shader material.
   * @param {string} [textureID='tDiffuse'] - The name of the texture uniform that should sample
   * the read buffer.
   */
  constructor(t, s = "tDiffuse") {
    super(), this.textureID = s, this.uniforms = null, this.material = null, t instanceof qe ? (this.uniforms = t.uniforms, this.material = t) : t && (this.uniforms = li.clone(t.uniforms), this.material = new qe({
      name: t.name !== void 0 ? t.name : "unspecified",
      defines: Object.assign({}, t.defines),
      uniforms: this.uniforms,
      vertexShader: t.vertexShader,
      fragmentShader: t.fragmentShader
    })), this._fsQuad = new to(this.material);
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
class Zo extends ts {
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
class fh extends ts {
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
class mh {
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
      const e = t.getSize(new me());
      this._width = e.width, this._height = e.height, s = new Qs(this._width * this._pixelRatio, this._height * this._pixelRatio, { type: Zs }), s.texture.name = "EffectComposer.rt1";
    } else
      this._width = s.width, this._height = s.height;
    this.renderTarget1 = s, this.renderTarget2 = s.clone(), this.renderTarget2.texture.name = "EffectComposer.rt2", this.writeBuffer = this.renderTarget1, this.readBuffer = this.renderTarget2, this.renderToScreen = !0, this.passes = [], this.copyPass = new ph(ti), this.copyPass.material.blending = sl, this.clock = new il();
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
        Zo !== void 0 && (n instanceof Zo ? e = !0 : n instanceof fh && (e = !1));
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
      const s = this.renderer.getSize(new me());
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
class gh extends ts {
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
    super(), this.scene = t, this.camera = s, this.overrideMaterial = e, this.clearColor = o, this.clearAlpha = a, this.clear = !0, this.clearDepth = !1, this.needsSwap = !1, this._oldClearColor = new hi();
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
const wh = {
  uniforms: {
    tDiffuse: { value: null },
    luminosityThreshold: { value: 1 },
    smoothWidth: { value: 1 },
    defaultColor: { value: new hi(0) },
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
class De extends ts {
  /**
   * Constructs a new Unreal Bloom pass.
   *
   * @param {Vector2} [resolution] - The effect's resolution.
   * @param {number} [strength=1] - The Bloom strength.
   * @param {number} radius - The Bloom radius.
   * @param {number} threshold - The luminance threshold limits which bright areas contribute to the Bloom effect.
   */
  constructor(t, s = 1, e, o) {
    super(), this.strength = s, this.radius = e, this.threshold = o, this.resolution = t !== void 0 ? new me(t.x, t.y) : new me(256, 256), this.clearColor = new hi(0, 0, 0), this.needsSwap = !1, this.renderTargetsHorizontal = [], this.renderTargetsVertical = [], this.nMips = 5;
    let a = Math.round(this.resolution.x / 2), n = Math.round(this.resolution.y / 2);
    this.renderTargetBright = new Qs(a, n, { type: Zs }), this.renderTargetBright.texture.name = "UnrealBloomPass.bright", this.renderTargetBright.texture.generateMipmaps = !1;
    for (let c = 0; c < this.nMips; c++) {
      const u = new Qs(a, n, { type: Zs });
      u.texture.name = "UnrealBloomPass.h" + c, u.texture.generateMipmaps = !1, this.renderTargetsHorizontal.push(u);
      const f = new Qs(a, n, { type: Zs });
      f.texture.name = "UnrealBloomPass.v" + c, f.texture.generateMipmaps = !1, this.renderTargetsVertical.push(f), a = Math.round(a / 2), n = Math.round(n / 2);
    }
    const r = wh;
    this.highPassUniforms = li.clone(r.uniforms), this.highPassUniforms.luminosityThreshold.value = o, this.highPassUniforms.smoothWidth.value = 0.01, this.materialHighPassFilter = new qe({
      uniforms: this.highPassUniforms,
      vertexShader: r.vertexShader,
      fragmentShader: r.fragmentShader
    }), this.separableBlurMaterials = [];
    const l = [3, 5, 7, 9, 11];
    a = Math.round(this.resolution.x / 2), n = Math.round(this.resolution.y / 2);
    for (let c = 0; c < this.nMips; c++)
      this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[c])), this.separableBlurMaterials[c].uniforms.invSize.value = new me(1 / a, 1 / n), a = Math.round(a / 2), n = Math.round(n / 2);
    this.compositeMaterial = this._getCompositeMaterial(this.nMips), this.compositeMaterial.uniforms.blurTexture1.value = this.renderTargetsVertical[0].texture, this.compositeMaterial.uniforms.blurTexture2.value = this.renderTargetsVertical[1].texture, this.compositeMaterial.uniforms.blurTexture3.value = this.renderTargetsVertical[2].texture, this.compositeMaterial.uniforms.blurTexture4.value = this.renderTargetsVertical[3].texture, this.compositeMaterial.uniforms.blurTexture5.value = this.renderTargetsVertical[4].texture, this.compositeMaterial.uniforms.bloomStrength.value = s, this.compositeMaterial.uniforms.bloomRadius.value = 0.1;
    const d = [1, 0.8, 0.6, 0.4, 0.2];
    this.compositeMaterial.uniforms.bloomFactors.value = d, this.bloomTintColors = [new rs(1, 1, 1), new rs(1, 1, 1), new rs(1, 1, 1), new rs(1, 1, 1), new rs(1, 1, 1)], this.compositeMaterial.uniforms.bloomTintColors.value = this.bloomTintColors, this.copyUniforms = li.clone(ti.uniforms), this.blendMaterial = new qe({
      uniforms: this.copyUniforms,
      vertexShader: ti.vertexShader,
      fragmentShader: ti.fragmentShader,
      blending: ol,
      depthTest: !1,
      depthWrite: !1,
      transparent: !0
    }), this._oldClearColor = new hi(), this._oldClearAlpha = 1, this._basic = new al(), this._fsQuad = new to(null);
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
      this.renderTargetsHorizontal[a].setSize(e, o), this.renderTargetsVertical[a].setSize(e, o), this.separableBlurMaterials[a].uniforms.invSize.value = new me(1 / e, 1 / o), e = Math.round(e / 2), o = Math.round(o / 2);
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
      this._fsQuad.material = this.separableBlurMaterials[l], this.separableBlurMaterials[l].uniforms.colorTexture.value = r.texture, this.separableBlurMaterials[l].uniforms.direction.value = De.BlurDirectionX, t.setRenderTarget(this.renderTargetsHorizontal[l]), t.clear(), this._fsQuad.render(t), this.separableBlurMaterials[l].uniforms.colorTexture.value = this.renderTargetsHorizontal[l].texture, this.separableBlurMaterials[l].uniforms.direction.value = De.BlurDirectionY, t.setRenderTarget(this.renderTargetsVertical[l]), t.clear(), this._fsQuad.render(t), r = this.renderTargetsVertical[l];
    this._fsQuad.material = this.compositeMaterial, this.compositeMaterial.uniforms.bloomStrength.value = this.strength, this.compositeMaterial.uniforms.bloomRadius.value = this.radius, this.compositeMaterial.uniforms.bloomTintColors.value = this.bloomTintColors, t.setRenderTarget(this.renderTargetsHorizontal[0]), t.clear(), this._fsQuad.render(t), this._fsQuad.material = this.blendMaterial, this.copyUniforms.tDiffuse.value = this.renderTargetsHorizontal[0].texture, a && t.state.buffers.stencil.setTest(!0), this.renderToScreen ? (t.setRenderTarget(null), this._fsQuad.render(t)) : (t.setRenderTarget(e), this._fsQuad.render(t)), t.setClearColor(this._oldClearColor, this._oldClearAlpha), t.autoClear = n;
  }
  // internals
  _getSeparableBlurMaterial(t) {
    const s = [];
    for (let e = 0; e < t; e++)
      s.push(0.39894 * Math.exp(-0.5 * e * e / (t * t)) / t);
    return new qe({
      defines: {
        KERNEL_RADIUS: t
      },
      uniforms: {
        colorTexture: { value: null },
        invSize: { value: new me(0.5, 0.5) },
        // inverse texture size
        direction: { value: new me(0.5, 0.5) },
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
    return new qe({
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
De.BlurDirectionX = new me(1, 0);
De.BlurDirectionY = new me(0, 1);
const Ls = {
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
class yh extends ts {
  /**
   * Constructs a new output pass.
   */
  constructor() {
    super(), this.uniforms = li.clone(Ls.uniforms), this.material = new nl({
      name: Ls.name,
      uniforms: this.uniforms,
      vertexShader: Ls.vertexShader,
      fragmentShader: Ls.fragmentShader
    }), this._fsQuad = new to(this.material), this._outputColorSpace = null, this._toneMapping = null;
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
    this.uniforms.tDiffuse.value = e.texture, this.uniforms.toneMappingExposure.value = t.toneMappingExposure, (this._outputColorSpace !== t.outputColorSpace || this._toneMapping !== t.toneMapping) && (this._outputColorSpace = t.outputColorSpace, this._toneMapping = t.toneMapping, this.material.defines = {}, rl.getTransfer(this._outputColorSpace) === ll && (this.material.defines.SRGB_TRANSFER = ""), this._toneMapping === hl ? this.material.defines.LINEAR_TONE_MAPPING = "" : this._toneMapping === cl ? this.material.defines.REINHARD_TONE_MAPPING = "" : this._toneMapping === dl ? this.material.defines.CINEON_TONE_MAPPING = "" : this._toneMapping === ul ? this.material.defines.ACES_FILMIC_TONE_MAPPING = "" : this._toneMapping === pl ? this.material.defines.AGX_TONE_MAPPING = "" : this._toneMapping === fl ? this.material.defines.NEUTRAL_TONE_MAPPING = "" : this._toneMapping === ml && (this.material.defines.CUSTOM_TONE_MAPPING = ""), this.material.needsUpdate = !0), this.renderToScreen === !0 ? (t.setRenderTarget(null), this._fsQuad.render(t)) : (t.setRenderTarget(s), this.clear && t.clear(t.autoClearColor, t.autoClearDepth, t.autoClearStencil), this._fsQuad.render(t));
  }
  /**
   * Frees the GPU-related resources allocated by this instance. Call this
   * method whenever the pass is no longer used in your app.
   */
  dispose() {
    this.material.dispose(), this._fsQuad.dispose();
  }
}
function ci(i) {
  return i !== B.HighGrass && Ke(i);
}
function k0(i) {
  return i === B.Wall || i === B.DoorSecret || i === B.DoorClosed || i === B.DoorLocked || i === B.BossExitLocked || i === B.SealedDoor;
}
function $i(i, t) {
  if (t.length !== i.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  for (let s = 0; s < t.length; s++) {
    const e = i.tiles[s];
    e?.explored ? e.visible && (t[s] = k0(e.type) ? 3 : ci(e.type) ? 2 : 1) : t[s] = 0;
  }
}
function eo(i) {
  return !i.visible || ci(i.type);
}
function Jo(i, t, s) {
  return s ? 0 : Math.sin(i * 9 + t) * 0.5 + Math.cos(i * 15.3 + t * 1.3) * 0.24 - Math.max(0, Math.sin(i * 0.9 + t * 0.7) - 0.92) * 9;
}
const Mh = 12, xh = 6.5;
function bh(i, t, s) {
  if (s && s.length !== i.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  const e = [];
  for (let a = 0; a < i.tiles.length; a++) (s ? s[a] !== 1 : eo(i.tiles[a])) && e.push(a);
  const o = t.map(({ x: a, y: n }) => {
    const r = a >= 0 && n >= 0 && a < i.width && n < i.height;
    return `${a},${n},${r && i.tiles[n * i.width + a]?.visible ? 1 : 0}`;
  });
  return `${i.width}x${i.height}|${e.join(",")}|${o.join(";")}`;
}
function Sh(i, t, s = 5.5, e) {
  if (e && e.length !== i.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  const o = new Float32Array(i.tiles.length), a = t.map(({ x: n, y: r }) => {
    if (n < 0 || r < 0 || n >= i.width || r >= i.height || !i.tiles[r * i.width + n]?.visible)
      return /* @__PURE__ */ new Set();
    const l = Zi(i, n, r, Math.ceil(s), (d, c, u) => e ? e[u * i.width + c] !== 1 : eo(d));
    for (const d of l) {
      const c = Math.hypot(d % i.width - n, Math.floor(d / i.width) - r), u = Math.pow(Math.max(0, 1 - c / (s + 0.45)), 1.65);
      u > o[d] && (o[d] = u);
    }
    return l;
  });
  return { strength: o, visibleTiles: a };
}
function vh(i) {
  return [
    ...(i.sconces ?? []).filter((t) => t.lit).map((t) => ({ x: t.fx, y: t.fy })),
    ...(i.flares ?? []).filter((t) => t.turns > 0).map((t) => ({ x: t.x, y: t.y })),
    ...(i.campfires ?? []).map((t) => ({ x: t.x, y: t.y })),
    ...(i.stations ?? []).filter((t) => t.kind === "brazier" && !t.used).map((t) => ({ x: t.x, y: t.y }))
  ];
}
function Ph(i, t, s) {
  let e = !1;
  for (const o of i)
    o.torch < 0 || t[o.torch]?.flame.visible || (s.delete(o.torch), o.torch = -1, o.level = 0, o.light.intensity = 0, e = !0);
  return e;
}
const ta = { bright: 1, low: 0.62, doused: 0.22, out: 0.05 }, ea = 2.2;
function kh(i, t) {
  const s = t.guttering ? ta.out : ta[t.stance], e = Math.max(0, Math.min(0.1, t.dt));
  i.heroId !== t.heroId && (i.heroId = t.heroId, i.glow = s, i.outTimer = 0, i.wasOut = t.guttering, i.emberAcc = i.smokeAcc = 0), t.guttering && !i.wasOut && (i.outTimer = ea), t.guttering || (i.outTimer = 0), i.wasOut = t.guttering;
  const o = i.outTimer > 0, a = i.glow < s ? 3.2 : o ? 1.05 : 2.4;
  i.glow += (s - i.glow) * Math.min(1, e * a), i.outTimer = Math.max(0, i.outTimer - e);
  const n = t.time, r = !t.guttering && t.fuel > 0 && t.fuel <= t.dimAt ? 1 - t.fuel / t.dimAt : 0, l = o ? 1 - i.outTimer / ea : 0;
  let d = 0, c = 1;
  if (!t.reducedMotion) {
    const p = 0.7 + 0.3 * Math.sin(n * 0.83 + 1.1) * Math.sin(n * 0.31) + 0.25 * Math.sin(n * 2.17 + Math.sin(n * 0.57) * 2.4);
    d = (Math.sin(n * 6.4) * 0.26 + Math.cos(n * 11.7) * 0.13 + Math.sin(n * 19.1 + 0.6) * 0.06 * (1 + r)) * p * (1 + r * 1.6 + l * 2);
    const w = Math.max(0, Math.sin(n * 17.3) * Math.sin(n * 5.9 + 1.7)), x = o ? 0.35 + 0.55 * l : r * 0.45;
    c = Math.max(0.12, 1 - x * Math.pow(w, o ? 0.6 : 1.4));
  }
  const u = Math.max(0, Math.min(1, (0.4 - i.glow) / 0.35));
  let f = 0, g = 0;
  if (!t.reducedMotion) {
    const p = o ? 16 * (1 - l) + 2 : r > 0 ? 0.4 + 2.2 * r : 0, w = o ? 3 + 8 * l : t.guttering ? 0.7 : 0;
    i.emberAcc += p * e, i.smokeAcc += w * e, f = Math.floor(i.emberAcc), g = Math.floor(i.smokeAcc), i.emberAcc -= f, i.smokeAcc -= g;
  }
  return { glow: i.glow, flicker: d, sputter: c, dark: u, embers: f, smoke: g, visionFade: o ? 0.7 : 1.6 };
}
function te(i, t, s = {}) {
  const e = document.createElement("canvas");
  e.width = i, e.height = i;
  const o = e.getContext("2d");
  o.imageSmoothingEnabled = !1, t(o, i);
  const a = new h.CanvasTexture(e);
  return a.magFilter = h.NearestFilter, a.minFilter = h.NearestMipmapLinearFilter, s.srgb !== !1 && (a.colorSpace = h.SRGBColorSpace), s.repeat && (a.wrapS = h.RepeatWrapping, a.wrapT = h.RepeatWrapping), a.needsUpdate = !0, a;
}
function Ih(i) {
  let t = i >>> 0;
  const s = () => (t = t * 1664525 + 1013904223 >>> 0, t / 4294967296), e = [], o = [];
  let a = 13 + Math.floor(s() * 6);
  for (let n = 3; n < 30; n++)
    if (e.push([a, n]), s() < 0.45 && (a += s() < 0.5 ? -1 : 1), a = Math.max(6, Math.min(25, a)), (n === 9 || n === 19) && o.length < 2) {
      const r = o.length === 0 ? -1 : 1, l = [];
      let d = a, c = n;
      for (let u = 0; u < 6 + Math.floor(s() * 4); u++)
        d += r, s() < 0.55 && (c += 1), l.push([d, c]);
      o.push(l);
    }
  return te(32, (n) => {
    n.fillStyle = "#000000", n.fillRect(0, 0, 32, 32), n.fillStyle = "#0a2a3a";
    for (const [r, l] of e) n.fillRect(r - 2, l, 7, 1);
    for (const r of o) for (const [l, d] of r) n.fillRect(l - 1, d - 1, 3, 3);
    n.fillStyle = "#0f6f9c";
    for (const [r, l] of e) n.fillRect(r - 1, l, 5, 1);
    for (const r of o) for (const [l, d] of r) n.fillRect(l, d, 2, 1);
    n.fillStyle = "#1fa6d8";
    for (const [r, l] of e) n.fillRect(r, l, 3, 1);
    n.fillStyle = "#8fe3ff";
    for (let r = 0; r < 3; r++) {
      const [l, d] = e[Math.floor(s() * e.length)];
      n.fillRect(l + 1, d, 1, 2);
    }
  }, { repeat: !0 });
}
function sa(i, t = 2.6) {
  const s = i.image, e = s.width, a = s.getContext("2d").getImageData(0, 0, e, e).data, n = (w, x) => {
    const v = (w % e + e) % e, I = ((x % e + e) % e * e + v) * 4;
    return (a[I] * 0.299 + a[I + 1] * 0.587 + a[I + 2] * 0.114) / 255;
  }, r = document.createElement("canvas");
  r.width = e, r.height = e;
  const l = r.getContext("2d"), d = l.createImageData(e, e), c = document.createElement("canvas");
  c.width = e, c.height = e;
  const u = c.getContext("2d"), f = u.createImageData(e, e);
  for (let w = 0; w < e; w++)
    for (let x = 0; x < e; x++) {
      const v = n(x - 1, w), M = n(x + 1, w), I = n(x, w - 1), E = n(x, w + 1), W = (v - M) * t, y = (I - E) * t, C = 1, k = Math.hypot(W, y, C) || 1, z = (w * e + x) * 4;
      d.data[z] = Math.round((W / k * 0.5 + 0.5) * 255), d.data[z + 1] = Math.round((y / k * 0.5 + 0.5) * 255), d.data[z + 2] = Math.round((C / k * 0.5 + 0.5) * 255), d.data[z + 3] = 255;
      const R = n(x, w), j = Math.max(154, Math.min(248, Math.round(248 - R * 92)));
      f.data[z] = j, f.data[z + 1] = j, f.data[z + 2] = j, f.data[z + 3] = 255;
    }
  l.putImageData(d, 0, 0), u.putImageData(f, 0, 0);
  const g = new h.CanvasTexture(r);
  g.magFilter = h.LinearFilter, g.minFilter = h.LinearMipmapLinearFilter, g.needsUpdate = !0;
  const p = new h.CanvasTexture(c);
  return p.magFilter = h.LinearFilter, p.minFilter = h.LinearMipmapLinearFilter, p.needsUpdate = !0, { normal: g, roughness: p };
}
let Ch = null;
function Th() {
  const t = document.createElement("canvas");
  t.width = t.height = 128;
  const s = t.getContext("2d"), e = s.createImageData(128, 128);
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
    e.data[p] = Math.round((u / g * 0.5 + 0.5) * 255), e.data[p + 1] = Math.round((f / g * 0.5 + 0.5) * 255), e.data[p + 2] = Math.round((1 / g * 0.5 + 0.5) * 255), e.data[p + 3] = 255;
  }
  return s.putImageData(e, 0, 0), t;
}
function _h() {
  const i = new h.CanvasTexture(Ch ?? (Ch = Th()));
  return i.wrapS = i.wrapT = h.RepeatWrapping, i.magFilter = h.LinearFilter, i.minFilter = h.LinearMipmapLinearFilter, i.colorSpace = h.NoColorSpace, i.needsUpdate = !0, i;
}
function ia(i = "sewers") {
  const t = Ks[i], s = te(64, (M) => {
    M.fillStyle = t.wallBase, M.fillRect(0, 0, 64, 64);
    let I = i.charCodeAt(0) * 1291 + 47 >>> 0;
    const E = () => (I = I * 1664525 + 1013904223 >>> 0, I / 4294967296), W = [0, 16, 32, 48];
    for (let C = 0; C < W.length; C++) {
      const k = W[C], z = C % 2 === 0 ? 0 : 16;
      for (let R = z - 32; R < 64; R += 32) {
        const j = Math.max(0, R), O = Math.min(64, R + 32) - j;
        if (O <= 0) continue;
        const H = (E() - 0.45) * 0.16;
        M.fillStyle = H >= 0 ? `rgba(235,240,248,${H.toFixed(3)})` : `rgba(8,12,18,${(-H).toFixed(3)})`, M.fillRect(j + 1, k + 1, Math.max(0, O - 2), 14), M.fillStyle = "rgba(255,252,244,0.05)", M.fillRect(j + 3, k + 3, Math.max(0, O - 6), 8);
      }
      M.fillStyle = "rgba(240,246,255,0.14)", M.fillRect(0, k + 2, 64, 1), M.fillStyle = "rgba(240,246,255,0.06)", M.fillRect(0, k + 3, 64, 1), M.fillStyle = "rgba(6,9,14,0.46)", M.fillRect(0, k + 14, 64, 2);
      for (let R = z; R < 64; R += 32)
        M.fillStyle = "rgba(6,9,14,0.48)", M.fillRect(R, k, 2, 16), M.fillStyle = "rgba(240,246,255,0.10)", M.fillRect(R + 2, k + 2, 1, 11);
    }
    for (let C = 0; C < 85; C++) {
      const k = Math.floor(E() * 62) + 1, z = Math.floor(E() * 62) + 1, R = E() < 0.72 ? 1 : 2;
      M.fillStyle = E() < 0.5 ? "rgba(6,9,14,0.20)" : "rgba(230,238,248,0.09)", M.fillRect(k, z, R, R);
    }
    if (M.fillStyle = "rgba(6,9,14,0.34)", M.fillRect(12, 8, 4, 2), M.fillRect(42, 22, 5, 2), M.fillRect(22, 38, 4, 3), M.fillRect(50, 52, 4, 2), i === "sewers")
      M.fillStyle = "rgba(42, 84, 58, 0.50)", M.fillRect(4, 36, 10, 8), M.fillRect(8, 44, 4, 10), M.fillRect(42, 48, 12, 8), M.fillStyle = "rgba(84, 142, 92, 0.42)", M.fillRect(6, 38, 6, 4), M.fillRect(44, 50, 6, 4);
    else if (i === "prison") {
      M.fillStyle = "#1b2028", M.fillRect(20, 20, 24, 10), M.fillStyle = "#8b99ad";
      for (let C = 24; C <= 40; C += 6) M.fillRect(C, 20, 2, 10);
    } else if (i === "caves")
      M.fillStyle = "rgba(94, 178, 212, 0.42)", M.fillRect(10, 20, 4, 6), M.fillRect(46, 6, 4, 6), M.fillStyle = "rgba(204, 242, 255, 0.42)", M.fillRect(11, 22, 2, 2);
    else if (i === "metropolis")
      M.fillStyle = t.wallAccent, M.fillRect(0, 0, 64, 5), M.fillRect(0, 55, 64, 5), M.fillStyle = "#fde68a", M.fillRect(0, 2, 64, 2), M.fillRect(0, 57, 64, 2);
    else if (i === "halls") {
      M.fillStyle = "rgba(18, 14, 13, 0.55)", M.fillRect(24, 20, 16, 4), M.fillRect(30, 16, 4, 16), M.fillRect(24, 28, 16, 4), M.fillStyle = "rgba(170, 160, 150, 0.16)", M.fillRect(24, 20, 16, 1), M.fillRect(24, 28, 16, 1);
      const C = M.createLinearGradient(0, 40, 0, 64);
      C.addColorStop(0, "rgba(120, 52, 24, 0)"), C.addColorStop(1, "rgba(120, 52, 24, 0.16)"), M.fillStyle = C, M.fillRect(0, 40, 64, 24);
    }
    M.fillStyle = "rgba(220,234,248,0.12)", M.fillRect(0, 0, 64, 2);
    const y = M.createLinearGradient(0, 50, 0, 64);
    y.addColorStop(0, "rgba(0,0,0,0)"), y.addColorStop(1, "rgba(4,7,12,0.38)"), M.fillStyle = y, M.fillRect(0, 50, 64, 14);
  }), e = te(
    32,
    (M) => {
      M.fillStyle = "#c8c8c8", M.fillRect(0, 0, 32, 32);
      const I = [0, 8, 16, 24];
      for (let E = 0; E < I.length; E++) {
        const W = I[E];
        M.fillStyle = "#282828", M.fillRect(0, W + 7, 32, 1);
        const y = E % 2 === 0 ? 0 : 8;
        for (let C = y; C < 32; C += 16)
          M.fillRect(C, W, 1, 8);
      }
    },
    { srgb: !1 }
  ), o = te(64, (M) => {
    M.fillStyle = t.wallBase, M.fillRect(0, 0, 64, 64), M.fillStyle = "rgba(255,255,255,0.09)", M.fillRect(2, 2, 60, 10), M.fillRect(2, 52, 60, 10), M.fillRect(2, 12, 10, 40), M.fillRect(52, 12, 10, 40), M.fillStyle = "rgba(0,0,0,0.38)";
    for (const E of [0, 62])
      M.fillRect(0, E, 64, 2), M.fillRect(E, 0, 2, 64);
    M.fillRect(12, 12, 40, 2), M.fillRect(12, 50, 40, 2), M.fillRect(12, 12, 2, 40), M.fillRect(50, 12, 2, 40);
    for (const E of [20, 42])
      M.fillRect(E, 0, 2, 12), M.fillRect(E + 4, 52, 2, 12), M.fillRect(0, E + 2, 12, 2), M.fillRect(52, E - 2, 12, 2);
    M.fillStyle = "rgba(0,0,0,0.16)", M.fillRect(14, 14, 36, 36);
    const I = [
      [16, 16, 15, 14],
      [33, 16, 15, 16],
      [16, 32, 17, 16],
      [35, 34, 13, 14]
    ];
    for (const [E, W, y, C] of I)
      M.fillStyle = "rgba(255,255,255,0.06)", M.fillRect(E, W, y, C), M.fillStyle = "rgba(0,0,0,0.22)", M.fillRect(E, W + C - 1, y, 1), M.fillRect(E + y - 1, W, 1, C);
    M.fillStyle = t.wallAccent, M.globalAlpha = 0.45, M.fillRect(4, 4, 7, 5), M.fillRect(51, 53, 8, 6), M.globalAlpha = 1;
  }, { repeat: !0 }), a = (M) => te(64, (I) => {
    I.fillStyle = t.floorBase, I.fillRect(0, 0, 64, 64);
    let E = i.charCodeAt(0) * 977 + 131 + M * 7919 >>> 0;
    const W = () => (E = E * 1664525 + 1013904223 >>> 0, E / 4294967296), y = [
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
    ], C = y[M % y.length];
    for (const k of C) {
      const z = (W() - 0.44) * 0.14;
      I.fillStyle = z >= 0 ? `rgba(242,248,255,${z.toFixed(3)})` : `rgba(8,12,18,${(-z).toFixed(3)})`, I.fillRect(k.x, k.y, k.w, k.h), k.w > 12 && k.h > 12 && (I.fillStyle = "rgba(255,250,242,0.045)", I.fillRect(k.x + 3, k.y + 3, k.w - 6, k.h - 6)), I.fillStyle = "rgba(235,244,255,0.11)", I.fillRect(k.x, k.y, k.w, 1), I.fillRect(k.x, k.y, 1, k.h), I.fillStyle = "rgba(6,10,16,0.28)", I.fillRect(k.x, k.y + k.h, k.w + 1, 1), I.fillRect(k.x + k.w, k.y, 1, k.h + 1);
    }
    for (let k = 0; k < 80; k++) {
      const z = Math.floor(W() * 62) + 1, R = Math.floor(W() * 62) + 1, j = W() < 0.72 ? 1 : 2;
      I.fillStyle = W() < 0.5 ? "rgba(6,10,16,0.16)" : "rgba(235,242,250,0.08)", I.fillRect(z, R, j, j);
    }
    if (M === 1 || M === 5) {
      I.fillStyle = "rgba(0,0,0,0.34)";
      let k = 12 + Math.floor(W() * 24), z = 8 + Math.floor(W() * 16);
      for (let R = 0; R < 20; R++)
        I.fillRect(k, z, 1, 1), k += W() < 0.65 ? 1 : 0, z += W() < 0.55 ? 1 : -1;
    }
    if (M === 2 || M === 6) {
      I.fillStyle = i === "sewers" ? "rgba(62,118,74,0.42)" : "rgba(72,96,68,0.28)";
      for (let k = 0; k < 4; k++) {
        const z = Math.floor(W() * 48) + 4, R = Math.floor(W() * 48) + 4;
        I.fillRect(z, R, 5 + Math.floor(W() * 6), 3 + Math.floor(W() * 4));
      }
    }
    if (M === 3 || M === 7) {
      I.fillStyle = "rgba(18,32,38,0.22)";
      const k = 10 + Math.floor(W() * 22), z = 10 + Math.floor(W() * 22);
      I.fillRect(k, z, 18, 14), I.fillStyle = "rgba(180,220,215,0.06)", I.fillRect(k + 3, z + 2, 8, 3);
    }
    if (M === 4 && (I.fillStyle = i === "halls" ? "rgba(150,142,134,0.2)" : "rgba(84,72,56,0.24)", I.fillRect(2, 42, 22, 20), I.fillRect(10, 36, 14, 10)), i === "halls") {
      for (const k of C) {
        I.fillStyle = "rgba(160,152,144,0.13)", I.fillRect(k.x, k.y + k.h, k.w + 1, 1), I.fillRect(k.x + k.w, k.y, 1, k.h + 1);
        const z = W();
        if (z < 0.22) {
          const R = I.createRadialGradient(k.x + k.w * 0.5, k.y + k.h * 0.5, 1, k.x + k.w * 0.5, k.y + k.h * 0.5, Math.max(k.w, k.h) * 0.6);
          R.addColorStop(0, "rgba(10,8,7,0.34)"), R.addColorStop(1, "rgba(10,8,7,0)"), I.fillStyle = R, I.fillRect(k.x, k.y, k.w, k.h);
        } else if (z < 0.36) {
          const R = I.createRadialGradient(k.x + k.w * 0.4, k.y + k.h * 0.6, 1, k.x + k.w * 0.4, k.y + k.h * 0.6, Math.max(k.w, k.h) * 0.55);
          R.addColorStop(0, "rgba(128,62,30,0.2)"), R.addColorStop(1, "rgba(128,62,30,0)"), I.fillStyle = R, I.fillRect(k.x, k.y, k.w, k.h);
        }
      }
      for (let k = 0; k < 46; k++) {
        const z = Math.floor(W() * 62) + 1, R = Math.floor(W() * 62) + 1;
        I.fillStyle = W() < 0.6 ? "rgba(6,5,5,0.3)" : "rgba(176,168,160,0.12)", I.fillRect(z, R, 1, 1);
      }
    } else {
      const z = {
        // silt and slime in the joints, damp-dark slabs, algae blooms, pale lime flecks
        sewers: { joint: "rgba(34,58,40,0.22)", stains: [[0.24, "rgba(10,22,24,0.3)"], [0.14, "rgba(46,86,50,0.22)"]], grain: ["rgba(4,10,10,0.26)", "rgba(200,214,196,0.1)"] },
        // grime in the joints, rust blooms and old dark stains; slabs worn pale down the middle where feet go
        prison: {
          joint: "rgba(8,8,10,0.3)",
          stains: [[0.16, "rgba(112,54,24,0.22)"], [0.12, "rgba(26,16,13,0.28)"]],
          grain: ["rgba(6,6,8,0.28)", "rgba(196,192,186,0.1)"],
          extra: (R) => {
            W() < 0.3 && R.w > 14 && R.h > 14 && (I.fillStyle = "rgba(220,214,204,0.06)", I.fillRect(R.x + R.w * 0.3, R.y + 2, R.w * 0.4, R.h - 4));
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
              I.strokeStyle = "rgba(236,228,214,0.13)", I.lineWidth = 0.7, I.beginPath();
              let j = R.x + W() * R.w * 0.3, O = R.y + W() * R.h;
              I.moveTo(j, O);
              for (let H = 0; H < 4; H++)
                j += R.w * (0.15 + W() * 0.2), O += (W() - 0.5) * R.h * 0.4, I.lineTo(Math.min(R.x + R.w, j), Math.max(R.y, Math.min(R.y + R.h, O)));
              I.stroke();
            }
          }
        }
      }[i];
      if (z) {
        for (const R of C) {
          I.fillStyle = z.joint, I.fillRect(R.x, R.y + R.h, R.w + 1, 1), I.fillRect(R.x + R.w, R.y, 1, R.h + 1);
          let j = W();
          for (const [O, H] of z.stains) {
            if (j < O) {
              const K = R.x + R.w * (0.3 + W() * 0.4), X = R.y + R.h * (0.3 + W() * 0.4), D = I.createRadialGradient(K, X, 1, K, X, Math.max(R.w, R.h) * 0.6);
              D.addColorStop(0, H), D.addColorStop(1, H.replace(/[\d.]+\)$/, "0)")), I.fillStyle = D, I.fillRect(R.x, R.y, R.w, R.h);
              break;
            }
            j -= O;
          }
          z.extra?.(R);
        }
        for (let R = 0; R < 46; R++) {
          const j = Math.floor(W() * 62) + 1, O = Math.floor(W() * 62) + 1;
          I.fillStyle = W() < 0.6 ? z.grain[0] : z.grain[1], I.fillRect(j, O, 1, 1);
        }
      }
    }
  }, { repeat: !0 }), n = Array.from({ length: 8 }, (M, I) => a(I)), r = n[0], l = te(
    64,
    (M) => {
      M.fillStyle = "#c4c4c4", M.fillRect(0, 0, 64, 64), M.fillStyle = "#2a2a2a", M.fillRect(0, 0, 64, 2), M.fillRect(0, 0, 2, 64), M.fillRect(32, 0, 2, 34), M.fillRect(28, 30, 2, 34), M.fillRect(0, 30, 32, 2), M.fillRect(30, 34, 34, 2), M.fillRect(10, 12, 8, 1), M.fillRect(17, 13, 4, 2), M.fillRect(42, 46, 9, 1);
    },
    { srgb: !1 }
  ), d = _h(), c = te(
    32,
    (M) => {
      M.fillStyle = "#991b1b", M.fillRect(0, 0, 32, 32), M.fillStyle = "#ea580c", M.fillRect(2, 4, 14, 5), M.fillRect(16, 16, 14, 6), M.fillRect(4, 24, 12, 4), M.fillStyle = "#facc15", M.fillRect(5, 6, 7, 2), M.fillRect(19, 18, 8, 2), M.fillRect(7, 25, 5, 1);
    },
    { repeat: !0 }
  ), u = te(32, (M) => {
    M.fillStyle = "#9c663a", M.fillRect(0, 0, 32, 32), M.fillStyle = "#b47a49";
    for (let I = 2; I < 32; I += 6) M.fillRect(I, 0, 3, 32);
    M.fillStyle = "#633c1e";
    for (let I = 0; I < 32; I += 6) M.fillRect(I, 0, 1, 32);
    M.fillStyle = "#47515e", M.fillRect(0, 6, 32, 3), M.fillRect(0, 22, 32, 3), M.fillStyle = "#7b8a9c", M.fillRect(0, 6, 32, 1), M.fillRect(0, 22, 32, 1), M.fillStyle = "#fbbf24", M.fillRect(23, 14, 4, 4);
  }), f = te(32, (M) => {
    M.fillStyle = "#5c6675", M.fillRect(0, 0, 32, 32), M.fillStyle = "#363e4a", M.fillRect(0, 0, 32, 3), M.fillRect(0, 29, 32, 3), M.fillRect(4, 3, 3, 26), M.fillRect(25, 3, 3, 26), M.fillStyle = "#7c8899", M.fillRect(7, 4, 18, 2), M.fillStyle = "#fbbf24", M.fillRect(14, 12, 4, 8);
  }), g = te(32, (M) => {
    M.fillStyle = "#242022", M.fillRect(0, 0, 32, 32), M.fillStyle = "#3d2a26", M.fillRect(4, 4, 24, 24), M.fillStyle = "#f97316", M.fillRect(8, 10, 4, 3), M.fillRect(19, 20, 4, 2);
  }), p = te(32, (M) => {
    M.fillStyle = "#524e46", M.fillRect(0, 0, 32, 32), M.fillStyle = "#8f836a", M.fillRect(3, 3, 26, 26), M.fillStyle = "#d4b464", M.fillRect(7, 7, 18, 18);
  }), w = i === "caves" ? Ih(7) : null, x = sa(s, 3), v = n.map((M) => sa(M, 2.2));
  return {
    wall: s,
    wallTop: o,
    wallBump: e,
    wallNormal: x.normal,
    wallRoughness: x.roughness,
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
    veins: w,
    dispose() {
      w?.dispose(), s.dispose(), o.dispose(), e.dispose(), x.normal.dispose(), x.roughness.dispose(), r.dispose();
      for (let M = 1; M < n.length; M++) n[M].dispose();
      l.dispose();
      for (const M of v)
        M.normal.dispose(), M.roughness.dispose();
      d.dispose(), c.dispose(), u.dispose(), f.dispose(), g.dispose(), p.dispose();
    }
  };
}
const Ni = {
  sewers: { floorRough: 0.72, floorMetal: 0.04, wallRough: 0.84, wallMetal: 0.02, capColor: 6451325, capMetal: 0, wallVeins: !1, floorVeins: !1, rim: 9346219, stain: [0.8, 1.04, 0.95] },
  prison: { floorRough: 0.84, floorMetal: 0.02, wallRough: 0.85, wallMetal: 0.06, capColor: 5858677, capMetal: 0, wallVeins: !1, floorVeins: !1, rim: 9411240, stain: [0.86, 0.94, 1.12] },
  caves: { floorRough: 0.82, floorMetal: 0.02, wallRough: 0.78, wallMetal: 0.04, capColor: 7038072, capMetal: 0, wallVeins: !0, floorVeins: !1, rim: 9086132, stain: [0.95, 0.88, 1.2] },
  metropolis: { floorRough: 0.7, floorMetal: 0.08, wallRough: 0.76, wallMetal: 0.12, capColor: 13214282, capMetal: 0.55, wallVeins: !1, floorVeins: !1, rim: 10726588, stain: [1.2, 1.04, 0.74] },
  // basalt is darker than other regions' stone: remembered tiles and the cool fill are lifted so explored halls
  // still read with a guttering torch, without touching how bright lit stone looks
  halls: { floorRough: 0.86, floorMetal: 0.02, wallRough: 0.9, wallMetal: 0.02, capColor: 4867138, capMetal: 0, wallVeins: !1, floorVeins: !1, memoryLift: 1.6, hemi: 1.1, rim: 9345712, stain: [1.14, 0.78, 0.66] }
}, vi = ["sewers", "prison", "caves", "metropolis", "halls"], zh = 15;
function Dh(i) {
  const t = vi.indexOf(i.region), s = i.depth % 5 === 4 && t < vi.length - 1, e = i.depth % 5 === 1 && i.depth > 1 && t > 0;
  if (i.plainSenses || !s && !e) return null;
  const o = s ? i.exit : i.entrance, a = s ? 0.85 : 0.65;
  return {
    stain: Ni[vi[t + (s ? 1 : -1)]].stain,
    at: (n, r) => {
      const l = 1 - Math.hypot(n - o.x, r - o.y) / zh;
      if (l <= 0) return 0;
      const d = ((n * 73856093 ^ r * 19349663) >>> 0) % 100;
      return a * Math.min(1, l * (0.75 + d / 160));
    }
  };
}
const ei = 2;
function Ah(i, t) {
  const s = new Uint8Array(i * t * 4), e = new h.DataTexture(s, i, t, h.RGBAFormat, h.UnsignedByteType);
  return e.magFilter = h.LinearFilter, e.minFilter = h.LinearFilter, e.generateMipmaps = !1, e.wrapS = h.ClampToEdgeWrapping, e.wrapT = h.ClampToEdgeWrapping, e.colorSpace = h.NoColorSpace, e.needsUpdate = !0, { width: i, height: t, data: s, set: new Uint8Array(i * t), texture: e };
}
function Rh(i) {
  i.set.fill(0);
}
function Gh(i, t, s, e = 0) {
  const o = t * 4;
  i.data[o] = Math.max(0, Math.min(255, Math.round(s.r / ei * 255))), i.data[o + 1] = Math.max(0, Math.min(255, Math.round(s.g / ei * 255))), i.data[o + 2] = Math.max(0, Math.min(255, Math.round(s.b / ei * 255))), i.data[o + 3] = Math.round(Math.max(0, Math.min(1, e)) * 255), i.set[t] = 1;
}
function Fh(i) {
  const { width: t, height: s, data: e, set: o } = i;
  for (let a = 0; a < s; a++)
    for (let n = 0; n < t; n++) {
      const r = a * t + n;
      if (o[r]) continue;
      let l = 0, d = 0, c = 0, u = 0, f = 0;
      for (let p = -1; p <= 1; p++)
        for (let w = -1; w <= 1; w++) {
          const x = n + w, v = a + p;
          if (x < 0 || v < 0 || x >= t || v >= s) continue;
          const M = v * t + x;
          o[M] && (l += e[M * 4], d += e[M * 4 + 1], c += e[M * 4 + 2], u += e[M * 4 + 3], f++);
        }
      const g = r * 4;
      f > 0 ? (e[g] = Math.round(l / f), e[g + 1] = Math.round(d / f), e[g + 2] = Math.round(c / f), e[g + 3] = Math.round(u / f)) : e[g] = e[g + 1] = e[g + 2] = e[g + 3] = 0;
    }
  i.texture.needsUpdate = !0;
}
function so(i, t, s) {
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
  diffuseColor.rgb *= texture2D(uTileLight, vTileUv).rgb * ${ei.toFixed(1)};`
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
function Lh(i) {
  const t = new Float32Array(i * i), s = [
    [0.5, 0.5, 0.46, 0.65],
    [0.34, 0.4, 0.3, 0.42],
    [0.66, 0.58, 0.3, 0.42]
  ];
  for (let e = 0; e < i; e++)
    for (let o = 0; o < i; o++) {
      const a = (o + 0.5) / i, n = (e + 0.5) / i;
      let r = 0;
      for (const [c, u, f, g] of s) {
        const p = Math.hypot(a - c, n - u) / f;
        if (p < 1) {
          const w = 1 - p;
          r = r + g * w * w * (1 - r);
        }
      }
      const l = Math.hypot(a - 0.5, n - 0.5) * 2, d = l >= 1 ? 0 : 1 - l * l * (3 - 2 * l);
      t[e * i + o] = r * d;
    }
  return t;
}
function Bh(i, t) {
  const s = new Float32Array(i * t);
  for (let e = 0; e < t; e++) {
    const o = (e + 0.5) / t, a = Math.max(0, 1 - o / 0.95);
    for (let n = 0; n < i; n++) {
      const r = (n + 0.5) / i, l = Math.min(r, 1 - r) / 0.12, d = l >= 1 ? 1 : l * l * (3 - 2 * l);
      s[e * i + n] = a * a * d;
    }
  }
  return s;
}
function Pi(i, t, s, e) {
  const o = new Uint8Array(t * s * 4);
  for (let n = 0; n < t * s; n++) {
    const r = Math.round(Math.max(0, Math.min(1, i[n])) * 255);
    o[n * 4] = o[n * 4 + 1] = o[n * 4 + 2] = e ? r : 255, o[n * 4 + 3] = e ? 255 : r;
  }
  const a = new h.DataTexture(o, t, s, h.RGBAFormat, h.UnsignedByteType);
  return a.magFilter = h.LinearFilter, a.minFilter = h.LinearFilter, a.generateMipmaps = !1, a.needsUpdate = !0, a;
}
const xe = 4, io = 0.75, oo = 3, Bs = 3;
var Me = /* @__PURE__ */ ((i) => (i[i.Unknown = 0] = "Unknown", i[i.Ground = 1] = "Ground", i[i.Solid = 2] = "Solid", i[i.Wall = 3] = "Wall", i[i.Water = 4] = "Water", i))(Me || {});
function Eh(i, t) {
  const s = i * xe, e = t * xe, o = new Uint8Array(s * e * 4), a = new h.DataTexture(o, s, e, h.RGBAFormat, h.UnsignedByteType);
  return a.magFilter = a.minFilter = h.LinearFilter, a.wrapS = a.wrapT = h.ClampToEdgeWrapping, a.generateMipmaps = !1, a.colorSpace = h.NoColorSpace, a.needsUpdate = !0, { width: i, height: t, kinds: new Uint8Array(i * t), presets: new Uint8Array(i * t).fill(255), data: o, texture: a, baked: !1 };
}
const oa = (i) => Math.max(0, Math.min(255, Math.round((i + io) / oo * 255))), aa = (i, t, s, e) => Math.hypot(Math.max(0, Math.abs(i - s) - 0.5), Math.max(0, Math.abs(t - e) - 0.5));
function Oh(i, t, s) {
  const { width: e, height: o, kinds: a, data: n } = i;
  let r = !i.baked;
  for (let u = 0; u < a.length; u++) {
    const f = t(u);
    a[u] !== f && (a[u] = f, r = !0), i.presets[u] !== s[u] && (i.presets[u] = s[u], r = !0);
  }
  if (!r) return !1;
  i.baked = !0;
  const l = [], d = [], c = e * xe * 4;
  for (let u = 0; u < o; u++) for (let f = 0; f < e; f++) {
    const g = a[u * e + f];
    l.length = d.length = 0;
    let p = g === 4;
    for (let v = -1; !p && v <= 1; v++) for (let M = -1; M <= 1; M++) {
      const I = f + M, E = u + v;
      I >= 0 && E >= 0 && I < e && E < o && a[E * e + I] === 4 && (p = !0);
    }
    const w = g === 3 ? 255 : 0, x = g === 1 || g === 2 || g === 3;
    if (p)
      for (let v = -Bs; v <= Bs; v++) for (let M = -Bs; M <= Bs; M++) {
        const I = f + M, E = u + v;
        if (I < 0 || E < 0 || I >= e || E >= o) continue;
        const W = E * e + I, y = a[W];
        y === 4 ? Math.abs(M) <= 1 && Math.abs(v) <= 1 && d.push(I, E, i.presets[W]) : y !== 0 && l.push(I, E, y);
      }
    for (let v = 0; v < xe; v++) for (let M = 0; M < xe; M++) {
      const I = (u * xe + v) * c + (f * xe + M) * 4;
      if (!p) {
        n[I] = n[I + 1] = 0, n[I + 2] = w, n[I + 3] = 0;
        continue;
      }
      const E = f - 0.5 + (M + 0.5) / xe, W = u - 0.5 + (v + 0.5) / xe;
      let y = 1 / 0, C = 0;
      for (let R = 0; R < d.length; R += 3) {
        const j = aa(E, W, d[R], d[R + 1]);
        j < y && (y = j, C = d[R + 2]);
      }
      let k = oo - io, z = k;
      for (let R = 0; R < l.length; R += 3) {
        const j = aa(E, W, l[R], l[R + 1]);
        j < k && (k = j), l[R + 2] === 1 && j < z && (z = j);
      }
      x && (k = -y), g === 1 && (z = -y), n[I] = oa(k), n[I + 1] = oa(z), n[I + 2] = w, n[I + 3] = Math.round((Math.min(7, C) + 0.5) / 8 * 255);
    }
  }
  return i.texture.needsUpdate = !0, !0;
}
const Te = 16;
class Wh {
  constructor() {
    b(this, "uniforms", {
      uWaterRings: { value: Array.from({ length: Te }, () => new h.Vector4()) },
      uWaterRingDirs: { value: Array.from({ length: Te }, () => new h.Vector4()) },
      uWaterRingCount: { value: 0 }
    });
    b(this, "life", new Float32Array(Te));
  }
  get count() {
    return this.uniforms.uWaterRingCount.value;
  }
  /** `strength` 0.1 a drip, 0.4 a footstep, 1 a heavy body. When full, the ring nearest its end makes way. */
  add(t, s, e, o = 0, a = 0) {
    if (!(e > 0) || !Number.isFinite(t + s)) return;
    const n = Math.min(1.4, e), r = this.uniforms.uWaterRings.value;
    let l = this.count;
    if (l >= Te) {
      l = 0;
      for (let u = 1; u < Te; u++) r[u].w * (1 - r[u].z) < r[l].w * (1 - r[l].z) && (l = u);
    } else this.uniforms.uWaterRingCount.value++;
    r[l].set(t, s, 0, n);
    const d = Math.hypot(o, a), c = d > 1e-4 ? 0.8 / d : 0;
    this.uniforms.uWaterRingDirs.value[l].set(o * c, a * c, 0.3 + n * 1.05, 0), this.life[l] = 1.1 + n * 1.3;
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
const ui = ["sewer", "crypt", "spring", "flooded", "deep", "corrupt"], I0 = {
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
}, Vh = 26;
function $h(i, t, s, e) {
  return i.eclipse || i.region === "halls" || e === "ritual" || s?.feature === "ritual" || s?.kind === "cursed_vault" ? "corrupt" : s?.kind === "garden" || s?.feature === "sanctuary" ? "spring" : e === "burial" || s?.feature === "crypt" ? "crypt" : i.modifier === "flooded" || s?.feature === "flooded" ? "flooded" : i.region === "sewers" ? "sewer" : t >= Vh ? "deep" : i.region === "prison" ? "crypt" : i.region === "caves" ? "spring" : "deep";
}
function Nh(i, t, s) {
  const { width: e, height: o, tiles: a } = i, n = new Uint8Array(e * o).fill(255), r = [], l = [];
  for (let d = 0; d < a.length; d++) {
    if (n[d] !== 255 || !t(d)) continue;
    l.length = 0, r.push(d), n[d] = 254;
    const c = /* @__PURE__ */ new Map();
    for (; r.length; ) {
      const w = r.pop();
      l.push(w);
      const x = a[w].roomId;
      x >= 0 && c.set(x, (c.get(x) ?? 0) + 1);
      const v = w % e, M = w / e | 0;
      for (let I = -1; I <= 1; I++) for (let E = -1; E <= 1; E++) {
        const W = v + E, y = M + I;
        if (W < 0 || y < 0 || W >= e || y >= o) continue;
        const C = y * e + W;
        n[C] !== 255 || !t(C) || (n[C] = 254, r.push(C));
      }
    }
    let u = -1, f = 0;
    for (const [w, x] of c) x > f && (f = x, u = w);
    const g = u >= 0 ? i.rooms.find((w) => w.id === u) : void 0, p = ui.indexOf($h(i, l.length, g, s?.get(u)));
    for (const w of l) n[w] = p;
  }
  return n;
}
const na = /* @__PURE__ */ new Set([B.Statue, B.Pillar, B.Crystal, B.Mirror]);
function ra(i, t, s) {
  if (!na.has(i(t, s))) return !1;
  let e = 0;
  for (const [o, a] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const n = i(t + o, s + a);
    if (n === B.Water) e++;
    else if (n >= 0 && n !== B.Wall && n !== B.DoorSecret && !na.has(n)) return !1;
  }
  return e >= 2;
}
function Uh() {
  const i = new h.Color(), t = ui.map((s) => I0[s]);
  return {
    uWpDeep: { value: t.map((s) => (i.setHex(s.deep), new h.Vector4(i.r, i.g, i.b, s.turbidity))) },
    uWpFilm: { value: t.map((s) => (i.setHex(s.film), new h.Vector4(i.r, i.g, i.b, s.filmCover))) },
    uWpMotion: { value: t.map((s) => new h.Vector4(s.wave, s.speed, s.roughness, s.caustics)) },
    uWpLook: { value: t.map((s) => new h.Vector4(s.opacity, s.sheen, s.foam, s.glow)) },
    uWpGlow: { value: t.map((s) => (i.setHex(s.glowColor), new h.Vector3(i.r, i.g, i.b))) }
  };
}
const ee = -0.085;
function Hh(i) {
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
const ao = (
  /* glsl */
  `
  float wtHash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float wtNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(wtHash(i), wtHash(i + vec2(1.0, 0.0)), u.x), mix(wtHash(i + vec2(0.0, 1.0)), wtHash(i + vec2(1.0, 1.0)), u.x), u.y);
  }`
), Ui = `* ${oo.toFixed(1)} - ${io.toFixed(2)}`;
function jh(i, t, s) {
  const e = new h.MeshStandardMaterial({ color: 16777215, roughness: 0.2, metalness: 0 });
  so(e, t, s);
  const o = e.onBeforeCompile, a = Uh(), n = ui.length;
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
        uniform vec4 uWaterRings[${Te}];
        uniform vec4 uWaterRingDirs[${Te}];
        uniform int uWaterRingCount;
        uniform vec4 uWpDeep[${n}];
        uniform vec4 uWpFilm[${n}];
        uniform vec4 uWpMotion[${n}];
        uniform vec4 uWpLook[${n}];
        uniform vec3 uWpGlow[${n}];
        varying vec3 vWaterWorld;
        ${ao}
        vec2 wtSlope(vec2 uv) { return texture2D(uWaterNormal, uv).xy * 2.0 - 1.0; }
        // expanding rings: xy = surface slope, z = crest height
        vec3 waterRings(vec2 p) {
          vec3 sum = vec3(0.0);
          for (int i = 0; i < ${Te}; i++) {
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
          float edge = field.r ${Ui};
          float bank = field.g ${Ui};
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
function Xh(i, t) {
  const s = i.onBeforeCompile, e = i.customProgramCacheKey();
  i.onBeforeCompile = (o, a) => {
    s.call(i, o, a), o.uniforms.uWaterField = t.uWaterField, o.uniforms.uWaterReflection = t.uWaterReflection, o.fragmentShader = o.fragmentShader.replace("#include <common>", `#include <common>
        uniform sampler2D uWaterField;
        uniform float uWaterReflection;
        float wtWet;
        ${ao}`).replace("#include <color_fragment>", `#include <color_fragment>
        {
          float dry = -(texture2D(uWaterField, vTileUv).r ${Ui});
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
const Es = 7;
function Yh() {
  const i = [], t = [], s = [], e = [[-0.03, -6e-3, 0], [0, -0.016, 1], [0.025, -0.24, 1]];
  for (const [n, r, l] of e) for (let d = 0; d <= Es; d++)
    i.push((d / Es - 0.5) * 1.1, r, n), t.push(l);
  const o = Es + 1;
  for (let n = 0; n < 2; n++) for (let r = 0; r < Es; r++) {
    const l = n * o + r, d = l + 1, c = l + o, u = c + 1;
    s.push(l, c, d, d, c, u);
  }
  const a = new h.BufferGeometry();
  return a.setAttribute("position", new h.Float32BufferAttribute(i, 3)), a.setAttribute("bankReach", new h.Float32BufferAttribute(t, 1)), a.setIndex(s), a.computeVertexNormals(), a.boundingSphere = new h.Sphere(new h.Vector3(0, -0.1, 0.05), 0.65), a;
}
function Kh(i, t) {
  const s = new h.MeshStandardMaterial({ color: 16777215, roughness: 0.5, metalness: 0, flatShading: !0 });
  so(s, t);
  const e = s.onBeforeCompile, o = { value: i };
  return s.onBeforeCompile = (a, n) => {
    e.call(s, a, n), a.uniforms.uBankStone = o, a.vertexShader = a.vertexShader.replace("#include <common>", `#include <common>
        attribute float bankReach;
        varying vec3 vBankAt;
        ${ao}`).replace("#include <begin_vertex>", `#include <begin_vertex>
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
          diffuseColor.rgb *= stone * mix(0.3, 0.62, smoothstep(${(ee - 0.01).toFixed(3)}, -0.01, vBankAt.y));
        }`);
  }, s.customProgramCacheKey = () => "water-bank-v1", s;
}
function qh(i, t) {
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
let we = null, Ge = null;
function la() {
  if (we) return we;
  const i = 64, t = new Uint8Array(i * i * 4), s = [[8, 0, 22], [19, 30, 26], [31, 8, 16], [40, 40, 20], [53, 18, 28]];
  for (let e = 0; e < i; e++) for (let o = 0; o < i; o++) {
    let a = 0;
    for (const [r, l, d] of s) {
      const c = (e - l + i) % i;
      if (c > d) continue;
      const u = Math.sin(e / i * Math.PI * 2) * 1.6;
      a = Math.max(a, Math.max(0, 1 - Math.abs(o - r - u) / 2) * Math.sin(c / d * Math.PI));
    }
    const n = (e * i + o) * 4;
    t[n] = t[n + 1] = t[n + 2] = 255, t[n + 3] = Math.round(a * 255);
  }
  return we = new h.DataTexture(t, i, i), we.wrapS = we.wrapT = h.RepeatWrapping, we.magFilter = we.minFilter = h.LinearFilter, we.needsUpdate = !0, we;
}
function C0() {
  if (Ge) return Ge;
  const i = 64, t = new Uint8Array(i * i * 4);
  for (let s = 0; s < i; s++) for (let e = 0; e < i; e++) {
    const o = Math.hypot(e - 31.5, s - 31.5) / 32, a = (s * i + e) * 4;
    t[a] = t[a + 1] = t[a + 2] = 255, t[a + 3] = Math.round(Math.max(0, 1 - o) ** 2 * 255);
  }
  return Ge = new h.DataTexture(t, i, i), Ge.magFilter = Ge.minFilter = h.LinearFilter, Ge.needsUpdate = !0, Ge;
}
function Qh(i, t, s) {
  const e = new h.Group();
  e.add(u0());
  const o = ut("watcher_gilt", () => new h.MeshStandardMaterial({ color: 14263868, emissive: 5913096, emissiveIntensity: 0.5, metalness: 0.7, roughness: 0.34 })), a = ut(`watcher_eye_${s}`, () => new h.MeshBasicMaterial({ color: s ? 4930076 : 16773296 })), n = new h.Box3().setFromObject(e).max.y, r = new h.Group(), l = new h.Mesh(new V(0.26, 0.3, 0.09), o);
  l.position.z = 0.15;
  const d = new h.Mesh(new h.TorusGeometry(0.19, 0.022, 6, 20), o);
  d.position.set(0, 0.1, -0.02), r.add(l, d);
  for (const c of [-1, 1]) {
    const u = new h.Mesh(new V(0.065, 0.035, 0.03), a);
    u.position.set(c * 0.062, 0.035, 0.205), r.add(u);
  }
  return r.position.y = n - 0.14, e.add(r), e.rotation.y = Math.atan2(i, t), Qt(e);
}
const si = (i, t) => new h.PlaneGeometry(i, t).rotateX(-Math.PI / 2);
class Zh {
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
    const e = t.width, o = (u) => t.tiles[u]?.explored, a = (s.flow ?? []).filter(([u]) => t.tiles[u]?.visible && pr(t, u % e, Math.floor(u / e))), n = fr(t).filter(o), r = n.length ? t.tiles.reduce((u, f, g) => f.visible ? u * 31 + g | 0 : u, 7) : 0, l = [...new Set((s.watchers ?? []).filter((u) => u.seen && !u.rest).flatMap((u) => mr(t, u)))].filter((u) => t.tiles[u].visible), d = `${t.seed}:${t.depth}|${a.map(([u, f]) => `${u}>${f}`).join()}|${n.join()}:${r}|${l.join()}`;
    if (d === this.sig) return;
    this.clear(), this.sig = d;
    const c = new h.Object3D();
    if (a.length) {
      this.foamMat = new h.MeshBasicMaterial({ map: la(), color: 12902107, transparent: !0, opacity: 0.34, depthWrite: !1 });
      const u = new h.InstancedMesh(si(1, 1), this.foamMat, a.length);
      a.forEach(([f, g], p) => {
        c.position.set(f % e, ee + 0.012, Math.floor(f / e)), c.rotation.y = Math.atan2(-(g % e - f % e), -(Math.floor(g / e) - Math.floor(f / e))), c.scale.setScalar(1), c.updateMatrix(), u.setMatrixAt(p, c.matrix);
      }), this.add(u, "flow");
    }
    if (n.length) {
      const u = /* @__PURE__ */ new Map();
      for (const f of n) {
        const g = f % e, p = Math.floor(f / e);
        for (let w = Math.max(0, p - $e); w <= Math.min(t.height - 1, p + $e); w++)
          for (let x = Math.max(0, g - $e); x <= Math.min(e - 1, g + $e); x++) {
            const v = w * e + x, M = 1 - Math.hypot(x - g, w - p) / ($e + 0.5);
            M <= 0 || !t.tiles[v].visible || gr(t.tiles[v].type) || !wr(t, g, p, x, w, $e + 1) || u.set(v, Math.max(u.get(v) ?? 0, M));
          }
      }
      if (u.size) {
        this.haloMat = new h.MeshBasicMaterial({ map: C0(), transparent: !0, opacity: 0.4, depthWrite: !1, blending: h.AdditiveBlending });
        const f = new h.InstancedMesh(si(1.9, 1.9), this.haloMat, u.size), g = new h.Color();
        let p = 0;
        for (const [w, x] of u)
          c.position.set(w % e, 0.035, Math.floor(w / e)), c.rotation.y = 0, c.updateMatrix(), f.setMatrixAt(p, c.matrix), f.setColorAt(p++, g.setHex(6012904).multiplyScalar(x));
        this.add(f, "glow");
      }
    }
    if (l.length) {
      this.gazeMat = new h.MeshBasicMaterial({ color: 16106577, transparent: !0, opacity: 0.24, depthWrite: !1 });
      const u = new h.InstancedMesh(si(0.86, 0.86), this.gazeMat, l.length);
      l.forEach((f, g) => {
        c.position.set(f % e, 0.03, Math.floor(f / e)), c.rotation.y = 0, c.updateMatrix(), u.setMatrixAt(g, c.matrix);
      }), this.add(u, "gaze");
    }
  }
  add(t, s) {
    t.name = `works_${s}`, t.frustumCulled = !1, t.renderOrder = 2, this.group.add(t);
  }
  tick(t, s) {
    s || (this.foamMat && (la().offset.y = t * 0.45 % 1), this.haloMat && (this.haloMat.opacity = 0.4 + Math.sin(t * 1.7) * 0.07), this.gazeMat && (this.gazeMat.opacity = 0.24 + Math.sin(t * 2.1) * 0.06));
  }
}
const Ps = () => ut("gate_iron", () => new h.MeshStandardMaterial({ color: 4937059, metalness: 0.75, roughness: 0.46 })), ha = () => ut("winch_oak", () => new h.MeshStandardMaterial({ color: 5979428, roughness: 0.86 }));
function Jh(i) {
  const t = new h.Group();
  for (const n of [-1, 1]) {
    const r = new h.Mesh(new V(0.1, 0.62, 0.3), ha());
    r.position.set(n * 0.26, 0.31, 0), t.add(r);
  }
  const s = new h.Mesh(new Z(i === "ready" ? 0.17 : 0.11, i === "ready" ? 0.17 : 0.11, 0.42, 12), Ps());
  s.rotation.z = Math.PI / 2, s.position.y = 0.5;
  const e = new h.Mesh(new V(0.05, 0.3, 0.05), Ps());
  e.position.set(0.36, i === "ready" ? 0.62 : 0.38, 0);
  const o = new h.Mesh(new Z(0.03, 0.03, 0.16, 8), ha());
  o.rotation.z = Math.PI / 2, o.position.set(0.43, i === "ready" ? 0.76 : 0.24, 0);
  const a = new h.Mesh(new V(0.12, 0.2, 0.02), ut(`winch_rag_${i === "ready"}`, () => new h.MeshStandardMaterial({ color: i === "ready" ? 11813167 : 5722958, roughness: 0.95 })));
  return a.position.set(-0.26, 0.56, 0.17), t.add(s, e, o, a), Qt(t);
}
function tc(i) {
  const t = new h.Group(), s = i ? 0 : 1.02;
  for (let e = -2; e <= 2; e++) {
    const o = new h.Mesh(new V(0.055, i ? 1.12 : 0.2, 0.055), Ps());
    o.position.set(e * 0.19, i ? 0.56 : s + 0.1, 0);
    const a = new h.Mesh(new h.ConeGeometry(0.045, 0.12, 4).rotateX(Math.PI), Ps());
    a.position.set(e * 0.19, i ? 0.02 : s - 0.04, 0), t.add(o, a);
  }
  for (const e of i ? [0.3, 0.66, 1.02] : [s + 0.12]) {
    const o = new h.Mesh(new V(0.94, 0.06, 0.08), Ps());
    o.position.y = e, t.add(o);
  }
  return Qt(t);
}
function ec(i, t, s) {
  const e = new h.Group(), o = t ? 0 : i === 1 ? 2 : i === 2 ? 1 : 0, a = ut("vent_lip", () => new h.MeshStandardMaterial({ color: 1643539, roughness: 0.95 })), n = ut(`vent_core_${t ? "ice" : o}`, () => new h.MeshBasicMaterial({ color: t ? 13626108 : [4855306, 12730636, 16747050][o] }));
  let r = -0.5, l = (s * 7 % 5 - 2) * 0.05;
  for (let d = 0; d < 7; d++) {
    const c = r + 0.14285714285714285, u = (s * (d + 3) * 13 % 7 - 3) * 0.04, f = Math.hypot(c - r, u - l) + 0.04, g = -Math.atan2(u - l, c - r);
    for (const [p, w, x] of [[a, 0.13, 0.012], [n, 0.035 + o * 0.012, 0.018]]) {
      const v = new h.Mesh(new h.BoxGeometry(f, 0.012, w), p);
      v.position.set((r + c) / 2, x, (l + u) / 2), v.rotation.y = g, e.add(v);
    }
    r = c, l = u;
  }
  if (o) {
    const d = new h.Mesh(si(1.5, 1.5), ut(`vent_glow_${o}`, () => new h.MeshBasicMaterial({ map: C0(), color: 16738847, transparent: !0, opacity: o === 2 ? 0.85 : 0.45, depthWrite: !1, blending: h.AdditiveBlending })));
    d.position.y = 0.04, e.add(d);
  }
  return e;
}
function sc(i, t, s) {
  const e = (o, a) => {
    const n = i.tiles[a * i.width + o]?.type;
    return n === B.Wall || n === B.IronBars || n === B.Pillar || n === B.Void;
  };
  return e(t - 1, s) || e(t + 1, s);
}
const Je = (i) => i === B.Ice ? B.Water : i;
function fs(i) {
  return i === B.Wall || i === B.DoorSecret ? 1 : i === B.Water || i === B.Ice ? 2 : i === B.Lava ? 4 : i === B.Void || i === B.Chasm || i < 0 ? 0 : 8;
}
function ic(i, t) {
  if (!i || typeof i != "object") return [];
  const s = i;
  if (s.version !== 1 || s.runSeed !== t.config.seed || s.viewerId !== t.hero.id || !Array.isArray(s.floors)) return [];
  const e = [], o = /* @__PURE__ */ new Set();
  for (const a of s.floors) {
    if (!a || !Number.isInteger(a.depth) || o.has(a.depth)) continue;
    const n = t.floors[a.depth];
    if (!n || n.seed !== a.seed || n.width !== a.width || n.height !== a.height || !Number.isInteger(n.width) || !Number.isInteger(n.height) || n.width <= 0 || n.height <= 0 || !Array.isArray(n.tiles) || n.tiles.length !== n.width * n.height || !Array.isArray(a.types) || a.types.length !== n.tiles.length) continue;
    const r = Array.from(a.types, (f, g) => n.tiles[g]?.explored && Number.isInteger(f) && f > 0 && f <= B.SealedDoor + 1 ? f : 0), l = [], d = /* @__PURE__ */ new Set();
    if (Array.isArray(a.depths) && a.depths.length <= n.tiles.length) for (const f of a.depths) {
      if (!Array.isArray(f) || f.length !== 2) continue;
      const [g, p] = f;
      !Number.isInteger(g) || g < 0 || g >= r.length || d.has(g) || r[g] !== B.Water + 1 || typeof p != "number" || !Number.isFinite(p) || p < 0 || p > 1 || (d.add(g), l.push([g, p]));
    }
    const c = [], u = /* @__PURE__ */ new Set();
    if (Array.isArray(a.shores) && a.shores.length <= n.tiles.length * 4) for (const f of a.shores) {
      if (!Array.isArray(f) || f.length !== 3) continue;
      const [g, p, w] = f;
      if (!Number.isInteger(g) || !Number.isInteger(p) || g < 0 || p < 0 || g >= r.length || p >= r.length || !r[g] || !r[p] || typeof w != "boolean" || Math.abs(g % n.width - p % n.width) + Math.abs(Math.floor(g / n.width) - Math.floor(p / n.width)) !== 1) continue;
      const x = `${g}:${p}`;
      u.has(x) || (u.add(x), c.push([g, p, w]));
    }
    e.push({ depth: n.depth, seed: n.seed, width: n.width, height: n.height, types: r, depths: l, shores: c }), o.add(a.depth);
  }
  return e;
}
function oc(i, t, s) {
  if (!i?.explored || !t?.explored) return !1;
  const e = Je(i.type) === B.Water || i.type === B.Lava, o = Je(t.type) !== B.Water && t.type !== B.Lava && t.type !== B.Wall && t.type !== B.DoorSecret && t.type !== B.Void;
  return i.visible && !e || t.visible && !o ? !1 : !i.visible || !t.visible ? s : e && o;
}
function ac(i, t) {
  if (t.length !== i.tiles.length) throw new Error("Water observation dimensions do not match the floor");
  for (let s = 0; s < t.length; s++) {
    const e = i.tiles[s];
    e?.explored ? e.visible && (t[s] = Je(e.type) === B.Water ? 2 : 1) : t[s] = 0;
  }
}
const nc = [[-1, 0], [1, 0], [0, -1], [0, 1]];
function rc(i, t, s, e, o) {
  let a = 0;
  for (const [n, r] of nc) {
    const l = e + n, d = o + r;
    l >= 0 && d >= 0 && l < t && d < s && i[d * t + l] === 2 && a++;
  }
  return a >= 4 ? 1 : a === 3 ? 0.6 : a === 2 ? 0.2 : 0;
}
function lc(i, t, s = 0) {
  return i?.explored ? i.visible ? i.waterDepth === void 0 ? Number.isFinite(s) ? Math.max(0, Math.min(1, s)) : 0 : typeof i.waterDepth == "number" && Number.isFinite(i.waterDepth) && i.waterDepth > 1 ? 1 : 0 : t : 0;
}
class ca {
  constructor(t, s = !0) {
    b(this, "ext");
    b(this, "active", null);
    b(this, "pending", []);
    b(this, "values", []);
    b(this, "lastStart", -1 / 0);
    b(this, "lastPoll", -1 / 0);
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
const T0 = 10;
function hc(i, t) {
  const s = new Uint8Array(i * t * 4), e = new h.DataTexture(s, i, t, h.RGBAFormat, h.UnsignedByteType);
  return e.magFilter = e.minFilter = h.NearestFilter, e.wrapS = e.wrapT = h.ClampToEdgeWrapping, e.generateMipmaps = !1, e.colorSpace = h.NoColorSpace, e.needsUpdate = !0, { width: i, height: t, data: s, texture: e };
}
function cc(i, t, s, e) {
  if (e && e.length !== t.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  i.data.fill(0), s.slice(0, T0).forEach((o, a) => {
    if (!o || o.x < 0 || o.y < 0 || o.x >= t.width || o.y >= t.height) return;
    const n = a < 2 ? 11 : 9, r = Zi(t, o.x, o.y, n, (c, u, f) => e ? e[f * t.width + u] !== 1 : eo(c)), l = Math.floor(a / 8), d = 1 << a % 8;
    for (const c of r) i.data[c * 4 + l] |= d;
  }), i.texture.needsUpdate = !0;
}
const Hi = /* @__PURE__ */ new WeakMap(), ki = /* @__PURE__ */ new WeakSet(), da = /* @__PURE__ */ new WeakMap();
function _0(i, t, s) {
  if (!i.isMeshStandardMaterial) return;
  const e = da.get(i);
  if (e && i.onBeforeCompile === e.compile && i.onBeforeRender === e.beforeRender) return;
  const o = e && i.onBeforeCompile === e.compile ? e.originalCompile : i.onBeforeCompile, a = e && i.onBeforeRender === e.beforeRender ? e.originalRender : i.onBeforeRender, n = i.customProgramCacheKey(), r = n.endsWith("|point-mask-v2") ? n.slice(0, -14) : n, l = ki.has(i.onBeforeCompile) || n.endsWith("|point-mask-v2"), d = e && n === `${e.originalKey}|point-mask-v2` ? e.originalKey : l ? r : n, c = {
    uPointMask: { value: null },
    uPointMaskSize: { value: new h.Vector2(1, 1) },
    uPointMaskEnabled: { value: 0 },
    uVision: { value: null },
    uVisionEnabled: { value: 0 },
    uMemTint: { value: new h.Vector3(0.16, 0.18, 0.21) },
    uVoidColor: { value: new h.Color(856858) }
  }, u = (p, w) => {
    const x = Hi.get(p), v = x?.scene === w && !!x.texture;
    c.uPointMask.value = v ? x.texture : null, v && c.uPointMaskSize.value.copy(x.size), c.uPointMaskEnabled.value = v ? 1 : 0;
    const M = v ? x.vision : null;
    c.uVision.value = M?.texture ?? null, c.uVisionEnabled.value = M?.texture ? 1 : 0, M?.texture && (c.uMemTint.value.copy(M.memTint), c.uVoidColor.value.copy(M.voidColor));
  }, f = function(p, w) {
    if (o.call(i, p, w), Object.assign(p.uniforms, c), p.vertexShader.includes("vPointMaskWorld")) return;
    p.vertexShader = p.vertexShader.replace("#include <common>", `#include <common>
varying vec2 vPointMaskWorld;`).replace("#include <project_vertex>", `#include <project_vertex>
        vec4 pointMaskWorld = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          pointMaskWorld = instanceMatrix * pointMaskWorld;
        #endif
        vPointMaskWorld = (modelMatrix * pointMaskWorld).xz;`);
    const x = h.ShaderChunk.lights_fragment_begin.replace(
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
      #if UNROLLED_LOOP_INDEX < ${T0}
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
        uniform vec3 uVoidColor;`).replace("#include <lights_fragment_begin>", x).replace("#include <opaque_fragment>", `if (uVisionEnabled > 0.5) {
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
  }, g = function(p, w, x, v, M, I) {
    a.call(i, p, w, x, v, M, I), u(p, w);
  };
  ki.add(f), ki.add(g), i.onBeforeCompile = f, i.onBeforeRender = g, i.customProgramCacheKey = () => `${d}|point-mask-v2`, da.set(i, { compile: f, beforeRender: g, originalCompile: o, originalRender: a, originalKey: d }), u(t, s), i.needsUpdate = !0;
}
class dc {
  /** onMaterial runs for every material drawn in this scene, before the mask patch (e.g. metal reflections). */
  constructor(t, s, e) {
    b(this, "mask", null);
    b(this, "key", "");
    b(this, "context");
    b(this, "originalRender");
    this.renderer = t, this.context = { scene: s, texture: null, size: new h.Vector2(1, 1), vision: { texture: null, memTint: new h.Vector3(0.16, 0.18, 0.21), voidColor: new h.Color(856858) } }, Hi.set(t, this.context), this.originalRender = t.renderBufferDirect;
    const o = this.originalRender;
    t.renderBufferDirect = function(a, n, r, l, d, c) {
      n === s && (e?.(l), _0(l, t, s)), o.call(t, a, n, r, l, d, c);
    };
  }
  update(t, s, e, o, a) {
    const n = `${o}|${s.x},${s.y}|${e.map((r) => r ? `${r.x},${r.y}` : "-").join(";")}`;
    this.key === n && this.mask || ((!this.mask || this.mask.width !== t.width || this.mask.height !== t.height) && (this.mask?.texture.dispose(), this.mask = hc(t.width, t.height), this.context.texture = this.mask.texture, this.context.size.set(t.width, t.height)), this.key = n, cc(this.mask, t, [s, s, ...e], a));
  }
  /** Hand the vision field (or null to switch it off) and its look to every patched material. */
  setVision(t, s, e) {
    this.context.vision.texture = t, s && this.context.vision.memTint.copy(s), e && this.context.vision.voidColor.copy(e);
  }
  dispose() {
    this.renderer.renderBufferDirect = this.originalRender, Hi.delete(this.renderer), this.mask?.texture.dispose(), this.mask = null;
  }
}
const ua = 7, Os = 8;
function uc(i) {
  const { hero: t, floor: s, foes: e, maxLean: o } = i;
  if (o <= 0) return { x: 0, z: 0 };
  const a = (f, g) => f >= 0 && g >= 0 && f < s.width && g < s.height && !!s.tiles[g * s.width + f]?.visible;
  let n = 0, r = 0, l = 0;
  for (const f of e) {
    if (f.hp <= 0 || f.isAlly || f.aiState === "sleeping") continue;
    const g = Math.max(Math.abs(f.x - t.x), Math.abs(f.y - t.y));
    g === 0 || g > ua || !a(f.x, f.y) || (n += f.x - t.x, r += f.y - t.y, l++);
  }
  let d, c;
  if (l > 0)
    d = n / l * 0.5, c = r / l * 0.5;
  else if (i.rangedTarget && a(i.rangedTarget.x, i.rangedTarget.y)) {
    const f = i.rangedTarget.x - t.x, g = i.rangedTarget.y - t.y, p = Math.hypot(f, g);
    p > 0 && p <= ua + 4 ? (d = f * 0.28, c = g * 0.28) : (d = 0, c = 0);
  } else {
    let f = t.x, g = t.x, p = t.y, w = t.y;
    for (let v = t.y - Os; v <= t.y + Os; v++)
      for (let M = t.x - Os; M <= t.x + Os; M++) {
        if (!a(M, v)) continue;
        const I = s.tiles[v * s.width + M];
        i.solid.has(I.type) || (M < f && (f = M), M > g && (g = M), v < p && (p = v), v > w && (w = v));
      }
    if (d = ((f + g) / 2 - t.x) * 0.4, c = ((p + w) / 2 - t.y) * 0.4, i.doorTypes && i.doorTypes.size > 0) {
      let v = 0, M = 0, I = 0;
      for (let E = t.y - 2; E <= t.y + 2; E++)
        for (let W = t.x - 2; W <= t.x + 2; W++) {
          if (W === t.x && E === t.y || !a(W, E)) continue;
          const y = s.tiles[E * s.width + W];
          i.doorTypes.has(y.type) && (v += W - t.x, M += E - t.y, I++);
        }
      I > 0 && (d += v / I * 0.22, c += M / I * 0.22);
    }
    const x = (i.points ?? []).filter((v) => a(v.x, v.y) && Math.max(Math.abs(v.x - t.x), Math.abs(v.y - t.y)) <= 5);
    if (x.length) {
      let v = 0, M = 0;
      for (const I of x)
        v += I.x - t.x, M += I.y - t.y;
      d += v / x.length * 0.15, c += M / x.length * 0.15;
    }
  }
  const u = Math.hypot(d, c);
  return u > o && (d *= o / u, c *= o / u), { x: Math.round(d * 4) / 4, z: Math.round(c * 4) / 4 };
}
const Ii = { reveal: 5, fade: 1.6, remember: 2.5 }, pa = [0.5, 0.82];
function pc(i, t) {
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
function fc(i, t, s, e = [], o = !1) {
  const { width: a, height: n, visTarget: r, memTarget: l } = i;
  if (t.width !== a || t.height !== n || s.length !== a * n) throw new Error("Vision field dimensions do not match the floor");
  const d = a * n;
  for (let f = 0; f < d; f++) {
    const g = t.tiles[f];
    l[f] = g?.explored ? 1 : 0, r[f] = g?.visible ? 1 : 0;
  }
  const c = (f) => s[f] !== 2 && s[f] !== 3, u = new Uint8Array(d);
  for (let f = 0; f < n; f++) for (let g = 0; g < a; g++) {
    const p = f * a + g;
    !r[p] || !c(p) || (g > 0 && !r[p - 1] && c(p - 1) || g < a - 1 && !r[p + 1] && c(p + 1) || f > 0 && !r[p - a] && c(p - a) || f < n - 1 && !r[p + a] && c(p + a)) && (u[p] = 1);
  }
  for (let f = 0; f < n; f++) for (let g = 0; g < a; g++) {
    const p = f * a + g;
    u[p] || !r[p] || !c(p) || (g > 0 && u[p - 1] === 1 || g < a - 1 && u[p + 1] === 1 || f > 0 && u[p - a] === 1 || f < n - 1 && u[p + a] === 1) && (u[p] = 2);
  }
  for (let f = 0; f < d; f++) u[f] && (r[f] = pa[u[f] - 1]);
  for (let f = 0; f < n; f++) for (let g = 0; g < a; g++) {
    const p = f * a + g;
    if (!r[p] || c(p)) continue;
    let w = 0, x = !1;
    const v = (M) => {
      r[M] && c(M) && (x = !0, w = Math.max(w, u[M] ? pa[u[M] - 1] : 1));
    };
    g > 0 && v(p - 1), g < a - 1 && v(p + 1), f > 0 && v(p - a), f < n - 1 && v(p + a), x && (r[p] = w);
  }
  for (const f of e) f >= 0 && f < d && t.tiles[f]?.visible && (r[f] = 1);
  if (o) {
    i.vis.set(r), i.mem.set(l), z0(i), i.settled = !0;
    return;
  }
  i.settled = !1;
}
function mc(i, t, s = Ii.fade) {
  if (i.settled) return !1;
  const { vis: e, mem: o, visTarget: a, memTarget: n } = i, r = Ii.reveal * t, l = s * t, d = Ii.remember * t;
  let c = !1;
  for (let u = 0; u < e.length; u++) {
    const f = a[u];
    let g = e[u];
    g !== f && (g = g < f ? Math.min(f, g + r) : Math.max(f, g - l), e[u] = g, g !== f && (c = !0));
    const p = n[u];
    let w = o[u];
    w !== p && (w = w < p ? Math.min(p, w + d) : p, o[u] = w, w !== p && (c = !0));
  }
  return z0(i), i.settled = !c, !0;
}
function z0(i) {
  const { vis: t, mem: s, data: e } = i;
  for (let o = 0; o < t.length; o++) {
    const a = o * 4;
    e[a] = Math.round(t[o] * 255), e[a + 1] = Math.round(s[o] * 255);
  }
  i.texture.needsUpdate = !0;
}
function gc(i, t = new h.Vector3()) {
  const s = 0.2 * i;
  return t.set(0.78 * s, 0.88 * s, 1.06 * s);
}
const wc = 0.5, yc = 0.42, Mc = [118, 86, 54], fa = [66, 62, 60], ma = [20, 24, 31], xc = [9, 11, 15];
function bc(i) {
  const t = Math.max(-1, Math.min(1, i)), s = (e, o, a) => [
    Math.round(e[0] + (o[0] - e[0]) * a),
    Math.round(e[1] + (o[1] - e[1]) * a),
    Math.round(e[2] + (o[2] - e[2]) * a)
  ];
  return t >= 0.35 ? s(fa, Mc, (t - 0.35) / 0.65) : t >= -0.15 ? s(ma, fa, (t + 0.15) / 0.5) : s(xc, ma, (t + 1) / 0.85);
}
const Se = 16;
function Sc() {
  if (typeof document > "u") return null;
  const i = [];
  for (let s = 0; s < 6; s++) {
    const e = document.createElement("canvas");
    e.width = e.height = Se;
    const o = e.getContext("2d");
    if (!o) return null;
    const a = o.createImageData(Se, Se);
    for (let n = 0; n < Se; n++)
      for (let r = 0; r < Se; r++) {
        const l = (r + 0.5) / Se * 2 - 1, d = 1 - (n + 0.5) / Se * 2, c = s === 2 ? [l, 1, -d] : s === 3 ? [l, -1, d] : [1, d, l], u = c[1] / Math.hypot(c[0], c[1], c[2]), f = bc(u), g = (n * Se + r) * 4;
        a.data[g] = f[0], a.data[g + 1] = f[1], a.data[g + 2] = f[2], a.data[g + 3] = 255;
      }
    o.putImageData(a, 0, 0), i.push(e);
  }
  const t = new h.CubeTexture(i);
  return t.colorSpace = h.SRGBColorSpace, t.needsUpdate = !0, t;
}
let Ci;
function vc() {
  return Ci === void 0 && (Ci = Sc()), Ci;
}
class Pc {
  constructor(t = vc) {
    b(this, "owned", /* @__PURE__ */ new WeakSet());
    b(this, "enabled", !0);
    this.texture = t;
  }
  /** Cheap enough to call for every draw: one comparison for non-metals, a WeakSet lookup otherwise. */
  apply(t) {
    const s = t;
    if (!s.isMeshStandardMaterial || s.metalness < wc || s.envMap && !this.owned.has(s)) return;
    const e = this.enabled ? this.texture() : null;
    s.envMap !== e && (s.envMap = e, s.envMapIntensity = yc, s.needsUpdate = !0, this.owned.add(s));
  }
}
const ga = 7, kc = 0.07, wa = { low: 3, medium: 1.5, high: 1, ultra: 0 }, ya = new h.Sphere(), Ws = new h.Vector3(), Ic = new h.Vector3(), Cc = new h.Quaternion();
function Tc(i) {
  if (i.isInstancedMesh || i.userData.lodKeep) return 0;
  const t = Array.isArray(i.material) ? i.material : [i.material];
  for (const o of t) {
    if (!o || o.transparent) return 0;
    const a = o.emissive;
    if (a && o.emissiveIntensity > 0 && a.r + a.g + a.b > 0.02) return 0;
  }
  const s = i.geometry;
  if (!s) return 0;
  s.boundingSphere || s.computeBoundingSphere(), ya.copy(s.boundingSphere), i.matrixWorld.decompose(Ic, Cc, Ws);
  const e = ya.radius * Math.max(Math.abs(Ws.x), Math.abs(Ws.y), Math.abs(Ws.z));
  return e > 0 && e <= kc ? e : 0;
}
function _c(i, t, s) {
  let e = 0;
  return i.traverse((o) => {
    const a = o;
    if (!a.isMesh) return;
    const n = a.layers.isEnabled(ga) && !a.layers.isEnabled(0), r = s > 0 ? Tc(a) : 0;
    r > 0 && r * 2 * t < s ? (n || a.layers.set(ga), e++) : n && a.layers.set(0);
  }), e;
}
function zc(i, t, s) {
  const e = i;
  if (e.isOrthographicCamera) return s / Math.max(1e-6, (e.top - e.bottom) / e.zoom);
  const o = i, a = Math.max(0.01, o.position.distanceTo(t));
  return s / (2 * Math.tan(h.MathUtils.degToRad(o.fov / 2)) * a / o.zoom);
}
function Dc(i) {
  const t = i.format === h.RedFormat ? 1 : i.format === h.RGFormat ? 2 : 4, s = i.type === h.FloatType ? 4 : i.type === h.HalfFloatType ? 2 : 1;
  return t * s;
}
function Ac(i) {
  const t = i;
  return t ? [t.width ?? t.videoWidth ?? 0, t.height ?? t.videoHeight ?? 0] : [0, 0];
}
function Rc(i) {
  const t = i.isCubeTexture, s = t ? i.image?.[0] : i.image, [e, o] = Ac(s);
  if (!e || !o) return 0;
  const a = i.generateMipmaps && i.minFilter !== h.NearestFilter && i.minFilter !== h.LinearFilter ? 4 / 3 : 1;
  return Math.round(e * o * Dc(i) * a * (t ? 6 : 1));
}
function Gc(i) {
  let t = i.index ? i.index.array.byteLength : 0;
  for (const s in i.attributes) {
    const e = i.attributes[s];
    t += e.isInterleavedBufferAttribute ? e.data.array.byteLength : e.array.byteLength;
  }
  return t;
}
const Fc = ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap", "emissiveMap", "alphaMap", "bumpMap", "envMap", "lightMap", "displacementMap"];
function Ma(i, t = []) {
  const s = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  let o = 0;
  const a = (l) => {
    const d = l;
    for (const u of Fc) {
      const f = d[u];
      f?.isTexture && s.add(f);
    }
    const c = l.uniforms;
    if (c) for (const u in c) {
      const f = c[u]?.value;
      f?.isTexture && s.add(f);
    }
  };
  i.traverse((l) => {
    const d = l;
    d.geometry?.isBufferGeometry && e.add(d.geometry);
    const c = l;
    c.isInstancedMesh && (o += c.instanceMatrix.array.byteLength + (c.instanceColor?.array.byteLength ?? 0));
    const u = d.material;
    Array.isArray(u) ? u.forEach(a) : u && a(u);
  });
  for (const l of t) l?.isTexture && s.add(l);
  let n = 0, r = o;
  for (const l of s) n += Rc(l);
  for (const l of e) r += Gc(l);
  return { textureBytes: n, geometryBytes: r, textures: s.size, geometries: e.size };
}
function Lc(i, t = 4) {
  if (!i) return 0;
  const s = Math.max(1, i.samples || 1);
  return i.width * i.height * t * s;
}
function Bc(i, t) {
  const s = new Uint8Array(i * t * 4), e = new h.DataTexture(s, i, t, h.RGBAFormat, h.UnsignedByteType);
  return e.magFilter = e.minFilter = h.NearestFilter, e.wrapS = e.wrapT = h.ClampToEdgeWrapping, e.generateMipmaps = !1, e.colorSpace = h.NoColorSpace, e.needsUpdate = !0, { width: i, height: t, data: s, observed: new Uint8Array(i * t), texture: e };
}
function xa(i, t, s) {
  if (i.width !== t.width || i.height !== t.height || s && s.length !== t.tiles.length) throw new Error("Wall occlusion dimensions do not match the floor");
  s || $i(t, i.observed);
  const e = s ?? i.observed;
  let o = !1;
  const a = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (let n = 0; n < t.height; n++) for (let r = 0; r < t.width; r++) {
    const l = t.tiles[n * t.width + r], d = !!(l?.visible || l?.explored);
    for (let c = 0; c < 4; c++) {
      const u = r + a[c][0], f = n + a[c][1], g = d && u >= 0 && f >= 0 && u < t.width && f < t.height && e[f * t.width + u] === 3 ? 255 : 0, p = (n * t.width + r) * 4 + c;
      i.data[p] !== g && (i.data[p] = g, o = !0);
    }
  }
  return o && (i.texture.needsUpdate = !0), o;
}
class Ec {
  constructor(t, s) {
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
  emit(t, s, e, o, a, n, r, l, d, c = 7.5, u) {
    const f = Math.max(0, Math.min(1, u?.opacity ?? 1));
    if (f <= 0 || d <= 0 || l <= 0) return;
    const g = this.next;
    this.next = this.next + 1 >= this.cap ? this.staticCount : this.next + 1, this.pos[g * 3] = t, this.pos[g * 3 + 1] = s, this.pos[g * 3 + 2] = e, this.vel[g * 3] = o, this.vel[g * 3 + 1] = a, this.vel[g * 3 + 2] = n, this.tmp.setHex(r), this.col[g * 3] = this.tmp.r, this.col[g * 3 + 1] = this.tmp.g, this.col[g * 3 + 2] = this.tmp.b, this.baseSize[g] = l, this.size[g] = l, this.alpha[g] = f, this.baseAlpha[g] = f, this.turbulence[g] = u?.turbulence ?? 0, this.expanding[g] = u?.sizeCurve === "expand" ? 1 : 0, this.shape[g] = u?.shape === "shard" ? 1 : u?.shape === "spark" ? 2 : u?.shape === "drop" ? 3 : u?.shape === "chip" ? 4 : u?.shape === "splinter" ? 5 : 0, this.age[g] = 0, this.life[g] = d, this.grav[g] = c;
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
const Ti = { low: 150, medium: 400, high: 1e3, ultra: 1400 };
function Oc(i, t) {
  if (i === "low") return { dustMotes: 0, ashEmbers: 0 };
  const s = i === "ultra" ? 30 : i === "high" ? 24 : 12, e = i === "ultra" ? 34 : i === "high" ? 28 : 14;
  return {
    dustMotes: t ? Math.floor(s * 0.5) : s,
    ashEmbers: t ? Math.floor(e * 0.5) : e
  };
}
const wt = (i) => ({ count: 8, color: 11905688, speed: 1, spread: 1, gravity: 7, size: 0.07, life: 0.5, height: 0.5, rise: 0.8, radius: 0, opacity: 1, turbulence: 0, sizeCurve: "shrink", shape: "soft", ...i }), Wc = {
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
  const e = s.random ?? Math.random, o = (u) => Number.isFinite(u) ? Math.max(0, u) : 1, a = o(s.scale), n = o(s.intensity), r = o(s.speedMultiplier), l = o(s.spreadMultiplier), d = o(s.lifeMultiplier), c = o(s.gravityMultiplier);
  for (const u of Wc[t].layers) {
    const f = { opacity: u.opacity, turbulence: u.turbulence * a, sizeCurve: u.sizeCurve, shape: u.shape };
    for (let g = 0; g < Math.min(1e3, Math.round(u.count * n)); g++) {
      const p = e() * Math.PI * 2, w = e() * u.spread * l * u.speed * r * 0.6, x = e() * u.radius * a;
      i.emit(
        s.x + Math.cos(p) * x,
        (s.y ?? 0) + u.height * a,
        s.z + Math.sin(p) * x,
        ((s.dx ?? 0) * u.speed * r + Math.cos(p) * w) * a,
        u.rise * r * (0.75 + e() * 0.5) * a,
        ((s.dz ?? 0) * u.speed * r + Math.sin(p) * w) * a,
        s.color ?? u.color,
        u.size * a * (0.7 + e() * 0.6),
        u.life * d * (0.75 + e() * 0.5),
        u.gravity * c * a,
        f
      );
    }
  }
}
const no = {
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
Object.freeze(Object.keys(no));
function Vc(i) {
  const t = { burning: 0, bleeding: 1, poison: 2, corrosion: 3, paralysis: 4, slow: 5, crippled: 6 };
  return [...new Set(i.filter((e) => e.duration > 0).map((e) => e.kind))].sort((e, o) => (t[e] ?? 10) - (t[o] ?? 10) || (e < o ? -1 : 1)).slice(0, 4).map((e) => ({ kind: e, shape: no[e], color: Number.parseInt(yr[e].color.slice(1), 16) }));
}
const $c = new Map(Object.keys(no).map((i, t) => [i, 2 ** t])), Nc = {
  flame: [[0, 1, -0.7, -0.8, 0.7, -0.8]],
  drop: [[0, 1, -0.65, -0.1, 0, -0.9], [0, 1, 0, -0.9, 0.65, -0.1]],
  diamond: [[0, 1, -0.8, 0, 0, -1], [0, 1, 0, -1, 0.8, 0]],
  bolt: [[-0.3, 1, -0.8, -0.1, 0, -0.1], [0, 0.15, 0.75, 0.15, 0.15, -1]],
  cross: [[-0.23, 1, 0.23, 1, 0.23, -1], [-0.23, 1, 0.23, -1, -0.23, -1], [-0.85, 0.22, 0.85, 0.22, 0.85, -0.22], [-0.85, 0.22, 0.85, -0.22, -0.85, -0.22]],
  ward: [[-0.8, 0.75, 0.8, 0.75, 0, -1]],
  wisp: [[-0.7, -0.8, 0.15, -0.45, 0.7, 0.8], [-0.7, -0.8, 0.7, 0.8, -0.2, 0.45]],
  thorn: [[0, 1, -0.65, -1, 0, -0.35], [0, 1, 0, -0.35, 0.65, -1]]
};
function _i(i, t) {
  let s = 0;
  for (const l of t) l.duration > 0 && (s |= $c.get(l.kind) ?? 0);
  let e = i.userData.statusMarks;
  if (e && e.userData.membership === s) return;
  const o = Vc(t), a = o.map((l) => l.kind).join("|");
  if (!e && !o.length || (e || (e = new h.Mesh(new h.BufferGeometry(), new h.MeshBasicMaterial({ vertexColors: !0, transparent: !0, opacity: 0.8, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0 })), e.renderOrder = 3, e.frustumCulled = !1, i.add(e), i.userData.statusMarks = e), e.visible = o.length > 0, e.userData.membership = s, e.userData.signature === a)) return;
  e.userData.signature = a;
  const n = [], r = [];
  for (let l = 0; l < o.length; l++) {
    const d = l * Math.PI / 2 + Math.PI / 4, c = Math.cos(d) * 0.39, u = Math.sin(d) * 0.39, f = new h.Color(o[l].color);
    for (const g of Nc[o[l].shape]) for (let p = 0; p < 3; p++)
      n.push(c + g[p * 2] * 0.075, 0.72, u + g[p * 2 + 1] * 0.075), r.push(f.r, f.g, f.b);
  }
  e.geometry.dispose(), e.geometry.setAttribute("position", new h.Float32BufferAttribute(n, 3)), e.geometry.setAttribute("color", new h.Float32BufferAttribute(r, 3)), e.geometry.computeBoundingSphere();
}
function ft(i, t, s) {
  return !Number.isInteger(t) || !Number.isInteger(s) || t < 0 || s < 0 || t >= i.width || s >= i.height ? !1 : i.tiles[s * i.width + t]?.visible === !0;
}
function ms(i, t, s, e) {
  if (!Number.isFinite(t) || !Number.isFinite(s) || !Number.isFinite(e) || e < 0 || e > Math.max(i.width, i.height)) return !1;
  const o = Math.ceil(t - e - 0.5), a = Math.floor(t + e + 0.5), n = Math.ceil(s - e - 0.5), r = Math.floor(s + e + 0.5);
  for (let l = n; l <= r; l++) for (let d = o; d <= a; d++) {
    const c = Math.max(0, Math.abs(t - d) - 0.5), u = Math.max(0, Math.abs(s - l) - 0.5);
    if (c * c + u * u <= e * e && !ft(i, d, l)) return !1;
  }
  return !0;
}
function Qe(i, t, s, e, o) {
  const [a, n, r, l] = [t, s, e, o].map(Math.round);
  return !ft(i, a, n) || !ft(i, r, l) ? !1 : w0(a, n, r, l).every(({ x: d, y: c }) => ft(i, d, c));
}
function Uc(i, t) {
  switch (t.type) {
    case "projectile":
    case "zap_fx":
    case "barrel_rolled":
      return Qe(i, t.fromX, t.fromY, t.toX, t.toY);
    case "lightning_arc":
      return t.points.every((s, e) => ft(i, s.x, s.y) && (e === 0 || Qe(i, t.points[e - 1].x, t.points[e - 1].y, s.x, s.y)));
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
function Hc(i, t) {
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
const ba = { lights: 16761963, exit: 8176872, chest: 13936428 };
function jc(i, t, s, e, o, a) {
  const n = new h.Group(), r = new h.MeshStandardMaterial({ color: 7037529, roughness: 0.9 }), l = new h.MeshStandardMaterial({ color: 3817286, metalness: 0.7, roughness: 0.42 }), d = new h.MeshStandardMaterial({
    color: ba[i],
    emissive: ba[i],
    emissiveIntensity: s ? 1.4 : e ? 0.35 : 0.03,
    roughness: 0.25
  }), c = (f, g, p, w, x, v = 0) => {
    const M = new h.Mesh(f, g);
    M.position.set(p, w, x), v && (M.rotation.x = v), M.castShadow = !0, M.receiveShadow = !0, n.add(M);
  };
  c(new h.BoxGeometry(0.5, 0.72, 0.06), r, 0, 0.72, 0.03), c(new h.CylinderGeometry(0.16, 0.18, 0.06, 20), l, 0, 0.8, 0.08, Math.PI / 2), c(new h.SphereGeometry(0.105, 18, 12), d, 0, 0.8, 0.09);
  for (const f of [0.42, 1.02]) for (const g of [-0.2, 0.2]) c(new h.CylinderGeometry(0.022, 0.022, 0.03, 8), l, g, f, 0.07, Math.PI / 2);
  for (let f = 0; f < t; f++) c(new h.BoxGeometry(0.06, 0.1, 0.03), d, (f - (t - 1) / 2) * 0.1, 0.52, 0.075);
  i === "chest" && (c(new h.BoxGeometry(0.36, 0.24, 0.16), l, 0, 0.2, 0.09), s ? c(new h.BoxGeometry(0.32, 0.02, 0.18), r, 0, 0.09, 0.25) : c(new h.BoxGeometry(0.05, 0.07, 0.02), d, 0, 0.2, 0.18)), n.rotation.y = Math.atan2(o, a), n.position.set(o * 0.5, 0, a * 0.5);
  const u = new h.Group();
  return u.add(n), u;
}
const Xc = 6, ii = 0.17, Re = () => ({
  light: Ut("cover_stone", "stone", 9079430, { roughness: 0.92 }),
  dark: Ut("cover_stone_dark", "stone", 5987680, { roughness: 0.96 })
}), D0 = () => Ut("cover_iron", "metal", 4936284, { metalness: 0.7, roughness: 0.46 }), ro = () => ut("cover_moss", () => new h.MeshStandardMaterial({ color: 4874036, roughness: 1 }));
function be(i) {
  return (t) => {
    const s = Math.sin((i + 1) * 12.9898 + t * 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
}
function Oe(i, t, s, e) {
  const o = be(t), a = Math.floor(o(97) * Xc), n = p0(`cover:${i}:${a}`, () => s(a));
  if (e) {
    const r = Re();
    n.traverse((l) => {
      const d = l;
      d.material === r.light ? d.material = e.light : d.material === r.dark && (d.material = e.dark);
    });
  }
  return n.rotation.y = Math.floor(o(98) * 4) * (Math.PI / 2), n;
}
function Yc(i = 0, t = !1) {
  const s = Oe(t ? "crate:mimic" : "crate", i, (e) => Kc(e, t));
  return s.rotation.y += (be(i)(99) - 0.5) * 0.24, s;
}
function Kc(i, t) {
  const s = new h.Group(), e = be(i), o = Ut("crate_wood", "wood", 8876111, { roughness: 0.9 }), a = Ut("crate_wood_pale", "wood", 10521190, { roughness: 0.88 }), n = Ut("crate_wood_dark", "wood", 5719343, { roughness: 0.93 }), r = ut("crate_gap", () => new h.MeshStandardMaterial({ color: 1380363, roughness: 1 })), l = D0(), d = 0.7, c = 0.62, u = d / 2;
  s.add(S(new h.BoxGeometry(d - 0.07, c - 0.06, d - 0.07), r, [0, c / 2 + 0.02, 0]));
  for (let f = 0; f < 4; f++) {
    const g = f * Math.PI / 2, p = (x, v, M, I, E, W = 0) => {
      s.add(S(x, v, [Math.cos(g) * M + Math.sin(g) * E, I, -Math.sin(g) * M + Math.cos(g) * E], [0, g, W]));
    };
    for (let x = 0; x < 4; x++) {
      const v = f * 4 + x, M = 0.112 + e(v) * 0.012;
      p(new V(d - 0.08, M, 0.03), e(v + 20) > 0.6 ? a : o, 0, 0.12 + x * 0.132, u - 0.03, (e(v + 40) - 0.5) * 0.02);
    }
    for (const x of [0.075, c - 0.035]) p(new V(d - 0.1, 0.075, 0.035), n, 0, x, u - 8e-3);
    const w = Math.atan2(c - 0.22, d - 0.2) * (f % 2 ? 1 : -1);
    p(new V(Math.hypot(c - 0.22, d - 0.2), 0.07, 0.024), n, 0, c / 2 + 0.02, u - 4e-3, w);
    for (const x of [-1, 1]) p(new q(0.013, 8, 6), l, x * 0.21, c / 2 + 0.02 + x * Math.tan(w) * 0.21, u + 9e-3);
    p(new V(0.085, c + 0.01, 0.085), n, u - 0.03, c / 2 + 0.01, u - 0.03);
    for (const x of [0.075, c - 0.05]) p(new V(0.1, 0.1, 0.1), l, u - 0.03, x, u - 0.03);
  }
  for (let f = 0; f < 5; f++)
    s.add(S(new V(0.142, 0.035, d + 0.02), e(f + 60) > 0.5 ? a : o, [(f - 2) * 0.146, c + 0.032 + e(f + 70) * 6e-3, 0], [0, (e(f + 80) - 0.5) * 0.03, 0]));
  for (const f of [-0.22, 0.22]) {
    s.add(S(new V(d, 0.026, 0.08), n, [0, c + 0.06, f]));
    for (let g = 0; g < 5; g++) s.add(S(new q(0.012, 8, 6), l, [(g - 2) * 0.146, c + 0.074, f]));
  }
  if (t) {
    const f = ut("crate_mimic_seam", () => new h.MeshStandardMaterial({ color: 6033167, emissive: 10425878, emissiveIntensity: 0.75, roughness: 0.4 }));
    s.add(S(new h.BoxGeometry(d - 0.02, 0.014, d - 0.02), f, [0, c + 0.01, 0]));
  }
  return jt(s), s;
}
function qc(i = 0, t = Re()) {
  return Oe("pillar", i, Qc, t);
}
function Qc(i) {
  const t = new h.Group(), s = Re(), e = be(i);
  t.add(S(new V(0.74, 0.1, 0.74), s.dark, [0, 0.05, 0])), t.add(S(new V(0.64, 0.07, 0.64), s.light, [0, 0.135, 0])), t.add(S(new dt(0.245, 0.04, 8, 24), s.light, [0, 0.2, 0], [Math.PI / 2, 0, 0]));
  const o = new h.CylinderGeometry(0.215, 0.245, 0.74, 48, 4), a = o.attributes.position;
  for (let n = 0; n < a.count; n++) {
    const r = a.getX(n), l = a.getZ(n), d = 1 - 0.05 * (1 + Math.cos(Math.atan2(l, r) * 12));
    a.setX(n, r * d), a.setZ(n, l * d);
  }
  o.computeVertexNormals(), t.add(S(o, s.light, [0, 0.57, 0])), t.add(S(new Z(0.226, 0.23, 0.018, 24), s.dark, [0, 0.5 + e(1) * 0.12, 0])), t.add(S(new dt(0.215, 0.026, 8, 24), s.dark, [0, 0.93, 0], [Math.PI / 2, 0, 0])), t.add(S(Ht([[0.2, 0], [0.22, 0.03], [0.29, 0.08], [0.3, 0.1], [0, 0.1]], 24), s.light, [0, 0.935, 0])), t.add(S(new V(0.64, 0.085, 0.64), s.light, [0, 1.075, 0], [0, (e(2) - 0.5) * 0.06, 0]));
  for (let n = 0; n < 4; n++) {
    const r = e(n + 10) * Math.PI * 2, l = 0.36 + e(n + 20) * 0.08;
    t.add(S(new h.DodecahedronGeometry(0.03 + e(n + 30) * 0.035, 0), n % 2 ? s.dark : s.light, [Math.cos(r) * l, 0.025, Math.sin(r) * l], [r, r * 2, 0]));
  }
  return jt(t), t;
}
const Zc = 0.56;
function Jc(i = 0) {
  return Oe("brazier", i, td);
}
function td(i) {
  const t = new h.Group(), s = be(i), e = D0(), o = ut("brazier_coal", () => new h.MeshStandardMaterial({ color: 1840402, roughness: 1 })), a = ut("brazier_hot", () => new h.MeshStandardMaterial({ color: 14239759, emissive: 16081679, emissiveIntensity: 1.3, roughness: 0.8 }));
  t.add(S(Ht([[0, 0], [0.1, 0.01], [0.2, 0.06], [0.27, 0.15], [0.29, 0.2], [0.265, 0.2], [0.24, 0.14], [0, 0.1]], 28), e, [0, 0.36, 0])), t.add(S(new dt(0.28, 0.018, 8, 28), e, [0, 0.56, 0], [Math.PI / 2, 0, 0]));
  for (let n = 0; n < 3; n++) {
    const r = n / 3 * Math.PI * 2 + 0.4, l = (d, c) => [Math.cos(r) * d, c, Math.sin(r) * d];
    t.add(at(e, l(0.3, 0.02), l(0.15, 0.26), 0.02, 0.022)), t.add(at(e, l(0.15, 0.26), l(0.27, 0.5), 0.022, 0.018)), t.add(S(new q(0.034, 12, 8), e, l(0.3, 0.03))), t.add(S(new q(0.028, 12, 8), e, l(0.292, 0.58)));
  }
  t.add(S(new dt(0.17, 0.013, 8, 24), e, [0, 0.24, 0], [Math.PI / 2, 0, 0]));
  for (let n = 0; n < 16; n++) {
    const r = n * 2.4, l = 0.055 * Math.sqrt(n), d = 0.045 + s(n) * 0.02;
    t.add(S(new h.DodecahedronGeometry(d, 0), n % 3 === 0 ? o : a, [Math.cos(r) * l, 0.575 - l * 0.22, Math.sin(r) * l], [r, n, 0]));
  }
  return jt(t), t;
}
function ed(i = Re()) {
  const t = new h.Group(), s = Ut("mirror_bronze", "metal", 9728058, { metalness: 0.76, roughness: 0.36 }), e = ut("mirror_glass", () => new h.MeshStandardMaterial({
    color: 13622760,
    metalness: 0.9,
    roughness: 0.1,
    emissive: 8246268,
    emissiveIntensity: 0.14
  }));
  t.add(S(new V(0.68, 0.1, 0.68), i.dark, [0, 0.05, 0])), t.add(S(new h.CylinderGeometry(0.29, 0.33, 0.08, 8), i.light, [0, 0.14, 0], [0, Math.PI / 8, 0]));
  const o = new h.CylinderGeometry(0.235, 0.235, 0.84, 8, 1).toNonIndexed();
  o.computeVertexNormals(), t.add(S(o, e, [0, 0.6, 0], [0, Math.PI / 8, 0]));
  for (let a = 0; a < 8; a++) {
    const n = (a + 0.5) / 8 * Math.PI * 2;
    t.add(S(new V(0.034, 0.86, 0.034), s, [Math.cos(n) * 0.237, 0.6, Math.sin(n) * 0.237], [0, -n, 0]));
  }
  for (const a of [0.2, 0.6, 1.02]) {
    const n = a === 0.6 ? 0.245 : 0.27;
    t.add(S(new h.CylinderGeometry(n, n, a === 0.6 ? 0.03 : 0.055, 8), s, [0, a, 0], [0, Math.PI / 8, 0]));
  }
  return t.add(S(Ht([[0.24, 0], [0.2, 0.05], [0.07, 0.1], [0.05, 0.13], [0, 0.13]], 24), s, [0, 1.045, 0])), t.add(S(new q(0.055, 14, 10), e, [0, 1.21, 0])), jt(t), t;
}
function sd(i = 0, t = Re()) {
  return Oe("ledge", i, id, t);
}
function id(i) {
  const t = new h.Group(), s = Re(), e = be(i), o = 0.055;
  for (const l of [-0.24, 0.24]) {
    const d = (l < 0 ? -0.12 : 0.14) + (e(l < 0 ? 1 : 2) - 0.5) * 0.12;
    for (const [c, u] of [[-0.46, d - 8e-3], [d + 8e-3, 0.46]])
      t.add(S(new V(u - c, ii - o, 0.44), s.dark, [(c + u) / 2, (ii - o) / 2, l]));
  }
  const a = new h.Group(), n = (e(3) - 0.5) * 0.2, r = (l, d, c, u, f) => {
    const g = e(f + 10) * 0.01;
    a.add(S(
      new V(d - l - 0.014, o, u - c - 0.014),
      e(f + 20) > 0.7 ? s.dark : s.light,
      [(l + d) / 2, ii - o / 2 - g, (c + u) / 2],
      [(e(f + 30) - 0.5) * 0.014, 0, (e(f + 40) - 0.5) * 0.014]
    ));
  };
  r(-0.485, 0.485, -0.485, -0.02, 0), r(-0.485, n, -0.02, 0.485, 1), r(n, 0.485, -0.02, 0.485, 2), jt(a), a.rotation.y = Math.floor(e(4) * 4) * (Math.PI / 2), t.add(a);
  for (let l = 0; l < 6; l++) {
    const d = e(l + 50) * Math.PI * 2, c = 0.47 / Math.max(Math.abs(Math.cos(d)), Math.abs(Math.sin(d))), u = [Math.cos(d) * c, 0.02, Math.sin(d) * c];
    l < 3 ? t.add(S(new h.DodecahedronGeometry(0.026 + e(l + 60) * 0.022, 0), s.light, u, [d, l, 0])) : t.add(S(new q(0.07 + e(l + 60) * 0.03, 10, 6), ro(), u, [0, d, 0], [1.2, 0.35, 0.9]));
  }
  return jt(t), t;
}
function od(i = 0, t = Re()) {
  return Oe("basin", i, ad, t);
}
function ad(i) {
  const t = new h.Group(), s = Re(), e = be(i), o = ut("basin_water", () => new h.MeshStandardMaterial({ color: 1785161, roughness: 0.12, metalness: 0.25 })), a = ut("basin_deep", () => new h.MeshBasicMaterial({ color: 330511, transparent: !0, opacity: 0.55, depthWrite: !1 }));
  t.add(S(new h.CircleGeometry(0.37, 32), o, [0, 0.014, 0], [-Math.PI / 2, 0, 0])), t.add(S(new h.CircleGeometry(0.23, 28), a, [0, 0.018, 0], [-Math.PI / 2, 0, 0]));
  const n = 11;
  for (let r = 0; r < n; r++) {
    const l = r / n * Math.PI * 2, d = 0.21 + e(r) * 0.025;
    t.add(S(new V(d, 0.05 + e(r + 20) * 0.014, 0.1), e(r + 40) > 0.65 ? s.dark : s.light, [Math.sin(l) * 0.405, 0.022, Math.cos(l) * 0.405], [0, l + (e(r + 60) - 0.5) * 0.08, 0]));
  }
  for (let r = 0; r < 3; r++) {
    const l = e(r + 80) * Math.PI * 2;
    t.add(S(new q(0.05, 10, 6), ro(), [Math.cos(l) * 0.4, 0.045, Math.sin(l) * 0.4], [0, l, 0], [1.4, 0.35, 0.9]));
  }
  return jt(t), t;
}
function nd(i, t, s, e, o, a, n, r) {
  const l = e + Math.cos(r) * a * 0.18, d = o + Math.sin(r) * a * 0.18;
  i.add(at(s, [e, 0, o], [l, a, d], n * 0.3, n * 0.2, 8));
  const c = [Math.sin(r) * 0.22, 0, -Math.cos(r) * 0.22];
  i.add(S(Ht([[n * 0.2, 0], [n * 0.92, -n * 0.1], [n, 0], [n * 0.88, n * 0.32], [n * 0.5, n * 0.6], [0, n * 0.7]], 16), t, [l, a, d], c));
}
function rd(i = 0) {
  return Oe("fungus", i, ld);
}
function ld(i) {
  const t = new h.Group(), s = be(i), e = ut("fungus_cap", () => new h.MeshStandardMaterial({ color: 3844541, emissive: 2282478, emissiveIntensity: 0.62, roughness: 0.5 })), o = ut("fungus_stem", () => new h.MeshStandardMaterial({ color: 11127238, emissive: 1400437, emissiveIntensity: 0.4, roughness: 0.8 }));
  for (let a = 0; a < 7; a++) {
    const n = a * 2.4 + i, r = 0.075 * Math.sqrt(a);
    nd(t, e, o, Math.cos(n) * r, Math.sin(n) * r, 0.24 - a * 0.024 + s(a) * 0.05, 0.085 - a * 6e-3 + s(a + 9) * 0.015, n);
  }
  for (let a = 0; a < 3; a++) t.add(S(new q(0.09, 10, 6), ro(), [Math.cos(a * 2.1 + i) * 0.12, 8e-3, Math.sin(a * 2.1 + i) * 0.12], void 0, [1.3, 0.3, 1]));
  return jt(t), t;
}
function hd(i = 0) {
  return Oe("puff", i, cd);
}
function cd(i) {
  const t = new h.Group(), s = be(i), e = ut("puff_sac", () => new h.MeshStandardMaterial({ color: 14271626, emissive: 12158232, emissiveIntensity: 0.26, roughness: 0.75 })), o = ut("puff_wart", () => new h.MeshStandardMaterial({ color: 9399092, roughness: 0.9 })), a = ut("puff_vent", () => new h.MeshStandardMaterial({ color: 3088656, roughness: 1 })), n = [[0, 0, 0.17], [0.2, 0.09, 0.105], [-0.14, 0.17, 0.09], [0.04, -0.2, 0.075]];
  for (const [r, [l, d, c]] of n.entries()) {
    const u = c * (0.92 + s(r) * 0.16);
    t.add(S(Ht([[0, 0], [u * 0.45, 0], [u * 0.6, u * 0.25], [u, u * 0.85], [u * 0.9, u * 1.35], [u * 0.5, u * 1.7], [u * 0.2, u * 1.76]], 20), e, [l, 0, d])), t.add(S(new Z(u * 0.24, u * 0.2, u * 0.1, 12), a, [l, u * 1.75, d]));
    const f = c > 0.1 ? 9 : 5;
    for (let g = 0; g < f; g++) {
      const p = g / f * Math.PI * 2 + r, w = g % 2 ? 1.3 : 0.95, x = u * (g % 2 ? 0.9 : 0.98);
      t.add(S(new q(u * 0.12, 8, 6), o, [l + Math.cos(p) * x, u * w, d + Math.sin(p) * x]));
    }
  }
  return jt(t), t;
}
const dd = -0.44, Sa = Math.PI * 0.48, zi = 3, Vs = 1.02, gs = 0.86;
function ud(i, t) {
  const s = new ze(), e = t ? 0.33 : 0.29;
  for (const o of [-1, 1]) {
    s.add(bt(0.18, 0.13, e + 0.05, 0.02, 1, o + 2), [o * 0.455, 0.065, 0]);
    let a = 0.13;
    const n = [0.3 + i(o + 3) * 0.05, 0.3 + i(o + 7) * 0.05];
    [n[0], n[1], 0.93 - n[0] - n[1]].forEach((l, d) => {
      s.add(bt(0.13 + d % 2 * 0.018, l - 8e-3, e - (d % 2 ? 0 : 0.02), 0.016, 1, d + o * 5 + 9), [o * (0.47 - d % 2 * 4e-3), a + l / 2, 0]), a += l;
    });
  }
  s.add(new h.BoxGeometry(1.02, 0.13, e - 0.05), [0, 1.135, 0]);
  for (const o of [-2, -1, 1, 2])
    s.add(bt(0.205, 0.18, e, 0.016, 0.9, o + 20), [o * 0.205 + Math.sign(o) * 0.012, 1.145 + i(o + 30) * 6e-3, 0], [0, 0, -o * 0.055]);
  return s.add(bt(0.17, 0.25, e + 0.05, 0.02, 0.76, 31), [0, 1.165, 0]), s.done();
}
function pd(i, t) {
  const s = Ae(t * 17 + (i === "boss" ? 5 : i === "locked" ? 11 : 0)), e = i === "boss", o = new ze(), a = new ze(), n = Vs / 2 + 0.02, r = 0.44;
  o.add(new h.BoxGeometry(gs - 0.02, Vs - 0.03, 0.03), [r, n, 0]);
  const l = Array.from({ length: 5 }, (x, v) => 1 + (s(v) - 0.5) * 0.36), d = l.reduce((x, v) => x + v, 0);
  let c = r - gs / 2;
  l.forEach((x, v) => {
    const M = x / d * gs, I = s(v + 10) * 0.022;
    o.add(bt(M - 8e-3, Vs - I, 0.074 + s(v + 20) * 0.012, 0.012, 1, v * 3 + t), [c + M / 2, n + I / 2, 0]), c += M;
  });
  for (const x of [0.16, 0.9]) o.add(bt(gs - 0.05, 0.085, 0.118, 0.012, 1, x * 10), [r, x, 0], [0, 0, (s(x * 50) - 0.5) * 0.012]);
  const u = 0.58, f = gs - 0.16;
  o.add(bt(Math.hypot(u, f), 0.07, 0.106, 0.012, 1, 40), [r, 0.53, 0], [0, 0, Math.atan2(u, f)]);
  const g = e ? [0.27, 0.53, 0.79] : [0.29, 0.77], p = e ? 0.085 : 0.06;
  for (const x of g) {
    a.add(bt(0.68, p, 0.132, 8e-3), [0.36, x, 0]), a.add(bt(p * 0.95, p * 0.95, 0.13, 8e-3), [0.71, x, 0], [0, 0, Math.PI / 4]), a.add(new h.CylinderGeometry(0.026, 0.026, p + 0.05, 6), [0, x, 0.04]);
    for (const v of [0.14, 0.38, 0.62])
      for (const M of [-1, 1]) a.add(new h.ConeGeometry(0.021, 0.018, 4), [v, x, M * 0.073], [M * Math.PI / 2, 0, 0]);
  }
  if (a.add(bt(0.085, 0.16, 0.128, 0.01), [0.77, 0.53, 0]), i === "wood") for (const x of [-1, 1]) a.add(new h.TorusGeometry(0.044, 0.01, 5, 10), [0.77, 0.5, x * 0.078], [x * -0.16, 0, 0]);
  let w = null;
  if (i === "locked") {
    a.add(bt(0.84, 0.07, 0.17, 0.01), [r, 0.53, 0]);
    for (const x of [-1, 1]) a.add(new h.TorusGeometry(0.05, 0.013, 5, 6, Math.PI), [r, 0.55, x * 0.105]);
    w = new ze(), w.add(bt(0.165, 0.15, 0.26, 0.022), [r, 0.475, 0]);
    for (const x of [-1, 1]) a.add(new h.BoxGeometry(0.034, 0.062, 0.012), [r, 0.468, x * 0.132]);
  } else if (e) {
    a.add(bt(0.07, Vs - 0.06, 0.126, 0.01), [r, n, 0]), w = new ze();
    for (const x of [-1, 1])
      a.add(new h.CylinderGeometry(0.18, 0.2, 0.03, 8), [r, 0.53, x * 0.078], [x * Math.PI / 2, 0, 0]), w.add(new h.OctahedronGeometry(0.115, 0).scale(1, 1.3, 0.4), [r, 0.53, x * 0.1]);
  }
  return { frame: ud(s, e), wood: o.done(), iron: a.done(), lock: w?.done() ?? null };
}
const va = /* @__PURE__ */ new Map();
function fd(i, t) {
  const s = Ae(t * 23 + 3), e = new ze();
  for (const o of [-1, 1]) {
    const a = o * 0.145;
    if (i === "sewers") {
      for (let n = 0; n < 5; n++) e.add(new h.ConeGeometry(0.035 + s(n) * 0.02, 0.1 + s(n + 9) * 0.12, 5, 1, !0), [-0.42 + n * 0.2 + s(n + 4) * 0.06, 1.05, a], [Math.PI, 0, 0]);
      for (const n of [-1, 1]) e.add(new h.IcosahedronGeometry(0.08, 0).scale(1, 0.6, 0.6), [n * 0.45, 0.13, o * 0.165]);
    } else if (i === "prison") {
      for (const n of [-1, 1]) for (const r of [0.36, 0.82]) e.add(new h.BoxGeometry(0.15, 0.045, 0.03), [n * 0.465, r, o * 0.15]);
      for (let n = 0; n < 2; n++) e.add(new h.TorusGeometry(0.034, 0.01, 3, 4), [0.465, 0.77 - n * 0.055, o * 0.175], [0, n % 2 ? Math.PI / 2 : 0, 0]);
    } else if (i === "caves")
      [[-0.47, 0.2, 0], [0.46, 0.9, 0], [0.3, 1.2, 0]].forEach(([r, l], d) => {
        for (let c = -1; c <= 1; c++) e.add(new h.OctahedronGeometry(0.035, 0).scale(0.8, 2.1 - Math.abs(c) * 0.7 + s(d * 3 + c + 5) * 0.4, 0.8), [r + c * 0.035, l + 0.03, o * 0.15], [o * 0.5, 0, -c * 0.45]);
      });
    else if (i === "metropolis") {
      for (const n of [-1, 1]) for (const r of [0.17, 0.98]) e.add(new h.BoxGeometry(0.17, 0.04, 0.03), [n * 0.465, r, o * 0.15]);
      e.add(new h.OctahedronGeometry(0.06, 0).scale(1, 1.2, 0.4), [0, 1.175, o * 0.175]);
    } else
      [[-0.47, 0.3, 0.3], [-0.45, 0.42, -0.5], [0.47, 0.62, -0.25], [0.45, 0.75, 0.55], [0.2, 1.15, 0.9]].forEach(([r, l, d], c) => e.add(new h.OctahedronGeometry(0.05, 0).scale(0.2, 1.5 + s(c) * 0.5, 0.2), [r, l, o * 0.146], [0, 0, d]));
  }
  return e.done();
}
const Pa = /* @__PURE__ */ new Map(), md = (i) => ut(`door_dressing_${i}`, () => i === "sewers" ? new h.MeshStandardMaterial({ color: 5073717, roughness: 1 }) : i === "prison" ? new h.MeshStandardMaterial({ color: 9062954, roughness: 0.85, metalness: 0.3 }) : i === "caves" ? new h.MeshStandardMaterial({ color: 9141232, emissive: 5981656, emissiveIntensity: 0.55, roughness: 0.25 }) : i === "metropolis" ? new h.MeshStandardMaterial({ color: 14199103, roughness: 0.35, metalness: 0.6, emissive: 7031312, emissiveIntensity: 0.25 }) : new h.MeshStandardMaterial({ color: 16742954, emissive: 16730640, emissiveIntensity: 1.2, roughness: 0.6 }));
function gd(i, t = 0, s, e) {
  const o = (Math.floor(t) % zi + zi) % zi, a = `${i}${o}`;
  let n = va.get(a);
  n || va.set(a, n = pd(i, o));
  const r = i === "boss", l = r ? Ut("door_wood_boss", "wood", 7034188, { roughness: 0.78, emissive: 2364948, emissiveIntensity: 0.26 }) : i === "locked" ? Ut("door_wood_locked", "wood", 9662024, { roughness: 0.8, emissive: 2234126, emissiveIntensity: 0.22 }) : Ut("door_wood", "wood", 11043416, { roughness: 0.8, emissive: 2497040, emissiveIntensity: 0.24 }), d = Ut("door_iron", "metal", 7699850, { metalness: 0.52, roughness: 0.44, emissive: 1777704, emissiveIntensity: 0.22 }), c = new h.Group();
  if (c.add(new h.Mesh(n.frame, s ?? Ut("door_stone", "stone", 10462120, { roughness: 0.85, emissive: 1580066, emissiveIntensity: 0.2 }))), e) {
    const f = `${e}${o}`;
    let g = Pa.get(f);
    g || Pa.set(f, g = fd(e, o)), c.add(new h.Mesh(g, md(e)));
  }
  const u = new h.Group();
  if (u.position.x = dd, u.add(new h.Mesh(n.wood, l), new h.Mesh(n.iron, d)), n.lock) {
    const f = r ? ut("door_seal", () => new h.MeshStandardMaterial({ color: 16281969, emissive: 14427686, emissiveIntensity: 1.1, roughness: 0.3 })) : ut("door_brass", () => new h.MeshStandardMaterial({ color: 14724424, emissive: 11817737, emissiveIntensity: 0.4, metalness: 0.55, roughness: 0.36 }));
    u.add(new h.Mesh(n.lock, f));
  }
  return c.add(u), { root: c, hinge: u };
}
function wd() {
  const i = new ze();
  i.add(new h.BoxGeometry(0.32, 0.46, 0.03), [0, 0.01, 0.02]).tint(0, 1316634);
  let t = i.count;
  for (const e of [-1, 1])
    i.add(bt(0.075, 0.23, 0.115, 0.012), [e * 0.192, -0.125, 0]), i.add(bt(0.085, 0.2, 0.115, 0.012), [e * 0.19, 0.095, 0]), i.add(bt(0.1, 0.15, 0.115, 0.012), [e * 0.142, 0.235, 0], [0, 0, e * 0.72]);
  i.add(bt(0.11, 0.13, 0.135, 0.014, 0.8), [0, 0.285, 0]), i.add(bt(0.5, 0.075, 0.17, 0.014), [0, -0.265, 0.02]), i.tint(t, 9278102), t = i.count, i.add(new h.CylinderGeometry(0.022, 0.026, 0.11, 7), [0.06, -0.175, 0.07]), i.add(new h.CylinderGeometry(0.03, 0.05, 0.018, 7), [0.06, -0.222, 0.06]), i.tint(t, 12168588);
  const s = i.done();
  return s.userData.shared = !1, s;
}
function U(i, t, s = 0.85, e = 0, o = {}) {
  return ut(`npc_${i}`, () => f0(new h.MeshStandardMaterial({ color: t, roughness: s, metalness: e, ...o }), 11056320, 0.26));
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
    S(
      Cs(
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
  ), t.add(S(new q(e * 0.98, 16, 10), i.coat, [0, s - 0.03, -a * 0.2], void 0, [1.05, 0.45, 0.78]));
  const r = s + 0.14;
  t.add(S(new q(0.092, 16, 12), i.skin, [0, r, a], void 0, [0.92, 1.05, 0.96]));
  const l = [e + 0.01, s - 0.04, 0], d = i.raiseR ? [e + 0.07, s - 0.14, 0.1] : [e + 0.04, s - 0.22, 0.05], c = i.raiseR ? [e + 0.08, s - 0.08, 0.2] : [e + 0.02, s - 0.34, 0.15], u = [-e - 0.01, s - 0.04, 0], f = [-e - 0.04, s - 0.22, 0.05], g = [-e - 0.02, s - 0.34, 0.15];
  return t.add(at(n, l, d, 0.048, 0.042), at(n, d, c, 0.042, 0.05)), t.add(at(n, u, f, 0.048, 0.042), at(n, f, g, 0.042, 0.05)), t.add(S(new q(0.034, 10, 8), i.skin, c), S(new q(0.034, 10, 8), i.skin, g)), { body: t, headY: r, handR: c, handL: g };
}
function We(i, t, s, e, o = 0.034, a = 0.012) {
  i.add(S(new q(a, 8, 6), e, [o, t, s]), S(new q(a, 8, 6), e, [-o, t, s]));
}
function ka(i, t, s, e = 8e-3) {
  return at(i, t, s, e, e * 0.4, 5);
}
function $t(i, t, s = [], e = 0.62) {
  const o = new h.Group();
  return o.name = `npc:${i}`, o.add(m0(e)), jt(t.body, s), o.add(t.body), o.userData.idle = !0, Qt(o);
}
function lo(i, t) {
  i.userData.glow = t, i.userData.glowBaseScale = t.scale.clone();
}
function yd(i, t) {
  const s = i.userData.glow, e = i.userData.glowBaseScale;
  s && e && s.scale.copy(e).multiplyScalar(t);
}
function A0() {
  const i = U("drowned_coat", 2502703, 0.62), t = U("drowned_skin", 8227974, 0.55), s = ae({ coat: i, skin: t, h: 0.6, w: 0.14, hem: 0.2, hunch: 0.05, raiseR: !0, folds: 6 }), e = s.body, o = s.headY, a = U("drowned_hat", 1711902, 0.55);
  e.add(S(Ht([[0.2, -0.02], [0.17, 0], [0.1, 0.012], [0.085, 0.02]], 22), a, [0, o + 0.07, 0.05], [0.12, 0, 0])), e.add(S(Ht([[0.085, 0], [0.08, 0.07], [0.06, 0.1], [1e-3, 0.105]], 18), a, [0, o + 0.08, 0.04], [0.12, 0, 0])), We(e, o + 0, 0.13, Vt("drowned_eye", 10477768, 1.3), 0.03, 0.01);
  const n = U("drowned_weed", 3099184, 0.7);
  for (let p = 0; p < 7; p++) {
    const w = -1.2 + p * 0.4, x = Math.sin(w) * 0.18, v = Math.cos(w) * 0.18 + 0.04;
    e.add(ka(n, [x, o + 0.06, v], [x * 1.05, o - 0.08 - p % 3 * 0.05, v * 1.04]));
  }
  for (let p = 0; p < 5; p++) {
    const w = -0.14 + p * 0.07;
    e.add(ka(n, [w, 0.56, -0.06 - Math.abs(w) * 0.3], [w * 1.1, 0.36 - p % 2 * 0.08, -0.1]));
  }
  e.add(S(new dt(0.15, 0.014, 6, 24), U("drowned_rope", 5917236, 0.95), [0, 0.32, 0], [Math.PI / 2, 0, 0], [1, 0.88, 1]));
  const r = U("drowned_pole", 3812642, 0.9), [l, , d] = s.handR;
  e.add(at(r, [l, 0.02, d], [l, 1.18, d], 0.017, 0.013));
  const c = U("drowned_iron", 3947062, 0.5, 0.65);
  e.add(S(new dt(0.06, 9e-3, 6, 14, Math.PI * 1.2), c, [l + 0.055, 1.17, d], [0, 0, Math.PI * 0.85]));
  const u = new h.Group();
  u.position.set(l + 0.11, 1, d);
  for (const p of Qi(c, [0, 0.17, 0], [0, 0.08, 0], 0.012, 3e-3)) u.add(p);
  u.add(S(new Tt(0.055, 0.04, 6), c, [0, 0.07, 0])), u.add(S(new Z(0.05, 0.045, 0.012, 6), c, [0, -0.045, 0]));
  for (let p = 0; p < 4; p++) {
    const w = p / 4 * Math.PI * 2 + Math.PI / 4;
    u.add(at(c, [Math.cos(w) * 0.045, -0.04, Math.sin(w) * 0.045], [Math.cos(w) * 0.048, 0.05, Math.sin(w) * 0.048], 5e-3));
  }
  u.add(
    S(
      new Z(0.04, 0.038, 0.085, 10),
      ut("npc_drowned_glass", () => {
        const p = new h.MeshStandardMaterial({ color: 12568736, transparent: !0, opacity: 0.35, roughness: 0.15, depthWrite: !1 });
        return p.userData.noAo = !0, p;
      }),
      [0, 0, 0]
    )
  );
  const f = S(new q(0.022, 10, 8), Vt("drowned_flame", 14205040, 2.4), [0, -5e-3, 0], void 0, [1, 1.5, 1]);
  u.add(f), e.add(u);
  const g = $t("Drowned Lamplighter", s, [u]);
  return lo(g, f), g.add(
    S(
      new h.CircleGeometry(0.3, 20),
      ut("npc_drowned_puddle", () => {
        const p = new h.MeshStandardMaterial({ color: 1712678, transparent: !0, opacity: 0.5, roughness: 0.05, metalness: 0.2, depthWrite: !1 });
        return p.userData.noAo = !0, p;
      }),
      [0.03, 6e-3, 0.04],
      [-Math.PI / 2, 0, 0],
      [1.2, 0.85, 1]
    )
  ), g;
}
function Md() {
  const i = U("rod_robe", 3814214, 0.88), t = U("rod_skin", 12098176, 0.75), s = ae({ coat: i, skin: t, h: 0.64, w: 0.14, hem: 0.21, folds: 9 }), e = s.body, o = s.headY;
  e.add(S(new q(0.125, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), i, [0, o + 0.02, -0.02], [-0.35, 0, 0], [1, 1.1, 1.1])), e.add(S(new Tt(0.05, 0.12, 10), i, [0, o + 0.1, -0.12], [-1.1, 0, 0])), We(e, o + 5e-3, 0.08, U("rod_eye", 1118481, 0.3), 0.03, 9e-3), e.add(S(new Tt(0.05, 0.12, 10), U("rod_beard", 9210244, 0.95), [0, o - 0.08, 0.07], [Math.PI + 0.25, 0, 0]));
  const a = U("rod_leather", 4863012, 0.8);
  e.add(S(new V(0.03, 0.5, 0.02), a, [0, 0.47, 0.11], [0.2, 0, 0.62])), e.add(S(new Z(0.05, 0.045, 0.32, 12), a, [0.04, 0.56, -0.16], [0.25, 0, -0.35])), [12730636, 959977, 8141549, 6660877].forEach((p, w) => {
    const x = 0.04 + (w - 1.5) * 0.018;
    e.add(at(U("rod_wood", 5980976, 0.7), [x + 0.02, 0.66, -0.2], [x + 0.1, 0.86, -0.25], 7e-3, 6e-3)), e.add(S(new q(0.012, 8, 6), Vt(`rod_tip_${w}`, p, 0.9), [x + 0.1, 0.865, -0.25]));
  });
  const [r, l, d] = s.handR;
  e.add(at(U("rod_wood", 5980976, 0.7), [r - 0.02, l - 0.02, d - 0.02], [r + 0.05, l + 0.2, d + 0.1], 9e-3, 7e-3)), e.add(S(new q(0.018, 10, 8), Vt("rod_live", 9684477, 1.8), [r + 0.05, l + 0.21, d + 0.1]));
  const c = U("rod_iron", 4934479, 0.45, 0.75), [u, f, g] = s.handL;
  e.add(S(new dt(0.04, 0.012, 6, 14), c, [u, f + 0.05, g - 0.03], [Math.PI / 2 - 0.4, 0, 0]));
  for (const p of Qi(c, [u, f + 0.02, g - 0.03], [u - 0.02, f - 0.12, g - 0.02], 0.016, 4e-3)) e.add(p);
  return $t("Exiled Rodwright", s);
}
function xd() {
  const i = new h.Group(), t = U("ogre_skin", 7305813, 0.78), s = U("ogre_apron", 4861984, 0.82), e = U("ogre_cloth", 3947059, 0.95);
  i.add(at(e, [0.11, 0, 0], [0.12, 0.32, 0], 0.075, 0.08), at(e, [-0.11, 0, 0], [-0.12, 0.32, 0], 0.075, 0.08)), i.add(S(new V(0.13, 0.06, 0.18), U("ogre_boot", 2760986, 0.8), [0.11, 0.03, 0.03]), S(new V(0.13, 0.06, 0.18), U("ogre_boot", 2760986, 0.8), [-0.11, 0.03, 0.03])), i.add(S(new q(0.26, 20, 14), t, [0, 0.55, 0.02], void 0, [1.05, 1, 0.9])), i.add(S(new q(0.22, 18, 12), t, [0, 0.78, -0.02], void 0, [1.25, 0.8, 0.9])), i.add(S(Ht([[0.27, 0], [0.275, 0.2], [0.25, 0.42], [0.18, 0.55]], 24, -Math.PI * 0.42, Math.PI * 0.84), s, [0, 0.33, 0.03])), i.add(S(new V(0.12, 0.08, 0.02), U("ogre_soot", 2365972, 0.9), [0.06, 0.45, 0.28], [-0.15, 0, 0]));
  const o = 0.98;
  i.add(S(new q(0.12, 16, 12), t, [0, o, 0.08], void 0, [1.05, 0.95, 1])), i.add(S(new V(0.2, 0.04, 0.08), t, [0, o + 0.04, 0.16], [0.25, 0, 0])), We(i, o + 0.01, 0.19, Vt("ogre_eye", 16757575, 0.6), 0.045, 0.012);
  const a = U("ogre_tusk", 15260864, 0.45);
  i.add(S(new Tt(0.018, 0.07, 8), a, [0.045, o - 0.06, 0.18], [-0.3, 0, -0.2]), S(new Tt(0.018, 0.07, 8), a, [-0.045, o - 0.06, 0.18], [-0.3, 0, 0.2])), i.add(at(t, [0.28, 0.84, 0], [0.36, 0.6, 0.06], 0.085, 0.07), at(t, [0.36, 0.6, 0.06], [0.3, 0.5, 0.2], 0.07, 0.065)), i.add(at(t, [-0.28, 0.84, 0], [-0.36, 0.6, 0.04], 0.085, 0.07), at(t, [-0.36, 0.6, 0.04], [-0.38, 0.4, 0.1], 0.07, 0.065)), i.add(S(new q(0.07, 12, 10), t, [0.3, 0.5, 0.2]), S(new q(0.07, 12, 10), t, [-0.38, 0.38, 0.1]));
  const n = U("ogre_haft", 4863782, 0.85), r = U("ogre_steel", 5592924, 0.4, 0.8);
  i.add(at(n, [0.3, 0.42, 0.22], [0.3, 0.92, 0], 0.022, 0.02)), i.add(S(new V(0.22, 0.11, 0.11), r, [0.3, 0.96, -0.02], [0.45, 0, 0])), i.add(S(new Z(0.075, 0.08, 0.1, 14), s, [-0.37, 0.47, 0.08], [0.2, 0, -0.1]));
  const l = new h.Group();
  l.position.set(-0.42, 0, 0.32), l.add(S(new V(0.16, 0.12, 0.12), r, [0, 0.06, 0])), l.add(S(new V(0.09, 0.1, 0.07), r, [0, 0.16, 0])), l.add(S(new V(0.26, 0.07, 0.12), r, [0.02, 0.24, 0])), l.add(S(new Tt(0.05, 0.12, 10), r, [0.2, 0.24, 0], [0, 0, -Math.PI / 2])), l.add(S(new q(0.014, 6, 5), Vt("ogre_ember", 16742954, 2.2), [-0.03, 0.28, 0.02])), l.add(S(new q(0.01, 6, 5), Vt("ogre_ember", 16742954, 2.2), [0.04, 0.28, -0.02])), i.add(l);
  const d = $t("Ogre Smith", { body: i }, [l], 0.9);
  return d.userData.glow = null, d;
}
function bd() {
  const i = U("broker_coat", 2824748, 0.6), t = U("broker_skin", 10259066, 0.7), s = ae({ coat: i, skin: t, h: 0.7, w: 0.13, hem: 0.17, folds: 5 }), e = s.body, o = s.headY, a = U("broker_gold", 13214282, 0.3, 0.85);
  e.add(S(new V(0.012, 0.6, 0.012), a, [0.035, 0.36, 0.125], [0.12, 0, 0])), e.add(S(new V(0.012, 0.6, 0.012), a, [-0.035, 0.36, 0.125], [0.12, 0, 0])), e.add(S(new V(0.07, 0.22, 0.02), U("broker_vest", 7020330, 0.55), [0, 0.56, 0.125]));
  const n = U("broker_mask", 15327958, 0.25);
  e.add(S(new q(0.088, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), n, [0, o, 0.018], [Math.PI / 2 - 0.1, 0, 0], [0.98, 0.6, 1.08]));
  const r = U("broker_ink", 1708050, 0.4);
  e.add(S(new dt(0.04, 7e-3, 6, 16, Math.PI * 0.9), r, [0, o - 0.022, 0.085], [0, 0, Math.PI * 1.05], [1.2, 0.8, 1])), e.add(S(new V(0.03, 6e-3, 0.01), r, [0.033, o + 0.025, 0.088], [0, 0, -0.25]), S(new V(0.03, 6e-3, 0.01), r, [-0.033, o + 0.025, 0.088], [0, 0, 0.25]));
  const l = U("broker_hat", 1380373, 0.5);
  e.add(S(new Z(0.13, 0.13, 0.012, 22), l, [0, o + 0.08, 0])), e.add(S(new Z(0.078, 0.072, 0.17, 20), l, [0, o + 0.17, 0])), e.add(S(new Z(0.074, 0.074, 0.025, 20), a, [0, o + 0.105, 0]));
  const [d, c, u] = s.handR;
  e.add(at(U("broker_cane", 1709078, 0.35, 0.2), [d + 0.02, 0, u + 0.06], [d, c + 0.02, u], 9e-3, 0.011)), e.add(S(new q(0.026, 12, 10), a, [d, c + 0.04, u])), e.add(S(new q(0.05, 12, 10), U("broker_purse", 4864546, 0.8), [-0.15, 0.32, 0.06], void 0, [1, 1.2, 0.8])), e.add(S(new q(0.014, 8, 6), a, [-0.15, 0.38, 0.1]));
  const [f, g, p] = s.handL;
  return e.add(S(new Z(0.02, 0.02, 4e-3, 14), a, [f, g + 0.04, p + 0.02], [Math.PI / 2, 0, 0.3])), $t("Grinning Broker", s);
}
function Sd() {
  const i = U("sluice_oilskin", 4147758, 0.42), t = U("sluice_skin", 12753532, 0.75), s = ae({ coat: i, skin: t, h: 0.58, w: 0.17, hem: 0.23, folds: 5 }), e = s.body, o = s.headY;
  e.add(S(Ht([[0.1, 0], [0.098, 0.05], [0.075, 0.09], [1e-3, 0.1]], 18), i, [0, o + 0.04, -0.01], [-0.12, 0, 0])), e.add(S(Ht([[0.19, -0.035], [0.15, -0.012], [0.1, 0], [0.09, 5e-3]], 22), i, [0, o + 0.045, -0.04], [-0.28, 0, 0], [1, 1, 1.18])), We(e, o + 5e-3, 0.086, U("sluice_eye", 1118481, 0.3), 0.032, 9e-3), e.add(S(new q(0.06, 12, 8), U("sluice_beard", 7031346, 0.95), [0, o - 0.06, 0.06], void 0, [1.1, 0.8, 0.8]));
  const a = U("sluice_rubber", 2040609, 0.35);
  e.add(S(new Z(0.24, 0.235, 0.14, 24), a, [0, 0.07, 0])), e.add(S(new dt(0.175, 0.02, 6, 24), U("sluice_belt", 3811868, 0.7), [0, 0.34, 0], [Math.PI / 2, 0, 0])), e.add(S(new V(0.05, 0.04, 0.02), U("sluice_brass", 11897402, 0.35, 0.8), [0, 0.34, 0.18]));
  const n = U("sluice_iron", 4867136, 0.5, 0.7), [r, l, d] = s.handR;
  return e.add(at(n, [r, l, d], [r - 0.08, l + 0.5, d - 0.3], 0.016)), e.add(at(n, [r - 0.16, l + 0.5, d - 0.3], [r + 0, l + 0.5, d - 0.3], 0.014)), e.add(S(new V(0.05, 0.05, 0.05), n, [r + 5e-3, l - 0.03, d + 0.02])), e.add(S(new dt(0.035, 6e-3, 6, 14), n, [-0.17, 0.3, 0.08], [0, 1.2, 0])), $t("Sluice Warden", s);
}
function vd() {
  const i = U("widow_dress", 1512474, 0.7), t = U("widow_skin", 13351080, 0.7), s = ae({ coat: i, skin: t, h: 0.6, w: 0.12, hem: 0.24, folds: 11 }), e = s.body, o = s.headY, a = ut("npc_widow_veil", () => f0(new h.MeshStandardMaterial({ color: 854799, transparent: !0, opacity: 0.78, depthWrite: !1, roughness: 0.9, side: h.DoubleSide }), 11056320, 0.2));
  e.add(S(Cs([[0.16, o - 0.2], [0.12, o - 0.05], [0.1, o + 0.06], [0.04, o + 0.11]], 9, 0.012, 22), a)), e.add(S(new Z(0.06, 0.07, 0.03, 16), i, [0, o + 0.1, 0])), e.add(S(new dt(0.075, 0.012, 6, 20), U("widow_lace", 4867664, 0.95), [0, 0.6, 0.01], [Math.PI / 2, 0, 0])), e.add(S(new q(0.016, 10, 8), U("widow_cameo", 14207152, 0.4), [0, 0.55, 0.12], void 0, [1, 1.2, 0.5]));
  const n = U("widow_iron", 5985356, 0.45, 0.75);
  e.add(S(new dt(0.05, 7e-3, 6, 16), n, [-0.13, 0.32, 0.12], [0.3, 0.6, 0]));
  for (let f = 0; f < 3; f++) e.add(S(new V(0.012, 0.07, 6e-3), n, [-0.13 + (f - 1) * 0.03, 0.26, 0.15], [0, 0, (f - 1) * 0.3]));
  const [r, l, d] = s.handR;
  e.add(S(new Z(0.04, 0.035, 0.012, 14), n, [r - 0.06, l + 0.02, d + 0.04])), e.add(S(new Z(0.014, 0.016, 0.06, 10), U("widow_wax", 15261896, 0.6), [r - 0.06, l + 0.055, d + 0.04]));
  const c = S(new q(0.012, 8, 6), Vt("widow_flame", 16760944, 2.6), [r - 0.06, l + 0.1, d + 0.04], void 0, [1, 1.7, 1]);
  e.add(c);
  const u = $t("Turnkey's Widow", s, [c]);
  return lo(u, c), u;
}
function Pd() {
  const i = U("carto_coat", 4864554, 0.88), t = U("carto_skin", 13149318, 0.75), s = ae({ coat: i, skin: t, h: 0.58, w: 0.14, hem: 0.19, hunch: 0.06, folds: 7 }), e = s.body, o = s.headY;
  e.add(S(Ht([[0.1, 0], [0.095, 0.04], [0.06, 0.07], [1e-3, 0.075]], 18), U("carto_cap", 2898490, 0.9), [0, o + 0.05, 0.05], [0.15, 0, 0.1])), e.add(at(U("carto_quill", 15262416, 0.6), [0.07, o + 0.08, 0.02], [0.16, o + 0.24, -0.08], 6e-3, 0.014, 6));
  const a = U("carto_brass", 11570506, 0.35, 0.8);
  e.add(S(new dt(0.02, 4e-3, 6, 14), a, [0.03, o + 0.01, 0.14]), S(new dt(0.02, 4e-3, 6, 14), a, [-0.03, o + 0.01, 0.14])), e.add(S(new q(0.07, 12, 8), U("carto_hair", 11841188, 0.95), [0, o - 0.02, 0], void 0, [1.3, 0.55, 1.1]));
  const n = U("carto_leather", 6177064, 0.8);
  e.add(S(new V(0.24, 0.26, 0.12), n, [0, 0.5, -0.17], [0.15, 0, 0]));
  for (let g = 0; g < 3; g++) e.add(S(new Z(0.03, 0.03, 0.32, 12), U("carto_case", 3812386, 0.6), [-0.07 + g * 0.07, 0.72, -0.2], [0.2, 0, 0.12 * (g - 1)]));
  e.add(S(new V(0.03, 0.4, 0.015), n, [0.09, 0.48, 0.05], [0.1, 0, 0]), S(new V(0.03, 0.4, 0.015), n, [-0.09, 0.48, 0.05], [0.1, 0, 0]));
  const r = U("carto_paper", 14207136, 0.9, 0, { side: h.DoubleSide }), [l, d, c] = s.handR, [u, , f] = s.handL;
  return e.add(S(new h.PlaneGeometry(Math.abs(l - u) + 0.04, 0.16), r, [(l + u) / 2, d + 0.03, (c + f) / 2 + 0.03], [-0.9, 0, 0])), e.add(S(new Z(0.018, 0.018, 0.17, 10), r, [l + 0.02, d + 0.03, c + 0.03], [0.67, 0, 0])), e.add(S(new V(0.05, 4e-3, 0.04), U("carto_ink", 7027242, 0.9), [l - 0.08, d + 0.05, c + 0.05], [-0.9, 0, 0.3])), $t("Lost Cartographer", s);
}
function kd() {
  const i = U("fencer_coat", 5919824, 0.75), t = U("fencer_skin", 11049616, 0.7), s = ae({ coat: i, skin: t, h: 0.66, w: 0.13, hem: 0.18, folds: 6, raiseR: !0 }), e = s.body, o = s.headY, a = U("fencer_hair", 14209736, 0.9);
  e.add(S(new q(0.096, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), a, [0, o + 0.02, -0.02], [-0.5, 0, 0], [1.05, 1, 1.15])), e.add(at(a, [0, o + 0.02, -0.09], [0, o - 0.16, -0.13], 0.03, 0.012, 8));
  for (const c of [-0.05, 0.05]) e.add(at(a, [c, o + 0.06, 0.03], [c * 1.6, o - 0.04, 0.02], 0.016, 6e-3, 6));
  e.add(S(new V(6e-3, 0.05, 4e-3), U("fencer_scar", 7023146, 0.7), [0.046, o - 0.04, 0.077], [0, 0, 0.3])), We(e, o + 5e-3, 0.085, Vt("fencer_eye", 16752736, 0.5), 0.03, 9e-3), e.add(S(Cs([[0.16, 0.3], [0.15, 0.45], [0.13, 0.62]], 5, 0.02, 18), U("fencer_cape", 2761762, 0.85), [-0.04, 0, -0.03], [0, 0.4, 0], [0.8, 1, 0.9]));
  for (let c = 0; c < 5; c++) {
    const u = 1.6 + c * 0.35;
    e.add(S(new q(9e-3, 6, 5), Vt("fencer_ember", 16738858, 2), [-0.04 + Math.cos(u) * 0.13, 0.3, Math.sin(u) * -0.12]));
  }
  e.add(S(new Z(0.07, 0.085, 0.07, 18, 1, !0), i, [0, 0.69, 0])), e.add(S(new dt(0.14, 0.018, 6, 24), U("fencer_sash", 8003359, 0.7), [0, 0.38, 0], [Math.PI / 2 + 0.15, 0, 0]));
  const n = U("fencer_steel", 13159634, 0.22, 0.9), [r, l, d] = s.handR;
  return e.add(S(new dt(0.035, 5e-3, 6, 14, Math.PI * 1.3), n, [r, l + 0.02, d + 0.02], [0, Math.PI / 2, 0])), e.add(at(n, [r, l + 0.02, d + 0.02], [r - 0.08, l + 0.62, d + 0.28], 6e-3, 3e-3, 6)), e.add(S(new q(0.016, 8, 6), n, [r + 5e-3, l - 0.04, d - 0.01])), $t("Ashen Fencing Master", s);
}
function Id() {
  const i = U("lamp_coat", 3881562, 0.62), t = U("lamp_skin", 10519664, 0.7), s = ae({ coat: i, skin: t, h: 0.6, w: 0.135, hem: 0.18, folds: 6 }), e = s.body, o = s.headY, a = U("lamp_brass", 11569726, 0.35, 0.8);
  e.add(S(new V(0.03, 0.5, 0.012), a, [0, 0.4, 0.13], [0.1, 0, 0.6])), e.add(S(new Z(0.1, 0.09, 0.05, 18), U("lamp_collar", 2763072, 0.6), [0, o - 0.08, 0])), e.add(S(new q(0.085, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), U("lamp_cap", 2302522, 0.7), [0, o + 0.03, -0.01], [-0.25, 0, 0])), e.add(S(new Z(0.018, 0.018, 6e-3, 12), a, [0, o + 0.07, 0.075], [Math.PI / 2 - 0.3, 0, 0]));
  const [n, r, l] = s.handR, d = U("lamp_pole", 3811868, 0.6);
  e.add(at(d, [n + 0.02, 0, l + 0.02], [n - 0.03, r + 0.55, l - 0.04], 8e-3, 7e-3)), e.add(S(new Z(4e-3, 0.026, 0.05, 12), a, [n - 0.033, r + 0.58, l - 0.045]));
  const [c, u, f] = s.handL;
  return e.add(S(new V(0.07, 0.09, 0.07), U("lamp_glass", 1844528, 0.15, 0.1), [c, u - 0.07, f + 0.02])), e.add(S(new Z(0.045, 0.045, 0.012, 12), a, [c, u - 0.02, f + 0.02])), e.add(S(new Z(0.045, 0.045, 0.012, 12), a, [c, u - 0.12, f + 0.02])), e.add(S(new dt(0.022, 4e-3, 6, 12), a, [c, u, f + 0.02])), $t("Court Lamplighter", s);
}
function Cd() {
  const i = U("scribe_robe", 4867136, 0.8), t = U("scribe_skin", 9402472, 0.7), s = ae({ coat: i, skin: t, h: 0.64, w: 0.13, hem: 0.2, folds: 7 }), e = s.body, o = s.headY, a = U("scribe_ember", 16747066, 0.4, 0, { emissive: 16738842, emissiveIntensity: 1.2 });
  e.add(S(new dt(0.09, 0.03, 8, 16), U("scribe_hood", 3617327, 0.85), [0, o - 0.06, -0.03], [Math.PI / 2 + 0.3, 0, 0])), e.add(S(new Z(0.2, 0.2, 0.02, 20), U("scribe_ash", 2762018, 0.95), [0, 0.03, 0])), e.add(at(U("scribe_quill", 15261904, 0.6), [0.07, o + 0.02, -0.01], [0.11, o + 0.13, -0.05], 4e-3, 0.012, 6));
  const [n, r, l] = s.handR, [d, , c] = s.handL, u = (n + d) / 2, f = Math.max(l, c) + 0.05, g = U("scribe_cover", 3808788, 0.7), p = U("scribe_page", 14207920, 0.9);
  return e.add(S(new V(0.12, 0.012, 0.15), g, [u - 0.06, r, f], [0, 0, 0.25])), e.add(S(new V(0.12, 0.012, 0.15), g, [u + 0.06, r, f], [0, 0, -0.25])), e.add(S(new V(0.1, 0.01, 0.13), p, [u - 0.055, r + 0.012, f], [0, 0, 0.25])), e.add(S(new V(0.1, 0.01, 0.13), p, [u + 0.055, r + 0.012, f], [0, 0, -0.25])), e.add(S(new V(6e-3, 6e-3, 0.13), a, [u + 0.1, r + 0.035, f], [0, 0, -0.25])), $t("Ember Scribe", s);
}
const Td = {
  "Court Lamplighter": Id,
  "Ember Scribe": Cd,
  "Drowned Lamplighter": A0,
  "Exiled Rodwright": Md,
  "Ogre Smith": xd,
  "Grinning Broker": bd,
  "Sluice Warden": Sd,
  "Turnkey's Widow": vd,
  "Lost Cartographer": Pd,
  "Ashen Fencing Master": kd
};
function _d(i) {
  return (Td[i] ?? A0)();
}
function zd() {
  const i = new h.Group(), t = U("prisoner_rags", 7036492, 0.95), s = U("prisoner_skin", 12163710, 0.8), e = U("prisoner_iron", 4671050, 0.45, 0.75);
  i.add(at(t, [0.08, 0.04, -0.12], [0.08, 0.05, 0.08], 0.045), at(t, [-0.08, 0.04, -0.12], [-0.08, 0.05, 0.08], 0.045)), i.add(at(t, [0.08, 0.06, 0.08], [0.06, 0.24, -0.02], 0.05, 0.055), at(t, [-0.08, 0.06, 0.08], [-0.06, 0.24, -0.02], 0.05, 0.055)), i.add(S(Cs([[0.13, 0.2], [0.12, 0.3], [0.1, 0.44], [0.05, 0.48]], 6, 0.02, 18), t, [0, 0, 0.02], [0.35, 0, 0])), i.add(S(new q(0.08, 14, 10), s, [0, 0.52, 0.16], void 0, [0.92, 1.05, 0.96])), i.add(S(new q(0.08, 12, 8), U("prisoner_hair", 3024416, 0.95), [0, 0.55, 0.14], void 0, [1.05, 0.8, 1.05])), i.add(at(s, [0.1, 0.42, 0.1], [0.04, 0.27, 0.2], 0.032, 0.028), at(s, [-0.1, 0.42, 0.1], [-0.04, 0.27, 0.2], 0.032, 0.028)), i.add(S(new dt(0.034, 0.012, 6, 14), e, [0.035, 0.27, 0.2], [0, Math.PI / 2, 0]), S(new dt(0.034, 0.012, 6, 14), e, [-0.035, 0.27, 0.2], [0, Math.PI / 2, 0])), i.add(S(new Z(0.05, 0.06, 0.03, 12), e, [0, 0.015, 0.36])), i.add(S(new dt(0.04, 0.01, 6, 14), e, [0, 0.05, 0.36], [0, 0, 0]));
  for (const a of Qi(e, [0, 0.06, 0.34], [0, 0.25, 0.21], 0.018, 5e-3)) i.add(a);
  const o = $t("prisoner", { body: i }, [], 0.5);
  return o.userData.idle = !1, o;
}
function Dd() {
  const i = new h.Group(), t = U("explorer_cloth", 5991246, 0.92), s = U("explorer_leather", 7031342, 0.85), e = U("explorer_skin", 13148803, 0.8), o = U("explorer_bandage", 12143176, 0.9);
  i.add(at(t, [0.08, 0.05, 0], [0.09, 0.05, 0.3], 0.05, 0.045), at(t, [-0.08, 0.05, 0], [-0.06, 0.2, 0.16], 0.05, 0.045)), i.add(at(t, [-0.06, 0.2, 0.16], [-0.06, 0.04, 0.3], 0.045, 0.04)), i.add(S(new dt(0.052, 0.018, 6, 12), o, [0.085, 0.05, 0.16], [0, 0, Math.PI / 2])), i.add(S(Cs([[0.13, 0.04], [0.13, 0.16], [0.11, 0.32], [0.05, 0.38]], 6, 0.02, 16), s, [0, 0, -0.04], [-0.3, 0, 0])), i.add(S(new V(0.26, 0.22, 0.14), U("explorer_pack", 4864552, 0.9), [0, 0.16, -0.2], [-0.2, 0, 0])), i.add(S(new q(0.075, 14, 10), e, [0, 0.44, -0.1], void 0, [0.92, 1.05, 0.96])), i.add(S(new q(0.08, 12, 8), U("explorer_hood", 4147767, 0.95), [0, 0.47, -0.12], void 0, [1.1, 0.9, 1.1])), i.add(at(e, [0.11, 0.32, -0.02], [0.09, 0.12, 0.14], 0.03, 0.026), at(e, [-0.11, 0.32, -0.02], [-0.2, 0.08, 0.06], 0.03, 0.026));
  const a = U("explorer_lamp", 9071931, 0.5, 0.6);
  i.add(S(new Z(0.04, 0.05, 0.1, 8), a, [0.28, 0.05, 0.08])), i.add(S(new q(0.03, 8, 6), new h.MeshBasicMaterial({ color: 16761963 }), [0.28, 0.12, 0.08]));
  const n = $t("explorer", { body: i }, [], 0.5);
  return n.userData.idle = !1, n;
}
const Ia = {
  quartermaster: { coat: 5913898, sleeve: 8017460, apron: 9071172, beard: 9077880, hat: 3811870, band: 9054750, feather: 13123626, ledger: 5971738, bearded: !0, head: "hat", tool: "ledger", lamp: 16761963, glow: 1.8 },
  armorer: { coat: 3879728, sleeve: 9267794, apron: 2826523, beard: 3810328, hat: 2761762, band: 14251839, feather: 14251839, ledger: 4868688, bearded: !0, head: "bald", tool: "hammer", lamp: 16747068, glow: 2.1 },
  alchemist: { coat: 3099194, sleeve: 4154192, apron: 12170382, beard: 14210244, hat: 2504749, band: 7319164, feather: 7319164, ledger: 3099194, bearded: !1, head: "cap", tool: "flask", lamp: 10350760, glow: 1.6 },
  arcanist: { coat: 3813212, sleeve: 5325692, apron: 2761284, beard: 13618144, hat: 2761284, band: 13938794, feather: 9404374, ledger: 3813212, bearded: !0, head: "circlet", tool: "orb", lamp: 12166911, glow: 1.9 },
  curio: { coat: 7221043, sleeve: 9192e3, apron: 11568958, beard: 2760214, hat: 13214286, band: 4161414, feather: 4161414, ledger: 7221043, bearded: !0, head: "turban", tool: "idol", lamp: 16765562, glow: 1.8 },
  peddler: { coat: 7036741, sleeve: 8220754, apron: 5529663, beard: 10721926, hat: 4999733, band: 5529663, feather: 10135646, ledger: 5529663, bearded: !0, head: "hood", tool: "staff", lamp: 16761963, glow: 1.6 },
  archivist: { coat: 3360602, sleeve: 4612216, apron: 2766658, beard: 14867920, hat: 2766658, band: 13219978, feather: 15260864, ledger: 3360602, bearded: !1, head: "cap", tool: "scroll", lamp: 16769710, glow: 2 },
  lampless: { coat: 1512735, sleeve: 2038826, apron: 1052438, beard: 1512735, hat: 1183769, band: 2893888, feather: 2893888, ledger: 1052438, bearded: !1, head: "hood", tool: "none", lamp: 7301808, glow: 0.5 }
};
function Ad(i, t, s, e) {
  const o = U(`merchant_hat_${s}`, t.hat, 0.85), a = U(`merchant_band_${s}`, t.band, 0.5);
  switch (t.head) {
    case "cap":
      i.add(S(new Z(0.075, 0.1, 0.07, 18), o, [0, e + 0.085, -5e-3])), i.add(S(new dt(0.098, 0.01, 6, 22), a, [0, e + 0.055, 0], [Math.PI / 2, 0, 0]));
      break;
    case "hood":
      i.add(S(new q(0.125, 16, 12), o, [0, e + 0.03, -0.035], void 0, [1, 1.12, 0.95])), i.add(S(new dt(0.1, 0.018, 8, 22), o, [0, e + 0.01, 0.045]));
      break;
    case "circlet":
      i.add(S(new dt(0.095, 9e-3, 6, 24), U("merchant_circlet", t.band, 0.3, 0.85), [0, e + 0.05, 0], [Math.PI / 2, 0, 0])), i.add(S(new q(0.017, 10, 8), Vt("merchant_circlet_gem", t.lamp, 1.2), [0, e + 0.055, 0.095]));
      break;
    case "turban":
      for (const [n, r] of [[0.06, 0.092], [0.09, 0.08], [0.115, 0.055]]) i.add(S(new dt(r, 0.028, 8, 24), o, [0, e + n, 0], [Math.PI / 2 + 0.12, 0, 0]));
      i.add(S(new q(0.02, 10, 8), a, [0, e + 0.09, 0.105]));
      break;
    default:
      i.add(S(new dt(0.093, 0.013, 6, 22), a, [0, e + 0.045, 0], [Math.PI / 2, 0, 0]));
  }
}
function Rd(i, t, s, e, o) {
  const a = U("merchant_wood", 5914664, 0.85), n = U("merchant_steel", 9146264, 0.35, 0.8), r = U("merchant_gold", 13936188, 0.3, 0.85);
  switch (t) {
    case "hammer":
      i.add(at(a, [s, e - 0.06, o], [s, e + 0.14, o + 0.03], 0.011)), i.add(S(new V(0.11, 0.055, 0.055), n, [s, e + 0.15, o + 0.03], [0.15, 0.3, 0]));
      break;
    case "flask":
      i.add(S(new q(0.045, 14, 10), Vt("merchant_flask", 8380556, 0.7), [s, e + 0.02, o + 0.03])), i.add(S(new Z(0.014, 0.018, 0.05, 10), U("merchant_glass", 13625564, 0.2), [s, e + 0.075, o + 0.03])), i.add(S(new Z(0.017, 0.017, 0.018, 8), a, [s, e + 0.105, o + 0.03]));
      break;
    case "orb":
      i.add(S(new dt(0.04, 7e-3, 6, 20), r, [s, e + 0.015, o + 0.03], [Math.PI / 2, 0, 0])), i.add(S(new q(0.042, 16, 12), Vt("merchant_orb", 10521855, 1.1), [s, e + 0.05, o + 0.03]));
      break;
    case "idol":
      i.add(S(new V(0.05, 0.02, 0.05), a, [s, e + 0.01, o + 0.03])), i.add(S(new Z(0.014, 0.028, 0.08, 10), r, [s, e + 0.055, o + 0.03])), i.add(S(new q(0.02, 10, 8), r, [s, e + 0.11, o + 0.03]));
      break;
    case "staff":
      i.add(at(a, [s, 0.02, o + 0.02], [s, e + 0.3, o + 0.02], 0.012)), i.add(S(new q(0.05, 12, 10), U("merchant_bundle", 9071172, 0.9), [s, e + 0.26, o - 0.03], void 0, [1.1, 0.85, 1]));
      break;
    case "scroll":
      i.add(S(new V(0.12, 4e-3, 0.13), U("merchant_page", 15260864, 0.9), [s + 0.04, e + 0.03, o + 0.03], [0.5, 0, 0.05]));
      for (const l of [-0.065, 0.065]) i.add(S(new Z(0.011, 0.011, 0.15, 8), a, [s + 0.04, e + 0.033 - l * 0.48, o + 0.03 + l * 0.88], [0, 0, Math.PI / 2]));
      break;
  }
}
function Gd(i = "quartermaster") {
  const t = Ia[i] ?? Ia.quartermaster, s = U(`merchant_coat_${i}`, t.coat, 0.82), e = U("merchant_skin", 12884602, 0.75), o = ae({ coat: s, skin: e, h: 0.6, w: 0.17, hem: 0.24, folds: 7, sleeve: U(`merchant_sleeve_${i}`, t.sleeve, 0.85) }), a = o.body, n = o.headY, r = U(`merchant_apron_${i}`, t.apron, 0.7);
  a.add(S(new V(0.2, 0.34, 0.02), r, [0, 0.3, 0.2], [0.18, 0, 0])), a.add(S(new V(0.1, 0.06, 0.02), U("merchant_pocket", 7032624, 0.75), [0, 0.24, 0.225], [0.18, 0, 0])), a.add(S(new dt(0.19, 0.018, 6, 26), U("merchant_belt", 3022872, 0.6), [0, 0.44, 0], [Math.PI / 2, 0, 0], [1, 0.82, 1]));
  const l = U("merchant_gold", 13936188, 0.3, 0.85);
  a.add(S(new q(0.016, 8, 6), l, [0, 0.44, 0.17])), a.add(S(new q(0.055, 12, 10), U("merchant_purse", 4863522, 0.85), [0.18, 0.36, 0.04], void 0, [1, 1.25, 0.85]));
  const d = U(`merchant_beard_${i}`, t.beard, 0.95);
  if (t.bearded && a.add(S(new q(0.07, 12, 10), d, [0, n - 0.06, 0.05], void 0, [1.1, 1.05, 0.8])), a.add(S(new q(0.022, 8, 6), e, [0, n, 0.09])), We(a, n + 0.025, 0.08, U("merchant_eye", 1709072, 0.4), 0.032, 0.01), t.head === "hat") {
    const I = U(`merchant_hat_${i}`, t.hat, 0.8);
    a.add(S(new Z(0.17, 0.17, 0.014, 24), I, [0, n + 0.07, 0])), a.add(S(new Z(0.08, 0.095, 0.09, 20), I, [0, n + 0.12, 0])), a.add(S(new Z(0.097, 0.097, 0.02, 20), U(`merchant_band_${i}`, t.band, 0.6), [0, n + 0.09, 0])), a.add(at(U(`merchant_feather_${i}`, t.feather, 0.7), [-0.08, n + 0.1, -0.02], [-0.16, n + 0.26, -0.1], 0.016, 4e-3, 6));
  } else Ad(a, t, i, n);
  const [c, u, f] = o.handL;
  t.tool === "ledger" ? (a.add(S(new V(0.12, 0.016, 0.09), U(`merchant_ledger_${i}`, t.ledger, 0.7), [c + 0.04, u + 0.03, f + 0.03], [0.5, 0, 0.1])), a.add(S(new V(0.11, 8e-3, 0.08), U("merchant_page", 15260864, 0.9), [c + 0.04, u + 0.042, f + 0.03], [0.5, 0, 0.1]))) : Rd(a, t.tool, c, u, f);
  const [g, p, w] = o.handR, x = U("merchant_brass", 10517050, 0.4, 0.7);
  a.add(at(x, [g, p, w], [g, p - 0.08, w], 4e-3)), a.add(S(new Z(0.035, 0.04, 0.012, 10), x, [g, p - 0.08, w])), a.add(S(new Z(0.04, 0.04, 0.012, 10), x, [g, p - 0.17, w]));
  const v = S(new Z(0.03, 0.034, 0.075, 10), Vt(`merchant_lamp_${i}`, t.lamp, t.glow), [g, p - 0.125, w]), M = $t(Mr[i]?.name ?? "Dungeon Merchant", o, [v], 0.7);
  return o.body.add(v), lo(M, v), M;
}
const Ca = /* @__PURE__ */ new Map();
function Fd(i, t) {
  if (typeof document > "u") return null;
  const s = `${i}:${t ?? ""}`, e = Ca.get(s);
  if (e) return e;
  const o = document.createElement("canvas");
  o.width = 128, o.height = 64;
  const a = o.getContext("2d");
  if (!a) return null;
  a.fillStyle = t ? "#f2d27a" : "#e9dcbc", a.fillRect(0, 0, 128, 64), a.strokeStyle = "#5b3a1e", a.lineWidth = 5, a.strokeRect(3, 3, 122, 58), a.fillStyle = "#2a1a0e", a.textAlign = "center", a.textBaseline = "middle", a.font = "bold 34px sans-serif", t ? (a.fillText(`${i}g`, 64, 40), a.font = "bold 18px sans-serif", a.fillStyle = "#8a2a1e", a.fillText(`${t}g`, 64, 15), a.fillRect(40, 14, 48, 3)) : a.fillText(`${i}g`, 64, 34);
  const n = new h.CanvasTexture(o);
  return n.colorSpace = h.SRGBColorSpace, Ca.set(s, n), n;
}
function ji(i) {
  const t = { "Old Brigid": [5200710, 13223099], Tallow: [7031348, 3811870], "Brother Corin": [5919048, 8018488], Mirella: [4867683, 2103322] }[i] ?? [5919048, 3811870], s = U(`camper_cloak_${t[0]}`, t[0], 0.92), e = U("camper_skin", 12424308, 0.78), o = ae({ coat: s, skin: e, h: 0.55, w: 0.14, hem: 0.21, folds: 9, hunch: 0.05 }), a = o.body, n = o.headY;
  a.add(S(new q(0.096, 14, 10), U(`camper_hair_${t[1]}`, t[1], 0.95), [0, n + 0.025, 0.025], void 0, [1.02, 0.92, 0.95])), a.add(S(new dt(0.1, 0.035, 8, 20), s, [0, n - 0.1, 0.01], [Math.PI / 2.3, 0, 0], [1.15, 1, 1])), a.add(S(new Z(0.075, 0.075, 0.32, 12), U("camper_roll", 8219212, 0.95), [0, 0.44, -0.16], [0, 0, Math.PI / 2]));
  for (const r of [-0.09, 0.09]) a.add(S(new dt(0.077, 0.01, 6, 16), U("camper_strap", 3351834, 0.8), [r, 0.44, -0.16], [0, Math.PI / 2, 0]));
  return We(a, n + 0.012, 0.135, U("camper_eye", 1709330, 0.4)), $t(`camper ${i}`, o);
}
const ie = 0.34, R0 = [8006186, 2771562, 3824170, 6965786];
function Ld(i, t, s = 0, e = !1) {
  const o = s % R0.length, a = i === void 0, n = p0(`stall:${e ? "show" : o}:${a}`, () => Bd(o, e, a)), r = a ? null : Fd(i, t);
  if (r) {
    const l = new h.Mesh(new h.PlaneGeometry(0.34, 0.17), new h.MeshBasicMaterial({ map: r }));
    l.position.set(0.14, ie + 0.09, 0.2), l.rotation.x = -0.5, n.add(l);
  }
  return n;
}
function Bd(i, t, s) {
  const e = new h.Group();
  e.name = "shop:stall";
  const o = U("stall_wood", 7031342, 0.88), a = U("stall_wood_dark", 4862496, 0.9), n = t ? U("stall_cloth_show", 3809098, 0.8) : U(`stall_cloth_${i}`, R0[i], 0.95);
  if (t) {
    const r = U("stall_gilt", 13936970, 0.35);
    e.add(S(new V(0.56, 0.01, 0.56), r, [0, ie + 1e-3, 0]), S(new V(0.52, 0.02, 0.016), r, [0, ie - 0.115, 0.258]));
  }
  e.add(S(new V(0.7, 0.05, 0.56), o, [0, ie - 0.025, 0]));
  for (const r of [-1, 1]) for (const l of [-1, 1]) e.add(S(new V(0.05, ie - 0.05, 0.05), a, [r * 0.3, (ie - 0.05) / 2, l * 0.22]));
  return e.add(S(new V(0.62, 0.02, 0.05), a, [0, 0.1, 0.22]), S(new V(0.62, 0.02, 0.05), a, [0, 0.1, -0.22])), e.add(S(new V(0.5, 0.012, 0.5), n, [0, ie + 4e-3, 0], void 0, s ? [0.85, 1, 0.7] : void 0)), e.add(S(new V(0.5, 0.12, 0.012), n, [0, ie - 0.06, 0.255])), s || e.add(S(new V(0.02, 0.1, 0.015), a, [0.14, ie + 0.04, 0.17], [-0.5, 0, 0])), e;
}
function Ed(i, t) {
  const s = new h.Group();
  s.name = "shop:rug";
  const e = U("shop_rug", 5907490, 0.98), o = U("shop_rug_trim", 11569722, 0.9);
  return s.add(S(new V(i, 0.012, t), e, [0, 8e-3, 0])), s.add(S(new V(i - 0.2, 0.014, t - 0.2), o, [0, 9e-3, 0])), s.add(S(new V(i - 0.3, 0.016, t - 0.3), e, [0, 0.01, 0])), s;
}
const Fe = -1;
class Ft extends h.InstancedMesh {
  constructor(s, e, o) {
    super(s, e, o);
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
    for (let w = 0; w < 16; w++) if (this.lastVp[w] !== o[w]) {
      n = !1;
      break;
    }
    if (n && this.lastMatrixVersion === this.logicalMatrix.version && this.lastColorVersion === a && (!this.logicalColor || this.packedColor)) return;
    this.lastVp.set(o), this.lastMatrixVersion = this.logicalMatrix.version, this.lastColorVersion = a;
    const r = this.logicalMatrix.array, l = this.packedMatrix.array, d = this.logicalColor ? this.logicalColor.array : null;
    d && (!this.packedColor || this.packedColor.array.length !== d.length) && (this.packedColor = new h.InstancedBufferAttribute(new Float32Array(d.length), 3), this.packedColor.setUsage(h.DynamicDrawUsage));
    const c = this.packedColor ? this.packedColor.array : null, u = Math.abs(o[0]) + Math.abs(o[4]) + Math.abs(o[8]), f = Math.abs(o[1]) + Math.abs(o[5]) + Math.abs(o[9]), g = Math.abs(o[3]) + Math.abs(o[7]) + Math.abs(o[11]);
    let p = 0;
    for (let w = 0; w < this.capacity; w++) {
      const x = w * 16, v = r[x + 13];
      if (v < -5) continue;
      const M = r[x] * r[x] + r[x + 1] * r[x + 1] + r[x + 2] * r[x + 2];
      if (M < 1e-4) continue;
      const I = r[x + 4] * r[x + 4] + r[x + 5] * r[x + 5] + r[x + 6] * r[x + 6];
      if (I < 1e-4) continue;
      const E = r[x + 8] * r[x + 8] + r[x + 9] * r[x + 9] + r[x + 10] * r[x + 10];
      if (E < 1e-4) continue;
      const W = r[x + 12], y = r[x + 14], C = this.radius * Math.sqrt(Math.max(M, I, E)), k = o[0] * W + o[4] * v + o[8] * y + o[12], z = o[1] * W + o[5] * v + o[9] * y + o[13], R = o[3] * W + o[7] * v + o[11] * y + o[15] + C * g;
      if (R <= 0) continue;
      const j = R * (1 + e), O = C * u, H = C * f;
      if (k - O > j || k + O < -j || z - H > j || z + H < -j) continue;
      const K = p * 16;
      for (let X = 0; X < 16; X++) l[K + X] = r[x + X];
      d && c && (c[p * 3] = d[w * 3], c[p * 3 + 1] = d[w * 3 + 1], c[p * 3 + 2] = d[w * 3 + 2]), p++;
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
    const s = this.instanceColor;
    return this.instanceMatrix = this.packedMatrix, this.instanceColor = this.packedColor ?? s, super.dispose(), this.instanceMatrix = this.logicalMatrix, this.instanceColor = s, this;
  }
}
const Di = new h.Matrix4();
function Ta(i) {
  i.instanceMatrix.needsUpdate = !0, i.boundingSphere = null, i.boundingBox = null;
}
function _a(i, t, s) {
  t.updateMatrixWorld(), Di.multiplyMatrices(t.projectionMatrix, t.matrixWorldInverse), i.updateMatrixWorld(), Da(i.matrixWorld) || Di.multiply(i.matrixWorld);
  const e = [];
  for (const o of i.children)
    !(o instanceof Ft) || !o.visible || Da(o.matrix) && (o.pack(Di, s), o.begin(), e.push(o));
  return e;
}
function za(i) {
  for (const t of i) t.end();
}
function Da(i) {
  const t = i.elements;
  return t[0] === 1 && t[5] === 1 && t[10] === 1 && t[15] === 1 && t[1] === 0 && t[2] === 0 && t[3] === 0 && t[4] === 0 && t[6] === 0 && t[7] === 0 && t[8] === 0 && t[9] === 0 && t[11] === 0 && t[12] === 0 && t[13] === 0 && t[14] === 0;
}
const Aa = {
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
let ks = null;
function Od() {
  if (ks) return ks;
  try {
    return Wd();
  } catch {
    return null;
  }
}
function Wd() {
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
      const l = a[r], d = a[r + 1], c = s + Math.cos(l) * n, u = e + Math.sin(l) * n, f = s + Math.cos(d) * n, g = e + Math.sin(d) * n, p = s + Math.cos((l + d) / 2) * n * 0.9, w = e + Math.sin((l + d) / 2) * n * 0.9;
      t.moveTo(c, u), t.quadraticCurveTo(p, w, f, g);
    }
    t.stroke();
  }
  return ks = new h.CanvasTexture(i), ks.colorSpace = h.SRGBColorSpace, ks;
}
function Vd() {
  const i = document.createElement("canvas");
  i.width = 8, i.height = 64;
  const t = i.getContext("2d");
  if (!t) return null;
  const s = t.createLinearGradient(0, 0, 0, 64);
  return s.addColorStop(0, "#fff"), s.addColorStop(0.55, "#999"), s.addColorStop(1, "#000"), t.fillStyle = s, t.fillRect(0, 0, 8, 64), new h.CanvasTexture(i);
}
function $d() {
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
  ), s = Nd(i, t);
  return i.dispose(), t.dispose(), s;
}
function Nd(i, t) {
  const s = i.index ? i.toNonIndexed() : i, e = t.index ? t.toNonIndexed() : t, o = new h.BufferGeometry();
  for (const a of ["position", "normal", "uv"]) {
    const n = s.getAttribute(a), r = e.getAttribute(a), l = new Float32Array(n.array.length + r.array.length);
    l.set(n.array, 0), l.set(r.array, n.array.length), o.setAttribute(a, new h.BufferAttribute(l, n.itemSize));
  }
  return s !== i && s.dispose(), e !== t && e.dispose(), o;
}
const $s = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0]
];
function Ud(i, t) {
  const s = Aa[i.region] ?? Aa.sewers, e = i.width, o = i.height, a = i.depth, n = /* @__PURE__ */ new Map();
  t.forEach((k, z) => n.set(k.y * e + k.x, z));
  const r = (k, z) => k < 0 || z < 0 || k >= e || z >= o ? null : i.tiles[z * e + k].type, l = (k, z) => {
    const R = r(k, z);
    return R === B.Wall || R === B.DoorSecret;
  }, d = (k, z) => {
    for (let R = -2; R <= 2; R++) for (let j = -2; j <= 2; j++) if (r(k + j, z + R) === B.Water) return !0;
    return !1;
  }, c = new h.Object3D(), u = () => (c.updateMatrix(), c.matrix.clone()), f = new h.Color(s.stoneHex), g = (k, z, R, j, O = 0.22) => k.clone().multiplyScalar(1 - O / 2 + Et(z, R, a, j) * O), p = [], w = [], x = [], v = [], M = [], I = [], E = [], W = [];
  for (let k = 0; k < o; k++)
    for (let z = 0; z < e; z++) {
      const R = i.tiles[k * e + z].type;
      if (R !== B.Floor && R !== B.Grass) continue;
      const j = k * e + z, O = d(z, k);
      for (let H = 0; H < 4; H++) {
        const [K, X] = $s[H];
        if (!l(z + K, k + X)) continue;
        const D = n.get((k + X) * e + (z + K));
        if (D === void 0) continue;
        const m = t[D], G = Math.atan2(K, X), _ = z + K * 0.5, P = k + X * 0.5, A = (L) => [-X * L, K * L], F = (L) => Et(z, k, a, H * 31 + L);
        if (F(1) < s.rubble * (m.h < 1 ? 3 : 1)) {
          const L = 3 + Math.floor(F(2) * 4);
          for (let T = 0; T < L; T++) {
            const [$, Y] = A((F(10 + T) - 0.5) * 0.8), J = 0.08 + F(20 + T) * 0.22, pt = 0.45 + F(30 + T) * 0.75 * (T === 0 ? 1.4 : 1);
            c.position.set(_ + $ - K * J, 0.035 * pt, P + Y - X * J), c.rotation.set(F(40 + T) * 3, F(50 + T) * 6.28, F(60 + T) * 3), c.scale.set(pt, pt * (0.55 + F(70 + T) * 0.4), pt * (0.8 + F(80 + T) * 0.4)), p.push({ idx: j, m: u(), col: g(f, z + T, k, 90 + H) });
          }
        }
        if (F(3) < s.bones)
          for (let L = 0; L < 3; L++) {
            const [T, $] = A((F(110 + L) - 0.5) * 0.7), Y = 0.12 + F(120 + L) * 0.25;
            c.position.set(_ + T - K * Y, 0.018, P + $ - X * Y), c.rotation.set(Math.PI / 2, 0, F(130 + L) * 6.28);
            const J = 0.7 + F(140 + L) * 0.5;
            c.scale.set(J, J, J), W.push({ idx: j, m: u(), col: g(new h.Color(13616814), z, k + L, 150) });
          }
        if (F(4) < s.moss * (O ? 2.2 : 1)) {
          const [L, T] = A((F(160) - 0.5) * 0.5);
          c.position.set(_ + L - K * 0.015, 0.05, P + T - X * 0.015), c.rotation.set(0, G, 0);
          const $ = 0.8 + F(161) * 0.6;
          c.scale.set(0.42 * $, 0.2 * $ * (0.7 + F(162) * 0.8), 0.07), w.push({ idx: j, m: u(), cut: [D], col: g(new h.Color(s.mossHex), z, k, 163, 0.35) }), c.position.set(_ + L - K * 0.1, 8e-3, P + T - X * 0.1), c.scale.set(0.3 * $, 0.03, 0.14 * $), w.push({ idx: j, m: u(), col: g(new h.Color(s.mossHex), z, k, 164, 0.35) });
        }
        if (F(5) < s.damp * (O ? 2.5 : 1)) {
          const [L, T] = A((F(170) - 0.5) * 0.6), $ = 0.45 + F(171) * 0.5;
          c.position.set(_ + L - K * 0.012, m.h - $ / 2 - 0.02, P + T - X * 0.012), c.rotation.set(0, G + Math.PI, 0), c.scale.set(0.12 + F(172) * 0.18, $, 1), x.push({ idx: j, m: u(), cut: [D] });
        }
        if (F(6) < s.roots) {
          const L = 1 + Math.floor(F(180) * 3);
          for (let T = 0; T < L; T++) {
            const [$, Y] = A((F(181 + T) - 0.5) * 0.7);
            c.position.set(_ + $ - K * 0.03, m.h - 0.02 - F(185 + T) * 0.15, P + Y - X * 0.03), c.rotation.set(0, G + Math.PI + (F(188 + T) - 0.5) * 0.5, 0);
            const J = 0.7 + F(190 + T) * 0.6;
            c.scale.set(F(193 + T) < 0.5 ? -J : J, J, J), M.push({ idx: j, m: u(), cut: [D], col: g(new h.Color(s.rootHex), z + T, k, 196, 0.3) });
          }
        }
        if (F(7) < s.shackle) {
          const [L, T] = A((F(200) - 0.5) * 0.5);
          for (let $ = 0; $ < 2; $++)
            c.position.set(_ + L + ($ ? -X * 0.16 : 0) - K * 0.03, 0.55 - $ * 0.04, P + T + ($ ? K * 0.16 : 0) - X * 0.03), c.rotation.set(0.25, G, 0), c.scale.set(1, 1, 1), E.push({ idx: j, m: u(), cut: [D] });
        }
      }
      if (s.puddle > 0 && Et(z, k, a, 300) < s.puddle * (d(z, k) ? 3 : 1)) {
        c.position.set(z + (Et(z, k, a, 301) - 0.5) * 0.5, 4e-3, k + (Et(z, k, a, 302) - 0.5) * 0.5), c.rotation.set(-Math.PI / 2, 0, Et(z, k, a, 303) * 6.28);
        const H = 0.18 + Et(z, k, a, 304) * 0.22;
        c.scale.set(H, H * (0.55 + Et(z, k, a, 305) * 0.4), 1), v.push({ idx: j, m: u() });
      }
      for (let H = 0; H < 4; H++) {
        const [K, X] = $s[H], [D, m] = $s[(H + 1) % 4];
        if (!l(z + K, k + X) || !l(z + D, k + m) || Et(z, k, a, 400 + H) >= s.web) continue;
        const G = n.get((k + X) * e + (z + K)), _ = n.get((k + m) * e + (z + D));
        if (G === void 0 || _ === void 0) continue;
        const P = Math.min(t[G].h, t[_].h) - 0.04, A = z + (K + D) * 0.5, F = k + (X + m) * 0.5;
        c.position.set(A - (K + D) * 0.01, P, F - (X + m) * 0.01), c.rotation.set(0, 0, 0);
        const L = -(K + D), T = -(X + m);
        c.rotation.y = L > 0 && T > 0 ? 0 : L < 0 && T > 0 ? -Math.PI / 2 : L < 0 && T < 0 ? Math.PI : Math.PI / 2;
        const $ = 0.6 + Et(z, k, a, 410 + H) * 0.55;
        c.scale.set($, $, $), I.push({ idx: j, m: u(), cut: [G, _] });
      }
    }
  s.moss > 0 && t.forEach((k, z) => {
    if (Et(k.x, k.y, a, 500) >= s.moss * 0.5) return;
    let R = -1;
    for (const [O, H] of $s) {
      const K = r(k.x + O, k.y + H);
      if (K !== null && K !== B.Wall && K !== B.DoorSecret && K !== B.Void) {
        R = (k.y + H) * e + (k.x + O);
        break;
      }
    }
    if (R < 0) return;
    c.position.set(k.x + (Et(k.x, k.y, a, 501) - 0.5) * 0.6, k.h + 0.072, k.y + (Et(k.x, k.y, a, 502) - 0.5) * 0.6), c.rotation.set(0, Et(k.x, k.y, a, 503) * 6.28, 0);
    const j = 0.8 + Et(k.x, k.y, a, 504) * 0.9;
    c.scale.set(0.36 * j, 0.035, 0.26 * j), w.push({ idx: R, m: u(), cut: [z], col: g(new h.Color(s.mossHex), k.x, k.y, 505, 0.35) });
  });
  const y = [], C = (k, z, R, j = !1) => {
    if (R.length === 0) {
      k.dispose();
      const K = z.alphaMap;
      K?.userData.ownedByMaterial && K.dispose(), z.dispose();
      return;
    }
    const O = new Ft(k, z, R.length);
    O.castShadow = j, O.receiveShadow = !0, O.instanceMatrix.setUsage(h.DynamicDrawUsage);
    const H = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0);
    R.forEach((K, X) => {
      O.setMatrixAt(X, H), K.col && O.setColorAt(X, K.col);
    }), y.push({ inst: O, items: R });
  };
  C(new h.DodecahedronGeometry(0.095, 0), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.92, metalness: 0.02 }), p, !1), C(new h.CapsuleGeometry(0.012, 0.11, 2, 5), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.8 }), W), C(new h.SphereGeometry(0.5, 10, 6), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.97, metalness: 0 }), w);
  {
    const k = new h.PlaneGeometry(1, 1);
    C(
      k,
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
            const z = Vd();
            return z && (z.userData.ownedByMaterial = !0), z;
          } catch {
            return null;
          }
        })()
      }),
      x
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
    v
  ), C($d(), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.9 }), M, !1);
  {
    const k = new h.BufferGeometry();
    k.setAttribute("position", new h.BufferAttribute(new Float32Array([0.5, 0, 0, 0, 0, 0.5, 0, -0.5, 0]), 3)), k.setAttribute("uv", new h.BufferAttribute(new Float32Array([1, 0.5, 0.5, 1, 0, 0]), 2)), k.computeVertexNormals();
    const z = Od();
    C(
      k,
      new h.MeshStandardMaterial({
        color: 14080476,
        map: z,
        transparent: !0,
        opacity: z ? 0.55 : 0.12,
        side: h.DoubleSide,
        // a flat sheet has no back half to sort behind its front: two passes would only rebuild the program twice a frame
        forceSinglePass: !0,
        depthWrite: !1,
        roughness: 1
      }),
      I
    );
  }
  return C(new h.TorusGeometry(0.05, 0.011, 6, 14), new h.MeshStandardMaterial({ color: 4865590, roughness: 0.55, metalness: 0.7 }), E), y;
}
const es = (i, t, s = 0.9, e = 0) => ut(`station_${i}`, () => new h.MeshStandardMaterial({ color: t, roughness: s, metalness: e })), fe = (i, t, s = 1) => ut(`station_lit_${i}`, () => new h.MeshBasicMaterial({ color: t, transparent: s < 1, opacity: s, depthWrite: s >= 1 })), Ie = () => es("wood", 6045993, 0.86), Ns = () => es("steel", 6119783, 0.42, 0.7), Le = () => es("iron", 3750720, 0.55, 0.6), ho = () => es("stone", 7037786, 0.94), Ze = () => es("soot", 1446415, 1), Us = () => es("copper", 11035450, 0.35, 0.75);
function oi(i, t, s) {
  jt(i);
  const e = new h.Group();
  return e.name = s, e.add(m0(t), i), Qt(e);
}
function Hd(i, t) {
  const s = new h.Group();
  if (i === "anvil") {
    s.add(S(new Z(0.24, 0.28, 0.3, 14), Ie(), [0, 0.15, 0]));
    for (const o of [0.07, 0.24]) s.add(S(new dt(0.262 - o * 0.06, 0.014, 6, 24), Le(), [0, o, 0], [Math.PI / 2, 0, 0]));
    return s.add(S(new V(0.3, 0.07, 0.2), Ns(), [0, 0.335, 0])), s.add(S(new V(0.16, 0.12, 0.12), Ns(), [0, 0.42, 0])), s.add(S(new V(0.42, 0.11, 0.19), Ns(), [-0.02, 0.53, 0])), s.add(S(new Tt(0.075, 0.24, 14), Ns(), [0.3, 0.545, 0], [0, 0, -Math.PI / 2])), t ? (s.add(S(new V(0.012, 0.012, 0.17), Ze(), [-0.06, 0.586, 0], [0, 0.5, 0])), s.add(at(Ie(), [0.2, 0.03, 0.3], [0.42, 0.03, 0.16], 0.016), S(new V(0.07, 0.07, 0.13), Le(), [0.2, 0.04, 0.3], [0, -0.6, 0]))) : (s.add(at(Ie(), [-0.18, 0.61, 0.09], [0.1, 0.61, -0.05], 0.015), S(new V(0.07, 0.07, 0.13), Le(), [0.09, 0.625, -0.045], [0, 0.46, 0])), s.add(S(new V(0.09, 8e-3, 0.05), fe("hot", 16747060), [-0.12, 0.589, -0.04]))), oi(s, 0.8, "station:anvil");
  }
  if (i === "brazier") {
    for (let o = 0; o < 3; o++) {
      const a = o / 3 * Math.PI * 2 + 0.5, n = Math.cos(a), r = Math.sin(a);
      s.add(at(Le(), [n * 0.29, 0.02, r * 0.29], [n * 0.15, 0.4, r * 0.15], 0.026, 0.02), S(new q(0.036, 8, 6), Le(), [n * 0.29, 0.03, r * 0.29]));
    }
    s.add(S(new dt(0.2, 0.012, 6, 24), Le(), [0, 0.2, 0], [Math.PI / 2, 0, 0])), s.add(S(Ht([[0.03, 0.38], [0.16, 0.41], [0.26, 0.5], [0.29, 0.58], [0.26, 0.58], [0.22, 0.52], [0, 0.49]], 24), Us()));
    for (let o = 0; o < 8; o++) {
      const a = o / 8 * Math.PI * 2;
      s.add(S(new V(0.035, 0.05, 0.012), t ? Ze() : fe("rune", 12033023), [Math.sin(a) * 0.277, 0.53, Math.cos(a) * 0.277], [0.35, a, 0]));
    }
    for (let o = 0; o < 7; o++) {
      const a = o * 0.9;
      s.add(S(new q(0.055, 8, 6), t ? Ze() : o % 2 ? fe("coal", 9268223) : Le(), [Math.cos(a) * 0.12 * (o ? 1 : 0), 0.54, Math.sin(a) * 0.12 * (o ? 1 : 0)], [o, o, 0], [1, 0.7, 1.1]));
    }
    return oi(s, 0.75, "station:brazier");
  }
  s.add(S(new V(0.82, 0.05, 0.44), Ie(), [0, 0.4, 0]));
  for (const o of [-0.35, 0.35]) for (const a of [-0.16, 0.16]) s.add(S(new V(0.055, 0.38, 0.055), Ie(), [o, 0.19, a]));
  s.add(S(new V(0.7, 0.03, 0.05), Ie(), [0, 0.12, 0])), s.add(S(new Z(0.13, 0.15, 0.06, 16), ho(), [-0.2, 0.455, 0])), s.add(S(Ht([[0.06, 0], [0.13, 0.04], [0.145, 0.11], [0.1, 0.19], [0.04, 0.24], [0.035, 0.32], [0.05, 0.34], [0, 0.36]], 20), Us(), [-0.2, 0.485, 0])), s.add(at(Us(), [-0.19, 0.8, 0], [0.1, 0.74, 0], 0.022, 0.016), at(Us(), [0.1, 0.74, 0], [0.2, 0.6, 0], 0.016, 0.012));
  const e = fe("glass", 12572892, 0.38);
  if (s.add(S(new q(0.075, 14, 10), e, [0.21, 0.5, 0]), S(new Z(0.024, 0.03, 0.07, 12), e, [0.21, 0.58, 0])), t) s.add(S(new V(0.1, 6e-3, 0.12), Ze(), [0.02, 0.43, 0.1], [0, 0.4, 0]));
  else {
    s.add(S(new q(0.06, 12, 8), fe("elixir", 5887648), [0.21, 0.485, 0], void 0, [1, 0.72, 1]));
    for (const [o, a] of [[0.05, 13916762], [0.34, 5935060]])
      s.add(S(new Z(0.03, 0.034, 0.08, 10), fe(`vial_${a}`, a), [o, 0.465, 0.14]), S(new Z(0.014, 0.014, 0.03, 8), Ie(), [o, 0.52, 0.14]));
    s.add(S(new Tt(0.03, 0.05, 8), fe("burner", 16752700), [-0.2, 0.45, 0.12]));
  }
  return oi(s, 0.95, "station:distillation");
}
function jd() {
  const i = new h.Group();
  for (let t = 0; t < 9; t++) {
    const s = t / 9 * Math.PI * 2;
    i.add(S(new q(0.07, 8, 6), ho(), [Math.cos(s) * 0.28, 0.035, Math.sin(s) * 0.28], [0, t * 1.7, 0], [1.15, 0.75, 0.9]));
  }
  i.add(S(new Z(0.22, 0.22, 0.012, 18), Ze(), [0, 0.012, 0]));
  for (let t = 0; t < 4; t++) {
    const s = t / 4 * Math.PI * 2 + 0.4;
    i.add(at(Ie(), [Math.cos(s) * 0.22, 0.03, Math.sin(s) * 0.22], [-Math.cos(s) * 0.03, 0.17, -Math.sin(s) * 0.03], 0.034, 0.026));
  }
  for (let t = 0; t < 5; t++) i.add(S(new q(0.028, 7, 5), fe("ember", 16742954), [Math.cos(t * 1.3) * 0.09, 0.035, Math.sin(t * 1.3) * 0.09]));
  return oi(i, 0.8, "campfire");
}
function Xd(i) {
  const t = new h.Group(), s = fe("flame_out", 16747052, 0.55), e = fe("flame_in", 16769696);
  for (const [o, a, n] of [[0, 0, 1], [0.07, 0.04, 0.66], [-0.06, 0.05, 0.58]])
    t.add(S(new Tt(0.09 * n, 0.36 * n, 10), s, [o, 0.08 + 0.18 * n, a])), t.add(S(new Tt(0.045 * n, 0.22 * n, 8), e, [o, 0.08 + 0.11 * n, a]));
  return jt(t), t.userData.flicker = i, t;
}
function Yd(i) {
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
        const [l, d] = a[r - 1], [c, u] = a[r], f = Math.hypot(c - l, u - d);
        o.add(S(new V((n ? 0.016 : 0.03) * (1 - r * 0.09), f + 0.012, 0.014), Ze(), [(l + c) / 2, (d + u) / 2, 0.012], [0, 0, -Math.atan2(c - l, u - d)]));
      }
    });
    for (const [a, n, r] of [[-0.16, 0.1, 1], [0.05, 0.14, 0.7], [0.2, 0.08, 0.85], [-0.02, 0.07, 0.5]]) o.add(S(new V(0.07 * r, 0.045 * r, 0.06 * r), ho(), [a, 0.02 * r, n], [0, a * 9, 0]));
    jt(o), o.rotation.y = Math.atan2(e.dx, e.dz), o.position.set(e.dx * 0.5, 0, e.dz * 0.5), t.add(o);
  }
  return Qt(t);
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
function Kd(i, t, s, e) {
  const o = new h.Group();
  switch (i) {
    case "wax_seam":
      o.add(S(new V(0.05, 1, 0.03), et.wax(), [-0.26, 0.5, 0.02]), S(new V(0.05, 1, 0.03), et.wax(), [0.26, 0.5, 0.02]), S(new V(0.56, 0.05, 0.03), et.wax(), [0, 1, 0.02]));
      for (const [n, r, l] of [[-0.26, 0.3, 1], [0.27, 0.62, 0.8], [0.25, 0.14, 1.2]]) o.add(S(new q(0.045 * l, 10, 8), et.wax(), [n, r, 0.035], void 0, [0.8, t ? 2.2 : 1.4, 0.6]));
      break;
    case "fevered_door":
      o.add(S(new V(0.62, 1.02, 0.05), zt("hot_iron", t ? 4864566 : 6172450, 0.6, 0.5), [0, 0.51, 0.02]));
      for (const n of [0.2, 0.52, 0.84]) o.add(S(new V(0.64, 0.05, 0.03), et.iron(), [0, n, 0.055]));
      break;
    case "dead_contact":
      for (const n of [-0.14, 0.14]) {
        o.add(S(new V(0.2, 0.42, 0.03), et.copper(), [n, 0.62, 0.02]));
        for (const r of [0.46, 0.78]) o.add(S(new q(0.018, 8, 6), et.brass(), [n, r, 0.045]));
      }
      break;
    case "blind_glass":
      o.add(S(new V(0.5, 1, 0.02), et.glass(), [0, 0.52, 0.02]));
      for (const n of [-0.27, 0.27]) o.add(S(new V(0.04, 1.04, 0.05), et.stone(), [n, 0.52, 0.025]));
      break;
    case "night_door":
      o.add(S(new V(0.6, 1, 0.012), zt("unlit", 2894384, 1), [0, 0.5, 0.012]));
      break;
    case "hollow_wall":
      for (const [n, r, l, d] of [[-0.08, 0.6, 0.5, 0.42], [0.1, 0.42, -0.7, 0.3], [0.05, 0.8, 0.2, 0.26]]) o.add(S(new V(0.018, d, 0.012), et.dark(), [n, r, 0.012], [0, 0, l]));
      o.add(S(new Tt(0.13, 0.05, 10), zt("dust", 7827562, 1), [0.04, 0.025, 0.12]));
      break;
  }
  o.rotation.y = Math.atan2(s, e), o.position.set(s * 0.5, 0, e * 0.5);
  const a = new h.Group();
  return a.add(o), Qt(a);
}
function Ai(i, t, s, e, o) {
  i.add(S(new Tt(e * 0.27, e * 0.8, 14), o, [t, e * 0.4, s]), S(new q(e * 0.13, 14, 10), o, [t, e * 0.86, s - 0.02], void 0, [1, 1.1, 1]), S(new q(e * 0.09, 12, 8), et.pale(), [t, e * 0.86, s + e * 0.06], void 0, [0.85, 1.1, 0.7]));
}
function qd(i, t) {
  const s = new h.Group();
  switch (i) {
    case "chained_man":
      s.add(ji("Brother Corin"));
      for (let e = 0; e < 6; e++) s.add(S(new dt(0.035, 0.01, 6, 12), et.iron(), [0.2 + e * 0.05, 0.025, 0.12 + Math.sin(e) * 0.04], [Math.PI / 2, 0, e % 2 ? 0.8 : -0.4]));
      break;
    case "freed_man":
      s.add(ji("Brother Corin"));
      break;
    case "cold_camp":
      s.add(S(new Z(0.26, 0.3, 0.06, 14), et.stone(), [0, 0.03, 0]));
      for (let e = 0; e < 4; e++) s.add(S(new Z(0.03, 0.035, 0.42, 8), t ? et.dark() : et.wood(), [0, 0.12, 0], [Math.PI / 2.6, e * Math.PI / 2, 0]));
      break;
    case "procession":
      for (const [e, o, a] of [[-0.24, -0.2, 0.95], [0.24, -0.16, 1], [-0.22, 0.26, 0.9]]) Ai(s, e, o, a, zt("shroud", 8357014, 0.95));
      break;
    case "counting_engine":
      s.add(S(new V(0.62, 0.7, 0.44), et.wood(), [0, 0.35, 0]), S(new Z(0.15, 0.15, 0.5, 18), et.brass(), [0, 0.8, 0.04], [0, 0, Math.PI / 2]), S(new Tt(0.13, 0.16, 14), et.brass(), [-0.18, 1.02, -0.06], [Math.PI, 0, 0])), s.add(S(new V(0.22, 0.09, 0.02), t ? et.dark() : et.paper(), [0, 0.8, 0.19]), S(new dt(0.1, 0.014, 8, 20), et.iron(), [0.37, 0.5, 0], [0, Math.PI / 2, 0]), S(new Z(0.014, 0.014, 0.12, 8), et.iron(), [0.42, 0.6, 0], [0, 0, Math.PI / 2]));
      break;
    case "unpaid_table":
      s.add(S(new V(0.92, 0.05, 0.56), et.wood(), [0, 0.46, 0]));
      for (const e of [-0.4, 0.4]) for (const o of [-0.22, 0.22]) s.add(S(new V(0.05, 0.44, 0.05), et.wood(), [e, 0.22, o]));
      if (!t) for (let e = 0; e < 7; e++) s.add(S(new Tt(0.06, 0.06, 10), et.gold(), [-0.36 + e * 0.12, 0.515, e % 2 ? 0.12 : -0.12]));
      break;
    case "blind_whelp":
    case "whelp_grown": {
      const e = i === "whelp_grown" ? 1.9 : 1, o = new h.Group();
      o.add(S(new q(0.16, 16, 12), et.pale(), [0, 0.16, -0.05], void 0, [0.9, 0.8, 1.35]), S(new q(0.095, 14, 10), et.pale(), [0, 0.2, 0.2], void 0, [0.9, 0.85, 1.2]));
      for (const a of [-0.1, 0.1]) for (const n of [-0.16, 0.1]) o.add(S(new Z(0.025, 0.035, 0.14, 8), et.pale(), [a, 0.07, n]), S(new Tt(0.028, 0.08, 6), et.dark(), [a, 0.02, n + 0.06], [Math.PI / 2, 0, 0]));
      o.scale.setScalar(e), s.add(o);
      break;
    }
    case "still_place":
      if (s.add(S(new Z(0.4, 0.46, 0.3, 18), et.stone(), [0, 0.15, 0]), S(new Z(0.3, 0.3, 0.02, 18), et.dark(), [0, 0.305, 0])), !t) for (let e = 0; e < 9; e++) s.add(S(new q(0.012, 6, 4), et.pale(), [Math.cos(e * 2.4) * 0.03 * e, 0.42 + e % 4 * 0.1, Math.sin(e * 2.4) * 0.03 * e]));
      break;
    case "collector":
      Ai(s, 0, -0.16, 1.15, zt("clerk", 2499371, 0.95)), s.add(S(new V(0.5, 0.04, 0.3), et.wood(), [0, 0.42, 0.18]), S(new V(0.26, 0.03, 0.18), et.paper(), [0, 0.455, 0.18]));
      for (const e of [-0.21, 0.21]) s.add(S(new V(0.04, 0.4, 0.04), et.wood(), [e, 0.2, 0.18]));
      break;
    case "lender":
    case "lender_back":
      Ai(s, 0, -0.26, 0.9, zt("lender", 4865848, 0.95)), s.add(S(new V(0.5, 0.04, 0.32), et.wood(), [0, 0.36, 0.08]), S(new V(0.44, 0.012, 0.28), zt("cloth", 5907760, 0.95), [0, 0.386, 0.08]));
      for (const e of [-0.21, 0.21]) s.add(S(new V(0.04, 0.34, 0.26), et.wood(), [e, 0.17, 0.08]));
      s.add(S(new Z(0.11, 0.13, 0.2, 14), et.wood(), [0, 0.1, 0.38])), i === "lender" && !t && s.add(S(new V(0.03, 0.02, 0.18), et.iron(), [-0.14, 0.4, 0.08]), S(new Z(0.02, 0.025, 0.09, 8), et.pale(), [0, 0.44, 0.08]), S(new q(0.035, 12, 8), et.brass(), [0.14, 0.42, 0.08]));
      break;
    case "thirsty_lamp":
      s.add(S(new Z(0.2, 0.26, 0.08, 16), et.iron(), [0, 0.04, 0]), S(new Z(0.045, 0.06, 0.55, 10), et.iron(), [0, 0.34, 0]), S(new Z(0.28, 0.13, 0.15, 18), et.iron(), [0, 0.68, 0]), S(new Z(0.24, 0.24, 0.01, 18), t ? et.gold() : et.dark(), [0, 0.752, 0])), t && s.add(S(new Tt(0.05, 0.16, 10), et.gold(), [0, 0.84, 0]));
      break;
    case "cage":
      s.add(S(new V(0.84, 0.05, 0.84), et.iron(), [0, 0.025, 0]), S(new V(0.84, 0.05, 0.84), et.iron(), [0, 1.05, 0]));
      for (let e = 0; e < 5; e++) for (const o of [-0.38, 0.38]) s.add(S(new Z(0.018, 0.018, 1, 8), et.iron(), [-0.38 + e * 0.19, 0.53, o]), S(new Z(0.018, 0.018, 1, 8), et.iron(), [o, 0.53, -0.38 + e * 0.19]));
      s.add(S(new q(0.24, 16, 12), et.dark(), [0, 0.32, -0.04], void 0, [1, 1.1, 0.9]), S(new V(0.09, 0.12, 0.05), et.brass(), [0, 0.55, 0.42]));
      for (const e of [-0.06, 0.06]) s.add(S(new q(0.02, 8, 6), et.gold(), [e, 0.44, 0.16]));
      break;
    case "seventh_guest":
      s.add(S(new V(0.36, 0.04, 0.36), et.wood(), [0, 0.36, 0]), S(new V(0.36, 0.5, 0.04), et.wood(), [0, 0.62, -0.17]), S(new V(0.2, 0.09, 0.14), et.paper(), [0, 0.43, 0]), S(new V(0.12, 0.08, 0.01), et.paper(), [0, 0.52, 0.02], [-0.3, 0, 0]));
      for (const e of [-0.15, 0.15]) for (const o of [-0.15, 0.15]) s.add(S(new V(0.04, 0.35, 0.04), et.wood(), [e, 0.17, o]));
      break;
  }
  return Qt(s);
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
function Hs(i, t, s, e, o) {
  i.add(S(new q(0.06 * s, 10, 8), Yt(`core_${e}`, e), t, void 0, [1, 1.7, 1])), i.add(S(new q(0.11 * s, 10, 8), Yt(`shell_${o}`, o, 0.4), [t[0], t[1] + 0.02 * s, t[2]], void 0, [1, 1.75, 1]));
}
function Ri(i, t, s = 0.26) {
  i.add(S(new V(s * 2.4, 0.1, s * 2.4), tt.stone(), [0, 0.05, 0])), i.add(S(new Z(s * 0.72, s * 0.86, t - 0.18, 10), tt.stone(), [0, t / 2, 0])), i.add(S(new V(s * 2.1, 0.08, s * 2.1), tt.stone(), [0, t - 0.05, 0]));
}
function Qd(i, t) {
  const s = new h.Group();
  switch (i) {
    case "wick_shrine": {
      Ri(s, 0.62), s.add(S(new Z(0.3, 0.16, 0.16, 20), tt.bronze(), [0, 0.7, 0])), s.add(S(new Z(0.25, 0.25, 0.02, 20), t ? Yt("oil", 16756810) : tt.soot(), [0, 0.775, 0])), s.add(S(new dt(0.16, 0.016, 8, 26), tt.bronze(), [0, 0.38, 0.215])), t && Hs(s, [0, 0.86, 0], 1.1, 16773314, 16752700);
      break;
    }
    case "fractured_altar": {
      const e = t ? 5e-3 : 0.07;
      for (const o of [-1, 1])
        s.add(S(new V(0.38, 0.5, 0.56), tt.stone(), [o * (0.19 + e), 0.25, 0], [0, 0, t ? 0 : o * -0.07])), s.add(S(new V(0.42, 0.07, 0.64), tt.stone(), [o * (0.2 + e), 0.53, 0], [0, 0, t ? 0 : o * -0.07]));
      s.add(S(new V(t ? 0.012 : 0.05, 0.012, 0.6), Yt("choir", 14714474), [0, 0.575, 0])), t || (s.add(S(new V(0.055, 0.72, 0.016), tt.iron(), [0, 0.72, 0])), s.add(S(new V(0.24, 0.035, 0.045), tt.bronze(), [0, 1.08, 0])), s.add(S(new Z(0.02, 0.02, 0.17, 8), tt.wood(), [0, 1.18, 0])), s.add(S(new q(0.035, 8, 6), tt.bronze(), [0, 1.28, 0])));
      break;
    }
    case "gilded_clock": {
      s.add(S(new V(0.5, 0.12, 0.36), tt.iron(), [0, 0.06, 0])), s.add(S(new V(0.36, 0.72, 0.26), tt.bronze(), [0, 0.48, 0])), s.add(S(new V(0.48, 0.44, 0.32), tt.bronze(), [0, 1.04, 0])), s.add(S(new V(0.54, 0.05, 0.38), tt.iron(), [0, 1.285, 0])), s.add(S(new Z(0.17, 0.17, 0.02, 24), tt.paper(), [0, 1.04, 0.165], [Math.PI / 2, 0, 0])), s.add(S(new dt(0.175, 0.016, 8, 26), tt.iron(), [0, 1.04, 0.172]));
      const e = (o, a) => s.add(S(new V(0.014, o, 8e-3), tt.soot(), [Math.sin(a) * o / 2, 1.04 + Math.cos(a) * o / 2, 0.18], [0, 0, -a]));
      e(0.13, t ? 2.1 : -0.1), e(0.09, t ? 0.7 : -0.01), s.add(S(new V(0.18, 0.4, 0.01), tt.soot(), [0, 0.48, 0.133])), s.add(S(new q(0.05, 10, 8), t ? Yt("brass_hot", 16762726) : tt.iron(), [t ? 0.05 : 0, 0.36, 0.142]));
      break;
    }
    case "peddlers_rest": {
      s.add(S(new V(0.84, 0.46, 0.4), tt.wood(), [0, 0.23, 0])), s.add(S(new V(0.92, 0.05, 0.5), tt.wood(), [0, 0.48, 0]));
      for (const e of [-0.41, 0.41]) s.add(S(new V(0.05, 0.72, 0.05), tt.wood(), [e, 0.84, -0.16]));
      s.add(S(new V(0.96, 0.05, 0.5), tt.cloth(), [0, 1.2, 0.02], [0.24, 0, 0])), s.add(S(new V(0.8, t ? 0.62 : 0.24, 0.03), tt.wood(), [0, t ? 0.84 : 1.02, -0.16])), s.add(S(new V(0.18, 0.13, 0.14), tt.iron(), [-0.27, 0.565, 0.04])), s.add(S(new V(0.2, 0.025, 0.16), tt.paper(), [0.28, 0.515, 0.06], [0, 0.3, 0])), t || s.add(S(new V(0.17, 0.12, 0.13), tt.paper(), [0.02, 0.56, 0.02], [0, 0.2, 0]));
      break;
    }
    case "sealed_grave": {
      s.add(S(new V(0.62, 0.34, 0.94), tt.stone(), [0, 0.17, 0])), s.add(S(new V(0.46, 0.02, 0.78), tt.soot(), [0, 0.345, 0]));
      const e = new h.Group();
      e.add(S(new V(0.68, 0.09, 1), tt.stone()), S(new V(0.08, 0.03, 0.62), tt.iron(), [0, 0.055, 0]), S(new V(0.34, 0.03, 0.08), tt.iron(), [0, 0.055, -0.14])), t ? (e.position.set(0.44, 0.24, 0.02), e.rotation.z = -1.1) : e.position.set(0, 0.4, 0), s.add(e);
      break;
    }
    case "glass_flame": {
      if (Ri(s, 0.5), t) {
        for (let e = 0; e < 7; e++) s.add(S(new V(0.05, 0.012, 0.09), Yt("glass", 12572892, 0.4), [Math.cos(e * 0.9) * 0.17, 0.52, Math.sin(e * 0.9) * 0.17], [0.2, e, 0.3]));
        s.add(S(new Z(0.2, 0.2, 6e-3, 20), tt.soot(), [0, 0.505, 0]));
      } else
        Hs(s, [0, 0.72, 0], 1.3, 16777215, 13624575), s.add(S(new Z(0.2, 0.2, 0.34, 20, 1, !0), Yt("glass", 12572892, 0.4), [0, 0.68, 0])), s.add(S(new q(0.2, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), Yt("glass", 12572892, 0.4), [0, 0.85, 0])), s.add(S(new q(0.035, 8, 6), tt.bronze(), [0, 1.07, 0]));
      break;
    }
    case "unlit_library": {
      s.add(S(new V(0.1, 0.62, 0.1), tt.wood(), [0, 0.31, 0]), S(new V(0.44, 0.07, 0.36), tt.wood(), [0, 0.035, 0]));
      const e = new h.Group();
      if (e.add(S(new V(0.72, 0.05, 0.5), tt.wood())), t) e.add(S(new V(0.3, 0.06, 0.36), tt.cloth(), [0, 0.055, 0], [0, 0.15, 0]));
      else for (const o of [-1, 1]) e.add(S(new V(0.27, 0.035, 0.34), tt.paper(), [o * 0.14, 0.045, 0], [0, 0, o * 0.09]));
      e.position.set(0, 0.68, 0), e.rotation.x = 0.34, s.add(e);
      break;
    }
    case "choir_circle": {
      s.add(S(new Z(0.34, 0.4, 0.3, 9), tt.stone(), [0, 0.15, 0]));
      const e = t ? Yt("choir", 14714474) : Bt("chalk", 12433062);
      s.add(S(new h.TorusGeometry(0.22, 0.016, 6, 30, t ? Math.PI * 2 : Math.PI * 1.7), e, [0, 0.305, 0], [-Math.PI / 2, 0, 0.45])), s.add(S(new q(0.035, 8, 6), e, [0, 0.31, 0]));
      break;
    }
    case "black_hearth": {
      for (let e = 0; e < 9; e++) {
        const o = e / 9 * Math.PI * 2;
        s.add(S(new q(0.12, 8, 6), tt.stone(), [Math.cos(o) * 0.33, 0.07, Math.sin(o) * 0.33], [0, o, 0], [1, 0.8, 1]));
      }
      for (let e = 0; e < 4; e++) s.add(S(new Z(0.04, 0.05, 0.5, 8), tt.soot(), [0, 0.13, 0], [1.25, e * Math.PI / 4, 0]));
      if (t) for (const [e, o, a] of [[0, 0, 2], [0.11, 0.05, 1.3], [-0.1, -0.04, 1.4]]) Hs(s, [e, 0.24 + a * 0.05, o], a, 16773314, 16751162);
      else for (const [e, o, a] of [[0, 0, 2.1], [0.11, 0.05, 1.4], [-0.1, -0.04, 1.5]]) s.add(S(new Tt(0.1 * a, 0.32 * a, 10), Yt("blackfire", 722706, 0.86), [e, 0.12 + 0.16 * a, o]), S(new Tt(0.12 * a, 0.35 * a, 10), Yt("blackrim", 5982860, 0.22), [e, 0.12 + 0.17 * a, o]));
      break;
    }
    case "eternal_flame": {
      Ri(s, 0.78, 0.22), s.add(S(new dt(0.24, 0.02, 8, 30), tt.bronze(), [0, 1.06, 0])), s.add(S(new Z(0.14, 0.08, 0.12, 16), tt.bronze(), [0, 0.84, 0])), t || Hs(s, [0, 1.04, 0], 2, 16777215, 16761962);
      break;
    }
    case "singing_stone": {
      s.add(S(new V(0.5, 1.36, 0.34), tt.stone(), [0, 0.68, 0], [0, 0.2, 0.03])), s.add(S(new V(0.38, 0.22, 0.28), tt.stone(), [0.02, 1.42, 0], [0, 0.35, 0.12])), s.add(S(new q(0.12, 14, 10), t ? Yt("voice", 11122904) : Bt("polished", 3947072, 0.25, 0.1), [0.035, 1.02, 0.165], [0, 0.2, 0], [1.2, 0.7, 0.3]));
      break;
    }
    case "tenth_camp": {
      s.add(S(new V(0.8, 0.14, 0.62), tt.stone(), [0, 0.07, 0], [0, 0.12, 0]));
      for (let e = 0; e < 3; e++) s.add(S(new V(0.42 - e * 0.07, 6e-3, 0.022), tt.dark(), [-0.05 + e * 0.02, 0.143, 0.1 + e * 0.07], [0, 0.12, 0]));
      t ? s.add(S(new V(0.3, 0.012, 0.24), tt.paper(), [0.05, 0.148, -0.12], [0, 0.4, 0])) : (s.add(S(new V(0.26, 0.17, 0.2), tt.paper(), [0.05, 0.225, -0.12], [0, 0.4, 0])), s.add(S(new V(0.27, 0.175, 0.025), tt.cloth(), [0.05, 0.226, -0.12], [0, 0.4, 0]), S(new V(0.025, 0.175, 0.21), tt.cloth(), [0.05, 0.226, -0.12], [0, 0.4, 0])));
      break;
    }
  }
  return Qt(s);
}
function Zd(i, t, s, e, o) {
  const a = new h.Group(), n = new h.MeshBasicMaterial({ color: 11450070, transparent: !0, opacity: t ? 0.12 : s ? 0.55 : 0.2, depthWrite: !1, fog: !1 }), r = (d, c) => {
    a.add(S(new V(0.05, c, 0.05), n, [-d / 2, c / 2, 0.03]), S(new V(0.05, c, 0.05), n, [d / 2, c / 2, 0.03]), S(new V(d + 0.05, 0.05, 0.05), n, [0, c, 0.03]));
  };
  if (i === "door")
    t || (r(0.62, 0.98), s && a.add(S(new V(0.54, 0.92, 0.03), tt.dark(), [0, 0.47, 0.02]), S(new q(0.03, 8, 6), tt.bronze(), [0.18, 0.46, 0.05])));
  else if (i === "shrine") {
    if (r(0.56, 0.96), s || t) {
      a.add(S(new q(0.17, 16, 12), Bt("faceless", 10130574, 0.7), [0, 0.7, 0.05], void 0, [0.85, 1.15, 0.5]));
      for (const d of [-1, 1]) a.add(S(new q(0.08, 10, 8), Bt("faceless", 10130574, 0.7), [d * 0.07, 0.33, 0.12], void 0, [1, 0.45, 0.8]));
      t || a.add(S(new Tt(0.07, 0.06, 10), Bt("dust", 7828108, 1), [0, 0.38, 0.13]));
    }
  } else if (r(0.66, 1), s && !t) {
    a.add(S(new V(0.58, 0.96, 0.02), tt.soot(), [0, 0.49, 0.015]));
    const d = Bt("shawl", 4998744, 0.96);
    a.add(S(new Tt(0.2, 0.62, 14), d, [0.04, 0.31, 0.12]), S(new q(0.12, 14, 10), d, [0.04, 0.68, 0.12])), a.add(S(new q(0.085, 12, 8), Bt("unface", 12038312, 0.8), [0.04, 0.67, 0.18], void 0, [0.85, 1.05, 0.7])), a.add(S(new V(0.12, 0.12, 0.1), tt.wood(), [-0.17, 0.06, 0.16]));
  }
  a.rotation.y = Math.atan2(e, o), a.position.set(e * 0.5, 0, o * 0.5);
  const l = new h.Group();
  return l.add(a), Qt(l);
}
const Jd = { flame: 1511950, fire: 10194804, cold: 7309972, dark: 4867136, fray: 7170176 }, tu = { flame: 14722136, fire: 15784352, cold: 11066602, dark: 11117513, fray: 12891624 };
function eu(i, t, s) {
  const e = new h.Group(), o = new h.MeshBasicMaterial({ color: t ? tu[i] : Jd[i], transparent: !0, opacity: t ? 0.55 : 0.34, depthWrite: !1 });
  let a = s >>> 0;
  const n = () => ((a = Math.imul(a ^ a >>> 15, 2246822519) + 2654435769) >>> 0) / 4294967296;
  for (let r = 0; r < 4; r++)
    for (let l = -0.32; l < 0.3; ) {
      const d = 0.03 + n() * 0.08, c = new h.Mesh(new h.PlaneGeometry(d, 0.018 + n() * 0.05), o);
      c.rotation.set(-Math.PI / 2, 0, (n() - 0.5) * 0.35), c.position.set(l + d / 2, 0, -0.21 + r * 0.14 + (n() - 0.5) * 0.015), t || n() < 0.62 ? e.add(c) : c.geometry.dispose(), l += d + 0.025 + n() * 0.02;
    }
  return e.rotation.y = (n() - 0.5) * 0.5, e;
}
let ye = null;
function su() {
  if (ye) return ye;
  const i = g0().image, t = new Uint8Array(i.data);
  for (let s = 0; s < i.height; s++) for (let e = 0; e < i.width; e++) {
    const o = (s * i.width + e) * 4, a = s / i.height;
    t.set([214, 224, 240, Math.round(t[o + 3] * (0.15 + 0.85 * Math.min(1, a / 0.55)))], o);
  }
  return ye = new h.DataTexture(t, i.width, i.height, h.RGBAFormat), ye.colorSpace = h.SRGBColorSpace, ye.magFilter = ye.minFilter = h.LinearFilter, ye.userData.shared = !0, ye.needsUpdate = !0, ye;
}
function iu(i) {
  const t = new h.MeshBasicMaterial({ map: su(), transparent: !0, opacity: 0, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0, fog: !1 }), s = new h.PlaneGeometry(i ? 0.95 : 0.78, i ? 1.9 : 1.3);
  return s.translate(0, i ? 0.95 : 0.65, 0), new h.Mesh(s, t);
}
function ou(i) {
  const t = new h.Group(), s = Bt("bone", 13221540, 0.82), e = new h.Group();
  e.add(S(new q(0.1, 14, 10), s, [0, 0.08, 0.3], [0.5, 0.3, 0], [1.05, 0.95, 1.1]));
  for (const o of [-0.036, 0.036]) e.add(S(new q(0.024, 8, 6), tt.soot(), [o + 0.02, 0.105, 0.39]));
  for (let o = 0; o < 4; o++) e.add(S(new dt(0.11 - o * 0.012, 0.014, 6, 16), s, [0, 0.04, 0.14 - o * 0.07], [0, 0, 0], [1, 0.6, 1]));
  for (const [o, a, n, r] of [[-0.09, -0.3, 0.12, 0.34], [0.09, -0.28, -0.2, 0.32], [-0.23, 0.08, 0.7, 0.26], [0.24, 0.12, -0.9, 0.24]])
    e.add(S(new Z(0.017, 0.021, r, 8), s, [o, 0.028, a], [Math.PI / 2, 0, n]));
  return e.add(S(new V(0.42, 0.012, 0.6), tt.cloth(), [0, 0.012, 0.02], [0, 0.2, 0])), e.add(S(new Z(0.022, 0.028, 0.36, 10), tt.wood(), [0.36, 0.035, 0.2], [Math.PI / 2, 0, 0.5])), e.add(S(new q(0.05, 10, 8), tt.soot(), [0.27, 0.05, 0.36])), e.rotation.y = i % 628 / 100, t.add(e), Qt(t);
}
const Zt = 6177065, Wt = 4864040, Ct = 4606544, At = 10122296, Ue = 13214282, ce = 2038552, Ra = 10261893, de = 13616294, au = 13615778, Be = [12075322, 5216858, 4880576], Rt = Math.PI / 2;
function Ga(i, t, s, e, o) {
  i.put("cone", t, s, [0, o * 0.4, 0], [0.5, o * 0.85, 0.44]), i.put("ball", t, s, [0, o * 0.62, 0], [0.36, 0.26, 0.28]), i.put("ball", t, s, [0, o * 0.86, -0.02], [0.25, 0.28, 0.26]), i.put("ball", t === "glass" ? "glass" : "clay", e, [0, o * 0.85, 0.05], [0.17, 0.2, 0.18]);
  for (const a of [-0.17, 0.17])
    i.put("cyl", t, s, [a, o * 0.5, 0.1], [0.09, 0.26, 0.09], [1, 0, a > 0 ? -0.3 : 0.3]), i.put("ball", t === "glass" ? "glass" : "clay", e, [a * 0.7, o * 0.42, 0.22], 0.07);
}
function Fa(i, t, s, e) {
  for (const o of [-t, t]) for (const a of [-s, s]) i.put("slab", "wood", Wt, [o, e / 2, a], [0.05, e, 0.05]);
}
const nu = {
  cabinet(i, t, s) {
    i.put("box", "wood", Zt, [0, 0.5, -0.2], [0.72, 1, 0.36]);
    for (const e of [-0.17, 0.17])
      i.put("slab", "wood", Wt, [e, 0.5, -0.01], [0.31, 0.88, 0.02]), i.put("ball", "iron", At, [e * 0.35, 0.5, 0.015], 0.035);
    i.put("slab", "cloth", Be[s % 3], [0.17, 0.8, 0.012], [0.16, 0.1, 0.01]), i.put("slab", "wood", Wt, [0, 1.02, -0.2], [0.8, 0.05, 0.42]);
  },
  gauge(i) {
    i.put("cyl", "iron", Ct, [0, 0.45, -0.3], [0.08, 0.9, 0.08]), i.put("cyl", "iron", At, [0, 0.98, -0.28], [0.42, 0.08, 0.42], [Rt, 0, 0]), i.put("cyl", "bone", de, [0, 0.98, -0.235], [0.34, 0.02, 0.34], [Rt, 0, 0]), i.put("slab", "iron", ce, [0.05, 1.03, -0.22], [0.02, 0.16, 0.01], [0, 0, -0.8]);
    for (let t = 0; t < 4; t++) i.put("slab", "stone", 9416872, [0, 0.24 + t * 0.2, -0.47], [0.9, 0.015, 0.01]);
  },
  figure: (i) => Ga(i, "cloth", 5654586, 11898220, 0.95),
  ghost: (i) => Ga(i, "glass", 10470616, 14676730, 1.25),
  eggs(i, t) {
    i.put("cyl", "iron", Ct, [0, 0.3, 0], [0.05, 0.6, 0.05]), i.put("cone", "iron", At, [0, 0.62, 0], [0.42, 0.34, 0.42]);
    for (let s = 0; s < 5; s++) {
      const e = s * 1.26 + t;
      i.put("ball", "glass", 12574916, [Math.cos(e) * 0.14, 0.42 - s % 2 * 0.08, Math.sin(e) * 0.14], [0.13, 0.18, 0.13]), i.put("ball", "dark", ce, [Math.cos(e) * 0.14, 0.4 - s % 2 * 0.08, Math.sin(e) * 0.14], [0.04, 0.07, 0.04]);
    }
  },
  nameplates(i) {
    i.put("box", "stone", i.stone, [0, 0.55, -0.36], [0.92, 1.1, 0.16]);
    for (let t = 0; t < 6; t++) {
      const s = [t % 2 ? 0.21 : -0.21, 0.88 - Math.floor(t / 2) * 0.26, -0.275];
      i.put("slab", t === 5 ? "dark" : "iron", t === 5 ? ce : Ue, s, [0.34, 0.15, 0.015]);
    }
  },
  nameplate(i) {
    i.put("box", "iron", Ct, [0, 0.11, 0], [0.42, 0.2, 0.24]), i.put("slab", "iron", Ct, [0, 0.29, -0.15], [0.42, 0.22, 0.03], [-0.35, 0, 0]), i.put("slab", "iron", Ue, [0, 0.22, 0.02], [0.28, 0.02, 0.13]), i.put("cyl", "wood", Zt, [0.34, 0.03, 0.08], [0.035, 0.3, 0.035], [Rt, 0, 0.5]);
  },
  chart(i) {
    i.put("slab", "wood", Wt, [0, 0.8, -0.42], [0.86, 0.66, 0.04]), i.put("slab", "cloth", Ra, [0, 0.8, -0.395], [0.76, 0.56, 0.01]);
    for (let t = 0; t < 3; t++)
      i.put("ring", "iron", Be[t], [-0.22 + t * 0.22, 0.86, -0.385], [0.07, 0.07, 0.03]), i.put("slab", "dark", ce, [-0.22 + t * 0.22, 0.68, -0.386], [0.012, 0.18, 6e-3]);
    for (const t of [-0.36, 0.36]) i.put("slab", "wood", Wt, [t, 0.25, -0.42], [0.05, 0.5, 0.05]);
  },
  valve(i, t, s) {
    i.put("cyl", "iron", Ct, [0, 0.3, 0], [0.16, 0.6, 0.16]);
    for (const e of [0.06, 0.5]) i.put("cyl", "iron", At, [0, e, 0], [0.24, 0.05, 0.24]);
    i.put("ring", "iron", Be[s % 3], [0, 0.68, 0], [0.2, 0.2, 0.22], [Rt, 0, 0]);
    for (const e of [0, Rt]) i.put("slab", "iron", Be[s % 3], [0, 0.68, 0], [0.36, 0.025, 0.035], [0, e, 0]);
  },
  oven(i) {
    i.put("box", "stone", i.stone, [0, 0.42, -0.18], [0.86, 0.84, 0.5]), i.put("box", "dark", ce, [0, 0.36, 0.06], [0.4, 0.34, 0.06]), i.put("slab", "iron", Ct, [0.32, 0.36, 0.14], [0.03, 0.36, 0.3]), i.put("box", "stone", i.stone, [0, 1.05, -0.28], [0.34, 0.5, 0.3]), i.put("ball", "clay", 11106623, [0, 0.24, 0.05], [0.24, 0.12, 0.12]);
  },
  booth(i) {
    i.put("slab", "wood", Wt, [0, 0.5, -0.1], [0.95, 0.06, 0.4]), i.put("slab", "wood", Zt, [0, 0.25, -0.1], [0.92, 0.5, 0.05]);
    for (let t = 0; t < 6; t++) i.put("cyl", "iron", Ct, [-0.4 + t * 0.16, 0.85, -0.1], [0.03, 0.64, 0.03]);
    i.put("slab", "iron", Ct, [0, 1.18, -0.1], [0.95, 0.05, 0.06]);
  },
  hooks(i, t, s) {
    i.put("slab", "wood", Wt, [0, 0.95, -0.42], [0.95, 0.1, 0.05]);
    for (let e = 0; e < 4; e++) {
      const o = -0.36 + e * 0.24;
      if (i.put("ring", "iron", At, [o, 0.9, -0.36], 0.05), s && e === 2) {
        i.put("slab", "cloth", Ra, [o, 0.78, -0.37], [0.08, 0.12, 0.01]);
        continue;
      }
      i.put(e % 2 ? "box" : "cone", e % 2 ? "cloth" : "iron", [7036747, Ct, 8014394, 5858411][(e + t) % 4], [o, 0.68, -0.36], [0.15, 0.3, 0.09]);
    }
  },
  target(i, t) {
    i.put("cyl", "wood", Zt, [0, 0.78, -0.3], [0.66, 0.08, 0.66], [Rt, 0, 0]), i.put("ring", "cloth", Be[0], [0, 0.78, -0.25], [0.24, 0.24, 0.08]), i.put("cyl", "cloth", Be[0], [0, 0.78, -0.255], [0.1, 0.02, 0.1], [Rt, 0, 0]), i.put("slab", "dark", ce, [0.08, 0.86, -0.25], [0.02, 0.42, 0.01], [0, 0, 0.5 + t % 3 * 0.3]);
    for (const s of [-0.2, 0.2]) i.put("slab", "wood", Wt, [s, 0.28, -0.32], [0.05, 0.56, 0.05]);
  },
  bench(i) {
    i.put("slab", "wood", Zt, [0, 0.34, 0], [0.95, 0.06, 0.32]), Fa(i, 0.4, 0.1, 0.34);
    for (let t = 0; t < 9; t++) i.put("slab", "dark", ce, [-0.36 + t * 0.09, 0.372, 0.02], [0.012, 4e-3, 0.14]);
  },
  specimen(i) {
    i.put("cyl", "stone", i.stone, [0, 0.3, 0], [0.44, 0.6, 0.44]), i.put("rock", "glass", 14866175, [0, 0.74, 0], [0.18, 0.28, 0.18]), i.put("ball", "glass", 14674674, [0, 0.74, 0], [0.42, 0.44, 0.42]), i.put("cyl", "iron", At, [0, 0.61, 0], [0.48, 0.04, 0.48]);
  },
  tray(i, t, s) {
    i.put("slab", "wood", Zt, [0, 0.44, 0], [0.62, 0.05, 0.42]), Fa(i, 0.26, 0.16, 0.44);
    for (let e = 0; e < 6; e++) i.put("rock", "glass", Be[s % 3], [-0.2 + e % 3 * 0.2, 0.51, e < 3 ? -0.08 : 0.1], 0.11);
  },
  fossil(i, t, s) {
    if (i.put("box", "stone", i.stone, [0, 0.6, -0.4], [0.95, 1.05, 0.16]), s === 0) for (let e = 0; e < 4; e++) i.put("ring", "bone", de, [e * 0.015, 0.62, -0.31], [0.32 - e * 0.075, 0.32 - e * 0.075, 0.1]);
    else if (s === 1) {
      for (let e = 0; e < 6; e++) i.put("slab", "bone", de, [-0.3 + e * 0.12, 0.62 + Math.sin(e) * 0.05, -0.3], [0.1, 0.34 - e * 0.03, 0.03], [0, 0, 0.35]);
      i.put("cone", "bone", de, [-0.38, 0.6, -0.3], [0.16, 0.22, 0.05], [0, 0, Rt]);
    } else {
      i.put("ball", "bone", de, [0, 0.5, -0.3], [0.13, 0.2, 0.05]);
      for (const e of [-1, 1]) for (let o = 0; o < 3; o++) i.put("cyl", "bone", de, [e * (0.2 + o * 0.03), 0.72 - o * 0.12, -0.3], [0.025, 0.38, 0.025], [0, 0, e * (0.9 + o * 0.25)]);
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
    i.put("cyl", "iron", At, [-0.16, 0.36, -0.1], [0.2, 0.46, 0.2], [0, 0, Rt]), i.put("ball", "iron", Ct, [0.08, 0.36, -0.1], 0.24), i.put("cyl", "iron", At, [0.27, 0.36, -0.1], [0.16, 0.32, 0.16], [0, 0, Rt]);
    for (let s = 0; s < 3; s++) i.put("slab", "iron", Ct, [0.48, 0.36, -0.18 + s * 0.08], [0.18, 0.04, 0.05], [0, 0, (t % 2 ? 1 : -1) * 0.2]);
  },
  press(i, t, s) {
    i.put("box", "iron", Ct, [0, 0.25, -0.2], [0.6, 0.5, 0.42]);
    for (const e of [-0.24, 0.24]) i.put("cyl", "iron", Ct, [e, 0.8, -0.2], [0.07, 0.6, 0.07]);
    i.put("slab", "iron", Ct, [0, 1.1, -0.2], [0.62, 0.1, 0.24]), i.put("cyl", "iron", At, [0, 0.86, -0.2], [0.12, 0.42, 0.12]), i.put("cyl", "iron", Ue, [0, 0.53, -0.1], [0.24 - s * 0.03, 0.04, 0.24 - s * 0.03]), i.put("slab", "wood", Zt, [0, 1.18, -0.2], [0.8, 0.04, 0.05], [0, 0.4 + s * 0.5, 0]);
  },
  clock(i) {
    i.put("box", "wood", Zt, [0, 0.6, -0.32], [0.42, 1.2, 0.26]), i.put("cone", "wood", Wt, [0, 1.3, -0.32], [0.56, 0.22, 0.36]), i.put("cyl", "bone", de, [0, 0.98, -0.18], [0.3, 0.02, 0.3], [Rt, 0, 0]), i.put("slab", "dark", ce, [-0.045, 1, -0.165], [0.02, 0.1, 0.01], [0, 0, 1.3]), i.put("slab", "dark", ce, [0.05, 1.02, -0.165], [0.015, 0.12, 0.01], [0, 0, -1.1]), i.put("cyl", "iron", At, [0, 0.46, -0.18], [0.14, 0.02, 0.14], [Rt, 0, 0]), i.put("slab", "iron", At, [0, 0.62, -0.18], [0.015, 0.3, 0.01]);
  },
  mirror(i) {
    i.put("cyl", "iron", Ct, [0, 0.3, 0], [0.07, 0.6, 0.07]), i.put("cyl", "iron", Ct, [0, 0.03, 0], [0.4, 0.06, 0.4]), i.put("cyl", "iron", At, [0, 0.8, 0], [0.76, 0.05, 0.76], [0.95, 0, 0]), i.put("cyl", "glass", 15266807, [0, 0.82, 0.02], [0.68, 0.05, 0.68], [0.95, 0, 0]);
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
    i.put("cyl", "iron", Ct, [0, 0.42, 0], [0.5, 0.14, 0.5]), i.put("ring", "iron", At, [0, 0.49, 0], [0.26, 0.26, 0.3], [Rt, 0, 0]);
    for (let t = 0; t < 5; t++) i.put("rock", "glow", 16742954, [Math.cos(t * 1.3) * 0.12, 0.52, Math.sin(t * 1.3) * 0.12], 0.12);
    i.put("cone", "glow", 16752704, [0, 0.66, 0], [0.17, 0.3, 0.17]);
  },
  boat(i) {
    for (const t of [-1, 1]) for (let s = 0; s < 3; s++) i.put("slab", "wood", s % 2 ? Wt : Zt, [t * (0.1 + s * 0.07), 0.08 + s * 0.09, 0], [0.09, 0.03, 0.92 - s * 0.04], [0, 0, t * (0.5 + s * 0.25)]);
    for (const t of [-0.25, 0.2]) i.put("slab", "wood", Zt, [0, 0.24, t], [0.44, 0.03, 0.1]);
    i.put("cone", "wood", Wt, [0, 0.2, 0.52], [0.24, 0.24, 0.2], [Rt, 0, 0]);
  },
  mask(i, t, s) {
    i.put("box", "stone", i.stone, [0, 0.35, -0.2], [0.34, 0.7, 0.3]), i.put("ball", "glass", 2301995, [0, 0.95, -0.16], [0.32, 0.42, 0.16]);
    for (const e of [-0.07, 0.07]) (s !== 2 || e < 0) && i.put("slab", "bone", de, [e, 1, -0.08], [0.07, s === 1 ? 0.012 : 0.035, 0.01]);
    i.put("slab", "bone", de, [0, 0.86, -0.085], [0.08, s === 0 ? 0.08 : 0.015, 0.01]), i.put("slab", "iron", Ue, [0, 0.55, -0.045], [0.24, 0.07, 0.01]);
  },
  crown(i, t, s) {
    i.put("cyl", "stone", i.stone, [0, 0.3, 0], [0.42, 0.6, 0.42]);
    const e = s === 0 ? "iron" : s === 1 ? "glass" : "bone", o = s === 0 ? Ue : s === 1 ? 16770752 : de;
    i.put("ring", e, o, [0, 0.67, 0], [0.17, 0.17, 0.24], [Rt + 0.12, 0, 0]);
    for (let a = 0; a < 5; a++) a !== s + 1 && i.put("cone", e, o, [Math.cos(a * 1.257) * 0.16, 0.76, Math.sin(a * 1.257) * 0.16], [0.06, 0.17, 0.06]);
  },
  plate(i) {
    i.put("cyl", "stone", i.stone, [0, 0.3, 0], [0.4, 0.6, 0.4]), i.put("cyl", "iron", At, [0, 0.65, 0.02], [0.66, 0.05, 0.66], [0.3, 0, 0]);
    for (let t = 0; t < 4; t++) i.put("slab", "dark", ce, [-0.12 + t % 2 * 0.24, 0.69 - (t > 1 ? 0.07 : 0), t > 1 ? 0.16 : -0.08], [0.16, 6e-3, 0.02], [0.3, t % 2 ? 0.5 : -0.3, 0]);
  },
  telescope(i) {
    for (let t = 0; t < 3; t++) i.put("cyl", "wood", Zt, [Math.cos(t * 2.1) * 0.14, 0.4, Math.sin(t * 2.1) * 0.14], [0.035, 0.84, 0.035], [-Math.sin(t * 2.1) * 0.3, 0, Math.cos(t * 2.1) * 0.3]);
    i.put("cyl", "iron", At, [0, 0.9, 0.05], [0.13, 0.62, 0.13], [Rt - 0.25, 0, 0]), i.put("cyl", "iron", At, [0, 0.98, 0.36], [0.17, 0.08, 0.17], [Rt - 0.25, 0, 0]), i.put("cyl", "glass", 13624558, [0, 0.99, 0.41], [0.14, 0.02, 0.14], [Rt - 0.25, 0, 0]);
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
    i.put("cyl", "wood", Wt, [0, 0.22, 0], [0.46, 0.44, 0.46]), i.put("cyl", "iron", At, [0, 0.66, 0], [0.05, 0.44, 0.05]);
    for (let s = 0; s < 6; s++) {
      const e = s * 1.05 + t;
      i.put("cyl", "iron", At, [Math.cos(e) * 0.1, 0.8 + s % 3 * 0.06, Math.sin(e) * 0.1], [0.02, 0.26, 0.02], [Math.sin(e), 0, -Math.cos(e)]), i.put(s % 2 ? "ball" : "slab", s % 2 ? "glass" : "iron", s % 2 ? 12447479 : Ue, [Math.cos(e) * 0.22, 0.86 + s % 3 * 0.06, Math.sin(e) * 0.22], [0.06, 0.09, 0.03]);
    }
    i.put("ball", "clay", au, [0.16, 0.48, 0.1], 0.05);
  }
}, N = {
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
function He(i, t, s = 0.11, e = 0) {
  const o = [e, 0, 0], a = (n, r, l) => ai(t, o, n * s, r * s, l * s);
  i.put("ball", "bone", N.bone, t, [s * 1.15, s, s * 1.1], o), i.put("ball", "bone", N.boneOld, a(0, -0.35, 0.25), [s * 0.78, s * 0.42, s * 0.76], o);
  for (const n of [-1, 1])
    i.put("ball", "dark", N.char, a(n * 0.26, 0.02, 0.49), [s * 0.28, s * 0.3, s * 0.12], o), i.put("ball", "bone", N.bone, a(n * 0.4, -0.22, 0.35), [s * 0.24, s * 0.18, s * 0.3], o);
  i.put("ball", "dark", N.char, a(0, -0.2, 0.51), [s * 0.14, s * 0.18, s * 0.1], o), i.put("slab", "dark", N.char, a(0, -0.38, 0.52), [s * 0.46, s * 0.045, s * 0.06], o);
}
function ai(i, t, s, e, o) {
  const a = new h.Vector3(s, e, o).applyEuler(new h.Euler(...t));
  return [i[0] + a.x, i[1] + a.y, i[2] + a.z];
}
function Gi(i, t, s) {
  i.put("cyl", "bone", N.boneOld, ai(t, s, 0, 0, -0.035), [0.025, 0.22, 0.025], s), i.put("cyl", "bone", N.bone, ai(t, s, 0, 0, 0.055), [0.018, 0.16, 0.018], s);
  const e = new h.Euler().setFromQuaternion(
    new h.Quaternion().setFromEuler(new h.Euler(...s)).multiply(new h.Quaternion().setFromAxisAngle(new h.Vector3(1, 0, 0), Math.PI / 2))
  ), o = [e.x, e.y, e.z];
  for (let a = 0; a < 3; a++) {
    const n = 0.055 - a * 0.055, r = 0.18 - a * 0.015;
    i.put("ring", "bone", a === 1 ? N.boneOld : N.bone, ai(t, s, 0, n, 5e-3), [r, 0.13, 0.13], o);
  }
}
function Nt(i, t, s, e, o = N.bone) {
  i.put("cyl", "bone", o, t, [0.035, s, 0.035], e);
}
const La = {
  ...nu,
  grave_open(i, t) {
    i.put("box", "stone", st(i.stone, 0.85), [-0.24, 0.07, 0], [0.09, 0.14, 0.86]), i.put("box", "stone", st(i.stone, 0.85), [0.24, 0.07, 0], [0.09, 0.14, 0.86]), i.put("box", "stone", st(i.stone, 0.8), [0, 0.07, 0.4], [0.42, 0.14, 0.08]), i.put("box", "stone", st(i.stone, 0.8), [0, 0.07, -0.4], [0.42, 0.14, 0.08]), i.put("slab", "dark", N.char, [0, 0.03, 0], [0.4, 0.02, 0.74]), i.put("slab", "stone", i.stone, [0.37, 0.12, 0.02 + gt(t, 1) * 0.04], [0.42, 0.05, 0.84], [0, 0, -0.5]);
  },
  shield(i, t) {
    i.put("cyl", "iron", N.iron, [0, 0.32, 0], [0.52, 0.04, 0.52], [Math.PI / 2 - 0.14, 0, 0]), i.put("ball", "iron", N.bronze, [0, 0.33, 0.035], [0.13, 0.13, 0.08]), i.put("ring", "iron", N.bronze, [0, 0.32, 0.015], [0.5, 0.5, 0.5], [-0.14, 0, 0]), i.put("cyl", "wood", N.woodOld, [0.1, 0.26, -0.18], [0.035, 0.66, 0.035], [0.7, 0, 0.1 + gt(t, 1) * 0.2]);
  },
  machine(i, t) {
    i.put("box", "iron", N.iron, [0, 0.16, -0.12], [0.62, 0.3, 0.34]), i.put("cyl", "iron", N.bronze, [-0.14, 0.42, -0.12], [0.2, 0.36, 0.2], [0, 0, 0.2]), i.put("ring", "iron", N.iron, [0.22, 0.4, 0], [0.4, 0.4, 0.4], [0.3, 0.5, 0]), i.put("cyl", "iron", N.bronze, [0.2, 0.05, 0.24], [0.06, 0.44, 0.06], [Math.PI / 2, 0, 1 + gt(t, 1)]), i.put("box", "iron", st(N.iron, 0.7), [-0.24, 0.04, 0.22], [0.16, 0.05, 0.12], [0, gt(t, 2) * 3, 0]);
  },
  candle_heap(i, t) {
    for (let s = 0; s < 13; s++) {
      const e = gt(t, s) * Math.PI * 2, o = 0.05 + gt(t, s + 20) * 0.27, a = 0.05 + gt(t, s + 40) * 0.1;
      i.put("cyl", "wax", st(N.wax, 0.7 + gt(t, s + 60) * 0.3), [Math.cos(e) * o, a / 2 + (0.3 - o) * 0.25, Math.sin(e) * o], [0.05, a, 0.05], s % 4 === 0 ? [1.4, e, 0] : [0, 0, 0]);
    }
  },
  brazier_cold(i) {
    i.put("cyl", "iron", N.iron, [0, 0.16, 0], [0.06, 0.3, 0.06]), i.put("cyl", "iron", N.iron, [0, 0.02, 0], [0.24, 0.04, 0.24]), i.put("cyl", "iron", st(N.iron, 0.85), [0, 0.34, 0], [0.32, 0.12, 0.32]), i.put("ball", "stone", 9273444, [0, 0.39, 0], [0.27, 0.09, 0.27]);
  },
  portrait(i, t) {
    const s = [-0.2, 0, (gt(t, 1) - 0.5) * 0.12];
    i.put("box", "wood", N.gold, [0, 0.34, -0.3], [0.46, 0.62, 0.05], s), i.put("box", "wood", st(N.woodOld, 0.7), [0, 0.34, -0.272], [0.36, 0.52, 0.04], s), i.put("ball", "wood", st(N.wood, 1.35), [0, 0.4, -0.262], [0.16, 0.2, 0.03], s), i.put("box", "cloth", 4927290, [0, 0.2, -0.245], [0.26, 0.14, 0.03], s);
  },
  torch_stub(i, t) {
    const s = gt(t, 1) * 3;
    i.put("cyl", "wood", N.woodOld, [0, 0.035, 0], [0.05, 0.2, 0.05], [Math.PI / 2, 0, s]), i.put("ball", "dark", N.char, [Math.sin(-s) * 0.1, 0.04, Math.cos(s) * 0.1], [0.08, 0.07, 0.08]);
  },
  vigil_lamp(i, t, s) {
    i.put("cyl", "stone", i.stone, [0, 0.03, 0], [0.28, 0.06, 0.28]), i.put("cyl", "wood", N.wood, [0, 0.3, 0], [0.08, 0.52, 0.08]), i.put("cyl", "iron", N.bronze, [0, 0.6, 0], [0.2, 0.08, 0.2]), i.put("ball", "glow", 16762219, [0, 0.69, 0], [0.07, 0.13, 0.07]);
    for (let e = 0; e <= s; e++) i.put("ring", "bone", N.chalk, [0, 0.18 + e * 0.085, 0], [0.13, 0.13, 0.1], [Math.PI / 2, 0, 0]);
  },
  skeleton_sit(i, t) {
    i.put("ball", "bone", N.boneOld, [0, 0.07, -0.12], [0.18, 0.1, 0.14]), Gi(i, [0, 0.24, -0.16], [-0.35, 0, 0]), He(i, [0.05, 0.44, -0.1], 0.1, 0.5 + gt(t, 1) * 0.3), Nt(i, [-0.07, 0.05, 0.08], 0.36, [Math.PI / 2, 0, 0.15]), Nt(i, [0.07, 0.05, 0.08], 0.34, [Math.PI / 2, 0, -0.2]), Nt(i, [-0.15, 0.16, -0.06], 0.26, [0.6, 0, 0.5]), Nt(i, [0.16, 0.1, 0], 0.24, [1.2, 0, -0.4]);
  },
  skeleton_lie(i, t) {
    He(i, [0, 0.07, 0.36], 0.1, -1.2), Gi(i, [0, 0.07, 0.1], [-Math.PI / 2, 0, 0.2]), i.put("ball", "bone", N.boneOld, [0, 0.05, -0.14], [0.17, 0.08, 0.12]), Nt(i, [-0.08, 0.03, -0.36], 0.36, [Math.PI / 2, 0, 0.1 + gt(t, 2) * 0.2]), Nt(i, [0.08, 0.03, -0.34], 0.34, [Math.PI / 2, 0, -0.15]), Nt(i, [-0.22, 0.03, 0.12], 0.28, [Math.PI / 2, 0, 0.9]), Nt(i, [0.24, 0.03, 0.2], 0.26, [Math.PI / 2, 0, -1.3 + gt(t, 3)]);
  },
  skeleton_kneel(i) {
    Nt(i, [-0.07, 0.06, -0.1], 0.3, [Math.PI / 2, 0, 0]), Nt(i, [0.07, 0.06, -0.1], 0.3, [Math.PI / 2, 0, 0]), i.put("ball", "bone", N.boneOld, [0, 0.16, -0.18], [0.17, 0.1, 0.13]), Gi(i, [0, 0.22, 0.02], [1, 0, 0]), He(i, [0, 0.12, 0.22], 0.1, 1.2), Nt(i, [-0.12, 0.08, 0.16], 0.22, [1.4, 0, 0.2]), Nt(i, [0.12, 0.08, 0.16], 0.22, [1.4, 0, -0.2]);
  },
  barricade(i, t) {
    i.put("slab", "wood", N.wood, [0, 0.26, -0.2], [0.86, 0.5, 0.06], [0.08, gt(t, 1) * 0.2 - 0.1, 0]), i.put("cyl", "wood", N.woodOld, [-0.36, 0.24, -0.05], [0.05, 0.34, 0.05], [Math.PI / 2, 0, 0]), i.put("cyl", "wood", N.woodOld, [0.36, 0.24, -0.05], [0.05, 0.34, 0.05], [Math.PI / 2, 0, 0]);
    for (let s = 0; s < 3; s++)
      i.put("slab", "wood", st(N.wood, 0.85 + s * 0.12), [0, 0.1 + s * 0.16, -0.16], [0.82, 0.145, 0.025], [0.08, 0, 0]);
    i.put("slab", "wood", N.woodOld, [0, 0.26, -0.135], [0.07, 0.48, 0.025], [0.08, 0, -0.65]), i.put("box", "wood", st(N.wood, 1.2), [0.25, 0.16, 0.12], 0.3, [0, 0.4, 0]), i.put("slab", "wood", N.woodOld, [-0.15, 0.02, 0.25], [0.7, 0.03, 0.09], [0, 0.6, 0]), i.put("slab", "wood", N.woodOld, [-0.05, 0.045, 0.32], [0.6, 0.03, 0.08], [0, -0.3, 0]);
  },
  candle_out(i, t) {
    const s = 0.06 + gt(t, 1) * 0.08;
    i.put("cyl", "clay", N.wax, [0, s / 2, 0], [0.04, s, 0.04]), i.put("cyl", "dark", N.char, [0, s + 0.012, 0], [6e-3, 0.025, 6e-3]), i.put("cyl", "clay", st(N.wax, 0.9), [0, 4e-3, 0], [0.08, 8e-3, 0.08]);
  },
  shrine_broken(i, t) {
    i.put("box", "stone", st(i.stone, 0.85), [0, 0.22, 0], [0.42, 0.44, 0.34]), i.put("rock", "stone", i.stone, [0.12, 0.5, 0.02], 0.14), i.put("rock", "stone", st(i.stone, 0.8), [0.3, 0.06, 0.24], 0.12), i.put("cone", "stone", st(i.stone, 1.1), [-0.26, 0.07, 0.24], [0.12, 0.3, 0.12], [0, 0, Math.PI / 2 + gt(t, 4) * 0.3]), i.put("ball", "stone", st(i.stone, 1.08), [-0.42, 0.075, 0.24], [0.11, 0.12, 0.11]), i.put("slab", "stone", st(i.stone, 0.7), [-0.16, 0.08, 0.24], [0.035, 0.13, 0.14]), i.put("ring", "stone", st(i.stone, 1.15), [0, 0.3, 0.18], [0.12, 0.12, 0.04]);
  },
  bedroll(i) {
    i.put("slab", "cloth", N.cloth, [0, 0.025, 0], [0.42, 0.05, 0.9]), i.put("slab", "cloth", st(N.cloth, 1.15), [0, 0.054, -0.23], [0.32, 0.02, 0.22]), i.put("cyl", "cloth", st(N.cloth, 0.8), [0, 0.07, 0.4], [0.12, 0.42, 0.12], [0, 0, Math.PI / 2]);
    for (const t of [-0.13, 0.13]) i.put("slab", "cloth", N.clothDark, [t, 0.13, 0.4], [0.035, 0.012, 0.13]);
  },
  cold_fire(i, t) {
    for (let s = 0; s < 7; s++) {
      const e = s / 7 * Math.PI * 2;
      i.put("rock", "stone", st(i.stone, 0.7 + gt(t, s) * 0.3), [Math.cos(e) * 0.24, 0.04, Math.sin(e) * 0.24], 0.1);
    }
    i.put("cyl", "dark", N.ash, [0, 6e-3, 0], [0.36, 0.012, 0.36]), i.put("cyl", "dark", N.char, [0, 0.05, 0], [0.04, 0.3, 0.04], [Math.PI / 2, 0.5, 0.3]), i.put("cyl", "dark", N.char, [0.02, 0.05, 0.02], [0.035, 0.26, 0.035], [Math.PI / 2, 2.1, -0.3]);
  },
  pack(i) {
    i.put("box", "cloth", N.clothDark, [0, 0.13, 0], [0.26, 0.26, 0.18], [0.2, 0, 0]), i.put("slab", "cloth", N.cloth, [0, 0.22, 0.1], [0.24, 0.1, 0.025], [0.2, 0, 0]);
    for (const t of [-0.075, 0.075])
      i.put("slab", "cloth", st(N.clothDark, 0.65), [t, 0.15, 0.115], [0.025, 0.19, 0.018]), i.put("slab", "iron", N.iron, [t, 0.12, 0.127], [0.035, 0.025, 8e-3]);
    i.put("cyl", "cloth", N.cloth, [0, 0.29, -0.015], [0.065, 0.24, 0.065], [0, 0, Math.PI / 2]);
  },
  page(i) {
    i.put("slab", "cloth", 9275256, [0, 6e-3, 0], [0.18, 0.01, 0.24], [0, 0.3, 0]), i.put("rock", "stone", i.stone, [0.04, 0.035, 0.03], 0.07);
  },
  chains(i) {
    for (let t = 0; t < 2; t++) {
      const s = t ? 0.16 : -0.16;
      i.put("ring", "iron", N.iron, [s, 0.55, -0.44], [0.08, 0.08, 0.08]);
      for (let e = 0; e < 4; e++) i.put("ring", "iron", st(N.iron, 0.9), [s * (1 - e * 0.2), 0.45 - e * 0.11, -0.44 + e * 0.03], [0.05, 0.05, 0.05], [0, e % 2 ? Math.PI / 2 : 0, 0]);
      i.put("ring", "iron", N.iron, [s * 0.3, 0.02, -0.3], [0.08, 0.08, 0.08], [Math.PI / 2, 0, 0]);
    }
  },
  tally(i) {
    i.put("ring", "bone", N.chalk, [0, 0.72, -0.49], [0.1, 0.1, 0.01]), i.put("cone", "bone", N.chalk, [0, 0.72, -0.488], [0.04, 0.1, 0.01]);
    for (let t = 0; t < 2; t++) for (let s = 0; s < 6; s++) i.put("slab", "bone", N.chalk, [-0.15 + s * 0.06, 0.5 - t * 0.09, -0.488], [0.012, 0.06, 5e-3], [0, 0, 0.2]);
  },
  pick(i, t) {
    i.put("cyl", "wood", N.wood, [0, 0.03, 0], [0.03, 0.6, 0.03], [Math.PI / 2, 0, 0]), i.put("box", "iron", N.iron, [0, 0.035, 0.27], [0.075, 0.055, 0.07]);
    for (const s of [-1, 1]) i.put("cone", "iron", N.iron, [s * 0.1, 0.035, 0.27], [0.055, 0.2, 0.045], [0, 0, -s * (Math.PI / 2 + gt(t, 1) * 0.1)]);
  },
  lantern_crushed(i) {
    i.put("slab", "iron", N.iron, [0, 0.025, 0], [0.17, 0.025, 0.16], [0, 0.4, 0.1]), i.put("slab", "iron", N.iron, [0.02, 0.1, 0], [0.15, 0.025, 0.14], [0.25, 0.4, 0.3]);
    for (const t of [-0.06, 0.06]) i.put("cyl", "iron", N.iron, [t, 0.06, 0.055], [0.012, 0.1, 0.012], [0.3, 0, t < 0 ? 0.3 : -0.35]);
    i.put("ring", "iron", N.iron, [0, 0.11, 0], [0.06, 0.06, 0.06]), i.put("ball", "glass", 14209200, [0.12, 0.01, 0.08], [0.04, 0.01, 0.03]), i.put("ball", "glass", 14209200, [-0.1, 0.01, 0.1], [0.03, 0.01, 0.04]);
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
    i.put("slab", "wood", N.woodOld, [0, 0.02, 0], [0.34, 0.04, 0.34]), i.put("slab", "wood", N.wood, [-0.15, 0.14, 0], [0.035, 0.25, 0.34], [0, 0, 0.06]), i.put("slab", "wood", st(N.wood, 1.1), [0, 0.14, -0.15], [0.34, 0.25, 0.035]), i.put("slab", "wood", N.woodOld, [0.13, 0.09, 0], [0.035, 0.14, 0.3], [0, 0, -0.2]);
    for (const s of [0.07, 0.2]) i.put("slab", "wood", N.woodOld, [0, s, -0.13], [0.32, 0.025, 0.015]);
    i.put("slab", "wood", N.woodOld, [0.25, 0.015, 0.2], [0.36, 0.025, 0.08], [0, gt(t, 2) * 3, 0]), i.put("slab", "wood", N.woodOld, [-0.22, 0.015, 0.26], [0.32, 0.025, 0.07], [0, gt(t, 3) * 3, 0]), i.put("slab", "wood", st(N.woodOld, 0.8), [-0.05, 0.31, 0.05], [0.34, 0.025, 0.1], [0.4, 0.3, 0]);
  },
  chalk_circle(i) {
    for (let s = 0; s < 16; s++) {
      if (s === 3 || s === 4) continue;
      const e = s / 16 * Math.PI * 2;
      i.put("slab", "bone", N.chalk, [Math.cos(e) * 0.95, 4e-3, Math.sin(e) * 0.95], [0.38, 6e-3, 0.035], [0, -e + Math.PI / 2, 0]);
    }
    i.put("cyl", "bone", N.chalk, [0, 4e-3, 0], [0.12, 6e-3, 0.12]);
  },
  bone_pile(i, t) {
    for (let s = 0; s < 9; s++) {
      const e = gt(t, s) * Math.PI * 2, o = gt(t, s + 20) * 0.28;
      Nt(i, [Math.cos(e) * o, 0.03 + s % 3 * 0.03, Math.sin(e) * o], 0.2 + gt(t, s + 40) * 0.15, [Math.PI / 2, e, gt(t, s + 60) * 0.6], s % 2 ? N.bone : N.boneOld);
    }
    He(i, [0.05, 0.14, 0], 0.09, 0.8), He(i, [-0.18, 0.06, 0.15], 0.08, -0.6);
  },
  nest(i, t) {
    for (let s = 0; s < 14; s++) {
      const e = s / 14 * Math.PI * 2;
      i.put("cyl", "wood", st(7232058, 0.7 + gt(t, s) * 0.4), [Math.cos(e) * 0.3, 0.05, Math.sin(e) * 0.3], [0.025, 0.36, 0.025], [Math.PI / 2, -e + 0.4, 0.15]);
    }
    i.put("cyl", "cloth", 3945254, [0, 0.02, 0], [0.5, 0.03, 0.5]), He(i, [0.06, 0.07, -0.04], 0.07, 1.4);
  },
  lamp_pole(i) {
    i.put("cyl", "wood", N.wood, [0, 0.03, 0], [0.03, 0.95, 0.03], [Math.PI / 2, 0, 0]), i.put("ring", "iron", N.iron, [0, 0.04, 0.5], [0.05, 0.05, 0.05], [Math.PI / 2, 0, 0]), i.put("ring", "iron", N.bronze, [0.18, 0.01, -0.12], [0.05, 0.05, 0.05], [Math.PI / 2, 0, 0]);
  },
  desk(i) {
    i.put("slab", "wood", N.wood, [0, 0.5, -0.2], [0.8, 0.05, 0.42]);
    for (const [t, s] of [[-0.36, -0.38], [0.36, -0.38], [-0.36, -0.02], [0.36, -0.02]]) i.put("slab", "wood", N.woodOld, [t, 0.25, s], [0.05, 0.5, 0.05]);
    i.put("slab", "cloth", 10261893, [0.05, 0.53, -0.2], [0.34, 6e-3, 0.26], [0, 0.15, 0]), i.put("cyl", "dark", N.char, [-0.28, 0.56, -0.28], [0.05, 0.07, 0.05]);
  },
  table_long(i) {
    i.put("slab", "wood", N.wood, [0, 0.5, 0], [1.6, 0.06, 0.62]);
    for (const t of [-0.72, 0.72]) for (const s of [-0.24, 0.24]) i.put("slab", "wood", N.woodOld, [t, 0.25, s], [0.06, 0.5, 0.06]);
    i.put("slab", "cloth", 5910058, [0, 0.535, 0], [1.4, 8e-3, 0.3]);
  },
  goblet(i) {
    i.put("cyl", "iron", N.gold, [0, 0.58, 0], [0.045, 0.08, 0.045]), i.put("cyl", "iron", N.gold, [0, 0.54, 0], [0.06, 0.01, 0.06]);
  },
  chair_turned(i) {
    i.put("slab", "wood", N.wood, [0, 0.3, 0], [0.4, 0.05, 0.4]), i.put("slab", "wood", N.wood, [0, 0.62, -0.18], [0.4, 0.6, 0.05]);
    for (const [t, s] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) i.put("slab", "wood", N.woodOld, [t, 0.15, s], [0.04, 0.3, 0.04]);
  },
  shoes(i, t) {
    for (const s of [-0.07, 0.07])
      i.put("box", "cloth", 3812642, [s, 0.04, 0], [0.1, 0.08, 0.22], [0, gt(t, s > 0 ? 1 : 2) * 0.2 - 0.1, 0]), i.put("cyl", "dark", N.ash, [s, 0.085, -0.03], [0.07, 0.01, 0.09]);
  }
};
function ru(i, t) {
  const s = t.width;
  for (const e of t.stories ?? [])
    [...e.props, ...e.room?.awayProp ? [e.room.awayProp] : []].forEach((o, a) => {
      const n = Math.round(o.x), r = Math.round(o.y), l = r * s + n, d = n * 31 + r * 17 + a;
      i.atPoint(o.x, o.y, o.r, l), La[o.k]?.(i, d, o.v ?? 0);
    });
  [...t.strange?.props ?? [], ...t.meeting?.props ?? []].forEach((e, o) => {
    const a = Math.round(e.x), n = Math.round(e.y);
    i.atPoint(e.x, e.y, e.r, n * s + a), La[e.k]?.(i, a * 31 + n * 17 + o, e.v ?? 0);
  });
}
function pe(i, t) {
  const s = [];
  return i.rows.forEach((e, o) => [...e].forEach((a, n) => a === t && s.push({ x: i.x + n, y: i.y + o }))), s;
}
function lu(i, t, s, e, o) {
  const a = t.landmark;
  if (!a) return;
  const n = t.width, r = a.x + (a.w - 1) / 2, l = a.y + (a.h - 1) / 2, d = Math.round(l) * n + Math.round(r), c = a.w >= a.h, u = c ? 0 : Math.PI / 2, f = pe(a, "X");
  switch (a.id) {
    case "weeping_culvert": {
      const g = f[0], p = g.y * n + g.x;
      i.atPoint(g.x, g.y, 0, p), i.put("cyl", "stone", st(i.stone, 0.8), [0, 0.12, 0], [0.62, 0.24, 0.62]);
      for (let w = 0; w < 6; w++) i.put("cyl", "glass", N.water, [0, 0.35 + w * 0.22, 0], [0.26 - w * 0.012, 0.24, 0.2 - w * 0.01]);
      i.put("ring", "glass", 15398648, [0, 0.08, 0], [0.46, 0.46, 0.2], [Math.PI / 2, 0, 0]), i.put("ring", "glass", 15398648, [0, 0.05, 0], [0.7, 0.7, 0.14], [Math.PI / 2, 0, 0]), i.put("box", "stone", st(i.stone, 0.7), [0, 1.72, 0], [0.7, 0.26, 0.7]), i.put("ring", "dark", N.char, [0, 1.58, 0], [0.24, 0.24, 0.3], [Math.PI / 2, 0, 0]), i.put("slab", "dark", N.char, [0.42, 0.9, 0], [0.04, 1.3, 0.16]), e.push({ kind: "drip", x: g.x, y: 1.5, z: g.y, idx: p, color: N.water }), e.push({ kind: "drip", x: g.x + 0.12, y: 1.5, z: g.y - 0.08, idx: p, color: N.water }), s.push({ x: g.x, y: 0.4, z: g.y, idx: p, color: 10476774, size: 1.1, flick: 0.15 });
      for (const w of pe(a, "~")) o.push({ x: w.x, z: w.y, idx: w.y * n + w.x, scale: 2.1 });
      break;
    }
    case "sunken_bell": {
      const g = f[0], p = g.y * n + g.x;
      i.atPoint(g.x, g.y, 0.6, p), i.put("cone", "iron", N.bronze, [0, 0.3, 0], [0.9, 0.95, 0.9], [0, 0, 1.25]), i.put("ring", "iron", st(N.bronze, 0.85), [-0.42, 0.12, 0], [0.48, 0.48, 0.5], [0, Math.PI / 2, 0.3]), i.put("ring", "iron", st(N.bronze, 1.15), [0.05, 0.42, 0], [0.2, 0.2, 0.3], [0, Math.PI / 2, 0]), i.put("ball", "iron", N.iron, [-0.48, 0.1, 0.12], 0.16);
      for (let w = 0; w < 5; w++) i.put("ring", "iron", N.iron, [-0.4 + w * 0.08, 0.06 + w % 2 * 0.02, 0.18 + w * 0.03], 0.06, [0, w % 2 ? Math.PI / 2 : 0, 0]);
      s.push({ x: g.x, y: 0.2, z: g.y, idx: p, color: 9425092, size: 0.7, flick: 0.05 });
      break;
    }
    case "warden_gate": {
      for (const p of f) {
        const w = p.y * n + p.x;
        i.atPoint(p.x, p.y, u, w), i.put("box", "stone", st(i.stone, 0.9), [0, 0.68, 0], [0.98, 1.36, 0.6]), i.put("slab", "stone", st(i.stone, 0.7), [0, 0.06, 0], [1, 0.12, 0.7]);
      }
      const g = pe(a, "G")[0];
      if (g) {
        const p = g.y * n + g.x;
        i.atPoint(g.x, g.y, u, p), i.put("slab", "stone", st(i.stone, 1.1), [0, 1.46, 0], [(a.w >= a.h, 5), 0.22, 0.72]), i.put("box", "iron", N.iron, [0, 0.62, 0.08], [0.22, 0.26, 0.08]), i.put("ring", "iron", N.iron, [0, 0.8, 0.08], [0.1, 0.1, 0.1]);
        for (const w of [-0.37, 0.37])
          i.put("ring", "iron", N.bronze, [-0.12, 1.46, w], [0.07, 0.07, 0.04]), i.put("slab", "iron", N.bronze, [0.04, 1.46, w], [0.24, 0.035, 0.02]);
      }
      break;
    }
    case "gaol_beacon": {
      const g = f[0], p = g.y * n + g.x;
      i.atPoint(g.x, g.y, 0, p), i.put("cyl", "stone", st(i.stone, 0.75), [0, 0.08, 0], [0.9, 0.16, 0.9]), i.put("cyl", "stone", st(i.stone, 0.95), [0, 0.95, 0], [0.42, 1.6, 0.42]);
      for (const w of [0.4, 1, 1.55]) i.put("ring", "iron", N.iron, [0, w, 0], [0.24, 0.24, 0.2], [Math.PI / 2, 0, 0]);
      i.put("cyl", "iron", N.iron, [0, 1.8, 0], [0.5, 0.06, 0.5]);
      for (let w = 0; w < 6; w++) {
        const x = w / 6 * Math.PI * 2;
        i.put("cyl", "iron", N.iron, [Math.cos(x) * 0.22, 2, Math.sin(x) * 0.22], [0.025, 0.38, 0.025]);
      }
      i.put("cone", "iron", st(N.iron, 0.8), [0, 2.3, 0], [0.56, 0.26, 0.56]), i.put("cyl", "dark", N.char, [0, 1.88, 0], [0.04, 0.08, 0.04]), i.put("cyl", "dark", N.ash, [0, 1.84, 0], [0.3, 0.02, 0.3]);
      break;
    }
    case "broken_span": {
      for (const p of pe(a, "b")) {
        const w = p.y * n + p.x, x = c ? Math.sign(r - p.x) : 0, v = c ? 0 : Math.sign(l - p.y);
        i.atPoint(p.x, p.y, Math.atan2(x, v), w), i.put("slab", "stone", st(i.stone, 0.9), [0, -0.04, 0.55], [0.8, 0.16, 1.1]);
        for (const M of [-0.36, 0.36])
          i.put("slab", "stone", st(i.stone, 0.8), [M, 0.18, 0.4], [0.1, 0.3, 0.8]), i.put("cyl", "stone", st(i.stone, 0.7), [M, 0.2, 0.02], [0.14, 0.4, 0.14]);
        i.put("rock", "stone", st(i.stone, 0.7), [0.2, -0.02, 1.12], 0.2), i.put("rock", "stone", st(i.stone, 0.6), [-0.15, -0.08, 1.15], 0.16), i.put("rock", "stone", st(i.stone, 0.75), [0, -0.3, 1], 0.22);
      }
      const g = pe(a, "b")[0];
      g && (i.atPoint(g.x, g.y, 0, g.y * n + g.x), i.put("ring", "stone", st(i.stone, 1.25), [0, 0.32, 0.03], [0.08, 0.08, 0.03], [Math.PI / 2, 0, 0]));
      break;
    }
    case "glimmer_garden": {
      const g = pe(a, "*");
      for (const p of [...pe(a, '"'), ...pe(a, ",")]) {
        const w = p.y * n + p.x, x = g.reduce((M, I) => Math.hypot(I.x - p.x, I.y - p.y) < Math.hypot(M.x - p.x, M.y - p.y) ? I : M, g[0]), v = Math.atan2(x.x - p.x, x.y - p.y);
        for (let M = 0; M < 3; M++) {
          const I = (gt(w, M) - 0.5) * 0.6, E = (gt(w, M + 7) - 0.5) * 0.6;
          i.atPoint(p.x + I, p.y + E, v, w);
          const W = 0.3 + gt(w, M + 3) * 0.3;
          i.put("cyl", "bone", 12175552, [0, W / 2, 0.04], [0.02, W, 0.02], [0.35, 0, 0]), i.put("ball", "glow", 7327712, [0, W, 0.12], 0.06);
        }
      }
      for (const p of g) s.push({ x: p.x, y: 0.5, z: p.y, idx: p.y * n + p.x, color: N.cyan, size: 1.2, flick: 0.1 });
      e.push({ kind: "magic", x: r, y: 0.2, z: l, idx: d, color: N.cyan });
      break;
    }
    case "sovereign_likeness": {
      const g = f.reduce((M, I) => M + I.x, 0) / f.length, p = f.reduce((M, I) => M + I.y, 0) / f.length, w = Math.round(p) * n + Math.round(g), x = t.rooms[a.roomId], v = x ? Math.atan2(x.x + x.w / 2 - g, x.y + x.h / 2 - p) : 0;
      i.atPoint(g, p, v, w), i.put("box", "stone", st(i.stone, 0.75), [0, 0.22, 0], [1.7, 0.44, 1.7]), i.put("slab", "iron", N.gold, [0, 0.45, 0.86], [1.5, 0.05, 0.03]), i.put("cone", "stone", st(i.stone, 1.05), [0, 1.2, 0], [1, 1.55, 0.9]), i.put("ball", "stone", st(i.stone, 1.05), [0, 1.95, 0], [0.8, 0.35, 0.55]), i.put("ball", "stone", st(i.stone, 1.1), [0, 2.28, 0.02], [0.32, 0.36, 0.32]), i.put("rock", "stone", st(i.stone, 0.85), [0, 2.48, 0], [0.26, 0.1, 0.26]), i.put("cyl", "stone", st(i.stone, 1.05), [0.3, 1.85, 0.4], [0.12, 0.7, 0.12], [1.25, 0, -0.25]), i.put("box", "stone", st(i.stone, 1.1), [0.36, 1.72, 0.76], [0.2, 0.06, 0.24]), s.push({ x: g, y: 0.6, z: p, idx: w, color: 16764794, size: 0.9, flick: 0.5 });
      break;
    }
    case "quiet_library": {
      const g = pe(a, "l")[0];
      if (g) {
        const p = g.y * n + g.x;
        i.atPoint(g.x, g.y, u, p), i.put("cyl", "wood", N.wood, [0, 0.22, 0], [0.08, 0.44, 0.08]), i.put("slab", "wood", N.wood, [0, 0.46, 0], [0.42, 0.04, 0.32], [0.35, 0, 0]), i.put("slab", "cloth", 13221798, [0, 0.49, 0.01], [0.36, 0.01, 0.26], [0.35, 0, 0]), i.put("cyl", "clay", 6969928, [0.2, 0.05, -0.18], [0.1, 0.1, 0.1]), s.push({ x: g.x, y: 0.5, z: g.y, idx: p, color: 15260864, size: 0.5, flick: 0 });
      }
      e.push({ kind: "dust", x: r, y: 1.2, z: l, idx: d, color: 14209216 });
      break;
    }
    case "ember_choir": {
      const g = f.reduce((p, w) => Math.hypot(p.x - r, p.y - l) < Math.hypot(w.x - r, w.y - l) ? p : w, f[0]);
      for (const p of f) {
        const w = p.y * n + p.x;
        if (p === g) {
          i.atPoint(p.x, p.y, 0, w), i.put("cyl", "iron", N.iron, [0, 0.3, 0], [0.12, 0.6, 0.12]), i.put("cyl", "iron", st(N.iron, 0.85), [0, 0.66, 0], [0.62, 0.14, 0.62]), i.put("rock", "dark", N.ash, [0, 0.74, 0], [0.46, 0.08, 0.46]), i.put("rock", "dark", N.char, [0.1, 0.78, 0.05], 0.1);
          continue;
        }
        i.atPoint(p.x, p.y, Math.atan2(g.x - p.x, g.y - p.y), w), i.put("box", "stone", st(i.stone, 0.85), [0, 0.18, -0.05], [0.46, 0.36, 0.5]), i.put("cone", "stone", st(i.stone, 0.95), [0, 0.6, 0], [0.48, 0.62, 0.42]), i.put("ball", "stone", st(i.stone, 1), [0, 0.98, 0.05], 0.24), i.put("ball", "dark", N.char, [0, 0.94, 0.16], [0.07, 0.09, 0.04]), i.put("cyl", "dark", N.ash, [0, 5e-3, 0.25], [0.3, 0.01, 0.2]);
      }
      e.push({ kind: "ember", x: g.x, y: 0.8, z: g.y, idx: g.y * n + g.x, color: 16752736 }), s.push({ x: g.x, y: 0.78, z: g.y, idx: g.y * n + g.x, color: 16747082, size: 0.55, flick: 0.6 });
      break;
    }
    case "heart_gate": {
      const [g, p] = f;
      if (!g || !p) break;
      const w = (g.x + p.x) / 2, x = (g.y + p.y) / 2, v = Math.round(x) * n + Math.round(w), M = Math.hypot(p.x - g.x, p.y - g.y) / 2, I = Math.atan2(p.x - g.x, p.y - g.y) + Math.PI / 2;
      i.atPoint(w, x, I, v), i.put("ring", "iron", N.glassDark, [0, 0, 0], [M * 2, M * 2.3, 1.6]);
      for (const E of [-M, M]) i.put("box", "iron", N.glassDark, [E, 0.3, 0], [0.42, 0.6, 0.42]);
      for (let E = 0; E < 5; E++) {
        const W = 0.25 + E * 0.12;
        i.put("slab", "glow", N.ember, [Math.cos(Math.PI * W) * M * 1.06, Math.sin(Math.PI * W) * M * 1.13, 0.1], [0.06, 0.24, 0.02], [0, 0, Math.PI * W + (E % 2 ? 0.5 : -0.4)]);
      }
      s.push({ x: w, y: M * 1.1, z: x, idx: v, color: N.ember, size: 1.3, flick: 0.35 }), e.push({ kind: "ember", x: w, y: 0.3, z: x, idx: v, color: N.ember });
      break;
    }
  }
}
function hu(i) {
  const t = /* @__PURE__ */ new Set();
  i.strange && t.add(i.strange.y * i.width + i.strange.x), i.meeting && t.add(i.meeting.y * i.width + i.meeting.x);
  const s = i.landmark;
  if (!s) return t;
  for (const e of pe(s, "X")) t.add(e.y * i.width + e.x);
  return t;
}
const Ba = {
  // camp = an expedition that got this far and no further; ritual = a chalk circle someone drew down here
  sewers: { flooded: 4, storage: 3, plain: 2, shrine: 1, guardpost: 1, collapsed: 1, burial: 0.5, camp: 1.2, ritual: 0.3 },
  prison: { cells: 4, guardpost: 3, plain: 2, storage: 1.5, burial: 1, collapsed: 1, flooded: 0.5, camp: 1, ritual: 0.6 },
  caves: { collapsed: 4, plain: 2, flooded: 1.5, burial: 1.5, storage: 1, shrine: 1, camp: 1.5, ritual: 0.8 },
  metropolis: { shrine: 3, burial: 2.5, plain: 2, storage: 1.5, guardpost: 1.5, collapsed: 1, camp: 0.8, ritual: 1.5 },
  halls: { burial: 3, shrine: 3, collapsed: 2.5, plain: 1.5, guardpost: 1, storage: 0.5, camp: 0.6, ritual: 2 }
}, cu = {
  sewers: 10479832,
  prison: 12109055,
  caves: 9433343,
  metropolis: 16767114,
  halls: 16743018
}, Ea = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0]
];
function xt(i, t, s, e) {
  let o = i * 374761393 + t * 668265263 + s * 2246822519 + e * 3266489917 >>> 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177) >>> 0, ((o ^ o >>> 16) >>> 0) / 4294967296;
}
function G0(i) {
  const t = i.seed;
  return typeof t == "number" ? t >>> 0 : i.depth * 7919;
}
const du = {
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
}, uu = {
  collapsed: "collapsed",
  armory: "guardpost",
  nest: "storage",
  ritual: "ritual",
  sanctuary: "shrine",
  crypt: "burial",
  cells: "cells",
  flooded: "flooded"
}, pu = /* @__PURE__ */ new Set(["standard", "trap", "statue", "timed_arena", "cursed_vault"]);
function fu(i) {
  const t = /* @__PURE__ */ new Map(), s = G0(i), e = i.width;
  for (const o of i.rooms) {
    const a = du[o.kind];
    if (a) {
      t.set(o.id, a);
      continue;
    }
    if (o.landmark || o.story) {
      t.set(o.id, "plain");
      continue;
    }
    const n = o.feature ? uu[o.feature] : void 0;
    if (n) {
      t.set(o.id, n);
      continue;
    }
    if (!pu.has(o.kind)) {
      t.set(o.id, "plain");
      continue;
    }
    let r = 0;
    for (let v = o.y; v < o.y + o.h; v++) for (let M = o.x; M < o.x + o.w; M++) i.tiles[v * e + M]?.type === B.Water && r++;
    if (r / (o.w * o.h) >= 0.18 && xt(o.x, o.y, s, 7) < (i.region === "sewers" ? 0.85 : 0.5)) {
      t.set(o.id, "flooded");
      continue;
    }
    const d = Ba[i.region] ?? Ba.sewers, c = ((i.depth - 1) % 5 + 5) % 5 / 4, u = Object.entries(d).map(([v, M]) => [v, v === "collapsed" ? M * (1 + c * 0.7) : v === "plain" ? M * (1 - c * 0.4) : v === "camp" ? M * (1 + c * 0.5) : M]), f = o.w * o.h < 12, g = u.filter(([v]) => !(f && (v === "burial" || v === "shrine" || v === "ritual"))), p = g.reduce((v, [, M]) => v + M, 0);
    let w = xt(o.x * 3 + o.w, o.y * 5 + o.h, s, i.depth) * p, x = "plain";
    for (const [v, M] of g)
      if (w -= M, w <= 0) {
        x = v;
        break;
      }
    t.set(o.id, x);
  }
  return t;
}
const mu = {
  box: () => new V(1, 1, 1),
  slab: () => new h.BoxGeometry(1, 1, 1),
  cyl: () => new h.CylinderGeometry(0.5, 0.5, 1, 12),
  ball: () => new h.SphereGeometry(0.5, 12, 8),
  rock: () => new h.DodecahedronGeometry(0.5, 0),
  ring: () => new h.TorusGeometry(0.5, 0.12, 6, 14),
  cone: () => new h.ConeGeometry(0.5, 1, 8),
  // whole props baked into one piece, standing on y = 0 (use with 'timber', which reads their painted shades)
  cask: Xl,
  crate: Yl
}, gu = {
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
class wu {
  constructor(t) {
    b(this, "parts", []);
    b(this, "base", new h.Matrix4());
    b(this, "o", new h.Object3D());
    b(this, "idx", 0);
    b(this, "cut");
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
    const d = this.base.clone().multiply(l.matrix);
    this.parts.push({ geo: t, mat: s, m: d, col: new h.Color(e), idx: this.idx, cut: r ? this.cut : void 0 });
  }
  /** World position of a local point (for glows and emitters). */
  world(t) {
    return new h.Vector3(t[0], t[1], t[2]).applyMatrix4(this.base);
  }
  get stone() {
    return this.stoneHex;
  }
}
function mt(i, t, s = 0.2) {
  return new h.Color(i).multiplyScalar(1 - s / 2 + t * s).getHex();
}
function yu(i, t) {
  const s = 1 + Math.floor(t(1) * 3);
  let e = 0;
  for (let o = 0; o < s; o++) {
    const a = (o === 0 ? 0.38 : 0.3) + t(2 + o) * 0.06, n = (t(5 + o) - 0.5) * 0.3, r = mt(o % 2 ? nt.woodPale : nt.wood, t(9 + o));
    if (i.put("crate", "timber", r, [n, e, 0.06 + a / 2], a, [0, (t(12 + o) - 0.5) * 0.5, 0]), e += a * 1.05, t(20 + o) < 0.35) break;
  }
  t(30) < 0.5 && (i.put("slab", "wood", mt(nt.woodPale, t(31)), [0.35, 0.012, 0.45], [0.4, 0.02, 0.08], [0, t(32) * 3, 0]), i.put("slab", "wood", mt(nt.wood, t(33)), [0.3, 0.012, 0.36], [0.36, 0.02, 0.07], [0, t(34) * 3, 0]));
}
function Mu(i, t) {
  const s = 2 + Math.floor(t(1) * 3);
  for (let e = 0; e < s; e++) {
    const o = (e - (s - 1) / 2) * 0.2 + (t(2 + e) - 0.5) * 0.06, a = 0.2 + t(6 + e) * 0.06, n = mt(nt.cloth, t(9 + e), 0.3);
    i.put("ball", "cloth", n, [o, a * 0.42, 0.14 + t(12 + e) * 0.06], [a, a * 0.85, a * 0.9]), i.put("ball", "cloth", n, [o, a * 0.88, 0.14 + t(12 + e) * 0.06], [a * 0.35, a * 0.3, a * 0.35]);
  }
  t(20) < 0.5 && i.put("ball", "cloth", nt.straw, [0.15, 0.01, 0.38], [0.32, 0.02, 0.2], [0, t(21) * 3, 0]);
}
function xu(i, t) {
  const s = 1 + Math.floor(t(1) * 2);
  for (let e = 0; e < s; e++) {
    const o = (e - (s - 1) / 2) * 0.36, a = mt(nt.woodDark, t(2 + e));
    if (e === 1 && t(5) < 0.5) {
      i.put("cask", "timber", a, [o, 0.17, 0.1], 1, [Math.PI / 2, 0, t(6) - 0.5]), i.put("slab", "wood", a, [o + 0.2, 0.01, 0.55], [0.06, 0.02, 0.36], [0, t(7) * 3, 0]);
      continue;
    }
    i.put("cask", "timber", a, [o, 0, 0.2], 1, [0, t(8 + e) * 6, 0]);
  }
  t(10) < 0.5 && i.put("ring", "cloth", 9074e3, [0.42, 0.02, 0.42], [0.2, 0.2, 0.5], [Math.PI / 2, 0, 0]);
}
function Oa(i, t) {
  i.put("cyl", "iron", nt.rust, [(t(1) - 0.5) * 0.4, 0.34, 0.06], [0.16, 0.18, 0.16], [Math.PI / 2, 0, 0], !0), i.put("ring", "iron", 5913130, [(t(1) - 0.5) * 0.4, 0.34, 0.15], [0.18, 0.18, 0.3], [0, 0, 0], !0), i.put("ball", "cloth", 3099186, [(t(1) - 0.5) * 0.4, 8e-3, 0.2], [0.3, 0.015, 0.22]);
}
function Wa(i, t) {
  for (let s = 0; s < 4; s++)
    i.put("rock", "stone", mt(12104870, t(s)), [(t(4 + s) - 0.5) * 0.7, 0.02 + t(8 + s) * 0.35, 0.025], [0.12, 0.06 + t(12 + s) * 0.1, 0.04], [0, 0, t(16 + s)], !0);
}
function bu(i, t, s, e, o) {
  const a = i.stone;
  i.put("box", "stone", mt(a, t(1), 0.1), [0, 0.2, 0.22], [0.72, 0.4, 0.34]), i.put("box", "stone", mt(a, t(2), 0.1), [0, 0.43, 0.22], [0.84, 0.06, 0.42]), i.put("slab", "cloth", t(3) < 0.5 ? 5906992 : 2898522, [0, 0.462, 0.22], [0.26, 0.012, 0.44]), i.put("slab", "cloth", t(3) < 0.5 ? 5906992 : 2898522, [0, 0.3, 0.442], [0.26, 0.3, 8e-3]), i.put("cyl", "stone", mt(a, t(4), 0.1), [0, 0.6, 0.1], [0.16, 0.26, 0.14]), i.put("ball", "stone", mt(a, t(5), 0.1), [0, 0.78, 0.1], [0.12, 0.13, 0.12]), i.put("cone", "stone", mt(a, t(6), 0.1), [0, 0.84, 0.09], [0.16, 0.12, 0.15]), i.put("cyl", "iron", 6969914, [0, 0.49, 0.3], [0.16, 0.04, 0.16]);
  const n = 3 + Math.floor(t(7) * 3);
  for (let l = 0; l < n; l++) {
    const d = (l / (n - 1) - 0.5) * 0.68 + (t(8 + l) - 0.5) * 0.04, c = 0.05 + t(14 + l) * 0.1, u = 0.16 + l % 2 * 0.14;
    i.put("cyl", "wax", nt.wax, [d, 0.465 + c / 2, u], [0.035, c, 0.035]);
    const f = i.world([d, 0.5 + c, u]);
    s.push({ x: f.x, y: f.y, z: f.z, idx: i.idx, color: 16757594, size: 0.55, flick: 0.9 });
  }
  const r = i.world([0, 0.9, 0.12]);
  e.push({ kind: "magic", x: r.x, y: r.y, z: r.z, idx: i.idx, color: o }), s.push({ x: r.x, y: 0.75, z: r.z, idx: i.idx, color: o, size: 1.1, flick: 0.15 });
  for (const l of [-0.22, 0.22]) i.put("cyl", "stone", mt(a, t(20), 0.15), [l, 0.02, 0.62], [0.2, 0.04, 0.16]);
}
function ws(i, t, s) {
  const e = 2 + Math.floor(t(1) * 4);
  for (let o = 0; o < e; o++) {
    const a = (t(2 + o) - 0.5) * 0.6, n = 0.06 + t(8 + o) * 0.16, r = 0.04 + t(14 + o) * 0.12;
    if (i.put("cyl", "wax", nt.wax, [a, r / 2, n], [0.04, r, 0.04]), i.put("cyl", "wax", nt.wax, [a, 3e-3, n], [0.09, 6e-3, 0.09]), t(20 + o) < 0.7) {
      const l = i.world([a, r + 0.03, n]);
      s.push({ x: l.x, y: l.y, z: l.z, idx: i.idx, color: 16757594, size: 0.5, flick: 1 });
    }
  }
}
function Su(i, t) {
  const s = (t(1) - 0.5) * 0.3;
  if (i.put("slab", "cloth", mt(6116416, t(2), 0.3), [0, 0.02, 0.3], [0.78, 0.04, 0.34], [0, s, 0]), i.put("cyl", "cloth", mt(7299656, t(3), 0.3), [-0.36, 0.07, 0.3], [0.12, 0.34, 0.12], [Math.PI / 2, s, 0]), i.put("box", "cloth", mt(5916208, t(4), 0.25), [0.42, 0.13, 0.12], [0.24, 0.26, 0.16], [0.12, (t(5) - 0.5) * 0.6, 0.05]), i.put("slab", "cloth", 4141346, [0.42, 0.27, 0.13], [0.24, 0.02, 0.17], [0.3, 0, 0]), t(6) < 0.6)
    for (let e = 0; e < 3; e++) i.put("slab", "wax", mt(13616035, t(7 + e), 0.2), [0.1 + t(10 + e) * 0.4, 6e-3, 0.45 + t(13 + e) * 0.12], [0.1, 4e-3, 0.13], [0, t(16 + e) * 3, 0]);
}
function vu(i, t) {
  i.put("cyl", "dark", 2762018, [0, 6e-3, 0.42], [0.32, 0.012, 0.32]);
  const e = 7;
  for (let o = 0; o < e; o++) {
    const a = o / e * Math.PI * 2 + t(1);
    i.put("rock", "stone", mt(nt.stoneDark, t(2 + o)), [Math.cos(a) * 0.2, 0.035, 0.42 + Math.sin(a) * 0.2], [0.09, 0.07, 0.08], [t(9 + o), t(12 + o) * 3, 0]);
  }
  for (let o = 0; o < 3; o++) i.put("cyl", "dark", 1841174, [(t(20 + o) - 0.5) * 0.12, 0.025, 0.42 + (t(23 + o) - 0.5) * 0.12], [0.028, 0.26, 0.028], [Math.PI / 2, t(26 + o) * 3, 0.2]);
  t(30) < 0.6 && i.put("cyl", "iron", nt.iron, [0.34, 0.07, 0.2], [0.16, 0.14, 0.16], [Math.PI / 2 - 0.2, t(31) * 3, 0]);
}
function Pu(i, t) {
  i.put("box", "iron", nt.iron, [-0.25, 0.09, 0.14], [0.11, 0.16, 0.11]), i.put("cone", "iron", nt.iron, [-0.25, 0.2, 0.14], [0.08, 0.07, 0.08]), i.put("ring", "iron", nt.rust, [-0.25, 0.25, 0.14], [0.05, 0.05, 0.05]), t(1) < 0.55 ? (i.put("slab", "iron", 9080468, [0.18, 0.18, 0.18], [0.05, 0.34, 0.012], [0, 0, (t(2) - 0.5) * 0.25]), i.put("slab", "iron", nt.rust, [0.18, 0.36, 0.18], [0.18, 0.03, 0.03], [0, 0, (t(2) - 0.5) * 0.25]), i.put("cyl", "wood", nt.woodDark, [0.18, 0.43, 0.18], [0.025, 0.12, 0.025])) : i.put("ring", "cloth", 9074e3, [0.2, 0.02, 0.3], [0.2, 0.2, 0.5], [Math.PI / 2, 0, 0]);
}
function ku(i, t, s, e, o) {
  i.put("ring", "bone", o, [0, 6e-3, 0], [s, s, 0.05], [Math.PI / 2, 0, 0]), i.put("ring", "bone", o, [0, 6e-3, 0], [s * 0.72, s * 0.72, 0.035], [Math.PI / 2, 0, 0]);
  const a = 5;
  for (let n = 0; n < a; n++) {
    const r = n / a * Math.PI * 2 + t(1), l = Math.cos(r) * s * 0.5, d = Math.sin(r) * s * 0.5, c = (n + 2) / a * Math.PI * 2 + t(1), u = Math.cos(c) * s * 0.5, f = Math.sin(c) * s * 0.5, g = Math.hypot(u - l, f - d);
    i.put("slab", "bone", o, [(l + u) / 2, 5e-3, (d + f) / 2], [g, 3e-3, 0.025], [0, -Math.atan2(f - d, u - l), 0]);
    const p = 0.03 + t(4 + n) * 0.05;
    if (i.put("cyl", "wax", nt.wax, [l, p / 2, d], [0.035, p, 0.035]), t(10 + n) < 0.35) {
      const w = i.world([l, p + 0.025, d]);
      e.push({ x: w.x, y: w.y, z: w.z, idx: i.idx, color: 16755021, size: 0.42, flick: 1 });
    }
  }
}
function Va(i, t) {
  for (const e of [-0.3, 0.3]) i.put("box", "wood", nt.woodDark, [e, 0.32, 0.1], [0.05, 0.64, 0.05]);
  i.put("box", "wood", nt.woodDark, [0, 0.56, 0.1], [0.66, 0.05, 0.05]), i.put("box", "wood", nt.woodDark, [0, 0.12, 0.1], [0.66, 0.04, 0.05]);
  const s = 1 + Math.floor(t(1) * 3);
  for (let e = 0; e < s; e++) {
    const o = -0.18 + e * 0.18, a = (t(2 + e) - 0.5) * 0.12;
    i.put("cyl", "wood", nt.wood, [o, 0.44, 0.13], [0.024, 0.86, 0.024], [0.08, 0, a]), i.put("cone", "iron", nt.iron, [o - a * 0.45, 0.92, 0.165], [0.045, 0.12, 0.03], [0.08, 0, a]);
  }
  t(9) < 0.6 && i.put("cyl", "wood", nt.wood, [0.05, 0.02, 0.5], [0.024, 0.9, 0.024], [0, t(10) * 0.6 - 0.3, Math.PI / 2]);
}
function Iu(i, t) {
  const s = (t(1) - 0.5) * 0.5;
  i.put("box", "wood", mt(nt.wood, t(2)), [0, 0.26, 0.3], [0.78, 0.5, 0.05], [0, s, 0]);
  for (const e of [-0.3, 0.3])
    for (const o of [0.08, 0.44]) i.put("cyl", "wood", nt.woodDark, [e, o, 0.12], [0.04, 0.34, 0.04], [Math.PI / 2, 0, 0]);
  i.put("cyl", "wood", nt.woodPale, [0.4, 0.1, 0.58], [0.2, 0.04, 0.2], [Math.PI / 2, t(3), 0]), i.put("ball", "iron", nt.iron, [-0.32, 0.05, 0.56], [0.16, 0.13, 0.17], [0.3, t(4) * 3, 0]), i.put("slab", "bone", nt.bone, [-0.05, 0.015, 0.6], 0.03, [0, t(5), 0]), i.put("slab", "bone", nt.bone, [0.02, 0.015, 0.64], 0.03, [0, t(6), 0]), i.put("cyl", "iron", 6971216, [0.15, 0.06, 0.52], [0.07, 0.11, 0.07], [Math.PI / 2, 0, t(7)]);
}
function $a(i, t, s, e, o) {
  for (let r = 0; r < 3; r++) {
    const l = r / 3 * Math.PI * 2;
    i.put("cyl", "iron", nt.iron, [Math.cos(l) * 0.09, 0.2, 0.3 + Math.sin(l) * 0.09], [0.022, 0.42, 0.022], [Math.sin(l) * 0.25, 0, -Math.cos(l) * 0.25]);
  }
  i.put("cyl", "iron", 3816770, [0, 0.42, 0.3], [0.3, 0.09, 0.3]), i.put("ring", "iron", 3816770, [0, 0.46, 0.3], [0.3, 0.3, 0.25], [Math.PI / 2, 0, 0]);
  for (let r = 0; r < 4; r++) i.put("rock", "dark", o ? 5904904 : 2761760, [(t(1 + r) - 0.5) * 0.14, 0.48, 0.3 + (t(5 + r) - 0.5) * 0.14], 0.07);
  const n = i.world([0, 0.52, 0.3]);
  o ? (s.push({ x: n.x, y: n.y + 0.05, z: n.z, idx: i.idx, color: 16747050, size: 1.4, flick: 1 }), e.push({ kind: "ember", x: n.x, y: n.y, z: n.z, idx: i.idx, color: 16752704 })) : s.push({ x: n.x, y: n.y, z: n.z, idx: i.idx, color: 11024912, size: 0.45, flick: 0.4 });
}
function Na(i, t, s) {
  const e = i.stone, o = 8 + Math.floor(t(1) * 7);
  for (let n = 0; n < o; n++) {
    const r = t(2 + n) * Math.PI, l = Math.sqrt(t(30 + n)) * 0.5, d = 0.1 + t(60 + n) * 0.2 * (1 - l);
    i.put("rock", "stone", mt(e, t(90 + n), 0.3), [Math.cos(r) * l * 0.9, d * 0.35, 0.05 + Math.sin(r) * l * 0.75], [d, d * 0.7, d * 0.9], [t(120 + n) * 3, t(150 + n) * 6, 0]);
  }
  t(200) < 0.6 ? i.put("cyl", "stone", mt(e, t(201), 0.1), [(t(202) - 0.5) * 0.3, 0.16, 0.48], [0.32, 0.42, 0.32], [Math.PI / 2, 0, t(203) * 3]) : i.put("box", "wood", nt.woodDark, [(t(204) - 0.5) * 0.3, 0.45, 0.32], [0.12, 1, 0.12], [0.62, 0, (t(205) - 0.5) * 0.4]);
  const a = i.world([0, 1.15, 0.3]);
  s.push({ kind: "dust", x: a.x, y: a.y, z: a.z, idx: i.idx, color: 12103064 });
}
function Cu(i, t) {
  const s = i.stone;
  i.put("box", "stone", mt(s, t(1), 0.1), [0, 0.18, 0.24], [0.9, 0.36, 0.4]), i.put("box", "stone", mt(s, t(1), 0.1), [0, 0.03, 0.24], [0.96, 0.06, 0.46]);
  const e = t(2) < 0.45;
  i.put("box", "stone", mt(s, t(3), 0.08), [e ? 0.14 : 0, 0.39, e ? 0.3 : 0.24], [0.94, 0.07, 0.46], [0, e ? 0.22 : 0, 0]), i.put("box", "stone", mt(s, t(4), 0.1), [e ? 0.14 : 0, 0.45, e ? 0.3 : 0.24], [0.6, 0.05, 0.16], [0, e ? 0.22 : 0, 0]), i.put("ball", "stone", mt(s, t(5), 0.1), [(e ? 0.14 : 0) - 0.32, 0.47, e ? 0.27 : 0.24], [0.1, 0.06, 0.12]), e && i.put("slab", "dark", nt.niche, [-0.2, 0.425, 0.2], [0.5, 5e-3, 0.26]);
}
function Tu(i, t) {
  for (let s = 0; s < 2; s++)
    for (let e = 0; e < 2; e++) {
      const o = (e - 0.5) * 0.44, a = 0.36 + s * 0.36;
      i.put("slab", "stone", mt(i.stone, t(40 + s * 2 + e), 0.1), [o, a - 0.115, 0.02], [0.42, 0.04, 0.05], [0, 0, 0], !0), i.put("slab", "stone", mt(i.stone, t(44 + s * 2 + e), 0.1), [o, a + 0.115, 0.02], [0.42, 0.04, 0.05], [0, 0, 0], !0), i.put("slab", "dark", nt.niche, [o, a, 5e-3], [0.34, 0.19, 0.02], [0, 0, 0], !0), t(s * 2 + e) < 0.6 && (i.put("ball", "bone", nt.bone, [o + (t(5 + e) - 0.5) * 0.1, a - 0.04, 0.04], [0.08, 0.075, 0.09], [0, 0, 0], !0), i.put("slab", "dark", 1709586, [o + (t(5 + e) - 0.5) * 0.1 - 0.018, a - 0.035, 0.082], [0.018, 0.018, 5e-3], [0, 0, 0], !0), i.put("slab", "dark", 1709586, [o + (t(5 + e) - 0.5) * 0.1 + 0.018, a - 0.035, 0.082], [0.018, 0.018, 5e-3], [0, 0, 0], !0));
    }
}
function js(i, t) {
  const s = 1 + Math.floor(t(1) * 3);
  for (let e = 0; e < s; e++) {
    const o = (t(2 + e) - 0.5) * 0.6, a = 0.1 + t(6 + e) * 0.1;
    t(10 + e) < 0.3 ? (i.put("ball", "clay", mt(nt.clay, t(14 + e)), [o, 0.06, a + 0.1], [0.2, 0.14, 0.17], [0, 0, Math.PI / 2]), i.put("slab", "clay", mt(nt.clay, t(18 + e)), [o + 0.14, 8e-3, a + 0.22], [0.08, 0.012, 0.06], [0, t(22 + e) * 3, 0])) : (i.put("ball", "clay", mt(nt.clay, t(14 + e)), [o, 0.12, a], [0.2, 0.22, 0.2]), i.put("cyl", "clay", mt(nt.clay, t(14 + e)), [o, 0.25, a], [0.1, 0.06, 0.1]));
  }
  i.put("ball", "bone", nt.bone, [0.2, 0.04, 0.42], [0.08, 0.075, 0.09], [0.3, t(30) * 3, 0]);
  for (let e = 0; e < 3; e++) i.put("cyl", "bone", mt(nt.bone, t(31 + e)), [(t(34 + e) - 0.5) * 0.5, 0.012, 0.32 + t(37 + e) * 0.2], [0.022, 0.24, 0.022], [Math.PI / 2, 0, t(40 + e) * 3]);
}
function _u(i, t) {
  for (let e = 0; e < 5; e++) i.put("ball", "cloth", mt(nt.straw, t(e), 0.3), [(t(5 + e) - 0.5) * 0.6, 0.02, 0.22 + (t(10 + e) - 0.5) * 0.18], [0.3, 0.05, 0.22], [0, t(15 + e) * 3, 0]);
  t(20) < 0.6 && (i.put("cyl", "wood", nt.woodDark, [0.35, 0.09, 0.12], [0.16, 0.18, 0.16]), i.put("ring", "iron", nt.rust, [0.35, 0.17, 0.12], [0.16, 0.16, 0.2], [Math.PI / 2, 0, 0]));
  const s = (t(21) - 0.5) * 0.3;
  i.put("ring", "iron", nt.rust, [s, 0.78, 0.03], [0.1, 0.1, 0.2], [0, 0, 0], !0);
  for (let e = 0; e < 4; e++)
    i.put("ring", "iron", nt.iron, [s, 0.68 - e * 0.075, 0.04], [0.06, 0.09, 0.2], [0, e % 2 ? Math.PI / 2 : 0, 0], !0);
  i.put("ring", "iron", nt.iron, [s + 0.02, 0.36, 0.06], [0.12, 0.12, 0.25], [1.2, 0, 0], !0);
}
function Ua(i, t) {
  const s = i.stone;
  i.put("box", "stone", mt(s, 0.4, 0.1), [0, 0.06, 0.06], [0.36, 0.12, 0.2], [0, 0, 0], !0), i.put("cyl", "stone", mt(s, 0.6, 0.1), [0, t / 2, 0.04], [0.24, t - 0.2, 0.24], [0, 0, 0], !0), i.put("box", "stone", mt(s, 0.5, 0.1), [0, t - 0.08, 0.06], [0.36, 0.1, 0.2], [0, 0, 0], !0);
}
function zu(i, t, s) {
  i.put("cyl", "wood", nt.woodDark, [0, 0.98, 0.04], [0.025, 0.5, 0.025], [0, 0, Math.PI / 2], !0);
  const e = 0.5 + s(1) * 0.2;
  i.put("slab", "cloth", t, [0, 0.98 - e / 2, 0.035], [0.4, e, 0.012], [0.03, 0, 0], !0), i.put("cone", "cloth", t, [-0.1, 0.98 - e - 0.04, 0.035], [0.18, 0.1, 0.012], [Math.PI, 0, 0], !0), i.put("cone", "cloth", t, [0.1, 0.98 - e - 0.02, 0.035], [0.18, 0.06, 0.012], [Math.PI, 0, 0], !0);
}
const Du = {
  sewers: 3099194,
  prison: 3817295,
  caves: 3820122,
  metropolis: 8018458,
  halls: 5904922
}, Ha = {
  sewers: 8028808,
  prison: 7568004,
  caves: 8287852,
  metropolis: 9077880,
  halls: 6179404
}, Au = /* @__PURE__ */ new Set([
  B.DoorClosed,
  B.DoorOpen,
  B.DoorLocked,
  B.BossExitLocked,
  B.SealedDoor,
  B.VaultGate
]), Xs = /* @__PURE__ */ new Set([
  B.Floor,
  B.Grass,
  B.TrapHidden,
  B.TrapRevealed,
  B.TrapTriggered
]);
function Ru(i, t, s) {
  const e = i.width, o = i.height, a = G0(i), n = fu(i), r = i.region, l = new wu(Ha[r] ?? Ha.sewers), d = [], c = [], u = [], f = cu[r] ?? 12109055, g = new Set((i.ambushes ?? []).map((O) => O.roomId)), p = new Map((i.encounters ?? []).map((O) => [O.roomId, O.id])), w = /* @__PURE__ */ new Map();
  t.forEach((O, H) => w.set(O.y * e + O.x, H));
  const x = (O, H) => O < 0 || H < 0 || O >= e || H >= o ? null : i.tiles[H * e + O].type, v = (O, H) => {
    const K = x(O, H);
    return K === B.Wall || K === B.DoorSecret;
  }, M = /* @__PURE__ */ new Set(), I = (O, H) => M.add(H * e + O);
  for (const O of i.chests ?? []) I(O.x, O.y);
  for (const O of i.shrines ?? []) I(O.x, O.y);
  for (const O of i.barrels ?? []) I(O.x, O.y);
  i.questNpc && I(i.questNpc.x, i.questNpc.y);
  for (const O of i.torches ?? []) I(O.x, O.y);
  I(i.entrance.x, i.entrance.y), I(i.exit.x, i.exit.y);
  const E = (O, H) => {
    for (let K = -1; K <= 1; K++) for (let X = -1; X <= 1; X++) if (Au.has(x(O + X, H + K))) return !0;
    return !1;
  }, W = (O) => {
    const H = [];
    for (let K = O.y; K < O.y + O.h; K++)
      for (let X = O.x; X < O.x + O.w; X++) {
        const D = x(X, K);
        if (D === null || !Xs.has(D)) continue;
        const m = K * e + X;
        if (!(M.has(m) || E(X, K)))
          for (const [G, _] of Ea) {
            if (!v(X + G, K + _)) continue;
            const P = w.get((K + _) * e + (X + G));
            P !== void 0 && H.push({ x: X, y: K, dx: G, dy: _, idx: m, wall: P });
          }
      }
    return H;
  };
  for (const O of i.rooms) {
    const H = n.get(O.id) ?? "plain", K = W(O), X = (L, T) => ($) => xt(L.x * 13 + L.dx + 7, L.y * 17 + L.dy + 11, a + T, $), D = /* @__PURE__ */ new Set(), m = (L) => D.has(L.idx) ? !1 : (D.add(L.idx), !0), G = (L, T = !0) => l.at(L.x, L.y, L.dx, L.dy, L.idx, T ? [L.wall] : void 0), _ = O.w * O.h;
    if ((O.kind === "boss" || O.kind === "elite_sanctum" || O.kind === "exit" || _ >= 42) && O.kind !== "secret") {
      const L = O.kind === "boss" ? 2 : 3;
      for (const T of K) {
        if ((T.dx === 0 ? T.x - O.x : T.y - O.y) % L !== 1 || T.dx === 0 && (T.x === O.x || T.x === O.x + O.w - 1) || T.dy === 0 && (T.y === O.y || T.y === O.y + O.h - 1)) continue;
        const Y = t[T.wall]?.h ?? 1.1;
        G(T), Ua(l, Math.min(1.12, Y)), D.add(T.idx);
      }
      if (O.kind === "boss" || r === "metropolis" || r === "halls")
        for (const T of K)
          (T.dx === 0 ? T.x - O.x : T.y - O.y) % 3 !== 2 || D.has(T.idx) || xt(T.x, T.y, a, 77) < 0.5 || (G(T), zu(l, Du[r], X(T, 8)));
    }
    if (O.kind === "entrance") {
      const L = K.filter((T) => xt(T.x, T.y, a, 31) < 0.35).slice(0, 2);
      for (const T of L)
        m(T) && (G(T, !1), $a(l, X(T, 3), d, c, !0));
      continue;
    }
    const A = (L, T) => K.filter(($) => !D.has($.idx) && xt($.x * 3 + $.dx, $.y * 3 + $.dy, a, T) < L);
    switch (H) {
      case "storage": {
        for (const L of A(0.42, 101)) {
          if (!m(L)) continue;
          G(L, !1);
          const T = xt(L.x, L.y, a, 102);
          T < 0.4 ? yu(l, X(L, 1)) : T < 0.7 ? xu(l, X(L, 2)) : Mu(l, X(L, 3));
        }
        break;
      }
      case "flooded": {
        for (const L of A(0.22, 201))
          m(L) && (G(L), xt(L.x, L.y, a, 202) < 0.45 ? Oa(l, X(L, 1)) : Wa(l, X(L, 2)));
        for (const L of A(0.3, 203)) {
          const T = t[L.wall]?.h ?? 1.1;
          c.push({ kind: "drip", x: L.x + L.dx * 0.38, y: T + 0.05, z: L.y + L.dy * 0.38, idx: L.idx, color: 11061464 });
        }
        for (let L = O.y; L < O.y + O.h; L++)
          for (let T = O.x; T < O.x + O.w; T++) {
            const $ = x(T, L);
            $ === null || $ === B.Wall || $ === B.Void || $ === B.Chasm || xt(T, L, a, 204) < 0.45 && u.push({ x: T + (xt(T, L, a, 205) - 0.5) * 0.4, z: L + (xt(T, L, a, 206) - 0.5) * 0.4, idx: L * e + T, scale: 1.7 + xt(T, L, a, 207) * 0.9 });
          }
        break;
      }
      case "shrine": {
        const L = K.filter((T) => !D.has(T.idx)).map((T) => {
          const $ = T.dx === 0 ? T.x - (O.x + (O.w - 1) / 2) : T.y - (O.y + (O.h - 1) / 2), Y = T.dx === 0 ? O.w : O.h;
          return { s: T, score: Math.abs($) - Y * 0.5 };
        }).sort((T, $) => T.score - $.score);
        if (L.length) {
          const T = L[0].s;
          m(T), G(T, !1), bu(l, X(T, 1), d, c, f);
        }
        for (const T of A(0.2, 301))
          m(T) && (G(T, !1), ws(l, X(T, 2), d));
        break;
      }
      case "guardpost": {
        let L = 0;
        for (const T of A(0.3, 401)) {
          if (!m(T)) continue;
          G(T, !1);
          const $ = L++ % 3;
          $ === 0 ? Va(l, X(T, 1)) : $ === 1 ? Iu(l, X(T, 2)) : $a(l, X(T, 3), d, c, xt(T.x, T.y, a, 402) < 0.4);
        }
        break;
      }
      case "collapsed": {
        A(0.24, 501).slice(0, Math.max(1, Math.floor(_ / 14))).forEach((T) => {
          m(T) && (G(T, !1), Na(l, X(T, 1), c));
        });
        break;
      }
      case "burial": {
        let L = 0;
        for (const T of A(0.36, 601)) {
          if (!m(T)) continue;
          const $ = L++ % 3;
          $ === 0 ? (G(T, !1), Cu(l, X(T, 1))) : $ === 1 ? (G(T), Tu(l, X(T, 2)), G(T, !1), js(l, X(T, 3))) : (G(T, !1), ws(l, X(T, 4), d));
        }
        break;
      }
      case "cells": {
        for (const L of A(0.26, 701))
          m(L) && (G(L), _u(l, X(L, 1)));
        break;
      }
      case "camp": {
        A(0.5, 1001).slice(0, 3).forEach((T, $) => {
          m(T) && (G(T, !1), $ === 0 ? Su(l, X(T, 1)) : $ === 1 ? vu(l, X(T, 2)) : Pu(l, X(T, 3)));
        });
        break;
      }
      case "ritual": {
        const L = Math.round(O.x + (O.w - 1) / 2), T = Math.round(O.y + (O.h - 1) / 2), $ = x(L, T);
        if ($ !== null && Xs.has($)) {
          l.atPoint(O.x + (O.w - 1) / 2, O.y + (O.h - 1) / 2, xt(L, T, a, 1101) * Math.PI, T * e + L);
          const J = Math.min(1.25, Math.max(0.7, Math.min(O.w, O.h) * 0.3));
          ku(l, (pt) => xt(L, T, a + 1102, pt), J, d, r === "halls" ? 10111548 : 14209730), c.push({ kind: "magic", x: L, y: 0.3, z: T, idx: T * e + L, color: f });
        }
        let Y = 0;
        for (const J of A(0.22, 1103))
          m(J) && (G(J, !1), Y++ % 2 === 0 ? ws(l, X(J, 4), d) : js(l, X(J, 5)));
        break;
      }
    }
    if (g.has(O.id)) {
      let L = 0;
      for (const T of A(0.35, 930)) {
        if (L >= 2) break;
        m(T) && (G(T, !1), L % 2 === 0 ? js(l, X(T, 91)) : Na(l, X(T, 92), c), L++);
      }
    }
    const F = p.get(O.id);
    if (F) {
      for (const L of A(0.5, 940))
        if (m(L)) {
          G(L, !1), F === "shield_wall" || F === "war_band" || F === "stone_guard" ? Va(l, X(L, 93)) : F === "crypt_court" || F === "ember_choir" ? ws(l, X(L, 94), d) : js(l, X(L, 95));
          break;
        }
    }
    if (O.kind === "puzzle_vault")
      for (const L of i.puzzles ?? []) {
        if (L.roomId !== O.id) continue;
        const T = [
          [L.leverX, L.leverY],
          [L.plateX, L.plateY],
          [L.gateX, L.gateY]
        ];
        for (const [$, Y] of T)
          $ === void 0 || Y === void 0 || $ < 0 || Y < 0 || $ >= e || Y >= o || c.push({ kind: "magic", x: $, y: 0.35, z: Y, idx: Y * e + $, color: f });
      }
  }
  for (let O = 0; O < o; O++)
    for (let H = 0; H < e; H++) {
      const K = O * e + H, X = i.tiles[K];
      if (!(!X || X.roomId !== -1 || !Xs.has(X.type) || M.has(K) || E(H, O)) && !(xt(H, O, a, 811) >= 0.08))
        for (const [D, m] of Ea) {
          if (!v(H + D, O + m)) continue;
          const G = w.get((O + m) * e + (H + D));
          if (G === void 0) continue;
          const _ = (A) => xt(H * 13 + D + 7, O * 17 + m + 11, a + 813, A), P = xt(H, O, a, 812);
          if (l.at(H, O, D, m, K, [G]), (r === "sewers" || r === "prison") && P < 0.5)
            Oa(l, _);
          else if (r === "caves" && P < 0.5)
            Wa(l, _);
          else if ((r === "metropolis" || r === "halls") && P < 0.35)
            ws(l, _, d);
          else {
            const A = t[G]?.h ?? 1.1;
            Ua(l, Math.min(1.08, A));
          }
          break;
        }
    }
  const y = (O) => {
    const H = i.tiles[O]?.roomId;
    return H === void 0 || H < 0 ? "plain" : n.get(H) ?? "plain";
  }, C = [], k = new h.Object3D();
  for (let O = 0; O < o; O++)
    for (let H = 0; H < e; H++) {
      const K = x(H, O);
      if (K === null || !Xs.has(K)) continue;
      const X = O * e + H, D = y(X), m = D === "collapsed" ? 0.5 : D === "shrine" ? 0.04 : 0.13;
      if (xt(H, O, a, 901) < m) {
        k.position.set(H + (xt(H, O, a, 902) - 0.5) * 0.3, 3e-3, O + (xt(H, O, a, 903) - 0.5) * 0.3), k.rotation.set(-Math.PI / 2, 0, xt(H, O, a, 904) * 6.28);
        const G = 0.55 + xt(H, O, a, 905) * 0.5;
        k.scale.set(G, G, 1), k.updateMatrix(), C.push({ idx: X, m: k.matrix.clone() });
      }
      if (xt(H, O, a, 910) < (D === "collapsed" ? 0.25 : 0.05) && !E(H, O) && !M.has(X)) {
        const G = (xt(H, O, a, 911) - 0.5) * 0.6, _ = (xt(H, O, a, 912) - 0.5) * 0.6;
        l.atPoint(H + G, O + _, xt(H, O, a, 913) * 6.28, X), l.put("slab", "stone", mt(new h.Color(l.stone).multiplyScalar(0.62).getHex(), xt(H, O, a, 914), 0.25), [0, 6e-3, 0], [0.26, 0.03, 0.2], [0.07, 0, 0.04]), D === "collapsed" && l.put("rock", "stone", mt(l.stone, xt(H, O, a, 915), 0.25), [0.16, 0.03, 0.05], 0.08);
      }
    }
  ru(l, i), lu(l, i, d, c, u);
  const z = /* @__PURE__ */ new Map();
  for (const O of l.parts) {
    const H = `${O.geo}|${O.mat}`;
    let K = z.get(H);
    K || z.set(H, K = []), K.push(O);
  }
  const R = [], j = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0);
  for (const [O, H] of z) {
    const [K, X] = O.split("|"), D = new Ft(mu[K](), gu[X](), H.length);
    D.castShadow = (K === "box" || K === "crate" || K === "cask") && X !== "wax" && X !== "glass" && X !== "glow", D.receiveShadow = !0, D.instanceMatrix.setUsage(h.DynamicDrawUsage), D.name = `theme:${O}`;
    const m = H.map((G, _) => (D.setMatrixAt(_, j), D.setColorAt(_, G.col), { idx: G.idx, m: G.m, cut: G.cut, col: G.col }));
    R.push({ inst: D, items: m });
  }
  if (C.length) {
    const O = new h.PlaneGeometry(1, 1), H = Gu(), K = new h.MeshStandardMaterial({
      color: 789774,
      ...H ? { alphaMap: H } : {},
      transparent: !0,
      opacity: H ? 0.7 : 0,
      roughness: 1,
      depthWrite: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -2
    }), X = new Ft(O, K, C.length);
    X.name = "theme:cracks", X.receiveShadow = !0, X.renderOrder = 1, X.instanceMatrix.setUsage(h.DynamicDrawUsage), C.forEach((D, m) => X.setMatrixAt(m, j)), R.push({ inst: X, items: C });
  }
  return { themes: n, insts: R, emitters: c, glows: d, mist: u };
}
let je;
function Gu() {
  if (je !== void 0) return je;
  if (je = null, typeof document > "u") return null;
  try {
    const i = document.createElement("canvas");
    i.width = i.height = 128;
    const t = i.getContext("2d");
    if (!t || typeof t.fillRect != "function") return null;
    t.fillStyle = "#000", t.fillRect(0, 0, 128, 128), t.strokeStyle = "#fff", t.lineCap = "round";
    let s = 12345;
    const e = () => (s = s * 16807 % 2147483647) / 2147483647, o = (a, n, r, l, d, c) => {
      t.lineWidth = d, t.beginPath(), t.moveTo(a, n);
      for (let u = 0; u < l; u++)
        r += (e() - 0.5) * 0.9, a += Math.cos(r) * 4, n += Math.sin(r) * 4, t.lineTo(a, n), c < 2 && e() < 0.08 && (t.stroke(), o(a, n, r + (e() < 0.5 ? 0.9 : -0.9), l * 0.4, d * 0.6, c + 1), t.lineWidth = d, t.beginPath(), t.moveTo(a, n));
      t.stroke();
    };
    o(20, 64, -0.1, 24, 2.2, 0), o(64, 30, 1.6, 14, 1.6, 1), je = new h.CanvasTexture(i);
  } catch {
    je = null;
  }
  return je;
}
function Fu(i) {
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
function Lu(i, t, s, e, o) {
  const a = t > 0 ? Math.min(1, Math.max(0, i) / t) : 0, n = s === "smash" ? 1.35 : s === "jab2" || s === "bite" ? 0.8 : 1, r = e === "stone" || e === "metal" ? 0.5 : e === "bone" ? 0.8 : 1;
  return Math.min(0.25, (0.07 + a * 0.16) * n * r * (o ? 1.3 : 1));
}
const Fi = { drink: 0.6, read: 0.65, eat: 0.55, pour: 0.5, open: 0.45, unlock: 0.45, help: 0.8, give: 0.5, land: 0.32 }, _e = (i) => i * i * (3 - 2 * i), ys = (i, t, s) => i < t ? _e(i / t) : i > 1 - s ? _e((1 - i) / s) : 1;
function Bu(i, t) {
  const s = Math.max(0, Math.min(1, t)), e = ys(s, 0.28, 0.24), o = [0.2, 0.42, 0.12], a = (r, l, d) => [o[0] + (r - o[0]) * e, o[1] + (l - o[1]) * e, o[2] + (d - o[2]) * e], n = { tilt: 0, roll: 0, open: 0, bend: 0, sink: 0 };
  switch (i) {
    case "drink":
      return { ...n, hand: a(0.05, 0.74, 0.19), tilt: -1.9 * ys(s, 0.45, 0.25), bend: -0.12 * e };
    case "eat": {
      const r = s > 0.28 && s < 0.76 ? Math.abs(Math.sin((s - 0.28) / 0.48 * Math.PI * 2)) : 0;
      return { ...n, hand: a(0.03, 0.69 + r * 0.03, 0.2 - r * 0.04), bend: 0.05 * e + r * 0.05 };
    }
    case "read":
      return { ...n, hand: a(0, 0.55 + 0.1 * _e(s), 0.27), tilt: -0.7, open: e, bend: 0.07 * e };
    case "pour":
      return { ...n, hand: a(-0.08, 0.72, 0.24), tilt: 2.1 * ys(s, 0.4, 0.25), bend: 0.04 * e };
    case "open":
      return { ...n, hand: a(0.12, 0.3 + 0.38 * _e(Math.max(0, (s - 0.35) / 0.65)), 0.38), bend: 0.32 * ys(s, 0.25, 0.5), sink: 0.06 * e };
    case "unlock":
      return { ...n, hand: a(0.07, 0.5, 0.3 + 0.12 * ys(s, 0.3, 0.25)), roll: 1.57 * _e(Math.max(0, Math.min(1, (s - 0.35) / 0.3))), bend: 0.12 * e };
    case "help":
      return { ...n, hand: a(0.1, 0.24, 0.42), bend: 0.36 * e, sink: 0.24 * e };
    case "give":
      return { ...n, hand: a(0.06, 0.52, 0.5), bend: 0.12 * e };
    case "land":
      return { ...n, hand: o, bend: 0.16 * (1 - _e(s)), sink: 0.17 * (1 - _e(s)) };
  }
}
function Eu(i, t, s, e) {
  const o = Math.hypot(s, e), a = Math.hypot(i, t);
  return o > 0.2 && o < 2.6 && a > 0 && (i * s + t * e) / (o * a) < -0.6;
}
function Ou(i, t = 0.55) {
  return _e(Math.max(0, Math.min(1, i / t)));
}
const Ee = (i, t, s = 0.6, e = 0) => ut(`gesture_${i}`, () => new h.MeshStandardMaterial({ color: t, roughness: s, metalness: e })), ja = /* @__PURE__ */ new Map();
function se(i, t) {
  let s = ja.get(i);
  return s || (s = t(), s.userData.shared = !0, ja.set(i, s)), s;
}
function Wu(i, t) {
  const s = new h.Group();
  if (s.name = `gesture:${i}`, i === "drink" || i === "pour") {
    const e = new h.Color(t ?? "#c0563b").getHex();
    s.add(S(se("flask", () => new q(0.06, 10, 8)), Ee(`flask_${e.toString(16)}`, e, 0.25), [0, 0, 0])), s.add(S(se("neck", () => new Z(0.018, 0.022, 0.07, 8)), Ee("glass", 14214374, 0.2), [0, 0.075, 0]));
  } else if (i === "eat") {
    const e = new h.Color(t ?? "#b98a4a").getHex();
    s.add(S(se("bite", () => new V(0.11, 0.05, 0.08)), Ee(`food_${e.toString(16)}`, e, 0.9), [0, 0, 0]));
  } else if (i === "read") {
    const e = S(se("sheet", () => new h.BoxGeometry(0.3, 0.2, 6e-3)), Ee("paper", 14865840, 0.95), [0, 0, 0]);
    e.name = "sheet", s.add(e);
    for (const o of [-1, 1]) {
      const a = S(se("roll", () => new Z(0.02, 0.02, 0.24, 8)), Ee("rod", 7030054, 0.7), [0, 0, 0]);
      a.name = o < 0 ? "rollL" : "rollR", s.add(a);
    }
  } else if (i === "unlock") {
    const e = Ee("key", 10133672, 0.4, 0.7);
    s.add(S(se("shaft", () => new Z(0.011, 0.011, 0.15, 8)), e, [0, 0, 0.05], [Math.PI / 2, 0, 0])), s.add(S(se("bow", () => new dt(0.032, 0.01, 6, 12)), e, [0, 0, -0.05])), s.add(S(se("bit", () => new V(0.035, 0.012, 0.02)), e, [0.022, 0, 0.11]));
  } else if (i === "give")
    s.add(S(se("parcel", () => new V(0.13, 0.1, 0.1)), Ee("parcel", 9071171, 0.9), [0, 0, 0]));
  else return null;
  return s;
}
function Vu(i, t) {
  i.position.set(t.hand[0], t.hand[1], t.hand[2]), i.rotation.set(t.tilt, 0, t.roll);
  const s = i.getObjectByName("sheet");
  s && (s.scale.x = Math.max(0.08, t.open), i.getObjectByName("rollL")?.position.setX(-0.15 * t.open - 0.012), i.getObjectByName("rollR")?.position.setX(0.15 * t.open + 0.012));
}
function $u(i, t) {
  const s = new h.Group(), e = ut(`ward_wall_${i}`, () => new h.MeshBasicMaterial({ color: 11006928, transparent: !0, opacity: 0.08 + i * 0.022, side: h.DoubleSide, depthWrite: !1 })), o = ut("ward_line", () => new h.MeshBasicMaterial({ color: 13761253, transparent: !0, opacity: 0.8 }));
  for (const [a, n] of t) {
    const r = [0, a ? Math.PI / 2 : 0, 0];
    s.add(S(se("wardWall", () => new h.PlaneGeometry(1, 0.8)), e, [a * 0.5, 0.4, n * 0.5], r));
    for (const l of [0.025, 0.8]) s.add(S(se("wardLine", () => new h.BoxGeometry(1.02, 0.022, 0.022)), o, [a * 0.5, l, n * 0.5], r));
  }
  return s;
}
function Nu(i, t, s) {
  const e = (o, a) => {
    let n = 0;
    for (let r = -1; r <= 1; r++) for (let l = -1; l <= 1; l++) (l || r) && i(o + l, a + r) && n++;
    return n >= 5;
  };
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([o, a]) => !i(t + o, s + a) && !e(t + o, s + a));
}
const F0 = /* @__PURE__ */ new Set([B.Floor, B.Embers, B.Grass, B.TrapHidden, B.TrapRevealed, B.TrapTriggered, B.PressurePlate]), Xa = {
  caves: { type: B.Crystal, hex: 8369919, radius: 3.2, strength: 1.4 },
  sewers: { type: B.Water, hex: 6277560, radius: 1.8, strength: 0.45 }
};
function Jt(i, t, s, e) {
  let o = i * 374761393 + t * 668265263 + s * 2246822519 + e * 3266489917 >>> 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177) >>> 0, ((o ^ o >>> 16) >>> 0) / 4294967296;
}
function Ya(i, t, s = 4) {
  const { width: e, height: o, tiles: a } = i, n = new Uint8Array(e * o).fill(255);
  let r = [];
  for (let l = 0; l < a.length; l++) t(a[l].type) && (n[l] = 0, r.push(l));
  for (let l = 1; l <= s && r.length; l++) {
    const d = [];
    for (const c of r) {
      const u = c % e, f = c / e | 0;
      for (let g = -1; g <= 1; g++) for (let p = -1; p <= 1; p++) {
        const w = u + p, x = f + g;
        if (w < 0 || x < 0 || w >= e || x >= o) continue;
        const v = x * e + w;
        n[v] !== 255 || !F0.has(a[v].type) || (n[v] = l, d.push(v));
      }
    }
    r = d;
  }
  return n;
}
const Uu = {
  sewers: { rate: [0.4, 0.18, 0.08], featureRate: 0.4, feature: B.Water, wall: [3, 5, 1.5, 0], open: [3, 0, 4, 1.2], near: [5, 3, 1, 0], round: /* @__PURE__ */ new Set([0, 3]), glow: [[0.35, 0.4], [0, 0], [0, 0], [0, 0]] },
  prison: { rate: [0.4, 0.17, 0.08], wall: [5, 3, 1, 1.2], open: [1, 3, 4, 2.5], round: /* @__PURE__ */ new Set([0, 3]), glow: [[0, 0], [0, 0], [0, 0], [0, 0]] },
  caves: { rate: [0.4, 0.18, 0.09], featureRate: 0.55, feature: B.Crystal, wall: [4, 1, 3, 2], open: [1.5, 1.5, 3, 4], near: [6, 4, 0.5, 0.5], round: /* @__PURE__ */ new Set([1, 3]), glow: [[0.8, 0.45], [0.45, 0.35], [0, 0], [0, 0]] },
  metropolis: { rate: [0.32, 0.16, 0.1], wall: [0, 3, 3, 4], open: [1.6, 3, 3, 2], round: /* @__PURE__ */ new Set([0, 3]), glow: [[0.3, 0.3], [0.18, 0.2], [0, 0], [0, 0]] }
};
function Hu(i, t) {
  const s = i.reduce((o, a) => o + a, 0);
  let e = 0;
  for (let o = 0; o < i.length; o++)
    if (e += i[o] / s, t < e) return o;
  return i.length - 1;
}
function ju(i, t) {
  const s = Uu[i.region];
  if (!s) return [];
  const { width: e, height: o, tiles: a } = i, n = (f) => f === B.Wall, r = Ya(i, n, 3), l = s.feature !== void 0 ? Ya(i, (f) => f === s.feature, 2) : null, d = /* @__PURE__ */ new Set();
  for (const f of i.rooms) d.add((f.y + (f.h >> 1)) * e + f.x + (f.w >> 1));
  const c = [], u = /* @__PURE__ */ new Set();
  for (let f = 0; f < o; f++) for (let g = 0; g < e; g++) {
    const p = f * e + g;
    if (!F0.has(a[p].type)) continue;
    const w = r[p], x = l ? l[p] : 255, v = x <= 2, M = i.region === "metropolis" && d.has(p) && Jt(g, f, t, 11) < 0.7;
    let I = w <= 1 ? s.rate[0] : w === 2 ? s.rate[1] : s.rate[2];
    if (v && s.featureRate && (I = Math.max(I, s.featureRate * (x <= 1 ? 1 : 0.6))), !M && Jt(g, f, t, 1) >= I || !M && (u.has(p - 1) || u.has(p - e) || u.has(p - e - 1) || u.has(p - e + 1))) continue;
    u.add(p);
    const E = v && s.near ? s.near : w <= 1 ? s.wall : s.open, W = M ? 0 : Hu(E, Jt(g, f, t, 9));
    let y = 0, C = 0;
    const k = v ? (D) => D === s.feature : n;
    for (let D = -2; D <= 2; D++) for (let m = -2; m <= 2; m++) {
      const G = g + m, _ = f + D;
      if (!m && !D || G < 0 || _ < 0 || G >= e || _ >= o || !k(a[_ * e + G].type)) continue;
      const P = 1 / (m * m + D * D);
      y -= m * P, C -= D * P;
    }
    const z = s.round.has(W), R = !z && (y || C), j = R ? Math.atan2(C, y) + (Jt(g, f, t, 2) - 0.5) * 0.7 : Jt(g, f, t, 3) * Math.PI * 2, O = R && (w <= 1 || v) ? 0.32 : 0, H = 0.7 + Jt(g, f, t, 6) * 0.4, [K, X] = s.glow[W];
    c.push({
      idx: p,
      x: g - Math.cos(j) * O + (Jt(g, f, t, 4) - 0.5) * (z ? 0.35 : 0.2),
      z: f - Math.sin(j) * O + (Jt(g, f, t, 5) - 0.5) * (z ? 0.35 : 0.2),
      angle: j,
      len: M ? 1.35 : z ? H : H + 0.25,
      width: M ? 1.35 : z ? H * (0.85 + Jt(g, f, t, 7) * 0.3) : 0.45 + Jt(g, f, t, 7) * 0.3,
      heat: K > 0 ? K + Jt(g, f, t, 8) * X * (v ? 1.3 : 1) : 0,
      variant: W
    });
  }
  return c;
}
function Xu(i) {
  let t = i;
  return () => (t = t * 16807 % 2147483647) / 2147483647;
}
function Ms(i, t, s, e, o, a, n, r = 0.26) {
  const l = [], d = (c, u, f, g, p, w) => {
    const x = f;
    let v = 0;
    for (let M = 0; M < g; M++) {
      v = v * 0.72 + (i() - 0.5) * 0.42, f = x + (f - x + v) * 0.9;
      const I = (3 + i() * 2.5) * (t / 128), E = c + Math.cos(f) * I, W = u + Math.sin(f) * I;
      if (E < 3 || W < 3 || E > t - 3 || W > t - 3) break;
      const y = 1 - M / g;
      if (l.push({ x0: c, y0: u, x1: E, y1: W, w: p * (0.15 + 0.85 * y * y) * (0.75 + i() * 0.5) }), c = E, u = W, w < 2 && i() < (w ? 0.12 : r)) {
        const C = i() < 0.5 ? -1 : 1;
        d(c, u, f + C * (0.6 + i() * 0.6), Math.floor((g - M) * (0.35 + i() * 0.3)), p * 0.5, w + 1);
      }
    }
  };
  return d(s, e, o, a, n, 0), l;
}
function Ot(i, t, s, e, o, a = 0) {
  i.strokeStyle = s, i.lineCap = "round", i.lineJoin = "round";
  for (const n of t)
    n.w < a || (i.lineWidth = Math.max(0.6, n.w * e + o), i.beginPath(), i.moveTo(n.x0, n.y0), i.lineTo(n.x1, n.y1), i.stroke());
}
function ve(i, t, s, e, o, a, n = 9, r = 4) {
  i.save(), i.filter = `blur(${r}px)`, i.fillStyle = a;
  for (let l = 0; l < n; l++) {
    const d = t() * Math.PI * 2, c = t() * o * 0.55;
    i.beginPath(), i.ellipse(s + Math.cos(d) * c, e + Math.sin(d) * c, o * (0.3 + t() * 0.35), o * (0.22 + t() * 0.3), t() * Math.PI, 0, Math.PI * 2), i.fill();
  }
  i.restore();
}
function xs(i, t, s, e, o, a, n, r) {
  i.fillStyle = a;
  for (let l = 0; l < n; l++) {
    const d = t() * Math.PI * 2, c = Math.sqrt(t()) * o;
    i.beginPath(), i.arc(s + Math.cos(d) * c, e + Math.sin(d) * c, r * (0.4 + t() * 0.8), 0, Math.PI * 2), i.fill();
  }
}
function Yu(i, t, s, e, o) {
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
const Ku = {
  sewers: [
    // 0 algae: green-black slime, a few bioluminescent flecks
    (i, t, s, e) => {
      ve(i, s, e / 2, e / 2, e * 0.4, "rgba(26,48,30,0.42)", 10, e / 32), ve(i, s, e / 2, e / 2, e * 0.22, "rgba(38,70,40,0.5)", 7, e / 40), xs(i, s, e / 2, e / 2, e * 0.36, "rgba(70,104,60,0.55)", 26, e / 70), t.save(), t.filter = `blur(${e / 100}px)`, xs(t, s, e / 2, e / 2, e * 0.3, "rgb(60,200,170)", 9, e / 80), t.restore();
    },
    // 1 seep: a wet dark run out from the wall foot with a pale mineral rim
    (i, t, s, e) => Yu(i, s, e, "rgba(14,22,26,0.42)", "rgba(196,206,196,0.22)"),
    // 2 mossy crack
    (i, t, s, e) => {
      const o = Ms(s, e, 6, e / 2 + (s() - 0.5) * e * 0.15, (s() - 0.5) * 0.3, 30, e / 22);
      i.save(), i.filter = `blur(${e / 50}px)`, Ot(i, o, "rgba(40,74,40,0.5)", 2.2, 3), i.restore(), Ot(i, o, "rgba(10,12,10,0.9)", 0.9, 0.8);
    },
    // 3 drain grate: a round iron grille with a rust halo
    (i, t, s, e) => {
      const o = e / 2, a = e * 0.26;
      ve(i, s, o, o, e * 0.4, "rgba(70,40,20,0.28)", 8, e / 28), i.fillStyle = "rgba(8,9,10,0.95)", i.beginPath(), i.arc(o, o, a, 0, Math.PI * 2), i.fill(), i.strokeStyle = "rgba(58,56,54,1)", i.lineWidth = e / 26, i.beginPath(), i.arc(o, o, a, 0, Math.PI * 2), i.stroke(), i.lineWidth = e / 42;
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
      ve(i, s, e / 2, e / 2, e * 0.38, "rgba(96,46,18,0.36)", 10, e / 30), ve(i, s, e / 2, e / 2, e * 0.18, "rgba(120,58,22,0.45)", 6, e / 46), xs(i, s, e / 2, e / 2, e * 0.42, "rgba(110,52,20,0.5)", 18, e / 80);
    },
    // 1 chain scrapes: parallel gouges with a bright worn edge
    (i, t, s, e) => {
      const o = 3 + Math.floor(s() * 3), a = (s() - 0.5) * e * 0.2;
      for (let n = 0; n < o; n++) {
        const r = e * 0.36 + n * e * 0.28 / o + (s() - 0.5) * 4, l = 6 + s() * e * 0.15, d = e * (0.7 + s() * 0.25);
        i.strokeStyle = "rgba(12,12,14,0.75)", i.lineWidth = e / 70, i.beginPath(), i.moveTo(l, r), i.quadraticCurveTo((l + d) / 2, r + a, d, r + a * 0.3), i.stroke(), i.strokeStyle = "rgba(200,196,186,0.32)", i.lineWidth = e / 160, i.beginPath(), i.moveTo(l, r + e / 90), i.quadraticCurveTo((l + d) / 2, r + a + e / 90, d, r + a * 0.3 + e / 90), i.stroke();
      }
    },
    // 2 impact crack: a star of cracks from a chipped point
    (i, t, s, e) => {
      const o = e / 2;
      i.fillStyle = "rgba(14,14,16,0.6)", i.beginPath(), i.arc(o, o, e / 30, 0, Math.PI * 2), i.fill();
      for (let a = 0; a < 5; a++) {
        const n = a / 5 * Math.PI * 2 + s() * 0.6, r = Ms(s, e, o, o, n, 12 + Math.floor(s() * 10), e / 40, 0.15);
        Ot(i, r, "rgba(10,10,12,0.9)", 0.9, 0.6);
      }
    },
    // 3 old stain: a dark splash with droplets
    (i, t, s, e) => {
      ve(i, s, e / 2, e / 2, e * 0.3, "rgba(38,20,15,0.42)", 9, e / 36), xs(i, s, e / 2, e / 2, e * 0.45, "rgba(38,20,15,0.5)", 14, e / 60);
    }
  ],
  caves: [
    // 0 crystal vein: a branching crack whose core glows blue-violet
    (i, t, s, e) => {
      const o = Ms(s, e, 5, e / 2 + (s() - 0.5) * e * 0.15, (s() - 0.5) * 0.3, 34, e / 19);
      i.save(), i.filter = `blur(${e / 64}px)`, Ot(i, o, "rgba(30,36,60,0.3)", 1.6, 3), i.restore(), Ot(i, o, "rgba(14,16,26,0.95)", 1.1, 1), Ot(i, o, "rgba(90,120,190,1)", 0.45, 0, e / 64), t.save(), t.filter = `blur(${e / 85}px)`, Ot(t, o, "rgb(60,90,200)", 0.7, 0, e / 64), t.restore(), Ot(t, o, "rgb(140,200,255)", 0.25, 0, e / 40), Ot(t, o, "rgb(220,240,255)", 0.08, 0, e / 22);
    },
    // 1 shard glints: little angular crystal flakes catching the light
    (i, t, s, e) => {
      ve(i, s, e / 2, e / 2, e * 0.3, "rgba(24,26,36,0.12)", 7, e / 30);
      for (let o = 0; o < 9; o++) {
        const a = s() * Math.PI * 2, n = Math.sqrt(s()) * e * 0.3, r = e / 2 + Math.cos(a) * n, l = e / 2 + Math.sin(a) * n, d = e * (0.025 + s() * 0.045), c = s() * Math.PI, u = [0, 1, 2, 3].map((f) => [r + Math.cos(c + f * 1.57 + s() * 0.4) * d * (f % 2 ? 0.45 : 1), l + Math.sin(c + f * 1.57 + s() * 0.4) * d * (f % 2 ? 0.45 : 1)]);
        for (const [f, g] of [[i, "rgba(150,180,230,0.85)"], [t, "rgb(90,150,240)"]]) {
          f.fillStyle = g, f.beginPath(), f.moveTo(u[0][0], u[0][1]);
          for (const p of u.slice(1)) f.lineTo(p[0], p[1]);
          f.closePath(), f.fill();
        }
        i.strokeStyle = "rgba(20,24,40,0.8)", i.lineWidth = e / 200, i.stroke();
      }
    },
    // 2 mineral crack: ochre seepage along a fracture
    (i, t, s, e) => {
      const o = Ms(s, e, 6, e / 2 + (s() - 0.5) * e * 0.15, (s() - 0.5) * 0.3, 30, e / 24);
      i.save(), i.filter = `blur(${e / 40}px)`, Ot(i, o, "rgba(120,84,40,0.4)", 2.6, 4), i.restore(), Ot(i, o, "rgba(14,12,10,0.92)", 0.9, 0.8);
    },
    // 3 gravel: pebbles with a little shadow each
    (i, t, s, e) => {
      for (let o = 0; o < 26; o++) {
        const a = s() * Math.PI * 2, n = Math.sqrt(s()) * e * 0.36, r = e / 2 + Math.cos(a) * n, l = e / 2 + Math.sin(a) * n, d = e * (0.012 + s() * 0.03), c = s() * Math.PI;
        i.fillStyle = "rgba(8,8,10,0.55)", i.beginPath(), i.ellipse(r + d * 0.3, l + d * 0.35, d, d * 0.7, c, 0, Math.PI * 2), i.fill();
        const u = 70 + Math.floor(s() * 50);
        i.fillStyle = `rgba(${u},${u - 6},${u - 12},0.95)`, i.beginPath(), i.ellipse(r, l, d, d * 0.7, c, 0, Math.PI * 2), i.fill();
      }
    }
  ],
  metropolis: [
    // 0 worn rune circle: engraved rings and glyph ticks, gold in the grooves
    (i, t, s, e) => {
      const o = e / 2, a = e * 0.42;
      for (const [n, r, l] of [[i, "rgba(22,16,8,0.7)", e / 70], [i, "rgba(170,128,48,0.75)", e / 160], [t, "rgb(190,140,50)", e / 120]]) {
        n.strokeStyle = r, n.lineWidth = l;
        for (const d of [a, a * 0.82, a * 0.34]) {
          let c = s() * Math.PI * 2;
          const u = c + Math.PI * 2;
          for (; c < u; ) {
            const f = 0.5 + s() * 1.4;
            n.beginPath(), n.arc(o, o, d, c, Math.min(u, c + f)), n.stroke(), c += f + 0.08 + s() * 0.25;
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
    (i, t, s, e) => {
      const o = Ms(s, e, 6, e / 2 + (s() - 0.5) * e * 0.15, (s() - 0.5) * 0.3, 30, e / 26, 0.2);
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
            const d = e * (0.1 + s() * 0.25);
            i.beginPath(), i.moveTo(l, o + r + n), i.lineTo(Math.min(e - 8, l + d), o + r + n), i.stroke(), l += d + e * (0.02 + s() * 0.06);
          }
        }
        i.beginPath(), i.moveTo(o - e * 0.12, o + n), i.lineTo(o, o - e * 0.1 + n), i.lineTo(o + e * 0.12, o + n), i.lineTo(o, o + e * 0.1 + n), i.closePath(), i.stroke();
      }
    },
    // 3 soot: a smoky scorch with ash flecks
    (i, t, s, e) => {
      ve(i, s, e / 2, e / 2, e * 0.38, "rgba(10,9,8,0.4)", 10, e / 24), xs(i, s, e / 2, e / 2, e * 0.36, "rgba(150,142,130,0.3)", 16, e / 110);
    }
  ]
}, Li = /* @__PURE__ */ new Map();
function qu(i) {
  if (Li.has(i)) return Li.get(i);
  const t = Ku[i];
  let s = null;
  if (t && typeof document < "u")
    try {
      const a = () => {
        const c = document.createElement("canvas");
        return c.width = c.height = 512, c;
      }, n = a(), r = a(), l = n.getContext("2d"), d = r.getContext("2d");
      if (l && d && typeof l.fillRect == "function") {
        l.clearRect(0, 0, 512, 512), d.fillStyle = "#000", d.fillRect(0, 0, 512, 512);
        const c = Xu(4231 + i.length * 977);
        t.forEach((g, p) => {
          const w = p % 2 * 256, x = Math.floor(p / 2) * 256;
          for (const v of [l, d])
            v.save(), v.beginPath(), v.rect(w, x, 256, 256), v.clip(), v.translate(w, x);
          g(l, d, c, 256), l.restore(), d.restore();
        });
        const u = new h.CanvasTexture(n);
        u.colorSpace = h.SRGBColorSpace;
        const f = new h.CanvasTexture(r);
        f.colorSpace = h.SRGBColorSpace;
        for (const g of [u, f])
          g.magFilter = h.LinearFilter, g.minFilter = h.LinearMipmapLinearFilter, g.anisotropy = 4;
        s = { map: u, glow: f };
      }
    } catch {
      s = null;
    }
  return Li.set(i, s), s;
}
function Qu(i, t, s) {
  const e = qu(i.region);
  if (!e) return null;
  const o = ju(i, t);
  if (!o.length) return null;
  const a = new h.PlaneGeometry(1, 1);
  a.rotateX(-Math.PI / 2);
  const n = a.getAttribute("uv");
  for (let f = 0; f < n.count; f++) n.setXY(f, n.getX(f) * 0.5, 0.5 + n.getY(f) * 0.5);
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
  r.onBeforeCompile = (f) => {
    f.uniforms.uDetailPulse = s, f.vertexShader = f.vertexShader.replace("#include <uv_vertex>", `#include <uv_vertex>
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
  const l = new Ft(a, r, o.length);
  l.name = `ground-detail:${i.region}`, l.receiveShadow = !0, l.renderOrder = 1, l.instanceMatrix.setUsage(h.DynamicDrawUsage);
  const d = new h.Object3D(), c = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0), u = o.map((f, g) => {
    d.position.set(f.x, 3e-3, f.z), d.rotation.set(0, -f.angle, 0), d.scale.set(f.len, 1, f.width), d.updateMatrix();
    const p = new h.Color(1, f.heat, f.variant / 3);
    return l.setMatrixAt(g, c), l.setColorAt(g, p), { idx: f.idx, m: d.matrix.clone(), col: p };
  });
  return { inst: l, items: u };
}
const Ka = () => new h.MeshDepthMaterial({ depthPacking: h.RGBADepthPacking });
let qa = null, Qa = null;
function Zu(i) {
  i.traverse((t) => {
    t.isInstancedMesh && L0(t);
  });
}
function L0(i) {
  const t = i.customDepthMaterial;
  !i.castShadow || t && t !== qa && t !== Qa || (Array.isArray(i.material) ? i.material : [i.material]).some((e) => e.alphaTest > 0) || (i.customDepthMaterial = i.instanceColor ? Qa ?? (Qa = Ka()) : qa ?? (qa = Ka()));
}
function Ju(i) {
  i.traverseVisible((t) => {
    const s = t;
    s.isMesh && !Array.isArray(s.material) && tp(s.material, s.geometry) && (s.material.forceSinglePass = !0);
  });
}
function tp(i, t) {
  if (!i.transparent || i.forceSinglePass || i.side !== h.DoubleSide || i.depthWrite) return !1;
  const s = i;
  if (!s.isMeshBasicMaterial) return !1;
  const e = !s.map && !s.alphaMap && !s.vertexColors && !s.envMap, o = t.type === "PlaneGeometry" && t.attributes.position?.count === 4;
  return e || o || s.blending === h.AdditiveBlending;
}
class ep {
  constructor(t, s = 48) {
    b(this, "kept", /* @__PURE__ */ new Map());
    b(this, "keptMaterials", /* @__PURE__ */ new Set());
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
    for (ip(t, e.uniforms), this.kept.set(o, t), this.keptMaterials.add(t); this.kept.size > this.limit; ) {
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
const sp = [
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
function ip(i, t) {
  const s = i;
  for (const e of Object.keys(s)) {
    const o = s[e];
    o && typeof o == "object" && o.isTexture && (s[e] = null);
  }
  if (!(!t || i.isShaderMaterial))
    for (const e of sp) {
      const o = t[e];
      o && o.value?.isTexture && (o.value = null);
    }
}
const Xi = /* @__PURE__ */ new Set();
function op(i) {
  for (const t of Xi) if (t.retire(i)) return !0;
  return !1;
}
const Za = { sovereign_auric: 0.3, gilded_chaplain: 0.26, shard_caller: 0.25, dwarf_warlock: 0.24, shaman: 0.24 }, B0 = new h.CircleGeometry(1, 20).rotateX(Math.PI / 2), E0 = new h.MeshBasicMaterial({ color: 854546 });
B0.userData.shared = E0.userData.shared = !0;
const bs = new h.Box3(), ap = new h.Box3(), O0 = new h.Vector3();
function np(i) {
  bs.makeEmpty(), i.updateMatrixWorld(!0);
  const t = i.matrixWorld.clone().invert();
  return i.traverse((s) => {
    const e = s;
    !e.isMesh || !e.geometry || (e.geometry.boundingBox || e.geometry.computeBoundingBox(), bs.union(ap.copy(e.geometry.boundingBox).applyMatrix4(e.matrixWorld).applyMatrix4(t)));
  }), bs.isEmpty() ? bs.set(O0.set(-0.3, 0, -0.3), new h.Vector3(0.3, 1, 0.3)) : bs;
}
function rp(i, t, s, e = Math.random()) {
  const { root: o, body: a, joints: n, baseScale: r, kind: l } = i, d = X0(l), c = Math.atan2(t.x, t.z), u = a.rotation.y, f = np(a);
  let g;
  for (const k of o.children)
    k.name === "shadow" ? g = k : k !== a && (k.visible = !1);
  const p = new h.Group();
  if (p.rotation.order = "YXZ", o.rotation.set(0, 0, 0), o.add(p), p.add(a), a.position.set(0, 0, 0), l in Za) {
    const k = new h.Mesh(B0, E0);
    k.scale.setScalar(Za[l]), k.position.y = 0.03, a.add(k);
  }
  const w = Math.sin(c - u), x = d === "keel" && Math.abs(w) > 0.3 ? -Math.sign(w) : e < 0.5 ? 1 : -1, v = Q0(l), M = d === "keel" ? u : d === "crumble" ? c + x * Math.PI / 2 : c;
  let I, E;
  if (d === "keel") {
    const k = (R, j) => -(x * R * Math.sin(v) + j * Math.cos(v)), z = [f.min.x, f.max.x].flatMap((R) => [f.min.y, f.max.y].map((j) => k(R, j)));
    I = Math.max(...z), E = -Math.min(...z);
  } else {
    const k = u - M, z = [f.min.x, f.max.x].flatMap((R) => [f.min.z, f.max.z].map((j) => -R * Math.sin(k) + j * Math.cos(k)));
    I = Math.max(...z), E = -Math.min(...z);
  }
  const W = d === "keel" ? 0.82 : 0.6, y = v < 0.6 ? -0.22 * r : Math.max(0.03, Math.min(l === "scorpio" ? 0.24 : 1, I * W) * r), C = v < 0.6 ? f.max.y * r : y + Math.max(0.1, E * r);
  return { root: o, body: a, frame: p, shadow: g, joints: n, style: d, shape: { turn: v, rest: y, thick: C }, baseScale: r, duration: Y0(d, s), blow: c, yaw: M, facing: u, side: x, from: o.position.clone() };
}
function lp(i, t, s) {
  var n;
  const e = K0(i.style, t, i.side, i.shape), o = i.style === "crumble" && !!i.joints;
  i.joints && !o && q0(i.joints, s), i.frame.rotation.set(o ? 0 : -e.pitch, i.yaw, o ? 0 : e.roll), i.body.rotation.set(0, i.facing - i.yaw + (o ? 0 : e.spin), 0);
  const a = Math.max(0, (t - 0.76) / 0.24);
  if (i.frame.position.y = o ? -0.55 * a ** 1.6 : e.sink, i.body.scale.set(i.baseScale * e.scaleXZ, i.baseScale * Math.max(0.02, e.scaleY), i.baseScale * e.scaleXZ), o && up(i, t), i.root.position.set(i.from.x + Math.sin(i.blow) * e.slide, i.from.y, i.from.z + Math.cos(i.blow) * e.slide), i.shadow) {
    const r = o ? 0 : -e.pitch * 0.2;
    i.shadow.position.x = Math.sin(i.yaw) * r, i.shadow.position.z = Math.cos(i.yaw) * r, (n = i.shadow.userData).size ?? (n.size = i.shadow.scale.x), i.shadow.scale.setScalar(i.shadow.userData.size * Math.max(1e-3, 1 - a));
  }
}
const hp = {
  legL: { at: [-0.12, 0.05, 0.12], turn: [-1.5, 0.5, 0], start: 0.1 },
  legR: { at: [0.16, 0.05, 0.02], turn: [-1.5, -0.7, 0], start: 0.13 },
  armL: { at: [-0.3, 0.08, 0], turn: [0, 0.6, -1.4], start: 0.2 },
  armR: { at: [0.3, 0.08, 0.06], turn: [0, -0.5, 1.45], start: 0.24 },
  head: { at: [0.06, 0.1, 0.5], turn: [0.5, 0.4, 1.3], start: 0.28 }
}, cp = new h.Matrix4(), Ja = new h.Matrix4(), Bi = new h.Vector3(), Ei = new h.Quaternion(), dp = new h.Matrix4(), t0 = new h.Vector3(), e0 = new h.Quaternion(), s0 = new h.Euler(), i0 = new h.Vector3(1, 1, 1);
function up(i, t) {
  const s = i.joints, e = (s.head ?? s.armL ?? s.legL)?.parent, o = Math.min(1, Math.max(0, (t - 0.16) / 0.26)) ** 2, a = s.legL?.userData.rest?.y ?? 0.3;
  Bi.set(0, -a * 0.86 * o, 0), Ei.setFromEuler(s0.set(-0.5 * o, 0, 0.75 * o * i.side)), Ja.copy(cp.compose(Bi, Ei, i0)).invert(), i.body.position.y = Bi.y * i.baseScale, i.body.quaternion.multiply(Ei);
  for (const n in s) {
    const r = s[n], l = hp[n];
    if (!l || r.parent !== e) {
      r.rotation.set(r.rotation.x * 0.9, r.rotation.y * 0.9, r.rotation.z * 0.9);
      continue;
    }
    const d = r.userData.rest, c = Math.min(1, Math.max(0, (t - l.start) / 0.3));
    if (c === 0) continue;
    const u = Math.min(1, Math.max(0, (t - l.start - 0.3) / 0.16)), f = Math.sin(Math.PI * u) * (n === "head" ? 0.09 : 0.03), g = n === "head" ? i.side : 1;
    t0.set(d.x + (l.at[0] * g - d.x) * c, d.y + (l.at[1] - d.y) * c * c + f, d.z + (l.at[2] - d.z) * c), e0.setFromEuler(s0.set(l.turn[0] * c, l.turn[1] * c * g, l.turn[2] * c * g)), dp.compose(t0, e0, i0).premultiply(Ja).decompose(r.position, r.quaternion, O0);
  }
}
const o0 = [
  // creatures, plain and armoured, and a chest's lid
  ["skinned", "lit", "model"],
  ["skinned", "lit", "model", "metal"],
  ["lit", "model", "shadowed", "map", "normalMap"],
  // a fight: slashes, rings, halos, marks over heads
  ["clear", "both"],
  ["clear", "both", "colours"],
  ["clear", "inside"],
  ["both"],
  ["clear", "both", "map"],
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
function pp(i, t) {
  const s = (l) => i.includes(l), e = s("map") ? t : null;
  if (s("sprite")) return new h.Sprite(new h.SpriteMaterial({ map: e, toneMapped: !s("untoned") }));
  const o = { map: e, vertexColors: s("colours"), transparent: s("clear"), side: s("both") ? h.DoubleSide : s("inside") ? h.BackSide : h.FrontSide }, a = s("lit") ? new h.MeshStandardMaterial({
    ...o,
    metalness: s("metal") ? 1 : 0,
    normalMap: s("relief") || s("normalMap") ? t : null,
    roughnessMap: s("relief") ? t : null
  }) : new h.MeshBasicMaterial(o);
  a.forceSinglePass = s("clear") && s("both");
  const n = new h.BufferGeometry();
  n.setAttribute("position", new h.BufferAttribute(new Float32Array(9), 3)), n.setAttribute("normal", new h.BufferAttribute(new Float32Array(9), 3)), n.setAttribute("uv", new h.BufferAttribute(new Float32Array(6), 2)), s("colours") && n.setAttribute("color", new h.BufferAttribute(new Float32Array(9), 3));
  const r = s("instanced") ? new h.InstancedMesh(n, a, 1) : s("skinned") ? new h.SkinnedMesh(n, a) : new h.Mesh(n, a);
  return s("tinted") && r.setColorAt(0, new h.Color()), r.receiveShadow = s("shadowed"), s("model") ? Qt(r) : r;
}
class fp {
  /** `prepare` does to a material what the scene does before it draws one, since that changes the shader. */
  constructor(t, s) {
    b(this, "held", []);
    b(this, "pixel", null);
    this.renderer = t, this.prepare = s;
  }
  get done() {
    return this.held.length === o0.length;
  }
  /** Hand the driver the next kind. `target` is what the scene is drawn to: the shaders for the screen differ. */
  step(t, s, e) {
    if (this.done) return;
    this.pixel ?? (this.pixel = new h.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1));
    const o = pp(o0[this.held.length], this.pixel);
    this.held.push(o), this.prepare(o.material);
    const a = this.renderer.getRenderTarget();
    this.renderer.setRenderTarget(e), this.renderer.compile(o, s, t), this.renderer.setRenderTarget(a);
  }
  /** Lights or shadows have changed, and every shader with them, or the graphics chip lost them all: start again. */
  reset() {
    for (const t of this.held) {
      const { geometry: s, material: e } = t;
      s.dispose(), e.dispose(), t.dispose?.();
    }
    this.held.length = 0;
  }
  dispose() {
    this.reset(), this.pixel?.dispose(), this.pixel = null;
  }
}
const Ys = 24, ni = 7, Pe = ni + 1, a0 = 6, n0 = 0.55, mp = 0.018;
class gp {
  constructor() {
    b(this, "mesh");
    b(this, "slots", Array.from({ length: Ys }, () => null));
    b(this, "position", new h.BufferAttribute(new Float32Array(Ys * Pe * 3), 3));
    b(this, "color", new h.BufferAttribute(new Float32Array(Ys * Pe * 4), 4));
    b(this, "tint", new h.Color());
    b(this, "warm", !1);
    const t = [];
    for (let o = 0; o < Ys; o++) {
      const a = o * Pe;
      for (let n = 0; n < ni; n++) t.push(a, a + 1 + n, a + 1 + (n + 1) % ni);
    }
    const s = new h.BufferGeometry();
    s.setIndex(t), s.setAttribute("position", this.position.setUsage(h.DynamicDrawUsage)), s.setAttribute("color", this.color.setUsage(h.DynamicDrawUsage));
    const e = new h.MeshBasicMaterial({ vertexColors: !0, transparent: !0, depthWrite: !1 });
    this.mesh = new h.Mesh(s, e), this.mesh.name = "floorSplats", this.mesh.frustumCulled = !1, this.mesh.onAfterRender = () => {
      this.warm = !0;
    };
  }
  get count() {
    return this.slots.reduce((t, s) => t + (s ? 1 : 0), 0);
  }
  add(t, s, e, o = Math.random) {
    let a = this.slots.indexOf(null);
    a < 0 && (a = this.slots.reduce((d, c, u) => c.age > this.slots[d].age ? u : d, 0));
    const n = 0.16 + o() * 0.14, r = t + (o() - 0.5) * 0.3, l = s + (o() - 0.5) * 0.3;
    this.slots[a] = { x: r, z: l, age: 0 }, this.tint.setHex(e);
    for (let d = 0; d < Pe; d++) {
      const c = (d - 1) / ni * Math.PI * 2, u = d === 0 ? 0 : n;
      this.position.setXYZ(a * Pe + d, r + Math.cos(c) * u, mp, l - Math.sin(c) * u), this.color.setXYZW(a * Pe + d, this.tint.r, this.tint.g, this.tint.b, n0);
    }
    this.position.needsUpdate = !0, this.color.needsUpdate = !0, this.mesh.visible = !0;
  }
  /** Fade by `dt` seconds, and drop the ones whose tile `seen` no longer shows. */
  update(t, s) {
    this.mesh.visible && (this.slots.forEach((e, o) => {
      if (!e) return;
      e.age += t;
      const a = e.age >= a0 || !s(Math.round(e.x), Math.round(e.z));
      a && (this.slots[o] = null);
      const n = a ? 0 : n0 * (1 - e.age / a0);
      for (let r = 0; r < Pe; r++) this.color.setW(o * Pe + r, n);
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
const Kt = class Kt {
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
  setModalPaused(t, s = typeof performance < "u" ? performance.now() : 0) {
    const e = !!t;
    return this.modalPaused === e ? !1 : (this.modalPaused = e, this.resetPerfWindow(), e ? (this.wakePending = !1, this.frameStats.idle = !0, !1) : (this.wakePending = !0, this.lastActivityAt = s, this.lastDrawTime = s, !0));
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
    if (this.modalPaused && !this.wakePending)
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
b(Kt, "ACTIVE_HOLD_MS", 1200), /** Initial idle frame rate while ambient transitions settle. */
b(Kt, "IDLE_FPS", 30), /** Calm-dungeon deep-idle frame rate once nothing has moved for DEEP_IDLE_AFTER_MS. */
b(Kt, "DEEP_IDLE_FPS", 15), /** Further lowered deep-idle cadence when the user enabled reduced motion. */
b(Kt, "REDUCED_MOTION_DEEP_IDLE_FPS", 10), /** Milliseconds of calm after last activity before stepping down from IDLE_FPS to DEEP_IDLE_FPS. */
b(Kt, "DEEP_IDLE_AFTER_MS", 4e3);
let Yi = Kt;
const wp = [
  "map",
  "alphaMap",
  "normalMap",
  "roughnessMap",
  "metalnessMap",
  "emissiveMap",
  "aoMap",
  "bumpMap"
];
function Ki(i) {
  const t = i;
  for (const s of wp) {
    const e = t[s];
    e?.isTexture && e.userData?.ownedByMaterial && e.dispose();
  }
  op(i) || i.dispose();
}
function r0(i) {
  return i && (i.userData.ownedByMaterial = !0), i;
}
function kt(i) {
  i.traverse((t) => {
    const s = t;
    t.isInstancedMesh && t.dispose(), t.isSkinnedMesh && t.skeleton.dispose(), s.geometry && !t.isSprite && !s.geometry.userData?.shared && s.geometry.dispose();
    const e = s.material;
    e && !Array.isArray(e) && e.userData?.fireClone ? e.dispose() : Array.isArray(e) ? e.forEach((a) => !a.userData?.shared && Ki(a)) : e && !e.userData?.shared && Ki(e);
    const o = t;
    o.isLight && o.dispose();
  });
}
function yp(i, t, s) {
  const e = new h.BoxGeometry(i, t, s), o = e.getIndex(), a = e.groups, n = [], r = [];
  for (const l of a) {
    const d = l.materialIndex === 2 ? r : l.materialIndex === 3 ? null : n;
    if (d)
      for (let c = l.start; c < l.start + l.count; c++) d.push(o.getX(c));
  }
  return e.setIndex([...n, ...r]), e.clearGroups(), e.addGroup(0, n.length, 0), e.addGroup(n.length, r.length, 1), e;
}
function Xe() {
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
    wall: yp(1.005, 1.12, 1.005),
    wallCap: new V(1.05, 0.075, 1.05),
    pillar: new V(0.3, 1.3, 0.3),
    pillarCap: new V(0.38, 0.07, 0.38),
    niche: wd(),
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
function Mp(i, t) {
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
function xp() {
  return { uLavaTime: { value: 0 }, uLavaDetail: { value: 2 }, uLavaMask: { value: null }, uLavaSize: { value: new h.Vector2(1, 1) } };
}
function bp(i, t) {
  const s = new Uint8Array(i * t * 4), e = new h.DataTexture(s, i, t, h.RGBAFormat, h.UnsignedByteType);
  return e.magFilter = h.LinearFilter, e.minFilter = h.LinearFilter, e.generateMipmaps = !1, e.wrapS = e.wrapT = h.ClampToEdgeWrapping, e.colorSpace = h.NoColorSpace, e.needsUpdate = !0, { data: s, texture: e };
}
function Sp(i, t, s) {
  let e = !1;
  for (let o = 0; o < t; o++) {
    const a = s(o) ? 255 : 0, n = o * 4;
    i.data[n] !== a && (i.data[n] = i.data[n + 1] = i.data[n + 2] = a, i.data[n + 3] = 255, e = !0);
  }
  return e && (i.texture.needsUpdate = !0), e;
}
const vp = (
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
function Pp(i) {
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
        ${vp}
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
function l0(i, t, s = 2.6) {
  const { width: e, height: o } = i, a = new Float32Array(e * o), n = Math.ceil(s);
  for (let r = 0; r < o; r++) for (let l = 0; l < e; l++) {
    const d = r * e + l;
    if (t(d))
      for (let c = -n; c <= n; c++) for (let u = -n; u <= n; u++) {
        const f = l + u, g = r + c;
        if (f < 0 || g < 0 || f >= e || g >= o || !u && !c) continue;
        const p = Math.pow(Math.max(0, 1 - Math.hypot(u, c) / (s + 0.4)), 1.6), w = g * e + f;
        a[w] = 1 - (1 - a[w]) * (1 - p * 0.7);
      }
  }
  for (let r = 0; r < a.length; r++) t(r) && (a[r] = 0);
  return a;
}
const W0 = /* @__PURE__ */ new Set([B.Floor, B.Embers, B.Grass, B.TrapHidden, B.TrapRevealed, B.TrapTriggered, B.PressurePlate]);
function ue(i, t, s, e) {
  let o = i * 374761393 + t * 668265263 + s * 2246822519 + e * 3266489917 >>> 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177) >>> 0, ((o ^ o >>> 16) >>> 0) / 4294967296;
}
function kp(i, t = 4) {
  const { width: s, height: e, tiles: o } = i, a = new Uint8Array(s * e).fill(255);
  let n = [];
  for (let r = 0; r < o.length; r++) o[r].type === B.Lava && (a[r] = 0, n.push(r));
  for (let r = 1; r <= t && n.length; r++) {
    const l = [];
    for (const d of n) {
      const c = d % s, u = d / s | 0;
      for (let f = -1; f <= 1; f++) for (let g = -1; g <= 1; g++) {
        const p = c + g, w = u + f;
        if (p < 0 || w < 0 || p >= s || w >= e) continue;
        const x = w * s + p;
        a[x] !== 255 || !W0.has(o[x].type) || (a[x] = r, l.push(x));
      }
    }
    n = l;
  }
  return a;
}
function Ip(i, t) {
  const { width: s, height: e, tiles: o } = i, a = kp(i, 4), n = [], r = /* @__PURE__ */ new Set(), l = [0, 0.26, 0.12, 0.05, 0.02];
  for (let d = 0; d < e; d++) for (let c = 0; c < s; c++) {
    const u = d * s + c;
    if (!W0.has(o[u].type)) continue;
    const f = a[u], g = f <= 4 ? l[f] : 8e-3;
    if (ue(c, d, t, 1) >= g || r.has(u - 1) || r.has(u - s) || r.has(u - s - 1) || r.has(u - s + 1)) continue;
    r.add(u);
    let p = 0, w = 0;
    if (f <= 4)
      for (let E = -3; E <= 3; E++) for (let W = -3; W <= 3; W++) {
        const y = c + W, C = d + E;
        if (y < 0 || C < 0 || y >= s || C >= e || o[C * s + y].type !== B.Lava) continue;
        const k = 1 / (W * W + E * E);
        p -= W * k, w -= E * k;
      }
    const x = (ue(c, d, t, 2) - 0.5) * 0.9, v = (p || w ? Math.atan2(w, p) : ue(c, d, t, 3) * Math.PI * 2) + x, M = f <= 4 ? 1 - (f - 1) / 4 : 0, I = f <= 2 ? 0.3 : 0;
    n.push({
      idx: u,
      x: c - Math.cos(v) * I + (ue(c, d, t, 4) - 0.5) * 0.2,
      z: d - Math.sin(v) * I + (ue(c, d, t, 5) - 0.5) * 0.2,
      angle: v,
      len: 0.85 + M * 0.45 + ue(c, d, t, 6) * 0.35,
      width: 0.45 + M * 0.25 + ue(c, d, t, 7) * 0.2,
      heat: f <= 4 ? Math.max(0.1, M * M * (0.55 + ue(c, d, t, 8) * 0.45)) : 0.05 + ue(c, d, t, 8) * 0.08,
      variant: Math.floor(ue(c, d, t, 9) * 4)
    });
  }
  return n;
}
let Ye;
function Cp() {
  if (Ye !== void 0) return Ye;
  if (Ye = null, typeof document > "u") return null;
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
      const f = u % 2 * 128, g = Math.floor(u / 2) * 128, p = [], w = (v, M, I, E, W, y) => {
        let C = 0;
        for (let k = 0; k < E; k++) {
          C = C * 0.72 + (l() - 0.5) * 0.42, I = (I + C) * 0.9;
          const z = 3 + l() * 2.5, R = v + Math.cos(I) * z, j = M + Math.sin(I) * z;
          if (R < 3 || j < 3 || R > 125 || j > 125) break;
          const O = 1 - k / E;
          if (p.push({ x0: v, y0: M, x1: R, y1: j, w: W * (0.12 + 0.88 * O * O) * (0.75 + l() * 0.5) }), v = R, M = j, y < 2 && l() < (y ? 0.12 : 0.26)) {
            const H = l() < 0.5 ? -1 : 1;
            w(v, M, I + H * (0.6 + l() * 0.6), Math.floor((E - k) * (0.35 + l() * 0.3)), W * 0.5, y + 1);
          }
        }
      };
      w(5, 128 / 2 + (l() - 0.5) * 20, (l() - 0.5) * 0.3, 34, 6 + l() * 2.5, 0);
      const x = (v, M, I, E, W = 0) => {
        v.strokeStyle = M, v.lineCap = "round", v.lineJoin = "round";
        for (const y of p)
          y.w < W || (v.lineWidth = Math.max(0.6, y.w * I + E), v.beginPath(), v.moveTo(f + y.x0, g + y.y0), v.lineTo(f + y.x1, g + y.y1), v.stroke());
      };
      a.save(), a.beginPath(), a.rect(f, g, 128, 128), a.clip(), a.filter = "blur(2px)", x(a, "rgba(14,9,7,0.26)", 1.5, 3), a.filter = "none", x(a, "rgba(8,5,4,0.95)", 1.15, 1.2), x(a, "rgba(46,14,6,1)", 0.55, 0, 2.2), a.restore(), n.save(), n.beginPath(), n.rect(f, g, 128, 128), n.clip(), n.filter = "blur(1.5px)", x(n, "rgb(120,36,6)", 0.6, 0, 2.6), n.filter = "blur(0.6px)", x(n, "rgb(230,110,24)", 0.28, 0, 3.6), n.filter = "none", x(n, "rgb(255,200,120)", 0.1, 0, 6.2), n.restore();
    }
    const d = new h.CanvasTexture(e);
    d.colorSpace = h.SRGBColorSpace;
    const c = new h.CanvasTexture(o);
    c.colorSpace = h.SRGBColorSpace;
    for (const u of [d, c])
      u.magFilter = h.LinearFilter, u.minFilter = h.LinearMipmapLinearFilter, u.anisotropy = 4;
    Ye = { map: d, glow: c };
  } catch {
    Ye = null;
  }
  return Ye;
}
function Tp(i, t, s) {
  const e = Cp();
  if (!e) return null;
  const o = Ip(i, t);
  if (!o.length) return null;
  const a = new h.PlaneGeometry(1, 1);
  a.rotateX(-Math.PI / 2);
  const n = a.getAttribute("uv");
  for (let f = 0; f < n.count; f++) n.setXY(f, n.getX(f) * 0.5, 0.5 + n.getY(f) * 0.5);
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
  r.onBeforeCompile = (f) => {
    f.uniforms.uFissurePulse = s, f.vertexShader = f.vertexShader.replace("#include <uv_vertex>", `#include <uv_vertex>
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
        #endif`), f.fragmentShader = f.fragmentShader.replace("#include <common>", `#include <common>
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
  const d = new h.Object3D(), c = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0), u = o.map((f, g) => {
    d.position.set(f.x, 4e-3, f.z), d.rotation.set(0, -f.angle, 0), d.scale.set(f.len, 1, f.width), d.updateMatrix();
    const p = new h.Color(1, f.heat, f.variant / 3);
    return l.setMatrixAt(g, c), l.setColorAt(g, p), { idx: f.idx, m: d.matrix.clone(), col: p };
  });
  return { inst: l, items: u };
}
const _p = 2.8, V0 = 34, ri = (i) => Math.max(_p, Math.min(V0, i));
function zp(i) {
  if (!i || typeof i != "object") return null;
  const t = i, s = (l) => typeof l == "number" && Number.isFinite(l) ? l : null, e = s(t.yaw), o = s(t.zoom);
  if (e === null || o === null) return null;
  const a = s(t.panX) ?? 0, n = s(t.panZ) ?? 0, r = (l) => Math.max(-60, Math.min(60, l));
  return { yaw: Math.atan2(Math.sin(e), Math.cos(e)), zoom: ri(o), panX: r(a), panZ: r(n), follow: t.follow !== !1 };
}
const qi = (i, t) => i.tiles[t.y * i.width + t.x]?.roomId ?? -1;
function Dp(i, t) {
  const s = qi(i, t), e = (a) => !!i.tiles[a.y * i.width + a.x]?.visible, o = [{ x: t.x, y: t.y }];
  i.tiles.forEach((a, n) => {
    (s >= 0 ? a.explored && a.roomId === s : a.visible) && o.push({ x: n % i.width, y: Math.floor(n / i.width) });
  });
  for (const a of i.enemies)
    if (!(a.hp <= 0 || !e(a)) && (o.push(a), !a.isAlly))
      for (const n of a.windup?.tiles ?? []) e(n) && o.push(n);
  return o;
}
function Ap(i, t, s) {
  const e = Math.cos(s.yaw), o = Math.sin(s.yaw), a = Math.max(0.2, Math.sin(s.pitch)), n = (I) => I.x * e - I.y * o, r = (I) => (-I.x * o - I.y * e) * a;
  let l = 1 / 0, d = -1 / 0, c = 1 / 0, u = -1 / 0;
  for (const I of i)
    l = Math.min(l, n(I)), d = Math.max(d, n(I)), c = Math.min(c, r(I)), u = Math.max(u, r(I));
  const f = 1.1, g = 1.4 * Math.cos(s.pitch);
  l -= f, d += f, c -= f * a, u += f * a + g;
  const p = Math.min(1, Math.max(0.4, s.usable ?? 1)), w = Math.min(V0, Math.max(s.least, (u - c) / p, (d - l) / Math.max(0.2, s.aspect))), x = (I, E, W) => Math.min(E + W, Math.max(E - W, I)), v = x((l + d) / 2, n(t), w * s.aspect / 2 * 0.75), M = x((c + u) / 2, r(t), w * p / 2 * 0.75) / a;
  return { x: v * e - M * o, z: -v * o - M * e, size: w };
}
const Oi = 44, h0 = 10, Rp = /* @__PURE__ */ new Set(["fire", "gas", "steam", "trap", "vent", "oil", "breath", "flare"]);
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
const ht = class ht {
  constructor(t, s, e) {
    b(this, "container");
    b(this, "engine");
    b(this, "callbacks");
    b(this, "renderer");
    b(this, "composer");
    b(this, "composerTarget");
    b(this, "bloomPass");
    b(this, "outputPass");
    /** Kicked kegs under way. The keg itself already stands where it will stop, out of sight until the roll gets there. */
    b(this, "kegRolls", []);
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
    b(this, "staticFloorGeos", null);
    // Groups
    b(this, "worldGroup", new h.Group());
    b(this, "works", new Zh());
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
    b(this, "waterRings", new Wh());
    b(this, "waterUniforms", Hh(this.waterRings.uniforms));
    /** Distance to the banks this viewer knows of, and the preset of each pool. */
    b(this, "waterField", null);
    b(this, "waterPresets", new Uint8Array(0));
    /** Props that may turn out to stand in a pool: they get a water tile (after waterCoords in the mesh) instead of a slab. */
    b(this, "wadingPropCoords", []);
    b(this, "inPool", new Uint8Array(0));
    /** Rough stone kerbs along every known edge of a pool. */
    b(this, "bankInst", null);
    b(this, "bankCoords", []);
    b(this, "metalReflections", new Pc());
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
    b(this, "lavaUniforms", xp());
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
    b(this, "composeSolidSet", /* @__PURE__ */ new Set([B.Wall, B.DoorSecret, B.Chasm]));
    b(this, "composeDoorSet", /* @__PURE__ */ new Set([B.DoorOpen]));
    b(this, "floorCoords", []);
    b(this, "waterCoords", []);
    b(this, "lavaCoords", []);
    /** Localized floor-hugging mist patches over damp water, room corners, and distant corridors. */
    b(this, "mistInst", null);
    b(this, "mistTex", null);
    b(this, "mistPatches", []);
    b(this, "mistHadVisible", !1);
    /** Crystal / pylon tiles collected once per floor so updateTileVisibility avoids scanning the full grid. */
    b(this, "glowFeatureCoords", []);
    /** Dirty-driven shadow map updates: static walls/props cast shadows, actors use contact discs. */
    b(this, "shadowDirty", !0);
    b(this, "shadowLastR", NaN);
    b(this, "shadowLastU", NaN);
    b(this, "shadowTmp", new h.Vector3());
    b(this, "shadowSnappedTmp", new h.Vector3());
    /** Skip full-scene drawInOnePass traversal unless scene groups actually gained children. */
    b(this, "singlePassDirty", !0);
    b(this, "lastSceneCounts", [-1, -1, -1, -1]);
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
    b(this, "lastHoverSig", "");
    /** The last press was a finger's. */
    b(this, "byTouch", !1);
    b(this, "hadProjectedFloaters", !1);
    b(this, "pathMarkers", []);
    b(this, "previewPath", []);
    b(this, "previewPathSig", "");
    b(this, "previewStepInst", null);
    b(this, "previewDestMesh", null);
    b(this, "previewStepGeo", new h.CircleGeometry(0.05, 10));
    b(this, "previewStepMat", new h.MeshBasicMaterial({ color: 15391152, transparent: !0, opacity: 0.4, depthWrite: !1 }));
    b(this, "telegraphGroup", new h.Group());
    b(this, "telegraphMeshes", []);
    // Camera state
    b(this, "frustumSize", 11.5);
    /** Close 3/4 view uses a true perspective camera (#2584 item 6); the orthographic one stays for the other modes. */
    b(this, "persp", new h.PerspectiveCamera(38, 1, 0.1, 300));
    /** Holds the last material of each compiled shader so floor rebuilds reuse programs instead of relinking them. */
    b(this, "programKeeper");
    b(this, "shaderWarmup");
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
    b(this, "projectilePool", new _l());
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
    b(this, "floorSplats", new gp());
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
    /** Creatures on this floor that nobody has seen yet, and so have no model. */
    b(this, "unseenFoes", /* @__PURE__ */ new Map());
    b(this, "lastEventAt", 0);
    b(this, "lastPreparedAt", 0);
    /** A floor was built and has not been drawn yet, and whether its tiles need another look after that. */
    b(this, "justArrived", !1);
    b(this, "tilesDue", !1);
    /** Something has changed that the next frame should show before anything is added to it. */
    b(this, "showFirst", !1);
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
    b(this, "heroContinuousWalk", !1);
    b(this, "heroAutoWalking", !1);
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
    /** The whole room in one picture (roomView.ts) while it is on; `depth` and `id` are where it was opened. */
    b(this, "roomView", null);
    /** A competitive match is on: weapon arts have no Moment there. */
    b(this, "inMatch", !1);
    /** Enemy attacks of one turn play one after another (#2588 item 7), so you can see who hit you. */
    b(this, "staggerQueue", []);
    b(this, "batchAttacks", 0);
    b(this, "batchDelay", 0);
    b(this, "batchOpen", !1);
    // ---------------------------------------------------------------- Phase 3: combat presentation
    /** Cosmetic contact cues advance on the same clock as weapon poses and projectiles. */
    b(this, "pendingImpacts", new Gl());
    /** Teammates' weapons (from the co-op overlay), so their swings match their gear like yours do. */
    b(this, "allyWeapons", /* @__PURE__ */ new Map());
    b(this, "attackSequence", new bl());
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
    /**
     * New props of one update get PROP_BUDGET_MS; the rest are built in the frames after it. Arriving on a floor, or
     * opening the door to a full room, built them all before anything could be drawn.
     */
    b(this, "propDeadline", 1 / 0);
    b(this, "propsLate", !1);
    /** Whose eyes the tiles were last looked at through, and from where. */
    b(this, "tilesFrom", "");
    b(this, "lastSplash", { x: 0, z: 0, at: -1 });
    /** What makes each guardian on the floor weak or strong now (bossConditions), for its aspect. */
    b(this, "bossMood", /* @__PURE__ */ new Map());
    /** The foe's own "!!", over the hero while a blow is coming down on this tile. */
    b(this, "heroWarning", null);
    b(this, "brews", []);
    /** The area marks each foe had out at the last sync. */
    b(this, "markedBy", /* @__PURE__ */ new Map());
    /** Frame pacing, modal pause, idle throttling, and rolling perf-window stats (framePacer.ts). */
    b(this, "pacer", new Yi());
    /** Frames actually drawn and frames skipped while idle or modal-paused, for the perf panel. */
    b(this, "frameStats", this.pacer.frameStats);
    b(this, "contextLost", !1);
    b(this, "contextLostTimer", 0);
    b(this, "recoveryBanner", new Xr());
    b(this, "moteSpawnAccum", 0);
    b(this, "onContextLost", (t) => this.handleContextLost(t));
    b(this, "onContextRestored", () => this.handleContextRestored());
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
        } catch (s) {
          this.onFrameError(s);
        }
      }
    });
    b(this, "loop", (t) => {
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
    const r = ns(), l = r || e.initialQuality === "low", d = l ? "" : xr(), c = l || Qr(d);
    this.renderer = new h.WebGLRenderer({ antialias: !c, powerPreference: "high-performance" }), this.renderer.debug.checkShaderErrors = !1, this.lightOcclusion = new dc(this.renderer, this.scene, (k) => this.metalReflections.apply(k)), this.programKeeper = new ep(this.renderer), Xi.add(this.programKeeper), this.shaderWarmup = new fp(this.renderer, (k) => {
      this.metalReflections.apply(k), _0(k, this.renderer, this.scene);
    });
    try {
      this.gpuName();
    } catch {
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, r ? 1 : 2)), this.renderer.setSize(o, a), this.renderer.shadowMap.enabled = !0, this.renderer.shadowMap.autoUpdate = !1, this.renderer.shadowMap.type = c ? h.PCFShadowMap : h.PCFSoftShadowMap, this.renderer.toneMapping = h.ACESFilmicToneMapping, this.renderer.toneMappingExposure = 1.18, this.renderer.info.autoReset = !1, this.renderer.domElement.addEventListener("webglcontextlost", this.onContextLost, !1), this.renderer.domElement.addEventListener("webglcontextrestored", this.onContextRestored, !1), t.appendChild(this.renderer.domElement);
    const u = this.renderer.getContext(), f = this.renderer.capabilities.isWebGL2 ? Math.min(4, Number(u.getParameter(u.MAX_SAMPLES)) || 0) : 0, g = u.getExtension("WEBGL_debug_renderer_info"), p = String(
      (g ? u.getParameter(g.UNMASKED_RENDERER_WEBGL) : u.getParameter(u.RENDERER)) || ""
    ), w = /SwiftShader|llvmpipe|Software/i.test(p);
    this.isSoftwareRenderer = w, this.gpuTimer = this.renderer.capabilities.isWebGL2 ? new ca(u, Ao(r, p)) : null;
    const x = w ? "low" : e.initialQuality ?? "high", v = w ? {} : Lo(e.initialOverrides ?? {}), M = Bo(x, v, {
      pixelRatio: window.devicePixelRatio || 1,
      mobile: r,
      software: w,
      maxSamples: f
    });
    this.gfxQuality = x, this.graphicsOverrides = v, this.effectiveGraphicsKey = JSON.stringify([x, M]), this.particleQuality = M.particleQuality, this.textureDetail = M.textureDetail, this.atmosphereEnabled = M.atmosphere, this.metalReflections.enabled = M.reflections, this.lodPixels = M.modelDetail === "full" ? 0 : wa[x], this.postEnabled = M.postProcessing, this.waterUniforms.uWaterReflection.value = M.reflections ? 1 : 0, this.waterUniforms.uWaterDetail.value = x === "low" ? 0 : x === "medium" ? 1 : 2, this.lavaUniforms.uLavaDetail.value = x === "low" ? 0 : x === "medium" ? 1 : 2, this.wallOcclusionUniforms.uWallOcclusionStrength.value = M.ambientOcclusion ? 0.42 : 0, this.renderer.setPixelRatio(M.pixelRatio), this.renderer.shadowMap.enabled = M.shadowSize > 0;
    const I = this.postEnabled ? o : 1, E = this.postEnabled ? a : 1;
    this.composerTarget = new h.WebGLRenderTarget(I, E, {
      samples: this.postEnabled ? M.postSamples : 0
    }), this.bloomPass = new De(new h.Vector2(I, E), 0.16, 0.24, 0.88), this.composer = this.buildComposer(this.composerTarget), this.textures = ia("sewers"), this.hemiLight = new h.HemisphereLight(9280166, 3485223, 0.92), this.scene.add(this.hemiLight);
    const W = M.shadowSize || 512;
    this.dirLight = new h.DirectionalLight(11121595, 0.6), this.dirLight.position.set(14, 24, 12), this.dirLight.castShadow = M.shadowSize > 0, this.dirLight.shadow.mapSize.set(W, W), this.dirLight.shadow.camera.near = 2, this.dirLight.shadow.camera.far = 60;
    const y = 14;
    this.dirLight.shadow.camera.left = -y, this.dirLight.shadow.camera.right = y, this.dirLight.shadow.camera.top = y, this.dirLight.shadow.camera.bottom = -y, this.dirLight.shadow.bias = -8e-4, this.dirLight.shadow.normalBias = 0.025, this.dirLight.shadow.radius = 2.8, this.scene.add(this.dirLight, this.dirLight.target), this.rimLight = new h.DirectionalLight(9346219, 0.4), this.rimLight.position.set(-16, 10, -14), this.scene.add(this.rimLight, this.rimLight.target), this.pool = new Ec(Ti[this.particleQuality], Oi), this.scene.add(this.pool.points, this.floorSplats.mesh), this.lightPool = new Tl(this.fxGroup, this.particleQuality === "low" ? 0 : this.particleQuality === "medium" ? 1 : 3);
    for (let k = 0; k < 18; k++)
      this.ambientMotes.push({
        slot: k,
        torchIdx: k % 6,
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
    }), this.previewStepGeo.userData.shared = !0, this.previewStepMat.userData.shared = !0, this.glowPoints = new h.Points(this.glowGeo, this.glowMat), this.glowPoints.frustumCulled = !1, this.glowPoints.renderOrder = 5, this.scene.add(this.glowPoints), this.glowMat.uniforms.uStrength.value = this.postEnabled ? 0.5 : 0.72, this.resizeTorchPool(M.torchBudget), this.scene.add(this.works.group, this.worldGroup, this.propsGroup, this.actorsGroup, this.fxGroup, this.overlayGroup, this.coopGroup, this.matchGroup, this.flameGroup), this.overlayGroup.add(this.telegraphGroup), this.overlayGroup.add(this.aimGroup), this.builtHeroClass = this.engine.state.hero.heroClass, this.heroVisual = as(this.engine.state.hero.heroClass), this.actorsGroup.add(this.heroVisual.root), this.hoverMarker = le("hover", 15261649, 0.96, 0.5), this.hoverMarker.rotation.x = -Math.PI / 2, this.hoverMarker.position.y = 0.04, this.hoverMarker.visible = !1, this.hoverTarget = he("target", 13660239, 0.46, 0.85), this.hoverTarget.rotation.x = -Math.PI / 2, this.hoverTarget.visible = !1, this.overlayGroup.add(this.hoverTarget), this.overlayGroup.add(this.targetingGroup), this.overlayGroup.add(this.hoverMarker), this.bindEvents(), this.rebuildFloor(), this.syncEntities(!0), this.recenter(!0), this.unsub = this.engine.events.subscribe(this.onSimEvent), this.resizeObserver = new ResizeObserver(() => this.handleResize()), this.resizeObserver.observe(t), this.lastTime = performance.now(), this.pacer.syncDrawTime(this.lastTime), this.rafId = requestAnimationFrame(this.loop);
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
    const a = new h.MeshBasicMaterial({ map: g0(), color: 16777215, transparent: !0, opacity: 0, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0, fog: !1 }), n = new h.Mesh(new h.PlaneGeometry(0.9, 1.5), a);
    n.position.set(t, 0.76, s), n.rotation.y = this.camYaw, this.fxGroup.add(n);
    const r = this.mindEffects === "reduced" ? 0.55 : 1;
    this.transientFx.push({ mesh: n, age: 0, life: e === "shadow" ? 1.1 : 1.9, kind: "figment", peak: (0.5 + o * 0.08) * r, spin: e === "shadow" ? t % 2 ? 0.9 : -0.9 : 0 });
  }
  /** A moment the stone kept (core/echoes.ts): pale figures walk their paths and are gone. The board plays on. */
  spawnEcho(t) {
    if (this.mindEffects === "off") return;
    const s = this.mindEffects === "reduced" ? 0.4 : 0.62;
    for (const e of t) {
      const o = this.reduceMotion ? [e.path[Math.floor(e.path.length / 2)]] : e.path, a = iu(e.pose === "tall");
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
    this.unsub?.(), this.terrainMemory.clear(), this.visualFloor = null, this.visualViewerId = "", this.soloTerrainMemory = !0, this.engine = t, this.actorsGroup.remove(this.heroVisual.root), kt(this.heroVisual.root), this.builtHeroClass = t.state.hero.heroClass, this.heroVisual = as(t.state.hero.heroClass), this.actorsGroup.add(this.heroVisual.root), this.builtDepth = -1, this.rebuildFloor(), this.syncEntities(!0), this.recenter(!0), this.unsub = this.engine.events.subscribe(this.onSimEvent);
  }
  /**
   * Smoothly applies an authoritative server state update in Co-op mode without snapping
   * the camera or rebuilding static geometry unless the floor depth actually changed.
   */
  applyExternalState(t, s = []) {
    this.soloTerrainMemory && (this.soloTerrainMemory = !1, this.terrainMemory.clear(), this.visualFloor = null, this.visualViewerId = "\0");
    const e = this.builtDepth, o = this.builtFloorSeed, a = t.state.currentDepth, n = t.getFloor().seed, r = t.state.hero.heroClass, l = this.visualViewerId !== t.state.hero.id;
    this.engine = t, r !== this.builtHeroClass && (this.actorsGroup.remove(this.heroVisual.root), kt(this.heroVisual.root), this.builtHeroClass = r, this.heroVisual = as(r), this.actorsGroup.add(this.heroVisual.root)), e !== a || o !== n ? (this.flushImpacts(0, !0), this.builtDepth = -1, this.builtFloorSeed = null, this.snapAlliesOnNextOverlay = !0, this.rebuildFloor(), this.syncEntities(!0), this.recenter(!0)) : (l && (this.snapAlliesOnNextOverlay = !0), this.syncEntities(l), this.updateTileVisibility(), l && this.recenter(!0));
    for (const c of s)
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
      this.autoGov = null;
      return;
    }
    const s = performance.now() / 1e3;
    this.autoGov ? this.autoGov.quality !== this.gfxQuality && this.autoGov.sync(this.gfxQuality, s) : (this.autoGov = new vs(this.gfxQuality), this.contextLossCount && this.autoGov.capAt("low"));
  }
  /** What Auto graphics is doing, for the perf panel and diagnostics. */
  autoQualityStatus() {
    return this.autoGov ? { enabled: !0, quality: this.autoGov.quality, lastFps: this.autoGov.lastFps, windows: this.autoGov.windows } : { enabled: !1 };
  }
  setGraphicsQuality(t, s) {
    s !== void 0 && (this.graphicsOverrides = Lo(s));
    const e = this.renderer.getContext(), o = this.renderer.capabilities.isWebGL2 ? Math.min(4, Number(e.getParameter(e.MAX_SAMPLES)) || 0) : 0, a = Bo(t, this.graphicsOverrides, {
      pixelRatio: window.devicePixelRatio || 1,
      mobile: ns(),
      software: this.isSoftwareRenderer,
      maxSamples: o
    }), n = JSON.stringify([t, a]);
    this.gfxQuality = t;
    const r = a.postProcessing ? a.postSamples : 0;
    if (n === this.effectiveGraphicsKey && this.composerTarget.samples === r) return;
    this.effectiveGraphicsKey = n, this.gpuTimer?.reset(), this.particleQuality = a.particleQuality, this.lightPool?.setMaxLights(this.particleQuality === "low" ? 0 : this.particleQuality === "medium" ? 1 : 3);
    const l = this.textureDetail !== a.textureDetail;
    if (this.textureDetail = a.textureDetail, l) {
      for (const v of this.floorInsts) {
        const M = this.textureDetail === "detailed" ? v.userData.variantIdx : 0, I = v.material;
        I.normalMap = this.textures.floorNormalVariants[M], I.roughnessMap = this.textures.floorRoughnessVariants[M], I.needsUpdate = !0;
      }
      if (this.textureDetail === "shared")
        for (let v = 1; v < this.textures.floorNormalVariants.length; v++)
          this.textures.floorNormalVariants[v].dispose(), this.textures.floorRoughnessVariants[v].dispose();
    }
    this.atmosphereEnabled = a.atmosphere, this.metalReflections.enabled = a.reflections, this.lodPixels = a.modelDetail === "full" ? 0 : wa[t], this.lodTimer = 0, this.waterUniforms.uWaterReflection.value = a.reflections ? 1 : 0, this.waterUniforms.uWaterDetail.value = t === "low" ? 0 : t === "medium" ? 1 : 2, this.lavaUniforms.uLavaDetail.value = t === "low" ? 0 : t === "medium" ? 1 : 2, this.memoryEstimate = null;
    const d = this.postEnabled;
    this.postEnabled = a.postProcessing, this.wallOcclusionUniforms.uWallOcclusionStrength.value = a.ambientOcclusion ? 0.42 : 0, a.ambientOcclusion && this.wallOcclusion && xa(this.wallOcclusion, this.engine.getFloor(), this.visualTopology), this.pool && this.pool.capacity !== Math.max(Oi + 8, Ti[a.particleQuality]) && (this.pool.resize(Ti[a.particleQuality], Oi), this.regionParticles = []);
    const c = this.renderer.shadowMap.enabled, u = this.torchPool.length;
    this.renderer.setPixelRatio(a.pixelRatio), this.renderer.shadowMap.enabled = a.shadowSize > 0, this.dirLight.castShadow = a.shadowSize > 0, a.shadowSize && this.dirLight.shadow.mapSize.x !== a.shadowSize && (this.dirLight.shadow.map?.dispose(), this.dirLight.shadow.map = null, this.dirLight.shadow.mapSize.set(a.shadowSize, a.shadowSize), this.dirLight.shadow.needsUpdate = !0), this.renderer.shadowMap.enabled && (this.shadowDirty = !0, this.shadowLastR = NaN, this.shadowLastU = NaN);
    const f = Math.max(1, this.container.clientWidth), g = Math.max(1, this.container.clientHeight), p = this.postEnabled ? a.postSamples : 0, w = this.postEnabled ? f : 1, x = this.postEnabled ? g : 1;
    (this.composerTarget.samples !== p || this.postEnabled !== d && (this.composerTarget.width !== w || this.composerTarget.height !== x)) && (this.composerTarget.dispose(), this.bloomPass.dispose(), this.outputPass.dispose(), this.composer.dispose(), this.composerTarget = new h.WebGLRenderTarget(w, x, { samples: p }), this.bloomPass = new De(new h.Vector2(w, x), 0.16, 0.24, 0.88), this.composer = this.buildComposer(this.composerTarget)), this.handleResize(), this.resizeTorchPool(a.torchBudget), (this.renderer.shadowMap.enabled !== c || this.torchPool.length !== u) && (this.programKeeper.clear(), this.shaderWarmup.reset()), this.mistInst && (this.mistInst.visible = a.atmosphere), this.glowMat.uniforms.uStrength.value = a.postProcessing ? 0.5 : 0.72, this.poke();
  }
  /** The hero's melee move from the equipped weapon's family (#2584 item 8). */
  heroAttackStyle() {
    const t = Ro(this.engine.state.hero.equipment.weapon ?? null).family;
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
    const e = 2 * this.shadowBound / this.dirLight.shadow.mapSize.x, o = Math.max(e, Math.round(0.4 / e) * e), a = this.shadowTmp.set(t, 0, s), n = ht.SHADOW_RIGHT, r = ht.SHADOW_UP, l = ht.SHADOW_DIR, d = Math.round(a.dot(n) / o) * o, c = Math.round(a.dot(r) / o) * o;
    if (d === this.shadowLastR && c === this.shadowLastU) return;
    this.shadowLastR = d, this.shadowLastU = c;
    const u = a.dot(l), f = this.shadowSnappedTmp.set(0, 0, 0).addScaledVector(n, d).addScaledVector(r, c).addScaledVector(l, u);
    this.dirLight.target.position.copy(f), this.dirLight.position.copy(f).addScaledVector(l, Math.hypot(12, 22, 10)), this.shadowDirty = !0;
  }
  setCameraMode(t) {
    const s = ht.CAM_MODES[t] ?? ht.CAM_MODES.classic;
    this.camMode = t, this.roomView = null, this.setShadowBound(t === "close" ? 8 : 14), this.photoMode || (this.camPitchTarget = s.pitch), this.camModeZoomTarget = s.zoom;
  }
  /** Photo mode (#2584 item 11): free tilt (0 = low, 1 = overhead); leaving it restores the camera mode's tilt. */
  setPhotoMode(t, s = 0.5) {
    this.photoMode = t, t && this.endRoomView(), this.camPitchTarget = t ? 0.3 + Math.max(0, Math.min(1, s)) * 1.1 : ht.CAM_MODES[this.camMode].pitch;
  }
  /** Render a frame now and return it as a PNG data URL with a caption strip (seed · floor · class). */
  capturePng(t, s = "none") {
    this.tilesDue && this.updateTileVisibility(), this.placeLateProps(!0), this.syncPointLightOcclusion(), this.shadowDirty && this.renderer.shadowMap.enabled && (this.renderer.shadowMap.needsUpdate = !0, this.shadowDirty = !1);
    const e = _a(this.worldGroup, this.viewCam);
    try {
      this.postEnabled ? this.composer.render() : this.renderer.render(this.scene, this.viewCam);
    } finally {
      za(e);
    }
    const o = this.renderer.domElement, a = document.createElement("canvas");
    a.width = o.width, a.height = o.height;
    const n = a.getContext("2d");
    if (!n) return o.toDataURL("image/png");
    n.filter = s, n.drawImage(o, 0, 0), n.filter = "none";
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
    const s = new mh(this.renderer, t);
    return this.renderPass = new gh(this.scene, this.camera), s.addPass(this.renderPass), s.addPass(this.bloomPass), this.outputPass = new yh(), s.addPass(this.outputPass), s;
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
    const s = Ks[this.engine.getFloor().region]?.torchHex ?? 16751158;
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
        const l = Jo(this.elapsed, r.phase, this.reduceMotion);
        a.light.intensity = (Mh + l) * a.level;
      } else
        a.light.intensity = 0;
    }
  }
  /** Fill the halo buffer: static sources from updateTileVisibility (flickered here) plus bosses where they stand. */
  updateGlow() {
    const t = this.glowGeo.getAttribute("position"), s = this.glowGeo.getAttribute("color"), e = this.glowGeo.getAttribute("size"), o = ht.GLOW_CAP;
    let a = 0;
    const n = (d, c, u, f, g, p) => {
      a >= o || (t.setXYZ(a, d, c, u), s.setXYZ(a, f.r * p, f.g * p, f.b * p), e.setX(a, g), a++);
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
      if (u >= 1 || u < 0 || !ft(r, Math.round(c.x), Math.round(c.z))) {
        this.glowPulses.splice(d, 1);
        continue;
      }
      const f = u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85;
      n(c.x, c.y, c.z, c.c, c.size * (1 + 0.4 * u), f * f);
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
  /** Show all of the room and everyone in sight, or go back to the hero. Returns whether it is on now. */
  toggleRoomView() {
    if (this.roomView) this.endRoomView();
    else if (!this.photoMode) {
      const t = this.engine.getFloor();
      this.roomView = { depth: t.depth, id: qi(t, this.engine.state.hero), key: "", x: 0, z: 0 }, this.frameRoom();
    }
    return this.poke(), this.roomView !== null;
  }
  endRoomView() {
    this.roomView && (this.roomView = null, this.camModeZoomTarget = ht.CAM_MODES[this.camMode].zoom, this.composeKey = "", this.reduceMotion && this.jumpZoom());
  }
  /** The player takes the camera in hand: carry on from the picture on the screen, not from the one before the room view. */
  takeCamera() {
    if (!this.roomView) return;
    const t = ht.CAM_MODES[this.camMode].zoom;
    this.frustumSize = ri(this.frustumSize * this.camModeZoom / t), this.camModeZoom = t, this.endRoomView();
  }
  jumpZoom() {
    this.camModeZoom = this.camModeZoomTarget, this.handleResize();
  }
  /** Keep the room in the picture as foes move and the view turns; leaving the room ends it. */
  frameRoom() {
    const t = this.roomView;
    if (!t) return;
    const s = this.engine.state, e = this.engine.getFloor(), o = s.hero, a = Math.max(1, this.container.clientWidth), n = Math.max(1, this.container.clientHeight), r = `${e.depth}|${s.turn}|${o.x},${o.y}|${this.targetYaw.toFixed(2)}|${this.camPitchTarget.toFixed(2)}|${a}x${n}|${this.hudInsetTop},${this.hudInsetBottom}|${this.frustumSize.toFixed(2)}`;
    if (r === t.key) return;
    if (e.depth !== t.depth || qi(e, o) !== t.id) return this.endRoomView();
    const l = this.frustumSize * ht.CAM_MODES[this.camMode].zoom, d = Ap(Dp(e, o), o, {
      yaw: this.targetYaw,
      pitch: this.camPitchTarget,
      aspect: a / n,
      usable: 1 - (this.hudInsetTop + this.hudInsetBottom) / n,
      least: l
    });
    this.camModeZoomTarget = d.size / this.frustumSize, this.roomView = { ...t, key: r, x: d.x, z: d.z }, this.reduceMotion && this.jumpZoom();
  }
  zoomBy(t) {
    this.takeCamera(), this.frustumSize = ri(this.frustumSize + t), this.handleResize();
  }
  /** One key press of zoom, the same proportion at any distance. */
  zoomStep(t) {
    this.takeCamera(), this.setZoom(this.frustumSize * (t ? 0.88 : 1 / 0.88));
  }
  setZoom(t) {
    this.frustumSize = ri(t), this.handleResize();
  }
  panBy(t, s) {
    this.panFromHere();
    const e = this.frustumSize * this.camModeZoom / Math.max(1, this.renderer.domElement.clientHeight), o = new h.Vector3(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw)), a = new h.Vector3(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
    this.panOffset.addScaledVector(o, -t * e), this.panOffset.addScaledVector(a, s * e * 1.4), this.followHero = !1;
  }
  /** A pan that starts from the room view starts where that camera stood. */
  panFromHere() {
    if (!this.roomView) return;
    const t = this.engine.state.hero;
    this.takeCamera(), this.panOffset.set(this.camTarget.x - t.x, 0, this.camTarget.z - t.y);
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
    const s = zp(t);
    if (!s) return !1;
    this.endRoomView(), this.targetYaw = this.camYaw = s.yaw, this.setZoom(s.zoom), this.followHero = s.follow, this.panOffset.set(s.follow ? 0 : s.panX, 0, s.follow ? 0 : s.panZ);
    const e = this.engine.state.hero;
    return this.camTarget.set(e.x + this.panOffset.x, 0, e.y + this.panOffset.z), !0;
  }
  recenter(t = !1) {
    this.endRoomView(), this.followHero = !0, this.panOffset.set(0, 0, 0);
    const s = this.engine.state.hero;
    t && this.camTarget.set(s.x, 0, s.y);
  }
  setCoopOverlay(t, s, e, o, a) {
    this.inMatch = a !== void 0;
    const n = /* @__PURE__ */ new Set();
    for (const u of t) {
      if (u.dead) continue;
      n.add(u.id), this.allyWeapons.set(u.id, u.equipment?.weapon ?? null);
      let f = this.allyVisuals.get(u.id);
      const g = a === void 0 ? u.equipment : void 0, p = xo(g);
      f && (f.kind !== u.heroClass || f.gearSig !== p) && (this.actorsGroup.remove(f.root), kt(f.root), this.allyVisuals.delete(u.id), f = void 0);
      const w = a !== void 0 && (u.team ?? 0) !== a;
      if (f) {
        const x = this.actorPositions.get(u.id);
        this.snapAlliesOnNextOverlay ? (x.curX = x.targetX = u.x, x.curZ = x.targetZ = u.y, f.root.position.set(u.x, 0, u.y)) : (x.targetX = u.x, x.targetZ = u.y);
      } else {
        f = as(u.heroClass, g && p !== "::" ? { weapon: null, armor: null, head: g.head, hands: g.hands, feet: g.feet } : void 0), f.kind = u.heroClass, f.gearSig = p;
        const x = he("ally", new h.Color(w ? "#ef4444" : u.color), w ? 0.56 : 0.48, 0.9);
        x.rotation.x = -Math.PI / 2, x.position.y = 0.035, f.root.add(x);
        const v = document.createElement("canvas");
        v.width = 256, v.height = 64;
        const M = v.getContext("2d"), I = `${w ? "⚔ " : ""}${u.playerName.slice(0, 14)}`;
        M.font = '600 24px Georgia, "Times New Roman", serif';
        const W = Math.min(200, M.measureText(I).width) + 46, y = 128 - W / 2;
        M.fillStyle = "rgba(10, 9, 8, 0.66)", M.beginPath(), M.roundRect(y, 14, W, 34, 8), M.fill(), M.fillStyle = w ? "#ef4444" : u.color, M.globalAlpha = 0.9, M.fillRect(y + 10, 44, W - 20, 2), M.beginPath(), M.arc(y + 16, 31, 5, 0, Math.PI * 2), M.fill(), M.globalAlpha = 1, M.fillStyle = "#ede4d3", M.textAlign = "left", M.textBaseline = "middle", M.fillText(I, y + 28, 31, 200);
        const C = r0(new h.CanvasTexture(v));
        C.colorSpace = h.SRGBColorSpace;
        const k = new h.Sprite(new h.SpriteMaterial({ map: C, transparent: !0, depthTest: !1 }));
        k.position.set(0, 1.34, 0), k.scale.set(1, 0.25, 1), f.root.add(k), this.actorsGroup.add(f.root), this.allyVisuals.set(u.id, f), this.actorPositions.set(u.id, { curX: u.x, curZ: u.y, targetX: u.x, targetZ: u.y }), f.root.position.set(u.x, 0, u.y);
      }
      if (f.root.userData.downed = !!u.downed, f.body.rotation.z = u.downed ? Math.PI / 2.2 : 0, _i(f.root, u.downed ? [] : u.statuses), f.statusRing) {
        const x = this.getPrimaryStatusColor(u.statuses);
        f.statusRing.visible = x !== null && !u.downed, x !== null && f.statusRing.material.color.setHex(x);
      }
    }
    for (const [u, f] of this.allyVisuals.entries())
      n.has(u) || (this.actorsGroup.remove(f.root), kt(f.root), this.allyVisuals.delete(u), this.actorPositions.delete(u));
    this.clearGroup(this.coopGroup);
    const r = /* @__PURE__ */ new Map(), l = this.engine.state.hero;
    r.set(l.id, { x: l.x, y: l.y, color: "#38bdf8" });
    for (const u of t)
      r.set(u.id, { x: u.x, y: u.y, color: u.color });
    for (const u of Object.values(s)) {
      if (u.targetX === void 0 || u.targetY === void 0) continue;
      const f = u.confirmed ? 4906624 : 16436245, g = new h.Mesh(
        new h.RingGeometry(0.24, 0.36, 16),
        new h.MeshBasicMaterial({ color: f, side: h.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: 0.85 })
      );
      g.rotation.x = -Math.PI / 2, g.position.set(u.targetX, 0.08, u.targetY), this.coopGroup.add(g);
      const p = r.get(u.heroId);
      if (p && (p.x !== u.targetX || p.y !== u.targetY)) {
        const w = [
          new h.Vector3(p.x, 0.35, p.y),
          new h.Vector3(
            (p.x + u.targetX) * 0.5,
            0.55,
            (p.y + u.targetY) * 0.5
          ),
          new h.Vector3(u.targetX, 0.2, u.targetY)
        ], x = new h.QuadraticBezierCurve3(w[0], w[1], w[2]), v = new h.BufferGeometry().setFromPoints(x.getPoints(12)), M = new h.LineBasicMaterial({ color: f, transparent: !0, opacity: 0.85 });
        this.coopGroup.add(new h.Line(v, M));
        const I = new h.Mesh(
          new h.ConeGeometry(0.11, 0.24, 6),
          new h.MeshBasicMaterial({ color: f })
        );
        I.position.set(u.targetX, 0.22, u.targetY);
        const E = Math.atan2(u.targetX - p.x, u.targetY - p.y);
        I.rotation.x = Math.PI / 2, I.rotation.z = -E, this.coopGroup.add(I);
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
    for (const u of e) {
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
    const n = (r, l, d, c) => {
      if (!r.length) return null;
      const u = new h.PlaneGeometry(1, 1);
      u.rotateX(-Math.PI / 2);
      const f = new h.InstancedMesh(u, new h.MeshBasicMaterial({ color: l, transparent: !0, opacity: d, depthWrite: !1 }), r.length), g = new h.Matrix4();
      return r.forEach((p, w) => {
        g.makeTranslation(p % t, c, Math.floor(p / t)), f.setMatrixAt(w, g);
      }), f.instanceMatrix.needsUpdate = !0, f.renderOrder = 3, this.flameGroup.add(f), f;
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
    return t.kind === "enemy" ? [...br(s, e, t.range ?? 1, o), ...this.aimRivals.filter((a) => !qs(s, e, t.range ?? 1, a.x, a.y))] : t.kind === "adjacent" ? t.kicks ?? [...o, ...this.aimRivals].filter((a) => Math.max(Math.abs(a.x - e.x), Math.abs(a.y - e.y)) === 1) : [...o, ...this.aimRivals];
  }
  refreshTargeting() {
    if (this.clearGroup(this.targetingGroup), !this.targeting) return;
    if (this.targeting.kind !== "line") {
      const e = this.engine.getFloor(), o = this.engine.state.hero;
      for (const { x: a, y: n } of Wp(e, o, this.targeting)) {
        const r = le("hover", 13214826, 0.94, 0.22);
        r.rotation.x = -Math.PI / 2, r.position.set(a, 0.043, n), r.userData.rangeRing = !0, this.targetingGroup.add(r);
      }
    }
    const t = this.engine.getFloor(), s = this.engine.state.hero;
    if (this.targeting.strikesKegs)
      for (const e of t.barrels ?? []) {
        if (!e.intact || e.kind !== "explosive" || !Sr(t, s, e)) continue;
        const o = he("target", 16750405, 0.49, 0.95);
        o.rotation.x = -Math.PI / 2, o.position.set(e.x, 0.06, e.y), this.targetingGroup.add(o);
      }
    for (const e of this.aimTargets()) {
      const o = !this.inMatch && this.targeting.kind === "enemy" && "hp" in e && vr(t, s, e, { surprise: Pr(t, s, e) }).active, a = he("target", o ? 16498468 : 13214826, e.isBoss ? 0.7 : 0.44, o ? 0.9 : 0.6);
      if (a.rotation.x = -Math.PI / 2, a.position.set(e.x, 0.05, e.y), this.targetingGroup.add(a), this.targeting.kind === "line") continue;
      const n = this.targeting.kicks?.find((d) => d.x === e.x && d.y === e.y)?.outcome;
      n && n.kind !== "unknown" && n.kind !== "heavy" && this.markLanding(this.targetingGroup, e, n);
      const r = he("target", o ? 16639626 : 15255946, e.isBoss ? 0.7 : 0.44, o ? 0.58 : 0.35), l = r.material;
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
      if (u && !Ke(u.type) && u.explored) return null;
    }
    const n = this.renderer.domElement.getBoundingClientRect(), r = t - n.left, l = s - n.top, d = (u, f, g) => {
      const p = new h.Vector3(u, f, g).project(this.viewCam);
      return { x: (p.x + 1) / 2 * n.width, y: (1 - p.y) / 2 * n.height };
    };
    let c = null;
    for (const u of this.aimTargets()) {
      const f = d(u.x, 0, u.y), g = d(u.x, 1.1 * (u.scale ?? 1), u.y), p = d(u.x + 0.5, 0, u.y), w = Math.max(30, Math.hypot(p.x - f.x, p.y - f.y) * (u.isBoss ? 1.4 : 0.9)), x = Ep(r, l, f.x, f.y, g.x, g.y);
      x <= w && (!c || x < c.d) && (c = { x: u.x, y: u.y, d: x });
    }
    return c ? { x: c.x, y: c.y } : null;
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
  /** Where a kicked foe lands, and an arrow to it. */
  markLanding(t, s, e) {
    const o = e.kind === "open" ? 15851444 : 16750405, a = le(e.kind === "open" ? "hover" : "aoe", o, 0.9, 0.85);
    a.rotation.x = -Math.PI / 2, a.position.set(e.x, 0.047, e.y), t.add(a);
    const n = e.x - s.x, r = e.y - s.y, l = Math.hypot(n, r);
    if (l <= 0) return;
    const d = new h.Group();
    d.position.set(s.x, 0.19, s.y), d.rotation.y = Math.atan2(n, r);
    const c = new h.MeshBasicMaterial({ color: o, depthTest: !1, transparent: !0, opacity: 0.95 }), u = new h.Mesh(new h.BoxGeometry(0.07, 0.04, l - 0.65), c);
    u.position.z = l / 2;
    const f = new h.Mesh(new h.ConeGeometry(0.15, 0.29, 6), c);
    f.rotation.x = Math.PI / 2, f.position.z = l - 0.2, d.add(u, f), t.add(d);
  }
  /** A foe the ground could finish (TW-403): boot prints where to stand, and where the kick sends it. Only the foe pointed at, or for a finger the nearest within two tiles. */
  updateKickSpot(t) {
    const s = this.engine.getFloor(), e = this.engine.state.hero, o = e.hp > 0 && Math.max(Math.abs(t.x - e.x), Math.abs(t.y - e.y)) <= Op ? s.enemies.find((g) => g.x === t.x && g.y === t.y && g.hp > 0 && !g.isAlly && s.tiles[g.y * s.width + g.x]?.visible) : void 0, a = o ? kr(s, e, o, { heroes: [e, ...this.aimRivals] }) : null, n = o && a ? `kick|${e.x},${e.y}|${o.id}@${o.x},${o.y}|${a.x},${a.y}` : "";
    if (n === this.aimKey || (this.aimKey = n, this.clearGroup(this.aimGroup), !o || !a) || (this.markLanding(this.aimGroup, o, a.out), a.now)) return;
    const r = le("hover", 16765562, 0.94, 0.95);
    r.rotation.x = -Math.PI / 2, r.position.set(a.x, 0.05, a.y);
    const l = new h.Mesh(new h.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2), new h.MeshBasicMaterial({ color: 16757575, transparent: !0, opacity: 0.38, depthWrite: !1 }));
    l.position.set(a.x, 0.045, a.y);
    const d = bo(16769702, 1, Math.atan2(a.x - o.x, a.y - o.y));
    d.position.set(a.x, 0.055, a.y), d.scale.setScalar(1.5), d.material.depthTest = !1, d.renderOrder = 11;
    const c = o.x - a.x, u = o.y - a.y, f = new h.Mesh(new h.BoxGeometry(0.05, 0.03, Math.hypot(c, u)), new h.MeshBasicMaterial({ color: 16765562, depthTest: !1, transparent: !0, opacity: 0.6 }));
    f.position.set(a.x + c / 2, 0.12, a.y + u / 2), f.rotation.y = Math.atan2(c, u), this.aimGroup.add(l, r, d, f);
  }
  /** The aim preview: flight pips + blast targets for throws/wands, or secondary splash targets for weapon arts. */
  updateAim(t) {
    const s = this.targeting;
    if (!s) return this.updateKickSpot(t);
    const e = this.engine.state.hero, o = Ir(e.equipment.weapon) ?? "sword", a = s && (s.kind === "line" || s.kind === "enemy") ? `${s.kind}:${o}|${e.x},${e.y}>${t.x},${t.y}|${s.aoe ?? 0}` : "";
    if (a === this.aimKey || (this.aimKey = a, this.clearGroup(this.aimGroup), !s || t.x === e.x && t.y === e.y)) return;
    const n = this.engine.getFloor();
    if (s.kind === "enemy") {
      const p = n.enemies.find((x) => x.x === t.x && x.y === t.y && x.hp > 0 && !x.isAlly);
      if (!p || qs(n, e, s.range ?? 1, t.x, t.y) !== null) return;
      const w = [];
      if (o === "sword") {
        for (const x of n.enemies)
          if (!(x.id === p.id || x.hp <= 0 || x.isAlly) && Math.max(Math.abs(x.x - e.x), Math.abs(x.y - e.y)) <= 1 && qs(n, e, 1, x.x, x.y) === null && (w.push(x), w.length >= 2))
            break;
      } else if (o === "spear" && Math.max(Math.abs(t.x - e.x), Math.abs(t.y - e.y)) === 2) {
        const x = e.x + Math.sign(t.x - e.x), v = e.y + Math.sign(t.y - e.y), M = n.enemies.find((I) => I.x === x && I.y === v && I.hp > 0 && !I.isAlly && I.id !== p.id);
        M && w.push(M);
      }
      for (const x of w) {
        const v = he("target", 16498468, x.isBoss ? 0.68 : 0.44, 0.85);
        v.rotation.x = -Math.PI / 2, v.position.set(x.x, 0.056, x.y), this.aimGroup.add(v);
      }
      return;
    }
    if (s.kind !== "line") return;
    const r = w0(e.x, e.y, t.x, t.y);
    let l = { x: e.x, y: e.y };
    for (let p = 1; p < r.length; p++) {
      const w = r[p], x = n.tiles[w.y * n.width + w.x];
      if (!x?.visible) return;
      if (Cr(x) || (l = w, n.enemies.some((v) => v.x === w.x && v.y === w.y && v.hp > 0) || this.aimRivals.some((v) => v.x === w.x && v.y === w.y))) break;
    }
    const d = 15391152;
    for (let p = 1; p < r.length; p++) {
      const w = r[p];
      if (l.x === e.x && l.y === e.y || w.x === l.x && w.y === l.y) break;
      const x = le("aim", d, 0.42, 0.55);
      x.rotation.x = -Math.PI / 2, x.position.set(w.x, 0.045, w.y), this.aimGroup.add(x);
    }
    const c = s.strikesKegs && l.x === t.x && l.y === t.y ? Tr(n, l.x, l.y) : [], u = Math.max(s.aoe ?? 0, c.length ? 1 : 0), f = [], g = /* @__PURE__ */ new Set();
    for (const p of c.length ? c : [l]) {
      const w = p.x === l.x && p.y === l.y ? u : 1;
      for (let x = p.y - w; x <= p.y + w; x++)
        for (let v = p.x - w; v <= p.x + w; v++) {
          if (v < 0 || x < 0 || v >= n.width || x >= n.height) continue;
          const M = x * n.width + v, I = n.tiles[M];
          if (!I?.visible || Ke(I.type) || g.has(M)) continue;
          g.add(M);
          const E = u > 0 && (s.hurtsYou || c.length > 0) && v === e.x && x === e.y, W = le(u > 0 ? "aoe" : "hover", E ? 15680580 : u > 0 ? 11132159 : 15851444, 0.96, u > 0 ? 0.95 : 0.8);
          u > 0 && !E && f.push({ x: v, y: x }), W.rotation.x = -Math.PI / 2, W.position.set(v, 0.046, x), this.aimGroup.add(W);
        }
    }
    if (f.length) {
      const p = new h.InstancedMesh(new h.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2), new h.MeshBasicMaterial({ color: 8176885, transparent: !0, opacity: 0.2, depthWrite: !1 }), f.length);
      f.forEach((w, x) => p.setMatrixAt(x, new h.Matrix4().makeTranslation(w.x, 0.044, w.y))), p.instanceMatrix.needsUpdate = !0, p.frustumCulled = !1, this.aimGroup.add(p);
    }
    if (u > 0) {
      const p = le("hover", 15851444, 0.96, 0.8);
      p.rotation.x = -Math.PI / 2, p.position.set(l.x, 0.048, l.y), this.aimGroup.add(p);
      for (const w of [...n.enemies.filter((x) => x.hp > 0 && !x.isAlly), ...this.aimRivals]) {
        const x = n.tiles[w.y * n.width + w.x];
        if (!(!x?.visible || Ke(x.type)) && g.has(w.y * n.width + w.x)) {
          const v = he("target", 15680580, "isBoss" in w && w.isBoss ? 0.72 : 0.48, 0.92);
          v.rotation.x = -Math.PI / 2, v.position.set(w.x, 0.056, w.y), this.aimGroup.add(v);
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
      const a = he("target", 15851444, 0.36, 0.75);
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
      if (this.poke(), this.byTouch = s.pointerType === "touch", s.pointerType === "touch") {
        try {
          t.setPointerCapture(s.pointerId);
        } catch {
        }
        if (this.activeTouches.set(s.pointerId, { x: s.clientX, y: s.clientY }), this.activeTouches.size === 2) {
          this.pinchDrift = { x: 0, y: 0 }, this.pinchPanning = !1, this.pinchTwist = 0, this.pinchTwisting = !1, this.wasPinching = !0, this.dragMoved = !0;
          return;
        }
      }
      this.dragStart = { x: s.clientX, y: s.clientY }, this.dragMoved = !1, s.button === 2 ? this.dragging = "rotate" : s.button === 1 || s.button === 0 && s.shiftKey ? (this.dragging = "pan", this.panFromHere(), this.followHero = !1) : this.dragging = "none";
    }), t.addEventListener("pointermove", (s) => {
      if (this.poke(), s.pointerType === "touch" && this.activeTouches.has(s.pointerId)) {
        const l = [...this.activeTouches.values()];
        if (this.activeTouches.set(s.pointerId, { x: s.clientX, y: s.clientY }), this.activeTouches.size === 2) {
          const d = [...this.activeTouches.values()], c = Hc([l[0], l[1]], [d[0], d[1]]);
          this.pinchPanning ? this.panBy(c.dx, c.dy) : (this.pinchDrift.x += c.dx, this.pinchDrift.y += c.dy, Math.hypot(this.pinchDrift.x, this.pinchDrift.y) > 14 && (this.pinchPanning = !0, this.panBy(this.pinchDrift.x, this.pinchDrift.y))), c.zoomFactor !== 1 && this.takeCamera(), c.zoomFactor !== 1 && this.setZoom(this.frustumSize * c.zoomFactor), this.pinchTwisting ? this.targetYaw += c.rotation : (this.pinchTwist += c.rotation, Math.abs(this.pinchTwist) > Fp && (this.pinchTwisting = !0, this.targetYaw += this.pinchTwist)), this.wasPinching = !0, this.dragMoved = !0;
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
    const n = this.engine.getFloor(), r = Math.round(a.x), l = Math.round(a.z), d = r < 0 || l < 0 || r >= n.width || l >= n.height ? null : { x: r, y: l };
    if (this.targeting) {
      const u = this.snapAim(t, s, d);
      if (u) return u;
    }
    const c = Bp(n, o.origin, o.direction, this.engine.getVisibleEnemies(), this.wallCoords, this.wallScales);
    return c || d;
  }
  handleSimEvent(t) {
    this.poke(), this.lastEventAt = performance.now(), this.batchOpen || (this.batchOpen = !0, queueMicrotask(() => {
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
    if (!Uc(this.engine.getFloor(), t)) return;
    const s = this.blastWait(t);
    if (s > 0) {
      this.queueImpact(s + 0.01, void 0, () => this.applySimEvent(t));
      return;
    }
    switch (t.type) {
      case "floor_changed":
        this.clearKegRolls(), this.pendingImpacts.clear(), this.staggerQueue.length = 0, this.clearGroup(this.fxGroup), this.projectiles.length = this.slashes.length = this.transientFx.length = 0, this.floorSplats.clear(), this.projectilePool.clear(), this.lightPool.clear();
        for (const e of this.dyingActors)
          this.actorsGroup.remove(e.root), kt(e.root);
        this.dyingActors.length = this.floaters.length = this.glowPulses.length = 0, this.pool.clear(), this.builtDepth = -1, this.rebuildFloor(), this.syncEntities(!0), this.recenter(!0), this.arrivalFx(), this.justArrived = !0;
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
        const e = Math.hypot(t.toX - t.fromX, t.toY - t.fromY), o = Wi(Rs(e, t.style), this.animSpeed, this.reduceMotion);
        if (o === 0) break;
        const a = this.engine.state.hero;
        let n = 0;
        const r = t.actorId ? this.visualFor(t.actorId) : t.fromX === a.x && t.fromY === a.y ? this.heroVisual : void 0;
        if (r && (t.toX !== t.fromX || t.toY !== t.fromY)) {
          const x = t.toX - t.fromX, v = t.toY - t.fromY, M = Math.hypot(x, v) || 1, I = r !== this.heroVisual && !this.allyVisuals.has(t.actorId ?? ""), E = t.style === "arrow" ? "draw" : I ? So(r.kind ?? "", !0) : "flick", W = ke[E].duration / this.animSpeed;
          E === "draw" && (n = ke.draw.impactAt * W), r.lunge.t <= 0 && !this.reduceMotion && (r.lunge = { dx: x / M * ke[E].reach, dz: v / M * ke[E].reach, t: 1, style: E, speed: 1 / W }, r.missed = !1), r.aim = { yaw: Math.atan2(x, v), hold: Math.max(r.aim?.hold ?? 0, W + 0.12) };
        }
        const l = new h.Color(t.color).getHex(), d = this.projectilePool.acquire(l, t.style, tn()), c = t.style && t.style !== "arrow" && t.style !== "bolt";
        if (!d.getObjectByName("flightRibbon")) {
          if (t.style === "arrow" || t.style === "bolt") {
            const x = this.engine.state.hero.equipment.weapon?.enchant, v = $o(x, !1, !1), M = No(v);
            M.name = "flightRibbon", d.add(M);
          } else if (c) {
            const x = t.style === "shadow" || t.style === "corruption" ? 11032055 : l, v = No(x, 0.58, 0.095, 0.48);
            v.name = "flightRibbon", d.add(v);
          }
        }
        const u = this.getProjectileOrigin(r, t.fromX, t.fromY, t.toX, t.toY), f = new h.Vector3(t.toX, 0.4, t.toY);
        d.position.copy(u), d.lookAt(f), this.fxGroup.add(d);
        const g = t.style === "shadow" || t.style === "corruption" ? 8141549 : l, p = c ? this.floorGlow(u.x, u.z, g, 0.65, 0.52) : void 0, w = c && this.combatFlashes ? this.lightPool.spawn(u.x, u.y + 0.15, u.z, g, 1.35, 3.2, o + 0.12) : null;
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
          light: w
        }), d.visible = n === 0, this.lastShot = { x: t.toX, y: t.toY, at: performance.now(), lands: n + o };
        break;
      }
      case "zap_fx": {
        const e = new h.Color(t.color).getHex(), o = this.getProjectileOrigin(this.heroVisual, t.fromX, t.fromY, t.toX, t.toY), a = new h.Vector3(t.toX, 0.4, t.toY), n = Math.hypot(t.toX - t.fromX, t.toY - t.fromY), r = t.wandKind === "wand_fireblast" ? "fire" : t.wandKind === "wand_frost" ? "frost" : t.wandKind === "wand_lightning" ? "lightning" : t.wandKind === "wand_corruption" || t.wandKind === "wand_hush" ? "shadow" : "arcane", l = Wi(Rs(n, r), this.animSpeed, this.reduceMotion);
        if (t.wandKind === "wand_fireblast") {
          const d = Math.max(1, o.distanceTo(a)), c = new h.Mesh(
            new h.ConeGeometry(0.75, d, 10, 1, !0),
            new h.MeshBasicMaterial({ color: 16347926, transparent: !0, opacity: 0.55, side: h.DoubleSide, forceSinglePass: !0, depthWrite: !1, blending: h.AdditiveBlending })
          );
          c.position.copy(o).lerp(a, 0.5), c.lookAt(a), c.rotateX(-Math.PI / 2), c.userData.effectPath = [t.fromX, t.fromY, t.toX, t.toY], this.fxGroup.add(c), this.transientFx.push({ mesh: c, age: 0, life: 0.36, kind: "cone" }), this.queueImpact(l, void 0, () => {
            ft(this.engine.getFloor(), t.toX, t.toY) && (it(this.pool, "fire", { x: t.toX, z: t.toY, intensity: 1.35 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.65, t.toY, 16347926, 1.8, 3.8, 0.45));
          });
        } else if (t.wandKind === "wand_frost")
          this.queueImpact(l, void 0, () => {
            if (!ft(this.engine.getFloor(), t.toX, t.toY)) return;
            const d = new h.Mesh(
              new h.CircleGeometry(0.9, 12),
              new h.MeshBasicMaterial({ color: 12248829, transparent: !0, opacity: 0.6, depthWrite: !1 })
            );
            d.rotation.x = -Math.PI / 2, d.position.set(t.toX, 0.045, t.toY), this.fxGroup.add(d), this.transientFx.push({ mesh: d, age: 0, life: 1.2, kind: "patch" }), it(this.pool, "frost", { x: t.toX, z: t.toY, intensity: 1.6 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.55, t.toY, 3718648, 1.5, 3.4, 0.35);
          });
        else if (t.wandKind === "wand_corruption")
          this.queueImpact(l, void 0, () => {
            ft(this.engine.getFloor(), t.toX, t.toY) && (it(this.pool, "shadow", { x: t.toX, z: t.toY, intensity: 1.6 }), this.spawnShockwaveRing(t.toX, t.toY, 11032055, 0.38), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 11032055, 1.4, 3.2, 0.35));
          });
        else if (t.wandKind === "wand_blast_wave")
          this.queueImpact(l, void 0, () => {
            ft(this.engine.getFloor(), t.toX, t.toY) && (this.spawnShockwaveRing(t.toX, t.toY, 14870768, 0.42), this.spawnBurst(t.toX, 0.35, t.toY, 13358561, 14), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 14870768, 1.6, 3.5, 0.28));
          });
        else if (t.wandKind === "wand_tides" || t.wandKind === "wand_dawn" || t.wandKind === "wand_hush") {
          const d = t.wandKind;
          this.queueImpact(l, void 0, () => {
            ft(this.engine.getFloor(), t.toX, t.toY) && (it(this.pool, d === "wand_dawn" ? "holy" : d === "wand_tides" ? "frost" : "arcane", { x: t.toX, z: t.toY, color: e, intensity: d === "wand_hush" ? 0.7 : 1.3 }), (d === "wand_tides" || d === "wand_dawn") && this.spawnShockwaveRing(t.toX, t.toY, e, d === "wand_dawn" ? 1.1 : 0.7), d === "wand_dawn" && this.combatFlashes && this.lightPool.spawn(t.toX, 0.8, t.toY, e, 2, 4.5, 0.5));
          });
        } else if (t.wandKind === "wand_regrowth")
          this.queueImpact(l, void 0, () => {
            ft(this.engine.getFloor(), t.toX, t.toY) && (it(this.pool, "poison", { x: t.toX, z: t.toY, color: 2278750, intensity: 1.3 }), this.spawnBurst(t.toX, 0.45, t.toY, 12513892, 10));
          });
        else if (t.wandKind === "wand_warding")
          this.queueImpact(l, void 0, () => {
            ft(this.engine.getFloor(), t.toX, t.toY) && (this.spawnShockwaveRing(t.toX, t.toY, 3003583, 0.55), it(this.pool, "arcane", { x: t.toX, z: t.toY, color: 3003583, intensity: 1.3 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 3003583, 1.4, 3.2, 0.38));
          });
        else if (t.wandKind === "wand_disintegration") {
          const d = Math.max(0.5, o.distanceTo(a)), c = new h.Mesh(
            new h.CylinderGeometry(0.08, 0.08, d, 8),
            new h.MeshBasicMaterial({ color: 15235577, transparent: !0, opacity: 0.9, depthWrite: !1, blending: h.AdditiveBlending })
          );
          c.position.copy(o).lerp(a, 0.5), c.lookAt(a), c.rotateX(Math.PI / 2), c.userData.effectPath = [t.fromX, t.fromY, t.toX, t.toY], this.fxGroup.add(c), this.transientFx.push({ mesh: c, age: 0, life: 0.38, kind: "beam" }), this.queueImpact(l * 0.4, void 0, () => {
            ft(this.engine.getFloor(), t.toX, t.toY) && (this.spawnBurst(t.toX, 0.5, t.toY, 15235577, 14), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 15235577, 1.6, 3.5, 0.32));
          });
        } else
          this.queueImpact(l, void 0, () => {
            ft(this.engine.getFloor(), t.toX, t.toY) && (it(this.pool, t.wandKind === "tome" ? "holy" : "arcane", { x: t.toX, z: t.toY, color: e, intensity: 1.2 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, e, 1.4, 3.2, 0.32));
          });
        break;
      }
      case "lightning_arc": {
        const e = t.points, o = new h.Color(t.color).getHex();
        for (let a = 0; a < e.length - 1; a++) {
          const n = new h.Vector3(e[a].x, 0.55, e[a].y), r = new h.Vector3(e[a + 1].x, 0.55, e[a + 1].y), l = [n], d = 5;
          for (let M = 1; M < d; M++) {
            const I = n.clone().lerp(r, M / d);
            I.x += (Math.random() - 0.5) * 0.28, I.y += (Math.random() - 0.5) * 0.2, I.z += (Math.random() - 0.5) * 0.28, l.push(I);
          }
          l.push(r);
          const c = new h.BufferGeometry().setFromPoints(l), u = new h.LineBasicMaterial({ color: o, transparent: !0, opacity: 1 }), f = new h.Line(c, u);
          f.userData.effectPath = [e[a].x, e[a].y, e[a + 1].x, e[a + 1].y], this.fxGroup.add(f), this.transientFx.push({ mesh: f, age: 0, life: 0.36, kind: "beam" });
          const g = l[Math.floor(l.length / 2)], p = g.clone().add(new h.Vector3((Math.random() - 0.5) * 0.75, (Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.75)), w = g.clone().lerp(p, 0.5).add(new h.Vector3((Math.random() - 0.5) * 0.2, 0.08, (Math.random() - 0.5) * 0.2)), x = new h.BufferGeometry().setFromPoints([g, w, p]), v = new h.Line(x, new h.LineBasicMaterial({ color: 14742270, transparent: !0, opacity: 0.85 }));
          v.userData.effectPath = [e[a].x, e[a].y, e[a + 1].x, e[a + 1].y], this.fxGroup.add(v), this.transientFx.push({ mesh: v, age: 0, life: 0.24, kind: "beam" }), it(this.pool, "lightning", { x: e[a + 1].x, z: e[a + 1].y, intensity: 0.85 }), this.waterImpact(e[a + 1].x, e[a + 1].y, 0.6), this.combatFlashes && this.lightPool.spawn(e[a + 1].x, 0.75, e[a + 1].y, o, 1.7, 3.8, 0.22);
        }
        break;
      }
      case "enemy_alert": {
        const e = this.expectEnemy(t.enemyId);
        e && e.alertSprite && (e.alertSprite.material.map = J0(t.state), e.alertSprite.material.needsUpdate = !0, e.alertSprite.visible = !0, e.alertKind = t.state, e.alertTimer = 1.6);
        break;
      }
      case "boss_awake": {
        const e = this.expectEnemy(t.enemyId);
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
        const e = new h.Color(_r[t.theme].color).getHex();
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
        const e = Rl(t.kind);
        this.fxGroup.add(e), this.kegRolls.push({ ...Al(t, this.animSpeed), mesh: e, key: `barrel:${t.toX},${t.toY}` }), Ho(e, this.kegRolls[this.kegRolls.length - 1]);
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
        t.kind === "gate_down" ? (this.reduceMotion || this.gateFalls.set(`${t.x},${t.y}`, 0), this.dustPuff(t.x, t.y, 9), this.spawnBurst(t.x, 0.1, t.y, 16498468, 8)) : t.kind === "gate_up" ? this.dustPuff(t.x, t.y, 5) : t.kind === "gate_broken" ? (this.dustPuff(t.x, t.y, 12), this.spawnBurst(t.x, 0.6, t.y, 9741240, 22)) : t.kind === "crystal" ? this.spawnBurst(t.x, 0.5, t.y, 10873087, this.reduceMotion ? 3 : 8) : t.kind === "watcher" ? (this.spawnShockwaveRing(t.x, t.y, 16106577, 0.7), this.spawnBurst(t.x, 1.1, t.y, 16106577, 10)) : t.kind === "vent" ? this.spawnBurst(t.x, 0.3, t.y, 16747069, this.reduceMotion ? 3 : 9) : t.kind === "sweep" && !this.reduceMotion && it(this.pool, "water", { x: t.x, y: ee, z: t.y, dx: 0, dz: 0, color: 12902107, intensity: 0.5, scale: 0.55 });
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
        const e = Z0(t.kind);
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
        this.syncEntities(!1), this.justArrived || this.sameView() ? this.tilesDue || (this.tilesDue = this.showFirst = !0) : this.updateTileVisibility();
        break;
    }
  }
  /** Seconds this event must wait for the rolling keg that causes it: the bang, and what it does to whoever stands there. */
  blastWait(t) {
    if (t.type !== "explosion" && t.type !== "damage" && t.type !== "death" && t.type !== "status_applied") return 0;
    let s = 0;
    for (const e of this.kegRolls)
      e.blasts.some((o) => zr(o.x, o.y, t.x, t.y) <= 1) && (s = Math.max(s, e.duration - e.age), t.type === "explosion" && e.blasts.push({ x: t.x, y: t.y }));
    return s;
  }
  tickKegRolls(t) {
    this.kegRolls.length && (this.shadowDirty = !0, this.kegRolls = this.kegRolls.filter((s) => {
      s.age += t;
      const e = this.propMap.get(s.key)?.obj, o = s.age >= s.duration;
      return e && (e.visible = o), o ? (this.fxGroup.remove(s.mesh), kt(s.mesh), !1) : (Ho(s.mesh, s), !0);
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
      const d = this.lastShot, c = a - d.at < 40 && Math.abs(d.x - t.x) < 0.5 && Math.abs(d.y - t.y) < 0.5;
      return { start: 0, from: 0, swingDelay: o.swingDelay, impactDelay: c ? d.lands : o.impactDelay };
    }
    const n = this.attackSequence.slotFor(t, a, this.animSpeed, this.reduceMotion || this.animSpeed > 2.5), r = n.again && n.delay > 0 ? ke[s].impactAt * 0.72 : 0, l = r * ke[s].duration / this.animSpeed;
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
        const d = new h.Vector3();
        if (l.getWorldPosition(d), Number.isFinite(d.x) && Number.isFinite(d.y) && Number.isFinite(d.z))
          return d;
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
      return en(Ro(a).family, s, n);
    }
    const e = this.enemyVisuals.get(t)?.kind ?? this.engine.getFloor().enemies.find((o) => o.id === t)?.kind ?? "";
    return So(e, s);
  }
  /**
   * How an attack event will be shown (move, timing, what was struck), so the sound layer can voice the same swing
   * at the same strike frame. Read-only; safe to call before or after the renderer handles the event.
   */
  describeAttack(t) {
    const s = this.visualFor(t.attackerId), e = this.visualFor(t.defenderId), o = this.tileOf(t.attackerId, s), a = this.tileOf(t.defenderId, e) ?? { x: t.x, z: t.y }, n = o ? Math.hypot(a.x - o.x, a.z - o.z) : 1, r = n > 1.6, l = this.moveFor(t.attackerId, r), d = this.isHeroId(t.defenderId), c = Eo(t, { move: l, ranged: r, speed: this.animSpeed, reducedMotion: this.reduceMotion, defenderIsHero: d, shielded: !1, projectileDuration: Rs(n) }), u = this.attackTiming(t, l, r, c), f = !this.isHeroId(t.attackerId), g = t.attackerId === "hero" || t.attackerId === this.engine.state.hero.id, p = f ? null : g ? this.engine.state.hero.equipment.weapon ?? null : this.allyWeapons.get(t.attackerId) ?? null, w = f ? l === "bite" ? "natural" : l === "cast" ? "wand" : l === "draw" ? "bow" : l === "thrust" ? "spear" : l === "smash" ? "hammer" : "sword" : gl(p?.templateId), x = d ? void 0 : this.engine.getFloor().enemies.find((E) => E.id === t.defenderId), v = d ? t.defenderId === "hero" || t.defenderId === this.engine.state.hero.id ? this.engine.state.hero.hp : 1 : x?.hp ?? 1, M = t.hit && t.damage > 0 && v <= 0, I = p ? Dr(Ar(p)) : 0;
    return {
      move: l,
      ranged: r,
      impactDelay: u.impactDelay,
      swingDelay: u.swingDelay,
      defenderMaterial: d ? "flesh" : Ds(e?.kind ?? x?.kind ?? ""),
      defenderIsHero: d,
      attackerIsEnemy: f,
      attackerKind: f ? s?.kind ?? "" : "",
      weaponCategory: w,
      upgradeLevel: p?.level ?? 0,
      rarityRank: I,
      isLegendary: I >= 4,
      enchant: p?.enchant,
      distance: n,
      killingBlow: M,
      defenderKind: d ? void 0 : e?.kind ?? x?.kind
    };
  }
  /**
   * One authoritative attack, shown as a move: the attacker turns to the target, winds up, strikes and recovers; the
   * outcome the server/engine decided (hit, crit, block, miss, dodge) appears at the strike frame, never before.
   * Presentation only: nothing here waits on or feeds back into the game.
   */
  showAttack(t) {
    const s = this.visualFor(t.attackerId), e = this.tileOf(t.attackerId, s), o = e && ft(this.engine.getFloor(), e.x, e.z) ? s : void 0, a = this.visualFor(t.defenderId), n = t.defenderId === "hero" || t.defenderId === this.engine.state.hero.id, r = this.isHeroId(t.defenderId), l = e, d = this.tileOf(t.defenderId, a) ?? { x: t.x, z: t.y };
    let c = 0, u = 0, f = 1;
    if (l) {
      const E = d.x - l.x, W = d.z - l.z;
      f = Math.hypot(E, W), f > 0.01 && (c = E / f, u = W / f);
    }
    const g = f > 1.6, p = this.moveFor(t.attackerId, g), w = ke[p], x = n && this.engine.state.hero.shield > 0, v = Eo(t, { move: p, ranged: g, speed: this.animSpeed, reducedMotion: this.reduceMotion, defenderIsHero: r, shielded: x, projectileDuration: Rs(f) }), M = v.duration, I = this.attackTiming(t, p, g, v);
    if (o) {
      if (!this.reduceMotion) {
        const E = () => {
          o.lunge = { dx: c * w.reach, dz: u * w.reach, t: 1 - I.from, style: p, speed: 1 / M }, o.missed = !t.hit, o.jarred = !1;
        };
        I.start > 0 ? this.queueImpact(I.start, t.attackerId, E) : E();
      }
      if (o.aim = { yaw: Math.atan2(c, u), hold: I.start + M + 0.12 }, !g && !this.reduceMotion) {
        const W = t.attackerId === "hero" || t.attackerId === this.engine.state.hero.id ? this.engine.state.hero.equipment.weapon?.enchant : this.allyWeapons.get(t.attackerId)?.enchant;
        this.queueImpact(I.swingDelay, t.attackerId, () => {
          ft(this.engine.getFloor(), Math.round(o.root.position.x), Math.round(o.root.position.z)) && this.spawnTrail(o, c, u, p, v.outcome, r, W);
        });
      }
      if (o !== this.heroVisual && !this.allyVisuals.has(t.attackerId) && n && t.hit && t.damage > 0) {
        const E = o.root.position.x, W = o.root.position.z;
        this.queueImpact(I.impactDelay, void 0, () => {
          ft(this.engine.getFloor(), Math.round(E), Math.round(W)) && this.spawnShockwaveRing(E, W, 12080172, 0.3);
        });
      }
    }
    this.queueImpact(I.impactDelay, t.defenderId, () => this.showImpact(t, o, a, c, u, p, v.outcome, g, n));
  }
  showImpact(t, s, e, o, a, n, r, l, d) {
    if (!ft(this.engine.getFloor(), t.x, t.y)) return;
    const c = s ? this.tileOf(t.attackerId, s) : null;
    (!c || !ft(this.engine.getFloor(), c.x, c.z)) && (s = void 0, o = 0, a = 0), r !== "miss" && r !== "dodge" && this.waterImpact(t.x, t.y, r === "crit" ? 0.8 : r === "block" ? 0.35 : 0.5, o, a);
    const u = this.isHeroId(t.defenderId), g = t.attackerId === "hero" || t.attackerId === this.engine.state.hero.id ? this.engine.state.hero.equipment.weapon?.enchant : this.allyWeapons.get(t.attackerId)?.enchant, p = Fu(r), w = t.x - o * 0.28, x = t.y - a * 0.28;
    e && (!e.aim || e.aim.hold <= 0) && (e.aim = { yaw: Math.atan2(-o, -a), hold: 0.45 });
    const v = u ? "" : e?.kind ?? this.engine.getFloor().enemies.find((E) => E.id === t.defenderId)?.kind ?? "", M = u ? "flesh" : Ds(v), I = d ? this.engine.state.hero.maxHp : this.engine.getFloor().enemies.find((E) => E.id === t.defenderId)?.maxHp ?? 0;
    if (e && !u && !this.reduceMotion) {
      const E = r === "dodge" ? "miss" : r === "parry" ? "block" : r;
      e.react = { kind: E, t: 1, side: (Math.round(t.x * 3 + t.y) + t.defenderId.length) % 2 ? 1 : -1 };
    }
    if (s && !l && r === "block" && (s.jarred = !0), r === "hit" || r === "crit") {
      if (e) {
        e.hitFlash = 1;
        const y = Lu(t.damage, I, n, M, r === "crit"), C = M === "stone" || M === "metal" ? 0.55 : 1;
        e.flinch = { dx: o * y, dz: a * y, t: 1, speed: r === "crit" ? 2.4 : 4.6, stagger: (r === "crit" ? 1.45 : 1) * C }, e.lastHit = { x: o, z: a };
      }
      const E = zo(M), W = Math.round(E.count * (r === "crit" ? 1.6 : 1));
      if (this.combatParticles && E.shape === "spark") it(this.pool, "impactSparks", { x: w, z: x, dx: o, dz: a, color: E.color, intensity: W / 8 * this.combatParticleIntensity });
      else if (this.combatParticles && E.shape === "wisp") it(this.pool, "impactWisps", { x: t.x, z: t.y, color: E.color, intensity: W / 6 * this.combatParticleIntensity });
      else if (this.combatParticles && E.shape !== "spark" && E.shape !== "wisp") {
        const y = E.surface === "stone" ? "stoneImpact" : E.surface === "wood" ? "woodImpact" : E.surface === "crystal" ? "crystalImpact" : "impact";
        it(this.pool, y, { x: w, z: x, dx: o, dz: a, color: E.color, intensity: W / 8 * this.combatParticleIntensity });
      }
      if (this.combatParticles && !l && g) {
        const y = g === "blazing" ? "fire" : g === "chilling" ? "frost" : g === "shocking" ? "lightning" : g === "venomous" ? "poison" : g === "vampiric" ? "bleed" : g === "lucky" ? "holy" : null;
        y && it(this.pool, y, { x: w, z: x, dx: o, dz: a, intensity: 0.75 * this.combatParticleIntensity });
      }
      if ((E.shape === "blood" || E.shape === "splash") && this.spawnFloorSplat(t.x + o * 0.25, t.y + a * 0.25, E.shape === "splash" ? 4153130 : d ? 8001046 : 6231060), r === "crit") {
        this.combatParticles && it(this.pool, "critical", { x: w, y: 0.1, z: x, dx: o, dz: a, intensity: 0.55 * this.combatParticleIntensity }), this.spawnShockwaveRing(t.x, t.y, 16638023, 0.34), this.combatFlashes && this.lightPool.spawn(t.x, 0.65, t.y, 16638023, 1.5, 3.2, 0.24);
        const y = Js({ hit: !0, crit: !0, damage: t.damage, maxHp: I, defenderIsHero: d, speed: this.animSpeed, reducedMotion: this.reduceMotion });
        this.triggerImpact(0.5, y);
      } else if (d) {
        const y = Js({ hit: !0, crit: !1, damage: t.damage, maxHp: I, defenderIsHero: !0, speed: this.animSpeed, reducedMotion: this.reduceMotion });
        this.triggerImpact(0.3, y);
      } else if (t.surprise) {
        const y = Js({ hit: !0, crit: !1, damage: t.damage, maxHp: I, surprise: !0, speed: this.animSpeed, reducedMotion: this.reduceMotion });
        this.triggerImpact(0.36, y);
      }
    } else if (r === "block")
      e && (e.blockT = 1, e.flinch = { dx: o * 0.06, dz: a * 0.06, t: 1, speed: 6 }), this.combatParticles && it(this.pool, "block", { x: w, y: 0.08, z: x, dx: -o, dz: -a, intensity: this.combatParticleIntensity }), this.combatFlashes && d && this.engine.state.hero.shield > 0 && (this.shieldFlare = 1);
    else {
      const E = (t.defenderId.length + Math.round(t.x * 3 + t.y)) % 2 ? 1 : -1;
      e && r === "dodge" ? e.dodge = { px: -a * E, pz: o * E, t: 1 } : e && p.defenderTilt === 0 && (e.dodge = { px: -a * E * 0.5, pz: o * E * 0.5, t: 1 }), this.combatParticles && this.dustPuff(t.x - a * E * 0.2, t.y + o * E * 0.2, 5 * this.combatParticleIntensity);
    }
    if (r === "dodge") this.addFloater("Dodged", "#9cc9e0", t.x, 0.95, t.y, 0.95, "miss");
    else if (r === "miss") this.addFloater("Miss", "#8f949c", t.x, 0.9, t.y, 0.85, "miss");
    else if (r === "block" && t.damage <= 0) this.addFloater(u ? "Blocked" : "No harm", u ? "#9cc9e0" : "#a8a29e", t.x, 0.95, t.y, 0.9, "block");
    else {
      const E = d ? this.engine.state.hero.maxHp : this.engine.getFloor()?.enemies.find((j) => j.id === t.defenderId)?.maxHp ?? 0, W = E > 0 ? Math.min(1, t.damage / E) : 0, y = (t.crit ? 1.45 : t.surprise ? 1.3 : 1) * (1 + W * 0.6);
      if (t.graze) {
        this.addFloater(`Graze ${t.damage}`, u ? "#d39a8f" : "#c9c2b4", t.x, 0.92, t.y, 0.82);
        return;
      }
      const C = t.crit ? `Crit ${t.damage}!` : t.surprise ? `${t.damage}!` : `${t.damage}`, k = n === "cast" || l && n === "flick", z = u ? "#f87171" : t.crit ? "#fde047" : k ? "#c4b5fd" : t.surprise ? "#facc15" : "#f5efe6", R = t.crit ? "crit" : u ? "hurt" : k ? "magic" : "hit";
      this.addFloater(C, z, t.x, 0.95, t.y, y, R);
    }
  }
  /** A restrained weapon trail per move: a flat sweep for swords, a vertical arc for smashes, a streak for stabs. */
  spawnTrail(t, s, e, o, a, n, r) {
    if (o === "draw" || o === "flick" || o === "cast") return;
    const l = a === "crit", d = $o(r, l, n), c = a === "miss" || a === "dodge" ? 0.28 : l ? 0.72 : 0.5, u = t.root.position.x, f = t.root.position.z;
    let g;
    if (o === "arc" || o === "lunge")
      g = vo(d), g.position.set(u + s * 0.44, 0.55, f + e * 0.44), g.rotation.z = -Math.atan2(e, s);
    else if (o === "smash")
      g = vo(d), g.rotation.order = "YXZ", g.rotation.set(0, Math.atan2(-e, s), 0), g.position.set(u + s * 0.18, 0.5, f + e * 0.18);
    else if (o === "bite") {
      g = new h.Mesh(
        new h.PlaneGeometry(0.42, 0.035),
        new h.MeshBasicMaterial({ color: d, transparent: !0, opacity: c, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0 })
      );
      for (const x of [-0.09, 0.09]) {
        const v = new h.Mesh(g.geometry.clone(), g.material.clone());
        v.position.set(0, x, 0), g.add(v);
      }
      g.rotation.order = "YXZ", g.rotation.set(-Math.PI / 2 + 0.5, Math.atan2(s, e) + Math.PI / 2, 0), g.position.set(u + s * 0.62, 0.42, f + e * 0.62);
    } else
      g = new h.Mesh(
        new h.PlaneGeometry(0.62, 0.05),
        new h.MeshBasicMaterial({ color: d, transparent: !0, opacity: c, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0 })
      ), g.rotation.order = "YXZ", g.rotation.set(-Math.PI / 2, Math.atan2(s, e) + Math.PI / 2, 0), g.position.set(u + s * 0.6, 0.55, f + e * 0.6);
    g.material.opacity = c, this.fxGroup.add(g);
    const p = g.rotation.z, w = o === "arc" || o === "lunge" ? -0.65 : o === "smash" ? 0.35 : 0;
    this.slashes.push({ mesh: g, age: 0, duration: (o === "smash" ? 0.26 : 0.2) / Math.min(2.5, this.animSpeed), alpha: c, sweepBaseZ: p, sweepZ: w });
  }
  /** A death that matches the body: fall away from the killing blow, slump, crumble or fade. */
  showDeath(t) {
    if (!ft(this.engine.getFloor(), t.x, t.y)) return;
    if (this.waterImpact(t.x, t.y, t.isBoss ? 1.4 : 0.95), t.isHero) {
      this.combatParticles && it(this.pool, "heroDeath", { x: t.x, z: t.y, intensity: this.combatParticleIntensity }), this.triggerImpact(0.75, 0.075);
      return;
    }
    const s = this.enemyVisuals.get(t.actorId), e = s?.kind ?? this.engine.getFloor().enemies.find((l) => l.id === t.actorId)?.kind ?? "", o = sn(e), a = o.style, n = zo(Ds(e));
    let r = s?.lastHit;
    if (!r) {
      const l = this.heroVisual.root.position, d = t.x - l.x, c = t.y - l.z, u = Math.hypot(d, c) || 1;
      r = { x: d / u, z: c / u };
    }
    if (this.combatParticles)
      if (o.particleKind === "bone_scatter") {
        it(this.pool, "deathCrumble", { x: t.x, z: t.y, color: 15197668, intensity: (t.isBoss ? 1.8 : 1.1) * this.combatParticleIntensity });
        for (let l = 0; l < 8; l++) {
          const d = l / 8 * Math.PI * 2 + Math.random() * 0.4, c = 1.2 + Math.random() * 1.4;
          this.pool.emit(t.x, 0.38, t.y, Math.cos(d) * c, 1.4 + Math.random() * 1.1, Math.sin(d) * c, l % 2 === 0 ? 15197668 : 14078929, 0.055, 0.52, 9.2, { shape: "chip" });
        }
        this.dustPuff(t.x, t.y, 6 * this.combatParticleIntensity);
      } else if (o.particleKind === "spark_short") {
        it(this.pool, "deathCrumble", { x: t.x, z: t.y, color: 6583435, intensity: this.combatParticleIntensity });
        for (let l = 0; l < 10; l++) {
          const d = Math.random() * Math.PI * 2, c = 1.6 + Math.random() * 1.8;
          this.pool.emit(t.x, 0.45, t.y, Math.cos(d) * c, 1.2 + Math.random() * 1.4, Math.sin(d) * c, l % 2 === 0 ? 16707722 : 3718648, 0.05, 0.32, 4.5, { shape: "spark" });
        }
      } else if (o.particleKind === "shadow_wisp") {
        it(this.pool, "deathDissolve", { x: t.x, z: t.y, color: 4988309, intensity: (t.isBoss ? 22 / 12 : 1) * this.combatParticleIntensity });
        for (let l = 0; l < 8; l++) {
          const d = l / 8 * Math.PI * 2;
          this.pool.emit(t.x + Math.cos(d) * 0.16, 0.25 + Math.random() * 0.35, t.y + Math.sin(d) * 0.16, Math.cos(d) * 0.22, 0.8 + Math.random() * 0.6, Math.sin(d) * 0.22, l % 2 === 0 ? 7153881 : 1973067, 0.11, 0.75, -0.6, { shape: "soft", sizeCurve: "expand", turbulence: 0.3, opacity: 0.65 });
        }
      } else a === "dissolve" ? it(this.pool, "deathDissolve", { x: t.x, z: t.y, color: n.color, intensity: (t.isBoss ? 22 / 12 : 1) * this.combatParticleIntensity }) : a === "crumble" ? (it(this.pool, "deathCrumble", { x: t.x, z: t.y, color: n.color, intensity: (t.isBoss ? 1.8 : 1) * this.combatParticleIntensity }), this.dustPuff(t.x, t.y, 8 * this.combatParticleIntensity)) : a === "collapse" ? it(this.pool, "deathCollapse", { x: t.x, z: t.y, color: n.color, intensity: this.combatParticleIntensity }) : a === "topple" && it(this.pool, "deathFall", { x: t.x, z: t.y, dx: r.x, dz: r.z, color: n.color, intensity: (t.isBoss ? 2 : 1) * this.combatParticleIntensity });
    if (t.isBoss && this.spawnShockwaveRing(t.x, t.y, 12747834, 0.6), s) {
      this.enemyVisuals.delete(t.actorId), this.actorPositions.delete(t.actorId);
      const l = rp({ ...s, kind: e }, r, !!t.isBoss);
      this.dyingActors.push({ root: s.root, fall: l, age: 0, duration: l.duration / Math.min(2.5, this.animSpeed), dust: a !== "dissolve" });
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
    this.endGesture(o), e?.toX !== void 0 && e.toY !== void 0 && (e.toX !== e.x || e.toY !== e.y) && (o.aim = { yaw: Math.atan2(e.toX - e.x, e.toY - e.y), hold: Fi[s] });
    const a = Wu(s, e?.color);
    a && o.body.add(a), o.gesture = { kind: s, t: 0, prop: a ?? void 0 };
  }
  endGesture(t) {
    t.gesture?.prop?.removeFromParent(), t.gesture = void 0;
  }
  /** One end of a teleport, kept inside its own tile. */
  jumpFx(t, s, e) {
    ft(this.engine.getFloor(), t, s) && (e && (this.onWater(t, s) ? this.waterImpact(t, s, 0.8) : this.ripple(t, s, 0.42, 0.05)), it(this.pool, "arcane", { x: t, z: s, intensity: e ? 0.9 : 0.45, scale: e ? 0.7 : 0.45 }));
  }
  addFloater(t, s, e, o, a, n = 1, r = "info") {
    const l = this.floaters.filter((g) => g.age < 0.5 && Math.abs(g.worldX - e) < 0.5 && Math.abs(g.worldZ - a) < 0.5), d = l.length, c = t.length > 4 || l.some((g) => g.text.length > 4), u = d === 0 || c ? 0 : (d % 2 ? 1 : -1) * Math.ceil(d / 2) * 18, f = c ? Math.min(d, 4) * 22 : 0;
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
      lift: f,
      kind: r
    });
  }
  spawnFloorSplat(t, s, e) {
    this.onWater(t, s) || this.floorSplats.add(t, s, e);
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
    const s = ic(t, this.engine.state);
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
    this.rememberTerrain(), this.builtDepth = t.depth, this.builtFloorSeed = t.seed, this.visualFloor = { depth: t.depth, seed: t.seed, width: t.width, height: t.height }, s || (this.resetProps(), this.knownDepth = -1, this.scorchTiles.clear());
    const o = Ks[t.region];
    this.builtRegion !== t.region && (this.textures.dispose(), this.staticFloorGeos?.dispose(), this.staticFloorGeos = null, this.textures = ia(t.region), this.builtRegion = t.region);
    const a = t.depth >= 18 ? Math.min(1, (t.depth - 17) / 8) : 0, n = new h.Color(o.bgHex), r = new h.Color(o.fogHex);
    if (a > 0) {
      const P = new h.Color(2494476);
      n.lerp(P, a * 0.35), r.lerp(P, a * 0.4);
    }
    this.scene.background = n, this.scene.fog = new h.Fog(r.getHex(), 38, 62), this.hemiLight.color.setHex(o.ambientSky), this.hemiLight.groundColor.setHex(o.ambientGround), a > 0 && this.hemiLight.groundColor.lerp(new h.Color(5382676), a * 0.35), this.dirLight.color.setHex(o.dirHex), this.rimLight.color.setHex(Ni[t.region].rim), this.stain = Dh(t), this.clearGroup(this.worldGroup), this.torchLights = [], this.wallCoords = [], this.floorCoords = [], this.waterCoords = [], this.wadingPropCoords = [], this.inPool = new Uint8Array(t.tiles.length), this.waterDepthSeen = new Float32Array(0), this.waterTileMemory = new Uint8Array(t.tiles.length), this.visualTopology = new Uint8Array(t.tiles.length), this.visualTileTypes = new Uint8Array(t.tiles.length);
    const l = e ?? (this.soloTerrainMemory && this.visualViewerId === this.engine.state.hero.id ? this.terrainMemory.get(t.depth) : void 0), d = l && l.seed === t.seed && l.width === t.width && l.height === t.height ? l : void 0;
    if (d)
      for (let P = 0; P < t.tiles.length; P++) {
        const A = t.tiles[P].explored ? d.types[P] : 0;
        if (!A) continue;
        const F = A - 1;
        this.visualTileTypes[P] = A, this.visualTopology[P] = k0(F) ? 3 : ci(F) ? 2 : 1, this.waterTileMemory[P] = F === B.Water ? 2 : 1;
      }
    this.lavaCoords = [], this.glowFeatureCoords = [], this.builtTerrainMask = new Uint8Array(t.tiles.length);
    for (let P = 0; P < t.height; P++)
      for (let A = 0; A < t.width; A++) {
        const F = P * t.width + A, L = t.tiles[F].type;
        (L === B.Crystal || L === B.PylonActive || L === B.PylonInactive) && this.glowFeatureCoords.push({ x: A, y: P, idx: F });
        const T = fs(L) | fs((this.visualTileTypes[F] || 0) - 1);
        if (this.builtTerrainMask[F] = T, T & 1) {
          const $ = (A * 2654435761 ^ P * 40503 ^ t.depth * 97) >>> 0;
          this.wallCoords.push({ x: A, y: P, idx: F, h: 1.12 * (0.965 + ($ >>> 3) % 9 * 9e-3), tint: 0.9 + ($ >>> 7) % 8 * 0.018, crumb: !1, cw: 1.05, cd: 1.05, cox: 0, coz: 0 });
        }
        T & 2 ? this.waterCoords.push({ x: A, y: P, idx: F }) : ra(($, Y) => t.tiles[Y * t.width + $]?.type ?? -1, A, P) && this.wadingPropCoords.push({ x: A, y: P, idx: F }), T & 4 && this.lavaCoords.push({ x: A, y: P, idx: F }), T & 8 && this.floorCoords.push({ x: A, y: P, idx: F });
      }
    this.wallScales = new Float32Array(this.wallCoords.length).fill(1), this.wallCutawayKey = "", this.wallCutawaySettled = !1, this.ambientMotes.length > 0 && (this.emberHex = o.torchHex);
    const c = Ni[t.region];
    this.memoryLift = c.memoryLift ?? 1, this.hemiLight.intensity = c.hemi ?? 0.92, this.hemiBase.sky.copy(this.hemiLight.color), this.hemiBase.ground.copy(this.hemiLight.groundColor), this.hemiBase.intensity = this.hemiLight.intensity;
    const f = (this.staticFloorGeos ?? (this.staticFloorGeos = Xe())).wall, g = new h.MeshStandardMaterial({
      map: this.textures.wall,
      normalMap: this.textures.wallNormal,
      normalScale: new h.Vector2(0.95, 0.95),
      roughnessMap: this.textures.wallRoughness,
      roughness: c.wallRough,
      metalness: c.wallMetal
    });
    this.veinMats = [], this.seamPulse = null, c.wallVeins && this.textures.veins && (this.seamPulse = Mp(g, this.textures.veins));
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
    this.wallInst = new Ft(f, p, Math.max(1, this.wallCoords.length)), this.wallInst.castShadow = !0, this.wallInst.receiveShadow = !0, this.wallInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallInst), this.wallPillarCoords = [], this.wallNicheCoords = [];
    const w = (P, A) => {
      if (P < 0 || A < 0 || P >= t.width || A >= t.height) return !0;
      const F = t.tiles[A * t.width + P].type;
      return F === B.Wall || F === B.DoorSecret;
    }, x = (P, A) => {
      if (P < 0 || A < 0 || P >= t.width || A >= t.height) return !1;
      const F = t.tiles[A * t.width + P].type;
      return F === B.DoorClosed || F === B.DoorOpen || F === B.DoorLocked;
    }, v = (P, A) => {
      if (P < 0 || A < 0 || P >= t.width || A >= t.height) return !1;
      const F = t.tiles[A * t.width + P].type;
      return F !== B.Wall && F !== B.DoorSecret && F !== B.Void && F !== B.Chasm;
    };
    for (const P of this.wallCoords) {
      const { x: A, y: F, idx: L } = P, T = w(A, F - 1), $ = w(A, F + 1), Y = w(A + 1, F), J = w(A - 1, F), pt = (T ? 1 : 0) + ($ ? 1 : 0) + (Y ? 1 : 0) + (J ? 1 : 0), vt = x(A, F - 1) || x(A, F + 1) || x(A + 1, F) || x(A - 1, F), Mt = pt === 2 && !(T && $ || Y && J), ot = pt <= 1, ct = pt === 3;
      {
        const yt = (ne) => ne ? 0.5 : 0.525, St = yt(J), _t = yt(Y), Lt = yt(T), rt = yt($);
        P.cw = St + _t, P.cd = Lt + rt, P.cox = (_t - St) / 2, P.coz = (rt - Lt) / 2;
      }
      {
        const yt = (A * 19349663 ^ F * 83492791 ^ t.depth * 31) >>> 0;
        pt === 2 && !Mt && !vt && yt % 9 === 0 && (P.crumb = !0, P.h = 1.12 * (0.8 + (yt >>> 5) % 4 * 0.035)), [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([_t, Lt]) => {
          const rt = A + _t, ne = F + Lt;
          return rt >= 0 && ne >= 0 && rt < t.width && ne < t.height && Je(t.tiles[ne * t.width + rt].type) === B.Water;
        }) && (P.tint *= 0.84);
      }
      const Pt = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].some(([yt, St]) => v(A + yt, F + St));
      (Mt || ot || ct || vt) && Pt ? this.wallPillarCoords.push({ x: A, y: F, wx: A, wz: F, idx: L, top: P.h }) : pt === 2 && ((A * 73856093 ^ F * 19349663 ^ t.depth * 2654435761) >>> 0) % 7 === 0 && (Y && J && v(A, F + 1) ? this.wallNicheCoords.push({ x: A, y: F, wx: A, wz: F + 0.48, idx: L, rotY: 0 }) : Y && J && v(A, F - 1) ? this.wallNicheCoords.push({ x: A, y: F, wx: A, wz: F - 0.48, idx: L, rotY: Math.PI }) : T && $ && v(A + 1, F) ? this.wallNicheCoords.push({ x: A, y: F, wx: A + 0.48, wz: F, idx: L, rotY: Math.PI / 2 }) : T && $ && v(A - 1, F) && this.wallNicheCoords.push({ x: A, y: F, wx: A - 0.48, wz: F, idx: L, rotY: -Math.PI / 2 }));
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
      const P = (this.staticFloorGeos ?? (this.staticFloorGeos = Xe())).wallCap, A = new h.MeshStandardMaterial({
        map: this.textures.wallTop,
        normalMap: this.textures.wallNormal,
        normalScale: new h.Vector2(0.7, 0.7),
        roughnessMap: this.textures.wallRoughness,
        color: c.capMetal > 0 ? c.capColor : 9410194,
        roughness: c.capMetal > 0 ? 0.5 : 0.98,
        metalness: c.capMetal
      });
      this.wallCapInst = new Ft(P, A, Math.max(1, this.wallCoords.length)), this.wallCapInst.castShadow = !1, this.wallCapInst.receiveShadow = !0, this.wallCapInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallCapInst);
    }
    if (this.wallPillarCoords.length > 0) {
      const P = this.staticFloorGeos ?? (this.staticFloorGeos = Xe());
      this.wallPillarInst = new Ft(P.pillar, M, this.wallPillarCoords.length), this.wallPillarInst.castShadow = !0, this.wallPillarInst.receiveShadow = !0, this.wallPillarInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallPillarInst), this.wallPillarCapInst = new Ft(P.pillarCap, M, this.wallPillarCoords.length), this.wallPillarCapInst.castShadow = !1, this.wallPillarCapInst.receiveShadow = !0, this.wallPillarCapInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallPillarCapInst);
    } else
      this.wallPillarInst = null, this.wallPillarCapInst = null;
    if (this.wallNicheCoords.length > 0) {
      const P = (this.staticFloorGeos ?? (this.staticFloorGeos = Xe())).niche, A = new h.MeshStandardMaterial({ vertexColors: !0, roughness: 0.94, metalness: 0.03 });
      this.wallNicheInst = new Ft(P, A, this.wallNicheCoords.length), this.wallNicheInst.receiveShadow = !0, this.wallNicheInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallNicheInst);
    } else
      this.wallNicheInst = null;
    const I = (this.staticFloorGeos ?? (this.staticFloorGeos = Xe())).beveledFloor, E = this.textures.floorVariants.length;
    this.floorBuckets = Array.from({ length: E }, () => []);
    for (const P of this.floorCoords) {
      const A = (P.x * 73856093 ^ P.y * 19349663 ^ t.depth * 83492791) >>> 0, F = A % E, L = (A >>> 4 & 3) * (Math.PI / 2), T = 0.93 + (A >>> 8 & 15) / 15 * 0.14;
      this.floorBuckets[F].push({ ...P, rot: L, tint: T });
    }
    this.floorInsts = [], this.tileLight?.texture.dispose(), this.wallOcclusion?.texture.dispose(), this.wallOcclusion = Bc(t.width, t.height), this.wallOcclusionUniforms.uWallOcclusion.value = this.wallOcclusion.texture, this.tileLight = Ah(t.width, t.height), this.vision?.texture.dispose(), this.vision = pc(t.width, t.height), this.visionInstant = !0, this.lightOcclusion.setVision(this.vision.texture, gc(this.memoryLift), this.scene.background instanceof h.Color ? this.scene.background : void 0), this.tileLightUniforms.uTileLight.value = this.tileLight.texture, this.tileLightUniforms.uTileSize.value.set(t.width, t.height);
    for (let P = 0; P < E; P++) {
      const A = this.floorBuckets[P];
      if (A.length === 0) continue;
      const F = new h.MeshStandardMaterial({
        map: this.textures.floorVariants[P],
        normalMap: this.textures.floorNormalVariants[this.textureDetail === "detailed" ? P : 0],
        normalScale: new h.Vector2(0.75, 0.75),
        roughnessMap: this.textures.floorRoughnessVariants[this.textureDetail === "detailed" ? P : 0],
        roughness: c.floorRough,
        metalness: Math.min(0.1, c.floorMetal),
        // only some flagstones carry the glowing veins, so a whole floor doesn't read as one repeated texture
        ...c.floorVeins && this.textures.veins && P % 3 === 0 ? { emissiveMap: this.textures.veins, emissive: new h.Color(16777215), emissiveIntensity: 0.75 } : {}
      });
      c.floorVeins && this.textures.veins && P % 3 === 0 && this.veinMats.push(F), so(F, this.tileLightUniforms, this.wallOcclusionUniforms), this.waterCoords.length > 0 && Xh(F, this.waterUniforms);
      const L = new Ft(I, F, A.length);
      L.receiveShadow = !0, L.userData.variantIdx = P, this.worldGroup.add(L), this.floorInsts.push(L);
    }
    this.waterDepthSeen = new Float32Array(this.waterCoords.length);
    const W = new Map(d?.depths ?? []);
    for (let P = 0; P < this.waterCoords.length; P++) this.waterDepthSeen[P] = W.get(this.waterCoords[P].idx) ?? 0;
    if (this.waterField?.texture.dispose(), this.waterField = null, this.waterUniforms.uWaterField.value = null, this.waterRings.clear(), this.bankCoords = [], this.bankInst = null, this.waterInst = null, this.waterCoords.length > 0) {
      this.waterField = Eh(t.width, t.height), this.waterUniforms.uWaterField.value = this.waterField.texture, this.waterUniforms.uWaterSize.value.set(t.width, t.height), this.waterUniforms.uWaterNormal.value = this.textures.waterNormal, this.waterUniforms.uWaterBed.value = this.textures.floorVariants[1] ?? this.textures.floorVariants[0] ?? null;
      const P = (this.staticFloorGeos ?? (this.staticFloorGeos = Xe())).water;
      this.waterInst = new Ft(P, jh(this.waterUniforms, this.tileLightUniforms, this.wallOcclusionUniforms), this.waterCoords.length + this.wadingPropCoords.length), this.waterInst.receiveShadow = !0, this.worldGroup.add(this.waterInst);
      for (const { x: A, y: F, idx: L } of [...this.waterCoords, ...this.wadingPropCoords])
        for (const [T, $] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
          const Y = A + T, J = F + $;
          Y < 0 || J < 0 || Y >= t.width || J >= t.height || (this.tmpObj.position.set(A + T * 0.5, 0, F + $ * 0.5), this.tmpObj.rotation.set(0, Math.atan2(-T, -$), 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.bankCoords.push({ idx: L, neighbour: J * t.width + Y, m: this.tmpObj.matrix.clone() }));
        }
      this.tmpObj.rotation.set(0, 0, 0), this.bankInst = new h.InstancedMesh(Yh(), Kh(this.waterUniforms.uWaterBed.value, this.tileLightUniforms), this.bankCoords.length), this.bankInst.name = "water:banks", this.bankInst.count = 0, this.bankInst.frustumCulled = !1, this.bankInst.receiveShadow = !0, this.worldGroup.add(this.bankInst);
    }
    if (this.lavaMask?.texture.dispose(), this.lavaMask = null, this.lavaBake = new Float32Array(t.tiles.length), this.featureGlowKnown = -1, this.lavaTint.set(Xa[t.region]?.hex ?? 16747068), this.lavaCoords.length > 0 && (this.lavaMask = bp(t.width, t.height), this.lavaUniforms.uLavaMask.value = this.lavaMask.texture, this.lavaUniforms.uLavaSize.value.set(t.width, t.height)), this.lavaCoords.length > 0) {
      const P = new h.BoxGeometry(1, 0.08, 1), A = Pp(this.lavaUniforms);
      this.lavaInst = new Ft(P, A, this.lavaCoords.length), this.lavaInst.receiveShadow = !0, this.worldGroup.add(this.lavaInst);
    } else
      this.lavaInst = null;
    this.shoreCoords = [], this.shoreInst = null;
    const y = [], C = new Map((d?.shores ?? []).map(([P, A, F]) => [`${P}:${A}`, F])), k = /* @__PURE__ */ new Set();
    for (const { x: P, y: A, idx: F } of [...this.waterCoords, ...this.lavaCoords]) {
      if (k.has(F)) continue;
      k.add(F);
      const L = this.visualTileTypes[F] ? this.visualTileTypes[F] === B.Lava + 1 : t.tiles[F].type === B.Lava;
      for (const T of [
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0]
      ]) {
        const $ = P + T[0], Y = A + T[1];
        if ($ < 0 || Y < 0 || $ >= t.width || Y >= t.height) continue;
        this.tmpObj.position.set(P + T[0] * 0.37, -0.012, A + T[1] * 0.37), this.tmpObj.rotation.set(0, Math.atan2(T[0], T[1]), 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), y.push(this.tmpObj.matrix.clone());
        const J = Y * t.width + $, pt = `${F}:${J}`;
        this.shoreCoords.push({ idx: F, neighbour: J, lava: C.get(pt) ?? L, m: y[y.length - 1], remembered: C.has(pt) });
      }
    }
    if (this.tmpObj.rotation.set(0, 0, 0), y.length > 0) {
      this.shoreTex || (this.shoreTex = Pi(Bh(16, 32), 16, 32, !0));
      const P = new h.PlaneGeometry(1.2, 0.26);
      P.rotateX(-Math.PI / 2);
      const A = new h.MeshBasicMaterial({ color: 16777215, alphaMap: this.shoreTex, transparent: !0, depthWrite: !1 });
      qh(A, this.waterUniforms.uWaterTime), this.shoreInst = new h.InstancedMesh(P, A, y.length);
      const F = new h.Color(0, 0, 0);
      this.shoreInst.setColorAt(0, F), this.shoreInst.count = 0, this.shoreInst.frustumCulled = !1, this.shoreInst.renderOrder = 2, this.worldGroup.add(this.shoreInst);
    }
    const z = new h.CylinderGeometry(0.038, 0.024, 0.34, 6), R = new h.MeshStandardMaterial({ color: 6045224, roughness: 0.82 }), j = new h.TorusGeometry(0.055, 0.016, 5, 8), O = new h.MeshStandardMaterial({ color: 3883597, metalness: 0.72, roughness: 0.42 }), H = new h.LatheGeometry([
      new h.Vector2(0, -0.09),
      new h.Vector2(0.057, -0.07),
      new h.Vector2(0.09, -0.015),
      new h.Vector2(0.08, 0.045),
      new h.Vector2(0.052, 0.11),
      new h.Vector2(0, 0.19)
    ], 7), K = new h.LatheGeometry([
      new h.Vector2(0, -0.06),
      new h.Vector2(0.038, -0.035),
      new h.Vector2(0.047, 5e-3),
      new h.Vector2(0.027, 0.065),
      new h.Vector2(0, 0.12)
    ], 6), X = new h.ConeGeometry(0.035, 0.13, 5), D = new h.MeshBasicMaterial({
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
    }), G = new h.MeshBasicMaterial({ color: 16774092 });
    t.torches.forEach((P, A) => {
      const F = new h.Group();
      F.position.set(P.x, 0.72, P.y);
      const L = new h.Mesh(z, R);
      L.rotation.z = 0.22;
      const T = new h.Mesh(j, O);
      T.rotation.x = Math.PI / 2, T.position.set(-0.025, 0.09, 0), F.add(L, T);
      const $ = new h.Group();
      $.position.set(P.x - 0.04, 0.93, P.y);
      const Y = new h.Mesh(H, D);
      Y.scale.set(0.9, 1.35, 0.9);
      const J = new h.Mesh(K, G);
      J.position.y = -0.015, J.scale.set(0.85, 1.2, 0.85), J.renderOrder = 1;
      const pt = new h.Mesh(X, m);
      pt.position.y = 0.16, $.add(Y, J, pt), this.worldGroup.add(F, $), this.torchLights.push({ x: P.x, y: P.y, stick: F, flame: $, phase: A * 1.7, lit: /* @__PURE__ */ new Set() });
    });
    for (const P of this.torchPool)
      P.light.color.setHex(o.torchHex), P.torch = -1, P.level = 0, P.light.intensity = 0;
    if (this.torchWanted = /* @__PURE__ */ new Set(), this.torchPoolTimer = 0, this.lightKey = "", this.torchTint.setHex(o.torchHex), this.decorInsts = [], t.region === "sewers") {
      const P = [], A = [], F = [];
      for (const T of t.rooms) {
        if (T.kind === "entrance" || T.kind === "exit") continue;
        const $ = (T.x * 73856093 ^ T.y * 19349663 ^ t.depth * 2654435761) >>> 0, Y = T.x + 1 + $ % Math.max(1, T.w - 2), J = T.y + 1 + ($ >>> 4) % Math.max(1, T.h - 2), pt = J * t.width + Y, vt = t.tiles[pt];
        vt && vt.type === B.Floor && $ % 3 !== 0 && P.push({ x: Y, y: J, idx: pt });
        const Mt = [
          { x: T.x, y: T.y, ox: -0.34, oz: -0.34 },
          { x: T.x + T.w - 1, y: T.y, ox: 0.34, oz: -0.34 },
          { x: T.x, y: T.y + T.h - 1, ox: -0.34, oz: 0.34 },
          { x: T.x + T.w - 1, y: T.y + T.h - 1, ox: 0.34, oz: 0.34 }
        ];
        for (let ot = 0; ot < Mt.length; ot++) {
          const ct = Mt[ot], Pt = ct.y * t.width + ct.x, yt = t.tiles[Pt];
          if (!yt || yt.type !== B.Floor) continue;
          const St = $ + ot * 1013904223 >>> 0;
          St % 3 === 0 ? A.push({ x: ct.x + ct.ox, y: ct.y + ct.oz, idx: Pt, rot: St % 6 * 0.5, s: 0.75 + St % 4 * 0.12 }) : St % 5 === 1 && F.push({ x: ct.x, y: ct.y, idx: Pt, offX: ct.ox * 0.85, offZ: ct.oz * 0.85 });
        }
      }
      if (P.length > 0) {
        const T = new h.InstancedMesh(Xo(), Ss(), P.length);
        T.receiveShadow = !0;
        const $ = [];
        P.forEach((Y, J) => {
          this.tmpObj.position.set(Y.x, 0.012, Y.y), this.tmpObj.rotation.set(0, 0, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), $.push({ idx: Y.idx, m: this.tmpObj.matrix.clone() }), T.setMatrixAt(J, this.hiddenMatrix);
        }), T.instanceMatrix.needsUpdate = !0, this.worldGroup.add(T), this.decorInsts.push({ inst: T, items: $ });
      }
      if (A.length > 0) {
        const T = new h.InstancedMesh(Hl(), Si(), A.length), $ = [];
        A.forEach((Y, J) => {
          this.tmpObj.position.set(Y.x, 0.015, Y.y), this.tmpObj.rotation.set(0, Y.rot, 0), this.tmpObj.scale.set(Y.s, Y.s, Y.s), this.tmpObj.updateMatrix(), $.push({ idx: Y.idx, m: this.tmpObj.matrix.clone() }), T.setMatrixAt(J, this.hiddenMatrix);
        }), T.instanceMatrix.needsUpdate = !0, this.worldGroup.add(T), this.decorInsts.push({ inst: T, items: $ });
      }
      if (F.length > 0) {
        const T = new h.InstancedMesh(Yo(!0), Nl(), F.length), $ = [];
        F.forEach((Y, J) => {
          this.tmpObj.position.set(Y.x + Y.offX, 0, Y.y + Y.offZ), this.tmpObj.rotation.set(0, J * 1.1, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), $.push({ idx: Y.idx, m: this.tmpObj.matrix.clone() }), T.setMatrixAt(J, this.hiddenMatrix);
        }), T.instanceMatrix.needsUpdate = !0, this.worldGroup.add(T), this.decorInsts.push({ inst: T, items: $ });
      }
      const L = [];
      for (const T of this.waterCoords)
        ((T.x * 73856093 ^ T.y * 19349663) >>> 0) % 5 === 0 && (T.y > 0 && t.tiles[(T.y - 1) * t.width + T.x]?.type === B.Wall ? L.push({ x: T.x, y: T.y - 0.44, idx: T.idx, rotY: 0 }) : T.x > 0 && t.tiles[T.y * t.width + (T.x - 1)]?.type === B.Wall && L.push({ x: T.x - 0.44, y: T.y, idx: T.idx, rotY: Math.PI / 2 }));
      if (L.length > 0) {
        const T = new h.InstancedMesh(Ul(), Ss(), L.length), $ = [];
        L.forEach((Y, J) => {
          this.tmpObj.position.set(Y.x, 0.32, Y.y), this.tmpObj.rotation.set(0, Y.rotY, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), $.push({ idx: Y.idx, m: this.tmpObj.matrix.clone() }), T.setMatrixAt(J, this.hiddenMatrix);
        }), T.instanceMatrix.needsUpdate = !0, this.worldGroup.add(T), this.decorInsts.push({ inst: T, items: $ });
      }
      this.tmpObj.rotation.set(0, 0, 0);
    }
    for (const P of Ud(t, this.wallCoords))
      this.worldGroup.add(P.inst), this.decorInsts.push(P);
    const _ = Ru(t, this.wallCoords);
    this.landmarkBody = hu(t);
    for (const P of _.insts)
      this.worldGroup.add(P.inst), this.decorInsts.push(P);
    this.fissures = Ks[t.region].isLava ? Tp(t, t.seed, this.fissurePulse) : Qu(t, t.seed, this.fissurePulse), this.fissures && this.worldGroup.add(this.fissures.inst), this.roomThemes = _.themes, this.themeGlows = _.glows, this.themeEmitters = _.emitters.map((P, A) => ({ ...P, next: A * 0.37 % 2 }));
    for (const P of this.ripples) P.mesh.visible = !1;
    if (this.waterField) {
      const P = new Set(this.wadingPropCoords.map((F) => F.idx)), A = new Set(this.waterCoords.map((F) => F.idx));
      this.waterPresets = Nh(t, (F) => A.has(F) || P.has(F), this.roomThemes);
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
      this.mistTex || (this.mistTex = Pi(Lh(64), 64, 64, !1));
      const P = {
        sewers: 10662570,
        prison: 10135973,
        caves: 10202540,
        metropolis: 12759704,
        halls: 4867136
      }, A = new h.PlaneGeometry(1, 1);
      A.rotateX(-Math.PI / 2);
      const F = new h.MeshBasicMaterial({
        map: this.mistTex ?? void 0,
        color: P[t.region] ?? 10077404,
        transparent: !0,
        // thin over open water: thicker, it hid the surface it is meant to rise from
        opacity: this.waterCoords.length ? 0.08 : 0.14,
        depthWrite: !1,
        fog: !0
      });
      this.mistInst = new Ft(A, F, this.mistPatches.length), this.mistInst.renderOrder = 3, this.mistInst.visible = this.atmosphereEnabled;
      for (let L = 0; L < this.mistPatches.length; L++)
        this.mistInst.setMatrixAt(L, this.hiddenMatrix);
      this.mistInst.instanceMatrix.needsUpdate = !0, this.mistHadVisible = !1, this.worldGroup.add(this.mistInst);
    }
    this.shadowDirty = !0, this.shadowLastR = NaN, this.shadowLastU = NaN, this.singlePassDirty = !0, this.applySoakHide(), this.updateTileVisibility(), Zu(this.worldGroup);
  }
  /** GPU soak test (soakFlags.ts): park the suspect objects on a layer the camera never draws. */
  applySoakHide() {
    const t = (s, e) => {
      s && (e ? s.layers.set(Go) : s.layers.isEnabled(Go) && s.layers.set(0));
    };
    t(this.waterInst, Ne.water), t(this.bankInst, Ne.water), t(this.mistInst, Ne.water);
    for (const s of this.ripples) t(s.mesh, Ne.water);
    t(this.lavaInst, Ne.lava), t(this.fissures?.inst, Ne.lava);
  }
  /** One line of GPU-side numbers for the dev diagnostics heartbeat: the trend before a context loss. */
  diagSnapshot() {
    const t = this.getPerfStats(), s = this.renderer.info;
    let e = 0, o = 0, a = 0;
    const n = this.engine.getFloor();
    for (const r of n.tiles)
      r.visible && (Je(r.type) === B.Water ? e++ : r.type === B.Lava && o++, r.fire > 0 && a++);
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
    $i(t, this.visualTopology);
    const s = [...this.torchLights, ...vh(t)], e = bh(t, s, this.visualTopology);
    if (this.lightKey && e === this.lightBakeKey && this.torchBake.length === t.tiles.length) return;
    this.lightBakeKey = e, this.lightKey = `v${++this.lightBakes}`;
    const o = Sh(t, s, xh, this.visualTopology);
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
    return n === B.Ledge ? ii * Math.min(1, (0.5 - Math.max(Math.abs(t - o), Math.abs(s - a))) / 0.15) : n === B.Water ? (ee + 0.02) * Math.min(1, (0.5 - Math.max(Math.abs(t - o), Math.abs(s - a))) / 0.18) : n !== B.StairsDown ? 0 : on(s - a);
  }
  leakShade(t, s, e, o, a, n) {
    if (t.tiles[s].visible || this.vision) return 1;
    let r = 1;
    const l = ht.HERO_LIGHT_RANGE + ht.HERO_LIGHT_OFFSET, d = Math.hypot(e - a, o - n);
    d <= l && (r = Math.min(r, 1 - 0.34 * (1 - d / l)));
    for (const c of this.torchPool) {
      if (c.torch < 0 || c.level < 0.05) continue;
      const u = this.torchLights[c.torch];
      if (!u || u.lit.has(s)) continue;
      const f = Math.hypot(e - u.x, o - u.y);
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
    return this.tmpColor.setRGB(this.tmpColor.r / Math.max(a.r, 1e-3), this.tmpColor.g / Math.max(a.g, 1e-3), this.tmpColor.b / Math.max(a.b, 1e-3)), Gh(this.tileLight, t, this.tmpColor, o), this.setColorIfChanged(e, s, a);
  }
  updateTorchSightLine(t) {
    const s = this.engine.state.hero, e = this.visualTopology;
    e.length === t.tiles.length && $i(t, e), this.torchSightLine = this.torchLights.length && e.length === t.tiles.length ? Zi(t, s.x, s.y, 14, (o, a, n) => e[n * t.width + a] !== 1) : /* @__PURE__ */ new Set();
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
    fc(e, t, this.visualTopology, o, this.visionInstant || s), this.visionInstant = !1;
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
    var f, g;
    this.wallCutawaySettled = !1, this.tilesDue = !1;
    const t = this.engine.getFloor(), s = this.engine.state.hero;
    this.tilesFrom = this.viewKey();
    const e = this.floaters.length, o = this.visualViewerId !== "" && this.visualViewerId !== s.id;
    if (o) {
      this.pendingImpacts.clear(), this.staggerQueue.length = 0, this.pendingDrips.length = 0, this.terrainMemory.clear(), this.clearKegRolls(), this.doorSwingAnims.clear(), this.chestOpenAnims.clear(), this.resetProps(), this.glowPulses.length = 0, this.floaters.length = 0, this.pool.clear(!0);
      for (const p of [this.projectiles, this.slashes, this.transientFx]) {
        for (const w of p)
          this.fxGroup.remove(w.mesh), kt(w.mesh);
        p.length = 0;
      }
      this.floorSplats.clear();
      for (const p of this.dyingActors)
        this.actorsGroup.remove(p.root), kt(p.root);
      this.dyingActors.length = 0;
      for (const p of this.ripples) p.mesh.visible = !1;
      this.waterRings.clear();
    }
    if (this.visualViewerId !== s.id) {
      this.visualViewerId = s.id, this.visualTopology.fill(0), this.visualTileTypes.fill(0), this.waterTileMemory.fill(0), this.waterDepthSeen.fill(0);
      for (const p of this.shoreCoords) p.remembered = !1;
      this.lightKey = "";
    }
    let a = !1;
    for (let p = 0; p < t.tiles.length; p++) {
      const w = t.tiles[p];
      if (!w?.explored) this.visualTileTypes[p] = 0;
      else if (w.visible) {
        this.visualTileTypes[p] = Je(w.type) + 1;
        const x = fs(w.type);
        x && !(this.builtTerrainMask[p] & x) && (a = !0);
      }
    }
    if (a) {
      this.builtDepth = -1, this.rebuildFloor();
      return;
    }
    if (this.lavaMask) {
      const p = (w) => this.visualTileTypes[w] === B.Lava + 1;
      Sp(this.lavaMask, t.tiles.length, p) && (this.lavaBake = l0(t, p));
    } else {
      const p = Xa[t.region];
      if (p) {
        const w = p.type + 1;
        let x = 0;
        for (let v = 0; v < t.tiles.length; v++) this.visualTileTypes[v] === w && x++;
        if (x !== this.featureGlowKnown) {
          this.featureGlowKnown = x;
          const v = x ? l0(t, (M) => this.visualTileTypes[M] === w, p.radius) : new Float32Array(t.tiles.length);
          if (p.strength !== 1) for (let M = 0; M < v.length; M++) v[M] *= p.strength;
          this.lavaBake = v;
        }
      }
    }
    for (const p of this.doorSwingAnims.keys()) {
      const [w, x] = p.split(",").map(Number);
      ft(t, w, x) || this.doorSwingAnims.delete(p);
    }
    for (const p of this.chestOpenAnims.keys()) {
      const [w, x] = p.split(",").map(Number);
      ft(t, w, x) || this.chestOpenAnims.delete(p);
    }
    for (let p = this.projectiles.length - 1; p >= 0; p--) {
      const w = this.projectiles[p];
      Qe(t, w.from.x, w.from.z, w.to.x, w.to.z) || (this.fxGroup.remove(w.mesh), kt(w.mesh), this.projectiles.splice(p, 1));
    }
    for (let p = this.transientFx.length - 1; p >= 0; p--) {
      const w = this.transientFx[p], x = w.mesh.userData.effectPath, v = w.kind === "ring" ? 0.34 * w.mesh.scale.x : w.kind === "patch" ? 0.9 : 0;
      (x ? Qe(t, ...x) : ms(t, w.mesh.position.x, w.mesh.position.z, v)) || (this.fxGroup.remove(w.mesh), kt(w.mesh), this.transientFx.splice(p, 1));
    }
    for (let p = this.slashes.length - 1; p >= 0; p--) {
      const w = this.slashes[p];
      ft(t, Math.round(w.mesh.position.x), Math.round(w.mesh.position.z)) || (this.fxGroup.remove(w.mesh), kt(w.mesh), this.slashes.splice(p, 1));
    }
    this.floorSplats.update(0, (p, w) => ft(t, p, w));
    for (const p of this.dyingActors)
      ft(t, Math.round(p.root.position.x), Math.round(p.root.position.z)) || (p.root.visible = !1);
    this.floaters = this.floaters.filter((p) => ft(t, Math.round(p.worldX), Math.round(p.worldZ))), this.floaters.length < e && this.floaters.length === 0 && (this.hadProjectedFloaters = !1, this.callbacks.onFloatersUpdate?.([])), this.pendingDrips = this.pendingDrips.filter((p) => ft(t, Math.round(p.x), Math.round(p.z))), this.pool.cullInvisible(t);
    for (const p of this.ambientMotes) this.pool.setStatic(p.slot, 0, 0, 0, 0, 0, 0);
    this.pool.points.geometry.getAttribute("alpha").needsUpdate = !0;
    for (const p of this.ripples)
      p.mesh.visible && !ms(t, p.mesh.position.x, p.mesh.position.z, p.mesh.scale.x) && (p.mesh.visible = !1);
    this.updateTorchSightLine(t);
    for (const p of this.torchLights) p.flame.visible = this.torchFlameSeen(t, p);
    if (Ph(this.torchPool, this.torchLights, this.torchWanted) && (this.torchPoolTimer = 0), this.rebakeTorchLight(t), this.updateVisionTargets(t, o), this.wallOcclusion && this.wallOcclusionUniforms.uWallOcclusionStrength.value > 0 && xa(this.wallOcclusion, t, this.visualTopology), this.updateWallShown(t), this.updateWallCutaway(t, !0), this.wadingPropCoords.length) {
      const p = (w, x) => w < 0 || x < 0 || w >= t.width || x >= t.height ? -1 : (this.visualTileTypes[x * t.width + w] || 0) - 1;
      for (const w of this.wadingPropCoords) this.inPool[w.idx] = ra(p, w.x, w.y) ? 1 : 0;
    }
    this.tileLight && Rh(this.tileLight), this.waterCoords.length && ac(t, this.waterTileMemory);
    for (const p of this.floorInsts) {
      const w = this.floorBuckets[p.userData.variantIdx] ?? [];
      let x = !1;
      for (let v = 0; v < w.length; v++) {
        const { x: M, y: I, idx: E, rot: W, tint: y } = w[v], C = t.tiles[E], k = (this.visualTileTypes[E] || 0) - 1;
        if (!C.explored || this.inPool[E] || fs(k) !== 8 || k === B.CollapsingBridge || k === B.StairsDown || C.type === B.StairsDown) {
          p.place(v, Fe) && p.setMatrixAt(v, this.hiddenMatrix);
          continue;
        }
        p.place(v, 1) && (this.tmpObj.position.set(M, -0.07, I), this.tmpObj.rotation.set(0, W, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), p.setMatrixAt(v, this.tmpObj.matrix));
        const z = this.visualTileTypes[E] - 1, R = this.seenLook(C.visible);
        z === B.Embers ? (this.tmpColor.setHex(R ? 9066566 : 4600107), this.albedo.setHex(9066566)) : z === B.Grass ? (this.tmpColor.setHex(R ? 7251554 : 4152130), this.albedo.setHex(7251554)) : z === B.Pedestal ? (this.tmpColor.setHex(R ? 14730360 : 8155216), this.albedo.setHex(14730360)) : (this.tmpColor.setHex(R ? 15724782 : 6975867), R || this.tmpColor.multiplyScalar(this.memoryLift), this.albedo.setHex(15724782)), this.tmpColor.multiplyScalar(y * this.leakShade(t, E, M, I, s.x, s.y)), this.stainStone(M, I), this.applyTorchBake(E, R), this.albedo.multiplyScalar(y), this.writeLight(E, v, p) && (x = !0);
      }
      p.placedAll(), x && p.instanceColor && (p.instanceColor.needsUpdate = !0);
    }
    if (this.tmpObj.rotation.set(0, 0, 0), this.waterInst) {
      let p = !1;
      for (let w = 0; w < this.waterCoords.length; w++) {
        const { x, y: v, idx: M } = this.waterCoords[w], I = t.tiles[M], E = I.visible && I.waterDepth === void 0 ? rc(this.waterTileMemory, t.width, t.height, x, v) : 0;
        if (this.waterDepthSeen[w] = lc(I, this.waterDepthSeen[w], E), !I.explored || this.visualTileTypes[M] !== B.Water + 1) {
          this.waterInst.place(w, Fe) && this.waterInst.setMatrixAt(w, this.hiddenMatrix);
          continue;
        }
        this.waterInst.place(w, 1) && (this.tmpObj.position.set(x, ee, v), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.waterInst.setMatrixAt(w, this.tmpObj.matrix)), this.tmpColor.setHex(this.seenLook(I.visible) ? 11847108 : 4872539), this.albedo.setHex(11847108), this.writeLight(M, w, this.waterInst, this.waterDepthSeen[w]) && (p = !0);
      }
      for (let w = 0; w < this.wadingPropCoords.length; w++) {
        const { x, y: v, idx: M } = this.wadingPropCoords[w], I = this.waterCoords.length + w;
        if (!this.inPool[M]) {
          this.waterInst.place(I, Fe) && this.waterInst.setMatrixAt(I, this.hiddenMatrix);
          continue;
        }
        this.waterInst.place(I, 1) && (this.tmpObj.position.set(x, ee, v), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.waterInst.setMatrixAt(I, this.tmpObj.matrix)), this.tmpColor.setHex(this.seenLook(t.tiles[M].visible) ? 11847108 : 4872539), this.albedo.setHex(11847108), this.writeLight(M, I, this.waterInst, 0.5) && (p = !0);
      }
      this.waterInst.placedAll(), p && this.waterInst.instanceColor && (this.waterInst.instanceColor.needsUpdate = !0);
    }
    if (this.tileLight && Fh(this.tileLight), this.waterField) {
      const p = (w) => {
        const x = (this.visualTileTypes[w] || 0) - 1;
        return x < 0 ? Me.Unknown : x === B.Water || this.inPool[w] ? Me.Water : x === B.Wall || x === B.DoorSecret ? Me.Wall : ci(x) || x === B.Statue || x === B.Crystal ? Me.Solid : Me.Ground;
      };
      if (Oh(this.waterField, p, this.waterPresets) && this.bankInst) {
        const w = this.waterField.kinds;
        let x = 0;
        for (const v of this.bankCoords)
          w[v.idx] !== Me.Water || w[v.neighbour] === Me.Water || w[v.neighbour] === Me.Unknown || this.bankInst.setMatrixAt(x++, v.m);
        this.bankInst.count = x, this.bankInst.instanceMatrix.needsUpdate = !0;
      }
      this.waterRings.keep((w, x) => ft(t, Math.round(w), Math.round(x)));
    }
    if (this.lavaInst) {
      let p = !1;
      for (let w = 0; w < this.lavaCoords.length; w++) {
        const { x, y: v, idx: M } = this.lavaCoords[w], I = t.tiles[M];
        if (!I.explored || this.visualTileTypes[M] !== B.Lava + 1) {
          this.lavaInst.place(w, Fe) && this.lavaInst.setMatrixAt(w, this.hiddenMatrix);
          continue;
        }
        this.lavaInst.place(w, 1) && (this.tmpObj.position.set(x, -0.06, v), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.lavaInst.setMatrixAt(w, this.tmpObj.matrix)), this.tmpColor.setHex(this.seenLook(I.visible) ? 16777215 : 6184542), this.setColorIfChanged(this.lavaInst, w, this.tmpColor) && (p = !0);
      }
      this.lavaInst.placedAll(), p && this.lavaInst.instanceColor && (this.lavaInst.instanceColor.needsUpdate = !0);
    }
    if (this.shoreInst) {
      const p = new h.Color(1839632);
      let w = 0;
      for (const x of this.shoreCoords) {
        const v = t.tiles[x.idx], M = t.tiles[x.neighbour];
        x.remembered = oc(v, M, x.remembered), v?.visible && M?.visible && (x.lava = v.type === B.Lava), !(!x.remembered || !x.lava) && (this.shoreInst.setMatrixAt(w, x.m), this.tmpColor.copy(p).multiplyScalar(v.visible ? 1 : 0.8), this.shoreInst.setColorAt(w, this.tmpColor), w++);
      }
      this.shoreInst.count = w, this.shoreInst.instanceColor && (this.shoreInst.instanceColor.needsUpdate = !0), this.shoreInst.instanceMatrix.needsUpdate = !0;
    }
    if (this.updateDecor(t, !0), this.fissures) {
      const { inst: p, items: w } = this.fissures, x = (f = this.fissures).placed ?? (f.placed = new Uint8Array(w.length)), v = (g = this.fissures).tint ?? (g.tint = new Float32Array(w.length));
      let M = !1, I = !1;
      for (let E = 0; E < w.length; E++) {
        const W = w[E], y = t.tiles[W.idx], C = !!y?.explored && fs((this.visualTileTypes[W.idx] || 0) - 1) === 8, k = C ? 2 : 1;
        if (x[E] !== k && (x[E] = k, p.setMatrixAt(E, C ? W.m : this.hiddenMatrix), M = !0), C) {
          const z = this.seenLook(y.visible) ? 1 : 0.5;
          v[E] !== z && (v[E] = z, p.setColorAt(E, this.tmpColor.setRGB(z, W.col.g, W.col.b)), I = !0);
        }
      }
      M && (p instanceof Ft ? p.instanceMatrix.needsUpdate = !0 : Ta(p)), I && p.instanceColor && (p.instanceColor.needsUpdate = !0);
    }
    const n = this.glowStatic;
    n.length = 0;
    const r = new h.Color(this.torchTint).multiplyScalar(0.68), l = new h.Color(this.torchTint).multiplyScalar(0.22);
    this.torchLights.forEach((p) => {
      const x = !!t.tiles[p.y * t.width + p.x]?.explored && this.visualTileTypes[p.y * t.width + p.x] !== 0;
      p.stick.visible = x, p.flame.visible = this.torchFlameSeen(t, p), x && p.flame.visible && (n.push({ x: p.x - 0.04, y: 0.94, z: p.y, c: r, size: 1.55, flick: 1 }), n.push({ x: p.x - 0.04, y: 0.88, z: p.y, c: l, size: 3.1, flick: 0.65 }));
    });
    for (const p of t.sconces ?? []) {
      if (!p.lit || !t.tiles[p.fy * t.width + p.fx]?.visible) continue;
      const x = p.x + (p.fx - p.x) * 0.7, v = p.y + (p.fy - p.y) * 0.7;
      n.push({ x, y: 1.08, z: v, c: r, size: 1.5, flick: 1 }), n.push({ x, y: 1, z: v, c: l, size: 3.4, flick: 0.65 });
    }
    for (const p of t.flares ?? []) {
      if (p.turns <= 0 || !t.tiles[p.y * t.width + p.x]?.visible) continue;
      const w = p.turns <= (p.candle ? 8 : 2) ? 0.55 : 1, x = new h.Color(p.candle ? 16757854 : 16748346);
      n.push({ x: p.x, y: p.candle ? 0.5 : 0.42, z: p.y, c: x.clone().multiplyScalar(0.6 * w), size: 1.1, flick: 0.6 }), n.push({ x: p.x, y: 1, z: p.y, c: x.multiplyScalar(0.26 * w), size: 3.4, flick: 0.3 });
    }
    for (const p of t.rituals ?? [])
      p.done || !t.tiles[p.y * t.width + p.x]?.visible || n.push({ x: p.x, y: 0.7, z: p.y, c: new h.Color(8141549).multiplyScalar(0.35), size: 1.8, flick: 0.4 });
    for (const p of this.themeGlows) {
      const w = t.tiles[p.idx];
      if (!w?.explored || this.visualTileTypes[p.idx] === 0) continue;
      const x = new h.Color(p.color).multiplyScalar(w.visible ? 0.5 : 0.12);
      n.push({ x: p.x, y: p.y, z: p.z, c: x, size: w.visible ? p.size : p.size * 0.6, flick: p.flick });
    }
    const d = new h.Color(16742948).multiplyScalar(0.2), c = new h.Color(8246268).multiplyScalar(0.4), u = new h.Color(10980346).multiplyScalar(0.5);
    for (const { x: p, y: w, idx: x } of this.lavaCoords)
      t.tiles[x].visible && (p + w) % 2 === 0 && n.push({ x: p, y: 0.05, z: w, c: d, size: 1.7, flick: 0.3 });
    for (const { x: p, y: w, idx: x } of this.glowFeatureCoords) {
      const v = t.tiles[x];
      v?.visible && (v.type === B.Crystal ? n.push({ x: p, y: 0.6, z: w, c, size: 1.6, flick: 0 }) : v.type === B.PylonActive && n.push({ x: p, y: 0.9, z: w, c: u, size: 1.8, flick: 0.5 }));
    }
    for (const p of t.groundItems) {
      if (!t.tiles[p.y * t.width + p.x]?.visible) continue;
      const w = new h.Color(this.engine.getItemDisplayColor(p.item)).multiplyScalar(0.3);
      n.push({ x: p.x, y: 0.2, z: p.y, c: w, size: 1, flick: 0 });
    }
    this.updateGlow(), this.syncProps(t, h0), this.showFirst = this.propsLate, this.works.sync(t);
  }
  /**
   * Walls, pillars and niches: which are cut down because they stand between the camera and something worth seeing.
   * `colours` also writes their light. A camera turn leaves that out: it can't change the light, nor what is known.
   */
  updateWallCutaway(t, s) {
    const e = this.engine.state.hero, o = -Math.sin(this.camYaw), a = -Math.cos(this.camYaw);
    this.wallCutNow.length !== this.wallCoords.length ? this.wallCutNow = new Uint8Array(this.wallCoords.length) : this.wallCutNow.fill(0);
    const n = [];
    {
      const l = (d) => Math.max(Math.abs(d.x - e.x), Math.abs(d.y - e.y)) <= 8 && !!t.tiles[d.y * t.width + d.x]?.visible;
      for (const d of t.enemies) d.hp > 0 && l(d) && n.push(d);
      for (const d of t.chests) !d.opened && l(d) && n.push(d);
      for (const d of t.groundItems) l(d) && n.push(d);
    }
    const r = (l, d) => {
      const c = l - e.x, u = d - e.y;
      if (c * o + u * a < -0.2 && Math.hypot(c, u) < 5.2) return !0;
      for (const f of n) {
        const g = l - f.x, p = d - f.y, w = g * o + p * a;
        if (w < -0.2 && w > -2.4 && Math.abs(g * a - p * o) < 0.95) return !0;
      }
      return !1;
    };
    if (this.wallInst) {
      let l = !1, d = !1;
      for (let c = 0; c < this.wallCoords.length; c++) {
        const { x: u, y: f, idx: g } = this.wallCoords[c], p = t.tiles[g];
        if (!this.wallShown[g]) {
          this.wallInst.place(c, Fe) && (this.wallInst.setMatrixAt(c, this.hiddenMatrix), this.wallCapInst?.setMatrixAt(c, this.hiddenMatrix));
          continue;
        }
        const w = r(u, f), x = w ? 0.22 : 1;
        w && (this.wallCutNow[c] = 1), this.placeWall(c, x), s && (this.seenLook(p.visible) ? this.tmpColor.setHex(16119282) : this.tmpColor.setHex(6120300).multiplyScalar(this.memoryLift), this.tmpColor.multiplyScalar(this.wallCoords[c].tint * this.leakShade(t, g, u, f, e.x, e.y)), this.stainStone(u, f), this.applyTorchBake(g, this.seenLook(p.visible)), this.setColorIfChanged(this.wallInst, c, this.tmpColor) && (l = !0), this.wallCapInst && this.setColorIfChanged(this.wallCapInst, c, this.tmpColor) && (d = !0));
      }
      this.wallInst.placementsPending && (this.shadowDirty = !0), this.flushWalls(), l && this.wallInst.instanceColor && (this.wallInst.instanceColor.needsUpdate = !0), d && this.wallCapInst?.instanceColor && (this.wallCapInst.instanceColor.needsUpdate = !0);
    }
    if (this.wallPillarInst) {
      let l = !1, d = !1;
      for (let c = 0; c < this.wallPillarCoords.length; c++) {
        const { x: u, y: f, wx: g, wz: p, idx: w, top: x } = this.wallPillarCoords[c], v = t.tiles[w];
        if (!(this.wallShown[w] === 1)) {
          this.wallPillarInst.place(c, Fe) && (this.wallPillarInst.setMatrixAt(c, this.hiddenMatrix), this.wallPillarCapInst?.setMatrixAt(c, this.hiddenMatrix));
          continue;
        }
        const E = r(u, f) ? 0.22 : 1;
        if (this.wallPillarInst.place(c, E)) {
          const y = x * E + 0.11;
          this.tmpObj.position.set(g, y / 2, p), this.tmpObj.rotation.set(0, 0, 0), this.tmpObj.scale.set(1, y / 1.3, 1), this.tmpObj.updateMatrix(), this.wallPillarInst.setMatrixAt(c, this.tmpObj.matrix), this.wallPillarCapInst && (this.tmpObj.position.set(g, y + 0.025, p), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.wallPillarCapInst.setMatrixAt(c, this.tmpObj.matrix));
        }
        if (!s) continue;
        const W = this.seenLook(v.visible);
        this.tmpColor.setHex(W ? 16119282 : 6120300), W || this.tmpColor.multiplyScalar(this.memoryLift), this.tmpColor.multiplyScalar(this.leakShade(t, w, u, f, e.x, e.y)), this.applyTorchBake(w, W), this.setColorIfChanged(this.wallPillarInst, c, this.tmpColor) && (l = !0), this.wallPillarCapInst && this.setColorIfChanged(this.wallPillarCapInst, c, this.tmpColor) && (d = !0);
      }
      this.wallPillarInst.placementsPending && (this.shadowDirty = !0, this.wallPillarCapInst && (this.wallPillarCapInst.instanceMatrix.needsUpdate = !0)), this.wallPillarInst.placedAll(), l && this.wallPillarInst.instanceColor && (this.wallPillarInst.instanceColor.needsUpdate = !0), d && this.wallPillarCapInst?.instanceColor && (this.wallPillarCapInst.instanceColor.needsUpdate = !0);
    }
    if (this.wallNicheInst) {
      let l = !1;
      for (let d = 0; d < this.wallNicheCoords.length; d++) {
        const { x: c, y: u, wx: f, wz: g, idx: p, rotY: w } = this.wallNicheCoords[d], x = t.tiles[p], v = this.wallShown[p] === 1, M = v && r(c, u);
        !v || M ? this.wallNicheInst.place(d, Fe) && this.wallNicheInst.setMatrixAt(d, this.hiddenMatrix) : this.wallNicheInst.place(d, 1) && (this.tmpObj.position.set(f, 0.56, g), this.tmpObj.rotation.set(0, w, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.wallNicheInst.setMatrixAt(d, this.tmpObj.matrix)), !(!s || !v) && (this.tmpColor.setHex(this.seenLook(x.visible) ? 15790317 : 5199197), this.setColorIfChanged(this.wallNicheInst, d, this.tmpColor) && (l = !0));
      }
      this.wallNicheInst.placedAll(), l && this.wallNicheInst.instanceColor && (this.wallNicheInst.instanceColor.needsUpdate = !0);
    }
  }
  /** Scenery on known ground. A piece hung on a wall goes when updateWallCutaway, which runs first, cuts that wall down. */
  updateDecor(t, s) {
    for (const e of this.decorInsts) {
      if (!s && !e.items.some((l) => l.cut)) continue;
      let o = !1, a = !1;
      const n = e.placed ?? (e.placed = new Uint8Array(e.items.length)), r = e.tint ?? (e.tint = new Float32Array(e.items.length));
      for (let l = 0; l < e.items.length; l++) {
        const d = e.items[l], c = t.tiles[d.idx], u = d.cut ? d.cut.some((p) => this.wallCutNow[p] === 1) : !1, f = !!c?.explored && this.visualTileTypes[d.idx] !== 0, g = f && !u ? 2 : 1;
        if (n[l] !== g && (n[l] = g, e.inst.setMatrixAt(l, g === 2 ? d.m : this.hiddenMatrix), a = !0), s && d.col && f) {
          const p = this.seenLook(c.visible) ? 1 : 0.5;
          r[l] !== p && (r[l] = p, this.tmpColor.copy(d.col).multiplyScalar(p), e.inst.setColorAt(l, this.tmpColor), o = !0);
        }
      }
      a && (e.inst instanceof Ft ? e.inst.instanceMatrix.needsUpdate = !0 : Ta(e.inst), e.inst.castShadow && (this.shadowDirty = !0)), o && e.inst.instanceColor && (e.inst.instanceColor.needsUpdate = !0, L0(e.inst));
    }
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
      t.tiles[n].explored && (this.visualTileTypes[n] === B.Wall + 1 || this.visualTileTypes[n] === B.DoorSecret + 1) && this.hasExploredOpenNeighbor(t, o, a) && (this.wallShown[n] = 1);
    }
  }
  hasExploredOpenNeighbor(t, s, e) {
    for (let o = -1; o <= 1; o++)
      for (let a = -1; a <= 1; a++) {
        if (a === 0 && o === 0) continue;
        const n = s + a, r = e + o;
        if (n < 0 || r < 0 || n >= t.width || r >= t.height) continue;
        const l = r * t.width + n, d = this.visualTileTypes[l];
        if (t.tiles[l].explored && d && d !== B.Wall + 1 && d !== B.DoorSecret + 1) return !0;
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
    const e = r0(Pi(s, t, t, !0)), o = {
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
        t.isMaterial ? Ki(t) : t.dispose();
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
  viewKey() {
    const { id: t, x: s, y: e } = this.engine.state.hero, { depth: o, seed: a } = this.engine.getFloor();
    return `${t}|${s},${e}|${o}|${a}`;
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
    const s = this.engine.getFloor();
    s.depth !== this.builtDepth || s.seed !== this.builtFloorSeed || this.syncProps(s, t ? 1 / 0 : h0);
  }
  syncProps(t, s) {
    this.propsLate = !1, this.propDeadline = performance.now() + s, this.rebuildProps(t), (this.propStats.built > 0 || this.propStats.removed > 0) && (this.shadowDirty = !0, this.singlePassDirty = !0);
  }
  placeProp(t, s, e) {
    this.propSeen.add(t);
    const o = this.propMap.get(t);
    if (!o && this.propStats.built > 0 && performance.now() > this.propDeadline && !Rp.has(t.slice(0, t.indexOf(":")))) {
      this.propsLate = !0;
      return;
    }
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
    const s = this.sharedRes(), e = (y) => s[y], o = (y) => s[y], a = () => ({ light: o("coverStoneMat"), dark: o("coverStoneDarkMat") }), n = (y, C, k) => (y.position.set(C, 0, k), y);
    this.propSeen.clear(), this.propStats = { built: 0, kept: 0, removed: 0 };
    let r = !1;
    try {
      const y = this.engine.getDotForecast();
      r = y.gas > 0 && y.lethal;
    } catch {
      r = !1;
    }
    const l = this.engine.state.hero, d = [], c = Rr(t, l), u = (y, C) => y < 0 || C < 0 || y >= t.width || C >= t.height ? -1 : (this.visualTileTypes[C * t.width + y] || 0) - 1;
    for (let y = 0; y < t.height; y++)
      for (let C = 0; C < t.width; C++) {
        const k = y * t.width + C, z = t.tiles[k];
        if (!z.explored) continue;
        if (!z.visible) {
          (this.visualTileTypes[k] === B.Chasm + 1 || this.visualTileTypes[k] === B.CollapsingBridge + 1) && d.push({ x: C, y });
          continue;
        }
        this.propOriginIdx = k;
        const R = `${C},${y}`, j = this.inPool[k] === 1, O = (_) => (j && (_.position.y = ee - 0.05), _);
        if (z.trail && z.type === B.Floor) {
          const _ = z.trail / 12;
          let P = 0, A = 0;
          const F = l.x - C, L = l.y - y;
          if (z.trail >= 11 && Math.abs(F) <= 1 && Math.abs(L) <= 1 && (F !== 0 || L !== 0))
            P = F, A = L;
          else {
            let Y = z.trail;
            for (let J = -1; J <= 1; J++)
              for (let pt = -1; pt <= 1; pt++) {
                if (pt === 0 && J === 0) continue;
                const vt = C + pt, Mt = y + J;
                if (vt < 0 || Mt < 0 || vt >= t.width || Mt >= t.height) continue;
                const ot = t.tiles[Mt * t.width + vt].trail ?? 0;
                ot > Y && (Y = ot, P = pt, A = J);
              }
          }
          const T = P !== 0 || A !== 0 ? Math.atan2(-P, -A) : 0, $ = Math.round(T / Math.PI * 4);
          this.placeProp(`trail:${R}`, `t${Math.ceil(z.trail / 3)}:${$}`, () => {
            const Y = bo(16486972, 0.16 + 0.54 * _, T, (C + y & 1) === 1);
            return Y.position.set(C, 0.03, y), Y;
          });
        }
        if (z.type === B.DoorClosed || z.type === B.DoorOpen || z.type === B.DoorLocked || z.type === B.BossExitLocked)
          this.placeProp(`door:${R}`, `${z.type}:${u(C - 1, y) === B.Wall}`, () => {
            const _ = C > 0 && u(C - 1, y) === B.Wall, P = z.type === B.DoorLocked ? "locked" : z.type === B.BossExitLocked ? "boss" : "wood", { root: A, hinge: F } = gd(P, C * 7 + y * 13, o("doorFrameMat"), t.region);
            A.position.set(C, 0, y), A.rotation.y = _ ? 0 : -Math.PI / 2;
            const L = this.doorSwingAnims.get(R);
            let T = z.type === B.DoorOpen ? 1 : z.ajar ? 0.32 : 0;
            if (L) {
              const $ = Math.min(1, L.age / L.duration), Y = 1 - Math.pow(1 - $, 3);
              T = L.opening ? Y : 1 - Y;
            }
            return F.rotation.y = T * Sa, A.userData.doorKey = R, A.userData.doorHinge = F, A.userData.doorBaseYaw = 0, A;
          });
        else if (z.type === B.Chasm)
          d.push({ x: C, y });
        else if (z.type === B.HighGrass)
          this.placeProp(`grass:${R}`, "g", () => Ll(C, y, {
            blade: e("grassGeo"),
            moss: e("mossGeo"),
            mushroomStem: e("shroomStemGeo"),
            mushroomCap: e("shroomCapGeo"),
            grasses: [o("grassMat"), o("grassMatLight"), o("grassMatOlive")],
            mushroomStemMaterial: o("shroomStemMat"),
            mushroomCapMaterial: o("shroomCapMat")
          }));
        else if (z.type === B.StairsDown || z.type === B.StairsUp) {
          const _ = !!t.perilousStairs && t.perilousStairs.x === C && t.perilousStairs.y === y;
          this.placeProp(`stairs:${R}`, `${z.type}:${_}:${t.region}`, () => {
            const P = an(z.type === B.StairsDown, t.region);
            return P.position.set(C, 0, y), _ && (nn(P), P.add(new h.Mesh(Jl(), Ss()))), P;
          });
        } else if (z.type === B.AlchemyPot)
          this.placeProp(`pot:${R}`, "p", () => {
            const _ = rn();
            return _.position.set(C, 0, y), _;
          });
        else if (z.type === B.Ledge)
          this.placeProp(`ledge:${R}`, "l", () => n(sd(k, a()), C, y));
        else if (z.type === B.Crate) {
          const _ = t.mimicDisguises?.some((P) => P.x === C && P.y === y) ?? !1;
          this.placeProp(`crate:${R}`, `c:${_}`, () => n(Yc(k, _), C, y));
        } else if (z.type === B.Pillar)
          this.placeProp(`pillar:${R}`, j ? "pl~" : "pl", () => O(n(qc(k, a()), C, y)));
        else if (z.type === B.Brazier)
          this.placeProp(`brazier:${R}`, "br", () => {
            const _ = Jc(k), P = [];
            for (const [A, F, L, T] of [["fireGeo", "fireMat", 0.8, 0.55], ["fireCoreGeo", "fireCoreMat", 0.8, 0.7]]) {
              const $ = new h.Mesh(e(A), o(F));
              $.position.y = Zc, $.scale.set(L, T, L), $.userData.base = [L, T], $.userData.ph = k + P.length * 1.7, $.renderOrder = 3, _.add($), P.push($);
            }
            return _.userData.fireLayers = P, n(_, C, y);
          });
        else if (z.type === B.Fungus)
          this.placeProp(`fungus:${R}`, "fg", () => n(rd(k), C, y));
        else if (z.type === B.PuffShroom)
          this.placeProp(`shroom:${R}`, "sh", () => n(hd(k), C, y));
        else if (z.type === B.Mirror)
          this.placeProp(`mirror:${R}`, j ? "mr~" : "mr", () => O(n(ed(a()), C, y)));
        else if (z.type === B.Basin)
          this.placeProp(`basin:${R}`, "p", () => n(od(k, a()), C, y));
        else if (z.type === B.Barricade)
          this.placeProp(`bar:${R}`, "b", () => {
            const _ = ln();
            return _.position.set(C, 0, y), _;
          });
        else if (z.type === B.Bookshelf)
          this.placeProp(`shelf:${R}`, "s", () => {
            const _ = hn();
            return _.position.set(C, 0, y), _;
          });
        else if (z.type === B.IronBars && t.works?.gates?.some((_) => _.wx === C && _.wy === y || _.x === C && _.y === y)) {
          const _ = t.works.gates.find((P) => P.wx === C && P.wy === y);
          if (_) {
            const P = _.down ? "down" : _.winding ? "winding" : "ready";
            this.placeProp(`winch:${R}`, P, () => n(Jh(P), C, y));
          }
        } else if (z.type === B.IronBars)
          this.placeProp(`bars:${R}`, "i", () => {
            const _ = cn();
            return _.position.set(C, 0, y), _;
          });
        else if (z.type === B.Crystal) {
          const _ = !!t.works?.glow?.[k];
          this.placeProp(`crys:${R}`, `${j ? "c~" : "c"}${_}`, () => {
            const P = dn(_);
            return P.position.set(C, 0, y), O(P);
          });
        } else if (z.type === B.Statue && !this.landmarkBody.has(y * t.width + C)) {
          const _ = t.works?.watchers?.find((P) => P.x === C && P.y === y);
          this.placeProp(`statue:${R}`, `${j ? "s~" : "s"}${_ ? `w${!!_.rest}` : ""}`, () => {
            const P = _ ? Qh(_.dx, _.dy, !!_.rest) : u0();
            return P.position.set(C, 0, y), O(P);
          });
        } else if (z.type === B.PylonInactive || z.type === B.PylonActive)
          this.placeProp(`pylon:${R}`, `${z.type}`, () => {
            const _ = un(z.type === B.PylonActive);
            return _.position.set(C, 0, y), z.type === B.PylonActive && (_.userData.bob = C + y), _;
          });
        else if (z.type === B.Floor && t.region === "sewers") {
          const _ = (C * 73856093 ^ y * 19349663) >>> 0, P = C > 0 && u(C - 1, y) === B.Water || C + 1 < t.width && u(C + 1, y) === B.Water || y > 0 && u(C, y - 1) === B.Water || y + 1 < t.height && u(C, y + 1) === B.Water, A = y > 0 && u(C, y - 1) === B.Wall;
          P && _ % 7 === 0 ? this.placeProp(`grate:${R}`, "g", () => {
            const F = new h.Mesh(Xo(), Ss());
            return F.position.set(C, 6e-3, y), F.scale.setScalar(0.84), F;
          }) : A && _ % 11 === 0 && this.placeProp(`shroom:${R}`, "m", () => {
            const F = new h.Mesh(Yo(!1), Si());
            return F.position.set(C + (_ % 5 - 2) * 0.12, 0, y - 0.38), F;
          });
        } else if (z.type === B.TrapRevealed) {
          const _ = z.trap?.kind || "dart";
          this.placeProp(`trap:${R}`, `t:${_}`, () => {
            const P = Qo(_);
            return P.position.set(C, 0, y), P;
          });
        } else if (z.type === B.LeverOff || z.type === B.LeverOn) {
          const _ = t.puzzles?.some((P) => P.kind === "sluice" && P.leverX === C && P.leverY === y) || t.rooms.some((P) => P.kind === "boss" && P.id === z.roomId);
          this.placeProp(`lever:${R}`, `${z.type}:${_}`, () => {
            const P = _ ? pn(z.type === B.LeverOn) : fn(z.type === B.LeverOn);
            return P.position.set(C, 0, y), P;
          });
        } else if (z.type === B.PressurePlate)
          this.placeProp(`plate:${R}`, "p", () => {
            const _ = mn();
            return _.position.set(C, 0, y), _;
          });
        else if (z.type === B.PushBlock)
          this.placeProp(`push:${R}`, "p", () => {
            const _ = gn();
            return _.position.set(C, 0, y), _;
          });
        else if (z.type === B.SealedDoor)
          this.placeProp(`seal:${R}`, `g:${u(C - 1, y) === B.Wall}:${u(C + 1, y) === B.Wall}`, () => {
            const _ = C > 0 && u(C - 1, y) === B.Wall, P = C < t.width - 1 && u(C + 1, y) === B.Wall, A = wn();
            return A.position.set(C, 0, y), A.rotation.y = _ || P ? 0 : Math.PI / 2, A;
          });
        else if (z.type === B.VaultGate) {
          const _ = t.puzzles?.some((A) => A.kind === "sluice" && A.gateX === C && A.gateY === y), P = u(C - 1, y) === B.Wall || u(C + 1, y) === B.Wall;
          this.placeProp(`gate:${R}`, `g:${_}:${P}`, () => {
            const A = yn(_);
            return A.position.set(C, 0, y), A.rotation.y = P ? 0 : Math.PI / 2, A;
          });
        } else z.type === B.CollapsingBridge && (d.push({ x: C, y }), this.placeProp(`plank:${R}`, "p", () => {
          const _ = Mn();
          _.position.set(C, 0, y);
          const P = (A, F) => A >= 0 && F >= 0 && A < t.width && F < t.height && u(A, F) === B.Chasm;
          return (P(C, y - 1) || P(C, y + 1)) && (_.rotation.y = Math.PI / 2), _;
        }));
        if (z.visible && z.bonePile && this.placeProp(`bone:${R}`, `b:${z.bonePile}`, () => {
          const _ = new h.Mesh(jl(), Si());
          return _.position.set(C, 0, y), _.rotation.y = (C * 5 + y * 3) % 6, _;
        }), z.visible && z.fire > 0) {
          this.placeProp(`fire:${R}`, "f", () => {
            const P = new h.Group();
            P.position.set(C, 0, y);
            const A = C * 7.31 + y * 3.17, F = (ot) => {
              const ct = o(ot).clone();
              return ct.userData = { fireClone: !0 }, ct;
            }, L = F("fireBedMat"), T = F("fireGlowMat"), $ = F("emberMat");
            P.userData.fireMats = { bed: L, glow: T, ember: $ }, P.userData.fireLife = ih(z.fire), P.userData.fireKey = `fire:${R}`;
            const Y = new h.Mesh(e("fireBedGeo"), L);
            Y.position.y = 0.012;
            const J = new h.Mesh(e("fireBedGeo"), T);
            J.position.y = 0.016, J.scale.setScalar(1.1), P.userData.fireGlow = J, P.userData.firePhase = A, P.add(Y, J);
            const pt = this.gfxQuality === "low" || ns();
            for (let ot = 0; ot < (pt ? 2 : 5); ot++) {
              const ct = A + ot * 1.26, Pt = new h.Mesh(e("emberGeo"), $);
              Pt.position.set(Math.cos(ct) * (0.12 + ot % 3 * 0.07), 0.02, Math.sin(ct) * (0.12 + ot % 3 * 0.07)), Pt.rotation.set(ct, ct * 2, 0), P.add(Pt);
            }
            const vt = [], Mt = (ot, ct, Pt, yt, St, _t) => {
              const Lt = new h.Mesh(e(ot), o(ct));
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
          _ && oh(_, z.fire), this.scorchTiles.delete(R);
        } else z.visible && this.scorchTiles.has(R) && z.type !== B.Water && !this.propMap.has(`fire:${R}`) && this.placeProp(`scorch:${R}`, "s", () => {
          const _ = new h.Mesh(e("fireBedGeo"), o("scorchMat"));
          return _.position.set(C, 9e-3, y), _.rotation.y = (C * 1.7 + y * 2.3) % Math.PI, _.scale.setScalar(0.85), _;
        });
        if (z.visible && z.toxicGas > 0.5) {
          const _ = Math.min(10, Math.round(z.toxicGas)), P = r && Math.max(Math.abs(C - l.x), Math.abs(y - l.y)) <= 2 && z.toxicGas > 0.8;
          this.placeProp(`gas:${R}`, `${_}:${P}`, () => {
            const A = xn(C * 7 + y, z.toxicGas, P);
            return A.position.set(C, 0, y), A;
          });
        }
        if (z.visible && (z.steam ?? 0) > 0) {
          const _ = z.steam ?? 0;
          this.placeProp(`steam:${R}`, `${_}`, () => {
            const P = bn(C * 11 + y, _);
            return P.position.set(C, 0, y), P;
          });
        }
        if (z.visible && (z.ward ?? 0) > 0) {
          const _ = Math.min(8, z.ward), P = Nu((A, F) => (t.tiles[F * t.width + A]?.ward ?? 0) > 0, C, y);
          this.placeProp(`ward:${R}`, `${_}:${P.join(";")}`, () => {
            const A = $u(_, P);
            return A.position.set(C, 0, y), A;
          });
        }
        if (z.visible && z.type === B.Ice) {
          const _ = (z.ice ?? 0) <= Gr;
          this.placeProp(`ice:${R}`, `${_}`, () => n(Po(k, _), C, y));
        }
        const H = t.works?.gates?.find((_) => _.x === C && _.y === y);
        H && this.placeProp(`dropgate:${R}`, `${!!H.down}`, () => {
          const _ = n(tc(!!H.down), C, y);
          return _.rotation.y = sc(t, C, y) ? 0 : Math.PI / 2, _;
        });
        const K = t.works?.vents?.find((_) => _.x === C && _.y === y);
        K && this.placeProp(`vent:${R}`, `${z.heat ?? 0}:${!!K.iced}`, () => n(ec(z.heat ?? 0, !!K.iced, k), C, y));
        const X = z.visible ? t.seeps?.find((_) => _.x === C && _.y === y) : void 0;
        if (X && this.placeProp(`seep:${R}`, X.state ?? "open", () => {
          const _ = Qo("toxic_vent");
          return X.state === "iced" && _.add(Po(k, !1)), n(_, C, y);
        }), z.visible && (z.oil ?? 0) > 0) {
          const _ = z.oil ?? 0;
          this.placeProp(`oil:${R}`, `${_}`, () => {
            const P = Sn(C * 13 + y, _);
            return P.position.set(C, 0, y), P;
          });
        }
        const D = t.flares?.find((_) => _.x === C && _.y === y && _.turns > 0);
        z.visible && D && this.placeProp(`flare:${R}`, D.candle ? `candle${D.turns <= 8 ? ":low" : ""}` : `${D.turns}`, () => {
          const _ = D.candle ? vn(D.turns <= 8) : Pn(C * 17 + y, D.turns);
          return _.position.set(C, 0, y), _;
        });
        const m = c.find((_) => _.x === C && _.y === y);
        m && this.placeProp(`gloam:${R}`, m.kind, () => {
          const _ = kn(m.kind);
          return _.position.set(C, 0.03, y), _;
        });
        const G = t.signs?.find((_) => _.x === C && _.y === y);
        if (G) {
          const _ = Fr(G.id)?.by ?? "flame";
          this.placeProp(`sign:${R}`, `${_}:${!!G.read}`, () => {
            const P = eu(_, !!G.read, C * 7919 + y * 104729);
            return P.position.set(C, 0.026, y), P;
          });
        }
        if (z.type === B.DoorSecret) {
          const _ = [
            { dx: 1, dz: 0 },
            { dx: -1, dz: 0 },
            { dx: 0, dz: 1 },
            { dx: 0, dz: -1 }
          ];
          for (const P of _) {
            const A = C + P.dx, F = y + P.dz;
            if (A < 0 || F < 0 || A >= t.width || F >= t.height) continue;
            const L = t.tiles[F * t.width + A], T = u(A, F);
            if (!(!L || !L.explored || T < 0 || T === B.Wall || T === B.Void || T === B.DoorSecret)) {
              this.placeProp(`crack:${R}`, `${P.dx},${P.dz}`, () => {
                const $ = new h.Mesh(Zl((C + y) % 3), o("crackMat"));
                return $.rotation.y = Math.atan2(P.dx, P.dz), $.position.set(C + P.dx * 0.512, 0.52, y + P.dz * 0.512), $;
              }), L.visible && this.placeProp(`draft:${R}`, `${P.dx},${P.dz}`, () => {
                const $ = o("draftMat").clone();
                $.userData.shared = !1;
                const Y = new h.Mesh(e("draftGeo"), $);
                return Y.position.set(C + P.dx * 0.54, 0.42, y + P.dz * 0.54), Y.userData.secretDraft = {
                  bx: C + P.dx * 0.52,
                  bz: y + P.dz * 0.52,
                  dx: P.dx,
                  dz: P.dz,
                  phase: (C * 1.7 + y * 2.3) % 6.28
                }, Y;
              });
              break;
            }
          }
        }
      }
    if (this.propOriginIdx = -1, d.length) {
      const y = d.map(({ x: k, y: z }) => `${k},${z}`).join(";");
      this.placeProp("rim:batch", y, () => sh(d, e("rimGeo"), o("rimMat")));
      const C = ql(d, (k, z) => {
        const R = u(k, z);
        return R < 0 || R === B.Void ? null : R === B.Chasm || R === B.CollapsingBridge;
      });
      this.placeProp("rimedge:batch", C.map((k) => `${k.x},${k.y},${k.dx},${k.dy}`).join(";"), () => Ql(C));
    }
    for (const y of t.chests)
      !t.tiles[y.y * t.width + y.x]?.visible || y.opened && y.isMimic || (this.propOriginIdx = y.y * t.width + y.x, this.placeProp(`chest:${y.id}`, `${y.x},${y.y}:${y.opened}:${!!y.isMimic}:${!!y.cursed}`, () => {
        const k = In(y.opened, !!y.isMimic), z = `${y.x},${y.y}`;
        k.userData.chestTile = z;
        const R = this.chestOpenAnims.get(z);
        if (R && y.opened && (k.userData.chestLid.rotation.x = ko(R.age * R.speed)), y.cursed && !y.opened) {
          const j = new h.Mesh(
            new h.RingGeometry(0.36, 0.44, 6),
            new h.MeshBasicMaterial({ color: 9133302, side: h.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: 0.55, depthWrite: !1 })
          );
          j.rotation.x = -Math.PI / 2, j.position.y = 0.025, k.add(j);
        }
        return k.position.set(y.x, 0, y.y), k;
      }));
    for (const y of t.shrines ?? [])
      t.tiles[y.y * t.width + y.x]?.visible && (this.propOriginIdx = y.y * t.width + y.x, this.placeProp(`shrine:${y.x},${y.y}`, `${y.kind}:${y.used}:${!!y.isMimic}`, () => {
        const k = Cn(y.kind, y.used);
        if (!y.used && y.isMimic) {
          const z = new h.Mesh(
            new h.RingGeometry(0.32, 0.42, 24),
            new h.MeshBasicMaterial({ color: 15680580, side: h.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: 0.45, depthWrite: !1 })
          );
          z.rotation.x = -Math.PI / 2, z.position.y = 0.025, k.add(z);
        }
        return k.position.set(y.x, 0, y.y), k;
      }));
    for (const y of t.stations ?? []) {
      const C = y.y * t.width + y.x;
      t.tiles[C]?.explored && (this.propOriginIdx = C, this.placeProp(`station:${y.id}`, `${y.kind}:${y.used}`, () => n(Hd(y.kind, y.used), y.x, y.y)));
    }
    for (const y of t.campfires ?? []) {
      const C = y.y * t.width + y.x;
      !t.tiles[C]?.explored || t.strange?.x === y.x && t.strange.y === y.y || (this.propOriginIdx = C, this.placeProp(`campfire:${y.id}`, "", () => n(jd(), y.x, y.y)), t.tiles[C].visible && (this.placeProp(`campflame:${y.id}`, "", () => n(Xd(y.x * 1.7 + y.y), y.x, y.y)), y.npc && !y.npc.traded && this.placeProp(`camper:${y.id}`, y.npc.name, () => {
        const k = ji(y.npc.name);
        return k.position.set(y.x + 0.34, 0, y.y - 0.3), k.userData.phase = y.x + y.y, k;
      })));
    }
    for (const y of t.weakWalls ?? []) {
      if (y.breached || !y.seen) continue;
      const C = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([k, z]) => {
        const R = t.tiles[(y.y + z) * t.width + y.x + k];
        return R?.explored && y0(R.type);
      });
      C.length && (this.propOriginIdx = (y.y + C[0][1]) * t.width + y.x + C[0][0], this.placeProp(`weakwall:${y.x},${y.y}`, C.join(";"), () => n(Yd(C.map(([k, z]) => ({ dx: k, dz: z }))), y.x, y.y)));
    }
    for (const y of t.barrels ?? [])
      !y.intact || !t.tiles[y.y * t.width + y.x]?.visible || (this.propOriginIdx = y.y * t.width + y.x, this.placeProp(`barrel:${y.x},${y.y}`, `${y.kind}`, () => {
        const k = d0(y.kind);
        return k.position.set(y.x, 0, y.y), k;
      }));
    for (const y of t.groundItems) {
      if (!t.tiles[y.y * t.width + y.x]?.visible) continue;
      this.propOriginIdx = y.y * t.width + y.x;
      const k = this.engine.getItemDisplayColor(y.item);
      this.placeProp(`item:${y.item.id}`, `${y.x},${y.y}:${k}:${y.item.templateId}:${y.item.quantity}`, () => {
        const z = Io(y.item, k);
        return z.position.set(y.x, 0, y.y), z.userData.bob = y.x * 2 + y.y, z;
      });
    }
    const f = /* @__PURE__ */ new Map();
    for (const y of t.shopItems) f.set(y.y * t.width + y.x, y);
    const g = t.merchant ? new Set(t.merchant.slots.map((y) => y.y * t.width + y.x)) : null;
    for (const y of t.rooms) {
      if (y.kind !== "shop" || t.merchant?.closed) continue;
      const C = [];
      let k = !1;
      for (let j = y.y + 1; j < y.y + y.h - 1; j++)
        for (let O = y.x + 1; O < y.x + y.w - 1; O++) {
          const H = j * t.width + O;
          t.tiles[H]?.explored && this.visualTileTypes[H] !== 0 && (k = !0), t.tiles[H]?.type === B.Floor && (g ? g.has(H) : f.has(H)) && C.push(H);
        }
      if (!k) continue;
      this.propOriginIdx = -1, this.placeProp(`shop:rug:${y.id}`, `${y.x},${y.y},${y.w},${y.h}`, () => {
        const j = Ed(Math.max(1, y.w - 2.4), Math.max(1, y.h - 2.4));
        return j.position.set(y.x + (y.w - 1) / 2, 0, y.y + (y.h - 1) / 2), j;
      }), C.forEach((j, O) => {
        const H = j % t.width, K = Math.floor(j / t.width), X = f.get(j);
        t.tiles[j]?.visible && (this.propOriginIdx = j, this.placeProp(`shop:stall:${j}`, X ? `${X.price}:${X.originalPrice ?? ""}:${X.showpiece ?? ""}` : "sold", () => {
          const D = Ld(X?.price, X?.isDeal ? X.originalPrice : void 0, O, X?.showpiece);
          return D.position.set(H, 0, K), D;
        }));
      });
      const z = Lr(t, y), R = z ? z.y * t.width + z.x : -1;
      if (R >= 0 && t.tiles[R]?.visible) {
        this.propOriginIdx = R;
        const j = R % t.width, O = Math.floor(R / t.width), H = t.merchant?.kind;
        this.placeProp(`shop:merchant:${y.id}`, `${j},${O},${H ?? ""}`, () => {
          const K = Gd(H);
          return K.position.set(j + 0.22, 0, O + 0.22), K.userData.phase = j * 1.3 + O, K;
        });
      }
    }
    for (const y of t.shopItems) {
      if (!t.tiles[y.y * t.width + y.x]?.visible) continue;
      this.propOriginIdx = y.y * t.width + y.x;
      const k = this.engine.getItemDisplayColor(y.item);
      this.placeProp(`shop:${y.item.id}`, `${y.x},${y.y}:${k}`, () => {
        const z = Io(y.item, k);
        return z.position.set(y.x - 0.06, ie + 0.04, y.y - 0.06), z.scale.setScalar(0.85), z.userData.bob = y.x + y.y, z.userData.bobBase = ie + 0.04, z.userData.bobAmp = 0.03, z;
      });
    }
    if (t.questNpc && !t.questNpc.rewardClaimed) {
      const y = t.questNpc;
      t.tiles[y.y * t.width + y.x]?.visible && (this.propOriginIdx = y.y * t.width + y.x, this.placeProp("npc", `${y.x},${y.y}:${y.npcName}`, () => {
        const k = _d(y.npcName);
        return k.position.set(y.x, 0, y.y), k.userData.phase = y.x * 1.3 + y.y, k;
      }));
    }
    for (const y of t.sconces ?? [])
      t.tiles[y.fy * t.width + y.fx]?.visible && (this.propOriginIdx = y.fy * t.width + y.fx, this.placeProp(`sconce:${y.id}`, `${y.lit}`, () => {
        const k = Tn(y.lit, y.fx - y.x, y.fy - y.y);
        return k.position.set(y.x, 0, y.y), k;
      }));
    const p = t.inscription;
    p?.seen && (this.propOriginIdx = p.fy * t.width + p.fx, this.placeProp("inscription", `${p.entry}:${!!p.read}:${p.x},${p.y}`, () => {
      const y = _n(Br(p), !!p.read, p.fx - p.x, p.fy - p.y);
      return y.position.set(p.x, 0, p.y), y;
    }));
    const w = t.wayside;
    w && (t.tiles[w.fy * t.width + w.fx]?.visible || t.tiles[w.y * t.width + w.x]?.visible) && (this.propOriginIdx = w.fy * t.width + w.fx, this.placeProp(`wayside:${w.id}`, `${w.kind}:${!!w.used}`, () => {
      const y = zn(w.kind, !!w.used, w.fx - w.x, w.fy - w.y);
      return y.position.set(w.x, 0, w.y), y;
    }));
    const x = t.strange;
    x && t.tiles[x.y * t.width + x.x]?.explored && (this.propOriginIdx = x.y * t.width + x.x, this.placeProp(`strange:${x.id}`, `${!!x.done}`, () => {
      const y = Qd(x.id, !!x.done);
      return y.position.set(x.x, 0, x.y), y;
    }));
    const v = t.legacy;
    v && t.tiles[v.y * t.width + v.x]?.explored && (this.propOriginIdx = v.y * t.width + v.x, this.placeProp(`legacy:${v.who.id}`, "", () => {
      const y = ou(Er(v.who.id));
      return y.position.set(v.x, 0, v.y), y;
    }));
    for (const y of t.ways ?? [])
      !y.seen || y.open || !t.tiles[y.fy * t.width + y.fx]?.explored || (this.propOriginIdx = y.fy * t.width + y.fx, this.placeProp(`way:${y.id}`, `${y.worked ?? 0}`, () => {
        const C = Kd(y.id, (y.worked ?? 0) > 0, y.fx - y.x, y.fy - y.y);
        return C.position.set(y.x, 0, y.y), C;
      }));
    const M = t.meeting;
    M && !(M.done && Or(M.id)?.leaves) && t.tiles[M.y * t.width + M.x]?.explored && (this.propOriginIdx = M.y * t.width + M.x, this.placeProp(`meeting:${M.id}`, `${!!M.done}`, () => {
      const y = qd(M.id, !!M.done);
      return y.position.set(M.x, 0, M.y), y;
    }));
    const I = t.veiled;
    if (I?.seen && t.tiles[I.fy * t.width + I.fx]?.visible) {
      const y = Wr(this.engine.state.hero);
      this.propOriginIdx = I.fy * t.width + I.fx, this.placeProp(`veiled:${I.kind}`, `${!!I.used}:${y}`, () => {
        const C = Zd(I.kind, !!I.used, y, I.fx - I.x, I.fy - I.y);
        return C.position.set(I.x, 0, I.y), C;
      });
    }
    for (const y of t.power?.sockets ?? []) {
      if (!t.tiles[y.fy * t.width + y.fx]?.visible) continue;
      this.propOriginIdx = y.fy * t.width + y.fx;
      const C = Vr[y.kind].cost, k = t.power.left >= C;
      this.placeProp(`socket:${y.kind}`, `${!!y.on}:${k}`, () => {
        const z = jc(y.kind, C, !!y.on, k, y.fx - y.x, y.fy - y.y);
        return z.position.set(y.x, 0, y.y), z;
      });
    }
    if (t.breathing) {
      const y = $r(t.breathing);
      for (const [C, k, z, R, j] of [
        ["now", y.now, "aoe", 11006928, 0.55],
        ["next", y.next, "hover", 16639626, y.inTurns <= 1 ? 0.95 : 0.6]
      ])
        t.tiles[k.y * t.width + k.x]?.visible && (this.propOriginIdx = k.y * t.width + k.x, this.placeProp(`breath:${C}`, `${k.x},${k.y}:${j}`, () => {
          const O = le(z, R, 2.9, j);
          return O.rotation.x = -Math.PI / 2, O.position.set(k.x, 0.05, k.y), O;
        }));
    }
    const E = t.explorer;
    E && E.state === "waiting" && t.tiles[E.y * t.width + E.x]?.visible && (this.propOriginIdx = E.y * t.width + E.x, this.placeProp("explorer", `${E.x},${E.y}`, () => {
      const y = Dd();
      return y.position.set(E.x, 0.02, E.y), y;
    }));
    const W = t.questNpc;
    if (W && W.prisonerX !== void 0 && W.prisonerY !== void 0 && !W.prisonerFreed) {
      const y = W.prisonerX, C = W.prisonerY;
      t.tiles[C * t.width + y]?.visible && (this.propOriginIdx = C * t.width + y, this.placeProp("prisoner", `${y},${C}`, () => {
        const k = zd();
        return k.position.set(y, 0.02, C), k;
      }));
    }
    for (const [y, C] of this.propMap) {
      if (this.propSeen.has(y)) continue;
      const k = t.tiles[C.idx];
      if (!(y.startsWith("fire:") || y.startsWith("gas:") || y.startsWith("draft:")) && k?.explored && !k.visible) continue;
      const R = C.obj.userData.fireLife;
      if (R && k?.visible && R.outAge < lh) {
        ah(R), this.propSeen.add(y);
        continue;
      }
      this.propsGroup.remove(C.obj), kt(C.obj), this.propMap.delete(y), this.propStats.removed++;
    }
  }
  /** An additive pool of light lying on the floor (a spell's glow, the level-up's warmth); caller owns it. */
  floorGlow(t, s, e, o, a) {
    const n = he("glow", e, o, a), r = n.material;
    return r.blending = h.AdditiveBlending, r.depthWrite = !1, n.rotation.x = -Math.PI / 2, n.position.set(t, 0.035, s), n.renderOrder = 3, this.fxGroup.add(n), n;
  }
  /** A turning rune circle on the floor that spreads and fades (level-up). */
  spawnRune(t, s, e, o, a, n, r, l) {
    const d = he("rune", e, o, 0), c = d.material;
    c.blending = h.AdditiveBlending, d.rotation.x = -Math.PI / 2, d.position.set(t, 0.05, s), d.renderOrder = 4, this.fxGroup.add(d), this.transientFx.push({ mesh: d, age: 0, life: a, kind: "rune", spin: n, grow: r, peak: l });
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
    return !r?.visible || r.type !== B.Water ? null : I0[ui[this.waterPresets[n]] ?? "sewer"];
  }
  /** One footfall in water: a ring that leans the way the body moves, and droplets kicked ahead of it. */
  wadeFx(t, s, e, o, a, n) {
    const r = this.onWater(s, e);
    if (!r) return;
    const l = t.root.userData.gait === "hover", d = Ds(t.kind ?? ""), c = Math.max(0.6, Math.min(2, t.baseScale)) * (d === "stone" || d === "metal" ? 1.4 : 1), u = c >= 1.3, f = Math.hypot(o, a) || 1, g = t.root.userData.waterFoot = (t.root.userData.waterFoot ?? 1) * -1;
    this.waterRings.add(s - a / f * 0.09 * g, e + o / f * 0.09 * g, (l ? 0.12 : 0.34 * c) * (n ? 1.5 : 1), o, a), !(l || this.particleQuality === "low") && (it(this.pool, "water", { x: s, y: ee, z: e, dx: o / f * 0.7, dz: a / f * 0.7, color: r.splash, intensity: (n ? 0.8 : 0.4) * c, scale: 0.5 + 0.12 * c }), u && t !== this.heroVisual && this.splashCue(s, e, n ? 0.7 : 0.45));
  }
  /** Something struck or fell into water: a ring and a splash by its weight. Several cues for one blow count once. */
  waterImpact(t, s, e, o = 0, a = 0) {
    const n = this.onWater(t, s);
    if (!n || this.reduceMotion) return;
    const r = this.lastSplash;
    if (this.elapsed - r.at < 0.12 && Math.hypot(r.x - t, r.z - s) < 0.6) return;
    this.lastSplash = { x: t, z: s, at: this.elapsed }, this.waterRings.add(t, s, e, o, a);
    const l = Math.hypot(o, a) || 1;
    this.combatParticles && it(this.pool, "water", { x: t, y: ee, z: s, dx: o / l * 0.5, dz: a / l * 0.5, color: n.splash, intensity: (0.5 + e) * this.combatParticleIntensity * (this.particleQuality === "low" ? 0.5 : 1), scale: 0.6 + e * 0.5 }), this.splashCue(t, s, Math.min(1, e));
  }
  splashCue(t, s, e) {
    const o = this.heroVisual.root.position, a = 1 - Math.hypot(t - o.x, s - o.z) / 10;
    a > 0 && this.callbacks.onAmbientCue?.("splash", this.panOf(t, s), e * a);
  }
  ripple(t, s, e, o = 0.012) {
    if (!ms(this.engine.getFloor(), t, s, 0.03)) return;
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
      const c = 0.03 + (1 - (1 - l) * (1 - l)) * a.max;
      if (!ms(s, a.mesh.position.x, a.mesh.position.z, c)) {
        a.mesh.visible = !1;
        continue;
      }
      a.mesh.scale.setScalar(c), a.mesh.material.opacity = 0.42 * (1 - l) * (1 - l);
    }
    if (this.ambientTimer -= t, this.ambientTimer <= 0 && this.callbacks.onAmbientField) {
      this.ambientTimer = 0.4;
      let a = 1 / 0, n = e.x, r = e.z;
      for (const v of this.torchLights) {
        if (!v.flame.visible) continue;
        const M = Math.hypot(v.x - e.x, v.y - e.z);
        M < a && (a = M, n = v.x, r = v.y);
      }
      for (const v of this.themeGlows) {
        if (v.flick < 0.9 || v.size < 1 || !s.tiles[v.idx]?.visible) continue;
        const M = Math.hypot(v.x - e.x, v.z - e.z);
        M < a && (a = M, n = v.x, r = v.z);
      }
      let l = 0;
      for (const v of this.waterCoords)
        Math.abs(v.x - e.x) > 5 || Math.abs(v.y - e.z) > 5 || s.tiles[v.idx].visible && l++;
      const d = Math.round(e.x), c = Math.round(e.z), u = s.tiles[c * s.width + d], f = u && u.roomId >= 0 ? s.rooms.find((v) => v.id === u.roomId) : void 0, g = s.landmark;
      let p, w = 0, x = 0;
      if (g?.found) {
        const v = g.x + (g.w - 1) / 2, M = g.y + (g.h - 1) / 2, I = Math.hypot(v - e.x, M - e.z);
        I < 10 && (p = Nr(g.id)?.sound, w = Math.max(0, 1 - I / 10), x = this.panOf(v, M));
      }
      this.callbacks.onAmbientField({
        landmark: p,
        landmarkNear: w,
        landmarkPan: x,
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
      if ((r >= 0 && l >= 0 && r < s.width && l < s.height ? s.tiles[l * s.width + r] : void 0)?.visible) {
        const u = this.onWater(n.x, n.z);
        u ? this.waterRings.add(n.x, n.z, 0.2) : this.ripple(n.x, n.z, 0.22), it(this.pool, "water", { x: n.x, y: u ? ee : 0, z: n.z, color: u?.splash, intensity: 0.25, scale: 0.45 });
      }
      const c = Math.hypot(n.x - e.x, n.z - e.z);
      c < 9 && this.callbacks.onAmbientCue?.("drip", this.panOf(n.x, n.z), 1 - c / 9);
    }
    if (!this.atmosphereEnabled || this.particleQuality === "low" || this.reduceMotion) return;
    const o = Oc(this.particleQuality, ns());
    if (this.moteSpawnAccum += t, this.moteSpawnAccum >= 0.35) {
      this.moteSpawnAccum = 0;
      const a = Math.round(e.x), n = Math.round(e.z), r = a >= 0 && n >= 0 && a < s.width && n < s.height ? s.tiles[n * s.width + a] : void 0, l = r && r.roomId >= 0 ? this.roomThemes.get(r.roomId) : void 0;
      if (this.builtRegion === "halls" && o.ashEmbers > 0) {
        const d = Math.max(1, Math.round(o.ashEmbers / 14));
        for (let c = 0; c < d; c++) {
          const u = e.x + (Math.random() - 0.5) * 9, f = e.z + (Math.random() - 0.5) * 9, g = Math.round(u), p = Math.round(f), w = g >= 0 && p >= 0 && g < s.width && p < s.height ? s.tiles[p * s.width + g] : void 0;
          if (!w?.visible || w.type === B.Wall || w.type === B.Chasm) continue;
          const x = c % 2 === 0;
          this.pool.emit(u, 0.12 + Math.random() * 0.4, f, (Math.random() - 0.5) * 0.18, 0.45 + Math.random() * 0.4, (Math.random() - 0.5) * 0.18, x ? 7893356 : 16347926, x ? 0.045 : 0.036, 1.8 + Math.random() * 0.8, -0.18, { shape: "soft", turbulence: 0.22, opacity: x ? 0.42 : 0.72 });
        }
      } else if (o.dustMotes > 0 && (l === "collapsed" || l === "shrine" || this.builtRegion === "prison" || this.builtRegion === "metropolis")) {
        const d = Math.max(1, Math.round(o.dustMotes / 12));
        for (let c = 0; c < d; c++) {
          const u = e.x + (Math.random() - 0.5) * 7.5, f = e.z + (Math.random() - 0.5) * 7.5, g = Math.round(u), p = Math.round(f), w = g >= 0 && p >= 0 && g < s.width && p < s.height ? s.tiles[p * s.width + g] : void 0;
          !w?.visible || w.type === B.Wall || w.type === B.Chasm || this.pool.emit(u, 0.45 + Math.random() * 1.15, f, (Math.random() - 0.5) * 0.06, 0.04 + Math.random() * 0.06, (Math.random() - 0.5) * 0.06, 16708551, 0.032, 2.4 + Math.random() * 1, 0, { shape: "soft", turbulence: 0.15, opacity: 0.3 });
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
        const r = n.x + (Math.random() - 0.5) * 0.7, l = n.y + (Math.random() - 0.5) * 0.7, d = this.onWater(r, l);
        if (!d) continue;
        const c = Math.random();
        if (c < d.drips * 0.65) {
          const u = 1.7 + Math.random() * 0.4, f = Math.sqrt(2 * (u - ee) / 9);
          this.pool.emit(r, u, l, 0, 0, 0, d.splash, 0.03, f + 0.02, 9), this.pendingDrips.push({ x: r, z: l, at: this.elapsed + f });
        } else if (c > 1 - d.bubbles * 0.65) {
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
    const s = this.engine.getFloor(), e = this.engine.state.hero, o = Dn(e);
    this.heroCloak && (o.hasCloak = !0);
    const a = e.equipment, n = `${e.heroClass}|${a.weapon?.templateId ?? ""}:${e.equipment.weapon?.level ?? 0}:${e.equipment.weapon?.enchant ?? ""}|${a.armor?.templateId ?? ""}:${e.equipment.armor?.tier ?? 1}:${e.equipment.armor?.level ?? 0}|${o.hasShield ? 1 : 0}:${o.hasHelm ? 1 : 0}:${o.hasCloak ? 1 : 0}:${o.hasLantern ? 1 : 0}:${o.lanternLit ? 1 : 0}|${this.heroCloak ?? ""}|${xo(a)}`;
    if (n !== this.heroEquipSig) {
      this.heroEquipSig = n;
      const c = this.heroVisual.root.position.clone(), u = this.heroVisual.body.rotation.y;
      if (this.actorsGroup.remove(this.heroVisual.root), kt(this.heroVisual.root), this.heroVisual = as(e.heroClass, a, 3718648, o), this.heroCloak) {
        const f = this.heroCloak;
        this.heroVisual.root.traverse((g) => {
          (g.name === "heroCape" || g.name === "equippedCloak") && g.material.color.set(f);
        });
      }
      this.heroVisual.root.position.copy(c), this.heroVisual.body.rotation.y = u, this.actorsGroup.add(this.heroVisual.root);
    }
    let r = this.actorPositions.get(e.id);
    if (!r || t ? (r = { curX: e.x, curZ: e.y, targetX: e.x, targetZ: e.y }, this.actorPositions.set(e.id, r), this.heroVisual.root.position.set(e.x, 0, e.y)) : (r.targetX = e.x, r.targetZ = e.y), _i(this.heroVisual.root, e.statuses), this.heroVisual.statusRing) {
      const c = this.getPrimaryStatusColor(e.statuses);
      this.heroVisual.statusRing.visible = c !== null, c !== null && this.heroVisual.statusRing.material.color.setHex(c);
    }
    this.knownDepth !== s.depth && (this.knownFoes = new Set(s.enemies.map((c) => c.id))), this.knownDepth = s.depth;
    const l = /* @__PURE__ */ new Set(), d = [...this.unseenFoes.keys()];
    this.unseenFoes.clear();
    for (const c of s.enemies) {
      if (c.hp <= 0) continue;
      l.add(c.id);
      const u = s.tiles[c.y * s.width + c.x];
      let f = this.actorPositions.get(c.id), g = !1;
      f || (this.actorPositions.set(c.id, f = { curX: c.x, curZ: c.y, targetX: c.x, targetZ: c.y }), g = !this.knownFoes.has(c.id) && ft(s, c.x, c.y), this.knownFoes.add(c.id));
      let p = this.enemyVisuals.get(c.id);
      if ((t || !p && !u?.visible) && (f.curX = c.x, f.curZ = c.y), f.targetX = c.x, f.targetZ = c.y, p)
        t && p.root.position.set(c.x, 0, c.y);
      else {
        if (!u?.visible) {
          this.unseenFoes.set(c.id, c);
          continue;
        }
        p = this.addEnemyVisual(c), g && (p.rise = 0, this.jumpFx(c.x, c.y, !0));
      }
      if (p.root.visible = !!u?.visible, p.wardenAura && (p.wardenAura.visible = !c.isAlly), p.root.userData.facing = c.facingX !== void 0 || c.facingY !== void 0 ? { x: c.facingX ?? 0, y: c.facingY ?? 0 } : null, p.hpBarBg && p.hpBarFill) {
        const x = Math.max(0.01, c.hp / c.maxHp), v = An(c);
        p.hpBarBg.visible = v.visible, p.hpBarFill.material.color.setHex(v.color), p.hpBarFill.scale.x = x, p.hpBarFill.position.x = -(1 - x) * 0.29;
      }
      if (c.isBoss && p.stageWard && p.stageShards) {
        const x = c.bossPhase ?? 1;
        p.baseScale = c.scale * (1 + (x - 1) * 0.07), p.stageWard.visible = !!c.stageWard, p.stageShards.children.forEach((v, M) => v.visible = M < (x - 1) * 2);
      }
      if (c.isBoss && p.aspect && this.bossMood.set(c.id, Ur(s, c).map((x) => x.id)), p.telegraphRing && (p.telegraphRing.visible = c.pumpedUp > 0, p.telegraphRing.material.color.setHex(c.pumpedUp >= 2 ? 15680580 : 3800852)), _i(p.root, c.statuses), p.root.userData.mood = Rn(c), p.statusRing) {
        const x = this.getPrimaryStatusColor(c.statuses);
        p.statusRing.visible = x !== null, x !== null && p.statusRing.material.color.setHex(x);
      }
      p.sleepSprite && (p.sleepSprite.visible = c.aiState === "sleeping");
      const w = u?.visible && this.engine.state.status === "playing" ? Hr(c, s, this.engine.state.hero).kind : null;
      if (p.ready = w ? Gn(w) : 0, p.aims = w === "ranged" || w === "pull", p.intentSprite) {
        const x = this.intentPips && w ? Gp(w) : null;
        if (p.intentSprite.visible = x !== null, x) {
          const v = p.intentSprite.material, M = Co(x);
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
    const s = Fn(t), e = this.actorPositions.get(t.id);
    return s.root.position.set(e?.curX ?? t.x, 0, e?.curZ ?? t.y), this.actorsGroup.add(s.root), this.enemyVisuals.set(t.id, s), this.unseenFoes.delete(t.id), s;
  }
  /** A creature's model; made now if it had none, for one that is about to come into sight. */
  expectEnemy(t) {
    const s = this.unseenFoes.get(t);
    if (!s) return this.enemyVisuals.get(t);
    const e = this.addEnemyVisual(s);
    return e.root.visible = !1, e;
  }
  /**
   * Sculpt the nearest kind of creature this floor still hides, if any. On arrival only those in sight are made: all of
   * a floor's creatures at once took a third of a second.
   */
  sculptAhead() {
    const t = this.engine.state.hero;
    let s, e = 1 / 0;
    for (const o of this.unseenFoes.values()) {
      const a = Math.max(Math.abs(o.x - t.x), Math.abs(o.y - t.y));
      a < e && !Ln(o) && (e = a, s = o);
    }
    return s && Bn(s), !!s;
  }
  /** Get something ready for later, if nothing has happened for a moment and nothing is waiting to be shown. */
  prepareAhead(t) {
    t - this.lastEventAt < 200 || t - this.lastPreparedAt < 90 || this.propsLate || this.contextLost || (!this.sculptAhead() && !this.callbacks.onQuiet?.() && !this.shaderWarmup.done && this.shaderWarmup.step(this.scene, this.viewCam, this.postEnabled ? this.composerTarget : null), this.lastPreparedAt = performance.now());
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
    const e = t.enemies.find((f) => f.isBoss && f.hp > 0 && f.windup?.turns);
    if (!e) return;
    const o = s.filter((f) => f.sourceEnemyId === e.id), a = new Set(o.map((f) => f.y * t.width + f.x)), n = [];
    for (const f of o)
      for (const [g, p] of [[1, 0], [-1, 0], [0, 1], [0, -1]])
        a.has((f.y + p) * t.width + f.x + g) || n.push({ x: f.x + g * 0.48, z: f.y + p * 0.48, across: p !== 0 });
    if (!n.length) return;
    const r = o.some((f) => f.severity === "critical"), l = e.windup?.pose === "command", d = new h.InstancedMesh(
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
    const t = this.engine.state.status === "playing", s = this.engine.getFloor();
    this.addWardTethers(s);
    const e = t ? jr(s, this.engine.state.hero) : [];
    if (this.fadeBrokenMarks(s, e), this.warnHero(e.find((o) => o.kind === "aoe" && o.x === this.engine.state.hero.x && o.y === this.engine.state.hero.y)?.severity ?? null), e.length !== 0) {
      this.outlineGuardianMarks(s, e);
      for (const o of e) {
        const a = this.enemyVisuals.get(o.sourceEnemyId);
        a && (o.severity === "critical" ? a.windupKind = "critical" : o.kind === "aoe" && a.windupKind !== "critical" ? a.windupKind = "aoe" : o.kind === "ranged" && a.windupKind === "none" ? a.windupKind = "ranged" : o.kind === "melee" && a.windupKind === "none" && (a.windupKind = "melee"));
        const n = o.kind === "aoe" ? o.severity === "critical" ? 14239534 : 12607791 : o.kind === "ranged" ? 12945978 : 11879727, r = o.severity === "critical" ? 0.92 : o.kind === "aoe" ? 0.78 : 0.68, l = o.kind === "ranged" ? "hazard_rune" : "hazard_cracked", d = le(l, n, o.kind === "ranged" ? 0.86 : 0.94, r);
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
    const s = t === "critical";
    if (s && !this.heroWarning && (this.heroWarning = new h.Sprite(new h.SpriteMaterial({ map: Co("charge"), transparent: !0, depthTest: !1, toneMapped: !1 })), this.heroWarning.scale.set(0.46, 0.46, 1), this.heroWarning.renderOrder = 12), this.heroWarning && (this.heroWarning.visible = s, s && this.heroWarning.parent !== this.heroVisual.root && this.heroVisual.root.add(this.heroWarning), this.heroWarning.position.set(0, 1.42, 0)), !t) return;
    const e = this.engine.state.hero, o = s ? 0.62 : 0.3, a = new h.Mesh(new h.PlaneGeometry(0.96, 0.96), new h.MeshBasicMaterial({ color: 16726815, transparent: !0, opacity: o, depthWrite: !1, toneMapped: !1 }));
    a.renderOrder = 2, a.rotation.x = -Math.PI / 2, a.position.set(e.x, 0.034, e.y), this.telegraphGroup.add(a), this.telegraphMeshes.push({ mesh: a, baseOpacity: o, speed: s ? 4.2 : 2.2, phase: (e.x * 0.7 + e.y * 0.9) % 6.28 });
  }
  /** #2726: the pot rises a step with each ingredient, then flares once in the colour of what came out and settles. */
  animateBrews(t) {
    for (let s = this.brews.length - 1; s >= 0; s--) {
      const e = this.brews[s], o = e.age;
      e.age += t * this.animSpeed;
      const a = this.engine.getFloor(), n = this.propMap.get(`pot:${e.y * a.width + e.x}`)?.obj.getObjectByName("potLiquid"), r = 0.16 * e.parts, l = e.age >= r + 0.9;
      if (n) {
        const d = Math.min(e.parts, Math.floor(e.age / 0.16) + 1), c = Math.max(0, Math.min(1, (e.age - r - 0.35) / 0.5));
        n.position.y = l || this.reduceMotion ? 0 : d / e.parts * 0.05 * (1 - c);
        const u = n.children[0].material, f = l ? 0 : Math.max(0, Math.min(1, (e.age - r) / 0.12)) * (1 - c);
        u.color.setHex(To.color).lerp(new h.Color(e.color), f), u.emissive.setHex(To.emissive).lerp(new h.Color(e.color), f * 0.8);
      }
      if (o < r && e.age >= r && a.tiles[e.y * a.width + e.x]?.visible) {
        if (this.combatParticles) for (let d = 0; d < 9; d++) this.pool.emit(e.x + (Math.random() - 0.5) * 0.3, 0.55, e.y + (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.5, 0.9 + Math.random() * 0.6, (Math.random() - 0.5) * 0.5, e.color, 0.05, 0.6, 1.2, { shape: "soft" });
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
        for (const { x: l, y: d } of a) {
          if (!t.tiles[d * t.width + l]?.visible) continue;
          const c = le("hazard_cracked", 9147297, 0.94, 0.6);
          c.rotation.x = -Math.PI / 2, c.position.set(l, 0.034, d), this.fxGroup.add(c), this.transientFx.push({ mesh: c, age: 0, life: 0.45, kind: "rune", peak: 0.6, grow: [1, 0.35] });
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
        memory: Ma(this.scene)
      }));
    } catch {
    }
    this.contextLost = !0, this.contextLossCount++, this.autoGov?.capAt("low"), this.programKeeper.clear(), this.shaderWarmup.reset(), this.gpuTimer?.dispose(), this.gpuTimer = null, this.recoveryBanner.show("Restoring dungeon view…"), this.callbacks.onContextLost?.(), this.armContextWatch();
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
    this.gpuTimer = this.renderer.capabilities.isWebGL2 ? new ca(t, Ao(ns(), this.gpuNameCached)) : null, window.clearTimeout(this.contextLostTimer), this.scene.traverse((r) => {
      const l = r.material, d = Array.isArray(l) ? l : l ? [l] : [];
      for (const c of d) {
        const u = c;
        for (const f of [u.map, u.normalMap, u.emissiveMap, u.roughnessMap, u.metalnessMap, u.alphaMap, u.aoMap, u.bumpMap, u.envMap])
          f && (f.needsUpdate = !0);
      }
    }), this.tileLight && (this.tileLight.texture.needsUpdate = !0), this.lavaMask && (this.lavaMask.texture.needsUpdate = !0), this.wallOcclusion && (this.wallOcclusion.texture.needsUpdate = !0), this.vision && (this.vision.texture.needsUpdate = !0), this.shoreTex && (this.shoreTex.needsUpdate = !0), this.waterField && (this.waterField.texture.needsUpdate = !0), this.textures.waterNormal.needsUpdate = !0, this.mistTex && (this.mistTex.needsUpdate = !0);
    const s = Math.max(1, this.container.clientWidth), e = Math.max(1, this.container.clientHeight), o = this.postEnabled ? s : 1, a = this.postEnabled ? e : 1, n = this.postEnabled ? this.composerTarget.samples : 0;
    this.composerTarget.dispose(), this.bloomPass.dispose(), this.outputPass.dispose(), this.composer.dispose(), this.composerTarget = new h.WebGLRenderTarget(o, a, { samples: n }), this.bloomPass = new De(new h.Vector2(o, a), 0.16, 0.24, 0.88), this.composer = this.buildComposer(this.composerTarget), this.handleResize(), this.builtDepth = -1, this.shadowDirty = !0, this.singlePassDirty = !0, this.rebuildFloor(), this.poke(), this.recoveryBanner.hide(), this.callbacks.onContextRestored?.();
  }
  /**
   * On-device benchmark (§16): for each preset, render continuously for `seconds` while the camera orbits the hero
   * and particle bursts stand in for combat, then report rendered-frame timing and load. Restores quality and
   * camera afterwards; automatic quality step-down is held off while it runs. Presentation only.
   */
  async runBenchmark(t, s, e) {
    const o = this.gfxQuality, a = { ...this.graphicsOverrides }, n = this.targetYaw, r = this.fpsAutoChecked, l = this.isModalPaused();
    l && this.setModalPaused(!1), this.fpsAutoChecked = !0, this.autoHold = !0;
    const d = [];
    try {
      for (let c = 0; c < t.length; c++) {
        const u = t[c];
        this.setGraphicsQuality(u, {}), await new Promise((E) => setTimeout(E, 1500));
        const f = [];
        let g = 0, p = 0, w = 0, x = 0, v = 0, M = 0;
        await new Promise((E) => {
          const W = (y) => {
            M || (M = y), x && f.push(y - x), x = y;
            const C = (y - M) / 1e3;
            if (this.targetYaw = n + C * 0.35, this.poke(), C - v >= 0.5) {
              v = C;
              const z = this.engine.state.hero, R = C * 3;
              it(this.pool, C % 2 < 1 ? "impactSparks" : "fire", { x: z.x + Math.cos(R), z: z.y + Math.sin(R), intensity: 2 });
            }
            const k = this.pacer.getPerfSnapshot();
            k.cpuMs && (g += k.cpuMs, p++), w = Math.max(w, this.pool.live), e?.(u, (c + Math.min(1, C / s)) / t.length), C >= s && f.length > 0 ? E() : requestAnimationFrame(W);
          };
          requestAnimationFrame(W);
        }), this.memoryEstimate = null;
        const I = this.getPerfStats();
        d.push({
          quality: u,
          seconds: s,
          frames: wl(f),
          cpuMs: p ? Math.round(g / p * 10) / 10 : 0,
          gpuMs: I.gpuMs,
          calls: I.calls,
          triangles: I.triangles,
          resolution: I.resolution,
          memoryMiB: (I.memory.textureBytes + I.memory.geometryBytes + I.memory.targetBytes) / 1048576,
          peakParticles: w
        });
      }
    } finally {
      this.targetYaw = n, this.fpsAutoChecked = r, this.setGraphicsQuality(o, a), this.autoHold = !1, this.autoGov?.sync(o, performance.now() / 1e3), l ? this.setModalPaused(!0) : this.poke();
    }
    return d;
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
      a && (a.root.getWorldPosition(this.lodPoint), e += _c(a.root, zc(s, this.lodPoint, this.lodBuffer.y), this.lodPixels));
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
      const r = this.renderer.shadowMap.enabled && this.dirLight.castShadow ? this.dirLight.shadow.mapSize.x * this.dirLight.shadow.mapSize.y * 4 : 0, l = this.postEnabled ? Lc(this.composerTarget) + n.x * n.y * 4 * 2 * (1 + 1 / 3) : 0, d = Math.round(n.x * n.y * 8 + r + l);
      this.memoryEstimate = { ...Ma(this.scene), targetBytes: d, at: s };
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
    if (!this.fpsAutoChecked || this.photoMode || this.pacer.isRecentActivity(t) || this.projectiles.length || this.brews.length || this.transientFx.length || this.dyingActors.length || this.floaters.length || this.staggerQueue.length || this.pendingImpacts.length || this.slashes.length || this.fireTransitions > 0 || this.propsLate || this.composeNow.distanceToSquared(this.composeGoal) > 1e-5 || this.kegRolls.length || this.doorSwingAnims.size || this.chestOpenAnims.size || this.trauma > 0 || this.shakeTime > 0 || this.hitStopTime > 0) return !0;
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
      o.reason === "modal" && (this.lastFrameBusy = !1, this.prepareAhead(t), (this.justArrived || this.tilesDue || this.propsLate) && (this.catchUp(), !this.tilesDue && !this.propsLate && this.pacer.drawOnce()));
      return;
    }
    const a = performance.now();
    this.catchUp(), this.flushStaggered(a);
    const { frameSec: n, rawDt: r } = this.pacer.consumeFrameDelta(t);
    if (this.lastFrameSec = n, this.lastTime = t, !this.fpsAutoChecked && n > 1e-3 && n < 0.25 && (this.fpsSampleFrames += 1, this.fpsSampleTime += n, this.fpsSampleFrames >= 120 && (this.fpsAutoChecked = !0)), this.autoGov && !this.autoHold) {
      const D = this.autoGov.sample(n, t / 1e3, e && this.lastFrameBusy);
      D && (this.setGraphicsQuality(D.quality, {}), this.callbacks.onAutoQualityChange?.(D.quality, D.fps, D.direction));
    }
    this.lastFrameBusy = e;
    let l = r;
    this.hitStopTime > 0 && !this.reduceMotion && (this.hitStopTime = Math.max(0, this.hitStopTime - r), l = r * 0.08), this.tickKegRolls(l), this.pendingImpacts.advance(l), this.lightPool.step(r), this.elapsed += l, this.flameWarn && (this.flameWarn.material.opacity = 0.22 + 0.14 * Math.sin(this.elapsed * 4));
    for (const D of this.matchSpin)
      D.rotation.y += l * 1.6, D.position.y = D.userData.baseY + Math.sin(this.elapsed * 2.4 + D.position.x) * 0.05;
    if (this.telegraphMeshes.length > 0)
      for (const D of this.telegraphMeshes) {
        const m = D.mesh.material;
        this.reduceMotion ? m.opacity = D.baseOpacity : m.opacity = D.baseOpacity * (0.8 + 0.2 * Math.sin(this.elapsed * D.speed + D.phase));
      }
    const d = this.camYaw;
    this.camYaw += (this.targetYaw - this.camYaw) * Math.min(1, l * 10), Math.abs(this.camYaw - d) > 0.01 && (this.wallCutawaySettled = !1, this.updateWallCutaway(this.engine.getFloor(), !1), this.updateDecor(this.engine.getFloor(), !1));
    const c = (D, m) => {
      var yo;
      const G = this.actorPositions.get(D);
      if (!G) return;
      const _ = G.curX, P = G.curZ, A = m === this.heroVisual ? $n(this.animSpeed, this.heroContinuousWalk, this.heroAutoWalking) : this.animSpeed, F = Nn(G, l, A), L = G.curX - _, T = G.curZ - P, $ = this.engine.getFloor(), Y = Math.round(G.curX), J = Math.round(G.curZ), pt = Y >= 0 && J >= 0 && Y < $.width && J < $.height ? $.tiles[J * $.width + Y] : void 0, vt = pt?.type === B.Water;
      if (!this.reduceMotion && m.root.visible && pt?.visible && vt && F > 0) {
        const Q = m.root.userData.waterStride, lt = (Q ?? 0) + F;
        Q === void 0 || lt >= 0.5 ? (m.root.userData.waterStride = Q === void 0 ? 0 : lt % 0.5, this.wadeFx(m, G.curX, G.curZ, L, T, Q === void 0)) : m.root.userData.waterStride = lt;
      } else (!pt?.visible || !vt || !m.root.visible) && (m.root.userData.waterStride = void 0);
      const Mt = Un(G.vel, A) * (this.reduceMotion ? 0.5 : 1);
      if (m.breath === void 0) {
        let Q = 0;
        for (let lt = 0; lt < D.length; lt++) Q = (Q * 31 + D.charCodeAt(lt)) % 997;
        m.breath = Q / 997 * Math.PI * 2;
      }
      const ot = m.root.userData.facing;
      let ct = null, Pt = 9;
      if (m.aim && m.aim.hold > 0)
        m.aim.hold -= l, ct = m.aim.yaw, Pt = 22;
      else if (ot && (ot.x || ot.y))
        ct = Math.atan2(ot.x, ot.y), Pt = 10;
      else if (F > 1e-4) {
        ct = Math.atan2(L, T), Pt = 15;
        const Q = m === this.heroVisual ? this.nearestThreat(G.curX, G.curZ) : null;
        Q && Eu(L, T, Q.x - G.curX, Q.y - G.curZ) && (ct = Math.atan2(Q.x - G.curX, Q.y - G.curZ));
      }
      m.body.rotation.y -= m.attackTwist ?? 0, m.attackTwist = 0, m.poseRoll && (m.body.rotation.z -= m.poseRoll, m.poseRoll = 0), ct !== null && (m.body.rotation.y = this.reduceMotion ? ct : Hn(m.body.rotation.y, ct, l, Pt));
      let yt = 0, St = 0, _t = 0, Lt = 0, rt = null;
      this.reduceMotion && (m.lunge.t = 0), m.lunge.t > 0 && (m.lunge.t = Math.max(0, m.lunge.t - l * (m.lunge.speed ?? 3)), rt = _o(m.lunge.style ?? "lunge", 1 - m.lunge.t, m.missed), yt = m.lunge.dx * rt.reach, St = m.lunge.dz * rt.reach, _t = rt.pitch, Lt = rt.lift);
      let ne = null;
      m.react && (m.react.t -= l / jn[m.react.kind] * this.animSpeed, m.react.t <= 0 || this.reduceMotion ? m.react = void 0 : ne = Xn(m.kind, m.joints, m.react.kind, As.pulse(1 - m.react.t, 0.25) * (1 - Math.max(rt?.wind ?? 0, rt?.strike ?? 0)), m.react.side));
      let re = m.kind === "slime" && !this.reduceMotion ? Do(m.kind, void 0, G.stride ?? 0, Mt) : null;
      if (m.joints) {
        m.hold = Yn(m.hold ?? 0, m.ready ?? 0, rt?.phase ?? null, l, this.reduceMotion);
        const Q = Kn(m.kind, rt && m.jarred && rt.phase !== "windup" && rt.phase !== "strike" ? qn(rt) : rt, m.hold, this.reduceMotion ? 0 : Math.sin(this.elapsed * 4.5 + (m.breath ?? 0))), lt = Qn(Q, ne, ne ? 1 - 0.7 * As.pulse(1 - (m.react?.t ?? 0), 0.25) : 1), Gt = Math.max(rt?.wind ?? 0, rt?.strike ?? 0, m.hold * 0.7);
        re = Do(m.kind, m.joints, G.stride ?? 0, this.reduceMotion ? 0 : Mt, this.elapsed + (m.breath ?? 0), this.reduceMotion ? 1 : Gt), re && rt && (m.joints.legL ? re.joints = { legL: [rt.stance, 0, 0], legR: [-rt.stance, 0, 0] } : m.joints.legFL && (re.joints = {})), Zn(m.joints, lt, re), lt && (_t += lt.pitch, Lt += lt.lift);
      }
      const co = (yo = m.root.userData).bowString ?? (yo.bowString = m.body.getObjectByName("bowString") ?? null);
      co && Jn(co, rt && m.lunge.style === "draw" ? tr(1 - m.lunge.t) : 0), rt && !this.reduceMotion && (m.attackTwist = rt.twist, m.body.rotation.y += rt.twist);
      let ss = 0, is = 0;
      if (m.flinch && m.flinch.t > 0) {
        m.flinch.t = Math.max(0, m.flinch.t - l * m.flinch.speed * this.animSpeed);
        const Q = As.pulse(1 - m.flinch.t, 0.2), lt = m.flinch.stagger ?? 1;
        yt += m.flinch.dx * Q, St += m.flinch.dz * Q, ss = m.flinch.dz * Q * 1.9 * lt, is = -m.flinch.dx * Q * 1.9 * lt;
      }
      if (m.dodge && m.dodge.t > 0) {
        m.dodge.t = Math.max(0, m.dodge.t - l * 3.4 * this.animSpeed);
        const Q = As.pulse(1 - m.dodge.t, 0.3);
        yt += m.dodge.px * 0.26 * Q, St += m.dodge.pz * 0.26 * Q, ss += m.dodge.pz * Q * 0.45, is += -m.dodge.px * Q * 0.45;
      }
      if (m.blockT && m.blockT > 0 && (m.blockT = Math.max(0, m.blockT - l * 3.2 * this.animSpeed)), F > 1e-4 && !this.reduceMotion) {
        const Q = Math.hypot(L, T) || 1;
        ss += T / Q * 0.06 * Mt, is += -(L / Q) * 0.06 * Mt;
      }
      const Ve = er(m.root.userData.mood);
      if (Ve.lean !== 0 && !this.reduceMotion && !rt) {
        const Q = this.heroVisual.root.position, lt = Q.x - m.root.position.x, Gt = Q.z - m.root.position.z, Dt = Math.hypot(lt, Gt);
        Dt > 0.3 && Dt < 9 && (ss += Gt / Dt * Ve.lean, is += -(lt / Dt) * Ve.lean);
      }
      m.root.rotation.x = ss, m.root.rotation.z = is;
      const Ts = G.stride ?? 0, _s = 1 - Mt, uo = this.reduceMotion ? 0 : Math.sin(this.elapsed * 2.1 * Ve.breathRate + m.breath), po = m.root.userData.gait === "hover", $0 = (re ? re.lift : Mt * Math.abs(Math.sin(Ts)) * 0.075) + (po ? Math.sin(this.elapsed * 3.2 + m.breath) * 0.04 : _s * uo * 8e-3), fo = G.curX + yt, mo = G.curZ + St;
      m.root.position.set(fo, this.groundYAt(fo, mo), mo), m.wardenAura && sr(m.root, m.wardenAura, G.targetX, G.targetZ);
      const go = vt && !po ? -0.09 : 0, wo = m.root.userData.wade ?? go;
      if (m.root.userData.wade = wo + (go - wo) * Math.min(1, l * 12), m.body.position.y = $0 + Lt + m.root.userData.wade, !m.leftLeg && m.root.userData.gait === "waddle" && (m.body.rotation.z = this.reduceMotion ? 0 : re ? re.roll : Math.sin(Ts) * 0.12 * Mt), m.leftLeg && m.rightLeg) {
        const Q = ir(Ts, Mt, vt, this.reduceMotion);
        m.leftLeg.rotation.x = rt ? rt.stance : Q.left, m.rightLeg.rotation.x = rt ? -rt.stance : Q.right;
      }
      if (m.weaponPivot) {
        const Q = m.weaponPivot.rotation;
        if (rt)
          Q.x = rt.weaponX, Q.z = rt.weaponZ;
        else {
          const lt = m === this.heroVisual && this.nearestThreat(G.curX, G.curZ, 6) ? -0.26 : 0, Gt = this.reduceMotion ? lt : lt + Mt * Math.sin(Ts) * -0.14 + _s * Math.sin(this.elapsed * 1.3 + m.breath) * 0.04, Dt = Math.min(1, l * 12);
          Q.x += (Gt - Q.x) * Dt, Q.z += (0 - Q.z) * Dt;
        }
      }
      const os = m.body.userData.mimicLid;
      if (os) {
        m.body.userData.mimicAge === void 0 && (os.rotation.x = 0);
        const Q = m.body.userData.mimicAge = (m.body.userData.mimicAge ?? 0) + l;
        let lt;
        if (this.reduceMotion) lt = pi;
        else if (rt) lt = pi * (1 - Math.min(1, rt.reach * 1.4)) - 0.05 * (1 - rt.reach);
        else {
          const Gt = pi + Math.sin(this.elapsed * 3.1 + m.breath) * 0.07 * _s;
          lt = Q < 0.45 ? Gt * (1 - Math.exp(-Q * 11) * Math.cos(Q * 13)) : Gt;
        }
        os.rotation.x = this.reduceMotion ? lt : os.rotation.x + (lt - os.rotation.x) * Math.min(1, l * (rt ? 30 : 16));
      }
      if (m.shieldPivot && m !== this.heroVisual) {
        const Q = or(m.blockT ?? 0), lt = rt ? rt.offhandY : 0, Gt = rt ? rt.offhandX : 0;
        m.shieldPivot.rotation.y += ((Q ? -0.12 : -0.54 + lt) - m.shieldPivot.rotation.y) * Math.min(1, l * 14), m.shieldPivot.rotation.x += (-0.32 + Gt - m.shieldPivot.rotation.x) * Math.min(1, l * 14);
      }
      if (m.statusRing && m.statusRing.visible) {
        const Q = 1 + Math.sin(this.elapsed * 5.5) * 0.08;
        m.statusRing.scale.setScalar(Q);
      }
      if (m.sleepSprite && m.sleepSprite.visible && (m.sleepSprite.position.y = (m.root.userData.overheadY ?? 1.05) - 0.03 + Math.sin(this.elapsed * 2.6 + G.curX) * 0.08), m.alertSprite && (m.alertTimer ?? 0) > 0) {
        m.alertTimer = Math.max(0, (m.alertTimer ?? 0) - r);
        const Q = Math.min(1, (1.6 - (m.alertTimer ?? 0)) * 6), lt = Math.sin(Q * Math.PI * 0.75) * 0.15;
        m.alertSprite.position.y = (m.root.userData.overheadY ?? 1.05) + 0.56 + lt, m.alertSprite.material.opacity = Math.min(1, (m.alertTimer ?? 0) * 1.5), (m.alertTimer ?? 0) <= 0 && (m.alertSprite.visible = !1);
      }
      const Xt = m.windupKind ?? "none";
      if (Xt !== "none") {
        const Q = this.reduceMotion ? 0 : Math.sin(this.elapsed * (Xt === "critical" ? 9 : 4.5)), lt = m.joints !== void 0 && ar(m.kind), Gt = lt || m.aspect && Xt === "critical" ? 0 : Xt === "melee" ? -0.2 + Q * 0.04 : Xt === "ranged" ? 0.1 + Q * 0.03 : -0.24 + Q * 0.06;
        if (m.basePitch = (m.basePitch ?? 0) + (Gt - (m.basePitch ?? 0)) * Math.min(1, l * 8), m.body.rotation.x = m.basePitch + _t, !lt && (Xt === "aoe" || Xt === "critical") && (m.body.position.y += Math.abs(Q) * 0.05), m.windupOrb && (m.windupOrb.visible = !m.aspect && (Xt === "ranged" || Xt === "aoe" || Xt === "critical"), m.windupOrb.visible)) {
          const Dt = 0.94 + Math.abs(Q) * 0.22;
          m.windupOrb.scale.setScalar(Dt), this.reduceMotion || (m.windupOrb.rotation.z += l * 1.4);
          const Mo = m.windupOrb.material;
          Mo.color.setHex(Xt === "critical" ? 15680580 : Xt === "aoe" ? 3800852 : 15235577), Mo.opacity = 0.42 + Math.abs(Q) * 0.3;
        }
      } else
        m.basePitch = (m.basePitch ?? 0) * Math.max(0, 1 - l * 10), m.body.rotation.x = m.basePitch + _t, m.windupOrb && (m.windupOrb.visible = !1);
      if (m.allyRing && m.allyRing.visible && m.allyRing.scale.setScalar(1 + Math.sin(this.elapsed * 5) * 0.08), m.upgradeGlow && m.upgradeGlow.scale.setScalar(1 + Math.sin(this.elapsed * 4) * 0.07), m.hitFlash > 0) {
        m.hitFlash = Math.max(0, m.hitFlash - l * 6);
        const Q = 1 + Math.sin(m.hitFlash * Math.PI) * (m.aspect ? 0.07 : 0.18);
        m.body.scale.set(m.baseScale * Q, m.baseScale * (2 - Q * 0.95), m.baseScale * Q);
      } else {
        const Q = rt ? 0 : uo * 0.014 * Ve.breathAmp * _s, lt = rt ? 0 : Ve.crouch * (this.reduceMotion ? 0.5 : 1);
        m.body.scale.set(m.baseScale * (1 - Q * 0.4 + lt * 0.3), m.baseScale * (1 + Q - lt), m.baseScale * (1 - Q * 0.4 + lt * 0.3));
      }
      const zs = (re?.squash ?? 0) + (ne?.squash ?? 0);
      if (zs && (m.body.scale.y *= 1 - zs, m.body.scale.x *= 1 + zs * 0.5, m.body.scale.z *= 1 + zs * 0.5), m.aspect) {
        const Q = this.engine.getFloor().enemies.find((Dt) => Dt.id === D), lt = Q?.windup;
        m.body.position.x = 0, m.body.position.z = 0;
        const Gt = (Dt) => {
          ur(m.body, Dt, m.body.rotation.y), m.poseRoll = Dt.roll, m.attackTwist = (m.attackTwist ?? 0) + Dt.yaw;
        };
        if (m.rising !== void 0 && !m.release && !lt)
          m.rising += l / nr, m.rising >= 1 ? m.rising = void 0 : this.reduceMotion || Gt(rr(m.rising));
        else if (m.release)
          m.release.u += l / lr, m.release.u >= 1 ? m.release = void 0 : Gt(hr(m.release.pose, m.release.result, this.reduceMotion ? m.release.u * 0.5 + 0.5 : m.release.u));
        else if (lt?.pose) {
          const Dt = Math.max(1, lt.total ?? 1);
          Gt(cr(lt.pose, (Dt - (lt.turns ?? 1) + 1) / Dt, this.elapsed, this.reduceMotion));
        }
        Q && dr(m.aspect, this.bossMood.get(D) ?? [], Q.bossPhase ?? 1, this.elapsed, this.reduceMotion);
      }
      if (m.gesture) {
        const Q = m.gesture;
        if (Q.t += l, Q.t >= Fi[Q.kind] || rt) this.endGesture(m);
        else {
          const lt = Bu(Q.kind, this.reduceMotion ? 0.5 : Q.t / Fi[Q.kind]);
          m.body.rotation.x += lt.bend, m.body.scale.y *= 1 - lt.sink, Q.prop && Vu(Q.prop, lt);
        }
      }
      if (m.rise !== void 0) {
        m.rise += l;
        const Q = this.reduceMotion ? 1 : Ou(m.rise);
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
    c(this.engine.state.hero.id, this.heroVisual), this.engine.state.hero.sneaking && this.heroDeathProgress === 0 && (this.heroVisual.body.scale.y = this.heroVisual.baseScale * 0.84);
    const f = (this.engine.state.hero.shield > 0 || this.engine.state.hero.statuses.some((D) => D.kind === "barkskin")) && this.heroDeathProgress === 0 ? 1 : 0;
    if (this.shieldFade += (f - this.shieldFade) * Math.min(1, r * 5), this.shieldFlare = Math.max(0, this.shieldFlare - r * 3), this.heroVisual.shieldBarrier) {
      this.heroVisual.shieldBarrier.visible = this.shieldFade > 0.02;
      const D = this.heroVisual.shieldBarrier.material;
      D.uniforms?.uTime && (D.uniforms.uTime.value = this.elapsed), D.uniforms?.uFade && (D.uniforms.uFade.value = this.shieldFade), D.uniforms?.uFlare && (D.uniforms.uFlare.value = this.shieldFlare);
    }
    if (this.heroVisual.shieldPivot && this.heroDeathProgress === 0) {
      const D = (this.heroVisual.blockT ?? 0) > 0 || this.heroVisual.hitFlash > 0.4, m = this.heroVisual.lunge.t > 0 && !this.reduceMotion ? _o(this.heroVisual.lunge.style ?? "lunge", 1 - this.heroVisual.lunge.t, this.heroVisual.missed) : null, G = D ? -0.18 : -0.54 + (m?.offhandY ?? 0), _ = -0.32 + (m?.offhandX ?? 0), P = D ? 0.27 : 0.2;
      this.heroVisual.shieldPivot.rotation.y += (G - this.heroVisual.shieldPivot.rotation.y) * Math.min(1, l * 12), this.heroVisual.shieldPivot.rotation.x += (_ - this.heroVisual.shieldPivot.rotation.x) * Math.min(1, l * 12), this.heroVisual.shieldPivot.position.z += (P - this.heroVisual.shieldPivot.position.z) * Math.min(1, l * 12);
    }
    if (this.engine.state.hero.hp <= 0 || this.engine.state.status === "dead") {
      this.heroDeathProgress = Math.min(1, this.heroDeathProgress + r * 0.85);
      const D = 1 - Math.pow(1 - this.heroDeathProgress, 3);
      if (this.heroVisual.body.rotation.z = D * (Math.PI / 2.05), this.heroVisual.body.position.y = -D * 0.14, !this.reduceMotion) {
        const m = this.container.clientWidth / Math.max(1, this.container.clientHeight), G = this.frustumSize * (1 + D * 0.32);
        this.camera.left = -G * m / 2, this.camera.right = G * m / 2, this.camera.top = G / 2, this.camera.bottom = -G / 2, this.camera.updateProjectionMatrix(), this.camYaw += r * 0.14 * (1 - D * 0.5);
      }
    } else this.heroDeathProgress > 0 && (this.heroDeathProgress = 0, this.heroVisual.body.rotation.z = 0, this.handleResize());
    for (const [D, m] of this.allyVisuals.entries())
      if (c(D, m), m.root.userData.downed) {
        const G = En(this.elapsed, m.breath ?? 0, this.reduceMotion);
        m.body.rotation.z = G.roll, m.body.scale.set(m.baseScale * (1 - G.breath * 0.4), m.baseScale * (1 + G.breath), m.baseScale * (1 - G.breath * 0.4));
      }
    const p = performance.now();
    for (const [D, m] of this.enemyVisuals.entries()) {
      const G = m.root.userData.goneAt;
      if (G !== void 0 && p - G > 1500) {
        this.dropEnemyVisual(D, m);
        continue;
      }
      c(D, m);
    }
    for (let D = this.dyingActors.length - 1; D >= 0; D--) {
      const m = this.dyingActors[D];
      m.age += l;
      const G = Math.min(1, m.age / m.duration);
      lp(m.fall, G, l);
      const { x: _, z: P } = m.root.position;
      m.root.visible = ft(this.engine.getFloor(), Math.round(_), Math.round(P)), m.root.visible && m.dust && G > On(m.fall.style) && (m.dust = !1, this.dustPuff(_ + Math.sin(m.fall.blow) * 0.3, P + Math.cos(m.fall.blow) * 0.3, 5)), G >= 1 && (this.actorsGroup.remove(m.root), kt(m.root), this.dyingActors.splice(D, 1));
    }
    if (this.bleedDripAccum += l, this.bleedDripAccum >= 0.42) {
      this.bleedDripAccum = 0;
      const D = this.engine.state.hero;
      if (D.hp > 0 && D.statuses.some((G) => G.kind === "bleeding")) {
        const G = this.heroVisual.root.position;
        this.spawnBurst(G.x, 0.38, G.z, 14427686, 2);
      }
      const m = this.engine.getFloor();
      for (const G of m.enemies)
        if (G.hp > 0 && G.statuses.some((_) => _.kind === "bleeding")) {
          const _ = this.enemyVisuals.get(G.id);
          _ && _.root.visible && this.spawnBurst(_.root.position.x, 0.35, _.root.position.z, 14427686, 2);
        }
    }
    const w = this.heroVisual.root.position;
    this.heroLight.position.set(
      w.x + Math.sin(this.camYaw) * ht.HERO_LIGHT_OFFSET,
      1.68,
      w.z + Math.cos(this.camYaw) * ht.HERO_LIGHT_OFFSET
    );
    const x = this.engine.state.hero, v = kh(this.torchState, {
      heroId: x.id,
      stance: qr(x),
      guttering: Kr(x),
      fuel: Yr(x),
      dimAt: Zr,
      dt: r,
      time: this.elapsed,
      reducedMotion: this.reduceMotion || this.steadyFlame
    });
    this.torchGlow = v.glow;
    const M = v.flicker, I = v.dark;
    if (this.levelGlow = Math.max(0, this.levelGlow - r / 1.6), this.heroLight.intensity = Math.max(0, 7.6 + M) * this.torchGlow * v.sputter + this.levelGlow * this.levelGlow * 6, this.heroLight.distance = (ht.HERO_LIGHT_RANGE + 1) * (0.45 + 0.55 * this.torchGlow), this.heroLight.color.copy(ht.TORCH_WARM).lerp(ht.TORCH_EMBER, Math.max(0, Math.min(1, (0.35 - this.torchGlow) / 0.3))), this.levelGlow > 0 && this.heroLight.color.lerp(ht.LEVEL_GOLD, this.levelGlow * 0.7), this.bounceLight.position.set(w.x, 0.22, w.z), this.bounceLight.color.copy(ht.BOUNCE_WARM).lerp(ht.BOUNCE_COOL, I), this.bounceLight.intensity = Math.max((1.15 + M * 0.12) * (0.35 + 0.65 * this.torchGlow) * v.sputter, 0.62 * I), this.hemiLight.color.copy(this.hemiBase.sky).lerp(ht.DARK_SKY, I * 0.65), this.hemiLight.groundColor.copy(this.hemiBase.ground).lerp(ht.DARK_GROUND, I * 0.5), this.hemiLight.intensity = this.hemiBase.intensity, this.applyMood(r), this.vision && mc(this.vision, r, v.visionFade), !this.reduceMotion && this.heroVisual.root.visible) {
      const D = w.x + Math.sin(this.camYaw) * 0.32 + Math.cos(this.camYaw) * 0.18, m = w.z + Math.cos(this.camYaw) * 0.32 - Math.sin(this.camYaw) * 0.18;
      for (let G = 0; G < v.embers; G++)
        this.pool.emit(
          D + (Math.random() - 0.5) * 0.12,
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
      for (let G = 0; G < v.smoke; G++)
        this.pool.emit(
          D + (Math.random() - 0.5) * 0.08,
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
    if (this.placeShadowLight(w.x, w.z), this.rimLight.target.position.set(w.x, 0.4, w.z), this.rimLight.position.set(
      w.x - Math.sin(this.camYaw + 0.42) * 16,
      9.5,
      w.z - Math.cos(this.camYaw + 0.42) * 16
    ), this.atmosphereEnabled && this.mistInst && this.mistPatches.length > 0) {
      const D = this.engine.getFloor();
      let m = !1;
      for (let G = 0; G < this.mistPatches.length; G++) {
        const _ = this.mistPatches[G];
        if (!D.tiles[_.idx]?.visible) {
          this.mistHadVisible && this.mistInst.setMatrixAt(G, this.hiddenMatrix);
          continue;
        }
        m = !0;
        const A = this.reduceMotion ? 0 : Math.sin(this.elapsed * _.speed + _.phase) * 0.32, F = this.reduceMotion ? 0 : Math.cos(this.elapsed * _.speed * 0.8 + _.phase * 1.3) * 0.28, L = this.reduceMotion ? 1 : 0.92 + Math.sin(this.elapsed * 0.75 + _.phase) * 0.1, T = _.scale * L;
        this.tmpObj.position.set(_.x + A, _.baseY, _.z + F), this.tmpObj.rotation.set(0, _.phase + (this.reduceMotion ? 0 : this.elapsed * 0.04), 0), this.tmpObj.scale.set(T, 1, T), this.tmpObj.updateMatrix(), this.mistInst.setMatrixAt(G, this.tmpObj.matrix);
      }
      (m || this.mistHadVisible) && (this.mistInst.instanceMatrix.needsUpdate = !0, this.mistHadVisible = m), this.tmpObj.rotation.set(0, 0, 0);
    }
    for (let D = 0; D < this.veinMats.length; D++)
      this.veinMats[D].emissiveIntensity = 0.55 + Math.sin(this.elapsed * 1.6 + D) * 0.35;
    if (this.seamPulse && (this.seamPulse.value = this.reduceMotion ? 1 : 1 + Math.sin(this.elapsed * 1.6) * 0.22), this.waterUniforms.uWaterTime.value = this.reduceMotion ? 0 : this.elapsed, this.waterUniforms.uWaterSwell.value = this.reduceMotion ? 0 : 1, this.waterRings.step(l), this.textures.lava.offset.set(this.elapsed * 0.05, -this.elapsed * 0.04), this.lavaUniforms.uLavaTime.value = this.reduceMotion ? 0 : this.elapsed, this.fissurePulse.value = this.reduceMotion ? 1 : 0.9 + Math.sin(this.elapsed * 0.9) * 0.1, this.wallInst && this.wallScales.length === this.wallCoords.length) {
      const D = this.engine.getFloor();
      let m = "";
      if (this.allyVisuals.size > 0)
        for (const _ of this.allyVisuals.values())
          m += `|${_.root.position.x * 20 | 0},${_.root.position.z * 20 | 0}`;
      const G = `${this.builtDepth}|${this.engine.state.turn}|${w.x * 20 | 0},${w.z * 20 | 0}|${this.camYaw * 100 | 0}${m}`;
      if (G !== this.wallCutawayKey && (this.wallCutawayKey = G, this.wallCutawaySettled = !1), !this.wallCutawaySettled) {
        const _ = D.inscription, P = _?.seen && this.propMap.get("inscription")?.obj, A = -Math.sin(this.camYaw), F = -Math.cos(this.camYaw);
        let L = !1;
        const T = Math.min(1, l * 10);
        for (let $ = 0; $ < this.wallCoords.length; $++) {
          const { x: Y, y: J, idx: pt } = this.wallCoords[$];
          if (!this.wallShown[pt]) continue;
          const vt = Y - w.x, Mt = J - w.z;
          let ot = vt * A + Mt * F < -0.2 && vt * vt + Mt * Mt < 27.04;
          if (!ot && this.allyVisuals.size > 0)
            for (const yt of this.allyVisuals.values()) {
              const St = Y - yt.root.position.x, _t = J - yt.root.position.z;
              if (St * A + _t * F < -0.2 && St * St + _t * _t < 12.96) {
                ot = !0;
                break;
              }
            }
          const ct = ot ? 0.22 : 1, Pt = this.wallScales[$];
          if (Math.abs(ct - Pt) > 5e-3) {
            const yt = Pt + (ct - Pt) * T;
            this.wallScales[$] = yt, this.placeWall($, yt), L = !0;
          }
          P && _.x === Y && _.y === J && (P.scale.y = this.wallScales[$]);
        }
        L ? (this.flushWalls(), this.shadowDirty = !0) : this.wallCutawaySettled = !0;
      }
    }
    for (const D of this.ambientMotes) {
      const m = this.torchPool.length ? this.torchPool[D.torchIdx % this.torchPool.length] : null, G = m && m.torch >= 0 && m.level > 0.3 ? this.torchLights[m.torch] : void 0;
      if (this.atmosphereEnabled && !this.reduceMotion && this.particleQuality !== "low" && !!(G && G.flame.visible) && G) {
        const P = (this.elapsed * D.speed + D.phase) % 1;
        this.emberCol.setHex(16773572).lerp(this.emberTint.setHex(this.emberHex), Math.min(1, P * 1.8)), P > 0.6 && this.emberCol.multiplyScalar(1 - (P - 0.6) * 1.2);
        const A = 0.04 + P * 0.08, F = Math.min(1, P * 8);
        this.pool.setStatic(
          D.slot,
          G.x - 0.04 + D.offX + Math.sin(this.elapsed * 3.5 + D.phase) * A,
          1.02 + P * 0.6 + P * P * 0.15,
          G.y + D.offZ + Math.cos(this.elapsed * 3 + D.phase) * A,
          this.emberCol.getHex(),
          0.05 * F * Math.max(0.1, 1 - P),
          0.85 * (1 - P * P)
        );
      } else
        this.pool.setStatic(D.slot, 0, 0, 0, 0, 0, 0);
    }
    for (let D = this.slashes.length - 1; D >= 0; D--) {
      const m = this.slashes[D];
      if (m.age += l, m.age >= m.duration || !ft(this.engine.getFloor(), Math.round(m.mesh.position.x), Math.round(m.mesh.position.z)))
        this.fxGroup.remove(m.mesh), kt(m.mesh), this.slashes.splice(D, 1);
      else {
        const G = m.age / m.duration;
        m.mesh.scale.setScalar(0.9 + G * 0.35), m.sweepZ && m.sweepBaseZ !== void 0 && (m.mesh.rotation.z = m.sweepBaseZ + m.sweepZ * (G - 0.5));
        const _ = (m.alpha ?? 1) * Math.pow(1 - G, 1.5);
        m.mesh.material.opacity = _;
        for (const P of m.mesh.children) P.material.opacity = _;
      }
    }
    for (const D of this.torchLights) {
      if (!D.flame.visible) continue;
      if (this.reduceMotion) {
        D.flame.scale.setScalar(1), D.flame.rotation.set(0, 0, 0);
        continue;
      }
      const m = this.elapsed, G = D.phase, _ = Jo(m, G, !1), P = _ * 0.32 + Math.sin(m * 23.7 + G * 2.1) * 0.04, A = 1 + _ * 0.16, F = 1 - _ * 0.055;
      D.flame.scale.set(F, A, F), D.flame.rotation.z = Math.sin(m * 2.3 + G) * 0.09 + Math.sin(m * 6.1 + G * 1.7) * 0.04, D.flame.rotation.x = Math.cos(m * 1.9 + G * 0.8) * 0.06;
      const [L, T, $] = D.flame.children;
      L && (L.rotation.y = m * 1.6 + G), T && (T.rotation.y = -m * 2.4 + G, T.scale.set(0.85, 1.2 + Math.sin(m * 19 + G) * 0.1, 0.85)), $ && ($.position.x = Math.sin(m * 7.3 + G * 1.9) * 0.02, $.position.y = 0.15 + Math.sin(m * 11 + G) * 0.025, $.scale.y = 0.8 + Math.max(0, P) * 1.4);
    }
    if (this.updateTorchPool(l), this.updateCelebration(l), this.updateGlow(), this.doorSwingAnims.size > 0) {
      this.shadowDirty = !0;
      for (const [D, m] of this.doorSwingAnims.entries()) {
        m.age += r;
        const G = Math.min(1, m.age / m.duration), _ = 1 - Math.pow(1 - G, 3), P = m.opening ? _ : 1 - _;
        for (const A of this.propsGroup.children)
          if (A.userData.doorKey === D) {
            const F = A.userData.doorHinge ?? A;
            F.rotation.y = A.userData.doorBaseYaw + P * Sa;
          }
        G >= 1 && this.doorSwingAnims.delete(D);
      }
    }
    if (this.chestOpenAnims.size > 0) {
      this.shadowDirty = !0;
      for (const [D, m] of this.chestOpenAnims.entries()) {
        m.age += r;
        const G = m.age * m.speed;
        if (!m.glinted && G >= Wn) {
          m.glinted = !0;
          const [_, P] = D.split(",").map(Number);
          this.chestGlintBurst(_, P);
        }
        for (const _ of this.propsGroup.children) {
          if (_.userData.chestTile !== D) continue;
          const P = _.userData.chestLid;
          P && (P.rotation.x = ko(G));
        }
        G >= Vn && this.chestOpenAnims.delete(D);
      }
    }
    this.works.tick(this.elapsed, this.reduceMotion), this.gateFalls.size > 0 && (this.shadowDirty = !0);
    for (const [D, m] of this.gateFalls) {
      const G = this.propMap.get(`dropgate:${D}`)?.obj, _ = Math.min(1, (m + l) / 0.22);
      G && (G.position.y = 1.02 * (1 - _ * _)), _ >= 1 || !G ? this.gateFalls.delete(D) : this.gateFalls.set(D, m + l);
    }
    this.fireSmokeAllowance = Math.min(2, this.fireSmokeAllowance + l * 4), this.fireEmberAllowance = Math.min(4, this.fireEmberAllowance + l * 8), this.fireTransitions = 0, this.fireHalos.length = 0;
    const E = [];
    let W = null;
    for (const D of this.propsGroup.children)
      if (D.userData.bob !== void 0)
        D.position.y = (D.userData.bobBase ?? 0.05) + Math.sin(this.elapsed * 3.5 + D.userData.bob) * (D.userData.bobAmp ?? 0.06), D.rotation.y += l * 1.4;
      else if (D.userData.idle !== void 0) {
        const m = D.userData.phase ?? 0, G = D.children[1];
        if (G && !this.reduceMotion && (G.scale.y = 1 + Math.sin(this.elapsed * 1.7 + m) * 0.012), D.userData.idle) {
          const P = this.heroVisual.root.position;
          let F = Math.atan2(P.x - D.position.x, P.z - D.position.z) - D.rotation.y;
          F = Math.atan2(Math.sin(F), Math.cos(F)), D.rotation.y += F * Math.min(1, l * 2.2);
        }
        if (D.userData.glow) {
          const P = this.reduceMotion ? 1 : 1 + Math.sin(this.elapsed * 13 + m) * 0.12 + Math.sin(this.elapsed * 23.7 + m * 2) * 0.07;
          yd(D, P);
        }
      } else if (D.userData.swayGroup) {
        const m = D.userData.grassTile;
        m && (W ?? (W = this.thingsInView()), Ol(D, El(m.x, m.y, W, this.camYaw), l, this.reduceMotion)), Wl(D, this.elapsed, this.reduceMotion) || Fl(D, this.elapsed, this.reduceMotion);
      } else if (D.userData.fireLayers) {
        const m = D.userData.fireLife, G = m ? rh(m, Math.min(0.5, this.lastFrameSec)) : null, _ = D.userData.fireLayers, P = D.userData.fireGlow, A = D.userData.fireMats, F = G ? G.flame : 1;
        if (G && G.stage !== "burning" && G.stage !== "diminishing" && this.fireTransitions++, G?.stage === "out") {
          E.push(D);
          continue;
        }
        if (P) {
          const ot = D.userData.firePhase, ct = this.reduceMotion ? 1 : 1 + 0.035 * Math.sin(this.elapsed * 7 + ot) + 0.025 * Math.sin(this.elapsed * 13.1 + ot * 1.7);
          P.scale.setScalar(1.1 * ct * (G ? G.glowScale : 1));
        }
        A && G && (A.glow.opacity = 0.9 * G.glowOpacity, A.bed.opacity = 0.6 * G.scorch, A.ember.color.setRGB(0.16 + 0.84 * G.ember, 0.08 + 0.4 * G.ember, 0.05 + 0.09 * G.ember));
        for (const ot of _) {
          const [ct, Pt] = ot.userData.base, yt = ot.userData.ph;
          if (ot.visible = F > 0.02, !ot.visible) continue;
          const St = this.reduceMotion ? 0 : Math.sin(this.elapsed * 11 + yt) * 0.14 + Math.sin(this.elapsed * 17.3 + yt * 1.9) * 0.08, _t = ct * (0.55 + 0.45 * F);
          ot.scale.set(_t * (1 - St * 0.35), Pt * F * (1 + St), _t * (1 - St * 0.35)), this.reduceMotion || (ot.rotation.x = Math.sin(this.elapsed * 3.1 + yt) * 0.09, ot.rotation.z = Math.cos(this.elapsed * 2.7 + yt) * 0.09);
        }
        const L = D.position, T = this.engine.getFloor(), $ = Math.round(L.x), Y = Math.round(L.z), J = $ >= 0 && Y >= 0 && $ < T.width && Y < T.height && T.tiles[Y * T.width + $]?.visible;
        J && G && this.fireHalos.push({ x: L.x, z: L.z, k: G.glowOpacity * 0.55, s: G.glowScale });
        const pt = G ? G.sparkRate : 2.5, vt = G ? G.smokeRate : 2, Mt = 0.2 + 0.25 * Math.max(0.3, F);
        if (J && this.fireEmberAllowance >= 1 && this.particleQuality !== "low" && !this.reduceMotion && Math.random() < l * pt && (this.fireEmberAllowance--, this.pool.emit(L.x + (Math.random() - 0.5) * 0.3, Mt, L.z + (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3, 0.6 + Math.random() * 0.6 + F * 0.4, (Math.random() - 0.5) * 0.3, Math.random() < 0.5 ? 16756800 : 16738848, 0.05, 0.7 + Math.random() * 0.4, -0.6)), J && this.fireSmokeAllowance >= 1 && this.particleQuality !== "low" && !this.reduceMotion && Math.random() < l * vt) {
          this.fireSmokeAllowance--;
          const ot = G ? G.stage === "embers" || G.stage === "smoke" : !1;
          this.pool.emit(
            L.x + (Math.random() - 0.5) * 0.16,
            ot ? 0.18 : 0.72 * Math.max(0.5, F),
            L.z + (Math.random() - 0.5) * 0.16,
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
      } else if (D.userData.flicker !== void 0)
        D.scale.y = 0.85 + Math.sin(this.elapsed * 16 + D.userData.flicker) * 0.25;
      else if (D.userData.poisonSwirl !== void 0) {
        D.rotation.y += l * 0.55;
        for (const m of D.children) {
          const G = m.userData.puffPhase ?? 0, _ = m.userData.puffBaseY ?? 0.45, P = m.userData.puffBaseScale ?? 0.65;
          m.position.y = _ + Math.sin(this.elapsed * 1.9 + G) * 0.09;
          const A = P * (0.9 + Math.sin(this.elapsed * 1.4 + G) * 0.14);
          m.scale.set(A, A, 1);
        }
      } else if (D.userData.secretDraft) {
        const m = D.userData.secretDraft, G = (this.elapsed * 0.65 + m.phase) % 1;
        D.position.set(
          m.bx + m.dx * G * 0.42 + Math.sin(this.elapsed * 3 + m.phase) * 0.04,
          0.32 + G * 0.25,
          m.bz + m.dz * G * 0.42 + Math.cos(this.elapsed * 3 + m.phase) * 0.04
        );
        const _ = D.material;
        _.opacity = Math.sin(G * Math.PI) * 0.36;
      }
    for (const D of E) {
      const m = D.userData.fireKey, G = this.propMap.get(m);
      if (G?.obj !== D) continue;
      this.propsGroup.remove(D), kt(D), this.propMap.delete(m);
      const _ = m.slice(5), [P, A] = _.split(",").map(Number);
      if (this.engine.getFloor().tiles[A * this.engine.getFloor().width + P]?.type === B.Water) continue;
      this.scorchTiles.add(_);
      const F = this.sharedRes(), L = new h.Mesh(F.fireBedGeo, F.scorchMat);
      L.position.set(P, 9e-3, A), L.rotation.y = (P * 1.7 + A * 2.3) % Math.PI, L.scale.setScalar(0.85), this.propsGroup.add(L), this.propMap.set(`scorch:${_}`, { obj: L, sig: "s", idx: G.idx });
    }
    for (let D = this.projectiles.length - 1; D >= 0; D--) {
      const m = this.projectiles[D], G = () => {
        m.glow && (this.fxGroup.remove(m.glow), kt(m.glow), m.glow = void 0);
      };
      if (!Qe(this.engine.getFloor(), m.from.x, m.from.z, m.to.x, m.to.z)) {
        this.fxGroup.remove(m.mesh), this.projectilePool.release(m.mesh), G(), this.projectiles.splice(D, 1);
        continue;
      }
      if (m.t += l / m.duration, !(m.t < 0))
        if (m.mesh.visible = !0, m.t >= 1)
          this.fxGroup.remove(m.mesh), this.projectilePool.release(m.mesh), G(), this.projectiles.splice(D, 1), this.waterImpact(m.to.x, m.to.z, m.style === "arrow" || m.style === "bolt" ? 0.45 : 0.8, m.to.x - m.from.x, m.to.z - m.from.z);
        else {
          vl(m.mesh, m.from, m.to, m.t, m.style), Il(m.mesh, m.style, this.elapsed, this.reduceMotion || !this.combatFlashes), m.light && m.light.position.set(m.mesh.position.x, m.mesh.position.y + 0.15, m.mesh.position.z), m.glow && (m.glow.position.set(m.mesh.position.x, 0.035, m.mesh.position.z), m.glow.material.opacity = 0.5 * Math.min(1, m.t * 4));
          const _ = Cl(m.style, m.color);
          if (m.trailAccum += l, m.trailAccum >= _.every) {
            m.trailAccum = 0;
            const P = m.mesh.position;
            this.pool.emit(P.x, P.y, P.z, (Math.random() - 0.5) * _.spread, _.rise, (Math.random() - 0.5) * _.spread, _.color, _.size, _.life, _.gravity, { shape: _.shape });
          }
        }
    }
    this.animateBrews(l);
    for (let D = this.transientFx.length - 1; D >= 0; D--) {
      const m = this.transientFx[D];
      m.age += r;
      const G = m.mesh.userData.effectPath, _ = m.kind === "ring" ? 0.34 * (1 + Math.min(1, m.age / m.life) * 3.8) : m.kind === "patch" ? 0.9 : 0, P = G ? Qe(this.engine.getFloor(), ...G) : ms(this.engine.getFloor(), m.mesh.position.x, m.mesh.position.z, _);
      if (m.kind === "echo" && (m.mesh.visible = P), m.age >= m.life || !P && m.kind !== "echo")
        this.fxGroup.remove(m.mesh), kt(m.mesh), this.transientFx.splice(D, 1);
      else {
        const A = m.age / m.life;
        if (m.kind === "echo") {
          const F = m.mesh, L = Math.max(0, A);
          F.material.opacity = m.age < 0 ? 0 : (m.peak ?? 0.5) * Math.min(1, L / 0.18) * Math.min(1, (1 - L) / 0.3);
          const T = m.path, $ = L * (T.length - 1), Y = Math.min(T.length - 2, Math.floor($));
          Y >= 0 && F.position.set(T[Y].x + (T[Y + 1].x - T[Y].x) * ($ - Y), 0, T[Y].y + (T[Y + 1].y - T[Y].y) * ($ - Y)), F.rotation.y = this.camYaw, m.pose === "kneel" ? F.scale.y = 0.72 - 0.1 * Math.sin(Math.min(1, L * 1.6) * Math.PI) : !this.reduceMotion && m.pose === "work" ? F.rotation.z = 0.28 * Math.sin(m.age * 5.2) : !this.reduceMotion && m.pose === "walk" && T.length > 1 && (F.position.y = Math.abs(Math.sin(m.age * 6.5)) * 0.035);
        } else if (m.kind === "figment") {
          const F = m.mesh;
          F.material.opacity = (m.peak ?? 0.5) * Math.min(1, A / 0.3) * Math.min(1, (1 - A) / 0.45), F.rotation.y = this.camYaw, !this.reduceMotion && m.spin && (F.position.x += Math.cos(this.camYaw) * m.spin * r, F.position.z -= Math.sin(this.camYaw) * m.spin * r);
        } else if (m.kind === "ring")
          m.mesh.scale.setScalar(1 + A * 3.8), m.mesh.material.opacity = 0.85 * (1 - A);
        else if (m.kind === "pillar")
          m.mesh.scale.set(1 + A * 0.5, 1, 1 + A * 0.5), m.mesh.material.opacity = 0.5 * (1 - A);
        else if (m.kind === "rune" || m.kind === "glow") {
          const [F, L] = m.grow ?? [1, 1], T = 1 - Math.pow(1 - A, 3);
          m.mesh.scale.setScalar(F + (L - F) * T), m.spin && !this.reduceMotion && (m.mesh.rotation.z += m.spin * Math.PI * 2 * r);
          const $ = Math.min(1, A / 0.2) * Math.min(1, (1 - A) / 0.5);
          m.mesh.material.opacity = (m.peak ?? 0.8) * $;
        } else if (m.kind === "embers") {
          const F = Math.ceil((m.left ?? 0) * (1 - A)), L = m.mesh.position;
          for (; (m.left ?? 0) > F; ) {
            m.left = (m.left ?? 0) - 1;
            const T = Math.random() * Math.PI * 2, $ = 0.15 + Math.random() * 0.55;
            this.pool.emit(L.x + Math.cos(T) * $, 0.1 + Math.random() * 0.3, L.z + Math.sin(T) * $, Math.cos(T) * 0.12, 0.9 + Math.random() * 0.9, Math.sin(T) * 0.12, Math.random() < 0.3 ? 16774084 : m.color ?? 16103746, 0.06 + Math.random() * 0.05, 0.9 + Math.random() * 0.6, -0.3, { shape: "soft", turbulence: 0.25 });
          }
        } else if (m.kind === "cone" || m.kind === "patch")
          m.mesh.material.opacity = (this.combatFlashes ? 0.58 : 0.2) * (1 - A);
        else if (m.kind === "beam") {
          const F = m.mesh.material;
          F.opacity = (this.combatFlashes ? 1 : 0.2) * (1 - A);
        }
      }
    }
    this.ensureRegionParticles();
    const y = this.engine.getFloor();
    for (const D of this.regionParticles) {
      this.builtRegion === "metropolis" ? (D.y += r * D.speed * 0.85, D.y > 2.2 && (D.y = 0.2)) : this.builtRegion === "halls" ? (D.y -= r * D.speed * 0.55, D.y < 0.15 && (D.y = 2.2)) : D.y = Math.max(0.2, Math.min(1.9, D.y + Math.sin(this.elapsed * 1.4 + D.phase) * r * 0.18));
      const m = w.x + D.offX + Math.sin(this.elapsed * 0.7 + D.phase) * 0.28, G = w.z + D.offZ + Math.cos(this.elapsed * 0.65 + D.phase) * 0.28, _ = Math.round(m), P = Math.round(G), A = _ >= 0 && P >= 0 && _ < y.width && P < y.height ? y.tiles[P * y.width + _] : null, F = !!(A && A.visible && A.type !== B.Wall && A.type !== B.DoorSecret && A.type !== B.Chasm), L = this.regionMote;
      this.pool.setStatic(D.slot, m, Math.max(0.15, D.y), G, L.color, L.size, F ? L.alpha : 0);
    }
    if (this.updateAmbientLife(r, y, w), this.regionSweepTimer > 0) {
      this.regionSweepTimer = Math.max(0, this.regionSweepTimer - r);
      const D = this.regionSweepTimer / 1.4;
      this.camYaw = this.regionSweepYawBase + Math.sin(D * Math.PI) * 0.16;
    }
    if (this.pool.update(l, this.glowMat.uniforms.uScale.value, y), this.floorSplats.update(r, (D, m) => ft(y, D, m)), this.frameRoom(), this.followHero) {
      const D = this.engine.state, m = this.engine.getFloor(), G = `${D.turn}|${D.hero.x},${D.hero.y}|${m.depth}|${this.camera.zoom.toFixed(2)}`;
      if (G !== this.composeKey) {
        this.composeKey = G;
        const _ = this.frustumSize * this.camModeZoom / Math.max(0.1, this.camera.zoom), P = uc({
          hero: D.hero,
          floor: m,
          foes: m.enemies,
          points: [m.exit, ...m.chests.filter((A) => !A.opened)],
          maxLean: _ * 0.16,
          solid: this.composeSolidSet,
          doorTypes: this.composeDoorSet,
          rangedTarget: m.enemies.find((A) => A.hp > 0 && !A.isAlly && m.tiles[A.y * m.width + A.x]?.visible && Math.max(Math.abs(A.x - D.hero.x), Math.abs(A.y - D.hero.y)) > 1.6) ?? null
        });
        this.composeGoal.set(P.x, 0, P.z);
      }
    } else
      this.composeGoal.set(0, 0, 0);
    if (this.landmarkBeat) {
      const D = this.landmarkBeat, m = this.engine.state, _ = this.engine.getFloor().enemies.some((P) => P.hp > 0 && !P.isAlly && P.aiState === "hunting" && Math.max(Math.abs(P.x - m.hero.x), Math.abs(P.y - m.hero.y)) <= 7);
      if (this.elapsed > D.until || _ || !this.followHero)
        this.landmarkBeat = null, this.composeKey = "";
      else {
        const P = this.frustumSize * this.camModeZoom / Math.max(0.1, this.camera.zoom), A = D.x - m.hero.x, F = D.z - m.hero.y, L = Math.hypot(A, F), T = P * 0.24, $ = L > T ? T / L : 0.7;
        this.composeGoal.set(A * $, 0, F * $);
      }
    }
    this.composeNow.lerp(this.composeGoal, 1 - Math.exp(-2.6 * Math.min(0.5, r))), this.composeNow.distanceToSquared(this.composeGoal) < 1e-5 && this.composeNow.copy(this.composeGoal);
    const C = this.roomView ? this.desiredTargetTmp.set(this.roomView.x, 0, this.roomView.z) : this.followHero ? this.desiredTargetTmp.set(w.x + this.composeNow.x, 0, w.z + this.composeNow.z) : this.desiredTargetTmp.set(w.x + this.panOffset.x, 0, w.z + this.panOffset.z), k = this.roomView ? this.reduceMotion ? 1e3 : 6 : this.followHero ? 14 : 8, z = l < r ? Math.min(1, l * 8) : 1 - Math.exp(-k * Math.min(0.5, this.lastFrameSec));
    this.camTarget.lerp(C, z);
    let R = 0, j = 0;
    if (!this.reduceMotion) {
      if (this.trauma > 0) {
        this.trauma = Math.max(0, this.trauma - r * 2.1);
        const D = this.trauma * this.trauma * 0.42;
        R += (Math.sin(this.elapsed * 58) + (Math.random() - 0.5)) * D, j += (Math.cos(this.elapsed * 63) + (Math.random() - 0.5)) * D;
      }
      this.shakeTime > 0 && (this.shakeTime = Math.max(0, this.shakeTime - r), R += (Math.random() - 0.5) * this.shakeIntensity, j += (Math.random() - 0.5) * this.shakeIntensity);
    }
    this.camPitch += (this.camPitchTarget - this.camPitch) * Math.min(1, r * 6), Math.abs(this.camModeZoomTarget - this.camModeZoom) > 2e-3 && (this.camModeZoom += (this.camModeZoomTarget - this.camModeZoom) * Math.min(1, r * 6), this.handleResize());
    const O = Math.hypot(24, 21), H = Math.cos(this.camPitch) * O, K = Math.sin(this.camPitch) * O;
    if (this.camera.position.set(
      this.camTarget.x + Math.sin(this.camYaw) * H + R,
      K,
      this.camTarget.z + Math.cos(this.camYaw) * H + j
    ), this.camera.lookAt(this.camTarget.x + R, 0, this.camTarget.z + j), this.viewCam === this.persp) {
      const m = (this.camera.top - this.camera.bottom) / this.camera.zoom / 2 / Math.tan(h.MathUtils.degToRad(this.persp.fov / 2));
      this.perspTargetTmp.set(this.camTarget.x + R, 0, this.camTarget.z + j), this.perspDirTmp.copy(this.camera.position).sub(this.perspTargetTmp).normalize(), this.persp.position.copy(this.perspTargetTmp).addScaledVector(this.perspDirTmp, m), this.persp.lookAt(this.perspTargetTmp);
      const G = Math.max(1, this.container.clientWidth), _ = Math.max(1, this.container.clientHeight);
      this.persp.aspect !== G / _ && (this.persp.aspect = G / _);
      const P = this.camera.view;
      P && P.enabled ? this.persp.setViewOffset(G, _, P.offsetX, P.offsetY, G, _) : this.persp.clearViewOffset(), this.persp.updateProjectionMatrix();
    }
    if (this.renderPass && (this.renderPass.camera = this.viewCam), this.scene.fog instanceof h.Fog) {
      const D = this.viewCam === this.persp ? this.persp.position.distanceTo(this.camTarget) : O, m = this.viewCam === this.persp, G = Math.max(0, Math.max(this.frustumSize, this.roomView ? this.frustumSize * this.camModeZoom : 0) - 24) * 0.6;
      this.scene.fog.near = D + (m ? 5.5 : 7.5) + G, this.scene.fog.far = D + (m ? 22 : 30) + G;
    }
    this.updateModelLod(t), this.syncPointLightOcclusion(), (this.singlePassDirty || this.lastSceneCounts[0] !== this.fxGroup.children.length || this.lastSceneCounts[1] !== this.propsGroup.children.length || this.lastSceneCounts[2] !== this.actorsGroup.children.length || this.lastSceneCounts[3] !== this.worldGroup.children.length) && (Ju(this.scene), this.singlePassDirty = !1, this.lastSceneCounts[0] = this.fxGroup.children.length, this.lastSceneCounts[1] = this.propsGroup.children.length, this.lastSceneCounts[2] = this.actorsGroup.children.length, this.lastSceneCounts[3] = this.worldGroup.children.length), this.renderer.info.reset(), this.gpuTimer?.begin(t);
    const X = _a(this.worldGroup, this.viewCam);
    this.shadowDirty && this.renderer.shadowMap.enabled && (this.renderer.shadowMap.needsUpdate = !0, this.shadowDirty = !1);
    try {
      this.postEnabled ? this.composer.render() : this.renderer.render(this.scene, this.viewCam);
    } finally {
      za(X), this.gpuTimer?.end();
    }
    if (this.pacer.recordDrawnFrame(t, performance.now() - a), this.prepareAhead(t), this.litSpanTick++ % 30 === 1) {
      const D = this.engine.getFloor();
      let m = 1 / 0, G = -1 / 0;
      const _ = this.litSpanTmp;
      for (let P = 0; P < D.tiles.length; P++) {
        const A = D.tiles[P];
        !A.visible || Ke(A.type) || (_.set(P % D.width, 0, Math.floor(P / D.width)).project(this.viewCam), _.x < m && (m = _.x), _.x > G && (G = _.x));
      }
      G > m && (this.container.dataset.litSpan = (Math.min(1, G) - Math.max(-1, m)) / 2 + "");
    }
    if (this.callbacks.onFloatersUpdate && this.floaters.length > 0) {
      const D = this.container.clientWidth, m = this.container.clientHeight, G = [];
      for (let _ = this.floaters.length - 1; _ >= 0; _--) {
        const P = this.floaters[_];
        if (P.age += l, P.age >= P.duration || !ft(this.engine.getFloor(), Math.round(P.worldX), Math.round(P.worldZ))) {
          this.floaters.splice(_, 1);
          continue;
        }
        const A = P.age / P.duration, F = 1 - (1 - A) * (1 - A), L = new h.Vector3(P.worldX, P.worldY + F * 0.75, P.worldZ);
        L.project(this.viewCam);
        const T = this.reduceMotion || P.age >= 0.14 ? 1 : 1 + (1 - P.age / 0.14) * 0.55;
        G.push({
          id: P.id,
          text: P.text,
          color: P.color,
          x: (L.x * 0.5 + 0.5) * D + P.drift * Math.min(1, P.age / 0.2),
          y: (-L.y * 0.5 + 0.5) * m + P.lift,
          opacity: A < 0.66 ? 1 : Math.max(0, (1 - A) / 0.34),
          scale: P.scale * T,
          kind: P.kind
        });
      }
      this.hadProjectedFloaters = G.length > 0, this.callbacks.onFloatersUpdate(G);
    } else this.callbacks.onFloatersUpdate && this.hadProjectedFloaters && (this.hadProjectedFloaters = !1, this.callbacks.onFloatersUpdate([]));
  }
  dispose() {
    cancelAnimationFrame(this.rafId), Xi.delete(this.programKeeper), this.programKeeper.dispose(), this.shaderWarmup.dispose(), this.works.clear(), window.clearTimeout(this.contextLostTimer), this.crashed = !0, this.hadProjectedFloaters && this.callbacks.onFloatersUpdate?.([]), this.hadProjectedFloaters = !1, this.renderer.domElement.removeEventListener("webglcontextlost", this.onContextLost), this.renderer.domElement.removeEventListener("webglcontextrestored", this.onContextRestored), this.resetProps();
    for (const t of [this.worldGroup, this.actorsGroup, this.fxGroup, this.overlayGroup, this.coopGroup, this.matchGroup, this.flameGroup])
      this.clearGroup(t);
    this.pathMarkers = [], this.previewPathSig = "", this.previewStepInst && (this.previewStepInst.dispose(), this.previewStepInst = null), this.previewDestMesh && (this.previewDestMesh.geometry.dispose(), this.previewDestMesh.material.dispose(), this.previewDestMesh = null), this.unsub?.(), this.resizeObserver.disconnect(), this.textures.dispose(), this.staticFloorGeos?.dispose(), this.staticFloorGeos = null, this.mistTex?.dispose(), this.tileLight?.texture.dispose(), this.lavaMask?.texture.dispose(), this.wallOcclusion?.texture.dispose(), this.vision?.texture.dispose(), this.shoreTex?.dispose(), this.waterField?.texture.dispose(), this.dirLight.shadow.map?.dispose(), this.previewStepGeo.dispose(), this.previewStepMat.dispose(), this.composerTarget.dispose(), this.bloomPass.dispose(), this.outputPass.dispose(), this.composer.dispose(), this.glowGeo.dispose(), this.pool.dispose(), this.floorSplats.dispose(), this.projectilePool.clear(), this.lightPool.dispose(), this.glowMat.dispose(), this.resizeTorchPool(0), this.gpuTimer?.dispose(), this.gpuTimer = null, this.lightOcclusion.dispose(), this.recoveryBanner.dispose(), this.renderer.renderLists?.dispose(), this.renderer.dispose(), this.renderer.domElement.parentElement === this.container && this.container.removeChild(this.renderer.domElement);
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
let c0 = ht;
const Fp = 0.14;
function Lp(i, t, s) {
  const e = i.tiles[s * i.width + t];
  if (!e || !e.explored) return 0;
  switch (e.type) {
    case B.DoorClosed:
    case B.DoorLocked:
    case B.DoorOpen:
    case B.SealedDoor:
    case B.VaultGate:
      return 1.6;
    case B.AlchemyPot:
      return 1;
    case B.Bookshelf:
      return 1.4;
    case B.Pillar:
    case B.Mirror:
      return 1.2;
    case B.Brazier:
      return 0.8;
    case B.Crate:
      return 0.7;
  }
  const o = i.questNpc;
  if (o && !o.rewardClaimed && o.x === t && o.y === s) return 1.5;
  if (o && !o.prisonerFreed && o.prisonerX === t && o.prisonerY === s) return 1.4;
  const a = i.explorer;
  return a && a.state === "waiting" && a.x === t && a.y === s ? 0.9 : i.chests.some((n) => !n.opened && n.x === t && n.y === s) ? 0.8 : i.barrels?.some((n) => n.intact && n.x === t && n.y === s) ? 0.9 : 0;
}
function Bp(i, t, s, e = [], o = [], a) {
  const n = new h.Ray(t, s), r = new h.Box3(), l = new h.Vector3();
  let d = null;
  const c = (y, C, k = !1) => {
    if (!n.intersectBox(r, l)) return;
    const z = l.distanceToSquared(t);
    (!d || z < d.d) && (d = { x: y, y: C, d: z, wall: k ? { px: l.x, pz: l.z } : void 0 });
  }, u = (y, C, k, z = 0.45, R = !1) => {
    k <= 0 || (r.min.set(y - z, 0.05, C - z), r.max.set(y + z, k, C + z), c(y, C, R));
  };
  for (let y = 0; y < i.height; y++)
    for (let C = 0; C < i.width; C++) u(C, y, Lp(i, C, y));
  for (const y of e) y.hp > 0 && u(y.x, y.y, 1.1 * (y.scale ?? 1));
  const f = i.inscription;
  let g = 1.12;
  for (let y = 0; y < o.length; y++) {
    const C = o[y], k = C.h * (a ? a[y] ?? 1 : 1);
    i.tiles[C.y * i.width + C.x]?.explored && u(C.x, C.y, k - 0.05, 0.5, !0), f?.x === C.x && f.y === C.y && (g = k);
  }
  if (f?.seen) {
    const y = f.fx - f.x, C = f.fy - f.y;
    if (s.x * y + s.z * C < 0) {
      const k = f.x + y * 0.56, z = f.y + C * 0.56, R = y ? 0.09 : 0.45, j = C ? 0.09 : 0.45;
      r.min.set(k - R, 0.1 * g, z - j), r.max.set(k + R, 0.94 * g, z + j), c(f.x, f.y);
    }
  }
  const p = d;
  if (!p) return null;
  if (!p.wall) return { x: p.x, y: p.y };
  const w = p.wall.px - p.x, x = p.wall.pz - p.y;
  let v = 0, M = 0;
  Math.abs(w) > 0.49 || Math.abs(x) > 0.49 ? Math.abs(w) >= Math.abs(x) ? v = Math.sign(w) : M = Math.sign(x) : Math.abs(s.x) >= Math.abs(s.z) ? v = -Math.sign(s.x) : M = -Math.sign(s.z);
  const I = p.x + v, E = p.y + M, W = i.tiles[E * i.width + I];
  return I >= 0 && E >= 0 && I < i.width && E < i.height && W?.explored && y0(W.type) ? { x: I, y: E } : null;
}
function Ep(i, t, s, e, o, a) {
  const n = o - s, r = a - e, l = n * n + r * r, d = l > 0 ? Math.max(0, Math.min(1, ((i - s) * n + (t - e) * r) / l)) : 0;
  return Math.hypot(i - (s + d * n), t - (e + d * r));
}
const Op = 6;
function Wp(i, t, s) {
  if (s.kind === "line") return [];
  const e = s.kind === "adjacent" ? 1 : Math.max(1, s.range ?? 1), o = [];
  for (let a = t.y - e; a <= t.y + e; a++)
    for (let n = t.x - e; n <= t.x + e; n++) {
      if (n < 0 || a < 0 || n >= i.width || a >= i.height) continue;
      const r = i.tiles[a * i.width + n];
      !r?.visible || Ke(r.type) || qs(i, t, e, n, a) === null && o.push({ x: n, y: a });
    }
  return o;
}
export {
  c0 as DungeonRenderer,
  Wp as aimReachTiles,
  Ki as disposeMaterial,
  r0 as ownedTexture,
  Bp as pickTallTile,
  zp as sanitizeCameraSnapshot
};
