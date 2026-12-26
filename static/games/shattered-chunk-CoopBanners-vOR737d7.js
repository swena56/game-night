import { j as e } from "./shattered-chunk-react-XGxoARbO.js";
import { O as u } from "./shattered-chunk-IconText-DYdO-0tY.js";
import { PartyOffers as G } from "./shattered-chunk-CoopTeamwork-D-cOqysJ.js";
import { MatchBar as J, EliminatedBanner as K, MatchResults as Q } from "./shattered-chunk-MatchHud-BRYtI2gR.js";
import { getCombatTimerState as V } from "./shattered-chunk-PartyCommand-XIH6Fktu.js";
import { U as m } from "./shattered-chunk-gameNightEntry-CzwaHViG.js";
const ne = ({
  coopState: n,
  coopLobby: y,
  coopClient: i,
  coopConnected: p,
  myCoopId: E,
  spectating: F,
  modal: I,
  countdownSec: N,
  planCombatActions: t,
  onTogglePlanCombat: O,
  confirmingIntent: L,
  onConfirmCombatIntent: U,
  orderMode: c,
  onCancelOrderMode: C,
  pingMode: v,
  onCancelPingMode: W,
  matchResultsClosed: w,
  onSetMatchResultsClosed: x,
  autoCoop: D,
  gnRoom: h,
  afterMatchBusy: k,
  onSetAfterMatchBusy: b,
  onRematch: T,
  onOpenRoomResults: $,
  onOpenCoopModal: Y,
  onDispatchCoop: H,
  onToast: _
}) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
  n && n.turnMode === "combat" && (!n.match || n.match.winnerTeam === null) && (() => {
    const l = E, r = n.heroes[l], a = n.heroOrder.map((s) => n.heroes[s]).filter((s) => !!(s && !s.dead && !s.downed)), o = n.eligibleHeroIds && n.eligibleHeroIds.length > 0 ? n.eligibleHeroIds : a.map((s) => s.id), P = new Set(o), d = a.filter((s) => P.has(s.id)), f = P.has(l), g = !!n.intents[l]?.confirmed, j = n.intents[l], B = d.filter((s) => n.intents[s.id]?.confirmed).length, R = d.filter((s) => !n.intents[s.id]?.confirmed && s.id !== l).map((s) => s.playerName);
    return /* @__PURE__ */ e.jsxs("div", { className: "spd-target-banner spd-coop-combat-banner", "data-testid": "coop-combat-banner", children: [
      /* @__PURE__ */ e.jsxs("span", { className: `spd-combat-pill${!g && V(n).urgent ? " urgent" : ""}`, children: [
        /* @__PURE__ */ e.jsx(m, { name: "sword", size: 14 }),
        " Combat · R",
        n.turnId + 1,
        N !== null ? ` · ${N}s` : ""
      ] }),
      /* @__PURE__ */ e.jsxs("span", { className: "spd-combat-readiness", title: `${B} of ${d.length} eligible party members ready`, children: [
        d.map((s) => {
          const z = !!n.intents[s.id]?.confirmed, q = s.isBot ? "Bot" : s.connected ? "Player" : "Offline";
          return /* @__PURE__ */ e.jsx(
            "span",
            {
              className: `spd-ready-dot ${z ? "ready" : ""}`,
              title: `${s.playerName} (${q}): ${z ? n.intents[s.id]?.label ?? "Ready" : "Selecting"}`
            },
            s.id
          );
        }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-ready-count", children: [
          B,
          "/",
          d.length
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(
        "span",
        {
          className: "spd-hint-line",
          style: {
            color: g ? "var(--venom-hi)" : f ? "var(--gold-hi)" : "var(--frost-hi)",
            display: "inline-flex",
            alignItems: "center",
            gap: 4
          },
          children: r?.downed ? "Downed — awaiting revival" : r?.dead ? "Fallen — spectating party" : r ? f ? g ? R.length > 0 ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(m, { name: "check", size: 13 }),
            " Locked In · Waiting for ",
            R.join(", ")
          ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(m, { name: "check", size: 13 }),
            " Resolving round…"
          ] }) : t && j ? `Planning: ${j.label}` : t ? "Choose an action to plan" : "Your Turn — Select action or Wait" : "Recovering — next round" : "Spectating"
        }
      ),
      r && !r.dead && !r.downed && !r.eliminated && f && !g && /* @__PURE__ */ e.jsxs("span", { className: "spd-combat-plan-controls", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-pressed": t, onClick: O, children: t ? "Planning" : "Plan" }),
        t && j && /* @__PURE__ */ e.jsx(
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
  n && !F && i && /* @__PURE__ */ e.jsx(G, { state: n, myId: i.playerId, send: H }),
  n?.match && i && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx(
      J,
      {
        state: n,
        myId: i.playerId,
        onTorch: (l) => H({ type: "torch", lit: l })
      }
    ),
    /* @__PURE__ */ e.jsx(K, { state: n, myId: i.playerId })
  ] }),
  n?.match && n.match.winnerTeam !== null && !w && i && I === "none" && /* @__PURE__ */ e.jsx(
    Q,
    {
      state: n,
      myId: i.playerId,
      onClose: () => x(!0),
      onRoomResults: h?.phase === "over" && $ ? () => {
        x(!0), $();
      } : void 0,
      next: (() => {
        if (D) {
          const a = h?.phase === "over";
          return {
            isHost: !!h?.isHost,
            hostName: h?.hostName,
            ready: a,
            busy: k,
            onRematch: T ? () => {
              b(!0), T(), window.setTimeout(() => b(!1), 4e3);
            } : void 0,
            lobbyLabel: ""
          };
        }
        const l = !!y?.players.some((a) => a.isHost && a.playerId === i.playerId), r = (a) => {
          b(!0), i.afterMatch(a).then((o) => {
            b(!1), o.ok ? a === "lobby" && Y() : _({ text: o.error ?? "Could not start the next match.", tone: "warn" });
          });
        };
        return {
          isHost: l,
          hostName: y?.players.find((a) => a.isHost)?.name,
          ready: y?.phase === "over",
          busy: k,
          onRematch: () => r("rematch"),
          onLobby: () => r("lobby"),
          lobbyLabel: "Change teams / mode"
        };
      })()
    }
  ),
  n?.match && n.match.winnerTeam !== null && w && I === "none" && /* @__PURE__ */ e.jsx(
    "button",
    {
      className: "spd-btn spd-btn-accent spd-match-reopen",
      "data-testid": "match-reopen",
      onClick: () => x(!1),
      children: "Results & next match"
    }
  ),
  c && /* @__PURE__ */ e.jsxs("div", { className: "spd-target-banner spd-ping-banner", "data-testid": "order-banner", children: [
    /* @__PURE__ */ e.jsxs("span", { children: [
      u[c.kind].icon,
      " ",
      u[c.kind].target === "enemy" ? "Tap a foe" : "Tap a spot",
      " for:",
      " ",
      u[c.kind].label
    ] }),
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: C, children: "Cancel" })
  ] }),
  v && /* @__PURE__ */ e.jsxs("div", { className: "spd-target-banner spd-ping-banner", children: [
    /* @__PURE__ */ e.jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: 6 }, children: [
      /* @__PURE__ */ e.jsx(m, { name: "ping", size: 14 }),
      " Tap any tile to place a ",
      v.toUpperCase(),
      " ping"
    ] }),
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: W, children: "Cancel" })
  ] }),
  n && !p && n.status === "playing" && /* @__PURE__ */ e.jsxs("div", { className: "spd-target-banner spd-offline-banner", role: "status", "data-testid": "coop-offline", children: [
    /* @__PURE__ */ e.jsx(m, { name: "wait", size: 14 }),
    " Connection lost. Reconnecting… This is the party as last seen",
    n.turnMode === "combat" ? `, in round ${n.turnId + 1}` : "",
    "."
  ] })
] });
export {
  ne as CoopBanners
};
