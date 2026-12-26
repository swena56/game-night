import * as a from "./shattered-three.js";
import { a7 as E } from "./shattered-chunk-models-DvhXaE1R.js";
import { dV as M } from "./shattered-chunk-gameNightEntry-hoDwnuXF.js";
const b = /* @__PURE__ */ new Map();
let o = null, f = !1;
function S(e = 128) {
  if (M() || f || typeof document > "u") return null;
  if (!o)
    try {
      const n = document.createElement("canvas");
      n.width = e, n.height = e, o = new a.WebGLRenderer({
        canvas: n,
        alpha: !0,
        antialias: !0,
        preserveDrawingBuffer: !0
      }), n.addEventListener("webglcontextlost", () => {
        console.error("[torchworn] inventory thumbnail WebGL context lost; using fallback icons"), f = !0, o?.dispose(), o = null;
      }), o.setPixelRatio(1), o.setSize(e, e, !1), o.toneMapping = a.ACESFilmicToneMapping, o.toneMappingExposure = 1.28, o.setClearColor(0, 0);
    } catch {
      return f = !0, null;
    }
  return o;
}
function x(e) {
  e.traverse((n) => {
    const t = n;
    t.geometry && !t.geometry.userData?.shared && t.geometry.dispose();
    const r = t.material;
    Array.isArray(r) ? r.forEach((s) => !s.userData?.shared && s.dispose()) : r && !r.userData?.shared && r.dispose();
  });
}
function L() {
  const e = new a.Scene(), n = new a.HemisphereLight(16183007, 3879723, 1.55), t = new a.DirectionalLight(16773590, 1.85);
  t.position.set(2.4, 3.6, 2.8);
  const r = new a.DirectionalLight(9684477, 0.85);
  r.position.set(-2.5, 2, -2.2), e.add(n, t, r);
  const s = new a.PerspectiveCamera(32, 1, 0.1, 20);
  return s.position.set(0.95, 0.92, 1.15), s.lookAt(0, 0.18, 0), { scene: e, camera: s };
}
function $(e, n) {
  const t = n || e.color || "#cbd5e1", r = !e.identified && (e.category === "potion" || e.category === "scroll" || e.category === "ring" || e.category === "wand"), s = r ? `mystery:${e.category}:${t}` : `known:${e.templateId}:${e.category}:${t}`, g = b.get(s);
  if (g) return g;
  const l = S(128);
  if (!l) return null;
  let i;
  try {
    const { scene: u, camera: v } = L(), D = r ? {
      ...e,
      templateId: `unidentified_${e.category}`,
      identified: !1
    } : e;
    i = E(D, t);
    const h = [];
    i.traverse((c) => {
      (c.name === "aura" || c.userData?.isAura) && h.push(c);
    }), h.forEach((c) => {
      c.parent?.remove(c), x(c);
    });
    const y = new a.Box3().setFromObject(i), d = new a.Vector3(), m = new a.Vector3();
    y.getSize(d), y.getCenter(m);
    const p = 0.62 / Math.max(d.x, d.y, d.z, 0.25);
    i.scale.multiplyScalar(p), i.position.set(-m.x * p, -m.y * p + 0.18, -m.z * p), i.rotation.y = Math.PI * 0.18, u.add(i), l.setSize(128, 128, !1), l.render(u, v);
    const w = l.domElement.toDataURL("image/png");
    return b.set(s, w), w;
  } catch (u) {
    return console.error("[torchworn] item thumbnail render failed", u), null;
  } finally {
    i && x(i);
  }
}
export {
  $ as getItemThumbnailUrl
};
