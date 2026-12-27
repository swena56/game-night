import { r as m, j as s } from "./shattered-chunk-react-XGxoARbO.js";
import { d3 as ns, d4 as is, d5 as ds, d6 as rs, aA as W, aQ as os, d7 as J, d8 as cs, d9 as ps, U as v, ah as K, da as X, I as B, aT as us, aX as Q, aW as ms, bW as hs, bX as bs, aM as gs } from "./shattered-chunk-gameNightEntry-CaDNYHZI.js";
import { r as g, I as xs, R as ws, V as js } from "./shattered-chunk-ItemDetails-5G3n6Sdj.js";
let H = "suggested", O = "all";
function fs(e) {
  return e.category === "weapon" || e.category === "armor" || e.category === "ring" ? { label: "Equip", kind: "equip" } : e.templateId === "cloak_of_shadows" ? (e.charges ?? 0) > 0 ? { label: "Cloak", kind: "cloak" } : null : ms.has(e.templateId) ? (e.charges ?? 0) > 0 ? { label: "Use", kind: "use" } : null : e.category === "potion" ? { label: "Drink", kind: "use" } : e.category === "food" ? { label: "Eat", kind: "use" } : e.category === "fuel" ? { label: "Refuel", kind: "use" } : e.category === "scroll" && e.templateId !== "scroll_upgrade" && e.templateId !== "scroll_identify" ? { label: e.templateId.startsWith("stone_") ? "Use" : "Read", kind: "use" } : null;
}
function ks(e) {
  return e.category === "potion" ? "Drink" : e.category === "food" ? "Eat" : e.category === "fuel" ? "Refuel" : e.category === "seed" ? "Use" : e.category === "scroll" && e.templateId !== "scroll_upgrade" && e.templateId !== "scroll_identify" ? e.templateId.startsWith("stone_") ? "Use" : "Read" : null;
}
function ys(e, n) {
  const p = e.isItemIdentified(n);
  if (n.category === "weapon") {
    const c = hs(p ? n : { ...n, level: 0 });
    return `${c.min}–${c.max} dmg`;
  }
  if (n.category === "armor") {
    const c = bs(p ? n : { ...n, level: 0 });
    return `${c.min}–${c.max} DR`;
  }
  return n.maxCharges ? `${n.charges ?? 0}/${n.maxCharges} charges` : gs(n);
}
const vs = ({ d: e }) => {
  const n = e.diff > 0 ? "+" : "−", p = Math.abs(e.diff), c = e.label === "g" ? `${n}${p}g` : e.label === "tier" ? `${n}${p} tier` : `${n}${p} ${e.label}`;
  return /* @__PURE__ */ s.jsxs("span", { className: `spd-swap-delta ${e.better ? "up" : "down"}`, title: e.uncertain ? "Unidentified: assumes +0" : void 0, children: [
    e.better ? "▲" : "▼",
    " ",
    c,
    e.uncertain ? "?" : ""
  ] });
}, Is = ({
  engine: e,
  finds: n,
  onSwap: p,
  onUseCarried: c,
  onEquipCarried: R,
  onActivateCloak: D,
  onUseGround: F,
  onSalvageGround: A,
  onTakeGround: N,
  onClose: x,
  onOpenBag: T
}) => {
  const d = e.state.hero, [Y, Z] = m.useState(n[0]?.id ?? null), t = n.find((a) => a.id === Y) ?? n[0], [U, G] = m.useState(H), [$, ss] = m.useState(O), [_, w] = m.useState(null), [q, es] = m.useState(null), as = (a) => {
    H = a, G(a);
  }, E = (a) => {
    O = a, ss(a);
  };
  m.useEffect(() => {
    t || x();
  }, [t, x]);
  const y = e.evalCtx, C = m.useMemo(() => t ? ns(d, t, y) : [], [t, d, y, d.inventory.length]), j = is(C), I = [], z = /* @__PURE__ */ new Map();
  for (const a of ds(rs(C, t ?? {}, $), U, d, y)) {
    const i = a.item, l = i.stackable || !W(i) ? `id:${i.id}` : `${os(i)}|${i.locked ? "L" : ""}${i.favorite ? "F" : ""}${i.junk ? "J" : ""}|${e.isItemIdentified(i)}`, h = z.get(l);
    if (h) h.count++;
    else {
      const k = { c: a, count: 1 };
      z.set(l, k), I.push(k);
    }
  }
  const r = C.find((a) => a.item.id === _) ?? null, u = t && r ? J(d, e.getFloor(), t.id, r.item.id) : null, f = t && r ? J(d, e.getFloor(), t.id, r.item.id, "salvage") : null;
  if (!t) return null;
  const ts = W(t) ? cs(d, t, y) : null, o = (a) => e.getDisplayName(a), L = (a = "drop") => {
    !r || !(a === "salvage" ? f : u)?.ok || (p(t.id, r.item.id, a), w(null));
  }, ls = ({ c: a, count: i }) => {
    const l = a.item, h = _ === l.id, k = a.verdict, b = fs(l), P = b?.kind === "use" && c ? () => c(l.id) : b?.kind === "equip" && R ? () => R(l.id) : b?.kind === "cloak" && D ? () => D() : null;
    return /* @__PURE__ */ s.jsxs("li", { className: "spd-swap-li", children: [
      /* @__PURE__ */ s.jsxs(
        "button",
        {
          className: `spd-swap-row ${h ? "selected" : ""} ${a.blocked ? "blocked" : ""}`,
          style: g(l),
          disabled: !!a.blocked,
          "aria-pressed": h,
          "aria-label": `${o(l)}${l.quantity > 1 ? `, ${l.quantity}` : ""}${a.blocked ? `, ${a.blocked}` : ""}${j?.item.id === l.id ? ", suggested" : ""}`,
          onClick: () => w(h ? null : l.id),
          onDoubleClick: () => {
            w(l.id);
          },
          children: [
            /* @__PURE__ */ s.jsx("span", { className: "spd-swap-row-icon", children: /* @__PURE__ */ s.jsx(B, { item: l, displayColor: e.getItemDisplayColor(l), size: 24 }) }),
            /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-row-main", children: [
              /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-row-name spd-rar-name", children: [
                o(l),
                l.quantity > 1 ? ` ×${l.quantity}` : "",
                i > 1 && /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-copies", children: [
                  " · ",
                  i,
                  " carried"
                ] })
              ] }),
              /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-row-sub", children: [
                /* @__PURE__ */ s.jsx(ws, { item: l, compact: !0 }),
                " ",
                ys(e, l),
                j?.item.id === l.id && /* @__PURE__ */ s.jsx("span", { className: "spd-swap-suggest", children: "Suggested" }),
                a.blocked && /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-blocked", children: [
                  /* @__PURE__ */ s.jsx(v, { name: "lock", size: 11 }),
                  " ",
                  a.blocked
                ] })
              ] })
            ] }),
            /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-row-side", children: [
              /* @__PURE__ */ s.jsx("span", { className: "spd-swap-deltas", "aria-label": "Found item compared with this one", children: a.deltas.slice(0, 3).map((V) => /* @__PURE__ */ s.jsx(vs, { d: V }, V.label)) }),
              k !== "none" && /* @__PURE__ */ s.jsx(js, { verdict: k, compact: !0 })
            ] })
          ]
        }
      ),
      b && P && /* @__PURE__ */ s.jsx(
        "button",
        {
          type: "button",
          className: "spd-btn spd-swap-use-btn",
          "data-testid": `swap-use-${l.id}`,
          "aria-label": `${b.label} ${o(l)}`,
          onClick: P,
          children: b.label
        }
      )
    ] }, l.id);
  }, M = ps(d, t), S = ks(t);
  return /* @__PURE__ */ s.jsx("div", { className: "spd-modal-backdrop spd-swap-backdrop", onClick: x, "data-testid": "swap-modal", children: /* @__PURE__ */ s.jsxs("div", { className: "spd-modal spd-swap", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-swap-title", onClick: (a) => a.stopPropagation(), children: [
    /* @__PURE__ */ s.jsxs("div", { className: "spd-modal-head spd-swap-head", children: [
      /* @__PURE__ */ s.jsxs("h3", { id: "spd-swap-title", children: [
        /* @__PURE__ */ s.jsx(v, { name: "bag", size: 16 }),
        " Backpack full"
      ] }),
      /* @__PURE__ */ s.jsxs("span", { className: "spd-hint-line", children: [
        K(d.inventory),
        "/",
        X(d),
        " slots"
      ] }),
      /* @__PURE__ */ s.jsx("button", { className: "spd-btn spd-btn-icon", onClick: x, "aria-label": "Cancel: leave it on the floor", children: /* @__PURE__ */ s.jsx(v, { name: "close", size: 14 }) })
    ] }),
    n.length > 1 && /* @__PURE__ */ s.jsx("div", { className: "tw-tabs spd-swap-finds", role: "tablist", "aria-label": "Items on the floor here", children: n.map((a) => /* @__PURE__ */ s.jsxs("button", { role: "tab", "aria-selected": a.id === t.id, className: `tw-tab ${a.id === t.id ? "active" : ""}`, style: g(a), onClick: () => {
      Z(a.id), w(null);
    }, children: [
      /* @__PURE__ */ s.jsx(B, { item: a, displayColor: e.getItemDisplayColor(a), size: 18 }),
      " ",
      /* @__PURE__ */ s.jsx("span", { className: "spd-rar-name", children: o(a) })
    ] }, a.id)) }),
    /* @__PURE__ */ s.jsxs("div", { className: "spd-swap-found", style: g(t), children: [
      /* @__PURE__ */ s.jsx(xs, { engine: e, item: t, evaluation: ts ?? void 0 }),
      S && F && /* @__PURE__ */ s.jsx(
        "button",
        {
          type: "button",
          className: "spd-btn spd-swap-ground-use",
          "data-testid": "swap-use-ground",
          "aria-label": `${S} ${o(t)} from floor`,
          onClick: () => F(t.id),
          children: S
        }
      ),
      A && !us(t) && /* @__PURE__ */ s.jsxs(
        "button",
        {
          type: "button",
          className: "spd-btn spd-swap-ground-use",
          "data-testid": "swap-salvage-ground",
          "aria-label": `Salvage ${o(t)} from the floor for ${Q(t)} gold`,
          onClick: () => q === t.id ? A(t.id) : es(t.id),
          children: [
            q === t.id ? "Sure? " : "",
            "Salvage +",
            Q(t),
            "g"
          ]
        }
      )
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "spd-swap-tools", children: [
      /* @__PURE__ */ s.jsx("div", { className: "spd-swap-filters", role: "group", "aria-label": "Show", children: [
        ["all", "All"],
        ["same", "Same type"],
        ["junk", "Junk & weaker"]
      ].map(([a, i]) => /* @__PURE__ */ s.jsx("button", { className: `spd-chip-btn ${$ === a ? "active" : ""}`, "aria-pressed": $ === a, onClick: () => E(a), children: i }, a)) }),
      /* @__PURE__ */ s.jsxs("label", { className: "spd-inv-sort", children: [
        /* @__PURE__ */ s.jsx("span", { className: "spd-sr-only", children: "Sort by" }),
        /* @__PURE__ */ s.jsxs("select", { value: U, onChange: (a) => as(a.target.value), "aria-label": "Sort by", children: [
          /* @__PURE__ */ s.jsx("option", { value: "suggested", children: "Sort: Least needed" }),
          /* @__PURE__ */ s.jsx("option", { value: "rarity", children: "Sort: Rarity" }),
          /* @__PURE__ */ s.jsx("option", { value: "type", children: "Sort: Type" }),
          /* @__PURE__ */ s.jsx("option", { value: "value", children: "Sort: Value" }),
          /* @__PURE__ */ s.jsx("option", { value: "useful", children: "Sort: Usefulness" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ s.jsx("ul", { className: "spd-swap-list", "aria-label": "Choose what to leave behind", children: I.length === 0 ? /* @__PURE__ */ s.jsxs("li", { className: "spd-hint-line spd-swap-empty", children: [
      "Nothing matches. ",
      /* @__PURE__ */ s.jsx("button", { className: "spd-btn", onClick: () => E("all"), children: "Show all" })
    ] }) : I.map(ls) }),
    /* @__PURE__ */ s.jsxs("div", { className: "spd-swap-preview", "aria-live": "polite", children: [
      M && N ? /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-preview-text", children: [
        "Room in backpack! Take ",
        /* @__PURE__ */ s.jsx("b", { className: "spd-rar-name", style: g(t), children: o(t) }),
        /* @__PURE__ */ s.jsxs("span", { className: "spd-hint-line", children: [
          " · ",
          K(d.inventory),
          "/",
          X(d),
          " slots"
        ] })
      ] }) : r && u ? u.ok ? /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-preview-text", children: [
        "Take ",
        /* @__PURE__ */ s.jsx("b", { className: "spd-rar-name", style: g(t), children: o(t) }),
        " · leave ",
        /* @__PURE__ */ s.jsxs("b", { className: "spd-rar-name", style: g(r.item), children: [
          o(r.item),
          r.item.quantity > 1 ? ` ×${r.item.quantity}` : ""
        ] }),
        " on the floor",
        /* @__PURE__ */ s.jsxs("span", { className: "spd-hint-line", children: [
          " · ",
          u.usedAfter,
          "/",
          u.capacity,
          " slots"
        ] })
      ] }) : /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-preview-text spd-swap-refuse", children: [
        /* @__PURE__ */ s.jsx(v, { name: "warning", size: 14 }),
        " ",
        u.reason
      ] }) : /* @__PURE__ */ s.jsx("span", { className: "spd-swap-preview-text spd-hint-line", children: j ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
        "Pick what to leave behind. ",
        /* @__PURE__ */ s.jsxs("button", { className: "spd-link-btn", onClick: () => w(j.item.id), children: [
          "Use the suggestion (",
          o(j.item),
          ")"
        ] })
      ] }) : "Pick what to leave behind. It stays on the floor here." }),
      /* @__PURE__ */ s.jsxs("div", { className: "spd-swap-actions", children: [
        T && /* @__PURE__ */ s.jsx("button", { className: "spd-btn", onClick: T, children: "Open bag" }),
        /* @__PURE__ */ s.jsx("button", { className: "spd-btn", onClick: x, children: "Cancel" }),
        M && N ? /* @__PURE__ */ s.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "swap-take", onClick: () => N(t.id), children: "Take" }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          f?.ok && f.gold > 0 && /* @__PURE__ */ s.jsxs("button", { className: "spd-btn", "data-testid": "swap-salvage", onClick: () => L("salvage"), title: `Salvage ${o(r.item)} for ${f.gold}g`, children: [
            "Salvage +",
            f.gold,
            "g"
          ] }),
          /* @__PURE__ */ s.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "swap-confirm", disabled: !u?.ok, onClick: () => L("drop"), children: "Swap" })
        ] })
      ] })
    ] })
  ] }) });
};
export {
  Is as SwapModal
};
