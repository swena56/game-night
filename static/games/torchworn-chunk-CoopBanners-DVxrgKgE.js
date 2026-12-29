<<<<<<<< HEAD:static/games/torchworn-chunk-CoopBanners-DVxrgKgE.js
import { j as e } from "./torchworn-chunk-react-XGxoARbO.js";
import { O as f } from "./torchworn-chunk-IconText-C2Nxdu-0.js";
import { PartyOffers as J } from "./torchworn-chunk-CoopTeamwork-BGfQ1RMX.js";
import { MatchBar as K, EliminatedBanner as Q, MatchResults as V } from "./torchworn-chunk-MatchHud-uNflwM8X.js";
import { getCombatTimerState as X } from "./torchworn-chunk-PartyCommand-DQSXof5u.js";
import { U as m } from "./torchworn-chunk-gameNightEntry-C2z0W-8K.js";
========
import { j as e } from "./shattered-chunk-react-XGxoARbO.js";
import { O as f } from "./shattered-chunk-IconText-Ddh2RRbh.js";
import { PartyOffers as J } from "./shattered-chunk-CoopTeamwork-Dvc3259v.js";
import { MatchBar as K, EliminatedBanner as Q, MatchResults as V } from "./shattered-chunk-MatchHud-CteUEhzt.js";
import { getCombatTimerState as X } from "./shattered-chunk-PartyCommand-CS-WwMvP.js";
import { U as m } from "./shattered-chunk-gameNightEntry-DPpmR1q2.js";
>>>>>>>> origin/torchworn-1.11.1-proof:static/games/shattered-chunk-CoopBanners-CvyOGDiS.js
const se = ({
  coopState: n,
  coopLobby: x,
  coopClient: i,
  coopConnected: p,
  myCoopId: E,
  spectating: O,
  modal: I,
  countdownSec: N,
  planCombatActions: t,
  onTogglePlanCombat: C,
  confirmingIntent: L,
  onConfirmCombatIntent: U,
  orderMode: c,
  onCancelOrderMode: W,
  pingMode: v,
  onCancelPingMode: D,
  matchResultsClosed: k,
  onSetMatchResultsClosed: y,
  autoCoop: Y,
  gnRoom: h,
  afterMatchBusy: w,
  onSetAfterMatchBusy: b,
  onRematch: T,
  onOpenRoomResults: $,
  onOpenCoopModal: _,
  onDispatchCoop: H,
  onStartSpiritSpark: P,
  onToast: q
}) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
  n && n.turnMode === "combat" && (!n.match || n.match.winnerTeam === null) && (() => {
    const l = E, r = n.heroes[l], a = n.heroOrder.map((s) => n.heroes[s]).filter((s) => !!(s && !s.dead && !s.downed)), o = n.eligibleHeroIds && n.eligibleHeroIds.length > 0 ? n.eligibleHeroIds : a.map((s) => s.id), B = new Set(o), d = a.filter((s) => B.has(s.id)), j = B.has(l), g = !!n.intents[l]?.confirmed, u = n.intents[l], F = d.filter((s) => n.intents[s.id]?.confirmed).length, R = d.filter((s) => !n.intents[s.id]?.confirmed && s.id !== l).map((s) => s.playerName);
    return /* @__PURE__ */ e.jsxs("div", { className: "spd-target-banner spd-coop-combat-banner", "data-testid": "coop-combat-banner", children: [
      /* @__PURE__ */ e.jsxs("span", { className: `spd-combat-pill${!g && X(n).urgent ? " urgent" : ""}`, children: [
        /* @__PURE__ */ e.jsx(m, { name: "sword", size: 14 }),
        " Combat · R",
        n.turnId + 1,
        N !== null ? ` · ${N}s` : ""
      ] }),
      /* @__PURE__ */ e.jsxs("span", { className: "spd-combat-readiness", title: `${F} of ${d.length} eligible party members ready`, children: [
        d.map((s) => {
          const z = !!n.intents[s.id]?.confirmed, G = s.isBot ? "Bot" : s.connected ? "Player" : "Offline";
          return /* @__PURE__ */ e.jsx(
            "span",
            {
              className: `spd-ready-dot ${z ? "ready" : ""}`,
              title: `${s.playerName} (${G}): ${z ? n.intents[s.id]?.label ?? "Ready" : "Selecting"}`
            },
            s.id
          );
        }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-ready-count", children: [
          F,
          "/",
          d.length
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(
        "span",
        {
          className: "spd-hint-line",
          style: {
            color: g ? "var(--venom-hi)" : j ? "var(--gold-hi)" : "var(--frost-hi)",
            display: "inline-flex",
            alignItems: "center",
            gap: 4
          },
          children: r?.downed ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx("span", { children: "Downed — awaiting revival" }),
            !n.match && P && (() => {
              const s = Math.max(0, 3 - (n.turnId - (r.spiritSparkTurn ?? -99)));
              return /* @__PURE__ */ e.jsxs(
                "button",
                {
                  className: "spd-btn spd-btn-sm spd-btn-accent",
                  "data-testid": "spirit-spark-btn",
                  disabled: s > 0,
                  title: "Shield an adjacent ally (+2) or light a 2-tile area (3-turn cooldown)",
                  onClick: P,
                  children: [
                    "✨ ",
                    s > 0 ? `Spirit Spark (${s}t)` : "Spirit Spark"
                  ]
                }
              );
            })()
          ] }) : r?.dead ? "Fallen — spectating party" : r ? j ? g ? R.length > 0 ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(m, { name: "check", size: 13 }),
            " Locked In · Waiting for ",
            R.join(", ")
          ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(m, { name: "check", size: 13 }),
            " Resolving round…"
          ] }) : t && u ? `Planning: ${u.label}` : t ? "Choose an action to plan" : "Your Turn — Select action or Wait" : "Recovering — next round" : "Spectating"
        }
      ),
      r && !r.dead && !r.downed && !r.eliminated && j && !g && /* @__PURE__ */ e.jsxs("span", { className: "spd-combat-plan-controls", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-pressed": t, onClick: C, children: t ? "Planning" : "Plan" }),
        t && u && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-accent",
            disabled: L || !p,
            onClick: U,
            children: "Confirm"
          }
        )
      ] })
    ] });
  })(),
  n && !O && i && /* @__PURE__ */ e.jsx(J, { state: n, myId: i.playerId, send: H }),
  n?.match && i && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx(
      K,
      {
        state: n,
        myId: i.playerId,
        onTorch: (l) => H({ type: "torch", lit: l })
      }
    ),
    /* @__PURE__ */ e.jsx(Q, { state: n, myId: i.playerId })
  ] }),
  n?.match && n.match.winnerTeam !== null && !k && i && I === "none" && /* @__PURE__ */ e.jsx(
    V,
    {
      state: n,
      myId: i.playerId,
      onClose: () => y(!0),
      onRoomResults: h?.phase === "over" && $ ? () => {
        y(!0), $();
      } : void 0,
      next: (() => {
        if (Y) {
          const a = h?.phase === "over";
          return {
            isHost: !!h?.isHost,
            hostName: h?.hostName,
            ready: a,
            busy: w,
            onRematch: T ? () => {
              b(!0), T(), window.setTimeout(() => b(!1), 4e3);
            } : void 0,
            lobbyLabel: ""
          };
        }
        const l = !!x?.players.some((a) => a.isHost && a.playerId === i.playerId), r = (a) => {
          b(!0), i.afterMatch(a).then((o) => {
            b(!1), o.ok ? a === "lobby" && _() : q({ text: o.error ?? "Could not start the next match.", tone: "warn" });
          });
        };
        return {
          isHost: l,
          hostName: x?.players.find((a) => a.isHost)?.name,
          ready: x?.phase === "over",
          busy: w,
          onRematch: () => r("rematch"),
          onLobby: () => r("lobby"),
          lobbyLabel: "Change teams / mode"
        };
      })()
    }
  ),
  n?.match && n.match.winnerTeam !== null && k && I === "none" && /* @__PURE__ */ e.jsx(
    "button",
    {
      className: "spd-btn spd-btn-accent spd-match-reopen",
      "data-testid": "match-reopen",
      onClick: () => y(!1),
      children: "Results & next match"
    }
  ),
  c && /* @__PURE__ */ e.jsxs("div", { className: "spd-target-banner spd-ping-banner", "data-testid": "order-banner", children: [
    /* @__PURE__ */ e.jsxs("span", { children: [
      f[c.kind].icon,
      " ",
      f[c.kind].target === "enemy" ? "Tap a foe" : "Tap a spot",
      " for:",
      " ",
      f[c.kind].label
    ] }),
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: W, children: "Cancel" })
  ] }),
  v && /* @__PURE__ */ e.jsxs("div", { className: "spd-target-banner spd-ping-banner", children: [
    /* @__PURE__ */ e.jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: 6 }, children: [
      /* @__PURE__ */ e.jsx(m, { name: "ping", size: 14 }),
      " Tap any tile to place a ",
      v.toUpperCase(),
      " ping"
    ] }),
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: D, children: "Cancel" })
  ] }),
  n && !p && n.status === "playing" && /* @__PURE__ */ e.jsxs("div", { className: "spd-target-banner spd-offline-banner", role: "status", "data-testid": "coop-offline", children: [
    /* @__PURE__ */ e.jsx(m, { name: "wait", size: 14 }),
    " Connection lost. Reconnecting… This is the party as last seen",
    n.turnMode === "combat" ? `, in round ${n.turnId + 1}` : "",
    "."
  ] })
] });
export {
  se as CoopBanners
};
