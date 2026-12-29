<<<<<<<< HEAD:static/games/torchworn-chunk-WorldUi-ClZ0CzdC.js
import { j as s, r as g } from "./torchworn-chunk-react-XGxoARbO.js";
import { av as N, dM as $, ch as j, dN as b, dO as T, bz as C, bF as L, bK as O, dP as v, dQ as w, dR as M, dS as y, dT as k, dU as P, az as F } from "./torchworn-chunk-gameNightEntry-C2z0W-8K.js";
========
import { j as s, r as g } from "./shattered-chunk-react-XGxoARbO.js";
import { av as N, dM as $, ch as j, dN as b, dO as T, bz as C, bF as L, bK as O, dP as v, dQ as w, dR as M, dS as y, dT as k, dU as P, az as F } from "./shattered-chunk-gameNightEntry-DPpmR1q2.js";
>>>>>>>> origin/torchworn-1.11.1-proof:static/games/shattered-chunk-WorldUi-B2mxpiAs.js
const A = {
  wick: "#e7b45a",
  gaol: "#9aa7b8",
  court: "#d6ac4f",
  choir: "#e0866a",
  nine: "#c9bfa6",
  deep: "#ff8a4a"
}, m = ({ id: e, size: a = 22, dim: n }) => {
  const t = n ? "#57534e" : A[e], l = { fill: "none", stroke: t, strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
  return /* @__PURE__ */ s.jsxs("svg", { viewBox: "0 0 32 32", width: a, height: a, "aria-hidden": "true", className: "spd-sigil", children: [
    e === "wick" && /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx("circle", { cx: "16", cy: "17", r: "11", ...l }),
      /* @__PURE__ */ s.jsx("path", { d: "M16 8c-4 5-5 8-5 10a5 5 0 0 0 10 0c0-2-1-5-5-10Z", ...l })
    ] }),
    e === "gaol" && /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx("circle", { cx: "10", cy: "11", r: "4", ...l }),
      /* @__PURE__ */ s.jsx("path", { d: "M13 14l11 11M20 21l3-3M22 23l3-3", ...l }),
      /* @__PURE__ */ s.jsx("path", { d: "M6 22c2-2 4-2 6 0s4 2 6 0", ...l })
    ] }),
    e === "court" && /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx("path", { d: "M8 12l3-5 5 4 5-4 3 5Z", ...l }),
      /* @__PURE__ */ s.jsx("path", { d: "M9 26v-7c0-1 2-1 2 0v-3c0-1 2-1 2 0v-1c0-1 2-1 2 0v1c0-1 2-1 2 0v4c1-2 4-2 3 1l-3 5H9Z", ...l })
    ] }),
    e === "choir" && /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx("path", { d: "M22 6.5A11 11 0 1 1 10 6.5", ...l }),
      /* @__PURE__ */ s.jsx("circle", { cx: "16", cy: "17", r: "2", fill: t, stroke: "none" })
    ] }),
    e === "nine" && /* @__PURE__ */ s.jsx("path", { d: "M6 9v14M9.5 9v14M13 9v14M16.5 9v14M20 9v14M23.5 9v14M27 9v14M7 25l20-18M6 27h21", ...l }),
    e === "deep" && /* @__PURE__ */ s.jsx("path", { d: "M16 5c7 0 11 5 11 10s-4 9-9 9-8-3-8-7 3-6 6-6 4 2 4 4-1 3-3 3", ...l })
  ] });
}, S = { place: "Place", person: "Person", record: "Record", event: "Event" }, _ = ({ entry: e, floor: a }) => {
  const n = a.inscription;
  return /* @__PURE__ */ s.jsxs("article", { className: "spd-inscription", "data-entry": e.id, children: [
    /* @__PURE__ */ s.jsxs("header", { children: [
      /* @__PURE__ */ s.jsx(m, { id: e.sigil, size: 36 }),
      /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsxs("span", { children: [
          N[e.region].name,
          " · ",
          e.form === "relief" ? "Stone relief" : "Ruined plaque"
        ] }),
        /* @__PURE__ */ s.jsx("h3", { children: e.title })
      ] })
    ] }),
    /* @__PURE__ */ s.jsx("p", { children: e.text }),
    n?.read && n.entry === e.id && /* @__PURE__ */ s.jsxs("div", { className: "spd-inscription-clue", children: [
      /* @__PURE__ */ s.jsxs("strong", { children: [
        "Floor ",
        a.depth
      ] }),
      /* @__PURE__ */ s.jsx("span", { children: T(a, n) })
    ] })
  ] });
}, W = ({ floor: e, mark: a, onCodex: n, onClose: t }) => /* @__PURE__ */ s.jsx("div", { className: "spd-modal-backdrop", onClick: t, children: /* @__PURE__ */ s.jsxs(
  "div",
  {
    className: "spd-modal spd-inscription-reader",
    role: "dialog",
    "aria-modal": "true",
    "aria-label": b(a).title,
    "data-testid": "inscription-reader",
    onClick: (l) => l.stopPropagation(),
    children: [
      /* @__PURE__ */ s.jsx(_, { entry: b(a), floor: e }),
      /* @__PURE__ */ s.jsxs("footer", { children: [
        /* @__PURE__ */ s.jsx("button", { className: "spd-btn", onClick: n, children: "Open Codex" }),
        /* @__PURE__ */ s.jsx("button", { className: "spd-btn spd-btn-accent", autoFocus: !0, onClick: t, children: "Continue" })
      ] })
    ]
  }
) }), q = ({ entry: e, onOpen: a }) => {
  const n = j.find((t) => t.id === e);
  return n ? /* @__PURE__ */ s.jsxs("button", { className: "spd-journal-toast", onClick: a, "data-testid": "journal-toast", "aria-label": `New journal entry: ${n.title}. Open the journal`, children: [
    /* @__PURE__ */ s.jsx(m, { id: n.sigil, size: 26 }),
    /* @__PURE__ */ s.jsxs("span", { className: "spd-journal-toast-text", children: [
      /* @__PURE__ */ s.jsxs("span", { className: "spd-journal-toast-kicker", children: [
        "Journal · ",
        S[n.kind]
      ] }),
      /* @__PURE__ */ s.jsx("strong", { children: n.title })
    ] })
  ] }) : null;
}, G = { sewers: "wick", prison: "gaol", caves: "deep", metropolis: "court", halls: "choir" }, K = ({ region: e, depth: a, subtitle: n }) => /* @__PURE__ */ s.jsxs("div", { className: "spd-chapter-card", role: "status", "aria-live": "polite", "data-testid": "chapter-card", children: [
  /* @__PURE__ */ s.jsx("span", { className: "spd-chapter-rule", "aria-hidden": "true" }),
  /* @__PURE__ */ s.jsx(m, { id: G[e], size: 30 }),
  /* @__PURE__ */ s.jsxs("span", { className: "spd-chapter-kicker", children: [
    "Floor ",
    a,
    n ? ` · ${n}` : ""
  ] }),
  /* @__PURE__ */ s.jsx("strong", { className: "spd-chapter-title", children: N[e].name }),
  /* @__PURE__ */ s.jsx("em", { className: "spd-chapter-epigraph", children: $[e] }),
  /* @__PURE__ */ s.jsx("span", { className: "spd-chapter-rule", "aria-hidden": "true" })
] }), f = ["sewers", "prison", "caves", "metropolis", "halls"];
function E(e, a) {
  if (e.startsWith("foe:")) {
    const t = F[e.slice(4)];
    return t ? t.name : null;
  }
  if (e.startsWith("page:")) {
    const t = w.find((l) => l.id === e.slice(5));
    return t && a.has(e) ? t.title : null;
  }
  const n = j.find((t) => t.id === e);
  return n && a.has(n.id) ? n.title : null;
}
const Z = ({ collectedLore: e, visitedRegions: a = [] }) => {
  const n = g.useMemo(() => C(), []), t = g.useMemo(() => {
    const i = L(), o = j.filter((r) => n.has(r.id)).map((r) => r.region);
    return /* @__PURE__ */ new Set([...i.discoveredRegions, ...a, ...o, "sewers"]);
  }, [a, n]), l = O(), h = g.useMemo(
    () => l ? f : f.filter((i) => t.has(i)),
    [l, t]
  ), u = h.length < f.length, [d, p] = g.useState("mysteries"), I = (i) => j.filter((o) => k(o) === i && n.has(o.id)).length, R = [
    { id: "mysteries", label: `Mysteries (${v.filter((i) => M(i, n).solved).length}/${v.length})` },
    ...y.map((i) => ({ id: i.id, label: `${i.label} ${I(i.id)}` })),
    { id: "pages", label: `Torn pages ${e.length}/${w.length}` }
  ];
  return /* @__PURE__ */ s.jsxs("div", { className: "spd-world-journal", "data-testid": "world-journal", children: [
    /* @__PURE__ */ s.jsx("div", { className: "spd-world-tabs", role: "tablist", children: R.map((i) => /* @__PURE__ */ s.jsx("button", { role: "tab", "aria-selected": d === i.id, className: `spd-btn spd-btn-sm ${d === i.id ? "spd-btn-accent" : ""}`, onClick: () => p(i.id), children: i.label }, i.id)) }),
    d === "mysteries" && /* @__PURE__ */ s.jsxs("div", { className: "spd-world-list", children: [
      /* @__PURE__ */ s.jsx("div", { className: "spd-hint-line", children: "Questions the dungeon keeps asking. Every place, person and record you find bears on one; you never need them all." }),
      v.map((i) => {
        const o = M(i, n), r = i.clues.map((c) => E(c, n)).filter((c) => !!c);
        return /* @__PURE__ */ s.jsxs("div", { className: `spd-world-entry ${o.solved ? "is-solved" : ""}`, "data-mystery": i.id, children: [
          /* @__PURE__ */ s.jsxs("div", { className: "spd-world-entry-head", children: [
            /* @__PURE__ */ s.jsx(m, { id: i.sigil }),
            /* @__PURE__ */ s.jsx("strong", { children: i.question }),
            /* @__PURE__ */ s.jsx("span", { className: "spd-world-progress", "aria-label": `${Math.min(o.have, i.need)} of ${i.need} threads`, children: Array.from({ length: i.need }, (c, x) => /* @__PURE__ */ s.jsx("i", { className: x < o.have || o.solved ? "on" : "" }, x)) })
          ] }),
          o.solved ? /* @__PURE__ */ s.jsxs("p", { className: "spd-world-answer", children: [
            i.answer,
            i.open && /* @__PURE__ */ s.jsx("em", { children: " Still open." })
          ] }) : /* @__PURE__ */ s.jsx("p", { className: "spd-hint-line", children: o.have === 0 ? "Nothing yet. Keep your eyes open below." : "Threads so far:" }),
          r.length > 0 && /* @__PURE__ */ s.jsx("p", { className: "spd-world-links", children: r.join(" · ") })
        ] }, i.id);
      })
    ] }),
    d !== "mysteries" && d !== "pages" && /* @__PURE__ */ s.jsxs("div", { className: "spd-world-list", children: [
      /* @__PURE__ */ s.jsx("div", { className: "spd-hint-line", children: y.find((i) => i.id === d)?.blurb }),
      h.map((i) => {
        const o = j.filter((r) => k(r) === d && r.region === i);
        return o.length === 0 ? null : /* @__PURE__ */ s.jsxs("div", { className: "spd-world-region", children: [
          /* @__PURE__ */ s.jsx("h4", { children: N[i].name }),
          o.filter((r) => n.has(r.id)).map((r) => {
            const c = (r.links ?? []).map((x) => E(x, n)).filter((x) => !!x);
            return /* @__PURE__ */ s.jsxs("div", { className: "spd-world-entry", "data-entry": r.id, children: [
              /* @__PURE__ */ s.jsxs("div", { className: "spd-world-entry-head", children: [
                /* @__PURE__ */ s.jsx(m, { id: r.sigil }),
                /* @__PURE__ */ s.jsx("strong", { children: r.title }),
                /* @__PURE__ */ s.jsxs("span", { className: "spd-world-sigil-name", children: [
                  S[r.kind],
                  " · ",
                  P[r.sigil].name
                ] })
              ] }),
              /* @__PURE__ */ s.jsx("p", { className: "spd-world-text", children: r.text }),
              c.length > 0 && /* @__PURE__ */ s.jsxs("p", { className: "spd-world-links", children: [
                "See also: ",
                c.join(" · ")
              ] })
            ] }, r.id);
          }),
          o.some((r) => !n.has(r.id)) && /* @__PURE__ */ s.jsxs("p", { className: "spd-hint-line", children: [
            "There is more to find here. ",
            D(o.filter((r) => !n.has(r.id)))
          ] })
        ] }, i);
      }),
      u && /* @__PURE__ */ s.jsxs("div", { className: "spd-world-region", children: [
        /* @__PURE__ */ s.jsx("h4", { children: "Uncharted Depths" }),
        /* @__PURE__ */ s.jsx("p", { className: "spd-hint-line", children: "Deeper regions lie ahead. Descend further to chart them." })
      ] })
    ] }),
    d === "pages" && /* @__PURE__ */ s.jsx(H, { collectedLore: e, visibleRegions: h, hasUncharted: u })
  ] });
}, U = {
  place: "rooms unlike the others",
  person: "someone with something to tell",
  record: "remains, and writing that shows by some lights and not by others",
  event: "things that happen when it is quiet"
}, D = (e) => {
  const a = [...new Set(e.map((n) => U[n.kind]))];
  return `Look for ${a.length > 1 ? `${a.slice(0, -1).join("; ")}; and ${a[a.length - 1]}` : a[0]}.`;
}, H = ({ collectedLore: e, visibleRegions: a, hasUncharted: n }) => /* @__PURE__ */ s.jsxs("div", { className: "spd-world-list", children: [
  a.map((t) => {
    const l = w.filter((d) => d.region === t), h = l.filter((d) => e.includes(d.id)).length, u = h === l.length;
    return /* @__PURE__ */ s.jsxs("div", { className: "spd-world-region", children: [
      /* @__PURE__ */ s.jsxs("h4", { children: [
        N[t].name,
        " (",
        h,
        "/",
        l.length,
        ") ",
        /* @__PURE__ */ s.jsx("span", { className: "spd-hint-line", children: u ? "✨ +2 Max HP bonus unlocked" : "All three: +2 Max HP" })
      ] }),
      l.map((d) => {
        const p = e.includes(d.id);
        return /* @__PURE__ */ s.jsxs("div", { className: `spd-world-entry ${p ? "" : "is-hidden"}`, children: [
          /* @__PURE__ */ s.jsx("strong", { children: p ? d.title : "Undiscovered page" }),
          /* @__PURE__ */ s.jsx("p", { className: p ? "spd-world-text" : "spd-hint-line", children: p ? d.text : "Lying somewhere on the first floors of this region." })
        ] }, d.id);
      })
    ] }, t);
  }),
  n && /* @__PURE__ */ s.jsxs("div", { className: "spd-world-region", children: [
    /* @__PURE__ */ s.jsx("h4", { children: "Uncharted Depths" }),
    /* @__PURE__ */ s.jsx("p", { className: "spd-hint-line", children: "More pages await in regions not yet reached." })
  ] })
] });
export {
  K as ChapterCard,
  W as InscriptionReader,
  _ as InscriptionText,
  q as JournalToast,
  m as Sigil,
  Z as WorldJournal
};
