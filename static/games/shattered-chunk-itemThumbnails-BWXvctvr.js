import * as a from "./shattered-three.js";
import { a7 as A } from "./shattered-chunk-models-ND9sYU40.js";
import { e8 as I } from "./shattered-chunk-gameNightEntry-CaDNYHZI.js";
const L = 256, y = /* @__PURE__ */ new Map();
let i = null, b = !1;
function R(e = 128) {
  if (I() || b || typeof document > "u") return null;
  if (!i)
    try {
      const n = document.createElement("canvas");
      n.width = e, n.height = e, i = new a.WebGLRenderer({
        canvas: n,
        alpha: !0,
        antialias: !0,
        preserveDrawingBuffer: !0
      }), n.addEventListener("webglcontextlost", () => {
        console.error("[torchworn] inventory thumbnail WebGL context lost; using fallback icons"), b = !0, i?.dispose(), i = null;
      }), i.setPixelRatio(1), i.setSize(e, e, !1), i.toneMapping = a.ACESFilmicToneMapping, i.toneMappingExposure = 1.28, i.setClearColor(0, 0);
    } catch {
      return b = !0, null;
    }
  return i;
}
function S(e) {
  e.traverse((n) => {
    const r = n;
    r.geometry && !r.geometry.userData?.shared && r.geometry.dispose();
    const t = r.material;
    Array.isArray(t) ? t.forEach((o) => !o.userData?.shared && o.dispose()) : t && !t.userData?.shared && t.dispose();
  });
}
function z() {
  const e = new a.Scene(), n = new a.HemisphereLight(16183007, 3879723, 1.55), r = new a.DirectionalLight(16773590, 1.85);
  r.position.set(2.4, 3.6, 2.8);
  const t = new a.DirectionalLight(9684477, 0.85);
  t.position.set(-2.5, 2, -2.2), e.add(n, r, t);
  const o = new a.PerspectiveCamera(32, 1, 0.1, 20);
  return o.position.set(0.95, 0.92, 1.15), o.lookAt(0, 0.18, 0), { scene: e, camera: o };
}
function F(e, n, r) {
  if (!e.has(n) && e.size >= L) {
    const t = e.keys().next().value;
    t !== void 0 && e.delete(t);
  }
  e.set(n, r);
}
function v(e, n) {
  const r = n || e.color || "#cbd5e1", t = !e.identified && (e.category === "potion" || e.category === "scroll" || e.category === "ring" || e.category === "wand"), o = t ? `mystery:${e.category}:${r}` : `known:${e.templateId}:${e.category}:${r}`;
  return { col: r, isMystery: t, key: o };
}
function H(e, n) {
  return y.get(v(e, n).key) ?? null;
}
function $(e, n) {
  const { col: r, isMystery: t, key: o } = v(e, n), l = y.get(o);
  if (l) return l;
  const c = R(128);
  if (!c) return null;
  let s;
  try {
    const { scene: f, camera: E } = z(), k = t ? {
      ...e,
      templateId: `unidentified_${e.category}`,
      identified: !1
    } : e;
    s = A(k, r);
    const M = [];
    s.traverse((u) => {
      (u.name === "aura" || u.userData?.isAura) && M.push(u);
    }), M.forEach((u) => {
      u.parent?.remove(u), S(u);
    });
    const x = new a.Box3().setFromObject(s), h = new a.Vector3(), p = new a.Vector3();
    x.getSize(h), x.getCenter(p);
    const g = 0.62 / Math.max(h.x, h.y, h.z, 0.25);
    s.scale.multiplyScalar(g), s.position.set(-p.x * g, -p.y * g + 0.18, -p.z * g), s.rotation.y = Math.PI * 0.18, f.add(s), c.setSize(128, 128, !1), c.render(f, E);
    const T = c.domElement.toDataURL("image/png");
    return F(y, o, T), T;
  } catch (f) {
    return console.error("[torchworn] item thumbnail render failed", f), null;
  } finally {
    s && S(s);
  }
}
const d = /* @__PURE__ */ new Map(), m = [];
let w = !1;
function D() {
  w || m.length === 0 || (w = !0, typeof requestAnimationFrame == "function" ? requestAnimationFrame(() => C()) : setTimeout(() => C(), 0));
}
function C() {
  w = !1;
  const e = typeof performance < "u" ? performance.now() : Date.now();
  let n = 0;
  for (; m.length > 0 && (n === 0 || n < 2 && (typeof performance < "u" ? performance.now() : Date.now()) - e < 3); ) {
    const r = m.shift(), t = d.get(r);
    if (!t || (d.delete(r), t.listeners.size === 0)) continue;
    n++;
    const o = $(t.item, t.col);
    for (const l of [...t.listeners])
      try {
        l(o);
      } catch {
      }
  }
  m.length > 0 && D();
}
function U(e, n, r) {
  const { col: t, key: o } = v(e, n), l = y.get(o);
  if (l !== void 0) {
    let s = !0;
    return Promise.resolve(l).then((f) => {
      s && r(f);
    }), () => {
      s = !1;
    };
  }
  let c = d.get(o);
  return c || (c = { item: e, col: t, listeners: /* @__PURE__ */ new Set() }, d.set(o, c), m.push(o)), c.listeners.add(r), D(), () => {
    const s = d.get(o);
    s && (s.listeners.delete(r), s.listeners.size === 0 && d.delete(o));
  };
}
export {
  H as getCachedItemThumbnail,
  $ as getItemThumbnailUrl,
  U as requestItemThumbnail
};
