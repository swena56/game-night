var po = Object.defineProperty;
var mo = (e, t, o) => t in e ? po(e, t, { enumerable: !0, configurable: !0, writable: !0, value: o }) : e[t] = o;
var ge = (e, t, o) => mo(e, typeof t != "symbol" ? t + "" : t, o);
import { e3 as Pt, fX as _t, fY as go } from "./shattered-chunk-gameNightEntry-Bog0FHMx.js";
import * as r from "./shattered-three.js";
import { BufferGeometry as yo, BufferAttribute as Vt, Vector3 as b0, BoxGeometry as vo } from "./shattered-three.js";
import { l as Io, i as Po, M as jt } from "./shattered-chunk-combatAnim-DFSre-TC.js";
const pt = () => ({ pitch: 0, roll: 0, yaw: 0, lift: 0, forward: 0, wide: 1, tall: 1 }), $t = (e) => 1 - (1 - e) * (1 - e);
function On(e, t, o, n = !1) {
  const a = pt(), s = $t(Math.max(0.35, Math.min(1, t))), i = n ? 0 : Math.sin(o * (10 + 14 * t)) * 0.012 * (0.4 + t);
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
      return { ...a, lift: 0.24 * s + (n ? 0 : Math.sin(o * 3) * 0.02), pitch: -0.16 * s, tall: 1 + 0.06 * s };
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
const Wn = 1.1;
function Fn(e) {
  const t = Math.max(0, Math.min(1, e)), o = t < 0.55 ? $t(t / 0.55) : 1, n = t < 0.55 ? 0 : Math.sin((t - 0.55) / 0.45 * Math.PI);
  return { ...pt(), pitch: 0.42 * (1 - o) - 0.1 * n, lift: -0.1 * (1 - o), tall: 0.72 + 0.28 * o + 0.12 * n, wide: 1.12 - 0.12 * o + 0.05 * n };
}
const Hn = 0.5;
function Vn(e, t, o) {
  const n = pt(), a = o < 0.25 ? o / 0.25 : 1 - (o - 0.25) / 0.75;
  if (t === "broken") return { ...n, pitch: -0.45 * a, forward: -0.25 * a, roll: 0.2 * a, tall: 1 - 0.08 * a };
  switch (e) {
    case "slam":
      return { ...n, pitch: 0.5 * a, lift: -0.04 * a, tall: 1 - 0.2 * a, wide: 1 + 0.14 * a };
    case "swell":
      return { ...n, wide: 1 + 0.34 * a, tall: 1 - 0.26 * a };
    case "throw":
      return { ...n, yaw: -0.7 * a, forward: 0.12 * a, pitch: 0.12 * a };
    case "aim":
      return { ...n, forward: -0.14 * a, pitch: -0.2 * a };
    case "charge":
      return { ...n, pitch: 0.34 * a, forward: 0.2 * a };
    case "cast":
      return { ...n, lift: -0.02 * a, pitch: 0.26 * a, wide: 1 + 0.12 * a };
    case "gaze":
      return { ...n, pitch: 0.34 * a, tall: 1 + 0.08 * a };
    case "snuff":
      return { ...n, pitch: 0.42 * a, tall: 1 - 0.12 * a };
    case "command":
      return { ...n, pitch: 0.2 * a, tall: 1 + 0.06 * a };
    case "vent":
      return { ...n, wide: 1 + 0.2 * a, tall: 1 - 0.08 * a };
  }
}
function jn(e, t, o) {
  e.rotation.x += t.pitch, e.rotation.z += t.roll, e.rotation.y += t.yaw, e.position.y += t.lift, e.position.x = Math.sin(o) * t.forward, e.position.z = Math.cos(o) * t.forward, e.scale.x *= t.wide, e.scale.z *= t.wide, e.scale.y *= t.tall;
}
function _o(e, t, o) {
  const n = new r.Group();
  n.name = "bossAspect";
  const a = (i, c) => new r.MeshBasicMaterial({ color: i, transparent: !0, opacity: c, depthWrite: !1, blending: r.AdditiveBlending, side: r.DoubleSide }), s = (i, c, l, w) => {
    const h = new r.Mesh(c, l);
    return h.name = i, h.position.y = w * o, h.visible = !1, n.add(h), h;
  };
  switch (e) {
    case "mire_sovereign":
      s("soaked", new r.TorusGeometry(0.5 * o, 0.07 * o, 8, 28).rotateX(Math.PI / 2), a(2282478, 0.5), 0.1), s("stage", new r.TorusGeometry(0.34 * o, 0.03 * o, 6, 20).rotateX(Math.PI / 2), a(t, 0.6), 0.95);
      break;
    case "razor_phantom":
      s("shadowed", new r.ConeGeometry(0.42 * o, 1.5 * o, 7, 1, !0), new r.MeshBasicMaterial({ color: 722708, transparent: !0, opacity: 0.24, depthWrite: !1, side: r.DoubleSide }), 0.72), s("lit", new r.RingGeometry(0.42 * o, 0.5 * o, 28).rotateX(-Math.PI / 2), a(16639626, 0.65), 0.04);
      break;
    case "ironclad_colossus":
      s("core_open", new r.IcosahedronGeometry(0.2 * o, 1), a(16753978, 0.95), 0.62), s("stage", new r.TorusGeometry(0.3 * o, 0.025 * o, 6, 6), a(t, 0.6), 0.62);
      break;
    case "sovereign_auric":
      s("halo", new r.TorusGeometry(0.3 * o, 0.022 * o, 6, 32), a(16639626, 0.75), 1.28), s("bankrupt", new r.TorusGeometry(0.3 * o, 0.022 * o, 6, 24, Math.PI * 1.2), a(10265519, 0.6), 1.28);
      break;
    case "vaelor":
      s("staring", new r.RingGeometry(0.34 * o, 0.46 * o, 32), a(16007006, 0.85), 0.85), s("veiled", new r.SphereGeometry(0.7 * o, 18, 12), new r.MeshBasicMaterial({ color: 328460, transparent: !0, opacity: 0.22, depthWrite: !1 }), 0.75), s("stage", new r.TorusGeometry(0.62 * o, 0.02 * o, 6, 40), a(t, 0.55), 0.85);
      break;
  }
  return n;
}
function $n(e, t, o, n, a) {
  for (const s of e.children) {
    if (s.visible = s.name === "stage" ? o > 1 : s.name === "halo" ? !t.includes("bankrupt") : t.includes(s.name), !s.visible) continue;
    const i = a ? 1 : 1 + Math.sin(n * (s.name === "core_open" ? 7 : 2.4)) * (s.name === "core_open" ? 0.16 : 0.05);
    s.scale.setScalar(i * (s.name === "stage" ? 0.85 + o * 0.15 : 1)), !a && (s.name === "stage" || s.name === "halo") && (s.rotation.y = n * 0.6);
  }
}
function qt(e, t = !1) {
  const o = e[0].index !== null, n = new Set(Object.keys(e[0].attributes)), a = new Set(Object.keys(e[0].morphAttributes)), s = {}, i = {}, c = e[0].morphTargetsRelative, l = new yo();
  let w = 0;
  for (let h = 0; h < e.length; ++h) {
    const f = e[h];
    let u = 0;
    if (o !== (f.index !== null))
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."), null;
    for (const M in f.attributes) {
      if (!n.has(M))
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + '. All geometries must have compatible attributes; make sure "' + M + '" attribute exists among all geometries, or in none of them.'), null;
      s[M] === void 0 && (s[M] = []), s[M].push(f.attributes[M]), u++;
    }
    if (u !== n.size)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ". Make sure all geometries have the same number of attributes."), null;
    if (c !== f.morphTargetsRelative)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ". .morphTargetsRelative must be consistent throughout all geometries."), null;
    for (const M in f.morphAttributes) {
      if (!a.has(M))
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ".  .morphAttributes must be consistent throughout all geometries."), null;
      i[M] === void 0 && (i[M] = []), i[M].push(f.morphAttributes[M]);
    }
    if (t) {
      let M;
      if (o)
        M = f.index.count;
      else if (f.attributes.position !== void 0)
        M = f.attributes.position.count;
      else
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ". The geometry must have either an index or a position attribute"), null;
      l.addGroup(w, M, h), w += M;
    }
  }
  if (o) {
    let h = 0;
    const f = [];
    for (let u = 0; u < e.length; ++u) {
      const M = e[u].index;
      for (let m = 0; m < M.count; ++m)
        f.push(M.getX(m) + h);
      h += e[u].attributes.position.count;
    }
    l.setIndex(f);
  }
  for (const h in s) {
    const f = xt(s[h]);
    if (!f)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + h + " attribute."), null;
    l.setAttribute(h, f);
  }
  for (const h in i) {
    const f = i[h][0].length;
    if (f === 0) break;
    l.morphAttributes = l.morphAttributes || {}, l.morphAttributes[h] = [];
    for (let u = 0; u < f; ++u) {
      const M = [];
      for (let y = 0; y < i[h].length; ++y)
        M.push(i[h][y][u]);
      const m = xt(M);
      if (!m)
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + h + " morphAttribute."), null;
      l.morphAttributes[h].push(m);
    }
  }
  return l;
}
function xt(e) {
  let t, o, n, a = -1, s = 0;
  for (let w = 0; w < e.length; ++w) {
    const h = e[w];
    if (t === void 0 && (t = h.array.constructor), t !== h.array.constructor)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."), null;
    if (o === void 0 && (o = h.itemSize), o !== h.itemSize)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."), null;
    if (n === void 0 && (n = h.normalized), n !== h.normalized)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."), null;
    if (a === -1 && (a = h.gpuType), a !== h.gpuType)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."), null;
    s += h.count * o;
  }
  const i = new t(s), c = new Vt(i, o, n);
  let l = 0;
  for (let w = 0; w < e.length; ++w) {
    const h = e[w];
    if (h.isInterleavedBufferAttribute) {
      const f = l / o;
      for (let u = 0, M = h.count; u < M; u++)
        for (let m = 0; m < o; m++) {
          const y = h.getComponent(u, m);
          c.setComponent(u + f, m, y);
        }
    } else
      i.set(h.array, l);
    l += h.count * o;
  }
  return a !== void 0 && (c.gpuType = a), c;
}
function Ut(e, t = Math.PI / 3) {
  const o = Math.cos(t), n = (1 + 1e-10) * 100, a = [new b0(), new b0(), new b0()], s = new b0(), i = new b0(), c = new b0(), l = new b0();
  function w(y) {
    const v = ~~(y.x * n), _ = ~~(y.y * n), S = ~~(y.z * n);
    return `${v},${_},${S}`;
  }
  const h = e.index ? e.toNonIndexed() : e, f = h.attributes.position, u = {};
  for (let y = 0, v = f.count / 3; y < v; y++) {
    const _ = 3 * y, S = a[0].fromBufferAttribute(f, _ + 0), C = a[1].fromBufferAttribute(f, _ + 1), z = a[2].fromBufferAttribute(f, _ + 2);
    s.subVectors(z, C), i.subVectors(S, C);
    const A = new b0().crossVectors(s, i).normalize();
    for (let T = 0; T < 3; T++) {
      const E = a[T], W = w(E);
      W in u || (u[W] = []), u[W].push(A);
    }
  }
  const M = new Float32Array(f.count * 3), m = new Vt(M, 3, !1);
  for (let y = 0, v = f.count / 3; y < v; y++) {
    const _ = 3 * y, S = a[0].fromBufferAttribute(f, _ + 0), C = a[1].fromBufferAttribute(f, _ + 1), z = a[2].fromBufferAttribute(f, _ + 2);
    s.subVectors(z, C), i.subVectors(S, C), c.crossVectors(s, i).normalize();
    for (let A = 0; A < 3; A++) {
      const T = a[A], E = w(T), W = u[E];
      l.set(0, 0, 0);
      for (let B = 0, G = W.length; B < G; B++) {
        const L = W[B];
        c.dot(L) > o && l.add(L);
      }
      l.normalize(), m.setXYZ(_ + A, l.x, l.y, l.z);
    }
  }
  return h.setAttribute("normal", m), h;
}
const Ae = new b0();
function G0(e, t, o, n, a, s) {
  const i = 2 * Math.PI * a / 4, c = Math.max(s - 2 * a, 0), l = Math.PI / 4;
  Ae.copy(t), Ae[n] = 0, Ae.normalize();
  const w = 0.5 * i / (i + c), h = 1 - Ae.angleTo(e) / l;
  return Math.sign(Ae[o]) === 1 ? h * w : c / (i + c) + w + w * (1 - h);
}
class xo extends vo {
  /**
   * Constructs a new rounded box geometry.
   *
   * @param {number} [width=1] - The width. That is, the length of the edges parallel to the X axis.
   * @param {number} [height=1] - The height. That is, the length of the edges parallel to the Y axis.
   * @param {number} [depth=1] - The depth. That is, the length of the edges parallel to the Z axis.
   * @param {number} [segments=2] - Number of segmented that form the rounded corners.
   * @param {number} [radius=0.1] - The radius of the rounded corners.
   */
  constructor(t = 1, o = 1, n = 1, a = 2, s = 0.1) {
    if (a = a * 2 + 1, s = Math.min(t / 2, o / 2, n / 2, s), super(1, 1, 1, a, a, a), a === 1) return;
    const i = this.toNonIndexed();
    this.index = null, this.attributes.position = i.attributes.position, this.attributes.normal = i.attributes.normal, this.attributes.uv = i.attributes.uv;
    const c = new b0(), l = new b0(), w = new b0(t, o, n).divideScalar(2).subScalar(s), h = this.attributes.position.array, f = this.attributes.normal.array, u = this.attributes.uv.array, M = h.length / 6, m = new b0(), y = 0.5 / a;
    for (let v = 0, _ = 0; v < h.length; v += 3, _ += 2)
      switch (c.fromArray(h, v), l.copy(c), l.x -= Math.sign(l.x) * y, l.y -= Math.sign(l.y) * y, l.z -= Math.sign(l.z) * y, l.normalize(), h[v + 0] = w.x * Math.sign(c.x) + l.x * s, h[v + 1] = w.y * Math.sign(c.y) + l.y * s, h[v + 2] = w.z * Math.sign(c.z) + l.z * s, f[v + 0] = l.x, f[v + 1] = l.y, f[v + 2] = l.z, Math.floor(v / M)) {
        case 0:
          m.set(1, 0, 0), u[_ + 0] = G0(m, l, "z", "y", s, n), u[_ + 1] = 1 - G0(m, l, "y", "z", s, o);
          break;
        case 1:
          m.set(-1, 0, 0), u[_ + 0] = 1 - G0(m, l, "z", "y", s, n), u[_ + 1] = 1 - G0(m, l, "y", "z", s, o);
          break;
        case 2:
          m.set(0, 1, 0), u[_ + 0] = 1 - G0(m, l, "x", "z", s, t), u[_ + 1] = G0(m, l, "z", "x", s, n);
          break;
        case 3:
          m.set(0, -1, 0), u[_ + 0] = 1 - G0(m, l, "x", "z", s, t), u[_ + 1] = 1 - G0(m, l, "z", "x", s, n);
          break;
        case 4:
          m.set(0, 0, 1), u[_ + 0] = 1 - G0(m, l, "x", "y", s, t), u[_ + 1] = 1 - G0(m, l, "y", "x", s, o);
          break;
        case 5:
          m.set(0, 0, -1), u[_ + 0] = G0(m, l, "x", "y", s, t), u[_ + 1] = 1 - G0(m, l, "y", "x", s, o);
          break;
      }
  }
}
function mt(e, t) {
  if (e < 6 || e === 6 && t > 0.06) return e;
  const o = t >= 0.2 ? 24 : t >= 0.11 ? 18 : t >= 0.05 ? 14 : 10;
  return Math.max(e, o);
}
class g extends xo {
  constructor(t = 1, o = 1, n = 1) {
    const a = Math.min(t, o, n), s = Math.max(5e-4, Math.min(a * 0.24, 0.025));
    super(t, o, n, 1, s);
  }
}
class I extends r.CylinderGeometry {
  constructor(t = 1, o = 1, n = 1, a = 32, s = 1, i = !1, c = 0, l = Math.PI * 2) {
    const w = mt(a, Math.max(t, o));
    super(t, o, n, w, s, i, c, l);
  }
}
class k extends r.ConeGeometry {
  constructor(t = 1, o = 1, n = 32, a = 1, s = !1, i = 0, c = Math.PI * 2) {
    super(t, o, n >= 7 ? mt(n, t) : n, a, s, i, c);
  }
}
class p extends r.SphereGeometry {
  constructor(t = 1, o = 32, n = 16, a = 0, s = Math.PI * 2, i = 0, c = Math.PI) {
    const l = o >= 7 ? mt(o, t) : o, w = o >= 7 ? Math.max(n, Math.round(l * 0.7)) : n;
    super(t, l, w, a, s, i, c);
  }
}
class P extends r.TorusGeometry {
  constructor(t = 1, o = 0.4, n = 12, a = 48, s = Math.PI * 2) {
    const i = n >= 6 ? Math.max(n, o > 0.025 ? 10 : 8) : n, c = a >= 10 ? Math.max(a, Math.round(t * 120), 20) : a;
    super(t, o, i, c, s);
  }
}
const St = /* @__PURE__ */ new Map();
function x(e, t) {
  let o = St.get(e);
  return o || (o = t(), o.userData.shared = !0, St.set(e, o)), o;
}
function d(e, t, o = [0, 0, 0], n, a) {
  const s = new r.Mesh(e, t);
  return s.position.set(o[0], o[1], o[2]), n && s.rotation.set(n[0], n[1], n[2]), a !== void 0 && (typeof a == "number" ? s.scale.setScalar(a) : s.scale.set(a[0], a[1], a[2])), s;
}
const So = new r.Vector3(0, 1, 0);
function b(e, t, o, n, a = n, s = 10) {
  const i = new r.Vector3(...t), l = new r.Vector3(...o).clone().sub(i), w = Math.max(1e-4, l.length()), h = new r.Mesh(new I(a, n, w, s), e);
  return h.position.copy(i).addScaledVector(l, 0.5), h.quaternion.setFromUnitVectors(So, l.normalize()), h;
}
function q(e, t, o, n, a = n) {
  return [b(e, t, o, n, a), d(new p(n, 12, 8), e, t), d(new p(a, 12, 8), e, o)];
}
function j(e, t = 22, o = 0, n = Math.PI * 2) {
  const a = new r.LatheGeometry(e.map(([s, i]) => new r.Vector2(Math.max(1e-4, s), i)), t, o, n);
  return a.computeVertexNormals(), a;
}
function _e(e, t = 7, o = 0.025, n = 28) {
  const a = j(e, n), s = a.attributes.position, i = e[0][1], c = e[e.length - 1][1];
  for (let l = 0; l < s.count; l++) {
    const w = s.getX(l), h = s.getY(l), f = s.getZ(l), u = Math.atan2(f, w), M = 1 - (h - i) / Math.max(1e-4, c - i), m = 1 + Math.sin(u * t) * o * M * M / Math.max(0.05, Math.hypot(w, f));
    s.setX(l, w * m), s.setZ(l, f * m);
  }
  return a.computeVertexNormals(), a;
}
function H0(e, t, o, n = t * 1.6, a = 0) {
  const s = t / 2, i = new r.Shape();
  i.moveTo(-s, 0), i.lineTo(s, 0), i.quadraticCurveTo(s + a, (e - n) * 0.5, s, e - n), i.lineTo(a * 0.5, e), i.lineTo(-s, e - n * 0.6), i.quadraticCurveTo(-s + a, (e - n) * 0.5, -s, 0);
  const c = Math.min(o * 0.45, s * 0.6), l = new r.ExtrudeGeometry(i, { depth: Math.max(1e-3, o - c * 2), bevelEnabled: !0, bevelThickness: c, bevelSize: c * 0.8, bevelSegments: 1, curveSegments: 6 });
  return l.translate(0, 0, -(o - c * 2) / 2), l;
}
function I0(e, t, o = t * 0.4) {
  const n = new r.ExtrudeGeometry(e, { depth: Math.max(1e-3, t - o * 2), bevelEnabled: !0, bevelThickness: o, bevelSize: o, bevelSegments: 2, curveSegments: 10 });
  return n.translate(0, 0, -(t - o * 2) / 2), n;
}
function ie(e, t, o) {
  const n = new r.Shape(), a = -e / 2, s = -t / 2;
  return n.moveTo(a + o, s), n.lineTo(a + e - o, s), n.quadraticCurveTo(a + e, s, a + e, s + o), n.lineTo(a + e, s + t - o), n.quadraticCurveTo(a + e, s + t, a + e - o, s + t), n.lineTo(a + o, s + t), n.quadraticCurveTo(a, s + t, a, s + t - o), n.lineTo(a, s + o), n.quadraticCurveTo(a, s, a + o, s), n;
}
function bt(e, t, o) {
  const n = new r.Shape(), a = t * 4;
  for (let i = 0; i <= a; i++) {
    const c = i / a * Math.PI * 2, l = i % 4 < 2 ? e : e * 0.8;
    i === 0 ? n.moveTo(Math.cos(c) * l, Math.sin(c) * l) : n.lineTo(Math.cos(c) * l, Math.sin(c) * l);
  }
  const s = new r.Path();
  return s.absarc(0, 0, e * 0.3, 0, Math.PI * 2, !0), n.holes.push(s), I0(n, o, o * 0.2);
}
function it(e, t, o = 3, n = 0.012) {
  const a = new r.Shape();
  a.moveTo(0, 0), a.quadraticCurveTo(e * 0.45, t * 0.95, e, t * 0.55);
  for (let s = 0; s < o; s++) {
    const i = e * (1 - s / o), c = e * (1 - (s + 1) / o), l = t * (0.55 - 0.65 * ((s + 1) / o));
    a.quadraticCurveTo((i + c) / 2, l * 0.2 + t * 0.05, c, Math.max(-t * 0.1, l));
  }
  return a.lineTo(0, 0), I0(a, n, n * 0.3);
}
function Ce(e, t, o, n = 0.022, a = 6e-3) {
  const s = new r.Vector3(...t), c = new r.Vector3(...o).clone().sub(s), l = c.length(), w = n * 1.5, h = Math.max(1, Math.round(l / w)), f = new P(n, a, 5, 10), u = new r.Quaternion().setFromUnitVectors(new r.Vector3(1, 0, 0), c.clone().normalize()), M = [];
  for (let m = 0; m < h; m++) {
    const y = new r.Mesh(f, e);
    y.position.copy(s).addScaledVector(c, (m + 0.5) / h), y.quaternion.copy(u), y.rotateX(m % 2 ? Math.PI / 2 : 0), y.scale.set(1.35, 1, 1), M.push(y);
  }
  return M;
}
const Tt = /* @__PURE__ */ new Map();
function bo(e) {
  if (typeof document > "u") return null;
  const t = 256, o = document.createElement("canvas");
  o.width = o.height = t;
  const n = o.getContext("2d");
  if (!n) return null;
  const a = t / 2, s = t * 0.4;
  n.strokeStyle = "#fff", n.fillStyle = "#fff", n.lineCap = "round", n.shadowColor = "rgba(255,255,255,0.9)", n.shadowBlur = 7;
  const i = (u, M, m, y, v = 1) => {
    n.globalAlpha = v, n.lineWidth = M, n.beginPath(), n.arc(a, a, u, m, y), n.stroke();
  }, c = (u, M, m, y, v = 1) => {
    n.globalAlpha = v, n.lineWidth = y, n.beginPath(), n.moveTo(a + Math.cos(m) * u, a + Math.sin(m) * u), n.lineTo(a + Math.cos(m) * M, a + Math.sin(m) * M), n.stroke();
  }, l = (u, M, m) => {
    n.globalAlpha = 1;
    const y = a + Math.cos(M) * u, v = a + Math.sin(M) * u;
    n.beginPath(), n.moveTo(y + Math.cos(M) * m, v + Math.sin(M) * m), n.lineTo(y + Math.cos(M + Math.PI / 2) * m * 0.6, v + Math.sin(M + Math.PI / 2) * m * 0.6), n.lineTo(y - Math.cos(M) * m, v - Math.sin(M) * m), n.lineTo(y - Math.cos(M + Math.PI / 2) * m * 0.6, v - Math.sin(M + Math.PI / 2) * m * 0.6), n.closePath(), n.fill();
  };
  n.shadowBlur = 0;
  const w = n.createRadialGradient(a, a, 0, a, a, s);
  w.addColorStop(0, "rgba(255,255,255,0.0)"), w.addColorStop(0.7, "rgba(255,255,255,0.05)"), w.addColorStop(1, "rgba(255,255,255,0.16)"), n.fillStyle = w, n.beginPath(), n.arc(a, a, s, 0, Math.PI * 2), n.fill(), n.fillStyle = "#fff", n.shadowBlur = 7;
  const h = Math.PI * 2;
  if (e === "glow") {
    n.clearRect(0, 0, t, t), n.shadowBlur = 0;
    const u = n.createRadialGradient(a, a, 0, a, a, t / 2);
    u.addColorStop(0, "rgba(255,255,255,0.95)"), u.addColorStop(0.25, "rgba(255,255,255,0.55)"), u.addColorStop(0.6, "rgba(255,255,255,0.14)"), u.addColorStop(1, "rgba(255,255,255,0)"), n.fillStyle = u, n.fillRect(0, 0, t, t);
  } else if (e === "rune") {
    i(s, 3, 0, h), i(s * 0.9, 1.6, 0, h, 0.75), i(s * 0.62, 2, 0, h, 0.85);
    const u = 14;
    for (let M = 0; M < u; M++) {
      const m = M / u * h, y = s * 0.76, v = a + Math.cos(m) * y, _ = a + Math.sin(m) * y, S = (M * 7 + 3) % 5;
      n.save(), n.translate(v, _), n.rotate(m + Math.PI / 2), n.globalAlpha = 0.95, n.lineWidth = 2, n.beginPath(), n.moveTo(0, -7), n.lineTo(0, 7), S === 0 && (n.moveTo(0, -7), n.lineTo(5, -2)), S === 1 && (n.moveTo(0, -3), n.lineTo(-5, -7), n.moveTo(0, 1), n.lineTo(5, -3)), S === 2 && (n.moveTo(-5, -4), n.lineTo(5, 4)), S === 3 && (n.moveTo(0, -7), n.lineTo(5, -3), n.lineTo(0, 1)), S === 4 && (n.moveTo(-5, 0), n.lineTo(0, -5), n.lineTo(5, 0)), n.stroke(), n.restore();
    }
    n.globalAlpha = 0.7, n.lineWidth = 1.6, n.beginPath();
    for (let M = 0; M <= 7; M++) {
      const m = M * 3 % 7 / 7 * h - Math.PI / 2, y = a + Math.cos(m) * s * 0.6, v = a + Math.sin(m) * s * 0.6;
      M === 0 ? n.moveTo(y, v) : n.lineTo(y, v);
    }
    n.stroke();
    for (let M = 0; M < 4; M++) l(s + 9, M / 4 * h + Math.PI / 4, 6);
  } else if (e === "status")
    for (let u = 0; u < 3; u++) i(s, 4, u / 3 * h + 0.22, (u + 1) / 3 * h - 0.22);
  else if (e === "ally") {
    i(s, 3.5, 0, h), i(s * 0.84, 1.5, 0, h, 0.45);
    for (let u = 0; u < 4; u++) c(s + 3, s + 13, u / 4 * h + Math.PI / 4, 3);
  } else if (e === "elite") {
    i(s, 3, 0, h), i(s * 0.86, 1.5, 0, h, 0.6);
    for (let u = 0; u < 8; u++) c(s * 0.86, s, u / 8 * h, 2, 0.8);
    for (let u = 0; u < 4; u++) l(s + 8, u / 4 * h, 7);
  } else if (e === "boss") {
    i(s, 3.5, 0, h), i(s * 0.82, 2, 0, h, 0.7);
    for (let u = 0; u < 24; u++) c(s * 0.84, s * (u % 3 === 0 ? 0.98 : 0.92), u / 24 * h, u % 3 === 0 ? 2.5 : 1.5, 0.85);
  } else if (e === "upgrade")
    for (let u = 0; u < 18; u++) i(s, 3, u / 18 * h, u / 18 * h + 0.18, 0.9);
  else
    for (let u = 0; u < 4; u++) {
      const M = u / 4 * h + Math.PI / 4;
      i(s, 4, M - 0.32, M + 0.32);
    }
  const f = new r.CanvasTexture(o);
  return f.colorSpace = r.SRGBColorSpace, f.anisotropy = 4, f;
}
function Nt(e) {
  let t = Tt.get(e) ?? null;
  if (!t) {
    try {
      t = bo(e);
    } catch {
      t = null;
    }
    t && Tt.set(e, t);
  }
  return t;
}
function qn() {
  return Nt("glow");
}
function De(e, t, o, n = 0.8) {
  const a = Nt(e), s = t instanceof r.Color ? t.clone() : new r.Color(t);
  if (!a)
    return new r.Mesh(
      new r.RingGeometry(o * 0.9, o, 24),
      new r.MeshBasicMaterial({ color: s, side: r.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: n, depthWrite: !1 })
    );
  const i = o / 0.4 * 1, c = new r.MeshBasicMaterial({
    color: s,
    map: a,
    side: r.DoubleSide,
    forceSinglePass: !0,
    transparent: !0,
    opacity: n,
    depthWrite: !1,
    polygonOffset: !0,
    polygonOffsetFactor: -1
  });
  return new r.Mesh(new r.PlaneGeometry(i, i), c);
}
const kt = /* @__PURE__ */ new Map();
function To(e) {
  if (typeof document > "u") return null;
  const t = 128, o = document.createElement("canvas");
  o.width = o.height = t;
  const n = o.getContext("2d");
  if (!n) return null;
  n.strokeStyle = "#fff", n.fillStyle = "#fff", n.lineCap = "square";
  const a = 10;
  if (e === "danger") {
    n.save(), n.beginPath(), n.rect(a, a, t - 2 * a, t - 2 * a), n.clip(), n.globalAlpha = 0.28, n.lineWidth = 3;
    for (let c = -t; c < t * 2; c += 16)
      n.beginPath(), n.moveTo(c, 0), n.lineTo(c - t, t), n.stroke();
    n.restore(), n.globalAlpha = 0.55, n.lineWidth = 2, n.strokeRect(a, a, t - 2 * a, t - 2 * a), n.globalAlpha = 1, n.lineWidth = 5;
    const i = 20;
    for (const [c, l, w, h] of [[a, a, 1, 1], [t - a, a, -1, 1], [a, t - a, 1, -1], [t - a, t - a, -1, -1]])
      n.beginPath(), n.moveTo(c + w * i, l), n.lineTo(c, l), n.lineTo(c, l + h * i), n.stroke();
  } else if (e === "hover") {
    n.lineWidth = 4;
    const i = 22;
    for (const [c, l, w, h] of [[a, a, 1, 1], [t - a, a, -1, 1], [a, t - a, 1, -1], [t - a, t - a, -1, -1]])
      n.beginPath(), n.moveTo(c + w * i, l), n.lineTo(c, l), n.lineTo(c, l + h * i), n.stroke();
  } else if (e === "aoe")
    n.globalAlpha = 0.14, n.fillRect(a, a, t - 2 * a, t - 2 * a), n.globalAlpha = 0.85, n.lineWidth = 3, n.setLineDash([10, 8]), n.strokeRect(a, a, t - 2 * a, t - 2 * a);
  else if (e === "hazard_cracked") {
    const i = t / 2;
    n.globalAlpha = 0.22, n.fillRect(a, a, t - 2 * a, t - 2 * a), n.globalAlpha = 0.92, n.lineWidth = 3, n.strokeRect(a, a, t - 2 * a, t - 2 * a), n.lineCap = "round";
    const c = 6;
    for (let l = 0; l < c; l++) {
      const w = l / c * Math.PI * 2 + 0.28, h = t * 0.2, f = t * 0.39;
      n.lineWidth = 2.6, n.beginPath(), n.moveTo(i, i), n.lineTo(i + Math.cos(w + 0.14) * h, i + Math.sin(w + 0.14) * h), n.lineTo(i + Math.cos(w - 0.08) * f, i + Math.sin(w - 0.08) * f), n.stroke();
    }
  } else if (e === "hazard_rune") {
    const i = t / 2, c = t * 0.34;
    n.globalAlpha = 0.92, n.lineWidth = 3, n.beginPath(), n.arc(i, i, c, 0, Math.PI * 2), n.stroke(), n.globalAlpha = 0.65, n.lineWidth = 1.8, n.beginPath(), n.arc(i, i, c * 0.68, 0, Math.PI * 2), n.stroke(), n.globalAlpha = 0.95, n.lineWidth = 2.5;
    for (let l = 0; l < 4; l++) {
      const w = l / 4 * Math.PI * 2, h = i + Math.cos(w) * c, f = i + Math.sin(w) * c;
      n.beginPath(), n.moveTo(h + Math.cos(w) * 9, f + Math.sin(w) * 9), n.lineTo(h + Math.cos(w + 2.4) * 7, f + Math.sin(w + 2.4) * 7), n.moveTo(h + Math.cos(w) * 9, f + Math.sin(w) * 9), n.lineTo(h + Math.cos(w - 2.4) * 7, f + Math.sin(w - 2.4) * 7), n.stroke();
    }
  } else
    n.globalAlpha = 1, n.beginPath(), n.moveTo(t / 2, t / 2 - 14), n.lineTo(t / 2 + 10, t / 2), n.lineTo(t / 2, t / 2 + 14), n.lineTo(t / 2 - 10, t / 2), n.closePath(), n.fill();
  const s = new r.CanvasTexture(o);
  return s.colorSpace = r.SRGBColorSpace, s.anisotropy = 4, s;
}
function Un(e, t, o = 1, n = 0.7) {
  let a = kt.get(e) ?? null;
  if (!a) {
    try {
      a = To(e);
    } catch {
      a = null;
    }
    a && kt.set(e, a);
  }
  const s = new r.MeshBasicMaterial({
    color: new r.Color(t),
    map: a ?? void 0,
    side: r.DoubleSide,
    forceSinglePass: !0,
    transparent: !0,
    opacity: a ? n : n * 0.4,
    depthWrite: !1,
    polygonOffset: !0,
    polygonOffsetFactor: -1
  });
  return new r.Mesh(new r.PlaneGeometry(o, o), s);
}
let Be;
function ko() {
  if (typeof document > "u") return null;
  const e = 128, t = document.createElement("canvas");
  t.width = t.height = e;
  const o = t.getContext("2d");
  if (!o) return null;
  o.fillStyle = "#fff", o.shadowColor = "rgba(255, 255, 255, 0.7)", o.shadowBlur = 5;
  const n = (s, i, c) => {
    o.save(), o.translate(s, i), o.rotate(c), o.beginPath(), o.moveTo(0, -21), o.bezierCurveTo(10, -21, 12, -10, 10, -1), o.bezierCurveTo(8, 3, 5, 4, 0, 4), o.bezierCurveTo(-5, 4, -8, 3, -10, -1), o.bezierCurveTo(-12, -10, -10, -21, 0, -21), o.closePath(), o.fill(), o.beginPath(), o.moveTo(-7, 9), o.lineTo(7, 9), o.quadraticCurveTo(8, 19, 0, 20), o.quadraticCurveTo(-8, 19, -7, 9), o.closePath(), o.fill(), o.restore();
  };
  n(e * 0.36, e * 0.42, -0.1), n(e * 0.64, e * 0.58, 0.1);
  const a = new r.CanvasTexture(t);
  return a.colorSpace = r.SRGBColorSpace, a.anisotropy = 4, a;
}
function Nn(e, t = 0.6, o = 0, n = !1) {
  if (Be === void 0)
    try {
      Be = ko();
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
  return i.rotation.order = "YXZ", i.rotation.x = -Math.PI / 2, i.rotation.y = o, n && (i.scale.x = -1), i;
}
function Go(e) {
  let t = e >>> 0 || 1;
  return () => {
    t |= 0, t = t + 1831565813 | 0;
    let o = Math.imul(t ^ t >>> 15, 1 | t);
    return o = o + Math.imul(o ^ o >>> 7, 61 | o) ^ o, ((o ^ o >>> 14) >>> 0) / 4294967296;
  };
}
const ce = /* @__PURE__ */ new Map();
function ye(e, t, o, n, a) {
  const s = new Uint8Array(e * e * 4), i = new Uint8Array(e * e * 4), c = (w, h) => {
    const f = (w % e + e) % e, u = (h % e + e) % e;
    return t[u * e + f];
  };
  for (let w = 0; w < e; w++)
    for (let h = 0; h < e; h++) {
      const f = c(h - 1, w), u = c(h + 1, w), M = c(h, w - 1), m = c(h, w + 1), y = (f - u) * a, v = (M - m) * a, _ = 1, S = Math.hypot(y, v, _) || 1, C = (w * e + h) * 4;
      s[C] = Math.round((y / S * 0.5 + 0.5) * 255), s[C + 1] = Math.round((v / S * 0.5 + 0.5) * 255), s[C + 2] = Math.round((_ / S * 0.5 + 0.5) * 255), s[C + 3] = 255;
      const z = c(h, w), A = Math.max(0.08, Math.min(1, o + (0.5 - z) * n)), T = Math.round(A * 255);
      i[C] = i[C + 1] = i[C + 2] = T, i[C + 3] = 255;
    }
  const l = (w) => {
    const h = new r.DataTexture(w, e, e, r.RGBAFormat);
    return h.wrapS = h.wrapT = r.RepeatWrapping, h.magFilter = r.LinearFilter, h.minFilter = r.LinearMipmapLinearFilter, h.generateMipmaps = !0, h.needsUpdate = !0, h;
  };
  return {
    normal: l(s),
    roughness: l(i)
  };
}
function Ao(e) {
  const t = ce.get(e);
  if (t) return t;
  const o = 128, n = new Float32Array(o * o), a = Go(
    e === "metal" ? 101 : e === "wood" ? 202 : e === "leather" ? 303 : e === "stone" ? 404 : e === "bone" ? 505 : 606
  );
  if (e === "metal") {
    for (let c = 0; c < o; c++) {
      const l = (a() - 0.5) * 0.08;
      for (let w = 0; w < o; w++) {
        const h = w / o * Math.PI * 2, f = c / o * Math.PI * 2, u = Math.sin(h * 4 + Math.cos(f * 3)) * Math.cos(f * 5 + Math.sin(h * 2)) * 0.14;
        n[c * o + w] = 0.55 + u + l + (a() - 0.5) * 0.05;
      }
    }
    for (let c = 0; c < 28; c++) {
      let l = a() * o, w = a() * o;
      const h = (a() - 0.5) * 1.4, f = 8 + a() * 24;
      for (let u = 0; u < f; u++) {
        const M = (Math.floor(l) % o + o) % o, m = (Math.floor(w) % o + o) % o;
        n[m * o + M] -= 0.25, l += Math.cos(h), w += Math.sin(h);
      }
    }
    const i = ye(o, n, 0.42, 0.34, 1.8);
    return ce.set(e, i), i;
  }
  if (e === "wood") {
    const i = new Float32Array(o);
    for (let l = 0; l < o; l++) i[l] = a();
    for (let l = 0; l < o; l++)
      for (let w = 0; w < o; w++) {
        const h = w / o, f = l / o, u = Math.sin(h * Math.PI * 4) * 0.025 + Math.cos(h * Math.PI * 2 + f * 6) * 0.015, M = (Math.floor((f + u) * o) % o + o) % o, m = Math.pow(Math.abs(Math.sin((f + u) * 16 * Math.PI + i[M] * 2)), 8);
        n[l * o + w] = 0.65 - m * 0.35 + (i[M] - 0.5) * 0.14 + (a() - 0.5) * 0.04;
      }
    const c = ye(o, n, 0.82, 0.24, 2.2);
    return ce.set(e, c), c;
  }
  if (e === "leather") {
    for (let c = 0; c < o; c++)
      for (let l = 0; l < o; l++) {
        const w = l / o * Math.PI * 2, h = c / o * Math.PI * 2, f = Math.sin(w * 11 + Math.sin(h * 7)) * Math.cos(h * 11 + Math.cos(w * 5)) * 0.18, u = Math.abs(Math.sin(w * 3 + h * 2)) < 0.08 ? -0.18 : 0;
        n[c * o + l] = 0.55 + f + u + (a() - 0.5) * 0.08;
      }
    const i = ye(o, n, 0.78, 0.26, 2);
    return ce.set(e, i), i;
  }
  if (e === "bone") {
    for (let c = 0; c < o; c++)
      for (let l = 0; l < o; l++) {
        const w = l / o * Math.PI * 2, h = c / o * Math.PI * 2, f = Math.sin(w * 14) * 0.08 + Math.cos(h * 4) * 0.06, u = a() < 0.03 ? -0.25 : 0;
        n[c * o + l] = 0.6 + f + u + (a() - 0.5) * 0.06;
      }
    const i = ye(o, n, 0.64, 0.28, 1.5);
    return ce.set(e, i), i;
  }
  if (e === "cloth") {
    for (let c = 0; c < o; c++)
      for (let l = 0; l < o; l++) {
        const w = Math.sin(l / o * Math.PI * 32) * 0.12, h = Math.sin(c / o * Math.PI * 32) * 0.12;
        n[c * o + l] = 0.55 + w + h + (a() - 0.5) * 0.05;
      }
    const i = ye(o, n, 0.88, 0.16, 1.4);
    return ce.set(e, i), i;
  }
  for (let i = 0; i < o; i++)
    for (let c = 0; c < o; c++) {
      const l = c / o * Math.PI * 2, w = i / o * Math.PI * 2, h = Math.sin(l * 5 + Math.cos(w * 4) * 1.5) * Math.cos(w * 6 + Math.sin(l * 3) * 1.5) * 0.22, f = (a() - 0.5) * 0.16;
      n[i * o + c] = 0.55 + h + f;
    }
  const s = ye(o, n, 0.88, 0.22, 2.4);
  return ce.set(e, s), s;
}
function n0(e, t, o, n = {}) {
  return x(`pbr_${e}`, () => {
    const a = Ao(t), s = n.normalScale ?? (t === "metal" ? 0.35 : t === "cloth" ? 0.3 : 0.55);
    return new r.MeshStandardMaterial({
      color: o,
      normalMap: a.normal,
      normalScale: new r.Vector2(s, s),
      roughnessMap: a.roughness,
      roughness: n.roughness ?? (t === "metal" ? 0.85 : 1),
      metalness: n.metalness ?? (t === "metal" ? 0.78 : 0.04),
      ...n.emissive !== void 0 ? { emissive: n.emissive, emissiveIntensity: n.emissiveIntensity ?? 0.5 } : {}
    });
  });
}
function Yt(e) {
  const t = e.toLowerCase();
  return t.includes("staff") || t.includes("rod") ? "staff" : t.includes("bow") ? "bow" : t.includes("dagger") || t.includes("dirk") || t.includes("sai") || t.includes("shiv") ? "dagger" : t.includes("rapier") || t.includes("foil") || t.includes("sabre") ? "rapier" : t.includes("greatsword") || t.includes("claymore") ? "greatsword" : t.includes("axe") || t.includes("halberd") || t.includes("cleaver") ? "axe" : t.includes("hammer") || t.includes("maul") ? "hammer" : t.includes("mace") || t.includes("flail") || t.includes("cudgel") || t.includes("morningstar") ? "mace" : t.includes("glaive") ? "glaive" : t.includes("spear") || t.includes("lance") || t.includes("pike") ? "spear" : "sword";
}
function Co(e, t, o, n = !1) {
  const a = new r.Shape();
  return n ? (a.moveTo(-e * 0.5, -t * 0.45), a.quadraticCurveTo(-e * 0.18, -t * 0.14, 0, -t * 0.16), a.quadraticCurveTo(e * 0.18, -t * 0.14, e * 0.5, -t * 0.45), a.quadraticCurveTo(e * 0.62, 0, e * 0.5, t * 0.45), a.quadraticCurveTo(e * 0.18, t * 0.14, 0, t * 0.16), a.quadraticCurveTo(-e * 0.18, t * 0.14, -e * 0.5, t * 0.45), a.quadraticCurveTo(-e * 0.62, 0, -e * 0.5, -t * 0.45)) : (a.moveTo(-e * 0.12, -t * 0.22), a.lineTo(e * 0.1, -t * 0.18), a.quadraticCurveTo(e * 0.35, -t * 0.25, e * 0.62, -t * 0.5), a.quadraticCurveTo(e * 0.78, 0, e * 0.62, t * 0.5), a.quadraticCurveTo(e * 0.35, t * 0.25, e * 0.1, t * 0.18), a.lineTo(-e * 0.12, t * 0.22), a.lineTo(-e * 0.24, 0.06), a.lineTo(-e * 0.24, -0.06), a.closePath()), I0(a, o, o * 0.38);
}
function Bo(e, t, o) {
  const n = new r.Shape();
  return n.moveTo(-t * 0.35, 0), n.lineTo(t * 0.35, 0), n.quadraticCurveTo(t * 0.65, e * 0.55, t * 0.22, e * 0.88), n.lineTo(0, e), n.quadraticCurveTo(-t * 0.28, e * 0.65, -t * 0.35, 0), I0(n, o, o * 0.38);
}
function Ee(e) {
  const t = new r.Group(), o = Yt(e.templateId), n = e.level ?? 0, a = e.isArtifact ?? e.templateId.startsWith("artifact_"), s = n >= 2 || a, i = n >= 1 || a, c = e.tintHex !== void 0 && n === 0 && !a ? n0(`wp_tint_${e.tintHex}`, "metal", e.tintHex, { metalness: 0.72, roughness: 0.38 }) : n0("wp_steel", "metal", 11845321, { metalness: 0.82, roughness: 0.32 }), l = n0("wp_dark_steel", "metal", 5397350, { metalness: 0.76, roughness: 0.44 }), w = n0("wp_ash_wood", "wood", 6044706, { metalness: 0.02, roughness: 0.84 }), h = n0("wp_leather_grip", "leather", 3875606, { metalness: 0.04, roughness: 0.86 }), f = s ? n0("wp_gold_trim", "metal", 14067266, { metalness: 0.86, roughness: 0.26 }) : n0("wp_bronze_trim", "metal", 10187320, { metalness: 0.76, roughness: 0.38 }), u = a ? x("wp_gem_artifact", () => new r.MeshStandardMaterial({ color: 16096779, emissive: 14251782, emissiveIntensity: 0.85, roughness: 0.18, metalness: 0.3 })) : x("wp_gem_rare", () => new r.MeshStandardMaterial({ color: 3718648, emissive: 165063, emissiveIntensity: 0.6, roughness: 0.2, metalness: 0.3 })), M = (m = 0.13, y = 0.021, v = -0.02) => {
    const _ = d(new I(y, y * 1.06, m, 10), h, [0, v, 0]), S = v - m / 2 - 0.022, C = d(
      s ? new r.OctahedronGeometry(y * 1.65, 0) : new p(y * 1.45, 10, 8),
      f,
      [0, S, 0],
      void 0,
      [1, 0.85, 0.95]
    );
    if (t.add(_, C), i)
      for (const z of [-m * 0.25, m * 0.25])
        t.add(d(new P(y * 1.08, 5e-3, 6, 12), f, [0, v + z, 0], [Math.PI / 2, 0, 0]));
  };
  if (e.templateId === "studded_gloves") {
    t.name = "studded_gloves", t.add(d(new g(0.16, 0.2, 0.1), h, [0, 0.08, 0])), t.add(d(new g(0.18, 0.065, 0.11), l, [0, -0.015, 0]));
    for (let m = 0; m < 4; m++)
      t.add(d(new p(0.03, 8, 6), h, [-0.06 + m * 0.04, 0.19, 0])), t.add(d(new p(0.012, 8, 6), c, [-0.06 + m * 0.04, 0.13, 0.055]));
    t.add(d(new p(0.045, 8, 6), h, [0.105, 0.07, 0]));
  } else if (o === "staff") {
    const m = d(new I(0.022, 0.028, 0.92, 10), w, [0, 0.06, 0]), y = d(new I(0.028, 0.028, 0.18, 10), h, [0, 0, 0]), v = d(new I(0.036, 0.026, 0.1, 10), f, [0, 0.48, 0]), _ = d(new k(0.026, 0.07, 8), l, [0, -0.43, 0], [Math.PI, 0, 0]);
    for (const z of [-1, 1]) {
      const A = d(new g(0.016, 0.13, 0.018), f, [z * 0.052, 0.56, 0], [0, 0, z * 0.25]);
      t.add(A);
    }
    const S = d(new r.OctahedronGeometry(0.078, s ? 1 : 0), a ? u : x("wp_staff_orb", () => new r.MeshStandardMaterial({ color: 6333946, emissive: 2450411, emissiveIntensity: 0.7, roughness: 0.22 })), [0, 0.6, 0]), C = new r.Object3D();
    C.name = "projectileTip", C.position.set(0, 0.64, 0), t.add(m, y, v, _, S, C), s && t.add(d(new P(0.11, 0.011, 6, 16), f, [0, 0.6, 0], [0.65, 0.3, 0]));
  } else if (o === "dagger") {
    M(0.1, 0.018, -0.02);
    const m = d(new g(0.11, 0.022, 0.036), f, [0, 0.036, 0]), y = d(H0(0.28, 0.048, 0.015, 0.095, s ? 0.014 : 0), c, [0, 0.046, 0]);
    t.add(m, y), i && t.add(d(new g(0.014, 0.12, 0.018), l, [0, 0.14, 0]));
  } else if (o === "rapier") {
    M(0.12, 0.018, -0.02);
    const m = d(new P(0.055, 0.011, 6, 14, Math.PI * 1.4), f, [0, 0.04, 0.015], [0, Math.PI / 2, -0.4]), y = d(new g(0.16, 0.018, 0.024), f, [0, 0.042, 0]), v = d(H0(0.56, 0.032, 0.012, 0.12), c, [0, 0.05, 0]);
    t.add(m, y, v);
  } else if (o === "greatsword" || o === "sword") {
    const m = o === "greatsword";
    M(m ? 0.17 : 0.12, m ? 0.022 : 0.019, m ? -0.04 : -0.02);
    const y = m ? 0.055 : 0.045, v = m ? 0.24 : 0.18, _ = d(new g(v, 0.03, 0.044), f, [0, y, 0]);
    for (const T of [-1, 1])
      t.add(d(new k(0.018, 0.045, 6), f, [T * (v * 0.5 + 0.012), y + 0.01, 0], [0, 0, -T * 1.2]));
    const S = m ? 0.72 : 0.5, C = m ? 0.095 : 0.068, z = d(H0(S, C, m ? 0.022 : 0.018, C * 1.7), c, [0, y + 0.01, 0]), A = d(new g(C * 0.24, S * 0.62, m ? 0.025 : 0.02), l, [0, y + S * 0.34, 0]);
    t.add(_, z, A), s && t.add(d(new r.OctahedronGeometry(0.024, 0), u, [0, y, 0.022]));
  } else if (o === "axe") {
    const m = d(new I(0.022, 0.025, 0.62, 10), w, [0, 0.14, 0]), y = d(new I(0.027, 0.027, 0.16, 10), h, [0, -0.02, 0]), v = d(new I(0.034, 0.032, 0.07, 10), f, [0, 0.39, 0]), _ = d(Co(0.22, 0.21, 0.032, s), c, [0.02, 0.39, 0]), S = d(new k(0.022, 0.08, 6), l, [0, 0.48, 0]);
    t.add(m, y, v, _, S), i && t.add(d(new k(0.025, 0.06, 8), f, [0, -0.19, 0], [Math.PI, 0, 0]));
  } else if (o === "hammer") {
    const m = d(new I(0.023, 0.026, 0.64, 10), w, [0, 0.15, 0]), y = d(new I(0.028, 0.028, 0.16, 10), h, [0, -0.02, 0]), v = d(new I(0.036, 0.034, 0.09, 10), f, [0, 0.4, 0]), _ = d(new g(0.21, 0.11, 0.11), l, [0, 0.41, 0]), S = d(new g(0.04, 0.125, 0.125), c, [0.1, 0.41, 0]), C = d(new k(0.032, 0.11, 6), c, [-0.14, 0.41, 0], [0, 0, Math.PI / 2]);
    t.add(m, y, v, _, S, C), s && t.add(d(new k(0.026, 0.075, 6), f, [0, 0.5, 0]));
  } else if (o === "mace") {
    const m = d(new I(0.022, 0.024, 0.54, 10), w, [0, 0.12, 0]), y = d(new I(0.027, 0.027, 0.15, 10), h, [0, -0.02, 0]), v = d(new p(0.032, 10, 8), f, [0, -0.15, 0]), _ = d(new I(0.04, 0.032, 0.13, 10), l, [0, 0.36, 0]);
    t.add(m, y, v, _);
    const S = s ? 6 : 4;
    for (let C = 0; C < S; C++) {
      const z = C / S * Math.PI * 2, A = d(new g(0.014, 0.135, 0.055), c, [Math.sin(z) * 0.042, 0.36, Math.cos(z) * 0.042], [0, z, 0]);
      t.add(A);
    }
    t.add(d(new k(0.026, 0.07, 6), f, [0, 0.45, 0]));
  } else if (o === "spear" || o === "glaive") {
    const m = d(new I(0.02, 0.022, 0.94, 10), w, [0, 0.2, 0]), y = d(new I(0.025, 0.025, 0.18, 10), h, [0, 0, 0]), v = d(new I(0.028, 0.023, 0.08, 10), f, [0, 0.65, 0]), _ = o === "glaive" ? d(Bo(0.32, 0.085, 0.018), c, [0, 0.68, 0]) : d(H0(0.26, 0.068, 0.02, 0.18), c, [0, 0.68, 0]), S = d(new k(0.022, 0.06, 6), l, [0, -0.29, 0], [Math.PI, 0, 0]);
    t.add(m, y, v, _, S);
  } else if (o === "bow") {
    const m = [[0, 0.24, -0.11], [0, 0.14, -0.03], [0, 0, 0], [0, -0.14, -0.03], [0, -0.24, -0.11]];
    for (let v = 0; v < 4; v++)
      t.add(b(w, m[v], m[v + 1], v === 0 || v === 3 ? 0.013 : 0.022, 0.022));
    t.add(d(new I(0.026, 0.026, 0.1, 10), h, [0, 0, 0])), t.add(b(x("wp_bowstring", () => new r.MeshStandardMaterial({ color: 15067115, roughness: 0.5 })), m[0], m[4], 4e-3, 4e-3, 5));
    const y = new r.Object3D();
    if (y.name = "projectileTip", y.position.set(0, 0, 0.08), t.add(y), s)
      for (const v of [m[0], m[4]])
        t.add(d(new p(0.018, 8, 6), f, v));
  }
  return e.scale && e.scale !== 1 && t.scale.setScalar(e.scale), t;
}
function Ro(e, t) {
  const o = new r.Group(), n = e >= 4 ? n0("armor_gold_trim", "metal", 13936194, { metalness: 0.84, roughness: 0.28 }) : n0("armor_bronze_trim", "metal", 10252856, { metalness: 0.72, roughness: 0.38 }), a = n0("armor_leather_strap", "leather", 4335896, { metalness: 0.04, roughness: 0.86 }), s = d(
    j([[0.105, 0.04], [0.115, 0.09], [0.145, 0.18], [0.135, 0.27], [0.085, 0.3]], 16),
    t,
    [0, 0, 0],
    void 0,
    [1.1, 1, 0.74]
  ), i = d(new P(0.105, 0.018, 8, 16), n, [0, 0.285, 0], [Math.PI / 2, 0, 0], [1.05, 0.78, 1]), c = d(new P(0.118, 0.016, 8, 16), a, [0, 0.09, 0], [Math.PI / 2, 0, 0], [1.08, 0.76, 1]), l = d(new g(0.045, 0.036, 0.025), n, [0, 0.09, 0.09]);
  o.add(s, i, c, l);
  for (const w of [-1, 1]) {
    const h = d(new p(0.072 + e * 4e-3, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), t, [w * 0.145, 0.26, 0], [0, 0, -w * 0.25], [1.05, 0.8, 0.95]);
    if (o.add(h), e >= 3) {
      const f = d(new P(0.068, 0.01, 6, 12, Math.PI), n, [w * 0.145, 0.23, 0], [0.4, w * 0.2, -w * 0.25]);
      o.add(f);
    }
  }
  return o;
}
function zo(e, t) {
  if (!e.startsWith("artifact_")) return null;
  const o = new r.Group(), n = x("legendary_iron", () => new r.MeshStandardMaterial({ color: 4474962, metalness: 0.7, roughness: 0.45 })), a = x("legendary_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), s = x("legendary_dark", () => new r.MeshStandardMaterial({ color: 3156524, roughness: 0.8 })), i = (l, w, h, f, u, M, m = 0) => o.add(d(new g(l, w, h), f, [u, M, m])), c = (l, w, h, f, u, M, m = 0) => o.add(d(new I(l, w, h, 12), f, [u, M, m]));
  switch (e) {
    case "artifact_stormglass":
      o.add(d(j([[0, 0.025], [0.1, 0.025], [0.13, 0.09], [0.1, 0.19], [0.045, 0.26], [0.045, 0.31]], 16), t)), c(0.055, 0.05, 0.035, n, 0, 0.32), i(0.025, 0.13, 0.015, a, 0, 0.14, 0.11);
      break;
    case "artifact_gloamreaver":
      c(0.14, 0.14, 0.045, s, 0, 0.055), o.add(d(new P(0.12, 0.014, 6, 20), t, [0, 0.08, 0], [Math.PI / 2, 0, 0])), o.add(d(new P(0.065, 0.025, 6, 16, Math.PI * 1.3), t, [0, 0.085, 0], [Math.PI / 2, 0, -0.4]));
      break;
    case "artifact_governor":
      c(0.12, 0.12, 0.055, a, 0, 0.07);
      for (let l = 0; l < 8; l++) {
        const w = l * Math.PI / 4;
        o.add(d(new g(0.05, 0.055, 0.045), a, [Math.cos(w) * 0.13, 0.07, Math.sin(w) * 0.13], [0, -w, 0]));
      }
      c(0.045, 0.045, 0.025, t, 0, 0.11);
      break;
    case "artifact_prism":
      o.add(d(new r.ConeGeometry(0.17, 0.32, 3), t, [0, 0.18, 0], [0, Math.PI / 6, 0]));
      break;
    case "artifact_emberbox":
      i(0.27, 0.18, 0.2, s, 0, 0.12), i(0.29, 0.045, 0.22, a, 0, 0.23), i(0.055, 0.065, 0.025, t, 0, 0.15, 0.11);
      break;
    case "artifact_brinkdancer":
      i(0.3, 0.035, 0.12, t, 0, 0.055), o.add(d(new g(0.08, 0.035, 0.2), t, [-0.04, 0.065, 0.1], [0, -0.45, 0])), c(0.04, 0.04, 0.025, a, 0, 0.08);
      break;
    case "artifact_emberwake":
      c(0.1, 0.12, 0.05, n, 0, 0.04), c(0.085, 0.1, 0.2, t, 0, 0.16), c(0.11, 0.085, 0.035, n, 0, 0.275), o.add(d(new P(0.075, 0.012, 6, 14, Math.PI), a, [0, 0.29, 0]));
      for (const l of [-0.065, 0.065]) i(0.018, 0.2, 0.018, n, l, 0.16, 0.055);
      break;
    case "artifact_mirrorcloth":
      i(0.25, 0.045, 0.29, t, 0, 0.06), i(0.025, 0.012, 0.23, a, -0.07, 0.09), i(0.025, 0.012, 0.23, a, 0.07, 0.09);
      break;
    case "artifact_ascetic":
      o.add(d(j([[0, 0.025], [0.07, 0.025], [0.12, 0.06], [0.15, 0.14], [0.13, 0.14], [0.1, 0.08], [0, 0.065]], 16), t));
      break;
    default:
      return null;
  }
  return o.name = `ground:${e}`, o;
}
const Lo = /* @__PURE__ */ new Set(["artifact_chains", "artifact_hourglass", "artifact_chalice", "artifact_horn", "artifact_bell", "artifact_lantern", "artifact_censer", "spirit_bow", "holy_tome", "cloak_of_shadows", "lore_page", "throwing_knife", "fishing_spear", "pickaxe", "throwing_bola", "smoke_bomb", "caltrops", "pack_strap", "awakening_spark", "quest_keepsake"]);
function Do(e, t) {
  if (!Lo.has(e) && !e.startsWith("seed_") && !e.startsWith("rune_")) return null;
  const o = new r.Group();
  o.name = `ground:${e}`;
  const n = x("special_item_iron", () => new r.MeshStandardMaterial({ color: 4474962, metalness: 0.7, roughness: 0.45 })), a = x("special_item_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), s = x("special_item_dark", () => new r.MeshStandardMaterial({ color: 3156524, roughness: 0.8 })), i = (l, w, h, f, u, M, m = 0) => o.add(d(new g(l, w, h), f, [u, M, m])), c = (l, w, h, f, u, M, m = 0) => o.add(d(new I(l, w, h, 12), f, [u, M, m]));
  if (e.startsWith("seed_"))
    return o.add(d(new p(0.11, 10, 8), t, [0, 0.1, 0], [0, 0, 0.4], [0.7, 1.15, 0.7])), o.add(d(new p(0.045, 8, 6), s, [0.045, 0.2, 0], [0, 0, -0.6], [0.55, 1, 0.35])), o;
  if (e.startsWith("rune_"))
    return o.add(d(new r.DodecahedronGeometry(0.13, 0), t, [0, 0.1, 0], void 0, [1, 0.65, 0.9])), i(0.022, 0.012, 0.12, a, 0, 0.19), i(0.08, 0.012, 0.02, a, 0, 0.19, 0.02), o;
  switch (e) {
    case "pack_strap":
      o.add(d(new P(0.1, 0.025, 6, 16), s, [0, 0.06, 0], [Math.PI / 2, 0, 0], [1.3, 0.75, 1])), i(0.06, 0.025, 0.04, a, 0.12, 0.07);
      break;
    case "awakening_spark":
      o.add(d(new r.OctahedronGeometry(0.12, 0), t, [0, 0.16, 0], void 0, [0.7, 1.5, 0.7]));
      break;
    case "quest_keepsake":
      c(0.11, 0.11, 0.045, a, 0, 0.06), c(0.075, 0.075, 0.012, t, 0, 0.09), o.add(d(new P(0.035, 0.01, 6, 12), a, [0, 0.075, -0.13], [Math.PI / 2, 0, 0]));
      break;
    case "artifact_chains":
      for (let l = 0; l < 4; l++) o.add(d(new P(0.055, 0.012, 6, 12), t, [-0.12 + l * 0.075, 0.075, 0], [l % 2 ? Math.PI / 3 : Math.PI / 2, 0, 0]));
      break;
    case "artifact_hourglass":
      c(0.105, 0.105, 0.025, a, 0, 0.035), c(0.105, 0.105, 0.025, a, 0, 0.29), o.add(d(new r.ConeGeometry(0.085, 0.12, 12), t, [0, 0.105, 0])), o.add(d(new r.ConeGeometry(0.085, 0.12, 12), t, [0, 0.22, 0], [Math.PI, 0, 0]));
      break;
    case "artifact_chalice":
      c(0.085, 0.085, 0.025, a, 0, 0.035), c(0.025, 0.035, 0.1, a, 0, 0.095), o.add(d(j([[0, 0.14], [0.06, 0.14], [0.1, 0.2], [0.11, 0.27], [0.09, 0.27], [0.07, 0.2], [0, 0.18]], 16), t));
      break;
    case "artifact_horn":
      o.add(d(new r.ConeGeometry(0.11, 0.28, 12, 1, !0), t, [0, 0.13, 0], [0, 0, -0.8])), o.add(d(new P(0.105, 0.012, 6, 16), a, [0.1, 0.23, 0], [0, 0, -0.8]));
      break;
    case "artifact_bell":
      o.add(d(j([[0, 0.04], [0.13, 0.04], [0.1, 0.09], [0.075, 0.22], [0.035, 0.26], [0, 0.26]], 16), t)), o.add(d(new P(0.035, 0.01, 6, 12), a, [0, 0.28, 0]));
      break;
    case "artifact_lantern":
    case "artifact_censer":
      c(0.1, 0.12, 0.045, n, 0, 0.04), c(0.09, 0.1, 0.16, t, 0, 0.14), c(0.11, 0.08, 0.045, n, 0, 0.24), o.add(d(new P(0.075, 0.012, 6, 14, Math.PI), a, [0, 0.265, 0]));
      for (const l of [-0.065, 0.065]) i(0.018, 0.15, 0.018, n, l, 0.14, 0.06);
      break;
    case "spirit_bow":
      o.add(d(new P(0.16, 0.015, 6, 20, Math.PI), t, [0, 0.1, 0], [Math.PI / 2, 0, 0])), i(0.018, 0.018, 0.31, a, -2e-3, 0.1);
      break;
    case "holy_tome":
      i(0.23, 0.07, 0.29, t, 0, 0.065), i(0.025, 0.015, 0.25, a, -0.08, 0.11), i(0.025, 0.015, 0.14, a, 0.03, 0.11), i(0.1, 0.015, 0.025, a, 0.03, 0.11);
      break;
    case "cloak_of_shadows":
      i(0.27, 0.05, 0.3, t, 0, 0.055), o.add(d(new p(0.09, 10, 8), t, [0, 0.1, -0.09], void 0, [1, 0.5, 0.8]));
      break;
    case "lore_page":
      i(0.22, 0.015, 0.29, t, 0, 0.03);
      for (let l = 0; l < 3; l++) i(0.13 - l * 0.02, 6e-3, 0.01, s, 0, 0.041, -0.07 + l * 0.06);
      break;
    case "throwing_knife":
    case "fishing_spear": {
      const l = e === "fishing_spear";
      o.add(d(new I(0.012, 0.015, l ? 0.4 : 0.13, 8), s, [0, 0.07, 0], [Math.PI / 2, 0, 0])), o.add(d(new r.ConeGeometry(l ? 0.035 : 0.05, l ? 0.12 : 0.2, 4), t, [0, 0.07, l ? -0.24 : -0.13], [-Math.PI / 2, 0, 0]));
      break;
    }
    case "pickaxe":
      o.add(d(new I(0.018, 0.022, 0.42, 8), s, [0, 0.06, 0], [Math.PI / 2, 0, 0]));
      for (const l of [-1, 1]) o.add(d(new r.ConeGeometry(0.045, 0.19, 8), t, [l * 0.095, 0.07, -0.17], [0, 0, -l * Math.PI / 2]));
      break;
    case "throwing_bola":
      for (const l of [-0.12, 0.12]) o.add(d(new p(0.055, 10, 8), t, [l, 0.07, 0]));
      o.add(d(new I(9e-3, 9e-3, 0.24, 6), s, [0, 0.07, 0], [0, 0, Math.PI / 2]));
      break;
    case "smoke_bomb":
      o.add(d(new p(0.11, 12, 8), s, [0, 0.12, 0])), o.add(d(new I(0.012, 0.012, 0.065, 6), a, [0, 0.24, 0], [0, 0, 0.3]));
      break;
    case "caltrops":
      for (const l of [-0.08, 0.08]) o.add(d(new r.ConeGeometry(0.05, 0.15, 4), n, [l, 0.08, 0]));
      break;
  }
  return o;
}
function Eo(e, t) {
  const o = new r.Group();
  o.name = `ground:${e}`;
  const n = x("found_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), a = x("found_iron", () => new r.MeshStandardMaterial({ color: 5264734, metalness: 0.7, roughness: 0.45 })), s = x("found_dark", () => new r.MeshStandardMaterial({ color: 2762022, roughness: 0.85 })), i = x("found_clay", () => new r.MeshStandardMaterial({ color: 9198140, roughness: 0.8 })), c = (u, M, m, y, v, _) => o.add(d(new g(u, M, m), y, v, _)), l = (u, M, m, y, v, _) => o.add(d(new I(u, M, m, 14), y, v, _)), w = (u, M, m, y, v) => o.add(d(new P(u, M, 6, 18), m, y, v)), h = [Math.PI / 2, 0, 0], f = (u) => {
    l(0.15, 0.09, 0.1, i, [0, 0.07, 0]), l(0.135, 0.135, 0.015, u, [0, 0.122, 0]);
  };
  switch (e) {
    case "artifact_drain_lantern":
      l(0.12, 0.12, 0.05, n, [0, 0.04, 0]), l(0.085, 0.085, 0.17, t, [0, 0.14, 0]), l(0.05, 0.12, 0.08, n, [0, 0.26, 0]);
      for (let u = 0; u < 4; u++) l(0.011, 0.011, 0.18, n, [Math.cos(u * 1.571 + 0.78) * 0.1, 0.14, Math.sin(u * 1.571 + 0.78) * 0.1]);
      w(0.05, 0.011, a, [0, 0.33, 0]);
      break;
    case "artifact_turnkey_buckler":
      c(0.3, 0.05, 0.34, a, [0, 0.06, 0]), l(0.045, 0.045, 0.03, s, [0, 0.095, -0.03]), c(0.03, 0.03, 0.09, s, [0, 0.095, 0.05]), w(0.06, 9e-3, n, [0.17, 0.08, 0.14], h);
      for (const u of [0.3, 0.9, 1.5]) c(0.02, 0.012, 0.12, n, [0.17 + Math.sin(u) * 0.09, 0.07, 0.14 + Math.cos(u) * 0.09], [0, u, 0]);
      break;
    case "artifact_porcelain_insulator":
    case "artifact_cracked_insulator":
      for (let u = 0; u < 3; u++) l(0.075 - u * 0.012, 0.115 - u * 0.015, 0.06, t, [0, 0.05 + u * 0.075, 0]);
      if (l(0.03, 0.03, 0.06, n, [0, 0.27, 0]), e === "artifact_cracked_insulator") for (let u = 0; u < 4; u++) c(0.012, 0.075, 0.02, s, [u % 2 ? 0.02 : -0.02, 0.05 + u * 0.05, 0.1 - u * 0.012], [0, 0, u % 2 ? 0.6 : -0.6]);
      break;
    case "surveyors_chalk":
      l(0.03, 0.03, 0.24, t, [-0.04, 0.05, 0], [Math.PI / 2, 0, 0.5]), l(0.028, 0.028, 0.17, t, [0.06, 0.05, 0.03], [Math.PI / 2, 0, -0.4]), o.add(d(new r.ConeGeometry(0.04, 0.09, 12), n, [0.13, 0.055, -0.09], [Math.PI, 0, 0]));
      break;
    case "artifact_petition_seal":
      l(0.085, 0.1, 0.04, t, [0, 0.03, 0]), l(0.075, 0.075, 0.03, n, [0, 0.065, 0]), l(0.022, 0.035, 0.13, n, [0, 0.14, 0]), o.add(d(new p(0.045, 12, 8), n, [0, 0.23, 0]));
      break;
    case "coin_misstrike":
      l(0.13, 0.13, 0.025, t, [0, 0.13, 0], [1.2, 0, 0]), w(0.115, 0.01, n, [0, 0.135, 0.012], [1.2 - Math.PI / 2, 0, 0]);
      for (const u of [-0.035, 0.03]) for (let M = -1; M < 2; M++) c(0.018, 0.04, 0.012, n, [u + M * 0.022, 0.145 + u, 0.03]);
      break;
    case "glassroot_shard":
      for (const [u, M, m] of [[0, 0.32, 0.1], [-0.07, 0.21, 0.5], [0.075, 0.18, -0.55]]) o.add(d(new r.ConeGeometry(0.045, M, 6), t, [u, M / 2 + 0.01, 0], [0, 0, m]));
      break;
    case "glassroot_lamp":
      l(0.09, 0.11, 0.05, n, [0, 0.03, 0]);
      for (const [u, M, m] of [[0, 0.27, 0], [-0.045, 0.18, 0.35], [0.045, 0.18, -0.35]]) o.add(d(new r.ConeGeometry(0.04, M, 6), t, [u, 0.05 + M / 2, 0], [0, 0, m]));
      w(0.1, 0.01, n, [0, 0.13, 0], h);
      break;
    case "vigil_candle":
      l(0.12, 0.09, 0.03, n, [0, 0.03, 0]), l(0.05, 0.062, 0.2, t, [0, 0.14, 0]), l(6e-3, 6e-3, 0.04, s, [0, 0.26, 0]);
      break;
    case "wick_cordial":
      l(0.07, 0.085, 0.16, t, [0, 0.09, 0]), l(0.028, 0.05, 0.07, t, [0, 0.2, 0]), l(0.03, 0.03, 0.03, s, [0, 0.25, 0]), w(0.082, 9e-3, n, [0, 0.1, 0], h);
      break;
    case "keepers_charm":
      w(0.12, 0.012, n, [0, 0.13, 0], [Math.PI / 2 - 0.5, 0, 0]), l(0.04, 0.045, 0.12, t, [0, 0.08, 0]);
      for (const u of [0.05, 0.09]) w(0.046, 9e-3, s, [0, u, 0], h);
      l(5e-3, 5e-3, 0.035, s, [0, 0.155, 0]);
      break;
    case "stillglass_ward":
      w(0.13, 0.016, n, [0, 0.05, 0], h), o.add(d(new p(0.1, 16, 10), t, [0, 0.12, 0]));
      for (let u = 0; u < 3; u++) c(0.02, 0.1, 0.02, n, [Math.cos(u * 2.094) * 0.12, 0.08, Math.sin(u * 2.094) * 0.12]);
      break;
    case "lampblack_salt":
      f(s);
      for (const [u, M, m, y] of [[0, 0.13, 0, 0.055], [-0.05, 0.11, 0.03, 0.035], [0.05, 0.11, -0.03, 0.04]]) c(y, y, y, t, [u, M, m], [0.5, u * 20, 0.4]);
      break;
    case "artifact_ferrymans_tally":
      c(0.17, 0.035, 0.3, t, [0, 0.045, 0], [0, 0.35, 0]);
      for (let u = 0; u < 5; u++) c(0.045, 0.012, 0.012, n, [-0.03 + u * 0.012, 0.067, -0.09 + u * 0.04], [0, 0.35, 0]);
      break;
    case "food_conservatory_tea":
      l(0.09, 0.065, 0.12, i, [0, 0.08, 0]), l(0.078, 0.078, 0.01, t, [0, 0.142, 0]), w(0.04, 0.012, i, [0.105, 0.085, 0]);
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
  return o;
}
function Oo(e, t) {
  const o = new r.Group();
  o.name = `ground:${e}`;
  const n = x("echo_iron", () => new r.MeshStandardMaterial({ color: 5264734, metalness: 0.7, roughness: 0.45 })), a = x("echo_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), s = x("echo_dark", () => new r.MeshStandardMaterial({ color: 3483935, roughness: 0.88 })), i = x("echo_cloth", () => new r.MeshStandardMaterial({ color: 9073492, roughness: 0.95 }));
  x("echo_clay", () => new r.MeshStandardMaterial({ color: 9198140, roughness: 0.8 }));
  const c = x("echo_ember", () => new r.MeshStandardMaterial({ color: 16757335, emissive: 14835738, emissiveIntensity: 0.9, roughness: 0.5 })), l = (m, y, v, _, S, C) => o.add(d(new g(m, y, v), _, S, C)), w = (m, y, v, _, S, C) => o.add(d(new I(m, y, v, 12), _, S, C)), h = (m, y, v, _) => o.add(d(new p(m, 12, 8), y, v, void 0, _)), f = (m, y, v, _, S) => o.add(d(new P(m, y, 6, 16), v, _, S)), u = () => {
    w(0.018, 0.028, 0.34, s, [0, 0.17, 0], [0, 0, 0.65]), f(0.026, 8e-3, a, [-0.08, 0.24, 0], [0, 0, 0.65]);
  }, M = [Math.PI / 2, 0, 0];
  switch (e) {
    case "throwing_hatchet":
      w(0.014, 0.018, 0.27, s, [0, 0.06, 0.02], M), l(0.13, 0.03, 0.085, t, [0.045, 0.065, -0.1]), l(0.02, 0.034, 0.12, t, [0.112, 0.065, -0.1]);
      break;
    case "grave_salt_pouch":
      h(0.1, i, [0, 0.085, 0], [1, 0.85, 1]), f(0.045, 0.012, s, [0, 0.16, 0], M), h(0.045, t, [0, 0.17, 0], [1, 0.6, 1]);
      break;
    case "oil_hunters":
      l(0.17, 0.11, 0.12, n, [0, 0.065, 0]), l(0.175, 0.03, 0.125, t, [0, 0.13, 0]), w(0.02, 0.02, 0.05, a, [0.05, 0.165, 0]);
      break;
    case "oil_spitfire":
      o.add(d(j([[0, 0.02], [0.06, 0.02], [0.075, 0.07], [0.055, 0.16], [0.024, 0.2], [0.024, 0.25], [0, 0.25]], 14), t)), f(0.03, 9e-3, a, [0, 0.21, 0], M), h(0.026, c, [0, 0.265, 0]);
      break;
    case "artifact_tidestone":
      o.add(d(new r.IcosahedronGeometry(0.13, 1), t, [0, 0.12, 0], void 0, [1.15, 0.75, 0.95])), f(0.15, 0.01, a, [0, 0.09, 0], M), f(0.09, 8e-3, a, [0, 0.19, 0], M);
      break;
    case "artifact_dusk_mirror":
      w(0.13, 0.13, 0.018, t, [0, 0.19, 0], [1.25, 0, 0]), f(0.135, 0.018, a, [0, 0.19, 0], [-0.32, 0, 0]), w(0.016, 0.022, 0.13, s, [0, 0.035, 0.035], [-0.32, 0, 0]);
      break;
    case "artifact_votive":
      w(0.11, 0.07, 0.08, a, [0, 0.05, 0]), w(0.045, 0.05, 0.13, t, [0, 0.14, 0]), o.add(d(new k(0.024, 0.08, 8), c, [0, 0.245, 0]));
      break;
    case "wand_tides":
      u(), h(0.05, t, [-0.11, 0.28, 0], [0.85, 1.25, 0.85]);
      break;
    case "wand_dawn":
      u(), h(0.04, c, [-0.11, 0.275, 0]), f(0.065, 8e-3, t, [-0.11, 0.275, 0]);
      break;
    case "wand_hush":
      u(), f(0.045, 0.014, t, [-0.115, 0.28, 0], [0, 0.5, 0]);
      break;
    default:
      return null;
  }
  return o;
}
const T0 = [Math.PI / 2, 0, 0], fe = () => x("worn_iron", () => new r.MeshStandardMaterial({ color: 5659492, metalness: 0.7, roughness: 0.45 })), q0 = () => x("worn_brass", () => new r.MeshStandardMaterial({ color: 11568192, metalness: 0.75, roughness: 0.35 })), U0 = () => x("worn_dark", () => new r.MeshStandardMaterial({ color: 3089952, roughness: 0.9 })), Wo = () => x("worn_sole", () => new r.MeshStandardMaterial({ color: 3877405, roughness: 0.88 })), xe = () => x("worn_bone", () => new r.MeshStandardMaterial({ color: 15327176, roughness: 0.6 })), Gt = () => x("worn_glow", () => new r.MeshStandardMaterial({ color: 16767370, emissive: 15897903, emissiveIntensity: 0.9, roughness: 0.4 })), At = () => x("worn_pane", () => new r.MeshStandardMaterial({ color: 1520186, roughness: 0.2, metalness: 0.3 }));
function Xe() {
  const e = new r.Group();
  return {
    g: e,
    box: (t, o, n, a, s, i) => e.add(d(new g(t, o, n), a, s, i)),
    cyl: (t, o, n, a, s, i, c) => e.add(d(new I(t, o, n, 14), a, s, i, c)),
    ball: (t, o, n, a) => e.add(d(new p(t, 14, 10), o, n, void 0, a)),
    /** The top of a sphere: `cover` 0.5 is half of it. */
    dome: (t, o, n, a = 0.5, s) => e.add(d(new p(t, 16, 10, 0, Math.PI * 2, 0, Math.PI * a), o, n, void 0, s)),
    ring: (t, o, n, a, s, i) => e.add(d(new P(t, o, 8, 20), n, a, s, i)),
    cone: (t, o, n, a, s) => e.add(d(new k(t, o, 10), n, a, s))
  };
}
function Xt(e, t) {
  const o = Xe();
  switch (e) {
    case "helm_diver":
      o.dome(0.19, t, [0, 0, 0], 0.72), o.ring(0.078, 0.018, q0(), [0, 0.01, 0.178]), o.cyl(0.074, 0.074, 0.03, At(), [0, 0.01, 0.178], T0), o.ring(0.165, 0.022, q0(), [0, -0.115, 0], T0), o.cyl(0.02, 0.028, 0.05, q0(), [0, 0.2, 0]);
      break;
    case "cap_lamplighter":
      o.dome(0.172, t, [0, 0.03, 0], 0.5, [1.04, 0.8, 1.08]), o.cyl(0.13, 0.14, 0.016, U0(), [0, 0.04, 0.115], [0.18, 0, 0], [1, 1, 0.8]), o.box(0.05, 0.06, 0.04, q0(), [0, 0.105, 0.155]), o.ball(0.021, Gt(), [0, 0.105, 0.18]);
      break;
    case "hat_watchman":
      o.dome(0.172, t, [0, 0.03, 0], 0.5, [1, 0.95, 1]), o.cyl(0.19, 0.285, 0.045, t, [0, 0.035, 0]), o.ring(0.178, 0.011, q0(), [0, 0.066, 0], T0);
      break;
    case "helm_pit":
      o.dome(0.176, t, [0, 0.015, 0], 0.52), o.box(0.034, 0.03, 0.3, U0(), [0, 0.18, 0]), o.ring(0.175, 0.014, U0(), [0, 0.015, 0], T0), o.cyl(0.042, 0.036, 0.04, fe(), [0, 0.085, 0.175], T0), o.ball(0.03, Gt(), [0, 0.085, 0.19], [1, 1, 0.5]);
      break;
    case "circlet_rodwright":
      o.ring(0.158, 0.013, t, [0, 0.055, 0], T0), o.g.add(d(new r.OctahedronGeometry(0.036), t, [0, 0.085, 0.158]));
      for (const n of [-0.08, 0.08]) o.cone(0.012, 0.055, t, [n, 0.09, 0.135]);
      break;
    case "mask_court":
      o.g.add(d(new p(0.163, 18, 12, Math.PI * 0.14, Math.PI * 0.72, Math.PI * 0.3, Math.PI * 0.4), xe(), [0, 0, 6e-3]));
      for (const n of [-0.055, 0.055]) o.ball(0.024, At(), [n, 0.015, 0.152], [1.25, 0.6, 0.5]);
      o.cone(0.02, 0.05, xe(), [0, -0.02, 0.17], [1.3, 0, 0]), o.ring(0.158, 8e-3, t, [0, 0.03, 0], T0);
      break;
    case "veil_ash":
      o.dome(0.176, t, [0, 0.01, -5e-3], 0.5), o.g.add(d(new I(0.176, 0.225, 0.22, 24, 1, !0, 0.75, Math.PI * 2 - 1.5), Bt(t), [0, -0.09, -0.01])), o.ring(0.172, 0.012, U0(), [0, 0.06, 0], T0);
      break;
    case "hood_gloam":
      o.g.add(d(new p(0.19, 20, 14, Math.PI / 2 + 0.66, Math.PI * 2 - 1.32, 0, Math.PI * 0.8), Bt(t), [0, 0.015, -0.025], void 0, [1.02, 1.04, 1.12])), o.cone(0.09, 0.2, t, [0, 0.13, -0.15], [-0.9, 0, 0]), o.ball(0.145, x("worn_shadow", () => new r.MeshBasicMaterial({ color: 460300 })), [0, 0, 0.012]);
      break;
    default:
      return null;
  }
  return o.g;
}
const Ct = /* @__PURE__ */ new WeakMap();
function Bt(e) {
  let t = Ct.get(e);
  return t || (t = e.clone(), t.side = r.DoubleSide, Ct.set(e, t)), t;
}
function ut(e, t) {
  const o = Xe(), n = e === "gauntlets_tanner" || e === "mitts_furnace" || e === "gloves_linesman", a = n ? 0.056 : 0.05;
  o.ball(a, t, [0, 4e-3, 0], [1, 0.95, 0.85]);
  for (let s = 0; s < 4; s++) o.ball(a * 0.36, t, [(s - 1.5) * a * 0.52, -a * (s === 0 || s === 3 ? 0.95 : 1.1), 0.012], [0.85, 1.7, 1]);
  if (o.ball(a * 0.36, t, [a * 0.95, -a * 0.25, 0.022], [0.85, 1.6, 1]), o.cyl(n ? 0.068 : 0.054, 0.048, n ? 0.075 : 0.05, t, [0, 0.055, -0.012], [-0.3, 0, 0]), e === "mitts_rimed" && o.ring(0.055, 0.014, xe(), [0, 0.078, -0.02], [Math.PI / 2 - 0.3, 0, 0]), e === "mitts_furnace" && o.box(0.07, 0.05, 0.02, U0(), [0, 0, 0.045]), e === "wraps_fighter") for (const s of [-0.02, 0.012, 0.045]) o.ring(0.053, 7e-3, xe(), [0, s, 0], [Math.PI / 2 + 0.25, 0, 0]);
  if (e === "gloves_linesman" && o.ring(0.066, 9e-3, q0(), [0, 0.085, -0.022], [Math.PI / 2 - 0.3, 0, 0]), e === "grips_pikeman" && o.box(0.085, 0.026, 0.03, fe(), [0, -0.012, 0.036]), e === "gloves_cutpurse") for (const s of [-0.025, 0, 0.025]) o.ball(0.014, xe(), [s, -0.078, 0.014]);
  if (e === "gloves_herbalist") for (const s of [-0.02, 0.02]) o.cone(0.014, 0.05, t, [s, 0.1, 0.02], [0.5, 0, s * 12]);
  return o.g;
}
function Zt(e, t) {
  const o = Xe();
  if (e === "sandals_pilgrim") {
    o.box(0.1, 0.018, 0.17, Wo(), [0, -0.082, 0.026]);
    for (const a of [0, 0.055]) o.ring(0.052, 9e-3, t, [0, -0.052, a], void 0, [1, 0.75, 1]);
    return o.ring(0.056, 8e-3, t, [0, 0, 0], T0), o.g;
  }
  const n = e === "waders_cistern" ? 0.15 : e === "slippers_duelling" ? 0 : 0.085;
  if (o.ball(0.058, t, [0, -0.052, 0.034], [0.98, 0.62, 1.55]), n && o.cyl(n > 0.1 ? 0.074 : 0.066, 0.056, n, t, [0, n / 2 - 0.04, 0]), (e === "boots_hobnailed" || e === "boots_sapper") && o.box(0.108, e === "boots_sapper" ? 0.032 : 0.02, 0.176, e === "boots_sapper" ? t : fe(), [0, -0.084, 0.028]), e === "boots_hobnailed" && o.ball(0.034, fe(), [0, -0.055, 0.1], [1.2, 0.8, 0.8]), e === "boots_courier") for (const a of [-1, 1]) o.cone(0.026, 0.11, xe(), [a * 0.078, 0.03, -0.035], [-0.9, 0, a * -0.5]);
  return e === "boots_gravedigger" && o.ring(0.066, 0.012, U0(), [0, 0.04, 0], T0), e === "waders_cistern" && o.ring(0.074, 0.01, U0(), [0, 0.108, 0], T0), e === "soles_soft" && o.ring(0.066, 0.014, t, [0, 0.03, 0], T0), e === "slippers_duelling" && o.ball(0.016, q0(), [0, -0.022, 0.085]), o.g;
}
function Fo(e, t, o) {
  const n = new r.Group();
  if (n.name = `ground:${e}`, t === "head") {
    const s = Xt(e, o);
    return s ? (s.position.y = e === "helm_diver" ? 0.15 : e === "mask_court" ? 0.13 : 0.1, e === "mask_court" && (s.rotation.x = -0.35), s.scale.setScalar(0.92), n.add(s), n) : null;
  }
  if (t === "hands" || t === "feet") {
    for (const s of [-1, 1]) {
      const i = t === "hands" ? ut(e, o) : Zt(e, o);
      t === "hands" ? (i.position.set(s * 0.085, 0.075, s * 0.02), i.rotation.set(-1.15, s * 0.25, 0)) : (i.position.set(s * 0.085, 0.13, s * 0.02 - 0.03), i.rotation.y = s * 0.16), i.scale.setScalar(1.35), n.add(i);
    }
    return n;
  }
  const a = Xe();
  switch (e) {
    case "artifact_rimeheart":
      a.g.add(d(new r.IcosahedronGeometry(0.105, 0), o, [-0.035, 0.19, 0], [0.3, 0.2, 0])), a.g.add(d(new r.IcosahedronGeometry(0.085, 0), o, [0.06, 0.175, 0.01], [0.6, 0.9, 0])), a.cone(0.085, 0.16, o, [5e-3, 0.085, 0], [Math.PI, 0, 0]);
      break;
    case "artifact_coilspring":
      for (let s = 0; s < 5; s++) a.ring(0.085 - s * 8e-3, 0.013, o, [0, 0.05 + s * 0.045, 0], [Math.PI / 2 + 0.14, 0, 0]);
      a.cyl(0.016, 0.016, 0.28, fe(), [0, 0.15, 0]), a.ball(0.03, q0(), [0, 0.3, 0]);
      break;
    case "artifact_adderstone":
      a.ring(0.085, 0.052, x("worn_pebble", () => new r.MeshStandardMaterial({ color: 6253394, roughness: 0.75 })), [0, 0.13, 0], [0.25, 0, 0], [1.1, 0.95, 0.8]), a.ring(0.052, 0.01, o, [0, 0.142, 0.03], [0.25, 0, 0]), a.ring(0.1, 7e-3, U0(), [0, 0.225, 0]);
      break;
    case "artifact_still_head":
      a.ball(0.1, o, [0, 0.12, 0], [1, 0.85, 1]), a.cyl(0.026, 0.055, 0.1, o, [0, 0.23, 0]), a.cyl(0.014, 0.024, 0.2, o, [0.09, 0.235, 0], [0, 0, -1.95]), a.ring(0.098, 0.01, fe(), [0, 0.075, 0], T0);
      break;
    case "artifact_gallows_token":
      a.cyl(0.115, 0.115, 0.024, x("worn_lead", () => new r.MeshStandardMaterial({ color: 8357263, metalness: 0.4, roughness: 0.6 })), [0, 0.14, 0], [1.2, 0, 0]), a.ring(0.115, 0.013, o, [0, 0.14, 0], [-0.37, 0, 0]), a.box(0.016, 0.12, 0.012, o, [-0.03, 0.142, 0.018], [-0.37, 0, 0]), a.box(0.075, 0.016, 0.012, o, [0, 0.195, -2e-3], [-0.37, 0, 0]);
      break;
    case "artifact_plumb_bob":
      a.cone(0.062, 0.17, o, [0, 0.12, 0], [Math.PI, 0, 0]), a.cyl(0.03, 0.062, 0.035, q0(), [0, 0.222, 0]), a.ring(0.022, 7e-3, fe(), [0, 0.258, 0]), a.cyl(4e-3, 4e-3, 0.1, U0(), [0, 0.32, 0]);
      break;
    default:
      return null;
  }
  return n.add(a.g), n;
}
const he = 0.6, ae = 0.4, S0 = 0.032, ve = 0.035, Oe = 0.3, ne = he + 0.012, P0 = ae + 0.012, R0 = 0.03, qe = 0.1, Ho = 0.022, Se = 0.024, E0 = 0.185, Vo = [Oe, -ae / 2 - 6e-3], Ue = -1.82, Kt = -0.82, L0 = (P0 * P0 / 4 + qe * qe) / (2 * qe), z0 = Math.asin(P0 / 2 / L0), g0 = 6e-3 + ae / 2, jo = R0 + qe - L0, we = 0.16, Ne = 0.4, Jt = 0.5, Yn = we + Ne + Jt, Xn = we + 0.05;
function Zn(e) {
  if (e <= 0) return 0;
  const t = -0.06;
  if (e < we) {
    const a = e / we;
    return t * (a * a * (3 - 2 * a)) + Math.sin(a * Math.PI) * -0.012;
  }
  const o = -0.07;
  if (e < we + Ne) {
    const a = (e - we) / Ne, s = a * a * (2 - a);
    return t + (Ue + o - t) * s;
  }
  const n = e - we - Ne;
  return n >= Jt ? Ue : Ue + o * Math.exp(-7 * n) * Math.cos(n * 19);
}
let He = null;
function Rt(e, t, o) {
  const n = Math.PI * 2;
  return Math.sin(n * (e * 2 + o * 0.37) + Math.sin(n * (t * 1 + o)) * 1.3) * 0.5 + Math.sin(n * (e * 5 + t * 1 + o * 1.7)) * 0.3 + Math.sin(n * (e * 11 - t * 2 + o * 2.3)) * 0.2;
}
function $o() {
  if (He) return He;
  const e = 256, t = 256, o = new Uint8Array(e * t * 4), n = new Uint8Array(e * t * 4), a = new Float32Array(e * t), s = new Float32Array(e * t);
  let i = 7;
  const c = () => (i = i * 16807 % 2147483647) / 2147483647, l = Array.from({ length: 5 }, () => ({ u: c(), v: c(), r: 0.025 + c() * 0.03 })), w = new Float32Array(t);
  for (let f = 0; f < t; f++) w[f] = c();
  for (let f = 0; f < 2; f++) for (let u = 0; u < t; u++) w[u] = (w[u] * 2 + w[(u + 1) % t] + w[(u + t - 1) % t]) / 4;
  for (let f = 0; f < t; f++)
    for (let u = 0; u < e; u++) {
      const M = u / e, m = f / t;
      let y = Rt(M, m, 1) * 6e-3 + Rt(M * 0.5, m, 4) * 4e-3, v = 0;
      for (const E of l) {
        let W = M - E.u, B = m - E.v;
        W -= Math.round(W), B -= Math.round(B);
        const G = Math.hypot(W * 0.45, B);
        if (G < E.r * 3) {
          const L = Math.max(0, 1 - G / (E.r * 3));
          y += (B >= 0 ? 1 : -1) * L * L * E.r * 0.7, G < E.r * 0.45 && (v = Math.max(v, 1 - G / (E.r * 0.45)));
        }
      }
      const _ = m + y, S = w[(Math.floor(_ * t) % t + t) % t], C = Math.pow(Math.abs(Math.sin(_ * 19 * Math.PI + S * 2.2)), 14), z = Math.sin(Math.PI * 2 * m * 3 + 0.7) * 0.5 + Math.sin(Math.PI * 2 * m * 7 + 2.1) * 0.25, A = c(), T = 0.8 + z * 0.07 + (S - 0.5) * 0.22 - C * 0.13 - v * 0.3 + (A - 0.5) * 0.04;
      s[f * e + u] = T, a[f * e + u] = 0.6 + (S - 0.5) * 0.3 - C * 0.25 - v * 0.2 + (A - 0.5) * 0.05;
    }
  for (let f = 0; f < 46; f++) {
    const u = c() * e, M = c() * t, m = 8 + c() * 40, y = (c() - 0.5) * 0.9, v = c() < 0.7;
    for (let _ = 0; _ < m; _++) {
      const S = Math.floor(u + Math.cos(y) * _ + e) % e, z = Math.floor(M + Math.sin(y) * _ + t) % t * e + S;
      s[z] += v ? 0.1 : -0.1, a[z] -= 0.18;
    }
  }
  for (let f = 0; f < t; f++) {
    const u = (f + t - 1 & t - 1) * e, M = f * e, m = (f + 1 & t - 1) * e;
    for (let y = 0; y < e; y++) {
      const v = M + y, _ = v * 4, S = s[v] < 0 ? 0 : s[v] > 1 ? 1 : s[v];
      o[_] = 255 * S + 0.5 | 0, o[_ + 1] = 255 * S * 0.93 + 0.5 | 0, o[_ + 2] = 255 * S * 0.84 + 0.5 | 0, o[_ + 3] = 255;
      const C = y + e - 1 & e - 1, z = y + 1 & e - 1, A = (a[M + C] - a[M + z]) * 2.2, T = (a[u + y] - a[m + y]) * 2.2, E = 1 / Math.sqrt(A * A + T * T + 1);
      n[_] = (A * E * 0.5 + 0.5) * 255 + 0.5 | 0, n[_ + 1] = (T * E * 0.5 + 0.5) * 255 + 0.5 | 0, n[_ + 2] = (E * 0.5 + 0.5) * 255 + 0.5 | 0, n[_ + 3] = 255;
    }
  }
  const h = (f, u) => {
    const M = new r.DataTexture(f, e, t, r.RGBAFormat);
    return M.wrapS = M.wrapT = r.RepeatWrapping, M.magFilter = r.LinearFilter, M.minFilter = r.LinearMipmapLinearFilter, M.generateMipmaps = !0, M.anisotropy = 4, u && (M.colorSpace = r.SRGBColorSpace), M.needsUpdate = !0, M;
  };
  return He = { map: h(o, !0), normal: h(n, !1) }, He;
}
function qo() {
  const e = $o();
  return {
    oak: x("chest_oak", () => new r.MeshStandardMaterial({ color: 8808522, map: e.map, normalMap: e.normal, normalScale: new r.Vector2(0.55, 0.55), roughness: 0.82 })),
    darkOak: x("chest_oak_dark", () => new r.MeshStandardMaterial({ color: 5126696, map: e.map, normalMap: e.normal, normalScale: new r.Vector2(0.45, 0.45), roughness: 0.9 })),
    // forged iron, blackened and dull: enough metalness to catch a torch, rough enough not to shine
    iron: x("chest_iron", () => new r.MeshStandardMaterial({ color: 5592666, metalness: 0.6, roughness: 0.5 })),
    // weathered bronze, not polished gold
    bronze: x("chest_bronze", () => new r.MeshStandardMaterial({ color: 9861194, metalness: 0.68, roughness: 0.42 })),
    hole: x("chest_keyhole", () => new r.MeshBasicMaterial({ color: 657414 }))
  };
}
function Uo() {
  return {
    flesh: x("mimic_flesh", () => new r.MeshStandardMaterial({ color: 3804436, roughness: 0.4 })),
    gum: x("mimic_gum", () => new r.MeshStandardMaterial({ color: 8005168, roughness: 0.34 })),
    tongue: x("mimic_tongue2", () => new r.MeshStandardMaterial({ color: 9316918, roughness: 0.3 })),
    tooth: x("mimic_tooth", () => new r.MeshStandardMaterial({ color: 13812894, roughness: 0.45 })),
    eye: x("mimic_eye", () => new r.MeshStandardMaterial({ color: 16734780, emissive: 14168092, emissiveIntensity: 1.3, roughness: 0.3 }))
  };
}
function ft(e, t, o) {
  const n = e.attributes.position, a = e.attributes.normal, s = new Float32Array(n.count * 2), i = o * 0.618 % 1, c = o * 0.371 % 1;
  for (let l = 0; l < n.count; l++) {
    const w = [n.getX(l), n.getY(l), n.getZ(l)], h = [Math.abs(a.getX(l)), Math.abs(a.getY(l)), Math.abs(a.getZ(l))], f = t === "x" ? 0 : 2, u = t === "x" ? 2 : 0, M = h[1] >= h[u] ? w[u] : w[1];
    s[l * 2] = w[f] / 0.62 + i, s[l * 2 + 1] = M / 0.26 + c;
  }
  return e.setAttribute("uv", new r.BufferAttribute(s, 2)), e;
}
function J(e, t, o = 0, n = 0, a = 0) {
  const s = new r.Mesh(e, t);
  return s.position.set(o, n, a), s;
}
function Ie(e, t, o, n, a, s, i, c, l) {
  const w = new g(t, o, n);
  return w.translate(a, s, i), J(ft(w, c, l), e);
}
function We(e, t) {
  return [g0 + Math.sin(e) * t, jo + Math.cos(e) * t];
}
function ct(e, t, o, n, a, s, i) {
  const c = Math.max(3, Math.ceil((t - e) / 0.07)), l = new r.Shape();
  i = Math.max(i, 8e-4);
  const w = i;
  for (let f = 0; f <= c; f++) {
    const u = e + w / n + (t - e - 2 * w / n) * f / c, [M, m] = We(u, n - w);
    f === 0 ? l.moveTo(M, m) : l.lineTo(M, m);
  }
  for (let f = c; f >= 0; f--) {
    const u = e + w / o + (t - e - 2 * w / o) * f / c, [M, m] = We(u, o + w);
    l.lineTo(M, m);
  }
  l.closePath();
  const h = new r.ExtrudeGeometry(l, {
    depth: Math.max(1e-3, a - 2 * i),
    bevelEnabled: !0,
    bevelThickness: i,
    bevelSize: i,
    bevelSegments: 1,
    curveSegments: 1
  });
  return h.translate(0, 0, -(a - 2 * i) / 2), h.rotateY(-Math.PI / 2), h.translate(s, 0, 0), No(h);
}
function No(e) {
  e.deleteAttribute("uv");
  const t = Ut(e, 0.6);
  return e.dispose(), t;
}
function Yo(e, t) {
  const n = new r.Shape(), a = g0 - P0 / 2 + 4e-3, s = g0 + P0 / 2 - 4e-3;
  n.moveTo(a, 4e-3), n.lineTo(s, 4e-3);
  const i = 14;
  for (let l = 0; l <= i; l++) {
    const w = z0 - 2 * z0 * l / i, [h, f] = We(w, L0 - 4e-3);
    n.lineTo(Math.min(s, Math.max(a, h)), Math.max(R0, f));
  }
  n.closePath();
  const c = new r.ExtrudeGeometry(n, { depth: e - 2 * 4e-3, bevelEnabled: !0, bevelThickness: 4e-3, bevelSize: 4e-3, bevelSegments: 1, curveSegments: 1 });
  return c.translate(0, 0, -0.016 / 2), c.rotateY(-Math.PI / 2), c.translate(t, 0, 0), Ut(c, 0.6);
}
const Xo = () => new r.SphereGeometry(65e-4, 7, 3, 0, Math.PI * 2, 0, Math.PI / 2);
function ee(e, t, o, n, a) {
  const s = new r.Mesh(Xo(), e);
  return s.position.set(t, o, n), a === "z+" ? s.rotation.x = Math.PI / 2 : a === "z-" ? s.rotation.x = -Math.PI / 2 : a === "x+" ? s.rotation.z = -Math.PI / 2 : a === "x-" && (s.rotation.z = Math.PI / 2), s;
}
function zt(e) {
  const t = /* @__PURE__ */ new Map();
  for (const o of e.children) {
    const n = o;
    !n.isMesh || n.children.length || Object.keys(n.userData).length || Array.isArray(n.material) || (t.get(n.material) ?? t.set(n.material, []).get(n.material)).push(n);
  }
  for (const [o, n] of t) {
    if (n.length < 2) continue;
    const a = n.map((c) => {
      c.updateMatrix();
      let l = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone();
      for (const w of Object.keys(l.attributes)) w !== "position" && w !== "normal" && w !== "uv" && l.deleteAttribute(w);
      return l.attributes.uv || l.setAttribute("uv", new r.BufferAttribute(new Float32Array(l.attributes.position.count * 2), 2)), l.applyMatrix4(c.matrix), l;
    }), s = Zo(a);
    for (const c of n)
      e.remove(c), c.geometry.dispose();
    for (const c of a) c.dispose();
    const i = new r.Mesh(s, o);
    i.castShadow = !0, i.receiveShadow = !0, e.add(i);
  }
}
function Zo(e) {
  let t = 0;
  for (const c of e) t += c.attributes.position.count;
  const o = new Float32Array(t * 3), n = new Float32Array(t * 3), a = new Float32Array(t * 2);
  let s = 0;
  for (const c of e) {
    const l = c.attributes.position.count;
    o.set(c.attributes.position.array, s * 3), n.set(c.attributes.normal.array, s * 3), a.set(c.attributes.uv.array, s * 2), s += l;
  }
  const i = new r.BufferGeometry();
  return i.setAttribute("position", new r.BufferAttribute(o, 3)), i.setAttribute("normal", new r.BufferAttribute(n, 3)), i.setAttribute("uv", new r.BufferAttribute(a, 2)), i.computeBoundingSphere(), i;
}
function Qt(e = {}) {
  const t = qo(), o = new r.Group();
  o.name = "chest";
  const n = new r.Group(), a = he / 2, s = ae / 2, i = Oe - ve;
  let c = 1;
  n.add(Ie(t.darkOak, he + 0.03, 0.026, ae + 0.03, 0, 0.022, 0, "x", c++));
  for (const A of [-1, 1]) for (const T of [-1, 1]) n.add(Ie(t.darkOak, 0.075, 0.03, 0.075, A * (a - 0.02), 0.015, T * (s - 0.02), "x", c++));
  n.add(Ie(t.darkOak, he - 2 * S0, 0.022, ae - 2 * S0, 0, ve + 0.011, 0, "x", c++));
  const l = 3, w = 3e-3, h = (i - w * (l - 1)) / l;
  for (let A = 0; A < l; A++) {
    const T = ve + h / 2 + A * (h + w);
    for (const E of [-1, 1]) n.add(Ie(t.oak, he, h, S0, 0, T, E * (s - S0 / 2), "x", c++));
    for (const E of [-1, 1]) n.add(Ie(t.oak, S0, h, ae - 2 * S0 + 2e-3, E * (a - S0 / 2), T, 0, "z", c++));
  }
  const f = 4e-3, u = 0.05;
  for (const A of [-1, 1]) for (const T of [-1, 1]) {
    n.add(J(new g(u, i + 4e-3, f), t.iron, A * (a - u / 2 + 2e-3), ve + i / 2, T * (s + f / 2))), n.add(J(new g(f, i + 4e-3, u), t.iron, A * (a + f / 2), ve + i / 2, T * (s - u / 2 + 2e-3)));
    for (const E of [0.07, 0.165, 0.26])
      n.add(ee(t.iron, A * (a - u / 2 + 6e-3), E, T * (s + f), T > 0 ? "z+" : "z-")), n.add(ee(t.iron, A * (a + f), E, T * (s - u / 2 + 6e-3), A > 0 ? "x+" : "x-"));
  }
  for (const A of [-1, 1]) for (const T of [-1, 1]) {
    n.add(J(new g(0.032, i, f), t.iron, A * E0, ve + i / 2, T * (s + f / 2)));
    for (const E of [0.075, 0.17]) n.add(ee(t.iron, A * E0, E, T * (s + f), T > 0 ? "z+" : "z-"));
  }
  n.add(J(new g(he - 0.1, 0.014, f), t.iron, 0, Oe - 9e-3, s + f / 2));
  const M = 0.238;
  n.add(J(new g(0.082, 0.088, 8e-3), t.bronze, 0, M, s + 6e-3)), n.add(J(new I(0.041, 0.041, 8e-3, 18, 1, !1, -Math.PI / 2, Math.PI), t.bronze, 0, M - 0.044, s + 6e-3)), n.children[n.children.length - 1].rotation.x = Math.PI / 2;
  for (const A of [-1, 1]) for (const T of [-1, 1]) n.add(ee(t.bronze, A * 0.03, M + T * 0.033, s + 0.01, "z+"));
  n.add(J(new I(9e-3, 9e-3, 4e-3, 10), t.hole, 0, M - 0.01, s + 0.0105)), n.children[n.children.length - 1].rotation.x = Math.PI / 2, n.add(J(new r.BoxGeometry(7e-3, 0.02, 4e-3), t.hole, 0, M - 0.024, s + 0.0105)), n.add(J(new g(0.012, 0.022, 0.016), t.iron, 0, Oe - 0.026, s + 0.014));
  const [m, y] = Vo;
  for (const A of [-1, 1]) {
    n.add(J(new g(0.05, 0.07, f), t.iron, A * E0, m - 0.036, -s - f / 2 - 1e-3));
    for (const T of [-0.022, 0.022]) {
      const E = J(new I(0.0105, 0.0105, 0.018, 10), t.iron, A * E0 + T, m, y);
      E.rotation.z = Math.PI / 2, n.add(E);
    }
    n.add(ee(t.iron, A * E0, m - 0.05, -s - f - 1e-3, "z-"));
  }
  const v = new r.Group();
  v.name = "chestLid", v.position.set(0, m, y);
  const _ = ne - 2 * Se;
  for (const A of [g0 - P0 / 2 + S0 / 2, g0 + P0 / 2 - S0 / 2]) v.add(Ie(t.oak, _ + 2e-3, R0, S0, 0, R0 / 2, A, "x", c++));
  const S = 5, C = 35e-4 / L0;
  for (let A = 0; A < S; A++) {
    const T = -z0 + 2 * z0 * A / S + C / 2, E = -z0 + 2 * z0 * (A + 1) / S - C / 2, W = ct(T, E, L0 - Ho, L0, _ + 4e-3, 0, 3e-3);
    v.add(J(ft(W, "x", c++), t.oak));
  }
  for (const A of [-1, 1]) {
    v.add(J(ft(Yo(Se, A * (ne / 2 - Se / 2)), "z", c++), t.oak)), v.add(J(ct(-z0 - 0.02, z0 + 0.02, L0 - 0.03, L0 + 4e-3, f + 2e-3, A * (ne / 2 + 1e-3), 0), t.iron));
    for (const T of [-0.6, 0, 0.6].map((E) => E * z0)) {
      const [E, W] = We(T, L0 - 0.015);
      v.add(ee(t.iron, A * (ne / 2 + 4e-3), W, E, A > 0 ? "x+" : "x-"));
    }
    for (const T of [g0 - P0 / 2 - f / 2, g0 + P0 / 2 + f / 2]) v.add(J(new g(0.05, R0 + 4e-3, f), t.iron, A * (ne / 2 - 0.023), R0 / 2, T));
  }
  for (const A of [-1, 1]) {
    v.add(J(ct(-z0 - 0.015, z0 + 0.015, L0 - 1e-3, L0 + 45e-4, 0.032, A * E0, 0), t.iron)), v.add(J(new g(0.032, R0 + 4e-3, f), t.iron, A * E0, R0 / 2, g0 + P0 / 2 + f / 2)), v.add(J(new g(0.032, R0 + 4e-3, f), t.iron, A * E0, R0 / 2, g0 - P0 / 2 - f / 2));
    const T = J(new I(0.0105, 0.0105, 0.024, 10), t.iron, A * E0, 0, 0);
    T.rotation.z = Math.PI / 2, v.add(T), v.add(J(new g(0.024, f, 0.014), t.iron, A * E0, 4e-3, 6e-3));
    for (const E of [-0.75, -0.25, 0.25, 0.75].map((W) => W * z0)) {
      const [W, B] = We(E, L0 + 45e-4), G = ee(t.iron, A * E0, B, W, "y+");
      G.rotation.x = E, v.add(G);
    }
  }
  const z = g0 + P0 / 2;
  return v.add(J(new g(0.034, 0.064, 6e-3), t.bronze, 0, R0 - 0.03, z + 7e-3)), v.add(J(new g(0.014, 0.012, 7e-3), t.hole, 0, -0.026, z + 75e-4)), v.add(ee(t.bronze, 0, R0 - 0.01, z + 0.01, "z+")), e.mouth && Ko(n, v, e.eyeMat), zt(n), zt(v), o.add(n, v), o.userData.chestLid = v, { root: o, lid: v };
}
function Ko(e, t, o) {
  const n = Uo(), a = he / 2 - S0, s = ae / 2 - S0;
  let i = 3;
  const c = () => (i = (i * 9301 + 49297) % 233280) / 233280, l = (S, C, z, A, T, E, W, B = 0) => {
    const G = J(new p(C, 14, 10), S, z, A, T);
    return G.scale.set(...E), G.rotation.x = B, W.add(G), G;
  };
  l(n.flesh, 0.2, 0, 0.13, 0, [a / 0.2, 0.42, s / 0.2], e);
  const w = 0.02, h = Oe - 0.012, f = J(new I(w, w, a * 2 - 0.01, 10), n.gum, 0, h, s - 0.012);
  f.rotation.z = Math.PI / 2, f.scale.set(1, 1, 0.8), e.add(f);
  for (const S of [-1, 1]) {
    const C = J(new I(w, w, s * 1.7, 10), n.gum, S * (a - 0.012), h, 0.01);
    C.rotation.x = Math.PI / 2, e.add(C);
  }
  const u = (S, C, z, A, T, E, W, B = 0) => {
    const G = J(new r.ConeGeometry(E, T, 6), n.tooth, C, z + (W ? -T / 2 : T / 2), A);
    W && (G.rotation.x = Math.PI), G.rotation.z = B, S.add(G);
    const L = J(new r.SphereGeometry(E * 1.7, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), n.gum, C, z, A);
    L.scale.set(1, 0.6, 1), S.add(L);
  };
  for (let S = 0; S < 9; S++) {
    if (S === 4) continue;
    const C = -a + 0.03 + S * (a * 2 - 0.06) / 8, z = S === 0 || S === 8 || S === 3 || S === 5;
    u(e, C, h + 8e-3, s - 0.012, z ? 0.07 : 0.04 + c() * 0.018, z ? 0.016 : 0.011, !1, (c() - 0.5) * 0.3);
  }
  for (const S of [-1, 1]) for (let C = 0; C < 3; C++) u(e, S * (a - 0.012), h + 8e-3, -0.09 + C * 0.09, 0.035 + c() * 0.015, 0.01, !1, S * 0.15);
  const M = new r.CatmullRomCurve3([
    new r.Vector3(0.01, 0.2, -0.09),
    new r.Vector3(0.015, 0.25, 0),
    new r.Vector3(0.02, 0.3, 0.1),
    new r.Vector3(0.02, 0.322, 0.185),
    new r.Vector3(0.025, 0.3, 0.225),
    new r.Vector3(0.03, 0.255, 0.235)
  ]), m = 14;
  for (let S = 0; S <= m; S++) {
    const C = S / m, z = M.getPointAt(C), A = M.getTangentAt(C), T = 0.085 - 0.045 * C, E = J(new r.SphereGeometry(T, 12, 8), n.tongue, z.x, z.y, z.z);
    E.scale.set(1, 0.38, 0.9), E.rotation.x = -Math.atan2(A.y, A.z), e.add(E);
  }
  l(n.flesh, 0.2, 0, 0.058, g0, [(ne / 2 - Se) / 0.2, 0.22, 0.15 / 0.2], t);
  const y = g0 + P0 / 2 - S0 - 0.01, v = J(new I(w, w, ne - 2 * Se - 0.01, 10), n.gum, 0, 4e-3, y);
  v.rotation.z = Math.PI / 2, t.add(v);
  for (const S of [-1, 1]) {
    const C = J(new I(w * 0.9, w * 0.9, P0 * 0.75, 10), n.gum, S * (ne / 2 - Se - 0.01), 4e-3, g0 + 0.02);
    C.rotation.x = Math.PI / 2, t.add(C);
  }
  for (let S = 0; S < 8; S++) {
    const C = -a + 0.05 + S * (a * 2 - 0.1) / 7, z = S === 1 || S === 6;
    u(t, C, -4e-3, y + 4e-3, z ? 0.075 : 0.042 + c() * 0.02, z ? 0.016 : 0.011, !0, (c() - 0.5) * 0.3);
  }
  const _ = o ?? n.eye;
  for (const S of [-1, 1])
    l(n.gum, 0.03, S * 0.1, 0.03, g0 - 0.03, [1.25, 0.7, 1.1], t), l(_, 0.021, S * 0.1, 0.016, g0 - 0.026, [1, 0.85, 1], t);
}
const D = (e, t, o = 0.7, n = 0, a = {}) => x(`mm_${e}`, () => new r.MeshStandardMaterial({ color: t, roughness: o, metalness: n, ...a })), $ = (e, t = 1.4) => x(`mm_glow_${e}_${t}`, () => new r.MeshStandardMaterial({ color: e, emissive: e, emissiveIntensity: t, roughness: 0.4 })), X = () => x("mm_void", () => new r.MeshBasicMaterial({ color: 460812 })), A0 = () => D("steel", 11450564, 0.32, 0.78), t0 = () => D("dark_iron", 3883080, 0.48, 0.7), C0 = () => D("gold", 14725184, 0.26, 0.85), o0 = () => D("leather", 4861725, 0.86), p0 = () => D("dark_cloth", 2367530, 0.92), de = () => D("wood", 5978654, 0.85), c0 = () => D("skin", 14264712, 0.72), h0 = () => D("bone", 15262415, 0.62), le = () => D("tooth", 16315363, 0.35), dt = () => D("stone", 7038560, 0.95), x0 = (e, t) => e ? new r.Color(e).getHex() : t;
function F(e) {
  e(-1), e(1);
}
function W0(e, t, o, n, a = {}, s) {
  const i = a.x ?? 0.085, c = a.hip ?? 0.34, l = a.knee ?? 0.18, w = a.r ?? 0.05, h = a.bend ?? 0.025, f = a.spread ?? 0.01, u = a.stride ?? 0;
  F((M) => {
    const m = e.children.length, y = u * M, v = [M * (i + f * 0.5), l, y + h], _ = [M * (i + f), 0.07, y];
    e.add(...q(t, [M * i, c, 0], v, w, w * 0.86)), e.add(b(o, v, _, w * 0.86, w * 0.7)), e.add(d(new p(w * 1, 12, 8), n, [_[0], 0.042, y + 0.028], void 0, [0.95, 0.72, 1.55])), s?.attach(M < 0 ? "legL" : "legR", [M * i, c, 0], e.children.slice(m));
  });
}
function te(e, t, o, n, a, s = 6) {
  const i = o.length - 1;
  for (let c = 0; c < i; c++) e.add(b(t, o[c], o[c + 1], n + (a - n) * c / i, n + (a - n) * (c + 1) / i, s));
}
function F0(e, t, o, n = 18) {
  const a = j(e, n, t / 2, Math.PI * 2 - t), s = a.attributes.position;
  for (let i = 0; i <= n; i++) i % 2 && s.setY(i * e.length, s.getY(i * e.length) + o * (i % 4 === 1 ? 1 : 0.6));
  return a.computeVertexNormals(), a;
}
function B0(e, t, o, n, a, s, i, c = 0.04) {
  e.add(...q(t, a, s, c * 1.15, c)), e.add(b(o, s, i, c, c * 0.82)), e.add(d(new p(c * 1.15, 10, 8), n, i, void 0, [1, 1.05, 1.1]));
}
function f0(e, t, o, n, a) {
  const s = e.body.children.length;
  n(), e.rig?.attach(t, o, e.body.children.slice(s), a);
}
function m0(e, t, o, n, a, s = 0.02, i = 1) {
  F((c) => e.add(d(new p(s, 10, 8), t, [c * a, o, n], [0, 0, c * 0.25], [1.2, i, 0.7])));
}
function Lt(e, t, o, n = {}) {
  const a = n.hem ?? 0.27, s = n.height ?? 0.66, i = n.hunch ?? 0;
  e.add(d(_e([[a, 0], [a * 0.93, 0.08], [a * 0.72, s * 0.45], [0.15, s * 0.82], [0.12, s * 0.95], [0.05, s]], 8, 0.028), t)), e.add(d(new P(a * 0.97, 0.018, 8, 32), o, [0, 0.02, 0], [Math.PI / 2, 0, 0], [1, 1, 0.8])), e.add(d(j([[0.19, s * 0.74], [0.17, s * 0.84], [0.1, s * 0.95]], 22), t)), e.add(d(new P(0.13, 0.014, 8, 24), o, [0, s * 0.6, 0], [Math.PI / 2 - 0.08, 0, 0]));
  const c = [0, s + 0.1, 0.02 + i];
  return e.add(d(new p(0.13, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.78), t, c, [-0.35 - i, 0, 0], [1, 1.08, 1.1])), n.pointed && e.add(d(new k(0.085, 0.2, 14), t, [0, c[1] + 0.12, c[2] - 0.05], [-0.5, 0, 0])), e.add(d(new p(0.092, 14, 10), X(), [0, c[1] - 0.015, c[2] + 0.075], void 0, [1, 1.05, 0.7])), c;
}
function Pe(e, t, o, n, a, s = 0.05) {
  e.add(b(t, n, a, s * 0.8, s * 1.25)), e.add(d(new p(s * 0.75, 10, 8), o, [a[0], a[1] - 0.03, a[2] + 0.02]));
}
function Jo(e) {
  const t = Qo[e.enemy.kind];
  return t ? (t(e), !0) : !1;
}
const Qo = {
  skeleton(e) {
    const { body: t, main: o } = e;
    f0(e, "head", [0, 0.765, 0], () => {
      t.add(d(new p(0.12, 18, 14), o, [0, 0.85, 0.015], void 0, [0.88, 0.9, 1.06])), t.add(d(new g(0.13, 0.06, 0.1), o, [0, 0.775, 0.075])), t.add(d(new g(0.1, 0.022, 0.02), le(), [0, 0.745, 0.122])), F((n) => {
        t.add(d(new p(0.043, 10, 8), X(), [n * 0.049, 0.862, 0.1], [-0.25, 0, 0], [1, 1.05, 0.6])), t.add(d(new p(0.016, 8, 6), $(6809849, 2), [n * 0.049, 0.862, 0.124]));
      }), t.add(d(new k(0.018, 0.035, 3), X(), [0, 0.795, 0.13], [Math.PI, 0, 0]));
    }), f0(e, "jaw", [0, 0.765, 0], () => t.add(d(new g(0.115, 0.04, 0.11), o, [0, 0.715, 0.065], [0.18, 0, 0])), "head");
    for (let n = 0; n < 6; n++) t.add(d(new p(0.022, 8, 6), o, [0, 0.4 + n * 0.058, -0.05], void 0, [1.15, 0.85, 1]));
    t.add(b(o, [0, 0.66, -0.03], [0, 0.78, 0], 0.024, 0.02)), [0.1, 0.132, 0.138, 0.118].forEach((n, a) => t.add(d(new P(n, 0.0135, 6, 20), o, [0, 0.655 - a * 0.052, 5e-3 + a * 6e-3], [Math.PI / 2 + 0.12, 0, 0], [1, 0.78, 1]))), t.add(d(new g(0.032, 0.15, 0.02), o, [0, 0.595, 0.112], [-0.1, 0, 0])), t.add(b(o, [-0.18, 0.67, -0.01], [0.18, 0.67, -0.01], 0.017)), F((n) => t.add(d(new p(0.06, 12, 8), o, [n * 0.052, 0.375, -0.012], [0.2, 0, n * 0.55], [0.55, 1, 0.85]))), t.add(d(new g(0.075, 0.2, 0.012), p0(), [0.012, 0.255, 0.05], [-0.12, 0, 0.06]), d(new g(0.1, 0.24, 0.012), p0(), [-0.01, 0.245, -0.07], [0.14, 0, -0.05])), F((n) => {
      const a = t.children.length, s = n * 0.075;
      t.add(...q(o, [s, 0.355, 0], [n * 0.115, 0.2, 0.035], 0.02, 0.03)), t.add(...q(o, [n * 0.115, 0.2, 0.035], [n * 0.115, 0.045, 0], 0.018, 0.02)), t.add(d(new g(0.06, 0.03, 0.13), o, [n * 0.12, 0.018, 0.035], [0, n * 0.25, 0])), e.rig?.attach(n < 0 ? "legL" : "legR", [s, 0.36, 0], t.children.slice(a));
    }), f0(e, "armR", [0.18, 0.67, -0.01], () => {
      t.add(...q(o, [0.18, 0.67, -0.01], [0.28, 0.53, 0], 0.026, 0.021)), t.add(...q(o, [0.28, 0.53, 0], [0.29, 0.47, 0.16], 0.018, 0.016)), t.add(d(new p(0.03, 10, 8), o, [0.29, 0.465, 0.18]));
      const n = [0.12, 0, -0.5];
      t.add(d(H0(0.48, 0.066, 0.014, 0.1), D("old_blade", 11840928, 0.5, 0.35), [0.3, 0.485, 0.185], n)), t.add(d(new g(0.15, 0.024, 0.032), t0(), [0.297, 0.48, 0.184], n)), t.add(b(o0(), [0.292, 0.47, 0.182], [0.258, 0.405, 0.174], 0.014));
    }), f0(e, "armL", [-0.18, 0.67, -0.01], () => {
      t.add(...q(o, [-0.18, 0.67, -0.01], [-0.27, 0.54, 0.02], 0.026, 0.021)), t.add(...q(o, [-0.27, 0.54, 0.02], [-0.26, 0.47, 0.14], 0.018, 0.016));
      const n = new I(0.155, 0.155, 0.026, 22, 1, !1, 0.5, Math.PI * 1.78);
      n.rotateX(Math.PI / 2), t.add(d(n, de(), [-0.29, 0.5, 0.17], [-0.2, -0.5, 0])), t.add(d(new P(0.155, 0.014, 6, 24, Math.PI * 1.78), t0(), [-0.29, 0.5, 0.17], [-0.2, -0.5, -1.07 + Math.PI * 0.22])), t.add(d(new p(0.036, 10, 8), t0(), [-0.297, 0.503, 0.187], [-0.2, -0.5, 0], [1, 1, 0.6]));
    });
  },
  prison_guard(e) {
    const { body: t, main: o, accent: n } = e, a = A0();
    W0(t, t0(), a, t0(), { x: 0.1, r: 0.06, hip: 0.36, spread: 0.02 }, e.rig), t.add(d(j([[0.15, 0.3], [0.18, 0.36], [0.2, 0.5], [0.22, 0.6], [0.2, 0.66], [0.11, 0.7]], 24), a)), t.add(d(new g(0.17, 0.28, 0.03), o, [0, 0.32, 0.17], [-0.1, 0, 0])), t.add(d(new P(0.17, 0.022, 8, 26), o0(), [0, 0.37, 0], [Math.PI / 2, 0, 0])), t.add(d(new g(0.06, 0.05, 0.03), C0(), [0, 0.37, 0.175])), t.add(d(new P(0.14, 0.024, 8, 20), t0(), [0, 0.67, 0.01], [Math.PI / 2 + 0.12, 0, 0])), t.add(d(new P(0.032, 6e-3, 6, 12), C0(), [-0.18, 0.33, 0.06], [0, Math.PI / 2, 0])), t.add(b(C0(), [-0.18, 0.3, 0.06], [-0.18, 0.22, 0.06], 6e-3)), F((s) => {
      t.add(d(new p(0.1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), a, [s * 0.22, 0.63, 0], [0, 0, -s * 0.35], [1.05, 0.9, 1.05])), t.add(d(new P(0.085, 0.012, 6, 20), C0(), [s * 0.235, 0.61, 0], [Math.PI / 2, -s * 0.35, 0]));
    }), t.add(d(j([[0.12, 0.68], [0.135, 0.72], [0.14, 0.84], [0.115, 0.92], [0.05, 0.96], [0, 0.965]], 24), a)), t.add(d(new g(0.2, 0.032, 0.05), X(), [0, 0.82, 0.12])), m0(t, n, 0.82, 0.13, 0.04, 0.016, 0.6), t.add(d(new g(0.03, 0.2, 0.03), C0(), [0, 0.84, 0.13])), t.add(d(new k(0.04, 0.12, 10), o, [0, 0.99, -0.02], [-0.3, 0, 0])), f0(e, "armL", [-0.22, 0.6, 0], () => {
      B0(t, a, a, t0(), [-0.22, 0.6, 0], [-0.28, 0.46, 0.06], [-0.26, 0.38, 0.16], 0.045), t.add(d(I0(ie(0.36, 0.56, 0.08), 0.045), t0(), [-0.3, 0.42, 0.2], [0, -0.35, 0])), t.add(d(I0(ie(0.3, 0.5, 0.06), 0.03), o, [-0.29, 0.42, 0.225], [0, -0.35, 0])), t.add(d(new p(0.06, 14, 10), n, [-0.28, 0.44, 0.25], [0, -0.35, 0], [1, 1, 0.5]));
      for (const s of [0.25, 0.6]) t.add(d(new g(0.3, 0.025, 0.02), t0(), [-0.29, s, 0.235], [0, -0.35, 0]));
    }), f0(e, "armR", [0.22, 0.6, 0], () => {
      B0(t, a, a, t0(), [0.22, 0.6, 0], [0.29, 0.47, 0.05], [0.28, 0.42, 0.18], 0.045), t.add(b(de(), [0.28, 0.36, 0.14], [0.28, 0.5, 0.25], 0.018)), t.add(...Ce(t0(), [0.28, 0.5, 0.25], [0.34, 0.3, 0.34], 0.022, 6e-3)), t.add(d(new r.IcosahedronGeometry(0.07, 1), t0(), [0.35, 0.25, 0.36]));
      for (const s of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
        const i = d(new k(0.022, 0.06, 6), a, [0.35 + s[0] * 0.08, 0.25 + s[1] * 0.08, 0.36 + s[2] * 0.08]);
        i.quaternion.setFromUnitVectors(new r.Vector3(0, 1, 0), new r.Vector3(...s)), t.add(i);
      }
    });
  },
  razor_phantom({ body: e, main: t, accent: o, rig: n }) {
    const a = p0();
    W0(e, t, a, a, { x: 0.11, hip: 0.32, knee: 0.2, bend: 0.12, spread: 0.06, r: 0.045, stride: 0.05 }, n), e.add(d(j([[0.12, 0.3], [0.14, 0.36], [0.15, 0.48], [0.17, 0.58], [0.1, 0.65]], 22), t, [0, 0, 0.03], [0.2, 0, 0])), e.add(d(new P(0.135, 0.02, 8, 24), o, [0, 0.37, 0.06], [Math.PI / 2 + 0.2, 0, 0])), e.add(d(new P(0.1, 0.035, 10, 24), o, [0, 0.63, 0.1], [Math.PI / 2 + 0.25, 0, 0]));
    const s = new r.Shape();
    s.moveTo(-0.035, 0), s.quadraticCurveTo(-0.05, -0.25, 0.02, -0.5), s.lineTo(0.05, -0.46), s.quadraticCurveTo(0.03, -0.25, 0.035, 0), F((c) => e.add(d(I0(s, 0.012), o, [c * 0.05, 0.64, -0.02], [-1.1, c * 0.2, c * 0.25]))), e.add(d(new p(0.12, 18, 14), t, [0, 0.77, 0.12], void 0, [1, 1.05, 1.05])), e.add(d(new p(0.1, 18, 14, -Math.PI * 0.4, Math.PI * 0.8, 0.2, Math.PI * 0.6), D("porcelain", 15854820, 0.3), [0, 0.76, 0.14], [0, 0, 0], [1, 1.05, 1.1])), F((c) => e.add(d(new g(0.05, 0.012, 0.02), X(), [c * 0.04, 0.78, 0.245], [0, 0, c * 0.35]))), e.add(d(new g(8e-3, 0.06, 0.012), o, [0, 0.72, 0.248]));
    const i = D("razor_steel", 15134197, 0.18, 0.9);
    F((c) => {
      B0(e, t, a, a, [c * 0.16, 0.6, 0.06], [c * 0.27, 0.46, 0.1], [c * 0.3, 0.35, 0.22], 0.036), e.add(d(H0(0.38, 0.05, 0.01, 0.1, 0.04 * c), i, [c * 0.3, 0.37, 0.2], [-2.2, 0, c * 0.35])), e.add(d(new P(0.026, 8e-3, 6, 14), o, [c * 0.3, 0.35, 0.22], [0.4, 0, 0]));
    });
  },
  sovereign_auric({ body: e, main: t, accent: o }) {
    const n = D("royal_robe", 4988270, 0.8), a = D("ermine", 15855076, 0.95);
    e.add(d(_e([[0.31, 0], [0.29, 0.08], [0.22, 0.34], [0.19, 0.54], [0.17, 0.62], [0.08, 0.68]], 9, 0.03), n)), e.add(d(new P(0.3, 0.025, 8, 36), t, [0, 0.025, 0], [Math.PI / 2, 0, 0])), e.add(d(new g(0.08, 0.5, 0.02), t, [0, 0.3, 0.22], [-0.16, 0, 0]));
    for (let i = 0; i < 3; i++) e.add(d(new p(0.018, 10, 8), t, [0, 0.4 + i * 0.07, 0.21 - i * 0.012]));
    e.add(d(new P(0.17, 0.02, 8, 24), t, [0, 0.4, 0], [Math.PI / 2, 0, 0]));
    const s = new I(0.24, 0.36, 0.62, 24, 1, !0, Math.PI * 0.62, Math.PI * 0.76);
    e.add(d(s, D("royal_cape", 9116186, 0.85, 0, { side: r.DoubleSide }), [0, 0.33, -0.02])), e.add(d(new P(0.15, 0.065, 12, 28), a, [0, 0.64, 0], [Math.PI / 2, 0, 0], [1.05, 1, 0.7]));
    for (let i = 0; i < 8; i++) {
      const c = i / 8 * Math.PI * 2;
      e.add(d(new p(0.012, 6, 5), X(), [Math.cos(c) * 0.16, 0.66, Math.sin(c) * 0.16 + 0.01]));
    }
    e.add(d(new p(0.105, 18, 14), c0(), [0, 0.79, 0.02])), e.add(d(new k(0.09, 0.22, 16), a, [0, 0.66, 0.08], [Math.PI + 0.25, 0, 0], [1, 1, 0.7])), e.add(d(new P(0.04, 0.014, 6, 16), a, [0, 0.755, 0.1], [0.2, 0, 0], [1, 0.5, 1])), m0(e, o, 0.8, 0.105, 0.038, 0.014, 0.7), e.add(d(j([[0.1, 0.86], [0.11, 0.9], [0.115, 0.93]], 24, 0, Math.PI * 2), t));
    for (let i = 0; i < 7; i++) {
      const c = i / 7 * Math.PI * 2;
      e.add(d(new k(0.024, 0.075, 4), t, [Math.cos(c) * 0.105, 0.965, Math.sin(c) * 0.105])), e.add(d(new p(0.012, 6, 5), o, [Math.cos(c) * 0.105, 1, Math.sin(c) * 0.105]));
    }
    e.add(d(new r.OctahedronGeometry(0.025, 0), $(x0("#ef4444", 15680580), 0.9), [0, 0.9, 0.115], void 0, [1, 1.3, 0.6])), Pe(e, n, c0(), [0.17, 0.6, 0], [0.27, 0.42, 0.12], 0.06), Pe(e, n, c0(), [-0.17, 0.6, 0], [-0.25, 0.4, 0.1], 0.06), e.add(b(t, [0.27, 0.2, 0.14], [0.27, 0.86, 0.14], 0.018, 0.022)), e.add(d(new P(0.03, 0.01, 6, 14), t, [0.27, 0.84, 0.14], [Math.PI / 2, 0, 0])), e.add(d(new p(0.06, 16, 12), $(x0("#a855f7", 11032055), 1.2), [0.27, 0.91, 0.14])), e.add(d(new P(0.062, 8e-3, 6, 22), t, [0.27, 0.91, 0.14], [0, 0.3, 0]));
  },
  golem({ body: e, main: t, accent: o }) {
    const n = D("brass", 11962938, 0.36, 0.8), a = t0(), s = $(x0("#38bdf8", 3718648), 1.6);
    F((i) => {
      e.add(...q(a, [i * 0.11, 0.34, 0], [i * 0.13, 0.18, 0.02], 0.055, 0.05)), e.add(d(new I(0.07, 0.085, 0.16, 16), t, [i * 0.13, 0.1, 0.02])), e.add(d(new g(0.13, 0.05, 0.19), a, [i * 0.13, 0.025, 0.04])), e.add(b(A0(), [i * 0.16, 0.32, -0.04], [i * 0.16, 0.12, -0.03], 0.012));
    }), e.add(d(new g(0.3, 0.12, 0.22), a, [0, 0.37, 0])), e.add(d(j([[0.16, 0.42], [0.2, 0.46], [0.27, 0.58], [0.27, 0.68], [0.22, 0.76], [0.1, 0.78]], 8), t, [0, 0, 0], [0, Math.PI / 8, 0], [1, 1, 0.72])), e.add(d(new I(0.1, 0.1, 0.05, 22), a, [0, 0.6, 0.18], [Math.PI / 2, 0, 0])), e.add(d(new p(0.055, 14, 10), s, [0, 0.6, 0.19])), e.add(d(bt(0.095, 10, 0.03), n, [0, 0.6, 0.215]));
    for (const [i, c] of [[-0.19, 0.7], [0.19, 0.7], [-0.2, 0.5], [0.2, 0.5]]) e.add(d(new p(0.016, 8, 6), n, [i, c, 0.15]));
    e.add(d(new I(0.09, 0.09, 0.26, 18), n, [0, 0.62, -0.17], [Math.PI / 2, 0, 0], [1, 1, 1])), e.add(d(new I(0.035, 0.04, 0.2, 12), a, [0.08, 0.84, -0.16])), e.add(d(new I(0.05, 0.035, 0.03, 12), a, [0.08, 0.95, -0.16])), e.add(d(new g(0.08, 0.06, 0.08), a, [0, 0.8, 0])), e.add(d(j([[0.11, 0.82], [0.12, 0.86], [0.115, 0.93], [0.07, 0.98], [0, 0.995]], 24), t)), e.add(d(new P(0.117, 0.016, 8, 26), n, [0, 0.85, 0], [Math.PI / 2, 0, 0])), e.add(d(new g(0.15, 0.032, 0.05), s, [0, 0.905, 0.095])), e.add(b(a, [0.05, 0.98, 0], [0.07, 1.08, -0.02], 8e-3)), e.add(d(new p(0.018, 10, 8), s, [0.07, 1.09, -0.02])), F((i) => {
      e.add(d(new p(0.085, 16, 12), n, [i * 0.3, 0.7, 0])), e.add(...q(a, [i * 0.32, 0.66, 0], [i * 0.36, 0.48, 0.06], 0.045, 0.04)), e.add(d(new I(0.06, 0.07, 0.2, 16), t, [i * 0.37, 0.36, 0.1], [0.35, 0, 0])), e.add(b(A0(), [i * 0.41, 0.58, 0.02], [i * 0.41, 0.42, 0.08], 0.012));
      for (let c = 0; c < 3; c++) {
        const l = c / 3 * Math.PI * 2;
        e.add(b(a, [i * 0.37, 0.25, 0.14], [i * 0.37 + Math.cos(l) * 0.05, 0.17, 0.16 + Math.sin(l) * 0.05], 0.018, 0.012));
      }
    });
  },
  ironclad_colossus({ body: e, main: t, accent: o }) {
    const n = t0(), a = $(x0("#f59e0b", 16096779), 1.6);
    F((s) => {
      e.add(d(new g(0.16, 0.2, 0.6), n, [s * 0.24, 0.1, 0]));
      for (let i = 0; i < 7; i++) e.add(d(new g(0.17, 0.025, 0.04), D("tread", 2435117, 0.7, 0.5), [s * 0.24, 0.205, -0.25 + i * 0.083]));
      for (let i = 0; i < 3; i++) {
        const c = new I(0.07, 0.07, 0.03, 18);
        c.rotateZ(Math.PI / 2), e.add(d(c, A0(), [s * 0.33, 0.1, -0.19 + i * 0.19]));
      }
    }), e.add(d(new g(0.5, 0.36, 0.44), t, [0, 0.42, 0])), e.add(d(new g(0.54, 0.06, 0.48), n, [0, 0.25, 0])), e.add(d(new g(0.24, 0.14, 0.03), a, [0, 0.44, 0.215]));
    for (let s = 0; s < 4; s++) e.add(d(new g(0.02, 0.16, 0.025), n, [-0.09 + s * 0.06, 0.44, 0.232]));
    for (const s of [-0.21, 0.21]) for (const i of [0.3, 0.56]) e.add(d(new p(0.018, 8, 6), A0(), [s, i, 0.225]));
    F((s) => {
      e.add(d(new I(0.045, 0.055, 0.32, 14), n, [s * 0.15, 0.74, -0.16])), e.add(d(new I(0.065, 0.05, 0.04, 14), t, [s * 0.15, 0.9, -0.16]));
    }), e.add(d(j([[0.15, 0.6], [0.16, 0.64], [0.15, 0.74], [0.1, 0.79], [0, 0.8]], 26), t)), e.add(d(new g(0.2, 0.04, 0.1), a, [0, 0.68, 0.12])), e.add(d(new p(0.1, 16, 12), n, [0.32, 0.52, 0])), e.add(d(new I(0.07, 0.08, 0.36, 18), t, [0.36, 0.46, 0.14], [Math.PI / 2 - 0.2, 0, 0])), e.add(d(new P(0.075, 0.018, 8, 22), A0(), [0.36, 0.42, 0.31], [-0.2, 0, 0])), e.add(d(new I(0.04, 0.04, 0.02, 16), X(), [0.36, 0.42, 0.33], [Math.PI / 2 - 0.2, 0, 0])), e.add(d(new p(0.1, 16, 12), n, [-0.32, 0.52, 0])), e.add(...q(t, [-0.34, 0.5, 0.04], [-0.38, 0.36, 0.2], 0.06, 0.05));
    for (const s of [-1, 1]) e.add(d(new k(0.035, 0.16, 8), A0(), [-0.38 + s * 0.04, 0.3, 0.28], [1.2, 0, s * 0.4]));
  },
  brute(e) {
    const { body: t, main: o, accent: n } = e, a = dt();
    W0(t, o, o, a, { x: 0.13, hip: 0.3, knee: 0.16, r: 0.075, spread: 0.03 }, e.rig), t.add(d(new I(0.19, 0.22, 0.12, 20), o0(), [0, 0.3, 0.01])), t.add(d(new p(0.28, 22, 16), o, [0, 0.52, -0.02], [0.3, 0, 0], [1.15, 0.92, 0.95])), t.add(d(new p(0.17, 18, 12), o, [0, 0.4, 0.12], void 0, [1.1, 0.9, 0.8]));
    for (const [s, i, c, l] of [[-0.13, 0.72, -0.12, 0.11], [0.12, 0.74, -0.1, 0.1], [0, 0.78, -0.18, 0.12], [0.2, 0.62, -0.17, 0.08]])
      t.add(d(new r.DodecahedronGeometry(l, 0), a, [s, i, c], [s * 3, i, c * 2], [1, 0.75, 1]));
    t.add(d(new p(0.1, 16, 12), o, [0, 0.66, 0.22])), t.add(d(new g(0.18, 0.04, 0.06), o, [0, 0.7, 0.29], [0.3, 0, 0])), m0(t, n, 0.67, 0.31, 0.04, 0.016, 0.6), t.add(d(new g(0.2, 0.08, 0.14), a, [0, 0.59, 0.28], [0.15, 0, 0])), F((s) => t.add(d(new k(0.02, 0.08, 8), le(), [s * 0.07, 0.65, 0.33], [-0.2, 0, -s * 0.2]))), F((s) => f0(e, s < 0 ? "armL" : "armR", [s * 0.27, 0.6, 0], () => {
      t.add(d(new p(0.11, 16, 12), o, [s * 0.27, 0.6, 0])), t.add(...q(o, [s * 0.29, 0.58, 0], [s * 0.37, 0.38, 0.08], 0.075, 0.065)), t.add(b(o, [s * 0.37, 0.38, 0.08], [s * 0.35, 0.2, 0.16], 0.065, 0.06)), t.add(d(new r.DodecahedronGeometry(0.12, 1), a, [s * 0.35, 0.14, 0.18], [0.3, s, 0], [1.05, 0.9, 1]));
      for (let i = 0; i < 3; i++) t.add(d(new p(0.03, 10, 8), n, [s * 0.35 + (i - 1) * 0.06, 0.16, 0.29]));
    }));
  },
  monk_enemy({ body: e, main: t, accent: o, rig: n }) {
    const a = c0(), s = D("acolyte_brass", 14853690, 0.34, 0.45), i = p0(), c = D("wrap", 15195332, 0.9);
    F((l) => {
      const w = e.children.length, h = l * 0.05;
      e.add(b(t, [l * 0.07, 0.36, 0], [l * 0.135, 0.2, h + 0.05], 0.066, 0.08), d(new p(0.08, 12, 8), t, [l * 0.135, 0.2, h + 0.05])), e.add(b(t, [l * 0.135, 0.2, h + 0.05], [l * 0.15, 0.09, h], 0.078, 0.046), b(c, [l * 0.15, 0.1, h], [l * 0.15, 0.04, h], 0.036, 0.032)), e.add(d(new p(0.042, 10, 8), a, [l * 0.157, 0.025, h + 0.035], [0, l * 0.3, 0], [0.9, 0.6, 1.7])), n?.attach(l < 0 ? "legL" : "legR", [l * 0.07, 0.36, 0], e.children.slice(w));
    }), e.add(d(j([[0.1, 0.34], [0.1, 0.42], [0.145, 0.53], [0.155, 0.59], [0.1, 0.65], [0.045, 0.68]], 20), a, [0, 0, 5e-3], void 0, [1, 1, 0.8])), e.add(d(j([[0.13, 0.36], [0.125, 0.43], [0.168, 0.54], [0.18, 0.6], [0.12, 0.655]], 20, 0.62, Math.PI * 2 - 1.24), t, [0, 0, -5e-3], void 0, [1, 1, 0.84])), e.add(d(new P(0.118, 0.028, 8, 20), o, [0, 0.37, 0], [Math.PI / 2, 0, 0], [1, 0.9, 1.2])), e.add(d(new g(0.05, 0.24, 0.014), o, [0.07, 0.25, 0.135], [-0.12, 0, 0.12]), d(new g(0.045, 0.19, 0.014), o, [0.02, 0.27, 0.14], [-0.1, 0, -0.12])), e.add(b(a, [0, 0.64, 0], [0, 0.76, 0.015], 0.05, 0.043)), e.add(d(new p(0.1, 18, 14), a, [0, 0.83, 0.025], void 0, [0.94, 1.06, 1])), e.add(d(new p(0.106, 18, 8, Math.PI * 0.02, Math.PI * 0.96, Math.PI * 0.2, Math.PI * 0.34), s, [0, 0.832, 0.027], void 0, [0.95, 1.06, 1.02])), e.add(d(new g(0.022, 0.06, 0.03), s, [0, 0.815, 0.135])), m0(e, $(16638023, 1.2), 0.838, 0.128, 0.04, 0.014, 0.55), e.add(d(new p(0.036, 10, 8), i, [0, 0.95, -0.02]), b(i, [0, 0.94, -0.04], [0.02, 0.78, -0.14], 0.022, 0.024), b(i, [0.02, 0.78, -0.14], [0.05, 0.58, -0.19], 0.024, 0.01));
    for (let l = 0; l < 11; l++) {
      const w = l / 11 * Math.PI * 2;
      e.add(d(new p(0.022, 6, 5), de(), [Math.cos(w) * 0.115, 0.63 - Math.sin(w) * 0.035, Math.sin(w) * 0.095 + 0.03]));
    }
    for (const [l, w, h, f] of [["R", [0.175, 0.6, 0], [0.28, 0.47, 0.07], [0.21, 0.54, 0.25]], ["L", [-0.175, 0.6, 0], [-0.29, 0.46, 0.03], [-0.19, 0.64, 0.17]]]) {
      const u = e.children.length;
      e.add(...q(a, w, h, 0.052, 0.042)), n?.attach(`arm${l}`, w, e.children.slice(u));
      const M = e.children.length;
      e.add(b(c, h, f, 0.04, 0.036));
      const m = [h[0] + (f[0] - h[0]) * 0.6, h[1] + (f[1] - h[1]) * 0.6, h[2] + (f[2] - h[2]) * 0.6];
      e.add(b(s, m, f, 0.056, 0.046), d(new p(0.062, 12, 9), s, f, void 0, [1, 0.95, 1.05])), e.add(d(new g(0.095, 0.03, 0.03), s, [f[0], f[1] + 0.012, f[2] + 0.055])), n?.attach(`fore${l}`, h, e.children.slice(M), `arm${l}`);
    }
  },
  succubus(e) {
    const { body: t, main: o, accent: n } = e, a = D("siren_skin", 15320790, 0.55), s = D("horn", 2759485, 0.45), i = D("wing_membrane", 5967662, 0.7, 0, { side: r.DoubleSide });
    W0(t, a, a, s, { x: 0.06, hip: 0.36, knee: 0.2, r: 0.038, bend: 0.03 }, e.rig), t.add(d(_e([[0.17, 0.16], [0.15, 0.24], [0.11, 0.4], [0.12, 0.48], [0.13, 0.56], [0.08, 0.66]], 6, 0.02), o)), t.add(d(new P(0.105, 0.014, 6, 22), n, [0, 0.43, 0], [Math.PI / 2, 0, 0])), t.add(b(a, [0, 0.64, 0], [0, 0.7, 0.01], 0.032)), t.add(d(new p(0.1, 18, 14), a, [0, 0.79, 0.02], void 0, [0.95, 1.05, 1])), m0(t, $(x0("#f472b6", 16020150), 1.6), 0.8, 0.105, 0.036, 0.014, 0.6), t.add(d(new p(0.112, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), D("siren_hair", 1968927, 0.6), [0, 0.8, 0])), t.add(d(new k(0.09, 0.36, 14), D("siren_hair", 1968927, 0.6), [0, 0.62, -0.08], [Math.PI - 0.15, 0, 0])), F((c) => {
      t.add(d(new P(0.06, 0.016, 8, 16, Math.PI * 1.1), s, [c * 0.08, 0.9, 0], [0, c * 0.5, c > 0 ? 0 : Math.PI], [1, 1, 1])), t.add(d(new k(0.016, 0.05, 8), s, [c * 0.15, 0.88, 0.02], [0, 0, -c * 1.9]));
    }), t.add(d(new k(0.1, 0.12, 18, 1, !0, -Math.PI * 0.45, Math.PI * 0.9), D("veil", 16361684, 0.4, 0, { transparent: !0, opacity: 0.55, depthWrite: !1, side: r.DoubleSide }), [0, 0.73, 0.025], [Math.PI, 0, 0])), f0(e, "armR", [0.12, 0.62, 0], () => B0(t, a, a, a, [0.12, 0.62, 0], [0.19, 0.5, 0.06], [0.2, 0.55, 0.18], 0.028)), f0(e, "armL", [-0.12, 0.62, 0], () => B0(t, a, a, a, [-0.12, 0.62, 0], [-0.17, 0.48, 0.02], [-0.16, 0.36, 0.06], 0.028)), F((c) => f0(e, c < 0 ? "wingL" : "wingR", [c * 0.06, 0.59, -0.1], () => {
      const l = d(it(0.42, 0.34, 3), i, [c * 0.06, 0.58, -0.1], [0.2, c * -0.45, 0], [c, 1, 1]);
      t.add(l), t.add(b(s, [c * 0.06, 0.6, -0.1], [c * 0.36, 0.86, -0.28], 0.014, 8e-3));
    })), t.add(b(o, [0, 0.36, -0.1], [0.06, 0.22, -0.3], 0.022, 0.016)), t.add(b(o, [0.06, 0.22, -0.3], [0.16, 0.2, -0.42], 0.016, 0.012)), t.add(d(new r.OctahedronGeometry(0.045, 0), n, [0.19, 0.21, -0.45], [0, 0.6, 0], [1, 0.4, 1.4]));
  },
  gaol_bulwark({ body: e, main: t, accent: o, rig: n }) {
    const a = A0();
    W0(e, t0(), a, t0(), { x: 0.12, hip: 0.32, knee: 0.17, r: 0.065, spread: 0.03 }, n), e.add(d(j([[0.18, 0.28], [0.21, 0.36], [0.24, 0.52], [0.24, 0.6], [0.14, 0.68]], 24), t, [0, 0, -0.04])), F((s) => e.add(d(new p(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), a, [s * 0.24, 0.6, -0.04], [0, 0, -s * 0.4]))), e.add(d(j([[0.13, 0.66], [0.15, 0.7], [0.15, 0.8], [0.12, 0.87], [0, 0.89]], 24), a, [0, 0, -0.04])), e.add(d(new I(0.2, 0.2, 0.015, 26), a, [0, 0.7, -0.04])), e.add(d(new g(0.16, 0.025, 0.04), X(), [0, 0.77, 0.1])), m0(e, o, 0.77, 0.105, 0.035, 0.012, 0.6), e.add(d(I0(ie(0.6, 0.76, 0.1), 0.06), t0(), [0, 0.42, 0.24])), e.add(d(I0(ie(0.52, 0.68, 0.08), 0.03), t, [0, 0.42, 0.27]));
    for (let s = -2; s <= 2; s++) e.add(d(new I(0.012, 0.012, 0.62, 10), a, [s * 0.1, 0.42, 0.29]));
    for (const s of [0.18, 0.66]) e.add(d(new g(0.5, 0.03, 0.025), a, [0, s, 0.29]));
    e.add(d(I0(ie(0.13, 0.15, 0.03), 0.025), o, [0, 0.45, 0.3])), e.add(d(new P(0.025, 8e-3, 6, 14), X(), [0, 0.47, 0.315])), e.add(d(new g(0.014, 0.04, 0.01), X(), [0, 0.43, 0.315]));
  },
  shard_caller({ body: e, main: t, accent: o }) {
    const n = $(x0("#67e8f9", 6809849), 1.3);
    Lt(e, t, o, { hem: 0.26 }), m0(e, n, 0.76, 0.16, 0.034, 0.014, 0.6), Pe(e, t, c0(), [0.15, 0.6, 0], [0.24, 0.5, 0.14]), Pe(e, t, c0(), [-0.15, 0.6, 0], [-0.21, 0.42, 0.08]), e.add(d(new r.OctahedronGeometry(0.07, 0), n, [0.25, 0.68, 0.16], [0, 0.3, 0], [0.8, 1.5, 0.8]));
    for (let a = 0; a < 3; a++) {
      const s = a / 3 * Math.PI * 2;
      e.add(d(new r.OctahedronGeometry(0.03, 0), n, [0.25 + Math.cos(s) * 0.09, 0.66, 0.16 + Math.sin(s) * 0.09], [0, s, 0.3], [0.7, 1.6, 0.7]));
    }
    F((a) => {
      for (let s = 0; s < 2; s++) e.add(d(new r.OctahedronGeometry(0.035 - s * 0.01, 0), n, [a * (0.15 + s * 0.03), 0.64 + s * 0.03, -0.04], [0, 0, -a * (0.3 + s * 0.3)], [0.6, 1.6, 0.6]));
    });
  },
  gilded_chaplain({ body: e, main: t, accent: o }) {
    const n = C0(), a = $(x0("#fde68a", 16639626), 1.5), s = D("chaplain_robe", 15918793, 0.85);
    Lt(e, s, n, { hem: 0.27 }), e.add(d(new g(0.1, 0.56, 0.02), t, [0, 0.34, 0.2], [-0.24, 0, 0])), e.add(d(new g(0.03, 0.12, 0.022), n, [0, 0.46, 0.18], [-0.24, 0, 0])), e.add(d(new g(0.08, 0.025, 0.022), n, [0, 0.48, 0.18], [-0.24, 0, 0])), m0(e, a, 0.76, 0.16, 0.034, 0.013, 0.6), e.add(d(new P(0.16, 0.012, 6, 30), n, [0, 0.78, -0.1]));
    for (let i = 0; i < 12; i++) {
      const c = i / 12 * Math.PI * 2;
      e.add(d(new k(0.014, 0.07, 4), n, [Math.cos(c) * 0.19, 0.78 + Math.sin(c) * 0.19, -0.1], [0, 0, c - Math.PI / 2]));
    }
    Pe(e, s, c0(), [0.15, 0.6, 0], [0.24, 0.52, 0.14]), Pe(e, s, c0(), [-0.15, 0.6, 0], [-0.21, 0.42, 0.08]), e.add(...Ce(n, [0.24, 0.5, 0.16], [0.27, 0.32, 0.2], 0.015, 4e-3)), e.add(d(j([[0, 0.2], [0.05, 0.22], [0.065, 0.26], [0.05, 0.3], [0.02, 0.33]], 16), n, [0.27, 0, 0.2])), e.add(d(new p(0.04, 12, 10), a, [0.27, 0.265, 0.2]));
  },
  chain_binder({ body: e, main: t, accent: o, rig: n }) {
    const a = D("pale_skin", 12101786, 0.75), s = t0();
    W0(e, t, o0(), s, { x: 0.09, r: 0.055 }, n), e.add(d(j([[0.15, 0.3], [0.16, 0.38], [0.19, 0.52], [0.21, 0.6], [0.12, 0.68]], 22), a)), e.add(d(I0(ie(0.26, 0.4, 0.04), 0.02), o0(), [0, 0.38, 0.15], [-0.1, 0, 0])), e.add(d(new P(0.165, 0.02, 8, 24), o0(), [0, 0.38, 0], [Math.PI / 2, 0, 0])), e.add(d(new g(0.07, 0.06, 0.03), o, [0, 0.38, 0.17])), e.add(d(new p(0.12, 18, 14), t, [0, 0.79, 0.02], void 0, [1, 1.05, 1])), e.add(d(new k(0.1, 0.18, 16), t, [0, 0.93, -0.01], [-0.2, 0, 0])), e.add(d(new k(0.18, 0.14, 18), t, [0, 0.66, 0], [0, 0, 0], [1, 1, 0.9])), F((i) => e.add(d(new p(0.026, 10, 8), X(), [i * 0.045, 0.8, 0.12], void 0, [1.2, 0.8, 0.5]))), m0(e, $(x0("#f59e0b", 16096779), 1.7), 0.8, 0.13, 0.045, 0.011, 0.8), F((i) => {
      B0(e, a, a, a, [i * 0.2, 0.6, 0], [i * 0.27, 0.45, 0.05], [i * 0.27, 0.33, 0.14], 0.045);
      for (let c = 0; c < 3; c++) e.add(d(new P(0.05, 0.01, 6, 16), s, [i * 0.27, 0.36 + c * 0.04, 0.11 - c * 0.03], [Math.PI / 2 - 0.6, 0, 0]));
    }), e.add(...Ce(s, [0.27, 0.32, 0.16], [0.3, 0.05, 0.34], 0.022, 6e-3)), e.add(d(new P(0.06, 0.016, 8, 20, Math.PI * 1.6), s, [0.32, 0.03, 0.4], [Math.PI / 2, 0, 0.6])), e.add(...Ce(s, [-0.27, 0.32, 0.16], [-0.22, 0.14, 0.24], 0.02, 6e-3));
  },
  silt_lurker({ body: e, main: t, accent: o }) {
    const n = D("mud", 3881514, 0.98);
    e.add(d(new p(0.32, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), t, [0, 0, -0.02], void 0, [1.15, 0.62, 1.1]));
    for (let a = 0; a < 9; a++) {
      const s = a / 9 * Math.PI * 2;
      e.add(d(new p(0.09, 12, 8), n, [Math.cos(s) * 0.36, 0.02, Math.sin(s) * 0.34], void 0, [1.3, 0.45, 1.1]));
    }
    for (const [a, s, i] of [[-0.12, -0.12, 1], [0.12, -0.12, 1], [0, -0.2, 1.1], [-0.18, 0.02, 0.9], [0.18, 0.02, 0.9], [0, -0.02, 1.2]])
      e.add(d(new p(0.1 * i, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), o, [a, 0.13 + (0.1 - Math.abs(a)) * 0.3, s], [0.4, a * 3, 0], [1.2, 0.35, 1]));
    e.add(d(new I(0.1, 0.12, 0.04, 22), X(), [0, 0.12, 0.27], [1.2, 0, 0]));
    for (let a = 0; a < 9; a++) {
      const s = a / 9 * Math.PI * 2, i = d(new k(0.016, 0.055, 6), le(), [Math.cos(s) * 0.1, 0.12 + Math.sin(s) * 0.04, 0.29 + Math.sin(s) * 0.07], [1.2, 0, s + Math.PI / 2]);
      e.add(i);
    }
    F((a) => {
      e.add(b(t, [a * 0.09, 0.15, 0.14], [a * 0.13, 0.33, 0.2], 0.022, 0.014)), e.add(d(new p(0.035, 12, 10), D("lurker_eye", 15987144, 0.3), [a * 0.13, 0.35, 0.21])), e.add(d(new p(0.015, 8, 6), X(), [a * 0.13, 0.355, 0.24]));
    });
  },
  bog_chanter({ body: e, main: t, accent: o }) {
    const n = D("chanter_belly", 13223834, 0.55), a = D("chanter_weed", 3099170, 0.95), s = D("chanter_wet", 3820076, 0.25, 0.05), i = $(x0("#a3e635", 10741301), 0.55);
    F((c) => {
      e.add(...q(t, [c * 0.1, 0.22, -0.02], [c * 0.2, 0.15, 0.08], 0.06, 0.05)), e.add(b(t, [c * 0.2, 0.15, 0.08], [c * 0.14, 0.04, 0.06], 0.05, 0.035)), e.add(d(new p(0.05, 10, 8), s, [c * 0.15, 0.02, 0.11], void 0, [1.4, 0.4, 1.7]));
    }), e.add(d(j([[0.02, 0.14], [0.2, 0.18], [0.24, 0.3], [0.21, 0.44], [0.14, 0.53], [0.05, 0.56]], 22), t, [0, 0, -0.03], [0.32, 0, 0])), e.add(d(new p(0.16, 16, 12), n, [0, 0.32, 0.09], [0.32, 0, 0], [1, 1.1, 0.6])), e.add(d(new p(0.15, 18, 14), t, [0, 0.55, 0.12], void 0, [1.35, 0.72, 1.1])), e.add(d(new P(0.12, 0.012, 6, 26, Math.PI), X(), [0, 0.52, 0.2], [Math.PI / 2 + 0.25, 0, Math.PI], [1.3, 1, 1])), e.add(d(new p(0.09, 14, 12), i, [0, 0.45, 0.2], void 0, [1.2, 0.9, 0.9])), F((c) => {
      e.add(d(new p(0.045, 12, 10), t, [c * 0.1, 0.62, 0.16])), e.add(d(new p(0.028, 10, 8), D("chanter_eye", 15261808, 0.2), [c * 0.11, 0.63, 0.19])), e.add(d(new g(8e-3, 0.03, 8e-3), X(), [c * 0.115, 0.63, 0.215]));
    }), F((c) => {
      B0(e, t, t, s, [c * 0.19, 0.42, 0.04], [c * 0.28, 0.5, 0.12], [c * 0.26, 0.64, 0.18], 0.032);
      for (let l = -1; l <= 1; l++) e.add(d(new k(0.012, 0.07, 5), s, [c * 0.26 + l * 0.022, 0.69, 0.19], [0, 0, l * 0.3]));
    }), e.add(b(de(), [0.02, 0.4, -0.18], [0.06, 0.9, -0.24], 0.012, 9e-3));
    for (let c = 0; c < 4; c++) e.add(d(new k(0.01, 0.16, 5), D("reed", 9079370, 0.85), [0.06 + (c - 1.5) * 0.02, 0.92, -0.24], [0, 0, (c - 1.5) * 0.25]));
    e.add(d(new p(0.035, 10, 8), h0(), [0.06, 0.82, -0.24], void 0, [1, 1.2, 0.9])), e.add(d(new p(0.018, 8, 6), o, [0.06, 0.74, -0.22]));
    for (const [c, l, w] of [[0.16, 0.42, 0.02], [-0.15, 0.46, -0.06], [0.05, 0.5, -0.16], [-0.06, 0.36, -0.18]])
      e.add(d(new k(0.025, 0.14, 5), a, [c, l - 0.06, w], [Math.PI, 0, 0], [1, 1, 0.4]));
  },
  bell_ringer({ body: e, main: t, accent: o, rig: n }) {
    const a = D("bell_brass", 13145914, 0.3, 0.85), s = t0(), i = D("old_skin", 13084044, 0.75);
    W0(e, t, t, o0(), { x: 0.08, r: 0.05, hip: 0.32 }, n), e.add(d(j([[0.17, 0.12], [0.18, 0.2], [0.17, 0.34], [0.18, 0.48], [0.2, 0.58], [0.12, 0.66]], 22), t, [0, 0, 0], [0.18, 0, 0])), e.add(d(new P(0.175, 0.018, 8, 24), o0(), [0, 0.36, 0.03], [Math.PI / 2 + 0.18, 0, 0])), e.add(d(new P(0.045, 7e-3, 6, 16), s, [0.13, 0.32, 0.12], [0.3, 0.9, 0]));
    for (let c = 0; c < 4; c++) e.add(d(new g(0.012, 0.06, 6e-3), s, [0.11 + c * 0.016, 0.27, 0.14], [0, 0, (c - 1.5) * 0.3]));
    e.add(d(new p(0.1, 16, 12), i, [0, 0.74, 0.1])), e.add(d(new p(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), o0(), [0, 0.77, 0.09], [-0.15, 0, 0], [1, 0.7, 1.05])), e.add(d(new k(0.022, 0.07, 8), i, [0, 0.73, 0.21], [Math.PI / 2 + 0.3, 0, 0])), e.add(d(new k(0.06, 0.12, 10), D("grey_beard", 12104876, 0.95), [0, 0.64, 0.15], [Math.PI + 0.25, 0, 0], [1, 1, 0.6])), m0(e, D("rheumy_eye", 14209728, 0.3), 0.76, 0.185, 0.035, 0.011, 0.5), B0(e, t, t, i, [-0.18, 0.58, 0.04], [-0.22, 0.44, 0.1], [-0.2, 0.33, 0.16], 0.035), B0(e, t, t, i, [0.18, 0.6, 0.04], [0.28, 0.76, 0.06], [0.24, 0.95, 0.12], 0.035), e.add(d(new P(0.03, 8e-3, 6, 14), s, [0.24, 0.86, 0.12], [Math.PI / 2, 0, 0])), e.add(...Ce(s, [0.24, 0.86, 0.12], [0.2, 0.5, 0.06], 0.016, 5e-3)), e.add(b(de(), [0.24, 0.88, 0.14], [0.24, 0.98, 0.12], 0.014)), e.add(d(j([[2e-3, -0.17], [0.08, -0.18], [0.088, -0.17], [0.065, -0.12], [0.052, -0.06], [0.038, -0.012], [2e-3, 0]], 22), a, [0.24, 0.89, 0.15])), e.add(d(new P(0.083, 8e-3, 6, 24), o, [0.24, 0.715, 0.15], [Math.PI / 2, 0, 0])), e.add(d(new p(0.022, 10, 8), s, [0.24, 0.7, 0.15]));
  },
  bat(e) {
    const { body: t, main: o, accent: n } = e, a = o, s = D("shriek_membrane", 9264053, 0.7, 0, { side: r.DoubleSide });
    t.add(d(new p(0.1, 14, 10), a, [0, 0.53, -0.07], [0.35, 0, 0], [0.9, 0.95, 1.4]));
    const i = [0, 0.62, 0.1];
    t.add(d(new p(0.104, 14, 10), a, i, void 0, [1.02, 0.92, 0.95]));
    for (let h = -2; h <= 2; h++) t.add(d(new k(0.035, 0.1, 5), a, [h * 0.045, 0.655 - Math.abs(h) * 0.022, -5e-3], [-1.15, 0, -h * 0.35]));
    t.add(d(new k(0.045, 0.13, 6), a, [0, 0.47, -0.22], [-1.9, 0, 0])), F((h) => {
      t.add(d(new k(0.066, 0.24, 9), a, [h * 0.088, 0.77, 0.075], [-0.12, 0, -h * 0.42], [1, 1, 0.45])), t.add(d(new k(0.042, 0.18, 8), n, [h * 0.086, 0.758, 0.098], [-0.12, 0, -h * 0.42], [1, 1, 0.35])), t.add(d(new k(0.013, 0.05, 5), le(), [h * 0.033, 0.588, 0.192], [Math.PI - 0.2, 0, 0])), t.add(d(new k(0.01, 0.034, 5), le(), [h * 0.026, 0.535, 0.187])), t.add(b(a, [h * 0.04, 0.47, -0.08], [h * 0.05, 0.38, -0.05], 0.014, 8e-3, 5));
    }), t.add(d(new p(0.052, 10, 8), X(), [0, 0.572, 0.166], void 0, [1.15, 0.95, 0.62])), t.add(d(new p(0.05, 10, 6), a, [0, 0.522, 0.135], void 0, [1.1, 0.5, 1.1])), t.add(d(new k(0.026, 0.04, 6), a, [0, 0.635, 0.202], [Math.PI / 2 - 0.5, 0, 0])), F((h) => t.add(d(new p(0.024, 6, 5), $(15680580, 1.8), [h * 0.053, 0.652, 0.182], [0, 0, h * 0.35], [1.3, 0.8, 0.7])));
    const c = new r.Matrix4().makeRotationZ(0.26).multiply(new r.Matrix4().makeRotationX(1.62)), l = (h, f, u) => {
      const M = new r.Vector3(f, u, 0).applyMatrix4(c);
      return [h * (0.06 + M.x), 0.56 + M.y, -0.04 + M.z];
    }, w = new r.Shape();
    w.moveTo(0, 0.05), w.lineTo(0.2, 0.19), w.quadraticCurveTo(0.42, 0.2, 0.6, -0.02), w.quadraticCurveTo(0.47, -0.02, 0.42, -0.2), w.quadraticCurveTo(0.31, -0.1, 0.22, -0.26), w.quadraticCurveTo(0.13, -0.14, 0, -0.17), F((h) => f0(e, h < 0 ? "wingL" : "wingR", [h * 0.06, 0.56, -0.04], () => {
      const f = new r.ShapeGeometry(w, 5);
      f.applyMatrix4(c), h < 0 && (f.scale(-1, 1, 1), f.index.array.reverse()), t.add(d(f, s, [h * 0.06, 0.56, -0.04]));
      const u = l(h, 0.2, 0.19);
      t.add(b(a, l(h, 0, 0.04), u, 0.026, 0.017, 6));
      for (const [M, m] of [[0.6, -0.02], [0.42, -0.2], [0.22, -0.26]]) t.add(b(a, u, l(h, M, m), 0.013, 5e-3, 5));
      t.add(d(new k(0.013, 0.05, 5), le(), [u[0], u[1] + 0.02, u[2] + 0.02], [0.8, 0, 0]));
    }));
  },
  dwarf_ghoul(e) {
    const { body: t, main: o } = e, n = D("husk_flesh", 9411192, 0.85), a = D("husk_beard", 13617070, 0.95), s = D("husk_gold", 15776058, 0.34, 0.45, { side: r.DoubleSide });
    W0(t, o, s, t0(), { x: 0.1, hip: 0.27, knee: 0.15, r: 0.058, spread: 0.04, bend: 0.04 }, e.rig), t.add(d(_e([[0.205, 0.17], [0.18, 0.26], [0.13, 0.36]], 6, 0.035, 20), o)), t.add(d(j([[0.135, 0.31], [0.165, 0.36], [0.2, 0.47], [0.205, 0.55], [0.16, 0.62], [0.08, 0.65]], 22), s, [0, 0, 0], [0.16, 0, 0], [1.05, 1, 0.84])), t.add(d(new P(0.15, 0.022, 5, 16), o0(), [0, 0.325, 0.01], [Math.PI / 2 + 0.1, 0, 0], [1.05, 0.86, 1]));
    for (const [c, l, w, h] of [[-0.115, 0.55, 0.5, 0.09], [-0.1, 0.475, -0.4, 0.1], [-0.122, 0.405, 0.35, 0.08]]) t.add(d(new g(0.02, h, 0.02), $(11032055, 1.8), [c, l, 0.158 + (l - 0.4) * 0.28], [0.1, -0.5, w]));
    const i = [0, 0.71, 0.1];
    t.add(d(new p(0.105, 14, 10), n, i, void 0, [1, 1.02, 0.98])), t.add(d(new k(0.026, 0.07, 5), n, [0, 0.705, 0.21], [0.5, 0, 0])), F((c) => t.add(d(new p(0.034, 7, 6), X(), [c * 0.045, 0.735, 0.183], void 0, [1.1, 0.8, 0.6]))), m0(t, $(11032055, 1.8), 0.735, 0.202, 0.045, 0.017, 0.9), t.add(d(j([[6e-3, 0.3], [0.036, 0.36], [0.066, 0.46], [0.1, 0.57], [0.112, 0.64], [0.095, 0.69], [0.03, 0.715]], 14), a, [0, 0, 0.285], [-0.1, 0, 0], [1, 1, 0.72])), t.add(d(new P(0.062, 0.014, 5, 12), s, [0, 0.46, 0.239], [Math.PI / 2 - 0.1, 0, 0], [1.12, 0.84, 1])), t.add(d(new P(0.036, 0.013, 5, 10), s, [0, 0.37, 0.248], [Math.PI / 2 - 0.1, 0, 0], [1.12, 0.84, 1])), t.add(d(new p(0.114, 14, 7, 0, Math.PI * 2, 0, Math.PI * 0.42), s, [0, 0.72, 0.092], [-0.1, 0, 0])), t.add(d(new I(0.122, 0.112, 0.045, 18, 1, !0), s, [0, 0.782, 0.085], [-0.1, 0, 0]));
    for (let c = 0; c < 7; c++) {
      const l = Math.PI / 2 + c / 7 * Math.PI * 2, w = c === 0 ? 0.13 : 0.085;
      t.add(d(new k(0.027, w, 4), s, [Math.cos(l) * 0.118, 0.8 + w / 2, 0.082 + Math.sin(l) * 0.115]));
    }
    F((c) => {
      t.add(d(new p(0.112, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), s, [c * 0.195, 0.565, 5e-3], [0, 0, -c * 0.55], [1.05, 0.9, 1.1])), t.add(d(new P(0.108, 0.014, 5, 14), t0(), [c * 0.2, 0.56, 5e-3], [Math.PI / 2, c * 0.55, 0], [1.05, 1.1, 1]));
    }), F((c) => f0(e, c < 0 ? "armL" : "armR", [c * 0.21, 0.55, 0.02], () => {
      t.add(...q(n, [c * 0.21, 0.55, 0.02], [c * 0.31, 0.41, 0.07], 0.048, 0.04)), t.add(b(s, [c * 0.31, 0.41, 0.07], [c * 0.29, 0.29, 0.22], 0.05, 0.062, 9)), t.add(d(new p(0.062, 8, 7), s, [c * 0.288, 0.275, 0.245], void 0, [1.1, 0.8, 1.1]));
      for (let l = -1; l < 2; l++) t.add(d(new k(0.019, 0.13, 5), s, [c * 0.286 + l * 0.038, 0.235, 0.315], [Math.PI / 2 + 0.7, 0, -l * 0.2]));
    }));
  },
  scorpio({ body: e, main: t, accent: o }) {
    const n = t, a = $(x0("#fbbf24", 16498468), 1.4);
    for (let h = 0; h < 4; h++)
      e.add(d(new p(0.15 - h * 0.012, 18, 12), n, [0, 0.17, 0.12 - h * 0.11], void 0, [1.1, 0.5, 0.75])), e.add(d(new P(0.13 - h * 0.012, 8e-3, 6, 22, Math.PI), a, [0, 0.17, 0.08 - h * 0.11], [0, 0, 0], [1.1, 0.55, 1]));
    e.add(d(new p(0.1, 16, 12), n, [0, 0.16, 0.24], void 0, [1, 0.6, 0.9])), m0(e, a, 0.2, 0.32, 0.03, 0.012, 1), F((h) => {
      for (let f = 0; f < 4; f++) {
        const u = 0.12 - f * 0.1, M = [h * 0.13, 0.16, u], m = [h * 0.28, 0.22, u + 0.02], y = [h * 0.36, 0, u - 0.02];
        e.add(...q(n, M, m, 0.018, 0.016)), e.add(b(n, m, y, 0.016, 8e-3, 8));
      }
      e.add(...q(n, [h * 0.1, 0.17, 0.28], [h * 0.2, 0.2, 0.38], 0.03, 0.028)), e.add(...q(n, [h * 0.2, 0.2, 0.38], [h * 0.2, 0.2, 0.5], 0.032, 0.04)), e.add(d(new p(0.06, 14, 10), n, [h * 0.2, 0.2, 0.54], void 0, [0.8, 0.7, 1.2])), e.add(d(new k(0.032, 0.14, 10), o, [h * 0.18, 0.2, 0.64], [Math.PI / 2, 0, h * 0.1], [1, 1, 0.7])), e.add(d(new k(0.026, 0.12, 10), o, [h * 0.24, 0.21, 0.62], [Math.PI / 2 - 0.1, 0, -h * 0.3], [1, 1, 0.7]));
    });
    const s = 0.2, i = -0.22, c = 0.26, l = 6;
    for (let h = 0; h < l; h++) {
      const f = Math.PI * (0.08 + h / (l - 1) * 0.7);
      e.add(d(new p(0.065 - h * 6e-3, 14, 10), n, [0, s + Math.sin(f) * c, i - Math.cos(f) * c], [f, 0, 0], [1, 0.8, 1.1]));
    }
    const w = Math.PI * 0.9;
    e.add(d(new p(0.045, 12, 10), a, [0, s + Math.sin(w) * c, i - Math.cos(w) * c])), e.add(d(new k(0.03, 0.14, 10), a, [0, s + Math.sin(w) * c - 0.04, i - Math.cos(w) * c + 0.06], [2.4, 0, 0]));
  },
  burning_fist({ body: e, main: t, accent: o }) {
    const n = D("black_iron", 2829104, 0.45, 0.75), a = $(x0("#fb923c", 16486972), 1.6), s = $(16639626, 1.8);
    e.add(d(new g(0.3, 0.22, 0.24), t, [0, 0.56, -0.02]));
    for (let i = 0; i < 4; i++) {
      const c = -0.11 + i * 0.075;
      e.add(...q(t, [c, 0.66, 0.08], [c, 0.66, 0.16], 0.036, 0.034)), e.add(...q(t, [c, 0.66, 0.16], [c, 0.56, 0.18], 0.034, 0.03)), e.add(b(t, [c, 0.56, 0.18], [c, 0.5, 0.12], 0.03, 0.026)), e.add(d(new p(0.026, 10, 8), a, [c, 0.68, 0.16], void 0, [1, 0.7, 0.8]));
    }
    e.add(...q(t, [-0.16, 0.54, 0.04], [-0.16, 0.5, 0.16], 0.04, 0.034)), e.add(b(t, [-0.16, 0.5, 0.16], [-0.08, 0.5, 0.2], 0.034, 0.028)), e.add(d(j([[0.15, 0.36], [0.17, 0.39], [0.17, 0.46], [0.15, 0.48]], 24), n, [0, 0, -0.04], void 0, [1, 1, 0.85]));
    for (let i = 0; i < 6; i++) {
      const c = i / 6 * Math.PI * 2;
      e.add(d(new p(0.014, 8, 6), A0(), [Math.cos(c) * 0.17, 0.42, Math.sin(c) * 0.145 - 0.04]));
    }
    e.add(d(new k(0.15, 0.36, 18), a, [0, 0.18, -0.05], [Math.PI, 0, 0])), e.add(d(new k(0.08, 0.26, 14), s, [0, 0.22, -0.05], [Math.PI, 0, 0]));
  },
  brimstone_warden({ body: e, main: t, accent: o, enemy: n, rig: a }) {
    const s = t, i = $(x0(n.accentColor, 16436245), 1.2), c = $(16347926, 1.6);
    W0(e, s, s, s, { x: 0.12, hip: 0.28, knee: 0.15, r: 0.07, spread: 0.02 }, a), e.add(d(new r.DodecahedronGeometry(0.24, 1), s, [0, 0.44, 0], [0.2, 0.4, 0], [1.1, 0.95, 0.85])), e.add(d(new r.DodecahedronGeometry(0.1, 0), dt(), [0.12, 0.56, -0.14], [0.5, 0.2, 0.1])), e.add(d(new r.DodecahedronGeometry(0.08, 0), dt(), [-0.15, 0.5, -0.12], [0.1, 0.7, 0.3]));
    for (const [l, w, h] of [[0.06, 0.4, 0.6], [-0.08, 0.48, -0.4], [0.02, 0.32, -0.2]]) e.add(d(new g(0.012, 0.14, 0.01), c, [l, w, 0.2], [0.2, 0, h]));
    e.add(d(new r.DodecahedronGeometry(0.09, 0), s, [0, 0.66, 0.1])), m0(e, i, 0.67, 0.18, 0.035, 0.014, 0.7), F((l) => {
      e.add(...q(s, [l * 0.2, 0.56, 0], [l * 0.26, 0.74, 0.03], 0.06, 0.05)), e.add(...q(s, [l * 0.26, 0.74, 0.03], [l * 0.16, 0.86, 0.02], 0.05, 0.045));
    }), e.add(d(j([[0.03, 0.82], [0.12, 0.84], [0.2, 0.9], [0.22, 0.95], [0.2, 0.96]], 24), t0())), e.add(d(new P(0.21, 0.014, 6, 28), D("brass", 11962938, 0.36, 0.8), [0, 0.955, 0], [Math.PI / 2, 0, 0])), e.add(d(new p(0.18, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), i, [0, 0.93, 0], void 0, [1, 0.45, 1]));
    for (let l = 0; l < 3; l++) {
      const w = l / 3 * Math.PI * 2;
      e.add(d(new k(0.05, 0.16, 10), c, [Math.cos(w) * 0.07, 1.04, Math.sin(w) * 0.07], [0, 0, Math.cos(w) * 0.2]));
    }
    e.add(d(new k(0.07, 0.22, 12), $(16639626, 1.8), [0, 1.06, 0]));
  },
  cinder_herald({ body: e, main: t, accent: o }) {
    const n = $(16486972, 1.5), a = D("ash_skin", 7037532, 0.9), s = D("ash_trim", 3814192, 0.9), i = t0();
    e.add(d(F0([[0.25, 0], [0.195, 0.15], [0.135, 0.4], [0.155, 0.55], [0.13, 0.64], [0.05, 0.69]], 0.01, 0.09, 20), t, [0, 0, 0], void 0, [1, 1, 0.86])), e.add(d(F0([[0.225, 0.49], [0.195, 0.59], [0.1, 0.69]], 0.01, 0.06, 16), s)), e.add(d(new P(0.142, 0.02, 5, 14), i, [0, 0.41, 0], [Math.PI / 2, 0, 0], [1, 0.86, 1])), e.add(d(new g(0.11, 0.3, 0.014), s, [0, 0.25, 0.165], [-0.2, 0, 0]));
    const c = 0.71, l = 0.02;
    e.add(d(j([[0.04, c - 0.03], [0.1, c], [0.115, c + 0.03], [0.1, c + 0.035]], 14), i, [0, 0, l]));
    for (let f = 0; f < 6; f++) {
      const u = f / 6 * Math.PI * 2 + Math.PI / 6;
      e.add(b(i, [Math.cos(u) * 0.1, c + 0.03, l + Math.sin(u) * 0.1], [Math.cos(u) * 0.092, c + 0.2, l + Math.sin(u) * 0.092], 0.011, 0.01, 4));
    }
    e.add(d(new k(0.135, 0.11, 6), i, [0, c + 0.25, l], [0, Math.PI / 6, 0]), d(new P(0.028, 9e-3, 5, 10), i, [0, c + 0.33, l])), e.add(d(new p(0.068, 9, 7), n, [0, c + 0.085, l]), d(new r.OctahedronGeometry(0.05, 0), n, [0, c + 0.14, l], [0, 0.6, 0], [0.8, 1.5, 0.8]));
    const w = [[0.03, 0.765, 0.13], [0.1, 0.7, 0.23], [0.17, 0.68, 0.33], [0.23, 0.73, 0.42], [0.255, 0.83, 0.465]];
    te(e, o, w, 0.018, 0.05, 9);
    for (const [f, u] of [[1, 0.026], [2, 0.034], [3, 0.043]]) e.add(d(new p(u, 8, 6), o, w[f]));
    e.add(d(new I(0.13, 0.046, 0.11, 14, 1, !0), o, [0.264, 0.88, 0.483], [0.28, 0, -0.2]), d(new p(0.08, 9, 6), n, [0.262, 0.885, 0.482], void 0, [1, 0.45, 1])), e.add(b(t, [0.13, 0.6, 0], [0.27, 0.52, 0.11], 0.052, 0.066, 9), b(t, [0.27, 0.52, 0.11], [0.19, 0.62, 0.25], 0.056, 0.05, 9)), e.add(d(new p(0.046, 8, 7), a, [0.155, 0.672, 0.305], void 0, [1, 0.95, 1.15])), e.add(b(t, [-0.13, 0.6, 0], [-0.26, 0.5, 0.06], 0.052, 0.066, 9), b(t, [-0.26, 0.5, 0.06], [-0.375, 0.56, 0.03], 0.056, 0.046, 9)), e.add(d(new p(0.044, 8, 7), a, [-0.405, 0.575, 0.02])), e.add(b(de(), [-0.41, 0.01, 0.02], [-0.42, 1.16, -0.03], 0.017, 0.015, 7), d(new k(0.03, 0.09, 5), i, [-0.42, 1.2, -0.03])), e.add(b(de(), [-0.58, 1.08, -0.01], [-0.26, 1.08, -0.01], 0.011, 0.011, 5));
    const h = new r.Shape();
    h.moveTo(-0.14, 0), h.lineTo(0.14, 0), h.lineTo(0.14, -0.4), h.lineTo(0.07, -0.31), h.lineTo(0, -0.42), h.lineTo(-0.07, -0.31), h.lineTo(-0.14, -0.4), e.add(d(I0(h, 0.014), o, [-0.42, 1.08, 5e-3])), e.add(d(new P(0.062, 0.016, 5, 8), n, [-0.42, 0.93, 0.017]));
  },
  shade_duelist({ body: e, main: t, accent: o }) {
    const n = D("razor_steel", 15134197, 0.18, 0.9), a = $(x0("#a5b4fc", 10859772), 1.8), s = D("shade_wisp", 1973067, 0.8, 0, { transparent: !0, opacity: 0.7, depthWrite: !1 });
    e.add(...q(t, [0.06, 0.36, 0.02], [0.08, 0.2, 0.16], 0.04, 0.035)), e.add(b(t, [0.08, 0.2, 0.16], [0.08, 0.06, 0.18], 0.035, 0.026)), e.add(d(new p(0.035, 10, 8), p0(), [0.08, 0.035, 0.21], void 0, [0.9, 0.7, 1.6])), e.add(...q(t, [-0.06, 0.36, -0.02], [-0.08, 0.2, -0.14], 0.04, 0.035)), e.add(b(t, [-0.08, 0.2, -0.14], [-0.1, 0.06, -0.27], 0.035, 0.026)), e.add(d(new p(0.035, 10, 8), p0(), [-0.1, 0.035, -0.26], void 0, [0.9, 0.7, 1.6])), e.add(d(j([[0.09, 0.34], [0.1, 0.4], [0.12, 0.52], [0.14, 0.6], [0.08, 0.68]], 20), t, [0, 0, 0.02], [0.15, 0, 0])), e.add(d(new P(0.095, 0.012, 6, 22), o, [0, 0.39, 0.02], [Math.PI / 2 + 0.15, 0, 0])), e.add(d(new I(0.1, 0.13, 0.1, 22, 1, !0, Math.PI * 0.6, Math.PI * 1.1), t, [0, 0.72, 0.03], void 0, void 0)), e.add(d(new I(0.15, 0.24, 0.42, 22, 1, !0, Math.PI * 0.55, Math.PI * 0.9), D("shade_cape", 1249582, 0.85, 0, { side: r.DoubleSide }), [0, 0.47, -0.02], [-0.15, 0, 0])), e.add(d(new p(0.09, 16, 12), t, [0, 0.8, 0.07])), m0(e, a, 0.81, 0.15, 0.03, 0.014, 0.6), B0(e, t, t, p0(), [0.12, 0.63, 0.04], [0.2, 0.58, 0.18], [0.22, 0.56, 0.32], 0.03), e.add(d(new p(0.05, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), o, [0.22, 0.56, 0.35], [Math.PI / 2, 0, 0])), e.add(d(H0(0.6, 0.022, 8e-3, 0.06), n, [0.22, 0.56, 0.36], [Math.PI / 2, 0, 0])), B0(e, t, t, p0(), [-0.12, 0.63, 0], [-0.2, 0.72, -0.08], [-0.16, 0.82, -0.14], 0.03);
    for (let i = 0; i < 4; i++) e.add(d(new k(0.04, 0.24, 8), s, [(i - 1.5) * 0.06, 0.3, -0.16], [Math.PI + 0.5 + i % 2 * 0.2, 0, (i - 1.5) * 0.15]));
  },
  dwarf_warlock({ body: e, main: t, accent: o }) {
    const n = $(15235577, 1.6), a = D("page", 15326400, 0.9), s = D("book_cover", 3870026, 0.7);
    e.add(d(F0([[0.25, 0], [0.235, 0.12], [0.2, 0.3], [0.185, 0.42], [0.08, 0.5]], 0.01, 0.03, 20), t, void 0, void 0, [1, 1, 0.9])), e.add(d(new P(0.212, 0.022, 5, 16), o, [0, 0.26, 0], [Math.PI / 2, 0, 0], [1, 0.9, 1])), e.add(d(new p(0.1, 12, 9), X(), [0, 0.56, 0.05])), e.add(d(new p(0.034, 8, 6), c0(), [0, 0.545, 0.165], void 0, [0.95, 0.9, 1.2])), F((c) => e.add(d(new p(0.024, 6, 5), n, [c * 0.048, 0.588, 0.142]))), e.add(d(new k(0.115, 0.32, 10), a, [0, 0.385, 0.15], [Math.PI + 0.12, 0, 0], [1.15, 1, 0.6])), F((c) => e.add(b(a, [c * 0.02, 0.525, 0.175], [c * 0.13, 0.47, 0.19], 0.03, 0.01, 6))), e.add(d(j([[0.29, 0.6], [0.2, 0.625], [0.12, 0.655], [0.105, 0.75], [0.065, 0.85]], 20), t, [0, 0, 0.18], [-0.28, 0, 0])), e.add(d(j([[0.12, 0.645], [0.285, 0.592]], 20), t, [0, 0, 0.18], [-0.28, 0, 0])), te(e, t, [[0, 0.81, -0.05], [0.03, 0.9, -0.08], [0.11, 0.93, -0.13], [0.17, 0.885, -0.17]], 0.066, 0.012, 9), e.add(d(new p(0.049, 9, 6), t, [0.03, 0.9, -0.08]), d(new p(0.031, 6, 5), t, [0.11, 0.93, -0.13])), e.add(d(new P(0.119, 0.019, 5, 14), o, [0, 0.642, -5e-3], [Math.PI / 2 - 0.28, 0, 0]));
    for (let c = -1; c < 2; c++) {
      const l = [c * 0.25, 0.7 - Math.abs(c) * 0.05, -0.33];
      e.add(b(a, [c * 0.09, 0.3, -0.2], l, 0.04, 0.04, 8), d(new p(0.024, 6, 5), o, l));
    }
    F((c) => {
      e.add(d(new g(0.17, 0.016, 0.22), s, [c * 0.084, 0.42, 0.37], [0.35, 0, c * 0.2]), d(new g(0.155, 0.02, 0.2), a, [c * 0.08, 0.435, 0.372], [0.35, 0, c * 0.2])), e.add(d(new g(0.09, 6e-3, 0.016), n, [c * 0.08, 0.47, 0.335], [0.35, 0, c * 0.2]), d(new g(0.07, 6e-3, 0.016), n, [c * 0.08, 0.452, 0.385], [0.35, 0, c * 0.2]));
    }), e.add(b(t, [-0.16, 0.43, 0.03], [-0.26, 0.36, 0.2], 0.055, 0.065, 8), d(new p(0.04, 7, 6), c0(), [-0.25, 0.36, 0.25])), e.add(b(t, [0.16, 0.43, 0.03], [0.32, 0.46, 0.16], 0.055, 0.065, 8), d(new p(0.04, 7, 6), c0(), [0.335, 0.48, 0.2]));
    const i = new r.Shape();
    i.moveTo(0, 0), i.quadraticCurveTo(0.075, 0.16, 0.02, 0.4), i.quadraticCurveTo(-0.05, 0.22, 0, 0), e.add(d(new r.ShapeGeometry(i, 5), D("quill_feather", 16118015, 0.6, 0, { side: r.DoubleSide }), [0.33, 0.47, 0.23], [-0.2, 0.5, -0.45])), e.add(d(new k(0.014, 0.09, 5), n, [0.31, 0.43, 0.25], [Math.PI, 0, -0.45]));
  },
  thief(e) {
    const { body: t, main: o, accent: n } = e;
    W0(t, p0(), p0(), o0(), { x: 0.06, hip: 0.33, knee: 0.2, bend: 0.09, r: 0.036, spread: 0.05, stride: 0.1 }, e.rig), t.add(d(j([[0.075, 0.28], [0.07, 0.38], [0.105, 0.52], [0.1, 0.6], [0.04, 0.66]], 14), p0(), [0, 0, 0], [0.32, 0, 0], [1, 1, 0.8])), t.add(d(F0([[0.215, 0.1], [0.185, 0.26], [0.16, 0.42], [0.145, 0.56], [0.1, 0.66], [0.05, 0.7]], 1.5, 0.12, 20), o, [0, 0, -0.02], [0.33, 0, 0], [1, 1, 0.9]));
    for (const [i, c, l] of [[-0.13, 0.13, 0.042], [0, 0.17, 0.052], [0.13, 0.12, 0.042]]) te(t, o, [[i * 0.9, c + 0.16, -0.12], [i * 1.25, c, -0.25], [i * 1.15, c - 0.05, -0.33], [i * 1.55, c - 0.04, -0.4]], l, 4e-3, 5);
    t.add(d(new p(0.112, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.76), o, [0, 0.785, 0.2], [-0.9, 0, 0], [0.92, 1.15, 1.08]));
    const a = [[0, 0.838, 0.17], [0, 0.85, 0.095], [3e-3, 0.828, 0.03], [8e-3, 0.775, -0.02], [0.012, 0.71, -0.045]];
    te(t, o, a, 0.092, 0.012, 9);
    for (const [i, c] of [[1, 0.072], [2, 0.052], [3, 0.032]]) t.add(d(new p(c, 9, 6), o, a[i]));
    t.add(d(new p(0.08, 12, 8), X(), [0, 0.785, 0.245], void 0, [0.95, 1.1, 0.75])), F((i) => t.add(d(new p(0.024, 8, 6), $(16436245, 1.8), [i * 0.036, 0.8, 0.298], [0, 0, i * 0.5], [1.3, 0.42, 0.6]))), t.add(d(new P(0.082, 0.028, 6, 12), o, [0, 0.69, 0.165], [Math.PI / 2 + 0.45, 0, 0], [1.1, 1, 1])), t.add(d(new P(0.08, 0.018, 5, 12), n, [0, 0.36, 0.055], [Math.PI / 2 + 0.32, 0, 0], [1, 0.85, 1])), t.add(d(new g(0.04, 0.17, 0.012), n, [-0.07, 0.27, 0.13], [0.05, 0, -0.12])), t.add(d(new p(0.048, 10, 8), o0(), [0.095, 0.29, 0.12], void 0, [1, 1.1, 1]), d(new P(0.022, 9e-3, 5, 9), C0(), [0.095, 0.342, 0.12], [Math.PI / 2, 0, 0]));
    const s = D("razor_steel", 15134197, 0.3, 0.5);
    f0(e, "armR", [0.115, 0.61, 0.16], () => {
      t.add(b(o, [0.1, 0.62, 0.15], [0.235, 0.5, 0.2], 0.042, 0.03), d(new p(0.031, 6, 5), p0(), [0.235, 0.5, 0.2])), t.add(b(p0(), [0.235, 0.5, 0.2], [0.2, 0.47, 0.37], 0.029, 0.023), d(new p(0.031, 6, 5), o0(), [0.2, 0.47, 0.385])), t.add(d(H0(0.3, 0.045, 0.012, 0.13, 0.03), s, [0.2, 0.475, 0.4], [1.35, 0, -0.25]), d(new g(0.075, 0.018, 0.024), o0(), [0.2, 0.475, 0.4], [1.35, 0, -0.25]));
    }), f0(e, "armL", [-0.115, 0.61, 0.16], () => {
      t.add(b(o, [-0.1, 0.62, 0.15], [-0.25, 0.54, 0.12], 0.042, 0.03), d(new p(0.031, 6, 5), p0(), [-0.25, 0.54, 0.12])), t.add(b(p0(), [-0.25, 0.54, 0.12], [-0.29, 0.62, 0.26], 0.029, 0.023), d(new p(0.031, 6, 5), o0(), [-0.29, 0.625, 0.275])), t.add(d(H0(0.24, 0.04, 0.012, 0.11, 0.025), s, [-0.29, 0.61, 0.285], [Math.PI - 0.35, 0, 0.15]), d(new g(0.065, 0.018, 0.024), o0(), [-0.29, 0.61, 0.285], [Math.PI - 0.35, 0, 0.15]));
    });
  },
  shaman(e) {
    const { body: t, main: o, accent: n } = e, a = $(9684477, 1.8), s = D("weaver_copper", 13662782, 0.4, 0.45), i = D("feather_white", 15067115, 0.8);
    t.add(d(_e([[0.19, 0], [0.17, 0.1], [0.12, 0.4]], 7, 0.03, 20), D("weaver_skirt", 5978654, 0.9))), t.add(d(F0([[0.32, 0.27], [0.27, 0.42], [0.17, 0.57], [0.07, 0.65]], 0.01, 0.075, 24), o)), t.add(d(F0([[0.33, 0.265], [0.31, 0.32]], 0.01, 0.075, 24), n, [0, 4e-3, 0])), t.add(d(new p(0.1, 12, 9), o, [0, 0.75, 0]));
    const c = [-0.16, 0, 0];
    t.add(d(I0(ie(0.2, 0.31, 0.08), 0.036), i, [0, 0.755, 0.11], c)), t.add(d(new g(0.19, 0.03, 0.03), s, [0, 0.838, 0.138], c), d(new g(0.032, 0.13, 0.036), s, [0, 0.75, 0.138], c)), F((l) => {
      t.add(d(new g(0.066, 0.034, 0.024), a, [l * 0.054, 0.792, 0.146], [-0.16, 0, l * 0.3])), t.add(d(new g(0.016, 0.075, 0.012), n, [l * 0.062, 0.7, 0.127], [-0.16, 0, l * 0.3]));
    }), t.add(d(new g(0.07, 0.022, 0.02), X(), [0, 0.655, 0.115], c));
    for (let l = -4; l <= 4; l++) {
      const w = l * 0.32, h = l % 2 ? 0.27 : 0.32;
      t.add(d(new k(0.042, 0.24, 6), l % 2 ? n : i, [Math.sin(w) * h * 0.72, 0.77 + Math.cos(w) * h * 0.72, 0.05], [-0.16, 0, -w], [1, 1, 0.3]));
    }
    f0(e, "armL", [-0.15, 0.58, 0.02], () => {
      t.add(b(o, [-0.13, 0.58, 0.02], [-0.28, 0.49, 0.12], 0.045, 0.06, 8), b(c0(), [-0.28, 0.49, 0.12], [-0.32, 0.5, 0.21], 0.028, 0.024, 7)), t.add(d(new p(0.036, 7, 6), c0(), [-0.325, 0.505, 0.225])), t.add(d(new P(0.036, 0.012, 5, 9), s, [-0.295, 0.493, 0.155], [0.2, -0.4, 0]));
    }), f0(e, "armR", [0.15, 0.58, 0.02], () => {
      t.add(b(o, [0.13, 0.58, 0.02], [0.28, 0.5, 0.1], 0.045, 0.06, 8), b(c0(), [0.28, 0.5, 0.1], [0.34, 0.5, 0.17], 0.028, 0.024, 7)), t.add(d(new p(0.036, 7, 6), c0(), [0.35, 0.5, 0.18])), t.add(b(D("weaver_skirt", 5978654, 0.9), [0.35, 0.03, 0.18], [0.35, 0.86, 0.18], 0.018, 0.02, 7)), t.add(d(new P(0.105, 0.016, 6, 18, Math.PI * 1.7), s, [0.35, 0.97, 0.18], [0, 0, Math.PI * 0.65]));
      for (let l = 0; l < 3; l++) t.add(d(new P(0.026, 9e-3, 5, 9), s, [0.35, 0.72 + l * 0.045, 0.18], [Math.PI / 2, 0, 0]));
      t.add(d(new r.IcosahedronGeometry(0.052, 0), a, [0.35, 0.97, 0.18]));
      for (let l = 0; l < 3; l++) {
        const w = 0.5 + l * 2.1;
        t.add(b(a, [0.35, 0.97, 0.18], [0.35 + Math.cos(w) * 0.095, 0.97 + Math.sin(w) * 0.095, 0.18], 0.012, 4e-3, 4));
      }
    });
  },
  crab({ body: e, main: t, accent: o, rig: n }) {
    const a = $(16639626, 1.2);
    e.add(d(j([[1e-3, 0.02], [0.2, 0.02], [0.27, 0.12], [0.3, 0.22], [0.27, 0.3], [0.16, 0.36], [1e-3, 0.38]], 26), t, [0, 0, -0.02], void 0, [1.3, 1, 1.05]));
    for (const [i, c] of [[0.14, 0.275], [0.22, 0.3], [0.3, 0.27]])
      e.add(d(new P(c, 0.016, 6, 30), o, [0, i, -0.02], [Math.PI / 2, 0, 0], [1.3, 1, 1]));
    e.add(d(new g(0.06, 0.06, 0.32), o, [0, 0.36, -0.02]));
    const s = [[], []];
    F((i) => {
      e.add(...q(t, [i * 0.1, 0.3, 0.2], [i * 0.12, 0.44, 0.26], 0.018, 0.015)), e.add(d(new p(0.036, 12, 10), a, [i * 0.12, 0.45, 0.27])), e.add(d(new p(0.016, 8, 6), X(), [i * 0.12, 0.45, 0.295], void 0, [1, 1, 0.5]));
      const c = e.children.length;
      B0(e, t, t, o, [i * 0.24, 0.2, 0.12], [i * 0.36, 0.24, 0.26], [i * 0.34, 0.22, 0.4], 0.034), e.add(d(new k(0.055, 0.2, 8), o, [i * 0.36, 0.22, 0.5], [Math.PI / 2, 0, -i * 0.25])), e.add(d(new p(0.02, 8, 6), X(), [i * 0.36, 0.22, 0.6]));
      const l = d(new k(0.04, 0.15, 7), t, [i * 0.31, 0.19, 0.48], [Math.PI / 2, 0, i * 0.2]), [w, h] = i < 0 ? ["clawL", "pincerL"] : ["clawR", "pincerR"];
      n?.attach(w, [i * 0.24, 0.2, 0.12], e.children.slice(c)), n?.attach(h, [i * 0.33, 0.2, 0.41], [l], w), e.add(l), [0.1, -0.03, -0.16].forEach((f, u) => {
        const M = e.children.length;
        e.add(...q(t, [i * 0.2, 0.18, f], [i * 0.36, 0.27, f + 0.02], 0.024, 0.02)), e.add(b(o, [i * 0.36, 0.27, f + 0.02], [i * 0.47, 0, f - 0.02], 0.02, 0.011)), e.add(d(new p(0.016, 8, 6), o, [i * 0.47, 0.012, f - 0.02])), s[(u + (i < 0 ? 0 : 1)) % 2].push(...e.children.slice(M));
      });
    }), n?.attach("tripodA", [0, 0, 0], s[0]), n?.attach("tripodB", [0, 0, 0], s[1]);
  },
  swarm({ body: e, main: t, accent: o }) {
    const n = x("swarm_wing", () => new r.MeshStandardMaterial({ color: 14870768, transparent: !0, opacity: 0.55, roughness: 0.2, side: r.DoubleSide, depthWrite: !1 })), a = $(15680580, 1.1);
    for (let s = 0; s < 6; s++) {
      const i = s / 6 * Math.PI * 2, c = new r.Group();
      c.position.set(Math.cos(i) * 0.22, 0.44 + s % 3 * 0.12, Math.sin(i) * 0.22), c.rotation.y = i + Math.PI / 2, c.add(
        d(new p(0.032, 10, 8), t, [0, 0, 0], void 0, [1, 0.9, 1.1]),
        d(new p(0.04, 10, 8), s % 2 === 0 ? t : o, [0, 0, -0.055], void 0, [0.85, 0.85, 1.5]),
        d(new p(0.02, 8, 6), X(), [0, 6e-3, 0.036]),
        d(new p(7e-3, 6, 5), a, [0.011, 0.012, 0.05]),
        d(new p(7e-3, 6, 5), a, [-0.011, 0.012, 0.05]),
        d(it(0.1, 0.05, 2, 6e-3), n, [0.02, 0.03, 0], [0.25, 0, 0.3]),
        d(it(0.1, 0.05, 2, 6e-3), n, [-0.02, 0.03, 0], [0.25, Math.PI, 0.3])
      ), e.add(c);
    }
  },
  mire_sovereign({ body: e, main: t, accent: o }) {
    const n = $(8702998, 1.2);
    e.add(d(new p(0.46, 24, 18), t, [0, 0.36, 0], void 0, [1.1, 0.82, 1.1]));
    for (let s = 0; s < 7; s++) {
      const i = s / 7 * Math.PI * 2 + 0.3, c = 0.36 + s % 2 * 0.06;
      e.add(d(new p(0.13 + s % 3 * 0.025, 14, 10), t, [Math.cos(i) * c, 0.18 + s % 2 * 0.05, Math.sin(i) * c], void 0, [1, 0.7, 1]));
    }
    F((s) => {
      e.add(d(new p(0.12, 14, 10), X(), [s * 0.17, 0.5, 0.34], void 0, [1, 1.1, 0.55])), e.add(d(new p(0.085, 14, 10), o, [s * 0.17, 0.5, 0.38], void 0, [1, 1.05, 0.6])), e.add(d(new p(0.035, 10, 8), n, [s * 0.17, 0.5, 0.44], void 0, [1, 1, 0.5])), e.add(d(new p(0.012, 8, 6), X(), [s * 0.2, 0.53, 0.46]));
    });
    const a = [
      [[0.32, 0.26, 0.18], 0.13],
      [[-0.3, 0.5, -0.15], 0.1],
      [[0.12, 0.7, -0.1], 0.07],
      [[-0.18, 0.2, 0.38], 0.06]
    ];
    for (const [s, i] of a) e.add(d(new p(i, 14, 10), o, s));
    for (let s = 0; s < 4; s++) {
      const i = s / 4 * Math.PI * 2 + 1.1, c = [Math.cos(i) * 0.3, 0.5, Math.sin(i) * 0.3], l = [Math.cos(i) * 0.58, 0.04, Math.sin(i) * 0.58];
      e.add(b(t, c, l, 0.05, 0.035)), e.add(d(new p(0.045, 10, 8), o, [l[0], 0.045, l[2]], void 0, [1, 0.55, 1]));
    }
    for (let s = 0; s < 5; s++) {
      const i = s / 5 * Math.PI * 2;
      e.add(d(new k(0.035, 0.14, 8), o, [Math.cos(i) * 0.14, 0.8, Math.sin(i) * 0.14]));
    }
  },
  evil_eye({ body: e, main: t, accent: o }) {
    const n = t0();
    e.add(d(new p(0.32, 24, 18), t, [0, 0.56, 0])), e.add(d(new P(0.33, 0.045, 8, 28, Math.PI), n, [0, 0.56, 0.02])), e.add(d(new p(0.17, 16, 12), o, [0, 0.56, 0.24], void 0, [1, 1, 0.45])), e.add(d(new P(0.17, 0.018, 8, 24), X(), [0, 0.56, 0.245])), e.add(d(new p(0.06, 14, 10), X(), [0, 0.56, 0.34], void 0, [0.35, 1.5, 0.5])), e.add(d(new p(0.022, 8, 6), $(16777215, 1.2), [0.07, 0.64, 0.33]));
    for (let a = 0; a < 3; a++) {
      const s = (a - 1) * 0.3, i = [s, 0.03, -0.34 - (a === 1 ? 0.04 : 0)];
      e.add(...q(t, [s * 0.4, 0.3, -0.12], i, 0.05, 0.018)), e.add(d(new p(0.03, 10, 8), o, [i[0], 0.03, i[2]]));
    }
  },
  vaelor({ body: e, main: t, accent: o }) {
    const n = $(16707722, 0.8);
    e.add(d(new r.IcosahedronGeometry(0.46, 1), t, [0, 0.72, 0], void 0, [1, 1.15, 0.9])), e.add(d(new p(0.2, 14, 12), o, [0, 0.74, 0.34])), e.add(d(new P(0.2, 0.02, 8, 24), X(), [0, 0.74, 0.36])), e.add(d(new p(0.07, 14, 10), X(), [0, 0.74, 0.5], void 0, [0.45, 1.5, 0.5])), e.add(d(new p(0.025, 8, 6), n, [0.06, 0.78, 0.5]));
    const a = [
      [[0.12, 0.74, 0.36], 0.35],
      [[-0.3, 0.9, 0.2], -0.6],
      [[0.28, 0.5, 0.22], 0.9]
    ];
    for (const [s, i] of a) e.add(d(new g(0.03, 0.5, 0.03), o, s, [0, 0, i]));
    e.add(d(new r.CylinderGeometry(0.34, 0.5, 0.16, 6), t, [0, 0.08, 0])), e.add(d(new P(0.4, 0.015, 6, 36), o, [0, 0.17, 0], [Math.PI / 2, 0, 0]));
    for (let s = 0; s < 6; s++) {
      const i = s / 6 * Math.PI * 2;
      e.add(d(new r.OctahedronGeometry(0.1, 0), o, [Math.cos(i) * 0.72, 0.6 + s % 2 * 0.3, Math.sin(i) * 0.72], [0, i, 0], [0.6, 1.4, 0.6]));
    }
  },
  mimic({ body: e }) {
    const { root: t, lid: o } = Qt({ mouth: !0 });
    o.rotation.x = Kt, e.add(t), e.userData.mimicLid = o;
  },
  spark_automaton({ body: e, main: t, accent: o }) {
    const n = $(9684477, 1.4);
    e.add(d(new p(0.22, 18, 14), t, [0, 0.56, 0], void 0, [1, 0.8, 1])), e.add(d(new P(0.225, 0.025, 8, 36), o, [0, 0.56, 0], [Math.PI / 2, 0, 0])), e.add(d(new p(0.07, 14, 10), n, [0, 0.56, 0.2], void 0, [1, 1, 0.5])), e.add(d(new P(0.075, 0.012, 8, 20), o, [0, 0.56, 0.205]));
    for (let a = 0; a < 3; a++) {
      const s = a / 3 * Math.PI * 2 + 0.2;
      e.add(b(o, [0, 0.5, 0], [Math.cos(s) * 0.24, 0.42, Math.sin(s) * 0.24], 0.016, 0.012)), e.add(d(H0(0.14, 0.05, 0.012, 0.04), o, [Math.cos(s) * 0.2, 0.42, Math.sin(s) * 0.2], [Math.PI / 2, 0, s]));
    }
    e.add(d(new k(0.07, 0.14, 10), $(6333946, 1.1), [0, 0.36, 0], [Math.PI, 0, 0])), e.add(b(o, [0, 0.76, 0], [0, 0.92, 0], 0.03, 0.02));
    for (let a = 0; a < 3; a++) e.add(d(new P(0.035 + a * 8e-3, 8e-3, 6, 14), o, [0, 0.8 + a * 0.04, 0], [Math.PI / 2, 0, 0]));
    e.add(d(new p(0.045, 12, 10), n, [0, 0.94, 0]));
    for (let a = 0; a < 3; a++) {
      const s = a / 3 * Math.PI * 2 + 0.5;
      e.add(b(n, [0, 0.94, 0], [Math.cos(s) * 0.1, 1, Math.sin(s) * 0.1], 5e-3, 3e-3));
    }
  },
  slime({ body: e, main: t, accent: o }) {
    const n = x(`mm_jelly_${t.color.getHexString()}`, () => new r.MeshStandardMaterial({ color: t.color.clone().offsetHSL(0, 0, 0.08), roughness: 0.12, transparent: !0, opacity: 0.5, depthWrite: !1 })), a = j([[0.345, 0], [0.375, 0.05], [0.36, 0.14], [0.335, 0.25], [0.285, 0.36], [0.2, 0.445], [0.1, 0.485], [1e-3, 0.495]], 28), s = a.attributes.position;
    for (let c = 0; c < s.count; c++) {
      const l = s.getX(c), w = s.getY(c), h = s.getZ(c), f = Math.atan2(h, l), u = 1 + 0.035 * Math.sin(f * 3 + w * 6) + 0.03 * Math.sin(f * 5 - w * 8);
      s.setXYZ(c, l * u, w, h * u);
    }
    a.computeVertexNormals(), e.add(d(j([[0.4, 0], [0.42, 0.018], [0.39, 0.05], [0.3, 0.075], [1e-3, 0.08]], 24), t));
    for (const [c, l, w] of [[0.22, 0.24, 0.2], [-0.28, 0.12, 0.18], [-0.08, 0.29, 0.17], [0.3, -0.1, 0.15], [-0.17, -0.25, 0.18]]) e.add(d(new p(w, 12, 7), t, [c, 4e-3, l], void 0, [1.1, 0.2, 1]));
    const i = [-0.02, 0.3, 0.13];
    e.add(d(new p(0.108, 14, 10), h0(), i, [-0.1, 0, 0.18], [0.92, 0.95, 1])), e.add(d(new g(0.105, 0.055, 0.07), h0(), [-2e-3, 0.212, 0.18], [-0.05, 0, 0.18])), F((c) => {
      e.add(d(new p(0.036, 8, 6), X(), [i[0] + c * 0.044, i[1] + 8e-3 + c * 9e-3, i[2] + 0.084], void 0, [1, 1.05, 0.55])), e.add(d(new p(0.021, 6, 5), o, [i[0] + c * 0.044, i[1] + 8e-3 + c * 9e-3, i[2] + 0.104]));
    });
    for (let c = 0; c < 3; c++) e.add(d(new P(0.085 - c * 0.01, 0.011, 5, 9, Math.PI * 1.2), h0(), [0.06, 0.2 - c * 0.045, -0.02 - c * 0.02], [Math.PI / 2 + 0.3, 0.2, 0.4]));
    e.add(b(h0(), [-0.2, 0.14, 0.02], [-0.1, 0.3, -0.08], 0.017, 0.016, 7)), F((c) => e.add(d(new p(0.024, 6, 5), h0(), [-0.2 + c * 0.014, 0.137, 0.02 + c * 0.012])));
    for (const [c, l, w, h] of [[0.19, 0.27, 0.12, 0.03], [0.13, 0.4, 0.02, 0.022], [-0.18, 0.35, 0.06, 0.026], [0.24, 0.14, 0.05, 0.022], [-0.06, 0.43, -0.03, 0.018]]) e.add(d(new p(h, 7, 6), o, [c, l, w]));
    e.add(d(new g(0.042, 0.34, 0.012), A0(), [0.1, 0.42, -0.13], [-0.3, 0.3, -0.38]), d(new g(0.15, 0.024, 0.03), D("slime_brass", 11109695, 0.5, 0.6), [0.165, 0.582, -0.182], [-0.3, 0.3, -0.38])), e.add(b(o0(), [0.168, 0.59, -0.184], [0.202, 0.675, -0.212], 0.015, 0.015, 6), d(new p(0.024, 7, 6), D("slime_brass", 11109695, 0.5, 0.6), [0.206, 0.686, -0.215])), e.add(d(a, n));
  },
  spinner({ body: e, main: t, accent: o }) {
    const n = $(15680580, 1.2);
    e.add(d(new p(0.22, 16, 12), t, [0, 0.3, -0.18], void 0, [1, 0.85, 1.2]));
    for (const s of [-0.3, -0.18, -0.06]) e.add(d(new p(0.04, 8, 6), o, [0, 0.42, s], void 0, [1.4, 0.5, 1]));
    e.add(d(new p(0.12, 14, 10), t, [0, 0.26, 0.1], void 0, [1, 0.85, 1.05]));
    const a = [
      [0.04, 0.3, 0.2],
      [0.09, 0.31, 0.18],
      [0.02, 0.34, 0.18],
      [0.06, 0.36, 0.14]
    ];
    for (const [s, i, c] of a)
      for (const l of [-1, 1]) e.add(d(new p(0.016, 8, 6), n, [l * s, i, c]));
    F((s) => {
      e.add(d(new k(0.022, 0.09, 6), o, [s * 0.035, 0.18, 0.22], [Math.PI - 0.6, 0, s * 0.1]));
      for (let i = 0; i < 4; i++) {
        const c = 0.12 - i * 0.1;
        e.add(...q(t, [s * 0.13, 0.3, c], [s * 0.33, 0.4, c], 0.018, 0.016)), e.add(b(t, [s * 0.33, 0.4, c], [s * 0.46, 0, c - 0.04], 0.016, 9e-3)), e.add(d(new p(0.014, 8, 6), o, [s * 0.46, 0.01, c - 0.04]));
      }
    });
  },
  cultist_acolyte(e) {
    const { body: t, accent: o } = e, n = $(12616956, 1.4), a = D("acolyte_robe", 6961820, 0.85, 0, { side: r.DoubleSide });
    t.add(d(F0([[0.2, 0], [0.15, 0.13], [0.085, 0.34], [0.12, 0.5], [0.1, 0.58], [0.045, 0.62]], 0.01, 0.05, 20), a, [0, 0, 0], void 0, [1, 1, 1.05])), t.add(d(new g(0.22, 0.012, 0.24), a, [0, 0.012, -0.24], [0, 0.1, 0])), t.add(d(new P(0.095, 0.02, 5, 12), o, [0, 0.345, 0], [Math.PI / 2, 0, 0]), d(new g(0.06, 0.25, 0.012), o, [0, 0.21, 0.125], [-0.3, 0, 0])), t.add(d(new P(0.088, 0.04, 6, 9), a, [0, 0.62, -0.01], [Math.PI / 2 - 0.35, 0, 0])), t.add(d(new p(0.095, 12, 9), a, [0, 0.715, 0.018], void 0, [0.96, 1.06, 1.02])), t.add(d(new p(0.103, 12, 8, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.2, Math.PI * 0.55), o, [0, 0.715, 0.022], void 0, [0.92, 1.05, 1])), t.add(d(new p(0.036, 9, 7), X(), [0, 0.735, 0.108], [-0.2, 0, 0], [1.35, 0.75, 0.5]), d(new p(0.019, 7, 6), n, [0, 0.737, 0.126])), F((s) => te(t, o, [[0, 0.8, -0.03], [s * 0.1, 0.815, -0.03], [s * 0.175, 0.89, -0.03], [s * 0.18, 0.985, -0.03]], 0.026, 5e-3)), F((s) => {
      t.add(b(a, [s * 0.1, 0.56, 0.01], [s * 0.2, 0.66, 0.07], 0.045, 0.062, 8)), t.add(b(c0(), [s * 0.17, 0.63, 0.05], [s * 0.225, 0.76, 0.12], 0.028, 0.025, 7), b(c0(), [s * 0.225, 0.76, 0.12], [s * 0.1, 0.95, 0.15], 0.025, 0.02, 7)), t.add(d(new p(0.032, 7, 6), c0(), [s * 0.092, 0.965, 0.152], void 0, [0.8, 1.3, 1]));
    }), t.add(d(new p(0.074, 12, 9), n, [0, 1, 0.155])), t.add(d(new P(0.115, 7e-3, 4, 18), n, [0, 1, 0.155], [1.2, 0.35, 0]));
  },
  clockwork_repairer({ body: e, main: t, accent: o }) {
    const n = D("brass", 11962938, 0.36, 0.8), a = t0(), s = $(3718648, 1.4);
    for (const i of [0.6, Math.PI - 0.6, -Math.PI / 2]) {
      const c = Math.cos(i), l = Math.sin(i);
      e.add(...q(a, [c * 0.12, 0.36, l * 0.12], [c * 0.27, 0.3, l * 0.27], 0.032, 0.034)), e.add(b(n, [c * 0.27, 0.3, l * 0.27], [c * 0.25, 0.04, l * 0.25], 0.028, 0.016)), e.add(d(new I(0.035, 0.055, 0.04, 12), a, [c * 0.25, 0.02, l * 0.25]));
    }
    e.add(d(j([[0.06, 0.28], [0.15, 0.32], [0.2, 0.42], [0.2, 0.54], [0.15, 0.64], [0.07, 0.67]], 22), t)), e.add(d(bt(0.225, 14, 0.035), n, [0, 0.4, 0], [Math.PI / 2, 0, 0])), e.add(d(new P(0.198, 0.016, 8, 28), o, [0, 0.55, 0], [Math.PI / 2, 0, 0])), e.add(d(new I(0.055, 0.055, 0.03, 16), n, [0, 0.48, 0.195], [Math.PI / 2, 0, 0])), e.add(d(new I(0.042, 0.042, 0.034, 16), h0(), [0, 0.48, 0.198], [Math.PI / 2, 0, 0])), e.add(d(new g(7e-3, 0.036, 6e-3), a, [8e-3, 0.488, 0.217], [0, 0, -0.6])), e.add(d(new I(0.05, 0.06, 0.06, 14), a, [0, 0.69, 0])), e.add(d(new p(0.115, 18, 14), t, [0, 0.79, 0], void 0, [1.05, 0.88, 1])), e.add(d(new I(0.068, 0.076, 0.07, 18), n, [0, 0.79, 0.1], [Math.PI / 2, 0, 0])), e.add(d(new p(0.052, 14, 10), s, [0, 0.79, 0.132], void 0, [1, 1, 0.5])), e.add(d(new g(0.13, 0.018, 0.08), a, [0, 0.862, 0.105], [0.35, 0, 0])), e.add(b(a, [0.07, 0.87, -0.03], [0.1, 1, -0.06], 7e-3), d(new p(0.016, 8, 6), s, [0.1, 1.01, -0.06])), e.add(d(new p(0.055, 14, 10), n, [0.21, 0.58, 0])), e.add(...q(a, [0.23, 0.57, 0.01], [0.31, 0.45, 0.08], 0.032, 0.03)), e.add(b(n, [0.31, 0.45, 0.08], [0.29, 0.45, 0.26], 0.03, 0.022)), e.add(b(a, [0.29, 0.45, 0.25], [0.28, 0.45, 0.33], 0.018, 0.011)), e.add(d(new k(0.024, 0.09, 10), s, [0.277, 0.45, 0.375], [Math.PI / 2, 0, 0])), e.add(d(new I(0.06, 0.06, 0.24, 16), n, [0.02, 0.56, -0.2], [0, 0, 0.15])), e.add(b(o0(), [0.06, 0.66, -0.19], [0.25, 0.64, -0.08], 0.012), b(o0(), [0.25, 0.64, -0.08], [0.31, 0.47, 0.07], 0.012)), e.add(d(new p(0.055, 14, 10), n, [-0.21, 0.58, 0])), e.add(...q(a, [-0.23, 0.57, 0.01], [-0.31, 0.44, 0.07], 0.032, 0.03)), e.add(b(n, [-0.31, 0.44, 0.07], [-0.3, 0.42, 0.21], 0.028, 0.022)), e.add(d(new g(0.03, 0.2, 0.022), A0(), [-0.3, 0.46, 0.25], [0.35, 0, 0])), F((i) => e.add(d(new g(0.024, 0.075, 0.024), A0(), [-0.3 + i * 0.03, 0.585, 0.295], [0.35, 0, -i * 0.25])));
  },
  scavenger({ body: e, main: t, accent: o }) {
    const n = D("gremlin_sack", 9069113, 0.95), a = D("gremlin_claw", 2762272, 0.6), s = D("gremlin_ear", 13201498, 0.8);
    F((i) => {
      e.add(...q(t, [i * 0.05, 0.27, -0.03], [i * 0.15, 0.18, 0.05], 0.038, 0.034)), e.add(b(t, [i * 0.15, 0.18, 0.05], [i * 0.11, 0.045, -0.01], 0.031, 0.021)), e.add(d(new p(0.042, 9, 6), t, [i * 0.125, 0.026, 0.045], [0, i * 0.3, 0], [0.9, 0.55, 2.1]));
      for (let c = -1; c < 2; c++) e.add(d(new k(0.011, 0.04, 5), a, [i * 0.15 + c * 0.024, 0.018, 0.128], [Math.PI / 2, 0, 0]));
    }), e.add(d(new p(0.09, 12, 8), t, [0, 0.31, -0.01], [0.3, 0, 0], [1, 0.95, 0.95])), e.add(d(new p(0.095, 12, 9), t, [0, 0.43, 0.05], [0.5, 0, 0], [1.1, 1.15, 0.85])), e.add(d(F0([[0.13, 0.17], [0.115, 0.24], [0.085, 0.3]], 0.01, 0.05, 14), o0(), [0, 0, -0.01])), e.add(b(o0(), [-0.09, 0.5, 0.09], [0.1, 0.35, 0.09], 0.018, 0.018, 5)), e.add(b(t, [0, 0.48, 0.07], [0, 0.57, 0.15], 0.046, 0.05, 8)), e.add(d(new p(0.128, 16, 12), t, [0, 0.62, 0.19], [-0.15, 0, 0], [1.18, 0.86, 0.95])), e.add(d(new p(0.09, 12, 8), t, [0, 0.555, 0.235], void 0, [1.25, 0.55, 0.9])), F((i) => e.add(d(new g(0.095, 0.03, 0.05), t, [i * 0.05, 0.688, 0.272], [-0.2, 0, i * 0.35]))), te(e, t, [[0, 0.63, 0.29], [0, 0.625, 0.375], [0, 0.565, 0.43]], 0.038, 0.012, 8), F((i) => {
      e.add(d(new p(0.036, 9, 7), $(16436245, 1.2), [i * 0.066, 0.648, 0.284], void 0, [1.1, 0.95, 0.6])), e.add(d(new p(0.012, 6, 5), X(), [i * 0.061, 0.65, 0.309], void 0, [0.7, 1.4, 0.5]));
    }), e.add(d(new g(0.17, 0.04, 0.03), X(), [0, 0.565, 0.303], [-0.1, 0, 0]));
    for (let i = 0; i < 6; i++) e.add(d(new k(0.014, 0.036, 4), le(), [(i - 2.5) * 0.029, i % 2 ? 0.576 : 0.556, 0.32], [i % 2 ? Math.PI : 0, 0, 0]));
    F((i) => {
      e.add(d(new k(0.072, 0.32, 9), t, [i * 0.27, 0.66, 0.13], [-0.45, 0, -i * 1.32], [1, 1, 0.34])), e.add(d(new k(0.046, 0.25, 8), s, [i * 0.25, 0.662, 0.153], [-0.45, 0, -i * 1.32], [1, 1, 0.28]));
    }), e.add(d(new P(0.028, 8e-3, 5, 9), C0(), [0.33, 0.635, 0.16], [0, 0.6, 0])), e.add(...q(t, [-0.1, 0.5, 0.05], [-0.25, 0.42, 0.04], 0.033, 0.028)), e.add(b(t, [-0.25, 0.42, 0.04], [-0.17, 0.57, -0.02], 0.026, 0.022), d(new p(0.038, 8, 6), t, [-0.16, 0.585, -0.03])), e.add(...q(t, [0.1, 0.5, 0.05], [0.27, 0.42, 0.13], 0.033, 0.028)), e.add(b(t, [0.27, 0.42, 0.13], [0.27, 0.38, 0.33], 0.026, 0.021), d(new p(0.036, 8, 6), t, [0.27, 0.38, 0.345], void 0, [1.1, 0.8, 1.1]));
    for (let i = -1; i < 2; i++) e.add(b(t, [0.27 + i * 0.022, 0.385, 0.365], [0.27 + i * 0.044, 0.4, 0.42], 0.012, 9e-3, 5), d(new k(0.011, 0.045, 5), a, [0.27 + i * 0.052, 0.396, 0.438], [Math.PI / 2 + 0.3, 0, -i * 0.25]));
    e.add(d(new p(0.17, 14, 11), n, [0.02, 0.47, -0.2], [0, 0, 0.15], [1.1, 1.05, 0.95])), e.add(d(new p(0.11, 10, 8), n, [0.13, 0.37, -0.2]), d(new p(0.1, 10, 8), n, [-0.1, 0.37, -0.23])), e.add(d(new k(0.085, 0.14, 9), n, [-0.09, 0.64, -0.12], [Math.PI - 0.35, 0, 0.55]), d(new P(0.04, 0.014, 5, 9), o0(), [-0.08, 0.61, -0.13], [Math.PI / 2 - 0.35, 0.3, 0])), e.add(d(new g(0.11, 0.11, 0.014), o, [0.1, 0.5, -0.358], [0.1, -0.25, 0.3])), e.add(b(C0(), [0.1, 0.56, -0.2], [0.17, 0.78, -0.25], 0.013, 0.013, 6), d(new g(0.13, 0.024, 0.024), C0(), [0.142, 0.69, -0.23], [0, 0, -0.31]), d(new p(0.024, 8, 6), C0(), [0.173, 0.79, -0.252]));
    for (const [i, c, l, w] of [[-0.12, 0.71, -0.08, 0.4], [-0.07, 0.725, -0.12, -0.5], [-0.03, 0.655, -0.16, 1]]) e.add(d(new I(0.034, 0.034, 0.012, 9), C0(), [i, c, l], [w, 0, 0.5]));
    e.add(d(new r.OctahedronGeometry(0.036, 0), $(16007006, 0.7), [-0.13, 0.75, -0.13]));
  },
  necromancer(e) {
    const { body: t } = e, o = $(11032055, 1.5), n = D("necro_shroud", 3880294, 0.85, 0, { side: r.DoubleSide });
    t.add(d(F0([[0.235, 0], [0.16, 0.14], [0.085, 0.4], [0.13, 0.56], [0.11, 0.64], [0.045, 0.68]], 0.01, 0.12, 20), n));
    for (let s = 0; s < 3; s++) t.add(d(new P(0.118 - s * 0.012, 0.013, 5, 9, Math.PI), h0(), [0, 0.6 - s * 0.05, 0.035 - s * 8e-3], [Math.PI / 2 + 0.1, 0, 0], [1.05, 1, 1]));
    t.add(d(new p(0.04, 7, 6), h0(), [0, 0.4, 0.085], void 0, [1, 1, 0.7])), t.add(d(F0([[0.25, 0.86], [0.2, 0.75], [0.12, 0.61]], 3, -0.07, 12), n, [0, 0, -0.02]));
    const a = [0, 0.765, 0.06];
    t.add(d(new p(0.1, 12, 9), h0(), a, void 0, [0.9, 1, 1.05])), t.add(d(new g(0.09, 0.08, 0.07), h0(), [0, 0.68, 0.115], [0.15, 0, 0])), F((s) => {
      t.add(d(new p(0.034, 7, 6), X(), [s * 0.041, 0.77, 0.138], void 0, [1, 1.05, 0.6])), t.add(d(new p(0.017, 6, 5), o, [s * 0.041, 0.77, 0.157])), te(t, h0(), [[s * 0.06, 0.82, 0.05], [s * 0.155, 0.865, 0.02], [s * 0.185, 0.92, -0.06], [s * 0.14, 0.97, -0.15]], 0.032, 6e-3);
    }), t.add(b(n, [0.12, 0.61, 0], [0.28, 0.49, 0.1], 0.034, 0.065, 8), b(h0(), [0.27, 0.5, 0.09], [0.36, 0.48, 0.14], 0.016, 0.016, 5), d(new p(0.028, 6, 5), h0(), [0.37, 0.48, 0.145])), t.add(b(n, [-0.12, 0.61, 0], [-0.27, 0.52, 0.12], 0.034, 0.065, 8), b(h0(), [-0.26, 0.52, 0.11], [-0.31, 0.54, 0.21], 0.016, 0.014, 5));
    for (let s = -1; s < 2; s++) t.add(b(h0(), [-0.31, 0.54, 0.21], [-0.32 + s * 0.035, 0.59, 0.27], 0.01, 6e-3, 5));
    t.add(d(new r.OctahedronGeometry(0.048, 0), o, [-0.325, 0.665, 0.25], void 0, [0.8, 1.6, 0.8])), t.add(b(t0(), [0.37, 0.02, 0.145], [0.37, 0.76, 0.145], 0.018, 0.016, 7)), F((s) => te(t, h0(), [[0.37, 0.74, 0.145], [0.37 + s * 0.09, 0.8, 0.145], [0.37 + s * 0.1, 0.9, 0.145], [0.37 + s * 0.04, 0.98, 0.145]], 0.024, 6e-3)), t.add(d(new r.OctahedronGeometry(0.05, 0), o, [0.37, 0.88, 0.145], void 0, [0.85, 1.5, 0.85]));
  },
  hollow({ body: e }) {
    const t = D("hollow_cloth", 1381151, 0.96, 0, { side: r.DoubleSide }), o = D("hollow_inner", 328713, 1), n = D("hollow_wisp", 1775656, 1, 0, { transparent: !0, opacity: 0.6, depthWrite: !1 }), a = $(13095678, 1.7);
    e.add(d(j([[0.2, 0.16], [0.17, 0.32], [0.14, 0.52], [0.17, 0.72], [0.12, 0.84], [0.07, 0.88]], 22), t)), e.add(d(new p(0.13, 18, 14), t, [0, 0.95, -0.02], [0.2, 0, 0], [0.95, 1.2, 1])), e.add(d(new p(0.1, 16, 12), o, [0, 0.93, 0.055], void 0, [0.85, 1.1, 0.75])), m0(e, a, 0.945, 0.128, 0.032, 0.011), F((s) => {
      e.add(b(t, [s * 0.15, 0.74, 0], [s * 0.23, 0.46, 0.08], 0.05, 0.034)), e.add(b(t, [s * 0.23, 0.46, 0.08], [s * 0.2, 0.2, 0.19], 0.03, 0.014));
      for (let i = -1; i < 2; i++) e.add(b(o, [s * 0.2, 0.2, 0.19], [s * 0.2 + i * 0.03, 0.08, 0.23], 9e-3, 4e-3));
    });
    for (let s = 0; s < 7; s++) {
      const i = s / 7 * Math.PI * 2;
      e.add(d(new k(0.06, 0.26, 8), n, [Math.cos(i) * 0.15, 0.11, Math.sin(i) * 0.15], [Math.PI + Math.sin(i) * 0.35, 0, -Math.cos(i) * 0.35]));
    }
  },
  arcane_ward({ body: e, main: t, accent: o }) {
    const n = $(16777215, 1);
    e.add(d(new r.CylinderGeometry(0.18, 0.24, 0.12, 6), t, [0, 0.06, 0])), e.add(d(new P(0.2, 0.012, 6, 30), o, [0, 0.125, 0], [Math.PI / 2, 0, 0])), e.add(d(new r.OctahedronGeometry(0.2, 0), o, [0, 0.6, 0], void 0, [0.8, 1.4, 0.8])), e.add(d(new p(0.05, 10, 8), n, [0, 0.6, 0])), e.add(d(new P(0.32, 0.03, 6, 24), t, [0, 0.6, 0], [Math.PI / 2.6, 0, 0]));
    for (let a = 0; a < 6; a++) {
      const s = a / 6 * Math.PI * 2;
      e.add(d(new p(0.014, 8, 6), o, [Math.cos(s) * 0.32, 0.6 + Math.sin(s) * 0.32 * 0.2, Math.sin(s) * 0.32]));
    }
    for (let a = 0; a < 3; a++) {
      const s = a / 3 * Math.PI * 2;
      e.add(d(new r.TetrahedronGeometry(0.06, 0), o, [Math.cos(s) * 0.4, 0.6 + (a - 1) * 0.08, Math.sin(s) * 0.4], [0, s, 0]));
    }
  }
};
class gt {
  constructor() {
    /** Bone 0 holds everything that never moves on its own. */
    ge(this, "bones", [new r.Bone()]);
    ge(this, "joints", {});
    ge(this, "pivots", [new r.Vector3()]);
    ge(this, "owner", /* @__PURE__ */ new Map());
    ge(this, "built");
  }
  get used() {
    return this.bones.length > 1;
  }
  /** Hang `parts` (direct children of the body, placed as usual) on a joint at `pivot`, in body space. */
  attach(t, o, n, a) {
    const s = new r.Bone();
    s.name = t;
    const i = new r.Vector3(...o), c = a ? this.bones.indexOf(this.joints[a]) : 0;
    s.position.copy(i).sub(this.pivots[c]), s.userData.rest = s.position.clone(), this.bones[c].add(s);
    const l = this.bones.push(s) - 1;
    this.pivots.push(i), this.joints[t] = s;
    for (const w of n) this.owner.set(w, l);
  }
  boneOf(t) {
    return this.owner.get(t) ?? 0;
  }
  skeleton() {
    return new r.Skeleton(this.bones, this.pivots.map((t) => new r.Matrix4().makeTranslation(-t.x, -t.y, -t.z)));
  }
  /** The same joints at rest, for another of the same shape. */
  copy() {
    const t = new gt();
    t.pivots.push(...this.pivots.slice(1));
    for (const o of this.bones.slice(1)) {
      const n = new r.Bone();
      n.name = o.name, n.position.copy(o.userData.rest), n.userData.rest = n.position.clone(), t.bones[this.bones.indexOf(o.parent)].add(n), t.bones.push(n), t.joints[o.name] = n;
    }
    return t;
  }
  /** One skinned mesh in body space; `geometry` already carries skinIndex and skinWeight. */
  skin(t, o) {
    return t.computeBoundingBox(), t.computeBoundingSphere(), this.wear(t, o);
  }
  /** A mesh on these joints from a geometry that `skin` has prepared, here or on the rig this one was copied from. */
  wear(t, o) {
    this.built ?? (this.built = this.skeleton());
    const n = new r.SkinnedMesh(t, o);
    return n.bind(this.built, new r.Matrix4()), n.boundingBox = t.boundingBox.clone(), n.boundingSphere = t.boundingSphere.clone(), n.boundingSphere.radius += 0.3, n;
  }
}
function en(e, t) {
  const o = e.attributes.position.count, n = new Uint8Array(o * 4), a = new Uint8Array(o * 4);
  for (let s = 0; s < o; s++)
    n[s * 4] = t, a[s * 4] = 255;
  e.setAttribute("skinIndex", new r.BufferAttribute(n, 4)), e.setAttribute("skinWeight", new r.BufferAttribute(a, 4, !0));
}
function eo(e, t, o, n = 0) {
  switch (e) {
    case "rat":
    case "albino_rat":
    case "fetid_rat":
      return {
        pitch: -0.3 * o,
        lift: 0.05 * o,
        joints: { head: [-0.5 * t + 0.18 * o, 0, 0], jaw: [0.75 * t, 0, 0], tail: [0.35 * t - 0.2 * o, 0.4 * t - 0.6 * o, 0] }
      };
    case "gnoll":
      return {
        pitch: 0.34 * t - 0.95 * o,
        lift: -0.03 * t + 0.13 * o,
        joints: { forelegs: [0.35 * t - 0.95 * o, 0, 0], head: [-0.4 * t + 0.5 * o, 0, 0], jaw: [0.6 * t, 0, 0] }
      };
    case "crab": {
      const a = (i) => [-0.55 * t + 0.05 * o, i * (0.75 * t - 0.35 * o), 0], s = (i) => [0, -i * 0.7 * t, 0];
      return {
        pitch: 0.12 * t - 0.32 * o,
        lift: 0.04 * t + 0.03 * o,
        joints: { clawL: a(-1), clawR: a(1), pincerL: s(-1), pincerR: s(1) }
      };
    }
    case "skeleton":
      return {
        pitch: 0,
        lift: 0,
        joints: { head: [-0.16 * t + 0.2 * o, 0.25 * t - 0.2 * o, 0], armR: [-0.95 * t + 1.05 * o, 0.5 * t - 0.9 * o, 0], armL: [-0.3 * t + 0.2 * o, 0.35 * t - 0.4 * o, 0], jaw: [0.35 * t, 0, 0] }
      };
    case "thief": {
      const a = Math.max(o, n);
      return {
        pitch: 0.24 * t + 0.05 * a,
        lift: 0,
        joints: { armR: [0.95 * t - 0.4 * a, -0.3 * a, 0], armL: [-0.75 * t + 0.35 * a, 0, 0] }
      };
    }
    case "prison_guard":
      return {
        pitch: -0.08 * t + 0.1 * o,
        lift: 0,
        joints: { armR: [-2.3 * t + 0.3 * o, -0.15 * o, 0], armL: [-0.25 * t, 0.3 * t - 0.45 * o, 0] }
      };
    case "bat": {
      const a = (s) => [0, s * (0.25 * t - 0.6 * o), s * (0.85 * t - 0.6 * o)];
      return { pitch: -0.2 * t, lift: 0.14 * t - 0.1 * o, joints: { wingL: a(-1), wingR: a(1) } };
    }
    case "brute": {
      const a = (s) => [-2.4 * t - 0.45 * o, s * -0.35 * (t + o), 0];
      return { pitch: -0.05 * t + 0.12 * o, lift: 0, joints: { armL: a(-1), armR: a(1) } };
    }
    case "shaman":
      return {
        pitch: 0,
        lift: 0,
        joints: { armR: [-0.4 * t + 0.6 * o, 0, 0], armL: [-1.7 * t - 1.1 * o, 0.2 * o, 0] }
      };
    case "dwarf_ghoul": {
      const a = (s) => [-1.6 * t - 0.35 * o, s * (0.55 * t - 0.35 * o), 0];
      return { pitch: 0.42 * t - 0.1 * o, lift: 0.12 * o, joints: { armL: a(-1), armR: a(1) } };
    }
    case "monk_enemy":
      return {
        pitch: -0.1 * t + 0.12 * Math.max(o, n),
        lift: 0,
        joints: {
          armR: [1.1 * t - 1.1 * o, 0, 0],
          foreR: [-0.5 * t + 1.7 * o, 0, 0],
          armL: [-0.7 * t + 0.9 * o * (1 - n) - 1.1 * n, 0, 0],
          // held out, then back as the other lands
          foreL: [1.2 * t - 0.4 * o * (1 - n) + 1.7 * n, 0, 0]
        }
      };
    case "succubus": {
      const a = (s) => [0, s * (0.35 * t - 0.75 * o), s * (0.45 * t - 0.15 * o)];
      return {
        pitch: 0,
        lift: 0.05 * t,
        joints: { wingL: a(-1), wingR: a(1), armR: [-1.3 * t + 0.35 * o, 0.35 * t - 0.8 * o, 0], armL: [0.5 * t - 0.3 * o, 0, 0] }
      };
    }
    default:
      return null;
  }
}
function tn(e) {
  const t = Io(e, !1);
  return Po(t, jt[t].impactAt * 0.72).pitch;
}
function Kn(e) {
  return eo(e, 0, 0) !== null;
}
function Jn(e, t, o, n, a = 0, s = 0) {
  const i = { joints: {}, slide: {}, lift: 0, roll: 0, squash: 0 };
  if (e === "slime")
    return i.squash = 0.16 * Math.sin(o * 2) * n, i.lift = 0.05 * Math.max(0, -Math.sin(o * 2)) * n, i;
  if (!t) return null;
  if (t.tripodA) {
    const c = o * 3, l = (w) => [0, 0.06 * Math.max(0, Math.sin(w)) * n, 0.07 * Math.cos(w) * n];
    return i.slide = { tripodA: l(c), tripodB: l(c + Math.PI) }, i.roll = 0.035 * Math.sin(c) * n, i;
  }
  if (t.legFL) {
    const c = o * (e === "gnoll" ? 2 : 3), l = 0.75 * Math.sin(c) * n;
    return i.joints = { legFL: [l, 0, 0], legBR: [l, 0, 0], legFR: [-l, 0, 0], legBL: [-l, 0, 0] }, i.lift = 0.03 * Math.abs(Math.cos(c)) * n, i;
  }
  if (t.legL) {
    const c = o * 2, l = 0.65 * Math.sin(c) * n;
    return i.joints = { legL: [l, 0, 0], legR: [-l, 0, 0] }, i.lift = 0.035 * Math.abs(Math.cos(c)) * n, i.roll = 0.04 * Math.sin(c) * n, i;
  }
  if (t.wingL) {
    const c = Math.sin(a * 15) * (0.35 + 0.15 * n) * (1 - s);
    return i.joints = { wingL: [0, 0, -c], wingR: [0, 0, c] }, i.lift = -0.05 * c, i;
  }
  return null;
}
function Qn(e, t, o = null) {
  for (const n in e) {
    const a = n, s = e[a], i = t?.joints[a], c = o?.joints[a], l = o?.slide[a];
    s.rotation.set((i?.[0] ?? 0) + (c?.[0] ?? 0), (i?.[1] ?? 0) + (c?.[1] ?? 0), (i?.[2] ?? 0) + (c?.[2] ?? 0)), s.position.copy(s.userData.rest), l && s.position.set(s.position.x + l[0], s.position.y + l[1], s.position.z + l[2]);
  }
}
function ea(e) {
  return e === "windup" || e === "charge" ? 1 : e === "melee" || e === "ranged" || e === "pull" ? 0.65 : 0;
}
function ta(e, t, o, n, a) {
  return o !== null && o !== "windup" ? 0 : o === "windup" ? e : a ? t : e + (t - e) * Math.min(1, n * 8);
}
function oa(e, t, o, n = 0) {
  const a = t?.wind ?? 0, s = Math.max(a, Math.min(1, o * (1 + 0.08 * n)));
  if (s === 0 && !t) return null;
  const i = eo(e, s, t?.strike ?? 0, t?.second ?? 0);
  return i && s > a && (i.pitch += tn(e) * (s - a)), i;
}
const na = { hit: 0.24, crit: 0.45, block: 0.32, miss: 0.32 }, on = /* @__PURE__ */ new Set(["skeleton", "prison_guard"]);
function aa(e, t, o, n, a = 1) {
  const s = { pitch: 0, lift: 0, joints: {}, squash: 0 };
  if (e === "slime")
    return s.squash = n * (o === "crit" ? 0.34 : o === "hit" ? 0.22 : o === "block" ? -0.12 : 0.42), s;
  if (!t) return null;
  const i = o === "crit" ? 1.6 : 1, c = (l, w, h = 0, f = 0) => {
    t[l] && (s.joints[l] = [w * n, h * n, f * n]);
  };
  if (o === "hit" || o === "crit") {
    c("head", -0.38 * i, 0.18 * a * i), c("jaw", 0.4 * i), c("tail", -0.4 * i, 0.3 * a);
    for (const [l, w] of [["L", -1], ["R", 1]])
      c(`arm${l}`, -0.35 * i, w * 0.45 * i), c(`wing${l}`, 0, w * 0.3 * i, -w * 0.55 * i), c(`claw${l}`, -0.2 * i, w * 0.4 * i), c(`pincer${l}`, 0, -w * 0.5), c(`leg${l}`, (w === a ? 0.3 : -0.12) * i), c(`legF${l}`, -0.25 * i), c(`legB${l}`, -0.2 * i);
    s.lift = -0.02 * n * i;
  } else if (o === "block") {
    c("head", 0.4), c("forelegs", 0.12);
    for (const [l, w] of [["L", -1], ["R", 1]])
      on.has(e) ? l === "L" && c("armL", -0.7, 0.55) : c(`arm${l}`, -1, -w * 0.5), c(`wing${l}`, 0, -w * 0.8, -w * 0.2), c(`claw${l}`, -0.35, -w * 0.5), c(`leg${l}`, w * 0.16);
    s.pitch = 0.1 * n;
  } else {
    c("head", -0.12, 0.45 * a), c("tail", 0, -0.5 * a), c("tripodA", 0, 0.12 * a);
    for (const [l, w] of [["L", -1], ["R", 1]])
      c(`arm${l}`, 0.35, w * 0.15), c(`wing${l}`, 0, 0, w * 0.5), c(`claw${l}`, -0.15, w * 0.15), c(`leg${l}`, w === a ? 0.4 : -0.3), c(`legF${l}`, 0.3), c(`legB${l}`, -0.3);
    s.pitch = -0.16 * n, s.lift = (t.wingL && !t.legL ? 0.16 : 0.05) * n;
  }
  return s;
}
function sa(e, t, o = 1) {
  if (!e || !t) return t ?? e;
  const n = { ...t.joints };
  for (const a in e.joints) {
    const s = a, i = e.joints[s], c = t.joints[s] ?? [0, 0, 0];
    n[s] = [i[0] * o + c[0], i[1] * o + c[1], i[2] * o + c[2]];
  }
  return { pitch: e.pitch * o + t.pitch, lift: e.lift * o + t.lift, joints: n };
}
function ra(e) {
  const t = Math.max(0, Math.min(1, e.strike));
  return { wind: 0.45 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)), strike: t * t, second: e.second };
}
const nn = {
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
function ia(e, t) {
  const o = Math.min(1, t * 9);
  for (const n in e) {
    const a = e[n], s = nn[n] ?? [0, 0, 0], i = a.rotation;
    i.set(i.x + (s[0] - i.x) * o, i.y + (s[1] - i.y) * o, i.z + (s[2] - i.z) * o), a.position.lerp(a.userData.rest, o);
  }
}
function to(e, t = []) {
  return no(e, new Set(t.filter(Boolean))), e;
}
const oo = (e) => Object.keys(e.userData).some((t) => t !== "mergedParts");
function an(e) {
  const t = e;
  return e.type !== "Mesh" || e.name || e.children.length > 0 || oo(e) || Array.isArray(t.material) || t.material.transparent || e.renderOrder !== 0 || e.layers.mask !== 1 || t.geometry.drawRange.count !== 1 / 0 || Object.keys(t.geometry.morphAttributes).length > 0 ? !1 : Object.values(t.geometry.attributes).every((o) => !o.isInterleavedBufferAttribute);
}
function no(e, t) {
  const o = /* @__PURE__ */ new Map(), n = [], a = (s, i) => {
    for (const c of s.children)
      if (c.visible)
        if (an(c)) {
          c.updateMatrix();
          const l = i.clone().multiply(c.matrix);
          if (l.determinant() <= 0) continue;
          const w = sn(c), h = o.get(w);
          h ? h.push({ mesh: c, matrix: l }) : o.set(w, [{ mesh: c, matrix: l }]);
        } else c.type === "Group" && !c.name && !oo(c) && !t.has(c) && c.matrixAutoUpdate ? (c.updateMatrix(), a(c, i.clone().multiply(c.matrix)), n.push(c)) : c.children.length > 0 && no(c, t);
  };
  a(e, new r.Matrix4());
  for (const s of o.values()) {
    if (s.length < 2) continue;
    const i = qt(s.map(rn), !1);
    if (!i) continue;
    const c = s[0].mesh, l = new r.Mesh(i, c.material);
    l.castShadow = c.castShadow, l.receiveShadow = c.receiveShadow, l.userData.mergedParts = s.reduce((w, { mesh: h }) => w + (h.userData.mergedParts ?? 1), 0);
    for (const { mesh: w } of s) w.removeFromParent();
    e.add(l);
  }
  for (const s of n) s.children.length === 0 && s.removeFromParent();
}
function sn(e) {
  const t = e.geometry, o = Object.keys(t.attributes).filter((n) => n !== "uv").sort().map((n) => {
    const a = t.attributes[n];
    return `${n}${a.itemSize}${a.normalized}${a.array.constructor.name}`;
  });
  return [e.material.uuid, e.castShadow, e.receiveShadow, ...o].join("|");
}
function rn({ mesh: e, matrix: t }) {
  const o = ao(e.geometry);
  return o.clearGroups(), o.attributes.uv || o.setAttribute("uv", new r.BufferAttribute(new Float32Array(o.attributes.position.count * 2), 2)), o.applyMatrix4(t);
}
function ao(e) {
  const t = new r.BufferGeometry().copy(e);
  return t.index || t.setIndex(Array.from({ length: t.attributes.position.count }, (o, n) => n)), t;
}
const Dt = /* @__PURE__ */ new Map();
function so(e, t) {
  let o = Dt.get(e);
  return o || (o = to(t()), o.traverse((n) => {
    const a = n.geometry;
    a && (a.userData.shared = !0);
  }), Dt.set(e, o)), o.clone();
}
const cn = 0.17;
function dn(e, t) {
  const o = new r.Group();
  o.name = "bowString";
  const n = x("hero_bowstring", () => new r.MeshStandardMaterial({ color: 15067115, roughness: 0.5 })), a = (l) => {
    const w = new r.Group();
    return w.name = "bowStringHalf", w.position.set(...l), w.add(b(n, [0, 0, 0], [0, -1, 0], 4e-3, 4e-3, 5)), w;
  };
  o.add(a(e), a(t));
  const s = new r.Group();
  s.name = "nockedArrow";
  const i = x("bow_arrow_shaft", () => new r.MeshStandardMaterial({ color: 11569755, roughness: 0.8 })), c = x("bow_arrow_head", () => new r.MeshStandardMaterial({ color: 13358561, roughness: 0.4, metalness: 0.5 }));
  return s.add(d(new I(7e-3, 7e-3, 0.34, 6), i, [0, 0, 0.17], [Math.PI / 2, 0, 0])), s.add(d(new k(0.016, 0.05, 6), c, [0, 0, 0.365], [Math.PI / 2, 0, 0])), o.add(s), ln(o, 0), o;
}
function ln(e, t) {
  const [o, n, a] = e.children, s = (o.position.y + n.position.y) / 2, i = o.position.z - cn * t;
  for (const c of [o, n]) {
    const l = s - c.position.y, w = i - c.position.z;
    c.scale.y = Math.hypot(l, w), c.rotation.x = Math.atan2(-w, -l);
  }
  a.visible = t > 0.04, a.position.set(0, s, i);
}
function ca(e) {
  const t = jt.draw.impactAt;
  if (e <= 0 || e >= 1) return 0;
  if (e < t) return 1 - Math.pow(1 - Math.min(1, e / (t * 0.72)), 3);
  const o = (e - t) / (1 - t);
  return -0.16 * Math.sin(o * Math.PI * 4) * Math.pow(1 - o, 2);
}
const Et = {
  outCubic: (e) => 1 - Math.pow(1 - e, 3),
  inOutSine: (e) => -(Math.cos(Math.PI * e) - 1) / 2,
  /** 0 → 1 → 0 over t in [0, 1], peaking at `peak` */
  pulse: (e, t = 0.35) => e < t ? Et.outCubic(e / t) : 1 - Et.inOutSine((e - t) / (1 - t))
};
let Ve = null;
function hn() {
  if (Ve) return Ve;
  const e = document.createElement("canvas");
  e.width = 64, e.height = 64;
  const t = e.getContext("2d");
  return t.fillStyle = "#93c5fd", t.font = "bold 34px system-ui, sans-serif", t.textAlign = "center", t.textBaseline = "middle", t.fillText("zZ", 32, 34), Ve = new r.CanvasTexture(e), Ve;
}
let lt = null, ht = null, wt = null;
function wn(e) {
  if (e === "alert" && lt) return lt;
  if (e === "lost" && ht) return ht;
  if (e !== "alert" && e !== "lost" && wt) return wt;
  const t = document.createElement("canvas");
  t.width = 64, t.height = 64;
  const o = t.getContext("2d");
  o.font = "900 44px system-ui, sans-serif", o.textAlign = "center", o.textBaseline = "middle", o.lineWidth = 6, o.strokeStyle = "rgba(15,23,42,0.9)";
  const n = e === "alert" ? "!" : e === "lost" ? "…" : "?";
  o.strokeText(n, 32, 34), o.fillStyle = e === "alert" ? "#ef4444" : e === "lost" ? "#94a3b8" : "#facc15", o.fillText(n, 32, 34);
  const a = new r.CanvasTexture(t);
  return e === "alert" ? lt = a : e === "lost" ? ht = a : wt = a, a;
}
const Ot = /* @__PURE__ */ new Map();
function da(e) {
  const t = Ot.get(e);
  if (t) return t;
  const o = document.createElement("canvas");
  o.width = 64, o.height = 64;
  const n = o.getContext("2d");
  n.fillStyle = "rgba(12,10,9,0.78)", n.beginPath(), n.arc(32, 32, 26, 0, Math.PI * 2), n.fill();
  const a = {
    melee: "#f87171",
    ranged: "#fb923c",
    charge: "#ef4444",
    pull: "#c084fc",
    recover: "#4ade80",
    stunned: "#facc15",
    flee: "#e7e5e4"
  };
  if (n.strokeStyle = a[e], n.fillStyle = a[e], n.lineWidth = 3, n.beginPath(), n.arc(32, 32, 26, 0, Math.PI * 2), n.stroke(), n.lineWidth = 6, n.lineCap = "round", n.beginPath(), e === "melee") {
    n.lineWidth = 5;
    for (const i of [1, -1]) {
      const c = (l, w) => [32 + i * l, 32 + w];
      n.moveTo(...c(-15, -15)), n.lineTo(...c(15, 15)), n.moveTo(...c(3, 13)), n.lineTo(...c(13, 3));
    }
    n.stroke();
  } else e === "ranged" ? (n.lineWidth = 5, n.arc(21, 32, 18, -1.15, 1.15), n.stroke(), n.lineWidth = 2.5, n.beginPath(), n.moveTo(28.4, 15.6), n.lineTo(14, 32), n.lineTo(28.4, 48.4), n.stroke(), n.lineWidth = 4, n.beginPath(), n.moveTo(14, 32), n.lineTo(49, 32), n.moveTo(43, 25.5), n.lineTo(50, 32), n.lineTo(43, 38.5), n.stroke()) : e === "charge" ? (n.font = "900 34px system-ui, sans-serif", n.textAlign = "center", n.textBaseline = "middle", n.fillText("!!", 32, 34)) : e === "pull" ? (n.lineWidth = 5, n.ellipse(25, 32, 9, 6, 0, 0, Math.PI * 2), n.moveTo(48, 32), n.ellipse(39, 32, 9, 6, 0, 0, Math.PI * 2), n.stroke()) : e === "recover" || e === "stunned" ? (n.lineWidth = 4, n.arc(32, 32, 12, 0, Math.PI * 2), n.stroke(), n.beginPath(), n.arc(32, 32, 4.5, 0, Math.PI * 2), n.fill()) : (n.moveTo(18, 22), n.lineTo(28, 32), n.lineTo(18, 42), n.moveTo(32, 22), n.lineTo(42, 32), n.lineTo(32, 42), n.stroke());
  const s = new r.CanvasTexture(o);
  return Ot.set(e, s), s;
}
let Re = null;
function un() {
  if (Re) return Re;
  if (typeof document > "u") return null;
  const e = document.createElement("canvas");
  e.width = 64, e.height = 64;
  const t = e.getContext("2d");
  if (!t) return null;
  const o = t.createRadialGradient(32, 32, 2, 32, 32, 31);
  return o.addColorStop(0, "rgba(3, 5, 10, 0.78)"), o.addColorStop(0.42, "rgba(3, 5, 10, 0.52)"), o.addColorStop(0.74, "rgba(4, 7, 12, 0.18)"), o.addColorStop(1, "rgba(4, 7, 12, 0.0)"), t.fillStyle = o, t.fillRect(0, 0, 64, 64), Re = new r.CanvasTexture(e), Re.needsUpdate = !0, Re;
}
const fn = new r.PlaneGeometry(0.92, 0.92);
let ze = null;
function Mn() {
  if (ze) return ze;
  const e = un();
  return ze = new r.MeshBasicMaterial({
    color: 16777215,
    map: e,
    transparent: !0,
    opacity: e ? 0.92 : 0.42,
    depthWrite: !1,
    polygonOffset: !0,
    polygonOffsetFactor: -1
  }), ze.userData.shared = !0, ze;
}
const pn = "torchworn_shade_v3", Ye = /* @__PURE__ */ new WeakMap();
let je = null;
function mn() {
  return je || (je = new r.RingGeometry(0.17, 0.24, 24), je.userData.shared = !0), je;
}
function ro(e, t) {
  const o = e.userData.shade ?? {}, n = { rim: t.rim ?? o.rim, ao: t.ao ?? o.ao };
  e.userData.shade = n;
  let a = Ye.get(e);
  if (a) {
    a.uAoStrength.value = n.ao ? 1 : 0, n.rim ? (a.uRimColor.value.setHex(n.rim.color), a.uRimStrength.value = n.rim.strength) : a.uRimStrength.value = 0;
    return;
  }
  a = {
    uAoStrength: { value: n.ao ? 1 : 0 },
    uRimColor: { value: new r.Color(n.rim?.color ?? 0) },
    uRimStrength: { value: n.rim?.strength ?? 0 }
  }, Ye.set(e, a), e.onBeforeCompile = (s) => {
    const i = Ye.get(e);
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
  }, e.customProgramCacheKey = () => pn, e.needsUpdate = !0;
}
function ue(e, t = 10405354, o = 0.34) {
  return ro(e, { rim: { color: t, strength: o } }), e;
}
function r0(e) {
  return e.traverse((t) => {
    const o = t;
    if (!o.isMesh) return;
    const n = Array.isArray(o.material) ? o.material : [o.material];
    for (const a of n) {
      const s = a;
      !s.isMeshStandardMaterial || s.userData.noAo || s.userData.shade?.ao && Ye.has(s) || ro(s, { ao: !0 });
    }
  }), e;
}
function se(e = 1) {
  const t = new r.Mesh(fn, Mn());
  return t.name = "shadow", t.rotation.x = -Math.PI / 2, t.position.y = 0.022, t.scale.setScalar(e), t.renderOrder = 1, t;
}
function la(e, t, o, n) {
  const a = e.quaternion.clone().invert();
  t.position.set(o - e.position.x, 0.03 - e.position.y, n - e.position.z).applyQuaternion(a), t.quaternion.copy(a);
}
function gn() {
  const e = new r.Shape();
  e.moveTo(-2.5, -2.5), e.lineTo(2.5, -2.5), e.lineTo(2.5, 2.5), e.lineTo(-2.5, 2.5), e.closePath();
  const t = new r.Path();
  t.moveTo(-2.4, -2.4), t.lineTo(-2.4, 2.4), t.lineTo(2.4, 2.4), t.lineTo(2.4, -2.4), t.closePath(), e.holes.push(t);
  const o = new r.ShapeGeometry(e);
  o.rotateX(-Math.PI / 2);
  const n = new r.Mesh(o, new r.MeshBasicMaterial({ color: 16436245, transparent: !0, opacity: 0.28, depthWrite: !1, side: r.DoubleSide }));
  return n.name = "wardenAura", n.position.y = 0.03, n;
}
function k0(e, t = [], o) {
  const n = new Set(t.filter(Boolean)), a = /* @__PURE__ */ new Map();
  for (const s of e.children) {
    const i = s;
    if (!i.isMesh || n.has(i) || i.children.length > 0 || Array.isArray(i.material) || Object.keys(i.userData).length > 0) continue;
    const c = a.get(i.material) ?? [];
    c.push(i), a.set(i.material, c);
  }
  for (const [s, i] of a) {
    const c = o !== void 0 && i.some((M) => o.boneOf(M) > 0);
    if (i.length < 2 && !c) continue;
    const l = [];
    for (const M of i) {
      M.updateMatrix();
      const m = ao(M.geometry);
      for (const y of Object.keys(m.attributes))
        y !== "position" && y !== "normal" && y !== "uv" && m.deleteAttribute(y);
      m.attributes.uv || m.setAttribute("uv", new r.BufferAttribute(new Float32Array(m.attributes.position.count * 2), 2)), m.applyMatrix4(M.matrix), c && en(m, o.boneOf(M)), l.push(m);
    }
    const w = qt(l, !1);
    for (const M of l) M.dispose();
    if (!w) continue;
    const h = i.some((M) => M.castShadow);
    for (const M of i) e.remove(M);
    const f = /* @__PURE__ */ new Set();
    e.traverse((M) => {
      const m = M.geometry;
      m && f.add(m);
    });
    for (const M of i) f.has(M.geometry) || M.geometry.dispose();
    const u = c ? o.skin(w, s) : new r.Mesh(w, s);
    u.castShadow = h, u.receiveShadow = i.some((M) => M.receiveShadow), u.userData.mergedParts = i.length, e.add(u);
  }
}
function ha(e) {
  return `${e?.head?.templateId ?? ""}:${e?.hands?.templateId ?? ""}:${e?.feet?.templateId ?? ""}`;
}
function wa(e) {
  const t = e.equipment?.weapon?.templateId ?? "", o = e.equipment?.armor?.tier ?? 1, n = e.equipment?.armor?.glyph ?? "", a = /shield/i.test(t), s = e.heroClass === "warrior" || a || (e.shield ?? 0) > 0, i = e.heroClass === "warrior" || o >= 3, c = e.heroClass === "warrior" || e.heroClass === "rogue" || e.heroClass === "huntress" || o >= 2 || !!n, l = !!e.runRelics?.some((u) => /lantern/i.test(u)), w = [...(e.inventory ?? []).filter((u) => !go.has(u.templateId ?? "")), e.equipment?.trinket, e.equipment?.trinket2].some((u) => /lantern/i.test(u?.templateId ?? "")), h = l || w || e.heroClass === "cleric" || e.torchState === "bright", f = e.torchState !== "doused";
  return {
    hasShield: s,
    hasHelm: i,
    hasCloak: c,
    hasLantern: h,
    lanternLit: f,
    shieldTier: Math.max(1, o),
    subclass: e.subclass
  };
}
const yn = { warrior: 10367530, mage: 4021440, rogue: 5522844 };
function vn(e, t, o) {
  const n = t === "hat_watchman", a = t === "hood_gloam" || t === "veil_ash";
  switch (e) {
    case "warrior":
      return [
        d(new g(0.046, 0.05, 0.25), o.trim, [0, 0.965, -0.02]),
        d(new I(0.03, 0.062, 0.27, 8), o.cloth, [0, 1.05, -0.08], [-0.62, 0, 0], [0.7, 1, 1.4])
      ];
    case "mage":
      return [
        ...n ? [] : [d(new I(0.215, 0.25, 0.028, 16), o.cloth, [0, 0.885, -0.03], [-0.1, 0, 0])],
        d(new k(0.16, 0.32, 12), o.cloth, [0, 1.055, -0.045], [-0.14, 0, 0]),
        d(new k(0.07, 0.19, 8), o.cloth, [0.04, 1.23, -0.115], [-0.55, 0, -0.25]),
        d(new r.OctahedronGeometry(0.036, 0), o.accent, [0, 0.96, 0.115])
      ];
    case "rogue":
    case "huntress": {
      const s = e === "rogue" ? d(new k(0.13, 0.27, 10), o.cloth, [0, 0.79, -0.2], [-0.95, 0, 0]) : d(new k(0.085, 0.24, 12), o.cloth, [0, 0.99, -0.13], [-0.55, 0, 0]);
      return a ? [s] : [n ? d(new p(0.186, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), o.cloth, [0, 0.805, 0]) : d(new p(0.212, 20, 14, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9, 0, Math.PI * 0.72), o.cloth, [0, 0.775, -0.03], void 0, [1.02, 1.02, 1.05]), s];
    }
    case "duelist":
      return [
        d(new P(0.186, 0.02, 6, 16), o.cloth, [0, 0.845, 0], [Math.PI / 2, 0, 0]),
        d(new k(0.05, 0.36, 8), o.accent, [-0.2, 1, -0.08], [-0.35, 0, 0.5], [0.6, 1, 1.5])
      ];
    default:
      return [d(new P(0.2, 0.019, 8, 20), o.accent, [0, 0.99, -0.12])];
  }
}
function ua(e = "warrior", t, o = 3718648, n) {
  const a = new r.Group(), s = new r.Group();
  s.rotation.order = "YXZ";
  const i = se(1);
  a.add(i, s);
  const c = {
    warrior: { primary: 7307153, secondary: 10367530, accent: 3718648 },
    mage: { primary: 3753849, secondary: 1976635, accent: 6333946 },
    rogue: { primary: 3359061, secondary: 1973038, accent: 8490232 },
    huntress: { primary: 2976335, secondary: 6045747, accent: 4906624 },
    duelist: { primary: 7419466, secondary: 3359061, accent: 16020150 },
    cleric: { primary: 14870768, secondary: 9584654, accent: 16436245 }
  }, l = c[e] ?? c.warrior, w = t?.armor?.tier ?? 1, h = {
    1: { color: l.primary, metalness: 0.12, roughness: 0.72 },
    2: { color: 8145441, metalness: 0.18, roughness: 0.65 },
    3: { color: 9016479, metalness: 0.55, roughness: 0.56 },
    4: { color: 6582398, metalness: 0.68, roughness: 0.49 },
    5: { color: 11714247, metalness: 0.8, roughness: 0.42 }
  }, f = h[w] ?? h[1], u = ue(
    new r.MeshStandardMaterial({
      color: w >= 2 ? f.color : l.primary,
      roughness: f.roughness,
      metalness: f.metalness
    }),
    12244722,
    0.3
  ), M = ue(
    new r.MeshStandardMaterial({ color: l.secondary, roughness: 0.8 }),
    11586792,
    0.24
  ), m = w >= 2 ? ue(new r.MeshStandardMaterial({ color: yn[e] ?? l.primary, roughness: 0.85 }), 12244722, 0.3) : u, y = new r.MeshStandardMaterial({ color: 15122072, roughness: 0.7 }), v = ue(
    new r.MeshStandardMaterial({ color: 11188162, roughness: 0.48, metalness: 0.72 }),
    13361397,
    0.24
  ), _ = new r.MeshStandardMaterial({
    color: l.accent,
    emissive: l.accent,
    emissiveIntensity: 0.75,
    roughness: 0.25
  }), S = n0("hero_boot", "leather", 3810840, { roughness: 0.86 }), C = (R) => {
    const O = new r.Group();
    O.position.set(R * 0.105, 0.24, 0);
    const H = new r.Mesh(new I(0.064, 0.056, 0.13, 10), M);
    H.position.set(0, -0.04, 0);
    const U = new r.Mesh(new p(0.052, 10, 8), w >= 2 || e === "warrior" ? v : u);
    U.position.set(0, -0.1, 0.018);
    const Z = new r.Mesh(new I(0.056, 0.05, 0.11, 10), S);
    Z.position.set(0, -0.16, 0);
    const K = new r.Mesh(new I(0.066, 0.058, 0.032, 10), S);
    K.position.set(0, -0.115, 0);
    const Y = new r.Mesh(new p(0.052, 10, 8), S);
    Y.scale.set(0.95, 0.56, 1.52), Y.position.set(0, -0.215, 0.032);
    const s0 = new r.Mesh(new g(0.072, 0.035, 0.062), S);
    return s0.position.set(0, -0.222, -0.025), O.add(H, U, Z, K, Y, s0), O;
  }, z = C(-1), A = C(1), T = 0.175 + (w - 1) * 0.014, E = d(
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
  ), W = n0("hero_belt", "leather", 3877404, { roughness: 0.85 }), B = n0("hero_buckle", "metal", 13938487, { roughness: 0.32, metalness: 0.82 }), G = new r.Mesh(new P(T * 0.88, 0.028, 8, 16), W);
  G.rotation.x = Math.PI / 2, G.scale.set(1.06, 0.88, 1), G.position.set(0, 0.275, 0);
  const L = new r.Mesh(new g(0.085, 0.062, 0.042), B);
  L.position.set(0, 0.275, T * 0.82);
  const V = new r.Mesh(new g(0.048, 0.36, T * 1.68), W);
  V.position.set(0, 0.44, 5e-3), V.rotation.z = 0.56;
  const N = new r.Group();
  N.position.set(-T - 0.045, 0.52, 0.01), N.rotation.z = 0.22;
  const e0 = new r.Mesh(new p(0.056, 10, 8), u), Q = new r.Mesh(new I(0.052, 0.046, 0.16, 10), u);
  Q.position.set(0, -0.07, 0);
  const y0 = new r.Mesh(new I(0.046, 0.04, 0.14, 10), M);
  y0.position.set(-0.01, -0.18, 0.04), y0.rotation.x = -0.35;
  const Me = new r.Mesh(new I(0.048, 0.044, 0.036, 10), W);
  Me.position.set(-0.012, -0.22, 0.058), Me.rotation.x = -0.35;
  const N0 = new r.Mesh(new p(0.048, 10, 8), W);
  N0.name = "offHandGlove", N0.scale.set(0.92, 1.1, 1.15), N0.position.set(-0.015, -0.25, 0.075), N.add(e0, Q, y0, Me, N0);
  const a0 = new r.Mesh(new I(0.068, 0.082, 0.09, 10), y);
  a0.position.set(0, 0.635, 0);
  const w0 = new r.Mesh(new p(0.15, 16, 12), y);
  w0.scale.set(0.96, 1.04, 1.02), w0.position.set(0, 0.755, 0);
  const Y0 = new r.Mesh(new g(0.15, 0.026, 0.04), y);
  Y0.position.set(0, 0.79, 0.125);
  const be = new r.Mesh(new k(0.022, 0.045, 6), y);
  be.rotation.x = Math.PI / 2 - 0.2, be.position.set(0, 0.75, 0.148);
  const Ze = x("hero_eye", () => new r.MeshBasicMaterial({ color: 1120295 })), Ke = new r.Mesh(new p(0.02, 8, 6), Ze);
  Ke.position.set(-0.052, 0.765, 0.132);
  const vt = Ke.clone();
  if (vt.position.x = 0.052, s.add(z, A, E, G, L, V, N, a0, w0, Y0, be, Ke, vt), w >= 2 || e === "warrior") {
    const R = new p(0.105 + (w - 1) * 8e-3, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), O = new r.Mesh(R, w >= 3 || e === "warrior" ? v : u);
    O.scale.set(1.08, 0.85, 1.05), O.position.set(-T - 0.035, 0.57, 0), O.rotation.z = 0.25;
    const H = O.clone();
    H.position.x = T + 0.035, H.rotation.z = -0.25, s.add(O, H);
  }
  if (w >= 4 || e === "warrior") {
    let R;
    if (e === "warrior") {
      const U = new r.Shape();
      U.moveTo(-T * 0.83, 0.105), U.lineTo(T * 0.83, 0.105), U.lineTo(T * 0.97, 0.055), U.lineTo(T * 0.61, -0.087), U.lineTo(0, -0.12), U.lineTo(-T * 0.61, -0.087), U.lineTo(-T * 0.97, 0.055), U.closePath(), R = d(I0(U, 0.064, 0.012), v, [0, 0.46, T * 0.91]), V.scale.z = 0.18, V.position.z = T * 0.91 + 0.035;
    } else
      R = d(new I(T * 1.12, T * 0.92, 0.24, 10, 1, !1, -0.95, 1.9), v, [0, 0.46, 0.025]);
    const O = new r.Mesh(new g(0.12, 0.11, 0.045), v);
    O.position.set(-0.1, 0.21, 0.12), O.rotation.x = -0.15;
    const H = O.clone();
    H.position.x = 0.1, s.add(R, O, H);
  }
  if (w >= 5) {
    const R = new r.Mesh(new P(0.15, 0.025, 6, 12), B);
    R.rotation.x = Math.PI / 2, R.position.set(0, 0.88, 0), s.add(R);
  }
  const u0 = new r.Group();
  u0.position.set(T + 0.09, 0.46, 0.06);
  const Je = new r.Mesh(new I(0.052, 0.046, 0.16, 10), u);
  Je.position.set(-0.02, 0.02, -0.02), Je.rotation.z = -0.18;
  const Qe = new r.Mesh(new I(0.048, 0.044, 0.036, 10), W);
  Qe.position.set(-8e-3, -0.025, 8e-3), Qe.rotation.x = 0.35;
  const Fe = new r.Mesh(new p(0.048, 10, 8), W);
  Fe.scale.set(0.92, 1.1, 1.15), Fe.position.set(0, -0.05, 0.03);
  const et = new r.Object3D();
  et.name = "handTip", et.position.set(0, 0.04, 0.24), u0.add(Je, Qe, Fe, et), s.add(u0);
  const X0 = t?.weapon?.templateId ?? "", pe = t?.weapon?.level ?? 0, uo = t?.armor?.level ?? 0, fo = pe >= 3 ? new r.MeshStandardMaterial({ color: 16707722, emissive: 16096779, emissiveIntensity: 0.75, metalness: 0.85, roughness: 0.2 }) : v;
  if (X0) {
    const R = Yt(X0), O = Ee({ templateId: X0, level: pe });
    O.position.set(0, -0.03, 0.045), O.rotation.x = R === "staff" || R === "spear" || R === "glaive" ? 0.32 : R === "dagger" ? 0.78 : 0.55, u0.add(O);
  }
  const tt = (R) => new r.MeshStandardMaterial({ color: R.color ?? 10129284, roughness: Mt.has(R.templateId) ? 0.42 : 0.78, metalness: Mt.has(R.templateId) ? 0.6 : 0.08 }), Te = t?.head, me = Te ? Xt(Te.templateId, tt(Te)) : null, ot = !!me && Te.templateId !== "mask_court", Z0 = (...R) => ot ? [] : R;
  if (me && (me.name = "wornHead", me.position.set(0, 0.765, 0), s.add(me)), t?.hands) {
    const R = tt(t.hands), O = ut(t.hands.templateId, R);
    O.name = "wornGlove", O.position.copy(N0.position), O.rotation.x = -0.15, N.add(O);
    const H = ut(t.hands.templateId, R);
    H.name = "wornGlove", H.position.copy(Fe.position), u0.add(H);
  }
  if (t?.feet) {
    const R = tt(t.feet);
    for (const O of [z, A]) {
      const H = Zt(t.feet.templateId, R);
      H.name = "wornBoot", H.position.set(0, -0.155, 0), O.add(H);
    }
  }
  const Mo = T * 1.08 + 0.034;
  if (w >= 2) {
    const R = d(j([[T * 1.06, 0.575], [T * 0.98, 0.625], [0.1, 0.672]], 18), m, [0, 0, 0], void 0, [1.1, 1, 0.98]);
    if (s.add(R), e !== "warrior") {
      const O = d(new I(T * 1.17, T * 1, 0.265, 12, 1, !0, -0.42, 0.84), m, [0, 0.452, 0.034]), H = d(new I(T * 0.92, T * 1.16, 0.17, 12, 1, !0, -0.46, 0.92), m, [0, 0.165, 0.034]);
      s.add(O, ...e === "mage" ? [] : [H]);
    }
  }
  me && ot && s.add(...vn(e, Te.templateId, { cloth: m, trim: B, accent: _ }));
  let d0;
  if (e === "warrior") {
    const R = new r.Mesh(new p(0.178, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.68), v);
    R.position.set(0, 0.78, 0);
    const O = d(j([[0.169, 0.79], [0.197, 0.797], [0.195, 0.826], [0.166, 0.834], [0.169, 0.79]], 14, -1.05, 2.1), B), H = new r.Mesh(new g(0.22, 0.042, 0.07), x("visor_slit", () => new r.MeshBasicMaterial({ color: 988970 })));
    H.position.set(0, 0.77, 0.145);
    const U = new r.Mesh(new g(0.055, 0.11, 0.11), v);
    U.position.set(-0.14, 0.7, 0.04);
    const Z = U.clone();
    Z.position.x = 0.14;
    const K = new r.Mesh(new g(0.042, 0.06, 0.24), B);
    K.position.set(0, 0.945, -0.02);
    const Y = new r.Mesh(new I(0.022, 0.055, 0.24, 8), M);
    Y.scale.set(0.6, 1, 1.35), Y.rotation.x = -0.62, Y.position.set(0, 1.01, -0.08);
    const s0 = new r.Mesh(new I(0.17, 0.26, 0.44, 8, 1, !0, Math.PI * 0.65, Math.PI * 0.7), M);
    if (s0.material = M.clone(), s0.material.side = r.DoubleSide, s0.name = "heroCape", s0.position.set(0, 0.39, -0.04), !X0) {
      const O0 = new r.Group();
      O0.position.set(0, -0.04, 0.04), O0.rotation.x = 0.52;
      const re = new r.Mesh(new p(0.032, 8, 6), B);
      re.position.set(0, -0.1, 0);
      const Q0 = new r.Mesh(new I(0.022, 0.024, 0.12, 8), W);
      Q0.position.set(0, -0.03, 0);
      const v0 = new r.Mesh(new g(0.19, 0.032, 0.045), B);
      v0.position.set(0, 0.035, 0);
      const M0 = new r.Mesh(new I(8e-3, 0.042, 0.5, 4), fo);
      M0.scale.set(1.2, 1, 0.38), M0.position.set(0, 0.29, 0), O0.add(re, Q0, v0, M0), u0.add(O0);
    }
    d0 = new r.Group(), d0.position.set(-0.31, 0.42, 0.2), d0.rotation.set(-0.32, -0.54, -0.14);
    const i0 = new r.Shape();
    i0.moveTo(-0.205, 0.165), i0.lineTo(-0.17, 0.205), i0.lineTo(0.17, 0.205), i0.lineTo(0.205, 0.165), i0.lineTo(0.194, -0.022), i0.lineTo(0.125, -0.145), i0.lineTo(0, -0.235), i0.lineTo(-0.125, -0.145), i0.lineTo(-0.194, -0.022), i0.closePath();
    const K0 = new r.Mesh(new r.ExtrudeGeometry(i0, {
      depth: 0.048,
      bevelSize: 0.016,
      bevelThickness: 0.014,
      bevelSegments: 2
    }), v), D0 = new r.Mesh(new r.ShapeGeometry(i0), M);
    D0.scale.set(0.84, 0.85, 1), D0.position.z = 0.068;
    const l0 = new r.Mesh(new r.OctahedronGeometry(0.095), B);
    l0.scale.set(0.8, 1.18, 0.42), l0.position.set(0, 0.038, 0.066);
    const J0 = new r.Mesh(new r.OctahedronGeometry(0.061), _);
    J0.scale.set(0.68, 1.1, 0.4), J0.position.set(0, 0.038, 0.094), d0.add(K0, D0, l0, J0);
    const j0 = new r.IcosahedronGeometry(0.017);
    for (const [O0, re] of [[-0.125, 0.135], [0.125, 0.135], [0, -0.155]]) {
      const Q0 = new r.Mesh(j0, v);
      Q0.position.set(O0, re, 0.064), d0.add(Q0);
    }
    k0(d0), s.add(...Z0(R, O, H, U, Z, K, Y), s0, d0);
  } else if (e === "mage") {
    const R = x("mage_trim", () => new r.MeshStandardMaterial({
      color: 13935690,
      roughness: 0.42,
      metalness: 0.58
    })), O = x("mage_inner", () => new r.MeshStandardMaterial({
      color: 1975872,
      roughness: 0.85
    })), H = x("mage_leather", () => new r.MeshStandardMaterial({
      color: 5124642,
      roughness: 0.82
    })), U = new r.Mesh(new I(0.27, 0.31, 0.036, 14), m);
    U.position.set(0, 0.85, 0), U.rotation.x = 0.06;
    const Z = new r.Mesh(new P(0.165, 0.024, 6, 14), R);
    Z.rotation.x = Math.PI / 2, Z.position.set(0, 0.88, 0);
    const K = new r.Mesh(new r.OctahedronGeometry(0.036, 0), _);
    K.position.set(0, 0.885, 0.175);
    const Y = new r.Mesh(new k(0.17, 0.32, 12), m);
    Y.position.set(0, 1.03, -0.02), Y.rotation.x = -0.14;
    const s0 = new r.Mesh(new k(0.072, 0.19, 8), m);
    s0.position.set(0.04, 1.21, -0.09), s0.rotation.set(-0.55, 0, -0.25);
    const i0 = new r.Mesh(new I(0.145, 0.22, 0.3, 12), O);
    i0.position.set(0, 0.16, 0);
    const K0 = new r.Mesh(new I(0.165, 0.265, 0.28, 12), m);
    K0.position.set(0, 0.17, 0);
    const D0 = new r.Mesh(new P(0.258, 0.014, 6, 16), R);
    D0.rotation.x = Math.PI / 2, D0.position.set(0, 0.04, 0);
    for (let v0 = 0; v0 < 5; v0++) {
      const M0 = v0 / 5 * Math.PI * 2 + 0.3, _0 = new r.Mesh(new I(0.02, 0.032, 0.26, 6), m);
      _0.position.set(Math.sin(M0) * 0.19, 0.16, Math.cos(M0) * 0.19), s.add(_0);
    }
    const l0 = new r.Mesh(new g(0.11, 0.44, 0.03), R);
    l0.position.set(0, 0.31, 0.165);
    const J0 = new r.Mesh(new I(0.19, 0.245, 0.13, 12), M);
    J0.position.set(0, 0.61, 0);
    const j0 = new r.Mesh(new P(0.24, 0.012, 6, 14), R);
    j0.rotation.x = Math.PI / 2, j0.position.set(0, 0.55, 0);
    for (const v0 of [-1, 1]) {
      const M0 = new r.Mesh(new k(0.085, 0.2, 8), m);
      M0.position.set(v0 * 0.24, 0.44, 0.04), M0.rotation.z = v0 * 0.28;
      const _0 = new r.Mesh(new P(0.078, 0.011, 5, 10), R);
      _0.rotation.x = Math.PI / 2, _0.position.set(v0 * 0.26, 0.35, 0.04), v0 > 0 ? (M0.position.sub(u0.position), _0.position.sub(u0.position), u0.add(M0, _0)) : s.add(M0, _0);
    }
    const O0 = new r.Mesh(new P(0.165, 0.024, 6, 12), H);
    O0.rotation.x = Math.PI / 2, O0.position.set(0, 0.34, 0);
    const re = new r.Mesh(new I(0.025, 0.028, 0.085, 7), _);
    re.position.set(-0.17, 0.28, 0.06);
    const Q0 = new r.Mesh(new g(0.07, 0.09, 0.05), H);
    if (Q0.position.set(0.17, 0.28, 0.05), !X0) {
      const v0 = new r.Mesh(
        new I(0.024, 0.032, 0.96, 8),
        x("mage_staff", () => new r.MeshStandardMaterial({ color: 6044190, roughness: 0.82 }))
      );
      v0.position.set(0, 0.06, 0);
      const M0 = new r.Mesh(new I(0.036, 0.03, 0.09, 8), R);
      M0.position.set(0, 0.46, 0);
      const _0 = new r.Mesh(new g(0.018, 0.14, 0.018), R);
      _0.position.set(-0.055, 0.54, 0), _0.rotation.z = 0.26;
      const at = _0.clone();
      at.position.x = 0.055, at.rotation.z = -0.26;
      const It = new r.Mesh(new r.OctahedronGeometry(0.092, 0), _);
      It.position.set(0, 0.57, 0);
      const st = new r.Mesh(new P(0.125, 0.014, 6, 14), R);
      st.position.set(0, 0.57, 0), st.rotation.x = 0.65;
      const rt = new r.Object3D();
      rt.name = "projectileTip", rt.position.set(0, 0.62, 0), u0.add(v0, M0, _0, at, It, st, rt);
    }
    s.add(
      ...Z0(U, Z, K, Y, s0),
      i0,
      K0,
      D0,
      l0,
      J0,
      j0,
      O0,
      re,
      Q0
    );
  } else if (e === "rogue") {
    const R = new r.Mesh(new p(0.188, 20, 14, Math.PI / 2 + 0.62, Math.PI * 2 - 1.24, 0, Math.PI * 0.84), m);
    R.scale.set(1.03, 1.02, 1.14), R.position.set(0, 0.77, -0.03);
    const O = new r.Mesh(new P(0.17, 0.015, 6, 16, Math.PI * 1.1), M);
    O.position.set(0, 0.77, 0.03), O.rotation.set(0.3, Math.PI / 2, 0);
    const H = new r.Mesh(new p(0.158, 18, 10, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.52, Math.PI * 0.3), M);
    H.position.set(0, 0.75, 5e-3), s.add(H, ...Z0(O));
    const U = new r.Mesh(new k(0.135, 0.26, 10), m);
    U.rotation.x = -0.85, U.position.set(0, 0.76, -0.17);
    const Z = new r.Mesh(_e([[0.27, 0.14], [0.22, 0.36], [0.16, 0.58]], 5, 0.022, 18), M);
    Z.material = M.clone(), Z.material.side = r.DoubleSide, Z.scale.set(0.95, 1, 0.65), Z.name = "heroCape", Z.position.set(0, 0.02, -0.09);
    for (const Y of [-0.05, 0.03]) {
      const s0 = new r.Mesh(new I(0.012, 0.01, 0.07, 6), v);
      s0.position.set(Y, 0.44 - Y * 0.5, T * 0.86), s0.rotation.z = -0.45, s.add(s0);
    }
    if (!X0) {
      const Y = Ee({ templateId: "dagger", level: pe });
      Y.position.set(0, -0.03, 0.045), Y.rotation.x = 0.78, u0.add(Y);
    }
    const K = new r.Mesh(new r.OctahedronGeometry(0.048, 0), _);
    K.position.set(0, 0.52, T * 0.86), s.add(...Z0(R, U), Z, K);
  } else if (e === "huntress") {
    const R = ue(new r.MeshStandardMaterial({ color: l.primary, roughness: 0.85 }), 12244722, 0.3), O = new r.Mesh(new p(0.182, 20, 14, Math.PI / 2 + 0.7, Math.PI * 2 - 1.4, 0, Math.PI * 0.74), R);
    O.position.set(0, 0.77, -0.02);
    const H = new r.Mesh(new k(0.072, 0.17, 12), R);
    H.position.set(0, 0.91, -0.15), H.rotation.x = -0.65;
    const U = new r.Mesh(j([[0.21, 0.48], [0.18, 0.57], [0.12, 0.62]], 16), R.clone());
    U.name = "heroCape", s.add(...Z0(H), U);
    const Z = n0("hero_bow", "wood", 7029795, { roughness: 0.65 }), K = new r.Group();
    K.name = "huntressBow", K.position.copy(N0.position), N.add(K);
    const Y = [[0, 0.224, -0.12], [0, 0.14, -0.03], [0, 0, 0], [0, -0.14, -0.03], [0, -0.224, -0.12]];
    for (let l0 = 0; l0 < 4; l0++) K.add(b(Z, Y[l0], Y[l0 + 1], l0 === 0 || l0 === 3 ? 0.012 : 0.02, 0.02));
    for (const l0 of [Y[0], Y[4]]) K.add(d(new p(0.016, 8, 6), _, l0));
    const s0 = new r.Mesh(new I(0.026, 0.026, 0.09, 12), W);
    K.add(s0), k0(K), K.add(dn(Y[0], Y[4]));
    const i0 = new r.Object3D();
    i0.name = "projectileTip", i0.position.set(0, 0, 0.08), K.add(i0);
    const K0 = new r.Mesh(new I(0.058, 0.048, 0.36, 10), M);
    K0.position.set(0.11, 0.48, -0.18), K0.rotation.z = -0.35;
    const D0 = new r.Mesh(new P(0.056, 0.01, 6, 12), W);
    D0.position.set(0.17, 0.63, -0.18), D0.rotation.set(Math.PI / 2, 0, -0.35);
    for (const [l0, J0] of [[-0.018, -0.01], [0.018, 0.01], [0, -0.022]]) {
      const j0 = new r.Mesh(new k(0.018, 0.08, 4), _);
      j0.position.set(0.18 + l0, 0.67, -0.18 + J0), j0.rotation.z = -0.35, s.add(j0);
    }
    s.add(...Z0(O), K0, D0);
  } else if (e === "duelist") {
    const R = new r.Mesh(new I(0.165, 0.19, 0.12, 14), m);
    R.position.set(0, 0.87, 0);
    const O = new r.Mesh(new I(0.29, 0.3, 0.024, 16), m);
    O.position.set(0, 0.83, 0), O.rotation.z = -0.14;
    const H = new r.Mesh(new P(0.185, 0.016, 6, 16), B);
    H.rotation.x = Math.PI / 2, H.position.set(0, 0.845, 0);
    const U = new r.Mesh(new k(0.04, 0.3, 8), _);
    U.scale.set(0.6, 1, 1.4), U.position.set(-0.18, 0.99, -0.05), U.rotation.set(-0.2, 0, 0.48);
    const Z = new r.Mesh(new I(0.16, 0.25, 0.46, 12, 1, !0, Math.PI * 0.65, Math.PI * 0.7), m);
    Z.material = m.clone(), Z.material.side = r.DoubleSide, Z.name = "heroCape", Z.position.set(0, 0.38, -0.04);
    const K = new r.Mesh(new P(T * 0.92, 0.022, 6, 16), M);
    if (K.rotation.set(Math.PI / 2 + 0.18, 0, 0), K.scale.set(1.06, 0.88, 1), K.position.set(0, 0.3, 0), !X0) {
      const Y = Ee({ templateId: "rapier", level: pe });
      Y.position.set(0, -0.03, 0.045), Y.rotation.x = 0.65, u0.add(Y);
    }
    s.add(...Z0(R, O, H, U), Z, K);
  } else {
    const R = new r.Mesh(new k(0.17, 0.34, 10), m);
    R.scale.set(0.95, 1, 0.8), R.position.set(0, 1, 0);
    const O = new r.Mesh(new P(0.165, 0.018, 6, 16), B);
    O.rotation.x = Math.PI / 2, O.scale.set(0.95, 0.8, 1), O.position.set(0, 0.855, 0);
    const H = new r.Mesh(new P(0.17, 0.016, 8, 18), _);
    H.position.set(0, 0.92, -0.11);
    const U = new r.Mesh(new g(0.1, 0.4, 0.028), M);
    U.position.set(0, 0.38, w >= 2 ? Mo + 4e-3 : T * 0.86);
    const Z = new r.Mesh(new g(0.15, 0.21, 0.055), M);
    Z.position.set(-0.26, 0.44, 0.12);
    const K = new r.Mesh(new g(0.03, 0.05, 0.065), B);
    if (K.position.set(-0.26, 0.44, 0.12), !X0) {
      const Y = Ee({ templateId: "mace", level: pe });
      Y.position.set(0, -0.03, 0.045), Y.rotation.x = 0.55, u0.add(Y);
    }
    s.add(...Z0(R, O, H), U, Z, K);
  }
  let ke;
  (pe >= 3 || uo >= 3) && (ke = De("upgrade", 15253865, 0.46, 0.55), ke.rotation.x = -Math.PI / 2, ke.position.y = 0.055, a.add(ke));
  const Ge = new r.Mesh(
    new p(0.56, 20, 16),
    new r.ShaderMaterial({
      uniforms: {
        uColor: { value: new r.Color(o) },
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
  Ge.position.set(0, 0.52, 0), Ge.scale.set(0.86, 1.1, 0.86), Ge.visible = !1, a.add(Ge);
  const V0 = {
    hasShield: n?.hasShield ?? e === "warrior",
    hasHelm: n?.hasHelm ?? (e === "warrior" || w >= 3),
    hasCloak: n?.hasCloak ?? (e === "warrior" || e === "rogue" || e === "huntress" || w >= 2),
    hasLantern: n?.hasLantern ?? e === "cleric",
    lanternLit: n?.lanternLit ?? !0,
    shieldTier: n?.shieldTier ?? w
  };
  if (V0.hasShield && !d0) {
    d0 = new r.Group(), d0.name = "equippedShield", d0.position.set(-0.3, 0.42, 0.19), d0.rotation.set(-0.28, -0.5, -0.12);
    const R = new r.Mesh(new I(0.2, 0.2, 0.036, 12), v);
    R.rotation.x = Math.PI / 2;
    const O = new r.Mesh(new I(0.16, 0.16, 0.042, 12), M);
    O.rotation.x = Math.PI / 2;
    const H = new r.Mesh(new p(0.055, 8, 6), B);
    H.position.z = 0.025, d0.add(R, O, H), s.add(d0);
  }
  if (V0.hasHelm && !ot && e !== "warrior" && e !== "mage" && e !== "rogue" && e !== "huntress") {
    const R = new r.Mesh(new p(0.172, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), v);
    R.name = "equippedHelm", R.position.set(0, 0.78, 0);
    const O = new r.Mesh(new P(0.165, 0.014, 6, 14), B);
    O.rotation.x = Math.PI / 2, O.position.set(0, 0.79, 0), s.add(R, O);
  }
  if (V0.hasCloak && e !== "warrior" && e !== "rogue" && e !== "huntress") {
    const R = new r.Mesh(new I(0.17, 0.26, 0.42, 8, 1, !0, Math.PI * 0.65, Math.PI * 0.7), M);
    R.name = "equippedCloak", R.material = M.clone(), R.material.side = r.DoubleSide, R.position.set(0, 0.38, -0.05), s.add(R);
  }
  if (V0.hasLantern) {
    const R = new r.Group();
    R.name = "offhandLantern", R.position.set(-0.02, -0.27, 0.12);
    const O = n0("lantern_brass", "metal", 11831870, { roughness: 0.38, metalness: 0.78 }), H = _t(V0.subclass), U = H ? new r.Color(H.lanternHue).getHex() : 16096779, Z = new r.MeshStandardMaterial({
      color: V0.lanternLit ? H ? new r.Color(H.lanternHue).getHex() : 16707722 : 4674921,
      emissive: V0.lanternLit ? U : 0,
      emissiveIntensity: V0.lanternLit ? 1.25 : 0,
      roughness: 0.3
    }), K = new r.Mesh(new k(0.042, 0.036, 6), O);
    K.position.y = 0.055;
    const Y = new r.Mesh(new I(0.032, 0.032, 0.075, 6), Z), s0 = new r.Mesh(new I(0.038, 0.04, 0.02, 6), O);
    s0.position.y = -0.045, R.add(K, Y, s0), N.add(R);
  }
  const nt = _t(V0.subclass);
  if (nt) {
    const R = new r.Color(nt.auraColor).getHex(), O = new r.MeshStandardMaterial({
      color: R,
      emissive: R,
      emissiveIntensity: nt.emissiveIntensity,
      roughness: 0.35,
      metalness: 0.45
    });
    for (const U of [-1, 1]) {
      const Z = new r.Mesh(new p(0.072, 10, 8), O);
      Z.scale.set(1.1, 0.65, 1), Z.position.set(U * 0.21, 0.86, 0), s.add(Z);
    }
    const H = new r.Mesh(
      new P(0.32, 0.016, 8, 24),
      new r.MeshBasicMaterial({ color: R, transparent: !0, opacity: 0.55 })
    );
    H.rotation.x = Math.PI / 2, H.position.y = 0.04, a.add(H);
  }
  return k0(s, [z, A, u0, d0]), to(s, [z, A, u0, d0]), r0(a), {
    root: a,
    body: s,
    shadow: i,
    leftLeg: z,
    rightLeg: A,
    weaponPivot: u0,
    shieldPivot: d0,
    shieldBarrier: Ge,
    upgradeGlow: ke,
    hitFlash: 0,
    lunge: { dx: 0, dz: 0, t: 0 },
    baseScale: 1,
    kind: e
  };
}
const Wt = /* @__PURE__ */ new Map(), io = 3718648, In = 15680580, Pn = 3800852;
function _n(e) {
  return e.isAlly ? { color: io, visible: !0 } : { color: e.isBoss ? Pn : In, visible: e.hp < e.maxHp || !!e.isBoss };
}
const yt = (e) => `${e.kind}|${e.color}|${e.accentColor}`;
function xn(e) {
  const t = yt(e);
  let o = Wt.get(t);
  return o || (o = {
    main: ue(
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
    accent: ue(
      new r.MeshStandardMaterial({
        color: new r.Color(e.accentColor),
        emissive: e.kind === "mire_sovereign" || e.kind === "fetid_rat" ? new r.Color(e.accentColor) : new r.Color(0),
        emissiveIntensity: e.kind === "mire_sovereign" ? 0.9 : 0.35,
        roughness: 0.5
      }),
      11850480,
      0.24
    )
  }, o.main.userData.shared = !0, o.accent.userData.shared = !0, Wt.set(t, o)), o;
}
const oe = /* @__PURE__ */ new Map(), Sn = /* @__PURE__ */ new Set(["mimic"]), fa = (e) => oe.has(yt(e)) || Sn.has(e.kind), Ma = (e) => void co(e), bn = 24;
function co(e) {
  const t = yt(e);
  let o = oe.get(t);
  if (!o) {
    const { main: n, accent: a } = xn(e);
    if (o = kn(e, n, a), Object.keys(o.body.userData).length > 0) return o;
    o.body.traverse((s) => {
      const i = s.geometry;
      i && (i.userData.shared = !0);
    });
  }
  if (oe.delete(t), oe.set(t, o), oe.size > bn) {
    const n = oe.keys().next().value;
    oe.get(n).body.traverse((a) => {
      const s = a.geometry;
      s && (s.userData.shared = !1, s.dispose());
    }), oe.delete(n);
  }
  return Tn(o);
}
function Tn({ body: e, rig: t, top: o }) {
  const n = new r.Group();
  n.rotation.order = e.rotation.order;
  const a = t.copy();
  a.used && n.add(a.bones[0]);
  for (const s of e.children) {
    if (s.isBone) continue;
    const i = s;
    if (!i.isSkinnedMesh) {
      n.add(s.clone());
      continue;
    }
    const c = a.wear(i.geometry, i.material);
    c.castShadow = s.castShadow, c.receiveShadow = s.receiveShadow, c.userData.mergedParts = s.userData.mergedParts, n.add(c);
  }
  return { body: n, rig: a, top: o };
}
function kn(e, t, o) {
  const n = new r.Group();
  n.rotation.order = "YXZ";
  const a = new gt();
  if (!Jo({ body: n, main: t, accent: o, enemy: e, rig: a })) if (e.kind === "rat" || e.kind === "albino_rat" || e.kind === "fetid_rat") {
    const i = x(`rat_dark_${e.kind}`, () => new r.MeshStandardMaterial({
      color: new r.Color(e.color).multiplyScalar(0.76),
      roughness: 0.88
    })), c = x("beast_tooth", () => new r.MeshStandardMaterial({ color: 16315363, roughness: 0.35 })), l = x("rat_eye", () => new r.MeshStandardMaterial({
      color: 15680580,
      emissive: 14427686,
      emissiveIntensity: 0.9,
      roughness: 0.2
    })), w = new r.Mesh(new p(0.18, 10, 8), t);
    w.scale.set(1.08, 1.04, 1.15), w.position.set(0, 0.204, -0.09);
    const h = new r.Mesh(new p(0.15, 10, 8), t);
    h.scale.set(0.88, 0.78, 1.05), h.position.set(0, 0.16, 0.1);
    const f = new r.Mesh(new r.CapsuleGeometry(0.06, 0.18, 4, 8), i);
    f.rotation.x = Math.PI / 2 - 0.12, f.position.set(0, 0.327, -0.047);
    const u = new r.Mesh(new p(0.115, 10, 8), t);
    u.scale.set(0.88, 0.74, 1.24), u.position.set(0, 0.2, 0.26);
    const M = new r.Mesh(new k(0.083, 0.2, 6), t);
    M.rotation.x = Math.PI / 2 + 0.08, M.position.set(0, 0.19, 0.4);
    const m = new r.Mesh(new p(0.026, 6, 6), o);
    m.position.set(0, 0.185, 0.485);
    const y = new r.Mesh(new k(0.013, 0.045, 4), c);
    y.rotation.x = Math.PI, y.position.set(-0.018, 0.14, 0.42);
    const v = y.clone();
    v.position.x = 0.018;
    const _ = new r.Mesh(new I(0.068, 0.056, 0.022, 8), o);
    _.rotation.set(Math.PI / 2 - 0.35, 0.15, 0.34), _.position.set(-0.095, 0.31, 0.22);
    const S = _.clone();
    S.position.x = 0.095, S.rotation.y = -0.15, S.rotation.z = -0.34;
    const C = new r.Mesh(new p(0.022, 6, 6), l);
    C.position.set(-0.058, 0.24, 0.33);
    const z = C.clone();
    z.position.x = 0.058;
    const A = new I(0.028, 0.022, 0.11, 6), T = new g(0.052, 0.024, 0.085);
    for (const L of [-1, 1]) {
      const V = new r.Mesh(A, i);
      V.position.set(L * 0.11, 0.08, 0.15), V.rotation.x = 0.2;
      const N = new r.Mesh(T, o);
      N.position.set(L * 0.11, 0.018, 0.18);
      const e0 = new r.Mesh(A, i);
      e0.position.set(L * 0.13, 0.09, -0.14), e0.rotation.x = -0.35;
      const Q = new r.Mesh(T, o);
      Q.position.set(L * 0.13, 0.018, -0.11), n.add(V, N, e0, Q), a.attach(L < 0 ? "legFL" : "legFR", [L * 0.11, 0.135, 0.14], [V, N]), a.attach(L < 0 ? "legBL" : "legBR", [L * 0.13, 0.145, -0.16], [e0, Q]);
    }
    const E = b(o, [0, 0.16, -0.255], [0.035, 0.095, -0.415], 0.029, 0.018, 6), W = b(o, [0.035, 0.095, -0.415], [0.135, 0.096, -0.54], 0.019, 0.012, 6), B = b(o, [0.135, 0.096, -0.54], [0.25, 0.145, -0.596], 0.013, 4e-3, 5);
    if (e.kind === "fetid_rat")
      for (const [L, V, N, e0] of [[-0.07, 0.29, -0.06, 0.045], [0.08, 0.27, 0.04, 0.038], [0, 0.3, -0.14, 0.04]]) {
        const Q = new r.Mesh(new p(e0, 7, 6), o);
        Q.position.set(L, V, N), n.add(Q);
      }
    const G = new r.Mesh(new k(0.05, 0.15, 6), i);
    G.rotation.x = Math.PI / 2 + 0.04, G.scale.set(1, 1, 0.55), G.position.set(0, 0.135, 0.36), n.add(w, h, f, u, M, m, y, v, _, S, C, z, G, E, W, B), a.attach("head", [0, 0.19, 0.17], [u, M, m, y, v, _, S, C, z]), a.attach("jaw", [0, 0.15, 0.28], [G], "head"), a.attach("tail", [0, 0.16, -0.255], [E, W, B]);
  } else if (e.kind === "gnoll") {
    const i = x("hound_dark", () => new r.MeshStandardMaterial({
      color: new r.Color(e.color).multiplyScalar(0.68),
      roughness: 0.85
    })), c = x("hound_collar", () => new r.MeshStandardMaterial({
      color: 4138519,
      roughness: 0.88
    })), l = x("hound_stud", () => new r.MeshStandardMaterial({
      color: 9741240,
      metalness: 0.72,
      roughness: 0.35
    })), w = x("beast_tooth", () => new r.MeshStandardMaterial({
      color: 16315363,
      roughness: 0.32
    })), h = x("hound_nose", () => new r.MeshStandardMaterial({
      color: 1841431,
      roughness: 0.45
    })), f = x("hound_eye", () => new r.MeshStandardMaterial({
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
      L.position.set(0, 0.54 - G * 0.028, 0.24 - G * 0.12), L.rotation.x = -0.55 - G * 0.08, n.add(L);
    }
    const y = new r.Mesh(new I(0.095, 0.125, 0.22, 8), t);
    y.rotation.x = 0.58, y.position.set(0, 0.47, 0.29);
    const v = new r.Mesh(new P(0.11, 0.024, 6, 12), c);
    v.rotation.x = Math.PI / 2 - 0.58, v.position.set(0, 0.47, 0.29), n.add(v);
    const _ = [y, v], S = [];
    a.attach("forelegs", [0, 0.38, 0.19], []);
    for (let G = 0; G < 5; G++) {
      const L = G / 5 * Math.PI * 2, V = new r.Mesh(new k(0.014, 0.032, 4), l);
      V.position.set(Math.cos(L) * 0.125, 0.47 + Math.sin(L) * 0.06, 0.29 + Math.sin(L) * 0.09), V.rotation.z = -L + Math.PI / 2, n.add(V), _.push(V);
    }
    const C = new r.Mesh(new p(0.12, 10, 8), t);
    C.scale.set(0.92, 0.88, 1.12), C.position.set(0, 0.55, 0.39);
    const z = new r.Mesh(new g(0.11, 0.085, 0.19), t);
    z.position.set(0, 0.525, 0.53), z.rotation.x = 0.08;
    const A = new r.Mesh(new g(0.088, 0.042, 0.16), i);
    A.position.set(0, 0.455, 0.515), A.rotation.x = 0.26;
    const T = new r.Mesh(new g(0.05, 0.04, 0.04), h);
    T.position.set(0, 0.54, 0.625);
    for (const G of [-1, 1]) {
      const L = new r.Mesh(new k(0.014, 0.052, 4), w);
      L.rotation.x = Math.PI, L.position.set(G * 0.036, 0.475, 0.585);
      const V = new r.Mesh(new k(0.011, 0.038, 4), w);
      V.position.set(G * 0.028, 0.472, 0.56), n.add(L, V), _.push(L), S.push(V);
    }
    for (const G of [-1, 1]) {
      const L = new r.Mesh(new k(0.048, 0.16, 5), i);
      L.position.set(G * 0.082, 0.66, 0.35), L.rotation.set(-0.35, 0, -G * 0.28);
      const V = new r.Mesh(new k(0.026, 0.1, 4), o);
      V.position.set(G * 0.082, 0.65, 0.37), V.rotation.set(-0.3, 0, -G * 0.28), n.add(L, V), _.push(L, V);
    }
    const E = new r.Mesh(new p(0.024, 6, 6), f);
    E.position.set(-0.062, 0.58, 0.47);
    const W = E.clone();
    W.position.x = 0.062;
    for (const G of [-1, 1]) {
      const L = [], V = n.children.length;
      L.push(...q(t, [G * 0.1, 0.38, 0.19], [G * 0.125, 0.21, 0.18], 0.062, 0.037)), L.push(b(i, [G * 0.125, 0.21, 0.18], [G * 0.125, 0.04, 0.235], 0.034, 0.025)), n.add(...q(t, [G * 0.095, 0.38, -0.2], [G * 0.135, 0.22, -0.16], 0.078, 0.042)), n.add(...q(i, [G * 0.135, 0.22, -0.16], [G * 0.135, 0.13, -0.28], 0.036, 0.027)), n.add(b(i, [G * 0.135, 0.13, -0.28], [G * 0.135, 0.03, -0.23], 0.027, 0.025));
      for (const N of [0.255, -0.205]) {
        const e0 = [d(new p(0.036, 10, 8), i, [G * 0.13, 0.024, N], void 0, [0.95, 0.65, 1.45])];
        for (let Q = -1; Q < 2; Q++) e0.push(d(new k(8e-3, 0.028, 4), h, [G * 0.13 + Q * 0.018, 0.016, N + 0.055], [Math.PI / 2, 0, 0]));
        N > 0 ? L.push(...e0) : n.add(...e0);
      }
      a.attach(G < 0 ? "legBL" : "legBR", [G * 0.095, 0.38, -0.2], n.children.slice(V)), a.attach(G < 0 ? "legFL" : "legFR", [G * 0.1, 0.38, 0.19], L, "forelegs"), n.add(...L);
    }
    const B = [[0, 0.41, -0.33], [0, 0.42, -0.45], [0, 0.49, -0.55], [0, 0.6, -0.59]];
    n.add(...q(t, B[0], B[1], 0.036, 0.031), ...q(i, B[1], B[2], 0.031, 0.026), b(i, B[2], B[3], 0.026, 4e-3)), n.add(u, M, m, y, C, z, A, T, E, W), _.push(C, z, T, E, W), a.attach("head", [0, 0.42, 0.22], _), a.attach("jaw", [0, 0.48, 0.44], [A, ...S], "head");
  } else {
    const i = new r.Mesh(new r.DodecahedronGeometry(0.3, 1), t);
    i.scale.set(1.1, 0.85, 1.1), i.position.set(0, 0.28, 0);
    const c = new r.Mesh(new r.OctahedronGeometry(0.14, 0), o);
    c.position.set(0, 0.32, 0.12), n.add(i, c);
  }
  const s = new r.Box3().setFromObject(n).max.y;
  return a.used && n.add(a.bones[0]), k0(n, [], a), { body: n, rig: a, top: s };
}
function pa(e) {
  const t = new r.Group(), o = se(e.isBoss ? 1.55 : 0.85);
  t.add(o);
  const n = e.kind === "brimstone_warden" ? gn() : void 0;
  n && t.add(n);
  const { body: a, rig: s, top: i } = co(e);
  t.add(a), a.scale.setScalar(e.scale);
  const c = i * e.scale, l = e.isBoss ? 1.45 : Math.min(1.05, Math.max(0.55, (Number.isFinite(c) ? c : 1) + 0.18));
  t.userData.overheadY = l;
  const w = /* @__PURE__ */ new Set(["spark_automaton", "arcane_ward", "burning_fist", "evil_eye", "vaelor", "swarm", "bat", "shard_caller", "hollow"]);
  t.userData.gait = w.has(e.kind) ? "hover" : "waddle";
  const h = new r.Mesh(
    new r.PlaneGeometry(0.62, 0.08),
    new r.MeshBasicMaterial({ color: 1118486, side: r.DoubleSide })
  );
  h.position.set(0, l, 0);
  const f = new r.Mesh(
    new r.PlaneGeometry(0.58, 0.055),
    new r.MeshBasicMaterial({ color: _n(e).color, side: r.DoubleSide })
  );
  if (f.position.set(0, 0, 4e-3), h.add(f), e.isBoss) {
    const W = new r.MeshBasicMaterial({ color: 16436245, side: r.DoubleSide }), B = new r.CircleGeometry(0.075, 4);
    for (const G of [-1, 1]) {
      const L = new r.Mesh(B, W);
      L.position.set(G * 0.345, 0, 6e-3), h.add(L);
    }
  }
  t.add(h);
  let u, M, m, y;
  if (e.isBoss) {
    const W = new r.Color(e.accentColor || "#f59e0b");
    M = new r.Mesh(
      new r.IcosahedronGeometry(0.62 * e.scale, 1),
      new r.MeshBasicMaterial({ color: W.clone().lerp(new r.Color(16777215), 0.35), wireframe: !0, transparent: !0, opacity: 0.55, depthWrite: !1 })
    ), M.position.y = 0.55 * e.scale, M.visible = !1, t.add(M), m = new r.Group();
    const B = new r.OctahedronGeometry(0.085, 0), G = new r.MeshBasicMaterial({ color: W });
    for (let V = 0; V < 4; V++) {
      const N = new r.Mesh(B, G), e0 = V % 2 * Math.PI + (V > 1 ? Math.PI / 2 : 0);
      N.position.set(Math.cos(e0) * 0.62 * e.scale, V > 1 ? 0.12 : 0, Math.sin(e0) * 0.62 * e.scale), N.scale.set(0.7, 1.7, 0.7), N.visible = !1, m.add(N);
    }
    m.position.y = 0.72 * e.scale, t.add(m), y = _o(e.kind, W.getHex(), e.scale), t.add(y), u = new r.Mesh(
      new r.RingGeometry(2.15, 2.45, 32),
      new r.MeshBasicMaterial({
        color: 3800852,
        side: r.DoubleSide,
        transparent: !0,
        opacity: 0.7,
        depthWrite: !1
      })
    ), u.rotation.x = -Math.PI / 2, u.position.y = 0.06, u.visible = !1, t.add(u);
    const L = De("boss", new r.Color(e.accentColor || "#facc15"), 0.68, 0.6);
    L.rotation.x = -Math.PI / 2, L.position.y = 0.042, t.add(L);
  }
  let v;
  e.isElite && !e.isBoss && (v = De("elite", new r.Color(e.accentColor || "#facc15"), 0.48, 0.8), v.rotation.x = -Math.PI / 2, v.position.y = 0.05, t.add(v));
  const _ = De("status", 16347926, 0.4, 0.78);
  _.rotation.x = -Math.PI / 2, _.position.y = 0.62, _.visible = !1, t.add(_);
  const S = new r.Sprite(
    new r.SpriteMaterial({ map: hn(), transparent: !0, opacity: 0.88, depthTest: !1, toneMapped: !1 })
  );
  S.position.set(0.22, e.isBoss ? 1.5 : l, 0), S.scale.set(0.38, 0.38, 1), S.visible = e.aiState === "sleeping", t.add(S);
  const C = new r.Sprite(
    new r.SpriteMaterial({ map: wn("alert"), transparent: !0, opacity: 0.95, depthTest: !1, toneMapped: !1 })
  );
  C.position.set(0, (e.isBoss ? 1.5 : l) + 0.56, 0), C.scale.set(0.42, 0.42, 1), C.visible = !1, t.add(C);
  const z = new r.Sprite(
    new r.SpriteMaterial({ transparent: !0, opacity: 0.95, depthTest: !1, toneMapped: !1 })
    // map set on first show
  );
  z.position.set(0, (e.isBoss ? 1.5 : l) + 0.24, 0), z.scale.set(0.36, 0.36, 1), z.visible = !1, z.renderOrder = 12, t.add(z);
  const A = Math.max(Number.isFinite(c) ? c + 0.09 : l - 0.04, l - 0.06), T = new r.Mesh(
    mn(),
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
  const E = De("ally", io, 0.52, 0.95);
  return E.rotation.x = -Math.PI / 2, E.position.y = 0.052, E.visible = !!e.isAlly, t.add(E), r0(t), {
    root: t,
    body: a,
    shadow: o,
    wardenAura: n,
    stageWard: M,
    stageShards: m,
    aspect: y,
    hpBarBg: h,
    hpBarFill: f,
    telegraphRing: u,
    eliteRing: v,
    allyRing: E,
    statusRing: _,
    sleepSprite: S,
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
const Mt = /* @__PURE__ */ new Set(["helm_diver", "hat_watchman", "circlet_rodwright", "artifact_plumb_bob", "artifact_still_head", "artifact_coilspring"]);
function ma(e, t) {
  const o = new r.Group(), n = new r.Color(t), a = e.templateId.startsWith("artifact_") || e.templateId === "amulet_of_yendor", s = a || e.level > 0 || e.category === "key", i = new r.MeshStandardMaterial({
    color: n,
    emissive: n,
    emissiveIntensity: a ? 0.45 : s ? 0.16 : 0.06,
    roughness: e.category === "potion" ? 0.22 : 0.42,
    metalness: e.category === "weapon" || e.category === "gold" || e.category === "key" || e.category === "armor" || Mt.has(e.templateId) ? 0.65 : 0.12
  });
  if (e.templateId === "amulet_of_yendor") {
    const w = new r.Mesh(new r.OctahedronGeometry(0.22, 0), new r.MeshStandardMaterial({
      color: 16436245,
      emissive: 16096779,
      emissiveIntensity: 1,
      metalness: 0.82,
      roughness: 0.15
    }));
    w.position.y = 0.34;
    const h = new r.Mesh(new P(0.26, 0.03, 8, 18), i);
    return h.position.y = 0.34, o.add(w, h), o;
  }
  const c = Fo(e.templateId, e.category, i) ?? Oo(e.templateId, i) ?? Eo(e.templateId, i) ?? Do(e.templateId, i) ?? (a ? zo(e.templateId, i) : null);
  if (c)
    o.add(c);
  else if (e.category === "potion") {
    const w = x("potion_glass", () => new r.MeshStandardMaterial({ color: 12901857, roughness: 0.29, metalness: 0.08 })), h = x("potion_cork", () => new r.MeshStandardMaterial({ color: 9132587, roughness: 0.92 })), f = d(j([[0, 0.034], [0.098, 0.034], [0.129, 0.074], [0.136, 0.146], [0.118, 0.205], [0.082, 0.24], [0.05, 0.258]], 16, Math.PI), i), u = d(j([[0.05, 0.258], [0.044, 0.302], [0.054, 0.309], [0.054, 0.327], [0.032, 0.33]], 16, Math.PI), w), M = d(new I(0.036, 0.031, 0.056, 6), h, [0, 0.349, 0]);
    o.add(f, u, M);
  } else if (e.category === "scroll") {
    const w = x("scroll_parchment", () => new r.MeshStandardMaterial({ color: 15390904, roughness: 0.9 })), h = x("item_leather", () => new r.MeshStandardMaterial({ color: 4861467, roughness: 0.9 })), f = new r.Mesh(new I(0.062, 0.062, 0.3, 10), w);
    f.rotation.z = Math.PI / 2, f.position.y = 0.12;
    const u = new r.Mesh(new I(0.025, 0.025, 0.36, 6), h);
    u.rotation.z = Math.PI / 2, u.position.y = 0.12;
    const M = new r.Mesh(new I(0.069, 0.069, 0.05, 10), i);
    M.rotation.z = Math.PI / 2, M.position.y = 0.12;
    const m = new r.Mesh(new I(0.032, 0.034, 0.016, 8), i);
    m.rotation.x = Math.PI / 2, m.position.set(0, 0.135, 0.066), o.add(f, u, M, m);
  } else if (e.category === "ring") {
    const w = x("ring_band", () => new r.MeshStandardMaterial({ color: 13938487, roughness: 0.28, metalness: 0.85 })), h = new r.Mesh(new P(0.1, 0.024, 8, 16), w);
    h.rotation.x = Math.PI / 3, h.position.y = 0.15;
    const f = new r.Mesh(new I(0.048, 0.038, 0.032, 6), w);
    f.position.set(0, 0.21, 0.045);
    const u = new r.Mesh(new r.OctahedronGeometry(0.052, 0), i);
    u.position.set(0, 0.235, 0.05), o.add(h, f, u);
  } else if (e.category === "gold")
    for (const [w, h, f, u] of [
      [-0.05, 0.04, 0.03, 0.085],
      [0.06, 0.04, -0.04, 0.082],
      [0.01, 0.075, 0, 0.078],
      [-0.02, 0.11, -0.01, 0.072],
      [0.08, 0.04, 0.06, 0.07]
    ]) {
      const M = new r.Mesh(new I(u, u, 0.032, 10), i);
      M.position.set(w, h, f), o.add(M);
    }
  else if (e.category === "key") {
    const w = new r.Mesh(new P(0.082, 0.024, 6, 12), i);
    w.position.set(-0.09, 0.17, 0);
    const h = new r.Mesh(new I(0.032, 0.032, 0.035, 6), i);
    h.rotation.z = Math.PI / 2, h.position.set(-0.01, 0.17, 0);
    const f = new r.Mesh(new I(0.018, 0.018, 0.24, 6), i);
    f.rotation.z = Math.PI / 2, f.position.set(0.07, 0.17, 0);
    const u = new r.Mesh(new g(0.028, 0.062, 0.024), i);
    u.position.set(0.14, 0.132, 0);
    const M = new r.Mesh(new g(0.028, 0.044, 0.024), i);
    M.position.set(0.09, 0.14, 0), o.add(w, h, f, u, M);
  } else if (e.category === "weapon") {
    const w = Ee({
      templateId: e.templateId,
      level: e.level,
      isArtifact: a,
      tintHex: n.getHex(),
      scale: 0.72
    });
    w.rotation.z = 0.58, w.position.y = 0.16, o.add(w);
  } else if (e.category === "armor")
    o.add(Ro(e.tier ?? 1, i));
  else if (e.category === "fuel") {
    const w = x("fuel_clay", () => new r.MeshStandardMaterial({ color: 8145450, roughness: 0.85 })), h = x("fuel_oil", () => new r.MeshStandardMaterial({ color: 16096779, emissive: 11817737, emissiveIntensity: 0.6, roughness: 0.4 })), f = new r.Mesh(new p(0.11, 10, 8), w);
    f.scale.set(1, 0.9, 1), f.position.y = 0.1;
    const u = new r.Mesh(new I(0.035, 0.05, 0.08, 8), w);
    u.position.y = 0.21;
    const M = new r.Mesh(new I(0.03, 0.03, 0.02, 8), h);
    M.position.y = 0.255, o.add(f, u, M);
  } else if (e.category === "food") {
    const w = x("food_twine", () => new r.MeshStandardMaterial({ color: 14075809, roughness: 0.92 })), h = new r.Mesh(new p(0.125, 8, 6), i);
    h.scale.set(1.28, 0.68, 0.88), h.position.y = 0.1;
    const f = new r.Mesh(new P(0.095, 0.014, 5, 10), w);
    f.rotation.y = Math.PI / 2, f.position.y = 0.1, o.add(h, f);
  } else if (e.category === "wand") {
    const w = x("item_leather", () => new r.MeshStandardMaterial({ color: 4861467, roughness: 0.9 })), h = new r.Mesh(new I(0.018, 0.028, 0.34, 6), w);
    h.rotation.z = 0.65, h.position.y = 0.17;
    const f = new r.Mesh(new P(0.026, 8e-3, 5, 8), x("item_bronze", () => new r.MeshStandardMaterial({ color: 11830844, roughness: 0.38, metalness: 0.72 })));
    f.position.set(-0.08, 0.24, 0), f.rotation.z = 0.65;
    const u = new r.Mesh(new r.OctahedronGeometry(0.054, 0), i);
    u.position.set(-0.11, 0.27, 0), o.add(h, f, u);
  } else {
    const w = new r.Mesh(new r.DodecahedronGeometry(0.13, 0), i);
    w.scale.set(1.1, 0.75, 0.9), w.position.y = 0.12, o.add(w);
  }
  const l = a ? 16436245 : e.level > 0 ? 16096779 : e.category === "key" ? 16638023 : null;
  if (l !== null) {
    const w = new r.Mesh(
      new r.RingGeometry(0.18, 0.215, 20),
      new r.MeshBasicMaterial({
        color: l,
        side: r.DoubleSide,
        transparent: !0,
        opacity: a ? 0.62 : 0.32,
        depthWrite: !1
      })
    );
    w.rotation.x = -Math.PI / 2, w.position.y = 0.025, w.userData.isAura = !0, o.add(w);
  }
  if (a) {
    const w = new r.Mesh(
      new I(0.05, 0.14, 1.65, 8, 1, !0),
      new r.MeshBasicMaterial({
        color: Pt(e.templateId)?.color ?? 16707722,
        transparent: !0,
        opacity: Pt(e.templateId) ? 0.14 : 0.22,
        side: r.DoubleSide,
        depthWrite: !1
      })
    );
    w.position.y = 0.85, w.userData.isAura = !0, o.add(w);
  }
  return o;
}
let Le = null;
function lo() {
  if (Le) return Le;
  const e = document.createElement("canvas");
  e.width = 64, e.height = 64;
  const t = e.getContext("2d"), o = t.createRadialGradient(32, 32, 4, 32, 32, 30);
  return o.addColorStop(0, "rgba(132, 238, 72, 0.72)"), o.addColorStop(0.45, "rgba(74, 200, 62, 0.42)"), o.addColorStop(0.78, "rgba(34, 130, 48, 0.14)"), o.addColorStop(1, "rgba(20, 80, 30, 0)"), t.fillStyle = o, t.fillRect(0, 0, 64, 64), Le = new r.CanvasTexture(e), Le.needsUpdate = !0, Le;
}
function ga(e = 0, t = 3, o = !1) {
  const n = new r.Group(), a = lo();
  for (let s = 0; s < 3; s++) {
    const i = e * 1.37 + s * 2.1, c = Math.sin(i) * 0.34, l = Math.cos(i * 1.3) * 0.34, w = 0.32 + s * 0.14 + Math.sin(i * 0.7) * 0.06, h = 1.05 + s % 2 * 0.28 + Math.abs(Math.cos(i)) * 0.18, f = new r.SpriteMaterial({
      map: a,
      color: o ? 16743034 : 16777215,
      transparent: !0,
      opacity: Math.min(0.62, 0.12 + t * 0.075),
      depthWrite: !1
    }), u = new r.Sprite(f);
    u.position.set(c, w, l), u.scale.set(h, h, 1), u.userData.puffBaseY = w, u.userData.puffBaseScale = h, u.userData.puffPhase = e + s * 1.9, n.add(u);
  }
  return n.userData.poisonSwirl = e, n;
}
function ya(e = 0, t = 3) {
  const o = new r.Group(), n = lo();
  for (let a = 0; a < 3; a++) {
    const s = e * 1.61 + a * 2.1, i = Math.sin(s) * 0.32, c = Math.cos(s * 1.2) * 0.32, l = 0.42 + a * 0.18 + Math.sin(s * 0.8) * 0.06, w = 1.15 + a % 2 * 0.25 + Math.abs(Math.cos(s)) * 0.15, h = new r.SpriteMaterial({
      map: n,
      color: 14870768,
      transparent: !0,
      opacity: Math.min(0.58, 0.2 + t * 0.12),
      depthWrite: !1
    }), f = new r.Sprite(h);
    f.position.set(i, l, c), f.scale.set(w, w, 1), f.userData.puffBaseY = l, f.userData.puffBaseScale = w, f.userData.puffPhase = e + a * 1.7, o.add(f);
  }
  return o.userData.poisonSwirl = e, o;
}
const Ft = /* @__PURE__ */ new Map();
let $e = null;
function va(e = 0, t = !1) {
  if (!$e) {
    const s = new r.BoxGeometry(1, 0.05, 1), i = [];
    for (let l = 0; l < 4; l++) {
      let w = 0, h = 0;
      const f = l * 1.57 + 0.4;
      for (let u = 1; u <= 3; u++) {
        const M = f + (u % 2 ? 0.35 : -0.35), m = w + Math.cos(M) * 0.16, y = h + Math.sin(M) * 0.16, v = -Math.sin(M) * 0.012, _ = Math.cos(M) * 0.012;
        i.push(w - v, 0, h - _, m + v, 0, y + _, w + v, 0, h + _, w - v, 0, h - _, m - v, 0, y - _, m + v, 0, y + _), w = m, h = y;
      }
    }
    const c = new r.BufferGeometry();
    c.setAttribute("position", new r.Float32BufferAttribute(i, 3)), c.computeVertexNormals(), s.userData.shared = c.userData.shared = !0, $e = { slab: s, cracks: c };
  }
  const o = (s, i) => {
    let c = Ft.get(s);
    return c || (c = i(), c.userData.shared = !0, Ft.set(s, c)), c;
  }, n = new r.Group(), a = new r.Mesh($e.slab, o("slab", () => new r.MeshStandardMaterial({
    color: 9421800,
    emissive: 1787232,
    emissiveIntensity: 0.4,
    roughness: 0.18,
    metalness: 0.05,
    transparent: !0,
    opacity: 0.78
  })));
  if (a.position.y = -0.02, a.receiveShadow = !0, n.add(a), t) {
    const s = new r.Mesh($e.cracks, o("cracks", () => new r.MeshBasicMaterial({ color: 16317951, transparent: !0, opacity: 0.85, side: r.DoubleSide, depthWrite: !1 })));
    s.position.y = 0.012, s.rotation.y = e % 7 * 0.9, n.add(s);
  }
  return n;
}
function Ia(e = 0, t = 10) {
  const o = new r.Group(), n = new r.MeshStandardMaterial({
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
  const i = new r.Mesh(s, n);
  i.position.y = 0.024, o.add(i);
  for (let c = 0; c < 2; c++) {
    const l = e * 2.3 + c * 2.5, w = 0.14 + c * 0.04, h = new r.CircleGeometry(w, 9);
    h.rotateX(-Math.PI / 2);
    const f = new r.Mesh(h, n);
    f.position.set(Math.cos(l) * 0.24, 0.025 + c * 1e-3, Math.sin(l) * 0.24), o.add(f);
  }
  return o;
}
function Pa(e = 0, t = 8) {
  const o = new r.Group(), n = new r.Mesh(
    new r.CylinderGeometry(0.035, 0.045, 0.34, 6),
    new r.MeshStandardMaterial({ color: 6044193, roughness: 0.9 })
  );
  n.rotation.z = 0.65, n.rotation.y = e * 1.1, n.position.y = 0.07, o.add(n);
  const a = new r.Mesh(
    new r.SphereGeometry(0.09, 8, 6),
    new r.MeshBasicMaterial({ color: t <= 2 ? 16347926 : 16707722 })
  );
  return a.position.set(0.08, 0.14, 0), o.add(a), o;
}
function _a(e = !1) {
  const t = new r.Group(), o = (a, s, i) => {
    const c = new r.Mesh(a, s);
    return c.position.y = i, t.add(c), c;
  }, n = e ? 0.1 : 0.22;
  return o(new r.CylinderGeometry(0.13, 0.1, 0.03, 18), new r.MeshStandardMaterial({ color: 9080726, roughness: 0.45, metalness: 0.7 }), 0.02), o(new r.CylinderGeometry(0.055, 0.068, n, 14), new r.MeshStandardMaterial({ color: 15984324, roughness: 0.6, emissive: 7031324, emissiveIntensity: 0.35 }), 0.03 + n / 2), o(new r.ConeGeometry(0.026, 0.1, 10), new r.MeshBasicMaterial({ color: 16767370 }), n + 0.1), t;
}
function xa(e) {
  const t = new r.Group(), o = new r.MeshBasicMaterial({ color: 12104959, transparent: !0, opacity: 0.75, depthWrite: !1, side: r.DoubleSide, fog: !1 }), n = (a, s = 0, i = 0, c = 0) => {
    const l = new r.Mesh(a, o);
    l.rotation.set(-Math.PI / 2, 0, c), l.position.set(s, 0, i), t.add(l);
  };
  if (n(new r.RingGeometry(0.36, 0.385, 40)), e === "way") for (let a = 0; a < 4; a++) n(new r.CircleGeometry(0.1, 3), Math.cos(a * Math.PI / 2) * 0.2, Math.sin(a * Math.PI / 2) * 0.2, -a * Math.PI / 2);
  else e === "cache" ? n(new r.RingGeometry(0.16, 0.2, 4), 0, 0, Math.PI / 4) : n(new r.RingGeometry(0.17, 0.24, 24, 1, 0.5, Math.PI * 1.25));
  return t;
}
let $0 = null;
function Sa() {
  if ($0) return $0;
  const e = 128, t = new Uint8Array(e * e * 4);
  for (let o = 0; o < e; o++) for (let n = 0; n < e; n++) {
    const a = (n / e - 0.5) * 2, s = o / e, i = Math.hypot(a / 0.2, (s - 0.83) / 0.1), c = s < 0.72 ? 0.2 + 0.16 * Math.sin(Math.min(1, s / 0.72) * Math.PI * 0.85) : 0.1, l = Math.max(Math.abs(a) / c, s > 0.72 ? 1 + (s - 0.72) * 14 : 0), w = Math.min(i, l), h = Math.max(0, Math.min(1, (1.35 - w) / 0.6)) * Math.min(1, s / 0.22);
    t.set([7, 6, 13, Math.round(255 * h)], (o * e + n) * 4);
  }
  return $0 = new r.DataTexture(t, e, e, r.RGBAFormat), $0.colorSpace = r.SRGBColorSpace, $0.magFilter = $0.minFilter = r.LinearFilter, $0.userData.shared = !0, $0.needsUpdate = !0, $0;
}
const Ht = {
  sewers: { riser: 4937310, tread: 7108480, worn: 8884890, frame: 4147793, trim: 5079642, trimMetal: 0, rough: 0.8 },
  prison: { riser: 5133920, tread: 7173762, worn: 9147552, frame: 3949388, trim: 5923440, trimMetal: 0.55, rough: 0.86 },
  caves: { riser: 5064278, tread: 6972022, worn: 8748178, frame: 4011845, trim: 8150960, trimMetal: 0.1, rough: 0.9 },
  metropolis: { riser: 8022613, tread: 10259056, worn: 12035466, frame: 6115650, trim: 13214282, trimMetal: 0.6, rough: 0.7 },
  halls: { riser: 4862006, tread: 6768205, worn: 8413290, frame: 3810602, trim: 14208440, trimMetal: 0, rough: 0.88 }
};
function ba(e) {
  e.traverse((t) => {
    const o = t.material;
    if (!o || !o.emissive || o.emissiveIntensity <= 0 || o.emissive.getHex() === 0) return;
    const n = o.clone();
    n.userData.shared = !1, n.emissive = new r.Color(14427686), n.color = new r.Color(8330525), o.userData.shared || o.dispose(), t.material = n;
  });
}
const ho = { inner: 0.44, steps: 6, run: 0.88 / 6, drop: 0.075, pit: -0.72 };
function Ta(e) {
  const { inner: t, run: o, drop: n, steps: a } = ho;
  return e >= t ? 0 : -(Math.min(a - 1, Math.max(0, Math.floor((t - e) / o))) + 1) * n;
}
function ka(e, t = "sewers") {
  return so(`stairs:${t}:${e}`, () => Gn(e, t));
}
function Gn(e, t) {
  const o = Ht[t] ?? Ht.sewers, n = new r.Group(), a = `stairs:${t}`, s = (B, G, L, V = 0) => x(`${a}:${B}`, () => new r.MeshStandardMaterial({ color: G, roughness: L, metalness: V })), i = s("riser", o.riser, o.rough), c = s("tread", o.tread, o.rough - 0.04), l = s("worn", o.worn, o.rough - 0.16), w = s("frame", o.frame, o.rough + 0.04), h = s("trim", o.trim, 0.5, o.trimMetal), f = x(`stairs:glow:${e}`, () => new r.MeshStandardMaterial({
    color: e ? 3718648 : 16498468,
    emissive: e ? 165063 : 11817737,
    emissiveIntensity: 0.65,
    roughness: 0.4
  })), u = (B, G, L, V, N, e0 = !1) => {
    const Q = new r.Mesh(B, G);
    return Q.position.set(L, V, N), Q.castShadow = e0, Q.receiveShadow = !0, n.add(Q), Q;
  };
  if (e) {
    const { inner: B, run: G, drop: L, steps: V, pit: N } = ho, e0 = 0.5, Q = e0 - B, y0 = B * 2;
    for (const a0 of [-1, 1]) u(new g(Q, -N, 1), w, a0 * (e0 - Q / 2), N / 2, 0);
    for (const a0 of [-1, 1]) u(new g(y0, -N, Q), w, 0, N / 2, a0 * (e0 - Q / 2));
    for (let a0 = 0; a0 < V; a0++) {
      const w0 = -(a0 + 1) * L, Y0 = B - G * (a0 + 0.5);
      u(new g(y0, w0 - N, G), i, 0, (w0 + N) / 2, Y0), u(new g(y0 * 0.56, 0.02, G + 6e-3), l, 0, w0 - 8e-3, Y0 + 3e-3);
      for (const Ze of [-1, 1]) u(new g(y0 * 0.22, 0.024, G + 6e-3), c, Ze * y0 * 0.39, w0 - 0.01, Y0 + 3e-3);
      const be = u(new I(0.012, 0.012, y0 * 0.98, 8), c, 0, w0 - 0.012, Y0 + G / 2);
      be.rotation.z = Math.PI / 2;
    }
    const Me = -V * L, N0 = u(new g(y0 - 0.04, Me - N, 0.01), x("stairs:shaft", () => new r.MeshBasicMaterial({ color: 197638 })), 0, (Me + N) / 2, -B + 6e-3);
    N0.receiveShadow = !1;
    for (const a0 of [-1, 1]) u(new g(Q + 0.01, 0.012, 1), h, a0 * (e0 - Q / 2), 6e-3, 0);
    for (const a0 of [-1, 1]) u(new g(y0, 0.012, Q + 0.01), h, 0, 6e-3, a0 * (e0 - Q / 2));
    if (u(new g(y0 - 0.06, 0.03, 0.012), f, 0, -0.05, -B + 8e-3), t === "sewers" || t === "caves") {
      const a0 = s("moss", t === "sewers" ? 4156230 : 5982835, 0.95);
      for (const w0 of [-1, 1])
        u(new p(0.05, 10, 6), a0, w0 * (B - 0.03), -2 * L + 8e-3, B - G * 1.5).scale.set(1.2, 0.4, 1.4);
    } else if (t === "halls") {
      const a0 = s("runner", 8330525, 0.95);
      for (let w0 = 0; w0 < V; w0++) u(new g(y0 * 0.4, 6e-3, G - 0.012), a0, 0, -(w0 + 1) * L + 5e-3, B - G * (w0 + 0.5));
    } else if (t === "prison")
      for (const a0 of [-1, 1]) u(new I(0.018, 0.022, 0.1, 6), h, a0 * (e0 - Q / 2), 0.05, -0.47, !0);
    return k0(n), n;
  }
  const M = 5, m = 0.13, y = 0.62, v = (B) => e ? 0.24 - B * 0.045 : 0.07 + B * 0.065, _ = (B) => e ? 0.2 - B * m : 0.3 - B * m;
  for (let B = 0; B < M; B++) {
    const G = v(B), L = _(B), V = Math.sin(B * 2.7 + (e ? 1 : 0)) * 6e-3;
    u(new g(y, Math.max(0.02, G - 0.025), m), i, 0, (G - 0.025) / 2, L), u(new g(y * 0.56, 0.024, m + 0.012), l, V, G - 0.014, L + 6e-3);
    for (const e0 of [-1, 1]) u(new g(y * 0.22, 0.03, m + 0.012), c, e0 * y * 0.39, G - 0.011, L + 6e-3);
    const N = u(new I(0.014, 0.014, y * 0.98, 8), c, 0, G - 0.016, L + m / 2 + 8e-3);
    N.rotation.z = Math.PI / 2;
  }
  const S = _(0), C = _(M - 1), z = v(0), A = v(M - 1), T = Math.hypot(S - C, z - A) + m, E = Math.atan2(A - z, S - C);
  for (const B of [-1, 1]) {
    const G = B * (y / 2 + 0.05), L = u(new g(0.09, 0.12, T), w, G, (z + A) / 2 + 0.02, (S + C) / 2, !0);
    L.rotation.x = E;
    const V = u(new g(0.1, 0.02, T), c, G, (z + A) / 2 + 0.085, (S + C) / 2);
    V.rotation.x = E;
    const N = Math.min(z, A);
    u(new g(0.1, N + 0.04, 0.1), w, G, (N + 0.04) / 2, e ? C - 0.04 : S + 0.04);
  }
  const W = v(M - 1) + 0.065;
  u(new g(y + 0.2, W, 0.2), i, 0, W / 2, -0.36, !0), u(new g(y + 0.22, 0.02, 0.21), h, 0, W + 8e-3, -0.36);
  for (const B of [-1, 1])
    u(new g(0.12, 0.62, 0.14), w, B * 0.4, W + 0.31, -0.4, !0), u(new g(0.15, 0.04, 0.16), h, B * 0.4, W + 0.62, -0.4);
  if (u(new g(0.94, 0.12, 0.17), w, 0, W + 0.69, -0.4, !0), u(new g(0.5, 0.035, 0.05), f, 0, W + 0.69, -0.31), t === "sewers" || t === "caves") {
    const B = s("moss", t === "sewers" ? 4156230 : 5982835, 0.95);
    for (const G of [-1, 1])
      u(new p(0.06, 10, 6), B, G * (y / 2 + 0.07), 0.02, e ? 0.3 : 0.36).scale.set(1.4, 0.45, 1.1);
  } else if (t === "halls") {
    const B = u(new g(y * 0.4, 6e-3, T), s("runner", 8330525, 0.95), 0, (z + A) / 2 + 6e-3, (S + C) / 2);
    B.rotation.x = E;
  } else if (t === "prison")
    for (const B of [-1, 1]) u(new I(0.018, 0.022, 0.3, 6), h, B * (y / 2 + 0.05), 0.33, e ? 0.4 : 0.33, !0);
  return k0(n), n;
}
function Ga(e, t = !1) {
  const o = new r.Group();
  o.add(se(1));
  const n = e && t, { root: a, lid: s } = Qt({ mouth: n });
  return s.rotation.x = n ? Kt : e ? Ue : 0, o.add(a), o.userData.chestLid = s, r0(o);
}
const An = { color: 2282478, emissive: 561586 };
function Aa() {
  const e = new r.Group();
  e.add(se(1));
  const t = n0("prop_cast_iron", "metal", 2764600, { metalness: 0.62, roughness: 0.56 }), o = n0("prop_rim_iron", "metal", 4674921, { metalness: 0.72, roughness: 0.42 }), n = new r.MeshStandardMaterial({
    ...An,
    emissiveIntensity: 0.78,
    roughness: 0.18
  }), a = new r.Mesh(new p(0.32, 12, 10), t);
  a.scale.set(1, 0.82, 1), a.position.y = 0.27, a.castShadow = !0;
  const s = new r.Mesh(new I(0.27, 0.24, 0.12, 12), t);
  s.position.y = 0.45;
  const i = new r.Mesh(new P(0.275, 0.032, 7, 14), o);
  i.rotation.x = Math.PI / 2, i.position.y = 0.5;
  for (let f = 0; f < 3; f++) {
    const u = f / 3 * Math.PI * 2, M = new r.Mesh(new I(0.045, 0.03, 0.12, 6), t);
    M.position.set(Math.cos(u) * 0.2, 0.06, Math.sin(u) * 0.2), e.add(M);
  }
  for (const f of [-1, 1]) {
    const u = new r.Mesh(new P(0.065, 0.016, 6, 10), o);
    u.position.set(f * 0.33, 0.34, 0), u.rotation.y = Math.PI / 2, e.add(u);
  }
  const c = new r.Mesh(new r.CircleGeometry(0.245, 12), n);
  c.rotation.x = -Math.PI / 2, c.position.y = 0.485;
  const l = new r.Mesh(new p(0.045, 6, 6), n);
  l.position.set(0.08, 0.5, 0.04);
  const w = new r.Mesh(new p(0.03, 6, 6), n);
  w.position.set(-0.09, 0.495, -0.05);
  const h = new r.Group();
  return h.name = "potLiquid", h.add(c, l, w), e.add(a, s, i, h), r0(e);
}
function Ca() {
  const e = new r.Group(), t = x("prop_wood_mid", () => new r.MeshStandardMaterial({ color: 8145444, roughness: 0.88 })), o = x("prop_wood_dark", () => new r.MeshStandardMaterial({ color: 5123349, roughness: 0.92 })), n = x("prop_rim_iron", () => new r.MeshStandardMaterial({ color: 4674921, metalness: 0.68, roughness: 0.4 }));
  for (const s of [-0.36, 0.36]) {
    const i = new r.Mesh(new g(0.11, 0.92, 0.11), o);
    i.position.set(s, 0.46, -0.04), e.add(i);
  }
  for (let s = 0; s < 3; s++) {
    const i = new r.Mesh(new g(0.92, 0.19, 0.1), s % 2 === 0 ? t : o);
    i.position.set(0, 0.18 + s * 0.27, 0.04 + (s - 1) * 0.02), i.rotation.z = (s - 1) * 0.07, i.castShadow = !0, e.add(i);
  }
  const a = new r.Mesh(new g(0.12, 0.94, 0.12), o);
  a.rotation.z = 0.54, a.position.set(0, 0.47, 0.09);
  for (const [s, i] of [[-0.24, 0.22], [0, 0.47], [0.24, 0.72]]) {
    const c = new r.Mesh(new I(0.028, 0.028, 0.05, 6), n);
    c.rotation.x = Math.PI / 2, c.position.set(s, i, 0.14), e.add(c);
  }
  return e.add(a), r0(e);
}
function Ba() {
  const e = new r.Group(), t = n0("prop_wood_oak", "wood", 6044193, { roughness: 0.85 }), o = n0("prop_wood_trim_dark", "wood", 4335124, { roughness: 0.9 }), n = new r.Mesh(new g(0.84, 1.08, 0.08), o);
  n.position.set(0, 0.54, -0.16);
  const a = new r.Mesh(new g(0.92, 0.09, 0.44), o);
  a.position.set(0, 1.08, 0);
  const s = new r.Mesh(new g(0.9, 0.1, 0.42), o);
  s.position.set(0, 0.05, 0), e.add(n, a, s);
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
    for (let w = 0; w < 6; w++) {
      const h = 0.2 + (w * 7 + c * 3) % 4 * 0.022, f = 0.095 + (w + c) % 2 * 0.018, u = new r.Mesh(
        new g(f, h, 0.22),
        x(`book_${(w + c * 2) % i.length}`, () => new r.MeshStandardMaterial({
          color: i[(w + c * 2) % i.length],
          roughness: 0.76
        }))
      );
      u.position.set(-0.29 + w * 0.118, l + h * 0.5, 0.04), w === 5 && c === 1 && (u.rotation.z = -0.18), e.add(u);
    }
  }
  return r0(e);
}
function Ra() {
  const e = new r.Group(), t = n0("prop_iron_bars", "metal", 5397870, { metalness: 0.8, roughness: 0.38 });
  for (let s = -1; s <= 1; s++) {
    const i = new r.Mesh(new I(0.036, 0.038, 1.16, 8), t);
    i.position.set(s * 0.26, 0.58, 0);
    const c = new r.Mesh(new g(0.09, 0.07, 0.09), t);
    c.position.set(s * 0.26, 0.52, 0), e.add(i, c);
  }
  const o = new r.Mesh(new g(0.9, 0.08, 0.1), t);
  o.position.y = 1.04;
  const n = o.clone();
  n.position.y = 0.52;
  const a = o.clone();
  return a.position.y = 0.06, e.add(o, n, a), r0(e);
}
function za(e = !1) {
  const t = new r.Group(), o = x("prop_stone_dark", () => new r.MeshStandardMaterial({ color: 4674921, roughness: 0.88 })), n = new r.MeshStandardMaterial({
    color: e ? 12119295 : 3718648,
    emissive: e ? 5622015 : 165063,
    emissiveIntensity: e ? 2.1 : 0.88,
    roughness: 0.16,
    metalness: 0.22
  }), a = new r.Mesh(new r.DodecahedronGeometry(0.24, 0), o);
  a.scale.set(1.2, 0.45, 1.1), a.position.y = 0.08;
  const s = new r.Mesh(new r.OctahedronGeometry(0.22, 0), n);
  s.scale.set(0.7, 1.85, 0.7), s.position.set(0, 0.42, 0);
  const i = new r.Mesh(new r.OctahedronGeometry(0.15, 0), n);
  i.scale.set(0.68, 1.4, 0.68), i.position.set(-0.17, 0.26, 0.09), i.rotation.z = 0.36;
  const c = i.clone();
  return c.position.set(0.17, 0.24, -0.08), c.rotation.z = -0.34, t.add(a, s, i, c), r0(t);
}
function La() {
  const e = new r.Group();
  e.add(se(1.15));
  const t = n0("prop_statue_stone", "stone", 9082275, { roughness: 0.86 }), o = n0("prop_stone_dark_warm", "stone", 5594989, { roughness: 0.92 }), n = new r.Mesh(new g(0.7, 0.12, 0.7), o);
  n.position.y = 0.06;
  const a = new r.Mesh(new g(0.56, 0.18, 0.56), t);
  a.position.y = 0.21;
  const s = new r.Mesh(new g(0.62, 0.06, 0.62), o);
  s.position.y = 0.33;
  const i = new r.Mesh(new I(0.15, 0.24, 0.48, 8), t);
  i.position.y = 0.6, i.castShadow = !0;
  const c = new r.Mesh(new g(0.4, 0.12, 0.22), t);
  c.position.y = 0.83;
  const l = new r.Mesh(new k(0.15, 0.24, 7), t);
  l.position.set(0, 1, -0.01);
  const w = new r.Mesh(new p(0.085, 8, 6), o);
  w.position.set(0, 0.96, 0.04);
  const h = new r.Mesh(new g(0.065, 0.46, 0.03), o);
  h.position.set(0, 0.58, 0.18);
  const f = new r.Mesh(new g(0.22, 0.04, 0.045), o);
  f.position.set(0, 0.81, 0.18);
  const u = new r.Mesh(new r.OctahedronGeometry(0.035, 0), t);
  return u.position.set(0, 0.89, 0.18), e.add(n, a, s, i, c, l, w, h, f, u), r0(e);
}
function Da(e) {
  const t = new r.Group(), o = new r.Mesh(
    new I(0.28, 0.34, 0.28, 8),
    new r.MeshStandardMaterial({ color: 3359061, metalness: 0.6, roughness: 0.4 })
  );
  o.position.y = 0.14;
  const n = new r.Mesh(
    new r.OctahedronGeometry(0.28, 0),
    new r.MeshStandardMaterial({
      color: e ? 16436245 : 4674921,
      emissive: e ? 16096779 : 988970,
      emissiveIntensity: e ? 1.5 : 0.15,
      metalness: 0.4,
      roughness: 0.2
    })
  );
  if (n.scale.set(0.85, 1.5, 0.85), n.position.y = 0.68, t.add(o, n), e) {
    const a = new r.Mesh(
      new P(0.36, 0.03, 6, 16),
      new r.MeshBasicMaterial({ color: 16638023 })
    );
    a.rotation.x = Math.PI / 2, a.position.y = 0.68, t.add(a);
  }
  return r0(t);
}
function Ea(e = 16707722) {
  const t = new r.RingGeometry(0.24, 0.56, 14, 1, -Math.PI * 0.45, Math.PI * 0.9), o = new r.MeshBasicMaterial({
    color: e,
    side: r.DoubleSide,
    transparent: !0,
    opacity: 0.9,
    depthWrite: !1
  }), n = new r.Mesh(t, o);
  return n.rotation.x = -Math.PI / 2, n;
}
function Oa(e, t) {
  if (e === "spring") return Cn(t);
  const o = new r.Group();
  o.add(se(1.15));
  const n = x("prop_shrine_stone", () => new r.MeshStandardMaterial({ color: 6449267, roughness: 0.86 })), a = x("prop_shrine_dark", () => new r.MeshStandardMaterial({ color: 3488066, roughness: 0.9 })), s = new r.Mesh(new I(0.42, 0.46, 0.09, 8), a);
  s.position.y = 0.045;
  const i = new r.Mesh(new I(0.34, 0.38, 0.08, 8), n);
  i.position.y = 0.13;
  const c = new r.Mesh(new g(0.44, 0.34, 0.36), n);
  c.position.y = 0.34, c.castShadow = !0;
  for (const f of [-0.21, 0.21])
    for (const u of [-0.17, 0.17]) {
      const M = new r.Mesh(new I(0.036, 0.042, 0.36, 6), a);
      M.position.set(f, 0.34, u), o.add(M);
    }
  const l = new r.Mesh(new g(0.56, 0.07, 0.48), a);
  l.position.y = 0.54;
  const w = new r.Mesh(new g(0.48, 0.04, 0.4), n);
  w.position.y = 0.59, o.add(s, i, c, l, w);
  const h = e === "blood" ? 15680580 : e === "greed" ? 16436245 : 11032055;
  if (!t) {
    const f = new r.Mesh(
      new r.OctahedronGeometry(0.145, 0),
      new r.MeshStandardMaterial({
        color: h,
        emissive: h,
        emissiveIntensity: 1.05,
        roughness: 0.2,
        metalness: 0.3
      })
    );
    f.position.y = 0.84, f.userData.bob = 1;
    const u = new r.Mesh(
      new r.RingGeometry(0.39, 0.44, 20),
      new r.MeshBasicMaterial({ color: h, side: r.DoubleSide, transparent: !0, opacity: 0.42, depthWrite: !1 })
    );
    u.rotation.x = -Math.PI / 2, u.position.y = 0.03, o.add(f, u);
  }
  return r0(o);
}
function Cn(e) {
  const t = new r.Group();
  t.add(se(1.1));
  const o = x("spring_stone", () => new r.MeshStandardMaterial({ color: 7041664, roughness: 0.85 })), n = x("spring_dark", () => new r.MeshStandardMaterial({ color: 4146256, roughness: 0.92 })), a = new r.Mesh(new I(0.44, 0.48, 0.1, 14), n);
  a.position.y = 0.05;
  const s = new r.Mesh(new P(0.36, 0.07, 8, 20), o);
  s.rotation.x = Math.PI / 2, s.position.y = 0.26;
  const i = new r.Mesh(new I(0.36, 0.3, 0.2, 14), o);
  i.position.y = 0.17, i.castShadow = !0;
  const c = new r.Mesh(new g(0.12, 0.42, 0.1), n);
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
    const w = new r.Mesh(
      new r.RingGeometry(0.44, 0.5, 24),
      new r.MeshBasicMaterial({ color: 8246268, side: r.DoubleSide, transparent: !0, opacity: 0.35, depthWrite: !1 })
    );
    w.rotation.x = -Math.PI / 2, w.position.y = 0.03, t.add(w);
  }
  return r0(t);
}
function Wa(e, t, o) {
  const n = new r.Group(), a = x("sconce_iron", () => new r.MeshStandardMaterial({ color: 3093047, metalness: 0.7, roughness: 0.45 })), s = new r.Mesh(new g(0.16, 0.26, 0.04), a);
  s.position.set(0, 0.95, 0);
  const i = new r.Mesh(new I(0.018, 0.018, 0.2, 6), a);
  i.rotation.x = Math.PI / 2, i.position.set(0, 0.92, 0.1);
  const c = new r.Mesh(new I(0.09, 0.05, 0.08, 10), a);
  if (c.position.set(0, 0.97, 0.2), n.add(s, i, c), e) {
    const w = new r.Mesh(
      new k(0.06, 0.2, 8),
      new r.MeshBasicMaterial({ color: 16757575, transparent: !0, opacity: 0.92, depthWrite: !1 })
    );
    w.position.set(0, 1.1, 0.2), w.userData.flicker = 1;
    const h = new r.Mesh(new p(0.045, 8, 6), new r.MeshBasicMaterial({ color: 16773560 }));
    h.position.set(0, 1.04, 0.2), n.add(w, h);
  } else {
    const w = x("sconce_char", () => new r.MeshStandardMaterial({ color: 1841431, roughness: 1 }));
    for (let h = 0; h < 3; h++) {
      const f = new r.Mesh(new I(0.014, 0.014, 0.12, 5), w);
      f.position.set(-0.03 + h * 0.03, 1.02, 0.2), f.rotation.z = (h - 1) * 0.5, n.add(f);
    }
  }
  n.rotation.y = Math.atan2(t, o), n.position.set(t * 0.5, 0, o * 0.5);
  const l = new r.Group();
  return l.add(n), r0(l);
}
function Fa(e, t, o, n) {
  const a = new r.Group(), s = e.form === "relief", i = s ? x("relief_limestone", () => new r.MeshStandardMaterial({ color: 13678735, roughness: 0.9 })) : x("plaque_bronze", () => new r.MeshStandardMaterial({ color: 12093772, roughness: 0.55, metalness: 0.35 })), c = x("inscription_patina", () => new r.MeshStandardMaterial({ color: 2573377, roughness: 0.85 })), l = t ? x("inscription_faded", () => new r.MeshStandardMaterial({ color: 14001510, emissive: 5125404 })) : x("inscription_gold", () => new r.MeshBasicMaterial({ color: 16768905 }));
  if (s) {
    a.add(d(new g(0.76, 0.53, 0.08), i, [0, 0.405, 0.04])), a.add(d(new I(0.38, 0.38, 0.078, 24), i, [0, 0.67, 0.04], [Math.PI / 2, 0, 0])), a.add(d(new I(0.3, 0.3, 0.025, 24), c, [0, 0.66, 0.08], [Math.PI / 2, 0, 0])), a.add(d(new g(0.6, 0.42, 0.022), c, [0, 0.45, 0.08])), a.add(d(new g(0.86, 0.094, 0.16), i, [0, 0.18, 0.064])), a.add(d(new g(0.13, 0.12, 0.08), i, [0, 0.993, 0.071]));
    for (const h of [-0.35, 0.35]) a.add(d(new g(0.075, 0.48, 0.08), i, [h, 0.45, 0.07]));
  } else {
    a.add(d(new g(0.87, 0.73, 0.09), i, [0, 0.59, 0.035])), a.add(d(new g(0.79, 0.65, 0.029), c, [0, 0.59, 0.08]));
    for (const h of [-0.34, 0.34])
      for (const f of [0.32, 0.86]) a.add(d(new p(0.036, 8, 6), i, [h, f, 0.094]));
    for (const [h, f, u] of [[0.25, 0.9, -0.65], [0.24, 0.81, 0.4], [0.21, 0.72, -0.85], [-0.25, 0.28, -0.5]])
      a.add(d(new g(0.034, 0.15, 0.018), c, [h, f, 0.098], [0, 0, u]));
  }
  const w = (h, f, u, M, m = 0.043) => {
    a.add(d(
      new r.BoxGeometry(Math.hypot(u - h, M - f) + 0.016, m, 0.019),
      l,
      [(h + u) / 2, (f + M) / 2, 0.109],
      [0, 0, Math.atan2(M - f, u - h)]
    ));
  };
  switch (e.sigil) {
    case "wick":
      a.add(d(new P(0.215, 0.023), l, [0, 0.65, 0.11])), a.add(d(new p(0.082, 12, 8), l, [0, 0.61, 0.11], void 0, [1, 1, 0.3])), a.add(d(new k(0.081, 0.166, 10), l, [0, 0.707, 0.11], void 0, [1, 1, 0.3]));
      break;
    case "gaol":
      a.add(d(new P(0.098, 0.028), l, [-0.113, 0.74, 0.11])), w(-0.055, 0.67, 0.18, 0.45, 0.056);
      for (const h of [0, 0.079]) w(0.17 - h, 0.46 + h, 0.24 - h, 0.53 + h);
      a.add(d(new P(0.063, 0.017, 6, 12, Math.PI), l, [-0.155, 0.49, 0.11])), a.add(d(new P(0.063, 0.017, 6, 12, Math.PI), l, [-0.029, 0.49, 0.11], [0, 0, Math.PI]));
      break;
    case "court":
      for (const h of [-1, 1])
        w(0, 0.748, 0.12 * h, 0.84), w(0.12 * h, 0.84, 0.18 * h, 0.716);
      w(-0.187, 0.716, 0.187, 0.716), a.add(d(new g(0.225, 0.11, 0.026), l, [-0.036, 0.49, 0.11]));
      for (let h = 0; h < 4; h++) w(-0.13 + h * 0.063, 0.5, -0.13 + h * 0.063, h === 1 || h === 2 ? 0.64 : 0.6);
      w(0.06, 0.46, 0.15, 0.56);
      break;
    case "nine":
      for (let h = -3; h <= 3; h++) w(h * 0.065, 0.49, h * 0.065, 0.78, 0.03);
      w(-0.21, 0.45, 0.21, 0.83);
      break;
    case "choir":
      a.add(d(new P(0.207, 0.027, 8, 28, 5.15), l, [0, 0.635, 0.11], [0, 0, 2.14])), a.add(d(new p(0.047, 8, 6), l, [0, 0.635, 0.11]));
      break;
    case "deep": {
      const h = Array.from({ length: 32 }, (f, u) => {
        const M = 0.218 - u * 6e-3;
        return new r.Vector3(M * Math.sin(u * 0.32), 0.635 + M * Math.cos(u * 0.32), 0.11);
      });
      a.add(d(new r.TubeGeometry(new r.CatmullRomCurve3(h), 40, 0.023, 6), l));
      break;
    }
  }
  return w(-0.21, 0.36, 0.21, 0.36, 0.023), w(-0.13, 0.31, 0.13, 0.31, 0.018), k0(a), a.rotation.y = Math.atan2(o, n), a.position.set(o * 0.5, 0, n * 0.5), r0(new r.Group().add(a));
}
function Ha(e, t, o, n) {
  const a = new r.Group(), s = x("way_stone", () => new r.MeshStandardMaterial({ color: 7037529, roughness: 0.92 })), i = x("way_dark", () => new r.MeshStandardMaterial({ color: 854794, roughness: 1 }));
  a.add(d(new g(0.62, 0.9, 0.06), s, [0, 0.62, 0.02])), a.add(d(new g(0.44, 0.62, 0.02), i, [0, 0.6, 0.055])), a.add(d(new I(0.22, 0.22, 0.06, 18, 1, !1, 0, Math.PI), s, [0, 0.92, 0.02], [Math.PI / 2, 0, Math.PI / 2]));
  const c = (w, h = 0.85) => new r.MeshBasicMaterial({ color: w, transparent: !0, opacity: t ? h * 0.2 : h, depthWrite: !1 });
  switch (e) {
    case "oil_seep": {
      const w = x("way_oil", () => new r.MeshStandardMaterial({ color: 1182725, roughness: 0.08, metalness: 0.3 }));
      a.add(d(new g(0.05, 0.5, 0.02), w, [0.04, 0.55, 0.07])), a.add(d(new I(0.22, 0.24, 0.015, 18), w, [0.04, 0.012, 0.22], void 0, [1, 1, t ? 0.4 : 1]));
      break;
    }
    case "whisper_crack": {
      a.add(d(new g(0.025, 0.56, 0.02), c(9684477), [0, 0.62, 0.07], [0, 0, 0.18])), a.add(d(new g(0.02, 0.22, 0.02), c(9684477, 0.6), [0.07, 0.42, 0.07], [0, 0, -0.5]));
      break;
    }
    case "blood_niche": {
      const w = x("way_iron", () => new r.MeshStandardMaterial({ color: 3877414, metalness: 0.6, roughness: 0.5 }));
      a.add(d(new I(0.13, 0.08, 0.07, 14), s, [0, 0.42, 0.14])), a.add(d(new I(0.11, 0.11, 0.01, 14), c(8330525, 0.95), [0, 0.455, 0.14])), a.add(d(new g(0.04, 0.34, 0.012), w, [0, 0.74, 0.08], [0, 0, 0.12]));
      break;
    }
    case "hungry_mouth": {
      a.add(d(new p(0.2, 14, 10), s, [0, 0.66, 0.06], void 0, [1, 1.15, 0.45])), a.add(d(new p(0.035, 8, 6), i, [-0.07, 0.74, 0.14]), d(new p(0.035, 8, 6), i, [0.07, 0.74, 0.14])), a.add(d(new p(0.09, 12, 8), i, [0, 0.56, 0.12], void 0, [1.1, 0.75, 0.5])), t || a.add(d(new p(0.03, 8, 6), c(16498468, 0.7), [0, 0.56, 0.15]));
      break;
    }
    case "drowned_offering": {
      if (a.add(d(new g(0.4, 0.2, 0.12), s, [0, 0.26, 0.11])), a.add(d(new g(0.34, 0.02, 0.1), c(947344, 0.7), [0, 0.365, 0.11])), !t) {
        const w = x("way_gold", () => new r.MeshStandardMaterial({ color: 13936428, metalness: 0.9, roughness: 0.3 }));
        for (let h = 0; h < 4; h++) a.add(d(new I(0.03, 0.03, 8e-3, 10), w, [-0.1 + h * 0.065, 0.352, 0.1 + h % 2 * 0.02], [0.3 * h, 0, 0.2]));
      }
      break;
    }
  }
  a.rotation.y = Math.atan2(o, n), a.position.set(o * 0.5, 0, n * 0.5);
  const l = new r.Group();
  return l.add(a), r0(l);
}
function Va(e) {
  return so(`barrel:${e}`, () => Bn(e));
}
function Bn(e) {
  const t = new r.Group();
  t.add(se(0.82));
  const o = x(`barrel_wood_a_${e}`, () => new r.MeshStandardMaterial({
    color: e === "explosive" ? 8140313 : 6372898,
    roughness: 0.86
  })), n = x(`barrel_wood_b_${e}`, () => new r.MeshStandardMaterial({
    color: e === "explosive" ? 6629906 : 5124121,
    roughness: 0.9
  })), a = x("barrel_iron", () => new r.MeshStandardMaterial({
    color: 3883602,
    metalness: 0.72,
    roughness: 0.42
  })), s = x(`barrel_band_${e}`, () => new r.MeshStandardMaterial({
    color: e === "explosive" ? 14427686 : 14251782,
    emissive: e === "explosive" ? 8330525 : 7877903,
    emissiveIntensity: 0.28,
    roughness: 0.55
  })), i = new r.Mesh(new I(0.21, 0.21, 0.46, 12), n);
  i.position.y = 0.25, i.castShadow = !0, i.receiveShadow = !0, t.add(i);
  const c = 12, l = new g(0.115, 0.52, 0.045);
  for (let f = 0; f < c; f++) {
    const u = f / c * Math.PI * 2, M = new r.Mesh(l, f % 2 === 0 ? o : n);
    M.position.set(Math.cos(u) * 0.215, 0.26, Math.sin(u) * 0.215), M.rotation.y = -u + Math.PI / 2, M.castShadow = !0, t.add(M);
  }
  const w = new r.Mesh(new P(0.222, 0.022, 6, 16), o);
  w.rotation.x = Math.PI / 2, w.position.y = 0.51, t.add(w);
  for (const [f, u] of [[0.11, 0.238], [0.41, 0.242]]) {
    const M = new r.Mesh(new P(u, 0.02, 6, 16), a);
    M.rotation.x = Math.PI / 2, M.position.y = f, t.add(M);
  }
  const h = new r.Mesh(new I(0.244, 0.244, 0.065, 14, 1, !0), s);
  return h.position.y = 0.26, t.add(h), r0(t);
}
function wo(e) {
  const t = new r.Group(), o = x("sluice_brass", () => new r.MeshStandardMaterial({ color: 16760670, metalness: 0.48, roughness: 0.38, emissive: 7025162, emissiveIntensity: 0.45 })), n = x(e ? "sluice_spent" : "sluice_lit", () => new r.MeshStandardMaterial({ color: e ? 4286050 : 8388595, emissive: e ? 1059367 : 1231056, emissiveIntensity: 0.95 }));
  t.add(d(new P(0.28, 0.042, 8, 24), o));
  for (let a = 0; a < 3; a++) t.add(d(new g(0.55, 0.046, 0.045), o, [0, 0, 0], [0, 0, a * Math.PI / 3]));
  return t.add(d(new I(0.095, 0.095, 0.12, 6), n, [0, 0, 0], [Math.PI / 2, 0, 0])), t.add(d(new P(0.28, 0.016, 6, 24), n, [0, 0, 0.04])), k0(t), t;
}
function ja(e) {
  const t = new r.Group(), o = x("sluice_iron", () => new r.MeshStandardMaterial({ color: 4546922, metalness: 0.6, roughness: 0.48 }));
  t.add(d(new I(0.24, 0.31, 0.12, 8), o, [0, 0.06, 0])), t.add(d(new I(0.1, 0.14, 0.22, 10), o, [0, 0.2, 0]));
  const n = wo(e);
  return n.position.y = e ? 0.32 : 0.46, n.rotation.set(-Math.PI / 2, 0, e ? Math.PI / 6 : 0), t.add(d(new I(0.05, 0.05, n.position.y - 0.26, 8), o, [0, (n.position.y + 0.26) / 2, 0])), t.add(n), k0(t), r0(t);
}
function $a(e) {
  const t = new r.Group(), o = x("prop_stone_dark_smooth", () => new r.MeshStandardMaterial({ color: 4674921, roughness: 0.85 })), n = x("barrel_iron_light", () => new r.MeshStandardMaterial({ color: 6583435, metalness: 0.72, roughness: 0.38 })), a = new r.Mesh(new g(0.4, 0.1, 0.34), o);
  a.position.y = 0.05;
  const s = new r.Mesh(new g(0.22, 0.12, 0.16), n);
  s.position.y = 0.12;
  const i = new r.Mesh(new I(0.028, 0.032, 0.44, 6), n);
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
function qa() {
  const e = new r.Group(), t = x("plate_frame", () => new r.MeshStandardMaterial({ color: 4146772, roughness: 0.85 })), o = x(
    "plate_brass",
    () => new r.MeshStandardMaterial({ color: 13934615, emissive: 8736014, emissiveIntensity: 0.24, roughness: 0.45, metalness: 0.58 })
  ), n = x("barrel_iron_light", () => new r.MeshStandardMaterial({ color: 6583435, metalness: 0.72, roughness: 0.38 })), a = x(
    "plate_rune",
    () => new r.MeshStandardMaterial({ color: 16639626, emissive: 16096779, emissiveIntensity: 0.7, roughness: 0.3 })
  ), s = new r.Mesh(new g(0.78, 0.04, 0.78), t);
  s.position.y = 0.02, s.receiveShadow = !0, e.add(s);
  for (const c of [-1, 1])
    for (const l of [-1, 1]) {
      const w = new r.Mesh(new g(0.29, 0.05, 0.29), o);
      w.position.set(c * 0.158, 0.045, l * 0.158), w.receiveShadow = !0;
      const h = new r.Mesh(new p(0.022, 8, 6), n);
      h.position.set(c * 0.34, 0.042, l * 0.34), e.add(w, h);
    }
  const i = new r.Mesh(new I(0.07, 0.08, 0.03, 16), a);
  return i.position.y = 0.07, e.add(i), k0(e), e;
}
function Ua() {
  const e = new r.Group(), t = x("prop_push_stone", () => new r.MeshStandardMaterial({ color: 6583435, roughness: 0.82, metalness: 0.15 })), o = x("prop_push_trim", () => new r.MeshStandardMaterial({ color: 4674921, roughness: 0.88 })), n = x("barrel_iron_light", () => new r.MeshStandardMaterial({ color: 6583435, metalness: 0.72, roughness: 0.38 })), a = x("prop_push_scuff", () => new r.MeshBasicMaterial({ color: 0, transparent: !0, opacity: 0.28, depthWrite: !1 })), s = x(
    "prop_push_rune",
    () => new r.MeshStandardMaterial({ color: 3718648, emissive: 165063, emissiveIntensity: 0.6, roughness: 0.2 })
  ), i = new r.Mesh(new g(0.74, 0.6, 0.74), t);
  i.position.y = 0.38, i.castShadow = !0, i.receiveShadow = !0;
  const c = new r.Mesh(new g(0.78, 0.08, 0.78), o);
  c.position.y = 0.7, c.castShadow = !0;
  const l = new r.Mesh(new g(0.78, 0.08, 0.78), o);
  l.position.y = 0.04, e.add(i, c, l);
  const w = new r.Mesh(new g(0.76, 0.05, 0.76), o);
  w.position.y = 0.4, e.add(w);
  for (let f = 0; f < 4; f++) {
    const u = f * Math.PI / 2, M = new r.Mesh(new P(0.06, 0.012, 6, 16), n);
    M.position.set(Math.sin(u) * 0.385, 0.28, Math.cos(u) * 0.385), M.rotation.y = u;
    const m = new r.Mesh(new g(0.05, 0.04, 0.03), n);
    m.position.set(Math.sin(u) * 0.375, 0.34, Math.cos(u) * 0.375), m.rotation.y = u, e.add(M, m);
  }
  for (const f of [-0.22, 0.22]) {
    const u = new r.Mesh(new r.PlaneGeometry(0.05, 0.1), a);
    u.rotation.x = -Math.PI / 2, u.position.set(f, 0.012, 0.44), e.add(u);
  }
  const h = new r.Mesh(new r.OctahedronGeometry(0.14, 0), s);
  return h.scale.set(1.2, 0.35, 1.2), h.position.y = 0.75, e.add(h), k0(e), r0(e);
}
function Na() {
  const e = new r.Group(), t = x("bridge_plank", () => new r.MeshStandardMaterial({ color: 9062940, roughness: 0.9 })), o = x("bridge_beam", () => new r.MeshStandardMaterial({ color: 4860434, roughness: 0.92 })), n = x("bridge_rope", () => new r.MeshStandardMaterial({ color: 11570519, roughness: 0.95 }));
  for (const a of [-1, 1]) {
    const s = new r.Mesh(new g(0.08, 0.07, 1.02), o);
    s.position.set(a * 0.4, 0.03, 0), s.castShadow = !0;
    const i = new r.Mesh(new I(0.03, 0.035, 0.26, 8), o);
    i.position.set(a * 0.42, 0.15, 0.46);
    const c = i.clone();
    c.position.z = -0.46;
    const l = new r.Mesh(new I(9e-3, 9e-3, 0.92, 6), n);
    l.rotation.x = Math.PI / 2, l.position.set(a * 0.42, 0.24, 0), e.add(s, i, c, l);
  }
  for (let a = 0; a < 6; a++) {
    const s = -0.42 + a * 0.168, i = new r.Mesh(new g(0.86, 0.04, 0.14), a === 3 ? o : t);
    i.position.set(Math.sin(a * 2.1) * 0.02, 0.08, s), i.rotation.y = Math.sin(a * 1.7) * 0.04, a === 3 && (i.position.y = 0.06, i.rotation.z = 0.12), i.receiveShadow = !0, e.add(i);
  }
  return k0(e), e;
}
function Ya(e, t, o) {
  return !!(e.puzzles?.some((n) => n.gateX === t && n.gateY === o) || e.treasuries?.some((n) => n.gateX === t && n.gateY === o));
}
const Rn = 1.155;
function Xa(e, t) {
  e.scale.y = 1 - 0.82 * t, e.position.y = Rn * (1 - e.scale.y);
}
function Za(e = !1) {
  const t = new r.Group(), o = new r.MeshStandardMaterial({ color: 9741240, metalness: 0.8, roughness: 0.3 });
  for (let a = -2; a <= 2; a++) {
    const s = new r.Mesh(new I(0.035, 0.035, 1.15, 6), o);
    s.position.set(a * 0.18, 0.58, 0), t.add(s);
  }
  const n = new r.Mesh(new g(0.92, 0.1, 0.08), o);
  if (n.position.set(0, 0.6, 0), t.add(n), e) {
    const a = wo(!1);
    a.position.y = 0.64, t.add(a);
  }
  return k0(t), r0(t);
}
function Ka() {
  const e = new r.Group(), t = new r.MeshStandardMaterial({ color: 3359061, metalness: 0.65, roughness: 0.45 }), o = new r.MeshStandardMaterial({
    color: 16639626,
    emissive: 16096779,
    emissiveIntensity: 1.8,
    roughness: 0.25
  }), n = new r.MeshStandardMaterial({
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
      const m = new r.Mesh(s, o);
      m.position.set(f, M, 0), e.add(m);
    }
  }
  const i = new r.Mesh(new g(0.98, 0.09, 0.16), t);
  i.position.set(0, 1.1, 0), e.add(i);
  const c = new r.Mesh(new g(0.82, 1.04, 0.04), n);
  c.position.set(0, 0.55, 0), e.add(c);
  const l = new r.Mesh(new P(0.21, 0.018, 8, 28), o);
  l.position.set(0, 0.58, 0), e.add(l);
  const w = new r.Mesh(new r.OctahedronGeometry(0.075, 0), o);
  w.position.set(0, 0.58, 0), e.add(w);
  const h = new r.Mesh(new g(0.76, 0.018, 0.02), o);
  return h.position.set(0, 0.58, 0), e.add(h), e;
}
export {
  Za as $,
  Qn as A,
  g as B,
  ln as C,
  ca as D,
  Et as E,
  la as F,
  Kn as G,
  Wn as H,
  Fn as I,
  Hn as J,
  Vn as K,
  On as L,
  Kt as M,
  $n as N,
  jn as O,
  ua as P,
  Un as Q,
  na as R,
  I as S,
  De as T,
  ha as U,
  Nn as V,
  wn as W,
  qn as X,
  Ea as Y,
  Ta as Z,
  Ya as _,
  n0 as a,
  Xa as a0,
  ka as a1,
  ba as a2,
  Aa as a3,
  Ca as a4,
  Ba as a5,
  Ra as a6,
  za as a7,
  Da as a8,
  ja as a9,
  An as aA,
  Xn as aB,
  Yn as aC,
  $a as aa,
  qa as ab,
  Ua as ac,
  Ka as ad,
  Na as ae,
  ga as af,
  ya as ag,
  va as ah,
  Ia as ai,
  _a as aj,
  Pa as ak,
  xa as al,
  Ga as am,
  Zn as an,
  Oa as ao,
  ma as ap,
  Wa as aq,
  Fa as ar,
  Ha as as,
  wa as at,
  _n as au,
  ea as av,
  da as aw,
  pa as ax,
  fa as ay,
  Ma as az,
  La as b,
  Va as c,
  p as d,
  k0 as e,
  r0 as f,
  so as g,
  P as h,
  b as i,
  Ce as j,
  ue as k,
  j as l,
  qt as m,
  se as n,
  k as o,
  d as p,
  Sa as q,
  _e as r,
  x as s,
  ia as t,
  aa as u,
  Jn as v,
  ta as w,
  oa as x,
  ra as y,
  sa as z
};
