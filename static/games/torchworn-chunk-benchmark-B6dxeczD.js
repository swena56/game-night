function l(o) {
  const r = o.filter((s) => Number.isFinite(s) && s > 0 && s < 1e3).sort((s, p) => s - p);
  if (r.length === 0) return { frames: 0, avgMs: 0, p95Ms: 0, p99Ms: 0, fps: 0, over33: 0, over50: 0, meets: "below" };
  const a = (s) => r[Math.min(r.length - 1, Math.floor(r.length * s))], e = r.reduce((s, p) => s + p, 0) / r.length, t = a(0.95), n = (s) => Math.round(s * 10) / 10, i = e <= 17.5 && t <= 20 ? "60" : e <= 34 && t <= 40 ? "30" : "below";
  return {
    frames: r.length,
    avgMs: n(e),
    p95Ms: n(t),
    p99Ms: n(a(0.99)),
    fps: n(1e3 / e),
    over33: r.filter((s) => s > 33.4).length,
    over50: r.filter((s) => s > 50).length,
    meets: i
  };
}
function m(o, r) {
  const a = [
    `Torchworn benchmark ${(/* @__PURE__ */ new Date()).toISOString().slice(0, 16).replace("T", " ")}`,
    `GPU: ${o.gpu}`,
    `Device: ${o.userAgent}`,
    `Viewport ${o.viewport} @ DPR ${o.dpr}`
  ];
  for (const e of r) {
    const t = e.frames, n = t.meets === "60" ? "meets 60 FPS" : t.meets === "30" ? "meets 30 FPS fallback" : "BELOW 30 FPS";
    a.push(
      `${e.quality.toUpperCase()} (${e.seconds}s, ${e.resolution}): ${t.fps} fps, avg ${t.avgMs} ms, p95 ${t.p95Ms} ms, p99 ${t.p99Ms} ms, >33ms ${t.over33}, >50ms ${t.over50} — ${n}`,
      `  CPU ${e.cpuMs} ms · GPU ${e.gpuMs === null ? "n/a" : `${e.gpuMs.toFixed(1)} ms`} · ${e.calls} draws · ${(e.triangles / 1e3).toFixed(0)}k tris · ≈${e.memoryMiB.toFixed(1)} MiB · ${e.peakParticles} peak particles`
    );
  }
  return a.join(`
`);
}
export {
  m as f,
  l as s
};
