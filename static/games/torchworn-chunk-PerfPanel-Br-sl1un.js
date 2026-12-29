<<<<<<<< HEAD:static/games/torchworn-chunk-PerfPanel-Br-sl1un.js
import { r as l, j as t } from "./torchworn-chunk-react-XGxoARbO.js";
import { dA as S, cI as A } from "./torchworn-chunk-gameNightEntry-C2z0W-8K.js";
import { f as F } from "./torchworn-chunk-benchmark-B6dxeczD.js";
========
import { r as l, j as t } from "./shattered-chunk-react-XGxoARbO.js";
import { dA as S, cI as A } from "./shattered-chunk-gameNightEntry-DPpmR1q2.js";
import { f as F } from "./shattered-chunk-benchmark-B6dxeczD.js";
>>>>>>>> origin/torchworn-1.11.1-proof:static/games/shattered-chunk-PerfPanel-CzPabSNZ.js
function y(e, i) {
  if (i === "solo") return "torchworn server — solo run (the dungeon runs in this browser)";
  if (!e) return "torchworn server …";
  const o = e.commandMs, a = o && o.n ? `cmd ${o.p50}/${o.p95}/${o.max} ms` : "cmd — (no actions yet)", n = e.packetBytesAvg ? ` · ${(e.packetBytesAvg / 1024).toFixed(1)} kB/state` : "";
  return `torchworn server ${e.playing ?? 0} playing/${e.rooms ?? 0} rooms · ${a} · tick ${e.tickMs?.p95 ?? "—"} ms${n}`;
}
function R(e) {
  return `torchworn ${e.fps} fps · ${e.cpuMs} ms cpu · ${e.calls} calls · ${(e.triangles / 1e3).toFixed(1)}k tris · ${e.geometries} geo/${e.textures} tex · ${e.quality}`;
}
function $() {
  const e = globalThis.Probe;
  return e && typeof e.line == "function" && e.on ? e : null;
}
function v(e) {
  return `${(e / (1024 * 1024)).toFixed(e < 10 * 1024 * 1024 ? 1 : 0)} MiB`;
}
function q({
  show: e,
  getStats: i,
  getRenderer: o,
  online: a,
  getServer: n,
  getRun: s,
  getRepro: d,
  soak: f
}) {
  const [r, B] = l.useState(null), [C, M] = l.useState(null), w = l.useRef(i), j = l.useRef(n);
  w.current = i, j.current = n, l.useEffect(() => {
    let p = 0, h = null;
    const m = window.setInterval(() => {
      const c = $();
      if (!e && !c) return;
      const g = w.current();
      e && B(g), a && p++ % 4 === 0 && j.current().then((b) => {
        h = b, e && M(b);
      }), c && (c.line("torchworn", g ? R(g) : null), c.line("torchworn-server", y(h, a ? "online" : "solo")));
    }, 500);
    return () => {
      window.clearInterval(m);
      const c = $();
      c?.line("torchworn", null), c?.line("torchworn-server", null);
    };
  }, [e, a]);
  const [u, x] = l.useState(null), N = async () => {
    const p = o();
    if (!(!p || u?.running)) {
      x({ running: !0, label: "low", pct: 0, report: "" });
      try {
        const h = await p.runBenchmark(["low", "high"], 25, (g, b) => x((k) => k && { ...k, label: g, pct: Math.round(b * 100) })), m = document.querySelector(".spd-viewport canvas"), c = F({
          userAgent: navigator.userAgent,
          gpu: p.gpuName(),
          dpr: window.devicePixelRatio || 1,
          viewport: m ? `${m.clientWidth}×${m.clientHeight}` : `${window.innerWidth}×${window.innerHeight}`
        }, h);
        x({ running: !1, label: "", pct: 100, report: c });
      } catch (h) {
        x({ running: !1, label: "", pct: 0, report: `Benchmark failed: ${String(h)}` });
      }
    }
  };
  return !e || !r ? null : /* @__PURE__ */ t.jsxs("div", { className: "spd-perf-panel", "data-testid": "perf-panel", children: [
    /* @__PURE__ */ t.jsxs("div", { className: "spd-perf-bench", children: [
      u?.running ? /* @__PURE__ */ t.jsxs("span", { children: [
        "Benchmarking ",
        u.label,
        "… ",
        u.pct,
        "% (keep this tab in front)"
      ] }) : /* @__PURE__ */ t.jsx("button", { type: "button", onClick: () => void N(), "data-testid": "perf-bench", children: "Run benchmark (~1 min)" }),
      u?.report && !u.running && /* @__PURE__ */ t.jsxs(t.Fragment, { children: [
        /* @__PURE__ */ t.jsx("textarea", { readOnly: !0, value: u.report, rows: 7, "data-testid": "perf-bench-report", onFocus: (p) => p.currentTarget.select() }),
        /* @__PURE__ */ t.jsx("button", { type: "button", onClick: () => void navigator.clipboard?.writeText(u.report), children: "Copy report" })
      ] })
    ] }),
    /* @__PURE__ */ t.jsxs("div", { children: [
      /* @__PURE__ */ t.jsx("b", { children: r.fps }),
      " rendered fps",
      r.idle ? " (idle)" : "",
      " · ",
      r.browserFps,
      " browser fps · ",
      r.quality
    ] }),
    /* @__PURE__ */ t.jsxs("div", { children: [
      r.avgMs,
      "/",
      r.p95Ms,
      " ms avg/p95 frame · ",
      r.cpuMs,
      " ms CPU update + render · ",
      r.resolution
    ] }),
    /* @__PURE__ */ t.jsxs("div", { children: [
      r.calls,
      " calls · ",
      (r.triangles / 1e3).toFixed(1),
      "k tris · ",
      r.programs,
      " programs"
    ] }),
    /* @__PURE__ */ t.jsxs("div", { children: [
      r.geometries,
      " geos · ",
      r.textures,
      " tex · ",
      r.lights,
      " lights (",
      r.shadowLights,
      " shadow) · ",
      r.particles,
      " particles"
    ] }),
    /* @__PURE__ */ t.jsxs("div", { children: [
      "props +",
      r.props.built,
      " =",
      r.props.kept,
      " −",
      r.props.removed,
      " · LOD −",
      r.lodCulled,
      " parts · GPU ",
      r.gpuMs !== null ? `${r.gpuMs.toFixed(1)} ms` : r.gpuTimingSupported ? "sampling…" : "unavailable"
    ] }),
    /* @__PURE__ */ t.jsxs("div", { children: [
      "≈",
      v(r.memory.textureBytes),
      " tex · ",
      v(r.memory.geometryBytes),
      " geo · ",
      v(r.memory.targetBytes),
      " targets (estimate)"
    ] }),
    /* @__PURE__ */ t.jsx("div", { children: y(C, a ? "online" : "solo") }),
    /* @__PURE__ */ t.jsx(I, { getRun: s, getRepro: d }),
    /* @__PURE__ */ t.jsx(L, { soak: f })
  ] });
}
function I({ getRun: e, getRepro: i }) {
  const [o, a] = l.useState(null), n = e();
  if (!n) return null;
  const s = n.auto.enabled ? `Auto → ${n.auto.quality}${n.auto.sharp ? " sharp" : ""} (${n.auto.windows ? `${n.auto.lastFps} fps over ${n.auto.windows} windows` : "measuring"})` : "Auto off";
  return /* @__PURE__ */ t.jsxs("div", { className: "spd-perf-run", "data-testid": "perf-run", children: [
    "build ",
    A,
    " · seed ",
    n.seed,
    " · ",
    n.heroClass,
    " · floor ",
    n.depth,
    " · turn ",
    n.turn,
    " · ",
    n.status,
    " · ",
    s,
    " ",
    /* @__PURE__ */ t.jsx(
      "button",
      {
        type: "button",
        "data-testid": "perf-copy-repro",
        onClick: () => {
          const d = i();
          d && navigator.clipboard?.writeText(d).then(
            () => a(`copied ${Math.round(d.length / 1024)} kB`),
            () => a("clipboard blocked")
          );
        },
        children: "Copy repro"
      }
    ),
    o && /* @__PURE__ */ t.jsxs("span", { children: [
      " ",
      o
    ] })
  ] });
}
function L({ soak: e }) {
  const [i, o] = l.useState("baseline"), [a, n] = l.useState(30);
  return e.view ? /* @__PURE__ */ t.jsx("div", { className: "spd-perf-bench", children: /* @__PURE__ */ t.jsx("button", { type: "button", onClick: e.stop, "data-testid": "soak-stop", children: "Stop soak test" }) }) : /* @__PURE__ */ t.jsxs("div", { className: "spd-perf-bench", "data-testid": "soak-section", children: [
    /* @__PURE__ */ t.jsxs("div", { children: [
      /* @__PURE__ */ t.jsx("b", { children: "GPU soak test" }),
      ": a bot plays a throwaway run (your run is kept aside) with one suspect switched off. Leave the screen on; results are logged."
    ] }),
    /* @__PURE__ */ t.jsx("select", { value: i, onChange: (s) => o(s.target.value), "aria-label": "Soak variant", children: S.map((s) => /* @__PURE__ */ t.jsx("option", { value: s.id, title: s.hint, children: s.label }, s.id)) }),
    /* @__PURE__ */ t.jsx("select", { value: a, onChange: (s) => n(Number(s.target.value)), "aria-label": "Soak minutes", children: [1, 10, 20, 30, 45].map((s) => /* @__PURE__ */ t.jsxs("option", { value: s, children: [
      s,
      " min"
    ] }, s)) }),
    /* @__PURE__ */ t.jsx("button", { type: "button", disabled: !e.canStart, onClick: () => e.start(i, a), "data-testid": "soak-start", children: "Start soak test" }),
    e.result && /* @__PURE__ */ t.jsxs("div", { "data-testid": "soak-result", children: [
      "Last soak: ",
      e.result
    ] })
  ] });
}
function E({ view: e, onStop: i }) {
  const [o, a] = l.useState(() => Date.now());
  l.useEffect(() => {
    const f = window.setInterval(() => a(Date.now()), 1e3);
    return () => window.clearInterval(f);
  }, []);
  const n = Math.max(0, e.startedAt + e.minutes * 6e4 - o), s = Math.floor(n / 6e4), d = Math.floor(n % 6e4 / 1e3).toString().padStart(2, "0");
  return /* @__PURE__ */ t.jsxs("div", { className: "spd-soak-chip", role: "status", "data-testid": "soak-chip", children: [
    "🔥 Soak: ",
    S.find((f) => f.id === e.variant)?.label,
    " · ",
    s,
    ":",
    d,
    " left · floor ",
    e.floor,
    e.lost ? ` · ${e.lost} lost` : "",
    /* @__PURE__ */ t.jsx("button", { type: "button", className: "spd-btn", onClick: i, children: "Stop" })
  ] });
}
export {
  q as PerfPanel,
  E as SoakChip
};
