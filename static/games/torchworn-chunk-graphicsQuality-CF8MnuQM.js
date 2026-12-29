const h = {
  low: { pixelRatio: 1, shadowSize: 0, torches: 2, postProcessing: !1 },
  medium: { pixelRatio: 1.5, shadowSize: 1024, torches: 4, postProcessing: !1 },
  high: { pixelRatio: 2, shadowSize: 1024, torches: 6, postProcessing: !0 },
  ultra: { pixelRatio: 2, shadowSize: 2048, torches: 8, postProcessing: !0 }
}, r = 1.5;
function m(i) {
  if (!i || typeof i != "object") return {};
  const e = i, t = {};
  return (e.resolutionScale === 0.5 || e.resolutionScale === 0.75 || e.resolutionScale === 1) && (t.resolutionScale = e.resolutionScale), (e.pixelRatio === 1 || e.pixelRatio === 1.5 || e.pixelRatio === 2) && (t.pixelRatio = e.pixelRatio), (e.shadowSize === 0 || e.shadowSize === 512 || e.shadowSize === 1024 || e.shadowSize === 2048) && (t.shadowSize = e.shadowSize), (e.particleQuality === "low" || e.particleQuality === "medium" || e.particleQuality === "high" || e.particleQuality === "ultra") && (t.particleQuality = e.particleQuality), (e.textureDetail === "shared" || e.textureDetail === "detailed") && (t.textureDetail = e.textureDetail), (e.torchBudget === 0 || e.torchBudget === 2 || e.torchBudget === 4 || e.torchBudget === 6 || e.torchBudget === 8) && (t.torchBudget = e.torchBudget), typeof e.postProcessing == "boolean" && (t.postProcessing = e.postProcessing), (e.postSamples === 0 || e.postSamples === 2 || e.postSamples === 4) && (t.postSamples = e.postSamples), typeof e.atmosphere == "boolean" && (t.atmosphere = e.atmosphere), typeof e.ambientOcclusion == "boolean" && (t.ambientOcclusion = e.ambientOcclusion), typeof e.reflections == "boolean" && (t.reflections = e.reflections), (e.modelDetail === "full" || e.modelDetail === "adaptive") && (t.modelDetail = e.modelDetail), t;
}
function d(i, e, t) {
  const o = m(e), s = h[i], a = t.mobile && !!(t.sharp || (o.pixelRatio ?? 1) > 1), p = t.software ? 1 : t.mobile ? a ? r : 1 : 2, c = o.pixelRatio ?? (a ? r : s.pixelRatio), n = Math.min(Math.max(0.1, t.pixelRatio || 1), c, p) * (o.resolutionScale ?? 1), l = !t.software && (o.postProcessing ?? s.postProcessing), u = o.postSamples ?? (i === "low" ? 0 : 4);
  return {
    pixelRatio: n,
    shadowSize: t.software ? 0 : o.shadowSize ?? s.shadowSize,
    particleQuality: o.particleQuality ?? i,
    textureDetail: o.textureDetail ?? (i === "low" ? "shared" : "detailed"),
    torchBudget: o.torchBudget ?? s.torches,
    postProcessing: l,
    // The default framebuffer's antialiasing is fixed when WebGL is created; this controls the composer target.
    postSamples: l && !t.mobile ? Math.min(u, t.maxSamples) : 0,
    atmosphere: o.atmosphere ?? !0,
    ambientOcclusion: o.ambientOcclusion ?? !0,
    // Off by default on phones: the environment needs PMREM half-float render passes and extra shader variants,
    // the newest GPU work in the renderer, and Android reports of WebGL context loss followed it (2026-12-19).
    reflections: o.reflections ?? (i !== "low" && !t.mobile),
    modelDetail: o.modelDetail ?? (i === "ultra" ? "full" : "adaptive")
  };
}
export {
  d as r,
  m as s
};
