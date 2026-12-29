<<<<<<<< HEAD:static/games/torchworn-chunk-CoopPartyPanel-C-pHSUhB.js
import { j as s } from "./torchworn-chunk-react-XGxoARbO.js";
import { U as f, dV as F, dW as d, dX as N, dY as v, dZ as B, af as _ } from "./torchworn-chunk-gameNightEntry-C2z0W-8K.js";
import { i as g } from "./torchworn-chunk-IconText-C2Nxdu-0.js";
import { objectiveLine as k, allyBearing as D, botIdentity as M, botOrderTag as E } from "./torchworn-chunk-PartyCommand-DQSXof5u.js";
========
import { j as s } from "./shattered-chunk-react-XGxoARbO.js";
import { U as f, dV as F, dW as d, dX as N, dY as v, dZ as B, af as _ } from "./shattered-chunk-gameNightEntry-DPpmR1q2.js";
import { i as g } from "./shattered-chunk-IconText-Ddh2RRbh.js";
import { objectiveLine as k, allyBearing as D, botIdentity as M, botOrderTag as E } from "./shattered-chunk-PartyCommand-CS-WwMvP.js";
>>>>>>>> origin/torchworn-1.11.1-proof:static/games/shattered-chunk-CoopPartyPanel-Crx-82Ba.js
function H(a) {
  switch (a) {
    case "combat":
      return "Fighting";
    case "retreat":
      return "Retreating";
    case "rescue":
      return "Rescuing";
    case "heal":
      return "Healing";
    case "loot":
      return "Looting";
    case "explore":
      return "Exploring";
    case "regroup":
      return "Regrouping";
    case "stairs":
      return "To Stairs";
    case "yield":
      return "Yielding";
    case "support":
      return "Supporting";
    case "order":
      return "On orders";
    case "wait":
      return "Guarding";
    default:
      return "Active";
  }
}
const Y = ({
  coopState: a,
  exitPos: p,
  mySeatId: t,
  myCoopId: i,
  myCoopHero: c,
  spectating: w,
  partyInspectId: b,
  onToggleInspect: R,
  onShowMap: T,
  onOpenTrade: $,
  onLeadHero: y,
  isMate: L
}) => {
  const o = a.heroOrder.map((n) => a.heroes[n]).filter((n) => n && !n.dead), u = p ? o.filter((n) => Math.max(Math.abs(n.x - p.x), Math.abs(n.y - p.y)) <= 2).length : 0, O = a.settings.lootMode === "round_robin" ? "Round-Robin" : a.settings.lootMode === "shared_pool" ? "Free-for-All · shared resources" : "Free-for-All", x = a.heroOrder.map((n) => a.heroes[n]).filter((n) => n && !n.dead && !n.downed), j = a.settings.lootMode === "round_robin" && x.length ? x[a.lootRoundRobinIdx % x.length] : null;
  return /* @__PURE__ */ s.jsxs("div", { className: "spd-card spd-party-list", children: [
    i !== t && /* @__PURE__ */ s.jsxs("div", { className: "spd-pilot", "data-testid": "pilot-banner", role: "status", children: [
      /* @__PURE__ */ s.jsxs("span", { children: [
        "Leading ",
        /* @__PURE__ */ s.jsx("b", { children: c?.playerName })
      ] }),
      /* @__PURE__ */ s.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "pilot-stop", onClick: () => y(null), children: a.heroes[t]?.dead ? "Stop leading" : "Back to your hero" }),
      /* @__PURE__ */ s.jsx("span", { className: "spd-pilot-sub", children: a.turnMode === "combat" && a.eligibleHeroIds?.includes(t) && !a.intents[t] ? "Your own hero has not acted yet this round." : "They get their hero back when they return." })
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "spd-party-meta", children: [
      /* @__PURE__ */ s.jsxs("span", { children: [
        "Loot: ",
        /* @__PURE__ */ s.jsx("b", { style: { color: "#e8d5a8" }, children: O })
      ] }),
      j && /* @__PURE__ */ s.jsxs("span", { title: "The next eligible member with room receives the item.", children: [
        "Next: ",
        j.playerName,
        " (if space)"
      ] }),
      k(a) && /* @__PURE__ */ s.jsx("span", { style: { color: "#67e8f9", fontWeight: 700 }, "data-testid": "party-objective", children: g(k(a) ?? "", 13) }),
      u > 0 && u < o.length && /* @__PURE__ */ s.jsxs("span", { style: { color: "#2dd4bf", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 3 }, children: [
        /* @__PURE__ */ s.jsx(f, { name: "stairsDown", size: 12 }),
        " Gathering at Stairs (",
        u,
        "/",
        o.length,
        ")"
      ] }),
      o.some((n) => n.readyForStairs) && /* @__PURE__ */ s.jsx("span", { style: { color: "var(--frost-hi)", fontWeight: 700 }, children: "Descent pending" })
    ] }),
    a.heroOrder.filter((n) => n !== i && L(a, i, n)).map((n) => {
      const e = a.heroes[n], l = a.intents[n];
      if (!e) return null;
      const A = Math.max(0, Math.min(100, e.hp / Math.max(1, e.maxHp) * 100)), m = F(e), h = e.statuses.filter((r) => r.duration > 0 && !d[r.kind]?.positive);
      return /* @__PURE__ */ s.jsxs("div", { className: "spd-party-card", "data-ally-id": n, children: [
        /* @__PURE__ */ s.jsx("span", { className: "spd-party-dot", style: { background: e.color } }),
        /* @__PURE__ */ s.jsxs("div", { className: "spd-party-info", children: [
          /* @__PURE__ */ s.jsxs("div", { className: "spd-party-name-row", children: [
            /* @__PURE__ */ s.jsx(
              "button",
              {
                className: "spd-party-inspect",
                "aria-expanded": b === n,
                "aria-label": `Inspect ${e.playerName}`,
                onClick: () => R(n),
                children: e.playerName
              }
            ),
            /* @__PURE__ */ s.jsxs("span", { className: "spd-party-hp", children: [
              e.hp,
              "/",
              e.maxHp
            ] }),
            !e.dead && a.heroes[i] && /* @__PURE__ */ s.jsx("span", { className: "spd-party-bearing", title: "Distance and direction", children: D(a.heroes[i], e) }),
            e.downed ? /* @__PURE__ */ s.jsxs("span", { className: "spd-party-tag danger", children: [
              "Downed ",
              e.bleedoutTurns,
              "t"
            ] }) : e.dead ? /* @__PURE__ */ s.jsx("span", { className: "spd-party-tag", children: "Slain" }) : e.isBot ? /* @__PURE__ */ s.jsxs("span", { className: "spd-party-tag", title: `${M(e).title}
${e.botState?.lastDecisionReason ?? ""}`, children: [
              g(M(e).icon, 12),
              " ",
              g(E(a, e) ?? H(e.botState?.mode), 12)
            ] }) : e.connected ? e.readyForStairs ? /* @__PURE__ */ s.jsx("span", { className: "spd-party-tag", style: { color: "var(--frost-hi)" }, children: "At Stairs" }) : a.turnMode === "combat" && !l ? /* @__PURE__ */ s.jsx("span", { className: "spd-party-tag", children: a.eligibleHeroIds?.includes(n) ? "Choosing" : "Recovering" }) : null : /* @__PURE__ */ s.jsx("span", { className: "spd-party-tag", children: e.pilotedBy ? `Led by ${a.heroes[e.pilotedBy]?.playerName ?? "a friend"}` : "Offline (AI)" })
          ] }),
          /* @__PURE__ */ s.jsx("div", { className: "spd-party-hp-track", children: /* @__PURE__ */ s.jsx("div", { className: "spd-party-hp-fill", style: { width: `${A}%` } }) }),
          !e.dead && /* @__PURE__ */ s.jsxs("div", { className: "spd-party-conditions", children: [
            /* @__PURE__ */ s.jsxs(
              "span",
              {
                className: m <= B ? "spd-party-torch-low" : "",
                title: `Torch ${N(e)} · ${Math.round(m / v * 100)}% fuel`,
                children: [
                  "Torch ",
                  N(e) === "doused" ? "out" : `${Math.round(m / v * 100)}%`
                ]
              }
            ),
            h.slice(0, 2).map((r) => /* @__PURE__ */ s.jsx(
              "span",
              {
                className: "spd-party-condition",
                title: `${d[r.kind]?.label ?? r.kind}: ${r.duration} turns`,
                children: d[r.kind]?.code ?? r.kind
              },
              r.kind
            )),
            h.length > 2 && /* @__PURE__ */ s.jsxs("span", { title: h.map((r) => d[r.kind]?.label ?? r.kind).join(", "), children: [
              "+",
              h.length - 2
            ] })
          ] }),
          b === n && /* @__PURE__ */ s.jsxs("div", { className: "spd-party-details", children: [
            /* @__PURE__ */ s.jsxs("span", { children: [
              "Level ",
              e.level,
              " ",
              _[e.heroClass].name,
              " · Floor ",
              a.currentDepth,
              " · ",
              e.x,
              ",",
              " ",
              e.y
            ] }),
            e.statuses.filter((r) => r.duration > 0).map((r) => /* @__PURE__ */ s.jsxs("span", { children: [
              d[r.kind]?.label ?? r.kind,
              " (",
              r.duration,
              ")"
            ] }, r.kind)),
            /* @__PURE__ */ s.jsxs("div", { className: "spd-action-row", children: [
              /* @__PURE__ */ s.jsx("button", { className: "spd-btn", onClick: T, children: "Show map" }),
              !w && !e.dead && /* @__PURE__ */ s.jsx(
                "button",
                {
                  className: "spd-btn",
                  disabled: !c || Math.max(Math.abs(e.x - c.x), Math.abs(e.y - c.y)) > 2,
                  title: "Move within two tiles to share an item",
                  onClick: $,
                  children: "Trade"
                }
              ),
              !a.match && a.heroes[t] && !e.isBot && !e.connected && !e.dead && (!e.pilotedBy || e.pilotedBy === t) && i === t && /* @__PURE__ */ s.jsxs(
                "button",
                {
                  className: "spd-btn",
                  "data-testid": `pilot-${n}`,
                  title: "Play this hero until they come back",
                  onClick: () => y(n),
                  children: [
                    "Lead ",
                    e.playerName
                  ]
                }
              )
            ] })
          ] })
        ] }),
        l && /* @__PURE__ */ s.jsxs("span", { className: `spd-party-intent ${l.confirmed ? "ready" : ""}`, children: [
          /* @__PURE__ */ s.jsx(f, { name: l.confirmed ? "check" : "wait", size: 11 }),
          " ",
          l.label
        ] })
      ] }, n);
    })
  ] });
};
export {
  Y as CoopPartyPanel,
  H as botModeLabel
};
