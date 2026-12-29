<<<<<<<< HEAD:static/games/torchworn-chunk-PartyCommand-DQSXof5u.js
import { r as x, j as e } from "./torchworn-chunk-react-XGxoARbO.js";
import { i as j, a as g, O as f, P as y, b as u, R as w, r as N, c as v, f as $, e as M } from "./torchworn-chunk-IconText-C2Nxdu-0.js";
import "./torchworn-chunk-gameNightEntry-C2z0W-8K.js";
========
import { r as x, j as e } from "./shattered-chunk-react-XGxoARbO.js";
import { i as j, a as g, O as f, P as y, b as u, R as w, r as N, c as v, f as $, e as M } from "./shattered-chunk-IconText-Ddh2RRbh.js";
import "./shattered-chunk-gameNightEntry-DPpmR1q2.js";
>>>>>>>> origin/torchworn-1.11.1-proof:static/games/shattered-chunk-PartyCommand-CS-WwMvP.js
const E = ["turn", "away", "recovering", "stairs", "draft", "downed", "fallen"], R = {
  turn: "for somebody to choose their action",
  away: "for somebody who had put the game down",
  recovering: "for their own slower action to finish",
  stairs: "at the stairs for the others",
  draft: "for the others to pick a reward",
  downed: "to be helped up",
  fallen: "to come back after falling"
}, S = (s) => E.filter((r) => (s.causes[r] ?? 0) > 0).sort((r, n) => s.causes[n] - s.causes[r])[0];
function T(s, r) {
  const n = r.x - s.x, i = r.y - s.y, a = Math.max(Math.abs(n), Math.abs(i));
  if (a === 0) return "·";
  const o = Math.abs(n) * 2 < Math.abs(i) ? 0 : Math.sign(n), l = Math.abs(i) * 2 < Math.abs(n) ? 0 : Math.sign(i);
  return `${a}${{
    "0,-1": "↑",
    "1,-1": "↗",
    "1,0": "→",
    "1,1": "↘",
    "0,1": "↓",
    "-1,1": "↙",
    "-1,0": "←",
    "-1,-1": "↖"
  }[`${o},${l}`] ?? ""}`;
}
function C(s, r) {
  const n = r.botState?.orderId;
  if (!n) return null;
  const i = s.orders?.find((a) => a.id === n);
  return i ? `${f[i.kind].icon} ${f[i.kind].label}` : null;
}
function b(s) {
  const r = w[N(s)], n = s.personality && u[s.personality] ? u[s.personality] : u.balanced;
  return { role: r.label, personality: n.label, icon: n.icon, title: `${r.label}: ${r.blurb}
${n.label}: ${n.blurb}` };
}
const L = ({ state: s, myId: r, onPickTarget: n, onOrder: i, onCancel: a, onPersonality: o }) => {
  const l = s.heroOrder.map((t) => s.heroes[t]).filter((t) => t && t.isBot && !t.dead), [d, p] = x.useState(""), h = l.find((t) => t.id === d), c = (s.orders ?? []).filter((t) => t.issuerId === r);
  return l.length === 0 ? null : /* @__PURE__ */ e.jsxs("div", { className: "spd-orders", role: "group", "aria-label": "Orders to the party's bots", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-orders-to", role: "radiogroup", "aria-label": "Order goes to", children: [
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: `spd-btn spd-order-chip${d === "" ? " spd-btn-accent" : ""}`,
          role: "radio",
          "aria-checked": d === "",
          onClick: () => p(""),
          children: "All bots"
        }
      ),
      l.map((t) => /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: `spd-btn spd-order-chip${d === t.id ? " spd-btn-accent" : ""}`,
          role: "radio",
          "aria-checked": d === t.id,
          title: b(t).title,
          onClick: () => p(t.id),
          children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-party-dot", style: { background: t.color } }),
            t.playerName.replace(/\s*\(Bot\)$/, "").split(" ")[0]
          ]
        },
        t.id
      ))
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-order-grid", children: g.map((t) => {
      const m = f[t];
      return /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: "spd-btn spd-order-btn",
          title: m.hint,
          "aria-label": `Order: ${m.label}${m.target !== "none" ? " (then tap the map)" : ""}`,
          onClick: () => m.target === "none" ? i(t, d || void 0) : n(t, d || void 0),
          children: [
            /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: m.icon }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-order-label", children: m.label })
          ]
        },
        t
      );
    }) }),
    h && /* @__PURE__ */ e.jsxs("div", { className: "spd-orders-persona", role: "radiogroup", "aria-label": `${h.playerName}'s personality`, children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
        b(h).role,
        " ·"
      ] }),
      y.map((t) => /* @__PURE__ */ e.jsx(
        "button",
        {
          className: `spd-btn spd-persona-btn${(h.personality ?? "balanced") === t ? " spd-btn-accent" : ""}`,
          role: "radio",
          "aria-checked": (h.personality ?? "balanced") === t,
          title: `${u[t].label}: ${u[t].blurb}`,
          "aria-label": u[t].label,
          onClick: () => o(h.id, t),
          children: u[t].icon
        },
        t
      ))
    ] }),
    c.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-orders-standing", children: [
      /* @__PURE__ */ e.jsx("span", { children: c.map((t) => `${f[t.kind].icon} ${f[t.kind].label}`).join(" · ") }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-order-chip", onClick: a, children: "Call off" })
    ] })
  ] });
}, k = {
  stairs: "🪜",
  danger: "⚠️",
  downed: "🩹",
  help: "🆘",
  objective: "💠",
  request: "🗨️",
  order: "📯"
}, B = ({
  alerts: s,
  myId: r,
  onAlert: n
}) => {
  const i = x.useRef(null), [a, o] = x.useState([]);
  return x.useEffect(() => {
    const l = s ?? [], d = l.reduce((c, t) => Math.max(c, t.id), 0);
    if (i.current === null) {
      i.current = d;
      return;
    }
    const p = l.filter((c) => c.id > (i.current ?? 0) && !(c.kind === "order" && c.heroId === r));
    if (i.current = Math.max(i.current, d), p.length === 0) return;
    for (const c of p) n?.(c);
    const h = Date.now();
    o((c) => [...c.filter((t) => t.until > h), ...p.map((t) => ({ ...t, until: h + 4200 }))].slice(-3));
  }, [s, r, n]), x.useEffect(() => {
    if (a.length === 0) return;
    const l = window.setTimeout(() => {
      const d = Date.now();
      o((p) => p.filter((h) => h.until > d));
    }, 900);
    return () => window.clearTimeout(l);
  }, [a]), a.length === 0 ? null : /* @__PURE__ */ e.jsx("div", { className: "spd-party-alerts", "aria-live": "polite", children: a.map((l) => /* @__PURE__ */ e.jsxs("div", { className: `spd-party-alert spd-party-alert-${l.kind}`, children: [
    /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: j(k[l.kind]) }),
    " ",
    l.text
  ] }, l.id)) });
};
function P(s) {
  const r = s.partyObjective;
  if (!r || r.depth !== s.currentDepth) return null;
  const n = r.shards.filter((i) => i.found).length;
  return r.done ? "💠 Relic restored" : `💠 Relic shards ${n}/${r.shards.length}`;
}
const O = ({ waited: s }) => {
  const r = S(s), n = Math.round(s.minutes);
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", style: { textAlign: "center" }, "data-testid": "party-waited", children: [
    n,
    " minute",
    n === 1 ? "" : "s",
    " together. ",
    s.share < 0.01 || !r ? "Nobody waited." : `Each of you waited ${Math.round(s.share * 100)}% of the time, mostly ${R[r]}.`
  ] });
}, _ = ({ state: s }) => {
  const r = v(s), n = $(s), i = s.heroOrder.map((a) => s.heroes[a]).filter(Boolean);
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-coop-summary", "data-testid": "coop-summary", children: [
    /* @__PURE__ */ e.jsx("div", { className: "spd-coop-awards", children: r.map((a) => {
      const o = s.heroes[a.heroId];
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-coop-award", children: [
        /* @__PURE__ */ e.jsx("span", { className: "spd-coop-award-icon", "aria-hidden": "true", children: a.icon }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("b", { style: { color: o?.color }, children: o?.playerName }),
          " — ",
          a.title,
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: a.detail })
        ] })
      ] }, a.heroId);
    }) }),
    i.length > 1 && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", style: { textAlign: "center" }, children: [
      "Fellowship ",
      n,
      "/100 — rescues, shared items, healing and shielding count as much as damage"
    ] }),
    s.waited && /* @__PURE__ */ e.jsx(O, { waited: s.waited }),
    /* @__PURE__ */ e.jsxs("details", { className: "spd-floor-table", children: [
      /* @__PURE__ */ e.jsx("summary", { children: "Who did what" }),
      /* @__PURE__ */ e.jsxs("table", { children: [
        /* @__PURE__ */ e.jsx("thead", { children: /* @__PURE__ */ e.jsxs("tr", { children: [
          /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Hero" }),
          /* @__PURE__ */ e.jsx("th", { scope: "col", title: "Damage dealt", children: "Dmg" }),
          /* @__PURE__ */ e.jsx("th", { scope: "col", title: "Damage taken off allies (Vanguard guard)", children: "Guard" }),
          /* @__PURE__ */ e.jsx("th", { scope: "col", title: "Healing and shields given", children: "Heal" }),
          /* @__PURE__ */ e.jsx("th", { scope: "col", title: "Allies rescued", children: "Rescues" }),
          /* @__PURE__ */ e.jsx("th", { scope: "col", title: "Foes defeated", children: "Kills" }),
          /* @__PURE__ */ e.jsx("th", { scope: "col", title: "Rooms seen first", children: "Rooms" }),
          /* @__PURE__ */ e.jsx("th", { scope: "col", title: "Secrets and traps found", children: "Finds" }),
          /* @__PURE__ */ e.jsx("th", { scope: "col", title: "Items given to teammates", children: "Shared" }),
          /* @__PURE__ */ e.jsx("th", { scope: "col", title: "Times downed", children: "Falls" })
        ] }) }),
        /* @__PURE__ */ e.jsx("tbody", { children: i.map((a) => {
          const o = s.contributions?.[a.id] ?? M();
          return /* @__PURE__ */ e.jsxs("tr", { children: [
            /* @__PURE__ */ e.jsxs("td", { style: { color: a.color }, children: [
              a.playerName.replace(/\s*\(Bot\)$/, ""),
              a.isBot ? " 🤖" : ""
            ] }),
            /* @__PURE__ */ e.jsx("td", { children: o.damageDealt }),
            /* @__PURE__ */ e.jsx("td", { children: o.damagePrevented }),
            /* @__PURE__ */ e.jsx("td", { children: o.healingGiven }),
            /* @__PURE__ */ e.jsx("td", { children: o.alliesRescued }),
            /* @__PURE__ */ e.jsx("td", { children: o.kills }),
            /* @__PURE__ */ e.jsx("td", { children: o.roomsDiscovered }),
            /* @__PURE__ */ e.jsx("td", { children: o.secretsFound + o.trapsFound }),
            /* @__PURE__ */ e.jsx("td", { children: o.itemsShared }),
            /* @__PURE__ */ e.jsx("td", { children: o.timesDowned })
          ] }, a.id);
        }) })
      ] })
    ] })
  ] });
};
function F(s, r = Date.now()) {
  if (s.turnMode !== "combat" || s.combatDeadline === null)
    return { active: !1, remainingSec: 0, urgent: !1 };
  const n = Math.max(0, Math.ceil((s.combatDeadline - r) / 1e3));
  return { active: !0, remainingSec: n, urgent: n > 0 && n <= 5 };
}
export {
  _ as CoopExpeditionSummary,
  B as PartyAlerts,
  L as PartyOrdersPanel,
  O as WaitedLine,
  T as allyBearing,
  b as botIdentity,
  C as botOrderTag,
  F as getCombatTimerState,
  P as objectiveLine
};
