var vn = Object.defineProperty;
var In = (e, t, n) => t in e ? vn(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var pe = (e, t, n) => In(e, typeof t != "symbol" ? t + "" : t, n);
import { e0 as St, fQ as kt, fR as Pn } from "./shattered-chunk-gameNightEntry-BabTbuIM.js";
import * as r from "./shattered-three.js";
import { BufferGeometry as _n, BufferAttribute as Nt, Vector3 as S0, BoxGeometry as xn } from "./shattered-three.js";
const gt = () => ({ pitch: 0, roll: 0, yaw: 0, lift: 0, forward: 0, wide: 1, tall: 1 }), Yt = (e) => 1 - (1 - e) * (1 - e);
function Xo(e, t, n, o = !1) {
  const a = gt(), s = Yt(Math.max(0.35, Math.min(1, t))), i = o ? 0 : Math.sin(n * (10 + 14 * t)) * 0.012 * (0.4 + t);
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
const Zo = 1.1;
function Ko(e) {
  const t = Math.max(0, Math.min(1, e)), n = t < 0.55 ? Yt(t / 0.55) : 1, o = t < 0.55 ? 0 : Math.sin((t - 0.55) / 0.45 * Math.PI);
  return { ...gt(), pitch: 0.42 * (1 - n) - 0.1 * o, lift: -0.1 * (1 - n), tall: 0.72 + 0.28 * n + 0.12 * o, wide: 1.12 - 0.12 * n + 0.05 * o };
}
const Jo = 0.5;
function Qo(e, t, n) {
  const o = gt(), a = n < 0.25 ? n / 0.25 : 1 - (n - 0.25) / 0.75;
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
function ea(e, t, n) {
  e.rotation.x += t.pitch, e.rotation.z += t.roll, e.rotation.y += t.yaw, e.position.y += t.lift, e.position.x = Math.sin(n) * t.forward, e.position.z = Math.cos(n) * t.forward, e.scale.x *= t.wide, e.scale.z *= t.wide, e.scale.y *= t.tall;
}
function bn(e, t, n) {
  const o = new r.Group();
  o.name = "bossAspect";
  const a = (i, c) => new r.MeshBasicMaterial({ color: i, transparent: !0, opacity: c, depthWrite: !1, blending: r.AdditiveBlending, side: r.DoubleSide }), s = (i, c, l, w) => {
    const h = new r.Mesh(c, l);
    return h.name = i, h.position.y = w * n, h.visible = !1, o.add(h), h;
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
function ta(e, t, n, o, a) {
  for (const s of e.children) {
    if (s.visible = s.name === "stage" ? n > 1 : s.name === "halo" ? !t.includes("bankrupt") : t.includes(s.name), !s.visible) continue;
    const i = a ? 1 : 1 + Math.sin(o * (s.name === "core_open" ? 7 : 2.4)) * (s.name === "core_open" ? 0.16 : 0.05);
    s.scale.setScalar(i * (s.name === "stage" ? 0.85 + n * 0.15 : 1)), !a && (s.name === "stage" || s.name === "halo") && (s.rotation.y = o * 0.6);
  }
}
function Xt(e, t = !1) {
  const n = e[0].index !== null, o = new Set(Object.keys(e[0].attributes)), a = new Set(Object.keys(e[0].morphAttributes)), s = {}, i = {}, c = e[0].morphTargetsRelative, l = new _n();
  let w = 0;
  for (let h = 0; h < e.length; ++h) {
    const f = e[h];
    let u = 0;
    if (n !== (f.index !== null))
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."), null;
    for (const M in f.attributes) {
      if (!o.has(M))
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + '. All geometries must have compatible attributes; make sure "' + M + '" attribute exists among all geometries, or in none of them.'), null;
      s[M] === void 0 && (s[M] = []), s[M].push(f.attributes[M]), u++;
    }
    if (u !== o.size)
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
      if (n)
        M = f.index.count;
      else if (f.attributes.position !== void 0)
        M = f.attributes.position.count;
      else
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ". The geometry must have either an index or a position attribute"), null;
      l.addGroup(w, M, h), w += M;
    }
  }
  if (n) {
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
    const f = Tt(s[h]);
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
      const m = Tt(M);
      if (!m)
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + h + " morphAttribute."), null;
      l.morphAttributes[h].push(m);
    }
  }
  return l;
}
function Tt(e) {
  let t, n, o, a = -1, s = 0;
  for (let w = 0; w < e.length; ++w) {
    const h = e[w];
    if (t === void 0 && (t = h.array.constructor), t !== h.array.constructor)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."), null;
    if (n === void 0 && (n = h.itemSize), n !== h.itemSize)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."), null;
    if (o === void 0 && (o = h.normalized), o !== h.normalized)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."), null;
    if (a === -1 && (a = h.gpuType), a !== h.gpuType)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."), null;
    s += h.count * n;
  }
  const i = new t(s), c = new Nt(i, n, o);
  let l = 0;
  for (let w = 0; w < e.length; ++w) {
    const h = e[w];
    if (h.isInterleavedBufferAttribute) {
      const f = l / n;
      for (let u = 0, M = h.count; u < M; u++)
        for (let m = 0; m < n; m++) {
          const y = h.getComponent(u, m);
          c.setComponent(u + f, m, y);
        }
    } else
      i.set(h.array, l);
    l += h.count * n;
  }
  return a !== void 0 && (c.gpuType = a), c;
}
function Zt(e, t = Math.PI / 3) {
  const n = Math.cos(t), o = (1 + 1e-10) * 100, a = [new S0(), new S0(), new S0()], s = new S0(), i = new S0(), c = new S0(), l = new S0();
  function w(y) {
    const v = ~~(y.x * o), _ = ~~(y.y * o), b = ~~(y.z * o);
    return `${v},${_},${b}`;
  }
  const h = e.index ? e.toNonIndexed() : e, f = h.attributes.position, u = {};
  for (let y = 0, v = f.count / 3; y < v; y++) {
    const _ = 3 * y, b = a[0].fromBufferAttribute(f, _ + 0), G = a[1].fromBufferAttribute(f, _ + 1), x = a[2].fromBufferAttribute(f, _ + 2);
    s.subVectors(x, G), i.subVectors(b, G);
    const S = new S0().crossVectors(s, i).normalize();
    for (let B = 0; B < 3; B++) {
      const L = a[B], O = w(L);
      O in u || (u[O] = []), u[O].push(S);
    }
  }
  const M = new Float32Array(f.count * 3), m = new Nt(M, 3, !1);
  for (let y = 0, v = f.count / 3; y < v; y++) {
    const _ = 3 * y, b = a[0].fromBufferAttribute(f, _ + 0), G = a[1].fromBufferAttribute(f, _ + 1), x = a[2].fromBufferAttribute(f, _ + 2);
    s.subVectors(x, G), i.subVectors(b, G), c.crossVectors(s, i).normalize();
    for (let S = 0; S < 3; S++) {
      const B = a[S], L = w(B), O = u[L];
      l.set(0, 0, 0);
      for (let D = 0, A = O.length; D < A; D++) {
        const z = O[D];
        c.dot(z) > n && l.add(z);
      }
      l.normalize(), m.setXYZ(_ + S, l.x, l.y, l.z);
    }
  }
  return h.setAttribute("normal", m), h;
}
const Be = new S0();
function G0(e, t, n, o, a, s) {
  const i = 2 * Math.PI * a / 4, c = Math.max(s - 2 * a, 0), l = Math.PI / 4;
  Be.copy(t), Be[o] = 0, Be.normalize();
  const w = 0.5 * i / (i + c), h = 1 - Be.angleTo(e) / l;
  return Math.sign(Be[n]) === 1 ? h * w : c / (i + c) + w + w * (1 - h);
}
class Sn extends xn {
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
    const c = new S0(), l = new S0(), w = new S0(t, n, o).divideScalar(2).subScalar(s), h = this.attributes.position.array, f = this.attributes.normal.array, u = this.attributes.uv.array, M = h.length / 6, m = new S0(), y = 0.5 / a;
    for (let v = 0, _ = 0; v < h.length; v += 3, _ += 2)
      switch (c.fromArray(h, v), l.copy(c), l.x -= Math.sign(l.x) * y, l.y -= Math.sign(l.y) * y, l.z -= Math.sign(l.z) * y, l.normalize(), h[v + 0] = w.x * Math.sign(c.x) + l.x * s, h[v + 1] = w.y * Math.sign(c.y) + l.y * s, h[v + 2] = w.z * Math.sign(c.z) + l.z * s, f[v + 0] = l.x, f[v + 1] = l.y, f[v + 2] = l.z, Math.floor(v / M)) {
        case 0:
          m.set(1, 0, 0), u[_ + 0] = G0(m, l, "z", "y", s, o), u[_ + 1] = 1 - G0(m, l, "y", "z", s, n);
          break;
        case 1:
          m.set(-1, 0, 0), u[_ + 0] = 1 - G0(m, l, "z", "y", s, o), u[_ + 1] = 1 - G0(m, l, "y", "z", s, n);
          break;
        case 2:
          m.set(0, 1, 0), u[_ + 0] = 1 - G0(m, l, "x", "z", s, t), u[_ + 1] = G0(m, l, "z", "x", s, o);
          break;
        case 3:
          m.set(0, -1, 0), u[_ + 0] = 1 - G0(m, l, "x", "z", s, t), u[_ + 1] = 1 - G0(m, l, "z", "x", s, o);
          break;
        case 4:
          m.set(0, 0, 1), u[_ + 0] = 1 - G0(m, l, "x", "y", s, t), u[_ + 1] = 1 - G0(m, l, "y", "x", s, n);
          break;
        case 5:
          m.set(0, 0, -1), u[_ + 0] = G0(m, l, "x", "y", s, t), u[_ + 1] = 1 - G0(m, l, "y", "x", s, n);
          break;
      }
  }
}
function yt(e, t) {
  if (e < 6 || e === 6 && t > 0.06) return e;
  const n = t >= 0.2 ? 24 : t >= 0.11 ? 18 : t >= 0.05 ? 14 : 10;
  return Math.max(e, n);
}
class g extends Sn {
  constructor(t = 1, n = 1, o = 1) {
    const a = Math.min(t, n, o), s = Math.max(5e-4, Math.min(a * 0.24, 0.025));
    super(t, n, o, 1, s);
  }
}
class I extends r.CylinderGeometry {
  constructor(t = 1, n = 1, o = 1, a = 32, s = 1, i = !1, c = 0, l = Math.PI * 2) {
    const w = yt(a, Math.max(t, n));
    super(t, n, o, w, s, i, c, l);
  }
}
class C extends r.ConeGeometry {
  constructor(t = 1, n = 1, o = 32, a = 1, s = !1, i = 0, c = Math.PI * 2) {
    super(t, n, o >= 7 ? yt(o, t) : o, a, s, i, c);
  }
}
class p extends r.SphereGeometry {
  constructor(t = 1, n = 32, o = 16, a = 0, s = Math.PI * 2, i = 0, c = Math.PI) {
    const l = n >= 7 ? yt(n, t) : n, w = n >= 7 ? Math.max(o, Math.round(l * 0.7)) : o;
    super(t, l, w, a, s, i, c);
  }
}
class P extends r.TorusGeometry {
  constructor(t = 1, n = 0.4, o = 12, a = 48, s = Math.PI * 2) {
    const i = o >= 6 ? Math.max(o, n > 0.025 ? 10 : 8) : o, c = a >= 10 ? Math.max(a, Math.round(t * 120), 20) : a;
    super(t, n, i, c, s);
  }
}
const Gt = /* @__PURE__ */ new Map();
function k(e, t) {
  let n = Gt.get(e);
  return n || (n = t(), n.userData.shared = !0, Gt.set(e, n)), n;
}
function d(e, t, n = [0, 0, 0], o, a) {
  const s = new r.Mesh(e, t);
  return s.position.set(n[0], n[1], n[2]), o && s.rotation.set(o[0], o[1], o[2]), a !== void 0 && (typeof a == "number" ? s.scale.setScalar(a) : s.scale.set(a[0], a[1], a[2])), s;
}
const kn = new r.Vector3(0, 1, 0);
function T(e, t, n, o, a = o, s = 10) {
  const i = new r.Vector3(...t), l = new r.Vector3(...n).clone().sub(i), w = Math.max(1e-4, l.length()), h = new r.Mesh(new I(a, o, w, s), e);
  return h.position.copy(i).addScaledVector(l, 0.5), h.quaternion.setFromUnitVectors(kn, l.normalize()), h;
}
function U(e, t, n, o, a = o) {
  return [T(e, t, n, o, a), d(new p(o, 12, 8), e, t), d(new p(a, 12, 8), e, n)];
}
function V(e, t = 22, n = 0, o = Math.PI * 2) {
  const a = new r.LatheGeometry(e.map(([s, i]) => new r.Vector2(Math.max(1e-4, s), i)), t, n, o);
  return a.computeVertexNormals(), a;
}
function Ie(e, t = 7, n = 0.025, o = 28) {
  const a = V(e, o), s = a.attributes.position, i = e[0][1], c = e[e.length - 1][1];
  for (let l = 0; l < s.count; l++) {
    const w = s.getX(l), h = s.getY(l), f = s.getZ(l), u = Math.atan2(f, w), M = 1 - (h - i) / Math.max(1e-4, c - i), m = 1 + Math.sin(u * t) * n * M * M / Math.max(0.05, Math.hypot(w, f));
    s.setX(l, w * m), s.setZ(l, f * m);
  }
  return a.computeVertexNormals(), a;
}
function j0(e, t, n, o = t * 1.6, a = 0) {
  const s = t / 2, i = new r.Shape();
  i.moveTo(-s, 0), i.lineTo(s, 0), i.quadraticCurveTo(s + a, (e - o) * 0.5, s, e - o), i.lineTo(a * 0.5, e), i.lineTo(-s, e - o * 0.6), i.quadraticCurveTo(-s + a, (e - o) * 0.5, -s, 0);
  const c = Math.min(n * 0.45, s * 0.6), l = new r.ExtrudeGeometry(i, { depth: Math.max(1e-3, n - c * 2), bevelEnabled: !0, bevelThickness: c, bevelSize: c * 0.8, bevelSegments: 1, curveSegments: 6 });
  return l.translate(0, 0, -(n - c * 2) / 2), l;
}
function I0(e, t, n = t * 0.4) {
  const o = new r.ExtrudeGeometry(e, { depth: Math.max(1e-3, t - n * 2), bevelEnabled: !0, bevelThickness: n, bevelSize: n, bevelSegments: 2, curveSegments: 10 });
  return o.translate(0, 0, -(t - n * 2) / 2), o;
}
function ie(e, t, n) {
  const o = new r.Shape(), a = -e / 2, s = -t / 2;
  return o.moveTo(a + n, s), o.lineTo(a + e - n, s), o.quadraticCurveTo(a + e, s, a + e, s + n), o.lineTo(a + e, s + t - n), o.quadraticCurveTo(a + e, s + t, a + e - n, s + t), o.lineTo(a + n, s + t), o.quadraticCurveTo(a, s + t, a, s + t - n), o.lineTo(a, s + n), o.quadraticCurveTo(a, s, a + n, s), o;
}
function At(e, t, n) {
  const o = new r.Shape(), a = t * 4;
  for (let i = 0; i <= a; i++) {
    const c = i / a * Math.PI * 2, l = i % 4 < 2 ? e : e * 0.8;
    i === 0 ? o.moveTo(Math.cos(c) * l, Math.sin(c) * l) : o.lineTo(Math.cos(c) * l, Math.sin(c) * l);
  }
  const s = new r.Path();
  return s.absarc(0, 0, e * 0.3, 0, Math.PI * 2, !0), o.holes.push(s), I0(o, n, n * 0.2);
}
function dt(e, t, n = 3, o = 0.012) {
  const a = new r.Shape();
  a.moveTo(0, 0), a.quadraticCurveTo(e * 0.45, t * 0.95, e, t * 0.55);
  for (let s = 0; s < n; s++) {
    const i = e * (1 - s / n), c = e * (1 - (s + 1) / n), l = t * (0.55 - 0.65 * ((s + 1) / n));
    a.quadraticCurveTo((i + c) / 2, l * 0.2 + t * 0.05, c, Math.max(-t * 0.1, l));
  }
  return a.lineTo(0, 0), I0(a, o, o * 0.3);
}
function Re(e, t, n, o = 0.022, a = 6e-3) {
  const s = new r.Vector3(...t), c = new r.Vector3(...n).clone().sub(s), l = c.length(), w = o * 1.5, h = Math.max(1, Math.round(l / w)), f = new P(o, a, 5, 10), u = new r.Quaternion().setFromUnitVectors(new r.Vector3(1, 0, 0), c.clone().normalize()), M = [];
  for (let m = 0; m < h; m++) {
    const y = new r.Mesh(f, e);
    y.position.copy(s).addScaledVector(c, (m + 0.5) / h), y.quaternion.copy(u), y.rotateX(m % 2 ? Math.PI / 2 : 0), y.scale.set(1.35, 1, 1), M.push(y);
  }
  return M;
}
const Ct = /* @__PURE__ */ new Map();
function Tn(e) {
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
  const w = o.createRadialGradient(a, a, 0, a, a, s);
  w.addColorStop(0, "rgba(255,255,255,0.0)"), w.addColorStop(0.7, "rgba(255,255,255,0.05)"), w.addColorStop(1, "rgba(255,255,255,0.16)"), o.fillStyle = w, o.beginPath(), o.arc(a, a, s, 0, Math.PI * 2), o.fill(), o.fillStyle = "#fff", o.shadowBlur = 7;
  const h = Math.PI * 2;
  if (e === "glow") {
    o.clearRect(0, 0, t, t), o.shadowBlur = 0;
    const u = o.createRadialGradient(a, a, 0, a, a, t / 2);
    u.addColorStop(0, "rgba(255,255,255,0.95)"), u.addColorStop(0.25, "rgba(255,255,255,0.55)"), u.addColorStop(0.6, "rgba(255,255,255,0.14)"), u.addColorStop(1, "rgba(255,255,255,0)"), o.fillStyle = u, o.fillRect(0, 0, t, t);
  } else if (e === "rune") {
    i(s, 3, 0, h), i(s * 0.9, 1.6, 0, h, 0.75), i(s * 0.62, 2, 0, h, 0.85);
    const u = 14;
    for (let M = 0; M < u; M++) {
      const m = M / u * h, y = s * 0.76, v = a + Math.cos(m) * y, _ = a + Math.sin(m) * y, b = (M * 7 + 3) % 5;
      o.save(), o.translate(v, _), o.rotate(m + Math.PI / 2), o.globalAlpha = 0.95, o.lineWidth = 2, o.beginPath(), o.moveTo(0, -7), o.lineTo(0, 7), b === 0 && (o.moveTo(0, -7), o.lineTo(5, -2)), b === 1 && (o.moveTo(0, -3), o.lineTo(-5, -7), o.moveTo(0, 1), o.lineTo(5, -3)), b === 2 && (o.moveTo(-5, -4), o.lineTo(5, 4)), b === 3 && (o.moveTo(0, -7), o.lineTo(5, -3), o.lineTo(0, 1)), b === 4 && (o.moveTo(-5, 0), o.lineTo(0, -5), o.lineTo(5, 0)), o.stroke(), o.restore();
    }
    o.globalAlpha = 0.7, o.lineWidth = 1.6, o.beginPath();
    for (let M = 0; M <= 7; M++) {
      const m = M * 3 % 7 / 7 * h - Math.PI / 2, y = a + Math.cos(m) * s * 0.6, v = a + Math.sin(m) * s * 0.6;
      M === 0 ? o.moveTo(y, v) : o.lineTo(y, v);
    }
    o.stroke();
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
  const f = new r.CanvasTexture(n);
  return f.colorSpace = r.SRGBColorSpace, f.anisotropy = 4, f;
}
function Kt(e) {
  let t = Ct.get(e) ?? null;
  if (!t) {
    try {
      t = Tn(e);
    } catch {
      t = null;
    }
    t && Ct.set(e, t);
  }
  return t;
}
function na() {
  return Kt("glow");
}
function Pe(e, t, n, o = 0.8) {
  const a = Kt(e), s = t instanceof r.Color ? t.clone() : new r.Color(t);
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
const Bt = /* @__PURE__ */ new Map();
function Gn(e) {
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
    for (const [c, l, w, h] of [[a, a, 1, 1], [t - a, a, -1, 1], [a, t - a, 1, -1], [t - a, t - a, -1, -1]])
      o.beginPath(), o.moveTo(c + w * i, l), o.lineTo(c, l), o.lineTo(c, l + h * i), o.stroke();
  } else if (e === "hover") {
    o.lineWidth = 4;
    const i = 22;
    for (const [c, l, w, h] of [[a, a, 1, 1], [t - a, a, -1, 1], [a, t - a, 1, -1], [t - a, t - a, -1, -1]])
      o.beginPath(), o.moveTo(c + w * i, l), o.lineTo(c, l), o.lineTo(c, l + h * i), o.stroke();
  } else if (e === "aoe")
    o.globalAlpha = 0.14, o.fillRect(a, a, t - 2 * a, t - 2 * a), o.globalAlpha = 0.85, o.lineWidth = 3, o.setLineDash([10, 8]), o.strokeRect(a, a, t - 2 * a, t - 2 * a);
  else if (e === "hazard_cracked") {
    const i = t / 2;
    o.globalAlpha = 0.22, o.fillRect(a, a, t - 2 * a, t - 2 * a), o.globalAlpha = 0.92, o.lineWidth = 3, o.strokeRect(a, a, t - 2 * a, t - 2 * a), o.lineCap = "round";
    const c = 6;
    for (let l = 0; l < c; l++) {
      const w = l / c * Math.PI * 2 + 0.28, h = t * 0.2, f = t * 0.39;
      o.lineWidth = 2.6, o.beginPath(), o.moveTo(i, i), o.lineTo(i + Math.cos(w + 0.14) * h, i + Math.sin(w + 0.14) * h), o.lineTo(i + Math.cos(w - 0.08) * f, i + Math.sin(w - 0.08) * f), o.stroke();
    }
  } else if (e === "hazard_rune") {
    const i = t / 2, c = t * 0.34;
    o.globalAlpha = 0.92, o.lineWidth = 3, o.beginPath(), o.arc(i, i, c, 0, Math.PI * 2), o.stroke(), o.globalAlpha = 0.65, o.lineWidth = 1.8, o.beginPath(), o.arc(i, i, c * 0.68, 0, Math.PI * 2), o.stroke(), o.globalAlpha = 0.95, o.lineWidth = 2.5;
    for (let l = 0; l < 4; l++) {
      const w = l / 4 * Math.PI * 2, h = i + Math.cos(w) * c, f = i + Math.sin(w) * c;
      o.beginPath(), o.moveTo(h + Math.cos(w) * 9, f + Math.sin(w) * 9), o.lineTo(h + Math.cos(w + 2.4) * 7, f + Math.sin(w + 2.4) * 7), o.moveTo(h + Math.cos(w) * 9, f + Math.sin(w) * 9), o.lineTo(h + Math.cos(w - 2.4) * 7, f + Math.sin(w - 2.4) * 7), o.stroke();
    }
  } else
    o.globalAlpha = 1, o.beginPath(), o.moveTo(t / 2, t / 2 - 14), o.lineTo(t / 2 + 10, t / 2), o.lineTo(t / 2, t / 2 + 14), o.lineTo(t / 2 - 10, t / 2), o.closePath(), o.fill();
  const s = new r.CanvasTexture(n);
  return s.colorSpace = r.SRGBColorSpace, s.anisotropy = 4, s;
}
function oa(e, t, n = 1, o = 0.7) {
  let a = Bt.get(e) ?? null;
  if (!a) {
    try {
      a = Gn(e);
    } catch {
      a = null;
    }
    a && Bt.set(e, a);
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
let ze;
function An() {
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
function aa(e, t = 0.6, n = 0, o = !1) {
  if (ze === void 0)
    try {
      ze = An();
    } catch {
      ze = null;
    }
  const a = e instanceof r.Color ? e.clone() : new r.Color(e), s = new r.MeshBasicMaterial({
    color: a,
    map: ze ?? void 0,
    side: r.DoubleSide,
    forceSinglePass: !0,
    transparent: !0,
    opacity: ze ? t : t * 0.45,
    depthWrite: !1,
    polygonOffset: !0,
    polygonOffsetFactor: -1
  }), i = new r.Mesh(new r.PlaneGeometry(0.62, 0.62), s);
  return i.rotation.order = "YXZ", i.rotation.x = -Math.PI / 2, i.rotation.y = n, o && (i.scale.x = -1), i;
}
function Cn(e) {
  let t = e >>> 0 || 1;
  return () => {
    t |= 0, t = t + 1831565813 | 0;
    let n = Math.imul(t ^ t >>> 15, 1 | t);
    return n = n + Math.imul(n ^ n >>> 7, 61 | n) ^ n, ((n ^ n >>> 14) >>> 0) / 4294967296;
  };
}
const ce = /* @__PURE__ */ new Map();
function me(e, t, n, o, a) {
  const s = new Uint8Array(e * e * 4), i = new Uint8Array(e * e * 4), c = (w, h) => {
    const f = (w % e + e) % e, u = (h % e + e) % e;
    return t[u * e + f];
  };
  for (let w = 0; w < e; w++)
    for (let h = 0; h < e; h++) {
      const f = c(h - 1, w), u = c(h + 1, w), M = c(h, w - 1), m = c(h, w + 1), y = (f - u) * a, v = (M - m) * a, _ = 1, b = Math.hypot(y, v, _) || 1, G = (w * e + h) * 4;
      s[G] = Math.round((y / b * 0.5 + 0.5) * 255), s[G + 1] = Math.round((v / b * 0.5 + 0.5) * 255), s[G + 2] = Math.round((_ / b * 0.5 + 0.5) * 255), s[G + 3] = 255;
      const x = c(h, w), S = Math.max(0.08, Math.min(1, n + (0.5 - x) * o)), B = Math.round(S * 255);
      i[G] = i[G + 1] = i[G + 2] = B, i[G + 3] = 255;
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
function Bn(e) {
  const t = ce.get(e);
  if (t) return t;
  const n = 128, o = new Float32Array(n * n), a = Cn(
    e === "metal" ? 101 : e === "wood" ? 202 : e === "leather" ? 303 : e === "stone" ? 404 : e === "bone" ? 505 : 606
  );
  if (e === "metal") {
    for (let c = 0; c < n; c++) {
      const l = (a() - 0.5) * 0.08;
      for (let w = 0; w < n; w++) {
        const h = w / n * Math.PI * 2, f = c / n * Math.PI * 2, u = Math.sin(h * 4 + Math.cos(f * 3)) * Math.cos(f * 5 + Math.sin(h * 2)) * 0.14;
        o[c * n + w] = 0.55 + u + l + (a() - 0.5) * 0.05;
      }
    }
    for (let c = 0; c < 28; c++) {
      let l = a() * n, w = a() * n;
      const h = (a() - 0.5) * 1.4, f = 8 + a() * 24;
      for (let u = 0; u < f; u++) {
        const M = (Math.floor(l) % n + n) % n, m = (Math.floor(w) % n + n) % n;
        o[m * n + M] -= 0.25, l += Math.cos(h), w += Math.sin(h);
      }
    }
    const i = me(n, o, 0.42, 0.34, 1.8);
    return ce.set(e, i), i;
  }
  if (e === "wood") {
    const i = new Float32Array(n);
    for (let l = 0; l < n; l++) i[l] = a();
    for (let l = 0; l < n; l++)
      for (let w = 0; w < n; w++) {
        const h = w / n, f = l / n, u = Math.sin(h * Math.PI * 4) * 0.025 + Math.cos(h * Math.PI * 2 + f * 6) * 0.015, M = (Math.floor((f + u) * n) % n + n) % n, m = Math.pow(Math.abs(Math.sin((f + u) * 16 * Math.PI + i[M] * 2)), 8);
        o[l * n + w] = 0.65 - m * 0.35 + (i[M] - 0.5) * 0.14 + (a() - 0.5) * 0.04;
      }
    const c = me(n, o, 0.82, 0.24, 2.2);
    return ce.set(e, c), c;
  }
  if (e === "leather") {
    for (let c = 0; c < n; c++)
      for (let l = 0; l < n; l++) {
        const w = l / n * Math.PI * 2, h = c / n * Math.PI * 2, f = Math.sin(w * 11 + Math.sin(h * 7)) * Math.cos(h * 11 + Math.cos(w * 5)) * 0.18, u = Math.abs(Math.sin(w * 3 + h * 2)) < 0.08 ? -0.18 : 0;
        o[c * n + l] = 0.55 + f + u + (a() - 0.5) * 0.08;
      }
    const i = me(n, o, 0.78, 0.26, 2);
    return ce.set(e, i), i;
  }
  if (e === "bone") {
    for (let c = 0; c < n; c++)
      for (let l = 0; l < n; l++) {
        const w = l / n * Math.PI * 2, h = c / n * Math.PI * 2, f = Math.sin(w * 14) * 0.08 + Math.cos(h * 4) * 0.06, u = a() < 0.03 ? -0.25 : 0;
        o[c * n + l] = 0.6 + f + u + (a() - 0.5) * 0.06;
      }
    const i = me(n, o, 0.64, 0.28, 1.5);
    return ce.set(e, i), i;
  }
  if (e === "cloth") {
    for (let c = 0; c < n; c++)
      for (let l = 0; l < n; l++) {
        const w = Math.sin(l / n * Math.PI * 32) * 0.12, h = Math.sin(c / n * Math.PI * 32) * 0.12;
        o[c * n + l] = 0.55 + w + h + (a() - 0.5) * 0.05;
      }
    const i = me(n, o, 0.88, 0.16, 1.4);
    return ce.set(e, i), i;
  }
  for (let i = 0; i < n; i++)
    for (let c = 0; c < n; c++) {
      const l = c / n * Math.PI * 2, w = i / n * Math.PI * 2, h = Math.sin(l * 5 + Math.cos(w * 4) * 1.5) * Math.cos(w * 6 + Math.sin(l * 3) * 1.5) * 0.22, f = (a() - 0.5) * 0.16;
      o[i * n + c] = 0.55 + h + f;
    }
  const s = me(n, o, 0.88, 0.22, 2.4);
  return ce.set(e, s), s;
}
function a0(e, t, n, o = {}) {
  return k(`pbr_${e}`, () => {
    const a = Bn(t), s = o.normalScale ?? (t === "metal" ? 0.35 : t === "cloth" ? 0.3 : 0.55);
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
function Jt(e) {
  const t = e.toLowerCase();
  return t.includes("staff") || t.includes("rod") ? "staff" : t.includes("bow") ? "bow" : t.includes("dagger") || t.includes("dirk") || t.includes("sai") || t.includes("shiv") ? "dagger" : t.includes("rapier") || t.includes("foil") || t.includes("sabre") ? "rapier" : t.includes("greatsword") || t.includes("claymore") ? "greatsword" : t.includes("axe") || t.includes("halberd") || t.includes("cleaver") ? "axe" : t.includes("hammer") || t.includes("maul") ? "hammer" : t.includes("mace") || t.includes("flail") || t.includes("cudgel") || t.includes("morningstar") ? "mace" : t.includes("glaive") ? "glaive" : t.includes("spear") || t.includes("lance") || t.includes("pike") ? "spear" : "sword";
}
function Rn(e, t, n, o = !1) {
  const a = new r.Shape();
  return o ? (a.moveTo(-e * 0.5, -t * 0.45), a.quadraticCurveTo(-e * 0.18, -t * 0.14, 0, -t * 0.16), a.quadraticCurveTo(e * 0.18, -t * 0.14, e * 0.5, -t * 0.45), a.quadraticCurveTo(e * 0.62, 0, e * 0.5, t * 0.45), a.quadraticCurveTo(e * 0.18, t * 0.14, 0, t * 0.16), a.quadraticCurveTo(-e * 0.18, t * 0.14, -e * 0.5, t * 0.45), a.quadraticCurveTo(-e * 0.62, 0, -e * 0.5, -t * 0.45)) : (a.moveTo(-e * 0.12, -t * 0.22), a.lineTo(e * 0.1, -t * 0.18), a.quadraticCurveTo(e * 0.35, -t * 0.25, e * 0.62, -t * 0.5), a.quadraticCurveTo(e * 0.78, 0, e * 0.62, t * 0.5), a.quadraticCurveTo(e * 0.35, t * 0.25, e * 0.1, t * 0.18), a.lineTo(-e * 0.12, t * 0.22), a.lineTo(-e * 0.24, 0.06), a.lineTo(-e * 0.24, -0.06), a.closePath()), I0(a, n, n * 0.38);
}
function zn(e, t, n) {
  const o = new r.Shape();
  return o.moveTo(-t * 0.35, 0), o.lineTo(t * 0.35, 0), o.quadraticCurveTo(t * 0.65, e * 0.55, t * 0.22, e * 0.88), o.lineTo(0, e), o.quadraticCurveTo(-t * 0.28, e * 0.65, -t * 0.35, 0), I0(o, n, n * 0.38);
}
function Oe(e) {
  const t = new r.Group(), n = Jt(e.templateId), o = e.level ?? 0, a = e.isArtifact ?? e.templateId.startsWith("artifact_"), s = o >= 2 || a, i = o >= 1 || a, c = e.tintHex !== void 0 && o === 0 && !a ? a0(`wp_tint_${e.tintHex}`, "metal", e.tintHex, { metalness: 0.72, roughness: 0.38 }) : a0("wp_steel", "metal", 11845321, { metalness: 0.82, roughness: 0.32 }), l = a0("wp_dark_steel", "metal", 5397350, { metalness: 0.76, roughness: 0.44 }), w = a0("wp_ash_wood", "wood", 6044706, { metalness: 0.02, roughness: 0.84 }), h = a0("wp_leather_grip", "leather", 3875606, { metalness: 0.04, roughness: 0.86 }), f = s ? a0("wp_gold_trim", "metal", 14067266, { metalness: 0.86, roughness: 0.26 }) : a0("wp_bronze_trim", "metal", 10187320, { metalness: 0.76, roughness: 0.38 }), u = a ? k("wp_gem_artifact", () => new r.MeshStandardMaterial({ color: 16096779, emissive: 14251782, emissiveIntensity: 0.85, roughness: 0.18, metalness: 0.3 })) : k("wp_gem_rare", () => new r.MeshStandardMaterial({ color: 3718648, emissive: 165063, emissiveIntensity: 0.6, roughness: 0.2, metalness: 0.3 })), M = (m = 0.13, y = 0.021, v = -0.02) => {
    const _ = d(new I(y, y * 1.06, m, 10), h, [0, v, 0]), b = v - m / 2 - 0.022, G = d(
      s ? new r.OctahedronGeometry(y * 1.65, 0) : new p(y * 1.45, 10, 8),
      f,
      [0, b, 0],
      void 0,
      [1, 0.85, 0.95]
    );
    if (t.add(_, G), i)
      for (const x of [-m * 0.25, m * 0.25])
        t.add(d(new P(y * 1.08, 5e-3, 6, 12), f, [0, v + x, 0], [Math.PI / 2, 0, 0]));
  };
  if (e.templateId === "studded_gloves") {
    t.name = "studded_gloves", t.add(d(new g(0.16, 0.2, 0.1), h, [0, 0.08, 0])), t.add(d(new g(0.18, 0.065, 0.11), l, [0, -0.015, 0]));
    for (let m = 0; m < 4; m++)
      t.add(d(new p(0.03, 8, 6), h, [-0.06 + m * 0.04, 0.19, 0])), t.add(d(new p(0.012, 8, 6), c, [-0.06 + m * 0.04, 0.13, 0.055]));
    t.add(d(new p(0.045, 8, 6), h, [0.105, 0.07, 0]));
  } else if (n === "staff") {
    const m = d(new I(0.022, 0.028, 0.92, 10), w, [0, 0.06, 0]), y = d(new I(0.028, 0.028, 0.18, 10), h, [0, 0, 0]), v = d(new I(0.036, 0.026, 0.1, 10), f, [0, 0.48, 0]), _ = d(new C(0.026, 0.07, 8), l, [0, -0.43, 0], [Math.PI, 0, 0]);
    for (const x of [-1, 1]) {
      const S = d(new g(0.016, 0.13, 0.018), f, [x * 0.052, 0.56, 0], [0, 0, x * 0.25]);
      t.add(S);
    }
    const b = d(new r.OctahedronGeometry(0.078, s ? 1 : 0), a ? u : k("wp_staff_orb", () => new r.MeshStandardMaterial({ color: 6333946, emissive: 2450411, emissiveIntensity: 0.7, roughness: 0.22 })), [0, 0.6, 0]), G = new r.Object3D();
    G.name = "projectileTip", G.position.set(0, 0.64, 0), t.add(m, y, v, _, b, G), s && t.add(d(new P(0.11, 0.011, 6, 16), f, [0, 0.6, 0], [0.65, 0.3, 0]));
  } else if (n === "dagger") {
    M(0.1, 0.018, -0.02);
    const m = d(new g(0.11, 0.022, 0.036), f, [0, 0.036, 0]), y = d(j0(0.28, 0.048, 0.015, 0.095, s ? 0.014 : 0), c, [0, 0.046, 0]);
    t.add(m, y), i && t.add(d(new g(0.014, 0.12, 0.018), l, [0, 0.14, 0]));
  } else if (n === "rapier") {
    M(0.12, 0.018, -0.02);
    const m = d(new P(0.055, 0.011, 6, 14, Math.PI * 1.4), f, [0, 0.04, 0.015], [0, Math.PI / 2, -0.4]), y = d(new g(0.16, 0.018, 0.024), f, [0, 0.042, 0]), v = d(j0(0.56, 0.032, 0.012, 0.12), c, [0, 0.05, 0]);
    t.add(m, y, v);
  } else if (n === "greatsword" || n === "sword") {
    const m = n === "greatsword";
    M(m ? 0.17 : 0.12, m ? 0.022 : 0.019, m ? -0.04 : -0.02);
    const y = m ? 0.055 : 0.045, v = m ? 0.24 : 0.18, _ = d(new g(v, 0.03, 0.044), f, [0, y, 0]);
    for (const B of [-1, 1])
      t.add(d(new C(0.018, 0.045, 6), f, [B * (v * 0.5 + 0.012), y + 0.01, 0], [0, 0, -B * 1.2]));
    const b = m ? 0.72 : 0.5, G = m ? 0.095 : 0.068, x = d(j0(b, G, m ? 0.022 : 0.018, G * 1.7), c, [0, y + 0.01, 0]), S = d(new g(G * 0.24, b * 0.62, m ? 0.025 : 0.02), l, [0, y + b * 0.34, 0]);
    t.add(_, x, S), s && t.add(d(new r.OctahedronGeometry(0.024, 0), u, [0, y, 0.022]));
  } else if (n === "axe") {
    const m = d(new I(0.022, 0.025, 0.62, 10), w, [0, 0.14, 0]), y = d(new I(0.027, 0.027, 0.16, 10), h, [0, -0.02, 0]), v = d(new I(0.034, 0.032, 0.07, 10), f, [0, 0.39, 0]), _ = d(Rn(0.22, 0.21, 0.032, s), c, [0.02, 0.39, 0]), b = d(new C(0.022, 0.08, 6), l, [0, 0.48, 0]);
    t.add(m, y, v, _, b), i && t.add(d(new C(0.025, 0.06, 8), f, [0, -0.19, 0], [Math.PI, 0, 0]));
  } else if (n === "hammer") {
    const m = d(new I(0.023, 0.026, 0.64, 10), w, [0, 0.15, 0]), y = d(new I(0.028, 0.028, 0.16, 10), h, [0, -0.02, 0]), v = d(new I(0.036, 0.034, 0.09, 10), f, [0, 0.4, 0]), _ = d(new g(0.21, 0.11, 0.11), l, [0, 0.41, 0]), b = d(new g(0.04, 0.125, 0.125), c, [0.1, 0.41, 0]), G = d(new C(0.032, 0.11, 6), c, [-0.14, 0.41, 0], [0, 0, Math.PI / 2]);
    t.add(m, y, v, _, b, G), s && t.add(d(new C(0.026, 0.075, 6), f, [0, 0.5, 0]));
  } else if (n === "mace") {
    const m = d(new I(0.022, 0.024, 0.54, 10), w, [0, 0.12, 0]), y = d(new I(0.027, 0.027, 0.15, 10), h, [0, -0.02, 0]), v = d(new p(0.032, 10, 8), f, [0, -0.15, 0]), _ = d(new I(0.04, 0.032, 0.13, 10), l, [0, 0.36, 0]);
    t.add(m, y, v, _);
    const b = s ? 6 : 4;
    for (let G = 0; G < b; G++) {
      const x = G / b * Math.PI * 2, S = d(new g(0.014, 0.135, 0.055), c, [Math.sin(x) * 0.042, 0.36, Math.cos(x) * 0.042], [0, x, 0]);
      t.add(S);
    }
    t.add(d(new C(0.026, 0.07, 6), f, [0, 0.45, 0]));
  } else if (n === "spear" || n === "glaive") {
    const m = d(new I(0.02, 0.022, 0.94, 10), w, [0, 0.2, 0]), y = d(new I(0.025, 0.025, 0.18, 10), h, [0, 0, 0]), v = d(new I(0.028, 0.023, 0.08, 10), f, [0, 0.65, 0]), _ = n === "glaive" ? d(zn(0.32, 0.085, 0.018), c, [0, 0.68, 0]) : d(j0(0.26, 0.068, 0.02, 0.18), c, [0, 0.68, 0]), b = d(new C(0.022, 0.06, 6), l, [0, -0.29, 0], [Math.PI, 0, 0]);
    t.add(m, y, v, _, b);
  } else if (n === "bow") {
    const m = [[0, 0.24, -0.11], [0, 0.14, -0.03], [0, 0, 0], [0, -0.14, -0.03], [0, -0.24, -0.11]];
    for (let v = 0; v < 4; v++)
      t.add(T(w, m[v], m[v + 1], v === 0 || v === 3 ? 0.013 : 0.022, 0.022));
    t.add(d(new I(0.026, 0.026, 0.1, 10), h, [0, 0, 0])), t.add(T(k("wp_bowstring", () => new r.MeshStandardMaterial({ color: 15067115, roughness: 0.5 })), m[0], m[4], 4e-3, 4e-3, 5));
    const y = new r.Object3D();
    if (y.name = "projectileTip", y.position.set(0, 0, 0.08), t.add(y), s)
      for (const v of [m[0], m[4]])
        t.add(d(new p(0.018, 8, 6), f, v));
  }
  return e.scale && e.scale !== 1 && t.scale.setScalar(e.scale), t;
}
function Ln(e, t) {
  const n = new r.Group(), o = e >= 4 ? a0("armor_gold_trim", "metal", 13936194, { metalness: 0.84, roughness: 0.28 }) : a0("armor_bronze_trim", "metal", 10252856, { metalness: 0.72, roughness: 0.38 }), a = a0("armor_leather_strap", "leather", 4335896, { metalness: 0.04, roughness: 0.86 }), s = d(
    V([[0.105, 0.04], [0.115, 0.09], [0.145, 0.18], [0.135, 0.27], [0.085, 0.3]], 16),
    t,
    [0, 0, 0],
    void 0,
    [1.1, 1, 0.74]
  ), i = d(new P(0.105, 0.018, 8, 16), o, [0, 0.285, 0], [Math.PI / 2, 0, 0], [1.05, 0.78, 1]), c = d(new P(0.118, 0.016, 8, 16), a, [0, 0.09, 0], [Math.PI / 2, 0, 0], [1.08, 0.76, 1]), l = d(new g(0.045, 0.036, 0.025), o, [0, 0.09, 0.09]);
  n.add(s, i, c, l);
  for (const w of [-1, 1]) {
    const h = d(new p(0.072 + e * 4e-3, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), t, [w * 0.145, 0.26, 0], [0, 0, -w * 0.25], [1.05, 0.8, 0.95]);
    if (n.add(h), e >= 3) {
      const f = d(new P(0.068, 0.01, 6, 12, Math.PI), o, [w * 0.145, 0.23, 0], [0.4, w * 0.2, -w * 0.25]);
      n.add(f);
    }
  }
  return n;
}
function Dn(e, t) {
  if (!e.startsWith("artifact_")) return null;
  const n = new r.Group(), o = k("legendary_iron", () => new r.MeshStandardMaterial({ color: 4474962, metalness: 0.7, roughness: 0.45 })), a = k("legendary_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), s = k("legendary_dark", () => new r.MeshStandardMaterial({ color: 3156524, roughness: 0.8 })), i = (l, w, h, f, u, M, m = 0) => n.add(d(new g(l, w, h), f, [u, M, m])), c = (l, w, h, f, u, M, m = 0) => n.add(d(new I(l, w, h, 12), f, [u, M, m]));
  switch (e) {
    case "artifact_stormglass":
      n.add(d(V([[0, 0.025], [0.1, 0.025], [0.13, 0.09], [0.1, 0.19], [0.045, 0.26], [0.045, 0.31]], 16), t)), c(0.055, 0.05, 0.035, o, 0, 0.32), i(0.025, 0.13, 0.015, a, 0, 0.14, 0.11);
      break;
    case "artifact_gloamreaver":
      c(0.14, 0.14, 0.045, s, 0, 0.055), n.add(d(new P(0.12, 0.014, 6, 20), t, [0, 0.08, 0], [Math.PI / 2, 0, 0])), n.add(d(new P(0.065, 0.025, 6, 16, Math.PI * 1.3), t, [0, 0.085, 0], [Math.PI / 2, 0, -0.4]));
      break;
    case "artifact_governor":
      c(0.12, 0.12, 0.055, a, 0, 0.07);
      for (let l = 0; l < 8; l++) {
        const w = l * Math.PI / 4;
        n.add(d(new g(0.05, 0.055, 0.045), a, [Math.cos(w) * 0.13, 0.07, Math.sin(w) * 0.13], [0, -w, 0]));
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
      n.add(d(V([[0, 0.025], [0.07, 0.025], [0.12, 0.06], [0.15, 0.14], [0.13, 0.14], [0.1, 0.08], [0, 0.065]], 16), t));
      break;
    default:
      return null;
  }
  return n.name = `ground:${e}`, n;
}
const En = /* @__PURE__ */ new Set(["artifact_chains", "artifact_hourglass", "artifact_chalice", "artifact_horn", "artifact_bell", "artifact_lantern", "artifact_censer", "spirit_bow", "holy_tome", "cloak_of_shadows", "lore_page", "throwing_knife", "fishing_spear", "pickaxe", "throwing_bola", "smoke_bomb", "caltrops", "pack_strap", "awakening_spark", "quest_keepsake"]);
function On(e, t) {
  if (!En.has(e) && !e.startsWith("seed_") && !e.startsWith("rune_")) return null;
  const n = new r.Group();
  n.name = `ground:${e}`;
  const o = k("special_item_iron", () => new r.MeshStandardMaterial({ color: 4474962, metalness: 0.7, roughness: 0.45 })), a = k("special_item_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), s = k("special_item_dark", () => new r.MeshStandardMaterial({ color: 3156524, roughness: 0.8 })), i = (l, w, h, f, u, M, m = 0) => n.add(d(new g(l, w, h), f, [u, M, m])), c = (l, w, h, f, u, M, m = 0) => n.add(d(new I(l, w, h, 12), f, [u, M, m]));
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
      c(0.085, 0.085, 0.025, a, 0, 0.035), c(0.025, 0.035, 0.1, a, 0, 0.095), n.add(d(V([[0, 0.14], [0.06, 0.14], [0.1, 0.2], [0.11, 0.27], [0.09, 0.27], [0.07, 0.2], [0, 0.18]], 16), t));
      break;
    case "artifact_horn":
      n.add(d(new r.ConeGeometry(0.11, 0.28, 12, 1, !0), t, [0, 0.13, 0], [0, 0, -0.8])), n.add(d(new P(0.105, 0.012, 6, 16), a, [0.1, 0.23, 0], [0, 0, -0.8]));
      break;
    case "artifact_bell":
      n.add(d(V([[0, 0.04], [0.13, 0.04], [0.1, 0.09], [0.075, 0.22], [0.035, 0.26], [0, 0.26]], 16), t)), n.add(d(new P(0.035, 0.01, 6, 12), a, [0, 0.28, 0]));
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
function Wn(e, t) {
  const n = new r.Group();
  n.name = `ground:${e}`;
  const o = k("found_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), a = k("found_iron", () => new r.MeshStandardMaterial({ color: 5264734, metalness: 0.7, roughness: 0.45 })), s = k("found_dark", () => new r.MeshStandardMaterial({ color: 2762022, roughness: 0.85 })), i = k("found_clay", () => new r.MeshStandardMaterial({ color: 9198140, roughness: 0.8 })), c = (u, M, m, y, v, _) => n.add(d(new g(u, M, m), y, v, _)), l = (u, M, m, y, v, _) => n.add(d(new I(u, M, m, 14), y, v, _)), w = (u, M, m, y, v) => n.add(d(new P(u, M, 6, 18), m, y, v)), h = [Math.PI / 2, 0, 0], f = (u) => {
    l(0.15, 0.09, 0.1, i, [0, 0.07, 0]), l(0.135, 0.135, 0.015, u, [0, 0.122, 0]);
  };
  switch (e) {
    case "artifact_drain_lantern":
      l(0.12, 0.12, 0.05, o, [0, 0.04, 0]), l(0.085, 0.085, 0.17, t, [0, 0.14, 0]), l(0.05, 0.12, 0.08, o, [0, 0.26, 0]);
      for (let u = 0; u < 4; u++) l(0.011, 0.011, 0.18, o, [Math.cos(u * 1.571 + 0.78) * 0.1, 0.14, Math.sin(u * 1.571 + 0.78) * 0.1]);
      w(0.05, 0.011, a, [0, 0.33, 0]);
      break;
    case "artifact_turnkey_buckler":
      c(0.3, 0.05, 0.34, a, [0, 0.06, 0]), l(0.045, 0.045, 0.03, s, [0, 0.095, -0.03]), c(0.03, 0.03, 0.09, s, [0, 0.095, 0.05]), w(0.06, 9e-3, o, [0.17, 0.08, 0.14], h);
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
      l(0.13, 0.13, 0.025, t, [0, 0.13, 0], [1.2, 0, 0]), w(0.115, 0.01, o, [0, 0.135, 0.012], [1.2 - Math.PI / 2, 0, 0]);
      for (const u of [-0.035, 0.03]) for (let M = -1; M < 2; M++) c(0.018, 0.04, 0.012, o, [u + M * 0.022, 0.145 + u, 0.03]);
      break;
    case "glassroot_shard":
      for (const [u, M, m] of [[0, 0.32, 0.1], [-0.07, 0.21, 0.5], [0.075, 0.18, -0.55]]) n.add(d(new r.ConeGeometry(0.045, M, 6), t, [u, M / 2 + 0.01, 0], [0, 0, m]));
      break;
    case "glassroot_lamp":
      l(0.09, 0.11, 0.05, o, [0, 0.03, 0]);
      for (const [u, M, m] of [[0, 0.27, 0], [-0.045, 0.18, 0.35], [0.045, 0.18, -0.35]]) n.add(d(new r.ConeGeometry(0.04, M, 6), t, [u, 0.05 + M / 2, 0], [0, 0, m]));
      w(0.1, 0.01, o, [0, 0.13, 0], h);
      break;
    case "vigil_candle":
      l(0.12, 0.09, 0.03, o, [0, 0.03, 0]), l(0.05, 0.062, 0.2, t, [0, 0.14, 0]), l(6e-3, 6e-3, 0.04, s, [0, 0.26, 0]);
      break;
    case "wick_cordial":
      l(0.07, 0.085, 0.16, t, [0, 0.09, 0]), l(0.028, 0.05, 0.07, t, [0, 0.2, 0]), l(0.03, 0.03, 0.03, s, [0, 0.25, 0]), w(0.082, 9e-3, o, [0, 0.1, 0], h);
      break;
    case "keepers_charm":
      w(0.12, 0.012, o, [0, 0.13, 0], [Math.PI / 2 - 0.5, 0, 0]), l(0.04, 0.045, 0.12, t, [0, 0.08, 0]);
      for (const u of [0.05, 0.09]) w(0.046, 9e-3, s, [0, u, 0], h);
      l(5e-3, 5e-3, 0.035, s, [0, 0.155, 0]);
      break;
    case "stillglass_ward":
      w(0.13, 0.016, o, [0, 0.05, 0], h), n.add(d(new p(0.1, 16, 10), t, [0, 0.12, 0]));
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
  return n;
}
function Fn(e, t) {
  const n = new r.Group();
  n.name = `ground:${e}`;
  const o = k("echo_iron", () => new r.MeshStandardMaterial({ color: 5264734, metalness: 0.7, roughness: 0.45 })), a = k("echo_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), s = k("echo_dark", () => new r.MeshStandardMaterial({ color: 3483935, roughness: 0.88 })), i = k("echo_cloth", () => new r.MeshStandardMaterial({ color: 9073492, roughness: 0.95 }));
  k("echo_clay", () => new r.MeshStandardMaterial({ color: 9198140, roughness: 0.8 }));
  const c = k("echo_ember", () => new r.MeshStandardMaterial({ color: 16757335, emissive: 14835738, emissiveIntensity: 0.9, roughness: 0.5 })), l = (m, y, v, _, b, G) => n.add(d(new g(m, y, v), _, b, G)), w = (m, y, v, _, b, G) => n.add(d(new I(m, y, v, 12), _, b, G)), h = (m, y, v, _) => n.add(d(new p(m, 12, 8), y, v, void 0, _)), f = (m, y, v, _, b) => n.add(d(new P(m, y, 6, 16), v, _, b)), u = () => {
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
      l(0.17, 0.11, 0.12, o, [0, 0.065, 0]), l(0.175, 0.03, 0.125, t, [0, 0.13, 0]), w(0.02, 0.02, 0.05, a, [0.05, 0.165, 0]);
      break;
    case "oil_spitfire":
      n.add(d(V([[0, 0.02], [0.06, 0.02], [0.075, 0.07], [0.055, 0.16], [0.024, 0.2], [0.024, 0.25], [0, 0.25]], 14), t)), f(0.03, 9e-3, a, [0, 0.21, 0], M), h(0.026, c, [0, 0.265, 0]);
      break;
    case "artifact_tidestone":
      n.add(d(new r.IcosahedronGeometry(0.13, 1), t, [0, 0.12, 0], void 0, [1.15, 0.75, 0.95])), f(0.15, 0.01, a, [0, 0.09, 0], M), f(0.09, 8e-3, a, [0, 0.19, 0], M);
      break;
    case "artifact_dusk_mirror":
      w(0.13, 0.13, 0.018, t, [0, 0.19, 0], [1.25, 0, 0]), f(0.135, 0.018, a, [0, 0.19, 0], [-0.32, 0, 0]), w(0.016, 0.022, 0.13, s, [0, 0.035, 0.035], [-0.32, 0, 0]);
      break;
    case "artifact_votive":
      w(0.11, 0.07, 0.08, a, [0, 0.05, 0]), w(0.045, 0.05, 0.13, t, [0, 0.14, 0]), n.add(d(new C(0.024, 0.08, 8), c, [0, 0.245, 0]));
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
  return n;
}
const k0 = [Math.PI / 2, 0, 0], fe = () => k("worn_iron", () => new r.MeshStandardMaterial({ color: 5659492, metalness: 0.7, roughness: 0.45 })), N0 = () => k("worn_brass", () => new r.MeshStandardMaterial({ color: 11568192, metalness: 0.75, roughness: 0.35 })), Y0 = () => k("worn_dark", () => new r.MeshStandardMaterial({ color: 3089952, roughness: 0.9 })), jn = () => k("worn_sole", () => new r.MeshStandardMaterial({ color: 3877405, roughness: 0.88 })), xe = () => k("worn_bone", () => new r.MeshStandardMaterial({ color: 15327176, roughness: 0.6 })), Rt = () => k("worn_glow", () => new r.MeshStandardMaterial({ color: 16767370, emissive: 15897903, emissiveIntensity: 0.9, roughness: 0.4 })), zt = () => k("worn_pane", () => new r.MeshStandardMaterial({ color: 1520186, roughness: 0.2, metalness: 0.3 }));
function Qe() {
  const e = new r.Group();
  return {
    g: e,
    box: (t, n, o, a, s, i) => e.add(d(new g(t, n, o), a, s, i)),
    cyl: (t, n, o, a, s, i, c) => e.add(d(new I(t, n, o, 14), a, s, i, c)),
    ball: (t, n, o, a) => e.add(d(new p(t, 14, 10), n, o, void 0, a)),
    /** The top of a sphere: `cover` 0.5 is half of it. */
    dome: (t, n, o, a = 0.5, s) => e.add(d(new p(t, 16, 10, 0, Math.PI * 2, 0, Math.PI * a), n, o, void 0, s)),
    ring: (t, n, o, a, s, i) => e.add(d(new P(t, n, 8, 20), o, a, s, i)),
    cone: (t, n, o, a, s) => e.add(d(new C(t, n, 10), o, a, s))
  };
}
function Qt(e, t) {
  const n = Qe();
  switch (e) {
    case "helm_diver":
      n.dome(0.19, t, [0, 0, 0], 0.72), n.ring(0.078, 0.018, N0(), [0, 0.01, 0.178]), n.cyl(0.074, 0.074, 0.03, zt(), [0, 0.01, 0.178], k0), n.ring(0.165, 0.022, N0(), [0, -0.115, 0], k0), n.cyl(0.02, 0.028, 0.05, N0(), [0, 0.2, 0]);
      break;
    case "cap_lamplighter":
      n.dome(0.172, t, [0, 0.03, 0], 0.5, [1.04, 0.8, 1.08]), n.cyl(0.13, 0.14, 0.016, Y0(), [0, 0.04, 0.115], [0.18, 0, 0], [1, 1, 0.8]), n.box(0.05, 0.06, 0.04, N0(), [0, 0.105, 0.155]), n.ball(0.021, Rt(), [0, 0.105, 0.18]);
      break;
    case "hat_watchman":
      n.dome(0.172, t, [0, 0.03, 0], 0.5, [1, 0.95, 1]), n.cyl(0.19, 0.285, 0.045, t, [0, 0.035, 0]), n.ring(0.178, 0.011, N0(), [0, 0.066, 0], k0);
      break;
    case "helm_pit":
      n.dome(0.176, t, [0, 0.015, 0], 0.52), n.box(0.034, 0.03, 0.3, Y0(), [0, 0.18, 0]), n.ring(0.175, 0.014, Y0(), [0, 0.015, 0], k0), n.cyl(0.042, 0.036, 0.04, fe(), [0, 0.085, 0.175], k0), n.ball(0.03, Rt(), [0, 0.085, 0.19], [1, 1, 0.5]);
      break;
    case "circlet_rodwright":
      n.ring(0.158, 0.013, t, [0, 0.055, 0], k0), n.g.add(d(new r.OctahedronGeometry(0.036), t, [0, 0.085, 0.158]));
      for (const o of [-0.08, 0.08]) n.cone(0.012, 0.055, t, [o, 0.09, 0.135]);
      break;
    case "mask_court":
      n.g.add(d(new p(0.163, 18, 12, Math.PI * 0.14, Math.PI * 0.72, Math.PI * 0.3, Math.PI * 0.4), xe(), [0, 0, 6e-3]));
      for (const o of [-0.055, 0.055]) n.ball(0.024, zt(), [o, 0.015, 0.152], [1.25, 0.6, 0.5]);
      n.cone(0.02, 0.05, xe(), [0, -0.02, 0.17], [1.3, 0, 0]), n.ring(0.158, 8e-3, t, [0, 0.03, 0], k0);
      break;
    case "veil_ash":
      n.dome(0.176, t, [0, 0.01, -5e-3], 0.5), n.g.add(d(new I(0.176, 0.225, 0.22, 24, 1, !0, 0.75, Math.PI * 2 - 1.5), Dt(t), [0, -0.09, -0.01])), n.ring(0.172, 0.012, Y0(), [0, 0.06, 0], k0);
      break;
    case "hood_gloam":
      n.g.add(d(new p(0.19, 20, 14, Math.PI / 2 + 0.66, Math.PI * 2 - 1.32, 0, Math.PI * 0.8), Dt(t), [0, 0.015, -0.025], void 0, [1.02, 1.04, 1.12])), n.cone(0.09, 0.2, t, [0, 0.13, -0.15], [-0.9, 0, 0]), n.ball(0.145, k("worn_shadow", () => new r.MeshBasicMaterial({ color: 460300 })), [0, 0, 0.012]);
      break;
    default:
      return null;
  }
  return n.g;
}
const Lt = /* @__PURE__ */ new WeakMap();
function Dt(e) {
  let t = Lt.get(e);
  return t || (t = e.clone(), t.side = r.DoubleSide, Lt.set(e, t)), t;
}
function Mt(e, t) {
  const n = Qe(), o = e === "gauntlets_tanner" || e === "mitts_furnace" || e === "gloves_linesman", a = o ? 0.056 : 0.05;
  n.ball(a, t, [0, 4e-3, 0], [1, 0.95, 0.85]);
  for (let s = 0; s < 4; s++) n.ball(a * 0.36, t, [(s - 1.5) * a * 0.52, -a * (s === 0 || s === 3 ? 0.95 : 1.1), 0.012], [0.85, 1.7, 1]);
  if (n.ball(a * 0.36, t, [a * 0.95, -a * 0.25, 0.022], [0.85, 1.6, 1]), n.cyl(o ? 0.068 : 0.054, 0.048, o ? 0.075 : 0.05, t, [0, 0.055, -0.012], [-0.3, 0, 0]), e === "mitts_rimed" && n.ring(0.055, 0.014, xe(), [0, 0.078, -0.02], [Math.PI / 2 - 0.3, 0, 0]), e === "mitts_furnace" && n.box(0.07, 0.05, 0.02, Y0(), [0, 0, 0.045]), e === "wraps_fighter") for (const s of [-0.02, 0.012, 0.045]) n.ring(0.053, 7e-3, xe(), [0, s, 0], [Math.PI / 2 + 0.25, 0, 0]);
  if (e === "gloves_linesman" && n.ring(0.066, 9e-3, N0(), [0, 0.085, -0.022], [Math.PI / 2 - 0.3, 0, 0]), e === "grips_pikeman" && n.box(0.085, 0.026, 0.03, fe(), [0, -0.012, 0.036]), e === "gloves_cutpurse") for (const s of [-0.025, 0, 0.025]) n.ball(0.014, xe(), [s, -0.078, 0.014]);
  if (e === "gloves_herbalist") for (const s of [-0.02, 0.02]) n.cone(0.014, 0.05, t, [s, 0.1, 0.02], [0.5, 0, s * 12]);
  return n.g;
}
function en(e, t) {
  const n = Qe();
  if (e === "sandals_pilgrim") {
    n.box(0.1, 0.018, 0.17, jn(), [0, -0.082, 0.026]);
    for (const a of [0, 0.055]) n.ring(0.052, 9e-3, t, [0, -0.052, a], void 0, [1, 0.75, 1]);
    return n.ring(0.056, 8e-3, t, [0, 0, 0], k0), n.g;
  }
  const o = e === "waders_cistern" ? 0.15 : e === "slippers_duelling" ? 0 : 0.085;
  if (n.ball(0.058, t, [0, -0.052, 0.034], [0.98, 0.62, 1.55]), o && n.cyl(o > 0.1 ? 0.074 : 0.066, 0.056, o, t, [0, o / 2 - 0.04, 0]), (e === "boots_hobnailed" || e === "boots_sapper") && n.box(0.108, e === "boots_sapper" ? 0.032 : 0.02, 0.176, e === "boots_sapper" ? t : fe(), [0, -0.084, 0.028]), e === "boots_hobnailed" && n.ball(0.034, fe(), [0, -0.055, 0.1], [1.2, 0.8, 0.8]), e === "boots_courier") for (const a of [-1, 1]) n.cone(0.026, 0.11, xe(), [a * 0.078, 0.03, -0.035], [-0.9, 0, a * -0.5]);
  return e === "boots_gravedigger" && n.ring(0.066, 0.012, Y0(), [0, 0.04, 0], k0), e === "waders_cistern" && n.ring(0.074, 0.01, Y0(), [0, 0.108, 0], k0), e === "soles_soft" && n.ring(0.066, 0.014, t, [0, 0.03, 0], k0), e === "slippers_duelling" && n.ball(0.016, N0(), [0, -0.022, 0.085]), n.g;
}
function Hn(e, t, n) {
  const o = new r.Group();
  if (o.name = `ground:${e}`, t === "head") {
    const s = Qt(e, n);
    return s ? (s.position.y = e === "helm_diver" ? 0.15 : e === "mask_court" ? 0.13 : 0.1, e === "mask_court" && (s.rotation.x = -0.35), s.scale.setScalar(0.92), o.add(s), o) : null;
  }
  if (t === "hands" || t === "feet") {
    for (const s of [-1, 1]) {
      const i = t === "hands" ? Mt(e, n) : en(e, n);
      t === "hands" ? (i.position.set(s * 0.085, 0.075, s * 0.02), i.rotation.set(-1.15, s * 0.25, 0)) : (i.position.set(s * 0.085, 0.13, s * 0.02 - 0.03), i.rotation.y = s * 0.16), i.scale.setScalar(1.35), o.add(i);
    }
    return o;
  }
  const a = Qe();
  switch (e) {
    case "artifact_rimeheart":
      a.g.add(d(new r.IcosahedronGeometry(0.105, 0), n, [-0.035, 0.19, 0], [0.3, 0.2, 0])), a.g.add(d(new r.IcosahedronGeometry(0.085, 0), n, [0.06, 0.175, 0.01], [0.6, 0.9, 0])), a.cone(0.085, 0.16, n, [5e-3, 0.085, 0], [Math.PI, 0, 0]);
      break;
    case "artifact_coilspring":
      for (let s = 0; s < 5; s++) a.ring(0.085 - s * 8e-3, 0.013, n, [0, 0.05 + s * 0.045, 0], [Math.PI / 2 + 0.14, 0, 0]);
      a.cyl(0.016, 0.016, 0.28, fe(), [0, 0.15, 0]), a.ball(0.03, N0(), [0, 0.3, 0]);
      break;
    case "artifact_adderstone":
      a.ring(0.085, 0.052, k("worn_pebble", () => new r.MeshStandardMaterial({ color: 6253394, roughness: 0.75 })), [0, 0.13, 0], [0.25, 0, 0], [1.1, 0.95, 0.8]), a.ring(0.052, 0.01, n, [0, 0.142, 0.03], [0.25, 0, 0]), a.ring(0.1, 7e-3, Y0(), [0, 0.225, 0]);
      break;
    case "artifact_still_head":
      a.ball(0.1, n, [0, 0.12, 0], [1, 0.85, 1]), a.cyl(0.026, 0.055, 0.1, n, [0, 0.23, 0]), a.cyl(0.014, 0.024, 0.2, n, [0.09, 0.235, 0], [0, 0, -1.95]), a.ring(0.098, 0.01, fe(), [0, 0.075, 0], k0);
      break;
    case "artifact_gallows_token":
      a.cyl(0.115, 0.115, 0.024, k("worn_lead", () => new r.MeshStandardMaterial({ color: 8357263, metalness: 0.4, roughness: 0.6 })), [0, 0.14, 0], [1.2, 0, 0]), a.ring(0.115, 0.013, n, [0, 0.14, 0], [-0.37, 0, 0]), a.box(0.016, 0.12, 0.012, n, [-0.03, 0.142, 0.018], [-0.37, 0, 0]), a.box(0.075, 0.016, 0.012, n, [0, 0.195, -2e-3], [-0.37, 0, 0]);
      break;
    case "artifact_plumb_bob":
      a.cone(0.062, 0.17, n, [0, 0.12, 0], [Math.PI, 0, 0]), a.cyl(0.03, 0.062, 0.035, N0(), [0, 0.222, 0]), a.ring(0.022, 7e-3, fe(), [0, 0.258, 0]), a.cyl(4e-3, 4e-3, 0.1, Y0(), [0, 0.32, 0]);
      break;
    default:
      return null;
  }
  return o.add(a.g), o;
}
const he = 0.6, ae = 0.4, b0 = 0.032, ge = 0.035, Fe = 0.3, oe = he + 0.012, P0 = ae + 0.012, R0 = 0.03, Xe = 0.1, Vn = 0.022, be = 0.024, E0 = 0.185, $n = [Fe, -ae / 2 - 6e-3], Ze = -1.82, tn = -0.82, L0 = (P0 * P0 / 4 + Xe * Xe) / (2 * Xe), z0 = Math.asin(P0 / 2 / L0), g0 = 6e-3 + ae / 2, Un = R0 + Xe - L0, we = 0.16, Ke = 0.4, nn = 0.5, sa = we + Ke + nn, ra = we + 0.05;
function ia(e) {
  if (e <= 0) return 0;
  const t = -0.06;
  if (e < we) {
    const a = e / we;
    return t * (a * a * (3 - 2 * a)) + Math.sin(a * Math.PI) * -0.012;
  }
  const n = -0.07;
  if (e < we + Ke) {
    const a = (e - we) / Ke, s = a * a * (2 - a);
    return t + (Ze + n - t) * s;
  }
  const o = e - we - Ke;
  return o >= nn ? Ze : Ze + n * Math.exp(-7 * o) * Math.cos(o * 19);
}
let Ue = null;
function Et(e, t, n) {
  const o = Math.PI * 2;
  return Math.sin(o * (e * 2 + n * 0.37) + Math.sin(o * (t * 1 + n)) * 1.3) * 0.5 + Math.sin(o * (e * 5 + t * 1 + n * 1.7)) * 0.3 + Math.sin(o * (e * 11 - t * 2 + n * 2.3)) * 0.2;
}
function qn() {
  if (Ue) return Ue;
  const e = 256, t = 256, n = new Uint8Array(e * t * 4), o = new Uint8Array(e * t * 4), a = new Float32Array(e * t), s = new Float32Array(e * t);
  let i = 7;
  const c = () => (i = i * 16807 % 2147483647) / 2147483647, l = Array.from({ length: 5 }, () => ({ u: c(), v: c(), r: 0.025 + c() * 0.03 })), w = new Float32Array(t);
  for (let f = 0; f < t; f++) w[f] = c();
  for (let f = 0; f < 2; f++) for (let u = 0; u < t; u++) w[u] = (w[u] * 2 + w[(u + 1) % t] + w[(u + t - 1) % t]) / 4;
  for (let f = 0; f < t; f++)
    for (let u = 0; u < e; u++) {
      const M = u / e, m = f / t;
      let y = Et(M, m, 1) * 6e-3 + Et(M * 0.5, m, 4) * 4e-3, v = 0;
      for (const L of l) {
        let O = M - L.u, D = m - L.v;
        O -= Math.round(O), D -= Math.round(D);
        const A = Math.hypot(O * 0.45, D);
        if (A < L.r * 3) {
          const z = Math.max(0, 1 - A / (L.r * 3));
          y += (D >= 0 ? 1 : -1) * z * z * L.r * 0.7, A < L.r * 0.45 && (v = Math.max(v, 1 - A / (L.r * 0.45)));
        }
      }
      const _ = m + y, b = w[(Math.floor(_ * t) % t + t) % t], G = Math.pow(Math.abs(Math.sin(_ * 19 * Math.PI + b * 2.2)), 14), x = Math.sin(Math.PI * 2 * m * 3 + 0.7) * 0.5 + Math.sin(Math.PI * 2 * m * 7 + 2.1) * 0.25, S = c(), B = 0.8 + x * 0.07 + (b - 0.5) * 0.22 - G * 0.13 - v * 0.3 + (S - 0.5) * 0.04;
      s[f * e + u] = B, a[f * e + u] = 0.6 + (b - 0.5) * 0.3 - G * 0.25 - v * 0.2 + (S - 0.5) * 0.05;
    }
  for (let f = 0; f < 46; f++) {
    const u = c() * e, M = c() * t, m = 8 + c() * 40, y = (c() - 0.5) * 0.9, v = c() < 0.7;
    for (let _ = 0; _ < m; _++) {
      const b = Math.floor(u + Math.cos(y) * _ + e) % e, x = Math.floor(M + Math.sin(y) * _ + t) % t * e + b;
      s[x] += v ? 0.1 : -0.1, a[x] -= 0.18;
    }
  }
  for (let f = 0; f < t; f++) {
    const u = (f + t - 1 & t - 1) * e, M = f * e, m = (f + 1 & t - 1) * e;
    for (let y = 0; y < e; y++) {
      const v = M + y, _ = v * 4, b = s[v] < 0 ? 0 : s[v] > 1 ? 1 : s[v];
      n[_] = 255 * b + 0.5 | 0, n[_ + 1] = 255 * b * 0.93 + 0.5 | 0, n[_ + 2] = 255 * b * 0.84 + 0.5 | 0, n[_ + 3] = 255;
      const G = y + e - 1 & e - 1, x = y + 1 & e - 1, S = (a[M + G] - a[M + x]) * 2.2, B = (a[u + y] - a[m + y]) * 2.2, L = 1 / Math.sqrt(S * S + B * B + 1);
      o[_] = (S * L * 0.5 + 0.5) * 255 + 0.5 | 0, o[_ + 1] = (B * L * 0.5 + 0.5) * 255 + 0.5 | 0, o[_ + 2] = (L * 0.5 + 0.5) * 255 + 0.5 | 0, o[_ + 3] = 255;
    }
  }
  const h = (f, u) => {
    const M = new r.DataTexture(f, e, t, r.RGBAFormat);
    return M.wrapS = M.wrapT = r.RepeatWrapping, M.magFilter = r.LinearFilter, M.minFilter = r.LinearMipmapLinearFilter, M.generateMipmaps = !0, M.anisotropy = 4, u && (M.colorSpace = r.SRGBColorSpace), M.needsUpdate = !0, M;
  };
  return Ue = { map: h(n, !0), normal: h(o, !1) }, Ue;
}
function Nn() {
  const e = qn();
  return {
    oak: k("chest_oak", () => new r.MeshStandardMaterial({ color: 8808522, map: e.map, normalMap: e.normal, normalScale: new r.Vector2(0.55, 0.55), roughness: 0.82 })),
    darkOak: k("chest_oak_dark", () => new r.MeshStandardMaterial({ color: 5126696, map: e.map, normalMap: e.normal, normalScale: new r.Vector2(0.45, 0.45), roughness: 0.9 })),
    // forged iron, blackened and dull: enough metalness to catch a torch, rough enough not to shine
    iron: k("chest_iron", () => new r.MeshStandardMaterial({ color: 5592666, metalness: 0.6, roughness: 0.5 })),
    // weathered bronze, not polished gold
    bronze: k("chest_bronze", () => new r.MeshStandardMaterial({ color: 9861194, metalness: 0.68, roughness: 0.42 })),
    hole: k("chest_keyhole", () => new r.MeshBasicMaterial({ color: 657414 }))
  };
}
function Yn() {
  return {
    flesh: k("mimic_flesh", () => new r.MeshStandardMaterial({ color: 3804436, roughness: 0.4 })),
    gum: k("mimic_gum", () => new r.MeshStandardMaterial({ color: 8005168, roughness: 0.34 })),
    tongue: k("mimic_tongue2", () => new r.MeshStandardMaterial({ color: 9316918, roughness: 0.3 })),
    tooth: k("mimic_tooth", () => new r.MeshStandardMaterial({ color: 13812894, roughness: 0.45 })),
    eye: k("mimic_eye", () => new r.MeshStandardMaterial({ color: 16734780, emissive: 14168092, emissiveIntensity: 1.3, roughness: 0.3 }))
  };
}
function pt(e, t, n) {
  const o = e.attributes.position, a = e.attributes.normal, s = new Float32Array(o.count * 2), i = n * 0.618 % 1, c = n * 0.371 % 1;
  for (let l = 0; l < o.count; l++) {
    const w = [o.getX(l), o.getY(l), o.getZ(l)], h = [Math.abs(a.getX(l)), Math.abs(a.getY(l)), Math.abs(a.getZ(l))], f = t === "x" ? 0 : 2, u = t === "x" ? 2 : 0, M = h[1] >= h[u] ? w[u] : w[1];
    s[l * 2] = w[f] / 0.62 + i, s[l * 2 + 1] = M / 0.26 + c;
  }
  return e.setAttribute("uv", new r.BufferAttribute(s, 2)), e;
}
function J(e, t, n = 0, o = 0, a = 0) {
  const s = new r.Mesh(e, t);
  return s.position.set(n, o, a), s;
}
function ye(e, t, n, o, a, s, i, c, l) {
  const w = new g(t, n, o);
  return w.translate(a, s, i), J(pt(w, c, l), e);
}
function je(e, t) {
  return [g0 + Math.sin(e) * t, Un + Math.cos(e) * t];
}
function lt(e, t, n, o, a, s, i) {
  const c = Math.max(3, Math.ceil((t - e) / 0.07)), l = new r.Shape();
  i = Math.max(i, 8e-4);
  const w = i;
  for (let f = 0; f <= c; f++) {
    const u = e + w / o + (t - e - 2 * w / o) * f / c, [M, m] = je(u, o - w);
    f === 0 ? l.moveTo(M, m) : l.lineTo(M, m);
  }
  for (let f = c; f >= 0; f--) {
    const u = e + w / n + (t - e - 2 * w / n) * f / c, [M, m] = je(u, n + w);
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
  return h.translate(0, 0, -(a - 2 * i) / 2), h.rotateY(-Math.PI / 2), h.translate(s, 0, 0), Xn(h);
}
function Xn(e) {
  e.deleteAttribute("uv");
  const t = Zt(e, 0.6);
  return e.dispose(), t;
}
function Zn(e, t) {
  const o = new r.Shape(), a = g0 - P0 / 2 + 4e-3, s = g0 + P0 / 2 - 4e-3;
  o.moveTo(a, 4e-3), o.lineTo(s, 4e-3);
  const i = 14;
  for (let l = 0; l <= i; l++) {
    const w = z0 - 2 * z0 * l / i, [h, f] = je(w, L0 - 4e-3);
    o.lineTo(Math.min(s, Math.max(a, h)), Math.max(R0, f));
  }
  o.closePath();
  const c = new r.ExtrudeGeometry(o, { depth: e - 2 * 4e-3, bevelEnabled: !0, bevelThickness: 4e-3, bevelSize: 4e-3, bevelSegments: 1, curveSegments: 1 });
  return c.translate(0, 0, -0.016 / 2), c.rotateY(-Math.PI / 2), c.translate(t, 0, 0), Zt(c, 0.6);
}
const Kn = () => new r.SphereGeometry(65e-4, 7, 3, 0, Math.PI * 2, 0, Math.PI / 2);
function ee(e, t, n, o, a) {
  const s = new r.Mesh(Kn(), e);
  return s.position.set(t, n, o), a === "z+" ? s.rotation.x = Math.PI / 2 : a === "z-" ? s.rotation.x = -Math.PI / 2 : a === "x+" ? s.rotation.z = -Math.PI / 2 : a === "x-" && (s.rotation.z = Math.PI / 2), s;
}
function Ot(e) {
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
      for (const w of Object.keys(l.attributes)) w !== "position" && w !== "normal" && w !== "uv" && l.deleteAttribute(w);
      return l.attributes.uv || l.setAttribute("uv", new r.BufferAttribute(new Float32Array(l.attributes.position.count * 2), 2)), l.applyMatrix4(c.matrix), l;
    }), s = Jn(a);
    for (const c of o)
      e.remove(c), c.geometry.dispose();
    for (const c of a) c.dispose();
    const i = new r.Mesh(s, n);
    i.castShadow = !0, i.receiveShadow = !0, e.add(i);
  }
}
function Jn(e) {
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
function on(e = {}) {
  const t = Nn(), n = new r.Group();
  n.name = "chest";
  const o = new r.Group(), a = he / 2, s = ae / 2, i = Fe - ge;
  let c = 1;
  o.add(ye(t.darkOak, he + 0.03, 0.026, ae + 0.03, 0, 0.022, 0, "x", c++));
  for (const S of [-1, 1]) for (const B of [-1, 1]) o.add(ye(t.darkOak, 0.075, 0.03, 0.075, S * (a - 0.02), 0.015, B * (s - 0.02), "x", c++));
  o.add(ye(t.darkOak, he - 2 * b0, 0.022, ae - 2 * b0, 0, ge + 0.011, 0, "x", c++));
  const l = 3, w = 3e-3, h = (i - w * (l - 1)) / l;
  for (let S = 0; S < l; S++) {
    const B = ge + h / 2 + S * (h + w);
    for (const L of [-1, 1]) o.add(ye(t.oak, he, h, b0, 0, B, L * (s - b0 / 2), "x", c++));
    for (const L of [-1, 1]) o.add(ye(t.oak, b0, h, ae - 2 * b0 + 2e-3, L * (a - b0 / 2), B, 0, "z", c++));
  }
  const f = 4e-3, u = 0.05;
  for (const S of [-1, 1]) for (const B of [-1, 1]) {
    o.add(J(new g(u, i + 4e-3, f), t.iron, S * (a - u / 2 + 2e-3), ge + i / 2, B * (s + f / 2))), o.add(J(new g(f, i + 4e-3, u), t.iron, S * (a + f / 2), ge + i / 2, B * (s - u / 2 + 2e-3)));
    for (const L of [0.07, 0.165, 0.26])
      o.add(ee(t.iron, S * (a - u / 2 + 6e-3), L, B * (s + f), B > 0 ? "z+" : "z-")), o.add(ee(t.iron, S * (a + f), L, B * (s - u / 2 + 6e-3), S > 0 ? "x+" : "x-"));
  }
  for (const S of [-1, 1]) for (const B of [-1, 1]) {
    o.add(J(new g(0.032, i, f), t.iron, S * E0, ge + i / 2, B * (s + f / 2)));
    for (const L of [0.075, 0.17]) o.add(ee(t.iron, S * E0, L, B * (s + f), B > 0 ? "z+" : "z-"));
  }
  o.add(J(new g(he - 0.1, 0.014, f), t.iron, 0, Fe - 9e-3, s + f / 2));
  const M = 0.238;
  o.add(J(new g(0.082, 0.088, 8e-3), t.bronze, 0, M, s + 6e-3)), o.add(J(new I(0.041, 0.041, 8e-3, 18, 1, !1, -Math.PI / 2, Math.PI), t.bronze, 0, M - 0.044, s + 6e-3)), o.children[o.children.length - 1].rotation.x = Math.PI / 2;
  for (const S of [-1, 1]) for (const B of [-1, 1]) o.add(ee(t.bronze, S * 0.03, M + B * 0.033, s + 0.01, "z+"));
  o.add(J(new I(9e-3, 9e-3, 4e-3, 10), t.hole, 0, M - 0.01, s + 0.0105)), o.children[o.children.length - 1].rotation.x = Math.PI / 2, o.add(J(new r.BoxGeometry(7e-3, 0.02, 4e-3), t.hole, 0, M - 0.024, s + 0.0105)), o.add(J(new g(0.012, 0.022, 0.016), t.iron, 0, Fe - 0.026, s + 0.014));
  const [m, y] = $n;
  for (const S of [-1, 1]) {
    o.add(J(new g(0.05, 0.07, f), t.iron, S * E0, m - 0.036, -s - f / 2 - 1e-3));
    for (const B of [-0.022, 0.022]) {
      const L = J(new I(0.0105, 0.0105, 0.018, 10), t.iron, S * E0 + B, m, y);
      L.rotation.z = Math.PI / 2, o.add(L);
    }
    o.add(ee(t.iron, S * E0, m - 0.05, -s - f - 1e-3, "z-"));
  }
  const v = new r.Group();
  v.name = "chestLid", v.position.set(0, m, y);
  const _ = oe - 2 * be;
  for (const S of [g0 - P0 / 2 + b0 / 2, g0 + P0 / 2 - b0 / 2]) v.add(ye(t.oak, _ + 2e-3, R0, b0, 0, R0 / 2, S, "x", c++));
  const b = 5, G = 35e-4 / L0;
  for (let S = 0; S < b; S++) {
    const B = -z0 + 2 * z0 * S / b + G / 2, L = -z0 + 2 * z0 * (S + 1) / b - G / 2, O = lt(B, L, L0 - Vn, L0, _ + 4e-3, 0, 3e-3);
    v.add(J(pt(O, "x", c++), t.oak));
  }
  for (const S of [-1, 1]) {
    v.add(J(pt(Zn(be, S * (oe / 2 - be / 2)), "z", c++), t.oak)), v.add(J(lt(-z0 - 0.02, z0 + 0.02, L0 - 0.03, L0 + 4e-3, f + 2e-3, S * (oe / 2 + 1e-3), 0), t.iron));
    for (const B of [-0.6, 0, 0.6].map((L) => L * z0)) {
      const [L, O] = je(B, L0 - 0.015);
      v.add(ee(t.iron, S * (oe / 2 + 4e-3), O, L, S > 0 ? "x+" : "x-"));
    }
    for (const B of [g0 - P0 / 2 - f / 2, g0 + P0 / 2 + f / 2]) v.add(J(new g(0.05, R0 + 4e-3, f), t.iron, S * (oe / 2 - 0.023), R0 / 2, B));
  }
  for (const S of [-1, 1]) {
    v.add(J(lt(-z0 - 0.015, z0 + 0.015, L0 - 1e-3, L0 + 45e-4, 0.032, S * E0, 0), t.iron)), v.add(J(new g(0.032, R0 + 4e-3, f), t.iron, S * E0, R0 / 2, g0 + P0 / 2 + f / 2)), v.add(J(new g(0.032, R0 + 4e-3, f), t.iron, S * E0, R0 / 2, g0 - P0 / 2 - f / 2));
    const B = J(new I(0.0105, 0.0105, 0.024, 10), t.iron, S * E0, 0, 0);
    B.rotation.z = Math.PI / 2, v.add(B), v.add(J(new g(0.024, f, 0.014), t.iron, S * E0, 4e-3, 6e-3));
    for (const L of [-0.75, -0.25, 0.25, 0.75].map((O) => O * z0)) {
      const [O, D] = je(L, L0 + 45e-4), A = ee(t.iron, S * E0, D, O, "y+");
      A.rotation.x = L, v.add(A);
    }
  }
  const x = g0 + P0 / 2;
  return v.add(J(new g(0.034, 0.064, 6e-3), t.bronze, 0, R0 - 0.03, x + 7e-3)), v.add(J(new g(0.014, 0.012, 7e-3), t.hole, 0, -0.026, x + 75e-4)), v.add(ee(t.bronze, 0, R0 - 0.01, x + 0.01, "z+")), e.mouth && Qn(o, v, e.eyeMat), Ot(o), Ot(v), n.add(o, v), n.userData.chestLid = v, { root: n, lid: v };
}
function Qn(e, t, n) {
  const o = Yn(), a = he / 2 - b0, s = ae / 2 - b0;
  let i = 3;
  const c = () => (i = (i * 9301 + 49297) % 233280) / 233280, l = (b, G, x, S, B, L, O, D = 0) => {
    const A = J(new p(G, 14, 10), b, x, S, B);
    return A.scale.set(...L), A.rotation.x = D, O.add(A), A;
  };
  l(o.flesh, 0.2, 0, 0.13, 0, [a / 0.2, 0.42, s / 0.2], e);
  const w = 0.02, h = Fe - 0.012, f = J(new I(w, w, a * 2 - 0.01, 10), o.gum, 0, h, s - 0.012);
  f.rotation.z = Math.PI / 2, f.scale.set(1, 1, 0.8), e.add(f);
  for (const b of [-1, 1]) {
    const G = J(new I(w, w, s * 1.7, 10), o.gum, b * (a - 0.012), h, 0.01);
    G.rotation.x = Math.PI / 2, e.add(G);
  }
  const u = (b, G, x, S, B, L, O, D = 0) => {
    const A = J(new r.ConeGeometry(L, B, 6), o.tooth, G, x + (O ? -B / 2 : B / 2), S);
    O && (A.rotation.x = Math.PI), A.rotation.z = D, b.add(A);
    const z = J(new r.SphereGeometry(L * 1.7, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), o.gum, G, x, S);
    z.scale.set(1, 0.6, 1), b.add(z);
  };
  for (let b = 0; b < 9; b++) {
    if (b === 4) continue;
    const G = -a + 0.03 + b * (a * 2 - 0.06) / 8, x = b === 0 || b === 8 || b === 3 || b === 5;
    u(e, G, h + 8e-3, s - 0.012, x ? 0.07 : 0.04 + c() * 0.018, x ? 0.016 : 0.011, !1, (c() - 0.5) * 0.3);
  }
  for (const b of [-1, 1]) for (let G = 0; G < 3; G++) u(e, b * (a - 0.012), h + 8e-3, -0.09 + G * 0.09, 0.035 + c() * 0.015, 0.01, !1, b * 0.15);
  const M = new r.CatmullRomCurve3([
    new r.Vector3(0.01, 0.2, -0.09),
    new r.Vector3(0.015, 0.25, 0),
    new r.Vector3(0.02, 0.3, 0.1),
    new r.Vector3(0.02, 0.322, 0.185),
    new r.Vector3(0.025, 0.3, 0.225),
    new r.Vector3(0.03, 0.255, 0.235)
  ]), m = 14;
  for (let b = 0; b <= m; b++) {
    const G = b / m, x = M.getPointAt(G), S = M.getTangentAt(G), B = 0.085 - 0.045 * G, L = J(new r.SphereGeometry(B, 12, 8), o.tongue, x.x, x.y, x.z);
    L.scale.set(1, 0.38, 0.9), L.rotation.x = -Math.atan2(S.y, S.z), e.add(L);
  }
  l(o.flesh, 0.2, 0, 0.058, g0, [(oe / 2 - be) / 0.2, 0.22, 0.15 / 0.2], t);
  const y = g0 + P0 / 2 - b0 - 0.01, v = J(new I(w, w, oe - 2 * be - 0.01, 10), o.gum, 0, 4e-3, y);
  v.rotation.z = Math.PI / 2, t.add(v);
  for (const b of [-1, 1]) {
    const G = J(new I(w * 0.9, w * 0.9, P0 * 0.75, 10), o.gum, b * (oe / 2 - be - 0.01), 4e-3, g0 + 0.02);
    G.rotation.x = Math.PI / 2, t.add(G);
  }
  for (let b = 0; b < 8; b++) {
    const G = -a + 0.05 + b * (a * 2 - 0.1) / 7, x = b === 1 || b === 6;
    u(t, G, -4e-3, y + 4e-3, x ? 0.075 : 0.042 + c() * 0.02, x ? 0.016 : 0.011, !0, (c() - 0.5) * 0.3);
  }
  const _ = n ?? o.eye;
  for (const b of [-1, 1])
    l(o.gum, 0.03, b * 0.1, 0.03, g0 - 0.03, [1.25, 0.7, 1.1], t), l(_, 0.021, b * 0.1, 0.016, g0 - 0.026, [1, 0.85, 1], t);
}
const E = (e, t, n = 0.7, o = 0, a = {}) => k(`mm_${e}`, () => new r.MeshStandardMaterial({ color: t, roughness: n, metalness: o, ...a })), $ = (e, t = 1.4) => k(`mm_glow_${e}_${t}`, () => new r.MeshStandardMaterial({ color: e, emissive: e, emissiveIntensity: t, roughness: 0.4 })), Y = () => k("mm_void", () => new r.MeshBasicMaterial({ color: 460812 })), A0 = () => E("steel", 11450564, 0.32, 0.78), t0 = () => E("dark_iron", 3883080, 0.48, 0.7), C0 = () => E("gold", 14725184, 0.26, 0.85), o0 = () => E("leather", 4861725, 0.86), p0 = () => E("dark_cloth", 2367530, 0.92), de = () => E("wood", 5978654, 0.85), c0 = () => E("skin", 14264712, 0.72), h0 = () => E("bone", 15262415, 0.62), le = () => E("tooth", 16315363, 0.35), ht = () => E("stone", 7038560, 0.95), x0 = (e, t) => e ? new r.Color(e).getHex() : t;
function F(e) {
  e(-1), e(1);
}
function W0(e, t, n, o, a = {}, s) {
  const i = a.x ?? 0.085, c = a.hip ?? 0.34, l = a.knee ?? 0.18, w = a.r ?? 0.05, h = a.bend ?? 0.025, f = a.spread ?? 0.01, u = a.stride ?? 0;
  F((M) => {
    const m = e.children.length, y = u * M, v = [M * (i + f * 0.5), l, y + h], _ = [M * (i + f), 0.07, y];
    e.add(...U(t, [M * i, c, 0], v, w, w * 0.86)), e.add(T(n, v, _, w * 0.86, w * 0.7)), e.add(d(new p(w * 1, 12, 8), o, [_[0], 0.042, y + 0.028], void 0, [0.95, 0.72, 1.55])), s?.attach(M < 0 ? "legL" : "legR", [M * i, c, 0], e.children.slice(m));
  });
}
function te(e, t, n, o, a, s = 6) {
  const i = n.length - 1;
  for (let c = 0; c < i; c++) e.add(T(t, n[c], n[c + 1], o + (a - o) * c / i, o + (a - o) * (c + 1) / i, s));
}
function F0(e, t, n, o = 18) {
  const a = V(e, o, t / 2, Math.PI * 2 - t), s = a.attributes.position;
  for (let i = 0; i <= o; i++) i % 2 && s.setY(i * e.length, s.getY(i * e.length) + n * (i % 4 === 1 ? 1 : 0.6));
  return a.computeVertexNormals(), a;
}
function B0(e, t, n, o, a, s, i, c = 0.04) {
  e.add(...U(t, a, s, c * 1.15, c)), e.add(T(n, s, i, c, c * 0.82)), e.add(d(new p(c * 1.15, 10, 8), o, i, void 0, [1, 1.05, 1.1]));
}
function u0(e, t, n, o, a) {
  const s = e.body.children.length;
  o(), e.rig?.attach(t, n, e.body.children.slice(s), a);
}
function m0(e, t, n, o, a, s = 0.02, i = 1) {
  F((c) => e.add(d(new p(s, 10, 8), t, [c * a, n, o], [0, 0, c * 0.25], [1.2, i, 0.7])));
}
function Wt(e, t, n, o = {}) {
  const a = o.hem ?? 0.27, s = o.height ?? 0.66, i = o.hunch ?? 0;
  e.add(d(Ie([[a, 0], [a * 0.93, 0.08], [a * 0.72, s * 0.45], [0.15, s * 0.82], [0.12, s * 0.95], [0.05, s]], 8, 0.028), t)), e.add(d(new P(a * 0.97, 0.018, 8, 32), n, [0, 0.02, 0], [Math.PI / 2, 0, 0], [1, 1, 0.8])), e.add(d(V([[0.19, s * 0.74], [0.17, s * 0.84], [0.1, s * 0.95]], 22), t)), e.add(d(new P(0.13, 0.014, 8, 24), n, [0, s * 0.6, 0], [Math.PI / 2 - 0.08, 0, 0]));
  const c = [0, s + 0.1, 0.02 + i];
  return e.add(d(new p(0.13, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.78), t, c, [-0.35 - i, 0, 0], [1, 1.08, 1.1])), o.pointed && e.add(d(new C(0.085, 0.2, 14), t, [0, c[1] + 0.12, c[2] - 0.05], [-0.5, 0, 0])), e.add(d(new p(0.092, 14, 10), Y(), [0, c[1] - 0.015, c[2] + 0.075], void 0, [1, 1.05, 0.7])), c;
}
function ve(e, t, n, o, a, s = 0.05) {
  e.add(T(t, o, a, s * 0.8, s * 1.25)), e.add(d(new p(s * 0.75, 10, 8), n, [a[0], a[1] - 0.03, a[2] + 0.02]));
}
function eo(e) {
  const t = to[e.enemy.kind];
  return t ? (t(e), !0) : !1;
}
const to = {
  skeleton(e) {
    const { body: t, main: n } = e;
    u0(e, "head", [0, 0.765, 0], () => {
      t.add(d(new p(0.12, 18, 14), n, [0, 0.85, 0.015], void 0, [0.88, 0.9, 1.06])), t.add(d(new g(0.13, 0.06, 0.1), n, [0, 0.775, 0.075])), t.add(d(new g(0.1, 0.022, 0.02), le(), [0, 0.745, 0.122])), F((o) => {
        t.add(d(new p(0.043, 10, 8), Y(), [o * 0.049, 0.862, 0.1], [-0.25, 0, 0], [1, 1.05, 0.6])), t.add(d(new p(0.016, 8, 6), $(6809849, 2), [o * 0.049, 0.862, 0.124]));
      }), t.add(d(new C(0.018, 0.035, 3), Y(), [0, 0.795, 0.13], [Math.PI, 0, 0]));
    }), u0(e, "jaw", [0, 0.765, 0], () => t.add(d(new g(0.115, 0.04, 0.11), n, [0, 0.715, 0.065], [0.18, 0, 0])), "head");
    for (let o = 0; o < 6; o++) t.add(d(new p(0.022, 8, 6), n, [0, 0.4 + o * 0.058, -0.05], void 0, [1.15, 0.85, 1]));
    t.add(T(n, [0, 0.66, -0.03], [0, 0.78, 0], 0.024, 0.02)), [0.1, 0.132, 0.138, 0.118].forEach((o, a) => t.add(d(new P(o, 0.0135, 6, 20), n, [0, 0.655 - a * 0.052, 5e-3 + a * 6e-3], [Math.PI / 2 + 0.12, 0, 0], [1, 0.78, 1]))), t.add(d(new g(0.032, 0.15, 0.02), n, [0, 0.595, 0.112], [-0.1, 0, 0])), t.add(T(n, [-0.18, 0.67, -0.01], [0.18, 0.67, -0.01], 0.017)), F((o) => t.add(d(new p(0.06, 12, 8), n, [o * 0.052, 0.375, -0.012], [0.2, 0, o * 0.55], [0.55, 1, 0.85]))), t.add(d(new g(0.075, 0.2, 0.012), p0(), [0.012, 0.255, 0.05], [-0.12, 0, 0.06]), d(new g(0.1, 0.24, 0.012), p0(), [-0.01, 0.245, -0.07], [0.14, 0, -0.05])), F((o) => {
      const a = t.children.length, s = o * 0.075;
      t.add(...U(n, [s, 0.355, 0], [o * 0.115, 0.2, 0.035], 0.02, 0.03)), t.add(...U(n, [o * 0.115, 0.2, 0.035], [o * 0.115, 0.045, 0], 0.018, 0.02)), t.add(d(new g(0.06, 0.03, 0.13), n, [o * 0.12, 0.018, 0.035], [0, o * 0.25, 0])), e.rig?.attach(o < 0 ? "legL" : "legR", [s, 0.36, 0], t.children.slice(a));
    }), u0(e, "armR", [0.18, 0.67, -0.01], () => {
      t.add(...U(n, [0.18, 0.67, -0.01], [0.28, 0.53, 0], 0.026, 0.021)), t.add(...U(n, [0.28, 0.53, 0], [0.29, 0.47, 0.16], 0.018, 0.016)), t.add(d(new p(0.03, 10, 8), n, [0.29, 0.465, 0.18]));
      const o = [0.12, 0, -0.5];
      t.add(d(j0(0.48, 0.066, 0.014, 0.1), E("old_blade", 11840928, 0.5, 0.35), [0.3, 0.485, 0.185], o)), t.add(d(new g(0.15, 0.024, 0.032), t0(), [0.297, 0.48, 0.184], o)), t.add(T(o0(), [0.292, 0.47, 0.182], [0.258, 0.405, 0.174], 0.014));
    }), u0(e, "armL", [-0.18, 0.67, -0.01], () => {
      t.add(...U(n, [-0.18, 0.67, -0.01], [-0.27, 0.54, 0.02], 0.026, 0.021)), t.add(...U(n, [-0.27, 0.54, 0.02], [-0.26, 0.47, 0.14], 0.018, 0.016));
      const o = new I(0.155, 0.155, 0.026, 22, 1, !1, 0.5, Math.PI * 1.78);
      o.rotateX(Math.PI / 2), t.add(d(o, de(), [-0.29, 0.5, 0.17], [-0.2, -0.5, 0])), t.add(d(new P(0.155, 0.014, 6, 24, Math.PI * 1.78), t0(), [-0.29, 0.5, 0.17], [-0.2, -0.5, -1.07 + Math.PI * 0.22])), t.add(d(new p(0.036, 10, 8), t0(), [-0.297, 0.503, 0.187], [-0.2, -0.5, 0], [1, 1, 0.6]));
    });
  },
  prison_guard(e) {
    const { body: t, main: n, accent: o } = e, a = A0();
    W0(t, t0(), a, t0(), { x: 0.1, r: 0.06, hip: 0.36, spread: 0.02 }, e.rig), t.add(d(V([[0.15, 0.3], [0.18, 0.36], [0.2, 0.5], [0.22, 0.6], [0.2, 0.66], [0.11, 0.7]], 24), a)), t.add(d(new g(0.17, 0.28, 0.03), n, [0, 0.32, 0.17], [-0.1, 0, 0])), t.add(d(new P(0.17, 0.022, 8, 26), o0(), [0, 0.37, 0], [Math.PI / 2, 0, 0])), t.add(d(new g(0.06, 0.05, 0.03), C0(), [0, 0.37, 0.175])), t.add(d(new P(0.14, 0.024, 8, 20), t0(), [0, 0.67, 0.01], [Math.PI / 2 + 0.12, 0, 0])), t.add(d(new P(0.032, 6e-3, 6, 12), C0(), [-0.18, 0.33, 0.06], [0, Math.PI / 2, 0])), t.add(T(C0(), [-0.18, 0.3, 0.06], [-0.18, 0.22, 0.06], 6e-3)), F((s) => {
      t.add(d(new p(0.1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), a, [s * 0.22, 0.63, 0], [0, 0, -s * 0.35], [1.05, 0.9, 1.05])), t.add(d(new P(0.085, 0.012, 6, 20), C0(), [s * 0.235, 0.61, 0], [Math.PI / 2, -s * 0.35, 0]));
    }), t.add(d(V([[0.12, 0.68], [0.135, 0.72], [0.14, 0.84], [0.115, 0.92], [0.05, 0.96], [0, 0.965]], 24), a)), t.add(d(new g(0.2, 0.032, 0.05), Y(), [0, 0.82, 0.12])), m0(t, o, 0.82, 0.13, 0.04, 0.016, 0.6), t.add(d(new g(0.03, 0.2, 0.03), C0(), [0, 0.84, 0.13])), t.add(d(new C(0.04, 0.12, 10), n, [0, 0.99, -0.02], [-0.3, 0, 0])), u0(e, "armL", [-0.22, 0.6, 0], () => {
      B0(t, a, a, t0(), [-0.22, 0.6, 0], [-0.28, 0.46, 0.06], [-0.26, 0.38, 0.16], 0.045), t.add(d(I0(ie(0.36, 0.56, 0.08), 0.045), t0(), [-0.3, 0.42, 0.2], [0, -0.35, 0])), t.add(d(I0(ie(0.3, 0.5, 0.06), 0.03), n, [-0.29, 0.42, 0.225], [0, -0.35, 0])), t.add(d(new p(0.06, 14, 10), o, [-0.28, 0.44, 0.25], [0, -0.35, 0], [1, 1, 0.5]));
      for (const s of [0.25, 0.6]) t.add(d(new g(0.3, 0.025, 0.02), t0(), [-0.29, s, 0.235], [0, -0.35, 0]));
    }), u0(e, "armR", [0.22, 0.6, 0], () => {
      B0(t, a, a, t0(), [0.22, 0.6, 0], [0.29, 0.47, 0.05], [0.28, 0.42, 0.18], 0.045), t.add(T(de(), [0.28, 0.36, 0.14], [0.28, 0.5, 0.25], 0.018)), t.add(...Re(t0(), [0.28, 0.5, 0.25], [0.34, 0.3, 0.34], 0.022, 6e-3)), t.add(d(new r.IcosahedronGeometry(0.07, 1), t0(), [0.35, 0.25, 0.36]));
      for (const s of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
        const i = d(new C(0.022, 0.06, 6), a, [0.35 + s[0] * 0.08, 0.25 + s[1] * 0.08, 0.36 + s[2] * 0.08]);
        i.quaternion.setFromUnitVectors(new r.Vector3(0, 1, 0), new r.Vector3(...s)), t.add(i);
      }
    });
  },
  razor_phantom({ body: e, main: t, accent: n, rig: o }) {
    const a = p0();
    W0(e, t, a, a, { x: 0.11, hip: 0.32, knee: 0.2, bend: 0.12, spread: 0.06, r: 0.045, stride: 0.05 }, o), e.add(d(V([[0.12, 0.3], [0.14, 0.36], [0.15, 0.48], [0.17, 0.58], [0.1, 0.65]], 22), t, [0, 0, 0.03], [0.2, 0, 0])), e.add(d(new P(0.135, 0.02, 8, 24), n, [0, 0.37, 0.06], [Math.PI / 2 + 0.2, 0, 0])), e.add(d(new P(0.1, 0.035, 10, 24), n, [0, 0.63, 0.1], [Math.PI / 2 + 0.25, 0, 0]));
    const s = new r.Shape();
    s.moveTo(-0.035, 0), s.quadraticCurveTo(-0.05, -0.25, 0.02, -0.5), s.lineTo(0.05, -0.46), s.quadraticCurveTo(0.03, -0.25, 0.035, 0), F((c) => e.add(d(I0(s, 0.012), n, [c * 0.05, 0.64, -0.02], [-1.1, c * 0.2, c * 0.25]))), e.add(d(new p(0.12, 18, 14), t, [0, 0.77, 0.12], void 0, [1, 1.05, 1.05])), e.add(d(new p(0.1, 18, 14, -Math.PI * 0.4, Math.PI * 0.8, 0.2, Math.PI * 0.6), E("porcelain", 15854820, 0.3), [0, 0.76, 0.14], [0, 0, 0], [1, 1.05, 1.1])), F((c) => e.add(d(new g(0.05, 0.012, 0.02), Y(), [c * 0.04, 0.78, 0.245], [0, 0, c * 0.35]))), e.add(d(new g(8e-3, 0.06, 0.012), n, [0, 0.72, 0.248]));
    const i = E("razor_steel", 15134197, 0.18, 0.9);
    F((c) => {
      B0(e, t, a, a, [c * 0.16, 0.6, 0.06], [c * 0.27, 0.46, 0.1], [c * 0.3, 0.35, 0.22], 0.036), e.add(d(j0(0.38, 0.05, 0.01, 0.1, 0.04 * c), i, [c * 0.3, 0.37, 0.2], [-2.2, 0, c * 0.35])), e.add(d(new P(0.026, 8e-3, 6, 14), n, [c * 0.3, 0.35, 0.22], [0.4, 0, 0]));
    });
  },
  sovereign_auric({ body: e, main: t, accent: n }) {
    const o = E("royal_robe", 4988270, 0.8), a = E("ermine", 15855076, 0.95);
    e.add(d(Ie([[0.31, 0], [0.29, 0.08], [0.22, 0.34], [0.19, 0.54], [0.17, 0.62], [0.08, 0.68]], 9, 0.03), o)), e.add(d(new P(0.3, 0.025, 8, 36), t, [0, 0.025, 0], [Math.PI / 2, 0, 0])), e.add(d(new g(0.08, 0.5, 0.02), t, [0, 0.3, 0.22], [-0.16, 0, 0]));
    for (let i = 0; i < 3; i++) e.add(d(new p(0.018, 10, 8), t, [0, 0.4 + i * 0.07, 0.21 - i * 0.012]));
    e.add(d(new P(0.17, 0.02, 8, 24), t, [0, 0.4, 0], [Math.PI / 2, 0, 0]));
    const s = new I(0.24, 0.36, 0.62, 24, 1, !0, Math.PI * 0.62, Math.PI * 0.76);
    e.add(d(s, E("royal_cape", 9116186, 0.85, 0, { side: r.DoubleSide }), [0, 0.33, -0.02])), e.add(d(new P(0.15, 0.065, 12, 28), a, [0, 0.64, 0], [Math.PI / 2, 0, 0], [1.05, 1, 0.7]));
    for (let i = 0; i < 8; i++) {
      const c = i / 8 * Math.PI * 2;
      e.add(d(new p(0.012, 6, 5), Y(), [Math.cos(c) * 0.16, 0.66, Math.sin(c) * 0.16 + 0.01]));
    }
    e.add(d(new p(0.105, 18, 14), c0(), [0, 0.79, 0.02])), e.add(d(new C(0.09, 0.22, 16), a, [0, 0.66, 0.08], [Math.PI + 0.25, 0, 0], [1, 1, 0.7])), e.add(d(new P(0.04, 0.014, 6, 16), a, [0, 0.755, 0.1], [0.2, 0, 0], [1, 0.5, 1])), m0(e, n, 0.8, 0.105, 0.038, 0.014, 0.7), e.add(d(V([[0.1, 0.86], [0.11, 0.9], [0.115, 0.93]], 24, 0, Math.PI * 2), t));
    for (let i = 0; i < 7; i++) {
      const c = i / 7 * Math.PI * 2;
      e.add(d(new C(0.024, 0.075, 4), t, [Math.cos(c) * 0.105, 0.965, Math.sin(c) * 0.105])), e.add(d(new p(0.012, 6, 5), n, [Math.cos(c) * 0.105, 1, Math.sin(c) * 0.105]));
    }
    e.add(d(new r.OctahedronGeometry(0.025, 0), $(x0("#ef4444", 15680580), 0.9), [0, 0.9, 0.115], void 0, [1, 1.3, 0.6])), ve(e, o, c0(), [0.17, 0.6, 0], [0.27, 0.42, 0.12], 0.06), ve(e, o, c0(), [-0.17, 0.6, 0], [-0.25, 0.4, 0.1], 0.06), e.add(T(t, [0.27, 0.2, 0.14], [0.27, 0.86, 0.14], 0.018, 0.022)), e.add(d(new P(0.03, 0.01, 6, 14), t, [0.27, 0.84, 0.14], [Math.PI / 2, 0, 0])), e.add(d(new p(0.06, 16, 12), $(x0("#a855f7", 11032055), 1.2), [0.27, 0.91, 0.14])), e.add(d(new P(0.062, 8e-3, 6, 22), t, [0.27, 0.91, 0.14], [0, 0.3, 0]));
  },
  golem({ body: e, main: t, accent: n }) {
    const o = E("brass", 11962938, 0.36, 0.8), a = t0(), s = $(x0("#38bdf8", 3718648), 1.6);
    F((i) => {
      e.add(...U(a, [i * 0.11, 0.34, 0], [i * 0.13, 0.18, 0.02], 0.055, 0.05)), e.add(d(new I(0.07, 0.085, 0.16, 16), t, [i * 0.13, 0.1, 0.02])), e.add(d(new g(0.13, 0.05, 0.19), a, [i * 0.13, 0.025, 0.04])), e.add(T(A0(), [i * 0.16, 0.32, -0.04], [i * 0.16, 0.12, -0.03], 0.012));
    }), e.add(d(new g(0.3, 0.12, 0.22), a, [0, 0.37, 0])), e.add(d(V([[0.16, 0.42], [0.2, 0.46], [0.27, 0.58], [0.27, 0.68], [0.22, 0.76], [0.1, 0.78]], 8), t, [0, 0, 0], [0, Math.PI / 8, 0], [1, 1, 0.72])), e.add(d(new I(0.1, 0.1, 0.05, 22), a, [0, 0.6, 0.18], [Math.PI / 2, 0, 0])), e.add(d(new p(0.055, 14, 10), s, [0, 0.6, 0.19])), e.add(d(At(0.095, 10, 0.03), o, [0, 0.6, 0.215]));
    for (const [i, c] of [[-0.19, 0.7], [0.19, 0.7], [-0.2, 0.5], [0.2, 0.5]]) e.add(d(new p(0.016, 8, 6), o, [i, c, 0.15]));
    e.add(d(new I(0.09, 0.09, 0.26, 18), o, [0, 0.62, -0.17], [Math.PI / 2, 0, 0], [1, 1, 1])), e.add(d(new I(0.035, 0.04, 0.2, 12), a, [0.08, 0.84, -0.16])), e.add(d(new I(0.05, 0.035, 0.03, 12), a, [0.08, 0.95, -0.16])), e.add(d(new g(0.08, 0.06, 0.08), a, [0, 0.8, 0])), e.add(d(V([[0.11, 0.82], [0.12, 0.86], [0.115, 0.93], [0.07, 0.98], [0, 0.995]], 24), t)), e.add(d(new P(0.117, 0.016, 8, 26), o, [0, 0.85, 0], [Math.PI / 2, 0, 0])), e.add(d(new g(0.15, 0.032, 0.05), s, [0, 0.905, 0.095])), e.add(T(a, [0.05, 0.98, 0], [0.07, 1.08, -0.02], 8e-3)), e.add(d(new p(0.018, 10, 8), s, [0.07, 1.09, -0.02])), F((i) => {
      e.add(d(new p(0.085, 16, 12), o, [i * 0.3, 0.7, 0])), e.add(...U(a, [i * 0.32, 0.66, 0], [i * 0.36, 0.48, 0.06], 0.045, 0.04)), e.add(d(new I(0.06, 0.07, 0.2, 16), t, [i * 0.37, 0.36, 0.1], [0.35, 0, 0])), e.add(T(A0(), [i * 0.41, 0.58, 0.02], [i * 0.41, 0.42, 0.08], 0.012));
      for (let c = 0; c < 3; c++) {
        const l = c / 3 * Math.PI * 2;
        e.add(T(a, [i * 0.37, 0.25, 0.14], [i * 0.37 + Math.cos(l) * 0.05, 0.17, 0.16 + Math.sin(l) * 0.05], 0.018, 0.012));
      }
    });
  },
  ironclad_colossus({ body: e, main: t, accent: n }) {
    const o = t0(), a = $(x0("#f59e0b", 16096779), 1.6);
    F((s) => {
      e.add(d(new g(0.16, 0.2, 0.6), o, [s * 0.24, 0.1, 0]));
      for (let i = 0; i < 7; i++) e.add(d(new g(0.17, 0.025, 0.04), E("tread", 2435117, 0.7, 0.5), [s * 0.24, 0.205, -0.25 + i * 0.083]));
      for (let i = 0; i < 3; i++) {
        const c = new I(0.07, 0.07, 0.03, 18);
        c.rotateZ(Math.PI / 2), e.add(d(c, A0(), [s * 0.33, 0.1, -0.19 + i * 0.19]));
      }
    }), e.add(d(new g(0.5, 0.36, 0.44), t, [0, 0.42, 0])), e.add(d(new g(0.54, 0.06, 0.48), o, [0, 0.25, 0])), e.add(d(new g(0.24, 0.14, 0.03), a, [0, 0.44, 0.215]));
    for (let s = 0; s < 4; s++) e.add(d(new g(0.02, 0.16, 0.025), o, [-0.09 + s * 0.06, 0.44, 0.232]));
    for (const s of [-0.21, 0.21]) for (const i of [0.3, 0.56]) e.add(d(new p(0.018, 8, 6), A0(), [s, i, 0.225]));
    F((s) => {
      e.add(d(new I(0.045, 0.055, 0.32, 14), o, [s * 0.15, 0.74, -0.16])), e.add(d(new I(0.065, 0.05, 0.04, 14), t, [s * 0.15, 0.9, -0.16]));
    }), e.add(d(V([[0.15, 0.6], [0.16, 0.64], [0.15, 0.74], [0.1, 0.79], [0, 0.8]], 26), t)), e.add(d(new g(0.2, 0.04, 0.1), a, [0, 0.68, 0.12])), e.add(d(new p(0.1, 16, 12), o, [0.32, 0.52, 0])), e.add(d(new I(0.07, 0.08, 0.36, 18), t, [0.36, 0.46, 0.14], [Math.PI / 2 - 0.2, 0, 0])), e.add(d(new P(0.075, 0.018, 8, 22), A0(), [0.36, 0.42, 0.31], [-0.2, 0, 0])), e.add(d(new I(0.04, 0.04, 0.02, 16), Y(), [0.36, 0.42, 0.33], [Math.PI / 2 - 0.2, 0, 0])), e.add(d(new p(0.1, 16, 12), o, [-0.32, 0.52, 0])), e.add(...U(t, [-0.34, 0.5, 0.04], [-0.38, 0.36, 0.2], 0.06, 0.05));
    for (const s of [-1, 1]) e.add(d(new C(0.035, 0.16, 8), A0(), [-0.38 + s * 0.04, 0.3, 0.28], [1.2, 0, s * 0.4]));
  },
  brute(e) {
    const { body: t, main: n, accent: o } = e, a = ht();
    W0(t, n, n, a, { x: 0.13, hip: 0.3, knee: 0.16, r: 0.075, spread: 0.03 }, e.rig), t.add(d(new I(0.19, 0.22, 0.12, 20), o0(), [0, 0.3, 0.01])), t.add(d(new p(0.28, 22, 16), n, [0, 0.52, -0.02], [0.3, 0, 0], [1.15, 0.92, 0.95])), t.add(d(new p(0.17, 18, 12), n, [0, 0.4, 0.12], void 0, [1.1, 0.9, 0.8]));
    for (const [s, i, c, l] of [[-0.13, 0.72, -0.12, 0.11], [0.12, 0.74, -0.1, 0.1], [0, 0.78, -0.18, 0.12], [0.2, 0.62, -0.17, 0.08]])
      t.add(d(new r.DodecahedronGeometry(l, 0), a, [s, i, c], [s * 3, i, c * 2], [1, 0.75, 1]));
    t.add(d(new p(0.1, 16, 12), n, [0, 0.66, 0.22])), t.add(d(new g(0.18, 0.04, 0.06), n, [0, 0.7, 0.29], [0.3, 0, 0])), m0(t, o, 0.67, 0.31, 0.04, 0.016, 0.6), t.add(d(new g(0.2, 0.08, 0.14), a, [0, 0.59, 0.28], [0.15, 0, 0])), F((s) => t.add(d(new C(0.02, 0.08, 8), le(), [s * 0.07, 0.65, 0.33], [-0.2, 0, -s * 0.2]))), F((s) => u0(e, s < 0 ? "armL" : "armR", [s * 0.27, 0.6, 0], () => {
      t.add(d(new p(0.11, 16, 12), n, [s * 0.27, 0.6, 0])), t.add(...U(n, [s * 0.29, 0.58, 0], [s * 0.37, 0.38, 0.08], 0.075, 0.065)), t.add(T(n, [s * 0.37, 0.38, 0.08], [s * 0.35, 0.2, 0.16], 0.065, 0.06)), t.add(d(new r.DodecahedronGeometry(0.12, 1), a, [s * 0.35, 0.14, 0.18], [0.3, s, 0], [1.05, 0.9, 1]));
      for (let i = 0; i < 3; i++) t.add(d(new p(0.03, 10, 8), o, [s * 0.35 + (i - 1) * 0.06, 0.16, 0.29]));
    }));
  },
  monk_enemy({ body: e, main: t, accent: n, rig: o }) {
    const a = c0(), s = E("acolyte_brass", 14853690, 0.34, 0.45), i = p0(), c = E("wrap", 15195332, 0.9);
    F((l) => {
      const w = e.children.length, h = l * 0.05;
      e.add(T(t, [l * 0.07, 0.36, 0], [l * 0.135, 0.2, h + 0.05], 0.066, 0.08), d(new p(0.08, 12, 8), t, [l * 0.135, 0.2, h + 0.05])), e.add(T(t, [l * 0.135, 0.2, h + 0.05], [l * 0.15, 0.09, h], 0.078, 0.046), T(c, [l * 0.15, 0.1, h], [l * 0.15, 0.04, h], 0.036, 0.032)), e.add(d(new p(0.042, 10, 8), a, [l * 0.157, 0.025, h + 0.035], [0, l * 0.3, 0], [0.9, 0.6, 1.7])), o?.attach(l < 0 ? "legL" : "legR", [l * 0.07, 0.36, 0], e.children.slice(w));
    }), e.add(d(V([[0.1, 0.34], [0.1, 0.42], [0.145, 0.53], [0.155, 0.59], [0.1, 0.65], [0.045, 0.68]], 20), a, [0, 0, 5e-3], void 0, [1, 1, 0.8])), e.add(d(V([[0.13, 0.36], [0.125, 0.43], [0.168, 0.54], [0.18, 0.6], [0.12, 0.655]], 20, 0.62, Math.PI * 2 - 1.24), t, [0, 0, -5e-3], void 0, [1, 1, 0.84])), e.add(d(new P(0.118, 0.028, 8, 20), n, [0, 0.37, 0], [Math.PI / 2, 0, 0], [1, 0.9, 1.2])), e.add(d(new g(0.05, 0.24, 0.014), n, [0.07, 0.25, 0.135], [-0.12, 0, 0.12]), d(new g(0.045, 0.19, 0.014), n, [0.02, 0.27, 0.14], [-0.1, 0, -0.12])), e.add(T(a, [0, 0.64, 0], [0, 0.76, 0.015], 0.05, 0.043)), e.add(d(new p(0.1, 18, 14), a, [0, 0.83, 0.025], void 0, [0.94, 1.06, 1])), e.add(d(new p(0.106, 18, 8, Math.PI * 0.02, Math.PI * 0.96, Math.PI * 0.2, Math.PI * 0.34), s, [0, 0.832, 0.027], void 0, [0.95, 1.06, 1.02])), e.add(d(new g(0.022, 0.06, 0.03), s, [0, 0.815, 0.135])), m0(e, $(16638023, 1.2), 0.838, 0.128, 0.04, 0.014, 0.55), e.add(d(new p(0.036, 10, 8), i, [0, 0.95, -0.02]), T(i, [0, 0.94, -0.04], [0.02, 0.78, -0.14], 0.022, 0.024), T(i, [0.02, 0.78, -0.14], [0.05, 0.58, -0.19], 0.024, 0.01));
    for (let l = 0; l < 11; l++) {
      const w = l / 11 * Math.PI * 2;
      e.add(d(new p(0.022, 6, 5), de(), [Math.cos(w) * 0.115, 0.63 - Math.sin(w) * 0.035, Math.sin(w) * 0.095 + 0.03]));
    }
    for (const [l, w, h, f] of [["R", [0.175, 0.6, 0], [0.28, 0.47, 0.07], [0.21, 0.54, 0.25]], ["L", [-0.175, 0.6, 0], [-0.29, 0.46, 0.03], [-0.19, 0.64, 0.17]]]) {
      const u = e.children.length;
      e.add(...U(a, w, h, 0.052, 0.042)), o?.attach(`arm${l}`, w, e.children.slice(u));
      const M = e.children.length;
      e.add(T(c, h, f, 0.04, 0.036));
      const m = [h[0] + (f[0] - h[0]) * 0.6, h[1] + (f[1] - h[1]) * 0.6, h[2] + (f[2] - h[2]) * 0.6];
      e.add(T(s, m, f, 0.056, 0.046), d(new p(0.062, 12, 9), s, f, void 0, [1, 0.95, 1.05])), e.add(d(new g(0.095, 0.03, 0.03), s, [f[0], f[1] + 0.012, f[2] + 0.055])), o?.attach(`fore${l}`, h, e.children.slice(M), `arm${l}`);
    }
  },
  succubus(e) {
    const { body: t, main: n, accent: o } = e, a = E("siren_skin", 15320790, 0.55), s = E("horn", 2759485, 0.45), i = E("wing_membrane", 5967662, 0.7, 0, { side: r.DoubleSide });
    W0(t, a, a, s, { x: 0.06, hip: 0.36, knee: 0.2, r: 0.038, bend: 0.03 }, e.rig), t.add(d(Ie([[0.17, 0.16], [0.15, 0.24], [0.11, 0.4], [0.12, 0.48], [0.13, 0.56], [0.08, 0.66]], 6, 0.02), n)), t.add(d(new P(0.105, 0.014, 6, 22), o, [0, 0.43, 0], [Math.PI / 2, 0, 0])), t.add(T(a, [0, 0.64, 0], [0, 0.7, 0.01], 0.032)), t.add(d(new p(0.1, 18, 14), a, [0, 0.79, 0.02], void 0, [0.95, 1.05, 1])), m0(t, $(x0("#f472b6", 16020150), 1.6), 0.8, 0.105, 0.036, 0.014, 0.6), t.add(d(new p(0.112, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), E("siren_hair", 1968927, 0.6), [0, 0.8, 0])), t.add(d(new C(0.09, 0.36, 14), E("siren_hair", 1968927, 0.6), [0, 0.62, -0.08], [Math.PI - 0.15, 0, 0])), F((c) => {
      t.add(d(new P(0.06, 0.016, 8, 16, Math.PI * 1.1), s, [c * 0.08, 0.9, 0], [0, c * 0.5, c > 0 ? 0 : Math.PI], [1, 1, 1])), t.add(d(new C(0.016, 0.05, 8), s, [c * 0.15, 0.88, 0.02], [0, 0, -c * 1.9]));
    }), t.add(d(new C(0.1, 0.12, 18, 1, !0, -Math.PI * 0.45, Math.PI * 0.9), E("veil", 16361684, 0.4, 0, { transparent: !0, opacity: 0.55, depthWrite: !1, side: r.DoubleSide }), [0, 0.73, 0.025], [Math.PI, 0, 0])), u0(e, "armR", [0.12, 0.62, 0], () => B0(t, a, a, a, [0.12, 0.62, 0], [0.19, 0.5, 0.06], [0.2, 0.55, 0.18], 0.028)), u0(e, "armL", [-0.12, 0.62, 0], () => B0(t, a, a, a, [-0.12, 0.62, 0], [-0.17, 0.48, 0.02], [-0.16, 0.36, 0.06], 0.028)), F((c) => u0(e, c < 0 ? "wingL" : "wingR", [c * 0.06, 0.59, -0.1], () => {
      const l = d(dt(0.42, 0.34, 3), i, [c * 0.06, 0.58, -0.1], [0.2, c * -0.45, 0], [c, 1, 1]);
      t.add(l), t.add(T(s, [c * 0.06, 0.6, -0.1], [c * 0.36, 0.86, -0.28], 0.014, 8e-3));
    })), t.add(T(n, [0, 0.36, -0.1], [0.06, 0.22, -0.3], 0.022, 0.016)), t.add(T(n, [0.06, 0.22, -0.3], [0.16, 0.2, -0.42], 0.016, 0.012)), t.add(d(new r.OctahedronGeometry(0.045, 0), o, [0.19, 0.21, -0.45], [0, 0.6, 0], [1, 0.4, 1.4]));
  },
  gaol_bulwark({ body: e, main: t, accent: n, rig: o }) {
    const a = A0();
    W0(e, t0(), a, t0(), { x: 0.12, hip: 0.32, knee: 0.17, r: 0.065, spread: 0.03 }, o), e.add(d(V([[0.18, 0.28], [0.21, 0.36], [0.24, 0.52], [0.24, 0.6], [0.14, 0.68]], 24), t, [0, 0, -0.04])), F((s) => e.add(d(new p(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), a, [s * 0.24, 0.6, -0.04], [0, 0, -s * 0.4]))), e.add(d(V([[0.13, 0.66], [0.15, 0.7], [0.15, 0.8], [0.12, 0.87], [0, 0.89]], 24), a, [0, 0, -0.04])), e.add(d(new I(0.2, 0.2, 0.015, 26), a, [0, 0.7, -0.04])), e.add(d(new g(0.16, 0.025, 0.04), Y(), [0, 0.77, 0.1])), m0(e, n, 0.77, 0.105, 0.035, 0.012, 0.6), e.add(d(I0(ie(0.6, 0.76, 0.1), 0.06), t0(), [0, 0.42, 0.24])), e.add(d(I0(ie(0.52, 0.68, 0.08), 0.03), t, [0, 0.42, 0.27]));
    for (let s = -2; s <= 2; s++) e.add(d(new I(0.012, 0.012, 0.62, 10), a, [s * 0.1, 0.42, 0.29]));
    for (const s of [0.18, 0.66]) e.add(d(new g(0.5, 0.03, 0.025), a, [0, s, 0.29]));
    e.add(d(I0(ie(0.13, 0.15, 0.03), 0.025), n, [0, 0.45, 0.3])), e.add(d(new P(0.025, 8e-3, 6, 14), Y(), [0, 0.47, 0.315])), e.add(d(new g(0.014, 0.04, 0.01), Y(), [0, 0.43, 0.315]));
  },
  shard_caller({ body: e, main: t, accent: n }) {
    const o = $(x0("#67e8f9", 6809849), 1.3);
    Wt(e, t, n, { hem: 0.26 }), m0(e, o, 0.76, 0.16, 0.034, 0.014, 0.6), ve(e, t, c0(), [0.15, 0.6, 0], [0.24, 0.5, 0.14]), ve(e, t, c0(), [-0.15, 0.6, 0], [-0.21, 0.42, 0.08]), e.add(d(new r.OctahedronGeometry(0.07, 0), o, [0.25, 0.68, 0.16], [0, 0.3, 0], [0.8, 1.5, 0.8]));
    for (let a = 0; a < 3; a++) {
      const s = a / 3 * Math.PI * 2;
      e.add(d(new r.OctahedronGeometry(0.03, 0), o, [0.25 + Math.cos(s) * 0.09, 0.66, 0.16 + Math.sin(s) * 0.09], [0, s, 0.3], [0.7, 1.6, 0.7]));
    }
    F((a) => {
      for (let s = 0; s < 2; s++) e.add(d(new r.OctahedronGeometry(0.035 - s * 0.01, 0), o, [a * (0.15 + s * 0.03), 0.64 + s * 0.03, -0.04], [0, 0, -a * (0.3 + s * 0.3)], [0.6, 1.6, 0.6]));
    });
  },
  gilded_chaplain({ body: e, main: t, accent: n }) {
    const o = C0(), a = $(x0("#fde68a", 16639626), 1.5), s = E("chaplain_robe", 15918793, 0.85);
    Wt(e, s, o, { hem: 0.27 }), e.add(d(new g(0.1, 0.56, 0.02), t, [0, 0.34, 0.2], [-0.24, 0, 0])), e.add(d(new g(0.03, 0.12, 0.022), o, [0, 0.46, 0.18], [-0.24, 0, 0])), e.add(d(new g(0.08, 0.025, 0.022), o, [0, 0.48, 0.18], [-0.24, 0, 0])), m0(e, a, 0.76, 0.16, 0.034, 0.013, 0.6), e.add(d(new P(0.16, 0.012, 6, 30), o, [0, 0.78, -0.1]));
    for (let i = 0; i < 12; i++) {
      const c = i / 12 * Math.PI * 2;
      e.add(d(new C(0.014, 0.07, 4), o, [Math.cos(c) * 0.19, 0.78 + Math.sin(c) * 0.19, -0.1], [0, 0, c - Math.PI / 2]));
    }
    ve(e, s, c0(), [0.15, 0.6, 0], [0.24, 0.52, 0.14]), ve(e, s, c0(), [-0.15, 0.6, 0], [-0.21, 0.42, 0.08]), e.add(...Re(o, [0.24, 0.5, 0.16], [0.27, 0.32, 0.2], 0.015, 4e-3)), e.add(d(V([[0, 0.2], [0.05, 0.22], [0.065, 0.26], [0.05, 0.3], [0.02, 0.33]], 16), o, [0.27, 0, 0.2])), e.add(d(new p(0.04, 12, 10), a, [0.27, 0.265, 0.2]));
  },
  chain_binder({ body: e, main: t, accent: n, rig: o }) {
    const a = E("pale_skin", 12101786, 0.75), s = t0();
    W0(e, t, o0(), s, { x: 0.09, r: 0.055 }, o), e.add(d(V([[0.15, 0.3], [0.16, 0.38], [0.19, 0.52], [0.21, 0.6], [0.12, 0.68]], 22), a)), e.add(d(I0(ie(0.26, 0.4, 0.04), 0.02), o0(), [0, 0.38, 0.15], [-0.1, 0, 0])), e.add(d(new P(0.165, 0.02, 8, 24), o0(), [0, 0.38, 0], [Math.PI / 2, 0, 0])), e.add(d(new g(0.07, 0.06, 0.03), n, [0, 0.38, 0.17])), e.add(d(new p(0.12, 18, 14), t, [0, 0.79, 0.02], void 0, [1, 1.05, 1])), e.add(d(new C(0.1, 0.18, 16), t, [0, 0.93, -0.01], [-0.2, 0, 0])), e.add(d(new C(0.18, 0.14, 18), t, [0, 0.66, 0], [0, 0, 0], [1, 1, 0.9])), F((i) => e.add(d(new p(0.026, 10, 8), Y(), [i * 0.045, 0.8, 0.12], void 0, [1.2, 0.8, 0.5]))), m0(e, $(x0("#f59e0b", 16096779), 1.7), 0.8, 0.13, 0.045, 0.011, 0.8), F((i) => {
      B0(e, a, a, a, [i * 0.2, 0.6, 0], [i * 0.27, 0.45, 0.05], [i * 0.27, 0.33, 0.14], 0.045);
      for (let c = 0; c < 3; c++) e.add(d(new P(0.05, 0.01, 6, 16), s, [i * 0.27, 0.36 + c * 0.04, 0.11 - c * 0.03], [Math.PI / 2 - 0.6, 0, 0]));
    }), e.add(...Re(s, [0.27, 0.32, 0.16], [0.3, 0.05, 0.34], 0.022, 6e-3)), e.add(d(new P(0.06, 0.016, 8, 20, Math.PI * 1.6), s, [0.32, 0.03, 0.4], [Math.PI / 2, 0, 0.6])), e.add(...Re(s, [-0.27, 0.32, 0.16], [-0.22, 0.14, 0.24], 0.02, 6e-3));
  },
  silt_lurker({ body: e, main: t, accent: n }) {
    const o = E("mud", 3881514, 0.98);
    e.add(d(new p(0.32, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), t, [0, 0, -0.02], void 0, [1.15, 0.62, 1.1]));
    for (let a = 0; a < 9; a++) {
      const s = a / 9 * Math.PI * 2;
      e.add(d(new p(0.09, 12, 8), o, [Math.cos(s) * 0.36, 0.02, Math.sin(s) * 0.34], void 0, [1.3, 0.45, 1.1]));
    }
    for (const [a, s, i] of [[-0.12, -0.12, 1], [0.12, -0.12, 1], [0, -0.2, 1.1], [-0.18, 0.02, 0.9], [0.18, 0.02, 0.9], [0, -0.02, 1.2]])
      e.add(d(new p(0.1 * i, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), n, [a, 0.13 + (0.1 - Math.abs(a)) * 0.3, s], [0.4, a * 3, 0], [1.2, 0.35, 1]));
    e.add(d(new I(0.1, 0.12, 0.04, 22), Y(), [0, 0.12, 0.27], [1.2, 0, 0]));
    for (let a = 0; a < 9; a++) {
      const s = a / 9 * Math.PI * 2, i = d(new C(0.016, 0.055, 6), le(), [Math.cos(s) * 0.1, 0.12 + Math.sin(s) * 0.04, 0.29 + Math.sin(s) * 0.07], [1.2, 0, s + Math.PI / 2]);
      e.add(i);
    }
    F((a) => {
      e.add(T(t, [a * 0.09, 0.15, 0.14], [a * 0.13, 0.33, 0.2], 0.022, 0.014)), e.add(d(new p(0.035, 12, 10), E("lurker_eye", 15987144, 0.3), [a * 0.13, 0.35, 0.21])), e.add(d(new p(0.015, 8, 6), Y(), [a * 0.13, 0.355, 0.24]));
    });
  },
  bog_chanter({ body: e, main: t, accent: n }) {
    const o = E("chanter_belly", 13223834, 0.55), a = E("chanter_weed", 3099170, 0.95), s = E("chanter_wet", 3820076, 0.25, 0.05), i = $(x0("#a3e635", 10741301), 0.55);
    F((c) => {
      e.add(...U(t, [c * 0.1, 0.22, -0.02], [c * 0.2, 0.15, 0.08], 0.06, 0.05)), e.add(T(t, [c * 0.2, 0.15, 0.08], [c * 0.14, 0.04, 0.06], 0.05, 0.035)), e.add(d(new p(0.05, 10, 8), s, [c * 0.15, 0.02, 0.11], void 0, [1.4, 0.4, 1.7]));
    }), e.add(d(V([[0.02, 0.14], [0.2, 0.18], [0.24, 0.3], [0.21, 0.44], [0.14, 0.53], [0.05, 0.56]], 22), t, [0, 0, -0.03], [0.32, 0, 0])), e.add(d(new p(0.16, 16, 12), o, [0, 0.32, 0.09], [0.32, 0, 0], [1, 1.1, 0.6])), e.add(d(new p(0.15, 18, 14), t, [0, 0.55, 0.12], void 0, [1.35, 0.72, 1.1])), e.add(d(new P(0.12, 0.012, 6, 26, Math.PI), Y(), [0, 0.52, 0.2], [Math.PI / 2 + 0.25, 0, Math.PI], [1.3, 1, 1])), e.add(d(new p(0.09, 14, 12), i, [0, 0.45, 0.2], void 0, [1.2, 0.9, 0.9])), F((c) => {
      e.add(d(new p(0.045, 12, 10), t, [c * 0.1, 0.62, 0.16])), e.add(d(new p(0.028, 10, 8), E("chanter_eye", 15261808, 0.2), [c * 0.11, 0.63, 0.19])), e.add(d(new g(8e-3, 0.03, 8e-3), Y(), [c * 0.115, 0.63, 0.215]));
    }), F((c) => {
      B0(e, t, t, s, [c * 0.19, 0.42, 0.04], [c * 0.28, 0.5, 0.12], [c * 0.26, 0.64, 0.18], 0.032);
      for (let l = -1; l <= 1; l++) e.add(d(new C(0.012, 0.07, 5), s, [c * 0.26 + l * 0.022, 0.69, 0.19], [0, 0, l * 0.3]));
    }), e.add(T(de(), [0.02, 0.4, -0.18], [0.06, 0.9, -0.24], 0.012, 9e-3));
    for (let c = 0; c < 4; c++) e.add(d(new C(0.01, 0.16, 5), E("reed", 9079370, 0.85), [0.06 + (c - 1.5) * 0.02, 0.92, -0.24], [0, 0, (c - 1.5) * 0.25]));
    e.add(d(new p(0.035, 10, 8), h0(), [0.06, 0.82, -0.24], void 0, [1, 1.2, 0.9])), e.add(d(new p(0.018, 8, 6), n, [0.06, 0.74, -0.22]));
    for (const [c, l, w] of [[0.16, 0.42, 0.02], [-0.15, 0.46, -0.06], [0.05, 0.5, -0.16], [-0.06, 0.36, -0.18]])
      e.add(d(new C(0.025, 0.14, 5), a, [c, l - 0.06, w], [Math.PI, 0, 0], [1, 1, 0.4]));
  },
  bell_ringer({ body: e, main: t, accent: n, rig: o }) {
    const a = E("bell_brass", 13145914, 0.3, 0.85), s = t0(), i = E("old_skin", 13084044, 0.75);
    W0(e, t, t, o0(), { x: 0.08, r: 0.05, hip: 0.32 }, o), e.add(d(V([[0.17, 0.12], [0.18, 0.2], [0.17, 0.34], [0.18, 0.48], [0.2, 0.58], [0.12, 0.66]], 22), t, [0, 0, 0], [0.18, 0, 0])), e.add(d(new P(0.175, 0.018, 8, 24), o0(), [0, 0.36, 0.03], [Math.PI / 2 + 0.18, 0, 0])), e.add(d(new P(0.045, 7e-3, 6, 16), s, [0.13, 0.32, 0.12], [0.3, 0.9, 0]));
    for (let c = 0; c < 4; c++) e.add(d(new g(0.012, 0.06, 6e-3), s, [0.11 + c * 0.016, 0.27, 0.14], [0, 0, (c - 1.5) * 0.3]));
    e.add(d(new p(0.1, 16, 12), i, [0, 0.74, 0.1])), e.add(d(new p(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), o0(), [0, 0.77, 0.09], [-0.15, 0, 0], [1, 0.7, 1.05])), e.add(d(new C(0.022, 0.07, 8), i, [0, 0.73, 0.21], [Math.PI / 2 + 0.3, 0, 0])), e.add(d(new C(0.06, 0.12, 10), E("grey_beard", 12104876, 0.95), [0, 0.64, 0.15], [Math.PI + 0.25, 0, 0], [1, 1, 0.6])), m0(e, E("rheumy_eye", 14209728, 0.3), 0.76, 0.185, 0.035, 0.011, 0.5), B0(e, t, t, i, [-0.18, 0.58, 0.04], [-0.22, 0.44, 0.1], [-0.2, 0.33, 0.16], 0.035), B0(e, t, t, i, [0.18, 0.6, 0.04], [0.28, 0.76, 0.06], [0.24, 0.95, 0.12], 0.035), e.add(d(new P(0.03, 8e-3, 6, 14), s, [0.24, 0.86, 0.12], [Math.PI / 2, 0, 0])), e.add(...Re(s, [0.24, 0.86, 0.12], [0.2, 0.5, 0.06], 0.016, 5e-3)), e.add(T(de(), [0.24, 0.88, 0.14], [0.24, 0.98, 0.12], 0.014)), e.add(d(V([[2e-3, -0.17], [0.08, -0.18], [0.088, -0.17], [0.065, -0.12], [0.052, -0.06], [0.038, -0.012], [2e-3, 0]], 22), a, [0.24, 0.89, 0.15])), e.add(d(new P(0.083, 8e-3, 6, 24), n, [0.24, 0.715, 0.15], [Math.PI / 2, 0, 0])), e.add(d(new p(0.022, 10, 8), s, [0.24, 0.7, 0.15]));
  },
  bat(e) {
    const { body: t, main: n, accent: o } = e, a = n, s = E("shriek_membrane", 9264053, 0.7, 0, { side: r.DoubleSide });
    t.add(d(new p(0.1, 14, 10), a, [0, 0.53, -0.07], [0.35, 0, 0], [0.9, 0.95, 1.4]));
    const i = [0, 0.62, 0.1];
    t.add(d(new p(0.104, 14, 10), a, i, void 0, [1.02, 0.92, 0.95]));
    for (let h = -2; h <= 2; h++) t.add(d(new C(0.035, 0.1, 5), a, [h * 0.045, 0.655 - Math.abs(h) * 0.022, -5e-3], [-1.15, 0, -h * 0.35]));
    t.add(d(new C(0.045, 0.13, 6), a, [0, 0.47, -0.22], [-1.9, 0, 0])), F((h) => {
      t.add(d(new C(0.066, 0.24, 9), a, [h * 0.088, 0.77, 0.075], [-0.12, 0, -h * 0.42], [1, 1, 0.45])), t.add(d(new C(0.042, 0.18, 8), o, [h * 0.086, 0.758, 0.098], [-0.12, 0, -h * 0.42], [1, 1, 0.35])), t.add(d(new C(0.013, 0.05, 5), le(), [h * 0.033, 0.588, 0.192], [Math.PI - 0.2, 0, 0])), t.add(d(new C(0.01, 0.034, 5), le(), [h * 0.026, 0.535, 0.187])), t.add(T(a, [h * 0.04, 0.47, -0.08], [h * 0.05, 0.38, -0.05], 0.014, 8e-3, 5));
    }), t.add(d(new p(0.052, 10, 8), Y(), [0, 0.572, 0.166], void 0, [1.15, 0.95, 0.62])), t.add(d(new p(0.05, 10, 6), a, [0, 0.522, 0.135], void 0, [1.1, 0.5, 1.1])), t.add(d(new C(0.026, 0.04, 6), a, [0, 0.635, 0.202], [Math.PI / 2 - 0.5, 0, 0])), F((h) => t.add(d(new p(0.024, 6, 5), $(15680580, 1.8), [h * 0.053, 0.652, 0.182], [0, 0, h * 0.35], [1.3, 0.8, 0.7])));
    const c = new r.Matrix4().makeRotationZ(0.26).multiply(new r.Matrix4().makeRotationX(1.62)), l = (h, f, u) => {
      const M = new r.Vector3(f, u, 0).applyMatrix4(c);
      return [h * (0.06 + M.x), 0.56 + M.y, -0.04 + M.z];
    }, w = new r.Shape();
    w.moveTo(0, 0.05), w.lineTo(0.2, 0.19), w.quadraticCurveTo(0.42, 0.2, 0.6, -0.02), w.quadraticCurveTo(0.47, -0.02, 0.42, -0.2), w.quadraticCurveTo(0.31, -0.1, 0.22, -0.26), w.quadraticCurveTo(0.13, -0.14, 0, -0.17), F((h) => u0(e, h < 0 ? "wingL" : "wingR", [h * 0.06, 0.56, -0.04], () => {
      const f = new r.ShapeGeometry(w, 5);
      f.applyMatrix4(c), h < 0 && (f.scale(-1, 1, 1), f.index.array.reverse()), t.add(d(f, s, [h * 0.06, 0.56, -0.04]));
      const u = l(h, 0.2, 0.19);
      t.add(T(a, l(h, 0, 0.04), u, 0.026, 0.017, 6));
      for (const [M, m] of [[0.6, -0.02], [0.42, -0.2], [0.22, -0.26]]) t.add(T(a, u, l(h, M, m), 0.013, 5e-3, 5));
      t.add(d(new C(0.013, 0.05, 5), le(), [u[0], u[1] + 0.02, u[2] + 0.02], [0.8, 0, 0]));
    }));
  },
  dwarf_ghoul(e) {
    const { body: t, main: n } = e, o = E("husk_flesh", 9411192, 0.85), a = E("husk_beard", 13617070, 0.95), s = E("husk_gold", 15776058, 0.34, 0.45, { side: r.DoubleSide });
    W0(t, n, s, t0(), { x: 0.1, hip: 0.27, knee: 0.15, r: 0.058, spread: 0.04, bend: 0.04 }, e.rig), t.add(d(Ie([[0.205, 0.17], [0.18, 0.26], [0.13, 0.36]], 6, 0.035, 20), n)), t.add(d(V([[0.135, 0.31], [0.165, 0.36], [0.2, 0.47], [0.205, 0.55], [0.16, 0.62], [0.08, 0.65]], 22), s, [0, 0, 0], [0.16, 0, 0], [1.05, 1, 0.84])), t.add(d(new P(0.15, 0.022, 5, 16), o0(), [0, 0.325, 0.01], [Math.PI / 2 + 0.1, 0, 0], [1.05, 0.86, 1]));
    for (const [c, l, w, h] of [[-0.115, 0.55, 0.5, 0.09], [-0.1, 0.475, -0.4, 0.1], [-0.122, 0.405, 0.35, 0.08]]) t.add(d(new g(0.02, h, 0.02), $(11032055, 1.8), [c, l, 0.158 + (l - 0.4) * 0.28], [0.1, -0.5, w]));
    const i = [0, 0.71, 0.1];
    t.add(d(new p(0.105, 14, 10), o, i, void 0, [1, 1.02, 0.98])), t.add(d(new C(0.026, 0.07, 5), o, [0, 0.705, 0.21], [0.5, 0, 0])), F((c) => t.add(d(new p(0.034, 7, 6), Y(), [c * 0.045, 0.735, 0.183], void 0, [1.1, 0.8, 0.6]))), m0(t, $(11032055, 1.8), 0.735, 0.202, 0.045, 0.017, 0.9), t.add(d(V([[6e-3, 0.3], [0.036, 0.36], [0.066, 0.46], [0.1, 0.57], [0.112, 0.64], [0.095, 0.69], [0.03, 0.715]], 14), a, [0, 0, 0.285], [-0.1, 0, 0], [1, 1, 0.72])), t.add(d(new P(0.062, 0.014, 5, 12), s, [0, 0.46, 0.239], [Math.PI / 2 - 0.1, 0, 0], [1.12, 0.84, 1])), t.add(d(new P(0.036, 0.013, 5, 10), s, [0, 0.37, 0.248], [Math.PI / 2 - 0.1, 0, 0], [1.12, 0.84, 1])), t.add(d(new p(0.114, 14, 7, 0, Math.PI * 2, 0, Math.PI * 0.42), s, [0, 0.72, 0.092], [-0.1, 0, 0])), t.add(d(new I(0.122, 0.112, 0.045, 18, 1, !0), s, [0, 0.782, 0.085], [-0.1, 0, 0]));
    for (let c = 0; c < 7; c++) {
      const l = Math.PI / 2 + c / 7 * Math.PI * 2, w = c === 0 ? 0.13 : 0.085;
      t.add(d(new C(0.027, w, 4), s, [Math.cos(l) * 0.118, 0.8 + w / 2, 0.082 + Math.sin(l) * 0.115]));
    }
    F((c) => {
      t.add(d(new p(0.112, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), s, [c * 0.195, 0.565, 5e-3], [0, 0, -c * 0.55], [1.05, 0.9, 1.1])), t.add(d(new P(0.108, 0.014, 5, 14), t0(), [c * 0.2, 0.56, 5e-3], [Math.PI / 2, c * 0.55, 0], [1.05, 1.1, 1]));
    }), F((c) => u0(e, c < 0 ? "armL" : "armR", [c * 0.21, 0.55, 0.02], () => {
      t.add(...U(o, [c * 0.21, 0.55, 0.02], [c * 0.31, 0.41, 0.07], 0.048, 0.04)), t.add(T(s, [c * 0.31, 0.41, 0.07], [c * 0.29, 0.29, 0.22], 0.05, 0.062, 9)), t.add(d(new p(0.062, 8, 7), s, [c * 0.288, 0.275, 0.245], void 0, [1.1, 0.8, 1.1]));
      for (let l = -1; l < 2; l++) t.add(d(new C(0.019, 0.13, 5), s, [c * 0.286 + l * 0.038, 0.235, 0.315], [Math.PI / 2 + 0.7, 0, -l * 0.2]));
    }));
  },
  scorpio({ body: e, main: t, accent: n }) {
    const o = t, a = $(x0("#fbbf24", 16498468), 1.4);
    for (let h = 0; h < 4; h++)
      e.add(d(new p(0.15 - h * 0.012, 18, 12), o, [0, 0.17, 0.12 - h * 0.11], void 0, [1.1, 0.5, 0.75])), e.add(d(new P(0.13 - h * 0.012, 8e-3, 6, 22, Math.PI), a, [0, 0.17, 0.08 - h * 0.11], [0, 0, 0], [1.1, 0.55, 1]));
    e.add(d(new p(0.1, 16, 12), o, [0, 0.16, 0.24], void 0, [1, 0.6, 0.9])), m0(e, a, 0.2, 0.32, 0.03, 0.012, 1), F((h) => {
      for (let f = 0; f < 4; f++) {
        const u = 0.12 - f * 0.1, M = [h * 0.13, 0.16, u], m = [h * 0.28, 0.22, u + 0.02], y = [h * 0.36, 0, u - 0.02];
        e.add(...U(o, M, m, 0.018, 0.016)), e.add(T(o, m, y, 0.016, 8e-3, 8));
      }
      e.add(...U(o, [h * 0.1, 0.17, 0.28], [h * 0.2, 0.2, 0.38], 0.03, 0.028)), e.add(...U(o, [h * 0.2, 0.2, 0.38], [h * 0.2, 0.2, 0.5], 0.032, 0.04)), e.add(d(new p(0.06, 14, 10), o, [h * 0.2, 0.2, 0.54], void 0, [0.8, 0.7, 1.2])), e.add(d(new C(0.032, 0.14, 10), n, [h * 0.18, 0.2, 0.64], [Math.PI / 2, 0, h * 0.1], [1, 1, 0.7])), e.add(d(new C(0.026, 0.12, 10), n, [h * 0.24, 0.21, 0.62], [Math.PI / 2 - 0.1, 0, -h * 0.3], [1, 1, 0.7]));
    });
    const s = 0.2, i = -0.22, c = 0.26, l = 6;
    for (let h = 0; h < l; h++) {
      const f = Math.PI * (0.08 + h / (l - 1) * 0.7);
      e.add(d(new p(0.065 - h * 6e-3, 14, 10), o, [0, s + Math.sin(f) * c, i - Math.cos(f) * c], [f, 0, 0], [1, 0.8, 1.1]));
    }
    const w = Math.PI * 0.9;
    e.add(d(new p(0.045, 12, 10), a, [0, s + Math.sin(w) * c, i - Math.cos(w) * c])), e.add(d(new C(0.03, 0.14, 10), a, [0, s + Math.sin(w) * c - 0.04, i - Math.cos(w) * c + 0.06], [2.4, 0, 0]));
  },
  burning_fist({ body: e, main: t, accent: n }) {
    const o = E("black_iron", 2829104, 0.45, 0.75), a = $(x0("#fb923c", 16486972), 1.6), s = $(16639626, 1.8);
    e.add(d(new g(0.3, 0.22, 0.24), t, [0, 0.56, -0.02]));
    for (let i = 0; i < 4; i++) {
      const c = -0.11 + i * 0.075;
      e.add(...U(t, [c, 0.66, 0.08], [c, 0.66, 0.16], 0.036, 0.034)), e.add(...U(t, [c, 0.66, 0.16], [c, 0.56, 0.18], 0.034, 0.03)), e.add(T(t, [c, 0.56, 0.18], [c, 0.5, 0.12], 0.03, 0.026)), e.add(d(new p(0.026, 10, 8), a, [c, 0.68, 0.16], void 0, [1, 0.7, 0.8]));
    }
    e.add(...U(t, [-0.16, 0.54, 0.04], [-0.16, 0.5, 0.16], 0.04, 0.034)), e.add(T(t, [-0.16, 0.5, 0.16], [-0.08, 0.5, 0.2], 0.034, 0.028)), e.add(d(V([[0.15, 0.36], [0.17, 0.39], [0.17, 0.46], [0.15, 0.48]], 24), o, [0, 0, -0.04], void 0, [1, 1, 0.85]));
    for (let i = 0; i < 6; i++) {
      const c = i / 6 * Math.PI * 2;
      e.add(d(new p(0.014, 8, 6), A0(), [Math.cos(c) * 0.17, 0.42, Math.sin(c) * 0.145 - 0.04]));
    }
    e.add(d(new C(0.15, 0.36, 18), a, [0, 0.18, -0.05], [Math.PI, 0, 0])), e.add(d(new C(0.08, 0.26, 14), s, [0, 0.22, -0.05], [Math.PI, 0, 0]));
  },
  brimstone_warden({ body: e, main: t, accent: n, enemy: o, rig: a }) {
    const s = t, i = $(x0(o.accentColor, 16436245), 1.2), c = $(16347926, 1.6);
    W0(e, s, s, s, { x: 0.12, hip: 0.28, knee: 0.15, r: 0.07, spread: 0.02 }, a), e.add(d(new r.DodecahedronGeometry(0.24, 1), s, [0, 0.44, 0], [0.2, 0.4, 0], [1.1, 0.95, 0.85])), e.add(d(new r.DodecahedronGeometry(0.1, 0), ht(), [0.12, 0.56, -0.14], [0.5, 0.2, 0.1])), e.add(d(new r.DodecahedronGeometry(0.08, 0), ht(), [-0.15, 0.5, -0.12], [0.1, 0.7, 0.3]));
    for (const [l, w, h] of [[0.06, 0.4, 0.6], [-0.08, 0.48, -0.4], [0.02, 0.32, -0.2]]) e.add(d(new g(0.012, 0.14, 0.01), c, [l, w, 0.2], [0.2, 0, h]));
    e.add(d(new r.DodecahedronGeometry(0.09, 0), s, [0, 0.66, 0.1])), m0(e, i, 0.67, 0.18, 0.035, 0.014, 0.7), F((l) => {
      e.add(...U(s, [l * 0.2, 0.56, 0], [l * 0.26, 0.74, 0.03], 0.06, 0.05)), e.add(...U(s, [l * 0.26, 0.74, 0.03], [l * 0.16, 0.86, 0.02], 0.05, 0.045));
    }), e.add(d(V([[0.03, 0.82], [0.12, 0.84], [0.2, 0.9], [0.22, 0.95], [0.2, 0.96]], 24), t0())), e.add(d(new P(0.21, 0.014, 6, 28), E("brass", 11962938, 0.36, 0.8), [0, 0.955, 0], [Math.PI / 2, 0, 0])), e.add(d(new p(0.18, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), i, [0, 0.93, 0], void 0, [1, 0.45, 1]));
    for (let l = 0; l < 3; l++) {
      const w = l / 3 * Math.PI * 2;
      e.add(d(new C(0.05, 0.16, 10), c, [Math.cos(w) * 0.07, 1.04, Math.sin(w) * 0.07], [0, 0, Math.cos(w) * 0.2]));
    }
    e.add(d(new C(0.07, 0.22, 12), $(16639626, 1.8), [0, 1.06, 0]));
  },
  cinder_herald({ body: e, main: t, accent: n }) {
    const o = $(16486972, 1.5), a = E("ash_skin", 7037532, 0.9), s = E("ash_trim", 3814192, 0.9), i = t0();
    e.add(d(F0([[0.25, 0], [0.195, 0.15], [0.135, 0.4], [0.155, 0.55], [0.13, 0.64], [0.05, 0.69]], 0.01, 0.09, 20), t, [0, 0, 0], void 0, [1, 1, 0.86])), e.add(d(F0([[0.225, 0.49], [0.195, 0.59], [0.1, 0.69]], 0.01, 0.06, 16), s)), e.add(d(new P(0.142, 0.02, 5, 14), i, [0, 0.41, 0], [Math.PI / 2, 0, 0], [1, 0.86, 1])), e.add(d(new g(0.11, 0.3, 0.014), s, [0, 0.25, 0.165], [-0.2, 0, 0]));
    const c = 0.71, l = 0.02;
    e.add(d(V([[0.04, c - 0.03], [0.1, c], [0.115, c + 0.03], [0.1, c + 0.035]], 14), i, [0, 0, l]));
    for (let f = 0; f < 6; f++) {
      const u = f / 6 * Math.PI * 2 + Math.PI / 6;
      e.add(T(i, [Math.cos(u) * 0.1, c + 0.03, l + Math.sin(u) * 0.1], [Math.cos(u) * 0.092, c + 0.2, l + Math.sin(u) * 0.092], 0.011, 0.01, 4));
    }
    e.add(d(new C(0.135, 0.11, 6), i, [0, c + 0.25, l], [0, Math.PI / 6, 0]), d(new P(0.028, 9e-3, 5, 10), i, [0, c + 0.33, l])), e.add(d(new p(0.068, 9, 7), o, [0, c + 0.085, l]), d(new r.OctahedronGeometry(0.05, 0), o, [0, c + 0.14, l], [0, 0.6, 0], [0.8, 1.5, 0.8]));
    const w = [[0.03, 0.765, 0.13], [0.1, 0.7, 0.23], [0.17, 0.68, 0.33], [0.23, 0.73, 0.42], [0.255, 0.83, 0.465]];
    te(e, n, w, 0.018, 0.05, 9);
    for (const [f, u] of [[1, 0.026], [2, 0.034], [3, 0.043]]) e.add(d(new p(u, 8, 6), n, w[f]));
    e.add(d(new I(0.13, 0.046, 0.11, 14, 1, !0), n, [0.264, 0.88, 0.483], [0.28, 0, -0.2]), d(new p(0.08, 9, 6), o, [0.262, 0.885, 0.482], void 0, [1, 0.45, 1])), e.add(T(t, [0.13, 0.6, 0], [0.27, 0.52, 0.11], 0.052, 0.066, 9), T(t, [0.27, 0.52, 0.11], [0.19, 0.62, 0.25], 0.056, 0.05, 9)), e.add(d(new p(0.046, 8, 7), a, [0.155, 0.672, 0.305], void 0, [1, 0.95, 1.15])), e.add(T(t, [-0.13, 0.6, 0], [-0.26, 0.5, 0.06], 0.052, 0.066, 9), T(t, [-0.26, 0.5, 0.06], [-0.375, 0.56, 0.03], 0.056, 0.046, 9)), e.add(d(new p(0.044, 8, 7), a, [-0.405, 0.575, 0.02])), e.add(T(de(), [-0.41, 0.01, 0.02], [-0.42, 1.16, -0.03], 0.017, 0.015, 7), d(new C(0.03, 0.09, 5), i, [-0.42, 1.2, -0.03])), e.add(T(de(), [-0.58, 1.08, -0.01], [-0.26, 1.08, -0.01], 0.011, 0.011, 5));
    const h = new r.Shape();
    h.moveTo(-0.14, 0), h.lineTo(0.14, 0), h.lineTo(0.14, -0.4), h.lineTo(0.07, -0.31), h.lineTo(0, -0.42), h.lineTo(-0.07, -0.31), h.lineTo(-0.14, -0.4), e.add(d(I0(h, 0.014), n, [-0.42, 1.08, 5e-3])), e.add(d(new P(0.062, 0.016, 5, 8), o, [-0.42, 0.93, 0.017]));
  },
  shade_duelist({ body: e, main: t, accent: n }) {
    const o = E("razor_steel", 15134197, 0.18, 0.9), a = $(x0("#a5b4fc", 10859772), 1.8), s = E("shade_wisp", 1973067, 0.8, 0, { transparent: !0, opacity: 0.7, depthWrite: !1 });
    e.add(...U(t, [0.06, 0.36, 0.02], [0.08, 0.2, 0.16], 0.04, 0.035)), e.add(T(t, [0.08, 0.2, 0.16], [0.08, 0.06, 0.18], 0.035, 0.026)), e.add(d(new p(0.035, 10, 8), p0(), [0.08, 0.035, 0.21], void 0, [0.9, 0.7, 1.6])), e.add(...U(t, [-0.06, 0.36, -0.02], [-0.08, 0.2, -0.14], 0.04, 0.035)), e.add(T(t, [-0.08, 0.2, -0.14], [-0.1, 0.06, -0.27], 0.035, 0.026)), e.add(d(new p(0.035, 10, 8), p0(), [-0.1, 0.035, -0.26], void 0, [0.9, 0.7, 1.6])), e.add(d(V([[0.09, 0.34], [0.1, 0.4], [0.12, 0.52], [0.14, 0.6], [0.08, 0.68]], 20), t, [0, 0, 0.02], [0.15, 0, 0])), e.add(d(new P(0.095, 0.012, 6, 22), n, [0, 0.39, 0.02], [Math.PI / 2 + 0.15, 0, 0])), e.add(d(new I(0.1, 0.13, 0.1, 22, 1, !0, Math.PI * 0.6, Math.PI * 1.1), t, [0, 0.72, 0.03], void 0, void 0)), e.add(d(new I(0.15, 0.24, 0.42, 22, 1, !0, Math.PI * 0.55, Math.PI * 0.9), E("shade_cape", 1249582, 0.85, 0, { side: r.DoubleSide }), [0, 0.47, -0.02], [-0.15, 0, 0])), e.add(d(new p(0.09, 16, 12), t, [0, 0.8, 0.07])), m0(e, a, 0.81, 0.15, 0.03, 0.014, 0.6), B0(e, t, t, p0(), [0.12, 0.63, 0.04], [0.2, 0.58, 0.18], [0.22, 0.56, 0.32], 0.03), e.add(d(new p(0.05, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), n, [0.22, 0.56, 0.35], [Math.PI / 2, 0, 0])), e.add(d(j0(0.6, 0.022, 8e-3, 0.06), o, [0.22, 0.56, 0.36], [Math.PI / 2, 0, 0])), B0(e, t, t, p0(), [-0.12, 0.63, 0], [-0.2, 0.72, -0.08], [-0.16, 0.82, -0.14], 0.03);
    for (let i = 0; i < 4; i++) e.add(d(new C(0.04, 0.24, 8), s, [(i - 1.5) * 0.06, 0.3, -0.16], [Math.PI + 0.5 + i % 2 * 0.2, 0, (i - 1.5) * 0.15]));
  },
  dwarf_warlock({ body: e, main: t, accent: n }) {
    const o = $(15235577, 1.6), a = E("page", 15326400, 0.9), s = E("book_cover", 3870026, 0.7);
    e.add(d(F0([[0.25, 0], [0.235, 0.12], [0.2, 0.3], [0.185, 0.42], [0.08, 0.5]], 0.01, 0.03, 20), t, void 0, void 0, [1, 1, 0.9])), e.add(d(new P(0.212, 0.022, 5, 16), n, [0, 0.26, 0], [Math.PI / 2, 0, 0], [1, 0.9, 1])), e.add(d(new p(0.1, 12, 9), Y(), [0, 0.56, 0.05])), e.add(d(new p(0.034, 8, 6), c0(), [0, 0.545, 0.165], void 0, [0.95, 0.9, 1.2])), F((c) => e.add(d(new p(0.024, 6, 5), o, [c * 0.048, 0.588, 0.142]))), e.add(d(new C(0.115, 0.32, 10), a, [0, 0.385, 0.15], [Math.PI + 0.12, 0, 0], [1.15, 1, 0.6])), F((c) => e.add(T(a, [c * 0.02, 0.525, 0.175], [c * 0.13, 0.47, 0.19], 0.03, 0.01, 6))), e.add(d(V([[0.29, 0.6], [0.2, 0.625], [0.12, 0.655], [0.105, 0.75], [0.065, 0.85]], 20), t, [0, 0, 0.18], [-0.28, 0, 0])), e.add(d(V([[0.12, 0.645], [0.285, 0.592]], 20), t, [0, 0, 0.18], [-0.28, 0, 0])), te(e, t, [[0, 0.81, -0.05], [0.03, 0.9, -0.08], [0.11, 0.93, -0.13], [0.17, 0.885, -0.17]], 0.066, 0.012, 9), e.add(d(new p(0.049, 9, 6), t, [0.03, 0.9, -0.08]), d(new p(0.031, 6, 5), t, [0.11, 0.93, -0.13])), e.add(d(new P(0.119, 0.019, 5, 14), n, [0, 0.642, -5e-3], [Math.PI / 2 - 0.28, 0, 0]));
    for (let c = -1; c < 2; c++) {
      const l = [c * 0.25, 0.7 - Math.abs(c) * 0.05, -0.33];
      e.add(T(a, [c * 0.09, 0.3, -0.2], l, 0.04, 0.04, 8), d(new p(0.024, 6, 5), n, l));
    }
    F((c) => {
      e.add(d(new g(0.17, 0.016, 0.22), s, [c * 0.084, 0.42, 0.37], [0.35, 0, c * 0.2]), d(new g(0.155, 0.02, 0.2), a, [c * 0.08, 0.435, 0.372], [0.35, 0, c * 0.2])), e.add(d(new g(0.09, 6e-3, 0.016), o, [c * 0.08, 0.47, 0.335], [0.35, 0, c * 0.2]), d(new g(0.07, 6e-3, 0.016), o, [c * 0.08, 0.452, 0.385], [0.35, 0, c * 0.2]));
    }), e.add(T(t, [-0.16, 0.43, 0.03], [-0.26, 0.36, 0.2], 0.055, 0.065, 8), d(new p(0.04, 7, 6), c0(), [-0.25, 0.36, 0.25])), e.add(T(t, [0.16, 0.43, 0.03], [0.32, 0.46, 0.16], 0.055, 0.065, 8), d(new p(0.04, 7, 6), c0(), [0.335, 0.48, 0.2]));
    const i = new r.Shape();
    i.moveTo(0, 0), i.quadraticCurveTo(0.075, 0.16, 0.02, 0.4), i.quadraticCurveTo(-0.05, 0.22, 0, 0), e.add(d(new r.ShapeGeometry(i, 5), E("quill_feather", 16118015, 0.6, 0, { side: r.DoubleSide }), [0.33, 0.47, 0.23], [-0.2, 0.5, -0.45])), e.add(d(new C(0.014, 0.09, 5), o, [0.31, 0.43, 0.25], [Math.PI, 0, -0.45]));
  },
  thief(e) {
    const { body: t, main: n, accent: o } = e;
    W0(t, p0(), p0(), o0(), { x: 0.06, hip: 0.33, knee: 0.2, bend: 0.09, r: 0.036, spread: 0.05, stride: 0.1 }, e.rig), t.add(d(V([[0.075, 0.28], [0.07, 0.38], [0.105, 0.52], [0.1, 0.6], [0.04, 0.66]], 14), p0(), [0, 0, 0], [0.32, 0, 0], [1, 1, 0.8])), t.add(d(F0([[0.215, 0.1], [0.185, 0.26], [0.16, 0.42], [0.145, 0.56], [0.1, 0.66], [0.05, 0.7]], 1.5, 0.12, 20), n, [0, 0, -0.02], [0.33, 0, 0], [1, 1, 0.9]));
    for (const [i, c, l] of [[-0.13, 0.13, 0.042], [0, 0.17, 0.052], [0.13, 0.12, 0.042]]) te(t, n, [[i * 0.9, c + 0.16, -0.12], [i * 1.25, c, -0.25], [i * 1.15, c - 0.05, -0.33], [i * 1.55, c - 0.04, -0.4]], l, 4e-3, 5);
    t.add(d(new p(0.112, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.76), n, [0, 0.785, 0.2], [-0.9, 0, 0], [0.92, 1.15, 1.08]));
    const a = [[0, 0.838, 0.17], [0, 0.85, 0.095], [3e-3, 0.828, 0.03], [8e-3, 0.775, -0.02], [0.012, 0.71, -0.045]];
    te(t, n, a, 0.092, 0.012, 9);
    for (const [i, c] of [[1, 0.072], [2, 0.052], [3, 0.032]]) t.add(d(new p(c, 9, 6), n, a[i]));
    t.add(d(new p(0.08, 12, 8), Y(), [0, 0.785, 0.245], void 0, [0.95, 1.1, 0.75])), F((i) => t.add(d(new p(0.024, 8, 6), $(16436245, 1.8), [i * 0.036, 0.8, 0.298], [0, 0, i * 0.5], [1.3, 0.42, 0.6]))), t.add(d(new P(0.082, 0.028, 6, 12), n, [0, 0.69, 0.165], [Math.PI / 2 + 0.45, 0, 0], [1.1, 1, 1])), t.add(d(new P(0.08, 0.018, 5, 12), o, [0, 0.36, 0.055], [Math.PI / 2 + 0.32, 0, 0], [1, 0.85, 1])), t.add(d(new g(0.04, 0.17, 0.012), o, [-0.07, 0.27, 0.13], [0.05, 0, -0.12])), t.add(d(new p(0.048, 10, 8), o0(), [0.095, 0.29, 0.12], void 0, [1, 1.1, 1]), d(new P(0.022, 9e-3, 5, 9), C0(), [0.095, 0.342, 0.12], [Math.PI / 2, 0, 0]));
    const s = E("razor_steel", 15134197, 0.3, 0.5);
    u0(e, "armR", [0.115, 0.61, 0.16], () => {
      t.add(T(n, [0.1, 0.62, 0.15], [0.235, 0.5, 0.2], 0.042, 0.03), d(new p(0.031, 6, 5), p0(), [0.235, 0.5, 0.2])), t.add(T(p0(), [0.235, 0.5, 0.2], [0.2, 0.47, 0.37], 0.029, 0.023), d(new p(0.031, 6, 5), o0(), [0.2, 0.47, 0.385])), t.add(d(j0(0.3, 0.045, 0.012, 0.13, 0.03), s, [0.2, 0.475, 0.4], [1.35, 0, -0.25]), d(new g(0.075, 0.018, 0.024), o0(), [0.2, 0.475, 0.4], [1.35, 0, -0.25]));
    }), u0(e, "armL", [-0.115, 0.61, 0.16], () => {
      t.add(T(n, [-0.1, 0.62, 0.15], [-0.25, 0.54, 0.12], 0.042, 0.03), d(new p(0.031, 6, 5), p0(), [-0.25, 0.54, 0.12])), t.add(T(p0(), [-0.25, 0.54, 0.12], [-0.29, 0.62, 0.26], 0.029, 0.023), d(new p(0.031, 6, 5), o0(), [-0.29, 0.625, 0.275])), t.add(d(j0(0.24, 0.04, 0.012, 0.11, 0.025), s, [-0.29, 0.61, 0.285], [Math.PI - 0.35, 0, 0.15]), d(new g(0.065, 0.018, 0.024), o0(), [-0.29, 0.61, 0.285], [Math.PI - 0.35, 0, 0.15]));
    });
  },
  shaman(e) {
    const { body: t, main: n, accent: o } = e, a = $(9684477, 1.8), s = E("weaver_copper", 13662782, 0.4, 0.45), i = E("feather_white", 15067115, 0.8);
    t.add(d(Ie([[0.19, 0], [0.17, 0.1], [0.12, 0.4]], 7, 0.03, 20), E("weaver_skirt", 5978654, 0.9))), t.add(d(F0([[0.32, 0.27], [0.27, 0.42], [0.17, 0.57], [0.07, 0.65]], 0.01, 0.075, 24), n)), t.add(d(F0([[0.33, 0.265], [0.31, 0.32]], 0.01, 0.075, 24), o, [0, 4e-3, 0])), t.add(d(new p(0.1, 12, 9), n, [0, 0.75, 0]));
    const c = [-0.16, 0, 0];
    t.add(d(I0(ie(0.2, 0.31, 0.08), 0.036), i, [0, 0.755, 0.11], c)), t.add(d(new g(0.19, 0.03, 0.03), s, [0, 0.838, 0.138], c), d(new g(0.032, 0.13, 0.036), s, [0, 0.75, 0.138], c)), F((l) => {
      t.add(d(new g(0.066, 0.034, 0.024), a, [l * 0.054, 0.792, 0.146], [-0.16, 0, l * 0.3])), t.add(d(new g(0.016, 0.075, 0.012), o, [l * 0.062, 0.7, 0.127], [-0.16, 0, l * 0.3]));
    }), t.add(d(new g(0.07, 0.022, 0.02), Y(), [0, 0.655, 0.115], c));
    for (let l = -4; l <= 4; l++) {
      const w = l * 0.32, h = l % 2 ? 0.27 : 0.32;
      t.add(d(new C(0.042, 0.24, 6), l % 2 ? o : i, [Math.sin(w) * h * 0.72, 0.77 + Math.cos(w) * h * 0.72, 0.05], [-0.16, 0, -w], [1, 1, 0.3]));
    }
    u0(e, "armL", [-0.15, 0.58, 0.02], () => {
      t.add(T(n, [-0.13, 0.58, 0.02], [-0.28, 0.49, 0.12], 0.045, 0.06, 8), T(c0(), [-0.28, 0.49, 0.12], [-0.32, 0.5, 0.21], 0.028, 0.024, 7)), t.add(d(new p(0.036, 7, 6), c0(), [-0.325, 0.505, 0.225])), t.add(d(new P(0.036, 0.012, 5, 9), s, [-0.295, 0.493, 0.155], [0.2, -0.4, 0]));
    }), u0(e, "armR", [0.15, 0.58, 0.02], () => {
      t.add(T(n, [0.13, 0.58, 0.02], [0.28, 0.5, 0.1], 0.045, 0.06, 8), T(c0(), [0.28, 0.5, 0.1], [0.34, 0.5, 0.17], 0.028, 0.024, 7)), t.add(d(new p(0.036, 7, 6), c0(), [0.35, 0.5, 0.18])), t.add(T(E("weaver_skirt", 5978654, 0.9), [0.35, 0.03, 0.18], [0.35, 0.86, 0.18], 0.018, 0.02, 7)), t.add(d(new P(0.105, 0.016, 6, 18, Math.PI * 1.7), s, [0.35, 0.97, 0.18], [0, 0, Math.PI * 0.65]));
      for (let l = 0; l < 3; l++) t.add(d(new P(0.026, 9e-3, 5, 9), s, [0.35, 0.72 + l * 0.045, 0.18], [Math.PI / 2, 0, 0]));
      t.add(d(new r.IcosahedronGeometry(0.052, 0), a, [0.35, 0.97, 0.18]));
      for (let l = 0; l < 3; l++) {
        const w = 0.5 + l * 2.1;
        t.add(T(a, [0.35, 0.97, 0.18], [0.35 + Math.cos(w) * 0.095, 0.97 + Math.sin(w) * 0.095, 0.18], 0.012, 4e-3, 4));
      }
    });
  },
  crab({ body: e, main: t, accent: n, rig: o }) {
    const a = $(16639626, 1.2);
    e.add(d(V([[1e-3, 0.02], [0.2, 0.02], [0.27, 0.12], [0.3, 0.22], [0.27, 0.3], [0.16, 0.36], [1e-3, 0.38]], 26), t, [0, 0, -0.02], void 0, [1.3, 1, 1.05]));
    for (const [i, c] of [[0.14, 0.275], [0.22, 0.3], [0.3, 0.27]])
      e.add(d(new P(c, 0.016, 6, 30), n, [0, i, -0.02], [Math.PI / 2, 0, 0], [1.3, 1, 1]));
    e.add(d(new g(0.06, 0.06, 0.32), n, [0, 0.36, -0.02]));
    const s = [[], []];
    F((i) => {
      e.add(...U(t, [i * 0.1, 0.3, 0.2], [i * 0.12, 0.44, 0.26], 0.018, 0.015)), e.add(d(new p(0.036, 12, 10), a, [i * 0.12, 0.45, 0.27])), e.add(d(new p(0.016, 8, 6), Y(), [i * 0.12, 0.45, 0.295], void 0, [1, 1, 0.5]));
      const c = e.children.length;
      B0(e, t, t, n, [i * 0.24, 0.2, 0.12], [i * 0.36, 0.24, 0.26], [i * 0.34, 0.22, 0.4], 0.034), e.add(d(new C(0.055, 0.2, 8), n, [i * 0.36, 0.22, 0.5], [Math.PI / 2, 0, -i * 0.25])), e.add(d(new p(0.02, 8, 6), Y(), [i * 0.36, 0.22, 0.6]));
      const l = d(new C(0.04, 0.15, 7), t, [i * 0.31, 0.19, 0.48], [Math.PI / 2, 0, i * 0.2]), [w, h] = i < 0 ? ["clawL", "pincerL"] : ["clawR", "pincerR"];
      o?.attach(w, [i * 0.24, 0.2, 0.12], e.children.slice(c)), o?.attach(h, [i * 0.33, 0.2, 0.41], [l], w), e.add(l), [0.1, -0.03, -0.16].forEach((f, u) => {
        const M = e.children.length;
        e.add(...U(t, [i * 0.2, 0.18, f], [i * 0.36, 0.27, f + 0.02], 0.024, 0.02)), e.add(T(n, [i * 0.36, 0.27, f + 0.02], [i * 0.47, 0, f - 0.02], 0.02, 0.011)), e.add(d(new p(0.016, 8, 6), n, [i * 0.47, 0.012, f - 0.02])), s[(u + (i < 0 ? 0 : 1)) % 2].push(...e.children.slice(M));
      });
    }), o?.attach("tripodA", [0, 0, 0], s[0]), o?.attach("tripodB", [0, 0, 0], s[1]);
  },
  swarm({ body: e, main: t, accent: n }) {
    const o = k("swarm_wing", () => new r.MeshStandardMaterial({ color: 14870768, transparent: !0, opacity: 0.55, roughness: 0.2, side: r.DoubleSide, depthWrite: !1 })), a = $(15680580, 1.1);
    for (let s = 0; s < 6; s++) {
      const i = s / 6 * Math.PI * 2, c = new r.Group();
      c.position.set(Math.cos(i) * 0.22, 0.44 + s % 3 * 0.12, Math.sin(i) * 0.22), c.rotation.y = i + Math.PI / 2, c.add(
        d(new p(0.032, 10, 8), t, [0, 0, 0], void 0, [1, 0.9, 1.1]),
        d(new p(0.04, 10, 8), s % 2 === 0 ? t : n, [0, 0, -0.055], void 0, [0.85, 0.85, 1.5]),
        d(new p(0.02, 8, 6), Y(), [0, 6e-3, 0.036]),
        d(new p(7e-3, 6, 5), a, [0.011, 0.012, 0.05]),
        d(new p(7e-3, 6, 5), a, [-0.011, 0.012, 0.05]),
        d(dt(0.1, 0.05, 2, 6e-3), o, [0.02, 0.03, 0], [0.25, 0, 0.3]),
        d(dt(0.1, 0.05, 2, 6e-3), o, [-0.02, 0.03, 0], [0.25, Math.PI, 0.3])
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
      e.add(d(new p(0.12, 14, 10), Y(), [s * 0.17, 0.5, 0.34], void 0, [1, 1.1, 0.55])), e.add(d(new p(0.085, 14, 10), n, [s * 0.17, 0.5, 0.38], void 0, [1, 1.05, 0.6])), e.add(d(new p(0.035, 10, 8), o, [s * 0.17, 0.5, 0.44], void 0, [1, 1, 0.5])), e.add(d(new p(0.012, 8, 6), Y(), [s * 0.2, 0.53, 0.46]));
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
      e.add(T(t, c, l, 0.05, 0.035)), e.add(d(new p(0.045, 10, 8), n, [l[0], 0.045, l[2]], void 0, [1, 0.55, 1]));
    }
    for (let s = 0; s < 5; s++) {
      const i = s / 5 * Math.PI * 2;
      e.add(d(new C(0.035, 0.14, 8), n, [Math.cos(i) * 0.14, 0.8, Math.sin(i) * 0.14]));
    }
  },
  evil_eye({ body: e, main: t, accent: n }) {
    const o = t0();
    e.add(d(new p(0.32, 24, 18), t, [0, 0.56, 0])), e.add(d(new P(0.33, 0.045, 8, 28, Math.PI), o, [0, 0.56, 0.02])), e.add(d(new p(0.17, 16, 12), n, [0, 0.56, 0.24], void 0, [1, 1, 0.45])), e.add(d(new P(0.17, 0.018, 8, 24), Y(), [0, 0.56, 0.245])), e.add(d(new p(0.06, 14, 10), Y(), [0, 0.56, 0.34], void 0, [0.35, 1.5, 0.5])), e.add(d(new p(0.022, 8, 6), $(16777215, 1.2), [0.07, 0.64, 0.33]));
    for (let a = 0; a < 3; a++) {
      const s = (a - 1) * 0.3, i = [s, 0.03, -0.34 - (a === 1 ? 0.04 : 0)];
      e.add(...U(t, [s * 0.4, 0.3, -0.12], i, 0.05, 0.018)), e.add(d(new p(0.03, 10, 8), n, [i[0], 0.03, i[2]]));
    }
  },
  vaelor({ body: e, main: t, accent: n }) {
    const o = $(16707722, 0.8);
    e.add(d(new r.IcosahedronGeometry(0.46, 1), t, [0, 0.72, 0], void 0, [1, 1.15, 0.9])), e.add(d(new p(0.2, 14, 12), n, [0, 0.74, 0.34])), e.add(d(new P(0.2, 0.02, 8, 24), Y(), [0, 0.74, 0.36])), e.add(d(new p(0.07, 14, 10), Y(), [0, 0.74, 0.5], void 0, [0.45, 1.5, 0.5])), e.add(d(new p(0.025, 8, 6), o, [0.06, 0.78, 0.5]));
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
    const { root: t, lid: n } = on({ mouth: !0 });
    n.rotation.x = tn, e.add(t), e.userData.mimicLid = n;
  },
  spark_automaton({ body: e, main: t, accent: n }) {
    const o = $(9684477, 1.4);
    e.add(d(new p(0.22, 18, 14), t, [0, 0.56, 0], void 0, [1, 0.8, 1])), e.add(d(new P(0.225, 0.025, 8, 36), n, [0, 0.56, 0], [Math.PI / 2, 0, 0])), e.add(d(new p(0.07, 14, 10), o, [0, 0.56, 0.2], void 0, [1, 1, 0.5])), e.add(d(new P(0.075, 0.012, 8, 20), n, [0, 0.56, 0.205]));
    for (let a = 0; a < 3; a++) {
      const s = a / 3 * Math.PI * 2 + 0.2;
      e.add(T(n, [0, 0.5, 0], [Math.cos(s) * 0.24, 0.42, Math.sin(s) * 0.24], 0.016, 0.012)), e.add(d(j0(0.14, 0.05, 0.012, 0.04), n, [Math.cos(s) * 0.2, 0.42, Math.sin(s) * 0.2], [Math.PI / 2, 0, s]));
    }
    e.add(d(new C(0.07, 0.14, 10), $(6333946, 1.1), [0, 0.36, 0], [Math.PI, 0, 0])), e.add(T(n, [0, 0.76, 0], [0, 0.92, 0], 0.03, 0.02));
    for (let a = 0; a < 3; a++) e.add(d(new P(0.035 + a * 8e-3, 8e-3, 6, 14), n, [0, 0.8 + a * 0.04, 0], [Math.PI / 2, 0, 0]));
    e.add(d(new p(0.045, 12, 10), o, [0, 0.94, 0]));
    for (let a = 0; a < 3; a++) {
      const s = a / 3 * Math.PI * 2 + 0.5;
      e.add(T(o, [0, 0.94, 0], [Math.cos(s) * 0.1, 1, Math.sin(s) * 0.1], 5e-3, 3e-3));
    }
  },
  slime({ body: e, main: t, accent: n }) {
    const o = k(`mm_jelly_${t.color.getHexString()}`, () => new r.MeshStandardMaterial({ color: t.color.clone().offsetHSL(0, 0, 0.08), roughness: 0.12, transparent: !0, opacity: 0.5, depthWrite: !1 })), a = V([[0.345, 0], [0.375, 0.05], [0.36, 0.14], [0.335, 0.25], [0.285, 0.36], [0.2, 0.445], [0.1, 0.485], [1e-3, 0.495]], 28), s = a.attributes.position;
    for (let c = 0; c < s.count; c++) {
      const l = s.getX(c), w = s.getY(c), h = s.getZ(c), f = Math.atan2(h, l), u = 1 + 0.035 * Math.sin(f * 3 + w * 6) + 0.03 * Math.sin(f * 5 - w * 8);
      s.setXYZ(c, l * u, w, h * u);
    }
    a.computeVertexNormals(), e.add(d(V([[0.4, 0], [0.42, 0.018], [0.39, 0.05], [0.3, 0.075], [1e-3, 0.08]], 24), t));
    for (const [c, l, w] of [[0.22, 0.24, 0.2], [-0.28, 0.12, 0.18], [-0.08, 0.29, 0.17], [0.3, -0.1, 0.15], [-0.17, -0.25, 0.18]]) e.add(d(new p(w, 12, 7), t, [c, 4e-3, l], void 0, [1.1, 0.2, 1]));
    const i = [-0.02, 0.3, 0.13];
    e.add(d(new p(0.108, 14, 10), h0(), i, [-0.1, 0, 0.18], [0.92, 0.95, 1])), e.add(d(new g(0.105, 0.055, 0.07), h0(), [-2e-3, 0.212, 0.18], [-0.05, 0, 0.18])), F((c) => {
      e.add(d(new p(0.036, 8, 6), Y(), [i[0] + c * 0.044, i[1] + 8e-3 + c * 9e-3, i[2] + 0.084], void 0, [1, 1.05, 0.55])), e.add(d(new p(0.021, 6, 5), n, [i[0] + c * 0.044, i[1] + 8e-3 + c * 9e-3, i[2] + 0.104]));
    });
    for (let c = 0; c < 3; c++) e.add(d(new P(0.085 - c * 0.01, 0.011, 5, 9, Math.PI * 1.2), h0(), [0.06, 0.2 - c * 0.045, -0.02 - c * 0.02], [Math.PI / 2 + 0.3, 0.2, 0.4]));
    e.add(T(h0(), [-0.2, 0.14, 0.02], [-0.1, 0.3, -0.08], 0.017, 0.016, 7)), F((c) => e.add(d(new p(0.024, 6, 5), h0(), [-0.2 + c * 0.014, 0.137, 0.02 + c * 0.012])));
    for (const [c, l, w, h] of [[0.19, 0.27, 0.12, 0.03], [0.13, 0.4, 0.02, 0.022], [-0.18, 0.35, 0.06, 0.026], [0.24, 0.14, 0.05, 0.022], [-0.06, 0.43, -0.03, 0.018]]) e.add(d(new p(h, 7, 6), n, [c, l, w]));
    e.add(d(new g(0.042, 0.34, 0.012), A0(), [0.1, 0.42, -0.13], [-0.3, 0.3, -0.38]), d(new g(0.15, 0.024, 0.03), E("slime_brass", 11109695, 0.5, 0.6), [0.165, 0.582, -0.182], [-0.3, 0.3, -0.38])), e.add(T(o0(), [0.168, 0.59, -0.184], [0.202, 0.675, -0.212], 0.015, 0.015, 6), d(new p(0.024, 7, 6), E("slime_brass", 11109695, 0.5, 0.6), [0.206, 0.686, -0.215])), e.add(d(a, o));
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
      e.add(d(new C(0.022, 0.09, 6), n, [s * 0.035, 0.18, 0.22], [Math.PI - 0.6, 0, s * 0.1]));
      for (let i = 0; i < 4; i++) {
        const c = 0.12 - i * 0.1;
        e.add(...U(t, [s * 0.13, 0.3, c], [s * 0.33, 0.4, c], 0.018, 0.016)), e.add(T(t, [s * 0.33, 0.4, c], [s * 0.46, 0, c - 0.04], 0.016, 9e-3)), e.add(d(new p(0.014, 8, 6), n, [s * 0.46, 0.01, c - 0.04]));
      }
    });
  },
  cultist_acolyte(e) {
    const { body: t, accent: n } = e, o = $(12616956, 1.4), a = E("acolyte_robe", 6961820, 0.85, 0, { side: r.DoubleSide });
    t.add(d(F0([[0.2, 0], [0.15, 0.13], [0.085, 0.34], [0.12, 0.5], [0.1, 0.58], [0.045, 0.62]], 0.01, 0.05, 20), a, [0, 0, 0], void 0, [1, 1, 1.05])), t.add(d(new g(0.22, 0.012, 0.24), a, [0, 0.012, -0.24], [0, 0.1, 0])), t.add(d(new P(0.095, 0.02, 5, 12), n, [0, 0.345, 0], [Math.PI / 2, 0, 0]), d(new g(0.06, 0.25, 0.012), n, [0, 0.21, 0.125], [-0.3, 0, 0])), t.add(d(new P(0.088, 0.04, 6, 9), a, [0, 0.62, -0.01], [Math.PI / 2 - 0.35, 0, 0])), t.add(d(new p(0.095, 12, 9), a, [0, 0.715, 0.018], void 0, [0.96, 1.06, 1.02])), t.add(d(new p(0.103, 12, 8, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.2, Math.PI * 0.55), n, [0, 0.715, 0.022], void 0, [0.92, 1.05, 1])), t.add(d(new p(0.036, 9, 7), Y(), [0, 0.735, 0.108], [-0.2, 0, 0], [1.35, 0.75, 0.5]), d(new p(0.019, 7, 6), o, [0, 0.737, 0.126])), F((s) => te(t, n, [[0, 0.8, -0.03], [s * 0.1, 0.815, -0.03], [s * 0.175, 0.89, -0.03], [s * 0.18, 0.985, -0.03]], 0.026, 5e-3)), F((s) => {
      t.add(T(a, [s * 0.1, 0.56, 0.01], [s * 0.2, 0.66, 0.07], 0.045, 0.062, 8)), t.add(T(c0(), [s * 0.17, 0.63, 0.05], [s * 0.225, 0.76, 0.12], 0.028, 0.025, 7), T(c0(), [s * 0.225, 0.76, 0.12], [s * 0.1, 0.95, 0.15], 0.025, 0.02, 7)), t.add(d(new p(0.032, 7, 6), c0(), [s * 0.092, 0.965, 0.152], void 0, [0.8, 1.3, 1]));
    }), t.add(d(new p(0.074, 12, 9), o, [0, 1, 0.155])), t.add(d(new P(0.115, 7e-3, 4, 18), o, [0, 1, 0.155], [1.2, 0.35, 0]));
  },
  clockwork_repairer({ body: e, main: t, accent: n }) {
    const o = E("brass", 11962938, 0.36, 0.8), a = t0(), s = $(3718648, 1.4);
    for (const i of [0.6, Math.PI - 0.6, -Math.PI / 2]) {
      const c = Math.cos(i), l = Math.sin(i);
      e.add(...U(a, [c * 0.12, 0.36, l * 0.12], [c * 0.27, 0.3, l * 0.27], 0.032, 0.034)), e.add(T(o, [c * 0.27, 0.3, l * 0.27], [c * 0.25, 0.04, l * 0.25], 0.028, 0.016)), e.add(d(new I(0.035, 0.055, 0.04, 12), a, [c * 0.25, 0.02, l * 0.25]));
    }
    e.add(d(V([[0.06, 0.28], [0.15, 0.32], [0.2, 0.42], [0.2, 0.54], [0.15, 0.64], [0.07, 0.67]], 22), t)), e.add(d(At(0.225, 14, 0.035), o, [0, 0.4, 0], [Math.PI / 2, 0, 0])), e.add(d(new P(0.198, 0.016, 8, 28), n, [0, 0.55, 0], [Math.PI / 2, 0, 0])), e.add(d(new I(0.055, 0.055, 0.03, 16), o, [0, 0.48, 0.195], [Math.PI / 2, 0, 0])), e.add(d(new I(0.042, 0.042, 0.034, 16), h0(), [0, 0.48, 0.198], [Math.PI / 2, 0, 0])), e.add(d(new g(7e-3, 0.036, 6e-3), a, [8e-3, 0.488, 0.217], [0, 0, -0.6])), e.add(d(new I(0.05, 0.06, 0.06, 14), a, [0, 0.69, 0])), e.add(d(new p(0.115, 18, 14), t, [0, 0.79, 0], void 0, [1.05, 0.88, 1])), e.add(d(new I(0.068, 0.076, 0.07, 18), o, [0, 0.79, 0.1], [Math.PI / 2, 0, 0])), e.add(d(new p(0.052, 14, 10), s, [0, 0.79, 0.132], void 0, [1, 1, 0.5])), e.add(d(new g(0.13, 0.018, 0.08), a, [0, 0.862, 0.105], [0.35, 0, 0])), e.add(T(a, [0.07, 0.87, -0.03], [0.1, 1, -0.06], 7e-3), d(new p(0.016, 8, 6), s, [0.1, 1.01, -0.06])), e.add(d(new p(0.055, 14, 10), o, [0.21, 0.58, 0])), e.add(...U(a, [0.23, 0.57, 0.01], [0.31, 0.45, 0.08], 0.032, 0.03)), e.add(T(o, [0.31, 0.45, 0.08], [0.29, 0.45, 0.26], 0.03, 0.022)), e.add(T(a, [0.29, 0.45, 0.25], [0.28, 0.45, 0.33], 0.018, 0.011)), e.add(d(new C(0.024, 0.09, 10), s, [0.277, 0.45, 0.375], [Math.PI / 2, 0, 0])), e.add(d(new I(0.06, 0.06, 0.24, 16), o, [0.02, 0.56, -0.2], [0, 0, 0.15])), e.add(T(o0(), [0.06, 0.66, -0.19], [0.25, 0.64, -0.08], 0.012), T(o0(), [0.25, 0.64, -0.08], [0.31, 0.47, 0.07], 0.012)), e.add(d(new p(0.055, 14, 10), o, [-0.21, 0.58, 0])), e.add(...U(a, [-0.23, 0.57, 0.01], [-0.31, 0.44, 0.07], 0.032, 0.03)), e.add(T(o, [-0.31, 0.44, 0.07], [-0.3, 0.42, 0.21], 0.028, 0.022)), e.add(d(new g(0.03, 0.2, 0.022), A0(), [-0.3, 0.46, 0.25], [0.35, 0, 0])), F((i) => e.add(d(new g(0.024, 0.075, 0.024), A0(), [-0.3 + i * 0.03, 0.585, 0.295], [0.35, 0, -i * 0.25])));
  },
  scavenger({ body: e, main: t, accent: n }) {
    const o = E("gremlin_sack", 9069113, 0.95), a = E("gremlin_claw", 2762272, 0.6), s = E("gremlin_ear", 13201498, 0.8);
    F((i) => {
      e.add(...U(t, [i * 0.05, 0.27, -0.03], [i * 0.15, 0.18, 0.05], 0.038, 0.034)), e.add(T(t, [i * 0.15, 0.18, 0.05], [i * 0.11, 0.045, -0.01], 0.031, 0.021)), e.add(d(new p(0.042, 9, 6), t, [i * 0.125, 0.026, 0.045], [0, i * 0.3, 0], [0.9, 0.55, 2.1]));
      for (let c = -1; c < 2; c++) e.add(d(new C(0.011, 0.04, 5), a, [i * 0.15 + c * 0.024, 0.018, 0.128], [Math.PI / 2, 0, 0]));
    }), e.add(d(new p(0.09, 12, 8), t, [0, 0.31, -0.01], [0.3, 0, 0], [1, 0.95, 0.95])), e.add(d(new p(0.095, 12, 9), t, [0, 0.43, 0.05], [0.5, 0, 0], [1.1, 1.15, 0.85])), e.add(d(F0([[0.13, 0.17], [0.115, 0.24], [0.085, 0.3]], 0.01, 0.05, 14), o0(), [0, 0, -0.01])), e.add(T(o0(), [-0.09, 0.5, 0.09], [0.1, 0.35, 0.09], 0.018, 0.018, 5)), e.add(T(t, [0, 0.48, 0.07], [0, 0.57, 0.15], 0.046, 0.05, 8)), e.add(d(new p(0.128, 16, 12), t, [0, 0.62, 0.19], [-0.15, 0, 0], [1.18, 0.86, 0.95])), e.add(d(new p(0.09, 12, 8), t, [0, 0.555, 0.235], void 0, [1.25, 0.55, 0.9])), F((i) => e.add(d(new g(0.095, 0.03, 0.05), t, [i * 0.05, 0.688, 0.272], [-0.2, 0, i * 0.35]))), te(e, t, [[0, 0.63, 0.29], [0, 0.625, 0.375], [0, 0.565, 0.43]], 0.038, 0.012, 8), F((i) => {
      e.add(d(new p(0.036, 9, 7), $(16436245, 1.2), [i * 0.066, 0.648, 0.284], void 0, [1.1, 0.95, 0.6])), e.add(d(new p(0.012, 6, 5), Y(), [i * 0.061, 0.65, 0.309], void 0, [0.7, 1.4, 0.5]));
    }), e.add(d(new g(0.17, 0.04, 0.03), Y(), [0, 0.565, 0.303], [-0.1, 0, 0]));
    for (let i = 0; i < 6; i++) e.add(d(new C(0.014, 0.036, 4), le(), [(i - 2.5) * 0.029, i % 2 ? 0.576 : 0.556, 0.32], [i % 2 ? Math.PI : 0, 0, 0]));
    F((i) => {
      e.add(d(new C(0.072, 0.32, 9), t, [i * 0.27, 0.66, 0.13], [-0.45, 0, -i * 1.32], [1, 1, 0.34])), e.add(d(new C(0.046, 0.25, 8), s, [i * 0.25, 0.662, 0.153], [-0.45, 0, -i * 1.32], [1, 1, 0.28]));
    }), e.add(d(new P(0.028, 8e-3, 5, 9), C0(), [0.33, 0.635, 0.16], [0, 0.6, 0])), e.add(...U(t, [-0.1, 0.5, 0.05], [-0.25, 0.42, 0.04], 0.033, 0.028)), e.add(T(t, [-0.25, 0.42, 0.04], [-0.17, 0.57, -0.02], 0.026, 0.022), d(new p(0.038, 8, 6), t, [-0.16, 0.585, -0.03])), e.add(...U(t, [0.1, 0.5, 0.05], [0.27, 0.42, 0.13], 0.033, 0.028)), e.add(T(t, [0.27, 0.42, 0.13], [0.27, 0.38, 0.33], 0.026, 0.021), d(new p(0.036, 8, 6), t, [0.27, 0.38, 0.345], void 0, [1.1, 0.8, 1.1]));
    for (let i = -1; i < 2; i++) e.add(T(t, [0.27 + i * 0.022, 0.385, 0.365], [0.27 + i * 0.044, 0.4, 0.42], 0.012, 9e-3, 5), d(new C(0.011, 0.045, 5), a, [0.27 + i * 0.052, 0.396, 0.438], [Math.PI / 2 + 0.3, 0, -i * 0.25]));
    e.add(d(new p(0.17, 14, 11), o, [0.02, 0.47, -0.2], [0, 0, 0.15], [1.1, 1.05, 0.95])), e.add(d(new p(0.11, 10, 8), o, [0.13, 0.37, -0.2]), d(new p(0.1, 10, 8), o, [-0.1, 0.37, -0.23])), e.add(d(new C(0.085, 0.14, 9), o, [-0.09, 0.64, -0.12], [Math.PI - 0.35, 0, 0.55]), d(new P(0.04, 0.014, 5, 9), o0(), [-0.08, 0.61, -0.13], [Math.PI / 2 - 0.35, 0.3, 0])), e.add(d(new g(0.11, 0.11, 0.014), n, [0.1, 0.5, -0.358], [0.1, -0.25, 0.3])), e.add(T(C0(), [0.1, 0.56, -0.2], [0.17, 0.78, -0.25], 0.013, 0.013, 6), d(new g(0.13, 0.024, 0.024), C0(), [0.142, 0.69, -0.23], [0, 0, -0.31]), d(new p(0.024, 8, 6), C0(), [0.173, 0.79, -0.252]));
    for (const [i, c, l, w] of [[-0.12, 0.71, -0.08, 0.4], [-0.07, 0.725, -0.12, -0.5], [-0.03, 0.655, -0.16, 1]]) e.add(d(new I(0.034, 0.034, 0.012, 9), C0(), [i, c, l], [w, 0, 0.5]));
    e.add(d(new r.OctahedronGeometry(0.036, 0), $(16007006, 0.7), [-0.13, 0.75, -0.13]));
  },
  necromancer(e) {
    const { body: t } = e, n = $(11032055, 1.5), o = E("necro_shroud", 3880294, 0.85, 0, { side: r.DoubleSide });
    t.add(d(F0([[0.235, 0], [0.16, 0.14], [0.085, 0.4], [0.13, 0.56], [0.11, 0.64], [0.045, 0.68]], 0.01, 0.12, 20), o));
    for (let s = 0; s < 3; s++) t.add(d(new P(0.118 - s * 0.012, 0.013, 5, 9, Math.PI), h0(), [0, 0.6 - s * 0.05, 0.035 - s * 8e-3], [Math.PI / 2 + 0.1, 0, 0], [1.05, 1, 1]));
    t.add(d(new p(0.04, 7, 6), h0(), [0, 0.4, 0.085], void 0, [1, 1, 0.7])), t.add(d(F0([[0.25, 0.86], [0.2, 0.75], [0.12, 0.61]], 3, -0.07, 12), o, [0, 0, -0.02]));
    const a = [0, 0.765, 0.06];
    t.add(d(new p(0.1, 12, 9), h0(), a, void 0, [0.9, 1, 1.05])), t.add(d(new g(0.09, 0.08, 0.07), h0(), [0, 0.68, 0.115], [0.15, 0, 0])), F((s) => {
      t.add(d(new p(0.034, 7, 6), Y(), [s * 0.041, 0.77, 0.138], void 0, [1, 1.05, 0.6])), t.add(d(new p(0.017, 6, 5), n, [s * 0.041, 0.77, 0.157])), te(t, h0(), [[s * 0.06, 0.82, 0.05], [s * 0.155, 0.865, 0.02], [s * 0.185, 0.92, -0.06], [s * 0.14, 0.97, -0.15]], 0.032, 6e-3);
    }), t.add(T(o, [0.12, 0.61, 0], [0.28, 0.49, 0.1], 0.034, 0.065, 8), T(h0(), [0.27, 0.5, 0.09], [0.36, 0.48, 0.14], 0.016, 0.016, 5), d(new p(0.028, 6, 5), h0(), [0.37, 0.48, 0.145])), t.add(T(o, [-0.12, 0.61, 0], [-0.27, 0.52, 0.12], 0.034, 0.065, 8), T(h0(), [-0.26, 0.52, 0.11], [-0.31, 0.54, 0.21], 0.016, 0.014, 5));
    for (let s = -1; s < 2; s++) t.add(T(h0(), [-0.31, 0.54, 0.21], [-0.32 + s * 0.035, 0.59, 0.27], 0.01, 6e-3, 5));
    t.add(d(new r.OctahedronGeometry(0.048, 0), n, [-0.325, 0.665, 0.25], void 0, [0.8, 1.6, 0.8])), t.add(T(t0(), [0.37, 0.02, 0.145], [0.37, 0.76, 0.145], 0.018, 0.016, 7)), F((s) => te(t, h0(), [[0.37, 0.74, 0.145], [0.37 + s * 0.09, 0.8, 0.145], [0.37 + s * 0.1, 0.9, 0.145], [0.37 + s * 0.04, 0.98, 0.145]], 0.024, 6e-3)), t.add(d(new r.OctahedronGeometry(0.05, 0), n, [0.37, 0.88, 0.145], void 0, [0.85, 1.5, 0.85]));
  },
  hollow({ body: e }) {
    const t = E("hollow_cloth", 1381151, 0.96, 0, { side: r.DoubleSide }), n = E("hollow_inner", 328713, 1), o = E("hollow_wisp", 1775656, 1, 0, { transparent: !0, opacity: 0.6, depthWrite: !1 }), a = $(13095678, 1.7);
    e.add(d(V([[0.2, 0.16], [0.17, 0.32], [0.14, 0.52], [0.17, 0.72], [0.12, 0.84], [0.07, 0.88]], 22), t)), e.add(d(new p(0.13, 18, 14), t, [0, 0.95, -0.02], [0.2, 0, 0], [0.95, 1.2, 1])), e.add(d(new p(0.1, 16, 12), n, [0, 0.93, 0.055], void 0, [0.85, 1.1, 0.75])), m0(e, a, 0.945, 0.128, 0.032, 0.011), F((s) => {
      e.add(T(t, [s * 0.15, 0.74, 0], [s * 0.23, 0.46, 0.08], 0.05, 0.034)), e.add(T(t, [s * 0.23, 0.46, 0.08], [s * 0.2, 0.2, 0.19], 0.03, 0.014));
      for (let i = -1; i < 2; i++) e.add(T(n, [s * 0.2, 0.2, 0.19], [s * 0.2 + i * 0.03, 0.08, 0.23], 9e-3, 4e-3));
    });
    for (let s = 0; s < 7; s++) {
      const i = s / 7 * Math.PI * 2;
      e.add(d(new C(0.06, 0.26, 8), o, [Math.cos(i) * 0.15, 0.11, Math.sin(i) * 0.15], [Math.PI + Math.sin(i) * 0.35, 0, -Math.cos(i) * 0.35]));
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
function ca(e, t, n) {
  return { roll: Math.PI / 2.2, breath: n ? 0 : Math.sin(e * 1.8 + t) * 0.025 };
}
const vt = {
  lunge: { duration: 0.3, impactAt: 0.42, reach: 0.34 },
  arc: { duration: 0.34, impactAt: 0.46, reach: 0.28 },
  thrust: { duration: 0.3, impactAt: 0.4, reach: 0.46 },
  smash: { duration: 0.44, impactAt: 0.56, reach: 0.22 },
  jab2: { duration: 0.31, impactAt: 0.3, reach: 0.24 },
  unarmed: { duration: 0.29, impactAt: 0.38, reach: 0.26 },
  draw: { duration: 0.34, impactAt: 0.52, reach: 0.12 },
  flick: { duration: 0.28, impactAt: 0.38, reach: 0.14 },
  bite: { duration: 0.26, impactAt: 0.4, reach: 0.4 },
  cast: { duration: 0.4, impactAt: 0.52, reach: 0.08 }
}, Se = (e) => e < 0 ? 0 : e > 1 ? 1 : e, Ft = (e) => 1 - Math.pow(1 - e, 3), ue = (e) => -(Math.cos(Math.PI * e) - 1) / 2;
function no(e, t, n = !1) {
  t = Se(t);
  const { impactAt: o } = vt[e], a = o * 0.72, s = n ? 1.35 : 1, i = n ? 0.28 : 0.16, c = o + (1 - o) * i;
  let l, w, h;
  if (t < a)
    w = "windup", l = -0.28 * Ft(t / a), h = 0;
  else if (t < o) {
    w = "strike";
    const B = ue((t - a) / (o - a));
    l = -0.28 + (s + 0.28) * B, h = B;
  } else if (t < c) {
    w = "contact";
    const B = (t - o) / (1 - o);
    l = s, h = 1 - ue(B);
  } else {
    w = "recover";
    const B = (t - o) / (1 - o);
    l = s * (1 - ue((B - i) / (1 - i))), h = 1 - ue(B);
  }
  let f = 0, u = 0, M = 0, m = 0, y = 0, v = 0, _ = 0, b = 0, G = 0;
  const x = w === "windup" ? Ft(t / a) : w === "strike" ? 1 - h : 0, S = w === "contact" || w === "recover";
  switch (e) {
    case "arc":
      M = 0.55 * (x + h), m = 1.65 * x - 1.75 * h, f = 0.12 * h - 0.08 * x, _ = -0.34 * x + 0.42 * h, b = -0.22 * x + 0.34 * h, y = 0.22 * x - 0.15 * h, v = 0.25 * x - 0.3 * h;
      break;
    case "smash":
      {
        const B = S ? Math.sin(Math.PI * (t - o) / (1 - o)) : 0;
        M = -2.1 * x + 1.72 * h + 0.32 * B, f = -0.24 * x + 0.32 * h + 0.08 * B, u = 0.08 * x - 0.03 * B, _ = -0.14 * x + 0.1 * h + 0.04 * B, b = -0.16 * x + 0.28 * h + 0.06 * B, y = 0.35 * x - 0.2 * h, v = -0.2 * h;
      }
      break;
    case "thrust":
      M = -0.38 * x + 1.52 * h, f = 0.16 * h - 0.07 * x, _ = -0.18 * x + 0.16 * h, b = -0.18 * x + 0.44 * h, y = 0.18 * x, v = -0.28 * h;
      break;
    case "jab2": {
      G = S ? Math.sin(Se((t - o) / (1 - o) / 0.6) * Math.PI) : 0, M = 1.15 * Math.max(h, G) - 0.32 * x, m = -0.35 * h + 0.35 * G, f = 0.11 * Math.max(h, G), _ = 0.22 * Math.max(h, G) - 0.14 * x, b = 0.26 * Math.max(h, G) - 0.12 * x, y = 0.28 * h, v = 0.22 * G, S && (l = Math.max(l, G * s));
      break;
    }
    case "unarmed": {
      const B = S ? Math.sin(Math.PI * (t - o) / (1 - o)) * 0.4 : 0;
      M = -0.45 * x + 1.35 * h + 0.2 * B, m = 0.25 * x - 0.38 * h, f = -0.06 * x + 0.18 * h, _ = -0.32 * x + 0.48 * h + 0.1 * B, b = -0.2 * x + 0.38 * h, y = 0.42 * h, v = 0.36 * h;
      break;
    }
    case "draw":
      M = -0.62 * x + 0.22 * h, m = -0.18 * x, f = -0.09 * x + 0.04 * h, l *= 0.4, _ = -0.28 * x + 0.1 * h, b = -0.16 * x + 0.08 * h, y = -0.3 * x + 0.12 * h, v = 0.25 * x;
      break;
    case "flick":
      M = -0.58 * x + 1.65 * h, m = 0.22 * x - 0.28 * h, f = -0.05 * x + 0.09 * h, u = 0.03 * x, _ = -0.18 * x + 0.24 * h, y = 0.15 * x;
      break;
    case "bite":
      f = -0.22 * x + 0.44 * h, u = -0.045 * h, b = -0.12 * x + 0.32 * h;
      break;
    case "cast":
      M = -0.95 * x + 0.85 * h, f = -0.22 * x + 0.14 * h, u = 0.11 * x + 0.04 * h, l *= 0.5, _ = -0.1 * x + 0.14 * h, y = -0.45 * x + 0.3 * h, v = -0.2 * x + 0.2 * h;
      break;
    default:
      M = 1.35 * h - 0.4 * x, f = -0.14 * x + 0.22 * h, b = -0.15 * x + 0.3 * h;
  }
  return { reach: l, pitch: f, lift: u, twist: _, stance: b, weaponX: M, weaponZ: m, offhandX: y, offhandY: v, wind: x, strike: h, second: G, phase: w };
}
function da(e, t, n) {
  return t ? n ? "draw" : "flick" : e === "unarmed" || e === "fist" ? "unarmed" : e === "sword" || e === "rapier" ? "arc" : e === "spear" || e === "glaive" ? "thrust" : e === "axe" || e === "mace" || e === "hammer" || e === "greatsword" ? "smash" : e === "dagger" ? "jab2" : "lunge";
}
const oo = /* @__PURE__ */ new Set(["rat", "albino_rat", "fetid_rat", "swarm", "bat", "crab", "silt_lurker", "spinner", "mimic", "scorpio", "gnoll", "dwarf_ghoul", "slime", "scavenger"]), ao = /* @__PURE__ */ new Set(["brute", "golem", "ironclad_colossus", "gaol_bulwark", "burning_fist", "mire_sovereign"]), so = /* @__PURE__ */ new Set([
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
]), ro = /* @__PURE__ */ new Set(["skeleton", "shade_duelist", "razor_phantom"]), io = /* @__PURE__ */ new Set(["prison_guard", "chain_binder"]), co = /* @__PURE__ */ new Set(["thief", "monk_enemy"]);
function lo(e, t) {
  return t ? so.has(e) ? "cast" : "draw" : oo.has(e) ? "bite" : ao.has(e) ? "smash" : ro.has(e) ? "arc" : io.has(e) ? "thrust" : co.has(e) ? "jab2" : "lunge";
}
const ho = {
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
function wo(e) {
  return ho[e] ?? "flesh";
}
function la(e) {
  switch (e) {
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
const an = {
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
function uo(e) {
  const t = e.toLowerCase(), n = wo(e);
  return n === "bone" || t.includes("skeleton") || t.includes("bone") ? { style: "crumble", particleKind: "bone_scatter" } : t === "spark_automaton" || t === "ironclad_colossus" || t.includes("automaton") || t.includes("clockwork") || t.includes("dm") ? { style: "crumble", particleKind: "spark_short" } : n === "spirit" || t.includes("shadow") || t.includes("wraith") || t.includes("phantom") || t.includes("shade") || t.includes("void") ? { style: "dissolve", particleKind: "shadow_wisp" } : n === "stone" ? { style: "crumble", particleKind: "crumble" } : t in an ? { style: "keel", particleKind: t.endsWith("rat") || t === "bat" || t === "spinner" ? "slime_pool" : "topple" } : n === "ooze" || t === "swarm" || t === "silt_lurker" ? { style: "collapse", particleKind: "slime_pool" } : { style: "topple", particleKind: "topple" };
}
function ha(e) {
  return uo(e).style;
}
function wa(e, t) {
  return an[e] ?? (e === "ironclad_colossus" ? 0.3 : Math.PI / 2);
}
function ua(e, t, n, o = { turn: Math.PI / 2, rest: -0.1, thick: 0.34 }) {
  t = Se(t);
  const a = (l, w) => Se((t - l) / (w - l)), s = (l) => Math.sin(Math.PI * l) ** 2, i = 0.22 * ue(a(0, 0.3)), c = a(0.76, 1) ** 1.6 * (o.thick + 0.1);
  switch (e) {
    case "keel": {
      const l = s(a(0, 0.42)), w = a(0.06, 0.42) ** 1.7, h = s(a(0.42, 0.6));
      return { pitch: -0.1 * l, roll: n * (o.turn * w - 0.14 * h), sink: 0.12 * l + o.rest * w - c, scaleXZ: 1, scaleY: 1, slide: i, spin: 0.3 * n * w };
    }
    case "collapse": {
      const l = a(0.04, 0.4) ** 1.6, w = s(a(0, 0.4)), h = s(a(0.38, 0.56)), f = ue(a(0.78, 1));
      return { pitch: -0.12 * w, roll: 0.12 * n * w, sink: 0.1 * w - 0.02 * l, scaleXZ: 1 + 0.35 * l + 0.08 * h, scaleY: (1 - 0.7 * l - 0.08 * h) * (1 - 0.95 * f), slide: i * 0.8, spin: 0.35 * n * l };
    }
    case "crumble": {
      const l = Math.sin(t * 90) * 0.05 * a(0, 0.06) * (1 - a(0.2, 0.32)), w = a(0.12, 0.3) ** 2, h = a(0.28, 0.56) ** 2.4, f = s(a(0.56, 0.68));
      return { pitch: -0.14 * w * (1 - h) - o.turn * h + 0.07 * f, roll: l + n * 0.16 * h, sink: -0.07 * w * (1 - h) + o.rest * h + 0.03 * f - c, scaleXZ: 1, scaleY: 1, slide: i * 0.3, spin: 0.15 * n * h };
    }
    case "dissolve": {
      const l = ue(t), w = s(a(0, 0.7));
      return { pitch: -0.2 * l, roll: 0.06 * n * w, sink: 0.3 * l, scaleXZ: 1 - 0.9 * l, scaleY: 1 + 0.28 * w - 0.55 * l * l, slide: i * 0.6, spin: 2.2 * l * l };
    }
    default: {
      const l = s(a(0, 0.24)), w = a(0.14, 0.5) ** 2.2, h = s(a(0.5, 0.64));
      return { pitch: -0.16 * l - o.turn * w + 0.13 * h, roll: n * (0.05 * l + 0.25 * w), sink: -0.03 * l + o.rest * w - c, scaleXZ: 1, scaleY: 1, slide: i, spin: 0.25 * n * w };
    }
  }
}
function fa(e) {
  return e === "collapse" ? 0.4 : e === "keel" ? 0.42 : e === "crumble" ? 0.56 : 0.5;
}
function Ma(e, t) {
  const n = e === "dissolve" ? 0.9 : e === "crumble" ? 1.05 : e === "collapse" ? 0.85 : e === "keel" ? 1 : 1.15;
  return t ? n * 1.5 : n;
}
function pa(e, t, n = !1) {
  return e.hit ? e.damage <= 0 || t && n && e.damage <= 1 ? "block" : e.crit ? "crit" : "hit" : t ? "dodge" : "miss";
}
const We = { cruise: 10, accel: 62, brake: 78, snapDist: 4.2 }, fo = 1.5;
function ma(e, t, n) {
  return t ? e : n && e === 1 ? 1.2 : e * fo;
}
function ga(e, t, n = 1, o = !1) {
  const a = e.targetX - e.curX, s = e.targetZ - e.curZ, i = Math.hypot(a, s);
  if (i < 1e-4 || o || i > We.snapDist)
    return e.curX = e.targetX, e.curZ = e.targetZ, e.vel = 0, 0;
  const c = Math.max(0.5, n), l = Math.max(We.cruise * c, i * 12 * c), w = We.brake * c * c, h = Math.min(l, Math.sqrt(2 * w * i) + 0.6 * c);
  let f = e.vel ?? 0;
  const u = h - f;
  f += u > 0 ? Math.min(u, We.accel * c * c * t) : Math.max(u, -w * t), f = Math.max(0, f);
  let M = f * t;
  return M >= i ? (M = i, e.curX = e.targetX, e.curZ = e.targetZ) : (e.curX += a / i * M, e.curZ += s / i * M), e.vel = f, e.stride = ((e.stride ?? 0) + M * Math.PI) % (Math.PI * 2), M;
}
function ya(e, t = 1) {
  return Se((e ?? 0) / (We.cruise * Math.max(0.5, t) * 0.55));
}
function va(e, t, n, o) {
  const a = Math.sin(e) * Math.max(0, Math.min(1, t));
  return !n || o ? { left: a * 0.5, right: -a * 0.5 } : { left: a > 0 ? a * 0.82 : a * 0.34, right: a < 0 ? -a * 0.82 : -a * 0.34 };
}
function Ia(e, t, n, o) {
  let a = t - e;
  a = Math.atan2(Math.sin(a), Math.cos(a));
  const s = o * n, i = Math.abs(a) <= s ? a : Math.sign(a) * Math.max(s, Math.abs(a) * Math.min(1, n * 14));
  return e + i;
}
const Mo = {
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
function Pa(e) {
  return Mo[e] ?? null;
}
function _a(e) {
  return e.isAlly ? "calm" : e.aiState === "sleeping" ? "sleeping" : e.aiState === "fleeing" ? "fleeing" : e.maxHp > 0 && e.hp / e.maxHp < 0.35 ? "hurt" : e.aiState === "hunting" ? "hunting" : "calm";
}
function xa(e) {
  switch (e) {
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
function ba(e) {
  return Math.sin(Math.PI * Se(e));
}
class It {
  constructor() {
    /** Bone 0 holds everything that never moves on its own. */
    pe(this, "bones", [new r.Bone()]);
    pe(this, "joints", {});
    pe(this, "pivots", [new r.Vector3()]);
    pe(this, "owner", /* @__PURE__ */ new Map());
    pe(this, "built");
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
    for (const w of o) this.owner.set(w, l);
  }
  boneOf(t) {
    return this.owner.get(t) ?? 0;
  }
  skeleton() {
    return new r.Skeleton(this.bones, this.pivots.map((t) => new r.Matrix4().makeTranslation(-t.x, -t.y, -t.z)));
  }
  /** The same joints at rest, for another of the same shape. */
  copy() {
    const t = new It();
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
function po(e, t) {
  const n = e.attributes.position.count, o = new Uint8Array(n * 4), a = new Uint8Array(n * 4);
  for (let s = 0; s < n; s++)
    o[s * 4] = t, a[s * 4] = 255;
  e.setAttribute("skinIndex", new r.BufferAttribute(o, 4)), e.setAttribute("skinWeight", new r.BufferAttribute(a, 4, !0));
}
function sn(e, t, n, o = 0) {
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
function mo(e) {
  const t = lo(e, !1);
  return no(t, vt[t].impactAt * 0.72).pitch;
}
function Sa(e) {
  return sn(e, 0, 0) !== null;
}
function ka(e, t, n, o, a = 0, s = 0) {
  const i = { joints: {}, slide: {}, lift: 0, roll: 0, squash: 0 };
  if (e === "slime")
    return i.squash = 0.16 * Math.sin(n * 2) * o, i.lift = 0.05 * Math.max(0, -Math.sin(n * 2)) * o, i;
  if (!t) return null;
  if (t.tripodA) {
    const c = n * 3, l = (w) => [0, 0.06 * Math.max(0, Math.sin(w)) * o, 0.07 * Math.cos(w) * o];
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
function Ta(e, t, n = null) {
  for (const o in e) {
    const a = o, s = e[a], i = t?.joints[a], c = n?.joints[a], l = n?.slide[a];
    s.rotation.set((i?.[0] ?? 0) + (c?.[0] ?? 0), (i?.[1] ?? 0) + (c?.[1] ?? 0), (i?.[2] ?? 0) + (c?.[2] ?? 0)), s.position.copy(s.userData.rest), l && s.position.set(s.position.x + l[0], s.position.y + l[1], s.position.z + l[2]);
  }
}
function Ga(e) {
  return e === "windup" || e === "charge" ? 1 : e === "melee" || e === "ranged" || e === "pull" ? 0.65 : 0;
}
function Aa(e, t, n, o, a) {
  return n !== null && n !== "windup" ? 0 : n === "windup" ? e : a ? t : e + (t - e) * Math.min(1, o * 8);
}
function Ca(e, t, n, o = 0) {
  const a = t?.wind ?? 0, s = Math.max(a, Math.min(1, n * (1 + 0.08 * o)));
  if (s === 0 && !t) return null;
  const i = sn(e, s, t?.strike ?? 0, t?.second ?? 0);
  return i && s > a && (i.pitch += mo(e) * (s - a)), i;
}
const Ba = { hit: 0.24, crit: 0.45, block: 0.32, miss: 0.32 }, go = /* @__PURE__ */ new Set(["skeleton", "prison_guard"]);
function Ra(e, t, n, o, a = 1) {
  const s = { pitch: 0, lift: 0, joints: {}, squash: 0 };
  if (e === "slime")
    return s.squash = o * (n === "crit" ? 0.34 : n === "hit" ? 0.22 : n === "block" ? -0.12 : 0.42), s;
  if (!t) return null;
  const i = n === "crit" ? 1.6 : 1, c = (l, w, h = 0, f = 0) => {
    t[l] && (s.joints[l] = [w * o, h * o, f * o]);
  };
  if (n === "hit" || n === "crit") {
    c("head", -0.38 * i, 0.18 * a * i), c("jaw", 0.4 * i), c("tail", -0.4 * i, 0.3 * a);
    for (const [l, w] of [["L", -1], ["R", 1]])
      c(`arm${l}`, -0.35 * i, w * 0.45 * i), c(`wing${l}`, 0, w * 0.3 * i, -w * 0.55 * i), c(`claw${l}`, -0.2 * i, w * 0.4 * i), c(`pincer${l}`, 0, -w * 0.5), c(`leg${l}`, (w === a ? 0.3 : -0.12) * i), c(`legF${l}`, -0.25 * i), c(`legB${l}`, -0.2 * i);
    s.lift = -0.02 * o * i;
  } else if (n === "block") {
    c("head", 0.4), c("forelegs", 0.12);
    for (const [l, w] of [["L", -1], ["R", 1]])
      go.has(e) ? l === "L" && c("armL", -0.7, 0.55) : c(`arm${l}`, -1, -w * 0.5), c(`wing${l}`, 0, -w * 0.8, -w * 0.2), c(`claw${l}`, -0.35, -w * 0.5), c(`leg${l}`, w * 0.16);
    s.pitch = 0.1 * o;
  } else {
    c("head", -0.12, 0.45 * a), c("tail", 0, -0.5 * a), c("tripodA", 0, 0.12 * a);
    for (const [l, w] of [["L", -1], ["R", 1]])
      c(`arm${l}`, 0.35, w * 0.15), c(`wing${l}`, 0, 0, w * 0.5), c(`claw${l}`, -0.15, w * 0.15), c(`leg${l}`, w === a ? 0.4 : -0.3), c(`legF${l}`, 0.3), c(`legB${l}`, -0.3);
    s.pitch = -0.16 * o, s.lift = (t.wingL && !t.legL ? 0.16 : 0.05) * o;
  }
  return s;
}
function za(e, t, n = 1) {
  if (!e || !t) return t ?? e;
  const o = { ...t.joints };
  for (const a in e.joints) {
    const s = a, i = e.joints[s], c = t.joints[s] ?? [0, 0, 0];
    o[s] = [i[0] * n + c[0], i[1] * n + c[1], i[2] * n + c[2]];
  }
  return { pitch: e.pitch * n + t.pitch, lift: e.lift * n + t.lift, joints: o };
}
function La(e) {
  const t = Math.max(0, Math.min(1, e.strike));
  return { wind: 0.45 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)), strike: t * t, second: e.second };
}
const yo = {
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
function Da(e, t) {
  const n = Math.min(1, t * 9);
  for (const o in e) {
    const a = e[o], s = yo[o] ?? [0, 0, 0], i = a.rotation;
    i.set(i.x + (s[0] - i.x) * n, i.y + (s[1] - i.y) * n, i.z + (s[2] - i.z) * n), a.position.lerp(a.userData.rest, n);
  }
}
function rn(e, t = []) {
  return dn(e, new Set(t.filter(Boolean))), e;
}
const cn = (e) => Object.keys(e.userData).some((t) => t !== "mergedParts");
function vo(e) {
  const t = e;
  return e.type !== "Mesh" || e.name || e.children.length > 0 || cn(e) || Array.isArray(t.material) || t.material.transparent || e.renderOrder !== 0 || e.layers.mask !== 1 || t.geometry.drawRange.count !== 1 / 0 || Object.keys(t.geometry.morphAttributes).length > 0 ? !1 : Object.values(t.geometry.attributes).every((n) => !n.isInterleavedBufferAttribute);
}
function dn(e, t) {
  const n = /* @__PURE__ */ new Map(), o = [], a = (s, i) => {
    for (const c of s.children)
      if (c.visible)
        if (vo(c)) {
          c.updateMatrix();
          const l = i.clone().multiply(c.matrix);
          if (l.determinant() <= 0) continue;
          const w = Io(c), h = n.get(w);
          h ? h.push({ mesh: c, matrix: l }) : n.set(w, [{ mesh: c, matrix: l }]);
        } else c.type === "Group" && !c.name && !cn(c) && !t.has(c) && c.matrixAutoUpdate ? (c.updateMatrix(), a(c, i.clone().multiply(c.matrix)), o.push(c)) : c.children.length > 0 && dn(c, t);
  };
  a(e, new r.Matrix4());
  for (const s of n.values()) {
    if (s.length < 2) continue;
    const i = Xt(s.map(Po), !1);
    if (!i) continue;
    const c = s[0].mesh, l = new r.Mesh(i, c.material);
    l.castShadow = c.castShadow, l.receiveShadow = c.receiveShadow, l.userData.mergedParts = s.reduce((w, { mesh: h }) => w + (h.userData.mergedParts ?? 1), 0);
    for (const { mesh: w } of s) w.removeFromParent();
    e.add(l);
  }
  for (const s of o) s.children.length === 0 && s.removeFromParent();
}
function Io(e) {
  const t = e.geometry, n = Object.keys(t.attributes).filter((o) => o !== "uv").sort().map((o) => {
    const a = t.attributes[o];
    return `${o}${a.itemSize}${a.normalized}${a.array.constructor.name}`;
  });
  return [e.material.uuid, e.castShadow, e.receiveShadow, ...n].join("|");
}
function Po({ mesh: e, matrix: t }) {
  const n = ln(e.geometry);
  return n.clearGroups(), n.attributes.uv || n.setAttribute("uv", new r.BufferAttribute(new Float32Array(n.attributes.position.count * 2), 2)), n.applyMatrix4(t);
}
function ln(e) {
  const t = new r.BufferGeometry().copy(e);
  return t.index || t.setIndex(Array.from({ length: t.attributes.position.count }, (n, o) => o)), t;
}
const jt = /* @__PURE__ */ new Map();
function hn(e, t) {
  let n = jt.get(e);
  return n || (n = rn(t()), n.traverse((o) => {
    const a = o.geometry;
    a && (a.userData.shared = !0);
  }), jt.set(e, n)), n.clone();
}
const _o = 0.17;
function xo(e, t) {
  const n = new r.Group();
  n.name = "bowString";
  const o = k("hero_bowstring", () => new r.MeshStandardMaterial({ color: 15067115, roughness: 0.5 })), a = (l) => {
    const w = new r.Group();
    return w.position.set(...l), w.add(T(o, [0, 0, 0], [0, -1, 0], 4e-3, 4e-3, 5)), w;
  };
  n.add(a(e), a(t));
  const s = new r.Group(), i = k("bow_arrow_shaft", () => new r.MeshStandardMaterial({ color: 11569755, roughness: 0.8 })), c = k("bow_arrow_head", () => new r.MeshStandardMaterial({ color: 13358561, roughness: 0.4, metalness: 0.5 }));
  return s.add(d(new I(7e-3, 7e-3, 0.34, 6), i, [0, 0, 0.17], [Math.PI / 2, 0, 0])), s.add(d(new C(0.016, 0.05, 6), c, [0, 0, 0.365], [Math.PI / 2, 0, 0])), n.add(s), bo(n, 0), n;
}
function bo(e, t) {
  const [n, o, a] = e.children, s = (n.position.y + o.position.y) / 2, i = n.position.z - _o * t;
  for (const c of [n, o]) {
    const l = s - c.position.y, w = i - c.position.z;
    c.scale.y = Math.hypot(l, w), c.rotation.x = Math.atan2(-w, -l);
  }
  a.visible = t > 0.04, a.position.set(0, s, i);
}
function Ea(e) {
  const t = vt.draw.impactAt;
  if (e <= 0 || e >= 1) return 0;
  if (e < t) return 1 - Math.pow(1 - Math.min(1, e / (t * 0.72)), 3);
  const n = (e - t) / (1 - t);
  return -0.16 * Math.sin(n * Math.PI * 4) * Math.pow(1 - n, 2);
}
const Ht = {
  outCubic: (e) => 1 - Math.pow(1 - e, 3),
  inOutSine: (e) => -(Math.cos(Math.PI * e) - 1) / 2,
  /** 0 → 1 → 0 over t in [0, 1], peaking at `peak` */
  pulse: (e, t = 0.35) => e < t ? Ht.outCubic(e / t) : 1 - Ht.inOutSine((e - t) / (1 - t))
};
let qe = null;
function So() {
  if (qe) return qe;
  const e = document.createElement("canvas");
  e.width = 64, e.height = 64;
  const t = e.getContext("2d");
  return t.fillStyle = "#93c5fd", t.font = "bold 34px system-ui, sans-serif", t.textAlign = "center", t.textBaseline = "middle", t.fillText("zZ", 32, 34), qe = new r.CanvasTexture(e), qe;
}
let wt = null, ut = null, ft = null;
function ko(e) {
  if (e === "alert" && wt) return wt;
  if (e === "lost" && ut) return ut;
  if (e !== "alert" && e !== "lost" && ft) return ft;
  const t = document.createElement("canvas");
  t.width = 64, t.height = 64;
  const n = t.getContext("2d");
  n.font = "900 44px system-ui, sans-serif", n.textAlign = "center", n.textBaseline = "middle", n.lineWidth = 6, n.strokeStyle = "rgba(15,23,42,0.9)";
  const o = e === "alert" ? "!" : e === "lost" ? "…" : "?";
  n.strokeText(o, 32, 34), n.fillStyle = e === "alert" ? "#ef4444" : e === "lost" ? "#94a3b8" : "#facc15", n.fillText(o, 32, 34);
  const a = new r.CanvasTexture(t);
  return e === "alert" ? wt = a : e === "lost" ? ut = a : ft = a, a;
}
const Vt = /* @__PURE__ */ new Map();
function Oa(e) {
  const t = Vt.get(e);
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
      const c = (l, w) => [32 + i * l, 32 + w];
      o.moveTo(...c(-15, -15)), o.lineTo(...c(15, 15)), o.moveTo(...c(3, 13)), o.lineTo(...c(13, 3));
    }
    o.stroke();
  } else e === "ranged" ? (o.lineWidth = 5, o.arc(21, 32, 18, -1.15, 1.15), o.stroke(), o.lineWidth = 2.5, o.beginPath(), o.moveTo(28.4, 15.6), o.lineTo(14, 32), o.lineTo(28.4, 48.4), o.stroke(), o.lineWidth = 4, o.beginPath(), o.moveTo(14, 32), o.lineTo(49, 32), o.moveTo(43, 25.5), o.lineTo(50, 32), o.lineTo(43, 38.5), o.stroke()) : e === "charge" ? (o.font = "900 34px system-ui, sans-serif", o.textAlign = "center", o.textBaseline = "middle", o.fillText("!!", 32, 34)) : e === "pull" ? (o.lineWidth = 5, o.ellipse(25, 32, 9, 6, 0, 0, Math.PI * 2), o.moveTo(48, 32), o.ellipse(39, 32, 9, 6, 0, 0, Math.PI * 2), o.stroke()) : e === "recover" || e === "stunned" ? (o.lineWidth = 4, o.arc(32, 32, 12, 0, Math.PI * 2), o.stroke(), o.beginPath(), o.arc(32, 32, 4.5, 0, Math.PI * 2), o.fill()) : (o.moveTo(18, 22), o.lineTo(28, 32), o.lineTo(18, 42), o.moveTo(32, 22), o.lineTo(42, 32), o.lineTo(32, 42), o.stroke());
  const s = new r.CanvasTexture(n);
  return Vt.set(e, s), s;
}
let Le = null;
function To() {
  if (Le) return Le;
  if (typeof document > "u") return null;
  const e = document.createElement("canvas");
  e.width = 64, e.height = 64;
  const t = e.getContext("2d");
  if (!t) return null;
  const n = t.createRadialGradient(32, 32, 2, 32, 32, 31);
  return n.addColorStop(0, "rgba(3, 5, 10, 0.78)"), n.addColorStop(0.42, "rgba(3, 5, 10, 0.52)"), n.addColorStop(0.74, "rgba(4, 7, 12, 0.18)"), n.addColorStop(1, "rgba(4, 7, 12, 0.0)"), t.fillStyle = n, t.fillRect(0, 0, 64, 64), Le = new r.CanvasTexture(e), Le.needsUpdate = !0, Le;
}
const Go = new r.PlaneGeometry(0.92, 0.92);
let De = null;
function Ao() {
  if (De) return De;
  const e = To();
  return De = new r.MeshBasicMaterial({
    color: 16777215,
    map: e,
    transparent: !0,
    opacity: e ? 0.92 : 0.42,
    depthWrite: !1,
    polygonOffset: !0,
    polygonOffsetFactor: -1
  }), De.userData.shared = !0, De;
}
const Co = "torchworn_shade_v3", Je = /* @__PURE__ */ new WeakMap();
let Ne = null;
function Bo() {
  return Ne || (Ne = new r.RingGeometry(0.17, 0.24, 24), Ne.userData.shared = !0), Ne;
}
function wn(e, t) {
  const n = e.userData.shade ?? {}, o = { rim: t.rim ?? n.rim, ao: t.ao ?? n.ao };
  e.userData.shade = o;
  let a = Je.get(e);
  if (a) {
    a.uAoStrength.value = o.ao ? 1 : 0, o.rim ? (a.uRimColor.value.setHex(o.rim.color), a.uRimStrength.value = o.rim.strength) : a.uRimStrength.value = 0;
    return;
  }
  a = {
    uAoStrength: { value: o.ao ? 1 : 0 },
    uRimColor: { value: new r.Color(o.rim?.color ?? 0) },
    uRimStrength: { value: o.rim?.strength ?? 0 }
  }, Je.set(e, a), e.onBeforeCompile = (s) => {
    const i = Je.get(e);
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
  }, e.customProgramCacheKey = () => Co, e.needsUpdate = !0;
}
function _e(e, t = 10405354, n = 0.34) {
  return wn(e, { rim: { color: t, strength: n } }), e;
}
function r0(e) {
  return e.traverse((t) => {
    const n = t;
    if (!n.isMesh) return;
    const o = Array.isArray(n.material) ? n.material : [n.material];
    for (const a of o) {
      const s = a;
      !s.isMeshStandardMaterial || s.userData.noAo || s.userData.shade?.ao && Je.has(s) || wn(s, { ao: !0 });
    }
  }), e;
}
function se(e = 1) {
  const t = new r.Mesh(Go, Ao());
  return t.name = "shadow", t.rotation.x = -Math.PI / 2, t.position.y = 0.022, t.scale.setScalar(e), t.renderOrder = 1, t;
}
function Wa(e, t, n, o) {
  const a = e.quaternion.clone().invert();
  t.position.set(n - e.position.x, 0.03 - e.position.y, o - e.position.z).applyQuaternion(a), t.quaternion.copy(a);
}
function Ro() {
  const e = new r.Shape();
  e.moveTo(-2.5, -2.5), e.lineTo(2.5, -2.5), e.lineTo(2.5, 2.5), e.lineTo(-2.5, 2.5), e.closePath();
  const t = new r.Path();
  t.moveTo(-2.4, -2.4), t.lineTo(-2.4, 2.4), t.lineTo(2.4, 2.4), t.lineTo(2.4, -2.4), t.closePath(), e.holes.push(t);
  const n = new r.ShapeGeometry(e);
  n.rotateX(-Math.PI / 2);
  const o = new r.Mesh(n, new r.MeshBasicMaterial({ color: 16436245, transparent: !0, opacity: 0.28, depthWrite: !1, side: r.DoubleSide }));
  return o.name = "wardenAura", o.position.y = 0.03, o;
}
function T0(e, t = [], n) {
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
      const m = ln(M.geometry);
      for (const y of Object.keys(m.attributes))
        y !== "position" && y !== "normal" && y !== "uv" && m.deleteAttribute(y);
      m.attributes.uv || m.setAttribute("uv", new r.BufferAttribute(new Float32Array(m.attributes.position.count * 2), 2)), m.applyMatrix4(M.matrix), c && po(m, n.boneOf(M)), l.push(m);
    }
    const w = Xt(l, !1);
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
    const u = c ? n.skin(w, s) : new r.Mesh(w, s);
    u.castShadow = h, u.receiveShadow = i.some((M) => M.receiveShadow), u.userData.mergedParts = i.length, e.add(u);
  }
}
function Fa(e) {
  return `${e?.head?.templateId ?? ""}:${e?.hands?.templateId ?? ""}:${e?.feet?.templateId ?? ""}`;
}
function ja(e) {
  const t = e.equipment?.weapon?.templateId ?? "", n = e.equipment?.armor?.tier ?? 1, o = e.equipment?.armor?.glyph ?? "", a = /shield/i.test(t), s = e.heroClass === "warrior" || a || (e.shield ?? 0) > 0, i = e.heroClass === "warrior" || n >= 3, c = e.heroClass === "warrior" || e.heroClass === "rogue" || e.heroClass === "huntress" || n >= 2 || !!o, l = !!e.runRelics?.some((u) => /lantern/i.test(u)), w = [...(e.inventory ?? []).filter((u) => !Pn.has(u.templateId ?? "")), e.equipment?.trinket, e.equipment?.trinket2].some((u) => /lantern/i.test(u?.templateId ?? "")), h = l || w || e.heroClass === "cleric" || e.torchState === "bright", f = e.torchState !== "doused";
  return {
    hasShield: s,
    hasHelm: i,
    hasCloak: c,
    hasLantern: h,
    lanternLit: f,
    shieldTier: Math.max(1, n),
    subclass: e.subclass
  };
}
function Ha(e = "warrior", t, n = 3718648, o) {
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
  }, f = h[w] ?? h[1], u = _e(
    new r.MeshStandardMaterial({
      color: w >= 2 ? f.color : l.primary,
      roughness: f.roughness,
      metalness: f.metalness
    }),
    12244722,
    0.3
  ), M = _e(
    new r.MeshStandardMaterial({ color: l.secondary, roughness: 0.8 }),
    11586792,
    0.24
  ), m = new r.MeshStandardMaterial({ color: 15122072, roughness: 0.7 }), y = _e(
    new r.MeshStandardMaterial({ color: 11188162, roughness: 0.48, metalness: 0.72 }),
    13361397,
    0.24
  ), v = new r.MeshStandardMaterial({
    color: l.accent,
    emissive: l.accent,
    emissiveIntensity: 0.75,
    roughness: 0.25
  }), _ = a0("hero_boot", "leather", 3810840, { roughness: 0.86 }), b = (R) => {
    const W = new r.Group();
    W.position.set(R * 0.105, 0.24, 0);
    const j = new r.Mesh(new I(0.064, 0.056, 0.13, 10), M);
    j.position.set(0, -0.04, 0);
    const q = new r.Mesh(new p(0.052, 10, 8), w >= 2 || e === "warrior" ? y : u);
    q.position.set(0, -0.1, 0.018);
    const X = new r.Mesh(new I(0.056, 0.05, 0.11, 10), _);
    X.position.set(0, -0.16, 0);
    const K = new r.Mesh(new I(0.066, 0.058, 0.032, 10), _);
    K.position.set(0, -0.115, 0);
    const N = new r.Mesh(new p(0.052, 10, 8), _);
    N.scale.set(0.95, 0.56, 1.52), N.position.set(0, -0.215, 0.032);
    const s0 = new r.Mesh(new g(0.072, 0.035, 0.062), _);
    return s0.position.set(0, -0.222, -0.025), W.add(j, q, X, K, N, s0), W;
  }, G = b(-1), x = b(1), S = 0.175 + (w - 1) * 0.014, B = d(
    V([
      [S * 0.92, 0.25],
      [S * 0.84, 0.31],
      [S * 0.96, 0.42],
      [S * 1.16, 0.53],
      [S * 1.04, 0.6],
      [S * 0.45, 0.625]
    ], 16),
    u,
    [0, 0, 0],
    void 0,
    [1.06, 1, 0.86]
  ), L = a0("hero_belt", "leather", 3877404, { roughness: 0.85 }), O = a0("hero_buckle", "metal", 13938487, { roughness: 0.32, metalness: 0.82 }), D = new r.Mesh(new P(S * 0.88, 0.028, 8, 16), L);
  D.rotation.x = Math.PI / 2, D.scale.set(1.06, 0.88, 1), D.position.set(0, 0.275, 0);
  const A = new r.Mesh(new g(0.085, 0.062, 0.042), O);
  A.position.set(0, 0.275, S * 0.82);
  const z = new r.Mesh(new g(0.048, 0.36, S * 1.68), L);
  z.position.set(0, 0.44, 5e-3), z.rotation.z = 0.56;
  const H = new r.Group();
  H.position.set(-S - 0.045, 0.52, 0.01), H.rotation.z = 0.22;
  const Z = new r.Mesh(new p(0.056, 10, 8), u), e0 = new r.Mesh(new I(0.052, 0.046, 0.16, 10), u);
  e0.position.set(0, -0.07, 0);
  const Q = new r.Mesh(new I(0.046, 0.04, 0.14, 10), M);
  Q.position.set(-0.01, -0.18, 0.04), Q.rotation.x = -0.35;
  const y0 = new r.Mesh(new I(0.048, 0.044, 0.036, 10), L);
  y0.position.set(-0.012, -0.22, 0.058), y0.rotation.x = -0.35;
  const H0 = new r.Mesh(new p(0.048, 10, 8), L);
  H0.name = "offHandGlove", H0.scale.set(0.92, 1.1, 1.15), H0.position.set(-0.015, -0.25, 0.075), H.add(Z, e0, Q, y0, H0);
  const He = new r.Mesh(new I(0.068, 0.082, 0.09, 10), m);
  He.position.set(0, 0.635, 0);
  const n0 = new r.Mesh(new p(0.15, 16, 12), m);
  n0.scale.set(0.96, 1.04, 1.02), n0.position.set(0, 0.755, 0);
  const f0 = new r.Mesh(new g(0.15, 0.026, 0.04), m);
  f0.position.set(0, 0.79, 0.125);
  const V0 = new r.Mesh(new C(0.022, 0.045, 6), m);
  V0.rotation.x = Math.PI / 2 - 0.2, V0.position.set(0, 0.75, 0.148);
  const et = k("hero_eye", () => new r.MeshBasicMaterial({ color: 1120295 })), ke = new r.Mesh(new p(0.02, 8, 6), et);
  ke.position.set(-0.052, 0.765, 0.132);
  const _t = ke.clone();
  if (_t.position.x = 0.052, s.add(G, x, B, D, A, z, H, He, n0, f0, V0, ke, _t), w >= 2 || e === "warrior") {
    const R = new p(0.105 + (w - 1) * 8e-3, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), W = new r.Mesh(R, w >= 3 || e === "warrior" ? y : u);
    W.scale.set(1.08, 0.85, 1.05), W.position.set(-S - 0.035, 0.57, 0), W.rotation.z = 0.25;
    const j = W.clone();
    j.position.x = S + 0.035, j.rotation.z = -0.25, s.add(W, j);
  }
  if (w >= 4 || e === "warrior") {
    let R;
    if (e === "warrior") {
      const q = new r.Shape();
      q.moveTo(-S * 0.83, 0.105), q.lineTo(S * 0.83, 0.105), q.lineTo(S * 0.97, 0.055), q.lineTo(S * 0.61, -0.087), q.lineTo(0, -0.12), q.lineTo(-S * 0.61, -0.087), q.lineTo(-S * 0.97, 0.055), q.closePath(), R = d(I0(q, 0.064, 0.012), y, [0, 0.46, S * 0.91]), z.scale.z = 0.18, z.position.z = S * 0.91 + 0.035;
    } else
      R = d(new I(S * 1.12, S * 0.92, 0.24, 10, 1, !1, -0.95, 1.9), y, [0, 0.46, 0.025]);
    const W = new r.Mesh(new g(0.12, 0.11, 0.045), y);
    W.position.set(-0.1, 0.21, 0.12), W.rotation.x = -0.15;
    const j = W.clone();
    j.position.x = 0.1, s.add(R, W, j);
  }
  if (w >= 5) {
    const R = new r.Mesh(new P(0.15, 0.025, 6, 12), O);
    R.rotation.x = Math.PI / 2, R.position.set(0, 0.88, 0), s.add(R);
  }
  const w0 = new r.Group();
  w0.position.set(S + 0.09, 0.46, 0.06);
  const tt = new r.Mesh(new I(0.052, 0.046, 0.16, 10), u);
  tt.position.set(-0.02, 0.02, -0.02), tt.rotation.z = -0.18;
  const nt = new r.Mesh(new I(0.048, 0.044, 0.036, 10), L);
  nt.position.set(-8e-3, -0.025, 8e-3), nt.rotation.x = 0.35;
  const Ve = new r.Mesh(new p(0.048, 10, 8), L);
  Ve.scale.set(0.92, 1.1, 1.15), Ve.position.set(0, -0.05, 0.03);
  const ot = new r.Object3D();
  ot.name = "handTip", ot.position.set(0, 0.04, 0.24), w0.add(tt, nt, Ve, ot), s.add(w0);
  const X0 = t?.weapon?.templateId ?? "", Me = t?.weapon?.level ?? 0, gn = t?.armor?.level ?? 0, yn = Me >= 3 ? new r.MeshStandardMaterial({ color: 16707722, emissive: 16096779, emissiveIntensity: 0.75, metalness: 0.85, roughness: 0.2 }) : y;
  if (X0) {
    const R = Jt(X0), W = Oe({ templateId: X0, level: Me });
    W.position.set(0, -0.03, 0.045), W.rotation.x = R === "staff" || R === "spear" || R === "glaive" ? 0.32 : R === "dagger" ? 0.78 : 0.55, w0.add(W);
  }
  const at = (R) => new r.MeshStandardMaterial({ color: R.color ?? 10129284, roughness: mt.has(R.templateId) ? 0.42 : 0.78, metalness: mt.has(R.templateId) ? 0.6 : 0.08 }), $e = t?.head, Te = $e ? Qt($e.templateId, at($e)) : null, xt = !!Te && $e.templateId !== "mask_court", Z0 = (...R) => xt ? [] : R;
  if (Te && (Te.name = "wornHead", Te.position.set(0, 0.765, 0), s.add(Te)), t?.hands) {
    const R = at(t.hands), W = Mt(t.hands.templateId, R);
    W.name = "wornGlove", W.position.copy(H0.position), W.rotation.x = -0.15, H.add(W);
    const j = Mt(t.hands.templateId, R);
    j.name = "wornGlove", j.position.copy(Ve.position), w0.add(j);
  }
  if (t?.feet) {
    const R = at(t.feet);
    for (const W of [G, x]) {
      const j = en(t.feet.templateId, R);
      j.name = "wornBoot", j.position.set(0, -0.155, 0), W.add(j);
    }
  }
  let d0;
  if (e === "warrior") {
    const R = new r.Mesh(new p(0.178, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.68), y);
    R.position.set(0, 0.78, 0);
    const W = d(V([[0.169, 0.79], [0.197, 0.797], [0.195, 0.826], [0.166, 0.834], [0.169, 0.79]], 14, -1.05, 2.1), O), j = new r.Mesh(new g(0.22, 0.042, 0.07), k("visor_slit", () => new r.MeshBasicMaterial({ color: 988970 })));
    j.position.set(0, 0.77, 0.145);
    const q = new r.Mesh(new g(0.055, 0.11, 0.11), y);
    q.position.set(-0.14, 0.7, 0.04);
    const X = q.clone();
    X.position.x = 0.14;
    const K = new r.Mesh(new g(0.042, 0.06, 0.24), O);
    K.position.set(0, 0.945, -0.02);
    const N = new r.Mesh(new I(0.022, 0.055, 0.24, 8), M);
    N.scale.set(0.6, 1, 1.35), N.rotation.x = -0.62, N.position.set(0, 1.01, -0.08);
    const s0 = new r.Mesh(new I(0.17, 0.26, 0.44, 8, 1, !0, Math.PI * 0.65, Math.PI * 0.7), M);
    if (s0.material = M.clone(), s0.material.side = r.DoubleSide, s0.name = "heroCape", s0.position.set(0, 0.39, -0.04), !X0) {
      const O0 = new r.Group();
      O0.position.set(0, -0.04, 0.04), O0.rotation.x = 0.52;
      const re = new r.Mesh(new p(0.032, 8, 6), O);
      re.position.set(0, -0.1, 0);
      const Q0 = new r.Mesh(new I(0.022, 0.024, 0.12, 8), L);
      Q0.position.set(0, -0.03, 0);
      const v0 = new r.Mesh(new g(0.19, 0.032, 0.045), O);
      v0.position.set(0, 0.035, 0);
      const M0 = new r.Mesh(new I(8e-3, 0.042, 0.5, 4), yn);
      M0.scale.set(1.2, 1, 0.38), M0.position.set(0, 0.29, 0), O0.add(re, Q0, v0, M0), w0.add(O0);
    }
    d0 = new r.Group(), d0.position.set(-0.31, 0.42, 0.2), d0.rotation.set(-0.32, -0.54, -0.14);
    const i0 = new r.Shape();
    i0.moveTo(-0.205, 0.165), i0.lineTo(-0.17, 0.205), i0.lineTo(0.17, 0.205), i0.lineTo(0.205, 0.165), i0.lineTo(0.194, -0.022), i0.lineTo(0.125, -0.145), i0.lineTo(0, -0.235), i0.lineTo(-0.125, -0.145), i0.lineTo(-0.194, -0.022), i0.closePath();
    const K0 = new r.Mesh(new r.ExtrudeGeometry(i0, {
      depth: 0.048,
      bevelSize: 0.016,
      bevelThickness: 0.014,
      bevelSegments: 2
    }), y), D0 = new r.Mesh(new r.ShapeGeometry(i0), M);
    D0.scale.set(0.84, 0.85, 1), D0.position.z = 0.068;
    const l0 = new r.Mesh(new r.OctahedronGeometry(0.095), O);
    l0.scale.set(0.8, 1.18, 0.42), l0.position.set(0, 0.038, 0.066);
    const J0 = new r.Mesh(new r.OctahedronGeometry(0.061), v);
    J0.scale.set(0.68, 1.1, 0.4), J0.position.set(0, 0.038, 0.094), d0.add(K0, D0, l0, J0);
    const U0 = new r.IcosahedronGeometry(0.017);
    for (const [O0, re] of [[-0.125, 0.135], [0.125, 0.135], [0, -0.155]]) {
      const Q0 = new r.Mesh(U0, y);
      Q0.position.set(O0, re, 0.064), d0.add(Q0);
    }
    T0(d0), s.add(...Z0(R, W, j, q, X, K, N), s0, d0);
  } else if (e === "mage") {
    const R = k("mage_trim", () => new r.MeshStandardMaterial({
      color: 13935690,
      roughness: 0.42,
      metalness: 0.58
    })), W = k("mage_inner", () => new r.MeshStandardMaterial({
      color: 1975872,
      roughness: 0.85
    })), j = k("mage_leather", () => new r.MeshStandardMaterial({
      color: 5124642,
      roughness: 0.82
    })), q = new r.Mesh(new I(0.27, 0.31, 0.036, 14), u);
    q.position.set(0, 0.85, 0), q.rotation.x = 0.06;
    const X = new r.Mesh(new P(0.165, 0.024, 6, 14), R);
    X.rotation.x = Math.PI / 2, X.position.set(0, 0.88, 0);
    const K = new r.Mesh(new r.OctahedronGeometry(0.036, 0), v);
    K.position.set(0, 0.885, 0.175);
    const N = new r.Mesh(new C(0.17, 0.32, 12), u);
    N.position.set(0, 1.03, -0.02), N.rotation.x = -0.14;
    const s0 = new r.Mesh(new C(0.072, 0.19, 8), u);
    s0.position.set(0.04, 1.21, -0.09), s0.rotation.set(-0.55, 0, -0.25);
    const i0 = new r.Mesh(new I(0.145, 0.22, 0.3, 12), W);
    i0.position.set(0, 0.16, 0);
    const K0 = new r.Mesh(new I(0.165, 0.265, 0.28, 12), u);
    K0.position.set(0, 0.17, 0);
    const D0 = new r.Mesh(new P(0.258, 0.014, 6, 16), R);
    D0.rotation.x = Math.PI / 2, D0.position.set(0, 0.04, 0);
    for (let v0 = 0; v0 < 5; v0++) {
      const M0 = v0 / 5 * Math.PI * 2 + 0.3, _0 = new r.Mesh(new I(0.02, 0.032, 0.26, 6), u);
      _0.position.set(Math.sin(M0) * 0.19, 0.16, Math.cos(M0) * 0.19), s.add(_0);
    }
    const l0 = new r.Mesh(new g(0.11, 0.44, 0.03), R);
    l0.position.set(0, 0.31, 0.165);
    const J0 = new r.Mesh(new I(0.19, 0.245, 0.13, 12), M);
    J0.position.set(0, 0.61, 0);
    const U0 = new r.Mesh(new P(0.24, 0.012, 6, 14), R);
    U0.rotation.x = Math.PI / 2, U0.position.set(0, 0.55, 0);
    for (const v0 of [-1, 1]) {
      const M0 = new r.Mesh(new C(0.085, 0.2, 8), u);
      M0.position.set(v0 * 0.24, 0.44, 0.04), M0.rotation.z = v0 * 0.28;
      const _0 = new r.Mesh(new P(0.078, 0.011, 5, 10), R);
      _0.rotation.x = Math.PI / 2, _0.position.set(v0 * 0.26, 0.35, 0.04), v0 > 0 ? (M0.position.sub(w0.position), _0.position.sub(w0.position), w0.add(M0, _0)) : s.add(M0, _0);
    }
    const O0 = new r.Mesh(new P(0.165, 0.024, 6, 12), j);
    O0.rotation.x = Math.PI / 2, O0.position.set(0, 0.34, 0);
    const re = new r.Mesh(new I(0.025, 0.028, 0.085, 7), v);
    re.position.set(-0.17, 0.28, 0.06);
    const Q0 = new r.Mesh(new g(0.07, 0.09, 0.05), j);
    if (Q0.position.set(0.17, 0.28, 0.05), !X0) {
      const v0 = new r.Mesh(
        new I(0.024, 0.032, 0.96, 8),
        k("mage_staff", () => new r.MeshStandardMaterial({ color: 6044190, roughness: 0.82 }))
      );
      v0.position.set(0, 0.06, 0);
      const M0 = new r.Mesh(new I(0.036, 0.03, 0.09, 8), R);
      M0.position.set(0, 0.46, 0);
      const _0 = new r.Mesh(new g(0.018, 0.14, 0.018), R);
      _0.position.set(-0.055, 0.54, 0), _0.rotation.z = 0.26;
      const rt = _0.clone();
      rt.position.x = 0.055, rt.rotation.z = -0.26;
      const bt = new r.Mesh(new r.OctahedronGeometry(0.092, 0), v);
      bt.position.set(0, 0.57, 0);
      const it = new r.Mesh(new P(0.125, 0.014, 6, 14), R);
      it.position.set(0, 0.57, 0), it.rotation.x = 0.65;
      const ct = new r.Object3D();
      ct.name = "projectileTip", ct.position.set(0, 0.62, 0), w0.add(v0, M0, _0, rt, bt, it, ct);
    }
    s.add(
      ...Z0(q, X, K, N, s0),
      i0,
      K0,
      D0,
      l0,
      J0,
      U0,
      O0,
      re,
      Q0
    );
  } else if (e === "rogue") {
    const R = new r.Mesh(new p(0.188, 20, 14, Math.PI / 2 + 0.62, Math.PI * 2 - 1.24, 0, Math.PI * 0.84), u);
    R.scale.set(1.03, 1.02, 1.14), R.position.set(0, 0.77, -0.03);
    const W = new r.Mesh(new P(0.17, 0.015, 6, 16, Math.PI * 1.1), M);
    W.position.set(0, 0.77, 0.03), W.rotation.set(0.3, Math.PI / 2, 0);
    const j = new r.Mesh(new p(0.158, 18, 10, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.52, Math.PI * 0.3), M);
    j.position.set(0, 0.75, 5e-3), s.add(j, ...Z0(W));
    const q = new r.Mesh(new C(0.135, 0.26, 10), u);
    q.rotation.x = -0.85, q.position.set(0, 0.76, -0.17);
    const X = new r.Mesh(Ie([[0.27, 0.14], [0.22, 0.36], [0.16, 0.58]], 5, 0.022, 18), M);
    X.material = M.clone(), X.material.side = r.DoubleSide, X.scale.set(0.95, 1, 0.65), X.name = "heroCape", X.position.set(0, 0.02, -0.09);
    for (const N of [-0.05, 0.03]) {
      const s0 = new r.Mesh(new I(0.012, 0.01, 0.07, 6), y);
      s0.position.set(N, 0.44 - N * 0.5, S * 0.86), s0.rotation.z = -0.45, s.add(s0);
    }
    if (!X0) {
      const N = Oe({ templateId: "dagger", level: Me });
      N.position.set(0, -0.03, 0.045), N.rotation.x = 0.78, w0.add(N);
    }
    const K = new r.Mesh(new r.OctahedronGeometry(0.048, 0), v);
    K.position.set(0, 0.52, S * 0.86), s.add(...Z0(R, q), X, K);
  } else if (e === "huntress") {
    const R = _e(new r.MeshStandardMaterial({ color: l.primary, roughness: 0.85 }), 12244722, 0.3), W = new r.Mesh(new p(0.182, 20, 14, Math.PI / 2 + 0.7, Math.PI * 2 - 1.4, 0, Math.PI * 0.74), R);
    W.position.set(0, 0.77, -0.02);
    const j = new r.Mesh(new C(0.072, 0.17, 12), R);
    j.position.set(0, 0.91, -0.15), j.rotation.x = -0.65;
    const q = new r.Mesh(V([[0.21, 0.48], [0.18, 0.57], [0.12, 0.62]], 16), R.clone());
    q.name = "heroCape", s.add(...Z0(j), q);
    const X = a0("hero_bow", "wood", 7029795, { roughness: 0.65 }), K = new r.Group();
    K.name = "huntressBow", K.position.copy(H0.position), H.add(K);
    const N = [[0, 0.224, -0.12], [0, 0.14, -0.03], [0, 0, 0], [0, -0.14, -0.03], [0, -0.224, -0.12]];
    for (let l0 = 0; l0 < 4; l0++) K.add(T(X, N[l0], N[l0 + 1], l0 === 0 || l0 === 3 ? 0.012 : 0.02, 0.02));
    for (const l0 of [N[0], N[4]]) K.add(d(new p(0.016, 8, 6), v, l0));
    const s0 = new r.Mesh(new I(0.026, 0.026, 0.09, 12), L);
    K.add(s0), T0(K), K.add(xo(N[0], N[4]));
    const i0 = new r.Object3D();
    i0.name = "projectileTip", i0.position.set(0, 0, 0.08), K.add(i0);
    const K0 = new r.Mesh(new I(0.058, 0.048, 0.36, 10), M);
    K0.position.set(0.11, 0.48, -0.18), K0.rotation.z = -0.35;
    const D0 = new r.Mesh(new P(0.056, 0.01, 6, 12), L);
    D0.position.set(0.17, 0.63, -0.18), D0.rotation.set(Math.PI / 2, 0, -0.35);
    for (const [l0, J0] of [[-0.018, -0.01], [0.018, 0.01], [0, -0.022]]) {
      const U0 = new r.Mesh(new C(0.018, 0.08, 4), v);
      U0.position.set(0.18 + l0, 0.67, -0.18 + J0), U0.rotation.z = -0.35, s.add(U0);
    }
    s.add(...Z0(W), K0, D0);
  } else if (e === "duelist") {
    const R = new r.Mesh(new I(0.165, 0.19, 0.12, 14), u);
    R.position.set(0, 0.87, 0);
    const W = new r.Mesh(new I(0.29, 0.3, 0.024, 16), u);
    W.position.set(0, 0.83, 0), W.rotation.z = -0.14;
    const j = new r.Mesh(new P(0.185, 0.016, 6, 16), O);
    j.rotation.x = Math.PI / 2, j.position.set(0, 0.845, 0);
    const q = new r.Mesh(new C(0.04, 0.3, 8), v);
    q.scale.set(0.6, 1, 1.4), q.position.set(-0.18, 0.99, -0.05), q.rotation.set(-0.2, 0, 0.48);
    const X = new r.Mesh(new I(0.16, 0.25, 0.46, 12, 1, !0, Math.PI * 0.65, Math.PI * 0.7), u);
    X.material = u.clone(), X.material.side = r.DoubleSide, X.name = "heroCape", X.position.set(0, 0.38, -0.04);
    const K = new r.Mesh(new P(S * 0.92, 0.022, 6, 16), M);
    if (K.rotation.set(Math.PI / 2 + 0.18, 0, 0), K.scale.set(1.06, 0.88, 1), K.position.set(0, 0.3, 0), !X0) {
      const N = Oe({ templateId: "rapier", level: Me });
      N.position.set(0, -0.03, 0.045), N.rotation.x = 0.65, w0.add(N);
    }
    s.add(...Z0(R, W, j, q), X, K);
  } else {
    const R = new r.Mesh(new C(0.17, 0.34, 10), u);
    R.scale.set(0.95, 1, 0.8), R.position.set(0, 1, 0);
    const W = new r.Mesh(new P(0.165, 0.018, 6, 16), O);
    W.rotation.x = Math.PI / 2, W.scale.set(0.95, 0.8, 1), W.position.set(0, 0.855, 0);
    const j = new r.Mesh(new P(0.17, 0.016, 8, 18), v);
    j.position.set(0, 0.92, -0.11);
    const q = new r.Mesh(new g(0.1, 0.4, 0.028), M);
    q.position.set(0, 0.38, S * 0.86);
    const X = new r.Mesh(new g(0.15, 0.21, 0.055), M);
    X.position.set(-0.26, 0.44, 0.12);
    const K = new r.Mesh(new g(0.03, 0.05, 0.065), O);
    if (K.position.set(-0.26, 0.44, 0.12), !X0) {
      const N = Oe({ templateId: "mace", level: Me });
      N.position.set(0, -0.03, 0.045), N.rotation.x = 0.55, w0.add(N);
    }
    s.add(...Z0(R, W, j), q, X, K);
  }
  let Ge;
  (Me >= 3 || gn >= 3) && (Ge = Pe("upgrade", 15253865, 0.46, 0.55), Ge.rotation.x = -Math.PI / 2, Ge.position.y = 0.055, a.add(Ge));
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
  const Ce = Pe("status", 16347926, 0.4, 0.78);
  Ce.rotation.x = -Math.PI / 2, Ce.position.y = 0.62, Ce.visible = !1, a.add(Ce);
  const $0 = {
    hasShield: o?.hasShield ?? e === "warrior",
    hasHelm: o?.hasHelm ?? (e === "warrior" || w >= 3),
    hasCloak: o?.hasCloak ?? (e === "warrior" || e === "rogue" || e === "huntress" || w >= 2),
    hasLantern: o?.hasLantern ?? e === "cleric",
    lanternLit: o?.lanternLit ?? !0,
    shieldTier: o?.shieldTier ?? w
  };
  if ($0.hasShield && !d0) {
    d0 = new r.Group(), d0.name = "equippedShield", d0.position.set(-0.3, 0.42, 0.19), d0.rotation.set(-0.28, -0.5, -0.12);
    const R = new r.Mesh(new I(0.2, 0.2, 0.036, 12), y);
    R.rotation.x = Math.PI / 2;
    const W = new r.Mesh(new I(0.16, 0.16, 0.042, 12), M);
    W.rotation.x = Math.PI / 2;
    const j = new r.Mesh(new p(0.055, 8, 6), O);
    j.position.z = 0.025, d0.add(R, W, j), s.add(d0);
  }
  if ($0.hasHelm && !xt && e !== "warrior" && e !== "mage" && e !== "rogue" && e !== "huntress") {
    const R = new r.Mesh(new p(0.172, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), y);
    R.name = "equippedHelm", R.position.set(0, 0.78, 0);
    const W = new r.Mesh(new P(0.165, 0.014, 6, 14), O);
    W.rotation.x = Math.PI / 2, W.position.set(0, 0.79, 0), s.add(R, W);
  }
  if ($0.hasCloak && e !== "warrior" && e !== "rogue" && e !== "huntress") {
    const R = new r.Mesh(new I(0.17, 0.26, 0.42, 8, 1, !0, Math.PI * 0.65, Math.PI * 0.7), M);
    R.name = "equippedCloak", R.material = M.clone(), R.material.side = r.DoubleSide, R.position.set(0, 0.38, -0.05), s.add(R);
  }
  if ($0.hasLantern) {
    const R = new r.Group();
    R.name = "offhandLantern", R.position.set(-0.02, -0.27, 0.12);
    const W = a0("lantern_brass", "metal", 11831870, { roughness: 0.38, metalness: 0.78 }), j = kt($0.subclass), q = j ? new r.Color(j.lanternHue).getHex() : 16096779, X = new r.MeshStandardMaterial({
      color: $0.lanternLit ? j ? new r.Color(j.lanternHue).getHex() : 16707722 : 4674921,
      emissive: $0.lanternLit ? q : 0,
      emissiveIntensity: $0.lanternLit ? 1.25 : 0,
      roughness: 0.3
    }), K = new r.Mesh(new C(0.042, 0.036, 6), W);
    K.position.y = 0.055;
    const N = new r.Mesh(new I(0.032, 0.032, 0.075, 6), X), s0 = new r.Mesh(new I(0.038, 0.04, 0.02, 6), W);
    s0.position.y = -0.045, R.add(K, N, s0), H.add(R);
  }
  const st = kt($0.subclass);
  if (st) {
    const R = new r.Color(st.auraColor).getHex(), W = new r.MeshStandardMaterial({
      color: R,
      emissive: R,
      emissiveIntensity: st.emissiveIntensity,
      roughness: 0.35,
      metalness: 0.45
    });
    for (const q of [-1, 1]) {
      const X = new r.Mesh(new p(0.072, 10, 8), W);
      X.scale.set(1.1, 0.65, 1), X.position.set(q * 0.21, 0.86, 0), s.add(X);
    }
    const j = new r.Mesh(
      new P(0.32, 0.016, 8, 24),
      new r.MeshBasicMaterial({ color: R, transparent: !0, opacity: 0.55 })
    );
    j.rotation.x = Math.PI / 2, j.position.y = 0.04, a.add(j);
  }
  return T0(s, [G, x, w0, d0]), rn(s, [G, x, w0, d0]), r0(a), {
    root: a,
    body: s,
    shadow: i,
    leftLeg: G,
    rightLeg: x,
    weaponPivot: w0,
    shieldPivot: d0,
    shieldBarrier: Ae,
    statusRing: Ce,
    upgradeGlow: Ge,
    hitFlash: 0,
    lunge: { dx: 0, dz: 0, t: 0 },
    baseScale: 1,
    kind: e
  };
}
const $t = /* @__PURE__ */ new Map(), un = 3718648, zo = 15680580, Lo = 3800852;
function Do(e) {
  return e.isAlly ? { color: un, visible: !0 } : { color: e.isBoss ? Lo : zo, visible: e.hp < e.maxHp || !!e.isBoss };
}
const Pt = (e) => `${e.kind}|${e.color}|${e.accentColor}`;
function Eo(e) {
  const t = Pt(e);
  let n = $t.get(t);
  return n || (n = {
    main: _e(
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
    accent: _e(
      new r.MeshStandardMaterial({
        color: new r.Color(e.accentColor),
        emissive: e.kind === "mire_sovereign" || e.kind === "fetid_rat" ? new r.Color(e.accentColor) : new r.Color(0),
        emissiveIntensity: e.kind === "mire_sovereign" ? 0.9 : 0.35,
        roughness: 0.5
      }),
      11850480,
      0.24
    )
  }, n.main.userData.shared = !0, n.accent.userData.shared = !0, $t.set(t, n)), n;
}
const ne = /* @__PURE__ */ new Map(), Oo = /* @__PURE__ */ new Set(["mimic"]), Va = (e) => ne.has(Pt(e)) || Oo.has(e.kind), $a = (e) => void fn(e), Wo = 24;
function fn(e) {
  const t = Pt(e);
  let n = ne.get(t);
  if (!n) {
    const { main: o, accent: a } = Eo(e);
    if (n = jo(e, o, a), Object.keys(n.body.userData).length > 0) return n;
    n.body.traverse((s) => {
      const i = s.geometry;
      i && (i.userData.shared = !0);
    });
  }
  if (ne.delete(t), ne.set(t, n), ne.size > Wo) {
    const o = ne.keys().next().value;
    ne.get(o).body.traverse((a) => {
      const s = a.geometry;
      s && (s.userData.shared = !1, s.dispose());
    }), ne.delete(o);
  }
  return Fo(n);
}
function Fo({ body: e, rig: t, top: n }) {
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
function jo(e, t, n) {
  const o = new r.Group();
  o.rotation.order = "YXZ";
  const a = new It();
  if (!eo({ body: o, main: t, accent: n, enemy: e, rig: a })) if (e.kind === "rat" || e.kind === "albino_rat" || e.kind === "fetid_rat") {
    const i = k(`rat_dark_${e.kind}`, () => new r.MeshStandardMaterial({
      color: new r.Color(e.color).multiplyScalar(0.76),
      roughness: 0.88
    })), c = k("beast_tooth", () => new r.MeshStandardMaterial({ color: 16315363, roughness: 0.35 })), l = k("rat_eye", () => new r.MeshStandardMaterial({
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
    const M = new r.Mesh(new C(0.083, 0.2, 6), t);
    M.rotation.x = Math.PI / 2 + 0.08, M.position.set(0, 0.19, 0.4);
    const m = new r.Mesh(new p(0.026, 6, 6), n);
    m.position.set(0, 0.185, 0.485);
    const y = new r.Mesh(new C(0.013, 0.045, 4), c);
    y.rotation.x = Math.PI, y.position.set(-0.018, 0.14, 0.42);
    const v = y.clone();
    v.position.x = 0.018;
    const _ = new r.Mesh(new I(0.068, 0.056, 0.022, 8), n);
    _.rotation.set(Math.PI / 2 - 0.35, 0.15, 0.34), _.position.set(-0.095, 0.31, 0.22);
    const b = _.clone();
    b.position.x = 0.095, b.rotation.y = -0.15, b.rotation.z = -0.34;
    const G = new r.Mesh(new p(0.022, 6, 6), l);
    G.position.set(-0.058, 0.24, 0.33);
    const x = G.clone();
    x.position.x = 0.058;
    const S = new I(0.028, 0.022, 0.11, 6), B = new g(0.052, 0.024, 0.085);
    for (const z of [-1, 1]) {
      const H = new r.Mesh(S, i);
      H.position.set(z * 0.11, 0.08, 0.15), H.rotation.x = 0.2;
      const Z = new r.Mesh(B, n);
      Z.position.set(z * 0.11, 0.018, 0.18);
      const e0 = new r.Mesh(S, i);
      e0.position.set(z * 0.13, 0.09, -0.14), e0.rotation.x = -0.35;
      const Q = new r.Mesh(B, n);
      Q.position.set(z * 0.13, 0.018, -0.11), o.add(H, Z, e0, Q), a.attach(z < 0 ? "legFL" : "legFR", [z * 0.11, 0.135, 0.14], [H, Z]), a.attach(z < 0 ? "legBL" : "legBR", [z * 0.13, 0.145, -0.16], [e0, Q]);
    }
    const L = T(n, [0, 0.16, -0.255], [0.035, 0.095, -0.415], 0.029, 0.018, 6), O = T(n, [0.035, 0.095, -0.415], [0.135, 0.096, -0.54], 0.019, 0.012, 6), D = T(n, [0.135, 0.096, -0.54], [0.25, 0.145, -0.596], 0.013, 4e-3, 5);
    if (e.kind === "fetid_rat")
      for (const [z, H, Z, e0] of [[-0.07, 0.29, -0.06, 0.045], [0.08, 0.27, 0.04, 0.038], [0, 0.3, -0.14, 0.04]]) {
        const Q = new r.Mesh(new p(e0, 7, 6), n);
        Q.position.set(z, H, Z), o.add(Q);
      }
    const A = new r.Mesh(new C(0.05, 0.15, 6), i);
    A.rotation.x = Math.PI / 2 + 0.04, A.scale.set(1, 1, 0.55), A.position.set(0, 0.135, 0.36), o.add(w, h, f, u, M, m, y, v, _, b, G, x, A, L, O, D), a.attach("head", [0, 0.19, 0.17], [u, M, m, y, v, _, b, G, x]), a.attach("jaw", [0, 0.15, 0.28], [A], "head"), a.attach("tail", [0, 0.16, -0.255], [L, O, D]);
  } else if (e.kind === "gnoll") {
    const i = k("hound_dark", () => new r.MeshStandardMaterial({
      color: new r.Color(e.color).multiplyScalar(0.68),
      roughness: 0.85
    })), c = k("hound_collar", () => new r.MeshStandardMaterial({
      color: 4138519,
      roughness: 0.88
    })), l = k("hound_stud", () => new r.MeshStandardMaterial({
      color: 9741240,
      metalness: 0.72,
      roughness: 0.35
    })), w = k("beast_tooth", () => new r.MeshStandardMaterial({
      color: 16315363,
      roughness: 0.32
    })), h = k("hound_nose", () => new r.MeshStandardMaterial({
      color: 1841431,
      roughness: 0.45
    })), f = k("hound_eye", () => new r.MeshStandardMaterial({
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
    for (let A = 0; A < 4; A++) {
      const z = new r.Mesh(new C(0.045 - A * 5e-3, 0.12 - A * 0.012, 5), i);
      z.position.set(0, 0.54 - A * 0.028, 0.24 - A * 0.12), z.rotation.x = -0.55 - A * 0.08, o.add(z);
    }
    const y = new r.Mesh(new I(0.095, 0.125, 0.22, 8), t);
    y.rotation.x = 0.58, y.position.set(0, 0.47, 0.29);
    const v = new r.Mesh(new P(0.11, 0.024, 6, 12), c);
    v.rotation.x = Math.PI / 2 - 0.58, v.position.set(0, 0.47, 0.29), o.add(v);
    const _ = [y, v], b = [];
    a.attach("forelegs", [0, 0.38, 0.19], []);
    for (let A = 0; A < 5; A++) {
      const z = A / 5 * Math.PI * 2, H = new r.Mesh(new C(0.014, 0.032, 4), l);
      H.position.set(Math.cos(z) * 0.125, 0.47 + Math.sin(z) * 0.06, 0.29 + Math.sin(z) * 0.09), H.rotation.z = -z + Math.PI / 2, o.add(H), _.push(H);
    }
    const G = new r.Mesh(new p(0.12, 10, 8), t);
    G.scale.set(0.92, 0.88, 1.12), G.position.set(0, 0.55, 0.39);
    const x = new r.Mesh(new g(0.11, 0.085, 0.19), t);
    x.position.set(0, 0.525, 0.53), x.rotation.x = 0.08;
    const S = new r.Mesh(new g(0.088, 0.042, 0.16), i);
    S.position.set(0, 0.455, 0.515), S.rotation.x = 0.26;
    const B = new r.Mesh(new g(0.05, 0.04, 0.04), h);
    B.position.set(0, 0.54, 0.625);
    for (const A of [-1, 1]) {
      const z = new r.Mesh(new C(0.014, 0.052, 4), w);
      z.rotation.x = Math.PI, z.position.set(A * 0.036, 0.475, 0.585);
      const H = new r.Mesh(new C(0.011, 0.038, 4), w);
      H.position.set(A * 0.028, 0.472, 0.56), o.add(z, H), _.push(z), b.push(H);
    }
    for (const A of [-1, 1]) {
      const z = new r.Mesh(new C(0.048, 0.16, 5), i);
      z.position.set(A * 0.082, 0.66, 0.35), z.rotation.set(-0.35, 0, -A * 0.28);
      const H = new r.Mesh(new C(0.026, 0.1, 4), n);
      H.position.set(A * 0.082, 0.65, 0.37), H.rotation.set(-0.3, 0, -A * 0.28), o.add(z, H), _.push(z, H);
    }
    const L = new r.Mesh(new p(0.024, 6, 6), f);
    L.position.set(-0.062, 0.58, 0.47);
    const O = L.clone();
    O.position.x = 0.062;
    for (const A of [-1, 1]) {
      const z = [], H = o.children.length;
      z.push(...U(t, [A * 0.1, 0.38, 0.19], [A * 0.125, 0.21, 0.18], 0.062, 0.037)), z.push(T(i, [A * 0.125, 0.21, 0.18], [A * 0.125, 0.04, 0.235], 0.034, 0.025)), o.add(...U(t, [A * 0.095, 0.38, -0.2], [A * 0.135, 0.22, -0.16], 0.078, 0.042)), o.add(...U(i, [A * 0.135, 0.22, -0.16], [A * 0.135, 0.13, -0.28], 0.036, 0.027)), o.add(T(i, [A * 0.135, 0.13, -0.28], [A * 0.135, 0.03, -0.23], 0.027, 0.025));
      for (const Z of [0.255, -0.205]) {
        const e0 = [d(new p(0.036, 10, 8), i, [A * 0.13, 0.024, Z], void 0, [0.95, 0.65, 1.45])];
        for (let Q = -1; Q < 2; Q++) e0.push(d(new C(8e-3, 0.028, 4), h, [A * 0.13 + Q * 0.018, 0.016, Z + 0.055], [Math.PI / 2, 0, 0]));
        Z > 0 ? z.push(...e0) : o.add(...e0);
      }
      a.attach(A < 0 ? "legBL" : "legBR", [A * 0.095, 0.38, -0.2], o.children.slice(H)), a.attach(A < 0 ? "legFL" : "legFR", [A * 0.1, 0.38, 0.19], z, "forelegs"), o.add(...z);
    }
    const D = [[0, 0.41, -0.33], [0, 0.42, -0.45], [0, 0.49, -0.55], [0, 0.6, -0.59]];
    o.add(...U(t, D[0], D[1], 0.036, 0.031), ...U(i, D[1], D[2], 0.031, 0.026), T(i, D[2], D[3], 0.026, 4e-3)), o.add(u, M, m, y, G, x, S, B, L, O), _.push(G, x, B, L, O), a.attach("head", [0, 0.42, 0.22], _), a.attach("jaw", [0, 0.48, 0.44], [S, ...b], "head");
  } else {
    const i = new r.Mesh(new r.DodecahedronGeometry(0.3, 1), t);
    i.scale.set(1.1, 0.85, 1.1), i.position.set(0, 0.28, 0);
    const c = new r.Mesh(new r.OctahedronGeometry(0.14, 0), n);
    c.position.set(0, 0.32, 0.12), o.add(i, c);
  }
  const s = new r.Box3().setFromObject(o).max.y;
  return a.used && o.add(a.bones[0]), T0(o, [], a), { body: o, rig: a, top: s };
}
function Ua(e) {
  const t = new r.Group(), n = se(e.isBoss ? 1.55 : 0.85);
  t.add(n);
  const o = e.kind === "brimstone_warden" ? Ro() : void 0;
  o && t.add(o);
  const { body: a, rig: s, top: i } = fn(e);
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
    new r.MeshBasicMaterial({ color: Do(e).color, side: r.DoubleSide })
  );
  if (f.position.set(0, 0, 4e-3), h.add(f), e.isBoss) {
    const O = new r.MeshBasicMaterial({ color: 16436245, side: r.DoubleSide }), D = new r.CircleGeometry(0.075, 4);
    for (const A of [-1, 1]) {
      const z = new r.Mesh(D, O);
      z.position.set(A * 0.345, 0, 6e-3), h.add(z);
    }
  }
  t.add(h);
  let u, M, m, y;
  if (e.isBoss) {
    const O = new r.Color(e.accentColor || "#f59e0b");
    M = new r.Mesh(
      new r.IcosahedronGeometry(0.62 * e.scale, 1),
      new r.MeshBasicMaterial({ color: O.clone().lerp(new r.Color(16777215), 0.35), wireframe: !0, transparent: !0, opacity: 0.55, depthWrite: !1 })
    ), M.position.y = 0.55 * e.scale, M.visible = !1, t.add(M), m = new r.Group();
    const D = new r.OctahedronGeometry(0.085, 0), A = new r.MeshBasicMaterial({ color: O });
    for (let H = 0; H < 4; H++) {
      const Z = new r.Mesh(D, A), e0 = H % 2 * Math.PI + (H > 1 ? Math.PI / 2 : 0);
      Z.position.set(Math.cos(e0) * 0.62 * e.scale, H > 1 ? 0.12 : 0, Math.sin(e0) * 0.62 * e.scale), Z.scale.set(0.7, 1.7, 0.7), Z.visible = !1, m.add(Z);
    }
    m.position.y = 0.72 * e.scale, t.add(m), y = bn(e.kind, O.getHex(), e.scale), t.add(y), u = new r.Mesh(
      new r.RingGeometry(2.15, 2.45, 32),
      new r.MeshBasicMaterial({
        color: 3800852,
        side: r.DoubleSide,
        transparent: !0,
        opacity: 0.7,
        depthWrite: !1
      })
    ), u.rotation.x = -Math.PI / 2, u.position.y = 0.06, u.visible = !1, t.add(u);
    const z = Pe("boss", new r.Color(e.accentColor || "#facc15"), 0.68, 0.6);
    z.rotation.x = -Math.PI / 2, z.position.y = 0.042, t.add(z);
  }
  let v;
  e.isElite && !e.isBoss && (v = Pe("elite", new r.Color(e.accentColor || "#facc15"), 0.48, 0.8), v.rotation.x = -Math.PI / 2, v.position.y = 0.05, t.add(v));
  const _ = Pe("status", 16347926, 0.4, 0.78);
  _.rotation.x = -Math.PI / 2, _.position.y = 0.62, _.visible = !1, t.add(_);
  const b = new r.Sprite(
    new r.SpriteMaterial({ map: So(), transparent: !0, opacity: 0.88, depthTest: !1, toneMapped: !1 })
  );
  b.position.set(0.22, e.isBoss ? 1.5 : l, 0), b.scale.set(0.38, 0.38, 1), b.visible = e.aiState === "sleeping", t.add(b);
  const G = new r.Sprite(
    new r.SpriteMaterial({ map: ko("alert"), transparent: !0, opacity: 0.95, depthTest: !1, toneMapped: !1 })
  );
  G.position.set(0, (e.isBoss ? 1.5 : l) + 0.56, 0), G.scale.set(0.42, 0.42, 1), G.visible = !1, t.add(G);
  const x = new r.Sprite(
    new r.SpriteMaterial({ transparent: !0, opacity: 0.95, depthTest: !1, toneMapped: !1 })
    // map set on first show
  );
  x.position.set(0, (e.isBoss ? 1.5 : l) + 0.24, 0), x.scale.set(0.36, 0.36, 1), x.visible = !1, x.renderOrder = 12, t.add(x);
  const S = Math.max(Number.isFinite(c) ? c + 0.09 : l - 0.04, l - 0.06), B = new r.Mesh(
    Bo(),
    new r.MeshBasicMaterial({
      color: 16347926,
      transparent: !0,
      opacity: 0.56,
      side: r.DoubleSide,
      depthWrite: !1,
      blending: r.AdditiveBlending
    })
  );
  B.rotation.x = -Math.PI / 2, B.position.set(0, S, 0), B.renderOrder = 11, B.visible = !1, t.add(B);
  const L = Pe("ally", un, 0.52, 0.95);
  return L.rotation.x = -Math.PI / 2, L.position.y = 0.052, L.visible = !!e.isAlly, t.add(L), r0(t), {
    root: t,
    body: a,
    shadow: n,
    wardenAura: o,
    stageWard: M,
    stageShards: m,
    aspect: y,
    hpBarBg: h,
    hpBarFill: f,
    telegraphRing: u,
    eliteRing: v,
    allyRing: L,
    statusRing: _,
    sleepSprite: b,
    alertSprite: G,
    intentSprite: x,
    alertTimer: 0,
    alertKind: null,
    windupKind: "none",
    windupOrb: B,
    joints: s.used ? s.joints : void 0,
    hitFlash: 0,
    lunge: { dx: 0, dz: 0, t: 0 },
    baseScale: e.scale,
    kind: e.kind
  };
}
const mt = /* @__PURE__ */ new Set(["helm_diver", "hat_watchman", "circlet_rodwright", "artifact_plumb_bob", "artifact_still_head", "artifact_coilspring"]);
function qa(e, t) {
  const n = new r.Group(), o = new r.Color(t), a = e.templateId.startsWith("artifact_") || e.templateId === "amulet_of_yendor", s = a || e.level > 0 || e.category === "key", i = new r.MeshStandardMaterial({
    color: o,
    emissive: o,
    emissiveIntensity: a ? 0.45 : s ? 0.16 : 0.06,
    roughness: e.category === "potion" ? 0.22 : 0.42,
    metalness: e.category === "weapon" || e.category === "gold" || e.category === "key" || e.category === "armor" || mt.has(e.templateId) ? 0.65 : 0.12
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
    return h.position.y = 0.34, n.add(w, h), n;
  }
  const c = Hn(e.templateId, e.category, i) ?? Fn(e.templateId, i) ?? Wn(e.templateId, i) ?? On(e.templateId, i) ?? (a ? Dn(e.templateId, i) : null);
  if (c)
    n.add(c);
  else if (e.category === "potion") {
    const w = k("potion_glass", () => new r.MeshStandardMaterial({ color: 12901857, roughness: 0.29, metalness: 0.08 })), h = k("potion_cork", () => new r.MeshStandardMaterial({ color: 9132587, roughness: 0.92 })), f = d(V([[0, 0.034], [0.098, 0.034], [0.129, 0.074], [0.136, 0.146], [0.118, 0.205], [0.082, 0.24], [0.05, 0.258]], 16, Math.PI), i), u = d(V([[0.05, 0.258], [0.044, 0.302], [0.054, 0.309], [0.054, 0.327], [0.032, 0.33]], 16, Math.PI), w), M = d(new I(0.036, 0.031, 0.056, 6), h, [0, 0.349, 0]);
    n.add(f, u, M);
  } else if (e.category === "scroll") {
    const w = k("scroll_parchment", () => new r.MeshStandardMaterial({ color: 15390904, roughness: 0.9 })), h = k("item_leather", () => new r.MeshStandardMaterial({ color: 4861467, roughness: 0.9 })), f = new r.Mesh(new I(0.062, 0.062, 0.3, 10), w);
    f.rotation.z = Math.PI / 2, f.position.y = 0.12;
    const u = new r.Mesh(new I(0.025, 0.025, 0.36, 6), h);
    u.rotation.z = Math.PI / 2, u.position.y = 0.12;
    const M = new r.Mesh(new I(0.069, 0.069, 0.05, 10), i);
    M.rotation.z = Math.PI / 2, M.position.y = 0.12;
    const m = new r.Mesh(new I(0.032, 0.034, 0.016, 8), i);
    m.rotation.x = Math.PI / 2, m.position.set(0, 0.135, 0.066), n.add(f, u, M, m);
  } else if (e.category === "ring") {
    const w = k("ring_band", () => new r.MeshStandardMaterial({ color: 13938487, roughness: 0.28, metalness: 0.85 })), h = new r.Mesh(new P(0.1, 0.024, 8, 16), w);
    h.rotation.x = Math.PI / 3, h.position.y = 0.15;
    const f = new r.Mesh(new I(0.048, 0.038, 0.032, 6), w);
    f.position.set(0, 0.21, 0.045);
    const u = new r.Mesh(new r.OctahedronGeometry(0.052, 0), i);
    u.position.set(0, 0.235, 0.05), n.add(h, f, u);
  } else if (e.category === "gold")
    for (const [w, h, f, u] of [
      [-0.05, 0.04, 0.03, 0.085],
      [0.06, 0.04, -0.04, 0.082],
      [0.01, 0.075, 0, 0.078],
      [-0.02, 0.11, -0.01, 0.072],
      [0.08, 0.04, 0.06, 0.07]
    ]) {
      const M = new r.Mesh(new I(u, u, 0.032, 10), i);
      M.position.set(w, h, f), n.add(M);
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
    M.position.set(0.09, 0.14, 0), n.add(w, h, f, u, M);
  } else if (e.category === "weapon") {
    const w = Oe({
      templateId: e.templateId,
      level: e.level,
      isArtifact: a,
      tintHex: o.getHex(),
      scale: 0.72
    });
    w.rotation.z = 0.58, w.position.y = 0.16, n.add(w);
  } else if (e.category === "armor")
    n.add(Ln(e.tier ?? 1, i));
  else if (e.category === "fuel") {
    const w = k("fuel_clay", () => new r.MeshStandardMaterial({ color: 8145450, roughness: 0.85 })), h = k("fuel_oil", () => new r.MeshStandardMaterial({ color: 16096779, emissive: 11817737, emissiveIntensity: 0.6, roughness: 0.4 })), f = new r.Mesh(new p(0.11, 10, 8), w);
    f.scale.set(1, 0.9, 1), f.position.y = 0.1;
    const u = new r.Mesh(new I(0.035, 0.05, 0.08, 8), w);
    u.position.y = 0.21;
    const M = new r.Mesh(new I(0.03, 0.03, 0.02, 8), h);
    M.position.y = 0.255, n.add(f, u, M);
  } else if (e.category === "food") {
    const w = k("food_twine", () => new r.MeshStandardMaterial({ color: 14075809, roughness: 0.92 })), h = new r.Mesh(new p(0.125, 8, 6), i);
    h.scale.set(1.28, 0.68, 0.88), h.position.y = 0.1;
    const f = new r.Mesh(new P(0.095, 0.014, 5, 10), w);
    f.rotation.y = Math.PI / 2, f.position.y = 0.1, n.add(h, f);
  } else if (e.category === "wand") {
    const w = k("item_leather", () => new r.MeshStandardMaterial({ color: 4861467, roughness: 0.9 })), h = new r.Mesh(new I(0.018, 0.028, 0.34, 6), w);
    h.rotation.z = 0.65, h.position.y = 0.17;
    const f = new r.Mesh(new P(0.026, 8e-3, 5, 8), k("item_bronze", () => new r.MeshStandardMaterial({ color: 11830844, roughness: 0.38, metalness: 0.72 })));
    f.position.set(-0.08, 0.24, 0), f.rotation.z = 0.65;
    const u = new r.Mesh(new r.OctahedronGeometry(0.054, 0), i);
    u.position.set(-0.11, 0.27, 0), n.add(h, f, u);
  } else {
    const w = new r.Mesh(new r.DodecahedronGeometry(0.13, 0), i);
    w.scale.set(1.1, 0.75, 0.9), w.position.y = 0.12, n.add(w);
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
    w.rotation.x = -Math.PI / 2, w.position.y = 0.025, w.userData.isAura = !0, n.add(w);
  }
  if (a) {
    const w = new r.Mesh(
      new I(0.05, 0.14, 1.65, 8, 1, !0),
      new r.MeshBasicMaterial({
        color: St(e.templateId)?.color ?? 16707722,
        transparent: !0,
        opacity: St(e.templateId) ? 0.14 : 0.22,
        side: r.DoubleSide,
        depthWrite: !1
      })
    );
    w.position.y = 0.85, w.userData.isAura = !0, n.add(w);
  }
  return n;
}
let Ee = null;
function Mn() {
  if (Ee) return Ee;
  const e = document.createElement("canvas");
  e.width = 64, e.height = 64;
  const t = e.getContext("2d"), n = t.createRadialGradient(32, 32, 4, 32, 32, 30);
  return n.addColorStop(0, "rgba(132, 238, 72, 0.72)"), n.addColorStop(0.45, "rgba(74, 200, 62, 0.42)"), n.addColorStop(0.78, "rgba(34, 130, 48, 0.14)"), n.addColorStop(1, "rgba(20, 80, 30, 0)"), t.fillStyle = n, t.fillRect(0, 0, 64, 64), Ee = new r.CanvasTexture(e), Ee.needsUpdate = !0, Ee;
}
function Na(e = 0, t = 3, n = !1) {
  const o = new r.Group(), a = Mn();
  for (let s = 0; s < 3; s++) {
    const i = e * 1.37 + s * 2.1, c = Math.sin(i) * 0.34, l = Math.cos(i * 1.3) * 0.34, w = 0.32 + s * 0.14 + Math.sin(i * 0.7) * 0.06, h = 1.05 + s % 2 * 0.28 + Math.abs(Math.cos(i)) * 0.18, f = new r.SpriteMaterial({
      map: a,
      color: n ? 16743034 : 16777215,
      transparent: !0,
      opacity: Math.min(0.62, 0.12 + t * 0.075),
      depthWrite: !1
    }), u = new r.Sprite(f);
    u.position.set(c, w, l), u.scale.set(h, h, 1), u.userData.puffBaseY = w, u.userData.puffBaseScale = h, u.userData.puffPhase = e + s * 1.9, o.add(u);
  }
  return o.userData.poisonSwirl = e, o;
}
function Ya(e = 0, t = 3) {
  const n = new r.Group(), o = Mn();
  for (let a = 0; a < 3; a++) {
    const s = e * 1.61 + a * 2.1, i = Math.sin(s) * 0.32, c = Math.cos(s * 1.2) * 0.32, l = 0.42 + a * 0.18 + Math.sin(s * 0.8) * 0.06, w = 1.15 + a % 2 * 0.25 + Math.abs(Math.cos(s)) * 0.15, h = new r.SpriteMaterial({
      map: o,
      color: 14870768,
      transparent: !0,
      opacity: Math.min(0.58, 0.2 + t * 0.12),
      depthWrite: !1
    }), f = new r.Sprite(h);
    f.position.set(i, l, c), f.scale.set(w, w, 1), f.userData.puffBaseY = l, f.userData.puffBaseScale = w, f.userData.puffPhase = e + a * 1.7, n.add(f);
  }
  return n.userData.poisonSwirl = e, n;
}
const Ut = /* @__PURE__ */ new Map();
let Ye = null;
function Xa(e = 0, t = !1) {
  if (!Ye) {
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
    c.setAttribute("position", new r.Float32BufferAttribute(i, 3)), c.computeVertexNormals(), s.userData.shared = c.userData.shared = !0, Ye = { slab: s, cracks: c };
  }
  const n = (s, i) => {
    let c = Ut.get(s);
    return c || (c = i(), c.userData.shared = !0, Ut.set(s, c)), c;
  }, o = new r.Group(), a = new r.Mesh(Ye.slab, n("slab", () => new r.MeshStandardMaterial({
    color: 9421800,
    emissive: 1787232,
    emissiveIntensity: 0.4,
    roughness: 0.18,
    metalness: 0.05,
    transparent: !0,
    opacity: 0.78
  })));
  if (a.position.y = -0.02, a.receiveShadow = !0, o.add(a), t) {
    const s = new r.Mesh(Ye.cracks, n("cracks", () => new r.MeshBasicMaterial({ color: 16317951, transparent: !0, opacity: 0.85, side: r.DoubleSide, depthWrite: !1 })));
    s.position.y = 0.012, s.rotation.y = e % 7 * 0.9, o.add(s);
  }
  return o;
}
function Za(e = 0, t = 10) {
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
    const l = e * 2.3 + c * 2.5, w = 0.14 + c * 0.04, h = new r.CircleGeometry(w, 9);
    h.rotateX(-Math.PI / 2);
    const f = new r.Mesh(h, o);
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
function Ja(e = !1) {
  const t = new r.Group(), n = (a, s, i) => {
    const c = new r.Mesh(a, s);
    return c.position.y = i, t.add(c), c;
  }, o = e ? 0.1 : 0.22;
  return n(new r.CylinderGeometry(0.13, 0.1, 0.03, 18), new r.MeshStandardMaterial({ color: 9080726, roughness: 0.45, metalness: 0.7 }), 0.02), n(new r.CylinderGeometry(0.055, 0.068, o, 14), new r.MeshStandardMaterial({ color: 15984324, roughness: 0.6, emissive: 7031324, emissiveIntensity: 0.35 }), 0.03 + o / 2), n(new r.ConeGeometry(0.026, 0.1, 10), new r.MeshBasicMaterial({ color: 16767370 }), o + 0.1), t;
}
function Qa(e) {
  const t = new r.Group(), n = new r.MeshBasicMaterial({ color: 12104959, transparent: !0, opacity: 0.75, depthWrite: !1, side: r.DoubleSide, fog: !1 }), o = (a, s = 0, i = 0, c = 0) => {
    const l = new r.Mesh(a, n);
    l.rotation.set(-Math.PI / 2, 0, c), l.position.set(s, 0, i), t.add(l);
  };
  if (o(new r.RingGeometry(0.36, 0.385, 40)), e === "way") for (let a = 0; a < 4; a++) o(new r.CircleGeometry(0.1, 3), Math.cos(a * Math.PI / 2) * 0.2, Math.sin(a * Math.PI / 2) * 0.2, -a * Math.PI / 2);
  else e === "cache" ? o(new r.RingGeometry(0.16, 0.2, 4), 0, 0, Math.PI / 4) : o(new r.RingGeometry(0.17, 0.24, 24, 1, 0.5, Math.PI * 1.25));
  return t;
}
let q0 = null;
function es() {
  if (q0) return q0;
  const e = 128, t = new Uint8Array(e * e * 4);
  for (let n = 0; n < e; n++) for (let o = 0; o < e; o++) {
    const a = (o / e - 0.5) * 2, s = n / e, i = Math.hypot(a / 0.2, (s - 0.83) / 0.1), c = s < 0.72 ? 0.2 + 0.16 * Math.sin(Math.min(1, s / 0.72) * Math.PI * 0.85) : 0.1, l = Math.max(Math.abs(a) / c, s > 0.72 ? 1 + (s - 0.72) * 14 : 0), w = Math.min(i, l), h = Math.max(0, Math.min(1, (1.35 - w) / 0.6)) * Math.min(1, s / 0.22);
    t.set([7, 6, 13, Math.round(255 * h)], (n * e + o) * 4);
  }
  return q0 = new r.DataTexture(t, e, e, r.RGBAFormat), q0.colorSpace = r.SRGBColorSpace, q0.magFilter = q0.minFilter = r.LinearFilter, q0.userData.shared = !0, q0.needsUpdate = !0, q0;
}
const qt = {
  sewers: { riser: 4937310, tread: 7108480, worn: 8884890, frame: 4147793, trim: 5079642, trimMetal: 0, rough: 0.8 },
  prison: { riser: 5133920, tread: 7173762, worn: 9147552, frame: 3949388, trim: 5923440, trimMetal: 0.55, rough: 0.86 },
  caves: { riser: 5064278, tread: 6972022, worn: 8748178, frame: 4011845, trim: 8150960, trimMetal: 0.1, rough: 0.9 },
  metropolis: { riser: 8022613, tread: 10259056, worn: 12035466, frame: 6115650, trim: 13214282, trimMetal: 0.6, rough: 0.7 },
  halls: { riser: 4862006, tread: 6768205, worn: 8413290, frame: 3810602, trim: 14208440, trimMetal: 0, rough: 0.88 }
};
function ts(e) {
  e.traverse((t) => {
    const n = t.material;
    if (!n || !n.emissive || n.emissiveIntensity <= 0 || n.emissive.getHex() === 0) return;
    const o = n.clone();
    o.userData.shared = !1, o.emissive = new r.Color(14427686), o.color = new r.Color(8330525), n.userData.shared || n.dispose(), t.material = o;
  });
}
const pn = { inner: 0.44, steps: 6, run: 0.88 / 6, drop: 0.075, pit: -0.72 };
function ns(e) {
  const { inner: t, run: n, drop: o, steps: a } = pn;
  return e >= t ? 0 : -(Math.min(a - 1, Math.max(0, Math.floor((t - e) / n))) + 1) * o;
}
function os(e, t = "sewers") {
  return hn(`stairs:${t}:${e}`, () => Ho(e, t));
}
function Ho(e, t) {
  const n = qt[t] ?? qt.sewers, o = new r.Group(), a = `stairs:${t}`, s = (D, A, z, H = 0) => k(`${a}:${D}`, () => new r.MeshStandardMaterial({ color: A, roughness: z, metalness: H })), i = s("riser", n.riser, n.rough), c = s("tread", n.tread, n.rough - 0.04), l = s("worn", n.worn, n.rough - 0.16), w = s("frame", n.frame, n.rough + 0.04), h = s("trim", n.trim, 0.5, n.trimMetal), f = k(`stairs:glow:${e}`, () => new r.MeshStandardMaterial({
    color: e ? 3718648 : 16498468,
    emissive: e ? 165063 : 11817737,
    emissiveIntensity: 0.65,
    roughness: 0.4
  })), u = (D, A, z, H, Z, e0 = !1) => {
    const Q = new r.Mesh(D, A);
    return Q.position.set(z, H, Z), Q.castShadow = e0, Q.receiveShadow = !0, o.add(Q), Q;
  };
  if (e) {
    const { inner: D, run: A, drop: z, steps: H, pit: Z } = pn, e0 = 0.5, Q = e0 - D, y0 = D * 2;
    for (const n0 of [-1, 1]) u(new g(Q, -Z, 1), w, n0 * (e0 - Q / 2), Z / 2, 0);
    for (const n0 of [-1, 1]) u(new g(y0, -Z, Q), w, 0, Z / 2, n0 * (e0 - Q / 2));
    for (let n0 = 0; n0 < H; n0++) {
      const f0 = -(n0 + 1) * z, V0 = D - A * (n0 + 0.5);
      u(new g(y0, f0 - Z, A), i, 0, (f0 + Z) / 2, V0), u(new g(y0 * 0.56, 0.02, A + 6e-3), l, 0, f0 - 8e-3, V0 + 3e-3);
      for (const ke of [-1, 1]) u(new g(y0 * 0.22, 0.024, A + 6e-3), c, ke * y0 * 0.39, f0 - 0.01, V0 + 3e-3);
      const et = u(new I(0.012, 0.012, y0 * 0.98, 8), c, 0, f0 - 0.012, V0 + A / 2);
      et.rotation.z = Math.PI / 2;
    }
    const H0 = -H * z, He = u(new g(y0 - 0.04, H0 - Z, 0.01), k("stairs:shaft", () => new r.MeshBasicMaterial({ color: 197638 })), 0, (H0 + Z) / 2, -D + 6e-3);
    He.receiveShadow = !1;
    for (const n0 of [-1, 1]) u(new g(Q + 0.01, 0.012, 1), h, n0 * (e0 - Q / 2), 6e-3, 0);
    for (const n0 of [-1, 1]) u(new g(y0, 0.012, Q + 0.01), h, 0, 6e-3, n0 * (e0 - Q / 2));
    if (u(new g(y0 - 0.06, 0.03, 0.012), f, 0, -0.05, -D + 8e-3), t === "sewers" || t === "caves") {
      const n0 = s("moss", t === "sewers" ? 4156230 : 5982835, 0.95);
      for (const f0 of [-1, 1])
        u(new p(0.05, 10, 6), n0, f0 * (D - 0.03), -2 * z + 8e-3, D - A * 1.5).scale.set(1.2, 0.4, 1.4);
    } else if (t === "halls") {
      const n0 = s("runner", 8330525, 0.95);
      for (let f0 = 0; f0 < H; f0++) u(new g(y0 * 0.4, 6e-3, A - 0.012), n0, 0, -(f0 + 1) * z + 5e-3, D - A * (f0 + 0.5));
    } else if (t === "prison")
      for (const n0 of [-1, 1]) u(new I(0.018, 0.022, 0.1, 6), h, n0 * (e0 - Q / 2), 0.05, -0.47, !0);
    return T0(o), o;
  }
  const M = 5, m = 0.13, y = 0.62, v = (D) => e ? 0.24 - D * 0.045 : 0.07 + D * 0.065, _ = (D) => e ? 0.2 - D * m : 0.3 - D * m;
  for (let D = 0; D < M; D++) {
    const A = v(D), z = _(D), H = Math.sin(D * 2.7 + (e ? 1 : 0)) * 6e-3;
    u(new g(y, Math.max(0.02, A - 0.025), m), i, 0, (A - 0.025) / 2, z), u(new g(y * 0.56, 0.024, m + 0.012), l, H, A - 0.014, z + 6e-3);
    for (const e0 of [-1, 1]) u(new g(y * 0.22, 0.03, m + 0.012), c, e0 * y * 0.39, A - 0.011, z + 6e-3);
    const Z = u(new I(0.014, 0.014, y * 0.98, 8), c, 0, A - 0.016, z + m / 2 + 8e-3);
    Z.rotation.z = Math.PI / 2;
  }
  const b = _(0), G = _(M - 1), x = v(0), S = v(M - 1), B = Math.hypot(b - G, x - S) + m, L = Math.atan2(S - x, b - G);
  for (const D of [-1, 1]) {
    const A = D * (y / 2 + 0.05), z = u(new g(0.09, 0.12, B), w, A, (x + S) / 2 + 0.02, (b + G) / 2, !0);
    z.rotation.x = L;
    const H = u(new g(0.1, 0.02, B), c, A, (x + S) / 2 + 0.085, (b + G) / 2);
    H.rotation.x = L;
    const Z = Math.min(x, S);
    u(new g(0.1, Z + 0.04, 0.1), w, A, (Z + 0.04) / 2, e ? G - 0.04 : b + 0.04);
  }
  const O = v(M - 1) + 0.065;
  u(new g(y + 0.2, O, 0.2), i, 0, O / 2, -0.36, !0), u(new g(y + 0.22, 0.02, 0.21), h, 0, O + 8e-3, -0.36);
  for (const D of [-1, 1])
    u(new g(0.12, 0.62, 0.14), w, D * 0.4, O + 0.31, -0.4, !0), u(new g(0.15, 0.04, 0.16), h, D * 0.4, O + 0.62, -0.4);
  if (u(new g(0.94, 0.12, 0.17), w, 0, O + 0.69, -0.4, !0), u(new g(0.5, 0.035, 0.05), f, 0, O + 0.69, -0.31), t === "sewers" || t === "caves") {
    const D = s("moss", t === "sewers" ? 4156230 : 5982835, 0.95);
    for (const A of [-1, 1])
      u(new p(0.06, 10, 6), D, A * (y / 2 + 0.07), 0.02, e ? 0.3 : 0.36).scale.set(1.4, 0.45, 1.1);
  } else if (t === "halls") {
    const D = u(new g(y * 0.4, 6e-3, B), s("runner", 8330525, 0.95), 0, (x + S) / 2 + 6e-3, (b + G) / 2);
    D.rotation.x = L;
  } else if (t === "prison")
    for (const D of [-1, 1]) u(new I(0.018, 0.022, 0.3, 6), h, D * (y / 2 + 0.05), 0.33, e ? 0.4 : 0.33, !0);
  return T0(o), o;
}
function as(e, t = !1) {
  const n = new r.Group();
  n.add(se(1));
  const o = e && t, { root: a, lid: s } = on({ mouth: o });
  return s.rotation.x = o ? tn : e ? Ze : 0, n.add(a), n.userData.chestLid = s, r0(n);
}
const Vo = { color: 2282478, emissive: 561586 };
function ss() {
  const e = new r.Group();
  e.add(se(1));
  const t = a0("prop_cast_iron", "metal", 2764600, { metalness: 0.62, roughness: 0.56 }), n = a0("prop_rim_iron", "metal", 4674921, { metalness: 0.72, roughness: 0.42 }), o = new r.MeshStandardMaterial({
    ...Vo,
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
  const w = new r.Mesh(new p(0.03, 6, 6), o);
  w.position.set(-0.09, 0.495, -0.05);
  const h = new r.Group();
  return h.name = "potLiquid", h.add(c, l, w), e.add(a, s, i, h), r0(e);
}
function rs() {
  const e = new r.Group(), t = k("prop_wood_mid", () => new r.MeshStandardMaterial({ color: 8145444, roughness: 0.88 })), n = k("prop_wood_dark", () => new r.MeshStandardMaterial({ color: 5123349, roughness: 0.92 })), o = k("prop_rim_iron", () => new r.MeshStandardMaterial({ color: 4674921, metalness: 0.68, roughness: 0.4 }));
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
function is() {
  const e = new r.Group(), t = a0("prop_wood_oak", "wood", 6044193, { roughness: 0.85 }), n = a0("prop_wood_trim_dark", "wood", 4335124, { roughness: 0.9 }), o = new r.Mesh(new g(0.84, 1.08, 0.08), n);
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
    for (let w = 0; w < 6; w++) {
      const h = 0.2 + (w * 7 + c * 3) % 4 * 0.022, f = 0.095 + (w + c) % 2 * 0.018, u = new r.Mesh(
        new g(f, h, 0.22),
        k(`book_${(w + c * 2) % i.length}`, () => new r.MeshStandardMaterial({
          color: i[(w + c * 2) % i.length],
          roughness: 0.76
        }))
      );
      u.position.set(-0.29 + w * 0.118, l + h * 0.5, 0.04), w === 5 && c === 1 && (u.rotation.z = -0.18), e.add(u);
    }
  }
  return r0(e);
}
function cs() {
  const e = new r.Group(), t = a0("prop_iron_bars", "metal", 5397870, { metalness: 0.8, roughness: 0.38 });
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
function ds(e = !1) {
  const t = new r.Group(), n = k("prop_stone_dark", () => new r.MeshStandardMaterial({ color: 4674921, roughness: 0.88 })), o = new r.MeshStandardMaterial({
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
function ls() {
  const e = new r.Group();
  e.add(se(1.15));
  const t = a0("prop_statue_stone", "stone", 9082275, { roughness: 0.86 }), n = a0("prop_stone_dark_warm", "stone", 5594989, { roughness: 0.92 }), o = new r.Mesh(new g(0.7, 0.12, 0.7), n);
  o.position.y = 0.06;
  const a = new r.Mesh(new g(0.56, 0.18, 0.56), t);
  a.position.y = 0.21;
  const s = new r.Mesh(new g(0.62, 0.06, 0.62), n);
  s.position.y = 0.33;
  const i = new r.Mesh(new I(0.15, 0.24, 0.48, 8), t);
  i.position.y = 0.6, i.castShadow = !0;
  const c = new r.Mesh(new g(0.4, 0.12, 0.22), t);
  c.position.y = 0.83;
  const l = new r.Mesh(new C(0.15, 0.24, 7), t);
  l.position.set(0, 1, -0.01);
  const w = new r.Mesh(new p(0.085, 8, 6), n);
  w.position.set(0, 0.96, 0.04);
  const h = new r.Mesh(new g(0.065, 0.46, 0.03), n);
  h.position.set(0, 0.58, 0.18);
  const f = new r.Mesh(new g(0.22, 0.04, 0.045), n);
  f.position.set(0, 0.81, 0.18);
  const u = new r.Mesh(new r.OctahedronGeometry(0.035, 0), t);
  return u.position.set(0, 0.89, 0.18), e.add(o, a, s, i, c, l, w, h, f, u), r0(e);
}
function hs(e) {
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
function ws(e = 16707722) {
  const t = new r.RingGeometry(0.24, 0.56, 14, 1, -Math.PI * 0.45, Math.PI * 0.9), n = new r.MeshBasicMaterial({
    color: e,
    side: r.DoubleSide,
    transparent: !0,
    opacity: 0.9,
    depthWrite: !1
  }), o = new r.Mesh(t, n);
  return o.rotation.x = -Math.PI / 2, o;
}
function us(e, t) {
  if (e === "spring") return $o(t);
  const n = new r.Group();
  n.add(se(1.15));
  const o = k("prop_shrine_stone", () => new r.MeshStandardMaterial({ color: 6449267, roughness: 0.86 })), a = k("prop_shrine_dark", () => new r.MeshStandardMaterial({ color: 3488066, roughness: 0.9 })), s = new r.Mesh(new I(0.42, 0.46, 0.09, 8), a);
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
  const w = new r.Mesh(new g(0.48, 0.04, 0.4), o);
  w.position.y = 0.59, n.add(s, i, c, l, w);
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
    u.rotation.x = -Math.PI / 2, u.position.y = 0.03, n.add(f, u);
  }
  return r0(n);
}
function $o(e) {
  const t = new r.Group();
  t.add(se(1.1));
  const n = k("spring_stone", () => new r.MeshStandardMaterial({ color: 7041664, roughness: 0.85 })), o = k("spring_dark", () => new r.MeshStandardMaterial({ color: 4146256, roughness: 0.92 })), a = new r.Mesh(new I(0.44, 0.48, 0.1, 14), o);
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
    const w = new r.Mesh(
      new r.RingGeometry(0.44, 0.5, 24),
      new r.MeshBasicMaterial({ color: 8246268, side: r.DoubleSide, transparent: !0, opacity: 0.35, depthWrite: !1 })
    );
    w.rotation.x = -Math.PI / 2, w.position.y = 0.03, t.add(w);
  }
  return r0(t);
}
function fs(e, t, n) {
  const o = new r.Group(), a = k("sconce_iron", () => new r.MeshStandardMaterial({ color: 3093047, metalness: 0.7, roughness: 0.45 })), s = new r.Mesh(new g(0.16, 0.26, 0.04), a);
  s.position.set(0, 0.95, 0);
  const i = new r.Mesh(new I(0.018, 0.018, 0.2, 6), a);
  i.rotation.x = Math.PI / 2, i.position.set(0, 0.92, 0.1);
  const c = new r.Mesh(new I(0.09, 0.05, 0.08, 10), a);
  if (c.position.set(0, 0.97, 0.2), o.add(s, i, c), e) {
    const w = new r.Mesh(
      new C(0.06, 0.2, 8),
      new r.MeshBasicMaterial({ color: 16757575, transparent: !0, opacity: 0.92, depthWrite: !1 })
    );
    w.position.set(0, 1.1, 0.2), w.userData.flicker = 1;
    const h = new r.Mesh(new p(0.045, 8, 6), new r.MeshBasicMaterial({ color: 16773560 }));
    h.position.set(0, 1.04, 0.2), o.add(w, h);
  } else {
    const w = k("sconce_char", () => new r.MeshStandardMaterial({ color: 1841431, roughness: 1 }));
    for (let h = 0; h < 3; h++) {
      const f = new r.Mesh(new I(0.014, 0.014, 0.12, 5), w);
      f.position.set(-0.03 + h * 0.03, 1.02, 0.2), f.rotation.z = (h - 1) * 0.5, o.add(f);
    }
  }
  o.rotation.y = Math.atan2(t, n), o.position.set(t * 0.5, 0, n * 0.5);
  const l = new r.Group();
  return l.add(o), r0(l);
}
function Ms(e, t, n, o) {
  const a = new r.Group(), s = e.form === "relief", i = s ? k("relief_limestone", () => new r.MeshStandardMaterial({ color: 13678735, roughness: 0.9 })) : k("plaque_bronze", () => new r.MeshStandardMaterial({ color: 12093772, roughness: 0.55, metalness: 0.35 })), c = k("inscription_patina", () => new r.MeshStandardMaterial({ color: 2573377, roughness: 0.85 })), l = t ? k("inscription_faded", () => new r.MeshStandardMaterial({ color: 14001510, emissive: 5125404 })) : k("inscription_gold", () => new r.MeshBasicMaterial({ color: 16768905 }));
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
      a.add(d(new P(0.215, 0.023), l, [0, 0.65, 0.11])), a.add(d(new p(0.082, 12, 8), l, [0, 0.61, 0.11], void 0, [1, 1, 0.3])), a.add(d(new C(0.081, 0.166, 10), l, [0, 0.707, 0.11], void 0, [1, 1, 0.3]));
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
  return w(-0.21, 0.36, 0.21, 0.36, 0.023), w(-0.13, 0.31, 0.13, 0.31, 0.018), T0(a), a.rotation.y = Math.atan2(n, o), a.position.set(n * 0.5, 0, o * 0.5), r0(new r.Group().add(a));
}
function ps(e, t, n, o) {
  const a = new r.Group(), s = k("way_stone", () => new r.MeshStandardMaterial({ color: 7037529, roughness: 0.92 })), i = k("way_dark", () => new r.MeshStandardMaterial({ color: 854794, roughness: 1 }));
  a.add(d(new g(0.62, 0.9, 0.06), s, [0, 0.62, 0.02])), a.add(d(new g(0.44, 0.62, 0.02), i, [0, 0.6, 0.055])), a.add(d(new I(0.22, 0.22, 0.06, 18, 1, !1, 0, Math.PI), s, [0, 0.92, 0.02], [Math.PI / 2, 0, Math.PI / 2]));
  const c = (w, h = 0.85) => new r.MeshBasicMaterial({ color: w, transparent: !0, opacity: t ? h * 0.2 : h, depthWrite: !1 });
  switch (e) {
    case "oil_seep": {
      const w = k("way_oil", () => new r.MeshStandardMaterial({ color: 1182725, roughness: 0.08, metalness: 0.3 }));
      a.add(d(new g(0.05, 0.5, 0.02), w, [0.04, 0.55, 0.07])), a.add(d(new I(0.22, 0.24, 0.015, 18), w, [0.04, 0.012, 0.22], void 0, [1, 1, t ? 0.4 : 1]));
      break;
    }
    case "whisper_crack": {
      a.add(d(new g(0.025, 0.56, 0.02), c(9684477), [0, 0.62, 0.07], [0, 0, 0.18])), a.add(d(new g(0.02, 0.22, 0.02), c(9684477, 0.6), [0.07, 0.42, 0.07], [0, 0, -0.5]));
      break;
    }
    case "blood_niche": {
      const w = k("way_iron", () => new r.MeshStandardMaterial({ color: 3877414, metalness: 0.6, roughness: 0.5 }));
      a.add(d(new I(0.13, 0.08, 0.07, 14), s, [0, 0.42, 0.14])), a.add(d(new I(0.11, 0.11, 0.01, 14), c(8330525, 0.95), [0, 0.455, 0.14])), a.add(d(new g(0.04, 0.34, 0.012), w, [0, 0.74, 0.08], [0, 0, 0.12]));
      break;
    }
    case "hungry_mouth": {
      a.add(d(new p(0.2, 14, 10), s, [0, 0.66, 0.06], void 0, [1, 1.15, 0.45])), a.add(d(new p(0.035, 8, 6), i, [-0.07, 0.74, 0.14]), d(new p(0.035, 8, 6), i, [0.07, 0.74, 0.14])), a.add(d(new p(0.09, 12, 8), i, [0, 0.56, 0.12], void 0, [1.1, 0.75, 0.5])), t || a.add(d(new p(0.03, 8, 6), c(16498468, 0.7), [0, 0.56, 0.15]));
      break;
    }
    case "drowned_offering": {
      if (a.add(d(new g(0.4, 0.2, 0.12), s, [0, 0.26, 0.11])), a.add(d(new g(0.34, 0.02, 0.1), c(947344, 0.7), [0, 0.365, 0.11])), !t) {
        const w = k("way_gold", () => new r.MeshStandardMaterial({ color: 13936428, metalness: 0.9, roughness: 0.3 }));
        for (let h = 0; h < 4; h++) a.add(d(new I(0.03, 0.03, 8e-3, 10), w, [-0.1 + h * 0.065, 0.352, 0.1 + h % 2 * 0.02], [0.3 * h, 0, 0.2]));
      }
      break;
    }
  }
  a.rotation.y = Math.atan2(n, o), a.position.set(n * 0.5, 0, o * 0.5);
  const l = new r.Group();
  return l.add(a), r0(l);
}
function ms(e) {
  return hn(`barrel:${e}`, () => Uo(e));
}
function Uo(e) {
  const t = new r.Group();
  t.add(se(0.82));
  const n = k(`barrel_wood_a_${e}`, () => new r.MeshStandardMaterial({
    color: e === "explosive" ? 8140313 : 6372898,
    roughness: 0.86
  })), o = k(`barrel_wood_b_${e}`, () => new r.MeshStandardMaterial({
    color: e === "explosive" ? 6629906 : 5124121,
    roughness: 0.9
  })), a = k("barrel_iron", () => new r.MeshStandardMaterial({
    color: 3883602,
    metalness: 0.72,
    roughness: 0.42
  })), s = k(`barrel_band_${e}`, () => new r.MeshStandardMaterial({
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
  const w = new r.Mesh(new P(0.222, 0.022, 6, 16), n);
  w.rotation.x = Math.PI / 2, w.position.y = 0.51, t.add(w);
  for (const [f, u] of [[0.11, 0.238], [0.41, 0.242]]) {
    const M = new r.Mesh(new P(u, 0.02, 6, 16), a);
    M.rotation.x = Math.PI / 2, M.position.y = f, t.add(M);
  }
  const h = new r.Mesh(new I(0.244, 0.244, 0.065, 14, 1, !0), s);
  return h.position.y = 0.26, t.add(h), r0(t);
}
function mn(e) {
  const t = new r.Group(), n = k("sluice_brass", () => new r.MeshStandardMaterial({ color: 16760670, metalness: 0.48, roughness: 0.38, emissive: 7025162, emissiveIntensity: 0.45 })), o = k(e ? "sluice_spent" : "sluice_lit", () => new r.MeshStandardMaterial({ color: e ? 4286050 : 8388595, emissive: e ? 1059367 : 1231056, emissiveIntensity: 0.95 }));
  t.add(d(new P(0.28, 0.042, 8, 24), n));
  for (let a = 0; a < 3; a++) t.add(d(new g(0.55, 0.046, 0.045), n, [0, 0, 0], [0, 0, a * Math.PI / 3]));
  return t.add(d(new I(0.095, 0.095, 0.12, 6), o, [0, 0, 0], [Math.PI / 2, 0, 0])), t.add(d(new P(0.28, 0.016, 6, 24), o, [0, 0, 0.04])), T0(t), t;
}
function gs(e) {
  const t = new r.Group(), n = k("sluice_iron", () => new r.MeshStandardMaterial({ color: 4546922, metalness: 0.6, roughness: 0.48 }));
  t.add(d(new I(0.24, 0.31, 0.12, 8), n, [0, 0.06, 0])), t.add(d(new I(0.1, 0.14, 0.22, 10), n, [0, 0.2, 0]));
  const o = mn(e);
  return o.position.y = e ? 0.32 : 0.46, o.rotation.set(-Math.PI / 2, 0, e ? Math.PI / 6 : 0), t.add(d(new I(0.05, 0.05, o.position.y - 0.26, 8), n, [0, (o.position.y + 0.26) / 2, 0])), t.add(o), T0(t), r0(t);
}
function ys(e) {
  const t = new r.Group(), n = k("prop_stone_dark_smooth", () => new r.MeshStandardMaterial({ color: 4674921, roughness: 0.85 })), o = k("barrel_iron_light", () => new r.MeshStandardMaterial({ color: 6583435, metalness: 0.72, roughness: 0.38 })), a = new r.Mesh(new g(0.4, 0.1, 0.34), n);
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
function vs() {
  const e = new r.Group(), t = k("plate_frame", () => new r.MeshStandardMaterial({ color: 4146772, roughness: 0.85 })), n = k(
    "plate_brass",
    () => new r.MeshStandardMaterial({ color: 13934615, emissive: 8736014, emissiveIntensity: 0.24, roughness: 0.45, metalness: 0.58 })
  ), o = k("barrel_iron_light", () => new r.MeshStandardMaterial({ color: 6583435, metalness: 0.72, roughness: 0.38 })), a = k(
    "plate_rune",
    () => new r.MeshStandardMaterial({ color: 16639626, emissive: 16096779, emissiveIntensity: 0.7, roughness: 0.3 })
  ), s = new r.Mesh(new g(0.78, 0.04, 0.78), t);
  s.position.y = 0.02, s.receiveShadow = !0, e.add(s);
  for (const c of [-1, 1])
    for (const l of [-1, 1]) {
      const w = new r.Mesh(new g(0.29, 0.05, 0.29), n);
      w.position.set(c * 0.158, 0.045, l * 0.158), w.receiveShadow = !0;
      const h = new r.Mesh(new p(0.022, 8, 6), o);
      h.position.set(c * 0.34, 0.042, l * 0.34), e.add(w, h);
    }
  const i = new r.Mesh(new I(0.07, 0.08, 0.03, 16), a);
  return i.position.y = 0.07, e.add(i), T0(e), e;
}
function Is() {
  const e = new r.Group(), t = k("prop_push_stone", () => new r.MeshStandardMaterial({ color: 6583435, roughness: 0.82, metalness: 0.15 })), n = k("prop_push_trim", () => new r.MeshStandardMaterial({ color: 4674921, roughness: 0.88 })), o = k("barrel_iron_light", () => new r.MeshStandardMaterial({ color: 6583435, metalness: 0.72, roughness: 0.38 })), a = k("prop_push_scuff", () => new r.MeshBasicMaterial({ color: 0, transparent: !0, opacity: 0.28, depthWrite: !1 })), s = k(
    "prop_push_rune",
    () => new r.MeshStandardMaterial({ color: 3718648, emissive: 165063, emissiveIntensity: 0.6, roughness: 0.2 })
  ), i = new r.Mesh(new g(0.74, 0.6, 0.74), t);
  i.position.y = 0.38, i.castShadow = !0, i.receiveShadow = !0;
  const c = new r.Mesh(new g(0.78, 0.08, 0.78), n);
  c.position.y = 0.7, c.castShadow = !0;
  const l = new r.Mesh(new g(0.78, 0.08, 0.78), n);
  l.position.y = 0.04, e.add(i, c, l);
  const w = new r.Mesh(new g(0.76, 0.05, 0.76), n);
  w.position.y = 0.4, e.add(w);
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
  const h = new r.Mesh(new r.OctahedronGeometry(0.14, 0), s);
  return h.scale.set(1.2, 0.35, 1.2), h.position.y = 0.75, e.add(h), T0(e), r0(e);
}
function Ps() {
  const e = new r.Group(), t = k("bridge_plank", () => new r.MeshStandardMaterial({ color: 9062940, roughness: 0.9 })), n = k("bridge_beam", () => new r.MeshStandardMaterial({ color: 4860434, roughness: 0.92 })), o = k("bridge_rope", () => new r.MeshStandardMaterial({ color: 11570519, roughness: 0.95 }));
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
  return T0(e), e;
}
function _s(e = !1) {
  const t = new r.Group(), n = new r.MeshStandardMaterial({ color: 9741240, metalness: 0.8, roughness: 0.3 });
  for (let a = -2; a <= 2; a++) {
    const s = new r.Mesh(new I(0.035, 0.035, 1.15, 6), n);
    s.position.set(a * 0.18, 0.58, 0), t.add(s);
  }
  const o = new r.Mesh(new g(0.92, 0.1, 0.08), n);
  if (o.position.set(0, 0.6, 0), t.add(o), e) {
    const a = mn(!1);
    a.position.y = 0.64, t.add(a);
  }
  return T0(t), r0(t);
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
  const w = new r.Mesh(new r.OctahedronGeometry(0.075, 0), n);
  w.position.set(0, 0.58, 0), e.add(w);
  const h = new r.Mesh(new g(0.76, 0.018, 0.02), n);
  return h.position.set(0, 0.58, 0), e.add(h), e;
}
export {
  Qo as $,
  ga as A,
  g as B,
  ya as C,
  Ia as D,
  no as E,
  Ra as F,
  Ht as G,
  ka as H,
  Aa as I,
  Ca as J,
  La as K,
  za as L,
  vt as M,
  Ta as N,
  bo as O,
  Ea as P,
  xa as Q,
  Ba as R,
  I as S,
  Wa as T,
  va as U,
  tn as V,
  ba as W,
  Sa as X,
  Zo as Y,
  Ko as Z,
  Jo as _,
  pa as a,
  Xo as a0,
  ta as a1,
  ea as a2,
  Ha as a3,
  oa as a4,
  Pe as a5,
  Fa as a6,
  aa as a7,
  Pa as a8,
  ko as a9,
  Ja as aA,
  Ka as aB,
  Qa as aC,
  as as aD,
  ia as aE,
  us as aF,
  qa as aG,
  fs as aH,
  Ms as aI,
  ps as aJ,
  ja as aK,
  Do as aL,
  _a as aM,
  Ga as aN,
  Oa as aO,
  Ua as aP,
  Va as aQ,
  $a as aR,
  Vo as aS,
  ca as aT,
  fa as aU,
  ra as aV,
  sa as aW,
  la as aX,
  lo as aa,
  na as ab,
  da as ac,
  wo as ad,
  ws as ae,
  uo as af,
  ns as ag,
  os as ah,
  ts as ai,
  ss as aj,
  rs as ak,
  is as al,
  cs as am,
  ds as an,
  hs as ao,
  gs as ap,
  ys as aq,
  vs as ar,
  Is as as,
  xs as at,
  _s as au,
  Ps as av,
  Na as aw,
  Ya as ax,
  Xa as ay,
  Za as az,
  a0 as b,
  ms as c,
  ls as d,
  p as e,
  r0 as f,
  T0 as g,
  hn as h,
  P as i,
  T as j,
  Re as k,
  V as l,
  Xt as m,
  _e as n,
  se as o,
  d as p,
  C as q,
  Ie as r,
  k as s,
  es as t,
  ha as u,
  Ma as v,
  ua as w,
  Da as x,
  wa as y,
  ma as z
};
