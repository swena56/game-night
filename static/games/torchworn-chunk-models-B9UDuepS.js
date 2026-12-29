var kn = Object.defineProperty;
var Gn = (e, t, n) => t in e ? kn(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var ee = (e, t, n) => Gn(e, typeof t != "symbol" ? t + "" : t, n);
<<<<<<<< HEAD:static/games/torchworn-chunk-models-B9UDuepS.js
import { e3 as Gt, fX as At, fY as An } from "./torchworn-chunk-gameNightEntry-C2z0W-8K.js";
import * as r from "./torchworn-three.js";
import { BufferGeometry as Cn, BufferAttribute as Jt, Vector3 as b0, BoxGeometry as Rn } from "./torchworn-three.js";
import { l as Bn, i as zn, M as Qt } from "./torchworn-chunk-combatAnim-DFSre-TC.js";
========
import { e3 as Gt, fX as At, fY as An } from "./shattered-chunk-gameNightEntry-DPpmR1q2.js";
import * as r from "./shattered-three.js";
import { BufferGeometry as Cn, BufferAttribute as Jt, Vector3 as b0, BoxGeometry as Rn } from "./shattered-three.js";
import { l as Bn, i as zn, M as Qt } from "./shattered-chunk-combatAnim-DFSre-TC.js";
>>>>>>>> origin/torchworn-1.11.1-proof:static/games/shattered-chunk-models-CWTw-HH8.js
const vt = () => ({ pitch: 0, roll: 0, yaw: 0, lift: 0, forward: 0, wide: 1, tall: 1 }), en = (e) => 1 - (1 - e) * (1 - e);
function la(e, t, n, o = !1) {
  const a = vt(), s = en(Math.max(0.35, Math.min(1, t))), i = o ? 0 : Math.sin(n * (10 + 14 * t)) * 0.012 * (0.4 + t);
  switch (e) {
    case "slam":
      return { ...a, pitch: -0.34 * s, lift: 0.16 * s + i, tall: 1 + 0.1 * s, wide: 1 - 0.04 * s };
    case "swell":
      return { ...a, wide: 1 + 0.2 * s + i, tall: 1 - 0.14 * s + 0.16 * Math.max(0, t - 0.5), pitch: 0.06 * s };
    case "throw":
      return { ...a, yaw: 0.75 * s, roll: -0.14 * s + i, pitch: -0.1 * s };
    case "aim":
      return { ...a, pitch: 0.16 * s, forward: 0.08 * s, wide: 1 - 0.05 * s };
    case "charge":
      return { ...a, pitch: 0.4 * s, forward: -0.18 * s + i * 2, tall: 1 - 0.12 * s, wide: 1 + 0.05 * s };
    case "cast":
      return { ...a, lift: 0.24 * s + (o ? 0 : Math.sin(n * 3) * 0.02), pitch: -0.16 * s, tall: 1 + 0.06 * s };
    case "gaze":
      return { ...a, lift: 0.1 * s, pitch: 0.24 * s, tall: 1 + 0.16 * s, wide: 1 - 0.05 * s };
    case "snuff":
      return { ...a, pitch: 0.3 * s, roll: 0.12 * s, tall: 1 - 0.1 * s };
    case "command":
      return { ...a, tall: 1 + 0.12 * s, roll: 0.1 * s, lift: 0.05 * s };
    case "vent":
      return { ...a, wide: 1 + 0.1 * s + i * 2, tall: 1 - 0.04 * s, pitch: 0.08 * s };
  }
}
const ha = 1.1;
function wa(e) {
  const t = Math.max(0, Math.min(1, e)), n = t < 0.55 ? en(t / 0.55) : 1, o = t < 0.55 ? 0 : Math.sin((t - 0.55) / 0.45 * Math.PI);
  return { ...vt(), pitch: 0.42 * (1 - n) - 0.1 * o, lift: -0.1 * (1 - n), tall: 0.72 + 0.28 * n + 0.12 * o, wide: 1.12 - 0.12 * n + 0.05 * o };
}
const ua = 0.5;
function fa(e, t, n) {
  const o = vt(), a = n < 0.25 ? n / 0.25 : 1 - (n - 0.25) / 0.75;
  if (t === "broken") return { ...o, pitch: -0.45 * a, forward: -0.25 * a, roll: 0.2 * a, tall: 1 - 0.08 * a };
  switch (e) {
    case "slam":
      return { ...o, pitch: 0.5 * a, lift: -0.04 * a, tall: 1 - 0.2 * a, wide: 1 + 0.14 * a };
    case "swell":
      return { ...o, wide: 1 + 0.34 * a, tall: 1 - 0.26 * a };
    case "throw":
      return { ...o, yaw: -0.7 * a, forward: 0.12 * a, pitch: 0.12 * a };
    case "aim":
      return { ...o, forward: -0.14 * a, pitch: -0.2 * a };
    case "charge":
      return { ...o, pitch: 0.34 * a, forward: 0.2 * a };
    case "cast":
      return { ...o, lift: -0.02 * a, pitch: 0.26 * a, wide: 1 + 0.12 * a };
    case "gaze":
      return { ...o, pitch: 0.34 * a, tall: 1 + 0.08 * a };
    case "snuff":
      return { ...o, pitch: 0.42 * a, tall: 1 - 0.12 * a };
    case "command":
      return { ...o, pitch: 0.2 * a, tall: 1 + 0.06 * a };
    case "vent":
      return { ...o, wide: 1 + 0.2 * a, tall: 1 - 0.08 * a };
  }
}
function Ma(e, t, n) {
  e.rotation.x += t.pitch, e.rotation.z += t.roll, e.rotation.y += t.yaw, e.position.y += t.lift, e.position.x = Math.sin(n) * t.forward, e.position.z = Math.cos(n) * t.forward, e.scale.x *= t.wide, e.scale.z *= t.wide, e.scale.y *= t.tall;
}
function Ln(e, t, n) {
  const o = new r.Group();
  o.name = "bossAspect";
  const a = (i, c) => new r.MeshBasicMaterial({ color: i, transparent: !0, opacity: c, depthWrite: !1, blending: r.AdditiveBlending, side: r.DoubleSide }), s = (i, c, l, h) => {
    const w = new r.Mesh(c, l);
    return w.name = i, w.position.y = h * n, w.visible = !1, o.add(w), w;
  };
  switch (e) {
    case "mire_sovereign":
      s("soaked", new r.TorusGeometry(0.5 * n, 0.07 * n, 8, 28).rotateX(Math.PI / 2), a(2282478, 0.5), 0.1), s("stage", new r.TorusGeometry(0.34 * n, 0.03 * n, 6, 20).rotateX(Math.PI / 2), a(t, 0.6), 0.95);
      break;
    case "razor_phantom":
      s("shadowed", new r.ConeGeometry(0.42 * n, 1.5 * n, 7, 1, !0), new r.MeshBasicMaterial({ color: 722708, transparent: !0, opacity: 0.24, depthWrite: !1, side: r.DoubleSide }), 0.72), s("lit", new r.RingGeometry(0.42 * n, 0.5 * n, 28).rotateX(-Math.PI / 2), a(16639626, 0.65), 0.04);
      break;
    case "ironclad_colossus":
      s("core_open", new r.IcosahedronGeometry(0.2 * n, 1), a(16753978, 0.95), 0.62), s("stage", new r.TorusGeometry(0.3 * n, 0.025 * n, 6, 6), a(t, 0.6), 0.62);
      break;
    case "sovereign_auric":
      s("halo", new r.TorusGeometry(0.3 * n, 0.022 * n, 6, 32), a(16639626, 0.75), 1.28), s("bankrupt", new r.TorusGeometry(0.3 * n, 0.022 * n, 6, 24, Math.PI * 1.2), a(10265519, 0.6), 1.28);
      break;
    case "vaelor":
      s("staring", new r.RingGeometry(0.34 * n, 0.46 * n, 32), a(16007006, 0.85), 0.85), s("veiled", new r.SphereGeometry(0.7 * n, 18, 12), new r.MeshBasicMaterial({ color: 328460, transparent: !0, opacity: 0.22, depthWrite: !1 }), 0.75), s("stage", new r.TorusGeometry(0.62 * n, 0.02 * n, 6, 40), a(t, 0.55), 0.85);
      break;
  }
  return o;
}
function pa(e, t, n, o, a) {
  for (const s of e.children) {
    if (s.visible = s.name === "stage" ? n > 1 : s.name === "halo" ? !t.includes("bankrupt") : t.includes(s.name), !s.visible) continue;
    const i = a ? 1 : 1 + Math.sin(o * (s.name === "core_open" ? 7 : 2.4)) * (s.name === "core_open" ? 0.16 : 0.05);
    s.scale.setScalar(i * (s.name === "stage" ? 0.85 + n * 0.15 : 1)), !a && (s.name === "stage" || s.name === "halo") && (s.rotation.y = o * 0.6);
  }
}
function It(e, t = !1) {
  const n = e[0].index !== null, o = new Set(Object.keys(e[0].attributes)), a = new Set(Object.keys(e[0].morphAttributes)), s = {}, i = {}, c = e[0].morphTargetsRelative, l = new Cn();
  let h = 0;
  for (let w = 0; w < e.length; ++w) {
    const f = e[w];
    let u = 0;
    if (n !== (f.index !== null))
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + w + ". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."), null;
    for (const M in f.attributes) {
      if (!o.has(M))
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + w + '. All geometries must have compatible attributes; make sure "' + M + '" attribute exists among all geometries, or in none of them.'), null;
      s[M] === void 0 && (s[M] = []), s[M].push(f.attributes[M]), u++;
    }
    if (u !== o.size)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + w + ". Make sure all geometries have the same number of attributes."), null;
    if (c !== f.morphTargetsRelative)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + w + ". .morphTargetsRelative must be consistent throughout all geometries."), null;
    for (const M in f.morphAttributes) {
      if (!a.has(M))
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + w + ".  .morphAttributes must be consistent throughout all geometries."), null;
      i[M] === void 0 && (i[M] = []), i[M].push(f.morphAttributes[M]);
    }
    if (t) {
      let M;
      if (n)
        M = f.index.count;
      else if (f.attributes.position !== void 0)
        M = f.attributes.position.count;
      else
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + w + ". The geometry must have either an index or a position attribute"), null;
      l.addGroup(h, M, w), h += M;
    }
  }
  if (n) {
    let w = 0;
    const f = [];
    for (let u = 0; u < e.length; ++u) {
      const M = e[u].index;
      for (let m = 0; m < M.count; ++m)
        f.push(M.getX(m) + w);
      w += e[u].attributes.position.count;
    }
    l.setIndex(f);
  }
  for (const w in s) {
    const f = Ct(s[w]);
    if (!f)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + w + " attribute."), null;
    l.setAttribute(w, f);
  }
  for (const w in i) {
    const f = i[w][0].length;
    if (f === 0) break;
    l.morphAttributes = l.morphAttributes || {}, l.morphAttributes[w] = [];
    for (let u = 0; u < f; ++u) {
      const M = [];
      for (let y = 0; y < i[w].length; ++y)
        M.push(i[w][y][u]);
      const m = Ct(M);
      if (!m)
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + w + " morphAttribute."), null;
      l.morphAttributes[w].push(m);
    }
  }
  return l;
}
function Ct(e) {
  let t, n, o, a = -1, s = 0;
  for (let h = 0; h < e.length; ++h) {
    const w = e[h];
    if (t === void 0 && (t = w.array.constructor), t !== w.array.constructor)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."), null;
    if (n === void 0 && (n = w.itemSize), n !== w.itemSize)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."), null;
    if (o === void 0 && (o = w.normalized), o !== w.normalized)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."), null;
    if (a === -1 && (a = w.gpuType), a !== w.gpuType)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."), null;
    s += w.count * n;
  }
  const i = new t(s), c = new Jt(i, n, o);
  let l = 0;
  for (let h = 0; h < e.length; ++h) {
    const w = e[h];
    if (w.isInterleavedBufferAttribute) {
      const f = l / n;
      for (let u = 0, M = w.count; u < M; u++)
        for (let m = 0; m < n; m++) {
          const y = w.getComponent(u, m);
          c.setComponent(u + f, m, y);
        }
    } else
      i.set(w.array, l);
    l += w.count * n;
  }
  return a !== void 0 && (c.gpuType = a), c;
}
function tn(e, t = Math.PI / 3) {
  const n = Math.cos(t), o = (1 + 1e-10) * 100, a = [new b0(), new b0(), new b0()], s = new b0(), i = new b0(), c = new b0(), l = new b0();
  function h(y) {
    const v = ~~(y.x * o), S = ~~(y.y * o), x = ~~(y.z * o);
    return `${v},${S},${x}`;
  }
  const w = e.index ? e.toNonIndexed() : e, f = w.attributes.position, u = {};
  for (let y = 0, v = f.count / 3; y < v; y++) {
    const S = 3 * y, x = a[0].fromBufferAttribute(f, S + 0), C = a[1].fromBufferAttribute(f, S + 1), z = a[2].fromBufferAttribute(f, S + 2);
    s.subVectors(z, C), i.subVectors(x, C);
    const A = new b0().crossVectors(s, i).normalize();
    for (let T = 0; T < 3; T++) {
      const E = a[T], W = h(E);
      W in u || (u[W] = []), u[W].push(A);
    }
  }
  const M = new Float32Array(f.count * 3), m = new Jt(M, 3, !1);
  for (let y = 0, v = f.count / 3; y < v; y++) {
    const S = 3 * y, x = a[0].fromBufferAttribute(f, S + 0), C = a[1].fromBufferAttribute(f, S + 1), z = a[2].fromBufferAttribute(f, S + 2);
    s.subVectors(z, C), i.subVectors(x, C), c.crossVectors(s, i).normalize();
    for (let A = 0; A < 3; A++) {
      const T = a[A], E = h(T), W = u[E];
      l.set(0, 0, 0);
      for (let R = 0, G = W.length; R < G; R++) {
        const L = W[R];
        c.dot(L) > n && l.add(L);
      }
      l.normalize(), m.setXYZ(S + A, l.x, l.y, l.z);
    }
  }
  return w.setAttribute("normal", m), w;
}
const Ce = new b0();
function G0(e, t, n, o, a, s) {
  const i = 2 * Math.PI * a / 4, c = Math.max(s - 2 * a, 0), l = Math.PI / 4;
  Ce.copy(t), Ce[o] = 0, Ce.normalize();
  const h = 0.5 * i / (i + c), w = 1 - Ce.angleTo(e) / l;
  return Math.sign(Ce[n]) === 1 ? w * h : c / (i + c) + h + h * (1 - w);
}
class Dn extends Rn {
  /**
   * Constructs a new rounded box geometry.
   *
   * @param {number} [width=1] - The width. That is, the length of the edges parallel to the X axis.
   * @param {number} [height=1] - The height. That is, the length of the edges parallel to the Y axis.
   * @param {number} [depth=1] - The depth. That is, the length of the edges parallel to the Z axis.
   * @param {number} [segments=2] - Number of segmented that form the rounded corners.
   * @param {number} [radius=0.1] - The radius of the rounded corners.
   */
  constructor(t = 1, n = 1, o = 1, a = 2, s = 0.1) {
    if (a = a * 2 + 1, s = Math.min(t / 2, n / 2, o / 2, s), super(1, 1, 1, a, a, a), a === 1) return;
    const i = this.toNonIndexed();
    this.index = null, this.attributes.position = i.attributes.position, this.attributes.normal = i.attributes.normal, this.attributes.uv = i.attributes.uv;
    const c = new b0(), l = new b0(), h = new b0(t, n, o).divideScalar(2).subScalar(s), w = this.attributes.position.array, f = this.attributes.normal.array, u = this.attributes.uv.array, M = w.length / 6, m = new b0(), y = 0.5 / a;
    for (let v = 0, S = 0; v < w.length; v += 3, S += 2)
      switch (c.fromArray(w, v), l.copy(c), l.x -= Math.sign(l.x) * y, l.y -= Math.sign(l.y) * y, l.z -= Math.sign(l.z) * y, l.normalize(), w[v + 0] = h.x * Math.sign(c.x) + l.x * s, w[v + 1] = h.y * Math.sign(c.y) + l.y * s, w[v + 2] = h.z * Math.sign(c.z) + l.z * s, f[v + 0] = l.x, f[v + 1] = l.y, f[v + 2] = l.z, Math.floor(v / M)) {
        case 0:
          m.set(1, 0, 0), u[S + 0] = G0(m, l, "z", "y", s, o), u[S + 1] = 1 - G0(m, l, "y", "z", s, n);
          break;
        case 1:
          m.set(-1, 0, 0), u[S + 0] = 1 - G0(m, l, "z", "y", s, o), u[S + 1] = 1 - G0(m, l, "y", "z", s, n);
          break;
        case 2:
          m.set(0, 1, 0), u[S + 0] = 1 - G0(m, l, "x", "z", s, t), u[S + 1] = G0(m, l, "z", "x", s, o);
          break;
        case 3:
          m.set(0, -1, 0), u[S + 0] = 1 - G0(m, l, "x", "z", s, t), u[S + 1] = 1 - G0(m, l, "z", "x", s, o);
          break;
        case 4:
          m.set(0, 0, 1), u[S + 0] = 1 - G0(m, l, "x", "y", s, t), u[S + 1] = 1 - G0(m, l, "y", "x", s, n);
          break;
        case 5:
          m.set(0, 0, -1), u[S + 0] = G0(m, l, "x", "y", s, t), u[S + 1] = 1 - G0(m, l, "y", "x", s, n);
          break;
      }
  }
}
function Pt(e, t) {
  if (e < 6 || e === 6 && t > 0.06) return e;
  const n = t >= 0.2 ? 24 : t >= 0.11 ? 18 : t >= 0.05 ? 14 : 10;
  return Math.max(e, n);
}
class g extends Dn {
  constructor(t = 1, n = 1, o = 1) {
    const a = Math.min(t, n, o), s = Math.max(5e-4, Math.min(a * 0.24, 0.025));
    super(t, n, o, 1, s);
  }
}
class I extends r.CylinderGeometry {
  constructor(t = 1, n = 1, o = 1, a = 32, s = 1, i = !1, c = 0, l = Math.PI * 2) {
    const h = Pt(a, Math.max(t, n));
    super(t, n, o, h, s, i, c, l);
  }
}
class k extends r.ConeGeometry {
  constructor(t = 1, n = 1, o = 32, a = 1, s = !1, i = 0, c = Math.PI * 2) {
    super(t, n, o >= 7 ? Pt(o, t) : o, a, s, i, c);
  }
}
class p extends r.SphereGeometry {
  constructor(t = 1, n = 32, o = 16, a = 0, s = Math.PI * 2, i = 0, c = Math.PI) {
    const l = n >= 7 ? Pt(n, t) : n, h = n >= 7 ? Math.max(o, Math.round(l * 0.7)) : o;
    super(t, l, h, a, s, i, c);
  }
}
class P extends r.TorusGeometry {
  constructor(t = 1, n = 0.4, o = 12, a = 48, s = Math.PI * 2) {
    const i = o >= 6 ? Math.max(o, n > 0.025 ? 10 : 8) : o, c = a >= 10 ? Math.max(a, Math.round(t * 120), 20) : a;
    super(t, n, i, c, s);
  }
}
const Rt = /* @__PURE__ */ new Map();
function _(e, t) {
  let n = Rt.get(e);
  return n || (n = t(), n.userData.shared = !0, Rt.set(e, n)), n;
}
function d(e, t, n = [0, 0, 0], o, a) {
  const s = new r.Mesh(e, t);
  return s.position.set(n[0], n[1], n[2]), o && s.rotation.set(o[0], o[1], o[2]), a !== void 0 && (typeof a == "number" ? s.scale.setScalar(a) : s.scale.set(a[0], a[1], a[2])), s;
}
const En = new r.Vector3(0, 1, 0);
function b(e, t, n, o, a = o, s = 10) {
  const i = new r.Vector3(...t), l = new r.Vector3(...n).clone().sub(i), h = Math.max(1e-4, l.length()), w = new r.Mesh(new I(a, o, h, s), e);
  return w.position.copy(i).addScaledVector(l, 0.5), w.quaternion.setFromUnitVectors(En, l.normalize()), w;
}
function N(e, t, n, o, a = o) {
  return [b(e, t, n, o, a), d(new p(o, 12, 8), e, t), d(new p(a, 12, 8), e, n)];
}
function j(e, t = 22, n = 0, o = Math.PI * 2) {
  const a = new r.LatheGeometry(e.map(([s, i]) => new r.Vector2(Math.max(1e-4, s), i)), t, n, o);
  return a.computeVertexNormals(), a;
}
function _e(e, t = 7, n = 0.025, o = 28) {
  const a = j(e, o), s = a.attributes.position, i = e[0][1], c = e[e.length - 1][1];
  for (let l = 0; l < s.count; l++) {
    const h = s.getX(l), w = s.getY(l), f = s.getZ(l), u = Math.atan2(f, h), M = 1 - (w - i) / Math.max(1e-4, c - i), m = 1 + Math.sin(u * t) * n * M * M / Math.max(0.05, Math.hypot(h, f));
    s.setX(l, h * m), s.setZ(l, f * m);
  }
  return a.computeVertexNormals(), a;
}
function H0(e, t, n, o = t * 1.6, a = 0) {
  const s = t / 2, i = new r.Shape();
  i.moveTo(-s, 0), i.lineTo(s, 0), i.quadraticCurveTo(s + a, (e - o) * 0.5, s, e - o), i.lineTo(a * 0.5, e), i.lineTo(-s, e - o * 0.6), i.quadraticCurveTo(-s + a, (e - o) * 0.5, -s, 0);
  const c = Math.min(n * 0.45, s * 0.6), l = new r.ExtrudeGeometry(i, { depth: Math.max(1e-3, n - c * 2), bevelEnabled: !0, bevelThickness: c, bevelSize: c * 0.8, bevelSegments: 1, curveSegments: 6 });
  return l.translate(0, 0, -(n - c * 2) / 2), l;
}
function I0(e, t, n = t * 0.4) {
  const o = new r.ExtrudeGeometry(e, { depth: Math.max(1e-3, t - n * 2), bevelEnabled: !0, bevelThickness: n, bevelSize: n, bevelSegments: 2, curveSegments: 10 });
  return o.translate(0, 0, -(t - n * 2) / 2), o;
}
function de(e, t, n) {
  const o = new r.Shape(), a = -e / 2, s = -t / 2;
  return o.moveTo(a + n, s), o.lineTo(a + e - n, s), o.quadraticCurveTo(a + e, s, a + e, s + n), o.lineTo(a + e, s + t - n), o.quadraticCurveTo(a + e, s + t, a + e - n, s + t), o.lineTo(a + n, s + t), o.quadraticCurveTo(a, s + t, a, s + t - n), o.lineTo(a, s + n), o.quadraticCurveTo(a, s, a + n, s), o;
}
function Bt(e, t, n) {
  const o = new r.Shape(), a = t * 4;
  for (let i = 0; i <= a; i++) {
    const c = i / a * Math.PI * 2, l = i % 4 < 2 ? e : e * 0.8;
    i === 0 ? o.moveTo(Math.cos(c) * l, Math.sin(c) * l) : o.lineTo(Math.cos(c) * l, Math.sin(c) * l);
  }
  const s = new r.Path();
  return s.absarc(0, 0, e * 0.3, 0, Math.PI * 2, !0), o.holes.push(s), I0(o, n, n * 0.2);
}
function lt(e, t, n = 3, o = 0.012) {
  const a = new r.Shape();
  a.moveTo(0, 0), a.quadraticCurveTo(e * 0.45, t * 0.95, e, t * 0.55);
  for (let s = 0; s < n; s++) {
    const i = e * (1 - s / n), c = e * (1 - (s + 1) / n), l = t * (0.55 - 0.65 * ((s + 1) / n));
    a.quadraticCurveTo((i + c) / 2, l * 0.2 + t * 0.05, c, Math.max(-t * 0.1, l));
  }
  return a.lineTo(0, 0), I0(a, o, o * 0.3);
}
function Re(e, t, n, o = 0.022, a = 6e-3) {
  const s = new r.Vector3(...t), c = new r.Vector3(...n).clone().sub(s), l = c.length(), h = o * 1.5, w = Math.max(1, Math.round(l / h)), f = new P(o, a, 5, 10), u = new r.Quaternion().setFromUnitVectors(new r.Vector3(1, 0, 0), c.clone().normalize()), M = [];
  for (let m = 0; m < w; m++) {
    const y = new r.Mesh(f, e);
    y.position.copy(s).addScaledVector(c, (m + 0.5) / w), y.quaternion.copy(u), y.rotateX(m % 2 ? Math.PI / 2 : 0), y.scale.set(1.35, 1, 1), M.push(y);
  }
  return M;
}
const zt = /* @__PURE__ */ new Map();
function On(e) {
  if (typeof document > "u") return null;
  const t = 256, n = document.createElement("canvas");
  n.width = n.height = t;
  const o = n.getContext("2d");
  if (!o) return null;
  const a = t / 2, s = t * 0.4;
  o.strokeStyle = "#fff", o.fillStyle = "#fff", o.lineCap = "round", o.shadowColor = "rgba(255,255,255,0.9)", o.shadowBlur = 7;
  const i = (u, M, m, y, v = 1) => {
    o.globalAlpha = v, o.lineWidth = M, o.beginPath(), o.arc(a, a, u, m, y), o.stroke();
  }, c = (u, M, m, y, v = 1) => {
    o.globalAlpha = v, o.lineWidth = y, o.beginPath(), o.moveTo(a + Math.cos(m) * u, a + Math.sin(m) * u), o.lineTo(a + Math.cos(m) * M, a + Math.sin(m) * M), o.stroke();
  }, l = (u, M, m) => {
    o.globalAlpha = 1;
    const y = a + Math.cos(M) * u, v = a + Math.sin(M) * u;
    o.beginPath(), o.moveTo(y + Math.cos(M) * m, v + Math.sin(M) * m), o.lineTo(y + Math.cos(M + Math.PI / 2) * m * 0.6, v + Math.sin(M + Math.PI / 2) * m * 0.6), o.lineTo(y - Math.cos(M) * m, v - Math.sin(M) * m), o.lineTo(y - Math.cos(M + Math.PI / 2) * m * 0.6, v - Math.sin(M + Math.PI / 2) * m * 0.6), o.closePath(), o.fill();
  };
  o.shadowBlur = 0;
  const h = o.createRadialGradient(a, a, 0, a, a, s);
  h.addColorStop(0, "rgba(255,255,255,0.0)"), h.addColorStop(0.7, "rgba(255,255,255,0.05)"), h.addColorStop(1, "rgba(255,255,255,0.16)"), o.fillStyle = h, o.beginPath(), o.arc(a, a, s, 0, Math.PI * 2), o.fill(), o.fillStyle = "#fff", o.shadowBlur = 7;
  const w = Math.PI * 2;
  if (e === "glow") {
    o.clearRect(0, 0, t, t), o.shadowBlur = 0;
    const u = o.createRadialGradient(a, a, 0, a, a, t / 2);
    u.addColorStop(0, "rgba(255,255,255,0.95)"), u.addColorStop(0.25, "rgba(255,255,255,0.55)"), u.addColorStop(0.6, "rgba(255,255,255,0.14)"), u.addColorStop(1, "rgba(255,255,255,0)"), o.fillStyle = u, o.fillRect(0, 0, t, t);
  } else if (e === "rune") {
    i(s, 3, 0, w), i(s * 0.9, 1.6, 0, w, 0.75), i(s * 0.62, 2, 0, w, 0.85);
    const u = 14;
    for (let M = 0; M < u; M++) {
      const m = M / u * w, y = s * 0.76, v = a + Math.cos(m) * y, S = a + Math.sin(m) * y, x = (M * 7 + 3) % 5;
      o.save(), o.translate(v, S), o.rotate(m + Math.PI / 2), o.globalAlpha = 0.95, o.lineWidth = 2, o.beginPath(), o.moveTo(0, -7), o.lineTo(0, 7), x === 0 && (o.moveTo(0, -7), o.lineTo(5, -2)), x === 1 && (o.moveTo(0, -3), o.lineTo(-5, -7), o.moveTo(0, 1), o.lineTo(5, -3)), x === 2 && (o.moveTo(-5, -4), o.lineTo(5, 4)), x === 3 && (o.moveTo(0, -7), o.lineTo(5, -3), o.lineTo(0, 1)), x === 4 && (o.moveTo(-5, 0), o.lineTo(0, -5), o.lineTo(5, 0)), o.stroke(), o.restore();
    }
    o.globalAlpha = 0.7, o.lineWidth = 1.6, o.beginPath();
    for (let M = 0; M <= 7; M++) {
      const m = M * 3 % 7 / 7 * w - Math.PI / 2, y = a + Math.cos(m) * s * 0.6, v = a + Math.sin(m) * s * 0.6;
      M === 0 ? o.moveTo(y, v) : o.lineTo(y, v);
    }
    o.stroke();
    for (let M = 0; M < 4; M++) l(s + 9, M / 4 * w + Math.PI / 4, 6);
  } else if (e === "status")
    for (let u = 0; u < 3; u++) i(s, 4, u / 3 * w + 0.22, (u + 1) / 3 * w - 0.22);
  else if (e === "ally") {
    i(s, 3.5, 0, w), i(s * 0.84, 1.5, 0, w, 0.45);
    for (let u = 0; u < 4; u++) c(s + 3, s + 13, u / 4 * w + Math.PI / 4, 3);
  } else if (e === "elite") {
    i(s, 3, 0, w), i(s * 0.86, 1.5, 0, w, 0.6);
    for (let u = 0; u < 8; u++) c(s * 0.86, s, u / 8 * w, 2, 0.8);
    for (let u = 0; u < 4; u++) l(s + 8, u / 4 * w, 7);
  } else if (e === "boss") {
    i(s, 3.5, 0, w), i(s * 0.82, 2, 0, w, 0.7);
    for (let u = 0; u < 24; u++) c(s * 0.84, s * (u % 3 === 0 ? 0.98 : 0.92), u / 24 * w, u % 3 === 0 ? 2.5 : 1.5, 0.85);
  } else if (e === "upgrade")
    for (let u = 0; u < 18; u++) i(s, 3, u / 18 * w, u / 18 * w + 0.18, 0.9);
  else
    for (let u = 0; u < 4; u++) {
      const M = u / 4 * w + Math.PI / 4;
      i(s, 4, M - 0.32, M + 0.32);
    }
  const f = new r.CanvasTexture(n);
  return f.colorSpace = r.SRGBColorSpace, f.anisotropy = 4, f;
}
function nn(e) {
  let t = zt.get(e) ?? null;
  if (!t) {
    try {
      t = On(e);
    } catch {
      t = null;
    }
    t && zt.set(e, t);
  }
  return t;
}
function ma() {
  return nn("glow");
}
function Ee(e, t, n, o = 0.8) {
  const a = nn(e), s = t instanceof r.Color ? t.clone() : new r.Color(t);
  if (!a)
    return new r.Mesh(
      new r.RingGeometry(n * 0.9, n, 24),
      new r.MeshBasicMaterial({ color: s, side: r.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: o, depthWrite: !1 })
    );
  const i = n / 0.4 * 1, c = new r.MeshBasicMaterial({
    color: s,
    map: a,
    side: r.DoubleSide,
    forceSinglePass: !0,
    transparent: !0,
    opacity: o,
    depthWrite: !1,
    polygonOffset: !0,
    polygonOffsetFactor: -1
  });
  return new r.Mesh(new r.PlaneGeometry(i, i), c);
}
const Lt = /* @__PURE__ */ new Map();
function Wn(e) {
  if (typeof document > "u") return null;
  const t = 128, n = document.createElement("canvas");
  n.width = n.height = t;
  const o = n.getContext("2d");
  if (!o) return null;
  o.strokeStyle = "#fff", o.fillStyle = "#fff", o.lineCap = "square";
  const a = 10;
  if (e === "danger") {
    o.save(), o.beginPath(), o.rect(a, a, t - 2 * a, t - 2 * a), o.clip(), o.globalAlpha = 0.28, o.lineWidth = 3;
    for (let c = -t; c < t * 2; c += 16)
      o.beginPath(), o.moveTo(c, 0), o.lineTo(c - t, t), o.stroke();
    o.restore(), o.globalAlpha = 0.55, o.lineWidth = 2, o.strokeRect(a, a, t - 2 * a, t - 2 * a), o.globalAlpha = 1, o.lineWidth = 5;
    const i = 20;
    for (const [c, l, h, w] of [[a, a, 1, 1], [t - a, a, -1, 1], [a, t - a, 1, -1], [t - a, t - a, -1, -1]])
      o.beginPath(), o.moveTo(c + h * i, l), o.lineTo(c, l), o.lineTo(c, l + w * i), o.stroke();
  } else if (e === "hover") {
    o.lineWidth = 4;
    const i = 22;
    for (const [c, l, h, w] of [[a, a, 1, 1], [t - a, a, -1, 1], [a, t - a, 1, -1], [t - a, t - a, -1, -1]])
      o.beginPath(), o.moveTo(c + h * i, l), o.lineTo(c, l), o.lineTo(c, l + w * i), o.stroke();
  } else if (e === "aoe")
    o.globalAlpha = 0.14, o.fillRect(a, a, t - 2 * a, t - 2 * a), o.globalAlpha = 0.85, o.lineWidth = 3, o.setLineDash([10, 8]), o.strokeRect(a, a, t - 2 * a, t - 2 * a);
  else if (e === "hazard_cracked") {
    const i = t / 2;
    o.globalAlpha = 0.22, o.fillRect(a, a, t - 2 * a, t - 2 * a), o.globalAlpha = 0.92, o.lineWidth = 3, o.strokeRect(a, a, t - 2 * a, t - 2 * a), o.lineCap = "round";
    const c = 6;
    for (let l = 0; l < c; l++) {
      const h = l / c * Math.PI * 2 + 0.28, w = t * 0.2, f = t * 0.39;
      o.lineWidth = 2.6, o.beginPath(), o.moveTo(i, i), o.lineTo(i + Math.cos(h + 0.14) * w, i + Math.sin(h + 0.14) * w), o.lineTo(i + Math.cos(h - 0.08) * f, i + Math.sin(h - 0.08) * f), o.stroke();
    }
  } else if (e === "hazard_rune") {
    const i = t / 2, c = t * 0.34;
    o.globalAlpha = 0.92, o.lineWidth = 3, o.beginPath(), o.arc(i, i, c, 0, Math.PI * 2), o.stroke(), o.globalAlpha = 0.65, o.lineWidth = 1.8, o.beginPath(), o.arc(i, i, c * 0.68, 0, Math.PI * 2), o.stroke(), o.globalAlpha = 0.95, o.lineWidth = 2.5;
    for (let l = 0; l < 4; l++) {
      const h = l / 4 * Math.PI * 2, w = i + Math.cos(h) * c, f = i + Math.sin(h) * c;
      o.beginPath(), o.moveTo(w + Math.cos(h) * 9, f + Math.sin(h) * 9), o.lineTo(w + Math.cos(h + 2.4) * 7, f + Math.sin(h + 2.4) * 7), o.moveTo(w + Math.cos(h) * 9, f + Math.sin(h) * 9), o.lineTo(w + Math.cos(h - 2.4) * 7, f + Math.sin(h - 2.4) * 7), o.stroke();
    }
  } else
    o.globalAlpha = 1, o.beginPath(), o.moveTo(t / 2, t / 2 - 14), o.lineTo(t / 2 + 10, t / 2), o.lineTo(t / 2, t / 2 + 14), o.lineTo(t / 2 - 10, t / 2), o.closePath(), o.fill();
  const s = new r.CanvasTexture(n);
  return s.colorSpace = r.SRGBColorSpace, s.anisotropy = 4, s;
}
function ga(e, t, n = 1, o = 0.7) {
  let a = Lt.get(e) ?? null;
  if (!a) {
    try {
      a = Wn(e);
    } catch {
      a = null;
    }
    a && Lt.set(e, a);
  }
  const s = new r.MeshBasicMaterial({
    color: new r.Color(t),
    map: a ?? void 0,
    side: r.DoubleSide,
    forceSinglePass: !0,
    transparent: !0,
    opacity: a ? o : o * 0.4,
    depthWrite: !1,
    polygonOffset: !0,
    polygonOffsetFactor: -1
  });
  return new r.Mesh(new r.PlaneGeometry(n, n), s);
}
let Be;
function Fn() {
  if (typeof document > "u") return null;
  const e = 128, t = document.createElement("canvas");
  t.width = t.height = e;
  const n = t.getContext("2d");
  if (!n) return null;
  n.fillStyle = "#fff", n.shadowColor = "rgba(255, 255, 255, 0.7)", n.shadowBlur = 5;
  const o = (s, i, c) => {
    n.save(), n.translate(s, i), n.rotate(c), n.beginPath(), n.moveTo(0, -21), n.bezierCurveTo(10, -21, 12, -10, 10, -1), n.bezierCurveTo(8, 3, 5, 4, 0, 4), n.bezierCurveTo(-5, 4, -8, 3, -10, -1), n.bezierCurveTo(-12, -10, -10, -21, 0, -21), n.closePath(), n.fill(), n.beginPath(), n.moveTo(-7, 9), n.lineTo(7, 9), n.quadraticCurveTo(8, 19, 0, 20), n.quadraticCurveTo(-8, 19, -7, 9), n.closePath(), n.fill(), n.restore();
  };
  o(e * 0.36, e * 0.42, -0.1), o(e * 0.64, e * 0.58, 0.1);
  const a = new r.CanvasTexture(t);
  return a.colorSpace = r.SRGBColorSpace, a.anisotropy = 4, a;
}
function ya(e, t = 0.6, n = 0, o = !1) {
  if (Be === void 0)
    try {
      Be = Fn();
    } catch {
      Be = null;
    }
  const a = e instanceof r.Color ? e.clone() : new r.Color(e), s = new r.MeshBasicMaterial({
    color: a,
    map: Be ?? void 0,
    side: r.DoubleSide,
    forceSinglePass: !0,
    transparent: !0,
    opacity: Be ? t : t * 0.45,
    depthWrite: !1,
    polygonOffset: !0,
    polygonOffsetFactor: -1
  }), i = new r.Mesh(new r.PlaneGeometry(0.62, 0.62), s);
  return i.rotation.order = "YXZ", i.rotation.x = -Math.PI / 2, i.rotation.y = n, o && (i.scale.x = -1), i;
}
function Hn(e) {
  let t = e >>> 0 || 1;
  return () => {
    t |= 0, t = t + 1831565813 | 0;
    let n = Math.imul(t ^ t >>> 15, 1 | t);
    return n = n + Math.imul(n ^ n >>> 7, 61 | n) ^ n, ((n ^ n >>> 14) >>> 0) / 4294967296;
  };
}
const le = /* @__PURE__ */ new Map();
function ve(e, t, n, o, a) {
  const s = new Uint8Array(e * e * 4), i = new Uint8Array(e * e * 4), c = (h, w) => {
    const f = (h % e + e) % e, u = (w % e + e) % e;
    return t[u * e + f];
  };
  for (let h = 0; h < e; h++)
    for (let w = 0; w < e; w++) {
      const f = c(w - 1, h), u = c(w + 1, h), M = c(w, h - 1), m = c(w, h + 1), y = (f - u) * a, v = (M - m) * a, S = 1, x = Math.hypot(y, v, S) || 1, C = (h * e + w) * 4;
      s[C] = Math.round((y / x * 0.5 + 0.5) * 255), s[C + 1] = Math.round((v / x * 0.5 + 0.5) * 255), s[C + 2] = Math.round((S / x * 0.5 + 0.5) * 255), s[C + 3] = 255;
      const z = c(w, h), A = Math.max(0.08, Math.min(1, n + (0.5 - z) * o)), T = Math.round(A * 255);
      i[C] = i[C + 1] = i[C + 2] = T, i[C + 3] = 255;
    }
  const l = (h) => {
    const w = new r.DataTexture(h, e, e, r.RGBAFormat);
    return w.wrapS = w.wrapT = r.RepeatWrapping, w.magFilter = r.LinearFilter, w.minFilter = r.LinearMipmapLinearFilter, w.generateMipmaps = !0, w.needsUpdate = !0, w;
  };
  return {
    normal: l(s),
    roughness: l(i)
  };
}
function Vn(e) {
  const t = le.get(e);
  if (t) return t;
  const n = 128, o = new Float32Array(n * n), a = Hn(
    e === "metal" ? 101 : e === "wood" ? 202 : e === "leather" ? 303 : e === "stone" ? 404 : e === "bone" ? 505 : 606
  );
  if (e === "metal") {
    for (let c = 0; c < n; c++) {
      const l = (a() - 0.5) * 0.08;
      for (let h = 0; h < n; h++) {
        const w = h / n * Math.PI * 2, f = c / n * Math.PI * 2, u = Math.sin(w * 4 + Math.cos(f * 3)) * Math.cos(f * 5 + Math.sin(w * 2)) * 0.14;
        o[c * n + h] = 0.55 + u + l + (a() - 0.5) * 0.05;
      }
    }
    for (let c = 0; c < 28; c++) {
      let l = a() * n, h = a() * n;
      const w = (a() - 0.5) * 1.4, f = 8 + a() * 24;
      for (let u = 0; u < f; u++) {
        const M = (Math.floor(l) % n + n) % n, m = (Math.floor(h) % n + n) % n;
        o[m * n + M] -= 0.25, l += Math.cos(w), h += Math.sin(w);
      }
    }
    const i = ve(n, o, 0.42, 0.34, 1.8);
    return le.set(e, i), i;
  }
  if (e === "wood") {
    const i = new Float32Array(n);
    for (let l = 0; l < n; l++) i[l] = a();
    for (let l = 0; l < n; l++)
      for (let h = 0; h < n; h++) {
        const w = h / n, f = l / n, u = Math.sin(w * Math.PI * 4) * 0.025 + Math.cos(w * Math.PI * 2 + f * 6) * 0.015, M = (Math.floor((f + u) * n) % n + n) % n, m = Math.pow(Math.abs(Math.sin((f + u) * 16 * Math.PI + i[M] * 2)), 8);
        o[l * n + h] = 0.65 - m * 0.35 + (i[M] - 0.5) * 0.14 + (a() - 0.5) * 0.04;
      }
    const c = ve(n, o, 0.82, 0.24, 2.2);
    return le.set(e, c), c;
  }
  if (e === "leather") {
    for (let c = 0; c < n; c++)
      for (let l = 0; l < n; l++) {
        const h = l / n * Math.PI * 2, w = c / n * Math.PI * 2, f = Math.sin(h * 11 + Math.sin(w * 7)) * Math.cos(w * 11 + Math.cos(h * 5)) * 0.18, u = Math.abs(Math.sin(h * 3 + w * 2)) < 0.08 ? -0.18 : 0;
        o[c * n + l] = 0.55 + f + u + (a() - 0.5) * 0.08;
      }
    const i = ve(n, o, 0.78, 0.26, 2);
    return le.set(e, i), i;
  }
  if (e === "bone") {
    for (let c = 0; c < n; c++)
      for (let l = 0; l < n; l++) {
        const h = l / n * Math.PI * 2, w = c / n * Math.PI * 2, f = Math.sin(h * 14) * 0.08 + Math.cos(w * 4) * 0.06, u = a() < 0.03 ? -0.25 : 0;
        o[c * n + l] = 0.6 + f + u + (a() - 0.5) * 0.06;
      }
    const i = ve(n, o, 0.64, 0.28, 1.5);
    return le.set(e, i), i;
  }
  if (e === "cloth") {
    for (let c = 0; c < n; c++)
      for (let l = 0; l < n; l++) {
        const h = Math.sin(l / n * Math.PI * 32) * 0.12, w = Math.sin(c / n * Math.PI * 32) * 0.12;
        o[c * n + l] = 0.55 + h + w + (a() - 0.5) * 0.05;
      }
    const i = ve(n, o, 0.88, 0.16, 1.4);
    return le.set(e, i), i;
  }
  for (let i = 0; i < n; i++)
    for (let c = 0; c < n; c++) {
      const l = c / n * Math.PI * 2, h = i / n * Math.PI * 2, w = Math.sin(l * 5 + Math.cos(h * 4) * 1.5) * Math.cos(h * 6 + Math.sin(l * 3) * 1.5) * 0.22, f = (a() - 0.5) * 0.16;
      o[i * n + c] = 0.55 + w + f;
    }
  const s = ve(n, o, 0.88, 0.22, 2.4);
  return le.set(e, s), s;
}
function o0(e, t, n, o = {}) {
  return _(`pbr_${e}`, () => {
    const a = Vn(t), s = o.normalScale ?? (t === "metal" ? 0.35 : t === "cloth" ? 0.3 : 0.55);
    return new r.MeshStandardMaterial({
      color: n,
      normalMap: a.normal,
      normalScale: new r.Vector2(s, s),
      roughnessMap: a.roughness,
      roughness: o.roughness ?? (t === "metal" ? 0.85 : 1),
      metalness: o.metalness ?? (t === "metal" ? 0.78 : 0.04),
      ...o.emissive !== void 0 ? { emissive: o.emissive, emissiveIntensity: o.emissiveIntensity ?? 0.5 } : {}
    });
  });
}
function on(e) {
  const t = e.toLowerCase();
  return t.includes("staff") || t.includes("rod") ? "staff" : t.includes("bow") ? "bow" : t.includes("dagger") || t.includes("dirk") || t.includes("sai") || t.includes("shiv") ? "dagger" : t.includes("rapier") || t.includes("foil") || t.includes("sabre") ? "rapier" : t.includes("greatsword") || t.includes("claymore") ? "greatsword" : t.includes("axe") || t.includes("halberd") || t.includes("cleaver") ? "axe" : t.includes("hammer") || t.includes("maul") ? "hammer" : t.includes("mace") || t.includes("flail") || t.includes("cudgel") || t.includes("morningstar") ? "mace" : t.includes("glaive") ? "glaive" : t.includes("spear") || t.includes("lance") || t.includes("pike") ? "spear" : "sword";
}
function jn(e, t, n, o = !1) {
  const a = new r.Shape();
  return o ? (a.moveTo(-e * 0.5, -t * 0.45), a.quadraticCurveTo(-e * 0.18, -t * 0.14, 0, -t * 0.16), a.quadraticCurveTo(e * 0.18, -t * 0.14, e * 0.5, -t * 0.45), a.quadraticCurveTo(e * 0.62, 0, e * 0.5, t * 0.45), a.quadraticCurveTo(e * 0.18, t * 0.14, 0, t * 0.16), a.quadraticCurveTo(-e * 0.18, t * 0.14, -e * 0.5, t * 0.45), a.quadraticCurveTo(-e * 0.62, 0, -e * 0.5, -t * 0.45)) : (a.moveTo(-e * 0.12, -t * 0.22), a.lineTo(e * 0.1, -t * 0.18), a.quadraticCurveTo(e * 0.35, -t * 0.25, e * 0.62, -t * 0.5), a.quadraticCurveTo(e * 0.78, 0, e * 0.62, t * 0.5), a.quadraticCurveTo(e * 0.35, t * 0.25, e * 0.1, t * 0.18), a.lineTo(-e * 0.12, t * 0.22), a.lineTo(-e * 0.24, 0.06), a.lineTo(-e * 0.24, -0.06), a.closePath()), I0(a, n, n * 0.38);
}
function $n(e, t, n) {
  const o = new r.Shape();
  return o.moveTo(-t * 0.35, 0), o.lineTo(t * 0.35, 0), o.quadraticCurveTo(t * 0.65, e * 0.55, t * 0.22, e * 0.88), o.lineTo(0, e), o.quadraticCurveTo(-t * 0.28, e * 0.65, -t * 0.35, 0), I0(o, n, n * 0.38);
}
function Oe(e) {
  const t = new r.Group(), n = on(e.templateId), o = e.level ?? 0, a = e.isArtifact ?? e.templateId.startsWith("artifact_"), s = o >= 2 || a, i = o >= 1 || a, c = e.tintHex !== void 0 && o === 0 && !a ? o0(`wp_tint_${e.tintHex}`, "metal", e.tintHex, { metalness: 0.72, roughness: 0.38 }) : o0("wp_steel", "metal", 11845321, { metalness: 0.82, roughness: 0.32 }), l = o0("wp_dark_steel", "metal", 5397350, { metalness: 0.76, roughness: 0.44 }), h = o0("wp_ash_wood", "wood", 6044706, { metalness: 0.02, roughness: 0.84 }), w = o0("wp_leather_grip", "leather", 3875606, { metalness: 0.04, roughness: 0.86 }), f = s ? o0("wp_gold_trim", "metal", 14067266, { metalness: 0.86, roughness: 0.26 }) : o0("wp_bronze_trim", "metal", 10187320, { metalness: 0.76, roughness: 0.38 }), u = a ? _("wp_gem_artifact", () => new r.MeshStandardMaterial({ color: 16096779, emissive: 14251782, emissiveIntensity: 0.85, roughness: 0.18, metalness: 0.3 })) : _("wp_gem_rare", () => new r.MeshStandardMaterial({ color: 3718648, emissive: 165063, emissiveIntensity: 0.6, roughness: 0.2, metalness: 0.3 })), M = (m = 0.13, y = 0.021, v = -0.02) => {
    const S = d(new I(y, y * 1.06, m, 10), w, [0, v, 0]), x = v - m / 2 - 0.022, C = d(
      s ? new r.OctahedronGeometry(y * 1.65, 0) : new p(y * 1.45, 10, 8),
      f,
      [0, x, 0],
      void 0,
      [1, 0.85, 0.95]
    );
    if (t.add(S, C), i)
      for (const z of [-m * 0.25, m * 0.25])
        t.add(d(new P(y * 1.08, 5e-3, 6, 12), f, [0, v + z, 0], [Math.PI / 2, 0, 0]));
  };
  if (e.templateId === "studded_gloves") {
    t.name = "studded_gloves", t.add(d(new g(0.16, 0.2, 0.1), w, [0, 0.08, 0])), t.add(d(new g(0.18, 0.065, 0.11), l, [0, -0.015, 0]));
    for (let m = 0; m < 4; m++)
      t.add(d(new p(0.03, 8, 6), w, [-0.06 + m * 0.04, 0.19, 0])), t.add(d(new p(0.012, 8, 6), c, [-0.06 + m * 0.04, 0.13, 0.055]));
    t.add(d(new p(0.045, 8, 6), w, [0.105, 0.07, 0]));
  } else if (n === "staff") {
    const m = d(new I(0.022, 0.028, 0.92, 10), h, [0, 0.06, 0]), y = d(new I(0.028, 0.028, 0.18, 10), w, [0, 0, 0]), v = d(new I(0.036, 0.026, 0.1, 10), f, [0, 0.48, 0]), S = d(new k(0.026, 0.07, 8), l, [0, -0.43, 0], [Math.PI, 0, 0]);
    for (const z of [-1, 1]) {
      const A = d(new g(0.016, 0.13, 0.018), f, [z * 0.052, 0.56, 0], [0, 0, z * 0.25]);
      t.add(A);
    }
    const x = d(new r.OctahedronGeometry(0.078, s ? 1 : 0), a ? u : _("wp_staff_orb", () => new r.MeshStandardMaterial({ color: 6333946, emissive: 2450411, emissiveIntensity: 0.7, roughness: 0.22 })), [0, 0.6, 0]), C = new r.Object3D();
    C.name = "projectileTip", C.position.set(0, 0.64, 0), t.add(m, y, v, S, x, C), s && t.add(d(new P(0.11, 0.011, 6, 16), f, [0, 0.6, 0], [0.65, 0.3, 0]));
  } else if (n === "dagger") {
    M(0.1, 0.018, -0.02);
    const m = d(new g(0.11, 0.022, 0.036), f, [0, 0.036, 0]), y = d(H0(0.28, 0.048, 0.015, 0.095, s ? 0.014 : 0), c, [0, 0.046, 0]);
    t.add(m, y), i && t.add(d(new g(0.014, 0.12, 0.018), l, [0, 0.14, 0]));
  } else if (n === "rapier") {
    M(0.12, 0.018, -0.02);
    const m = d(new P(0.055, 0.011, 6, 14, Math.PI * 1.4), f, [0, 0.04, 0.015], [0, Math.PI / 2, -0.4]), y = d(new g(0.16, 0.018, 0.024), f, [0, 0.042, 0]), v = d(H0(0.56, 0.032, 0.012, 0.12), c, [0, 0.05, 0]);
    t.add(m, y, v);
  } else if (n === "greatsword" || n === "sword") {
    const m = n === "greatsword";
    M(m ? 0.17 : 0.12, m ? 0.022 : 0.019, m ? -0.04 : -0.02);
    const y = m ? 0.055 : 0.045, v = m ? 0.24 : 0.18, S = d(new g(v, 0.03, 0.044), f, [0, y, 0]);
    for (const T of [-1, 1])
      t.add(d(new k(0.018, 0.045, 6), f, [T * (v * 0.5 + 0.012), y + 0.01, 0], [0, 0, -T * 1.2]));
    const x = m ? 0.72 : 0.5, C = m ? 0.095 : 0.068, z = d(H0(x, C, m ? 0.022 : 0.018, C * 1.7), c, [0, y + 0.01, 0]), A = d(new g(C * 0.24, x * 0.62, m ? 0.025 : 0.02), l, [0, y + x * 0.34, 0]);
    t.add(S, z, A), s && t.add(d(new r.OctahedronGeometry(0.024, 0), u, [0, y, 0.022]));
  } else if (n === "axe") {
    const m = d(new I(0.022, 0.025, 0.62, 10), h, [0, 0.14, 0]), y = d(new I(0.027, 0.027, 0.16, 10), w, [0, -0.02, 0]), v = d(new I(0.034, 0.032, 0.07, 10), f, [0, 0.39, 0]), S = d(jn(0.22, 0.21, 0.032, s), c, [0.02, 0.39, 0]), x = d(new k(0.022, 0.08, 6), l, [0, 0.48, 0]);
    t.add(m, y, v, S, x), i && t.add(d(new k(0.025, 0.06, 8), f, [0, -0.19, 0], [Math.PI, 0, 0]));
  } else if (n === "hammer") {
    const m = d(new I(0.023, 0.026, 0.64, 10), h, [0, 0.15, 0]), y = d(new I(0.028, 0.028, 0.16, 10), w, [0, -0.02, 0]), v = d(new I(0.036, 0.034, 0.09, 10), f, [0, 0.4, 0]), S = d(new g(0.21, 0.11, 0.11), l, [0, 0.41, 0]), x = d(new g(0.04, 0.125, 0.125), c, [0.1, 0.41, 0]), C = d(new k(0.032, 0.11, 6), c, [-0.14, 0.41, 0], [0, 0, Math.PI / 2]);
    t.add(m, y, v, S, x, C), s && t.add(d(new k(0.026, 0.075, 6), f, [0, 0.5, 0]));
  } else if (n === "mace") {
    const m = d(new I(0.022, 0.024, 0.54, 10), h, [0, 0.12, 0]), y = d(new I(0.027, 0.027, 0.15, 10), w, [0, -0.02, 0]), v = d(new p(0.032, 10, 8), f, [0, -0.15, 0]), S = d(new I(0.04, 0.032, 0.13, 10), l, [0, 0.36, 0]);
    t.add(m, y, v, S);
    const x = s ? 6 : 4;
    for (let C = 0; C < x; C++) {
      const z = C / x * Math.PI * 2, A = d(new g(0.014, 0.135, 0.055), c, [Math.sin(z) * 0.042, 0.36, Math.cos(z) * 0.042], [0, z, 0]);
      t.add(A);
    }
    t.add(d(new k(0.026, 0.07, 6), f, [0, 0.45, 0]));
  } else if (n === "spear" || n === "glaive") {
    const m = d(new I(0.02, 0.022, 0.94, 10), h, [0, 0.2, 0]), y = d(new I(0.025, 0.025, 0.18, 10), w, [0, 0, 0]), v = d(new I(0.028, 0.023, 0.08, 10), f, [0, 0.65, 0]), S = n === "glaive" ? d($n(0.32, 0.085, 0.018), c, [0, 0.68, 0]) : d(H0(0.26, 0.068, 0.02, 0.18), c, [0, 0.68, 0]), x = d(new k(0.022, 0.06, 6), l, [0, -0.29, 0], [Math.PI, 0, 0]);
    t.add(m, y, v, S, x);
  } else if (n === "bow") {
    const m = [[0, 0.24, -0.11], [0, 0.14, -0.03], [0, 0, 0], [0, -0.14, -0.03], [0, -0.24, -0.11]];
    for (let v = 0; v < 4; v++)
      t.add(b(h, m[v], m[v + 1], v === 0 || v === 3 ? 0.013 : 0.022, 0.022));
    t.add(d(new I(0.026, 0.026, 0.1, 10), w, [0, 0, 0])), t.add(b(_("wp_bowstring", () => new r.MeshStandardMaterial({ color: 15067115, roughness: 0.5 })), m[0], m[4], 4e-3, 4e-3, 5));
    const y = new r.Object3D();
    if (y.name = "projectileTip", y.position.set(0, 0, 0.08), t.add(y), s)
      for (const v of [m[0], m[4]])
        t.add(d(new p(0.018, 8, 6), f, v));
  }
  return e.scale && e.scale !== 1 && t.scale.setScalar(e.scale), t;
}
function Nn(e, t) {
  const n = new r.Group(), o = e >= 4 ? o0("armor_gold_trim", "metal", 13936194, { metalness: 0.84, roughness: 0.28 }) : o0("armor_bronze_trim", "metal", 10252856, { metalness: 0.72, roughness: 0.38 }), a = o0("armor_leather_strap", "leather", 4335896, { metalness: 0.04, roughness: 0.86 }), s = d(
    j([[0.105, 0.04], [0.115, 0.09], [0.145, 0.18], [0.135, 0.27], [0.085, 0.3]], 16),
    t,
    [0, 0, 0],
    void 0,
    [1.1, 1, 0.74]
  ), i = d(new P(0.105, 0.018, 8, 16), o, [0, 0.285, 0], [Math.PI / 2, 0, 0], [1.05, 0.78, 1]), c = d(new P(0.118, 0.016, 8, 16), a, [0, 0.09, 0], [Math.PI / 2, 0, 0], [1.08, 0.76, 1]), l = d(new g(0.045, 0.036, 0.025), o, [0, 0.09, 0.09]);
  n.add(s, i, c, l);
  for (const h of [-1, 1]) {
    const w = d(new p(0.072 + e * 4e-3, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), t, [h * 0.145, 0.26, 0], [0, 0, -h * 0.25], [1.05, 0.8, 0.95]);
    if (n.add(w), e >= 3) {
      const f = d(new P(0.068, 0.01, 6, 12, Math.PI), o, [h * 0.145, 0.23, 0], [0.4, h * 0.2, -h * 0.25]);
      n.add(f);
    }
  }
  return n;
}
function Un(e, t) {
  if (!e.startsWith("artifact_")) return null;
  const n = new r.Group(), o = _("legendary_iron", () => new r.MeshStandardMaterial({ color: 4474962, metalness: 0.7, roughness: 0.45 })), a = _("legendary_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), s = _("legendary_dark", () => new r.MeshStandardMaterial({ color: 3156524, roughness: 0.8 })), i = (l, h, w, f, u, M, m = 0) => n.add(d(new g(l, h, w), f, [u, M, m])), c = (l, h, w, f, u, M, m = 0) => n.add(d(new I(l, h, w, 12), f, [u, M, m]));
  switch (e) {
    case "artifact_stormglass":
      n.add(d(j([[0, 0.025], [0.1, 0.025], [0.13, 0.09], [0.1, 0.19], [0.045, 0.26], [0.045, 0.31]], 16), t)), c(0.055, 0.05, 0.035, o, 0, 0.32), i(0.025, 0.13, 0.015, a, 0, 0.14, 0.11);
      break;
    case "artifact_gloamreaver":
      c(0.14, 0.14, 0.045, s, 0, 0.055), n.add(d(new P(0.12, 0.014, 6, 20), t, [0, 0.08, 0], [Math.PI / 2, 0, 0])), n.add(d(new P(0.065, 0.025, 6, 16, Math.PI * 1.3), t, [0, 0.085, 0], [Math.PI / 2, 0, -0.4]));
      break;
    case "artifact_governor":
      c(0.12, 0.12, 0.055, a, 0, 0.07);
      for (let l = 0; l < 8; l++) {
        const h = l * Math.PI / 4;
        n.add(d(new g(0.05, 0.055, 0.045), a, [Math.cos(h) * 0.13, 0.07, Math.sin(h) * 0.13], [0, -h, 0]));
      }
      c(0.045, 0.045, 0.025, t, 0, 0.11);
      break;
    case "artifact_prism":
      n.add(d(new r.ConeGeometry(0.17, 0.32, 3), t, [0, 0.18, 0], [0, Math.PI / 6, 0]));
      break;
    case "artifact_emberbox":
      i(0.27, 0.18, 0.2, s, 0, 0.12), i(0.29, 0.045, 0.22, a, 0, 0.23), i(0.055, 0.065, 0.025, t, 0, 0.15, 0.11);
      break;
    case "artifact_brinkdancer":
      i(0.3, 0.035, 0.12, t, 0, 0.055), n.add(d(new g(0.08, 0.035, 0.2), t, [-0.04, 0.065, 0.1], [0, -0.45, 0])), c(0.04, 0.04, 0.025, a, 0, 0.08);
      break;
    case "artifact_emberwake":
      c(0.1, 0.12, 0.05, o, 0, 0.04), c(0.085, 0.1, 0.2, t, 0, 0.16), c(0.11, 0.085, 0.035, o, 0, 0.275), n.add(d(new P(0.075, 0.012, 6, 14, Math.PI), a, [0, 0.29, 0]));
      for (const l of [-0.065, 0.065]) i(0.018, 0.2, 0.018, o, l, 0.16, 0.055);
      break;
    case "artifact_mirrorcloth":
      i(0.25, 0.045, 0.29, t, 0, 0.06), i(0.025, 0.012, 0.23, a, -0.07, 0.09), i(0.025, 0.012, 0.23, a, 0.07, 0.09);
      break;
    case "artifact_ascetic":
      n.add(d(j([[0, 0.025], [0.07, 0.025], [0.12, 0.06], [0.15, 0.14], [0.13, 0.14], [0.1, 0.08], [0, 0.065]], 16), t));
      break;
    default:
      return null;
  }
  return n.name = `ground:${e}`, n;
}
const qn = /* @__PURE__ */ new Set(["artifact_chains", "artifact_hourglass", "artifact_chalice", "artifact_horn", "artifact_bell", "artifact_lantern", "artifact_censer", "spirit_bow", "holy_tome", "cloak_of_shadows", "lore_page", "throwing_knife", "fishing_spear", "pickaxe", "throwing_bola", "smoke_bomb", "caltrops", "pack_strap", "awakening_spark", "quest_keepsake"]);
function Yn(e, t) {
  if (!qn.has(e) && !e.startsWith("seed_") && !e.startsWith("rune_")) return null;
  const n = new r.Group();
  n.name = `ground:${e}`;
  const o = _("special_item_iron", () => new r.MeshStandardMaterial({ color: 4474962, metalness: 0.7, roughness: 0.45 })), a = _("special_item_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), s = _("special_item_dark", () => new r.MeshStandardMaterial({ color: 3156524, roughness: 0.8 })), i = (l, h, w, f, u, M, m = 0) => n.add(d(new g(l, h, w), f, [u, M, m])), c = (l, h, w, f, u, M, m = 0) => n.add(d(new I(l, h, w, 12), f, [u, M, m]));
  if (e.startsWith("seed_"))
    return n.add(d(new p(0.11, 10, 8), t, [0, 0.1, 0], [0, 0, 0.4], [0.7, 1.15, 0.7])), n.add(d(new p(0.045, 8, 6), s, [0.045, 0.2, 0], [0, 0, -0.6], [0.55, 1, 0.35])), n;
  if (e.startsWith("rune_"))
    return n.add(d(new r.DodecahedronGeometry(0.13, 0), t, [0, 0.1, 0], void 0, [1, 0.65, 0.9])), i(0.022, 0.012, 0.12, a, 0, 0.19), i(0.08, 0.012, 0.02, a, 0, 0.19, 0.02), n;
  switch (e) {
    case "pack_strap":
      n.add(d(new P(0.1, 0.025, 6, 16), s, [0, 0.06, 0], [Math.PI / 2, 0, 0], [1.3, 0.75, 1])), i(0.06, 0.025, 0.04, a, 0.12, 0.07);
      break;
    case "awakening_spark":
      n.add(d(new r.OctahedronGeometry(0.12, 0), t, [0, 0.16, 0], void 0, [0.7, 1.5, 0.7]));
      break;
    case "quest_keepsake":
      c(0.11, 0.11, 0.045, a, 0, 0.06), c(0.075, 0.075, 0.012, t, 0, 0.09), n.add(d(new P(0.035, 0.01, 6, 12), a, [0, 0.075, -0.13], [Math.PI / 2, 0, 0]));
      break;
    case "artifact_chains":
      for (let l = 0; l < 4; l++) n.add(d(new P(0.055, 0.012, 6, 12), t, [-0.12 + l * 0.075, 0.075, 0], [l % 2 ? Math.PI / 3 : Math.PI / 2, 0, 0]));
      break;
    case "artifact_hourglass":
      c(0.105, 0.105, 0.025, a, 0, 0.035), c(0.105, 0.105, 0.025, a, 0, 0.29), n.add(d(new r.ConeGeometry(0.085, 0.12, 12), t, [0, 0.105, 0])), n.add(d(new r.ConeGeometry(0.085, 0.12, 12), t, [0, 0.22, 0], [Math.PI, 0, 0]));
      break;
    case "artifact_chalice":
      c(0.085, 0.085, 0.025, a, 0, 0.035), c(0.025, 0.035, 0.1, a, 0, 0.095), n.add(d(j([[0, 0.14], [0.06, 0.14], [0.1, 0.2], [0.11, 0.27], [0.09, 0.27], [0.07, 0.2], [0, 0.18]], 16), t));
      break;
    case "artifact_horn":
      n.add(d(new r.ConeGeometry(0.11, 0.28, 12, 1, !0), t, [0, 0.13, 0], [0, 0, -0.8])), n.add(d(new P(0.105, 0.012, 6, 16), a, [0.1, 0.23, 0], [0, 0, -0.8]));
      break;
    case "artifact_bell":
      n.add(d(j([[0, 0.04], [0.13, 0.04], [0.1, 0.09], [0.075, 0.22], [0.035, 0.26], [0, 0.26]], 16), t)), n.add(d(new P(0.035, 0.01, 6, 12), a, [0, 0.28, 0]));
      break;
    case "artifact_lantern":
    case "artifact_censer":
      c(0.1, 0.12, 0.045, o, 0, 0.04), c(0.09, 0.1, 0.16, t, 0, 0.14), c(0.11, 0.08, 0.045, o, 0, 0.24), n.add(d(new P(0.075, 0.012, 6, 14, Math.PI), a, [0, 0.265, 0]));
      for (const l of [-0.065, 0.065]) i(0.018, 0.15, 0.018, o, l, 0.14, 0.06);
      break;
    case "spirit_bow":
      n.add(d(new P(0.16, 0.015, 6, 20, Math.PI), t, [0, 0.1, 0], [Math.PI / 2, 0, 0])), i(0.018, 0.018, 0.31, a, -2e-3, 0.1);
      break;
    case "holy_tome":
      i(0.23, 0.07, 0.29, t, 0, 0.065), i(0.025, 0.015, 0.25, a, -0.08, 0.11), i(0.025, 0.015, 0.14, a, 0.03, 0.11), i(0.1, 0.015, 0.025, a, 0.03, 0.11);
      break;
    case "cloak_of_shadows":
      i(0.27, 0.05, 0.3, t, 0, 0.055), n.add(d(new p(0.09, 10, 8), t, [0, 0.1, -0.09], void 0, [1, 0.5, 0.8]));
      break;
    case "lore_page":
      i(0.22, 0.015, 0.29, t, 0, 0.03);
      for (let l = 0; l < 3; l++) i(0.13 - l * 0.02, 6e-3, 0.01, s, 0, 0.041, -0.07 + l * 0.06);
      break;
    case "throwing_knife":
    case "fishing_spear": {
      const l = e === "fishing_spear";
      n.add(d(new I(0.012, 0.015, l ? 0.4 : 0.13, 8), s, [0, 0.07, 0], [Math.PI / 2, 0, 0])), n.add(d(new r.ConeGeometry(l ? 0.035 : 0.05, l ? 0.12 : 0.2, 4), t, [0, 0.07, l ? -0.24 : -0.13], [-Math.PI / 2, 0, 0]));
      break;
    }
    case "pickaxe":
      n.add(d(new I(0.018, 0.022, 0.42, 8), s, [0, 0.06, 0], [Math.PI / 2, 0, 0]));
      for (const l of [-1, 1]) n.add(d(new r.ConeGeometry(0.045, 0.19, 8), t, [l * 0.095, 0.07, -0.17], [0, 0, -l * Math.PI / 2]));
      break;
    case "throwing_bola":
      for (const l of [-0.12, 0.12]) n.add(d(new p(0.055, 10, 8), t, [l, 0.07, 0]));
      n.add(d(new I(9e-3, 9e-3, 0.24, 6), s, [0, 0.07, 0], [0, 0, Math.PI / 2]));
      break;
    case "smoke_bomb":
      n.add(d(new p(0.11, 12, 8), s, [0, 0.12, 0])), n.add(d(new I(0.012, 0.012, 0.065, 6), a, [0, 0.24, 0], [0, 0, 0.3]));
      break;
    case "caltrops":
      for (const l of [-0.08, 0.08]) n.add(d(new r.ConeGeometry(0.05, 0.15, 4), o, [l, 0.08, 0]));
      break;
  }
  return n;
}
function Xn(e, t) {
  const n = new r.Group();
  n.name = `ground:${e}`;
  const o = _("found_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), a = _("found_iron", () => new r.MeshStandardMaterial({ color: 5264734, metalness: 0.7, roughness: 0.45 })), s = _("found_dark", () => new r.MeshStandardMaterial({ color: 2762022, roughness: 0.85 })), i = _("found_clay", () => new r.MeshStandardMaterial({ color: 9198140, roughness: 0.8 })), c = (u, M, m, y, v, S) => n.add(d(new g(u, M, m), y, v, S)), l = (u, M, m, y, v, S) => n.add(d(new I(u, M, m, 14), y, v, S)), h = (u, M, m, y, v) => n.add(d(new P(u, M, 6, 18), m, y, v)), w = [Math.PI / 2, 0, 0], f = (u) => {
    l(0.15, 0.09, 0.1, i, [0, 0.07, 0]), l(0.135, 0.135, 0.015, u, [0, 0.122, 0]);
  };
  switch (e) {
    case "artifact_drain_lantern":
      l(0.12, 0.12, 0.05, o, [0, 0.04, 0]), l(0.085, 0.085, 0.17, t, [0, 0.14, 0]), l(0.05, 0.12, 0.08, o, [0, 0.26, 0]);
      for (let u = 0; u < 4; u++) l(0.011, 0.011, 0.18, o, [Math.cos(u * 1.571 + 0.78) * 0.1, 0.14, Math.sin(u * 1.571 + 0.78) * 0.1]);
      h(0.05, 0.011, a, [0, 0.33, 0]);
      break;
    case "artifact_turnkey_buckler":
      c(0.3, 0.05, 0.34, a, [0, 0.06, 0]), l(0.045, 0.045, 0.03, s, [0, 0.095, -0.03]), c(0.03, 0.03, 0.09, s, [0, 0.095, 0.05]), h(0.06, 9e-3, o, [0.17, 0.08, 0.14], w);
      for (const u of [0.3, 0.9, 1.5]) c(0.02, 0.012, 0.12, o, [0.17 + Math.sin(u) * 0.09, 0.07, 0.14 + Math.cos(u) * 0.09], [0, u, 0]);
      break;
    case "artifact_porcelain_insulator":
    case "artifact_cracked_insulator":
      for (let u = 0; u < 3; u++) l(0.075 - u * 0.012, 0.115 - u * 0.015, 0.06, t, [0, 0.05 + u * 0.075, 0]);
      if (l(0.03, 0.03, 0.06, o, [0, 0.27, 0]), e === "artifact_cracked_insulator") for (let u = 0; u < 4; u++) c(0.012, 0.075, 0.02, s, [u % 2 ? 0.02 : -0.02, 0.05 + u * 0.05, 0.1 - u * 0.012], [0, 0, u % 2 ? 0.6 : -0.6]);
      break;
    case "surveyors_chalk":
      l(0.03, 0.03, 0.24, t, [-0.04, 0.05, 0], [Math.PI / 2, 0, 0.5]), l(0.028, 0.028, 0.17, t, [0.06, 0.05, 0.03], [Math.PI / 2, 0, -0.4]), n.add(d(new r.ConeGeometry(0.04, 0.09, 12), o, [0.13, 0.055, -0.09], [Math.PI, 0, 0]));
      break;
    case "artifact_petition_seal":
      l(0.085, 0.1, 0.04, t, [0, 0.03, 0]), l(0.075, 0.075, 0.03, o, [0, 0.065, 0]), l(0.022, 0.035, 0.13, o, [0, 0.14, 0]), n.add(d(new p(0.045, 12, 8), o, [0, 0.23, 0]));
      break;
    case "coin_misstrike":
      l(0.13, 0.13, 0.025, t, [0, 0.13, 0], [1.2, 0, 0]), h(0.115, 0.01, o, [0, 0.135, 0.012], [1.2 - Math.PI / 2, 0, 0]);
      for (const u of [-0.035, 0.03]) for (let M = -1; M < 2; M++) c(0.018, 0.04, 0.012, o, [u + M * 0.022, 0.145 + u, 0.03]);
      break;
    case "glassroot_shard":
      for (const [u, M, m] of [[0, 0.32, 0.1], [-0.07, 0.21, 0.5], [0.075, 0.18, -0.55]]) n.add(d(new r.ConeGeometry(0.045, M, 6), t, [u, M / 2 + 0.01, 0], [0, 0, m]));
      break;
    case "glassroot_lamp":
      l(0.09, 0.11, 0.05, o, [0, 0.03, 0]);
      for (const [u, M, m] of [[0, 0.27, 0], [-0.045, 0.18, 0.35], [0.045, 0.18, -0.35]]) n.add(d(new r.ConeGeometry(0.04, M, 6), t, [u, 0.05 + M / 2, 0], [0, 0, m]));
      h(0.1, 0.01, o, [0, 0.13, 0], w);
      break;
    case "vigil_candle":
      l(0.12, 0.09, 0.03, o, [0, 0.03, 0]), l(0.05, 0.062, 0.2, t, [0, 0.14, 0]), l(6e-3, 6e-3, 0.04, s, [0, 0.26, 0]);
      break;
    case "wick_cordial":
      l(0.07, 0.085, 0.16, t, [0, 0.09, 0]), l(0.028, 0.05, 0.07, t, [0, 0.2, 0]), l(0.03, 0.03, 0.03, s, [0, 0.25, 0]), h(0.082, 9e-3, o, [0, 0.1, 0], w);
      break;
    case "keepers_charm":
      h(0.12, 0.012, o, [0, 0.13, 0], [Math.PI / 2 - 0.5, 0, 0]), l(0.04, 0.045, 0.12, t, [0, 0.08, 0]);
      for (const u of [0.05, 0.09]) h(0.046, 9e-3, s, [0, u, 0], w);
      l(5e-3, 5e-3, 0.035, s, [0, 0.155, 0]);
      break;
    case "stillglass_ward":
      h(0.13, 0.016, o, [0, 0.05, 0], w), n.add(d(new p(0.1, 16, 10), t, [0, 0.12, 0]));
      for (let u = 0; u < 3; u++) c(0.02, 0.1, 0.02, o, [Math.cos(u * 2.094) * 0.12, 0.08, Math.sin(u * 2.094) * 0.12]);
      break;
    case "lampblack_salt":
      f(s);
      for (const [u, M, m, y] of [[0, 0.13, 0, 0.055], [-0.05, 0.11, 0.03, 0.035], [0.05, 0.11, -0.03, 0.04]]) c(y, y, y, t, [u, M, m], [0.5, u * 20, 0.4]);
      break;
    case "artifact_ferrymans_tally":
      c(0.17, 0.035, 0.3, t, [0, 0.045, 0], [0, 0.35, 0]);
      for (let u = 0; u < 5; u++) c(0.045, 0.012, 0.012, o, [-0.03 + u * 0.012, 0.067, -0.09 + u * 0.04], [0, 0.35, 0]);
      break;
    case "food_conservatory_tea":
      l(0.09, 0.065, 0.12, i, [0, 0.08, 0]), l(0.078, 0.078, 0.01, t, [0, 0.142, 0]), h(0.04, 0.012, i, [0.105, 0.085, 0]);
      break;
    case "food_hearth_hardtack":
      for (let u = 0; u < 3; u++) c(0.22, 0.045, 0.22, t, [u * 0.012, 0.035 + u * 0.05, 0], [0, u * 0.35, 0]);
      for (const u of [-0.05, 0.05]) for (const M of [-0.05, 0.05]) l(0.01, 0.01, 8e-3, s, [u, 0.16, M]);
      break;
    case "food_ash_flatbread":
      l(0.16, 0.16, 0.03, t, [0, 0.03, 0]), l(0.145, 0.15, 0.03, t, [0.02, 0.065, 0.01]);
      for (let u = 0; u < 5; u++) l(0.018, 0.018, 6e-3, s, [Math.cos(u * 1.3) * 0.08, 0.083, Math.sin(u * 1.3) * 0.08]);
      break;
    default:
      return null;
  }
  return n;
}
function Kn(e, t) {
  const n = new r.Group();
  n.name = `ground:${e}`;
  const o = _("echo_iron", () => new r.MeshStandardMaterial({ color: 5264734, metalness: 0.7, roughness: 0.45 })), a = _("echo_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), s = _("echo_dark", () => new r.MeshStandardMaterial({ color: 3483935, roughness: 0.88 })), i = _("echo_cloth", () => new r.MeshStandardMaterial({ color: 9073492, roughness: 0.95 }));
  _("echo_clay", () => new r.MeshStandardMaterial({ color: 9198140, roughness: 0.8 }));
  const c = _("echo_ember", () => new r.MeshStandardMaterial({ color: 16757335, emissive: 14835738, emissiveIntensity: 0.9, roughness: 0.5 })), l = (m, y, v, S, x, C) => n.add(d(new g(m, y, v), S, x, C)), h = (m, y, v, S, x, C) => n.add(d(new I(m, y, v, 12), S, x, C)), w = (m, y, v, S) => n.add(d(new p(m, 12, 8), y, v, void 0, S)), f = (m, y, v, S, x) => n.add(d(new P(m, y, 6, 16), v, S, x)), u = () => {
    h(0.018, 0.028, 0.34, s, [0, 0.17, 0], [0, 0, 0.65]), f(0.026, 8e-3, a, [-0.08, 0.24, 0], [0, 0, 0.65]);
  }, M = [Math.PI / 2, 0, 0];
  switch (e) {
    case "throwing_hatchet":
      h(0.014, 0.018, 0.27, s, [0, 0.06, 0.02], M), l(0.13, 0.03, 0.085, t, [0.045, 0.065, -0.1]), l(0.02, 0.034, 0.12, t, [0.112, 0.065, -0.1]);
      break;
    case "grave_salt_pouch":
      w(0.1, i, [0, 0.085, 0], [1, 0.85, 1]), f(0.045, 0.012, s, [0, 0.16, 0], M), w(0.045, t, [0, 0.17, 0], [1, 0.6, 1]);
      break;
    case "oil_hunters":
      l(0.17, 0.11, 0.12, o, [0, 0.065, 0]), l(0.175, 0.03, 0.125, t, [0, 0.13, 0]), h(0.02, 0.02, 0.05, a, [0.05, 0.165, 0]);
      break;
    case "oil_spitfire":
      n.add(d(j([[0, 0.02], [0.06, 0.02], [0.075, 0.07], [0.055, 0.16], [0.024, 0.2], [0.024, 0.25], [0, 0.25]], 14), t)), f(0.03, 9e-3, a, [0, 0.21, 0], M), w(0.026, c, [0, 0.265, 0]);
      break;
    case "artifact_tidestone":
      n.add(d(new r.IcosahedronGeometry(0.13, 1), t, [0, 0.12, 0], void 0, [1.15, 0.75, 0.95])), f(0.15, 0.01, a, [0, 0.09, 0], M), f(0.09, 8e-3, a, [0, 0.19, 0], M);
      break;
    case "artifact_dusk_mirror":
      h(0.13, 0.13, 0.018, t, [0, 0.19, 0], [1.25, 0, 0]), f(0.135, 0.018, a, [0, 0.19, 0], [-0.32, 0, 0]), h(0.016, 0.022, 0.13, s, [0, 0.035, 0.035], [-0.32, 0, 0]);
      break;
    case "artifact_votive":
      h(0.11, 0.07, 0.08, a, [0, 0.05, 0]), h(0.045, 0.05, 0.13, t, [0, 0.14, 0]), n.add(d(new k(0.024, 0.08, 8), c, [0, 0.245, 0]));
      break;
    case "wand_tides":
      u(), w(0.05, t, [-0.11, 0.28, 0], [0.85, 1.25, 0.85]);
      break;
    case "wand_dawn":
      u(), w(0.04, c, [-0.11, 0.275, 0]), f(0.065, 8e-3, t, [-0.11, 0.275, 0]);
      break;
    case "wand_hush":
      u(), f(0.045, 0.014, t, [-0.115, 0.28, 0], [0, 0.5, 0]);
      break;
    default:
      return null;
  }
  return n;
}
const T0 = [Math.PI / 2, 0, 0], pe = () => _("worn_iron", () => new r.MeshStandardMaterial({ color: 5659492, metalness: 0.7, roughness: 0.45 })), N0 = () => _("worn_brass", () => new r.MeshStandardMaterial({ color: 11568192, metalness: 0.75, roughness: 0.35 })), U0 = () => _("worn_dark", () => new r.MeshStandardMaterial({ color: 3089952, roughness: 0.9 })), Zn = () => _("worn_sole", () => new r.MeshStandardMaterial({ color: 3877405, roughness: 0.88 })), xe = () => _("worn_bone", () => new r.MeshStandardMaterial({ color: 15327176, roughness: 0.6 })), Dt = () => _("worn_glow", () => new r.MeshStandardMaterial({ color: 16767370, emissive: 15897903, emissiveIntensity: 0.9, roughness: 0.4 })), Et = () => _("worn_pane", () => new r.MeshStandardMaterial({ color: 1520186, roughness: 0.2, metalness: 0.3 }));
function Je() {
  const e = new r.Group();
  return {
    g: e,
    box: (t, n, o, a, s, i) => e.add(d(new g(t, n, o), a, s, i)),
    cyl: (t, n, o, a, s, i, c) => e.add(d(new I(t, n, o, 14), a, s, i, c)),
    ball: (t, n, o, a) => e.add(d(new p(t, 14, 10), n, o, void 0, a)),
    /** The top of a sphere: `cover` 0.5 is half of it. */
    dome: (t, n, o, a = 0.5, s) => e.add(d(new p(t, 16, 10, 0, Math.PI * 2, 0, Math.PI * a), n, o, void 0, s)),
    ring: (t, n, o, a, s, i) => e.add(d(new P(t, n, 8, 20), o, a, s, i)),
    cone: (t, n, o, a, s) => e.add(d(new k(t, n, 10), o, a, s))
  };
}
function an(e, t) {
  const n = Je();
  switch (e) {
    case "helm_diver":
      n.dome(0.19, t, [0, 0, 0], 0.72), n.ring(0.078, 0.018, N0(), [0, 0.01, 0.178]), n.cyl(0.074, 0.074, 0.03, Et(), [0, 0.01, 0.178], T0), n.ring(0.165, 0.022, N0(), [0, -0.115, 0], T0), n.cyl(0.02, 0.028, 0.05, N0(), [0, 0.2, 0]);
      break;
    case "cap_lamplighter":
      n.dome(0.172, t, [0, 0.03, 0], 0.5, [1.04, 0.8, 1.08]), n.cyl(0.13, 0.14, 0.016, U0(), [0, 0.04, 0.115], [0.18, 0, 0], [1, 1, 0.8]), n.box(0.05, 0.06, 0.04, N0(), [0, 0.105, 0.155]), n.ball(0.021, Dt(), [0, 0.105, 0.18]);
      break;
    case "hat_watchman":
      n.dome(0.172, t, [0, 0.03, 0], 0.5, [1, 0.95, 1]), n.cyl(0.19, 0.285, 0.045, t, [0, 0.035, 0]), n.ring(0.178, 0.011, N0(), [0, 0.066, 0], T0);
      break;
    case "helm_pit":
      n.dome(0.176, t, [0, 0.015, 0], 0.52), n.box(0.034, 0.03, 0.3, U0(), [0, 0.18, 0]), n.ring(0.175, 0.014, U0(), [0, 0.015, 0], T0), n.cyl(0.042, 0.036, 0.04, pe(), [0, 0.085, 0.175], T0), n.ball(0.03, Dt(), [0, 0.085, 0.19], [1, 1, 0.5]);
      break;
    case "circlet_rodwright":
      n.ring(0.158, 0.013, t, [0, 0.055, 0], T0), n.g.add(d(new r.OctahedronGeometry(0.036), t, [0, 0.085, 0.158]));
      for (const o of [-0.08, 0.08]) n.cone(0.012, 0.055, t, [o, 0.09, 0.135]);
      break;
    case "mask_court":
      n.g.add(d(new p(0.163, 18, 12, Math.PI * 0.14, Math.PI * 0.72, Math.PI * 0.3, Math.PI * 0.4), xe(), [0, 0, 6e-3]));
      for (const o of [-0.055, 0.055]) n.ball(0.024, Et(), [o, 0.015, 0.152], [1.25, 0.6, 0.5]);
      n.cone(0.02, 0.05, xe(), [0, -0.02, 0.17], [1.3, 0, 0]), n.ring(0.158, 8e-3, t, [0, 0.03, 0], T0);
      break;
    case "veil_ash":
      n.dome(0.176, t, [0, 0.01, -5e-3], 0.5), n.g.add(d(new I(0.176, 0.225, 0.22, 24, 1, !0, 0.75, Math.PI * 2 - 1.5), Wt(t), [0, -0.09, -0.01])), n.ring(0.172, 0.012, U0(), [0, 0.06, 0], T0);
      break;
    case "hood_gloam":
      n.g.add(d(new p(0.19, 20, 14, Math.PI / 2 + 0.66, Math.PI * 2 - 1.32, 0, Math.PI * 0.8), Wt(t), [0, 0.015, -0.025], void 0, [1.02, 1.04, 1.12])), n.cone(0.09, 0.2, t, [0, 0.13, -0.15], [-0.9, 0, 0]), n.ball(0.145, _("worn_shadow", () => new r.MeshBasicMaterial({ color: 460300 })), [0, 0, 0.012]);
      break;
    default:
      return null;
  }
  return n.g;
}
const Ot = /* @__PURE__ */ new WeakMap();
function Wt(e) {
  let t = Ot.get(e);
  return t || (t = e.clone(), t.side = r.DoubleSide, Ot.set(e, t)), t;
}
function mt(e, t) {
  const n = Je(), o = e === "gauntlets_tanner" || e === "mitts_furnace" || e === "gloves_linesman", a = o ? 0.056 : 0.05;
  n.ball(a, t, [0, 4e-3, 0], [1, 0.95, 0.85]);
  for (let s = 0; s < 4; s++) n.ball(a * 0.36, t, [(s - 1.5) * a * 0.52, -a * (s === 0 || s === 3 ? 0.95 : 1.1), 0.012], [0.85, 1.7, 1]);
  if (n.ball(a * 0.36, t, [a * 0.95, -a * 0.25, 0.022], [0.85, 1.6, 1]), n.cyl(o ? 0.068 : 0.054, 0.048, o ? 0.075 : 0.05, t, [0, 0.055, -0.012], [-0.3, 0, 0]), e === "mitts_rimed" && n.ring(0.055, 0.014, xe(), [0, 0.078, -0.02], [Math.PI / 2 - 0.3, 0, 0]), e === "mitts_furnace" && n.box(0.07, 0.05, 0.02, U0(), [0, 0, 0.045]), e === "wraps_fighter") for (const s of [-0.02, 0.012, 0.045]) n.ring(0.053, 7e-3, xe(), [0, s, 0], [Math.PI / 2 + 0.25, 0, 0]);
  if (e === "gloves_linesman" && n.ring(0.066, 9e-3, N0(), [0, 0.085, -0.022], [Math.PI / 2 - 0.3, 0, 0]), e === "grips_pikeman" && n.box(0.085, 0.026, 0.03, pe(), [0, -0.012, 0.036]), e === "gloves_cutpurse") for (const s of [-0.025, 0, 0.025]) n.ball(0.014, xe(), [s, -0.078, 0.014]);
  if (e === "gloves_herbalist") for (const s of [-0.02, 0.02]) n.cone(0.014, 0.05, t, [s, 0.1, 0.02], [0.5, 0, s * 12]);
  return n.g;
}
function sn(e, t) {
  const n = Je();
  if (e === "sandals_pilgrim") {
    n.box(0.1, 0.018, 0.17, Zn(), [0, -0.082, 0.026]);
    for (const a of [0, 0.055]) n.ring(0.052, 9e-3, t, [0, -0.052, a], void 0, [1, 0.75, 1]);
    return n.ring(0.056, 8e-3, t, [0, 0, 0], T0), n.g;
  }
  const o = e === "waders_cistern" ? 0.15 : e === "slippers_duelling" ? 0 : 0.085;
  if (n.ball(0.058, t, [0, -0.052, 0.034], [0.98, 0.62, 1.55]), o && n.cyl(o > 0.1 ? 0.074 : 0.066, 0.056, o, t, [0, o / 2 - 0.04, 0]), (e === "boots_hobnailed" || e === "boots_sapper") && n.box(0.108, e === "boots_sapper" ? 0.032 : 0.02, 0.176, e === "boots_sapper" ? t : pe(), [0, -0.084, 0.028]), e === "boots_hobnailed" && n.ball(0.034, pe(), [0, -0.055, 0.1], [1.2, 0.8, 0.8]), e === "boots_courier") for (const a of [-1, 1]) n.cone(0.026, 0.11, xe(), [a * 0.078, 0.03, -0.035], [-0.9, 0, a * -0.5]);
  return e === "boots_gravedigger" && n.ring(0.066, 0.012, U0(), [0, 0.04, 0], T0), e === "waders_cistern" && n.ring(0.074, 0.01, U0(), [0, 0.108, 0], T0), e === "soles_soft" && n.ring(0.066, 0.014, t, [0, 0.03, 0], T0), e === "slippers_duelling" && n.ball(0.016, N0(), [0, -0.022, 0.085]), n.g;
}
function Jn(e, t, n) {
  const o = new r.Group();
  if (o.name = `ground:${e}`, t === "head") {
    const s = an(e, n);
    return s ? (s.position.y = e === "helm_diver" ? 0.15 : e === "mask_court" ? 0.13 : 0.1, e === "mask_court" && (s.rotation.x = -0.35), s.scale.setScalar(0.92), o.add(s), o) : null;
  }
  if (t === "hands" || t === "feet") {
    for (const s of [-1, 1]) {
      const i = t === "hands" ? mt(e, n) : sn(e, n);
      t === "hands" ? (i.position.set(s * 0.085, 0.075, s * 0.02), i.rotation.set(-1.15, s * 0.25, 0)) : (i.position.set(s * 0.085, 0.13, s * 0.02 - 0.03), i.rotation.y = s * 0.16), i.scale.setScalar(1.35), o.add(i);
    }
    return o;
  }
  const a = Je();
  switch (e) {
    case "artifact_rimeheart":
      a.g.add(d(new r.IcosahedronGeometry(0.105, 0), n, [-0.035, 0.19, 0], [0.3, 0.2, 0])), a.g.add(d(new r.IcosahedronGeometry(0.085, 0), n, [0.06, 0.175, 0.01], [0.6, 0.9, 0])), a.cone(0.085, 0.16, n, [5e-3, 0.085, 0], [Math.PI, 0, 0]);
      break;
    case "artifact_coilspring":
      for (let s = 0; s < 5; s++) a.ring(0.085 - s * 8e-3, 0.013, n, [0, 0.05 + s * 0.045, 0], [Math.PI / 2 + 0.14, 0, 0]);
      a.cyl(0.016, 0.016, 0.28, pe(), [0, 0.15, 0]), a.ball(0.03, N0(), [0, 0.3, 0]);
      break;
    case "artifact_adderstone":
      a.ring(0.085, 0.052, _("worn_pebble", () => new r.MeshStandardMaterial({ color: 6253394, roughness: 0.75 })), [0, 0.13, 0], [0.25, 0, 0], [1.1, 0.95, 0.8]), a.ring(0.052, 0.01, n, [0, 0.142, 0.03], [0.25, 0, 0]), a.ring(0.1, 7e-3, U0(), [0, 0.225, 0]);
      break;
    case "artifact_still_head":
      a.ball(0.1, n, [0, 0.12, 0], [1, 0.85, 1]), a.cyl(0.026, 0.055, 0.1, n, [0, 0.23, 0]), a.cyl(0.014, 0.024, 0.2, n, [0.09, 0.235, 0], [0, 0, -1.95]), a.ring(0.098, 0.01, pe(), [0, 0.075, 0], T0);
      break;
    case "artifact_gallows_token":
      a.cyl(0.115, 0.115, 0.024, _("worn_lead", () => new r.MeshStandardMaterial({ color: 8357263, metalness: 0.4, roughness: 0.6 })), [0, 0.14, 0], [1.2, 0, 0]), a.ring(0.115, 0.013, n, [0, 0.14, 0], [-0.37, 0, 0]), a.box(0.016, 0.12, 0.012, n, [-0.03, 0.142, 0.018], [-0.37, 0, 0]), a.box(0.075, 0.016, 0.012, n, [0, 0.195, -2e-3], [-0.37, 0, 0]);
      break;
    case "artifact_plumb_bob":
      a.cone(0.062, 0.17, n, [0, 0.12, 0], [Math.PI, 0, 0]), a.cyl(0.03, 0.062, 0.035, N0(), [0, 0.222, 0]), a.ring(0.022, 7e-3, pe(), [0, 0.258, 0]), a.cyl(4e-3, 4e-3, 0.1, U0(), [0, 0.32, 0]);
      break;
    default:
      return null;
  }
  return o.add(a.g), o;
}
const ue = 0.6, re = 0.4, x0 = 0.032, Ie = 0.035, We = 0.3, se = ue + 0.012, P0 = re + 0.012, B0 = 0.03, Ye = 0.1, Qn = 0.022, be = 0.024, E0 = 0.185, eo = [We, -re / 2 - 6e-3], Xe = -1.82, rn = -0.82, L0 = (P0 * P0 / 4 + Ye * Ye) / (2 * Ye), z0 = Math.asin(P0 / 2 / L0), g0 = 6e-3 + re / 2, to = B0 + Ye - L0, fe = 0.16, Ke = 0.4, cn = 0.5, va = fe + Ke + cn, Ia = fe + 0.05;
function Pa(e) {
  if (e <= 0) return 0;
  const t = -0.06;
  if (e < fe) {
    const a = e / fe;
    return t * (a * a * (3 - 2 * a)) + Math.sin(a * Math.PI) * -0.012;
  }
  const n = -0.07;
  if (e < fe + Ke) {
    const a = (e - fe) / Ke, s = a * a * (2 - a);
    return t + (Xe + n - t) * s;
  }
  const o = e - fe - Ke;
  return o >= cn ? Xe : Xe + n * Math.exp(-7 * o) * Math.cos(o * 19);
}
let Ve = null;
function Ft(e, t, n) {
  const o = Math.PI * 2;
  return Math.sin(o * (e * 2 + n * 0.37) + Math.sin(o * (t * 1 + n)) * 1.3) * 0.5 + Math.sin(o * (e * 5 + t * 1 + n * 1.7)) * 0.3 + Math.sin(o * (e * 11 - t * 2 + n * 2.3)) * 0.2;
}
function no() {
  if (Ve) return Ve;
  const e = 256, t = 256, n = new Uint8Array(e * t * 4), o = new Uint8Array(e * t * 4), a = new Float32Array(e * t), s = new Float32Array(e * t);
  let i = 7;
  const c = () => (i = i * 16807 % 2147483647) / 2147483647, l = Array.from({ length: 5 }, () => ({ u: c(), v: c(), r: 0.025 + c() * 0.03 })), h = new Float32Array(t);
  for (let f = 0; f < t; f++) h[f] = c();
  for (let f = 0; f < 2; f++) for (let u = 0; u < t; u++) h[u] = (h[u] * 2 + h[(u + 1) % t] + h[(u + t - 1) % t]) / 4;
  for (let f = 0; f < t; f++)
    for (let u = 0; u < e; u++) {
      const M = u / e, m = f / t;
      let y = Ft(M, m, 1) * 6e-3 + Ft(M * 0.5, m, 4) * 4e-3, v = 0;
      for (const E of l) {
        let W = M - E.u, R = m - E.v;
        W -= Math.round(W), R -= Math.round(R);
        const G = Math.hypot(W * 0.45, R);
        if (G < E.r * 3) {
          const L = Math.max(0, 1 - G / (E.r * 3));
          y += (R >= 0 ? 1 : -1) * L * L * E.r * 0.7, G < E.r * 0.45 && (v = Math.max(v, 1 - G / (E.r * 0.45)));
        }
      }
      const S = m + y, x = h[(Math.floor(S * t) % t + t) % t], C = Math.pow(Math.abs(Math.sin(S * 19 * Math.PI + x * 2.2)), 14), z = Math.sin(Math.PI * 2 * m * 3 + 0.7) * 0.5 + Math.sin(Math.PI * 2 * m * 7 + 2.1) * 0.25, A = c(), T = 0.8 + z * 0.07 + (x - 0.5) * 0.22 - C * 0.13 - v * 0.3 + (A - 0.5) * 0.04;
      s[f * e + u] = T, a[f * e + u] = 0.6 + (x - 0.5) * 0.3 - C * 0.25 - v * 0.2 + (A - 0.5) * 0.05;
    }
  for (let f = 0; f < 46; f++) {
    const u = c() * e, M = c() * t, m = 8 + c() * 40, y = (c() - 0.5) * 0.9, v = c() < 0.7;
    for (let S = 0; S < m; S++) {
      const x = Math.floor(u + Math.cos(y) * S + e) % e, z = Math.floor(M + Math.sin(y) * S + t) % t * e + x;
      s[z] += v ? 0.1 : -0.1, a[z] -= 0.18;
    }
  }
  for (let f = 0; f < t; f++) {
    const u = (f + t - 1 & t - 1) * e, M = f * e, m = (f + 1 & t - 1) * e;
    for (let y = 0; y < e; y++) {
      const v = M + y, S = v * 4, x = s[v] < 0 ? 0 : s[v] > 1 ? 1 : s[v];
      n[S] = 255 * x + 0.5 | 0, n[S + 1] = 255 * x * 0.93 + 0.5 | 0, n[S + 2] = 255 * x * 0.84 + 0.5 | 0, n[S + 3] = 255;
      const C = y + e - 1 & e - 1, z = y + 1 & e - 1, A = (a[M + C] - a[M + z]) * 2.2, T = (a[u + y] - a[m + y]) * 2.2, E = 1 / Math.sqrt(A * A + T * T + 1);
      o[S] = (A * E * 0.5 + 0.5) * 255 + 0.5 | 0, o[S + 1] = (T * E * 0.5 + 0.5) * 255 + 0.5 | 0, o[S + 2] = (E * 0.5 + 0.5) * 255 + 0.5 | 0, o[S + 3] = 255;
    }
  }
  const w = (f, u) => {
    const M = new r.DataTexture(f, e, t, r.RGBAFormat);
    return M.wrapS = M.wrapT = r.RepeatWrapping, M.magFilter = r.LinearFilter, M.minFilter = r.LinearMipmapLinearFilter, M.generateMipmaps = !0, M.anisotropy = 4, u && (M.colorSpace = r.SRGBColorSpace), M.needsUpdate = !0, M;
  };
  return Ve = { map: w(n, !0), normal: w(o, !1) }, Ve;
}
function oo() {
  const e = no();
  return {
    oak: _("chest_oak", () => new r.MeshStandardMaterial({ color: 8808522, map: e.map, normalMap: e.normal, normalScale: new r.Vector2(0.55, 0.55), roughness: 0.82 })),
    darkOak: _("chest_oak_dark", () => new r.MeshStandardMaterial({ color: 5126696, map: e.map, normalMap: e.normal, normalScale: new r.Vector2(0.45, 0.45), roughness: 0.9 })),
    // forged iron, blackened and dull: enough metalness to catch a torch, rough enough not to shine
    iron: _("chest_iron", () => new r.MeshStandardMaterial({ color: 5592666, metalness: 0.6, roughness: 0.5 })),
    // weathered bronze, not polished gold
    bronze: _("chest_bronze", () => new r.MeshStandardMaterial({ color: 9861194, metalness: 0.68, roughness: 0.42 })),
    hole: _("chest_keyhole", () => new r.MeshBasicMaterial({ color: 657414 }))
  };
}
function ao() {
  return {
    flesh: _("mimic_flesh", () => new r.MeshStandardMaterial({ color: 3804436, roughness: 0.4 })),
    gum: _("mimic_gum", () => new r.MeshStandardMaterial({ color: 8005168, roughness: 0.34 })),
    tongue: _("mimic_tongue2", () => new r.MeshStandardMaterial({ color: 9316918, roughness: 0.3 })),
    tooth: _("mimic_tooth", () => new r.MeshStandardMaterial({ color: 13812894, roughness: 0.45 })),
    eye: _("mimic_eye", () => new r.MeshStandardMaterial({ color: 16734780, emissive: 14168092, emissiveIntensity: 1.3, roughness: 0.3 }))
  };
}
function gt(e, t, n) {
  const o = e.attributes.position, a = e.attributes.normal, s = new Float32Array(o.count * 2), i = n * 0.618 % 1, c = n * 0.371 % 1;
  for (let l = 0; l < o.count; l++) {
    const h = [o.getX(l), o.getY(l), o.getZ(l)], w = [Math.abs(a.getX(l)), Math.abs(a.getY(l)), Math.abs(a.getZ(l))], f = t === "x" ? 0 : 2, u = t === "x" ? 2 : 0, M = w[1] >= w[u] ? h[u] : h[1];
    s[l * 2] = h[f] / 0.62 + i, s[l * 2 + 1] = M / 0.26 + c;
  }
  return e.setAttribute("uv", new r.BufferAttribute(s, 2)), e;
}
function J(e, t, n = 0, o = 0, a = 0) {
  const s = new r.Mesh(e, t);
  return s.position.set(n, o, a), s;
}
function Pe(e, t, n, o, a, s, i, c, l) {
  const h = new g(t, n, o);
  return h.translate(a, s, i), J(gt(h, c, l), e);
}
function Fe(e, t) {
  return [g0 + Math.sin(e) * t, to + Math.cos(e) * t];
}
function ht(e, t, n, o, a, s, i) {
  const c = Math.max(3, Math.ceil((t - e) / 0.07)), l = new r.Shape();
  i = Math.max(i, 8e-4);
  const h = i;
  for (let f = 0; f <= c; f++) {
    const u = e + h / o + (t - e - 2 * h / o) * f / c, [M, m] = Fe(u, o - h);
    f === 0 ? l.moveTo(M, m) : l.lineTo(M, m);
  }
  for (let f = c; f >= 0; f--) {
    const u = e + h / n + (t - e - 2 * h / n) * f / c, [M, m] = Fe(u, n + h);
    l.lineTo(M, m);
  }
  l.closePath();
  const w = new r.ExtrudeGeometry(l, {
    depth: Math.max(1e-3, a - 2 * i),
    bevelEnabled: !0,
    bevelThickness: i,
    bevelSize: i,
    bevelSegments: 1,
    curveSegments: 1
  });
  return w.translate(0, 0, -(a - 2 * i) / 2), w.rotateY(-Math.PI / 2), w.translate(s, 0, 0), so(w);
}
function so(e) {
  e.deleteAttribute("uv");
  const t = tn(e, 0.6);
  return e.dispose(), t;
}
function ro(e, t) {
  const o = new r.Shape(), a = g0 - P0 / 2 + 4e-3, s = g0 + P0 / 2 - 4e-3;
  o.moveTo(a, 4e-3), o.lineTo(s, 4e-3);
  const i = 14;
  for (let l = 0; l <= i; l++) {
    const h = z0 - 2 * z0 * l / i, [w, f] = Fe(h, L0 - 4e-3);
    o.lineTo(Math.min(s, Math.max(a, w)), Math.max(B0, f));
  }
  o.closePath();
  const c = new r.ExtrudeGeometry(o, { depth: e - 2 * 4e-3, bevelEnabled: !0, bevelThickness: 4e-3, bevelSize: 4e-3, bevelSegments: 1, curveSegments: 1 });
  return c.translate(0, 0, -0.016 / 2), c.rotateY(-Math.PI / 2), c.translate(t, 0, 0), tn(c, 0.6);
}
const io = () => new r.SphereGeometry(65e-4, 7, 3, 0, Math.PI * 2, 0, Math.PI / 2);
function te(e, t, n, o, a) {
  const s = new r.Mesh(io(), e);
  return s.position.set(t, n, o), a === "z+" ? s.rotation.x = Math.PI / 2 : a === "z-" ? s.rotation.x = -Math.PI / 2 : a === "x+" ? s.rotation.z = -Math.PI / 2 : a === "x-" && (s.rotation.z = Math.PI / 2), s;
}
function Ht(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e.children) {
    const o = n;
    !o.isMesh || o.children.length || Object.keys(o.userData).length || Array.isArray(o.material) || (t.get(o.material) ?? t.set(o.material, []).get(o.material)).push(o);
  }
  for (const [n, o] of t) {
    if (o.length < 2) continue;
    const a = o.map((c) => {
      c.updateMatrix();
      let l = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone();
      for (const h of Object.keys(l.attributes)) h !== "position" && h !== "normal" && h !== "uv" && l.deleteAttribute(h);
      return l.attributes.uv || l.setAttribute("uv", new r.BufferAttribute(new Float32Array(l.attributes.position.count * 2), 2)), l.applyMatrix4(c.matrix), l;
    }), s = co(a);
    for (const c of o)
      e.remove(c), c.geometry.dispose();
    for (const c of a) c.dispose();
    const i = new r.Mesh(s, n);
    i.castShadow = !0, i.receiveShadow = !0, e.add(i);
  }
}
function co(e) {
  let t = 0;
  for (const c of e) t += c.attributes.position.count;
  const n = new Float32Array(t * 3), o = new Float32Array(t * 3), a = new Float32Array(t * 2);
  let s = 0;
  for (const c of e) {
    const l = c.attributes.position.count;
    n.set(c.attributes.position.array, s * 3), o.set(c.attributes.normal.array, s * 3), a.set(c.attributes.uv.array, s * 2), s += l;
  }
  const i = new r.BufferGeometry();
  return i.setAttribute("position", new r.BufferAttribute(n, 3)), i.setAttribute("normal", new r.BufferAttribute(o, 3)), i.setAttribute("uv", new r.BufferAttribute(a, 2)), i.computeBoundingSphere(), i;
}
function dn(e = {}) {
  const t = oo(), n = new r.Group();
  n.name = "chest";
  const o = new r.Group(), a = ue / 2, s = re / 2, i = We - Ie;
  let c = 1;
  o.add(Pe(t.darkOak, ue + 0.03, 0.026, re + 0.03, 0, 0.022, 0, "x", c++));
  for (const A of [-1, 1]) for (const T of [-1, 1]) o.add(Pe(t.darkOak, 0.075, 0.03, 0.075, A * (a - 0.02), 0.015, T * (s - 0.02), "x", c++));
  o.add(Pe(t.darkOak, ue - 2 * x0, 0.022, re - 2 * x0, 0, Ie + 0.011, 0, "x", c++));
  const l = 3, h = 3e-3, w = (i - h * (l - 1)) / l;
  for (let A = 0; A < l; A++) {
    const T = Ie + w / 2 + A * (w + h);
    for (const E of [-1, 1]) o.add(Pe(t.oak, ue, w, x0, 0, T, E * (s - x0 / 2), "x", c++));
    for (const E of [-1, 1]) o.add(Pe(t.oak, x0, w, re - 2 * x0 + 2e-3, E * (a - x0 / 2), T, 0, "z", c++));
  }
  const f = 4e-3, u = 0.05;
  for (const A of [-1, 1]) for (const T of [-1, 1]) {
    o.add(J(new g(u, i + 4e-3, f), t.iron, A * (a - u / 2 + 2e-3), Ie + i / 2, T * (s + f / 2))), o.add(J(new g(f, i + 4e-3, u), t.iron, A * (a + f / 2), Ie + i / 2, T * (s - u / 2 + 2e-3)));
    for (const E of [0.07, 0.165, 0.26])
      o.add(te(t.iron, A * (a - u / 2 + 6e-3), E, T * (s + f), T > 0 ? "z+" : "z-")), o.add(te(t.iron, A * (a + f), E, T * (s - u / 2 + 6e-3), A > 0 ? "x+" : "x-"));
  }
  for (const A of [-1, 1]) for (const T of [-1, 1]) {
    o.add(J(new g(0.032, i, f), t.iron, A * E0, Ie + i / 2, T * (s + f / 2)));
    for (const E of [0.075, 0.17]) o.add(te(t.iron, A * E0, E, T * (s + f), T > 0 ? "z+" : "z-"));
  }
  o.add(J(new g(ue - 0.1, 0.014, f), t.iron, 0, We - 9e-3, s + f / 2));
  const M = 0.238;
  o.add(J(new g(0.082, 0.088, 8e-3), t.bronze, 0, M, s + 6e-3)), o.add(J(new I(0.041, 0.041, 8e-3, 18, 1, !1, -Math.PI / 2, Math.PI), t.bronze, 0, M - 0.044, s + 6e-3)), o.children[o.children.length - 1].rotation.x = Math.PI / 2;
  for (const A of [-1, 1]) for (const T of [-1, 1]) o.add(te(t.bronze, A * 0.03, M + T * 0.033, s + 0.01, "z+"));
  o.add(J(new I(9e-3, 9e-3, 4e-3, 10), t.hole, 0, M - 0.01, s + 0.0105)), o.children[o.children.length - 1].rotation.x = Math.PI / 2, o.add(J(new r.BoxGeometry(7e-3, 0.02, 4e-3), t.hole, 0, M - 0.024, s + 0.0105)), o.add(J(new g(0.012, 0.022, 0.016), t.iron, 0, We - 0.026, s + 0.014));
  const [m, y] = eo;
  for (const A of [-1, 1]) {
    o.add(J(new g(0.05, 0.07, f), t.iron, A * E0, m - 0.036, -s - f / 2 - 1e-3));
    for (const T of [-0.022, 0.022]) {
      const E = J(new I(0.0105, 0.0105, 0.018, 10), t.iron, A * E0 + T, m, y);
      E.rotation.z = Math.PI / 2, o.add(E);
    }
    o.add(te(t.iron, A * E0, m - 0.05, -s - f - 1e-3, "z-"));
  }
  const v = new r.Group();
  v.name = "chestLid", v.position.set(0, m, y);
  const S = se - 2 * be;
  for (const A of [g0 - P0 / 2 + x0 / 2, g0 + P0 / 2 - x0 / 2]) v.add(Pe(t.oak, S + 2e-3, B0, x0, 0, B0 / 2, A, "x", c++));
  const x = 5, C = 35e-4 / L0;
  for (let A = 0; A < x; A++) {
    const T = -z0 + 2 * z0 * A / x + C / 2, E = -z0 + 2 * z0 * (A + 1) / x - C / 2, W = ht(T, E, L0 - Qn, L0, S + 4e-3, 0, 3e-3);
    v.add(J(gt(W, "x", c++), t.oak));
  }
  for (const A of [-1, 1]) {
    v.add(J(gt(ro(be, A * (se / 2 - be / 2)), "z", c++), t.oak)), v.add(J(ht(-z0 - 0.02, z0 + 0.02, L0 - 0.03, L0 + 4e-3, f + 2e-3, A * (se / 2 + 1e-3), 0), t.iron));
    for (const T of [-0.6, 0, 0.6].map((E) => E * z0)) {
      const [E, W] = Fe(T, L0 - 0.015);
      v.add(te(t.iron, A * (se / 2 + 4e-3), W, E, A > 0 ? "x+" : "x-"));
    }
    for (const T of [g0 - P0 / 2 - f / 2, g0 + P0 / 2 + f / 2]) v.add(J(new g(0.05, B0 + 4e-3, f), t.iron, A * (se / 2 - 0.023), B0 / 2, T));
  }
  for (const A of [-1, 1]) {
    v.add(J(ht(-z0 - 0.015, z0 + 0.015, L0 - 1e-3, L0 + 45e-4, 0.032, A * E0, 0), t.iron)), v.add(J(new g(0.032, B0 + 4e-3, f), t.iron, A * E0, B0 / 2, g0 + P0 / 2 + f / 2)), v.add(J(new g(0.032, B0 + 4e-3, f), t.iron, A * E0, B0 / 2, g0 - P0 / 2 - f / 2));
    const T = J(new I(0.0105, 0.0105, 0.024, 10), t.iron, A * E0, 0, 0);
    T.rotation.z = Math.PI / 2, v.add(T), v.add(J(new g(0.024, f, 0.014), t.iron, A * E0, 4e-3, 6e-3));
    for (const E of [-0.75, -0.25, 0.25, 0.75].map((W) => W * z0)) {
      const [W, R] = Fe(E, L0 + 45e-4), G = te(t.iron, A * E0, R, W, "y+");
      G.rotation.x = E, v.add(G);
    }
  }
  const z = g0 + P0 / 2;
  return v.add(J(new g(0.034, 0.064, 6e-3), t.bronze, 0, B0 - 0.03, z + 7e-3)), v.add(J(new g(0.014, 0.012, 7e-3), t.hole, 0, -0.026, z + 75e-4)), v.add(te(t.bronze, 0, B0 - 0.01, z + 0.01, "z+")), e.mouth && lo(o, v, e.eyeMat), Ht(o), Ht(v), n.add(o, v), n.userData.chestLid = v, { root: n, lid: v };
}
function lo(e, t, n) {
  const o = ao(), a = ue / 2 - x0, s = re / 2 - x0;
  let i = 3;
  const c = () => (i = (i * 9301 + 49297) % 233280) / 233280, l = (x, C, z, A, T, E, W, R = 0) => {
    const G = J(new p(C, 14, 10), x, z, A, T);
    return G.scale.set(...E), G.rotation.x = R, W.add(G), G;
  };
  l(o.flesh, 0.2, 0, 0.13, 0, [a / 0.2, 0.42, s / 0.2], e);
  const h = 0.02, w = We - 0.012, f = J(new I(h, h, a * 2 - 0.01, 10), o.gum, 0, w, s - 0.012);
  f.rotation.z = Math.PI / 2, f.scale.set(1, 1, 0.8), e.add(f);
  for (const x of [-1, 1]) {
    const C = J(new I(h, h, s * 1.7, 10), o.gum, x * (a - 0.012), w, 0.01);
    C.rotation.x = Math.PI / 2, e.add(C);
  }
  const u = (x, C, z, A, T, E, W, R = 0) => {
    const G = J(new r.ConeGeometry(E, T, 6), o.tooth, C, z + (W ? -T / 2 : T / 2), A);
    W && (G.rotation.x = Math.PI), G.rotation.z = R, x.add(G);
    const L = J(new r.SphereGeometry(E * 1.7, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), o.gum, C, z, A);
    L.scale.set(1, 0.6, 1), x.add(L);
  };
  for (let x = 0; x < 9; x++) {
    if (x === 4) continue;
    const C = -a + 0.03 + x * (a * 2 - 0.06) / 8, z = x === 0 || x === 8 || x === 3 || x === 5;
    u(e, C, w + 8e-3, s - 0.012, z ? 0.07 : 0.04 + c() * 0.018, z ? 0.016 : 0.011, !1, (c() - 0.5) * 0.3);
  }
  for (const x of [-1, 1]) for (let C = 0; C < 3; C++) u(e, x * (a - 0.012), w + 8e-3, -0.09 + C * 0.09, 0.035 + c() * 0.015, 0.01, !1, x * 0.15);
  const M = new r.CatmullRomCurve3([
    new r.Vector3(0.01, 0.2, -0.09),
    new r.Vector3(0.015, 0.25, 0),
    new r.Vector3(0.02, 0.3, 0.1),
    new r.Vector3(0.02, 0.322, 0.185),
    new r.Vector3(0.025, 0.3, 0.225),
    new r.Vector3(0.03, 0.255, 0.235)
  ]), m = 14;
  for (let x = 0; x <= m; x++) {
    const C = x / m, z = M.getPointAt(C), A = M.getTangentAt(C), T = 0.085 - 0.045 * C, E = J(new r.SphereGeometry(T, 12, 8), o.tongue, z.x, z.y, z.z);
    E.scale.set(1, 0.38, 0.9), E.rotation.x = -Math.atan2(A.y, A.z), e.add(E);
  }
  l(o.flesh, 0.2, 0, 0.058, g0, [(se / 2 - be) / 0.2, 0.22, 0.15 / 0.2], t);
  const y = g0 + P0 / 2 - x0 - 0.01, v = J(new I(h, h, se - 2 * be - 0.01, 10), o.gum, 0, 4e-3, y);
  v.rotation.z = Math.PI / 2, t.add(v);
  for (const x of [-1, 1]) {
    const C = J(new I(h * 0.9, h * 0.9, P0 * 0.75, 10), o.gum, x * (se / 2 - be - 0.01), 4e-3, g0 + 0.02);
    C.rotation.x = Math.PI / 2, t.add(C);
  }
  for (let x = 0; x < 8; x++) {
    const C = -a + 0.05 + x * (a * 2 - 0.1) / 7, z = x === 1 || x === 6;
    u(t, C, -4e-3, y + 4e-3, z ? 0.075 : 0.042 + c() * 0.02, z ? 0.016 : 0.011, !0, (c() - 0.5) * 0.3);
  }
  const S = n ?? o.eye;
  for (const x of [-1, 1])
    l(o.gum, 0.03, x * 0.1, 0.03, g0 - 0.03, [1.25, 0.7, 1.1], t), l(S, 0.021, x * 0.1, 0.016, g0 - 0.026, [1, 0.85, 1], t);
}
const D = (e, t, n = 0.7, o = 0, a = {}) => _(`mm_${e}`, () => new r.MeshStandardMaterial({ color: t, roughness: n, metalness: o, ...a })), $ = (e, t = 1.4) => _(`mm_glow_${e}_${t}`, () => new r.MeshStandardMaterial({ color: e, emissive: e, emissiveIntensity: t, roughness: 0.4 })), X = () => _("mm_void", () => new r.MeshBasicMaterial({ color: 460812 })), A0 = () => D("steel", 11450564, 0.32, 0.78), t0 = () => D("dark_iron", 3883080, 0.48, 0.7), C0 = () => D("gold", 14725184, 0.26, 0.85), n0 = () => D("leather", 4861725, 0.86), p0 = () => D("dark_cloth", 2367530, 0.92), he = () => D("wood", 5978654, 0.85), c0 = () => D("skin", 14264712, 0.72), h0 = () => D("bone", 15262415, 0.62), we = () => D("tooth", 16315363, 0.35), wt = () => D("stone", 7038560, 0.95), _0 = (e, t) => e ? new r.Color(e).getHex() : t;
function F(e) {
  e(-1), e(1);
}
function W0(e, t, n, o, a = {}, s) {
  const i = a.x ?? 0.085, c = a.hip ?? 0.34, l = a.knee ?? 0.18, h = a.r ?? 0.05, w = a.bend ?? 0.025, f = a.spread ?? 0.01, u = a.stride ?? 0;
  F((M) => {
    const m = e.children.length, y = u * M, v = [M * (i + f * 0.5), l, y + w], S = [M * (i + f), 0.07, y];
    e.add(...N(t, [M * i, c, 0], v, h, h * 0.86)), e.add(b(n, v, S, h * 0.86, h * 0.7)), e.add(d(new p(h * 1, 12, 8), o, [S[0], 0.042, y + 0.028], void 0, [0.95, 0.72, 1.55])), s?.attach(M < 0 ? "legL" : "legR", [M * i, c, 0], e.children.slice(m));
  });
}
function ne(e, t, n, o, a, s = 6) {
  const i = n.length - 1;
  for (let c = 0; c < i; c++) e.add(b(t, n[c], n[c + 1], o + (a - o) * c / i, o + (a - o) * (c + 1) / i, s));
}
function F0(e, t, n, o = 18) {
  const a = j(e, o, t / 2, Math.PI * 2 - t), s = a.attributes.position;
  for (let i = 0; i <= o; i++) i % 2 && s.setY(i * e.length, s.getY(i * e.length) + n * (i % 4 === 1 ? 1 : 0.6));
  return a.computeVertexNormals(), a;
}
function R0(e, t, n, o, a, s, i, c = 0.04) {
  e.add(...N(t, a, s, c * 1.15, c)), e.add(b(n, s, i, c, c * 0.82)), e.add(d(new p(c * 1.15, 10, 8), o, i, void 0, [1, 1.05, 1.1]));
}
function f0(e, t, n, o, a) {
  const s = e.body.children.length;
  o(), e.rig?.attach(t, n, e.body.children.slice(s), a);
}
function m0(e, t, n, o, a, s = 0.02, i = 1) {
  F((c) => e.add(d(new p(s, 10, 8), t, [c * a, n, o], [0, 0, c * 0.25], [1.2, i, 0.7])));
}
function Vt(e, t, n, o = {}) {
  const a = o.hem ?? 0.27, s = o.height ?? 0.66, i = o.hunch ?? 0;
  e.add(d(_e([[a, 0], [a * 0.93, 0.08], [a * 0.72, s * 0.45], [0.15, s * 0.82], [0.12, s * 0.95], [0.05, s]], 8, 0.028), t)), e.add(d(new P(a * 0.97, 0.018, 8, 32), n, [0, 0.02, 0], [Math.PI / 2, 0, 0], [1, 1, 0.8])), e.add(d(j([[0.19, s * 0.74], [0.17, s * 0.84], [0.1, s * 0.95]], 22), t)), e.add(d(new P(0.13, 0.014, 8, 24), n, [0, s * 0.6, 0], [Math.PI / 2 - 0.08, 0, 0]));
  const c = [0, s + 0.1, 0.02 + i];
  return e.add(d(new p(0.13, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.78), t, c, [-0.35 - i, 0, 0], [1, 1.08, 1.1])), o.pointed && e.add(d(new k(0.085, 0.2, 14), t, [0, c[1] + 0.12, c[2] - 0.05], [-0.5, 0, 0])), e.add(d(new p(0.092, 14, 10), X(), [0, c[1] - 0.015, c[2] + 0.075], void 0, [1, 1.05, 0.7])), c;
}
function Se(e, t, n, o, a, s = 0.05) {
  e.add(b(t, o, a, s * 0.8, s * 1.25)), e.add(d(new p(s * 0.75, 10, 8), n, [a[0], a[1] - 0.03, a[2] + 0.02]));
}
function ho(e) {
  const t = wo[e.enemy.kind];
  return t ? (t(e), !0) : !1;
}
const wo = {
  skeleton(e) {
    const { body: t, main: n } = e;
    f0(e, "head", [0, 0.765, 0], () => {
      t.add(d(new p(0.12, 18, 14), n, [0, 0.85, 0.015], void 0, [0.88, 0.9, 1.06])), t.add(d(new g(0.13, 0.06, 0.1), n, [0, 0.775, 0.075])), t.add(d(new g(0.1, 0.022, 0.02), we(), [0, 0.745, 0.122])), F((o) => {
        t.add(d(new p(0.043, 10, 8), X(), [o * 0.049, 0.862, 0.1], [-0.25, 0, 0], [1, 1.05, 0.6])), t.add(d(new p(0.016, 8, 6), $(6809849, 2), [o * 0.049, 0.862, 0.124]));
      }), t.add(d(new k(0.018, 0.035, 3), X(), [0, 0.795, 0.13], [Math.PI, 0, 0]));
    }), f0(e, "jaw", [0, 0.765, 0], () => t.add(d(new g(0.115, 0.04, 0.11), n, [0, 0.715, 0.065], [0.18, 0, 0])), "head");
    for (let o = 0; o < 6; o++) t.add(d(new p(0.022, 8, 6), n, [0, 0.4 + o * 0.058, -0.05], void 0, [1.15, 0.85, 1]));
    t.add(b(n, [0, 0.66, -0.03], [0, 0.78, 0], 0.024, 0.02)), [0.1, 0.132, 0.138, 0.118].forEach((o, a) => t.add(d(new P(o, 0.0135, 6, 20), n, [0, 0.655 - a * 0.052, 5e-3 + a * 6e-3], [Math.PI / 2 + 0.12, 0, 0], [1, 0.78, 1]))), t.add(d(new g(0.032, 0.15, 0.02), n, [0, 0.595, 0.112], [-0.1, 0, 0])), t.add(b(n, [-0.18, 0.67, -0.01], [0.18, 0.67, -0.01], 0.017)), F((o) => t.add(d(new p(0.06, 12, 8), n, [o * 0.052, 0.375, -0.012], [0.2, 0, o * 0.55], [0.55, 1, 0.85]))), t.add(d(new g(0.075, 0.2, 0.012), p0(), [0.012, 0.255, 0.05], [-0.12, 0, 0.06]), d(new g(0.1, 0.24, 0.012), p0(), [-0.01, 0.245, -0.07], [0.14, 0, -0.05])), F((o) => {
      const a = t.children.length, s = o * 0.075;
      t.add(...N(n, [s, 0.355, 0], [o * 0.115, 0.2, 0.035], 0.02, 0.03)), t.add(...N(n, [o * 0.115, 0.2, 0.035], [o * 0.115, 0.045, 0], 0.018, 0.02)), t.add(d(new g(0.06, 0.03, 0.13), n, [o * 0.12, 0.018, 0.035], [0, o * 0.25, 0])), e.rig?.attach(o < 0 ? "legL" : "legR", [s, 0.36, 0], t.children.slice(a));
    }), f0(e, "armR", [0.18, 0.67, -0.01], () => {
      t.add(...N(n, [0.18, 0.67, -0.01], [0.28, 0.53, 0], 0.026, 0.021)), t.add(...N(n, [0.28, 0.53, 0], [0.29, 0.47, 0.16], 0.018, 0.016)), t.add(d(new p(0.03, 10, 8), n, [0.29, 0.465, 0.18]));
      const o = [0.12, 0, -0.5];
      t.add(d(H0(0.48, 0.066, 0.014, 0.1), D("old_blade", 11840928, 0.5, 0.35), [0.3, 0.485, 0.185], o)), t.add(d(new g(0.15, 0.024, 0.032), t0(), [0.297, 0.48, 0.184], o)), t.add(b(n0(), [0.292, 0.47, 0.182], [0.258, 0.405, 0.174], 0.014));
    }), f0(e, "armL", [-0.18, 0.67, -0.01], () => {
      t.add(...N(n, [-0.18, 0.67, -0.01], [-0.27, 0.54, 0.02], 0.026, 0.021)), t.add(...N(n, [-0.27, 0.54, 0.02], [-0.26, 0.47, 0.14], 0.018, 0.016));
      const o = new I(0.155, 0.155, 0.026, 22, 1, !1, 0.5, Math.PI * 1.78);
      o.rotateX(Math.PI / 2), t.add(d(o, he(), [-0.29, 0.5, 0.17], [-0.2, -0.5, 0])), t.add(d(new P(0.155, 0.014, 6, 24, Math.PI * 1.78), t0(), [-0.29, 0.5, 0.17], [-0.2, -0.5, -1.07 + Math.PI * 0.22])), t.add(d(new p(0.036, 10, 8), t0(), [-0.297, 0.503, 0.187], [-0.2, -0.5, 0], [1, 1, 0.6]));
    });
  },
  prison_guard(e) {
    const { body: t, main: n, accent: o } = e, a = A0();
    W0(t, t0(), a, t0(), { x: 0.1, r: 0.06, hip: 0.36, spread: 0.02 }, e.rig), t.add(d(j([[0.15, 0.3], [0.18, 0.36], [0.2, 0.5], [0.22, 0.6], [0.2, 0.66], [0.11, 0.7]], 24), a)), t.add(d(new g(0.17, 0.28, 0.03), n, [0, 0.32, 0.17], [-0.1, 0, 0])), t.add(d(new P(0.17, 0.022, 8, 26), n0(), [0, 0.37, 0], [Math.PI / 2, 0, 0])), t.add(d(new g(0.06, 0.05, 0.03), C0(), [0, 0.37, 0.175])), t.add(d(new P(0.14, 0.024, 8, 20), t0(), [0, 0.67, 0.01], [Math.PI / 2 + 0.12, 0, 0])), t.add(d(new P(0.032, 6e-3, 6, 12), C0(), [-0.18, 0.33, 0.06], [0, Math.PI / 2, 0])), t.add(b(C0(), [-0.18, 0.3, 0.06], [-0.18, 0.22, 0.06], 6e-3)), F((s) => {
      t.add(d(new p(0.1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), a, [s * 0.22, 0.63, 0], [0, 0, -s * 0.35], [1.05, 0.9, 1.05])), t.add(d(new P(0.085, 0.012, 6, 20), C0(), [s * 0.235, 0.61, 0], [Math.PI / 2, -s * 0.35, 0]));
    }), t.add(d(j([[0.12, 0.68], [0.135, 0.72], [0.14, 0.84], [0.115, 0.92], [0.05, 0.96], [0, 0.965]], 24), a)), t.add(d(new g(0.2, 0.032, 0.05), X(), [0, 0.82, 0.12])), m0(t, o, 0.82, 0.13, 0.04, 0.016, 0.6), t.add(d(new g(0.03, 0.2, 0.03), C0(), [0, 0.84, 0.13])), t.add(d(new k(0.04, 0.12, 10), n, [0, 0.99, -0.02], [-0.3, 0, 0])), f0(e, "armL", [-0.22, 0.6, 0], () => {
      R0(t, a, a, t0(), [-0.22, 0.6, 0], [-0.28, 0.46, 0.06], [-0.26, 0.38, 0.16], 0.045), t.add(d(I0(de(0.36, 0.56, 0.08), 0.045), t0(), [-0.3, 0.42, 0.2], [0, -0.35, 0])), t.add(d(I0(de(0.3, 0.5, 0.06), 0.03), n, [-0.29, 0.42, 0.225], [0, -0.35, 0])), t.add(d(new p(0.06, 14, 10), o, [-0.28, 0.44, 0.25], [0, -0.35, 0], [1, 1, 0.5]));
      for (const s of [0.25, 0.6]) t.add(d(new g(0.3, 0.025, 0.02), t0(), [-0.29, s, 0.235], [0, -0.35, 0]));
    }), f0(e, "armR", [0.22, 0.6, 0], () => {
      R0(t, a, a, t0(), [0.22, 0.6, 0], [0.29, 0.47, 0.05], [0.28, 0.42, 0.18], 0.045), t.add(b(he(), [0.28, 0.36, 0.14], [0.28, 0.5, 0.25], 0.018)), t.add(...Re(t0(), [0.28, 0.5, 0.25], [0.34, 0.3, 0.34], 0.022, 6e-3)), t.add(d(new r.IcosahedronGeometry(0.07, 1), t0(), [0.35, 0.25, 0.36]));
      for (const s of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
        const i = d(new k(0.022, 0.06, 6), a, [0.35 + s[0] * 0.08, 0.25 + s[1] * 0.08, 0.36 + s[2] * 0.08]);
        i.quaternion.setFromUnitVectors(new r.Vector3(0, 1, 0), new r.Vector3(...s)), t.add(i);
      }
    });
  },
  razor_phantom({ body: e, main: t, accent: n, rig: o }) {
    const a = p0();
    W0(e, t, a, a, { x: 0.11, hip: 0.32, knee: 0.2, bend: 0.12, spread: 0.06, r: 0.045, stride: 0.05 }, o), e.add(d(j([[0.12, 0.3], [0.14, 0.36], [0.15, 0.48], [0.17, 0.58], [0.1, 0.65]], 22), t, [0, 0, 0.03], [0.2, 0, 0])), e.add(d(new P(0.135, 0.02, 8, 24), n, [0, 0.37, 0.06], [Math.PI / 2 + 0.2, 0, 0])), e.add(d(new P(0.1, 0.035, 10, 24), n, [0, 0.63, 0.1], [Math.PI / 2 + 0.25, 0, 0]));
    const s = new r.Shape();
    s.moveTo(-0.035, 0), s.quadraticCurveTo(-0.05, -0.25, 0.02, -0.5), s.lineTo(0.05, -0.46), s.quadraticCurveTo(0.03, -0.25, 0.035, 0), F((c) => e.add(d(I0(s, 0.012), n, [c * 0.05, 0.64, -0.02], [-1.1, c * 0.2, c * 0.25]))), e.add(d(new p(0.12, 18, 14), t, [0, 0.77, 0.12], void 0, [1, 1.05, 1.05])), e.add(d(new p(0.1, 18, 14, -Math.PI * 0.4, Math.PI * 0.8, 0.2, Math.PI * 0.6), D("porcelain", 15854820, 0.3), [0, 0.76, 0.14], [0, 0, 0], [1, 1.05, 1.1])), F((c) => e.add(d(new g(0.05, 0.012, 0.02), X(), [c * 0.04, 0.78, 0.245], [0, 0, c * 0.35]))), e.add(d(new g(8e-3, 0.06, 0.012), n, [0, 0.72, 0.248]));
    const i = D("razor_steel", 15134197, 0.18, 0.9);
    F((c) => {
      R0(e, t, a, a, [c * 0.16, 0.6, 0.06], [c * 0.27, 0.46, 0.1], [c * 0.3, 0.35, 0.22], 0.036), e.add(d(H0(0.38, 0.05, 0.01, 0.1, 0.04 * c), i, [c * 0.3, 0.37, 0.2], [-2.2, 0, c * 0.35])), e.add(d(new P(0.026, 8e-3, 6, 14), n, [c * 0.3, 0.35, 0.22], [0.4, 0, 0]));
    });
  },
  sovereign_auric({ body: e, main: t, accent: n }) {
    const o = D("royal_robe", 4988270, 0.8), a = D("ermine", 15855076, 0.95);
    e.add(d(_e([[0.31, 0], [0.29, 0.08], [0.22, 0.34], [0.19, 0.54], [0.17, 0.62], [0.08, 0.68]], 9, 0.03), o)), e.add(d(new P(0.3, 0.025, 8, 36), t, [0, 0.025, 0], [Math.PI / 2, 0, 0])), e.add(d(new g(0.08, 0.5, 0.02), t, [0, 0.3, 0.22], [-0.16, 0, 0]));
    for (let i = 0; i < 3; i++) e.add(d(new p(0.018, 10, 8), t, [0, 0.4 + i * 0.07, 0.21 - i * 0.012]));
    e.add(d(new P(0.17, 0.02, 8, 24), t, [0, 0.4, 0], [Math.PI / 2, 0, 0]));
    const s = new I(0.24, 0.36, 0.62, 24, 1, !0, Math.PI * 0.62, Math.PI * 0.76);
    e.add(d(s, D("royal_cape", 9116186, 0.85, 0, { side: r.DoubleSide }), [0, 0.33, -0.02])), e.add(d(new P(0.15, 0.065, 12, 28), a, [0, 0.64, 0], [Math.PI / 2, 0, 0], [1.05, 1, 0.7]));
    for (let i = 0; i < 8; i++) {
      const c = i / 8 * Math.PI * 2;
      e.add(d(new p(0.012, 6, 5), X(), [Math.cos(c) * 0.16, 0.66, Math.sin(c) * 0.16 + 0.01]));
    }
    e.add(d(new p(0.105, 18, 14), c0(), [0, 0.79, 0.02])), e.add(d(new k(0.09, 0.22, 16), a, [0, 0.66, 0.08], [Math.PI + 0.25, 0, 0], [1, 1, 0.7])), e.add(d(new P(0.04, 0.014, 6, 16), a, [0, 0.755, 0.1], [0.2, 0, 0], [1, 0.5, 1])), m0(e, n, 0.8, 0.105, 0.038, 0.014, 0.7), e.add(d(j([[0.1, 0.86], [0.11, 0.9], [0.115, 0.93]], 24, 0, Math.PI * 2), t));
    for (let i = 0; i < 7; i++) {
      const c = i / 7 * Math.PI * 2;
      e.add(d(new k(0.024, 0.075, 4), t, [Math.cos(c) * 0.105, 0.965, Math.sin(c) * 0.105])), e.add(d(new p(0.012, 6, 5), n, [Math.cos(c) * 0.105, 1, Math.sin(c) * 0.105]));
    }
    e.add(d(new r.OctahedronGeometry(0.025, 0), $(_0("#ef4444", 15680580), 0.9), [0, 0.9, 0.115], void 0, [1, 1.3, 0.6])), Se(e, o, c0(), [0.17, 0.6, 0], [0.27, 0.42, 0.12], 0.06), Se(e, o, c0(), [-0.17, 0.6, 0], [-0.25, 0.4, 0.1], 0.06), e.add(b(t, [0.27, 0.2, 0.14], [0.27, 0.86, 0.14], 0.018, 0.022)), e.add(d(new P(0.03, 0.01, 6, 14), t, [0.27, 0.84, 0.14], [Math.PI / 2, 0, 0])), e.add(d(new p(0.06, 16, 12), $(_0("#a855f7", 11032055), 1.2), [0.27, 0.91, 0.14])), e.add(d(new P(0.062, 8e-3, 6, 22), t, [0.27, 0.91, 0.14], [0, 0.3, 0]));
  },
  golem({ body: e, main: t, accent: n }) {
    const o = D("brass", 11962938, 0.36, 0.8), a = t0(), s = $(_0("#38bdf8", 3718648), 1.6);
    F((i) => {
      e.add(...N(a, [i * 0.11, 0.34, 0], [i * 0.13, 0.18, 0.02], 0.055, 0.05)), e.add(d(new I(0.07, 0.085, 0.16, 16), t, [i * 0.13, 0.1, 0.02])), e.add(d(new g(0.13, 0.05, 0.19), a, [i * 0.13, 0.025, 0.04])), e.add(b(A0(), [i * 0.16, 0.32, -0.04], [i * 0.16, 0.12, -0.03], 0.012));
    }), e.add(d(new g(0.3, 0.12, 0.22), a, [0, 0.37, 0])), e.add(d(j([[0.16, 0.42], [0.2, 0.46], [0.27, 0.58], [0.27, 0.68], [0.22, 0.76], [0.1, 0.78]], 8), t, [0, 0, 0], [0, Math.PI / 8, 0], [1, 1, 0.72])), e.add(d(new I(0.1, 0.1, 0.05, 22), a, [0, 0.6, 0.18], [Math.PI / 2, 0, 0])), e.add(d(new p(0.055, 14, 10), s, [0, 0.6, 0.19])), e.add(d(Bt(0.095, 10, 0.03), o, [0, 0.6, 0.215]));
    for (const [i, c] of [[-0.19, 0.7], [0.19, 0.7], [-0.2, 0.5], [0.2, 0.5]]) e.add(d(new p(0.016, 8, 6), o, [i, c, 0.15]));
    e.add(d(new I(0.09, 0.09, 0.26, 18), o, [0, 0.62, -0.17], [Math.PI / 2, 0, 0], [1, 1, 1])), e.add(d(new I(0.035, 0.04, 0.2, 12), a, [0.08, 0.84, -0.16])), e.add(d(new I(0.05, 0.035, 0.03, 12), a, [0.08, 0.95, -0.16])), e.add(d(new g(0.08, 0.06, 0.08), a, [0, 0.8, 0])), e.add(d(j([[0.11, 0.82], [0.12, 0.86], [0.115, 0.93], [0.07, 0.98], [0, 0.995]], 24), t)), e.add(d(new P(0.117, 0.016, 8, 26), o, [0, 0.85, 0], [Math.PI / 2, 0, 0])), e.add(d(new g(0.15, 0.032, 0.05), s, [0, 0.905, 0.095])), e.add(b(a, [0.05, 0.98, 0], [0.07, 1.08, -0.02], 8e-3)), e.add(d(new p(0.018, 10, 8), s, [0.07, 1.09, -0.02])), F((i) => {
      e.add(d(new p(0.085, 16, 12), o, [i * 0.3, 0.7, 0])), e.add(...N(a, [i * 0.32, 0.66, 0], [i * 0.36, 0.48, 0.06], 0.045, 0.04)), e.add(d(new I(0.06, 0.07, 0.2, 16), t, [i * 0.37, 0.36, 0.1], [0.35, 0, 0])), e.add(b(A0(), [i * 0.41, 0.58, 0.02], [i * 0.41, 0.42, 0.08], 0.012));
      for (let c = 0; c < 3; c++) {
        const l = c / 3 * Math.PI * 2;
        e.add(b(a, [i * 0.37, 0.25, 0.14], [i * 0.37 + Math.cos(l) * 0.05, 0.17, 0.16 + Math.sin(l) * 0.05], 0.018, 0.012));
      }
    });
  },
  ironclad_colossus({ body: e, main: t, accent: n }) {
    const o = t0(), a = $(_0("#f59e0b", 16096779), 1.6);
    F((s) => {
      e.add(d(new g(0.16, 0.2, 0.6), o, [s * 0.24, 0.1, 0]));
      for (let i = 0; i < 7; i++) e.add(d(new g(0.17, 0.025, 0.04), D("tread", 2435117, 0.7, 0.5), [s * 0.24, 0.205, -0.25 + i * 0.083]));
      for (let i = 0; i < 3; i++) {
        const c = new I(0.07, 0.07, 0.03, 18);
        c.rotateZ(Math.PI / 2), e.add(d(c, A0(), [s * 0.33, 0.1, -0.19 + i * 0.19]));
      }
    }), e.add(d(new g(0.5, 0.36, 0.44), t, [0, 0.42, 0])), e.add(d(new g(0.54, 0.06, 0.48), o, [0, 0.25, 0])), e.add(d(new g(0.24, 0.14, 0.03), a, [0, 0.44, 0.215]));
    for (let s = 0; s < 4; s++) e.add(d(new g(0.02, 0.16, 0.025), o, [-0.09 + s * 0.06, 0.44, 0.232]));
    for (const s of [-0.21, 0.21]) for (const i of [0.3, 0.56]) e.add(d(new p(0.018, 8, 6), A0(), [s, i, 0.225]));
    F((s) => {
      e.add(d(new I(0.045, 0.055, 0.32, 14), o, [s * 0.15, 0.74, -0.16])), e.add(d(new I(0.065, 0.05, 0.04, 14), t, [s * 0.15, 0.9, -0.16]));
    }), e.add(d(j([[0.15, 0.6], [0.16, 0.64], [0.15, 0.74], [0.1, 0.79], [0, 0.8]], 26), t)), e.add(d(new g(0.2, 0.04, 0.1), a, [0, 0.68, 0.12])), e.add(d(new p(0.1, 16, 12), o, [0.32, 0.52, 0])), e.add(d(new I(0.07, 0.08, 0.36, 18), t, [0.36, 0.46, 0.14], [Math.PI / 2 - 0.2, 0, 0])), e.add(d(new P(0.075, 0.018, 8, 22), A0(), [0.36, 0.42, 0.31], [-0.2, 0, 0])), e.add(d(new I(0.04, 0.04, 0.02, 16), X(), [0.36, 0.42, 0.33], [Math.PI / 2 - 0.2, 0, 0])), e.add(d(new p(0.1, 16, 12), o, [-0.32, 0.52, 0])), e.add(...N(t, [-0.34, 0.5, 0.04], [-0.38, 0.36, 0.2], 0.06, 0.05));
    for (const s of [-1, 1]) e.add(d(new k(0.035, 0.16, 8), A0(), [-0.38 + s * 0.04, 0.3, 0.28], [1.2, 0, s * 0.4]));
  },
  brute(e) {
    const { body: t, main: n, accent: o } = e, a = wt();
    W0(t, n, n, a, { x: 0.13, hip: 0.3, knee: 0.16, r: 0.075, spread: 0.03 }, e.rig), t.add(d(new I(0.19, 0.22, 0.12, 20), n0(), [0, 0.3, 0.01])), t.add(d(new p(0.28, 22, 16), n, [0, 0.52, -0.02], [0.3, 0, 0], [1.15, 0.92, 0.95])), t.add(d(new p(0.17, 18, 12), n, [0, 0.4, 0.12], void 0, [1.1, 0.9, 0.8]));
    for (const [s, i, c, l] of [[-0.13, 0.72, -0.12, 0.11], [0.12, 0.74, -0.1, 0.1], [0, 0.78, -0.18, 0.12], [0.2, 0.62, -0.17, 0.08]])
      t.add(d(new r.DodecahedronGeometry(l, 0), a, [s, i, c], [s * 3, i, c * 2], [1, 0.75, 1]));
    t.add(d(new p(0.1, 16, 12), n, [0, 0.66, 0.22])), t.add(d(new g(0.18, 0.04, 0.06), n, [0, 0.7, 0.29], [0.3, 0, 0])), m0(t, o, 0.67, 0.31, 0.04, 0.016, 0.6), t.add(d(new g(0.2, 0.08, 0.14), a, [0, 0.59, 0.28], [0.15, 0, 0])), F((s) => t.add(d(new k(0.02, 0.08, 8), we(), [s * 0.07, 0.65, 0.33], [-0.2, 0, -s * 0.2]))), F((s) => f0(e, s < 0 ? "armL" : "armR", [s * 0.27, 0.6, 0], () => {
      t.add(d(new p(0.11, 16, 12), n, [s * 0.27, 0.6, 0])), t.add(...N(n, [s * 0.29, 0.58, 0], [s * 0.37, 0.38, 0.08], 0.075, 0.065)), t.add(b(n, [s * 0.37, 0.38, 0.08], [s * 0.35, 0.2, 0.16], 0.065, 0.06)), t.add(d(new r.DodecahedronGeometry(0.12, 1), a, [s * 0.35, 0.14, 0.18], [0.3, s, 0], [1.05, 0.9, 1]));
      for (let i = 0; i < 3; i++) t.add(d(new p(0.03, 10, 8), o, [s * 0.35 + (i - 1) * 0.06, 0.16, 0.29]));
    }));
  },
  monk_enemy({ body: e, main: t, accent: n, rig: o }) {
    const a = c0(), s = D("acolyte_brass", 14853690, 0.34, 0.45), i = p0(), c = D("wrap", 15195332, 0.9);
    F((l) => {
      const h = e.children.length, w = l * 0.05;
      e.add(b(t, [l * 0.07, 0.36, 0], [l * 0.135, 0.2, w + 0.05], 0.066, 0.08), d(new p(0.08, 12, 8), t, [l * 0.135, 0.2, w + 0.05])), e.add(b(t, [l * 0.135, 0.2, w + 0.05], [l * 0.15, 0.09, w], 0.078, 0.046), b(c, [l * 0.15, 0.1, w], [l * 0.15, 0.04, w], 0.036, 0.032)), e.add(d(new p(0.042, 10, 8), a, [l * 0.157, 0.025, w + 0.035], [0, l * 0.3, 0], [0.9, 0.6, 1.7])), o?.attach(l < 0 ? "legL" : "legR", [l * 0.07, 0.36, 0], e.children.slice(h));
    }), e.add(d(j([[0.1, 0.34], [0.1, 0.42], [0.145, 0.53], [0.155, 0.59], [0.1, 0.65], [0.045, 0.68]], 20), a, [0, 0, 5e-3], void 0, [1, 1, 0.8])), e.add(d(j([[0.13, 0.36], [0.125, 0.43], [0.168, 0.54], [0.18, 0.6], [0.12, 0.655]], 20, 0.62, Math.PI * 2 - 1.24), t, [0, 0, -5e-3], void 0, [1, 1, 0.84])), e.add(d(new P(0.118, 0.028, 8, 20), n, [0, 0.37, 0], [Math.PI / 2, 0, 0], [1, 0.9, 1.2])), e.add(d(new g(0.05, 0.24, 0.014), n, [0.07, 0.25, 0.135], [-0.12, 0, 0.12]), d(new g(0.045, 0.19, 0.014), n, [0.02, 0.27, 0.14], [-0.1, 0, -0.12])), e.add(b(a, [0, 0.64, 0], [0, 0.76, 0.015], 0.05, 0.043)), e.add(d(new p(0.1, 18, 14), a, [0, 0.83, 0.025], void 0, [0.94, 1.06, 1])), e.add(d(new p(0.106, 18, 8, Math.PI * 0.02, Math.PI * 0.96, Math.PI * 0.2, Math.PI * 0.34), s, [0, 0.832, 0.027], void 0, [0.95, 1.06, 1.02])), e.add(d(new g(0.022, 0.06, 0.03), s, [0, 0.815, 0.135])), m0(e, $(16638023, 1.2), 0.838, 0.128, 0.04, 0.014, 0.55), e.add(d(new p(0.036, 10, 8), i, [0, 0.95, -0.02]), b(i, [0, 0.94, -0.04], [0.02, 0.78, -0.14], 0.022, 0.024), b(i, [0.02, 0.78, -0.14], [0.05, 0.58, -0.19], 0.024, 0.01));
    for (let l = 0; l < 11; l++) {
      const h = l / 11 * Math.PI * 2;
      e.add(d(new p(0.022, 6, 5), he(), [Math.cos(h) * 0.115, 0.63 - Math.sin(h) * 0.035, Math.sin(h) * 0.095 + 0.03]));
    }
    for (const [l, h, w, f] of [["R", [0.175, 0.6, 0], [0.28, 0.47, 0.07], [0.21, 0.54, 0.25]], ["L", [-0.175, 0.6, 0], [-0.29, 0.46, 0.03], [-0.19, 0.64, 0.17]]]) {
      const u = e.children.length;
      e.add(...N(a, h, w, 0.052, 0.042)), o?.attach(`arm${l}`, h, e.children.slice(u));
      const M = e.children.length;
      e.add(b(c, w, f, 0.04, 0.036));
      const m = [w[0] + (f[0] - w[0]) * 0.6, w[1] + (f[1] - w[1]) * 0.6, w[2] + (f[2] - w[2]) * 0.6];
      e.add(b(s, m, f, 0.056, 0.046), d(new p(0.062, 12, 9), s, f, void 0, [1, 0.95, 1.05])), e.add(d(new g(0.095, 0.03, 0.03), s, [f[0], f[1] + 0.012, f[2] + 0.055])), o?.attach(`fore${l}`, w, e.children.slice(M), `arm${l}`);
    }
  },
  succubus(e) {
    const { body: t, main: n, accent: o } = e, a = D("siren_skin", 15320790, 0.55), s = D("horn", 2759485, 0.45), i = D("wing_membrane", 5967662, 0.7, 0, { side: r.DoubleSide });
    W0(t, a, a, s, { x: 0.06, hip: 0.36, knee: 0.2, r: 0.038, bend: 0.03 }, e.rig), t.add(d(_e([[0.17, 0.16], [0.15, 0.24], [0.11, 0.4], [0.12, 0.48], [0.13, 0.56], [0.08, 0.66]], 6, 0.02), n)), t.add(d(new P(0.105, 0.014, 6, 22), o, [0, 0.43, 0], [Math.PI / 2, 0, 0])), t.add(b(a, [0, 0.64, 0], [0, 0.7, 0.01], 0.032)), t.add(d(new p(0.1, 18, 14), a, [0, 0.79, 0.02], void 0, [0.95, 1.05, 1])), m0(t, $(_0("#f472b6", 16020150), 1.6), 0.8, 0.105, 0.036, 0.014, 0.6), t.add(d(new p(0.112, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), D("siren_hair", 1968927, 0.6), [0, 0.8, 0])), t.add(d(new k(0.09, 0.36, 14), D("siren_hair", 1968927, 0.6), [0, 0.62, -0.08], [Math.PI - 0.15, 0, 0])), F((c) => {
      t.add(d(new P(0.06, 0.016, 8, 16, Math.PI * 1.1), s, [c * 0.08, 0.9, 0], [0, c * 0.5, c > 0 ? 0 : Math.PI], [1, 1, 1])), t.add(d(new k(0.016, 0.05, 8), s, [c * 0.15, 0.88, 0.02], [0, 0, -c * 1.9]));
    }), t.add(d(new k(0.1, 0.12, 18, 1, !0, -Math.PI * 0.45, Math.PI * 0.9), D("veil", 16361684, 0.4, 0, { transparent: !0, opacity: 0.55, depthWrite: !1, side: r.DoubleSide }), [0, 0.73, 0.025], [Math.PI, 0, 0])), f0(e, "armR", [0.12, 0.62, 0], () => R0(t, a, a, a, [0.12, 0.62, 0], [0.19, 0.5, 0.06], [0.2, 0.55, 0.18], 0.028)), f0(e, "armL", [-0.12, 0.62, 0], () => R0(t, a, a, a, [-0.12, 0.62, 0], [-0.17, 0.48, 0.02], [-0.16, 0.36, 0.06], 0.028)), F((c) => f0(e, c < 0 ? "wingL" : "wingR", [c * 0.06, 0.59, -0.1], () => {
      const l = d(lt(0.42, 0.34, 3), i, [c * 0.06, 0.58, -0.1], [0.2, c * -0.45, 0], [c, 1, 1]);
      t.add(l), t.add(b(s, [c * 0.06, 0.6, -0.1], [c * 0.36, 0.86, -0.28], 0.014, 8e-3));
    })), t.add(b(n, [0, 0.36, -0.1], [0.06, 0.22, -0.3], 0.022, 0.016)), t.add(b(n, [0.06, 0.22, -0.3], [0.16, 0.2, -0.42], 0.016, 0.012)), t.add(d(new r.OctahedronGeometry(0.045, 0), o, [0.19, 0.21, -0.45], [0, 0.6, 0], [1, 0.4, 1.4]));
  },
  gaol_bulwark({ body: e, main: t, accent: n, rig: o }) {
    const a = A0();
    W0(e, t0(), a, t0(), { x: 0.12, hip: 0.32, knee: 0.17, r: 0.065, spread: 0.03 }, o), e.add(d(j([[0.18, 0.28], [0.21, 0.36], [0.24, 0.52], [0.24, 0.6], [0.14, 0.68]], 24), t, [0, 0, -0.04])), F((s) => e.add(d(new p(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), a, [s * 0.24, 0.6, -0.04], [0, 0, -s * 0.4]))), e.add(d(j([[0.13, 0.66], [0.15, 0.7], [0.15, 0.8], [0.12, 0.87], [0, 0.89]], 24), a, [0, 0, -0.04])), e.add(d(new I(0.2, 0.2, 0.015, 26), a, [0, 0.7, -0.04])), e.add(d(new g(0.16, 0.025, 0.04), X(), [0, 0.77, 0.1])), m0(e, n, 0.77, 0.105, 0.035, 0.012, 0.6), e.add(d(I0(de(0.6, 0.76, 0.1), 0.06), t0(), [0, 0.42, 0.24])), e.add(d(I0(de(0.52, 0.68, 0.08), 0.03), t, [0, 0.42, 0.27]));
    for (let s = -2; s <= 2; s++) e.add(d(new I(0.012, 0.012, 0.62, 10), a, [s * 0.1, 0.42, 0.29]));
    for (const s of [0.18, 0.66]) e.add(d(new g(0.5, 0.03, 0.025), a, [0, s, 0.29]));
    e.add(d(I0(de(0.13, 0.15, 0.03), 0.025), n, [0, 0.45, 0.3])), e.add(d(new P(0.025, 8e-3, 6, 14), X(), [0, 0.47, 0.315])), e.add(d(new g(0.014, 0.04, 0.01), X(), [0, 0.43, 0.315]));
  },
  shard_caller({ body: e, main: t, accent: n }) {
    const o = $(_0("#67e8f9", 6809849), 1.3);
    Vt(e, t, n, { hem: 0.26 }), m0(e, o, 0.76, 0.16, 0.034, 0.014, 0.6), Se(e, t, c0(), [0.15, 0.6, 0], [0.24, 0.5, 0.14]), Se(e, t, c0(), [-0.15, 0.6, 0], [-0.21, 0.42, 0.08]), e.add(d(new r.OctahedronGeometry(0.07, 0), o, [0.25, 0.68, 0.16], [0, 0.3, 0], [0.8, 1.5, 0.8]));
    for (let a = 0; a < 3; a++) {
      const s = a / 3 * Math.PI * 2;
      e.add(d(new r.OctahedronGeometry(0.03, 0), o, [0.25 + Math.cos(s) * 0.09, 0.66, 0.16 + Math.sin(s) * 0.09], [0, s, 0.3], [0.7, 1.6, 0.7]));
    }
    F((a) => {
      for (let s = 0; s < 2; s++) e.add(d(new r.OctahedronGeometry(0.035 - s * 0.01, 0), o, [a * (0.15 + s * 0.03), 0.64 + s * 0.03, -0.04], [0, 0, -a * (0.3 + s * 0.3)], [0.6, 1.6, 0.6]));
    });
  },
  gilded_chaplain({ body: e, main: t, accent: n }) {
    const o = C0(), a = $(_0("#fde68a", 16639626), 1.5), s = D("chaplain_robe", 15918793, 0.85);
    Vt(e, s, o, { hem: 0.27 }), e.add(d(new g(0.1, 0.56, 0.02), t, [0, 0.34, 0.2], [-0.24, 0, 0])), e.add(d(new g(0.03, 0.12, 0.022), o, [0, 0.46, 0.18], [-0.24, 0, 0])), e.add(d(new g(0.08, 0.025, 0.022), o, [0, 0.48, 0.18], [-0.24, 0, 0])), m0(e, a, 0.76, 0.16, 0.034, 0.013, 0.6), e.add(d(new P(0.16, 0.012, 6, 30), o, [0, 0.78, -0.1]));
    for (let i = 0; i < 12; i++) {
      const c = i / 12 * Math.PI * 2;
      e.add(d(new k(0.014, 0.07, 4), o, [Math.cos(c) * 0.19, 0.78 + Math.sin(c) * 0.19, -0.1], [0, 0, c - Math.PI / 2]));
    }
    Se(e, s, c0(), [0.15, 0.6, 0], [0.24, 0.52, 0.14]), Se(e, s, c0(), [-0.15, 0.6, 0], [-0.21, 0.42, 0.08]), e.add(...Re(o, [0.24, 0.5, 0.16], [0.27, 0.32, 0.2], 0.015, 4e-3)), e.add(d(j([[0, 0.2], [0.05, 0.22], [0.065, 0.26], [0.05, 0.3], [0.02, 0.33]], 16), o, [0.27, 0, 0.2])), e.add(d(new p(0.04, 12, 10), a, [0.27, 0.265, 0.2]));
  },
  chain_binder({ body: e, main: t, accent: n, rig: o }) {
    const a = D("pale_skin", 12101786, 0.75), s = t0();
    W0(e, t, n0(), s, { x: 0.09, r: 0.055 }, o), e.add(d(j([[0.15, 0.3], [0.16, 0.38], [0.19, 0.52], [0.21, 0.6], [0.12, 0.68]], 22), a)), e.add(d(I0(de(0.26, 0.4, 0.04), 0.02), n0(), [0, 0.38, 0.15], [-0.1, 0, 0])), e.add(d(new P(0.165, 0.02, 8, 24), n0(), [0, 0.38, 0], [Math.PI / 2, 0, 0])), e.add(d(new g(0.07, 0.06, 0.03), n, [0, 0.38, 0.17])), e.add(d(new p(0.12, 18, 14), t, [0, 0.79, 0.02], void 0, [1, 1.05, 1])), e.add(d(new k(0.1, 0.18, 16), t, [0, 0.93, -0.01], [-0.2, 0, 0])), e.add(d(new k(0.18, 0.14, 18), t, [0, 0.66, 0], [0, 0, 0], [1, 1, 0.9])), F((i) => e.add(d(new p(0.026, 10, 8), X(), [i * 0.045, 0.8, 0.12], void 0, [1.2, 0.8, 0.5]))), m0(e, $(_0("#f59e0b", 16096779), 1.7), 0.8, 0.13, 0.045, 0.011, 0.8), F((i) => {
      R0(e, a, a, a, [i * 0.2, 0.6, 0], [i * 0.27, 0.45, 0.05], [i * 0.27, 0.33, 0.14], 0.045);
      for (let c = 0; c < 3; c++) e.add(d(new P(0.05, 0.01, 6, 16), s, [i * 0.27, 0.36 + c * 0.04, 0.11 - c * 0.03], [Math.PI / 2 - 0.6, 0, 0]));
    }), e.add(...Re(s, [0.27, 0.32, 0.16], [0.3, 0.05, 0.34], 0.022, 6e-3)), e.add(d(new P(0.06, 0.016, 8, 20, Math.PI * 1.6), s, [0.32, 0.03, 0.4], [Math.PI / 2, 0, 0.6])), e.add(...Re(s, [-0.27, 0.32, 0.16], [-0.22, 0.14, 0.24], 0.02, 6e-3));
  },
  silt_lurker({ body: e, main: t, accent: n }) {
    const o = D("mud", 3881514, 0.98);
    e.add(d(new p(0.32, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), t, [0, 0, -0.02], void 0, [1.15, 0.62, 1.1]));
    for (let a = 0; a < 9; a++) {
      const s = a / 9 * Math.PI * 2;
      e.add(d(new p(0.09, 12, 8), o, [Math.cos(s) * 0.36, 0.02, Math.sin(s) * 0.34], void 0, [1.3, 0.45, 1.1]));
    }
    for (const [a, s, i] of [[-0.12, -0.12, 1], [0.12, -0.12, 1], [0, -0.2, 1.1], [-0.18, 0.02, 0.9], [0.18, 0.02, 0.9], [0, -0.02, 1.2]])
      e.add(d(new p(0.1 * i, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), n, [a, 0.13 + (0.1 - Math.abs(a)) * 0.3, s], [0.4, a * 3, 0], [1.2, 0.35, 1]));
    e.add(d(new I(0.1, 0.12, 0.04, 22), X(), [0, 0.12, 0.27], [1.2, 0, 0]));
    for (let a = 0; a < 9; a++) {
      const s = a / 9 * Math.PI * 2, i = d(new k(0.016, 0.055, 6), we(), [Math.cos(s) * 0.1, 0.12 + Math.sin(s) * 0.04, 0.29 + Math.sin(s) * 0.07], [1.2, 0, s + Math.PI / 2]);
      e.add(i);
    }
    F((a) => {
      e.add(b(t, [a * 0.09, 0.15, 0.14], [a * 0.13, 0.33, 0.2], 0.022, 0.014)), e.add(d(new p(0.035, 12, 10), D("lurker_eye", 15987144, 0.3), [a * 0.13, 0.35, 0.21])), e.add(d(new p(0.015, 8, 6), X(), [a * 0.13, 0.355, 0.24]));
    });
  },
  bog_chanter({ body: e, main: t, accent: n }) {
    const o = D("chanter_belly", 13223834, 0.55), a = D("chanter_weed", 3099170, 0.95), s = D("chanter_wet", 3820076, 0.25, 0.05), i = $(_0("#a3e635", 10741301), 0.55);
    F((c) => {
      e.add(...N(t, [c * 0.1, 0.22, -0.02], [c * 0.2, 0.15, 0.08], 0.06, 0.05)), e.add(b(t, [c * 0.2, 0.15, 0.08], [c * 0.14, 0.04, 0.06], 0.05, 0.035)), e.add(d(new p(0.05, 10, 8), s, [c * 0.15, 0.02, 0.11], void 0, [1.4, 0.4, 1.7]));
    }), e.add(d(j([[0.02, 0.14], [0.2, 0.18], [0.24, 0.3], [0.21, 0.44], [0.14, 0.53], [0.05, 0.56]], 22), t, [0, 0, -0.03], [0.32, 0, 0])), e.add(d(new p(0.16, 16, 12), o, [0, 0.32, 0.09], [0.32, 0, 0], [1, 1.1, 0.6])), e.add(d(new p(0.15, 18, 14), t, [0, 0.55, 0.12], void 0, [1.35, 0.72, 1.1])), e.add(d(new P(0.12, 0.012, 6, 26, Math.PI), X(), [0, 0.52, 0.2], [Math.PI / 2 + 0.25, 0, Math.PI], [1.3, 1, 1])), e.add(d(new p(0.09, 14, 12), i, [0, 0.45, 0.2], void 0, [1.2, 0.9, 0.9])), F((c) => {
      e.add(d(new p(0.045, 12, 10), t, [c * 0.1, 0.62, 0.16])), e.add(d(new p(0.028, 10, 8), D("chanter_eye", 15261808, 0.2), [c * 0.11, 0.63, 0.19])), e.add(d(new g(8e-3, 0.03, 8e-3), X(), [c * 0.115, 0.63, 0.215]));
    }), F((c) => {
      R0(e, t, t, s, [c * 0.19, 0.42, 0.04], [c * 0.28, 0.5, 0.12], [c * 0.26, 0.64, 0.18], 0.032);
      for (let l = -1; l <= 1; l++) e.add(d(new k(0.012, 0.07, 5), s, [c * 0.26 + l * 0.022, 0.69, 0.19], [0, 0, l * 0.3]));
    }), e.add(b(he(), [0.02, 0.4, -0.18], [0.06, 0.9, -0.24], 0.012, 9e-3));
    for (let c = 0; c < 4; c++) e.add(d(new k(0.01, 0.16, 5), D("reed", 9079370, 0.85), [0.06 + (c - 1.5) * 0.02, 0.92, -0.24], [0, 0, (c - 1.5) * 0.25]));
    e.add(d(new p(0.035, 10, 8), h0(), [0.06, 0.82, -0.24], void 0, [1, 1.2, 0.9])), e.add(d(new p(0.018, 8, 6), n, [0.06, 0.74, -0.22]));
    for (const [c, l, h] of [[0.16, 0.42, 0.02], [-0.15, 0.46, -0.06], [0.05, 0.5, -0.16], [-0.06, 0.36, -0.18]])
      e.add(d(new k(0.025, 0.14, 5), a, [c, l - 0.06, h], [Math.PI, 0, 0], [1, 1, 0.4]));
  },
  bell_ringer({ body: e, main: t, accent: n, rig: o }) {
    const a = D("bell_brass", 13145914, 0.3, 0.85), s = t0(), i = D("old_skin", 13084044, 0.75);
    W0(e, t, t, n0(), { x: 0.08, r: 0.05, hip: 0.32 }, o), e.add(d(j([[0.17, 0.12], [0.18, 0.2], [0.17, 0.34], [0.18, 0.48], [0.2, 0.58], [0.12, 0.66]], 22), t, [0, 0, 0], [0.18, 0, 0])), e.add(d(new P(0.175, 0.018, 8, 24), n0(), [0, 0.36, 0.03], [Math.PI / 2 + 0.18, 0, 0])), e.add(d(new P(0.045, 7e-3, 6, 16), s, [0.13, 0.32, 0.12], [0.3, 0.9, 0]));
    for (let c = 0; c < 4; c++) e.add(d(new g(0.012, 0.06, 6e-3), s, [0.11 + c * 0.016, 0.27, 0.14], [0, 0, (c - 1.5) * 0.3]));
    e.add(d(new p(0.1, 16, 12), i, [0, 0.74, 0.1])), e.add(d(new p(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), n0(), [0, 0.77, 0.09], [-0.15, 0, 0], [1, 0.7, 1.05])), e.add(d(new k(0.022, 0.07, 8), i, [0, 0.73, 0.21], [Math.PI / 2 + 0.3, 0, 0])), e.add(d(new k(0.06, 0.12, 10), D("grey_beard", 12104876, 0.95), [0, 0.64, 0.15], [Math.PI + 0.25, 0, 0], [1, 1, 0.6])), m0(e, D("rheumy_eye", 14209728, 0.3), 0.76, 0.185, 0.035, 0.011, 0.5), R0(e, t, t, i, [-0.18, 0.58, 0.04], [-0.22, 0.44, 0.1], [-0.2, 0.33, 0.16], 0.035), R0(e, t, t, i, [0.18, 0.6, 0.04], [0.28, 0.76, 0.06], [0.24, 0.95, 0.12], 0.035), e.add(d(new P(0.03, 8e-3, 6, 14), s, [0.24, 0.86, 0.12], [Math.PI / 2, 0, 0])), e.add(...Re(s, [0.24, 0.86, 0.12], [0.2, 0.5, 0.06], 0.016, 5e-3)), e.add(b(he(), [0.24, 0.88, 0.14], [0.24, 0.98, 0.12], 0.014)), e.add(d(j([[2e-3, -0.17], [0.08, -0.18], [0.088, -0.17], [0.065, -0.12], [0.052, -0.06], [0.038, -0.012], [2e-3, 0]], 22), a, [0.24, 0.89, 0.15])), e.add(d(new P(0.083, 8e-3, 6, 24), n, [0.24, 0.715, 0.15], [Math.PI / 2, 0, 0])), e.add(d(new p(0.022, 10, 8), s, [0.24, 0.7, 0.15]));
  },
  bat(e) {
    const { body: t, main: n, accent: o } = e, a = n, s = D("shriek_membrane", 9264053, 0.7, 0, { side: r.DoubleSide });
    t.add(d(new p(0.1, 14, 10), a, [0, 0.53, -0.07], [0.35, 0, 0], [0.9, 0.95, 1.4]));
    const i = [0, 0.62, 0.1];
    t.add(d(new p(0.104, 14, 10), a, i, void 0, [1.02, 0.92, 0.95]));
    for (let w = -2; w <= 2; w++) t.add(d(new k(0.035, 0.1, 5), a, [w * 0.045, 0.655 - Math.abs(w) * 0.022, -5e-3], [-1.15, 0, -w * 0.35]));
    t.add(d(new k(0.045, 0.13, 6), a, [0, 0.47, -0.22], [-1.9, 0, 0])), F((w) => {
      t.add(d(new k(0.066, 0.24, 9), a, [w * 0.088, 0.77, 0.075], [-0.12, 0, -w * 0.42], [1, 1, 0.45])), t.add(d(new k(0.042, 0.18, 8), o, [w * 0.086, 0.758, 0.098], [-0.12, 0, -w * 0.42], [1, 1, 0.35])), t.add(d(new k(0.013, 0.05, 5), we(), [w * 0.033, 0.588, 0.192], [Math.PI - 0.2, 0, 0])), t.add(d(new k(0.01, 0.034, 5), we(), [w * 0.026, 0.535, 0.187])), t.add(b(a, [w * 0.04, 0.47, -0.08], [w * 0.05, 0.38, -0.05], 0.014, 8e-3, 5));
    }), t.add(d(new p(0.052, 10, 8), X(), [0, 0.572, 0.166], void 0, [1.15, 0.95, 0.62])), t.add(d(new p(0.05, 10, 6), a, [0, 0.522, 0.135], void 0, [1.1, 0.5, 1.1])), t.add(d(new k(0.026, 0.04, 6), a, [0, 0.635, 0.202], [Math.PI / 2 - 0.5, 0, 0])), F((w) => t.add(d(new p(0.024, 6, 5), $(15680580, 1.8), [w * 0.053, 0.652, 0.182], [0, 0, w * 0.35], [1.3, 0.8, 0.7])));
    const c = new r.Matrix4().makeRotationZ(0.26).multiply(new r.Matrix4().makeRotationX(1.62)), l = (w, f, u) => {
      const M = new r.Vector3(f, u, 0).applyMatrix4(c);
      return [w * (0.06 + M.x), 0.56 + M.y, -0.04 + M.z];
    }, h = new r.Shape();
    h.moveTo(0, 0.05), h.lineTo(0.2, 0.19), h.quadraticCurveTo(0.42, 0.2, 0.6, -0.02), h.quadraticCurveTo(0.47, -0.02, 0.42, -0.2), h.quadraticCurveTo(0.31, -0.1, 0.22, -0.26), h.quadraticCurveTo(0.13, -0.14, 0, -0.17), F((w) => f0(e, w < 0 ? "wingL" : "wingR", [w * 0.06, 0.56, -0.04], () => {
      const f = new r.ShapeGeometry(h, 5);
      f.applyMatrix4(c), w < 0 && (f.scale(-1, 1, 1), f.index.array.reverse()), t.add(d(f, s, [w * 0.06, 0.56, -0.04]));
      const u = l(w, 0.2, 0.19);
      t.add(b(a, l(w, 0, 0.04), u, 0.026, 0.017, 6));
      for (const [M, m] of [[0.6, -0.02], [0.42, -0.2], [0.22, -0.26]]) t.add(b(a, u, l(w, M, m), 0.013, 5e-3, 5));
      t.add(d(new k(0.013, 0.05, 5), we(), [u[0], u[1] + 0.02, u[2] + 0.02], [0.8, 0, 0]));
    }));
  },
  dwarf_ghoul(e) {
    const { body: t, main: n } = e, o = D("husk_flesh", 9411192, 0.85), a = D("husk_beard", 13617070, 0.95), s = D("husk_gold", 15776058, 0.34, 0.45, { side: r.DoubleSide });
    W0(t, n, s, t0(), { x: 0.1, hip: 0.27, knee: 0.15, r: 0.058, spread: 0.04, bend: 0.04 }, e.rig), t.add(d(_e([[0.205, 0.17], [0.18, 0.26], [0.13, 0.36]], 6, 0.035, 20), n)), t.add(d(j([[0.135, 0.31], [0.165, 0.36], [0.2, 0.47], [0.205, 0.55], [0.16, 0.62], [0.08, 0.65]], 22), s, [0, 0, 0], [0.16, 0, 0], [1.05, 1, 0.84])), t.add(d(new P(0.15, 0.022, 5, 16), n0(), [0, 0.325, 0.01], [Math.PI / 2 + 0.1, 0, 0], [1.05, 0.86, 1]));
    for (const [c, l, h, w] of [[-0.115, 0.55, 0.5, 0.09], [-0.1, 0.475, -0.4, 0.1], [-0.122, 0.405, 0.35, 0.08]]) t.add(d(new g(0.02, w, 0.02), $(11032055, 1.8), [c, l, 0.158 + (l - 0.4) * 0.28], [0.1, -0.5, h]));
    const i = [0, 0.71, 0.1];
    t.add(d(new p(0.105, 14, 10), o, i, void 0, [1, 1.02, 0.98])), t.add(d(new k(0.026, 0.07, 5), o, [0, 0.705, 0.21], [0.5, 0, 0])), F((c) => t.add(d(new p(0.034, 7, 6), X(), [c * 0.045, 0.735, 0.183], void 0, [1.1, 0.8, 0.6]))), m0(t, $(11032055, 1.8), 0.735, 0.202, 0.045, 0.017, 0.9), t.add(d(j([[6e-3, 0.3], [0.036, 0.36], [0.066, 0.46], [0.1, 0.57], [0.112, 0.64], [0.095, 0.69], [0.03, 0.715]], 14), a, [0, 0, 0.285], [-0.1, 0, 0], [1, 1, 0.72])), t.add(d(new P(0.062, 0.014, 5, 12), s, [0, 0.46, 0.239], [Math.PI / 2 - 0.1, 0, 0], [1.12, 0.84, 1])), t.add(d(new P(0.036, 0.013, 5, 10), s, [0, 0.37, 0.248], [Math.PI / 2 - 0.1, 0, 0], [1.12, 0.84, 1])), t.add(d(new p(0.114, 14, 7, 0, Math.PI * 2, 0, Math.PI * 0.42), s, [0, 0.72, 0.092], [-0.1, 0, 0])), t.add(d(new I(0.122, 0.112, 0.045, 18, 1, !0), s, [0, 0.782, 0.085], [-0.1, 0, 0]));
    for (let c = 0; c < 7; c++) {
      const l = Math.PI / 2 + c / 7 * Math.PI * 2, h = c === 0 ? 0.13 : 0.085;
      t.add(d(new k(0.027, h, 4), s, [Math.cos(l) * 0.118, 0.8 + h / 2, 0.082 + Math.sin(l) * 0.115]));
    }
    F((c) => {
      t.add(d(new p(0.112, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), s, [c * 0.195, 0.565, 5e-3], [0, 0, -c * 0.55], [1.05, 0.9, 1.1])), t.add(d(new P(0.108, 0.014, 5, 14), t0(), [c * 0.2, 0.56, 5e-3], [Math.PI / 2, c * 0.55, 0], [1.05, 1.1, 1]));
    }), F((c) => f0(e, c < 0 ? "armL" : "armR", [c * 0.21, 0.55, 0.02], () => {
      t.add(...N(o, [c * 0.21, 0.55, 0.02], [c * 0.31, 0.41, 0.07], 0.048, 0.04)), t.add(b(s, [c * 0.31, 0.41, 0.07], [c * 0.29, 0.29, 0.22], 0.05, 0.062, 9)), t.add(d(new p(0.062, 8, 7), s, [c * 0.288, 0.275, 0.245], void 0, [1.1, 0.8, 1.1]));
      for (let l = -1; l < 2; l++) t.add(d(new k(0.019, 0.13, 5), s, [c * 0.286 + l * 0.038, 0.235, 0.315], [Math.PI / 2 + 0.7, 0, -l * 0.2]));
    }));
  },
  scorpio({ body: e, main: t, accent: n }) {
    const o = t, a = $(_0("#fbbf24", 16498468), 1.4);
    for (let w = 0; w < 4; w++)
      e.add(d(new p(0.15 - w * 0.012, 18, 12), o, [0, 0.17, 0.12 - w * 0.11], void 0, [1.1, 0.5, 0.75])), e.add(d(new P(0.13 - w * 0.012, 8e-3, 6, 22, Math.PI), a, [0, 0.17, 0.08 - w * 0.11], [0, 0, 0], [1.1, 0.55, 1]));
    e.add(d(new p(0.1, 16, 12), o, [0, 0.16, 0.24], void 0, [1, 0.6, 0.9])), m0(e, a, 0.2, 0.32, 0.03, 0.012, 1), F((w) => {
      for (let f = 0; f < 4; f++) {
        const u = 0.12 - f * 0.1, M = [w * 0.13, 0.16, u], m = [w * 0.28, 0.22, u + 0.02], y = [w * 0.36, 0, u - 0.02];
        e.add(...N(o, M, m, 0.018, 0.016)), e.add(b(o, m, y, 0.016, 8e-3, 8));
      }
      e.add(...N(o, [w * 0.1, 0.17, 0.28], [w * 0.2, 0.2, 0.38], 0.03, 0.028)), e.add(...N(o, [w * 0.2, 0.2, 0.38], [w * 0.2, 0.2, 0.5], 0.032, 0.04)), e.add(d(new p(0.06, 14, 10), o, [w * 0.2, 0.2, 0.54], void 0, [0.8, 0.7, 1.2])), e.add(d(new k(0.032, 0.14, 10), n, [w * 0.18, 0.2, 0.64], [Math.PI / 2, 0, w * 0.1], [1, 1, 0.7])), e.add(d(new k(0.026, 0.12, 10), n, [w * 0.24, 0.21, 0.62], [Math.PI / 2 - 0.1, 0, -w * 0.3], [1, 1, 0.7]));
    });
    const s = 0.2, i = -0.22, c = 0.26, l = 6;
    for (let w = 0; w < l; w++) {
      const f = Math.PI * (0.08 + w / (l - 1) * 0.7);
      e.add(d(new p(0.065 - w * 6e-3, 14, 10), o, [0, s + Math.sin(f) * c, i - Math.cos(f) * c], [f, 0, 0], [1, 0.8, 1.1]));
    }
    const h = Math.PI * 0.9;
    e.add(d(new p(0.045, 12, 10), a, [0, s + Math.sin(h) * c, i - Math.cos(h) * c])), e.add(d(new k(0.03, 0.14, 10), a, [0, s + Math.sin(h) * c - 0.04, i - Math.cos(h) * c + 0.06], [2.4, 0, 0]));
  },
  burning_fist({ body: e, main: t, accent: n }) {
    const o = D("black_iron", 2829104, 0.45, 0.75), a = $(_0("#fb923c", 16486972), 1.6), s = $(16639626, 1.8);
    e.add(d(new g(0.3, 0.22, 0.24), t, [0, 0.56, -0.02]));
    for (let i = 0; i < 4; i++) {
      const c = -0.11 + i * 0.075;
      e.add(...N(t, [c, 0.66, 0.08], [c, 0.66, 0.16], 0.036, 0.034)), e.add(...N(t, [c, 0.66, 0.16], [c, 0.56, 0.18], 0.034, 0.03)), e.add(b(t, [c, 0.56, 0.18], [c, 0.5, 0.12], 0.03, 0.026)), e.add(d(new p(0.026, 10, 8), a, [c, 0.68, 0.16], void 0, [1, 0.7, 0.8]));
    }
    e.add(...N(t, [-0.16, 0.54, 0.04], [-0.16, 0.5, 0.16], 0.04, 0.034)), e.add(b(t, [-0.16, 0.5, 0.16], [-0.08, 0.5, 0.2], 0.034, 0.028)), e.add(d(j([[0.15, 0.36], [0.17, 0.39], [0.17, 0.46], [0.15, 0.48]], 24), o, [0, 0, -0.04], void 0, [1, 1, 0.85]));
    for (let i = 0; i < 6; i++) {
      const c = i / 6 * Math.PI * 2;
      e.add(d(new p(0.014, 8, 6), A0(), [Math.cos(c) * 0.17, 0.42, Math.sin(c) * 0.145 - 0.04]));
    }
    e.add(d(new k(0.15, 0.36, 18), a, [0, 0.18, -0.05], [Math.PI, 0, 0])), e.add(d(new k(0.08, 0.26, 14), s, [0, 0.22, -0.05], [Math.PI, 0, 0]));
  },
  brimstone_warden({ body: e, main: t, accent: n, enemy: o, rig: a }) {
    const s = t, i = $(_0(o.accentColor, 16436245), 1.2), c = $(16347926, 1.6);
    W0(e, s, s, s, { x: 0.12, hip: 0.28, knee: 0.15, r: 0.07, spread: 0.02 }, a), e.add(d(new r.DodecahedronGeometry(0.24, 1), s, [0, 0.44, 0], [0.2, 0.4, 0], [1.1, 0.95, 0.85])), e.add(d(new r.DodecahedronGeometry(0.1, 0), wt(), [0.12, 0.56, -0.14], [0.5, 0.2, 0.1])), e.add(d(new r.DodecahedronGeometry(0.08, 0), wt(), [-0.15, 0.5, -0.12], [0.1, 0.7, 0.3]));
    for (const [l, h, w] of [[0.06, 0.4, 0.6], [-0.08, 0.48, -0.4], [0.02, 0.32, -0.2]]) e.add(d(new g(0.012, 0.14, 0.01), c, [l, h, 0.2], [0.2, 0, w]));
    e.add(d(new r.DodecahedronGeometry(0.09, 0), s, [0, 0.66, 0.1])), m0(e, i, 0.67, 0.18, 0.035, 0.014, 0.7), F((l) => {
      e.add(...N(s, [l * 0.2, 0.56, 0], [l * 0.26, 0.74, 0.03], 0.06, 0.05)), e.add(...N(s, [l * 0.26, 0.74, 0.03], [l * 0.16, 0.86, 0.02], 0.05, 0.045));
    }), e.add(d(j([[0.03, 0.82], [0.12, 0.84], [0.2, 0.9], [0.22, 0.95], [0.2, 0.96]], 24), t0())), e.add(d(new P(0.21, 0.014, 6, 28), D("brass", 11962938, 0.36, 0.8), [0, 0.955, 0], [Math.PI / 2, 0, 0])), e.add(d(new p(0.18, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), i, [0, 0.93, 0], void 0, [1, 0.45, 1]));
    for (let l = 0; l < 3; l++) {
      const h = l / 3 * Math.PI * 2;
      e.add(d(new k(0.05, 0.16, 10), c, [Math.cos(h) * 0.07, 1.04, Math.sin(h) * 0.07], [0, 0, Math.cos(h) * 0.2]));
    }
    e.add(d(new k(0.07, 0.22, 12), $(16639626, 1.8), [0, 1.06, 0]));
  },
  cinder_herald({ body: e, main: t, accent: n }) {
    const o = $(16486972, 1.5), a = D("ash_skin", 7037532, 0.9), s = D("ash_trim", 3814192, 0.9), i = t0();
    e.add(d(F0([[0.25, 0], [0.195, 0.15], [0.135, 0.4], [0.155, 0.55], [0.13, 0.64], [0.05, 0.69]], 0.01, 0.09, 20), t, [0, 0, 0], void 0, [1, 1, 0.86])), e.add(d(F0([[0.225, 0.49], [0.195, 0.59], [0.1, 0.69]], 0.01, 0.06, 16), s)), e.add(d(new P(0.142, 0.02, 5, 14), i, [0, 0.41, 0], [Math.PI / 2, 0, 0], [1, 0.86, 1])), e.add(d(new g(0.11, 0.3, 0.014), s, [0, 0.25, 0.165], [-0.2, 0, 0]));
    const c = 0.71, l = 0.02;
    e.add(d(j([[0.04, c - 0.03], [0.1, c], [0.115, c + 0.03], [0.1, c + 0.035]], 14), i, [0, 0, l]));
    for (let f = 0; f < 6; f++) {
      const u = f / 6 * Math.PI * 2 + Math.PI / 6;
      e.add(b(i, [Math.cos(u) * 0.1, c + 0.03, l + Math.sin(u) * 0.1], [Math.cos(u) * 0.092, c + 0.2, l + Math.sin(u) * 0.092], 0.011, 0.01, 4));
    }
    e.add(d(new k(0.135, 0.11, 6), i, [0, c + 0.25, l], [0, Math.PI / 6, 0]), d(new P(0.028, 9e-3, 5, 10), i, [0, c + 0.33, l])), e.add(d(new p(0.068, 9, 7), o, [0, c + 0.085, l]), d(new r.OctahedronGeometry(0.05, 0), o, [0, c + 0.14, l], [0, 0.6, 0], [0.8, 1.5, 0.8]));
    const h = [[0.03, 0.765, 0.13], [0.1, 0.7, 0.23], [0.17, 0.68, 0.33], [0.23, 0.73, 0.42], [0.255, 0.83, 0.465]];
    ne(e, n, h, 0.018, 0.05, 9);
    for (const [f, u] of [[1, 0.026], [2, 0.034], [3, 0.043]]) e.add(d(new p(u, 8, 6), n, h[f]));
    e.add(d(new I(0.13, 0.046, 0.11, 14, 1, !0), n, [0.264, 0.88, 0.483], [0.28, 0, -0.2]), d(new p(0.08, 9, 6), o, [0.262, 0.885, 0.482], void 0, [1, 0.45, 1])), e.add(b(t, [0.13, 0.6, 0], [0.27, 0.52, 0.11], 0.052, 0.066, 9), b(t, [0.27, 0.52, 0.11], [0.19, 0.62, 0.25], 0.056, 0.05, 9)), e.add(d(new p(0.046, 8, 7), a, [0.155, 0.672, 0.305], void 0, [1, 0.95, 1.15])), e.add(b(t, [-0.13, 0.6, 0], [-0.26, 0.5, 0.06], 0.052, 0.066, 9), b(t, [-0.26, 0.5, 0.06], [-0.375, 0.56, 0.03], 0.056, 0.046, 9)), e.add(d(new p(0.044, 8, 7), a, [-0.405, 0.575, 0.02])), e.add(b(he(), [-0.41, 0.01, 0.02], [-0.42, 1.16, -0.03], 0.017, 0.015, 7), d(new k(0.03, 0.09, 5), i, [-0.42, 1.2, -0.03])), e.add(b(he(), [-0.58, 1.08, -0.01], [-0.26, 1.08, -0.01], 0.011, 0.011, 5));
    const w = new r.Shape();
    w.moveTo(-0.14, 0), w.lineTo(0.14, 0), w.lineTo(0.14, -0.4), w.lineTo(0.07, -0.31), w.lineTo(0, -0.42), w.lineTo(-0.07, -0.31), w.lineTo(-0.14, -0.4), e.add(d(I0(w, 0.014), n, [-0.42, 1.08, 5e-3])), e.add(d(new P(0.062, 0.016, 5, 8), o, [-0.42, 0.93, 0.017]));
  },
  shade_duelist({ body: e, main: t, accent: n }) {
    const o = D("razor_steel", 15134197, 0.18, 0.9), a = $(_0("#a5b4fc", 10859772), 1.8), s = D("shade_wisp", 1973067, 0.8, 0, { transparent: !0, opacity: 0.7, depthWrite: !1 });
    e.add(...N(t, [0.06, 0.36, 0.02], [0.08, 0.2, 0.16], 0.04, 0.035)), e.add(b(t, [0.08, 0.2, 0.16], [0.08, 0.06, 0.18], 0.035, 0.026)), e.add(d(new p(0.035, 10, 8), p0(), [0.08, 0.035, 0.21], void 0, [0.9, 0.7, 1.6])), e.add(...N(t, [-0.06, 0.36, -0.02], [-0.08, 0.2, -0.14], 0.04, 0.035)), e.add(b(t, [-0.08, 0.2, -0.14], [-0.1, 0.06, -0.27], 0.035, 0.026)), e.add(d(new p(0.035, 10, 8), p0(), [-0.1, 0.035, -0.26], void 0, [0.9, 0.7, 1.6])), e.add(d(j([[0.09, 0.34], [0.1, 0.4], [0.12, 0.52], [0.14, 0.6], [0.08, 0.68]], 20), t, [0, 0, 0.02], [0.15, 0, 0])), e.add(d(new P(0.095, 0.012, 6, 22), n, [0, 0.39, 0.02], [Math.PI / 2 + 0.15, 0, 0])), e.add(d(new I(0.1, 0.13, 0.1, 22, 1, !0, Math.PI * 0.6, Math.PI * 1.1), t, [0, 0.72, 0.03], void 0, void 0)), e.add(d(new I(0.15, 0.24, 0.42, 22, 1, !0, Math.PI * 0.55, Math.PI * 0.9), D("shade_cape", 1249582, 0.85, 0, { side: r.DoubleSide }), [0, 0.47, -0.02], [-0.15, 0, 0])), e.add(d(new p(0.09, 16, 12), t, [0, 0.8, 0.07])), m0(e, a, 0.81, 0.15, 0.03, 0.014, 0.6), R0(e, t, t, p0(), [0.12, 0.63, 0.04], [0.2, 0.58, 0.18], [0.22, 0.56, 0.32], 0.03), e.add(d(new p(0.05, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), n, [0.22, 0.56, 0.35], [Math.PI / 2, 0, 0])), e.add(d(H0(0.6, 0.022, 8e-3, 0.06), o, [0.22, 0.56, 0.36], [Math.PI / 2, 0, 0])), R0(e, t, t, p0(), [-0.12, 0.63, 0], [-0.2, 0.72, -0.08], [-0.16, 0.82, -0.14], 0.03);
    for (let i = 0; i < 4; i++) e.add(d(new k(0.04, 0.24, 8), s, [(i - 1.5) * 0.06, 0.3, -0.16], [Math.PI + 0.5 + i % 2 * 0.2, 0, (i - 1.5) * 0.15]));
  },
  dwarf_warlock({ body: e, main: t, accent: n }) {
    const o = $(15235577, 1.6), a = D("page", 15326400, 0.9), s = D("book_cover", 3870026, 0.7);
    e.add(d(F0([[0.25, 0], [0.235, 0.12], [0.2, 0.3], [0.185, 0.42], [0.08, 0.5]], 0.01, 0.03, 20), t, void 0, void 0, [1, 1, 0.9])), e.add(d(new P(0.212, 0.022, 5, 16), n, [0, 0.26, 0], [Math.PI / 2, 0, 0], [1, 0.9, 1])), e.add(d(new p(0.1, 12, 9), X(), [0, 0.56, 0.05])), e.add(d(new p(0.034, 8, 6), c0(), [0, 0.545, 0.165], void 0, [0.95, 0.9, 1.2])), F((c) => e.add(d(new p(0.024, 6, 5), o, [c * 0.048, 0.588, 0.142]))), e.add(d(new k(0.115, 0.32, 10), a, [0, 0.385, 0.15], [Math.PI + 0.12, 0, 0], [1.15, 1, 0.6])), F((c) => e.add(b(a, [c * 0.02, 0.525, 0.175], [c * 0.13, 0.47, 0.19], 0.03, 0.01, 6))), e.add(d(j([[0.29, 0.6], [0.2, 0.625], [0.12, 0.655], [0.105, 0.75], [0.065, 0.85]], 20), t, [0, 0, 0.18], [-0.28, 0, 0])), e.add(d(j([[0.12, 0.645], [0.285, 0.592]], 20), t, [0, 0, 0.18], [-0.28, 0, 0])), ne(e, t, [[0, 0.81, -0.05], [0.03, 0.9, -0.08], [0.11, 0.93, -0.13], [0.17, 0.885, -0.17]], 0.066, 0.012, 9), e.add(d(new p(0.049, 9, 6), t, [0.03, 0.9, -0.08]), d(new p(0.031, 6, 5), t, [0.11, 0.93, -0.13])), e.add(d(new P(0.119, 0.019, 5, 14), n, [0, 0.642, -5e-3], [Math.PI / 2 - 0.28, 0, 0]));
    for (let c = -1; c < 2; c++) {
      const l = [c * 0.25, 0.7 - Math.abs(c) * 0.05, -0.33];
      e.add(b(a, [c * 0.09, 0.3, -0.2], l, 0.04, 0.04, 8), d(new p(0.024, 6, 5), n, l));
    }
    F((c) => {
      e.add(d(new g(0.17, 0.016, 0.22), s, [c * 0.084, 0.42, 0.37], [0.35, 0, c * 0.2]), d(new g(0.155, 0.02, 0.2), a, [c * 0.08, 0.435, 0.372], [0.35, 0, c * 0.2])), e.add(d(new g(0.09, 6e-3, 0.016), o, [c * 0.08, 0.47, 0.335], [0.35, 0, c * 0.2]), d(new g(0.07, 6e-3, 0.016), o, [c * 0.08, 0.452, 0.385], [0.35, 0, c * 0.2]));
    }), e.add(b(t, [-0.16, 0.43, 0.03], [-0.26, 0.36, 0.2], 0.055, 0.065, 8), d(new p(0.04, 7, 6), c0(), [-0.25, 0.36, 0.25])), e.add(b(t, [0.16, 0.43, 0.03], [0.32, 0.46, 0.16], 0.055, 0.065, 8), d(new p(0.04, 7, 6), c0(), [0.335, 0.48, 0.2]));
    const i = new r.Shape();
    i.moveTo(0, 0), i.quadraticCurveTo(0.075, 0.16, 0.02, 0.4), i.quadraticCurveTo(-0.05, 0.22, 0, 0), e.add(d(new r.ShapeGeometry(i, 5), D("quill_feather", 16118015, 0.6, 0, { side: r.DoubleSide }), [0.33, 0.47, 0.23], [-0.2, 0.5, -0.45])), e.add(d(new k(0.014, 0.09, 5), o, [0.31, 0.43, 0.25], [Math.PI, 0, -0.45]));
  },
  thief(e) {
    const { body: t, main: n, accent: o } = e;
    W0(t, p0(), p0(), n0(), { x: 0.06, hip: 0.33, knee: 0.2, bend: 0.09, r: 0.036, spread: 0.05, stride: 0.1 }, e.rig), t.add(d(j([[0.075, 0.28], [0.07, 0.38], [0.105, 0.52], [0.1, 0.6], [0.04, 0.66]], 14), p0(), [0, 0, 0], [0.32, 0, 0], [1, 1, 0.8])), t.add(d(F0([[0.215, 0.1], [0.185, 0.26], [0.16, 0.42], [0.145, 0.56], [0.1, 0.66], [0.05, 0.7]], 1.5, 0.12, 20), n, [0, 0, -0.02], [0.33, 0, 0], [1, 1, 0.9]));
    for (const [i, c, l] of [[-0.13, 0.13, 0.042], [0, 0.17, 0.052], [0.13, 0.12, 0.042]]) ne(t, n, [[i * 0.9, c + 0.16, -0.12], [i * 1.25, c, -0.25], [i * 1.15, c - 0.05, -0.33], [i * 1.55, c - 0.04, -0.4]], l, 4e-3, 5);
    t.add(d(new p(0.112, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.76), n, [0, 0.785, 0.2], [-0.9, 0, 0], [0.92, 1.15, 1.08]));
    const a = [[0, 0.838, 0.17], [0, 0.85, 0.095], [3e-3, 0.828, 0.03], [8e-3, 0.775, -0.02], [0.012, 0.71, -0.045]];
    ne(t, n, a, 0.092, 0.012, 9);
    for (const [i, c] of [[1, 0.072], [2, 0.052], [3, 0.032]]) t.add(d(new p(c, 9, 6), n, a[i]));
    t.add(d(new p(0.08, 12, 8), X(), [0, 0.785, 0.245], void 0, [0.95, 1.1, 0.75])), F((i) => t.add(d(new p(0.024, 8, 6), $(16436245, 1.8), [i * 0.036, 0.8, 0.298], [0, 0, i * 0.5], [1.3, 0.42, 0.6]))), t.add(d(new P(0.082, 0.028, 6, 12), n, [0, 0.69, 0.165], [Math.PI / 2 + 0.45, 0, 0], [1.1, 1, 1])), t.add(d(new P(0.08, 0.018, 5, 12), o, [0, 0.36, 0.055], [Math.PI / 2 + 0.32, 0, 0], [1, 0.85, 1])), t.add(d(new g(0.04, 0.17, 0.012), o, [-0.07, 0.27, 0.13], [0.05, 0, -0.12])), t.add(d(new p(0.048, 10, 8), n0(), [0.095, 0.29, 0.12], void 0, [1, 1.1, 1]), d(new P(0.022, 9e-3, 5, 9), C0(), [0.095, 0.342, 0.12], [Math.PI / 2, 0, 0]));
    const s = D("razor_steel", 15134197, 0.3, 0.5);
    f0(e, "armR", [0.115, 0.61, 0.16], () => {
      t.add(b(n, [0.1, 0.62, 0.15], [0.235, 0.5, 0.2], 0.042, 0.03), d(new p(0.031, 6, 5), p0(), [0.235, 0.5, 0.2])), t.add(b(p0(), [0.235, 0.5, 0.2], [0.2, 0.47, 0.37], 0.029, 0.023), d(new p(0.031, 6, 5), n0(), [0.2, 0.47, 0.385])), t.add(d(H0(0.3, 0.045, 0.012, 0.13, 0.03), s, [0.2, 0.475, 0.4], [1.35, 0, -0.25]), d(new g(0.075, 0.018, 0.024), n0(), [0.2, 0.475, 0.4], [1.35, 0, -0.25]));
    }), f0(e, "armL", [-0.115, 0.61, 0.16], () => {
      t.add(b(n, [-0.1, 0.62, 0.15], [-0.25, 0.54, 0.12], 0.042, 0.03), d(new p(0.031, 6, 5), p0(), [-0.25, 0.54, 0.12])), t.add(b(p0(), [-0.25, 0.54, 0.12], [-0.29, 0.62, 0.26], 0.029, 0.023), d(new p(0.031, 6, 5), n0(), [-0.29, 0.625, 0.275])), t.add(d(H0(0.24, 0.04, 0.012, 0.11, 0.025), s, [-0.29, 0.61, 0.285], [Math.PI - 0.35, 0, 0.15]), d(new g(0.065, 0.018, 0.024), n0(), [-0.29, 0.61, 0.285], [Math.PI - 0.35, 0, 0.15]));
    });
  },
  shaman(e) {
    const { body: t, main: n, accent: o } = e, a = $(9684477, 1.8), s = D("weaver_copper", 13662782, 0.4, 0.45), i = D("feather_white", 15067115, 0.8);
    t.add(d(_e([[0.19, 0], [0.17, 0.1], [0.12, 0.4]], 7, 0.03, 20), D("weaver_skirt", 5978654, 0.9))), t.add(d(F0([[0.32, 0.27], [0.27, 0.42], [0.17, 0.57], [0.07, 0.65]], 0.01, 0.075, 24), n)), t.add(d(F0([[0.33, 0.265], [0.31, 0.32]], 0.01, 0.075, 24), o, [0, 4e-3, 0])), t.add(d(new p(0.1, 12, 9), n, [0, 0.75, 0]));
    const c = [-0.16, 0, 0];
    t.add(d(I0(de(0.2, 0.31, 0.08), 0.036), i, [0, 0.755, 0.11], c)), t.add(d(new g(0.19, 0.03, 0.03), s, [0, 0.838, 0.138], c), d(new g(0.032, 0.13, 0.036), s, [0, 0.75, 0.138], c)), F((l) => {
      t.add(d(new g(0.066, 0.034, 0.024), a, [l * 0.054, 0.792, 0.146], [-0.16, 0, l * 0.3])), t.add(d(new g(0.016, 0.075, 0.012), o, [l * 0.062, 0.7, 0.127], [-0.16, 0, l * 0.3]));
    }), t.add(d(new g(0.07, 0.022, 0.02), X(), [0, 0.655, 0.115], c));
    for (let l = -4; l <= 4; l++) {
      const h = l * 0.32, w = l % 2 ? 0.27 : 0.32;
      t.add(d(new k(0.042, 0.24, 6), l % 2 ? o : i, [Math.sin(h) * w * 0.72, 0.77 + Math.cos(h) * w * 0.72, 0.05], [-0.16, 0, -h], [1, 1, 0.3]));
    }
    f0(e, "armL", [-0.15, 0.58, 0.02], () => {
      t.add(b(n, [-0.13, 0.58, 0.02], [-0.28, 0.49, 0.12], 0.045, 0.06, 8), b(c0(), [-0.28, 0.49, 0.12], [-0.32, 0.5, 0.21], 0.028, 0.024, 7)), t.add(d(new p(0.036, 7, 6), c0(), [-0.325, 0.505, 0.225])), t.add(d(new P(0.036, 0.012, 5, 9), s, [-0.295, 0.493, 0.155], [0.2, -0.4, 0]));
    }), f0(e, "armR", [0.15, 0.58, 0.02], () => {
      t.add(b(n, [0.13, 0.58, 0.02], [0.28, 0.5, 0.1], 0.045, 0.06, 8), b(c0(), [0.28, 0.5, 0.1], [0.34, 0.5, 0.17], 0.028, 0.024, 7)), t.add(d(new p(0.036, 7, 6), c0(), [0.35, 0.5, 0.18])), t.add(b(D("weaver_skirt", 5978654, 0.9), [0.35, 0.03, 0.18], [0.35, 0.86, 0.18], 0.018, 0.02, 7)), t.add(d(new P(0.105, 0.016, 6, 18, Math.PI * 1.7), s, [0.35, 0.97, 0.18], [0, 0, Math.PI * 0.65]));
      for (let l = 0; l < 3; l++) t.add(d(new P(0.026, 9e-3, 5, 9), s, [0.35, 0.72 + l * 0.045, 0.18], [Math.PI / 2, 0, 0]));
      t.add(d(new r.IcosahedronGeometry(0.052, 0), a, [0.35, 0.97, 0.18]));
      for (let l = 0; l < 3; l++) {
        const h = 0.5 + l * 2.1;
        t.add(b(a, [0.35, 0.97, 0.18], [0.35 + Math.cos(h) * 0.095, 0.97 + Math.sin(h) * 0.095, 0.18], 0.012, 4e-3, 4));
      }
    });
  },
  crab({ body: e, main: t, accent: n, rig: o }) {
    const a = $(16639626, 1.2);
    e.add(d(j([[1e-3, 0.02], [0.2, 0.02], [0.27, 0.12], [0.3, 0.22], [0.27, 0.3], [0.16, 0.36], [1e-3, 0.38]], 26), t, [0, 0, -0.02], void 0, [1.3, 1, 1.05]));
    for (const [i, c] of [[0.14, 0.275], [0.22, 0.3], [0.3, 0.27]])
      e.add(d(new P(c, 0.016, 6, 30), n, [0, i, -0.02], [Math.PI / 2, 0, 0], [1.3, 1, 1]));
    e.add(d(new g(0.06, 0.06, 0.32), n, [0, 0.36, -0.02]));
    const s = [[], []];
    F((i) => {
      e.add(...N(t, [i * 0.1, 0.3, 0.2], [i * 0.12, 0.44, 0.26], 0.018, 0.015)), e.add(d(new p(0.036, 12, 10), a, [i * 0.12, 0.45, 0.27])), e.add(d(new p(0.016, 8, 6), X(), [i * 0.12, 0.45, 0.295], void 0, [1, 1, 0.5]));
      const c = e.children.length;
      R0(e, t, t, n, [i * 0.24, 0.2, 0.12], [i * 0.36, 0.24, 0.26], [i * 0.34, 0.22, 0.4], 0.034), e.add(d(new k(0.055, 0.2, 8), n, [i * 0.36, 0.22, 0.5], [Math.PI / 2, 0, -i * 0.25])), e.add(d(new p(0.02, 8, 6), X(), [i * 0.36, 0.22, 0.6]));
      const l = d(new k(0.04, 0.15, 7), t, [i * 0.31, 0.19, 0.48], [Math.PI / 2, 0, i * 0.2]), [h, w] = i < 0 ? ["clawL", "pincerL"] : ["clawR", "pincerR"];
      o?.attach(h, [i * 0.24, 0.2, 0.12], e.children.slice(c)), o?.attach(w, [i * 0.33, 0.2, 0.41], [l], h), e.add(l), [0.1, -0.03, -0.16].forEach((f, u) => {
        const M = e.children.length;
        e.add(...N(t, [i * 0.2, 0.18, f], [i * 0.36, 0.27, f + 0.02], 0.024, 0.02)), e.add(b(n, [i * 0.36, 0.27, f + 0.02], [i * 0.47, 0, f - 0.02], 0.02, 0.011)), e.add(d(new p(0.016, 8, 6), n, [i * 0.47, 0.012, f - 0.02])), s[(u + (i < 0 ? 0 : 1)) % 2].push(...e.children.slice(M));
      });
    }), o?.attach("tripodA", [0, 0, 0], s[0]), o?.attach("tripodB", [0, 0, 0], s[1]);
  },
  swarm({ body: e, main: t, accent: n }) {
    const o = _("swarm_wing", () => new r.MeshStandardMaterial({ color: 14870768, transparent: !0, opacity: 0.55, roughness: 0.2, side: r.DoubleSide, depthWrite: !1 })), a = $(15680580, 1.1);
    for (let s = 0; s < 6; s++) {
      const i = s / 6 * Math.PI * 2, c = new r.Group();
      c.position.set(Math.cos(i) * 0.22, 0.44 + s % 3 * 0.12, Math.sin(i) * 0.22), c.rotation.y = i + Math.PI / 2, c.add(
        d(new p(0.032, 10, 8), t, [0, 0, 0], void 0, [1, 0.9, 1.1]),
        d(new p(0.04, 10, 8), s % 2 === 0 ? t : n, [0, 0, -0.055], void 0, [0.85, 0.85, 1.5]),
        d(new p(0.02, 8, 6), X(), [0, 6e-3, 0.036]),
        d(new p(7e-3, 6, 5), a, [0.011, 0.012, 0.05]),
        d(new p(7e-3, 6, 5), a, [-0.011, 0.012, 0.05]),
        d(lt(0.1, 0.05, 2, 6e-3), o, [0.02, 0.03, 0], [0.25, 0, 0.3]),
        d(lt(0.1, 0.05, 2, 6e-3), o, [-0.02, 0.03, 0], [0.25, Math.PI, 0.3])
      ), e.add(c);
    }
  },
  mire_sovereign({ body: e, main: t, accent: n }) {
    const o = $(8702998, 1.2);
    e.add(d(new p(0.46, 24, 18), t, [0, 0.36, 0], void 0, [1.1, 0.82, 1.1]));
    for (let s = 0; s < 7; s++) {
      const i = s / 7 * Math.PI * 2 + 0.3, c = 0.36 + s % 2 * 0.06;
      e.add(d(new p(0.13 + s % 3 * 0.025, 14, 10), t, [Math.cos(i) * c, 0.18 + s % 2 * 0.05, Math.sin(i) * c], void 0, [1, 0.7, 1]));
    }
    F((s) => {
      e.add(d(new p(0.12, 14, 10), X(), [s * 0.17, 0.5, 0.34], void 0, [1, 1.1, 0.55])), e.add(d(new p(0.085, 14, 10), n, [s * 0.17, 0.5, 0.38], void 0, [1, 1.05, 0.6])), e.add(d(new p(0.035, 10, 8), o, [s * 0.17, 0.5, 0.44], void 0, [1, 1, 0.5])), e.add(d(new p(0.012, 8, 6), X(), [s * 0.2, 0.53, 0.46]));
    });
    const a = [
      [[0.32, 0.26, 0.18], 0.13],
      [[-0.3, 0.5, -0.15], 0.1],
      [[0.12, 0.7, -0.1], 0.07],
      [[-0.18, 0.2, 0.38], 0.06]
    ];
    for (const [s, i] of a) e.add(d(new p(i, 14, 10), n, s));
    for (let s = 0; s < 4; s++) {
      const i = s / 4 * Math.PI * 2 + 1.1, c = [Math.cos(i) * 0.3, 0.5, Math.sin(i) * 0.3], l = [Math.cos(i) * 0.58, 0.04, Math.sin(i) * 0.58];
      e.add(b(t, c, l, 0.05, 0.035)), e.add(d(new p(0.045, 10, 8), n, [l[0], 0.045, l[2]], void 0, [1, 0.55, 1]));
    }
    for (let s = 0; s < 5; s++) {
      const i = s / 5 * Math.PI * 2;
      e.add(d(new k(0.035, 0.14, 8), n, [Math.cos(i) * 0.14, 0.8, Math.sin(i) * 0.14]));
    }
  },
  evil_eye({ body: e, main: t, accent: n }) {
    const o = t0();
    e.add(d(new p(0.32, 24, 18), t, [0, 0.56, 0])), e.add(d(new P(0.33, 0.045, 8, 28, Math.PI), o, [0, 0.56, 0.02])), e.add(d(new p(0.17, 16, 12), n, [0, 0.56, 0.24], void 0, [1, 1, 0.45])), e.add(d(new P(0.17, 0.018, 8, 24), X(), [0, 0.56, 0.245])), e.add(d(new p(0.06, 14, 10), X(), [0, 0.56, 0.34], void 0, [0.35, 1.5, 0.5])), e.add(d(new p(0.022, 8, 6), $(16777215, 1.2), [0.07, 0.64, 0.33]));
    for (let a = 0; a < 3; a++) {
      const s = (a - 1) * 0.3, i = [s, 0.03, -0.34 - (a === 1 ? 0.04 : 0)];
      e.add(...N(t, [s * 0.4, 0.3, -0.12], i, 0.05, 0.018)), e.add(d(new p(0.03, 10, 8), n, [i[0], 0.03, i[2]]));
    }
  },
  vaelor({ body: e, main: t, accent: n }) {
    const o = $(16707722, 0.8);
    e.add(d(new r.IcosahedronGeometry(0.46, 1), t, [0, 0.72, 0], void 0, [1, 1.15, 0.9])), e.add(d(new p(0.2, 14, 12), n, [0, 0.74, 0.34])), e.add(d(new P(0.2, 0.02, 8, 24), X(), [0, 0.74, 0.36])), e.add(d(new p(0.07, 14, 10), X(), [0, 0.74, 0.5], void 0, [0.45, 1.5, 0.5])), e.add(d(new p(0.025, 8, 6), o, [0.06, 0.78, 0.5]));
    const a = [
      [[0.12, 0.74, 0.36], 0.35],
      [[-0.3, 0.9, 0.2], -0.6],
      [[0.28, 0.5, 0.22], 0.9]
    ];
    for (const [s, i] of a) e.add(d(new g(0.03, 0.5, 0.03), n, s, [0, 0, i]));
    e.add(d(new r.CylinderGeometry(0.34, 0.5, 0.16, 6), t, [0, 0.08, 0])), e.add(d(new P(0.4, 0.015, 6, 36), n, [0, 0.17, 0], [Math.PI / 2, 0, 0]));
    for (let s = 0; s < 6; s++) {
      const i = s / 6 * Math.PI * 2;
      e.add(d(new r.OctahedronGeometry(0.1, 0), n, [Math.cos(i) * 0.72, 0.6 + s % 2 * 0.3, Math.sin(i) * 0.72], [0, i, 0], [0.6, 1.4, 0.6]));
    }
  },
  mimic({ body: e }) {
    const { root: t, lid: n } = dn({ mouth: !0 });
    n.rotation.x = rn, e.add(t), e.userData.mimicLid = n;
  },
  spark_automaton({ body: e, main: t, accent: n }) {
    const o = $(9684477, 1.4);
    e.add(d(new p(0.22, 18, 14), t, [0, 0.56, 0], void 0, [1, 0.8, 1])), e.add(d(new P(0.225, 0.025, 8, 36), n, [0, 0.56, 0], [Math.PI / 2, 0, 0])), e.add(d(new p(0.07, 14, 10), o, [0, 0.56, 0.2], void 0, [1, 1, 0.5])), e.add(d(new P(0.075, 0.012, 8, 20), n, [0, 0.56, 0.205]));
    for (let a = 0; a < 3; a++) {
      const s = a / 3 * Math.PI * 2 + 0.2;
      e.add(b(n, [0, 0.5, 0], [Math.cos(s) * 0.24, 0.42, Math.sin(s) * 0.24], 0.016, 0.012)), e.add(d(H0(0.14, 0.05, 0.012, 0.04), n, [Math.cos(s) * 0.2, 0.42, Math.sin(s) * 0.2], [Math.PI / 2, 0, s]));
    }
    e.add(d(new k(0.07, 0.14, 10), $(6333946, 1.1), [0, 0.36, 0], [Math.PI, 0, 0])), e.add(b(n, [0, 0.76, 0], [0, 0.92, 0], 0.03, 0.02));
    for (let a = 0; a < 3; a++) e.add(d(new P(0.035 + a * 8e-3, 8e-3, 6, 14), n, [0, 0.8 + a * 0.04, 0], [Math.PI / 2, 0, 0]));
    e.add(d(new p(0.045, 12, 10), o, [0, 0.94, 0]));
    for (let a = 0; a < 3; a++) {
      const s = a / 3 * Math.PI * 2 + 0.5;
      e.add(b(o, [0, 0.94, 0], [Math.cos(s) * 0.1, 1, Math.sin(s) * 0.1], 5e-3, 3e-3));
    }
  },
  slime({ body: e, main: t, accent: n }) {
    const o = _(`mm_jelly_${t.color.getHexString()}`, () => new r.MeshStandardMaterial({ color: t.color.clone().offsetHSL(0, 0, 0.08), roughness: 0.12, transparent: !0, opacity: 0.5, depthWrite: !1 })), a = j([[0.345, 0], [0.375, 0.05], [0.36, 0.14], [0.335, 0.25], [0.285, 0.36], [0.2, 0.445], [0.1, 0.485], [1e-3, 0.495]], 28), s = a.attributes.position;
    for (let c = 0; c < s.count; c++) {
      const l = s.getX(c), h = s.getY(c), w = s.getZ(c), f = Math.atan2(w, l), u = 1 + 0.035 * Math.sin(f * 3 + h * 6) + 0.03 * Math.sin(f * 5 - h * 8);
      s.setXYZ(c, l * u, h, w * u);
    }
    a.computeVertexNormals(), e.add(d(j([[0.4, 0], [0.42, 0.018], [0.39, 0.05], [0.3, 0.075], [1e-3, 0.08]], 24), t));
    for (const [c, l, h] of [[0.22, 0.24, 0.2], [-0.28, 0.12, 0.18], [-0.08, 0.29, 0.17], [0.3, -0.1, 0.15], [-0.17, -0.25, 0.18]]) e.add(d(new p(h, 12, 7), t, [c, 4e-3, l], void 0, [1.1, 0.2, 1]));
    const i = [-0.02, 0.3, 0.13];
    e.add(d(new p(0.108, 14, 10), h0(), i, [-0.1, 0, 0.18], [0.92, 0.95, 1])), e.add(d(new g(0.105, 0.055, 0.07), h0(), [-2e-3, 0.212, 0.18], [-0.05, 0, 0.18])), F((c) => {
      e.add(d(new p(0.036, 8, 6), X(), [i[0] + c * 0.044, i[1] + 8e-3 + c * 9e-3, i[2] + 0.084], void 0, [1, 1.05, 0.55])), e.add(d(new p(0.021, 6, 5), n, [i[0] + c * 0.044, i[1] + 8e-3 + c * 9e-3, i[2] + 0.104]));
    });
    for (let c = 0; c < 3; c++) e.add(d(new P(0.085 - c * 0.01, 0.011, 5, 9, Math.PI * 1.2), h0(), [0.06, 0.2 - c * 0.045, -0.02 - c * 0.02], [Math.PI / 2 + 0.3, 0.2, 0.4]));
    e.add(b(h0(), [-0.2, 0.14, 0.02], [-0.1, 0.3, -0.08], 0.017, 0.016, 7)), F((c) => e.add(d(new p(0.024, 6, 5), h0(), [-0.2 + c * 0.014, 0.137, 0.02 + c * 0.012])));
    for (const [c, l, h, w] of [[0.19, 0.27, 0.12, 0.03], [0.13, 0.4, 0.02, 0.022], [-0.18, 0.35, 0.06, 0.026], [0.24, 0.14, 0.05, 0.022], [-0.06, 0.43, -0.03, 0.018]]) e.add(d(new p(w, 7, 6), n, [c, l, h]));
    e.add(d(new g(0.042, 0.34, 0.012), A0(), [0.1, 0.42, -0.13], [-0.3, 0.3, -0.38]), d(new g(0.15, 0.024, 0.03), D("slime_brass", 11109695, 0.5, 0.6), [0.165, 0.582, -0.182], [-0.3, 0.3, -0.38])), e.add(b(n0(), [0.168, 0.59, -0.184], [0.202, 0.675, -0.212], 0.015, 0.015, 6), d(new p(0.024, 7, 6), D("slime_brass", 11109695, 0.5, 0.6), [0.206, 0.686, -0.215])), e.add(d(a, o));
  },
  spinner({ body: e, main: t, accent: n }) {
    const o = $(15680580, 1.2);
    e.add(d(new p(0.22, 16, 12), t, [0, 0.3, -0.18], void 0, [1, 0.85, 1.2]));
    for (const s of [-0.3, -0.18, -0.06]) e.add(d(new p(0.04, 8, 6), n, [0, 0.42, s], void 0, [1.4, 0.5, 1]));
    e.add(d(new p(0.12, 14, 10), t, [0, 0.26, 0.1], void 0, [1, 0.85, 1.05]));
    const a = [
      [0.04, 0.3, 0.2],
      [0.09, 0.31, 0.18],
      [0.02, 0.34, 0.18],
      [0.06, 0.36, 0.14]
    ];
    for (const [s, i, c] of a)
      for (const l of [-1, 1]) e.add(d(new p(0.016, 8, 6), o, [l * s, i, c]));
    F((s) => {
      e.add(d(new k(0.022, 0.09, 6), n, [s * 0.035, 0.18, 0.22], [Math.PI - 0.6, 0, s * 0.1]));
      for (let i = 0; i < 4; i++) {
        const c = 0.12 - i * 0.1;
        e.add(...N(t, [s * 0.13, 0.3, c], [s * 0.33, 0.4, c], 0.018, 0.016)), e.add(b(t, [s * 0.33, 0.4, c], [s * 0.46, 0, c - 0.04], 0.016, 9e-3)), e.add(d(new p(0.014, 8, 6), n, [s * 0.46, 0.01, c - 0.04]));
      }
    });
  },
  cultist_acolyte(e) {
    const { body: t, accent: n } = e, o = $(12616956, 1.4), a = D("acolyte_robe", 6961820, 0.85, 0, { side: r.DoubleSide });
    t.add(d(F0([[0.2, 0], [0.15, 0.13], [0.085, 0.34], [0.12, 0.5], [0.1, 0.58], [0.045, 0.62]], 0.01, 0.05, 20), a, [0, 0, 0], void 0, [1, 1, 1.05])), t.add(d(new g(0.22, 0.012, 0.24), a, [0, 0.012, -0.24], [0, 0.1, 0])), t.add(d(new P(0.095, 0.02, 5, 12), n, [0, 0.345, 0], [Math.PI / 2, 0, 0]), d(new g(0.06, 0.25, 0.012), n, [0, 0.21, 0.125], [-0.3, 0, 0])), t.add(d(new P(0.088, 0.04, 6, 9), a, [0, 0.62, -0.01], [Math.PI / 2 - 0.35, 0, 0])), t.add(d(new p(0.095, 12, 9), a, [0, 0.715, 0.018], void 0, [0.96, 1.06, 1.02])), t.add(d(new p(0.103, 12, 8, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.2, Math.PI * 0.55), n, [0, 0.715, 0.022], void 0, [0.92, 1.05, 1])), t.add(d(new p(0.036, 9, 7), X(), [0, 0.735, 0.108], [-0.2, 0, 0], [1.35, 0.75, 0.5]), d(new p(0.019, 7, 6), o, [0, 0.737, 0.126])), F((s) => ne(t, n, [[0, 0.8, -0.03], [s * 0.1, 0.815, -0.03], [s * 0.175, 0.89, -0.03], [s * 0.18, 0.985, -0.03]], 0.026, 5e-3)), F((s) => {
      t.add(b(a, [s * 0.1, 0.56, 0.01], [s * 0.2, 0.66, 0.07], 0.045, 0.062, 8)), t.add(b(c0(), [s * 0.17, 0.63, 0.05], [s * 0.225, 0.76, 0.12], 0.028, 0.025, 7), b(c0(), [s * 0.225, 0.76, 0.12], [s * 0.1, 0.95, 0.15], 0.025, 0.02, 7)), t.add(d(new p(0.032, 7, 6), c0(), [s * 0.092, 0.965, 0.152], void 0, [0.8, 1.3, 1]));
    }), t.add(d(new p(0.074, 12, 9), o, [0, 1, 0.155])), t.add(d(new P(0.115, 7e-3, 4, 18), o, [0, 1, 0.155], [1.2, 0.35, 0]));
  },
  clockwork_repairer({ body: e, main: t, accent: n }) {
    const o = D("brass", 11962938, 0.36, 0.8), a = t0(), s = $(3718648, 1.4);
    for (const i of [0.6, Math.PI - 0.6, -Math.PI / 2]) {
      const c = Math.cos(i), l = Math.sin(i);
      e.add(...N(a, [c * 0.12, 0.36, l * 0.12], [c * 0.27, 0.3, l * 0.27], 0.032, 0.034)), e.add(b(o, [c * 0.27, 0.3, l * 0.27], [c * 0.25, 0.04, l * 0.25], 0.028, 0.016)), e.add(d(new I(0.035, 0.055, 0.04, 12), a, [c * 0.25, 0.02, l * 0.25]));
    }
    e.add(d(j([[0.06, 0.28], [0.15, 0.32], [0.2, 0.42], [0.2, 0.54], [0.15, 0.64], [0.07, 0.67]], 22), t)), e.add(d(Bt(0.225, 14, 0.035), o, [0, 0.4, 0], [Math.PI / 2, 0, 0])), e.add(d(new P(0.198, 0.016, 8, 28), n, [0, 0.55, 0], [Math.PI / 2, 0, 0])), e.add(d(new I(0.055, 0.055, 0.03, 16), o, [0, 0.48, 0.195], [Math.PI / 2, 0, 0])), e.add(d(new I(0.042, 0.042, 0.034, 16), h0(), [0, 0.48, 0.198], [Math.PI / 2, 0, 0])), e.add(d(new g(7e-3, 0.036, 6e-3), a, [8e-3, 0.488, 0.217], [0, 0, -0.6])), e.add(d(new I(0.05, 0.06, 0.06, 14), a, [0, 0.69, 0])), e.add(d(new p(0.115, 18, 14), t, [0, 0.79, 0], void 0, [1.05, 0.88, 1])), e.add(d(new I(0.068, 0.076, 0.07, 18), o, [0, 0.79, 0.1], [Math.PI / 2, 0, 0])), e.add(d(new p(0.052, 14, 10), s, [0, 0.79, 0.132], void 0, [1, 1, 0.5])), e.add(d(new g(0.13, 0.018, 0.08), a, [0, 0.862, 0.105], [0.35, 0, 0])), e.add(b(a, [0.07, 0.87, -0.03], [0.1, 1, -0.06], 7e-3), d(new p(0.016, 8, 6), s, [0.1, 1.01, -0.06])), e.add(d(new p(0.055, 14, 10), o, [0.21, 0.58, 0])), e.add(...N(a, [0.23, 0.57, 0.01], [0.31, 0.45, 0.08], 0.032, 0.03)), e.add(b(o, [0.31, 0.45, 0.08], [0.29, 0.45, 0.26], 0.03, 0.022)), e.add(b(a, [0.29, 0.45, 0.25], [0.28, 0.45, 0.33], 0.018, 0.011)), e.add(d(new k(0.024, 0.09, 10), s, [0.277, 0.45, 0.375], [Math.PI / 2, 0, 0])), e.add(d(new I(0.06, 0.06, 0.24, 16), o, [0.02, 0.56, -0.2], [0, 0, 0.15])), e.add(b(n0(), [0.06, 0.66, -0.19], [0.25, 0.64, -0.08], 0.012), b(n0(), [0.25, 0.64, -0.08], [0.31, 0.47, 0.07], 0.012)), e.add(d(new p(0.055, 14, 10), o, [-0.21, 0.58, 0])), e.add(...N(a, [-0.23, 0.57, 0.01], [-0.31, 0.44, 0.07], 0.032, 0.03)), e.add(b(o, [-0.31, 0.44, 0.07], [-0.3, 0.42, 0.21], 0.028, 0.022)), e.add(d(new g(0.03, 0.2, 0.022), A0(), [-0.3, 0.46, 0.25], [0.35, 0, 0])), F((i) => e.add(d(new g(0.024, 0.075, 0.024), A0(), [-0.3 + i * 0.03, 0.585, 0.295], [0.35, 0, -i * 0.25])));
  },
  scavenger({ body: e, main: t, accent: n }) {
    const o = D("gremlin_sack", 9069113, 0.95), a = D("gremlin_claw", 2762272, 0.6), s = D("gremlin_ear", 13201498, 0.8);
    F((i) => {
      e.add(...N(t, [i * 0.05, 0.27, -0.03], [i * 0.15, 0.18, 0.05], 0.038, 0.034)), e.add(b(t, [i * 0.15, 0.18, 0.05], [i * 0.11, 0.045, -0.01], 0.031, 0.021)), e.add(d(new p(0.042, 9, 6), t, [i * 0.125, 0.026, 0.045], [0, i * 0.3, 0], [0.9, 0.55, 2.1]));
      for (let c = -1; c < 2; c++) e.add(d(new k(0.011, 0.04, 5), a, [i * 0.15 + c * 0.024, 0.018, 0.128], [Math.PI / 2, 0, 0]));
    }), e.add(d(new p(0.09, 12, 8), t, [0, 0.31, -0.01], [0.3, 0, 0], [1, 0.95, 0.95])), e.add(d(new p(0.095, 12, 9), t, [0, 0.43, 0.05], [0.5, 0, 0], [1.1, 1.15, 0.85])), e.add(d(F0([[0.13, 0.17], [0.115, 0.24], [0.085, 0.3]], 0.01, 0.05, 14), n0(), [0, 0, -0.01])), e.add(b(n0(), [-0.09, 0.5, 0.09], [0.1, 0.35, 0.09], 0.018, 0.018, 5)), e.add(b(t, [0, 0.48, 0.07], [0, 0.57, 0.15], 0.046, 0.05, 8)), e.add(d(new p(0.128, 16, 12), t, [0, 0.62, 0.19], [-0.15, 0, 0], [1.18, 0.86, 0.95])), e.add(d(new p(0.09, 12, 8), t, [0, 0.555, 0.235], void 0, [1.25, 0.55, 0.9])), F((i) => e.add(d(new g(0.095, 0.03, 0.05), t, [i * 0.05, 0.688, 0.272], [-0.2, 0, i * 0.35]))), ne(e, t, [[0, 0.63, 0.29], [0, 0.625, 0.375], [0, 0.565, 0.43]], 0.038, 0.012, 8), F((i) => {
      e.add(d(new p(0.036, 9, 7), $(16436245, 1.2), [i * 0.066, 0.648, 0.284], void 0, [1.1, 0.95, 0.6])), e.add(d(new p(0.012, 6, 5), X(), [i * 0.061, 0.65, 0.309], void 0, [0.7, 1.4, 0.5]));
    }), e.add(d(new g(0.17, 0.04, 0.03), X(), [0, 0.565, 0.303], [-0.1, 0, 0]));
    for (let i = 0; i < 6; i++) e.add(d(new k(0.014, 0.036, 4), we(), [(i - 2.5) * 0.029, i % 2 ? 0.576 : 0.556, 0.32], [i % 2 ? Math.PI : 0, 0, 0]));
    F((i) => {
      e.add(d(new k(0.072, 0.32, 9), t, [i * 0.27, 0.66, 0.13], [-0.45, 0, -i * 1.32], [1, 1, 0.34])), e.add(d(new k(0.046, 0.25, 8), s, [i * 0.25, 0.662, 0.153], [-0.45, 0, -i * 1.32], [1, 1, 0.28]));
    }), e.add(d(new P(0.028, 8e-3, 5, 9), C0(), [0.33, 0.635, 0.16], [0, 0.6, 0])), e.add(...N(t, [-0.1, 0.5, 0.05], [-0.25, 0.42, 0.04], 0.033, 0.028)), e.add(b(t, [-0.25, 0.42, 0.04], [-0.17, 0.57, -0.02], 0.026, 0.022), d(new p(0.038, 8, 6), t, [-0.16, 0.585, -0.03])), e.add(...N(t, [0.1, 0.5, 0.05], [0.27, 0.42, 0.13], 0.033, 0.028)), e.add(b(t, [0.27, 0.42, 0.13], [0.27, 0.38, 0.33], 0.026, 0.021), d(new p(0.036, 8, 6), t, [0.27, 0.38, 0.345], void 0, [1.1, 0.8, 1.1]));
    for (let i = -1; i < 2; i++) e.add(b(t, [0.27 + i * 0.022, 0.385, 0.365], [0.27 + i * 0.044, 0.4, 0.42], 0.012, 9e-3, 5), d(new k(0.011, 0.045, 5), a, [0.27 + i * 0.052, 0.396, 0.438], [Math.PI / 2 + 0.3, 0, -i * 0.25]));
    e.add(d(new p(0.17, 14, 11), o, [0.02, 0.47, -0.2], [0, 0, 0.15], [1.1, 1.05, 0.95])), e.add(d(new p(0.11, 10, 8), o, [0.13, 0.37, -0.2]), d(new p(0.1, 10, 8), o, [-0.1, 0.37, -0.23])), e.add(d(new k(0.085, 0.14, 9), o, [-0.09, 0.64, -0.12], [Math.PI - 0.35, 0, 0.55]), d(new P(0.04, 0.014, 5, 9), n0(), [-0.08, 0.61, -0.13], [Math.PI / 2 - 0.35, 0.3, 0])), e.add(d(new g(0.11, 0.11, 0.014), n, [0.1, 0.5, -0.358], [0.1, -0.25, 0.3])), e.add(b(C0(), [0.1, 0.56, -0.2], [0.17, 0.78, -0.25], 0.013, 0.013, 6), d(new g(0.13, 0.024, 0.024), C0(), [0.142, 0.69, -0.23], [0, 0, -0.31]), d(new p(0.024, 8, 6), C0(), [0.173, 0.79, -0.252]));
    for (const [i, c, l, h] of [[-0.12, 0.71, -0.08, 0.4], [-0.07, 0.725, -0.12, -0.5], [-0.03, 0.655, -0.16, 1]]) e.add(d(new I(0.034, 0.034, 0.012, 9), C0(), [i, c, l], [h, 0, 0.5]));
    e.add(d(new r.OctahedronGeometry(0.036, 0), $(16007006, 0.7), [-0.13, 0.75, -0.13]));
  },
  necromancer(e) {
    const { body: t } = e, n = $(11032055, 1.5), o = D("necro_shroud", 3880294, 0.85, 0, { side: r.DoubleSide });
    t.add(d(F0([[0.235, 0], [0.16, 0.14], [0.085, 0.4], [0.13, 0.56], [0.11, 0.64], [0.045, 0.68]], 0.01, 0.12, 20), o));
    for (let s = 0; s < 3; s++) t.add(d(new P(0.118 - s * 0.012, 0.013, 5, 9, Math.PI), h0(), [0, 0.6 - s * 0.05, 0.035 - s * 8e-3], [Math.PI / 2 + 0.1, 0, 0], [1.05, 1, 1]));
    t.add(d(new p(0.04, 7, 6), h0(), [0, 0.4, 0.085], void 0, [1, 1, 0.7])), t.add(d(F0([[0.25, 0.86], [0.2, 0.75], [0.12, 0.61]], 3, -0.07, 12), o, [0, 0, -0.02]));
    const a = [0, 0.765, 0.06];
    t.add(d(new p(0.1, 12, 9), h0(), a, void 0, [0.9, 1, 1.05])), t.add(d(new g(0.09, 0.08, 0.07), h0(), [0, 0.68, 0.115], [0.15, 0, 0])), F((s) => {
      t.add(d(new p(0.034, 7, 6), X(), [s * 0.041, 0.77, 0.138], void 0, [1, 1.05, 0.6])), t.add(d(new p(0.017, 6, 5), n, [s * 0.041, 0.77, 0.157])), ne(t, h0(), [[s * 0.06, 0.82, 0.05], [s * 0.155, 0.865, 0.02], [s * 0.185, 0.92, -0.06], [s * 0.14, 0.97, -0.15]], 0.032, 6e-3);
    }), t.add(b(o, [0.12, 0.61, 0], [0.28, 0.49, 0.1], 0.034, 0.065, 8), b(h0(), [0.27, 0.5, 0.09], [0.36, 0.48, 0.14], 0.016, 0.016, 5), d(new p(0.028, 6, 5), h0(), [0.37, 0.48, 0.145])), t.add(b(o, [-0.12, 0.61, 0], [-0.27, 0.52, 0.12], 0.034, 0.065, 8), b(h0(), [-0.26, 0.52, 0.11], [-0.31, 0.54, 0.21], 0.016, 0.014, 5));
    for (let s = -1; s < 2; s++) t.add(b(h0(), [-0.31, 0.54, 0.21], [-0.32 + s * 0.035, 0.59, 0.27], 0.01, 6e-3, 5));
    t.add(d(new r.OctahedronGeometry(0.048, 0), n, [-0.325, 0.665, 0.25], void 0, [0.8, 1.6, 0.8])), t.add(b(t0(), [0.37, 0.02, 0.145], [0.37, 0.76, 0.145], 0.018, 0.016, 7)), F((s) => ne(t, h0(), [[0.37, 0.74, 0.145], [0.37 + s * 0.09, 0.8, 0.145], [0.37 + s * 0.1, 0.9, 0.145], [0.37 + s * 0.04, 0.98, 0.145]], 0.024, 6e-3)), t.add(d(new r.OctahedronGeometry(0.05, 0), n, [0.37, 0.88, 0.145], void 0, [0.85, 1.5, 0.85]));
  },
  hollow({ body: e }) {
    const t = D("hollow_cloth", 1381151, 0.96, 0, { side: r.DoubleSide }), n = D("hollow_inner", 328713, 1), o = D("hollow_wisp", 1775656, 1, 0, { transparent: !0, opacity: 0.6, depthWrite: !1 }), a = $(13095678, 1.7);
    e.add(d(j([[0.2, 0.16], [0.17, 0.32], [0.14, 0.52], [0.17, 0.72], [0.12, 0.84], [0.07, 0.88]], 22), t)), e.add(d(new p(0.13, 18, 14), t, [0, 0.95, -0.02], [0.2, 0, 0], [0.95, 1.2, 1])), e.add(d(new p(0.1, 16, 12), n, [0, 0.93, 0.055], void 0, [0.85, 1.1, 0.75])), m0(e, a, 0.945, 0.128, 0.032, 0.011), F((s) => {
      e.add(b(t, [s * 0.15, 0.74, 0], [s * 0.23, 0.46, 0.08], 0.05, 0.034)), e.add(b(t, [s * 0.23, 0.46, 0.08], [s * 0.2, 0.2, 0.19], 0.03, 0.014));
      for (let i = -1; i < 2; i++) e.add(b(n, [s * 0.2, 0.2, 0.19], [s * 0.2 + i * 0.03, 0.08, 0.23], 9e-3, 4e-3));
    });
    for (let s = 0; s < 7; s++) {
      const i = s / 7 * Math.PI * 2;
      e.add(d(new k(0.06, 0.26, 8), o, [Math.cos(i) * 0.15, 0.11, Math.sin(i) * 0.15], [Math.PI + Math.sin(i) * 0.35, 0, -Math.cos(i) * 0.35]));
    }
  },
  arcane_ward({ body: e, main: t, accent: n }) {
    const o = $(16777215, 1);
    e.add(d(new r.CylinderGeometry(0.18, 0.24, 0.12, 6), t, [0, 0.06, 0])), e.add(d(new P(0.2, 0.012, 6, 30), n, [0, 0.125, 0], [Math.PI / 2, 0, 0])), e.add(d(new r.OctahedronGeometry(0.2, 0), n, [0, 0.6, 0], void 0, [0.8, 1.4, 0.8])), e.add(d(new p(0.05, 10, 8), o, [0, 0.6, 0])), e.add(d(new P(0.32, 0.03, 6, 24), t, [0, 0.6, 0], [Math.PI / 2.6, 0, 0]));
    for (let a = 0; a < 6; a++) {
      const s = a / 6 * Math.PI * 2;
      e.add(d(new p(0.014, 8, 6), n, [Math.cos(s) * 0.32, 0.6 + Math.sin(s) * 0.32 * 0.2, Math.sin(s) * 0.32]));
    }
    for (let a = 0; a < 3; a++) {
      const s = a / 3 * Math.PI * 2;
      e.add(d(new r.TetrahedronGeometry(0.06, 0), n, [Math.cos(s) * 0.4, 0.6 + (a - 1) * 0.08, Math.sin(s) * 0.4], [0, s, 0]));
    }
  }
};
class St {
  constructor() {
    /** Bone 0 holds everything that never moves on its own. */
    ee(this, "bones", [new r.Bone()]);
    ee(this, "joints", {});
    ee(this, "pivots", [new r.Vector3()]);
    ee(this, "owner", /* @__PURE__ */ new Map());
    ee(this, "built");
  }
  get used() {
    return this.bones.length > 1;
  }
  /** Hang `parts` (direct children of the body, placed as usual) on a joint at `pivot`, in body space. */
  attach(t, n, o, a) {
    const s = new r.Bone();
    s.name = t;
    const i = new r.Vector3(...n), c = a ? this.bones.indexOf(this.joints[a]) : 0;
    s.position.copy(i).sub(this.pivots[c]), s.userData.rest = s.position.clone(), this.bones[c].add(s);
    const l = this.bones.push(s) - 1;
    this.pivots.push(i), this.joints[t] = s;
    for (const h of o) this.owner.set(h, l);
  }
  boneOf(t) {
    return this.owner.get(t) ?? 0;
  }
  skeleton() {
    return new r.Skeleton(this.bones, this.pivots.map((t) => new r.Matrix4().makeTranslation(-t.x, -t.y, -t.z)));
  }
  /** The same joints at rest, for another of the same shape. */
  copy() {
    const t = new St();
    t.pivots.push(...this.pivots.slice(1));
    for (const n of this.bones.slice(1)) {
      const o = new r.Bone();
      o.name = n.name, o.position.copy(n.userData.rest), o.userData.rest = o.position.clone(), t.bones[this.bones.indexOf(n.parent)].add(o), t.bones.push(o), t.joints[n.name] = o;
    }
    return t;
  }
  /** One skinned mesh in body space; `geometry` already carries skinIndex and skinWeight. */
  skin(t, n) {
    return t.computeBoundingBox(), t.computeBoundingSphere(), this.wear(t, n);
  }
  /** A mesh on these joints from a geometry that `skin` has prepared, here or on the rig this one was copied from. */
  wear(t, n) {
    this.built ?? (this.built = this.skeleton());
    const o = new r.SkinnedMesh(t, n);
    return o.bind(this.built, new r.Matrix4()), o.boundingBox = t.boundingBox.clone(), o.boundingSphere = t.boundingSphere.clone(), o.boundingSphere.radius += 0.3, o;
  }
}
function ln(e, t) {
  const n = e.attributes.position.count, o = new Uint8Array(n * 4), a = new Uint8Array(n * 4);
  for (let s = 0; s < n; s++)
    o[s * 4] = t, a[s * 4] = 255;
  e.setAttribute("skinIndex", new r.BufferAttribute(o, 4)), e.setAttribute("skinWeight", new r.BufferAttribute(a, 4, !0));
}
function hn(e, t, n, o = 0) {
  switch (e) {
    case "rat":
    case "albino_rat":
    case "fetid_rat":
      return {
        pitch: -0.3 * n,
        lift: 0.05 * n,
        joints: { head: [-0.5 * t + 0.18 * n, 0, 0], jaw: [0.75 * t, 0, 0], tail: [0.35 * t - 0.2 * n, 0.4 * t - 0.6 * n, 0] }
      };
    case "gnoll":
      return {
        pitch: 0.34 * t - 0.95 * n,
        lift: -0.03 * t + 0.13 * n,
        joints: { forelegs: [0.35 * t - 0.95 * n, 0, 0], head: [-0.4 * t + 0.5 * n, 0, 0], jaw: [0.6 * t, 0, 0] }
      };
    case "crab": {
      const a = (i) => [-0.55 * t + 0.05 * n, i * (0.75 * t - 0.35 * n), 0], s = (i) => [0, -i * 0.7 * t, 0];
      return {
        pitch: 0.12 * t - 0.32 * n,
        lift: 0.04 * t + 0.03 * n,
        joints: { clawL: a(-1), clawR: a(1), pincerL: s(-1), pincerR: s(1) }
      };
    }
    case "skeleton":
      return {
        pitch: 0,
        lift: 0,
        joints: { head: [-0.16 * t + 0.2 * n, 0.25 * t - 0.2 * n, 0], armR: [-0.95 * t + 1.05 * n, 0.5 * t - 0.9 * n, 0], armL: [-0.3 * t + 0.2 * n, 0.35 * t - 0.4 * n, 0], jaw: [0.35 * t, 0, 0] }
      };
    case "thief": {
      const a = Math.max(n, o);
      return {
        pitch: 0.24 * t + 0.05 * a,
        lift: 0,
        joints: { armR: [0.95 * t - 0.4 * a, -0.3 * a, 0], armL: [-0.75 * t + 0.35 * a, 0, 0] }
      };
    }
    case "prison_guard":
      return {
        pitch: -0.08 * t + 0.1 * n,
        lift: 0,
        joints: { armR: [-2.3 * t + 0.3 * n, -0.15 * n, 0], armL: [-0.25 * t, 0.3 * t - 0.45 * n, 0] }
      };
    case "bat": {
      const a = (s) => [0, s * (0.25 * t - 0.6 * n), s * (0.85 * t - 0.6 * n)];
      return { pitch: -0.2 * t, lift: 0.14 * t - 0.1 * n, joints: { wingL: a(-1), wingR: a(1) } };
    }
    case "brute": {
      const a = (s) => [-2.4 * t - 0.45 * n, s * -0.35 * (t + n), 0];
      return { pitch: -0.05 * t + 0.12 * n, lift: 0, joints: { armL: a(-1), armR: a(1) } };
    }
    case "shaman":
      return {
        pitch: 0,
        lift: 0,
        joints: { armR: [-0.4 * t + 0.6 * n, 0, 0], armL: [-1.7 * t - 1.1 * n, 0.2 * n, 0] }
      };
    case "dwarf_ghoul": {
      const a = (s) => [-1.6 * t - 0.35 * n, s * (0.55 * t - 0.35 * n), 0];
      return { pitch: 0.42 * t - 0.1 * n, lift: 0.12 * n, joints: { armL: a(-1), armR: a(1) } };
    }
    case "monk_enemy":
      return {
        pitch: -0.1 * t + 0.12 * Math.max(n, o),
        lift: 0,
        joints: {
          armR: [1.1 * t - 1.1 * n, 0, 0],
          foreR: [-0.5 * t + 1.7 * n, 0, 0],
          armL: [-0.7 * t + 0.9 * n * (1 - o) - 1.1 * o, 0, 0],
          // held out, then back as the other lands
          foreL: [1.2 * t - 0.4 * n * (1 - o) + 1.7 * o, 0, 0]
        }
      };
    case "succubus": {
      const a = (s) => [0, s * (0.35 * t - 0.75 * n), s * (0.45 * t - 0.15 * n)];
      return {
        pitch: 0,
        lift: 0.05 * t,
        joints: { wingL: a(-1), wingR: a(1), armR: [-1.3 * t + 0.35 * n, 0.35 * t - 0.8 * n, 0], armL: [0.5 * t - 0.3 * n, 0, 0] }
      };
    }
    default:
      return null;
  }
}
function uo(e) {
  const t = Bn(e, !1);
  return zn(t, Qt[t].impactAt * 0.72).pitch;
}
function Sa(e) {
  return hn(e, 0, 0) !== null;
}
function _a(e, t, n, o, a = 0, s = 0) {
  const i = { joints: {}, slide: {}, lift: 0, roll: 0, squash: 0 };
  if (e === "slime")
    return i.squash = 0.16 * Math.sin(n * 2) * o, i.lift = 0.05 * Math.max(0, -Math.sin(n * 2)) * o, i;
  if (!t) return null;
  if (t.tripodA) {
    const c = n * 3, l = (h) => [0, 0.06 * Math.max(0, Math.sin(h)) * o, 0.07 * Math.cos(h) * o];
    return i.slide = { tripodA: l(c), tripodB: l(c + Math.PI) }, i.roll = 0.035 * Math.sin(c) * o, i;
  }
  if (t.legFL) {
    const c = n * (e === "gnoll" ? 2 : 3), l = 0.75 * Math.sin(c) * o;
    return i.joints = { legFL: [l, 0, 0], legBR: [l, 0, 0], legFR: [-l, 0, 0], legBL: [-l, 0, 0] }, i.lift = 0.03 * Math.abs(Math.cos(c)) * o, i;
  }
  if (t.legL) {
    const c = n * 2, l = 0.65 * Math.sin(c) * o;
    return i.joints = { legL: [l, 0, 0], legR: [-l, 0, 0] }, i.lift = 0.035 * Math.abs(Math.cos(c)) * o, i.roll = 0.04 * Math.sin(c) * o, i;
  }
  if (t.wingL) {
    const c = Math.sin(a * 15) * (0.35 + 0.15 * o) * (1 - s);
    return i.joints = { wingL: [0, 0, -c], wingR: [0, 0, c] }, i.lift = -0.05 * c, i;
  }
  return null;
}
function xa(e, t, n = null) {
  for (const o in e) {
    const a = o, s = e[a], i = t?.joints[a], c = n?.joints[a], l = n?.slide[a];
    s.rotation.set((i?.[0] ?? 0) + (c?.[0] ?? 0), (i?.[1] ?? 0) + (c?.[1] ?? 0), (i?.[2] ?? 0) + (c?.[2] ?? 0)), s.position.copy(s.userData.rest), l && s.position.set(s.position.x + l[0], s.position.y + l[1], s.position.z + l[2]);
  }
}
function ba(e) {
  return e === "windup" || e === "charge" ? 1 : e === "melee" || e === "ranged" || e === "pull" ? 0.65 : 0;
}
function Ta(e, t, n, o, a) {
  return n !== null && n !== "windup" ? 0 : n === "windup" ? e : a ? t : e + (t - e) * Math.min(1, o * 8);
}
function ka(e, t, n, o = 0) {
  const a = t?.wind ?? 0, s = Math.max(a, Math.min(1, n * (1 + 0.08 * o)));
  if (s === 0 && !t) return null;
  const i = hn(e, s, t?.strike ?? 0, t?.second ?? 0);
  return i && s > a && (i.pitch += uo(e) * (s - a)), i;
}
const Ga = { hit: 0.24, crit: 0.45, block: 0.32, miss: 0.32 }, fo = /* @__PURE__ */ new Set(["skeleton", "prison_guard"]);
function Aa(e, t, n, o, a = 1) {
  const s = { pitch: 0, lift: 0, joints: {}, squash: 0 };
  if (e === "slime")
    return s.squash = o * (n === "crit" ? 0.34 : n === "hit" ? 0.22 : n === "block" ? -0.12 : 0.42), s;
  if (!t) return null;
  const i = n === "crit" ? 1.6 : 1, c = (l, h, w = 0, f = 0) => {
    t[l] && (s.joints[l] = [h * o, w * o, f * o]);
  };
  if (n === "hit" || n === "crit") {
    c("head", -0.38 * i, 0.18 * a * i), c("jaw", 0.4 * i), c("tail", -0.4 * i, 0.3 * a);
    for (const [l, h] of [["L", -1], ["R", 1]])
      c(`arm${l}`, -0.35 * i, h * 0.45 * i), c(`wing${l}`, 0, h * 0.3 * i, -h * 0.55 * i), c(`claw${l}`, -0.2 * i, h * 0.4 * i), c(`pincer${l}`, 0, -h * 0.5), c(`leg${l}`, (h === a ? 0.3 : -0.12) * i), c(`legF${l}`, -0.25 * i), c(`legB${l}`, -0.2 * i);
    s.lift = -0.02 * o * i;
  } else if (n === "block") {
    c("head", 0.4), c("forelegs", 0.12);
    for (const [l, h] of [["L", -1], ["R", 1]])
      fo.has(e) ? l === "L" && c("armL", -0.7, 0.55) : c(`arm${l}`, -1, -h * 0.5), c(`wing${l}`, 0, -h * 0.8, -h * 0.2), c(`claw${l}`, -0.35, -h * 0.5), c(`leg${l}`, h * 0.16);
    s.pitch = 0.1 * o;
  } else {
    c("head", -0.12, 0.45 * a), c("tail", 0, -0.5 * a), c("tripodA", 0, 0.12 * a);
    for (const [l, h] of [["L", -1], ["R", 1]])
      c(`arm${l}`, 0.35, h * 0.15), c(`wing${l}`, 0, 0, h * 0.5), c(`claw${l}`, -0.15, h * 0.15), c(`leg${l}`, h === a ? 0.4 : -0.3), c(`legF${l}`, 0.3), c(`legB${l}`, -0.3);
    s.pitch = -0.16 * o, s.lift = (t.wingL && !t.legL ? 0.16 : 0.05) * o;
  }
  return s;
}
function Ca(e, t, n = 1) {
  if (!e || !t) return t ?? e;
  const o = { ...t.joints };
  for (const a in e.joints) {
    const s = a, i = e.joints[s], c = t.joints[s] ?? [0, 0, 0];
    o[s] = [i[0] * n + c[0], i[1] * n + c[1], i[2] * n + c[2]];
  }
  return { pitch: e.pitch * n + t.pitch, lift: e.lift * n + t.lift, joints: o };
}
function Ra(e) {
  const t = Math.max(0, Math.min(1, e.strike));
  return { wind: 0.45 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)), strike: t * t, second: e.second };
}
const Mo = {
  head: [-0.3, 0.25, 0],
  jaw: [0.35, 0, 0],
  tail: [0.1, 0.3, 0],
  armL: [-0.25, -0.55, 0],
  armR: [-0.35, 0.45, 0],
  wingL: [0, 0, 0.45],
  wingR: [0, 0, -0.45],
  clawL: [0.2, -0.45, 0],
  clawR: [0.25, 0.35, 0],
  legL: [0.12, 0, 0],
  legR: [-0.2, 0, 0],
  legFL: [-0.4, 0, 0],
  legFR: [-0.25, 0, 0],
  legBL: [0.3, 0, 0],
  legBR: [0.45, 0, 0]
};
function Ba(e, t) {
  const n = Math.min(1, t * 9);
  for (const o in e) {
    const a = e[o], s = Mo[o] ?? [0, 0, 0], i = a.rotation;
    i.set(i.x + (s[0] - i.x) * n, i.y + (s[1] - i.y) * n, i.z + (s[2] - i.z) * n), a.position.lerp(a.userData.rest, n);
  }
}
const wn = 0.5, po = 0.42, mo = [118, 86, 54], jt = [66, 62, 60], $t = [20, 24, 31], go = [9, 11, 15];
function yo(e) {
  const t = Math.max(-1, Math.min(1, e)), n = (o, a, s) => [
    Math.round(o[0] + (a[0] - o[0]) * s),
    Math.round(o[1] + (a[1] - o[1]) * s),
    Math.round(o[2] + (a[2] - o[2]) * s)
  ];
  return t >= 0.35 ? n(jt, mo, (t - 0.35) / 0.65) : t >= -0.15 ? n($t, jt, (t + 0.15) / 0.5) : n(go, $t, (t + 1) / 0.85);
}
const oe = 16;
function vo() {
  if (typeof document > "u") return null;
  const e = [];
  for (let n = 0; n < 6; n++) {
    const o = document.createElement("canvas");
    o.width = o.height = oe;
    const a = o.getContext("2d");
    if (!a) return null;
    const s = a.createImageData(oe, oe);
    for (let i = 0; i < oe; i++)
      for (let c = 0; c < oe; c++) {
        const l = (c + 0.5) / oe * 2 - 1, h = 1 - (i + 0.5) / oe * 2, w = n === 2 ? [l, 1, -h] : n === 3 ? [l, -1, h] : [1, h, l], f = w[1] / Math.hypot(w[0], w[1], w[2]), u = yo(f), M = (i * oe + c) * 4;
        s.data[M] = u[0], s.data[M + 1] = u[1], s.data[M + 2] = u[2], s.data[M + 3] = 255;
      }
    a.putImageData(s, 0, 0), e.push(o);
  }
  const t = new r.CubeTexture(e);
  return t.colorSpace = r.SRGBColorSpace, t.needsUpdate = !0, t;
}
let ut;
function Io() {
  return ut === void 0 && (ut = vo()), ut;
}
class za {
  constructor(t = Io) {
    ee(this, "owned", /* @__PURE__ */ new WeakSet());
    ee(this, "enabled", !0);
    this.texture = t;
  }
  /** Cheap enough to call for every draw: one comparison for non-metals, a WeakSet lookup otherwise. */
  apply(t) {
    const n = t;
    if (!n.isMeshStandardMaterial || n.metalness < wn || n.envMap && !this.owned.has(n)) return;
    const o = this.enabled ? this.texture() : null;
    n.envMap !== o && (n.envMap = o, n.envMapIntensity = po, n.needsUpdate = !0, this.owned.add(n));
  }
}
const un = "torchworn_paint_v1", Po = "torchworn_shade_v3", So = "|point-mask-v2", _o = new r.Material().customProgramCacheKey(), Nt = /* @__PURE__ */ new Map();
function xo(e, t) {
  const n = `${e}|${t}`;
  let o = Nt.get(n);
  return o || (Nt.set(n, o = bo(e, t)), o.userData.shared = !0), o;
}
function bo(e = r.FrontSide, t = !1) {
  const n = new r.MeshStandardMaterial({ vertexColors: !0, side: e, flatShading: t, roughness: 1, metalness: 1 });
  return n.userData.shade = { ao: !0 }, n.userData.noAo = !0, n.onBeforeCompile = (o) => {
    o.vertexShader = `attribute vec3 twSurface;
attribute vec3 twRim;
attribute vec3 twGlow;
varying vec3 vTwSurface;
varying vec3 vTwRim;
varying vec3 vTwGlow;
varying float vTwWorldY;
` + o.vertexShader.replace(
      "#include <project_vertex>",
      `#include <project_vertex>
  vTwWorldY = (modelMatrix * vec4(transformed, 1.0)).y;
  vTwSurface = twSurface; vTwRim = twRim; vTwGlow = twGlow;`
    ), o.fragmentShader = `varying vec3 vTwSurface;
varying vec3 vTwRim;
varying vec3 vTwGlow;
varying float vTwWorldY;
` + o.fragmentShader.replace(
      "#include <color_fragment>",
      `#include <color_fragment>
        float twAo = smoothstep(-0.02, 0.34, vTwWorldY);
        diffuseColor.rgb *= mix(1.0, mix(0.52, 1.0, twAo * twAo * (3.0 - 2.0 * twAo)), vTwSurface.z);`
    ).replace("#include <roughnessmap_fragment>", "float roughnessFactor = vTwSurface.x;").replace("#include <metalnessmap_fragment>", "float metalnessFactor = vTwSurface.y;").replace(
      "#include <lights_fragment_maps>",
      `#include <lights_fragment_maps>
        #ifdef USE_ENVMAP
        float twMirrors = step(${wn.toFixed(2)} - 0.001, vTwSurface.y);
        #if defined( RE_IndirectDiffuse )
          iblIrradiance *= twMirrors;
        #endif
        #if defined( RE_IndirectSpecular )
          radiance *= twMirrors;
        #endif
        #endif`
    ).replace(
      "#include <emissivemap_fragment>",
      `#include <emissivemap_fragment>
        float rimNdotV = clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0);
        float rimUp = smoothstep(-0.35, 0.72, normal.y);
        totalEmissiveRadiance += vTwGlow + vTwRim * pow(max(0.0001, 1.0 - rimNdotV), 2.5) * (0.35 + 0.65 * rimUp);`
    );
  }, n.customProgramCacheKey = () => un, n;
}
const To = ["map", "normalMap", "roughnessMap", "metalnessMap", "emissiveMap", "alphaMap", "aoMap", "bumpMap", "displacementMap", "lightMap"];
function ko(e) {
  if (Array.isArray(e) || e.type !== "MeshStandardMaterial") return null;
  const t = e;
  if (t.transparent || t.opacity !== 1 || t.alphaTest > 0 || t.wireframe || t.vertexColors || t.polygonOffset || !t.depthWrite || !t.depthTest || !t.colorWrite || t.blending !== r.NormalBlending || !t.fog || !t.toneMapped || t.customProgramCacheKey().startsWith(un) || To.some((o) => t[o]) || t.userData.unpainted) return null;
  const n = t.customProgramCacheKey();
  return Object.hasOwn(t, "onBeforeCompile") && !n.startsWith(Po) && n !== _o + So ? null : t;
}
const Go = (e) => Object.keys(e.userData).some((t) => t !== "mergedParts");
function Ao(e) {
  const t = e;
  return e.type !== "Mesh" && e.type !== "SkinnedMesh" || e.name || !e.visible || e.children.length > 0 || Go(e) || e.renderOrder !== 0 || e.layers.mask !== 1 || t.geometry.drawRange.count !== 1 / 0 || Object.keys(t.geometry.morphAttributes).length > 0 || !t.geometry.attributes.normal || !ko(t.material) ? !1 : (e.updateMatrix(), e.matrix.determinant() > 0);
}
const je = (e, t, n, o) => {
  const a = new Float32Array(e * 3);
  for (let s = 0; s < a.length; s += 3)
    a[s] = t, a[s + 1] = n, a[s + 2] = o;
  return new r.BufferAttribute(a, 3);
}, $e = new r.Color(), La = (e) => fn(e, !1);
function fn(e, t) {
  const n = e.material, o = e.isSkinnedMesh, a = xt(e.geometry);
  a.clearGroups(), a.userData = {};
  for (const h of Object.keys(a.attributes))
    h !== "position" && h !== "normal" && !(o && (h === "skinIndex" || h === "skinWeight")) && a.deleteAttribute(h);
  o || a.applyMatrix4(e.matrix), t && !o && ln(a, 0);
  const s = a.attributes.position.count, i = n.userData.shade ?? {}, c = i.rim?.strength ?? 0;
  $e.setHex(i.rim?.color ?? 0), a.setAttribute("color", je(s, n.color.r, n.color.g, n.color.b)), a.setAttribute("twSurface", je(s, n.roughness, n.metalness, i.ao ? 1 : 0)), a.setAttribute("twRim", je(s, $e.r * c, $e.g * c, $e.b * c));
  const l = n.emissiveIntensity;
  return a.setAttribute("twGlow", je(s, n.emissive.r * l, n.emissive.g * l, n.emissive.b * l)), a;
}
function _t(e, t) {
  const n = [];
  e.traverse((o) => {
    o.children.length > 0 && n.push(o);
  });
  for (const o of n) {
    const a = t !== void 0 && o === e, s = /* @__PURE__ */ new Map();
    for (const i of o.children) {
      if (!Ao(i) || i.isSkinnedMesh && !a) continue;
      const c = i.material, l = [c.side, c.flatShading, i.castShadow, i.receiveShadow].join("|");
      s.set(l, [...s.get(l) ?? [], i]);
    }
    for (const i of s.values()) {
      const c = i[0].material, l = a && i.some((u) => u.isSkinnedMesh), h = It(i.map((u) => fn(u, l)), !1);
      if (!h) continue;
      const w = xo(c.side, c.flatShading), f = l ? t(h, w) : new r.Mesh(h, w);
      f.castShadow = i[0].castShadow, f.receiveShadow = i[0].receiveShadow, f.userData.mergedParts = i.reduce((u, M) => u + (M.userData.mergedParts ?? 1), 0), i.some((u) => {
        const M = u.material;
        return (M.emissive.r + M.emissive.g + M.emissive.b) * M.emissiveIntensity > 0.02;
      }) && (f.userData.lodKeep = !0);
      for (const u of i) u.removeFromParent();
      o.add(f);
    }
  }
  return e;
}
function Mn(e, t = []) {
  return mn(e, new Set(t.filter(Boolean))), e;
}
const pn = (e) => Object.keys(e.userData).some((t) => t !== "mergedParts");
function Co(e) {
  const t = e;
  return e.type !== "Mesh" || e.name || e.children.length > 0 || pn(e) || Array.isArray(t.material) || t.material.transparent || e.renderOrder !== 0 || e.layers.mask !== 1 || t.geometry.drawRange.count !== 1 / 0 || Object.keys(t.geometry.morphAttributes).length > 0 ? !1 : Object.values(t.geometry.attributes).every((n) => !n.isInterleavedBufferAttribute);
}
function mn(e, t) {
  const n = /* @__PURE__ */ new Map(), o = [], a = (s, i) => {
    for (const c of s.children)
      if (c.visible)
        if (Co(c)) {
          c.updateMatrix();
          const l = i.clone().multiply(c.matrix);
          if (l.determinant() <= 0) continue;
          const h = Ro(c), w = n.get(h);
          w ? w.push({ mesh: c, matrix: l }) : n.set(h, [{ mesh: c, matrix: l }]);
        } else c.type === "Group" && !c.name && !pn(c) && !t.has(c) && c.matrixAutoUpdate ? (c.updateMatrix(), a(c, i.clone().multiply(c.matrix)), o.push(c)) : c.children.length > 0 && mn(c, t);
  };
  a(e, new r.Matrix4());
  for (const s of n.values()) {
    if (s.length < 2) continue;
    const i = It(s.map(Bo), !1);
    if (!i) continue;
    const c = s[0].mesh, l = new r.Mesh(i, c.material);
    l.castShadow = c.castShadow, l.receiveShadow = c.receiveShadow, l.userData.mergedParts = s.reduce((h, { mesh: w }) => h + (w.userData.mergedParts ?? 1), 0);
    for (const { mesh: h } of s) h.removeFromParent();
    e.add(l);
  }
  for (const s of o) s.children.length === 0 && s.removeFromParent();
}
function Ro(e) {
  const t = e.geometry, n = Object.keys(t.attributes).filter((o) => o !== "uv").sort().map((o) => {
    const a = t.attributes[o];
    return `${o}${a.itemSize}${a.normalized}${a.array.constructor.name}`;
  });
  return [e.material.uuid, e.castShadow, e.receiveShadow, ...n].join("|");
}
function Bo({ mesh: e, matrix: t }) {
  const n = xt(e.geometry);
  return n.clearGroups(), n.attributes.uv || n.setAttribute("uv", new r.BufferAttribute(new Float32Array(n.attributes.position.count * 2), 2)), n.applyMatrix4(t);
}
function xt(e) {
  const t = new r.BufferGeometry().copy(e);
  return t.index || t.setIndex(Array.from({ length: t.attributes.position.count }, (n, o) => o)), t;
}
const Ut = /* @__PURE__ */ new Map();
function gn(e, t) {
  let n = Ut.get(e);
  return n || (n = _t(Mn(t())), n.traverse((o) => {
    const a = o.geometry;
    a && (a.userData.shared = !0);
  }), Ut.set(e, n)), n.clone();
}
const zo = 0.17;
function Lo(e, t) {
  const n = new r.Group();
  n.name = "bowString";
  const o = _("hero_bowstring", () => new r.MeshStandardMaterial({ color: 15067115, roughness: 0.5 })), a = (l) => {
    const h = new r.Group();
    return h.name = "bowStringHalf", h.position.set(...l), h.add(b(o, [0, 0, 0], [0, -1, 0], 4e-3, 4e-3, 5)), h;
  };
  n.add(a(e), a(t));
  const s = new r.Group();
  s.name = "nockedArrow";
  const i = _("bow_arrow_shaft", () => new r.MeshStandardMaterial({ color: 11569755, roughness: 0.8 })), c = _("bow_arrow_head", () => new r.MeshStandardMaterial({ color: 13358561, roughness: 0.4, metalness: 0.5 }));
  return s.add(d(new I(7e-3, 7e-3, 0.34, 6), i, [0, 0, 0.17], [Math.PI / 2, 0, 0])), s.add(d(new k(0.016, 0.05, 6), c, [0, 0, 0.365], [Math.PI / 2, 0, 0])), n.add(s), Do(n, 0), n;
}
function Do(e, t) {
  const [n, o, a] = e.children, s = (n.position.y + o.position.y) / 2, i = n.position.z - zo * t;
  for (const c of [n, o]) {
    const l = s - c.position.y, h = i - c.position.z;
    c.scale.y = Math.hypot(l, h), c.rotation.x = Math.atan2(-h, -l);
  }
  a.visible = t > 0.04, a.position.set(0, s, i);
}
function Da(e) {
  const t = Qt.draw.impactAt;
  if (e <= 0 || e >= 1) return 0;
  if (e < t) return 1 - Math.pow(1 - Math.min(1, e / (t * 0.72)), 3);
  const n = (e - t) / (1 - t);
  return -0.16 * Math.sin(n * Math.PI * 4) * Math.pow(1 - n, 2);
}
const qt = {
  outCubic: (e) => 1 - Math.pow(1 - e, 3),
  inOutSine: (e) => -(Math.cos(Math.PI * e) - 1) / 2,
  /** 0 → 1 → 0 over t in [0, 1], peaking at `peak` */
  pulse: (e, t = 0.35) => e < t ? qt.outCubic(e / t) : 1 - qt.inOutSine((e - t) / (1 - t))
};
let Ne = null;
function Eo() {
  if (Ne) return Ne;
  const e = document.createElement("canvas");
  e.width = 64, e.height = 64;
  const t = e.getContext("2d");
  return t.fillStyle = "#93c5fd", t.font = "bold 34px system-ui, sans-serif", t.textAlign = "center", t.textBaseline = "middle", t.fillText("zZ", 32, 34), Ne = new r.CanvasTexture(e), Ne;
}
let ft = null, Mt = null, pt = null;
function Oo(e) {
  if (e === "alert" && ft) return ft;
  if (e === "lost" && Mt) return Mt;
  if (e !== "alert" && e !== "lost" && pt) return pt;
  const t = document.createElement("canvas");
  t.width = 64, t.height = 64;
  const n = t.getContext("2d");
  n.font = "900 44px system-ui, sans-serif", n.textAlign = "center", n.textBaseline = "middle", n.lineWidth = 6, n.strokeStyle = "rgba(15,23,42,0.9)";
  const o = e === "alert" ? "!" : e === "lost" ? "…" : "?";
  n.strokeText(o, 32, 34), n.fillStyle = e === "alert" ? "#ef4444" : e === "lost" ? "#94a3b8" : "#facc15", n.fillText(o, 32, 34);
  const a = new r.CanvasTexture(t);
  return e === "alert" ? ft = a : e === "lost" ? Mt = a : pt = a, a;
}
const Yt = /* @__PURE__ */ new Map();
function Ea(e) {
  const t = Yt.get(e);
  if (t) return t;
  const n = document.createElement("canvas");
  n.width = 64, n.height = 64;
  const o = n.getContext("2d");
  o.fillStyle = "rgba(12,10,9,0.78)", o.beginPath(), o.arc(32, 32, 26, 0, Math.PI * 2), o.fill();
  const a = {
    melee: "#f87171",
    ranged: "#fb923c",
    charge: "#ef4444",
    pull: "#c084fc",
    recover: "#4ade80",
    stunned: "#facc15",
    flee: "#e7e5e4"
  };
  if (o.strokeStyle = a[e], o.fillStyle = a[e], o.lineWidth = 3, o.beginPath(), o.arc(32, 32, 26, 0, Math.PI * 2), o.stroke(), o.lineWidth = 6, o.lineCap = "round", o.beginPath(), e === "melee") {
    o.lineWidth = 5;
    for (const i of [1, -1]) {
      const c = (l, h) => [32 + i * l, 32 + h];
      o.moveTo(...c(-15, -15)), o.lineTo(...c(15, 15)), o.moveTo(...c(3, 13)), o.lineTo(...c(13, 3));
    }
    o.stroke();
  } else e === "ranged" ? (o.lineWidth = 5, o.arc(21, 32, 18, -1.15, 1.15), o.stroke(), o.lineWidth = 2.5, o.beginPath(), o.moveTo(28.4, 15.6), o.lineTo(14, 32), o.lineTo(28.4, 48.4), o.stroke(), o.lineWidth = 4, o.beginPath(), o.moveTo(14, 32), o.lineTo(49, 32), o.moveTo(43, 25.5), o.lineTo(50, 32), o.lineTo(43, 38.5), o.stroke()) : e === "charge" ? (o.font = "900 34px system-ui, sans-serif", o.textAlign = "center", o.textBaseline = "middle", o.fillText("!!", 32, 34)) : e === "pull" ? (o.lineWidth = 5, o.ellipse(25, 32, 9, 6, 0, 0, Math.PI * 2), o.moveTo(48, 32), o.ellipse(39, 32, 9, 6, 0, 0, Math.PI * 2), o.stroke()) : e === "recover" || e === "stunned" ? (o.lineWidth = 4, o.arc(32, 32, 12, 0, Math.PI * 2), o.stroke(), o.beginPath(), o.arc(32, 32, 4.5, 0, Math.PI * 2), o.fill()) : (o.moveTo(18, 22), o.lineTo(28, 32), o.lineTo(18, 42), o.moveTo(32, 22), o.lineTo(42, 32), o.lineTo(32, 42), o.stroke());
  const s = new r.CanvasTexture(n);
  return Yt.set(e, s), s;
}
let ze = null;
function Wo() {
  if (ze) return ze;
  if (typeof document > "u") return null;
  const e = document.createElement("canvas");
  e.width = 64, e.height = 64;
  const t = e.getContext("2d");
  if (!t) return null;
  const n = t.createRadialGradient(32, 32, 2, 32, 32, 31);
  return n.addColorStop(0, "rgba(3, 5, 10, 0.78)"), n.addColorStop(0.42, "rgba(3, 5, 10, 0.52)"), n.addColorStop(0.74, "rgba(4, 7, 12, 0.18)"), n.addColorStop(1, "rgba(4, 7, 12, 0.0)"), t.fillStyle = n, t.fillRect(0, 0, 64, 64), ze = new r.CanvasTexture(e), ze.needsUpdate = !0, ze;
}
const Fo = new r.PlaneGeometry(0.92, 0.92);
let Le = null;
function Ho() {
  if (Le) return Le;
  const e = Wo();
  return Le = new r.MeshBasicMaterial({
    color: 16777215,
    map: e,
    transparent: !0,
    opacity: e ? 0.92 : 0.42,
    depthWrite: !1,
    polygonOffset: !0,
    polygonOffsetFactor: -1
  }), Le.userData.shared = !0, Le;
}
const Vo = "torchworn_shade_v3", Ze = /* @__PURE__ */ new WeakMap();
let Ue = null;
function jo() {
  return Ue || (Ue = new r.RingGeometry(0.17, 0.24, 24), Ue.userData.shared = !0), Ue;
}
function yn(e, t) {
  const n = e.userData.shade ?? {}, o = { rim: t.rim ?? n.rim, ao: t.ao ?? n.ao };
  e.userData.shade = o;
  let a = Ze.get(e);
  if (a) {
    a.uAoStrength.value = o.ao ? 1 : 0, o.rim ? (a.uRimColor.value.setHex(o.rim.color), a.uRimStrength.value = o.rim.strength) : a.uRimStrength.value = 0;
    return;
  }
  a = {
    uAoStrength: { value: o.ao ? 1 : 0 },
    uRimColor: { value: new r.Color(o.rim?.color ?? 0) },
    uRimStrength: { value: o.rim?.strength ?? 0 }
  }, Ze.set(e, a), e.onBeforeCompile = (s) => {
    const i = Ze.get(e);
    s.uniforms.uAoStrength = i.uAoStrength, s.uniforms.uRimColor = i.uRimColor, s.uniforms.uRimStrength = i.uRimStrength, s.vertexShader = `varying float vTwWorldY;
` + s.vertexShader.replace(
      "#include <project_vertex>",
      `#include <project_vertex>
  vTwWorldY = (modelMatrix * vec4(transformed, 1.0)).y;`
    ), s.fragmentShader = `varying float vTwWorldY;
uniform float uAoStrength;
uniform vec3 uRimColor;
uniform float uRimStrength;
` + s.fragmentShader.replace(
      "#include <color_fragment>",
      `#include <color_fragment>
        if (uAoStrength > 0.0) {
          float twAo = smoothstep(-0.02, 0.34, vTwWorldY);
          diffuseColor.rgb *= mix(1.0, mix(0.52, 1.0, twAo * twAo * (3.0 - 2.0 * twAo)), uAoStrength);
        }`
    ).replace(
      "#include <emissivemap_fragment>",
      `#include <emissivemap_fragment>
        if (uRimStrength > 0.0) {
          float rimNdotV = clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0);
          float rimUp = smoothstep(-0.35, 0.72, normal.y);
          float rimEdge = pow(max(0.0001, 1.0 - rimNdotV), 2.5) * (0.35 + 0.65 * rimUp);
          totalEmissiveRadiance += uRimColor * rimEdge * uRimStrength;
        }`
    );
  }, e.customProgramCacheKey = () => Vo, e.needsUpdate = !0;
}
function Me(e, t = 10405354, n = 0.34) {
  return yn(e, { rim: { color: t, strength: n } }), e;
}
function r0(e) {
  return e.traverse((t) => {
    const n = t;
    if (!n.isMesh) return;
    const o = Array.isArray(n.material) ? n.material : [n.material];
    for (const a of o) {
      const s = a;
      !s.isMeshStandardMaterial || s.userData.noAo || s.userData.shade?.ao && Ze.has(s) || yn(s, { ao: !0 });
    }
  }), e;
}
function ie(e = 1) {
  const t = new r.Mesh(Fo, Ho());
  return t.name = "shadow", t.rotation.x = -Math.PI / 2, t.position.y = 0.022, t.scale.setScalar(e), t.renderOrder = 1, t;
}
function Oa(e, t, n, o) {
  const a = e.quaternion.clone().invert();
  t.position.set(n - e.position.x, 0.03 - e.position.y, o - e.position.z).applyQuaternion(a), t.quaternion.copy(a);
}
function $o() {
  const e = new r.Shape();
  e.moveTo(-2.5, -2.5), e.lineTo(2.5, -2.5), e.lineTo(2.5, 2.5), e.lineTo(-2.5, 2.5), e.closePath();
  const t = new r.Path();
  t.moveTo(-2.4, -2.4), t.lineTo(-2.4, 2.4), t.lineTo(2.4, 2.4), t.lineTo(2.4, -2.4), t.closePath(), e.holes.push(t);
  const n = new r.ShapeGeometry(e);
  n.rotateX(-Math.PI / 2);
  const o = new r.Mesh(n, new r.MeshBasicMaterial({ color: 16436245, transparent: !0, opacity: 0.28, depthWrite: !1, side: r.DoubleSide }));
  return o.name = "wardenAura", o.position.y = 0.03, o;
}
function k0(e, t = [], n) {
  const o = new Set(t.filter(Boolean)), a = /* @__PURE__ */ new Map();
  for (const s of e.children) {
    const i = s;
    if (!i.isMesh || o.has(i) || i.children.length > 0 || Array.isArray(i.material) || Object.keys(i.userData).length > 0) continue;
    const c = a.get(i.material) ?? [];
    c.push(i), a.set(i.material, c);
  }
  for (const [s, i] of a) {
    const c = n !== void 0 && i.some((M) => n.boneOf(M) > 0);
    if (i.length < 2 && !c) continue;
    const l = [];
    for (const M of i) {
      M.updateMatrix();
      const m = xt(M.geometry);
      for (const y of Object.keys(m.attributes))
        y !== "position" && y !== "normal" && y !== "uv" && m.deleteAttribute(y);
      m.attributes.uv || m.setAttribute("uv", new r.BufferAttribute(new Float32Array(m.attributes.position.count * 2), 2)), m.applyMatrix4(M.matrix), c && ln(m, n.boneOf(M)), l.push(m);
    }
    const h = It(l, !1);
    for (const M of l) M.dispose();
    if (!h) continue;
    const w = i.some((M) => M.castShadow);
    for (const M of i) e.remove(M);
    const f = /* @__PURE__ */ new Set();
    e.traverse((M) => {
      const m = M.geometry;
      m && f.add(m);
    });
    for (const M of i) f.has(M.geometry) || M.geometry.dispose();
    const u = c ? n.skin(h, s) : new r.Mesh(h, s);
    u.castShadow = w, u.receiveShadow = i.some((M) => M.receiveShadow), u.userData.mergedParts = i.length, e.add(u);
  }
}
function Wa(e) {
  return `${e?.head?.templateId ?? ""}:${e?.hands?.templateId ?? ""}:${e?.feet?.templateId ?? ""}`;
}
function Fa(e) {
  const t = e.equipment?.weapon?.templateId ?? "", n = e.equipment?.armor?.tier ?? 1, o = e.equipment?.armor?.glyph ?? "", a = /shield/i.test(t), s = e.heroClass === "warrior" || a || (e.shield ?? 0) > 0, i = e.heroClass === "warrior" || n >= 3, c = e.heroClass === "warrior" || e.heroClass === "rogue" || e.heroClass === "huntress" || n >= 2 || !!o, l = !!e.runRelics?.some((u) => /lantern/i.test(u)), h = [...(e.inventory ?? []).filter((u) => !An.has(u.templateId ?? "")), e.equipment?.trinket, e.equipment?.trinket2].some((u) => /lantern/i.test(u?.templateId ?? "")), w = l || h || e.heroClass === "cleric" || e.torchState === "bright", f = e.torchState !== "doused";
  return {
    hasShield: s,
    hasHelm: i,
    hasCloak: c,
    hasLantern: w,
    lanternLit: f,
    shieldTier: Math.max(1, n),
    subclass: e.subclass
  };
}
const No = { warrior: 10367530, mage: 4021440, rogue: 5522844 };
function Uo(e, t, n) {
  const o = t === "hat_watchman", a = t === "helm_pit" || t === "cap_lamplighter", s = t === "hood_gloam" || t === "veil_ash";
  switch (e) {
    case "warrior":
      return [
        d(new g(0.046, 0.05, 0.25), n.trim, [0, 0.965, -0.02]),
        d(new I(0.03, 0.062, 0.27, 8), n.cloth, [0, 1.05, -0.08], [-0.62, 0, 0], [0.7, 1, 1.4])
      ];
    case "mage":
      return [
        ...o ? [] : [d(new I(0.215, 0.25, 0.028, 16), n.cloth, [0, 0.885, -0.03], [-0.1, 0, 0])],
        d(new k(0.16, 0.32, 12), n.cloth, [0, 1.055, -0.045], [-0.14, 0, 0]),
        d(new k(0.07, 0.19, 8), n.cloth, [0.04, 1.23, -0.115], [-0.55, 0, -0.25]),
        d(new r.OctahedronGeometry(0.036, 0), n.accent, [0, 0.96, 0.115])
      ];
    case "rogue":
    case "huntress": {
      const i = e === "rogue" ? d(new k(0.13, 0.27, 10), n.cloth, [0, 0.79, -0.2], [-0.95, 0, 0]) : d(new k(0.085, 0.24, 12), n.cloth, [0, 0.99, -0.13], [-0.55, 0, 0]);
      return s ? [i] : [o ? d(new p(0.186, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), n.cloth, [0, 0.805, 0]) : d(new p(0.212, 20, 14, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9, 0, Math.PI * 0.72), n.cloth, [0, 0.775, -0.03], void 0, [1.02, 1.02, 1.05]), i];
    }
    case "duelist":
      return [
        // open at the forehead where the helmet carries a lamp there
        d(new P(0.186, 0.02, 6, 16, Math.PI * 2 - (a ? 0.7 : 0)), n.cloth, [0, 0.845, 0], [Math.PI / 2, 0, a ? Math.PI / 2 + 0.35 : 0]),
        d(new k(0.05, 0.36, 8), n.accent, [-0.2, 1, -0.08], [-0.35, 0, 0.5], [0.6, 1, 1.5])
      ];
    default:
      return [d(new P(0.2, 0.019, 8, 20), n.accent, [0, 0.99, -0.12])];
  }
}
function Ha(e = "warrior", t, n = 3718648, o) {
  const a = new r.Group(), s = new r.Group();
  s.rotation.order = "YXZ";
  const i = ie(1);
  a.add(i, s);
  const c = {
    warrior: { primary: 7307153, secondary: 10367530, accent: 3718648 },
    mage: { primary: 3753849, secondary: 1976635, accent: 6333946 },
    rogue: { primary: 3359061, secondary: 1973038, accent: 8490232 },
    huntress: { primary: 2976335, secondary: 6045747, accent: 4906624 },
    duelist: { primary: 7419466, secondary: 3359061, accent: 16020150 },
    cleric: { primary: 14870768, secondary: 9584654, accent: 16436245 }
  }, l = c[e] ?? c.warrior, h = t?.armor?.tier ?? 1, w = {
    1: { color: l.primary, metalness: 0.12, roughness: 0.72 },
    2: { color: 8145441, metalness: 0.18, roughness: 0.65 },
    3: { color: 9016479, metalness: 0.55, roughness: 0.56 },
    4: { color: 6582398, metalness: 0.68, roughness: 0.49 },
    5: { color: 11714247, metalness: 0.8, roughness: 0.42 }
  }, f = w[h] ?? w[1], u = Me(
    new r.MeshStandardMaterial({
      color: h >= 2 ? f.color : l.primary,
      roughness: f.roughness,
      metalness: f.metalness
    }),
    12244722,
    0.3
  ), M = Me(
    new r.MeshStandardMaterial({ color: l.secondary, roughness: 0.8 }),
    11586792,
    0.24
  ), m = h >= 2 ? Me(new r.MeshStandardMaterial({ color: No[e] ?? l.primary, roughness: 0.85 }), 12244722, 0.3) : u, y = new r.MeshStandardMaterial({ color: 15122072, roughness: 0.7 }), v = Me(
    new r.MeshStandardMaterial({ color: 11188162, roughness: 0.48, metalness: 0.72 }),
    13361397,
    0.24
  ), S = new r.MeshStandardMaterial({
    color: l.accent,
    emissive: l.accent,
    emissiveIntensity: 0.75,
    roughness: 0.25
  }), x = o0("hero_boot", "leather", 3810840, { roughness: 0.86 }), C = (B) => {
    const O = new r.Group();
    O.position.set(B * 0.105, 0.24, 0);
    const H = new r.Mesh(new I(0.064, 0.056, 0.13, 10), M);
    H.position.set(0, -0.04, 0);
    const U = new r.Mesh(new p(0.052, 10, 8), h >= 2 || e === "warrior" ? v : u);
    U.position.set(0, -0.1, 0.018);
    const K = new r.Mesh(new I(0.056, 0.05, 0.11, 10), x);
    K.position.set(0, -0.16, 0);
    const Z = new r.Mesh(new I(0.066, 0.058, 0.032, 10), x);
    Z.position.set(0, -0.115, 0);
    const Y = new r.Mesh(new p(0.052, 10, 8), x);
    Y.scale.set(0.95, 0.56, 1.52), Y.position.set(0, -0.215, 0.032);
    const s0 = new r.Mesh(new g(0.072, 0.035, 0.062), x);
    return s0.position.set(0, -0.222, -0.025), O.add(H, U, K, Z, Y, s0), O;
  }, z = C(-1), A = C(1), T = 0.175 + (h - 1) * 0.014, E = d(
    j([
      [T * 0.92, 0.25],
      [T * 0.84, 0.31],
      [T * 0.96, 0.42],
      [T * 1.16, 0.53],
      [T * 1.04, 0.6],
      [T * 0.45, 0.625]
    ], 16),
    u,
    [0, 0, 0],
    void 0,
    [1.06, 1, 0.86]
  ), W = o0("hero_belt", "leather", 3877404, { roughness: 0.85 }), R = o0("hero_buckle", "metal", 13938487, { roughness: 0.32, metalness: 0.82 }), G = new r.Mesh(new P(T * 0.88, 0.028, 8, 16), W);
  G.rotation.x = Math.PI / 2, G.scale.set(1.06, 0.88, 1), G.position.set(0, 0.275, 0);
  const L = new r.Mesh(new g(0.085, 0.062, 0.042), R);
  L.position.set(0, 0.275, T * 0.82);
  const V = new r.Mesh(new g(0.048, 0.36, T * 1.68), W);
  V.position.set(0, 0.44, 5e-3), V.rotation.z = 0.56;
  const q = new r.Group();
  q.position.set(-T - 0.045, 0.52, 0.01), q.rotation.z = 0.22;
  const e0 = new r.Mesh(new p(0.056, 10, 8), u), Q = new r.Mesh(new I(0.052, 0.046, 0.16, 10), u);
  Q.position.set(0, -0.07, 0);
  const y0 = new r.Mesh(new I(0.046, 0.04, 0.14, 10), M);
  y0.position.set(-0.01, -0.18, 0.04), y0.rotation.x = -0.35;
  const me = new r.Mesh(new I(0.048, 0.044, 0.036, 10), W);
  me.position.set(-0.012, -0.22, 0.058), me.rotation.x = -0.35;
  const q0 = new r.Mesh(new p(0.048, 10, 8), W);
  q0.name = "offHandGlove", q0.scale.set(0.92, 1.1, 1.15), q0.position.set(-0.015, -0.25, 0.075), q.add(e0, Q, y0, me, q0);
  const a0 = new r.Mesh(new I(0.068, 0.082, 0.09, 10), y);
  a0.position.set(0, 0.635, 0);
  const w0 = new r.Mesh(new p(0.15, 16, 12), y);
  w0.scale.set(0.96, 1.04, 1.02), w0.position.set(0, 0.755, 0);
  const Y0 = new r.Mesh(new g(0.15, 0.026, 0.04), y);
  Y0.position.set(0, 0.79, 0.125);
  const Te = new r.Mesh(new k(0.022, 0.045, 6), y);
  Te.rotation.x = Math.PI / 2 - 0.2, Te.position.set(0, 0.75, 0.148);
  const Qe = _("hero_eye", () => new r.MeshBasicMaterial({ color: 1120295 })), et = new r.Mesh(new p(0.02, 8, 6), Qe);
  et.position.set(-0.052, 0.765, 0.132);
  const Tt = et.clone();
  if (Tt.position.x = 0.052, s.add(z, A, E, G, L, V, q, a0, w0, Y0, Te, et, Tt), h >= 2 || e === "warrior") {
    const B = new p(0.105 + (h - 1) * 8e-3, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), O = new r.Mesh(B, h >= 3 || e === "warrior" ? v : u);
    O.scale.set(1.08, 0.85, 1.05), O.position.set(-T - 0.035, 0.57, 0), O.rotation.z = 0.25;
    const H = O.clone();
    H.position.x = T + 0.035, H.rotation.z = -0.25, s.add(O, H);
  }
  if (h >= 4 || e === "warrior") {
    let B;
    if (e === "warrior") {
      const U = new r.Shape();
      U.moveTo(-T * 0.83, 0.105), U.lineTo(T * 0.83, 0.105), U.lineTo(T * 0.97, 0.055), U.lineTo(T * 0.61, -0.087), U.lineTo(0, -0.12), U.lineTo(-T * 0.61, -0.087), U.lineTo(-T * 0.97, 0.055), U.closePath(), B = d(I0(U, 0.064, 0.012), v, [0, 0.46, T * 0.91]), V.scale.z = 0.18, V.position.z = T * 0.91 + 0.035;
    } else
      B = d(new I(T * 1.12, T * 0.92, 0.24, 10, 1, !1, -0.95, 1.9), v, [0, 0.46, 0.025]);
    const O = new r.Mesh(new g(0.12, 0.11, 0.045), v);
    O.position.set(-0.1, 0.21, 0.12), O.rotation.x = -0.15;
    const H = O.clone();
    H.position.x = 0.1, s.add(B, O, H);
  }
  if (h >= 5) {
    const B = new r.Mesh(new P(0.15, 0.025, 6, 12), R);
    B.rotation.x = Math.PI / 2, B.position.set(0, 0.88, 0), s.add(B);
  }
  const u0 = new r.Group();
  u0.position.set(T + 0.09, 0.46, 0.06);
  const tt = new r.Mesh(new I(0.052, 0.046, 0.16, 10), u);
  tt.position.set(-0.02, 0.02, -0.02), tt.rotation.z = -0.18;
  const nt = new r.Mesh(new I(0.048, 0.044, 0.036, 10), W);
  nt.position.set(-8e-3, -0.025, 8e-3), nt.rotation.x = 0.35;
  const He = new r.Mesh(new p(0.048, 10, 8), W);
  He.scale.set(0.92, 1.1, 1.15), He.position.set(0, -0.05, 0.03);
  const ot = new r.Object3D();
  ot.name = "handTip", ot.position.set(0, 0.04, 0.24), u0.add(tt, nt, He, ot), s.add(u0);
  const X0 = t?.weapon?.templateId ?? "", ge = t?.weapon?.level ?? 0, xn = t?.armor?.level ?? 0, bn = ge >= 3 ? new r.MeshStandardMaterial({ color: 16707722, emissive: 16096779, emissiveIntensity: 0.75, metalness: 0.85, roughness: 0.2 }) : v;
  if (X0) {
    const B = on(X0), O = Oe({ templateId: X0, level: ge });
    O.position.set(0, -0.03, 0.045), O.rotation.x = B === "staff" || B === "spear" || B === "glaive" ? 0.32 : B === "dagger" ? 0.78 : 0.55, u0.add(O);
  }
  const at = (B) => new r.MeshStandardMaterial({ color: B.color ?? 10129284, roughness: yt.has(B.templateId) ? 0.42 : 0.78, metalness: yt.has(B.templateId) ? 0.6 : 0.08 }), ke = t?.head, ye = ke ? an(ke.templateId, at(ke)) : null, st = !!ye && ke.templateId !== "mask_court", K0 = (...B) => st ? [] : B;
  if (ye && (ye.name = "wornHead", ye.position.set(0, 0.765, 0), s.add(ye)), t?.hands) {
    const B = at(t.hands), O = mt(t.hands.templateId, B);
    O.name = "wornGlove", O.position.copy(q0.position), O.rotation.x = -0.15, q.add(O);
    const H = mt(t.hands.templateId, B);
    H.name = "wornGlove", H.position.copy(He.position), u0.add(H);
  }
  if (t?.feet) {
    const B = at(t.feet);
    for (const O of [z, A]) {
      const H = sn(t.feet.templateId, B);
      H.name = "wornBoot", H.position.set(0, -0.155, 0), O.add(H);
    }
  }
  const Tn = T * 1.08 + 0.034;
  if (h >= 2) {
    const B = d(j([[T * 1.06, 0.575], [T * 0.98, 0.625], [0.1, 0.672]], 18), m, [0, 0, 0], void 0, [1.1, 1, 0.98]);
    if (s.add(B), e !== "warrior") {
      const O = d(new I(T * 1.17, T * 1, 0.265, 12, 1, !0, -0.42, 0.84), m, [0, 0.452, 0.034]), H = d(new I(T * 0.92, T * 1.16, 0.17, 12, 1, !0, -0.46, 0.92), m, [0, 0.165, 0.034]);
      s.add(O, ...e === "mage" ? [] : [H]);
    }
  }
  ye && st && s.add(...Uo(e, ke.templateId, { cloth: m, trim: R, accent: S }));
  let d0;
  if (e === "warrior") {
    const B = new r.Mesh(new p(0.178, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.68), v);
    B.position.set(0, 0.78, 0);
    const O = d(j([[0.169, 0.79], [0.197, 0.797], [0.195, 0.826], [0.166, 0.834], [0.169, 0.79]], 14, -1.05, 2.1), R), H = new r.Mesh(new g(0.22, 0.042, 0.07), _("visor_slit", () => new r.MeshBasicMaterial({ color: 988970 })));
    H.position.set(0, 0.77, 0.145);
    const U = new r.Mesh(new g(0.055, 0.11, 0.11), v);
    U.position.set(-0.14, 0.7, 0.04);
    const K = U.clone();
    K.position.x = 0.14;
    const Z = new r.Mesh(new g(0.042, 0.06, 0.24), R);
    Z.position.set(0, 0.945, -0.02);
    const Y = new r.Mesh(new I(0.022, 0.055, 0.24, 8), M);
    Y.scale.set(0.6, 1, 1.35), Y.rotation.x = -0.62, Y.position.set(0, 1.01, -0.08);
    const s0 = new r.Mesh(new I(0.17, 0.26, 0.44, 8, 1, !0, Math.PI * 0.65, Math.PI * 0.7), M);
    if (s0.material = M.clone(), s0.material.side = r.DoubleSide, s0.name = "heroCape", s0.position.set(0, 0.39, -0.04), !X0) {
      const O0 = new r.Group();
      O0.position.set(0, -0.04, 0.04), O0.rotation.x = 0.52;
      const ce = new r.Mesh(new p(0.032, 8, 6), R);
      ce.position.set(0, -0.1, 0);
      const Q0 = new r.Mesh(new I(0.022, 0.024, 0.12, 8), W);
      Q0.position.set(0, -0.03, 0);
      const v0 = new r.Mesh(new g(0.19, 0.032, 0.045), R);
      v0.position.set(0, 0.035, 0);
      const M0 = new r.Mesh(new I(8e-3, 0.042, 0.5, 4), bn);
      M0.scale.set(1.2, 1, 0.38), M0.position.set(0, 0.29, 0), O0.add(ce, Q0, v0, M0), u0.add(O0);
    }
    d0 = new r.Group(), d0.position.set(-0.31, 0.42, 0.2), d0.rotation.set(-0.32, -0.54, -0.14);
    const i0 = new r.Shape();
    i0.moveTo(-0.205, 0.165), i0.lineTo(-0.17, 0.205), i0.lineTo(0.17, 0.205), i0.lineTo(0.205, 0.165), i0.lineTo(0.194, -0.022), i0.lineTo(0.125, -0.145), i0.lineTo(0, -0.235), i0.lineTo(-0.125, -0.145), i0.lineTo(-0.194, -0.022), i0.closePath();
    const Z0 = new r.Mesh(new r.ExtrudeGeometry(i0, {
      depth: 0.048,
      bevelSize: 0.016,
      bevelThickness: 0.014,
      bevelSegments: 2
    }), v), D0 = new r.Mesh(new r.ShapeGeometry(i0), M);
    D0.scale.set(0.84, 0.85, 1), D0.position.z = 0.068;
    const l0 = new r.Mesh(new r.OctahedronGeometry(0.095), R);
    l0.scale.set(0.8, 1.18, 0.42), l0.position.set(0, 0.038, 0.066);
    const J0 = new r.Mesh(new r.OctahedronGeometry(0.061), S);
    J0.scale.set(0.68, 1.1, 0.4), J0.position.set(0, 0.038, 0.094), d0.add(Z0, D0, l0, J0);
    const j0 = new r.IcosahedronGeometry(0.017);
    for (const [O0, ce] of [[-0.125, 0.135], [0.125, 0.135], [0, -0.155]]) {
      const Q0 = new r.Mesh(j0, v);
      Q0.position.set(O0, ce, 0.064), d0.add(Q0);
    }
    k0(d0), s.add(...K0(B, O, H, U, K, Z, Y), s0, d0);
  } else if (e === "mage") {
    const B = _("mage_trim", () => new r.MeshStandardMaterial({
      color: 13935690,
      roughness: 0.42,
      metalness: 0.58
    })), O = _("mage_inner", () => new r.MeshStandardMaterial({
      color: 1975872,
      roughness: 0.85
    })), H = _("mage_leather", () => new r.MeshStandardMaterial({
      color: 5124642,
      roughness: 0.82
    })), U = new r.Mesh(new I(0.27, 0.31, 0.036, 14), m);
    U.position.set(0, 0.85, 0), U.rotation.x = 0.06;
    const K = new r.Mesh(new P(0.165, 0.024, 6, 14), B);
    K.rotation.x = Math.PI / 2, K.position.set(0, 0.88, 0);
    const Z = new r.Mesh(new r.OctahedronGeometry(0.036, 0), S);
    Z.position.set(0, 0.885, 0.175);
    const Y = new r.Mesh(new k(0.17, 0.32, 12), m);
    Y.position.set(0, 1.03, -0.02), Y.rotation.x = -0.14;
    const s0 = new r.Mesh(new k(0.072, 0.19, 8), m);
    s0.position.set(0.04, 1.21, -0.09), s0.rotation.set(-0.55, 0, -0.25);
    const i0 = new r.Mesh(new I(0.145, 0.22, 0.3, 12), O);
    i0.position.set(0, 0.16, 0);
    const Z0 = new r.Mesh(new I(0.165, 0.265, 0.28, 12), m);
    Z0.position.set(0, 0.17, 0);
    const D0 = new r.Mesh(new P(0.258, 0.014, 6, 16), B);
    D0.rotation.x = Math.PI / 2, D0.position.set(0, 0.04, 0);
    for (let v0 = 0; v0 < 5; v0++) {
      const M0 = v0 / 5 * Math.PI * 2 + 0.3, S0 = new r.Mesh(new I(0.02, 0.032, 0.26, 6), m);
      S0.position.set(Math.sin(M0) * 0.19, 0.16, Math.cos(M0) * 0.19), s.add(S0);
    }
    const l0 = new r.Mesh(new g(0.11, 0.44, 0.03), B);
    l0.position.set(0, 0.31, 0.165);
    const J0 = new r.Mesh(new I(0.19, 0.245, 0.13, 12), M);
    J0.position.set(0, 0.61, 0);
    const j0 = new r.Mesh(new P(0.24, 0.012, 6, 14), B);
    j0.rotation.x = Math.PI / 2, j0.position.set(0, 0.55, 0);
    for (const v0 of [-1, 1]) {
      const M0 = new r.Mesh(new k(0.085, 0.2, 8), m);
      M0.position.set(v0 * 0.24, 0.44, 0.04), M0.rotation.z = v0 * 0.28;
      const S0 = new r.Mesh(new P(0.078, 0.011, 5, 10), B);
      S0.rotation.x = Math.PI / 2, S0.position.set(v0 * 0.26, 0.35, 0.04), v0 > 0 ? (M0.position.sub(u0.position), S0.position.sub(u0.position), u0.add(M0, S0)) : s.add(M0, S0);
    }
    const O0 = new r.Mesh(new P(0.165, 0.024, 6, 12), H);
    O0.rotation.x = Math.PI / 2, O0.position.set(0, 0.34, 0);
    const ce = new r.Mesh(new I(0.025, 0.028, 0.085, 7), S);
    ce.position.set(-0.17, 0.28, 0.06);
    const Q0 = new r.Mesh(new g(0.07, 0.09, 0.05), H);
    if (Q0.position.set(0.17, 0.28, 0.05), !X0) {
      const v0 = new r.Mesh(
        new I(0.024, 0.032, 0.96, 8),
        _("mage_staff", () => new r.MeshStandardMaterial({ color: 6044190, roughness: 0.82 }))
      );
      v0.position.set(0, 0.06, 0);
      const M0 = new r.Mesh(new I(0.036, 0.03, 0.09, 8), B);
      M0.position.set(0, 0.46, 0);
      const S0 = new r.Mesh(new g(0.018, 0.14, 0.018), B);
      S0.position.set(-0.055, 0.54, 0), S0.rotation.z = 0.26;
      const it = S0.clone();
      it.position.x = 0.055, it.rotation.z = -0.26;
      const kt = new r.Mesh(new r.OctahedronGeometry(0.092, 0), S);
      kt.position.set(0, 0.57, 0);
      const ct = new r.Mesh(new P(0.125, 0.014, 6, 14), B);
      ct.position.set(0, 0.57, 0), ct.rotation.x = 0.65;
      const dt = new r.Object3D();
      dt.name = "projectileTip", dt.position.set(0, 0.62, 0), u0.add(v0, M0, S0, it, kt, ct, dt);
    }
    s.add(
      ...K0(U, K, Z, Y, s0),
      i0,
      Z0,
      D0,
      l0,
      J0,
      j0,
      O0,
      ce,
      Q0
    );
  } else if (e === "rogue") {
    const B = new r.Mesh(new p(0.188, 20, 14, Math.PI / 2 + 0.62, Math.PI * 2 - 1.24, 0, Math.PI * 0.84), m);
    B.scale.set(1.03, 1.02, 1.14), B.position.set(0, 0.77, -0.03);
    const O = new r.Mesh(new P(0.17, 0.015, 6, 16, Math.PI * 1.1), M);
    O.position.set(0, 0.77, 0.03), O.rotation.set(0.3, Math.PI / 2, 0);
    const H = new r.Mesh(new p(0.158, 18, 10, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.52, Math.PI * 0.3), M);
    H.position.set(0, 0.75, 5e-3), s.add(H, ...K0(O));
    const U = new r.Mesh(new k(0.135, 0.26, 10), m);
    U.rotation.x = -0.85, U.position.set(0, 0.76, -0.17);
    const K = new r.Mesh(_e([[0.27, 0.14], [0.22, 0.36], [0.16, 0.58]], 5, 0.022, 18), M);
    K.material = M.clone(), K.material.side = r.DoubleSide, K.scale.set(0.95, 1, 0.65), K.name = "heroCape", K.position.set(0, 0.02, -0.09);
    for (const Y of [-0.05, 0.03]) {
      const s0 = new r.Mesh(new I(0.012, 0.01, 0.07, 6), v);
      s0.position.set(Y, 0.44 - Y * 0.5, T * 0.86), s0.rotation.z = -0.45, s.add(s0);
    }
    if (!X0) {
      const Y = Oe({ templateId: "dagger", level: ge });
      Y.position.set(0, -0.03, 0.045), Y.rotation.x = 0.78, u0.add(Y);
    }
    const Z = new r.Mesh(new r.OctahedronGeometry(0.048, 0), S);
    Z.position.set(0, 0.52, T * 0.86), s.add(...K0(B, U), K, Z);
  } else if (e === "huntress") {
    const B = Me(new r.MeshStandardMaterial({ color: l.primary, roughness: 0.85 }), 12244722, 0.3), O = new r.Mesh(new p(0.182, 20, 14, Math.PI / 2 + 0.7, Math.PI * 2 - 1.4, 0, Math.PI * 0.74), B);
    O.position.set(0, 0.77, -0.02);
    const H = new r.Mesh(new k(0.072, 0.17, 12), B);
    H.position.set(0, 0.91, -0.15), H.rotation.x = -0.65;
    const U = new r.Mesh(j([[0.21, 0.48], [0.18, 0.57], [0.12, 0.62]], 16), B.clone());
    U.name = "heroCape", s.add(...K0(H), U);
    const K = o0("hero_bow", "wood", 7029795, { roughness: 0.65 }), Z = new r.Group();
    Z.name = "huntressBow", Z.position.copy(q0.position), q.add(Z);
    const Y = [[0, 0.224, -0.12], [0, 0.14, -0.03], [0, 0, 0], [0, -0.14, -0.03], [0, -0.224, -0.12]];
    for (let l0 = 0; l0 < 4; l0++) Z.add(b(K, Y[l0], Y[l0 + 1], l0 === 0 || l0 === 3 ? 0.012 : 0.02, 0.02));
    for (const l0 of [Y[0], Y[4]]) Z.add(d(new p(0.016, 8, 6), S, l0));
    const s0 = new r.Mesh(new I(0.026, 0.026, 0.09, 12), W);
    Z.add(s0), k0(Z), Z.add(Lo(Y[0], Y[4]));
    const i0 = new r.Object3D();
    i0.name = "projectileTip", i0.position.set(0, 0, 0.08), Z.add(i0);
    const Z0 = new r.Mesh(new I(0.058, 0.048, 0.36, 10), M);
    Z0.position.set(0.11, 0.48, -0.18), Z0.rotation.z = -0.35;
    const D0 = new r.Mesh(new P(0.056, 0.01, 6, 12), W);
    D0.position.set(0.17, 0.63, -0.18), D0.rotation.set(Math.PI / 2, 0, -0.35);
    for (const [l0, J0] of [[-0.018, -0.01], [0.018, 0.01], [0, -0.022]]) {
      const j0 = new r.Mesh(new k(0.018, 0.08, 4), S);
      j0.position.set(0.18 + l0, 0.67, -0.18 + J0), j0.rotation.z = -0.35, s.add(j0);
    }
    s.add(...K0(O), Z0, D0);
  } else if (e === "duelist") {
    const B = new r.Mesh(new I(0.165, 0.19, 0.12, 14), m);
    B.position.set(0, 0.87, 0);
    const O = new r.Mesh(new I(0.29, 0.3, 0.024, 16), m);
    O.position.set(0, 0.83, 0), O.rotation.z = -0.14;
    const H = new r.Mesh(new P(0.185, 0.016, 6, 16), R);
    H.rotation.x = Math.PI / 2, H.position.set(0, 0.845, 0);
    const U = new r.Mesh(new k(0.04, 0.3, 8), S);
    U.scale.set(0.6, 1, 1.4), U.position.set(-0.18, 0.99, -0.05), U.rotation.set(-0.2, 0, 0.48);
    const K = new r.Mesh(new I(0.16, 0.25, 0.46, 12, 1, !0, Math.PI * 0.65, Math.PI * 0.7), m);
    K.material = m.clone(), K.material.side = r.DoubleSide, K.name = "heroCape", K.position.set(0, 0.38, -0.04);
    const Z = new r.Mesh(new P(T * 0.92, 0.022, 6, 16), M);
    if (Z.rotation.set(Math.PI / 2 + 0.18, 0, 0), Z.scale.set(1.06, 0.88, 1), Z.position.set(0, 0.3, 0), !X0) {
      const Y = Oe({ templateId: "rapier", level: ge });
      Y.position.set(0, -0.03, 0.045), Y.rotation.x = 0.65, u0.add(Y);
    }
    s.add(...K0(B, O, H, U), K, Z);
  } else {
    const B = new r.Mesh(new k(0.17, 0.34, 10), m);
    B.scale.set(0.95, 1, 0.8), B.position.set(0, 1, 0);
    const O = new r.Mesh(new P(0.165, 0.018, 6, 16), R);
    O.rotation.x = Math.PI / 2, O.scale.set(0.95, 0.8, 1), O.position.set(0, 0.855, 0);
    const H = new r.Mesh(new P(0.17, 0.016, 8, 18), S);
    H.position.set(0, 0.92, -0.11);
    const U = new r.Mesh(new g(0.1, 0.4, 0.028), M);
    U.position.set(0, 0.38, h >= 2 ? Tn + 0.012 : T * 0.86);
    const K = new r.Mesh(new g(0.15, 0.21, 0.055), M);
    K.position.set(-0.26, 0.44, 0.12);
    const Z = new r.Mesh(new g(0.03, 0.05, 0.065), R);
    if (Z.position.set(-0.26, 0.44, 0.12), !X0) {
      const Y = Oe({ templateId: "mace", level: ge });
      Y.position.set(0, -0.03, 0.045), Y.rotation.x = 0.55, u0.add(Y);
    }
    s.add(...K0(B, O, H), U, K, Z);
  }
  let Ge;
  (ge >= 3 || xn >= 3) && (Ge = Ee("upgrade", 15253865, 0.46, 0.55), Ge.rotation.x = -Math.PI / 2, Ge.position.y = 0.055, a.add(Ge));
  const Ae = new r.Mesh(
    new p(0.56, 20, 16),
    new r.ShaderMaterial({
      uniforms: {
        uColor: { value: new r.Color(n) },
        uTime: { value: 0 },
        // Phase 3: fades in/out instead of popping, and flares briefly where a blow is turned aside
        uFade: { value: 0 },
        uFlare: { value: 0 }
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying vec3 vLocal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vLocal = position;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }`,
      // A warding shimmer rather than a glass bubble: only the silhouette edge glows, broken into slow rising
      // runic bands, fading out toward the feet so it never paints a disc on the floor
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uTime;
        uniform float uFade;
        uniform float uFlare;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying vec3 vLocal;
        void main() {
          float fresnel = pow(max(0.0001, 1.0 - abs(dot(normalize(vNormal), normalize(vViewPos)))), 3.6);
          // a few thin runic threads drifting upward rather than a glassy bubble
          float az = (abs(vLocal.x) + abs(vLocal.z)) > 1e-4 ? atan(vLocal.x, vLocal.z) : 0.0;
          float bands = 0.35 + 0.65 * smoothstep(0.82, 1.0, sin(vLocal.y * 30.0 - uTime * 1.2 + az * 3.0));
          float foot = smoothstep(-0.45, -0.05, vLocal.y);
          float pulse = 0.92 + 0.08 * sin(uTime * 1.8);
          float alpha = fresnel * (0.16 + uFlare * 0.5) * bands * foot * pulse * uFade;
          vec3 col = mix(uColor, vec3(1.0, 0.9, 0.72), 0.45 + uFlare * 0.4);
          gl_FragColor = vec4(col * (0.85 + fresnel * 0.4), alpha);
        }`,
      transparent: !0,
      depthWrite: !1,
      blending: r.AdditiveBlending,
      side: r.FrontSide
    })
  );
  Ae.position.set(0, 0.52, 0), Ae.scale.set(0.86, 1.1, 0.86), Ae.visible = !1, a.add(Ae);
  const V0 = {
    hasShield: o?.hasShield ?? e === "warrior",
    hasHelm: o?.hasHelm ?? (e === "warrior" || h >= 3),
    hasCloak: o?.hasCloak ?? (e === "warrior" || e === "rogue" || e === "huntress" || h >= 2),
    hasLantern: o?.hasLantern ?? e === "cleric",
    lanternLit: o?.lanternLit ?? !0,
    shieldTier: o?.shieldTier ?? h
  };
  if (V0.hasShield && !d0) {
    d0 = new r.Group(), d0.name = "equippedShield", d0.position.set(-0.3, 0.42, 0.19), d0.rotation.set(-0.28, -0.5, -0.12);
    const B = new r.Mesh(new I(0.2, 0.2, 0.036, 12), v);
    B.rotation.x = Math.PI / 2;
    const O = new r.Mesh(new I(0.16, 0.16, 0.042, 12), M);
    O.rotation.x = Math.PI / 2;
    const H = new r.Mesh(new p(0.055, 8, 6), R);
    H.position.z = 0.025, d0.add(B, O, H), s.add(d0);
  }
  if (V0.hasHelm && !st && e !== "warrior" && e !== "mage" && e !== "rogue" && e !== "huntress") {
    const B = new r.Mesh(new p(0.172, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), v);
    B.name = "equippedHelm", B.position.set(0, 0.78, 0);
    const O = new r.Mesh(new P(0.165, 0.014, 6, 14), R);
    O.rotation.x = Math.PI / 2, O.position.set(0, 0.79, 0), s.add(B, O);
  }
  if (V0.hasCloak && e !== "warrior" && e !== "rogue" && e !== "huntress") {
    const B = new r.Mesh(new I(0.17, 0.26, 0.42, 8, 1, !0, Math.PI * 0.65, Math.PI * 0.7), M);
    B.name = "equippedCloak", B.material = M.clone(), B.material.side = r.DoubleSide, B.position.set(0, 0.38, -0.05), s.add(B);
  }
  if (V0.hasLantern) {
    const B = new r.Group();
    B.name = "offhandLantern", B.position.set(-0.02, -0.27, 0.12);
    const O = o0("lantern_brass", "metal", 11831870, { roughness: 0.38, metalness: 0.78 }), H = At(V0.subclass), U = H ? new r.Color(H.lanternHue).getHex() : 16096779, K = new r.MeshStandardMaterial({
      color: V0.lanternLit ? H ? new r.Color(H.lanternHue).getHex() : 16707722 : 4674921,
      emissive: V0.lanternLit ? U : 0,
      emissiveIntensity: V0.lanternLit ? 1.25 : 0,
      roughness: 0.3
    }), Z = new r.Mesh(new k(0.042, 0.036, 6), O);
    Z.position.y = 0.055;
    const Y = new r.Mesh(new I(0.032, 0.032, 0.075, 6), K), s0 = new r.Mesh(new I(0.038, 0.04, 0.02, 6), O);
    s0.position.y = -0.045, B.add(Z, Y, s0), q.add(B);
  }
  const rt = At(V0.subclass);
  if (rt) {
    const B = new r.Color(rt.auraColor).getHex(), O = new r.MeshStandardMaterial({
      color: B,
      emissive: B,
      emissiveIntensity: rt.emissiveIntensity,
      roughness: 0.35,
      metalness: 0.45
    });
    for (const U of [-1, 1]) {
      const K = new r.Mesh(new p(0.072, 10, 8), O);
      K.scale.set(1.1, 0.65, 1), K.position.set(U * 0.21, 0.86, 0), s.add(K);
    }
    const H = new r.Mesh(
      new P(0.32, 0.016, 8, 24),
      new r.MeshBasicMaterial({ color: B, transparent: !0, opacity: 0.55 })
    );
    H.rotation.x = Math.PI / 2, H.position.y = 0.04, a.add(H);
  }
  return k0(s, [z, A, u0, d0]), Mn(s, [z, A, u0, d0]), r0(a), _t(a), {
    root: a,
    body: s,
    shadow: i,
    leftLeg: z,
    rightLeg: A,
    weaponPivot: u0,
    shieldPivot: d0,
    shieldBarrier: Ae,
    upgradeGlow: Ge,
    hitFlash: 0,
    lunge: { dx: 0, dz: 0, t: 0 },
    baseScale: 1,
    kind: e
  };
}
const Xt = /* @__PURE__ */ new Map(), vn = 3718648, qo = 15680580, Yo = 3800852;
function Xo(e) {
  return e.isAlly ? { color: vn, visible: !0 } : { color: e.isBoss ? Yo : qo, visible: e.hp < e.maxHp || !!e.isBoss };
}
const bt = (e) => `${e.kind}|${e.color}|${e.accentColor}`;
function Ko(e) {
  const t = bt(e);
  let n = Xt.get(t);
  return n || (n = {
    main: Me(
      new r.MeshStandardMaterial({
        color: new r.Color(e.color),
        roughness: e.kind === "slime" || e.kind === "mire_sovereign" ? 0.25 : 0.78,
        metalness: e.kind === "crab" ? 0.25 : 0.05,
        transparent: e.kind === "slime",
        opacity: e.kind === "slime" ? 0.86 : 1
      }),
      e.isBoss ? 16758924 : 10404070,
      e.isBoss ? 0.44 : 0.32
    ),
    accent: Me(
      new r.MeshStandardMaterial({
        color: new r.Color(e.accentColor),
        emissive: e.kind === "mire_sovereign" || e.kind === "fetid_rat" ? new r.Color(e.accentColor) : new r.Color(0),
        emissiveIntensity: e.kind === "mire_sovereign" ? 0.9 : 0.35,
        roughness: 0.5
      }),
      11850480,
      0.24
    )
  }, n.main.userData.shared = !0, n.accent.userData.shared = !0, Xt.set(t, n)), n;
}
const ae = /* @__PURE__ */ new Map(), Zo = /* @__PURE__ */ new Set(["mimic"]), Va = (e) => ae.has(bt(e)) || Zo.has(e.kind), ja = (e) => void In(e), Jo = 24;
function In(e) {
  const t = bt(e);
  let n = ae.get(t);
  if (!n) {
    const { main: o, accent: a } = Ko(e);
    if (n = ea(e, o, a), Object.keys(n.body.userData).length > 0) return n;
    n.body.traverse((s) => {
      const i = s.geometry;
      i && (i.userData.shared = !0);
    });
  }
  if (ae.delete(t), ae.set(t, n), ae.size > Jo) {
    const o = ae.keys().next().value;
    ae.get(o).body.traverse((a) => {
      const s = a.geometry;
      s && (s.userData.shared = !1, s.dispose());
    }), ae.delete(o);
  }
  return Qo(n);
}
function Qo({ body: e, rig: t, top: n }) {
  const o = new r.Group();
  o.rotation.order = e.rotation.order;
  const a = t.copy();
  a.used && o.add(a.bones[0]);
  for (const s of e.children) {
    if (s.isBone) continue;
    const i = s;
    if (!i.isSkinnedMesh) {
      o.add(s.clone());
      continue;
    }
    const c = a.wear(i.geometry, i.material);
    c.castShadow = s.castShadow, c.receiveShadow = s.receiveShadow, c.userData.mergedParts = s.userData.mergedParts, o.add(c);
  }
  return { body: o, rig: a, top: n };
}
function ea(e, t, n) {
  const o = new r.Group();
  o.rotation.order = "YXZ";
  const a = new St();
  if (!ho({ body: o, main: t, accent: n, enemy: e, rig: a })) if (e.kind === "rat" || e.kind === "albino_rat" || e.kind === "fetid_rat") {
    const i = _(`rat_dark_${e.kind}`, () => new r.MeshStandardMaterial({
      color: new r.Color(e.color).multiplyScalar(0.76),
      roughness: 0.88
    })), c = _("beast_tooth", () => new r.MeshStandardMaterial({ color: 16315363, roughness: 0.35 })), l = _("rat_eye", () => new r.MeshStandardMaterial({
      color: 15680580,
      emissive: 14427686,
      emissiveIntensity: 0.9,
      roughness: 0.2
    })), h = new r.Mesh(new p(0.18, 10, 8), t);
    h.scale.set(1.08, 1.04, 1.15), h.position.set(0, 0.204, -0.09);
    const w = new r.Mesh(new p(0.15, 10, 8), t);
    w.scale.set(0.88, 0.78, 1.05), w.position.set(0, 0.16, 0.1);
    const f = new r.Mesh(new r.CapsuleGeometry(0.06, 0.18, 4, 8), i);
    f.rotation.x = Math.PI / 2 - 0.12, f.position.set(0, 0.327, -0.047);
    const u = new r.Mesh(new p(0.115, 10, 8), t);
    u.scale.set(0.88, 0.74, 1.24), u.position.set(0, 0.2, 0.26);
    const M = new r.Mesh(new k(0.083, 0.2, 6), t);
    M.rotation.x = Math.PI / 2 + 0.08, M.position.set(0, 0.19, 0.4);
    const m = new r.Mesh(new p(0.026, 6, 6), n);
    m.position.set(0, 0.185, 0.485);
    const y = new r.Mesh(new k(0.013, 0.045, 4), c);
    y.rotation.x = Math.PI, y.position.set(-0.018, 0.14, 0.42);
    const v = y.clone();
    v.position.x = 0.018;
    const S = new r.Mesh(new I(0.068, 0.056, 0.022, 8), n);
    S.rotation.set(Math.PI / 2 - 0.35, 0.15, 0.34), S.position.set(-0.095, 0.31, 0.22);
    const x = S.clone();
    x.position.x = 0.095, x.rotation.y = -0.15, x.rotation.z = -0.34;
    const C = new r.Mesh(new p(0.022, 6, 6), l);
    C.position.set(-0.058, 0.24, 0.33);
    const z = C.clone();
    z.position.x = 0.058;
    const A = new I(0.028, 0.022, 0.11, 6), T = new g(0.052, 0.024, 0.085);
    for (const L of [-1, 1]) {
      const V = new r.Mesh(A, i);
      V.position.set(L * 0.11, 0.08, 0.15), V.rotation.x = 0.2;
      const q = new r.Mesh(T, n);
      q.position.set(L * 0.11, 0.018, 0.18);
      const e0 = new r.Mesh(A, i);
      e0.position.set(L * 0.13, 0.09, -0.14), e0.rotation.x = -0.35;
      const Q = new r.Mesh(T, n);
      Q.position.set(L * 0.13, 0.018, -0.11), o.add(V, q, e0, Q), a.attach(L < 0 ? "legFL" : "legFR", [L * 0.11, 0.135, 0.14], [V, q]), a.attach(L < 0 ? "legBL" : "legBR", [L * 0.13, 0.145, -0.16], [e0, Q]);
    }
    const E = b(n, [0, 0.16, -0.255], [0.035, 0.095, -0.415], 0.029, 0.018, 6), W = b(n, [0.035, 0.095, -0.415], [0.135, 0.096, -0.54], 0.019, 0.012, 6), R = b(n, [0.135, 0.096, -0.54], [0.25, 0.145, -0.596], 0.013, 4e-3, 5);
    if (e.kind === "fetid_rat")
      for (const [L, V, q, e0] of [[-0.07, 0.29, -0.06, 0.045], [0.08, 0.27, 0.04, 0.038], [0, 0.3, -0.14, 0.04]]) {
        const Q = new r.Mesh(new p(e0, 7, 6), n);
        Q.position.set(L, V, q), o.add(Q);
      }
    const G = new r.Mesh(new k(0.05, 0.15, 6), i);
    G.rotation.x = Math.PI / 2 + 0.04, G.scale.set(1, 1, 0.55), G.position.set(0, 0.135, 0.36), o.add(h, w, f, u, M, m, y, v, S, x, C, z, G, E, W, R), a.attach("head", [0, 0.19, 0.17], [u, M, m, y, v, S, x, C, z]), a.attach("jaw", [0, 0.15, 0.28], [G], "head"), a.attach("tail", [0, 0.16, -0.255], [E, W, R]);
  } else if (e.kind === "gnoll") {
    const i = _("hound_dark", () => new r.MeshStandardMaterial({
      color: new r.Color(e.color).multiplyScalar(0.68),
      roughness: 0.85
    })), c = _("hound_collar", () => new r.MeshStandardMaterial({
      color: 4138519,
      roughness: 0.88
    })), l = _("hound_stud", () => new r.MeshStandardMaterial({
      color: 9741240,
      metalness: 0.72,
      roughness: 0.35
    })), h = _("beast_tooth", () => new r.MeshStandardMaterial({
      color: 16315363,
      roughness: 0.32
    })), w = _("hound_nose", () => new r.MeshStandardMaterial({
      color: 1841431,
      roughness: 0.45
    })), f = _("hound_eye", () => new r.MeshStandardMaterial({
      color: 16096779,
      emissive: 14251782,
      emissiveIntensity: 1.15,
      roughness: 0.18
    })), u = new r.Mesh(new p(0.175, 10, 8), t);
    u.scale.set(0.86, 0.96, 1.25), u.position.set(0, 0.39, 0.14);
    const M = new r.Mesh(new I(0.11, 0.135, 0.24, 8), t);
    M.rotation.x = Math.PI / 2 + 0.12, M.position.set(0, 0.36, -0.05);
    const m = new r.Mesh(new p(0.145, 10, 8), t);
    m.scale.set(0.88, 0.92, 1.18), m.position.set(0, 0.37, -0.2);
    for (let G = 0; G < 4; G++) {
      const L = new r.Mesh(new k(0.045 - G * 5e-3, 0.12 - G * 0.012, 5), i);
      L.position.set(0, 0.54 - G * 0.028, 0.24 - G * 0.12), L.rotation.x = -0.55 - G * 0.08, o.add(L);
    }
    const y = new r.Mesh(new I(0.095, 0.125, 0.22, 8), t);
    y.rotation.x = 0.58, y.position.set(0, 0.47, 0.29);
    const v = new r.Mesh(new P(0.11, 0.024, 6, 12), c);
    v.rotation.x = Math.PI / 2 - 0.58, v.position.set(0, 0.47, 0.29), o.add(v);
    const S = [y, v], x = [];
    a.attach("forelegs", [0, 0.38, 0.19], []);
    for (let G = 0; G < 5; G++) {
      const L = G / 5 * Math.PI * 2, V = new r.Mesh(new k(0.014, 0.032, 4), l);
      V.position.set(Math.cos(L) * 0.125, 0.47 + Math.sin(L) * 0.06, 0.29 + Math.sin(L) * 0.09), V.rotation.z = -L + Math.PI / 2, o.add(V), S.push(V);
    }
    const C = new r.Mesh(new p(0.12, 10, 8), t);
    C.scale.set(0.92, 0.88, 1.12), C.position.set(0, 0.55, 0.39);
    const z = new r.Mesh(new g(0.11, 0.085, 0.19), t);
    z.position.set(0, 0.525, 0.53), z.rotation.x = 0.08;
    const A = new r.Mesh(new g(0.088, 0.042, 0.16), i);
    A.position.set(0, 0.455, 0.515), A.rotation.x = 0.26;
    const T = new r.Mesh(new g(0.05, 0.04, 0.04), w);
    T.position.set(0, 0.54, 0.625);
    for (const G of [-1, 1]) {
      const L = new r.Mesh(new k(0.014, 0.052, 4), h);
      L.rotation.x = Math.PI, L.position.set(G * 0.036, 0.475, 0.585);
      const V = new r.Mesh(new k(0.011, 0.038, 4), h);
      V.position.set(G * 0.028, 0.472, 0.56), o.add(L, V), S.push(L), x.push(V);
    }
    for (const G of [-1, 1]) {
      const L = new r.Mesh(new k(0.048, 0.16, 5), i);
      L.position.set(G * 0.082, 0.66, 0.35), L.rotation.set(-0.35, 0, -G * 0.28);
      const V = new r.Mesh(new k(0.026, 0.1, 4), n);
      V.position.set(G * 0.082, 0.65, 0.37), V.rotation.set(-0.3, 0, -G * 0.28), o.add(L, V), S.push(L, V);
    }
    const E = new r.Mesh(new p(0.024, 6, 6), f);
    E.position.set(-0.062, 0.58, 0.47);
    const W = E.clone();
    W.position.x = 0.062;
    for (const G of [-1, 1]) {
      const L = [], V = o.children.length;
      L.push(...N(t, [G * 0.1, 0.38, 0.19], [G * 0.125, 0.21, 0.18], 0.062, 0.037)), L.push(b(i, [G * 0.125, 0.21, 0.18], [G * 0.125, 0.04, 0.235], 0.034, 0.025)), o.add(...N(t, [G * 0.095, 0.38, -0.2], [G * 0.135, 0.22, -0.16], 0.078, 0.042)), o.add(...N(i, [G * 0.135, 0.22, -0.16], [G * 0.135, 0.13, -0.28], 0.036, 0.027)), o.add(b(i, [G * 0.135, 0.13, -0.28], [G * 0.135, 0.03, -0.23], 0.027, 0.025));
      for (const q of [0.255, -0.205]) {
        const e0 = [d(new p(0.036, 10, 8), i, [G * 0.13, 0.024, q], void 0, [0.95, 0.65, 1.45])];
        for (let Q = -1; Q < 2; Q++) e0.push(d(new k(8e-3, 0.028, 4), w, [G * 0.13 + Q * 0.018, 0.016, q + 0.055], [Math.PI / 2, 0, 0]));
        q > 0 ? L.push(...e0) : o.add(...e0);
      }
      a.attach(G < 0 ? "legBL" : "legBR", [G * 0.095, 0.38, -0.2], o.children.slice(V)), a.attach(G < 0 ? "legFL" : "legFR", [G * 0.1, 0.38, 0.19], L, "forelegs"), o.add(...L);
    }
    const R = [[0, 0.41, -0.33], [0, 0.42, -0.45], [0, 0.49, -0.55], [0, 0.6, -0.59]];
    o.add(...N(t, R[0], R[1], 0.036, 0.031), ...N(i, R[1], R[2], 0.031, 0.026), b(i, R[2], R[3], 0.026, 4e-3)), o.add(u, M, m, y, C, z, A, T, E, W), S.push(C, z, T, E, W), a.attach("head", [0, 0.42, 0.22], S), a.attach("jaw", [0, 0.48, 0.44], [A, ...x], "head");
  } else {
    const i = new r.Mesh(new r.DodecahedronGeometry(0.3, 1), t);
    i.scale.set(1.1, 0.85, 1.1), i.position.set(0, 0.28, 0);
    const c = new r.Mesh(new r.OctahedronGeometry(0.14, 0), n);
    c.position.set(0, 0.32, 0.12), o.add(i, c);
  }
  const s = new r.Box3().setFromObject(o).max.y;
  return a.used && o.add(a.bones[0]), k0(o, [], a), Object.keys(o.userData).length === 0 && _t(r0(o), a.used ? (i, c) => a.skin(i, c) : void 0), { body: o, rig: a, top: s };
}
function $a(e) {
  const t = new r.Group(), n = ie(e.isBoss ? 1.55 : 0.85);
  t.add(n);
  const o = e.kind === "brimstone_warden" ? $o() : void 0;
  o && t.add(o);
  const { body: a, rig: s, top: i } = In(e);
  t.add(a), a.scale.setScalar(e.scale);
  const c = i * e.scale, l = e.isBoss ? 1.45 : Math.min(1.05, Math.max(0.55, (Number.isFinite(c) ? c : 1) + 0.18));
  t.userData.overheadY = l;
  const h = /* @__PURE__ */ new Set(["spark_automaton", "arcane_ward", "burning_fist", "evil_eye", "vaelor", "swarm", "bat", "shard_caller", "hollow"]);
  t.userData.gait = h.has(e.kind) ? "hover" : "waddle";
  const w = new r.Mesh(
    new r.PlaneGeometry(0.62, 0.08),
    new r.MeshBasicMaterial({ color: 1118486, side: r.DoubleSide })
  );
  w.position.set(0, l, 0);
  const f = new r.Mesh(
    new r.PlaneGeometry(0.58, 0.055),
    new r.MeshBasicMaterial({ color: Xo(e).color, side: r.DoubleSide })
  );
  if (f.position.set(0, 0, 4e-3), w.add(f), e.isBoss) {
    const W = new r.MeshBasicMaterial({ color: 16436245, side: r.DoubleSide }), R = new r.CircleGeometry(0.075, 4);
    for (const G of [-1, 1]) {
      const L = new r.Mesh(R, W);
      L.position.set(G * 0.345, 0, 6e-3), w.add(L);
    }
  }
  t.add(w);
  let u, M, m, y;
  if (e.isBoss) {
    const W = new r.Color(e.accentColor || "#f59e0b");
    M = new r.Mesh(
      new r.IcosahedronGeometry(0.62 * e.scale, 1),
      new r.MeshBasicMaterial({ color: W.clone().lerp(new r.Color(16777215), 0.35), wireframe: !0, transparent: !0, opacity: 0.55, depthWrite: !1 })
    ), M.position.y = 0.55 * e.scale, M.visible = !1, t.add(M), m = new r.Group();
    const R = new r.OctahedronGeometry(0.085, 0), G = new r.MeshBasicMaterial({ color: W });
    for (let V = 0; V < 4; V++) {
      const q = new r.Mesh(R, G), e0 = V % 2 * Math.PI + (V > 1 ? Math.PI / 2 : 0);
      q.position.set(Math.cos(e0) * 0.62 * e.scale, V > 1 ? 0.12 : 0, Math.sin(e0) * 0.62 * e.scale), q.scale.set(0.7, 1.7, 0.7), q.visible = !1, m.add(q);
    }
    m.position.y = 0.72 * e.scale, t.add(m), y = Ln(e.kind, W.getHex(), e.scale), t.add(y), u = new r.Mesh(
      new r.RingGeometry(2.15, 2.45, 32),
      new r.MeshBasicMaterial({
        color: 3800852,
        side: r.DoubleSide,
        transparent: !0,
        opacity: 0.7,
        depthWrite: !1
      })
    ), u.rotation.x = -Math.PI / 2, u.position.y = 0.06, u.visible = !1, t.add(u);
    const L = Ee("boss", new r.Color(e.accentColor || "#facc15"), 0.68, 0.6);
    L.rotation.x = -Math.PI / 2, L.position.y = 0.042, t.add(L);
  }
  let v;
  e.isElite && !e.isBoss && (v = Ee("elite", new r.Color(e.accentColor || "#facc15"), 0.48, 0.8), v.rotation.x = -Math.PI / 2, v.position.y = 0.05, t.add(v));
  const S = Ee("status", 16347926, 0.4, 0.78);
  S.rotation.x = -Math.PI / 2, S.position.y = 0.62, S.visible = !1, t.add(S);
  const x = new r.Sprite(
    new r.SpriteMaterial({ map: Eo(), transparent: !0, opacity: 0.88, depthTest: !1, toneMapped: !1 })
  );
  x.position.set(0.22, e.isBoss ? 1.5 : l, 0), x.scale.set(0.38, 0.38, 1), x.visible = e.aiState === "sleeping", t.add(x);
  const C = new r.Sprite(
    new r.SpriteMaterial({ map: Oo("alert"), transparent: !0, opacity: 0.95, depthTest: !1, toneMapped: !1 })
  );
  C.position.set(0, (e.isBoss ? 1.5 : l) + 0.56, 0), C.scale.set(0.42, 0.42, 1), C.visible = !1, t.add(C);
  const z = new r.Sprite(
    new r.SpriteMaterial({ transparent: !0, opacity: 0.95, depthTest: !1, toneMapped: !1 })
    // map set on first show
  );
  z.position.set(0, (e.isBoss ? 1.5 : l) + 0.24, 0), z.scale.set(0.36, 0.36, 1), z.visible = !1, z.renderOrder = 12, t.add(z);
  const A = Math.max(Number.isFinite(c) ? c + 0.09 : l - 0.04, l - 0.06), T = new r.Mesh(
    jo(),
    new r.MeshBasicMaterial({
      color: 16347926,
      transparent: !0,
      opacity: 0.56,
      side: r.DoubleSide,
      depthWrite: !1,
      blending: r.AdditiveBlending
    })
  );
  T.rotation.x = -Math.PI / 2, T.position.set(0, A, 0), T.renderOrder = 11, T.visible = !1, t.add(T);
  const E = Ee("ally", vn, 0.52, 0.95);
  return E.rotation.x = -Math.PI / 2, E.position.y = 0.052, E.visible = !!e.isAlly, t.add(E), r0(t), {
    root: t,
    body: a,
    shadow: n,
    wardenAura: o,
    stageWard: M,
    stageShards: m,
    aspect: y,
    hpBarBg: w,
    hpBarFill: f,
    telegraphRing: u,
    eliteRing: v,
    allyRing: E,
    statusRing: S,
    sleepSprite: x,
    alertSprite: C,
    intentSprite: z,
    alertTimer: 0,
    alertKind: null,
    windupKind: "none",
    windupOrb: T,
    joints: s.used ? s.joints : void 0,
    hitFlash: 0,
    lunge: { dx: 0, dz: 0, t: 0 },
    baseScale: e.scale,
    kind: e.kind
  };
}
const yt = /* @__PURE__ */ new Set(["helm_diver", "hat_watchman", "circlet_rodwright", "artifact_plumb_bob", "artifact_still_head", "artifact_coilspring"]);
function Na(e, t) {
  const n = new r.Group(), o = new r.Color(t), a = e.templateId.startsWith("artifact_") || e.templateId === "amulet_of_yendor", s = a || e.level > 0 || e.category === "key", i = new r.MeshStandardMaterial({
    color: o,
    emissive: o,
    emissiveIntensity: a ? 0.45 : s ? 0.16 : 0.06,
    roughness: e.category === "potion" ? 0.22 : 0.42,
    metalness: e.category === "weapon" || e.category === "gold" || e.category === "key" || e.category === "armor" || yt.has(e.templateId) ? 0.65 : 0.12
  });
  if (e.templateId === "amulet_of_yendor") {
    const h = new r.Mesh(new r.OctahedronGeometry(0.22, 0), new r.MeshStandardMaterial({
      color: 16436245,
      emissive: 16096779,
      emissiveIntensity: 1,
      metalness: 0.82,
      roughness: 0.15
    }));
    h.position.y = 0.34;
    const w = new r.Mesh(new P(0.26, 0.03, 8, 18), i);
    return w.position.y = 0.34, n.add(h, w), n;
  }
  const c = Jn(e.templateId, e.category, i) ?? Kn(e.templateId, i) ?? Xn(e.templateId, i) ?? Yn(e.templateId, i) ?? (a ? Un(e.templateId, i) : null);
  if (c)
    n.add(c);
  else if (e.category === "potion") {
    const h = _("potion_glass", () => new r.MeshStandardMaterial({ color: 12901857, roughness: 0.29, metalness: 0.08 })), w = _("potion_cork", () => new r.MeshStandardMaterial({ color: 9132587, roughness: 0.92 })), f = d(j([[0, 0.034], [0.098, 0.034], [0.129, 0.074], [0.136, 0.146], [0.118, 0.205], [0.082, 0.24], [0.05, 0.258]], 16, Math.PI), i), u = d(j([[0.05, 0.258], [0.044, 0.302], [0.054, 0.309], [0.054, 0.327], [0.032, 0.33]], 16, Math.PI), h), M = d(new I(0.036, 0.031, 0.056, 6), w, [0, 0.349, 0]);
    n.add(f, u, M);
  } else if (e.category === "scroll") {
    const h = _("scroll_parchment", () => new r.MeshStandardMaterial({ color: 15390904, roughness: 0.9 })), w = _("item_leather", () => new r.MeshStandardMaterial({ color: 4861467, roughness: 0.9 })), f = new r.Mesh(new I(0.062, 0.062, 0.3, 10), h);
    f.rotation.z = Math.PI / 2, f.position.y = 0.12;
    const u = new r.Mesh(new I(0.025, 0.025, 0.36, 6), w);
    u.rotation.z = Math.PI / 2, u.position.y = 0.12;
    const M = new r.Mesh(new I(0.069, 0.069, 0.05, 10), i);
    M.rotation.z = Math.PI / 2, M.position.y = 0.12;
    const m = new r.Mesh(new I(0.032, 0.034, 0.016, 8), i);
    m.rotation.x = Math.PI / 2, m.position.set(0, 0.135, 0.066), n.add(f, u, M, m);
  } else if (e.category === "ring") {
    const h = _("ring_band", () => new r.MeshStandardMaterial({ color: 13938487, roughness: 0.28, metalness: 0.85 })), w = new r.Mesh(new P(0.1, 0.024, 8, 16), h);
    w.rotation.x = Math.PI / 3, w.position.y = 0.15;
    const f = new r.Mesh(new I(0.048, 0.038, 0.032, 6), h);
    f.position.set(0, 0.21, 0.045);
    const u = new r.Mesh(new r.OctahedronGeometry(0.052, 0), i);
    u.position.set(0, 0.235, 0.05), n.add(w, f, u);
  } else if (e.category === "gold")
    for (const [h, w, f, u] of [
      [-0.05, 0.04, 0.03, 0.085],
      [0.06, 0.04, -0.04, 0.082],
      [0.01, 0.075, 0, 0.078],
      [-0.02, 0.11, -0.01, 0.072],
      [0.08, 0.04, 0.06, 0.07]
    ]) {
      const M = new r.Mesh(new I(u, u, 0.032, 10), i);
      M.position.set(h, w, f), n.add(M);
    }
  else if (e.category === "key") {
    const h = new r.Mesh(new P(0.082, 0.024, 6, 12), i);
    h.position.set(-0.09, 0.17, 0);
    const w = new r.Mesh(new I(0.032, 0.032, 0.035, 6), i);
    w.rotation.z = Math.PI / 2, w.position.set(-0.01, 0.17, 0);
    const f = new r.Mesh(new I(0.018, 0.018, 0.24, 6), i);
    f.rotation.z = Math.PI / 2, f.position.set(0.07, 0.17, 0);
    const u = new r.Mesh(new g(0.028, 0.062, 0.024), i);
    u.position.set(0.14, 0.132, 0);
    const M = new r.Mesh(new g(0.028, 0.044, 0.024), i);
    M.position.set(0.09, 0.14, 0), n.add(h, w, f, u, M);
  } else if (e.category === "weapon") {
    const h = Oe({
      templateId: e.templateId,
      level: e.level,
      isArtifact: a,
      tintHex: o.getHex(),
      scale: 0.72
    });
    h.rotation.z = 0.58, h.position.y = 0.16, n.add(h);
  } else if (e.category === "armor")
    n.add(Nn(e.tier ?? 1, i));
  else if (e.category === "fuel") {
    const h = _("fuel_clay", () => new r.MeshStandardMaterial({ color: 8145450, roughness: 0.85 })), w = _("fuel_oil", () => new r.MeshStandardMaterial({ color: 16096779, emissive: 11817737, emissiveIntensity: 0.6, roughness: 0.4 })), f = new r.Mesh(new p(0.11, 10, 8), h);
    f.scale.set(1, 0.9, 1), f.position.y = 0.1;
    const u = new r.Mesh(new I(0.035, 0.05, 0.08, 8), h);
    u.position.y = 0.21;
    const M = new r.Mesh(new I(0.03, 0.03, 0.02, 8), w);
    M.position.y = 0.255, n.add(f, u, M);
  } else if (e.category === "food") {
    const h = _("food_twine", () => new r.MeshStandardMaterial({ color: 14075809, roughness: 0.92 })), w = new r.Mesh(new p(0.125, 8, 6), i);
    w.scale.set(1.28, 0.68, 0.88), w.position.y = 0.1;
    const f = new r.Mesh(new P(0.095, 0.014, 5, 10), h);
    f.rotation.y = Math.PI / 2, f.position.y = 0.1, n.add(w, f);
  } else if (e.category === "wand") {
    const h = _("item_leather", () => new r.MeshStandardMaterial({ color: 4861467, roughness: 0.9 })), w = new r.Mesh(new I(0.018, 0.028, 0.34, 6), h);
    w.rotation.z = 0.65, w.position.y = 0.17;
    const f = new r.Mesh(new P(0.026, 8e-3, 5, 8), _("item_bronze", () => new r.MeshStandardMaterial({ color: 11830844, roughness: 0.38, metalness: 0.72 })));
    f.position.set(-0.08, 0.24, 0), f.rotation.z = 0.65;
    const u = new r.Mesh(new r.OctahedronGeometry(0.054, 0), i);
    u.position.set(-0.11, 0.27, 0), n.add(w, f, u);
  } else {
    const h = new r.Mesh(new r.DodecahedronGeometry(0.13, 0), i);
    h.scale.set(1.1, 0.75, 0.9), h.position.y = 0.12, n.add(h);
  }
  const l = a ? 16436245 : e.level > 0 ? 16096779 : e.category === "key" ? 16638023 : null;
  if (l !== null) {
    const h = new r.Mesh(
      new r.RingGeometry(0.18, 0.215, 20),
      new r.MeshBasicMaterial({
        color: l,
        side: r.DoubleSide,
        transparent: !0,
        opacity: a ? 0.62 : 0.32,
        depthWrite: !1
      })
    );
    h.rotation.x = -Math.PI / 2, h.position.y = 0.025, h.userData.isAura = !0, n.add(h);
  }
  if (a) {
    const h = new r.Mesh(
      new I(0.05, 0.14, 1.65, 8, 1, !0),
      new r.MeshBasicMaterial({
        color: Gt(e.templateId)?.color ?? 16707722,
        transparent: !0,
        opacity: Gt(e.templateId) ? 0.14 : 0.22,
        side: r.DoubleSide,
        depthWrite: !1
      })
    );
    h.position.y = 0.85, h.userData.isAura = !0, n.add(h);
  }
  return n;
}
let De = null;
function Pn() {
  if (De) return De;
  const e = document.createElement("canvas");
  e.width = 64, e.height = 64;
  const t = e.getContext("2d"), n = t.createRadialGradient(32, 32, 4, 32, 32, 30);
  return n.addColorStop(0, "rgba(132, 238, 72, 0.72)"), n.addColorStop(0.45, "rgba(74, 200, 62, 0.42)"), n.addColorStop(0.78, "rgba(34, 130, 48, 0.14)"), n.addColorStop(1, "rgba(20, 80, 30, 0)"), t.fillStyle = n, t.fillRect(0, 0, 64, 64), De = new r.CanvasTexture(e), De.needsUpdate = !0, De;
}
function Ua(e = 0, t = 3, n = !1) {
  const o = new r.Group(), a = Pn();
  for (let s = 0; s < 3; s++) {
    const i = e * 1.37 + s * 2.1, c = Math.sin(i) * 0.34, l = Math.cos(i * 1.3) * 0.34, h = 0.32 + s * 0.14 + Math.sin(i * 0.7) * 0.06, w = 1.05 + s % 2 * 0.28 + Math.abs(Math.cos(i)) * 0.18, f = new r.SpriteMaterial({
      map: a,
      color: n ? 16743034 : 16777215,
      transparent: !0,
      opacity: Math.min(0.62, 0.12 + t * 0.075),
      depthWrite: !1
    }), u = new r.Sprite(f);
    u.position.set(c, h, l), u.scale.set(w, w, 1), u.userData.puffBaseY = h, u.userData.puffBaseScale = w, u.userData.puffPhase = e + s * 1.9, o.add(u);
  }
  return o.userData.poisonSwirl = e, o;
}
function qa(e = 0, t = 3) {
  const n = new r.Group(), o = Pn();
  for (let a = 0; a < 3; a++) {
    const s = e * 1.61 + a * 2.1, i = Math.sin(s) * 0.32, c = Math.cos(s * 1.2) * 0.32, l = 0.42 + a * 0.18 + Math.sin(s * 0.8) * 0.06, h = 1.15 + a % 2 * 0.25 + Math.abs(Math.cos(s)) * 0.15, w = new r.SpriteMaterial({
      map: o,
      color: 14870768,
      transparent: !0,
      opacity: Math.min(0.58, 0.2 + t * 0.12),
      depthWrite: !1
    }), f = new r.Sprite(w);
    f.position.set(i, l, c), f.scale.set(h, h, 1), f.userData.puffBaseY = l, f.userData.puffBaseScale = h, f.userData.puffPhase = e + a * 1.7, n.add(f);
  }
  return n.userData.poisonSwirl = e, n;
}
const Kt = /* @__PURE__ */ new Map();
let qe = null;
function Ya(e = 0, t = !1) {
  if (!qe) {
    const s = new r.BoxGeometry(1, 0.05, 1), i = [];
    for (let l = 0; l < 4; l++) {
      let h = 0, w = 0;
      const f = l * 1.57 + 0.4;
      for (let u = 1; u <= 3; u++) {
        const M = f + (u % 2 ? 0.35 : -0.35), m = h + Math.cos(M) * 0.16, y = w + Math.sin(M) * 0.16, v = -Math.sin(M) * 0.012, S = Math.cos(M) * 0.012;
        i.push(h - v, 0, w - S, m + v, 0, y + S, h + v, 0, w + S, h - v, 0, w - S, m - v, 0, y - S, m + v, 0, y + S), h = m, w = y;
      }
    }
    const c = new r.BufferGeometry();
    c.setAttribute("position", new r.Float32BufferAttribute(i, 3)), c.computeVertexNormals(), s.userData.shared = c.userData.shared = !0, qe = { slab: s, cracks: c };
  }
  const n = (s, i) => {
    let c = Kt.get(s);
    return c || (c = i(), c.userData.shared = !0, Kt.set(s, c)), c;
  }, o = new r.Group(), a = new r.Mesh(qe.slab, n("slab", () => new r.MeshStandardMaterial({
    color: 9421800,
    emissive: 1787232,
    emissiveIntensity: 0.4,
    roughness: 0.18,
    metalness: 0.05,
    transparent: !0,
    opacity: 0.78
  })));
  if (a.position.y = -0.02, a.receiveShadow = !0, o.add(a), t) {
    const s = new r.Mesh(qe.cracks, n("cracks", () => new r.MeshBasicMaterial({ color: 16317951, transparent: !0, opacity: 0.85, side: r.DoubleSide, depthWrite: !1 })));
    s.position.y = 0.012, s.rotation.y = e % 7 * 0.9, o.add(s);
  }
  return o;
}
function Xa(e = 0, t = 10) {
  const n = new r.Group(), o = new r.MeshStandardMaterial({
    color: 1841431,
    emissive: 2696484,
    emissiveIntensity: 0.22,
    roughness: 0.1,
    metalness: 0.45,
    transparent: !0,
    opacity: Math.min(0.86, 0.42 + t * 0.05),
    depthWrite: !1
  }), a = 0.36 + Math.abs(Math.sin(e * 1.37)) * 0.08, s = new r.CircleGeometry(a, 12);
  s.rotateX(-Math.PI / 2);
  const i = new r.Mesh(s, o);
  i.position.y = 0.024, n.add(i);
  for (let c = 0; c < 2; c++) {
    const l = e * 2.3 + c * 2.5, h = 0.14 + c * 0.04, w = new r.CircleGeometry(h, 9);
    w.rotateX(-Math.PI / 2);
    const f = new r.Mesh(w, o);
    f.position.set(Math.cos(l) * 0.24, 0.025 + c * 1e-3, Math.sin(l) * 0.24), n.add(f);
  }
  return n;
}
function Ka(e = 0, t = 8) {
  const n = new r.Group(), o = new r.Mesh(
    new r.CylinderGeometry(0.035, 0.045, 0.34, 6),
    new r.MeshStandardMaterial({ color: 6044193, roughness: 0.9 })
  );
  o.rotation.z = 0.65, o.rotation.y = e * 1.1, o.position.y = 0.07, n.add(o);
  const a = new r.Mesh(
    new r.SphereGeometry(0.09, 8, 6),
    new r.MeshBasicMaterial({ color: t <= 2 ? 16347926 : 16707722 })
  );
  return a.position.set(0.08, 0.14, 0), n.add(a), n;
}
function Za(e = !1) {
  const t = new r.Group(), n = (a, s, i) => {
    const c = new r.Mesh(a, s);
    return c.position.y = i, t.add(c), c;
  }, o = e ? 0.1 : 0.22;
  return n(new r.CylinderGeometry(0.13, 0.1, 0.03, 18), new r.MeshStandardMaterial({ color: 9080726, roughness: 0.45, metalness: 0.7 }), 0.02), n(new r.CylinderGeometry(0.055, 0.068, o, 14), new r.MeshStandardMaterial({ color: 15984324, roughness: 0.6, emissive: 7031324, emissiveIntensity: 0.35 }), 0.03 + o / 2), n(new r.ConeGeometry(0.026, 0.1, 10), new r.MeshBasicMaterial({ color: 16767370 }), o + 0.1), t;
}
function Ja(e) {
  const t = new r.Group(), n = new r.MeshBasicMaterial({ color: 12104959, transparent: !0, opacity: 0.75, depthWrite: !1, side: r.DoubleSide, fog: !1 }), o = (a, s = 0, i = 0, c = 0) => {
    const l = new r.Mesh(a, n);
    l.rotation.set(-Math.PI / 2, 0, c), l.position.set(s, 0, i), t.add(l);
  };
  if (o(new r.RingGeometry(0.36, 0.385, 40)), e === "way") for (let a = 0; a < 4; a++) o(new r.CircleGeometry(0.1, 3), Math.cos(a * Math.PI / 2) * 0.2, Math.sin(a * Math.PI / 2) * 0.2, -a * Math.PI / 2);
  else e === "cache" ? o(new r.RingGeometry(0.16, 0.2, 4), 0, 0, Math.PI / 4) : o(new r.RingGeometry(0.17, 0.24, 24, 1, 0.5, Math.PI * 1.25));
  return t;
}
let $0 = null;
function Qa() {
  if ($0) return $0;
  const e = 128, t = new Uint8Array(e * e * 4);
  for (let n = 0; n < e; n++) for (let o = 0; o < e; o++) {
    const a = (o / e - 0.5) * 2, s = n / e, i = Math.hypot(a / 0.2, (s - 0.83) / 0.1), c = s < 0.72 ? 0.2 + 0.16 * Math.sin(Math.min(1, s / 0.72) * Math.PI * 0.85) : 0.1, l = Math.max(Math.abs(a) / c, s > 0.72 ? 1 + (s - 0.72) * 14 : 0), h = Math.min(i, l), w = Math.max(0, Math.min(1, (1.35 - h) / 0.6)) * Math.min(1, s / 0.22);
    t.set([7, 6, 13, Math.round(255 * w)], (n * e + o) * 4);
  }
  return $0 = new r.DataTexture(t, e, e, r.RGBAFormat), $0.colorSpace = r.SRGBColorSpace, $0.magFilter = $0.minFilter = r.LinearFilter, $0.userData.shared = !0, $0.needsUpdate = !0, $0;
}
const Zt = {
  sewers: { riser: 4937310, tread: 7108480, worn: 8884890, frame: 4147793, trim: 5079642, trimMetal: 0, rough: 0.8 },
  prison: { riser: 5133920, tread: 7173762, worn: 9147552, frame: 3949388, trim: 5923440, trimMetal: 0.55, rough: 0.86 },
  caves: { riser: 5064278, tread: 6972022, worn: 8748178, frame: 4011845, trim: 8150960, trimMetal: 0.1, rough: 0.9 },
  metropolis: { riser: 8022613, tread: 10259056, worn: 12035466, frame: 6115650, trim: 13214282, trimMetal: 0.6, rough: 0.7 },
  halls: { riser: 4862006, tread: 6768205, worn: 8413290, frame: 3810602, trim: 14208440, trimMetal: 0, rough: 0.88 }
};
function es(e) {
  e.traverse((t) => {
    const n = t.material;
    if (!n || !n.emissive || n.emissiveIntensity <= 0 || n.emissive.getHex() === 0) return;
    const o = n.clone();
    o.userData.shared = !1, o.emissive = new r.Color(14427686), o.color = new r.Color(8330525), n.userData.shared || n.dispose(), t.material = o;
  });
}
const Sn = { inner: 0.44, steps: 6, run: 0.88 / 6, drop: 0.075, pit: -0.72 };
function ts(e) {
  const { inner: t, run: n, drop: o, steps: a } = Sn;
  return e >= t ? 0 : -(Math.min(a - 1, Math.max(0, Math.floor((t - e) / n))) + 1) * o;
}
function ns(e, t = "sewers") {
  return gn(`stairs:${t}:${e}`, () => ta(e, t));
}
function ta(e, t) {
  const n = Zt[t] ?? Zt.sewers, o = new r.Group(), a = `stairs:${t}`, s = (R, G, L, V = 0) => _(`${a}:${R}`, () => new r.MeshStandardMaterial({ color: G, roughness: L, metalness: V })), i = s("riser", n.riser, n.rough), c = s("tread", n.tread, n.rough - 0.04), l = s("worn", n.worn, n.rough - 0.16), h = s("frame", n.frame, n.rough + 0.04), w = s("trim", n.trim, 0.5, n.trimMetal), f = _(`stairs:glow:${e}`, () => new r.MeshStandardMaterial({
    color: e ? 3718648 : 16498468,
    emissive: e ? 165063 : 11817737,
    emissiveIntensity: 0.65,
    roughness: 0.4
  }));
  f.userData.unpainted = !0;
  const u = (R, G, L, V, q, e0 = !1) => {
    const Q = new r.Mesh(R, G);
    return Q.position.set(L, V, q), Q.castShadow = e0, Q.receiveShadow = !0, o.add(Q), Q;
  };
  if (e) {
    const { inner: R, run: G, drop: L, steps: V, pit: q } = Sn, e0 = 0.5, Q = e0 - R, y0 = R * 2;
    for (const a0 of [-1, 1]) u(new g(Q, -q, 1), h, a0 * (e0 - Q / 2), q / 2, 0);
    for (const a0 of [-1, 1]) u(new g(y0, -q, Q), h, 0, q / 2, a0 * (e0 - Q / 2));
    for (let a0 = 0; a0 < V; a0++) {
      const w0 = -(a0 + 1) * L, Y0 = R - G * (a0 + 0.5);
      u(new g(y0, w0 - q, G), i, 0, (w0 + q) / 2, Y0), u(new g(y0 * 0.56, 0.02, G + 6e-3), l, 0, w0 - 8e-3, Y0 + 3e-3);
      for (const Qe of [-1, 1]) u(new g(y0 * 0.22, 0.024, G + 6e-3), c, Qe * y0 * 0.39, w0 - 0.01, Y0 + 3e-3);
      const Te = u(new I(0.012, 0.012, y0 * 0.98, 8), c, 0, w0 - 0.012, Y0 + G / 2);
      Te.rotation.z = Math.PI / 2;
    }
    const me = -V * L, q0 = u(new g(y0 - 0.04, me - q, 0.01), _("stairs:shaft", () => new r.MeshBasicMaterial({ color: 197638 })), 0, (me + q) / 2, -R + 6e-3);
    q0.receiveShadow = !1;
    for (const a0 of [-1, 1]) u(new g(Q + 0.01, 0.012, 1), w, a0 * (e0 - Q / 2), 6e-3, 0);
    for (const a0 of [-1, 1]) u(new g(y0, 0.012, Q + 0.01), w, 0, 6e-3, a0 * (e0 - Q / 2));
    if (u(new g(y0 - 0.06, 0.03, 0.012), f, 0, -0.05, -R + 8e-3), t === "sewers" || t === "caves") {
      const a0 = s("moss", t === "sewers" ? 4156230 : 5982835, 0.95);
      for (const w0 of [-1, 1])
        u(new p(0.05, 10, 6), a0, w0 * (R - 0.03), -2 * L + 8e-3, R - G * 1.5).scale.set(1.2, 0.4, 1.4);
    } else if (t === "halls") {
      const a0 = s("runner", 8330525, 0.95);
      for (let w0 = 0; w0 < V; w0++) u(new g(y0 * 0.4, 6e-3, G - 0.012), a0, 0, -(w0 + 1) * L + 5e-3, R - G * (w0 + 0.5));
    } else if (t === "prison")
      for (const a0 of [-1, 1]) u(new I(0.018, 0.022, 0.1, 6), w, a0 * (e0 - Q / 2), 0.05, -0.47, !0);
    return k0(o), o;
  }
  const M = 5, m = 0.13, y = 0.62, v = (R) => e ? 0.24 - R * 0.045 : 0.07 + R * 0.065, S = (R) => e ? 0.2 - R * m : 0.3 - R * m;
  for (let R = 0; R < M; R++) {
    const G = v(R), L = S(R), V = Math.sin(R * 2.7 + (e ? 1 : 0)) * 6e-3;
    u(new g(y, Math.max(0.02, G - 0.025), m), i, 0, (G - 0.025) / 2, L), u(new g(y * 0.56, 0.024, m + 0.012), l, V, G - 0.014, L + 6e-3);
    for (const e0 of [-1, 1]) u(new g(y * 0.22, 0.03, m + 0.012), c, e0 * y * 0.39, G - 0.011, L + 6e-3);
    const q = u(new I(0.014, 0.014, y * 0.98, 8), c, 0, G - 0.016, L + m / 2 + 8e-3);
    q.rotation.z = Math.PI / 2;
  }
  const x = S(0), C = S(M - 1), z = v(0), A = v(M - 1), T = Math.hypot(x - C, z - A) + m, E = Math.atan2(A - z, x - C);
  for (const R of [-1, 1]) {
    const G = R * (y / 2 + 0.05), L = u(new g(0.09, 0.12, T), h, G, (z + A) / 2 + 0.02, (x + C) / 2, !0);
    L.rotation.x = E;
    const V = u(new g(0.1, 0.02, T), c, G, (z + A) / 2 + 0.085, (x + C) / 2);
    V.rotation.x = E;
    const q = Math.min(z, A);
    u(new g(0.1, q + 0.04, 0.1), h, G, (q + 0.04) / 2, e ? C - 0.04 : x + 0.04);
  }
  const W = v(M - 1) + 0.065;
  u(new g(y + 0.2, W, 0.2), i, 0, W / 2, -0.36, !0), u(new g(y + 0.22, 0.02, 0.21), w, 0, W + 8e-3, -0.36);
  for (const R of [-1, 1])
    u(new g(0.12, 0.62, 0.14), h, R * 0.4, W + 0.31, -0.4, !0), u(new g(0.15, 0.04, 0.16), w, R * 0.4, W + 0.62, -0.4);
  if (u(new g(0.94, 0.12, 0.17), h, 0, W + 0.69, -0.4, !0), u(new g(0.5, 0.035, 0.05), f, 0, W + 0.69, -0.31), t === "sewers" || t === "caves") {
    const R = s("moss", t === "sewers" ? 4156230 : 5982835, 0.95);
    for (const G of [-1, 1])
      u(new p(0.06, 10, 6), R, G * (y / 2 + 0.07), 0.02, e ? 0.3 : 0.36).scale.set(1.4, 0.45, 1.1);
  } else if (t === "halls") {
    const R = u(new g(y * 0.4, 6e-3, T), s("runner", 8330525, 0.95), 0, (z + A) / 2 + 6e-3, (x + C) / 2);
    R.rotation.x = E;
  } else if (t === "prison")
    for (const R of [-1, 1]) u(new I(0.018, 0.022, 0.3, 6), w, R * (y / 2 + 0.05), 0.33, e ? 0.4 : 0.33, !0);
  return k0(o), o;
}
function os(e, t = !1) {
  const n = new r.Group();
  n.add(ie(1));
  const o = e && t, { root: a, lid: s } = dn({ mouth: o });
  return s.rotation.x = o ? rn : e ? Xe : 0, n.add(a), n.userData.chestLid = s, r0(n);
}
const na = { color: 2282478, emissive: 561586 };
function as() {
  const e = new r.Group();
  e.add(ie(1));
  const t = o0("prop_cast_iron", "metal", 2764600, { metalness: 0.62, roughness: 0.56 }), n = o0("prop_rim_iron", "metal", 4674921, { metalness: 0.72, roughness: 0.42 }), o = new r.MeshStandardMaterial({
    ...na,
    emissiveIntensity: 0.78,
    roughness: 0.18
  }), a = new r.Mesh(new p(0.32, 12, 10), t);
  a.scale.set(1, 0.82, 1), a.position.y = 0.27, a.castShadow = !0;
  const s = new r.Mesh(new I(0.27, 0.24, 0.12, 12), t);
  s.position.y = 0.45;
  const i = new r.Mesh(new P(0.275, 0.032, 7, 14), n);
  i.rotation.x = Math.PI / 2, i.position.y = 0.5;
  for (let f = 0; f < 3; f++) {
    const u = f / 3 * Math.PI * 2, M = new r.Mesh(new I(0.045, 0.03, 0.12, 6), t);
    M.position.set(Math.cos(u) * 0.2, 0.06, Math.sin(u) * 0.2), e.add(M);
  }
  for (const f of [-1, 1]) {
    const u = new r.Mesh(new P(0.065, 0.016, 6, 10), n);
    u.position.set(f * 0.33, 0.34, 0), u.rotation.y = Math.PI / 2, e.add(u);
  }
  const c = new r.Mesh(new r.CircleGeometry(0.245, 12), o);
  c.rotation.x = -Math.PI / 2, c.position.y = 0.485;
  const l = new r.Mesh(new p(0.045, 6, 6), o);
  l.position.set(0.08, 0.5, 0.04);
  const h = new r.Mesh(new p(0.03, 6, 6), o);
  h.position.set(-0.09, 0.495, -0.05);
  const w = new r.Group();
  return w.name = "potLiquid", w.add(c, l, h), e.add(a, s, i, w), r0(e);
}
function ss() {
  const e = new r.Group(), t = _("prop_wood_mid", () => new r.MeshStandardMaterial({ color: 8145444, roughness: 0.88 })), n = _("prop_wood_dark", () => new r.MeshStandardMaterial({ color: 5123349, roughness: 0.92 })), o = _("prop_rim_iron", () => new r.MeshStandardMaterial({ color: 4674921, metalness: 0.68, roughness: 0.4 }));
  for (const s of [-0.36, 0.36]) {
    const i = new r.Mesh(new g(0.11, 0.92, 0.11), n);
    i.position.set(s, 0.46, -0.04), e.add(i);
  }
  for (let s = 0; s < 3; s++) {
    const i = new r.Mesh(new g(0.92, 0.19, 0.1), s % 2 === 0 ? t : n);
    i.position.set(0, 0.18 + s * 0.27, 0.04 + (s - 1) * 0.02), i.rotation.z = (s - 1) * 0.07, i.castShadow = !0, e.add(i);
  }
  const a = new r.Mesh(new g(0.12, 0.94, 0.12), n);
  a.rotation.z = 0.54, a.position.set(0, 0.47, 0.09);
  for (const [s, i] of [[-0.24, 0.22], [0, 0.47], [0.24, 0.72]]) {
    const c = new r.Mesh(new I(0.028, 0.028, 0.05, 6), o);
    c.rotation.x = Math.PI / 2, c.position.set(s, i, 0.14), e.add(c);
  }
  return e.add(a), r0(e);
}
function rs() {
  const e = new r.Group(), t = o0("prop_wood_oak", "wood", 6044193, { roughness: 0.85 }), n = o0("prop_wood_trim_dark", "wood", 4335124, { roughness: 0.9 }), o = new r.Mesh(new g(0.84, 1.08, 0.08), n);
  o.position.set(0, 0.54, -0.16);
  const a = new r.Mesh(new g(0.92, 0.09, 0.44), n);
  a.position.set(0, 1.08, 0);
  const s = new r.Mesh(new g(0.9, 0.1, 0.42), n);
  s.position.set(0, 0.05, 0), e.add(o, a, s);
  for (const c of [-0.41, 0.41]) {
    const l = new r.Mesh(new g(0.07, 1.04, 0.38), t);
    l.position.set(c, 0.54, 0), l.castShadow = !0, e.add(l);
  }
  for (const c of [0.36, 0.72]) {
    const l = new r.Mesh(new g(0.78, 0.05, 0.34), t);
    l.position.set(0, c, 0.01), e.add(l);
  }
  const i = [10033947, 1982639, 1467700, 9584654, 7020968, 8138002];
  for (let c = 0; c < 3; c++) {
    const l = 0.1 + c * 0.31;
    for (let h = 0; h < 6; h++) {
      const w = 0.2 + (h * 7 + c * 3) % 4 * 0.022, f = 0.095 + (h + c) % 2 * 0.018, u = new r.Mesh(
        new g(f, w, 0.22),
        _(`book_${(h + c * 2) % i.length}`, () => new r.MeshStandardMaterial({
          color: i[(h + c * 2) % i.length],
          roughness: 0.76
        }))
      );
      u.position.set(-0.29 + h * 0.118, l + w * 0.5, 0.04), h === 5 && c === 1 && (u.rotation.z = -0.18), e.add(u);
    }
  }
  return r0(e);
}
function is() {
  const e = new r.Group(), t = o0("prop_iron_bars", "metal", 5397870, { metalness: 0.8, roughness: 0.38 });
  for (let s = -1; s <= 1; s++) {
    const i = new r.Mesh(new I(0.036, 0.038, 1.16, 8), t);
    i.position.set(s * 0.26, 0.58, 0);
    const c = new r.Mesh(new g(0.09, 0.07, 0.09), t);
    c.position.set(s * 0.26, 0.52, 0), e.add(i, c);
  }
  const n = new r.Mesh(new g(0.9, 0.08, 0.1), t);
  n.position.y = 1.04;
  const o = n.clone();
  o.position.y = 0.52;
  const a = n.clone();
  return a.position.y = 0.06, e.add(n, o, a), r0(e);
}
function cs(e = !1) {
  const t = new r.Group(), n = _("prop_stone_dark", () => new r.MeshStandardMaterial({ color: 4674921, roughness: 0.88 })), o = new r.MeshStandardMaterial({
    color: e ? 12119295 : 3718648,
    emissive: e ? 5622015 : 165063,
    emissiveIntensity: e ? 2.1 : 0.88,
    roughness: 0.16,
    metalness: 0.22
  }), a = new r.Mesh(new r.DodecahedronGeometry(0.24, 0), n);
  a.scale.set(1.2, 0.45, 1.1), a.position.y = 0.08;
  const s = new r.Mesh(new r.OctahedronGeometry(0.22, 0), o);
  s.scale.set(0.7, 1.85, 0.7), s.position.set(0, 0.42, 0);
  const i = new r.Mesh(new r.OctahedronGeometry(0.15, 0), o);
  i.scale.set(0.68, 1.4, 0.68), i.position.set(-0.17, 0.26, 0.09), i.rotation.z = 0.36;
  const c = i.clone();
  return c.position.set(0.17, 0.24, -0.08), c.rotation.z = -0.34, t.add(a, s, i, c), r0(t);
}
function ds() {
  const e = new r.Group();
  e.add(ie(1.15));
  const t = o0("prop_statue_stone", "stone", 9082275, { roughness: 0.86 }), n = o0("prop_stone_dark_warm", "stone", 5594989, { roughness: 0.92 }), o = new r.Mesh(new g(0.7, 0.12, 0.7), n);
  o.position.y = 0.06;
  const a = new r.Mesh(new g(0.56, 0.18, 0.56), t);
  a.position.y = 0.21;
  const s = new r.Mesh(new g(0.62, 0.06, 0.62), n);
  s.position.y = 0.33;
  const i = new r.Mesh(new I(0.15, 0.24, 0.48, 8), t);
  i.position.y = 0.6, i.castShadow = !0;
  const c = new r.Mesh(new g(0.4, 0.12, 0.22), t);
  c.position.y = 0.83;
  const l = new r.Mesh(new k(0.15, 0.24, 7), t);
  l.position.set(0, 1, -0.01);
  const h = new r.Mesh(new p(0.085, 8, 6), n);
  h.position.set(0, 0.96, 0.04);
  const w = new r.Mesh(new g(0.065, 0.46, 0.03), n);
  w.position.set(0, 0.58, 0.18);
  const f = new r.Mesh(new g(0.22, 0.04, 0.045), n);
  f.position.set(0, 0.81, 0.18);
  const u = new r.Mesh(new r.OctahedronGeometry(0.035, 0), t);
  return u.position.set(0, 0.89, 0.18), e.add(o, a, s, i, c, l, h, w, f, u), r0(e);
}
function ls(e) {
  const t = new r.Group(), n = new r.Mesh(
    new I(0.28, 0.34, 0.28, 8),
    new r.MeshStandardMaterial({ color: 3359061, metalness: 0.6, roughness: 0.4 })
  );
  n.position.y = 0.14;
  const o = new r.Mesh(
    new r.OctahedronGeometry(0.28, 0),
    new r.MeshStandardMaterial({
      color: e ? 16436245 : 4674921,
      emissive: e ? 16096779 : 988970,
      emissiveIntensity: e ? 1.5 : 0.15,
      metalness: 0.4,
      roughness: 0.2
    })
  );
  if (o.scale.set(0.85, 1.5, 0.85), o.position.y = 0.68, t.add(n, o), e) {
    const a = new r.Mesh(
      new P(0.36, 0.03, 6, 16),
      new r.MeshBasicMaterial({ color: 16638023 })
    );
    a.rotation.x = Math.PI / 2, a.position.y = 0.68, t.add(a);
  }
  return r0(t);
}
function hs(e = 16707722) {
  const t = new r.RingGeometry(0.24, 0.56, 14, 1, -Math.PI * 0.45, Math.PI * 0.9), n = new r.MeshBasicMaterial({
    color: e,
    side: r.DoubleSide,
    transparent: !0,
    opacity: 0.9,
    depthWrite: !1
  }), o = new r.Mesh(t, n);
  return o.rotation.x = -Math.PI / 2, o;
}
function ws(e, t) {
  if (e === "spring") return oa(t);
  const n = new r.Group();
  n.add(ie(1.15));
  const o = _("prop_shrine_stone", () => new r.MeshStandardMaterial({ color: 6449267, roughness: 0.86 })), a = _("prop_shrine_dark", () => new r.MeshStandardMaterial({ color: 3488066, roughness: 0.9 })), s = new r.Mesh(new I(0.42, 0.46, 0.09, 8), a);
  s.position.y = 0.045;
  const i = new r.Mesh(new I(0.34, 0.38, 0.08, 8), o);
  i.position.y = 0.13;
  const c = new r.Mesh(new g(0.44, 0.34, 0.36), o);
  c.position.y = 0.34, c.castShadow = !0;
  for (const f of [-0.21, 0.21])
    for (const u of [-0.17, 0.17]) {
      const M = new r.Mesh(new I(0.036, 0.042, 0.36, 6), a);
      M.position.set(f, 0.34, u), n.add(M);
    }
  const l = new r.Mesh(new g(0.56, 0.07, 0.48), a);
  l.position.y = 0.54;
  const h = new r.Mesh(new g(0.48, 0.04, 0.4), o);
  h.position.y = 0.59, n.add(s, i, c, l, h);
  const w = e === "blood" ? 15680580 : e === "greed" ? 16436245 : 11032055;
  if (!t) {
    const f = new r.Mesh(
      new r.OctahedronGeometry(0.145, 0),
      new r.MeshStandardMaterial({
        color: w,
        emissive: w,
        emissiveIntensity: 1.05,
        roughness: 0.2,
        metalness: 0.3
      })
    );
    f.position.y = 0.84, f.userData.bob = 1;
    const u = new r.Mesh(
      new r.RingGeometry(0.39, 0.44, 20),
      new r.MeshBasicMaterial({ color: w, side: r.DoubleSide, transparent: !0, opacity: 0.42, depthWrite: !1 })
    );
    u.rotation.x = -Math.PI / 2, u.position.y = 0.03, n.add(f, u);
  }
  return r0(n);
}
function oa(e) {
  const t = new r.Group();
  t.add(ie(1.1));
  const n = _("spring_stone", () => new r.MeshStandardMaterial({ color: 7041664, roughness: 0.85 })), o = _("spring_dark", () => new r.MeshStandardMaterial({ color: 4146256, roughness: 0.92 })), a = new r.Mesh(new I(0.44, 0.48, 0.1, 14), o);
  a.position.y = 0.05;
  const s = new r.Mesh(new P(0.36, 0.07, 8, 20), n);
  s.rotation.x = Math.PI / 2, s.position.y = 0.26;
  const i = new r.Mesh(new I(0.36, 0.3, 0.2, 14), n);
  i.position.y = 0.17, i.castShadow = !0;
  const c = new r.Mesh(new g(0.12, 0.42, 0.1), o);
  c.position.set(0, 0.43, -0.3), t.add(a, i, s, c);
  const l = new r.Mesh(
    new r.CircleGeometry(0.31, 20),
    new r.MeshStandardMaterial({
      color: e ? 2764600 : 3718648,
      emissive: e ? 0 : 947344,
      emissiveIntensity: e ? 0 : 0.6,
      roughness: 0.08,
      metalness: 0.2,
      transparent: !0,
      opacity: e ? 0.5 : 0.85
    })
  );
  if (l.rotation.x = -Math.PI / 2, l.position.y = 0.29, l.renderOrder = 1, t.add(l), !e) {
    const h = new r.Mesh(
      new r.RingGeometry(0.44, 0.5, 24),
      new r.MeshBasicMaterial({ color: 8246268, side: r.DoubleSide, transparent: !0, opacity: 0.35, depthWrite: !1 })
    );
    h.rotation.x = -Math.PI / 2, h.position.y = 0.03, t.add(h);
  }
  return r0(t);
}
function us(e, t, n) {
  const o = new r.Group(), a = _("sconce_iron", () => new r.MeshStandardMaterial({ color: 3093047, metalness: 0.7, roughness: 0.45 })), s = new r.Mesh(new g(0.16, 0.26, 0.04), a);
  s.position.set(0, 0.95, 0);
  const i = new r.Mesh(new I(0.018, 0.018, 0.2, 6), a);
  i.rotation.x = Math.PI / 2, i.position.set(0, 0.92, 0.1);
  const c = new r.Mesh(new I(0.09, 0.05, 0.08, 10), a);
  if (c.position.set(0, 0.97, 0.2), o.add(s, i, c), e) {
    const h = new r.Mesh(
      new k(0.06, 0.2, 8),
      new r.MeshBasicMaterial({ color: 16757575, transparent: !0, opacity: 0.92, depthWrite: !1 })
    );
    h.position.set(0, 1.1, 0.2), h.userData.flicker = 1;
    const w = new r.Mesh(new p(0.045, 8, 6), new r.MeshBasicMaterial({ color: 16773560 }));
    w.position.set(0, 1.04, 0.2), o.add(h, w);
  } else {
    const h = _("sconce_char", () => new r.MeshStandardMaterial({ color: 1841431, roughness: 1 }));
    for (let w = 0; w < 3; w++) {
      const f = new r.Mesh(new I(0.014, 0.014, 0.12, 5), h);
      f.position.set(-0.03 + w * 0.03, 1.02, 0.2), f.rotation.z = (w - 1) * 0.5, o.add(f);
    }
  }
  o.rotation.y = Math.atan2(t, n), o.position.set(t * 0.5, 0, n * 0.5);
  const l = new r.Group();
  return l.add(o), r0(l);
}
function fs(e, t, n, o) {
  const a = new r.Group(), s = e.form === "relief", i = s ? _("relief_limestone", () => new r.MeshStandardMaterial({ color: 13678735, roughness: 0.9 })) : _("plaque_bronze", () => new r.MeshStandardMaterial({ color: 12093772, roughness: 0.55, metalness: 0.35 })), c = _("inscription_patina", () => new r.MeshStandardMaterial({ color: 2573377, roughness: 0.85 })), l = t ? _("inscription_faded", () => new r.MeshStandardMaterial({ color: 14001510, emissive: 5125404 })) : _("inscription_gold", () => new r.MeshBasicMaterial({ color: 16768905 }));
  if (s) {
    a.add(d(new g(0.76, 0.53, 0.08), i, [0, 0.405, 0.04])), a.add(d(new I(0.38, 0.38, 0.078, 24), i, [0, 0.67, 0.04], [Math.PI / 2, 0, 0])), a.add(d(new I(0.3, 0.3, 0.025, 24), c, [0, 0.66, 0.08], [Math.PI / 2, 0, 0])), a.add(d(new g(0.6, 0.42, 0.022), c, [0, 0.45, 0.08])), a.add(d(new g(0.86, 0.094, 0.16), i, [0, 0.18, 0.064])), a.add(d(new g(0.13, 0.12, 0.08), i, [0, 0.993, 0.071]));
    for (const w of [-0.35, 0.35]) a.add(d(new g(0.075, 0.48, 0.08), i, [w, 0.45, 0.07]));
  } else {
    a.add(d(new g(0.87, 0.73, 0.09), i, [0, 0.59, 0.035])), a.add(d(new g(0.79, 0.65, 0.029), c, [0, 0.59, 0.08]));
    for (const w of [-0.34, 0.34])
      for (const f of [0.32, 0.86]) a.add(d(new p(0.036, 8, 6), i, [w, f, 0.094]));
    for (const [w, f, u] of [[0.25, 0.9, -0.65], [0.24, 0.81, 0.4], [0.21, 0.72, -0.85], [-0.25, 0.28, -0.5]])
      a.add(d(new g(0.034, 0.15, 0.018), c, [w, f, 0.098], [0, 0, u]));
  }
  const h = (w, f, u, M, m = 0.043) => {
    a.add(d(
      new r.BoxGeometry(Math.hypot(u - w, M - f) + 0.016, m, 0.019),
      l,
      [(w + u) / 2, (f + M) / 2, 0.109],
      [0, 0, Math.atan2(M - f, u - w)]
    ));
  };
  switch (e.sigil) {
    case "wick":
      a.add(d(new P(0.215, 0.023), l, [0, 0.65, 0.11])), a.add(d(new p(0.082, 12, 8), l, [0, 0.61, 0.11], void 0, [1, 1, 0.3])), a.add(d(new k(0.081, 0.166, 10), l, [0, 0.707, 0.11], void 0, [1, 1, 0.3]));
      break;
    case "gaol":
      a.add(d(new P(0.098, 0.028), l, [-0.113, 0.74, 0.11])), h(-0.055, 0.67, 0.18, 0.45, 0.056);
      for (const w of [0, 0.079]) h(0.17 - w, 0.46 + w, 0.24 - w, 0.53 + w);
      a.add(d(new P(0.063, 0.017, 6, 12, Math.PI), l, [-0.155, 0.49, 0.11])), a.add(d(new P(0.063, 0.017, 6, 12, Math.PI), l, [-0.029, 0.49, 0.11], [0, 0, Math.PI]));
      break;
    case "court":
      for (const w of [-1, 1])
        h(0, 0.748, 0.12 * w, 0.84), h(0.12 * w, 0.84, 0.18 * w, 0.716);
      h(-0.187, 0.716, 0.187, 0.716), a.add(d(new g(0.225, 0.11, 0.026), l, [-0.036, 0.49, 0.11]));
      for (let w = 0; w < 4; w++) h(-0.13 + w * 0.063, 0.5, -0.13 + w * 0.063, w === 1 || w === 2 ? 0.64 : 0.6);
      h(0.06, 0.46, 0.15, 0.56);
      break;
    case "nine":
      for (let w = -3; w <= 3; w++) h(w * 0.065, 0.49, w * 0.065, 0.78, 0.03);
      h(-0.21, 0.45, 0.21, 0.83);
      break;
    case "choir":
      a.add(d(new P(0.207, 0.027, 8, 28, 5.15), l, [0, 0.635, 0.11], [0, 0, 2.14])), a.add(d(new p(0.047, 8, 6), l, [0, 0.635, 0.11]));
      break;
    case "deep": {
      const w = Array.from({ length: 32 }, (f, u) => {
        const M = 0.218 - u * 6e-3;
        return new r.Vector3(M * Math.sin(u * 0.32), 0.635 + M * Math.cos(u * 0.32), 0.11);
      });
      a.add(d(new r.TubeGeometry(new r.CatmullRomCurve3(w), 40, 0.023, 6), l));
      break;
    }
  }
  return h(-0.21, 0.36, 0.21, 0.36, 0.023), h(-0.13, 0.31, 0.13, 0.31, 0.018), k0(a), a.rotation.y = Math.atan2(n, o), a.position.set(n * 0.5, 0, o * 0.5), r0(new r.Group().add(a));
}
function Ms(e, t, n, o) {
  const a = new r.Group(), s = _("way_stone", () => new r.MeshStandardMaterial({ color: 7037529, roughness: 0.92 })), i = _("way_dark", () => new r.MeshStandardMaterial({ color: 854794, roughness: 1 }));
  a.add(d(new g(0.62, 0.9, 0.06), s, [0, 0.62, 0.02])), a.add(d(new g(0.44, 0.62, 0.02), i, [0, 0.6, 0.055])), a.add(d(new I(0.22, 0.22, 0.06, 18, 1, !1, 0, Math.PI), s, [0, 0.92, 0.02], [Math.PI / 2, 0, Math.PI / 2]));
  const c = (h, w = 0.85) => new r.MeshBasicMaterial({ color: h, transparent: !0, opacity: t ? w * 0.2 : w, depthWrite: !1 });
  switch (e) {
    case "oil_seep": {
      const h = _("way_oil", () => new r.MeshStandardMaterial({ color: 1182725, roughness: 0.08, metalness: 0.3 }));
      a.add(d(new g(0.05, 0.5, 0.02), h, [0.04, 0.55, 0.07])), a.add(d(new I(0.22, 0.24, 0.015, 18), h, [0.04, 0.012, 0.22], void 0, [1, 1, t ? 0.4 : 1]));
      break;
    }
    case "whisper_crack": {
      a.add(d(new g(0.025, 0.56, 0.02), c(9684477), [0, 0.62, 0.07], [0, 0, 0.18])), a.add(d(new g(0.02, 0.22, 0.02), c(9684477, 0.6), [0.07, 0.42, 0.07], [0, 0, -0.5]));
      break;
    }
    case "blood_niche": {
      const h = _("way_iron", () => new r.MeshStandardMaterial({ color: 3877414, metalness: 0.6, roughness: 0.5 }));
      a.add(d(new I(0.13, 0.08, 0.07, 14), s, [0, 0.42, 0.14])), a.add(d(new I(0.11, 0.11, 0.01, 14), c(8330525, 0.95), [0, 0.455, 0.14])), a.add(d(new g(0.04, 0.34, 0.012), h, [0, 0.74, 0.08], [0, 0, 0.12]));
      break;
    }
    case "hungry_mouth": {
      a.add(d(new p(0.2, 14, 10), s, [0, 0.66, 0.06], void 0, [1, 1.15, 0.45])), a.add(d(new p(0.035, 8, 6), i, [-0.07, 0.74, 0.14]), d(new p(0.035, 8, 6), i, [0.07, 0.74, 0.14])), a.add(d(new p(0.09, 12, 8), i, [0, 0.56, 0.12], void 0, [1.1, 0.75, 0.5])), t || a.add(d(new p(0.03, 8, 6), c(16498468, 0.7), [0, 0.56, 0.15]));
      break;
    }
    case "drowned_offering": {
      if (a.add(d(new g(0.4, 0.2, 0.12), s, [0, 0.26, 0.11])), a.add(d(new g(0.34, 0.02, 0.1), c(947344, 0.7), [0, 0.365, 0.11])), !t) {
        const h = _("way_gold", () => new r.MeshStandardMaterial({ color: 13936428, metalness: 0.9, roughness: 0.3 }));
        for (let w = 0; w < 4; w++) a.add(d(new I(0.03, 0.03, 8e-3, 10), h, [-0.1 + w * 0.065, 0.352, 0.1 + w % 2 * 0.02], [0.3 * w, 0, 0.2]));
      }
      break;
    }
  }
  a.rotation.y = Math.atan2(n, o), a.position.set(n * 0.5, 0, o * 0.5);
  const l = new r.Group();
  return l.add(a), r0(l);
}
function ps(e) {
  return gn(`barrel:${e}`, () => aa(e));
}
function aa(e) {
  const t = new r.Group();
  t.add(ie(0.82));
  const n = _(`barrel_wood_a_${e}`, () => new r.MeshStandardMaterial({
    color: e === "explosive" ? 8140313 : 6372898,
    roughness: 0.86
  })), o = _(`barrel_wood_b_${e}`, () => new r.MeshStandardMaterial({
    color: e === "explosive" ? 6629906 : 5124121,
    roughness: 0.9
  })), a = _("barrel_iron", () => new r.MeshStandardMaterial({
    color: 3883602,
    metalness: 0.72,
    roughness: 0.42
  })), s = _(`barrel_band_${e}`, () => new r.MeshStandardMaterial({
    color: e === "explosive" ? 14427686 : 14251782,
    emissive: e === "explosive" ? 8330525 : 7877903,
    emissiveIntensity: 0.28,
    roughness: 0.55
  })), i = new r.Mesh(new I(0.21, 0.21, 0.46, 12), o);
  i.position.y = 0.25, i.castShadow = !0, i.receiveShadow = !0, t.add(i);
  const c = 12, l = new g(0.115, 0.52, 0.045);
  for (let f = 0; f < c; f++) {
    const u = f / c * Math.PI * 2, M = new r.Mesh(l, f % 2 === 0 ? n : o);
    M.position.set(Math.cos(u) * 0.215, 0.26, Math.sin(u) * 0.215), M.rotation.y = -u + Math.PI / 2, M.castShadow = !0, t.add(M);
  }
  const h = new r.Mesh(new P(0.222, 0.022, 6, 16), n);
  h.rotation.x = Math.PI / 2, h.position.y = 0.51, t.add(h);
  for (const [f, u] of [[0.11, 0.238], [0.41, 0.242]]) {
    const M = new r.Mesh(new P(u, 0.02, 6, 16), a);
    M.rotation.x = Math.PI / 2, M.position.y = f, t.add(M);
  }
  const w = new r.Mesh(new I(0.244, 0.244, 0.065, 14, 1, !0), s);
  return w.position.y = 0.26, t.add(w), r0(t);
}
function _n(e) {
  const t = new r.Group(), n = _("sluice_brass", () => new r.MeshStandardMaterial({ color: 16760670, metalness: 0.48, roughness: 0.38, emissive: 7025162, emissiveIntensity: 0.45 })), o = _(e ? "sluice_spent" : "sluice_lit", () => new r.MeshStandardMaterial({ color: e ? 4286050 : 8388595, emissive: e ? 1059367 : 1231056, emissiveIntensity: 0.95 }));
  t.add(d(new P(0.28, 0.042, 8, 24), n));
  for (let a = 0; a < 3; a++) t.add(d(new g(0.55, 0.046, 0.045), n, [0, 0, 0], [0, 0, a * Math.PI / 3]));
  return t.add(d(new I(0.095, 0.095, 0.12, 6), o, [0, 0, 0], [Math.PI / 2, 0, 0])), t.add(d(new P(0.28, 0.016, 6, 24), o, [0, 0, 0.04])), k0(t), t;
}
function ms(e) {
  const t = new r.Group(), n = _("sluice_iron", () => new r.MeshStandardMaterial({ color: 4546922, metalness: 0.6, roughness: 0.48 }));
  t.add(d(new I(0.24, 0.31, 0.12, 8), n, [0, 0.06, 0])), t.add(d(new I(0.1, 0.14, 0.22, 10), n, [0, 0.2, 0]));
  const o = _n(e);
  return o.position.y = e ? 0.32 : 0.46, o.rotation.set(-Math.PI / 2, 0, e ? Math.PI / 6 : 0), t.add(d(new I(0.05, 0.05, o.position.y - 0.26, 8), n, [0, (o.position.y + 0.26) / 2, 0])), t.add(o), k0(t), r0(t);
}
function gs(e) {
  const t = new r.Group(), n = _("prop_stone_dark_smooth", () => new r.MeshStandardMaterial({ color: 4674921, roughness: 0.85 })), o = _("barrel_iron_light", () => new r.MeshStandardMaterial({ color: 6583435, metalness: 0.72, roughness: 0.38 })), a = new r.Mesh(new g(0.4, 0.1, 0.34), n);
  a.position.y = 0.05;
  const s = new r.Mesh(new g(0.22, 0.12, 0.16), o);
  s.position.y = 0.12;
  const i = new r.Mesh(new I(0.028, 0.032, 0.44, 6), o);
  i.position.set(e ? 0.09 : -0.09, 0.28, 0), i.rotation.z = e ? -0.45 : 0.45;
  const c = new r.Mesh(
    new p(0.072, 8, 8),
    new r.MeshStandardMaterial({
      color: e ? 2278750 : 15680580,
      emissive: e ? 1483594 : 14427686,
      emissiveIntensity: 0.65,
      roughness: 0.3
    })
  );
  return c.position.set(e ? 0.19 : -0.19, 0.46, 0), t.add(a, s, i, c), r0(t);
}
function ys() {
  const e = new r.Group(), t = _("plate_frame", () => new r.MeshStandardMaterial({ color: 4146772, roughness: 0.85 })), n = _(
    "plate_brass",
    () => new r.MeshStandardMaterial({ color: 13934615, emissive: 8736014, emissiveIntensity: 0.24, roughness: 0.45, metalness: 0.58 })
  ), o = _("barrel_iron_light", () => new r.MeshStandardMaterial({ color: 6583435, metalness: 0.72, roughness: 0.38 })), a = _(
    "plate_rune",
    () => new r.MeshStandardMaterial({ color: 16639626, emissive: 16096779, emissiveIntensity: 0.7, roughness: 0.3 })
  ), s = new r.Mesh(new g(0.78, 0.04, 0.78), t);
  s.position.y = 0.02, s.receiveShadow = !0, e.add(s);
  for (const c of [-1, 1])
    for (const l of [-1, 1]) {
      const h = new r.Mesh(new g(0.29, 0.05, 0.29), n);
      h.position.set(c * 0.158, 0.045, l * 0.158), h.receiveShadow = !0;
      const w = new r.Mesh(new p(0.022, 8, 6), o);
      w.position.set(c * 0.34, 0.042, l * 0.34), e.add(h, w);
    }
  const i = new r.Mesh(new I(0.07, 0.08, 0.03, 16), a);
  return i.position.y = 0.07, e.add(i), k0(e), e;
}
function vs() {
  const e = new r.Group(), t = _("prop_push_stone", () => new r.MeshStandardMaterial({ color: 6583435, roughness: 0.82, metalness: 0.15 })), n = _("prop_push_trim", () => new r.MeshStandardMaterial({ color: 4674921, roughness: 0.88 })), o = _("barrel_iron_light", () => new r.MeshStandardMaterial({ color: 6583435, metalness: 0.72, roughness: 0.38 })), a = _("prop_push_scuff", () => new r.MeshBasicMaterial({ color: 0, transparent: !0, opacity: 0.28, depthWrite: !1 })), s = _(
    "prop_push_rune",
    () => new r.MeshStandardMaterial({ color: 3718648, emissive: 165063, emissiveIntensity: 0.6, roughness: 0.2 })
  ), i = new r.Mesh(new g(0.74, 0.6, 0.74), t);
  i.position.y = 0.38, i.castShadow = !0, i.receiveShadow = !0;
  const c = new r.Mesh(new g(0.78, 0.08, 0.78), n);
  c.position.y = 0.7, c.castShadow = !0;
  const l = new r.Mesh(new g(0.78, 0.08, 0.78), n);
  l.position.y = 0.04, e.add(i, c, l);
  const h = new r.Mesh(new g(0.76, 0.05, 0.76), n);
  h.position.y = 0.4, e.add(h);
  for (let f = 0; f < 4; f++) {
    const u = f * Math.PI / 2, M = new r.Mesh(new P(0.06, 0.012, 6, 16), o);
    M.position.set(Math.sin(u) * 0.385, 0.28, Math.cos(u) * 0.385), M.rotation.y = u;
    const m = new r.Mesh(new g(0.05, 0.04, 0.03), o);
    m.position.set(Math.sin(u) * 0.375, 0.34, Math.cos(u) * 0.375), m.rotation.y = u, e.add(M, m);
  }
  for (const f of [-0.22, 0.22]) {
    const u = new r.Mesh(new r.PlaneGeometry(0.05, 0.1), a);
    u.rotation.x = -Math.PI / 2, u.position.set(f, 0.012, 0.44), e.add(u);
  }
  const w = new r.Mesh(new r.OctahedronGeometry(0.14, 0), s);
  return w.scale.set(1.2, 0.35, 1.2), w.position.y = 0.75, e.add(w), k0(e), r0(e);
}
function Is() {
  const e = new r.Group(), t = _("bridge_plank", () => new r.MeshStandardMaterial({ color: 9062940, roughness: 0.9 })), n = _("bridge_beam", () => new r.MeshStandardMaterial({ color: 4860434, roughness: 0.92 })), o = _("bridge_rope", () => new r.MeshStandardMaterial({ color: 11570519, roughness: 0.95 }));
  for (const a of [-1, 1]) {
    const s = new r.Mesh(new g(0.08, 0.07, 1.02), n);
    s.position.set(a * 0.4, 0.03, 0), s.castShadow = !0;
    const i = new r.Mesh(new I(0.03, 0.035, 0.26, 8), n);
    i.position.set(a * 0.42, 0.15, 0.46);
    const c = i.clone();
    c.position.z = -0.46;
    const l = new r.Mesh(new I(9e-3, 9e-3, 0.92, 6), o);
    l.rotation.x = Math.PI / 2, l.position.set(a * 0.42, 0.24, 0), e.add(s, i, c, l);
  }
  for (let a = 0; a < 6; a++) {
    const s = -0.42 + a * 0.168, i = new r.Mesh(new g(0.86, 0.04, 0.14), a === 3 ? n : t);
    i.position.set(Math.sin(a * 2.1) * 0.02, 0.08, s), i.rotation.y = Math.sin(a * 1.7) * 0.04, a === 3 && (i.position.y = 0.06, i.rotation.z = 0.12), i.receiveShadow = !0, e.add(i);
  }
  return k0(e), e;
}
function Ps(e, t, n) {
  return !!(e.puzzles?.some((o) => o.gateX === t && o.gateY === n) || e.treasuries?.some((o) => o.gateX === t && o.gateY === n));
}
const sa = 1.155;
function Ss(e, t) {
  e.scale.y = 1 - 0.82 * t, e.position.y = sa * (1 - e.scale.y);
}
function _s(e = !1) {
  const t = new r.Group(), n = new r.MeshStandardMaterial({ color: 9741240, metalness: 0.8, roughness: 0.3 });
  for (let a = -2; a <= 2; a++) {
    const s = new r.Mesh(new I(0.035, 0.035, 1.15, 6), n);
    s.position.set(a * 0.18, 0.58, 0), t.add(s);
  }
  const o = new r.Mesh(new g(0.92, 0.1, 0.08), n);
  if (o.position.set(0, 0.6, 0), t.add(o), e) {
    const a = _n(!1);
    a.position.y = 0.64, t.add(a);
  }
  return k0(t), r0(t);
}
function xs() {
  const e = new r.Group(), t = new r.MeshStandardMaterial({ color: 3359061, metalness: 0.65, roughness: 0.45 }), n = new r.MeshStandardMaterial({
    color: 16639626,
    emissive: 16096779,
    emissiveIntensity: 1.8,
    roughness: 0.25
  }), o = new r.MeshStandardMaterial({
    color: 16498468,
    emissive: 14251782,
    emissiveIntensity: 0.9,
    transparent: !0,
    opacity: 0.26,
    roughness: 0.15,
    metalness: 0.1,
    depthWrite: !1
  }), a = new g(0.11, 1.12, 0.14), s = new g(0.13, 0.05, 0.16);
  for (const f of [-0.43, 0.43]) {
    const u = new r.Mesh(a, t);
    u.position.set(f, 0.56, 0), e.add(u);
    for (const M of [0.22, 0.92]) {
      const m = new r.Mesh(s, n);
      m.position.set(f, M, 0), e.add(m);
    }
  }
  const i = new r.Mesh(new g(0.98, 0.09, 0.16), t);
  i.position.set(0, 1.1, 0), e.add(i);
  const c = new r.Mesh(new g(0.82, 1.04, 0.04), o);
  c.position.set(0, 0.55, 0), e.add(c);
  const l = new r.Mesh(new P(0.21, 0.018, 8, 28), n);
  l.position.set(0, 0.58, 0), e.add(l);
  const h = new r.Mesh(new r.OctahedronGeometry(0.075, 0), n);
  h.position.set(0, 0.58, 0), e.add(h);
  const w = new r.Mesh(new g(0.76, 0.018, 0.02), n);
  return w.position.set(0, 0.58, 0), e.add(w), e;
}
export {
  Oo as $,
  ka as A,
  g as B,
  Ra as C,
  Ca as D,
  qt as E,
  xa as F,
  Do as G,
  Da as H,
  Oa as I,
  rn as J,
  Sa as K,
  ha as L,
  wn as M,
  wa as N,
  ua as O,
  fa as P,
  la as Q,
  Ga as R,
  I as S,
  pa as T,
  Ma as U,
  za as V,
  Ha as W,
  ga as X,
  Ee as Y,
  Wa as Z,
  ya as _,
  o0 as a,
  ma as a0,
  hs as a1,
  ts as a2,
  Ps as a3,
  _s as a4,
  Ss as a5,
  ns as a6,
  es as a7,
  as as a8,
  ss as a9,
  Xo as aA,
  ba as aB,
  Ea as aC,
  $a as aD,
  Va as aE,
  ja as aF,
  na as aG,
  Ia as aH,
  va as aI,
  rs as aa,
  is as ab,
  cs as ac,
  ls as ad,
  ms as ae,
  gs as af,
  ys as ag,
  vs as ah,
  xs as ai,
  Is as aj,
  Ua as ak,
  qa as al,
  Ya as am,
  Xa as an,
  Za as ao,
  Ka as ap,
  Ja as aq,
  os as ar,
  Pa as as,
  ws as at,
  _t as au,
  Na as av,
  us as aw,
  fs as ax,
  Ms as ay,
  Fa as az,
  ds as b,
  ps as c,
  p as d,
  k0 as e,
  r0 as f,
  gn as g,
  P as h,
  b as i,
  Re as j,
  Me as k,
  j as l,
  It as m,
  ie as n,
  k as o,
  d as p,
  Qa as q,
  _e as r,
  _ as s,
  Ba as t,
  bo as u,
  Io as v,
  La as w,
  Aa as x,
  _a as y,
  Ta as z
};
