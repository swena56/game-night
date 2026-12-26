import { j as e } from "./shattered-chunk-react-XGxoARbO.js";
import { bO as S, bP as O, aM as q, cY as y, cZ as $, c_ as X, c$ as Z, aD as B, az as Q, aH as ee, ac as Y, aa as H, d0 as f, d1 as se, d2 as ae, d3 as ne, d4 as te, aW as G, d5 as le, d6 as re, d7 as W, d8 as P, d9 as ce, U as A, da as F, db as ie, dc as de, dd as oe, g as he, de as pe, I as xe, aL as ue, df as ge, aF as je, dg as U, cL as me, dh as M, H as fe, aK as ye } from "./shattered-chunk-gameNightEntry-l-Ntkts-.js";
const m = (a, s) => ({ ...a, equipment: { ...a.equipment, [s.category]: s } });
function we(a, s) {
  const t = { ...s, level: s.level + 1 }, l = [], n = (i, c, d) => c !== d && l.push(`${i} ${c} → ${d}`), r = (i) => `${i.min}–${i.max}`;
  return s.category === "weapon" && n("Damage", r(S(s)), r(S(t))), s.category === "armor" && n("Armor", r(O(s)), r(O(t))), (s.category === "weapon" || s.category === "armor") && n("Strength needed", String(q(s)), String(q(t))), (s.category === "weapon" || s.category === "ring") && n("Attack time", y(m(a, s)).toFixed(2), y(m(a, t)).toFixed(2)), (s.category === "armor" || s.category === "ring") && n("Step time", $(m(a, s)).toFixed(2), $(m(a, t)).toFixed(2)), s.category === "wand" && (s.templateId === "wand_warding" ? n("Ward lasts", `${8 + s.level * 2} turns`, `${8 + t.level * 2} turns`) : s.templateId === "wand_corruption" ? n("Holds a foe for", `${18 + s.level * 4} turns`, `${18 + t.level * 4} turns`) : l.push("Each cast hits harder"), s.maxCharges && l.push(`still ${s.maxCharges} charges`)), s.category === "ring" && !l.length && l.push(`Its bonus grows a step, to +${t.level + 1}`), X.includes(t.level) && Z(s, t.level).length && l.push("Takes an edge of your choice"), l;
}
function be(a, s) {
  if (s.category !== "weapon" && s.category !== "armor" && s.category !== "ring") return [];
  const t = m(a, s), l = [], n = (c, d, x, o) => {
    Math.abs(d - x) > 0.05 && l.push({ label: c, now: `${d.toFixed(1)} ${o}`, then: `${x.toFixed(1)} ${o}`, better: x > d });
  }, r = (c) => 10 / y(c), i = (c) => {
    const d = c.equipment.weapon, x = d ? S(d) : { min: 1, max: 3 };
    return r(c) * (x.min + x.max) / 2;
  };
  return n("Strikes in 10 turns", r(a), r(t), "strikes"), s.category === "weapon" && n("Damage in 10 turns, if all land", i(a), i(t), "damage"), n("Ground covered in 10 turns", 10 / $(a), 10 / $(t), "tiles"), l;
}
const V = "spd_inv_view_v1";
function ke() {
  try {
    const a = typeof localStorage < "u" ? localStorage.getItem(V) : null;
    if (!a) return {};
    const s = JSON.parse(a);
    return {
      view: s.view === "list" ? "list" : "grid",
      sort: ["category", "rarity", "value", "useful", "strength", "newest", "name"].includes(s.sort) ? s.sort : "category",
      equipOpen: s.equipOpen === !0
    };
  } catch {
    return {};
  }
}
const I = {
  category: "all",
  quick: "none",
  rarity: "any",
  sort: "category",
  view: "grid",
  search: "",
  equipOpen: !1,
  scrollTop: 0,
  selectedId: null,
  seenSeq: null,
  ...ke()
};
function qe(a) {
  if (Object.assign(I, a), "view" in a || "sort" in a || "equipOpen" in a)
    try {
      localStorage.setItem(V, JSON.stringify({ view: I.view, sort: I.sort, equipOpen: I.equipOpen }));
    } catch {
    }
}
function z(a) {
  return Q(a) ? ee(a) : null;
}
function Ne(a) {
  const s = z(a);
  return s ? { "--rar": B[s].color } : {};
}
const ve = ({ item: a, compact: s }) => {
  const t = z(a);
  if (!t) return null;
  const l = B[t];
  return /* @__PURE__ */ e.jsxs("span", { className: `spd-rar-tag spd-rar-${t}`, style: { "--rar": l.color }, title: `${l.name}: ${l.blurb}`, children: [
    /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: l.glyph }),
    s ? /* @__PURE__ */ e.jsx("span", { className: "spd-sr-only", children: l.name }) : ` ${l.name}`
  ] });
}, Ie = ({ verdict: a, compact: s }) => {
  const t = G[a];
  return a === "none" ? null : /* @__PURE__ */ e.jsxs("span", { className: `spd-verdict spd-verdict-${t.tone}`, title: t.label, children: [
    /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: t.glyph }),
    s ? /* @__PURE__ */ e.jsx("span", { className: "spd-sr-only", children: t.label }) : ` ${t.label}`
  ] });
}, Se = ({ ev: a, wornName: s }) => {
  const t = a.deltas.filter((n) => n.key !== "props");
  if (!t.length) return null;
  const l = t.some((n) => n.vs !== void 0);
  return /* @__PURE__ */ e.jsxs("table", { className: "spd-compare", children: [
    /* @__PURE__ */ e.jsx("thead", { children: /* @__PURE__ */ e.jsxs("tr", { children: [
      /* @__PURE__ */ e.jsx("th", { scope: "col", children: /* @__PURE__ */ e.jsx("span", { className: "spd-sr-only", children: "Stat" }) }),
      /* @__PURE__ */ e.jsx("th", { scope: "col", children: "This" }),
      l && /* @__PURE__ */ e.jsx("th", { scope: "col", children: s ? `Worn: ${s}` : "Worn" })
    ] }) }),
    /* @__PURE__ */ e.jsx("tbody", { children: t.map((n) => /* @__PURE__ */ e.jsxs("tr", { children: [
      /* @__PURE__ */ e.jsx("th", { scope: "row", children: n.label }),
      /* @__PURE__ */ e.jsxs("td", { className: n.dir > 0 ? "spd-cmp-up" : n.dir < 0 ? "spd-cmp-down" : "", children: [
        n.value,
        n.dir > 0 && /* @__PURE__ */ e.jsx("span", { "aria-label": " better", children: " ▲" }),
        n.dir < 0 && /* @__PURE__ */ e.jsx("span", { "aria-label": " worse", children: " ▼" })
      ] }),
      l && /* @__PURE__ */ e.jsx("td", { className: "spd-cmp-vs", children: n.vs ?? "—" })
    ] }, n.key)) })
  ] });
}, K = {
  always: { label: "Always on", cls: "on", title: "No condition" },
  on: { label: "● Active now", cls: "on", title: "Its condition holds where you stand" },
  off: { label: "○ Not now", cls: "off", title: "Its condition does not hold where you stand" },
  moment: { label: "When it happens", cls: "moment", title: "Depends on the foe or the blow" }
}, $e = ({ item: a, known: s, hero: t, floor: l, worn: n }) => {
  const r = (a.affixes ?? []).map((o) => Y.get(o)).filter((o) => !!o), i = a.socketedRune ? re[a.socketedRune] : null, c = H.get(a.templateId);
  if (!r.length && !i && !c) return null;
  const d = c && t ? K[W(c, t, l)] : null, x = c && /* @__PURE__ */ e.jsxs("li", { className: "spd-affix spd-affix-notable", style: { color: f[c.theme].color }, children: [
    /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: c.icon }),
    " ",
    /* @__PURE__ */ e.jsx("b", { children: c.name }),
    d && /* @__PURE__ */ e.jsx("span", { className: `spd-affix-state spd-affix-${d.cls}`, title: d.title, children: d.label }),
    /* @__PURE__ */ e.jsx("span", { className: "spd-affix-text", children: c.text }),
    c.drawback && /* @__PURE__ */ e.jsxs("span", { className: "spd-affix-cost", children: [
      "Price: ",
      c.drawback
    ] })
  ] });
  return s ? /* @__PURE__ */ e.jsxs("ul", { className: "spd-affix-list", children: [
    x,
    i && /* @__PURE__ */ e.jsxs("li", { className: "spd-affix spd-affix-notable", style: { color: i.color }, children: [
      /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: "🔮" }),
      " ",
      /* @__PURE__ */ e.jsx("b", { children: i.name }),
      ":",
      " ",
      a.category === "armor" ? i.armorDesc : i.weaponDesc
    ] }),
    r.map((o) => {
      const g = t && o.tier !== "minor" && o.tier !== "mythic" ? K[W(o, t, l)] : null;
      return /* @__PURE__ */ e.jsxs("li", { className: `spd-affix spd-affix-${o.tier}`, children: [
        /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: o.icon }),
        " ",
        /* @__PURE__ */ e.jsx("b", { children: o.name }),
        o.id === "awakening" && a.awakened ? ` (${a.awakened}/3)` : "",
        g && /* @__PURE__ */ e.jsx("span", { className: `spd-affix-state spd-affix-${g.cls}`, title: g.title, children: g.label }),
        /* @__PURE__ */ e.jsx("span", { className: "spd-affix-text", children: o.text }),
        o.drawback && /* @__PURE__ */ e.jsxs("span", { className: "spd-affix-cost", children: [
          "Price: ",
          o.drawback
        ] }),
        n && P(o, t) && /* @__PURE__ */ e.jsxs("span", { className: "spd-affix-text spd-affix-off", children: [
          Ae(P(o, t)),
          "."
        ] })
      ] }, o.id);
    })
  ] }) : r.length ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    c && /* @__PURE__ */ e.jsx("ul", { className: "spd-affix-list", children: x }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-affix-list spd-affix-hidden", children: [
      /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: "?" }),
      " ",
      r.length,
      " hidden propert",
      r.length === 1 ? "y" : "ies",
      ": identify it to read ",
      r.length === 1 ? "it" : "them",
      "."
    ] })
  ] }) : c ? /* @__PURE__ */ e.jsx("ul", { className: "spd-affix-list", children: x }) : null;
}, Ae = (a) => a[0].toUpperCase() + a.slice(1), Ce = ({ item: a, rival: s, known: t, rivalKnown: l }) => {
  if (!t || !s) return null;
  const { gains: n, loses: r } = le(a, l ? s : null, (i) => F[i] ?? "");
  return r.length ? /* @__PURE__ */ e.jsxs("div", { className: "spd-play", "data-testid": "play-change", children: [
    n.length > 0 && /* @__PURE__ */ e.jsxs("p", { children: [
      /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-up", children: "You gain" }),
      " ",
      n.map((i) => i.name).join(", ")
    ] }),
    /* @__PURE__ */ e.jsxs("p", { children: [
      /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-down", children: "You give up" }),
      " ",
      r.map((i) => `${i.name}: ${i.text.replace(/\.$/, "")}`).join("; "),
      "."
    ] })
  ] }) : null;
}, Ee = ({ item: a, known: s, hero: t, isKnown: l }) => {
  if (!s) return null;
  const { links: n, lacks: r } = ce(t, a, l);
  if (!n.length && !r.length) return null;
  const i = [
    ...n.filter((d) => d.kind === "clash").map((d) => ({ cls: "is-clash", icon: "warning", word: "Watch out", text: d.text })),
    ...n.filter((d) => d.kind === "works").map((d) => ({ cls: "is-works", icon: "spark", word: "Works together", text: d.text })),
    ...r.map((d) => ({ cls: "is-lack", icon: "search", word: "Missing", text: d }))
  ], c = (d) => /* @__PURE__ */ e.jsxs("li", { className: d.cls, children: [
    /* @__PURE__ */ e.jsx(A, { name: d.icon, size: 14 }),
    " ",
    /* @__PURE__ */ e.jsxs("span", { children: [
      /* @__PURE__ */ e.jsx("b", { children: d.word }),
      " ",
      d.text
    ] })
  ] }, d.text);
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-links", "data-testid": "gear-links", children: [
    /* @__PURE__ */ e.jsx("ul", { children: i.slice(0, 3).map(c) }),
    i.length > 3 && /* @__PURE__ */ e.jsxs("details", { children: [
      /* @__PURE__ */ e.jsxs("summary", { children: [
        i.length - 3,
        " more"
      ] }),
      /* @__PURE__ */ e.jsx("ul", { children: i.slice(3).map(c) })
    ] })
  ] });
}, Fe = ({ mates: a }) => a.length ? /* @__PURE__ */ e.jsxs("span", { className: "spd-works", children: [
  /* @__PURE__ */ e.jsx(A, { name: "spark", size: 12 }),
  " Works with your ",
  a.map((s) => s.category).join(" and ")
] }) : null;
function Re(a) {
  return (a.affixes ?? []).map((s) => Y.get(s)).concat(H.get(a.templateId)).map((s) => s ? `${s.name} ${f[s.theme].name} ${s.text}` : "").concat(a.enchant ?? "", a.glyph ?? "").join(" ");
}
const Le = ({ hero: a }) => {
  const s = se(a);
  if (!s.length) return null;
  const t = s.filter((l) => l.pieces >= 2);
  return /* @__PURE__ */ e.jsxs("p", { className: "spd-build-line", children: [
    t.length > 0 ? "Your gear pulls together: " : "Your gear leans: ",
    (t.length ? t : s).map(({ theme: l, pieces: n }) => /* @__PURE__ */ e.jsxs("span", { className: "spd-build-chip", style: { color: f[l].color }, children: [
      /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: f[l].icon }),
      " ",
      f[l].name,
      n > 1 ? ` ×${n}` : ""
    ] }, l))
  ] });
}, We = ({ rules: a, onChange: s }) => {
  const t = a ?? ae, l = (n) => s({ ...t, ...n });
  return /* @__PURE__ */ e.jsxs("fieldset", { className: "spd-autosalvage", children: [
    /* @__PURE__ */ e.jsx("legend", { children: "Auto-salvage and kept slot" }),
    /* @__PURE__ */ e.jsxs("label", { className: "spd-check", children: [
      /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: t.enabled, onChange: (n) => l({ enabled: n.target.checked }) }),
      " On"
    ] }),
    /* @__PURE__ */ e.jsxs("label", { className: "spd-inline-field", children: [
      "Up to",
      /* @__PURE__ */ e.jsxs("select", { value: t.maxRarity, disabled: !t.enabled, onChange: (n) => l({ maxRarity: n.target.value }), children: [
        /* @__PURE__ */ e.jsx("option", { value: "common", children: "Common" }),
        /* @__PURE__ */ e.jsx("option", { value: "uncommon", children: "Uncommon" }),
        /* @__PURE__ */ e.jsx("option", { value: "rare", children: "Rare" })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("label", { className: "spd-check", children: [
      /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: t.duplicates, disabled: !t.enabled, onChange: (n) => l({ duplicates: n.target.checked }) }),
      " Spare copies"
    ] }),
    /* @__PURE__ */ e.jsxs("label", { className: "spd-check", children: [
      /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: t.inferior, disabled: !t.enabled, onChange: (n) => l({ inferior: n.target.checked }) }),
      " Weaker gear"
    ] }),
    /* @__PURE__ */ e.jsxs("label", { className: "spd-inline-field", children: [
      "Keep a slot free for",
      /* @__PURE__ */ e.jsxs("select", { value: t.hold ?? "", onChange: (n) => l({ hold: n.target.value || void 0 }), children: [
        /* @__PURE__ */ e.jsx("option", { value: "", children: "Nothing" }),
        Object.entries(ne).map(([n, r]) => /* @__PURE__ */ e.jsx("option", { value: n, children: r }, n))
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Only suggested junk is broken down, for 40% of its sale price. Locked, favourite, unidentified-but-promising and possible-upgrade items are never touched." })
  ] });
}, Pe = ({ rules: a, onChange: s }) => {
  const t = a ?? te, l = (n) => s({ ...t, ...n });
  return /* @__PURE__ */ e.jsxs("fieldset", { className: "spd-autosalvage", children: [
    /* @__PURE__ */ e.jsx("legend", { children: "Smart auto-pickup filters" }),
    /* @__PURE__ */ e.jsxs("label", { className: "spd-check", children: [
      /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: t.gold, onChange: (n) => l({ gold: n.target.checked }) }),
      " Gold"
    ] }),
    /* @__PURE__ */ e.jsxs("label", { className: "spd-check", children: [
      /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: t.arrows, onChange: (n) => l({ arrows: n.target.checked }) }),
      " Arrows & thrown"
    ] }),
    /* @__PURE__ */ e.jsxs("label", { className: "spd-check", children: [
      /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: t.oilFlasks, onChange: (n) => l({ oilFlasks: n.target.checked }) }),
      " Oil flasks"
    ] }),
    /* @__PURE__ */ e.jsxs("label", { className: "spd-check", children: [
      /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: t.promptGearUpgrades, onChange: (n) => l({ promptGearUpgrades: n.target.checked }) }),
      " Prompt on gear upgrades"
    ] }),
    /* @__PURE__ */ e.jsxs("label", { className: "spd-check", children: [
      /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: t.promptUnreadScrolls, onChange: (n) => l({ promptUnreadScrolls: n.target.checked }) }),
      " Prompt on unread scrolls"
    ] })
  ] });
}, Ue = ({ engine: a, onChange: s }) => {
  const t = a.state.hero, l = (n) => {
    const r = n ? [t.equipment.weapon, t.equipment.ring, ...t.inventory].find((i) => i?.id === n) : void 0;
    return r ? a.getDisplayName(r) : "";
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-loadouts", role: "group", "aria-label": "Weapon and ring sets", children: [0, 1].map((n) => {
    const r = t.loadouts?.[n], i = !!r && r.weaponId === (t.equipment.weapon?.id ?? null) && r.offhandId === (t.equipment.ring?.id ?? null), c = r ? [l(r.weaponId), l(r.offhandId)].filter(Boolean).join(" + ") || "Bare hands" : "Empty";
    return /* @__PURE__ */ e.jsxs("div", { className: "spd-loadout", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-loadout-name", children: [
        /* @__PURE__ */ e.jsxs("b", { children: [
          "Set ",
          n + 1
        ] }),
        " ",
        c
      ] }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
        a.saveLoadout(n), s();
      }, "aria-label": `Save what you wear as set ${n + 1}`, children: "Save" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: !r || i, onClick: () => {
        a.quickSwapLoadout(n), s();
      }, "aria-label": `Wear set ${n + 1}`, children: i ? "Worn" : "Wear" })
    ] }, n);
  }) });
};
function De(a, s, t) {
  const l = y(a), n = y({ ...a, equipment: { ...a.equipment, weapon: s } }), r = t.filter((c) => !c.isAlly && c.hp > 0 && Math.max(Math.abs(c.x - a.x), Math.abs(c.y - a.y)) <= 1), i = r.some((c) => n > c.attackDelay * ie(c.statuses) + 1e-6);
  return { current: l, candidate: n, hasAdjacentEnemy: r.length > 0, mayActTwice: i };
}
const Te = (a) => ["weapon", "armor", "ring", "wand"].includes(a.category) && a.templateId !== "spirit_bow" && !a.templateId.startsWith("artifact_"), Me = ({ engine: a, item: s, worn: t = !1, evaluation: l, price: n, copies: r = 1, quickslot: i = null, coop: c = !1, showUpgrade: d = !1, keyNote: x = "", brief: o = !1, headless: g = !1 }) => {
  const h = a.state.hero, u = a.isItemIdentified(s), C = l && l.verdict !== "none" ? s.junk ? "junk" : l.verdict : null, E = h.equipment, j = s.category === "weapon" ? E.weapon : s.category === "armor" ? E.armor : s.category === "ring" ? E.ring : null, w = s.category === "weapon" || s.category === "armor", b = w ? q(s) : null, D = u ? s : { ...s, level: 0 }, k = s.category === "weapon" ? De(h, s, a.getVisibleEnemies()) : null, N = de(s), v = oe(s), R = !t && !o ? be(h, D) : [], L = o ? null : he(s.templateId, h.heroClass), J = o ? [] : pe(h, s), T = s.category === "weapon" ? S(D) : s.category === "armor" ? O(D) : null;
  return /* @__PURE__ */ e.jsxs("div", { className: "tw-item", style: Ne(s), children: [
    !g && /* @__PURE__ */ e.jsxs("div", { className: "tw-item-head", children: [
      /* @__PURE__ */ e.jsx("span", { className: "tw-item-icon", children: /* @__PURE__ */ e.jsx(xe, { item: s, displayColor: a.getItemDisplayColor(s), size: 44 }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "tw-item-title", children: [
        /* @__PURE__ */ e.jsxs("h4", { className: "spd-rar-name", children: [
          a.getDisplayName(s),
          s.quantity > 1 ? ` ×${s.quantity}` : ""
        ] }),
        s.title && u && /* @__PURE__ */ e.jsx("span", { className: "tw-item-base", children: s.name }),
        /* @__PURE__ */ e.jsxs("div", { className: "tw-item-meta", children: [
          /* @__PURE__ */ e.jsx(ve, { item: s }),
          /* @__PURE__ */ e.jsx("span", { children: ue(s) }),
          t && /* @__PURE__ */ e.jsx("span", { className: "tw-item-worn", children: "Equipped" }),
          r > 1 && /* @__PURE__ */ e.jsxs("span", { children: [
            r,
            " identical"
          ] }),
          i !== null && /* @__PURE__ */ e.jsxs("span", { children: [
            "Slot ",
            i
          ] }),
          n && /* @__PURE__ */ e.jsxs("span", { className: "tw-item-price", children: [
            n.label,
            " ",
            /* @__PURE__ */ e.jsx(A, { name: "gold", size: 13 }),
            " ",
            n.gold
          ] })
        ] })
      ] })
    ] }),
    (s.cursed && s.cursedKnown || !u) && /* @__PURE__ */ e.jsxs("p", { className: `tw-item-alert ${s.cursed && s.cursedKnown ? "is-curse" : ""}`, children: [
      /* @__PURE__ */ e.jsx(A, { name: s.cursed && s.cursedKnown ? "skull" : "help", size: 15 }),
      /* @__PURE__ */ e.jsx("span", { children: s.cursed && s.cursedKnown ? "Cursed: once worn it stays on until the curse is lifted." : w || s.category === "ring" ? "Unidentified: its level and properties are hidden. Compared here as +0." : "Unidentified: use it, or read a Scroll of Identify, to learn what it does." })
    ] }),
    C && /* @__PURE__ */ e.jsxs("div", { className: `tw-item-verdict spd-verdict-${G[C].tone}`, children: [
      /* @__PURE__ */ e.jsx(Ie, { verdict: C }),
      s.junk && l.verdict !== "junk" && /* @__PURE__ */ e.jsx("span", { children: " You marked it." }),
      l.reasons.length > 0 && /* @__PURE__ */ e.jsxs("span", { children: [
        " ",
        l.reasons.join(" ")
      ] })
    ] }),
    !t && l && l.deltas.length > 0 ? /* @__PURE__ */ e.jsx(Se, { ev: l, wornName: j ? a.getDisplayName(j) : void 0 }) : T ? /* @__PURE__ */ e.jsxs("dl", { className: "tw-item-stats", children: [
      /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsx("dt", { children: s.category === "weapon" ? "Damage" : "Armor" }),
        /* @__PURE__ */ e.jsxs("dd", { children: [
          T.min,
          "–",
          T.max
        ] })
      ] }),
      b !== null && /* @__PURE__ */ e.jsxs("div", { className: h.strength < b ? "is-short" : "", children: [
        /* @__PURE__ */ e.jsx("dt", { children: "Strength" }),
        /* @__PURE__ */ e.jsxs("dd", { children: [
          b,
          h.strength < b ? ` (you have ${h.strength})` : ""
        ] })
      ] }),
      k && /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsx("dt", { children: "Attack time" }),
        /* @__PURE__ */ e.jsx("dd", { children: k.candidate.toFixed(2) })
      ] })
    ] }) : null,
    !t && w && /* @__PURE__ */ e.jsx(Ce, { item: s, rival: j, known: u, rivalKnown: !!(j && a.isItemIdentified(j)) }),
    (s.maxCharges ?? 0) > 0 && s.templateId !== "spirit_bow" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("p", { className: "tw-item-charges", children: [
        "Charges ",
        /* @__PURE__ */ e.jsx(ge, { n: s.charges ?? 0, max: s.maxCharges }),
        " ",
        /* @__PURE__ */ e.jsxs("b", { children: [
          s.charges ?? 0,
          "/",
          s.maxCharges
        ] })
      ] }),
      s.category === "wand" && !a.getFloor().plainSenses && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: je(h, s) ? "Attuned: gathers charge as you go." : `Not attuned: keeps what it holds. Only ${U(h) === 1 ? "one wand gathers" : `${U(h)} wands gather`} charge: your best, unless you attune another.` })
    ] }),
    (N || v || s.edges?.length || u && (s.enchant || s.glyph) || s.hasSeal) && /* @__PURE__ */ e.jsxs("ul", { className: "tw-item-props", children: [
      u && s.enchant && /* @__PURE__ */ e.jsxs("li", { className: "is-magic", children: [
        /* @__PURE__ */ e.jsx("b", { children: s.enchant }),
        " ",
        F[s.enchant] ?? ""
      ] }),
      u && s.glyph && /* @__PURE__ */ e.jsxs("li", { className: "is-magic", children: [
        /* @__PURE__ */ e.jsx("b", { children: s.glyph }),
        " ",
        F[s.glyph] ?? ""
      ] }),
      (s.edges ?? []).map((p) => {
        const _ = me.get(p);
        return _ ? /* @__PURE__ */ e.jsxs("li", { className: "is-magic", children: [
          /* @__PURE__ */ e.jsx("b", { children: _.name }),
          " ",
          _.text
        ] }, p) : null;
      }),
      N && /* @__PURE__ */ e.jsxs("li", { children: [
        /* @__PURE__ */ e.jsx("b", { children: N.name }),
        " ",
        N.text
      ] }),
      v && /* @__PURE__ */ e.jsxs("li", { children: [
        /* @__PURE__ */ e.jsx("b", { children: M[v].label }),
        " ",
        M[v].text
      ] }),
      s.hasSeal && /* @__PURE__ */ e.jsxs("li", { children: [
        /* @__PURE__ */ e.jsx("b", { children: "Aegis Sigil" }),
        " Set into this armor."
      ] })
    ] }),
    /* @__PURE__ */ e.jsx($e, { item: s, known: u, hero: h, floor: a.getFloor(), worn: t }),
    !o && /* @__PURE__ */ e.jsx(Ee, { item: s, known: u, hero: h, isKnown: (p) => a.isItemIdentified(p) }),
    !t && !c && k?.hasAdjacentEnemy && !o && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: k.mayActTwice ? "At this speed a nearby foe may act twice between your attacks." : "No nearby foe is fast enough to act twice between these attacks." }),
    d && u && Te(s) && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", "data-testid": "upgrade-preview", children: [
      "One upgrade: ",
      we(h, s).join(" · ")
    ] }),
    (u || !w) && /* @__PURE__ */ e.jsx("p", { className: "tw-item-desc", children: u ? s.description : a.getPartialClue(s.templateId) ? `Clue: ${a.getPartialClue(s.templateId)}` : "" }),
    J.map((p) => /* @__PURE__ */ e.jsxs("p", { className: "tw-item-synergy", children: [
      /* @__PURE__ */ e.jsx("b", { children: p.name }),
      " ",
      p.desc
    ] }, p.id)),
    L && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", "data-testid": "class-reading", children: /* @__PURE__ */ e.jsxs("em", { children: [
      "As a ",
      fe[h.heroClass].name,
      ", you notice: ",
      L
    ] }) }),
    ye(s) && !o && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line spd-pouch-note", children: [
      x ? `${x} ` : "",
      "Rides in your belt pouch: no backpack slot, and always picked up."
    ] }),
    R.length > 0 && /* @__PURE__ */ e.jsxs("details", { className: "spd-trial", "data-testid": "gear-trial", children: [
      /* @__PURE__ */ e.jsx("summary", { children: "Try it out (takes no time)" }),
      /* @__PURE__ */ e.jsxs("table", { children: [
        /* @__PURE__ */ e.jsx("thead", { children: /* @__PURE__ */ e.jsxs("tr", { children: [
          /* @__PURE__ */ e.jsx("th", { scope: "col", children: "In your hands" }),
          /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Now" }),
          /* @__PURE__ */ e.jsx("th", { scope: "col", children: "With this" })
        ] }) }),
        /* @__PURE__ */ e.jsx("tbody", { children: R.map((p) => /* @__PURE__ */ e.jsxs("tr", { children: [
          /* @__PURE__ */ e.jsx("th", { scope: "row", children: p.label }),
          /* @__PURE__ */ e.jsx("td", { children: p.now }),
          /* @__PURE__ */ e.jsxs("td", { className: p.better ? "is-better" : "is-worse", children: [
            p.better ? "▲" : "▼",
            " ",
            p.then
          ] })
        ] }, p.label)) })
      ] })
    ] })
  ] });
};
export {
  We as A,
  Le as B,
  Me as I,
  Ue as L,
  ve as R,
  Ie as V,
  Fe as W,
  z as a,
  qe as b,
  Pe as c,
  I as i,
  Re as p,
  Ne as r,
  we as u
};
