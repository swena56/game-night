import * as u from "./shattered-three.js";
import { w as L, t as P, a8 as R } from "./shattered-chunk-models-BstqPkAv.js";
import { ed as z } from "./shattered-chunk-gameNightEntry-ymntmiGq.js";
const U = 256, v = /* @__PURE__ */ new Map(), I = /* @__PURE__ */ new Map();
let l = null, M = !1;
function D(e = 128) {
  if (z() || M || typeof document > "u") return null;
  if (!l)
    try {
      const t = document.createElement("canvas");
      t.width = e, t.height = e, l = new u.WebGLRenderer({
        canvas: t,
        alpha: !0,
        antialias: !0,
        preserveDrawingBuffer: !0
      }), t.addEventListener("webglcontextlost", () => {
        console.error("[torchworn] inventory thumbnail WebGL context lost; using fallback icons"), M = !0, l?.dispose(), l = null;
      }), l.setPixelRatio(1), l.setSize(e, e, !1), l.toneMapping = u.ACESFilmicToneMapping, l.toneMappingExposure = 1.28, l.setClearColor(0, 0);
    } catch {
      return M = !0, null;
    }
  return l;
}
function T(e) {
  e.traverse((t) => {
    const r = t;
    r.geometry && !r.geometry.userData?.shared && r.geometry.dispose();
    const n = r.material;
    Array.isArray(n) ? n.forEach((o) => !o.userData?.shared && o.dispose()) : n && !n.userData?.shared && n.dispose();
  });
}
function A() {
  const e = new u.Scene(), t = new u.HemisphereLight(16183007, 3879723, 1.55), r = new u.DirectionalLight(16773590, 1.85);
  r.position.set(2.4, 3.6, 2.8);
  const n = new u.DirectionalLight(9684477, 0.85);
  n.position.set(-2.5, 2, -2.2), e.add(t, r, n);
  const o = new u.PerspectiveCamera(32, 1, 0.1, 20);
  return o.position.set(0.95, 0.92, 1.15), o.lookAt(0, 0.18, 0), { scene: e, camera: o };
}
function q(e, t, r) {
  if (!e.has(t) && e.size >= U) {
    const n = e.keys().next().value;
    n !== void 0 && e.delete(n);
  }
  e.set(t, r);
}
function x(e, t) {
  const r = t || e.color || "#cbd5e1", n = !e.identified && (e.category === "potion" || e.category === "scroll" || e.category === "ring" || e.category === "wand"), o = n ? `mystery:${e.category}:${r}` : `known:${e.templateId}:${e.category}:${r}`;
  return { col: r, isMystery: n, key: o };
}
function j(e, t) {
  return v.get(x(e, t).key) ?? null;
}
function F(e, t) {
  const { col: r, isMystery: n, key: o } = x(e, t), c = v.get(o);
  if (c) return c;
  const a = D(128);
  if (!a) return null;
  let s;
  try {
    const { scene: i, camera: h } = A(), p = n ? {
      ...e,
      templateId: `unidentified_${e.category}`,
      identified: !1
    } : e;
    s = R(p, r);
    const g = [];
    s.traverse((d) => {
      (d.name === "aura" || d.userData?.isAura) && g.push(d);
    }), g.forEach((d) => {
      d.parent?.remove(d), T(d);
    });
    const S = new u.Box3().setFromObject(s), y = new u.Vector3(), w = new u.Vector3();
    S.getSize(y), S.getCenter(w);
    const b = 0.62 / Math.max(y.x, y.y, y.z, 0.25);
    s.scale.multiplyScalar(b), s.position.set(-w.x * b, -w.y * b + 0.18, -w.z * b), s.rotation.y = Math.PI * 0.18, i.add(s), a.setSize(128, 128, !1), a.render(i, h);
    const E = a.domElement.toDataURL("image/png");
    return q(v, o, E), E;
  } catch (i) {
    return console.error("[torchworn] item thumbnail render failed", i), null;
  } finally {
    s && T(s);
  }
}
const f = /* @__PURE__ */ new Map(), m = [];
let C = !1;
function $() {
  C || m.length === 0 || (C = !0, typeof requestAnimationFrame == "function" ? requestAnimationFrame(() => k()) : setTimeout(() => k(), 0));
}
function k() {
  C = !1;
  const e = typeof performance < "u" ? performance.now() : Date.now();
  let t = 0;
  for (; m.length > 0 && (t === 0 || t < 2 && (typeof performance < "u" ? performance.now() : Date.now()) - e < 3); ) {
    const r = m.shift(), n = f.get(r);
    if (!n || (f.delete(r), n.listeners.size === 0)) continue;
    t++;
    const o = F(n.item, n.col);
    for (const c of [...n.listeners])
      try {
        c(o);
      } catch {
      }
  }
  m.length > 0 && $();
}
function _(e, t, r) {
  const { col: n, key: o } = x(e, t), c = v.get(o);
  if (c !== void 0) {
    let s = !0;
    return Promise.resolve(c).then((i) => {
      s && r(i);
    }), () => {
      s = !1;
    };
  }
  let a = f.get(o);
  return a || (a = { item: e, col: n, listeners: /* @__PURE__ */ new Set() }, f.set(o, a), m.push(o)), a.listeners.add(r), $(), () => {
    const s = f.get(o);
    s && (s.listeners.delete(r), s.listeners.size === 0 && f.delete(o));
  };
}
function Q() {
  return m.length;
}
function V(e) {
  const t = e.equipment, r = t.weapon?.templateId || "none", n = t.armor?.templateId || "none", o = `hero:${e.heroClass}:${r}:${n}:${L(t)}`, c = I.get(o);
  if (c) return c;
  const a = D(192);
  if (!a) return null;
  let s;
  try {
    const { scene: i, camera: h } = A(), p = P(e.heroClass, t);
    s = p.root, p.root.rotation.y = Math.PI * 0.14, i.add(p.root), h.position.set(0.85, 1.05, 1.85), h.lookAt(0, 0.52, 0), a.setSize(192, 192, !1), a.render(i, h);
    const g = a.domElement.toDataURL("image/png");
    return I.set(o, g), g;
  } catch (i) {
    return console.error("[torchworn] equipment preview render failed", i), null;
  } finally {
    s && T(s);
  }
}
export {
  j as getCachedItemThumbnail,
  V as getHeroPreviewUrl,
  F as getItemThumbnailUrl,
  Q as pendingItemThumbnailCount,
  _ as requestItemThumbnail
};
