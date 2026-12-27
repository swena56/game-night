import { r as w, j as e, R as Ee } from "./shattered-chunk-react-XGxoARbO.js";
import { i as Qt, s as gn, R as Vn, O as bs, v as jn, H as ae, C as Ms, h as Jt, U as C, r as Ln, m as Me, M as ns, n as Mn, T as Xt, a as Zt, I as Re, b as el, c as sl, w as nl, o as al, d as tl, E as ll, e as il, f as Es, g as ya, u as zs, j as rl, k as ol, l as js, p as va, q as dl, t as cl, x as ka, A as Na, W as hl, y as Hs, z as pl, B as ml, D as ul, F as xl, G as gl, J as Dn, K as jl, L as bl, N as wa, P as mt, Q as Ys, S as fl, V as yl, X as ut, Y as vl, Z as kl, _ as xs, $ as Nl, a0 as Qn, a1 as wl, a2 as Cl, a3 as Qe, a4 as Jn, a5 as zn, a6 as Sl, a7 as xt, a8 as gt, a9 as jt, aa as $l, ab as Ca, ac as Sa, ad as bt, ae as Il, af as Tl, ag as Dl, ah as Hn, ai as ft, aj as Ts, ak as El, al as Rl, am as $a, an as Al, ao as Ia, ap as Ta, aq as Xs, ar as Bl, as as Fl, at as Da, au as Pl, av as Ea, aw as Ws, ax as Ra, ay as qs, az as _l, aA as ms, aB as Ol, aC as Aa, aD as Ll, aE as ls, aF as yt, aG as vt, aH as Ml, aI as Zs, aJ as En, aK as zl, aL as Ds, aM as Ba, aN as en, aO as _s, aP as Fa, aQ as Hl, aR as Wl, aS as ql, aT as ds, aU as Gl, aV as Rn, aW as Pa, aX as Is, aY as Ul, aZ as Yl, a_ as sn, a$ as An, b0 as Kl, b1 as _a, b2 as Vl, b3 as Ql, b4 as Jl, b5 as Oa, b6 as La, b7 as Xl, b8 as Zl, b9 as kt, ba as ei, bb as si, bc as ni, bd as ai, be as Xn, bf as ti, bg as Zn, bh as Nt, bi as wt, bj as li, bk as ii, bl as ri, bm as Wn, bn as cs, bo as on, bp as oi, bq as di, br as ci, bs as hi, bt as Ma, bu as pi, bv as mi, bw as ui, bx as xi, by as za, bz as gi, bA as Ct, bB as ji, bC as Bn, bD as St, bE as Ss, bF as bi, bG as fi, bH as yi, bI as vi, bJ as ki, bK as Fn, bL as Ni, bM as wi, bN as Ci, bO as Si, bP as nn, bQ as Ha, bR as an, bS as Wa, bT as $i, bU as qa, bV as Ii, bW as Ti, bX as Di, bY as Ei, bZ as $t, b_ as Ri, b$ as Ai, c0 as Bi, c1 as Fi, c2 as Ga, c3 as Ua, c4 as Pi, c5 as _i, c6 as Oi, c7 as Li, c8 as Mi, c9 as It, ca as zi, cb as Tt, cc as Us, cd as Hi, ce as Wi, cf as qi, cg as Gi, ch as Dt, ci as Ui, cj as Yi, ck as Ki, cl as Et, cm as Vi, cn as Qi, co as Ji, cp as Xi, cq as Ya, cr as Zi, cs as er, ct as sr, cu as nr, cv as Rt, cw as dn, cx as Ka, cy as ar, cz as tr, cA as Va, cB as At, cC as lr, cD as ir, cE as rr, cF as ea, cG as or, cH as dr, cI as Ls, cJ as cr, cK as hr, cL as cn, cM as hn, cN as pr, cO as mr, cP as Qa, cQ as ur, cR as Ja, cS as xr, cT as Xa, cU as gr, cV as jr, cW as br, cX as fr, cY as yr, cZ as vr, c_ as kr, c$ as Nr, d0 as wr, d1 as Cr } from "./shattered-chunk-gameNightEntry-Dh9JOYot.js";
import { r as es, R as Gs, V as qn, I as Gn, a as hs, W as Sr, u as Bt, i as Ne, b as Ze, p as $r, B as Ir, L as Tr, A as Dr, c as Er } from "./shattered-chunk-ItemDetails-B88zUo4M.js";
import { Sigil as Rr, InscriptionText as Ar, WorldJournal as Br, InscriptionReader as Fr } from "./shattered-chunk-WorldUi-BNg88hVY.js";
import { e as Pr } from "./shattered-chunk-expeditionSummary-ExeMVvHe.js";
import { CoopExpeditionSummary as _r } from "./shattered-chunk-PartyCommand-D7sJryzx.js";
import { s as Za } from "./shattered-chunk-graphicsQuality-D0qfmKq3.js";
import { TestMapPanel as Or } from "./shattered-chunk-TestMapPanel-kZs234gO.js";
const Ft = (s) => s.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24), Pt = (s) => (Jt(s) >>> 0).toString(16).padStart(8, "0").slice(-4);
function mn(s) {
  return !Qt(s) && !/^(DAILY|WEEKLY)-/.test(s.seed);
}
function un(s) {
  return {
    gen: s.gen,
    rules: s.rules,
    seed: s.seed,
    heroClass: s.heroClass,
    difficulty: s.difficulty,
    maxDepth: Vn.includes(s.maxDepth) ? s.maxDepth : 25,
    challenges: gn(s.challenges ?? []),
    origin: s.origin,
    ascension: s.ascensionLevel ?? 0,
    heroic: !!s.heroic,
    bossRush: !!s.bossRush,
    mystery: !!s.mysteryConsumables,
    knowsGenre: s.knowsGenre || void 0
  };
}
function et(s) {
  return {
    gen: s.gen,
    rules: s.rules,
    seed: s.seed,
    heroClass: s.heroClass,
    difficulty: s.difficulty === "hard" ? "hard" : "normal",
    maxDepth: Vn.includes(s.maxDepth ?? 25) ? s.maxDepth ?? 25 : 25,
    challenges: gn(s.challenges ?? []),
    origin: s.origin && bs.has(s.origin) ? s.origin : void 0,
    ascension: s.ascension ?? 0,
    heroic: !!s.heroic,
    bossRush: !!s.bossRush,
    mystery: !!s.mystery,
    knowsGenre: s.knowsGenre || void 0
  };
}
function bn(s) {
  const a = [s.heroic && "heroic", s.bossRush && "rush", s.mystery && "unlabelled", s.knowsGenre && "seasoned"].filter(Boolean).join(","), l = ["TW2"];
  s.gen !== void 0 && l.push(`g=${s.gen}`, `r=${s.rules ?? 0}`), l.push(`seed=${Ft(s.seed)}`), s.heroClass && l.push(`class=${s.heroClass}`), l.push(`diff=${s.difficulty}`, `depth=${s.maxDepth}`);
  const d = Ms.filter((i) => s.challenges.includes(i.id)).map((i) => i.id);
  d.length && l.push(`omens=${d.join(",")}`), s.origin && l.push(`origin=${s.origin}`), s.ascension && l.push(`asc=${s.ascension}`), a && l.push(`opt=${a}`);
  const n = l.join("|");
  return `${n}|k=${Pt(n)}`;
}
const tn = (s) => s !== void 0 && /^\d{1,6}$/.test(s) ? Number(s) : void 0;
function _t(s) {
  const a = s.replace(/\s+/g, "");
  if (a.length > 600) return { ok: !1, why: "That is too long to be a run code." };
  const l = /^TW(\d+)\|/i.exec(a);
  if (!l) return { ok: !1, why: "That is not a run code." };
  const d = Number(l[1]);
  if (d > 2) return { ok: !1, why: "This code is from a newer version of the game." };
  if (d === 2) {
    const A = /^(.*)\|k=([0-9a-f]{4})$/.exec(a);
    if (!A || Pt(A[1]) !== A[2]) return { ok: !1, why: "Part of this code is missing or changed. Copy the whole line again." };
  }
  const n = new Map(a.split("|").slice(1).map((A) => [A.slice(0, A.indexOf("=")), A.slice(A.indexOf("=") + 1)])), i = Ft(n.get("seed") ?? "");
  if (!i) return { ok: !1, why: "This code names no seed." };
  if (/^(DAILY|WEEKLY)-/.test(i)) return { ok: !1, why: "That is a daily or weekly seed: start it with its own button." };
  const o = [], c = (A) => (n.get(A) ?? "").split(",").filter(Boolean), p = n.get("class"), u = p && Object.hasOwn(ae, p) ? p : void 0;
  p && !u && o.push("It names a hero this version does not have; choose your own.");
  const h = c(d === 1 ? "mut" : "omens"), g = gn(h);
  g.length < new Set(h).size && o.push("Some of its omens are unknown here or cannot be combined, and were left out.");
  const y = n.get("origin"), I = y && bs.has(y) ? y : void 0;
  y && !I && o.push("It names an origin this version does not have; it was left out.");
  const f = tn(n.get("depth")), x = c("opt"), T = {
    gen: tn(n.get("g")),
    rules: tn(n.get("r")),
    seed: i,
    heroClass: u,
    difficulty: n.get("diff") === "hard" ? "hard" : "normal",
    maxDepth: Vn.includes(f ?? 25) ? f ?? 25 : 25,
    challenges: g,
    origin: I,
    ascension: Math.min(5, tn(n.get("asc")) ?? 0),
    heroic: x.includes("heroic"),
    bossRush: x.includes("rush"),
    mystery: x.includes("unlabelled"),
    knowsGenre: x.includes("seasoned") || void 0
  }, F = jn(T);
  return F && o.unshift(F), { ok: !0, setup: T, notes: o };
}
function Un(s) {
  return [
    s.heroClass && ae[s.heroClass].name,
    s.bossRush ? "Boss Rush" : s.maxDepth === 25 ? "Full descent" : `${s.maxDepth} floors`,
    `${s.difficulty === "hard" ? "Hard" : "Normal"}${s.ascension ? ` A${s.ascension}` : ""}`,
    s.heroic && "Heroic",
    s.origin && bs.get(s.origin)?.name,
    s.mystery && "Unlabelled",
    ...s.challenges.map((a) => Ms.find((l) => l.id === a)?.name)
  ].filter(Boolean).join(" · ");
}
const Lr = {
  layout: "Sides",
  teamCount: "Teams",
  friendlyFire: "Friendly fire",
  botSkill: "Bot skill",
  matchTurns: "Turn limit",
  floors: "Floors",
  revive: "When a hero falls",
  spectate: "Spectators see",
  kit: "Starting kit",
  raceWin: "Winner"
}, Mr = {
  layout: [["teams", "Teams"], ["ffa", "Free-for-all"]],
  teamCount: [["2", "2"], ["3", "3"], ["4", "4"]],
  friendlyFire: [["false", "Off"], ["true", "On"]],
  botSkill: [["novice", "Novice"], ["skilled", "Skilled"], ["veteran", "Veteran"]],
  matchTurns: [["0", "None"], ["100", "100 turns"], ["150", "150 turns"], ["260", "260 turns"], ["400", "400 turns"]],
  floors: [["3", "3"], ["4", "4"], ["5", "5"]],
  revive: [["downed", "Downed — revivable"], ["out", "Out"]],
  spectate: [["team", "Own team only"], ["open", "Everything"]],
  kit: [["even", "Even"], ["class", "Class kit"]],
  raceWin: [["first", "First to clear"], ["turns", "Fewest turns"]]
}, zr = ({ lobby: s, client: a }) => {
  const l = Me(s.settings), d = l === "coop" ? null : Mn(l, s.settings.comp), n = (i, o) => {
    if (!d) return;
    const c = i === "friendlyFire" ? o === "true" : ["teamCount", "matchTurns", "floors"].includes(i) ? Number(o) : o;
    a.updateSettings({ comp: { ...d, [i]: c } });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }, "data-testid": "mode-settings", children: [
    /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", children: [
      "Mode:",
      /* @__PURE__ */ e.jsx(
        "select",
        {
          className: "spd-btn",
          style: { marginLeft: 4 },
          value: l,
          "data-testid": "mode-select",
          onChange: (i) => a.updateSettings({ mode: i.target.value, comp: void 0 }),
          children: Object.keys(ns).map((i) => /* @__PURE__ */ e.jsxs("option", { value: i, children: [
            ns[i].icon,
            " ",
            ns[i].name
          ] }, i))
        }
      )
    ] }),
    /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", style: { flexBasis: "100%" }, children: ns[l].blurb }),
    d && ns[l].shows.filter((i) => i !== "teamCount" || d.layout === "teams").map((i) => /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", children: [
      Lr[i],
      ":",
      /* @__PURE__ */ e.jsx("select", { className: "spd-btn", style: { marginLeft: 4 }, value: String(d[i]), onChange: (o) => n(i, o.target.value), children: Mr[i].map(([o, c]) => /* @__PURE__ */ e.jsx("option", { value: o, children: c }, o)) })
    ] }, i))
  ] });
}, Hr = ({
  client: s,
  serverUrl: a,
  onServerUrlChange: l,
  connected: d,
  lobby: n,
  defaultRoomCode: i,
  onConnect: o,
  onClose: c
}) => {
  const [p, u] = w.useState("Adventurer"), [h, g] = w.useState(i || ""), [y, I] = w.useState([]), [f, x] = w.useState("");
  w.useEffect(() => {
    d && s.listRooms().then(I).catch(() => {
    });
  }, [d, s]);
  const T = n?.players.find((v) => v.playerId === s.playerId), F = !!T?.isHost, A = async (v, R) => {
    x("");
    const G = await s.createRoom(
      p,
      { maxDepth: v, isPublic: R, maxPlayers: 4, turnTimerSec: 25, unlocks: el() },
      i || void 0
    );
    G.ok || x(G.error || "Failed to create room.");
  }, O = async (v, R = !1) => {
    x("");
    const G = await s.joinRoom(v.trim().toUpperCase(), p, R);
    G.ok || x(G.error || "Could not join room.");
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: c, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (v) => v.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "gather", size: 20 }),
        " Online Co-op Multiplayer (1–4 Players)"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: c, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-inspect-box", style: { marginTop: 0, marginBottom: 10 }, children: /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }, children: [
      /* @__PURE__ */ e.jsx("span", { style: { fontSize: "var(--spd-fs-md)", color: d ? "var(--venom-hi)" : "var(--blood-hi)", fontWeight: 700 }, children: d ? "● Connected" : "○ Disconnected" }),
      /* @__PURE__ */ e.jsx(
        "input",
        {
          value: a,
          onChange: (v) => l(v.target.value),
          className: "spd-btn",
          style: { flex: 1, minWidth: 160, textAlign: "left" },
          placeholder: "http://localhost:8001"
        }
      ),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: o, children: "Reconnect" })
    ] }) }),
    f && /* @__PURE__ */ e.jsx("div", { style: { color: "var(--blood-hi)", fontSize: "var(--spd-fs-md)", marginBottom: 8, fontWeight: 700 }, children: f }),
    n ? /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsxs("strong", { children: [
            "Room ",
            n.roomCode
          ] }),
          " · ",
          /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
            n.settings.roomName,
            " · Seed ",
            n.settings.seed
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [
          /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              onClick: async () => {
                try {
                  if (!navigator.clipboard) throw new Error("Clipboard unavailable");
                  await navigator.clipboard.writeText(n.roomCode), x(`Room code ${n.roomCode} copied. Share it with your party.`);
                } catch {
                  x(`Share this room code: ${n.roomCode}`);
                }
              },
              children: "Copy Room Code"
            }
          ),
          /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
            "Phase: ",
            n.phase
          ] })
        ] })
      ] }),
      n.phase === "lobby" && T && !T.spectator && /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { marginBottom: 4 }, children: "Choose Your Hero Class:" }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: Object.keys(ae).map((v) => /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: `spd-btn ${T.heroClass === v ? "spd-btn-accent" : ""}`,
            onClick: () => s.selectHero(v),
            children: [
              ae[v].icon,
              " ",
              ae[v].name
            ]
          },
          v
        )) })
      ] }),
      F && n.phase === "lobby" && /* @__PURE__ */ e.jsx(zr, { lobby: n, client: s }),
      !F && Me(n.settings) !== "coop" && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        ns[Me(n.settings)].icon,
        " ",
        ns[Me(n.settings)].name,
        " — ",
        ns[Me(n.settings)].blurb
      ] }),
      Me(n.settings) === "coop" && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", style: { margin: 0 }, children: [
        "Gold and iron keys are shared. ",
        n.settings.lootMode === "round_robin" ? "Items go to the next living teammate with space; the order advances after a successful pickup." : "The player who collects an item keeps it and can share it with a nearby teammate."
      ] }),
      F && n.phase === "lobby" && Me(n.settings) === "coop" && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", children: [
          "Length:",
          /* @__PURE__ */ e.jsxs(
            "select",
            {
              className: "spd-btn",
              style: { marginLeft: 4 },
              value: n.settings.maxDepth,
              onChange: (v) => s.updateSettings({ maxDepth: Number(v.target.value) }),
              children: [
                /* @__PURE__ */ e.jsx("option", { value: 5, children: "5 (Sunken Cisterns)" }),
                /* @__PURE__ */ e.jsx("option", { value: 15, children: "15 (Medium · 3 regions)" }),
                /* @__PURE__ */ e.jsx("option", { value: 25, children: Ln(25) })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", children: [
          "Loot:",
          /* @__PURE__ */ e.jsxs(
            "select",
            {
              className: "spd-btn",
              style: { marginLeft: 4 },
              value: n.settings.lootMode,
              onChange: (v) => s.updateSettings({ lootMode: v.target.value }),
              children: [
                /* @__PURE__ */ e.jsx("option", { value: "free_for_all", children: "Free for all" }),
                /* @__PURE__ */ e.jsx("option", { value: "round_robin", children: "Round robin" }),
                n.settings.lootMode === "shared_pool" && /* @__PURE__ */ e.jsx("option", { value: "shared_pool", children: "Free for all · shared resources" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", children: [
          "Timer:",
          /* @__PURE__ */ e.jsxs(
            "select",
            {
              className: "spd-btn",
              style: { marginLeft: 4 },
              value: n.settings.turnTimerSec,
              onChange: (v) => s.updateSettings({ turnTimerSec: Number(v.target.value) }),
              children: [
                /* @__PURE__ */ e.jsx("option", { value: 0, children: "Off" }),
                /* @__PURE__ */ e.jsx("option", { value: 15, children: "15s" }),
                /* @__PURE__ */ e.jsx("option", { value: 25, children: "25s" }),
                /* @__PURE__ */ e.jsx("option", { value: 45, children: "45s" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", style: { display: "inline-flex", alignItems: "center", gap: 4 }, children: [
          /* @__PURE__ */ e.jsx(
            "input",
            {
              type: "checkbox",
              checked: n.settings.hardcore,
              onChange: (v) => s.updateSettings({ hardcore: v.target.checked })
            }
          ),
          "Hardcore Permadeath"
        ] }),
        /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", style: { display: "inline-flex", alignItems: "center", gap: 4 }, children: [
          /* @__PURE__ */ e.jsx(
            "input",
            {
              type: "checkbox",
              checked: !!n.settings.bossRush,
              onChange: (v) => s.updateSettings({ bossRush: v.target.checked, maxDepth: 25 })
            }
          ),
          "Boss Rush (5 bosses, draft between)"
        ] })
      ] }),
      /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 4 }, children: n.players.map((v) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-dot", style: { background: v.color, display: "inline-block", width: 9, height: 9, borderRadius: "50%", marginRight: 6 } }),
          /* @__PURE__ */ e.jsx("b", { children: v.name }),
          " ",
          v.isHost ? /* @__PURE__ */ e.jsx(C, { name: "crown", size: 13 }) : null,
          " ",
          v.spectator ? "(Spectator)" : `· ${ae[v.heroClass].icon} ${ae[v.heroClass].name}`,
          !v.spectator && Me(n.settings) !== "coop" && Mn(Me(n.settings), n.settings.comp).layout === "teams" && /* @__PURE__ */ e.jsxs(
            "select",
            {
              className: "spd-btn",
              style: { marginLeft: 6, padding: "1px 4px", fontSize: "var(--spd-fs-sm)", borderColor: v.team !== void 0 ? Xt[v.team] : void 0 },
              value: v.team === void 0 ? "" : String(v.team),
              disabled: n.phase !== "lobby" || !(F || v.playerId === s.playerId),
              "aria-label": `Team for ${v.name}`,
              onChange: (R) => s.setTeam(R.target.value === "" ? null : Number(R.target.value), v.playerId),
              children: [
                /* @__PURE__ */ e.jsx("option", { value: "", children: "Auto team" }),
                Zt.slice(0, Mn(Me(n.settings), n.settings.comp).teamCount).map((R, G) => /* @__PURE__ */ e.jsx("option", { value: G, children: R }, R))
              ]
            }
          )
        ] }),
        /* @__PURE__ */ e.jsxs("span", { style: { fontSize: "var(--spd-fs-sm)", color: v.ready ? "var(--venom-hi)" : "#94a3b8", display: "inline-flex", alignItems: "center", gap: 6 }, children: [
          v.isBot ? "AI Ready" : v.connected ? v.spectator ? "Watching" : v.ready ? "Ready" : "Waiting…" : "Offline",
          F && n.phase === "lobby" && v.isBot && /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              style: { padding: "1px 6px", fontSize: "var(--spd-fs-xs)" },
              onClick: () => s.removeBot(v.playerId),
              children: /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 })
            }
          )
        ] })
      ] }, v.playerId)) }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: [
        T && !T.spectator && n.phase === "lobby" && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => s.setReady(!T.ready), children: T.ready ? "Cancel Ready" : "Ready Up" }),
        F && n.phase === "lobby" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          n.players.filter((v) => !v.spectator).length < n.settings.maxPlayers && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => s.addBot(), children: "Add Bot" }),
          /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn spd-btn-accent",
              onClick: async () => {
                const v = await s.startGame(!1);
                v.ok ? c() : x(v.error || "Could not start.");
              },
              children: Me(n.settings) === "coop" ? "Start Co-op Dungeon" : `${ns[Me(n.settings)].icon} Start ${ns[Me(n.settings)].name}`
            }
          ),
          n.hasSavedCampaign && /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              onClick: async () => {
                const v = await s.startGame(!0);
                v.ok ? c() : x(v.error || "Could not resume.");
              },
              children: "Resume Saved Campaign"
            }
          )
        ] })
      ] })
    ] }) : /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", gap: 8, alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsx("label", { style: { fontSize: "var(--spd-fs-md)" }, children: "Your Name:" }),
        /* @__PURE__ */ e.jsx(
          "input",
          {
            value: p,
            onChange: (v) => u(v.target.value),
            maxLength: 18,
            className: "spd-btn",
            style: { flex: 1 }
          }
        )
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !d, onClick: () => A(5, !0), children: "Create Cisterns Co-op (5F)" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !d, onClick: () => A(25, !0), children: "Create Full Campaign (25F)" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: !d, onClick: () => A(25, !1), children: "Private Room" })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", gap: 6, alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsx(
          "input",
          {
            value: h,
            onChange: (v) => g(v.target.value.toUpperCase()),
            placeholder: "Invite Code (e.g. ABCD)",
            maxLength: 8,
            className: "spd-btn",
            style: { width: 170 }
          }
        ),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !d || !h, onClick: () => O(h, !1), children: "Join Party" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: !d || !h, onClick: () => O(h, !0), children: "Spectate" })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }, children: [
          /* @__PURE__ */ e.jsx("strong", { style: { fontSize: "var(--spd-fs-lg)" }, children: "Public Rooms" }),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => s.listRooms().then(I), children: "↻ Refresh" })
        ] }),
        y.length === 0 ? /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "No public co-op rooms yet. Create one above!" }) : /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: y.map((v) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
          /* @__PURE__ */ e.jsxs("div", { children: [
            /* @__PURE__ */ e.jsx("strong", { children: v.roomName }),
            " ",
            /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "[",
              v.roomCode,
              "] · ",
              v.playerCount,
              "/",
              v.maxPlayers,
              " · ",
              Ln(v.maxDepth),
              " · ",
              v.phase
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: () => O(v.roomCode, v.phase !== "lobby"), children: v.phase === "lobby" ? "Join" : "Spectate" })
        ] }, v.roomCode)) })
      ] })
    ] })
  ] }) });
}, Wr = ({ allies: s, initialTargetId: a, items: l, onGive: d, me: n, onHand: i, getDisplayName: o, getDisplayColor: c, onClose: p }) => {
  const [u, h] = w.useState(s.find(($) => $.id === a)?.id ?? s[0]?.id ?? ""), [g, y] = w.useState(null), [I, f] = w.useState(1), [x, T] = w.useState(!1), [F, A] = w.useState(""), O = l.filter(($) => $.templateId !== "amulet_of_yendor"), v = O.find(($) => $.id === g), R = s.find(($) => $.id === u), G = v?.category === "weapon" ? R?.equipment.weapon : v?.category === "armor" ? R?.equipment.armor : void 0;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: () => {
    x || p();
  }, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: ($) => $.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "trade", size: 20 }),
        " Trade with Nearby Teammates"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: x, onClick: p, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    s.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Move within 2 tiles of a teammate to trade items." }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginBottom: 10 }, children: s.map(($) => /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: `spd-btn ${u === $.id ? "spd-btn-accent" : ""}`,
          disabled: x,
          onClick: () => {
            h($.id), A("");
          },
          children: [
            /* @__PURE__ */ e.jsx("span", { style: { display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: $.color } }),
            $.playerName,
            " (",
            ae[$.heroClass].icon,
            ")"
          ]
        },
        $.id
      )) }),
      v ? /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "trade-confirmation", children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          "Give ",
          o(v),
          " to ",
          R?.playerName ?? "your teammate",
          "?"
        ] }),
        G && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
          "Their equipped ",
          v.category,
          ": ",
          o(G)
        ] }),
        v.stackable && v.quantity > 1 && /* @__PURE__ */ e.jsxs("label", { children: [
          " Quantity ",
          /* @__PURE__ */ e.jsx(
            "input",
            {
              "aria-label": "Quantity to give",
              type: "number",
              min: 1,
              max: v.quantity,
              value: I,
              disabled: x,
              onChange: ($) => f(Number($.target.value))
            }
          )
        ] }),
        F && /* @__PURE__ */ e.jsx("p", { role: "alert", className: "spd-hint-line", children: F }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", children: [
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: x, onClick: () => {
            y(null), A("");
          }, children: "Cancel" }),
          /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn spd-btn-accent",
              disabled: x || !R || !Number.isSafeInteger(I) || I < 1 || I > v.quantity,
              onClick: async () => {
                T(!0);
                try {
                  const $ = await d(u, v.id, I);
                  !$ || $.ok ? p() : A($.error ?? "The item could not be given.");
                } catch {
                  A("Could not reach the party. Check your connection and try again.");
                } finally {
                  T(!1);
                }
              },
              children: x ? "Sending…" : "Confirm gift"
            }
          ),
          i && n && R && v.category !== "armor" && Math.max(Math.abs(R.x - n.x), Math.abs(R.y - n.y)) <= 1 && /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              disabled: x,
              title: "Put it in their quick slot, ready to use. If their slots are full they are asked first.",
              onClick: async () => {
                T(!0);
                const $ = await i(R, v.id).catch(() => ({ ok: !1, error: "Could not reach the party. Check your connection and try again." }));
                T(!1), $.ok ? p() : A($.error ?? "The item could not be given.");
              },
              children: "Straight to hand"
            }
          )
        ] })
      ] }) : O.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "No tradable items in your backpack." }) : /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", children: O.map(($) => /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: "spd-item-card",
          onClick: () => {
            u && (y($.id), f($.stackable ? 1 : $.quantity), A(""));
          },
          children: [
            /* @__PURE__ */ e.jsxs("span", { className: "tw-slot", children: [
              /* @__PURE__ */ e.jsx(Re, { item: $, displayColor: c($), size: 32 }),
              $.quantity > 1 && /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-qty", children: [
                "×",
                $.quantity
              ] })
            ] }),
            /* @__PURE__ */ e.jsx("strong", { children: o($) }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", style: { fontSize: "var(--spd-fs-xs)" }, children: [
              "Give → ",
              s.find((P) => P.id === u)?.playerName
            ] })
          ]
        },
        $.id
      )) })
    ] })
  ] }) });
}, Ot = 400;
function Lt(s) {
  const { title: a, icon: l, intro: d, testId: n, options: i, verb: o, also: c, none: p, onChoose: u, onLater: h } = s, [g, y] = w.useState(null), I = w.useRef(performance.now()), f = w.useRef(!1), x = w.useRef(null), T = i.map((R) => R.id).join();
  w.useEffect(() => {
    I.current = performance.now(), f.current = !1, y(null), x.current?.focus({ preventScroll: !0 });
  }, [T]);
  const F = (R) => () => {
    const G = performance.now();
    if (!f.current && G - I.current < Ot) {
      I.current = G;
      return;
    }
    f.current = !0, R();
  }, A = p ? [...i, { id: "", name: p, icon: null, lines: [] }] : i, O = A.find((R) => R.id === g), v = !!(O?.id && c && !c.answered);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-boon-draft tw-lasting", "data-testid": n, role: "dialog", "aria-modal": "true", "aria-label": a, children: [
    /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsxs("h3", { children: [
      /* @__PURE__ */ e.jsx(C, { name: l, size: 18 }),
      " ",
      a
    ] }) }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line tw-lasting-intro", children: d }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-lasting-list", "data-count": i.length, role: "radiogroup", "aria-label": a, children: A.map((R) => /* @__PURE__ */ e.jsxs(
      "button",
      {
        type: "button",
        role: "radio",
        "aria-checked": g === R.id,
        "data-choice": R.id || "none",
        className: `spd-boon-tile tw-lasting-card ${R.id ? "" : "tw-lasting-none"} ${g === R.id ? "is-picked" : ""}`,
        onClick: F(() => y(R.id)),
        children: [
          R.icon && /* @__PURE__ */ e.jsx("span", { className: "tw-lasting-icon", "aria-hidden": "true", children: R.icon }),
          /* @__PURE__ */ e.jsxs("span", { className: "tw-lasting-text", children: [
            /* @__PURE__ */ e.jsx("strong", { children: R.name }),
            R.lines.map((G, $) => /* @__PURE__ */ e.jsx("span", { className: "tw-lasting-line", children: G }, $))
          ] }),
          R.id && /* @__PURE__ */ e.jsx("span", { className: "tw-lasting-mark", "aria-hidden": "true", children: g === R.id ? "✓" : "" })
        ]
      },
      R.id || "none"
    )) }),
    c && /* @__PURE__ */ e.jsx("div", { className: "tw-lasting-also", children: c.ask }),
    /* @__PURE__ */ e.jsxs("div", { className: "tw-lasting-foot", children: [
      /* @__PURE__ */ e.jsx("button", { ref: x, type: "button", className: "spd-btn", "data-autofocus": !0, "data-choice-later": !0, onClick: F(h), children: "Decide later" }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          type: "button",
          className: "spd-btn spd-btn-accent",
          "data-choice-confirm": !0,
          "aria-disabled": !O || v,
          onClick: F(() => {
            O && !v && u(O.id);
          }),
          children: O ? v ? c.needs : O.id ? o(O.name) : O.name : "Choose one first"
        }
      )
    ] })
  ] }) });
}
const qr = ({ engine: s, meeting: a, onAnswer: l, onClose: d }) => {
  const n = sl(a.id), [i, o] = w.useState(null);
  if (!n) return null;
  const c = s.state.hero, p = s.getFloor().depth;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: d, "data-testid": "meeting", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-meeting-title", onClick: (u) => u.stopPropagation(), style: { maxWidth: 460 }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", style: { width: "100%" }, children: [
      /* @__PURE__ */ e.jsxs("h3", { id: "spd-meeting-title", style: { margin: 0 }, children: [
        n.icon,
        " ",
        n.name
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", autoFocus: !0, onClick: d, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Leave"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: a.false && n.falseText ? n.falseText : n.text }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-meeting-options", role: "group", "aria-label": "Your answers", children: n.options.map((u) => {
      const h = nl(a.id, u.id, c, c.gold, p), g = i === u.id;
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box spd-meeting-option", "data-open": g || void 0, children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-expanded": g, "data-testid": `meeting-${u.id}`, onClick: () => o(g ? null : u.id), children: u.label }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--blood-hi)" }, children: "Costs:" }),
          " ",
          al(u, a.id, p, c)
        ] }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--venom-hi)" }, children: "Gives:" }),
          " ",
          tl(u, a.id, p, c)
        ] }),
        u.risk && /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("strong", { children: "Unsure:" }),
          " ",
          u.risk
        ] }),
        u.later && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "This will be remembered." }),
        g && /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !!h, "data-testid": `meeting-do-${u.id}`, onClick: () => l(u.id), children: h ?? "Do it. There is no taking it back" })
      ] }, u.id);
    }) })
  ] }) });
};
async function fn(s) {
  try {
    if (navigator.clipboard?.writeText)
      return await navigator.clipboard.writeText(s), !0;
  } catch {
  }
  try {
    const a = document.createElement("textarea");
    a.value = s, a.setAttribute("readonly", ""), a.style.position = "fixed", a.style.opacity = "0", document.body.appendChild(a), a.select();
    const l = document.execCommand("copy");
    return a.remove(), l;
  } catch {
    return !1;
  }
}
function Os(s) {
  return s.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24);
}
const Gr = ({ found: s, heroClass: a }) => /* @__PURE__ */ e.jsxs("section", { "aria-label": "Relic exhibit", "data-testid": "relic-exhibit", className: "spd-exhibit", children: [
  /* @__PURE__ */ e.jsx("strong", { children: "Relic exhibit" }),
  /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", children: ll.map((l) => {
    const d = s.includes(l.id);
    return /* @__PURE__ */ e.jsxs("figure", { className: `spd-exhibit-card${d ? "" : " is-missing"}`, children: [
      d && /* @__PURE__ */ e.jsx(Re, { item: il(l.id, `exhibit_${l.id}`), displayColor: l.color, size: 56 }),
      /* @__PURE__ */ e.jsxs("figcaption", { children: [
        /* @__PURE__ */ e.jsx("strong", { children: d ? l.name : "Empty case" }),
        /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: d ? `${l.place}, ${Es[l.region].name}` : `Something is missing from ${Es[l.region].name}.` }),
        d && /* @__PURE__ */ e.jsx("span", { children: l.use }),
        d && ya(l.id, a) && /* @__PURE__ */ e.jsxs("em", { className: "spd-hint-line", children: [
          ae[a].name,
          ": ",
          ya(l.id, a)
        ] })
      ] })
    ] }, l.id);
  }) })
] });
function Mt(s, a) {
  return zs(s, a);
}
function Ur(s, a) {
  const l = s.toLowerCase(), d = a.toLowerCase(), n = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set();
  return (/fire|ember|burning|cinder|brimstone|flame|blaze/.test(l) || /fire|flame|ember/.test(d)) && (n.add("Fire"), i.add("Frost"), i.add("Water")), (/frost|ice|chill/.test(l) || /frost|ice|frozen/.test(d)) && (n.add("Frost"), i.add("Fire")), (/skeleton|wraith|ghoul|necromancer|zombie|shade|spectral/.test(l) || /undead|bone|spectral/.test(d)) && (n.add("Poison"), n.add("Bleed"), i.add("Fire"), i.add("Arcane")), (/slime|ooze|bog|toxic|spider|scorpion|scorpio/.test(l) || /venom|toxic|acid/.test(d)) && (n.add("Poison"), i.add("Fire")), (/clockwork|golem|automaton|construct|repairer/.test(l) || /metal|stone|clockwork|armor/.test(d)) && (n.add("Bleed"), n.add("Poison"), i.add("Lightning")), (/crab|bog|marsh|water/.test(l) || /wet|water|swamp/.test(d)) && i.add("Lightning"), n.size === 0 && n.add("None"), i.size === 0 && i.add("Physical"), { resistances: [...n], weaknesses: [...i] };
}
const Yr = (s, a) => a ? 3 : 0;
function Kr(s, a = [], l = Yr) {
  const d = /* @__PURE__ */ new Set([...s, ...a]), n = new Set(a);
  return Object.keys(js).map((i) => {
    const o = js[i], c = Ur(i, o.description);
    return {
      kind: i,
      name: o.name,
      hp: o.maxHp,
      minDmg: o.minDmg,
      maxDmg: o.maxDmg,
      dr: o.dr,
      exp: o.exp,
      isBoss: o.isBoss,
      isElite: o.isElite,
      description: o.description,
      move: cl(i),
      temper: va[i] && dl[va[i]],
      resistances: c.resistances,
      weaknesses: c.weaknesses,
      discovered: d.has(i),
      metThisRun: n.has(i),
      known: l(i, d.has(i))
    };
  });
}
function zt(s, a) {
  const l = Kr(a.discovered, a.thisRun, a.knowledge), d = s.trim().toLowerCase();
  return l.filter((n) => {
    if (a.onlyDiscovered && !n.discovered) return !1;
    if (!d) return !0;
    if (!n.discovered) return !1;
    const i = [
      n.name,
      n.kind,
      n.description,
      // a search finds nothing the page would not show
      ...n.known >= 3 ? [n.move?.name ?? "", n.move?.text ?? "", n.move?.counter ?? "", ...n.resistances, ...n.weaknesses] : []
    ].join(" ").toLowerCase();
    return d.split(/\s+/).every((o) => i.includes(o));
  });
}
function Vr(s, a, l) {
  const d = s.trim() ? rl(s) : ol, n = zt(s, { discovered: a, onlyDiscovered: !0, knowledge: l });
  return { rules: d, monsters: n };
}
const Qr = ({ save: s }) => {
  const a = new Set(s.trophies ?? []), l = new Set(s.endlessMilestones ?? []), d = s.memorials ?? [];
  return /* @__PURE__ */ e.jsxs("section", { "aria-label": "Trophies and plaques", "data-testid": "hearth-honours", className: "spd-exhibit", style: { marginTop: 10 }, children: [
    /* @__PURE__ */ e.jsxs("strong", { children: [
      "Trophies (",
      a.size,
      "/",
      ka.length,
      ")"
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }, children: ka.map((n) => {
      const i = a.has(n.id);
      return /* @__PURE__ */ e.jsxs("figure", { className: `spd-exhibit-card${i ? "" : " is-missing"}`, "data-trophy": n.id, children: [
        /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", style: { fontSize: 26 }, children: i ? n.icon : "▫️" }),
        /* @__PURE__ */ e.jsxs("figcaption", { children: [
          /* @__PURE__ */ e.jsx("strong", { children: i ? n.name : n.pedestal }),
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: i ? n.lore : "Empty." })
        ] })
      ] }, n.id);
    }) }),
    (l.size > 0 || (s.charterCount ?? 0) > 0) && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("strong", { children: [
        "Abyssal Milestones (",
        l.size,
        "/",
        Na.length,
        ")"
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }, children: Na.map((n) => {
        const i = l.has(n.id);
        return /* @__PURE__ */ e.jsxs("figure", { className: `spd-exhibit-card${i ? "" : " is-missing"}`, "data-milestone": n.id, children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", style: { fontSize: 22 }, children: i ? n.icon : "▫️" }),
          /* @__PURE__ */ e.jsxs("figcaption", { children: [
            /* @__PURE__ */ e.jsx("strong", { children: i ? n.name : "Unclaimed" }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: n.desc })
          ] })
        ] }, n.id);
      }) }),
      (s.charterCount ?? 0) > 0 && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", style: { marginTop: 4 }, children: [
        "📜 Guild Charters sealed at the Hearth: ",
        s.charterCount
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("strong", { children: "Weapon feats" }),
    /* @__PURE__ */ e.jsx("ul", { style: { listStyle: "none", margin: 0, padding: 0 }, children: Object.values(hl).map((n) => {
      const i = Math.min(n.target, s.weaponMastery?.[n.family] ?? 0);
      return /* @__PURE__ */ e.jsxs("li", { style: { marginTop: 4 }, children: [
        /* @__PURE__ */ e.jsxs("span", { style: { fontWeight: 700, color: i >= n.target ? "var(--venom-hi)" : void 0 }, children: [
          i >= n.target ? "✓ " : "",
          n.name
        ] }),
        " ",
        i,
        "/",
        n.target,
        /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", style: { display: "block" }, children: i >= n.target ? n.lore : n.goalText })
      ] }, n.id);
    }) }),
    /* @__PURE__ */ e.jsx("strong", { children: "Winning runs" }),
    d.length === 0 ? /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Win an expedition and its plaque hangs here." }) : /* @__PURE__ */ e.jsx("ol", { style: { margin: 0, paddingLeft: 20 }, children: d.map((n) => /* @__PURE__ */ e.jsxs("li", { style: { marginTop: 4 }, children: [
      /* @__PURE__ */ e.jsx("strong", { children: n.heroName }),
      n.heroName !== ae[n.heroClass]?.name && `, ${ae[n.heroClass]?.name ?? ""}`,
      " · level ",
      n.level,
      " · ",
      n.score,
      " points · ",
      n.turns,
      " turns",
      /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", style: { display: "block" }, children: [
        [n.weaponName, n.armorName, ...n.relics.map((i) => Hs.get(i)?.name)].filter(Boolean).join(", "),
        " (",
        n.date,
        ")"
      ] })
    ] }, n.id)) })
  ] });
};
function Jr(s) {
  const a = s.code ? _t(s.code) : null;
  return a?.ok ? a.setup : { seed: s.seed, heroClass: s.heroClass, difficulty: s.difficulty, maxDepth: s.maxDepth, challenges: gn(s.challenges), ascension: 0, heroic: !1, bossRush: !1, mystery: !1 };
}
function Xr({ engine: s, onPlay: a }) {
  const [l, d] = w.useState(pl), [n, i] = w.useState(""), o = s.state.config, c = l.find((p) => p.seed === o.seed && p.heroClass === o.heroClass);
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "seed-bookmarks", children: [
    /* @__PURE__ */ e.jsx("strong", { children: "Saved seeds" }),
    /* @__PURE__ */ e.jsxs(
      "form",
      {
        className: "spd-bookmark-form",
        onSubmit: (p) => {
          p.preventDefault(), d(ml({ seed: o.seed, heroClass: o.heroClass, note: n, savedAt: (/* @__PURE__ */ new Date()).toISOString(), difficulty: o.difficulty, maxDepth: o.maxDepth, challenges: o.challenges ?? [], code: mn(o) ? bn(un(o)) : void 0 })), i("");
        },
        children: [
          /* @__PURE__ */ e.jsx(
            "input",
            {
              type: "text",
              value: n,
              maxLength: 120,
              onChange: (p) => i(p.target.value),
              placeholder: c?.note || "Why is this one worth coming back to?",
              "aria-label": "Note for this run's seed"
            }
          ),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn", type: "submit", children: c ? "Update note" : "Save this run's seed" })
        ]
      }
    ),
    l.map((p) => /* @__PURE__ */ e.jsxs("div", { className: "spd-bookmark", children: [
      /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsx("strong", { children: p.note || p.seed }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          ae[p.heroClass]?.name ?? p.heroClass,
          " · ",
          Ln(p.maxDepth),
          p.difficulty === "hard" ? " · Hard" : "",
          p.challenges.length ? ` · ${p.challenges.length} ${p.challenges.length === 1 ? "omen" : "omens"}` : "",
          p.note ? ` · ${p.seed}` : ""
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", children: [
        a && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => a(Jr(p)), children: "Play" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-label": `Remove ${p.note || p.seed}`, onClick: () => d(ul(p.seed, p.heroClass)), children: "Remove" })
      ] })
    ] }, `${p.seed}|${p.heroClass}`))
  ] });
}
const Zr = (s) => s ? s.slice(0, 10) : "";
function eo(s) {
  return [
    ["Gear", s.finalGear?.join(", ")],
    ["Finds", (s.rareFinds ?? s.notable)?.join(", ")],
    ["Bosses", s.bosses?.map(fl).join(", ")],
    ["Origin", s.origin ? bs.get(s.origin)?.name : void 0],
    ["Boon", s.boon ? yl(s.boon)?.name ?? s.boon : void 0],
    ["Omens", [...(s.challenges ?? []).map(ut), s.heroic ? "Heroic" : "", s.ascension ? `Ascension ${s.ascension}` : ""].filter(Boolean).join(", ")],
    ["Party", s.party?.join(", ")],
    ["Gold", s.goldFound !== void 0 ? `${s.goldFound} found, ${s.goldSpent ?? 0} spent` : void 0],
    ["Damage", s.damageDealt !== void 0 ? `${s.damageDealt} dealt, ${s.damageTaken ?? 0} taken` : void 0],
    ["Mind", s.sanityLow !== void 0 ? `lowest ${s.sanityLow}${s.darkTurns ? `, ${s.darkTurns} turns in the dark` : ""}` : void 0],
    ["At the end", s.conditions?.join(". ")],
    ["Seed", s.seed],
    ["Version", s.party ? void 0 : jn(s) ?? void 0]
  ].filter((l) => !!l[1]);
}
const so = ({ engine: s, history: a, onReplaySeed: l }) => {
  const [d, n] = w.useState({ outcome: "all", sortBy: "date", kind: "all", query: "" }), [i, o] = w.useState([]), [c, p] = w.useState(null), u = xl(a, d), h = gl(a), g = [...new Set(a.map(Dn))], y = i.map((x) => a.find((T) => T.id === x)), I = y[0] && y[1] ? jl(y[0], y[1], bl()) : null, f = (x) => x >= 0 ? `+${x}` : `${x}`;
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "archive", children: [
    h.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-bests", "aria-label": "Personal records", children: h.map((x) => /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
      /* @__PURE__ */ e.jsx("span", { children: x.label }),
      /* @__PURE__ */ e.jsx("strong", { children: x.value }),
      /* @__PURE__ */ e.jsx("small", { className: "spd-hint-line", children: x.run.name ?? ae[x.run.heroClass]?.name ?? "" })
    ] }, x.label)) }),
    h.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Records count ordinary, daily and weekly runs. Challenge, seeded and party runs are listed below on their own." }),
    /* @__PURE__ */ e.jsx(Xr, { engine: s, onPlay: l }),
    a.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-archive-bar", children: [
      /* @__PURE__ */ e.jsxs("select", { "aria-label": "Show runs by outcome", value: d.outcome, onChange: (x) => n({ ...d, outcome: x.target.value }), children: [
        /* @__PURE__ */ e.jsx("option", { value: "all", children: "Every outcome" }),
        /* @__PURE__ */ e.jsx("option", { value: "victory", children: "Ended well" }),
        /* @__PURE__ */ e.jsx("option", { value: "dead", children: "Deaths" })
      ] }),
      g.length > 1 && /* @__PURE__ */ e.jsxs("select", { "aria-label": "Show runs by kind", value: d.kind, onChange: (x) => n({ ...d, kind: x.target.value }), children: [
        /* @__PURE__ */ e.jsx("option", { value: "all", children: "Every kind" }),
        g.map((x) => /* @__PURE__ */ e.jsx("option", { value: x, children: wa[x] }, x))
      ] }),
      /* @__PURE__ */ e.jsxs("select", { "aria-label": "Sort runs by", value: d.sortBy, onChange: (x) => n({ ...d, sortBy: x.target.value }), children: [
        /* @__PURE__ */ e.jsx("option", { value: "date", children: "Newest" }),
        /* @__PURE__ */ e.jsx("option", { value: "score", children: "Score" }),
        /* @__PURE__ */ e.jsx("option", { value: "depth", children: "Depth" }),
        /* @__PURE__ */ e.jsx("option", { value: "kills", children: "Kills" }),
        /* @__PURE__ */ e.jsx("option", { value: "turns", children: "Turns" })
      ] }),
      /* @__PURE__ */ e.jsx("input", { type: "search", "aria-label": "Search past runs", placeholder: "Name, foe, gear, seed…", value: d.query, onChange: (x) => n({ ...d, query: x.target.value }) })
    ] }),
    I && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "run-comparison-box", children: [
      /* @__PURE__ */ e.jsxs("strong", { children: [
        I.runA.name ?? "First",
        " beside ",
        I.runB.name ?? "second"
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Score ",
        f(I.scoreDelta),
        " · Depth ",
        f(I.depthDelta),
        " · Kills ",
        f(I.killsDelta),
        " · Turns ",
        f(I.turnsDelta)
      ] }),
      (I.onlyAGear.length > 0 || I.onlyBGear.length > 0) && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Gear: ",
        I.onlyAGear.join(", ") || "—",
        " against ",
        I.onlyBGear.join(", ") || "—"
      ] }),
      I.pacingRows.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Reached on turn: ",
        I.pacingRows.slice(0, 5).map((x) => `Floor ${x.depth}: ${x.turnA ?? "—"} and ${x.turnB ?? "—"}`).join(" · ")
      ] })
    ] }),
    u.length === 0 && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: a.length ? "No run matches." : "Nobody has gone down yet. Finished runs are written here." }),
    u.map((x) => /* @__PURE__ */ e.jsxs("details", { className: "spd-inspect-box spd-run", style: { marginTop: 0 }, children: [
      /* @__PURE__ */ e.jsxs("summary", { children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          x.name ?? ae[x.heroClass]?.name ?? "A delver",
          Dn(x) !== "random" && /* @__PURE__ */ e.jsx("span", { className: "spd-run-tag", children: wa[Dn(x)] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          mt(x),
          " · Level ",
          x.level
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          x.outcome === "victory" ? `${x.ending ? Ys(x.ending, x.maxDepth ?? 25).title : "Victory"}, Floor ${x.depth}${x.endless ? " of the Endless Depths" : ""}` : x.cause || `Fell on Floor ${x.depth}`,
          " · ",
          x.score.toLocaleString("en-US"),
          " points",
          x.turns ? ` · ${x.turns.toLocaleString("en-US")} turns` : "",
          " · ",
          x.kills,
          " kills",
          x.date ? ` · ${Zr(x.date)}` : ""
        ] })
      ] }),
      /* @__PURE__ */ e.jsx("dl", { children: eo(x).map(([T, F]) => /* @__PURE__ */ e.jsxs(Ee.Fragment, { children: [
        /* @__PURE__ */ e.jsx("dt", { children: T }),
        /* @__PURE__ */ e.jsx("dd", { children: F })
      ] }, T)) }),
      x.routes && x.routes.length > 0 && /* @__PURE__ */ e.jsxs("details", { className: "spd-run-route", children: [
        /* @__PURE__ */ e.jsx("summary", { children: "Route by floor" }),
        /* @__PURE__ */ e.jsx("ol", { children: x.routes.map((T) => /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsxs("strong", { children: [
            "Floor ",
            T.depth
          ] }),
          " ",
          T.turns,
          " turns",
          T.rooms > 1 ? ` · ${T.seen >= T.rooms ? "every room seen" : `skipped ${T.rooms - T.seen} of ${T.rooms} rooms`}` : "",
          T.returns ? ` · came back ${T.returns === 1 ? "once" : `${T.returns} times`}` : "",
          T.finds.length ? ` · found ${T.finds.join(", ")}` : ""
        ] }, T.depth)) })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginTop: 6 }, children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => void fn(x.party || /^(DAILY|WEEKLY)-/.test(x.seed) ? x.seed : bn(et(x))).then((T) => p(T ? x.id : null)), children: c === x.id ? "✓ Copied" : x.party || /^(DAILY|WEEKLY)-/.test(x.seed) ? "Copy seed" : "Copy run code" }),
        l && !x.party && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", title: "The same seed, omens, origin and length again. A chosen seed earns no embers or Ascension.", onClick: () => l(et(x)), children: "Replay seed" }),
        /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${i.includes(x.id) ? "spd-btn-accent" : ""}`, "aria-pressed": i.includes(x.id), onClick: () => o((T) => T.includes(x.id) ? T.filter((F) => F !== x.id) : [...T.slice(-1), x.id]), children: i.includes(x.id) ? "✓ Comparing" : "Compare" })
      ] })
    ] }, x.id))
  ] });
}, no = ["gnoll brute", "poison", "the dark", "Vaelor"];
function ao(s, a) {
  const l = ["warrior", "mage", "rogue", "huntress", "duelist", "cleric"][s % 6];
  return {
    v: 2,
    id: `dev-${Date.now()}-${s}`,
    date: new Date(Date.now() - s * 864e5).toISOString(),
    seed: `DEV-${s}`,
    entry: "random",
    outcome: s % 5 === 4 ? "victory" : "dead",
    ending: s % 5 === 4 ? "daylight" : void 0,
    name: ["Berit Pike", "Joren Sallow", "Edda Farrow", "Cael Wickham", "Runa Marrow", "Tove Quarry"][s % 6],
    heroClass: l,
    maxDepth: 25,
    depth: a,
    level: 2 + a,
    kills: 10 * a,
    score: 900 * a,
    turns: 420 * a,
    cause: `Slain by gnoll brute on Floor ${a}`,
    slainBy: "gnoll brute",
    finalGear: ["Longsword +2", "Scale Armor"]
  };
}
const to = ({ engine: s, onConclude: a, onRefresh: l }) => {
  const d = vl(s.state), n = (o, c) => {
    s.debugLean(o), c === "climb" ? (s.beginAmuletAscent(), s.debugConcludeClimb()) : c !== "offer" && s.claimAmuletVictory(c), a();
  }, i = { display: "flex", flexWrap: "wrap", gap: 6, margin: "6px 0" };
  return /* @__PURE__ */ e.jsxs("details", { className: "spd-inspect-box", style: { marginTop: 0, marginBottom: 10 }, "data-testid": "conclusion-lab", children: [
    /* @__PURE__ */ e.jsx("summary", { children: /* @__PURE__ */ e.jsx("strong", { children: "Endings and deaths" }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      "Flame ",
      d.flame.toFixed(1),
      " · dark ",
      d.dark.toFixed(1),
      " · rest ",
      d.rest.toFixed(1),
      " · leaning: ",
      kl(s.state) ?? "none"
    ] }),
    /* @__PURE__ */ e.jsxs("div", { style: i, children: [
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => n("flame", "return"), children: xs.rekindled.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => n("dark", "return"), children: xs.long_dark.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => n("rest", "return"), children: xs.last_verse.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => n("balance", "return"), children: xs.tenth_watch.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => n("none", "climb"), children: xs.homecoming.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => n("none", "leave"), children: xs.daylight.title })
    ] }),
    /* @__PURE__ */ e.jsx("div", { style: i, children: ["flame", "dark", "rest", "balance", "none"].map((o) => /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => n(o, "offer"), children: [
      "Crown, ",
      o
    ] }, o)) }),
    /* @__PURE__ */ e.jsx("div", { style: i, children: no.map((o) => /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => {
      s.debugDie(o), a();
    }, children: [
      "Die: ",
      o
    ] }, o)) }),
    /* @__PURE__ */ e.jsxs("div", { style: i, children: [
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
        for (let o = 0; o < 6; o++) Nl(ao(o, 3 + o * 2));
        l();
      }, children: "Add six past runs" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
        s.debugTrace({ id: `dev-${Date.now()}`, name: "Berit Pike", heroClass: "huntress", depth: 1, slainBy: "gnoll brute" }), l();
      }, children: "Trace on this floor" }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => {
        wl((o) => {
          o.met = [];
        }), l();
      }, children: [
        "Forget traces met (",
        Qn().met.length,
        ")"
      ] }),
      /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
        Cl().length,
        " runs in the archive"
      ] })
    ] })
  ] });
}, lo = ["sewers", "prison", "caves", "metropolis", "halls"], st = (s) => Es[s].name, Pn = (s) => s.length < 2 ? s.join("") : `${s.slice(0, -1).join(", ")} and ${s[s.length - 1]}`;
function io(s) {
  const a = Jn.get(s);
  return a ? [...a.sold] : Object.entries($l()).filter(([, l]) => l.has(s)).map(([l]) => l);
}
const ro = {
  gold: "Chests, foes, and most floors.",
  amulet_of_yendor: "At the bottom.",
  worn_shortsword: "What a Vanguard starts with.",
  mages_staff: "What a Runecaster starts with.",
  studded_gloves: "What a Thornstalker starts with.",
  rapier: "What a Bladedancer starts with, and loose on early floors.",
  cudgel: "What a Lampbearer starts with.",
  dagger: "What a Nightblade starts with, and loose on early floors.",
  cloak_of_shadows: "What a Nightblade starts with.",
  spirit_bow: "What a Thornstalker starts with.",
  holy_tome: "What a Lampbearer starts with.",
  lore_page: "Loose pages, anywhere.",
  awakening_spark: "Guardians, and the finest wagers.",
  pickaxe: "Abandoned workings.",
  quest_keepsake: "Someone will ask you for it.",
  ring_gloam: "The Lampless, and hidden places."
}, oo = {
  weapon: "Loose on floors, in chests, and from guardians.",
  armor: "Loose on floors, in chests, and from guardians.",
  ring: "Chests, treasure rooms, and now and then loose on a floor.",
  wand: "Chests, treasure rooms, and now and then loose on a floor.",
  potion: "Loose on floors, in chests and alchemy rooms.",
  scroll: "Loose on floors, in chests and libraries.",
  thrown: "Loose on floors.",
  seed: "Gardens, alchemy rooms, and loose on floors.",
  fuel: "Beside the lamp oil, on some floors.",
  food: "Loose on floors, and from anyone selling supplies.",
  key: "Somewhere on the floor whose door it opens.",
  misc: "Treasure rooms and showpieces."
};
function co(s) {
  const a = Qe[s], l = [], d = Jn.get(s), n = Sl.get(s), i = zn.get(s);
  d ? d.regions.length && l.push(`${Pn(d.regions.map(st))}: floors, chests, and what foes carry.`) : n ? l.push("boss" in n.source ? "A guardian’s trophy, once a run." : "A hidden reliquary, once a run.") : i ? l.push(`${st(i.region)}: ${i.place}.`) : xt.includes(s) ? l.push("Elites, and drawn out of a piece by an arcanist.") : l.push(ro[s] ?? oo[a.category] ?? "Somewhere below.");
  const o = io(s);
  o.length && l.push(`${d && !d.regions.length ? "Only sold" : "Sold"} by the ${Pn(o.map((c) => gt[c].name.replace(/^The /, "")))}.`);
  for (const c of jt.filter((p) => p.resultTemplateId === s)) l.push(`Alchemy pot: ${Pn(c.ingredients.map((p) => Qe[p]?.name ?? p))}.`);
  return d && (d.category === "weapon" || d.category === "armor") && d.regions.length && l.push("An armorer can recast a plain piece of its tier in this pattern."), l;
}
function ho() {
  return Object.values(Qe).map((s) => ({
    id: s.templateId,
    name: s.name,
    category: s.category,
    tier: s.tier,
    color: s.color,
    text: s.description,
    where: co(s.templateId),
    regions: Jn.get(s.templateId)?.regions ?? (zn.has(s.templateId) ? [zn.get(s.templateId).region] : lo)
  }));
}
const po = {
  sconce: { name: "Cold sconces", text: "A wall lamp takes a flame and gives one back. Lit, it holds the dark off the room for good." },
  vigil_lamp: { name: "Vigil lamps", text: "Somebody meant these to be kept. Lighting one steadies the mind as well as the room." },
  ritual: { name: "Interrupted rites", text: "The chanters need all their voices. Break the circle and the rite falls in on itself." },
  avenues_lit: { name: "The lamplighter's round", text: "Lamps asked for by name matter more to the one asking than the oil they cost." },
  explorer: { name: "The lost", text: "Not everyone who went down is dead. A little help sends one home, and they remember." },
  rescue: { name: "Shackles", text: "The chains down here will open for anyone who stops to try them." },
  veiled_door: { name: "Doors that are not there", text: "A frayed mind can find a door in a wall. It opens. It does lead somewhere." },
  veiled_shrine: { name: "Shrines out of sight", text: "Some things only stand still for a mind that is coming apart, and they deal fairly, after their fashion." },
  veiled_peddler: { name: "The peddler nobody sees", text: "There is a trader who sells only to the badly frayed." },
  singing_stone: { name: "Singing stone", text: "The stone remembers a tune. Standing near it a while, so do you." },
  dark_reading: { name: "Marks for the dark", text: "Some writing shows only with the torch out, or when you are not yourself." },
  gloam_mark: { name: "Gloam marks", text: "Pale marks on the wall point to things. Whoever left them could see without a light." },
  hollow_met: { name: "The one who follows", text: "Stay long enough in the dark and something tall comes to look. Light sends it off. So does being in good spirits." },
  walked_dark: { name: "Walking blind", text: "With the torch out you are much harder to see, and so is everything else." },
  choir_circle: { name: "The Choir's circle", text: "Sit where they sat, and it is quiet for a time." },
  lair_terror: { name: "Lairs", text: "Behind the walls that breathe there is sometimes a thing the whole region has been walking round." },
  undone_guardian: { name: "Guardians", text: "Each guardian leans on something in its hall. Take that away first." },
  secret_chamber: { name: "Walls that breathe", text: "Water, moss or ash where none should be: there is a room behind it." },
  legacy: { name: "Those before you", text: "Now and then the bones are somebody you sent." }
}, mo = [
  { asks: "gloam_mark", until: "dark_reading", text: "Whoever left the gloam marks wrote more than marks. How did they read it?" },
  { asks: "walked_dark", until: "hollow_met", text: "With the torch out, it felt as though something else had stopped to listen." },
  { asks: "hollow_met", until: "veiled_shrine", text: "The tall one looked at an empty corner before it looked at you. What stands there?" },
  { asks: "singing_stone", until: "choir_circle", text: "The stone knows half a tune. Somebody sat somewhere and sang the rest." },
  { asks: "veiled_door", until: "veiled_peddler", text: "Someone had swept the floor behind the door that was not there." },
  { asks: "secret_chamber", until: "lair_terror", text: "Some of the walls that breathe have claw marks on this side." },
  { asks: "vigil_lamp", until: "avenues_lit", text: "The vigil lamps were on somebody's round. Who is still waiting for them?" }
], uo = ({ profile: s }) => {
  const a = Sa.filter((l) => s.endings[l]);
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "journal-endings", children: [
    a.map((l) => {
      const d = xs[l], n = s.endings[l];
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, borderColor: d.color }, children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: d.icon }),
          " ",
          d.title
        ] }),
        /* @__PURE__ */ e.jsx("p", { style: { margin: "4px 0" }, children: d.memory }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          "First by ",
          n.name ? `${n.name}, ` : "",
          ae[n.heroClass]?.name ?? "a delver",
          n.first ? `, ${n.first}` : "",
          n.times > 1 ? ` · ${n.times} times since the first telling` : ""
        ] })
      ] }, l);
    }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: a.length === 0 ? "No descent has come to its end yet." : a.length < Sa.length ? "It could have gone another way. What you do on the way down is most of it." : "You have seen it end every way it can." })
  ] });
}, xo = ({ profile: s, now: a }) => {
  const [l, d] = w.useState(""), n = l.trim().toLowerCase(), i = (...g) => !n || g.join(" ").toLowerCase().includes(n), o = /* @__PURE__ */ new Set([...s.craft, ...Object.keys(a?.deeds ?? {})]), c = Object.entries(po).filter(([g, y]) => o.has(g) && i(y.name, y.text)), p = [.../* @__PURE__ */ new Set([...s.gear, ...a?.gear ?? []])].map((g) => bt.get(g) ?? Il.get(g)).filter((g) => !!g).filter((g) => i(g.name, g.text)), u = mo.filter((g) => o.has(g.asks) && !o.has(g.until) && i(g.text)), h = o.size > 0 || s.gear.length > 0 || !!a?.gear.length;
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "journal-fieldcraft", children: [
    /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Written down once you have seen it for yourself." }),
    h && /* @__PURE__ */ e.jsx("div", { className: "spd-archive-bar", children: /* @__PURE__ */ e.jsx("input", { type: "search", "aria-label": "Search fieldcraft", placeholder: "Search…", value: l, onChange: (g) => d(g.target.value) }) }),
    c.length > 0 && /* @__PURE__ */ e.jsx("strong", { children: "The dungeon" }),
    c.map(([g, y]) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
      /* @__PURE__ */ e.jsx("strong", { children: y.name }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: y.text })
    ] }, g)),
    u.length > 0 && /* @__PURE__ */ e.jsx("strong", { children: "Unresolved" }),
    u.map((g) => /* @__PURE__ */ e.jsx("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: g.text }) }, g.asks)),
    p.length > 0 && /* @__PURE__ */ e.jsx("strong", { children: "Gear, at work" }),
    p.map((g) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
      /* @__PURE__ */ e.jsx("strong", { children: g.name }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        g.text,
        g.drawback ? ` ${g.drawback}` : ""
      ] })
    ] }, g.id)),
    !c.length && !p.length && !u.length && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: h && n ? "Nothing matches." : "Nothing yet." })
  ] });
}, _n = {
  weapon: "Weapons",
  armor: "Armor",
  ring: "Rings",
  wand: "Wands",
  potion: "Potions",
  scroll: "Scrolls & stones",
  thrown: "Thrown",
  fuel: "Torch oils",
  seed: "Seeds",
  food: "Food",
  key: "Keys",
  gold: "Gold",
  misc: "Artifacts & oddments"
}, go = ({ found: s }) => {
  const [a, l] = w.useState(""), [d, n] = w.useState("all"), i = w.useMemo(ho, []), o = new Set(s), c = a.trim().toLowerCase(), p = i.filter((h) => (d === "all" || h.category === d) && (!c || `${h.name} ${h.where.join(" ")} ${o.has(h.id) ? `${h.text} ${Ca.get(h.id)?.name ?? ""}` : ""}`.toLowerCase().includes(c))), u = Object.keys(_n).filter((h) => i.some((g) => g.category === h));
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "journal-compendium", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      i.filter((h) => o.has(h.id)).length,
      " of ",
      i.length,
      " held. What an item does is written in once you have had one; where to look is not a secret."
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-archive-bar", children: [
      /* @__PURE__ */ e.jsx("input", { type: "search", "aria-label": "Search items", placeholder: "Name, place, merchant…", value: a, onChange: (h) => l(h.target.value) }),
      /* @__PURE__ */ e.jsxs("select", { "aria-label": "Kind of item", value: d, onChange: (h) => n(h.target.value), children: [
        /* @__PURE__ */ e.jsx("option", { value: "all", children: "Everything" }),
        u.map((h) => /* @__PURE__ */ e.jsx("option", { value: h, children: _n[h] }, h))
      ] })
    ] }),
    p.map((h) => {
      const g = o.has(h.id), y = Ca.get(h.id);
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, borderColor: g ? h.color : void 0 }, children: [
        /* @__PURE__ */ e.jsx("strong", { children: h.name }),
        " ",
        /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          _n[h.category],
          h.tier ? `, tier ${h.tier}` : "",
          g ? "" : ", not yet held"
        ] }),
        g && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: h.text }),
        g && y && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { children: y.name }),
          ": ",
          y.text,
          y.drawback ? ` ${y.drawback}` : ""
        ] }),
        h.where.map((I) => /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: /* @__PURE__ */ e.jsx("i", { children: I }) }, I))
      ] }, h.id);
    }),
    !p.length && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Nothing matches." })
  ] });
}, nt = (s) => `${s} ${s === 1 ? "item" : "items"}`, jo = ({ items: s, hidden: a, salvage: l, mats: d, sell: n, resale: i, allShown: o, nameOf: c, onToggleShown: p, onSalvage: u, onSell: h, onMark: g, onDone: y }) => {
  const I = s.map((q) => q.id).join(), [f, x] = w.useState(null), T = f?.picks === I ? f.how : null, F = T === "sell" ? n : T === "salvage" ? l : null, A = (q, K) => (q === "sell" ? h : u)(K.ids), O = (q, K) => K.doubts.length ? x({ how: q, picks: I }) : A(q, K), v = s.length === 0, R = !v && s.every((q) => q.locked), G = s.filter((q) => !q.locked), $ = G.length > 0 && G.every((q) => q.junk), P = n ? Math.min(n.kept, l.kept) : l.kept;
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-picks has-ask", role: "region", "aria-label": "Picked items", "data-testid": "picks-bar", children: [
    F && T && /* @__PURE__ */ e.jsxs("div", { className: "tw-ask-pop", role: "group", "aria-label": `${T === "sell" ? "Sell" : "Salvage"} these?`, "data-testid": "picks-ask", children: [
      /* @__PURE__ */ e.jsxs("b", { children: [
        T === "sell" ? "Sell" : "Salvage",
        " ",
        nt(F.ids.length),
        "?"
      ] }),
      /* @__PURE__ */ e.jsxs("ul", { className: "spd-picks-doubts", children: [
        F.doubts.slice(0, 5).map(({ item: q, why: K }) => /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsx("b", { children: c(q) }),
          ": ",
          K
        ] }, q.id)),
        F.doubts.length > 5 && /* @__PURE__ */ e.jsxs("li", { children: [
          "and ",
          F.doubts.length - 5,
          " more like these"
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "tw-ask-acts", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => x(null), children: "Keep them" }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-ghost-danger", onClick: () => A(T, F), children: [
          T === "sell" ? "Sell" : "Salvage",
          " (+",
          F.gold,
          "g)"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-picks-line", children: [
      /* @__PURE__ */ e.jsx("span", { role: "status", children: v ? "Tap items to pick them." : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsxs("b", { children: [
          s.length,
          " picked"
        ] }),
        a > 0 ? `, ${a} not shown` : "",
        l.slots > 0 ? ` · frees ${l.slots} slot${l.slots === 1 ? "" : "s"}` : ""
      ] }) }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: p, children: o ? "Pick none" : "Pick all" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: y, "data-testid": "picks-done", children: "Done" })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-picks-acts", children: [
      n && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", disabled: !n.ids.length, onClick: () => O("sell", n), children: [
        /* @__PURE__ */ e.jsx(C, { name: "gold", size: 14 }),
        " Sell",
        n.ids.length ? ` ${n.ids.length} (+${n.gold}g)` : ""
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${n ? "" : "spd-btn-accent"}`, disabled: !l.ids.length, onClick: () => O("salvage", l), "data-testid": "picks-salvage", children: [
        /* @__PURE__ */ e.jsx(C, { name: "salvage", size: 14 }),
        " Salvage",
        l.ids.length ? ` ${l.ids.length} (+${l.gold}g)` : ""
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: v, "aria-pressed": R, onClick: () => g("locked", !R), children: [
        /* @__PURE__ */ e.jsx(C, { name: "lock", size: 14 }),
        " ",
        R ? "Unprotect" : "Protect"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: !G.length, "aria-pressed": $, onClick: () => g("junk", !$), children: [
        /* @__PURE__ */ e.jsx(C, { name: "trash", size: 14 }),
        " ",
        $ ? "Not junk" : "Junk"
      ] })
    ] }),
    (P > 0 || l.ids.length > 0 && !n) && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
      l.ids.length > 0 && !n && `Salvage gives ${l.gold}g${d}. A merchant would pay ${i}g.`,
      P > 0 && ` ${nt(P)} can't go: protected or bound to you.`
    ] })
  ] });
};
function bo(s, a, l, d) {
  const n = (p) => ({ x: (p.left + p.right) / 2, y: (p.top + p.bottom) / 2 }), i = n(s[a]);
  let o = -1, c = 1 / 0;
  return s.forEach((p, u) => {
    if (u === a) return;
    const h = n(p), g = (h.x - i.x) * l + (h.y - i.y) * d, y = Math.abs((h.x - i.x) * d) + Math.abs((h.y - i.y) * l);
    if (g <= 1 || l !== 0 && y > (s[a].bottom - s[a].top) / 2) return;
    const I = g + y * 2;
    I < c && (c = I, o = u);
  }), o;
}
const fo = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
function yo(s, a, l) {
  const d = fo[a];
  if (!d) return null;
  const n = [...s.querySelectorAll("[data-bag-id]:not(:disabled)")].filter((p) => p.getClientRects().length);
  if (!n.length) return null;
  let i = n.indexOf(document.activeElement);
  i < 0 && (i = n.findIndex((p) => p.dataset.bagId === l));
  const o = i < 0 ? 0 : bo(n.map((p) => p.getBoundingClientRect()), i, d[0], d[1]), c = n[o < 0 ? i : o];
  return c.focus(), c.scrollIntoView({ block: "nearest" }), c.dataset.bagId ?? null;
}
const vo = {
  quartermaster: "bag",
  armorer: "shield",
  alchemist: "potion",
  arcanist: "spark",
  curio: "crown",
  peddler: "trade",
  archivist: "journal",
  lampless: "eye"
}, ln = {
  imbue: "salvage",
  temper: "salvage",
  enchant: "spark",
  rework: "settings",
  identify: "search",
  uncurse: "skull",
  refuel: "oil",
  mend: "heart",
  steady: "mind",
  alms: "gold",
  edge: "sword",
  attune: "bolt",
  transmute: "trade",
  extract: "spark",
  recast: "salvage",
  charge: "bolt",
  survey: "map",
  whisper: "eye",
  barter: "trade",
  unname: "skull",
  hold: "save",
  scout: "explore",
  bargain: "journal",
  restock: "bag"
}, ss = {
  all: { label: "All", has: () => !0 },
  gear: { label: "Gear", has: (s) => s.category === "weapon" || s.category === "armor" || s.category === "ring" },
  magic: { label: "Magic", has: (s) => s.category === "wand" || s.category === "scroll" || s.category === "potion" },
  other: { label: "Supplies", has: (s) => !["weapon", "armor", "ring", "wand", "scroll", "potion"].includes(s.category) }
}, at = 300, tt = 2, lt = ({ items: s, value: a, onPick: l, label: d }) => {
  const n = Object.keys(ss).filter((i) => i === "all" || s.some(ss[i].has));
  return n.length < 3 ? null : /* @__PURE__ */ e.jsx("div", { className: "spd-mk-chips", role: "group", "aria-label": d, children: n.map((i) => /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${a === i ? "active" : ""}`, "aria-pressed": a === i, onClick: () => l(i), children: [
    ss[i].label,
    " ",
    s.filter(ss[i].has).length
  ] }, i)) });
}, ko = ({ deltas: s }) => {
  const a = s.filter((l) => l.dir !== 0 && l.vs !== void 0).slice(0, 3);
  return a.length ? /* @__PURE__ */ e.jsx("span", { className: "spd-mk-glance", children: a.map((l) => /* @__PURE__ */ e.jsxs("span", { className: l.dir > 0 ? "spd-mk-up" : "spd-mk-down", children: [
    l.dir > 0 ? "▲" : "▼",
    " ",
    l.label,
    " ",
    l.vs,
    " → ",
    l.value
  ] }, l.key)) }) : null;
}, No = ({ engine: s, onCoopCommand: a, onClose: l, onRefresh: d }) => {
  const [n, i] = w.useState("wares"), [o, c] = w.useState(null), [p, u] = w.useState(/* @__PURE__ */ new Set()), [h, g] = w.useState(null), [y, I] = w.useState(null), [f, x] = w.useState(null), [T, F] = w.useState(null), [A, O] = w.useState("all"), [v, R] = w.useState("all"), [G, $] = w.useState(""), [P, q] = w.useState(null), K = w.useRef(null), Q = s.getFloor(), B = s.state.hero, M = B.gold, b = Tl(Q), W = gt[b.kind], be = s.evalCtx, U = (r) => `${s.getDisplayName(r)}${r.quantity > 1 ? ` ×${r.quantity}` : ""}`, de = [...Q.buyback ?? []].reverse(), Ae = s.getShopServices(), oe = Q.shopHaggled ?? "none", ue = Dl(B), ce = s.packCapacity() - Hn(B.inventory), z = (r, m) => r ? q(m) : m.go();
  w.useEffect(() => {
    const r = K.current;
    !r || r.gold === M || (K.current = null, x({ text: r.text, tone: "good", undo: r.undo }));
  }, [M]);
  const fe = w.useRef(null);
  w.useEffect(() => {
    document.activeElement === document.body && fe.current?.focus({ preventScroll: !0 });
  });
  const te = (r, m, N, E) => {
    if (K.current = { text: N, undo: E, gold: M }, x(null), a) a(r);
    else {
      const H = m();
      if (H === !1 || typeof H == "object" && H !== null && "ok" in H && !H.ok) {
        K.current = null;
        const J = s.state.log[s.state.log.length - 1];
        x({ text: J?.text ?? "That did not go through.", tone: "bad" });
      } else s.state.hero.gold === M && (K.current = null, x({ text: N, tone: "good", undo: E }));
    }
    d();
  }, He = ft(B, be), ve = (r, m) => {
    const N = Q.shopItems.indexOf(r), E = r.item.id, H = m ? zs(m, b.kind) * Math.max(1, m.quantity) : 0;
    z(r.price >= at || !!(m && ms(m) && En(Zs(m)) >= tt), {
      title: `Buy ${U(r.item)}?`,
      lines: [`You pay ${r.price}g${H ? `, less ${H}g for ${U(m)}` : ""}.`, `Your purse: ${M}g → ${M - r.price + H}g.`, ...r.item.cursed ? ["It is cursed: once worn, it stays on until the curse is lifted."] : []],
      yes: `Buy · ${r.price - H}g`,
      go: () => te(
        { type: "buy_shop", index: N, itemId: E, ...m ? { tradeInId: m.id } : {} },
        () => s.buyShopItem(N, E, m?.id),
        `Bought ${U(r.item)} for ${r.price}g${m ? `, trading in ${U(m)}` : ""}.`
      )
    });
  }, We = (r) => {
    const m = r.item, N = s.evaluateItem(m), E = r.price - M, H = Aa(B, Q, r, M), J = Ll(Q, m.id), D = H !== null && E <= 0, V = D && He && !Aa(B, Q, r, M, He) ? He : null, xe = V ? zs(V, b.kind) * Math.max(1, V.quantity) : 0, qe = o === m.id || !!r.showpiece, ne = hs(m);
    return /* @__PURE__ */ e.jsxs(
      "li",
      {
        className: `spd-mk-ware ${r.showpiece ? "spd-mk-show" : ""} ${r.isDeal ? "spd-mk-deal" : ""} ${E > 0 ? "spd-mk-short" : ""}`,
        style: es(m),
        children: [
          /* @__PURE__ */ e.jsxs("button", { className: "spd-mk-ware-main", "aria-expanded": qe, disabled: r.showpiece, onClick: () => c(qe ? null : m.id), children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-icon-well", style: { borderColor: ne ? ls[ne].color : s.getItemDisplayColor(m) }, children: /* @__PURE__ */ e.jsx(Re, { item: m, displayColor: s.getItemDisplayColor(m), size: r.showpiece ? 40 : 28 }) }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
              r.showpiece && /* @__PURE__ */ e.jsx("span", { className: "spd-mk-ribbon", children: "Showpiece · one of a kind" }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-shop-name", children: [
                /* @__PURE__ */ e.jsx("strong", { className: "spd-rar-name", children: U(m) }),
                " ",
                /* @__PURE__ */ e.jsx(Gs, { item: m, compact: !r.showpiece }),
                r.isDeal && /* @__PURE__ */ e.jsx("span", { className: "spd-deal-tag", children: "Marked down" }),
                m.cursed && /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-cursed", children: [
                  /* @__PURE__ */ e.jsx(C, { name: "skull", size: 12 }),
                  " Cursed"
                ] }),
                ms(m) && /* @__PURE__ */ e.jsx(qn, { verdict: N.verdict }),
                ms(m) && /* @__PURE__ */ e.jsx(Sr, { mates: yt(B, m) })
              ] }),
              !qe && (N.deltas.some((Oe) => Oe.dir !== 0 && Oe.vs !== void 0) ? /* @__PURE__ */ e.jsx(ko, { deltas: N.deltas }) : /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line spd-mk-one", children: m.description })),
              !r.showpiece && /* @__PURE__ */ e.jsx("span", { className: "spd-mk-cue", "aria-hidden": "true", children: qe ? "Hide details ▴" : "Details ▾" })
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-buy", children: [
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: `spd-btn ${H && !V ? "" : "spd-btn-accent"}`,
                disabled: !!H && !V,
                "aria-label": V ? `Trade in ${U(V)} for ${U(m)}` : `Buy ${U(m)} for ${r.price} gold`,
                onClick: () => ve(r, V ?? void 0),
                children: [
                  r.originalPrice && r.originalPrice > r.price ? /* @__PURE__ */ e.jsxs("s", { children: [
                    r.originalPrice,
                    "g"
                  ] }) : null,
                  " ",
                  V ? `Trade · ${r.price - xe}g` : `${E > 0 ? "" : "Buy · "}${r.price}g`
                ]
              }
            ),
            E > 0 && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Need ",
              E,
              "g more"
            ] }),
            r.held && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Held for you" }),
            E > 0 && J !== null && J <= M && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-sm", title: Xs.hold.text, onClick: () => te({ type: "shop_service", service: "hold", itemId: m.id, price: J }, () => s.useShopService({ service: "hold", itemId: m.id, price: J }), `${U(m)} is held for you.`), children: [
              "Hold · ",
              J,
              "g"
            ] }),
            V && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Pack full: trades in ",
              U(V)
            ] }),
            D && !V && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: m.templateId === "pack_strap" ? "Backpack is at its largest" : "Backpack full" })
          ] }),
          qe && /* @__PURE__ */ e.jsx("div", { className: "spd-mk-detail", children: /* @__PURE__ */ e.jsx(Gn, { engine: s, item: m, evaluation: N, headless: !0, coop: !!a }) })
        ]
      },
      m.id
    );
  }, Le = Q.shopItems.some((r) => ss[A].has(r.item)) ? ss[A].has : ss.all.has, le = Q.shopItems.filter((r) => Le(r.item)), Be = le.filter((r) => r.showpiece), is = le.filter((r) => !r.showpiece && !r.staple), Ie = le.filter((r) => r.staple), we = B.inventory.map((r) => {
    const m = Ts(r), N = m ?? El(B, r, be), E = s.evaluateItem(r), H = zs(r, b.kind);
    return { it: r, refusal: m, guard: N, ev: E, unit: H, price: H * Math.max(1, r.quantity), extra: W.trade.includes(r.category), junk: !!r.junk || E.verdict === "junk" };
  }), Je = (r, m, N) => {
    a ? a({ type: "item_mark", itemId: r.id, mark: m, on: N }) : s.setItemMark(r.id, m, N), d();
  }, Ue = (r) => r.junk && !r.guard ? 0 : ms(r.it) ? r.guard ? 2 : 1 : 3;
  we.sort((r, m) => Ue(r) - Ue(m) || m.price - r.price);
  const Ce = we.filter((r) => r.junk && !r.guard), ye = we.filter((r) => !r.guard && !r.junk && r.ev.verdict === "inferior" && !(r.it.affixes?.length || r.it.enchant || r.it.glyph || r.it.edges?.length || r.it.socketedRune)), Te = we.some((r) => ss[v].has(r.it)) ? ss[v].has : ss.all.has, Fe = G.trim().toLowerCase(), Pe = we.filter((r) => Te(r.it) && (!Fe || U(r.it).toLowerCase().includes(Fe))), ke = (r) => r.reduce((m, N) => m + N.price, 0), Z = we.filter((r) => p.has(r.it.id) && !r.guard), _e = (r, m) => {
    const N = r.map((D) => D.it.id), E = r.filter((D) => ms(D.it) && En(Zs(D.it)) >= tt && D.ev.verdict !== "junk"), H = r.filter((D) => D.ev.verdict === "upgrade" || D.ev.verdict === "potential"), J = r.filter((D) => D.it.favorite);
    z(E.length + H.length + J.length > 0, {
      title: r.length === 1 ? `Sell ${U(r[0].it)}?` : `Sell ${r.length} items?`,
      lines: [
        ...E.length ? [`${E.slice(0, 4).map((D) => `${ls[Zs(D.it)].name}: ${U(D.it)}`).join(", ")}${E.length > 4 ? ` and ${E.length - 4} more` : ""}.`] : [],
        ...H.length ? [`${H.slice(0, 4).map((D) => U(D.it)).join(", ")}${H.length > 4 ? ` and ${H.length - 4} more` : ""} may be better than what you wear.`] : [],
        ...J.length ? ["It is one of your favourites."] : [],
        `You get ${ke(r)}g. It stays under Buy back at that price for as long as you are on this floor.`
      ],
      yes: `Sell · +${ke(r)}g`,
      go: () => Se(r, N, m)
    });
  }, Se = (r, m, N) => {
    u(/* @__PURE__ */ new Set()), te({ type: "sell_items", itemIds: m, bulk: N }, () => s.sellItems(m, N), `Sold ${r.length === 1 ? U(r[0].it) : `${r.length} items`} for ${ke(r)}g.`, m);
  }, Ye = (r, m) => {
    r.forEach((N, E) => {
      E === r.length - 1 ? te({ type: "buyback", itemId: N }, () => s.buyBackItem(N), m) : a ? a({ type: "buyback", itemId: N }) : s.buyBackItem(N);
    });
  }, Ke = (r, m, N, E, H = E?.sanity ?? 0) => {
    const D = Da(r, Q).find((xe) => xe.id === y), V = r === "transmute" || r === "barter";
    z(m >= at || H > 0 || V, {
      title: `${Xs[r].name}${E ? `: ${U(E.item)}` : ""}?`,
      lines: [
        Xs[r].text,
        ...E && !V ? [rs(r, E)] : [],
        ...D ? [`${D.name}. ${D.text}`] : [],
        ...m ? [`Your purse: ${M}g → ${M - m}g.`] : [],
        ...H ? [`Your sanity: ${Math.round(ue)} → ${Math.round(ue - H)}. No gold.`] : [],
        ...V ? ["There is no buying it back."] : []
      ].filter(Boolean),
      yes: H ? `Agree · −${H} sanity` : `Agree · ${m}g`,
      go: () => te(
        { type: "shop_service", service: r, price: m, ...E ? { itemId: E.item.id } : {}, ...D ? { enchant: D.id } : {} },
        () => s.useShopService({ service: r, price: m, itemId: E?.item.id, enchant: D?.id }),
        N
      )
    });
  }, rs = (r, m) => {
    const N = m.item;
    if (r === "temper") return s.isItemIdentified(N) ? [`+${N.level} → +${N.level + 1}`, ...Bt(s.state.hero, N)].join(" · ") : "one level better, whatever it is";
    if (r === "enchant") {
      const E = N.category === "armor" ? N.glyph : N.enchant;
      return E ? `replaces ${E}` : "plain";
    }
    if (r === "edge") return N.edges?.length ? `${N.edges.length} of ${$a.services.edge.most} edges` : "no edge yet";
    if (r === "charge") return `${N.charges ?? 0} of ${N.maxCharges} charges${vt(s.state.hero, N) ? ", and gathering" : ""}`;
    if (r === "imbue") {
      const E = y ? Ea(N, y) : void 0;
      return E ? `gains ${E.name}: ${E.text}${E.drawback ? ` Price: ${E.drawback}` : ""}` : "";
    }
    if (r === "extract") return `${N.socketedRune} rune`;
    if (r === "recast") {
      const E = Ml(N, Q);
      return E?.innate ? `becomes ${E.name}. ${E.innate.name}: ${E.innate.text}` : "";
    }
    if (r === "attune") return N.socketedRune ? `replaces the ${N.socketedRune} rune` : "no rune yet";
    if (r === "transmute" || r === "barter") {
      const E = Zs(N), H = ["common", "uncommon", "rare", "epic", "legendary", "mythic"][En(E) + 1];
      return r === "transmute" ? `for another ${ls[E].name} ${N.category}` : `for ${H === "epic" ? "an" : "a"} ${ls[H].name} ${N.category}`;
    }
    if (r === "rework") {
      const E = zl(N);
      return E ? `${E.icon} ${E.name}: ${E.text}` : "";
    }
    return r === "uncurse" || r === "bargain" || r === "unname" ? "cursed" : "unidentified";
  }, $e = [
    ["wares", "Buy", String(Q.shopItems.length)],
    ["services", "Services", null],
    ["sell", "Sell", Ce.length ? `${Ce.length} junk` : null],
    ["buyback", "Buy back", String(de.length)]
  ], Ve = (r) => {
    if (r.ctrlKey || r.metaKey || r.altKey) return;
    if (P) {
      if (r.key !== "Escape") return;
      q(null), r.preventDefault(), r.stopPropagation();
      return;
    }
    if (r.target.tagName === "INPUT" && r.target.type === "search") {
      r.key !== "Escape" && r.stopPropagation();
      return;
    }
    const m = $e.findIndex(([N]) => N === n);
    if (r.key === "ArrowDown" || r.key === "ArrowUp") Ol(r.currentTarget, r.key === "ArrowDown" ? 1 : -1);
    else if (r.key === "ArrowRight" || r.key === "ArrowLeft") {
      const N = $e[(m + (r.key === "ArrowRight" ? 1 : $e.length - 1)) % $e.length][0];
      i(N), r.currentTarget.querySelector(`[data-tab="${N}"]`)?.focus();
    } else if (/^[1-4]$/.test(r.key)) i($e[Number(r.key) - 1][0]);
    else return;
    r.preventDefault(), r.stopPropagation();
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { ref: fe, tabIndex: -1, className: "spd-modal spd-shop-modal spd-mk", style: { "--mk": W.tint }, onClick: (r) => r.stopPropagation(), onKeyDown: Ve, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: vo[b.kind], size: 20 }),
        " ",
        W.name
      ] }),
      /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-purse", title: a ? "The party's purse" : "Your purse", children: [
        /* @__PURE__ */ e.jsx(C, { name: "gold", size: 16 }),
        " ",
        /* @__PURE__ */ e.jsx(Rl, { value: M })
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-mk-greeting", children: W.greeting }),
    Q.merchant?.word && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", "data-testid": "merchant-word", children: Q.merchant.word === "bad" ? "📒 They have heard you take what is not yours: prices are a tenth higher." : "🤝 They have heard well of you: prices are a little lower." }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-tabs", role: "tablist", "aria-label": "Merchant", children: $e.map(([r, m, N]) => /* @__PURE__ */ e.jsxs("button", { role: "tab", "data-tab": r, "aria-selected": n === r, tabIndex: n === r ? 0 : -1, className: `tw-tab ${n === r ? "active" : ""}`, onClick: () => i(r), children: [
      m,
      N !== null && /* @__PURE__ */ e.jsx("span", { className: "tw-tab-n", children: N })
    ] }, r)) }),
    /* @__PURE__ */ e.jsx("div", { className: `spd-mk-note ${f ? `spd-mk-note-${f.tone}` : ""}`, role: "status", children: f ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx(C, { name: f.tone === "good" ? "check" : "warning", size: 14 }),
        " ",
        f.text
      ] }),
      f.undo && f.undo.every((r) => Q.buyback?.some((m) => m.item.id === r)) && /* @__PURE__ */ e.jsx("button", { className: "spd-chip-btn", onClick: () => Ye(f.undo, "Sale undone."), children: "Undo" })
    ] }) : /* @__PURE__ */ e.jsxs("span", { children: [
      "Pack ",
      Hn(B.inventory),
      "/",
      s.packCapacity(),
      ce <= 0 ? " · full" : "",
      W.tradeText ? ` · pays extra for ${W.tradeText}` : "",
      !a && s.getMerchantReputation().discountPct > 0 ? ` · Loyalty −${s.getMerchantReputation().discountPct}%` : ""
    ] }) }),
    P && /* @__PURE__ */ e.jsx("div", { className: "spd-mk-confirm", role: "alertdialog", "aria-label": P.title, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-confirm-card", children: [
      /* @__PURE__ */ e.jsx("h4", { children: P.title }),
      P.lines.map((r) => /* @__PURE__ */ e.jsx("p", { children: r }, r)),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-confirm-row", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => q(null), children: "Cancel" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", autoFocus: !0, onClick: () => {
          q(null), P.go();
        }, children: P.yes })
      ] })
    ] }) }),
    n === "wares" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsx(lt, { items: Q.shopItems.map((r) => r.item), value: A, onPick: O, label: "Show wares" }),
      Q.shopItems.length === 0 && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
        "The tables are bare. ",
        W.services.includes("restock") ? "Ask for new wares under Services." : ""
      ] }),
      Be.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-list", children: Be.map(We) }),
      is.length > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("h4", { className: "spd-mk-h", children: "On the tables" }),
        /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-list", children: is.map(We) })
      ] }),
      Ie.length > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("h4", { className: "spd-mk-h", children: "Supplies" }),
        /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-list", children: Ie.map(We) })
      ] }),
      Q.shopItems.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-haggle", children: [
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            disabled: oe !== "none",
            onClick: () => {
              K.current = null, x(null), a ? a({ type: "haggle" }) : s.haggleShop(), d();
            },
            children: oe === "none" ? "Haggle" : oe === "success" ? "Prices down 20%" : "Prices up 10%"
          }
        ),
        oe === "none" && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          "One try. ",
          Math.round($a.buy.haggleChance * 100),
          "%: everything here 20% cheaper. Otherwise 10% dearer."
        ] })
      ] }),
      !a && Al.has(b.kind) && /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service spd-mk-boxes", children: [
        /* @__PURE__ */ e.jsxs("header", { className: "spd-mk-service-head", children: [
          /* @__PURE__ */ e.jsx(C, { name: "help", size: 22 }),
          " ",
          /* @__PURE__ */ e.jsx("b", { children: "Sealed boxes" })
        ] }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Gear you can’t see until it is yours, or a Mythic Awakening Spark. One of each to a customer." }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-mk-row", children: Object.keys(Ia).map((r) => {
          const m = Ia[r];
          return /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              disabled: Ta(B, Q, r) !== null,
              title: Ta(B, Q, r) ?? m.description,
              onClick: () => z(!0, {
                title: `Open the ${m.name}?`,
                lines: [m.description, `Your purse: ${M}g → ${M - m.cost}g.`, "What is inside is yours, wanted or not."],
                yes: `Open · ${m.cost}g`,
                go: () => {
                  const N = s.gambleCurioChest(r);
                  x(N.ok && N.item ? { text: N.isSpark ? `Jackpot! Won ${U(N.item)}!` : `Won ${U(N.item)}.`, tone: "good" } : { text: N.reason ?? "Could not open it.", tone: "bad" }), d();
                }
              }),
              children: b.wagers?.includes(r) ? `${m.name} · opened` : `${m.name} · ${m.cost}g`
            },
            r
          );
        }) })
      ] })
    ] }),
    n === "services" && /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-services", children: [
      B.edgeOffer && /* @__PURE__ */ e.jsxs("p", { className: "spd-mk-edge", children: [
        "Your gear is ready for a new edge. ",
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: l, children: "Choose it" })
      ] }),
      Ae.map((r) => {
        const m = Xs[r.id];
        if (Bl.has(r.id)) {
          const D = r.from ?? 0, V = r.refusal ?? (M < D ? `Need ${D - M}g more` : null);
          return /* @__PURE__ */ e.jsx("section", { className: "spd-mk-service", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-service-head", children: [
            /* @__PURE__ */ e.jsx(C, { name: ln[r.id], size: 22 }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
              /* @__PURE__ */ e.jsx("strong", { children: m.name }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: V ?? m.text })
            ] }),
            /* @__PURE__ */ e.jsx(
              "button",
              {
                className: `spd-btn ${V ? "" : "spd-btn-accent"} ${r.sanity ? "spd-mk-mind" : ""}`,
                disabled: V !== null,
                "aria-label": `${m.name}${r.sanity ? ` for ${r.sanity} sanity` : D ? ` for ${D} gold` : ""}`,
                onClick: () => Ke(r.id, D, `${m.name}: done.`, void 0, r.sanity),
                children: r.refusal ? "—" : r.sanity ? `−${r.sanity} sanity` : D ? `${D}g` : "Take it"
              }
            )
          ] }) }, r.id);
        }
        if (r.id === "restock") {
          const D = r.from ?? 0;
          return /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-service-head", children: [
              /* @__PURE__ */ e.jsx(C, { name: ln[r.id], size: 22 }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
                /* @__PURE__ */ e.jsx("strong", { children: m.name }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: m.text })
              ] }),
              /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${M >= D ? "spd-btn-accent" : ""}`, disabled: M < D, onClick: () => {
                Ke("restock", D, `New wares on the tables for ${D}g.`), i("wares");
              }, children: [
                D,
                "g"
              ] })
            ] }),
            M < D && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Need ",
              D - M,
              "g more"
            ] })
          ] }, r.id);
        }
        if (r.id === "scout") {
          const D = r.from ?? 0;
          return /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-service-head", children: [
              /* @__PURE__ */ e.jsx(C, { name: ln[r.id], size: 22 }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
                /* @__PURE__ */ e.jsx("strong", { children: m.name }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: m.text })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-mk-scout", children: Fl.map((V) => b.scouted?.[V] ? /* @__PURE__ */ e.jsx("span", { className: "spd-mk-report", children: b.scouted[V] }, V) : /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: `spd-btn ${M >= D ? "spd-btn-accent" : ""}`,
                disabled: M < D,
                onClick: () => te({ type: "shop_service", service: "scout", enchant: V, price: D }, () => s.useShopService({ service: "scout", enchant: V, price: D }), "Report bought."),
                children: [
                  { danger: "Its dangers", prize: "Its prizes", way: "The way through" }[V],
                  " · ",
                  D,
                  "g"
                ]
              },
              V
            )) })
          ] }, r.id);
        }
        const N = h === r.id, E = Da(r.id, Q), H = E.find((D) => D.id === y), J = E.length ? r.targets.filter((D) => H && (H.slot === "any" || H.slot === D.item.category)) : r.targets;
        return /* @__PURE__ */ e.jsxs("section", { className: `spd-mk-service ${N ? "active" : ""}`, children: [
          /* @__PURE__ */ e.jsxs("button", { className: "spd-mk-service-head", "aria-expanded": N, disabled: !r.targets.length, onClick: () => g(N ? null : r.id), children: [
            /* @__PURE__ */ e.jsx(C, { name: ln[r.id], size: 22 }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
              /* @__PURE__ */ e.jsx("strong", { children: m.name }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: m.text })
            ] }),
            /* @__PURE__ */ e.jsx("span", { className: `spd-mk-from ${r.from !== null && r.from > M ? "spd-mk-poor" : ""}`, children: r.from === null ? r.targets[0]?.refusal ? "not now" : "nothing to do" : r.sanity ? `−${r.sanity} sanity` : r.from === 0 ? "no gold" : `from ${r.from}g` })
          ] }),
          N && E.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-mk-enchants", role: "group", "aria-label": `${m.name}: choose one`, children: E.map((D) => /* @__PURE__ */ e.jsxs("button", { className: `spd-mk-enchant ${y === D.id ? "active" : ""}`, "aria-pressed": y === D.id, onClick: () => I(D.id), children: [
            /* @__PURE__ */ e.jsx("strong", { children: D.name }),
            " ",
            /* @__PURE__ */ e.jsxs("span", { children: [
              D.slot === "any" ? "" : `${D.slot} · `,
              D.text
            ] })
          ] }, D.id)) }),
          N && J.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-targets", children: J.map((D) => {
            const V = H !== void 0 && Pl(r.id, D.item, H.id), xe = D.refusal ?? (V ? "It already carries that." : r.id === "imbue" && H && !Ea(D.item, H.id) ? "Nothing of that kind fits it." : M < D.price ? `Need ${D.price - M}g more` : null);
            return /* @__PURE__ */ e.jsxs("li", { className: "spd-mk-target", style: es(D.item), children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Re, { item: D.item, displayColor: s.getItemDisplayColor(D.item), size: 24 }) }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
                /* @__PURE__ */ e.jsxs("span", { className: "spd-rar-name", children: [
                  U(D.item),
                  D.worn ? " (worn)" : ""
                ] }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: xe ?? rs(r.id, D) })
              ] }),
              /* @__PURE__ */ e.jsx(
                "button",
                {
                  className: `spd-btn ${xe ? "" : "spd-btn-accent"}`,
                  disabled: !!xe,
                  "aria-label": `${m.name} ${U(D.item)} for ${D.sanity ? `${D.sanity} sanity` : `${D.price} gold`}`,
                  onClick: () => Ke(r.id, D.price, `${m.name}: ${U(D.item)}, ${D.price}g.`, D),
                  children: D.sanity ? `−${D.sanity} sanity` : D.price ? `${D.price}g` : "Agree"
                }
              )
            ] }, D.item.id);
          }) })
        ] }, r.id);
      }),
      !a && /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service", children: [
        /* @__PURE__ */ e.jsxs("header", { className: "spd-mk-service-head", children: [
          /* @__PURE__ */ e.jsx(C, { name: "salvage", size: 22 }),
          " ",
          /* @__PURE__ */ e.jsx("b", { children: "Salvage anvil" }),
          /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
            "Scrap: ",
            B.salvageMaterials?.scrap ?? 0,
            " · Arcane Dust: ",
            B.salvageMaterials?.arcaneDust ?? 0
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
          "Spend ",
          Ws,
          " Scrap to reinforce gear (+1 up to +",
          Ra,
          "), or ",
          qs,
          " Arcane Dust to change one property for another of its kind (twice an item at most)."
        ] }),
        /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-targets", children: [B.equipment.weapon, B.equipment.armor, ...B.inventory.filter((r) => r.category === "weapon" || r.category === "armor")].filter((r) => !!r).slice(0, 6).map((r) => {
          const m = (B.salvageMaterials?.scrap ?? 0) >= Ws && r.level < Ra, N = (B.salvageMaterials?.arcaneDust ?? 0) >= qs && s.isItemIdentified(r) && _l(r) === null;
          return /* @__PURE__ */ e.jsxs("li", { className: "spd-mk-target", children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Re, { item: r, displayColor: s.getItemDisplayColor(r), size: 22 }) }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-mk-ware-text", children: U(r) }),
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: "spd-btn",
                disabled: !m,
                onClick: () => {
                  s.craftReinforceWithScrap(r.id), d();
                },
                children: [
                  "Reinforce · ",
                  Ws,
                  " Scrap"
                ]
              }
            ),
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: "spd-btn",
                disabled: !N,
                onClick: () => {
                  s.craftRerollAffixes(r.id), d();
                },
                children: [
                  "Retune · ",
                  qs,
                  " Dust"
                ]
              }
            )
          ] }, r.id);
        }) })
      ] })
    ] }),
    n === "buyback" && /* @__PURE__ */ e.jsxs("ul", { className: "spd-mk-list", children: [
      de.length === 0 && /* @__PURE__ */ e.jsx("li", { className: "spd-hint-line", children: "Nothing sold here yet. What you sell waits here at the price you got for it." }),
      de.map((r) => /* @__PURE__ */ e.jsxs("li", { className: "spd-mk-target", style: es(r.item), children: [
        /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Re, { item: r.item, displayColor: s.getItemDisplayColor(r.item), size: 24 }) }),
        /* @__PURE__ */ e.jsx("span", { className: "spd-mk-ware-text", children: /* @__PURE__ */ e.jsxs("span", { className: "spd-rar-name", children: [
          U(r.item),
          " ",
          /* @__PURE__ */ e.jsx(Gs, { item: r.item, compact: !0 })
        ] }) }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: M < r.price, onClick: () => Ye([r.item.id], `Bought back ${U(r.item)} for ${r.price}g.`), children: [
          "Buy back · ",
          r.price,
          "g"
        ] })
      ] }, r.item.id))
    ] }),
    n === "sell" && (B.inventory.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Your backpack has nothing to sell." }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-sell-tools", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !Ce.length, onClick: () => _e(Ce, !0), children: Ce.length ? `Sell all junk (${Ce.length}) · +${ke(Ce)}g` : "No junk to sell" }),
        ye.length > 0 && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", title: "Weaker than what you wear, and with no property of its own. Nothing is sold until you say so.", onClick: () => u(/* @__PURE__ */ new Set([...p, ...ye.map((r) => r.it.id)])), children: [
          "Tick weaker gear (",
          ye.length,
          ")"
        ] }),
        Z.length > 0 && /* @__PURE__ */ e.jsxs("button", { className: "spd-chip-btn", onClick: () => u(/* @__PURE__ */ new Set()), children: [
          "Clear (",
          Z.length,
          ")"
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-sift", children: [
        /* @__PURE__ */ e.jsx(lt, { items: B.inventory, value: v, onPick: R, label: "Show items" }),
        B.inventory.length > 8 && /* @__PURE__ */ e.jsx("input", { type: "search", className: "spd-mk-find", placeholder: "Find an item", "aria-label": "Find an item to sell", value: G, onChange: (r) => $(r.target.value) })
      ] }),
      Pe.length === 0 && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Nothing you carry matches." }),
      /* @__PURE__ */ e.jsx("ul", { className: "spd-sell-list", "aria-label": "Items to sell", children: Pe.map(({ it: r, refusal: m, guard: N, ev: E, unit: H, price: J, extra: D, junk: V }) => /* @__PURE__ */ e.jsxs("li", { className: `spd-sell-row ${p.has(r.id) ? "selected" : ""} ${N ? "spd-sell-guarded" : ""}`, style: es(r), children: [
        /* @__PURE__ */ e.jsx("label", { className: "spd-sell-pick", children: /* @__PURE__ */ e.jsx(
          "input",
          {
            type: "checkbox",
            checked: p.has(r.id) && !N,
            disabled: !!N,
            onChange: () => {
              const xe = new Set(p);
              xe.delete(r.id) || xe.add(r.id), u(xe);
            },
            "aria-label": `Select ${U(r)}`
          }
        ) }),
        /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Re, { item: r, displayColor: s.getItemDisplayColor(r), size: 22 }) }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-row-main", "aria-expanded": T === r.id, "aria-label": `About ${U(r)}`, onClick: () => F(T === r.id ? null : r.id), children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-row-name spd-rar-name", children: U(r) }),
          /* @__PURE__ */ e.jsxs("span", { className: "spd-row-sub", children: [
            /* @__PURE__ */ e.jsx(Gs, { item: r, compact: !0 }),
            " ",
            /* @__PURE__ */ e.jsx(qn, { verdict: V && E.verdict !== "junk" ? "junk" : E.verdict }),
            D ? /* @__PURE__ */ e.jsx("span", { className: "spd-mk-up", title: `${W.name}s pay extra for this`, children: "▲ pays extra" }) : null,
            N ? /* @__PURE__ */ e.jsxs("span", { className: "spd-guard", children: [
              /* @__PURE__ */ e.jsx(C, { name: "lock", size: 11 }),
              " ",
              N
            ] }) : null
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-row-side", children: [
          /* @__PURE__ */ e.jsx(
            "button",
            {
              className: `spd-chip-btn ${r.junk ? "active" : ""}`,
              "aria-pressed": !!r.junk,
              "aria-label": `Mark ${U(r)} for sale later`,
              title: r.locked ? "Take the protection off first" : 'Junk: goes with the next "Sell all junk"',
              disabled: !!r.locked || !!m,
              onClick: () => Je(r, "junk", !r.junk),
              children: /* @__PURE__ */ e.jsx(C, { name: "trash", size: 15 })
            }
          ),
          /* @__PURE__ */ e.jsxs(
            "button",
            {
              className: "spd-btn spd-sell-one",
              disabled: !!m,
              title: m ?? `Sell ${r.quantity > 1 ? "the stack" : "it"} for ${J}g`,
              "aria-label": `Sell ${U(r)} for ${J} gold`,
              onClick: () => _e([we.find((xe) => xe.it.id === r.id)], !1),
              children: [
                "+",
                J,
                "g"
              ]
            }
          )
        ] }),
        T === r.id && /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-detail", children: [
          /* @__PURE__ */ e.jsx(Gn, { engine: s, item: r, evaluation: E, headless: !0, brief: !0, coop: !!a }),
          /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row", children: [
            /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${r.locked ? "active" : ""}`, "aria-pressed": !!r.locked, title: "Protected items are never sold, dropped or salvaged.", onClick: () => Je(r, "locked", !r.locked), children: [
              /* @__PURE__ */ e.jsx(C, { name: "lock", size: 13 }),
              " ",
              r.locked ? "Protected" : "Protect"
            ] }),
            /* @__PURE__ */ e.jsx("button", { className: `spd-chip-btn ${r.favorite ? "active" : ""}`, "aria-pressed": !!r.favorite, title: "Kept out of every bulk sale", onClick: () => Je(r, "favorite", !r.favorite), children: "★ Favourite" }),
            r.quantity > 1 && /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: "spd-chip-btn",
                disabled: !!m,
                "aria-label": `Sell one ${s.getDisplayName(r)} for ${H} gold`,
                onClick: () => te({ type: "sell_item", itemId: r.id }, () => s.sellItem(r.id), `Sold one ${s.getDisplayName(r)} for ${H}g.`),
                children: [
                  "Sell one · +",
                  H,
                  "g"
                ]
              }
            )
          ] })
        ] })
      ] }, r.id)) }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-sell-footer", children: [
        /* @__PURE__ */ e.jsx("span", { children: Z.length ? `${Z.length} ticked. Purse: ${M}g → ${M + ke(Z)}g` : "Tick items to sell several at once." }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", disabled: !Z.length, onClick: () => _e(Z, !0), children: [
          "Sell ticked",
          Z.length ? ` · +${ke(Z)}g` : ""
        ] })
      ] })
    ] }))
  ] }) });
}, wo = { warrior: "clsWarrior", mage: "clsMage", rogue: "clsRogue", huntress: "clsHuntress", duelist: "clsDuelist", cleric: "clsCleric" }, Yn = (s) => wo[s], it = {
  weapon: 1,
  armor: 2,
  ring: 3,
  wand: 4,
  potion: 5,
  scroll: 6,
  food: 7,
  thrown: 8,
  seed: 9,
  key: 10,
  misc: 11,
  gold: 12
};
function rt(s, a) {
  switch (a) {
    case "all":
      return !0;
    case "weapons":
      return s.category === "weapon";
    case "armor":
      return s.category === "armor";
    case "trinkets":
      return s.category === "ring" || qa(s);
    case "potions":
      return s.category === "potion";
    case "scrolls":
      return s.category === "scroll";
    default:
      return !qa(s) && ["food", "fuel", "seed", "thrown", "key", "misc"].includes(s.category);
  }
}
const Co = (s) => s.groundItemsHere().length > 0, So = (s) => s.category === "weapon" || s.category === "armor" || s.category === "ring", $s = (s) => Mt(s) * Math.max(1, s.quantity);
function Ht(s, a) {
  return s.category !== "key" ? "" : typeof s.keyDepth != "number" ? "Opens a lock on any floor." : s.keyDepth === a ? `For Floor ${s.keyDepth}: this floor.` : s.keyDepth < a ? `For Floor ${s.keyDepth}, behind you: it opens nothing here.` : `For Floor ${s.keyDepth}, further down.`;
}
const pn = (s) => !!s.questId && !Ds(s), $o = ({ items: s, engine: a, selectedId: l, disabled: d, onPick: n }) => {
  const i = a.state.currentDepth, o = s.filter((g) => Ds(g) === "seeds").sort((g, y) => a.getDisplayName(g).localeCompare(a.getDisplayName(y))), c = s.filter((g) => Ds(g) === "keys").sort((g, y) => +(y.keyDepth === i) - +(g.keyDepth === i) || (y.keyDepth ?? 0) - (g.keyDepth ?? 0) || g.templateId.localeCompare(y.templateId)), p = s.filter(pn), u = a.state.hero.salvageMaterials, h = (g) => {
    const y = a.getDisplayName(g), I = Li(g), f = g.category === "key" && (g.keyDepth === void 0 || g.keyDepth === i), x = g.category === "key" && typeof g.keyDepth == "number" && g.keyDepth < i;
    return /* @__PURE__ */ e.jsxs(
      "button",
      {
        className: `spd-pouch-chip ${l === g.id ? "selected" : ""} ${f ? "spd-pouch-here" : ""} ${x ? "spd-pouch-stale" : ""}`,
        disabled: d,
        "aria-pressed": l === g.id,
        "aria-label": `${y}${g.quantity > 1 ? `, ${g.quantity}` : ""}${I ? `, ${I}${f ? ", this floor" : ""}` : ""}`,
        title: g.category === "key" ? `${y}: ${Ht(g, i)}` : y,
        onClick: () => n(g.id),
        children: [
          /* @__PURE__ */ e.jsx(Re, { item: g, displayColor: a.getItemDisplayColor(g), size: 18 }),
          /* @__PURE__ */ e.jsx("span", { className: "spd-pouch-name", children: y.replace(/ Seed$/, "") }),
          I && /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-floor", children: [
            "F",
            g.keyDepth
          ] }),
          g.quantity > 1 && /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-qty", children: [
            "×",
            g.quantity
          ] })
        ]
      },
      g.id
    );
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-pouch", role: "group", "aria-label": "Carried outside the backpack: no slots used", children: [
    o.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-pouch-row", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-label", children: [
        /* @__PURE__ */ e.jsx(C, { name: "seed", size: 14 }),
        " Seeds"
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-pouch-chips", children: o.map(h) })
    ] }),
    c.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-pouch-row", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-label", children: [
        /* @__PURE__ */ e.jsx(C, { name: "key", size: 14 }),
        " Keys"
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-pouch-chips", children: c.map(h) })
    ] }),
    p.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-pouch-row", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-label", children: [
        /* @__PURE__ */ e.jsx(C, { name: "chat", size: 14 }),
        " Quest"
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-pouch-chips", children: p.map(h) })
    ] }),
    u?.scrap || u?.arcaneDust ? /* @__PURE__ */ e.jsxs("div", { className: "spd-pouch-row", title: "Spent at a merchant's anvil", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-label", children: [
        /* @__PURE__ */ e.jsx(C, { name: "salvage", size: 14 }),
        " Materials"
      ] }),
      /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-mats", children: [
        u.scrap > 0 && /* @__PURE__ */ e.jsxs("span", { children: [
          "Scrap: ",
          u.scrap
        ] }),
        u.arcaneDust > 0 && /* @__PURE__ */ e.jsxs("span", { children: [
          "Arcane Dust: ",
          u.arcaneDust
        ] })
      ] })
    ] }) : null
  ] });
}, Io = ({
  engine: s,
  onClose: a,
  onStartThrow: l,
  onStartZap: d,
  onCoopCommand: n,
  onRefresh: i,
  onOpenSwap: o
}) => {
  const c = s.state.hero, p = (Ne.selectedId && [...c.inventory, c.equipment.weapon, c.equipment.armor, c.equipment.ring].some((t) => t?.id === Ne.selectedId) ? Ne.selectedId : null) ?? c.inventory[0]?.id ?? c.equipment.weapon?.id ?? null, [u, h] = w.useState(p), [g, y] = w.useState(Ne.category), [I, f] = w.useState(Ne.quick), [x, T] = w.useState(Ne.rarity), [F, A] = w.useState(Ne.sort), [O, v] = w.useState(Ne.view), [R, G] = w.useState(Ne.search), [$, P] = w.useState(Ne.equipOpen), [q, K] = w.useState(!1), [Q, B] = w.useState(!1), [M, b] = w.useState(Ne.quick !== "none" || Ne.rarity !== "any"), [W, be] = w.useState(!1), [U, de] = w.useState(null), [Ae, oe] = w.useState(null), [ue, ce] = w.useState(null), [z, fe] = w.useState(null), te = (t) => {
    h(t), de(null), Ze({ selectedId: t });
  }, He = (t) => {
    y(t), Ze({ category: t });
  }, ve = (t) => {
    f(t), Ze({ quick: t });
  }, We = (t) => {
    T(t), Ze({ rarity: t });
  }, Le = (t) => {
    A(t), Ze({ sort: t });
  }, le = (t) => {
    v(t), Ze({ view: t });
  }, Be = (t) => {
    G(t), Ze({ search: t });
  }, is = (t) => {
    P(t), Ze({ equipOpen: t });
  }, Ie = Ee.useRef(null), we = Ee.useRef(null);
  Ee.useLayoutEffect(() => {
    Ie.current && (Ie.current.scrollTop = Ne.scrollTop), we.current && (we.current.scrollTop = Ne.scrollTop);
  }, []);
  const [Je] = w.useState(() => {
    const t = c.acquireSeq ?? 0;
    return Ne.seenSeq === null || Ne.seenSeq > t ? t : Ne.seenSeq;
  });
  w.useEffect(() => () => Ze({ seenSeq: c.acquireSeq ?? 0 }), [c]);
  const Ue = (t) => (t.acquired ?? 0) > Je, Ce = (t) => Ze({ scrollTop: t.currentTarget.scrollTop }), ye = s.isInShop(), Te = (t) => s.isItemIdentified(t), Fe = s.packCapacity(), Pe = Hn(c.inventory), ke = Pe > Fe, Z = (t, j) => {
    n ? n(t) : j(), i();
  }, _e = /* @__PURE__ */ new Map();
  for (const t of c.inventory) _e.set(t.id, s.evaluateItem(t));
  const Se = (t) => _e.get(t.id)?.verdict ?? "none", Ye = (t) => !!t.junk || Se(t) === "junk", Ke = (t) => !!(t.enchant || t.glyph || t.edges?.length || t.affixes?.some((j) => bt.get(j)?.tier !== "minor")), rs = (t) => t.category === "weapon" || t.category === "armor" ? c.strength >= _s(t) && !(t.cursed && t.cursedKnown) : t.maxCharges && t.templateId !== "spirit_bow" ? (t.charges ?? 0) > 0 : t.category !== "key" && t.category !== "misc", $e = (t, j) => j === "none" || j === "new" && Ue(t) || j === "upgrades" && (Se(t) === "upgrade" || Se(t) === "potential") || j === "junk" && Ye(t) || j === "enchanted" && Ke(t) || j === "works" && yt(c, t, Te).length > 0 || j === "usable" && rs(t), Ve = { all: 0, weapons: 0, armor: 0, trinkets: 0, potions: 0, scrolls: 0, supplies: 0 }, r = { none: 0, new: 0, upgrades: 0, works: 0, junk: 0, enchanted: 0, usable: 0 };
  for (const t of c.inventory)
    if (!(Ds(t) || pn(t))) {
      Ve.all++;
      for (const j of ["weapons", "armor", "trinkets", "potions", "scrolls", "supplies"]) rt(t, j) && Ve[j]++;
      for (const j of ["new", "upgrades", "works", "junk", "enchanted", "usable"]) $e(t, j) && r[j]++;
    }
  const m = R.trim().toLocaleLowerCase(), N = c.inventory.filter((t) => Ds(t) || pn(t)), E = c.inventory.filter((t) => Ds(t) || pn(t) ? !1 : z ? !0 : !rt(t, g) || !$e(t, I) || x !== "any" && hs(t) !== x ? !1 : !m || `${s.getDisplayName(t)} ${Ba(t)} ${hs(t) ?? ""} ${Te(t) ? $r(t) : ""}`.toLocaleLowerCase().includes(m)), H = [...E].sort((t, j) => {
    const L = F === "category" ? en(t) - en(j) : 0;
    if (L) return L;
    const ee = +!!j.favorite - +!!t.favorite;
    if (ee) return ee;
    const je = s.getDisplayName(t).localeCompare(s.getDisplayName(j)), pe = (it[t.category] ?? 99) - (it[j.category] ?? 99), se = (hs(j) ? ls[hs(j)].rank : -1) - (hs(t) ? ls[hs(t)].rank : -1);
    switch (F) {
      case "name":
        return je;
      case "value":
        return $s(j) - $s(t) || je;
      case "rarity":
        return se || pe || je;
      case "useful":
        return Fa(_e.get(j.id)) - Fa(_e.get(t.id)) || se || je;
      case "strength":
        return (_s(t) || 99) - (_s(j) || 99) || pe || je;
      case "newest":
        return (j.acquired ?? 0) - (t.acquired ?? 0);
      default:
        return pe || se || je;
    }
  }), J = [], D = /* @__PURE__ */ new Map();
  for (const t of H) {
    if (t.stackable || !ms(t) || z) {
      J.push({ item: t, count: 1, ids: [t.id] });
      continue;
    }
    const j = `${Hl(t)}|${t.locked ? "L" : ""}${t.favorite ? "F" : ""}${t.junk ? "J" : ""}`, L = D.get(j);
    if (L)
      L.count++, L.ids.push(t.id);
    else {
      const ee = { item: t, count: 1, ids: [t.id] };
      D.set(j, ee), J.push(ee);
    }
  }
  const V = J.map((t) => t.item), xe = !z && F === "category" && g === "all", qe = (t) => {
    const j = en(J[t].item);
    return xe && (t === 0 || en(J[t - 1].item) !== j) ? Ei[j].label : null;
  }, ne = ue !== null && !z, Oe = ue ? c.inventory.filter((t) => ue.has(t.id)) : [], ys = J.flatMap((t) => t.ids), yn = ys.length > 0 && ys.every((t) => ue?.has(t)), os = (t) => t.every((j) => ue?.has(j)), vs = (t) => {
    const j = new Set(ue ?? []), L = t.every((ee) => j.has(ee));
    for (const ee of t) L ? j.delete(ee) : j.add(ee);
    ce(j);
  }, ks = () => {
    Be(""), He("all"), ve("none"), We("any");
  }, Rs = () => {
    ce(null), I === "junk" && ve("none");
  }, As = !!R || g !== "all" || I !== "none" || x !== "any", he = Wl(c, s.evalCtx), ge = () => {
    ks(), f("junk"), ce(new Set(he)), K(!1);
  }, De = [c.equipment.weapon, c.equipment.armor, c.equipment.ring], k = De.find((t) => t?.id === u) ?? c.inventory.find((t) => t.id === u) ?? (z ? void 0 : V[0]), ie = !!(k && De.some((t) => t?.id === k.id)), Ks = k ? J.find((t) => t.ids.includes(k.id)) : void 0, vn = k && !ie ? _e.get(k.id) ?? s.evaluateItem(k) : void 0, as = s.groundItemsHere(), [S, _] = w.useState(null), Y = as.find((t) => t.id === S) ?? as[0], X = ql(c, as), me = !!(Y && X.some((t) => t.id === Y.id)), ts = c.inventory.filter((t) => Ye(t) && !t.locked && !t.favorite && !ds(t)).sort((t, j) => $s(t) - $s(j))[0], Bs = !ts && Co(s) ? ft(c, s.evalCtx) : null, Fs = Ee.useRef(null), Ns = Ee.useRef(null), na = Ee.useRef(null), kn = Ee.useRef(!1), Ps = !!(q && k && !z), Nn = () => {
    Ns.current = document.activeElement instanceof HTMLElement ? document.activeElement : null, K(!0);
  }, wn = (t) => {
    te(t), Nn();
  };
  Ee.useLayoutEffect(() => {
    if (Ps) {
      const t = Fs.current;
      t?.getClientRects().length && (kn.current = !0, t.focus({ preventScroll: !0 }));
    } else if (Ns.current) {
      const t = Ns.current;
      Ns.current = null, kn.current && (kn.current = !1, (t.getClientRects().length ? t : na.current)?.focus({ preventScroll: !0 }));
    }
  }, [Ps]);
  const aa = () => {
    K(!1);
  }, ta = (t) => {
    const j = J.findIndex((ee) => ee.ids.includes(t)), L = J[j]?.ids.find((ee) => ee !== t);
    te(L ?? (J[j + 1] ?? J[j - 1])?.item.id ?? null), K(!1);
  }, la = (t, j, L) => {
    ne || t.ctrlKey || t.metaKey ? (te(j), vs(L)) : wn(j);
  }, ia = (t, j, L) => {
    t.preventDefault(), !z && (te(j), vs(L));
  }, Cn = (t) => z ? t.id === z.scrollId ? !1 : z.kind === "upgrade" ? t.category === "weapon" || t.category === "armor" || t.category === "ring" || t.category === "wand" : z.kind === "rune" ? Ii(t) === null : !s.isItemIdentified(t) : !0, ra = (t) => {
    const j = c.equipment.weapon?.id === t.id ? "weapon" : c.equipment.armor?.id === t.id ? "armor" : "ring";
    if (n) {
      n({ type: "unequip_slot", slot: j });
      return;
    }
    s.unequipSlot(j), te(t.id), i();
  }, Yt = (t) => {
    if (xt.includes(t.templateId)) {
      fe({ scrollId: t.id, kind: "rune" }), K(!1);
      return;
    }
    if (t.category === "scroll" && (t.templateId === "scroll_upgrade" || t.templateId === "scroll_identify")) {
      fe({
        scrollId: t.id,
        kind: t.templateId === "scroll_upgrade" ? "upgrade" : "identify"
      }), K(!1);
      return;
    }
    const j = So(t);
    if (n) {
      j ? n({ type: "equip_item", itemId: t.id }) : (n({ type: "use_item", itemId: t.id }), a());
      return;
    }
    s.useItem(t.id), i(), j ? te(t.id) : a();
  }, ws = (t, j) => {
    const L = Rn(t, j);
    t.maxCharges && t.templateId !== "spirit_bow" && (L.kind === "zap" || L.kind === "cloak" || Pa.has(t.templateId)) && (t.charges ?? 0) <= 0 || L.kind !== "none" && (L.kind === "unequip" ? ra(t) : L.kind === "zap" ? (d(t.id), a()) : L.kind === "throw" ? (l(t.id), a()) : L.kind === "cloak" ? (n ? n({ type: "activate_cloak" }) : (s.activateCloak(), i()), a()) : Yt(t));
  }, oa = (t) => {
    if (!(!z || !Cn(t))) {
      if (n) {
        n({ type: "use_item", itemId: z.scrollId, targetItemId: t.id }), fe(null), a();
        return;
      }
      s.useItem(z.scrollId, t.id), fe(null), i(), a();
    }
  }, da = (t, j) => {
    const L = c.quickslots[t];
    n && n({ type: "set_quickslot", index: t, itemId: L === j ? "" : j }), L === j ? s.setQuickslot(t, null) : (c.quickslots.forEach((ee, je) => {
      ee === j && je !== t && s.setQuickslot(je, null);
    }), s.setQuickslot(t, j)), i();
  }, Cs = (t, j) => {
    const L = !t[j];
    Z({ type: "item_mark", itemId: t.id, mark: j, on: L }, () => s.setItemMark(t.id, j, L));
  }, ca = (t) => {
    ta(t[0]), Z({ type: "salvage_items", itemIds: t }, () => s.salvageItems(t));
  }, Sn = (t, j = !1) => {
    ta(t.id), Z({ type: "drop_item", itemId: t.id, ...j ? { cache: j } : {} }, () => s.dropItem(t.id, j));
  }, ha = (t, j) => {
    Rs(), te(null), j === "sell" ? Z({ type: "sell_items", itemIds: t, bulk: !1 }, () => s.sellItems(t, !1)) : Z({ type: "salvage_items", itemIds: t }, () => s.salvageItems(t));
  }, pa = (t, j) => {
    for (const L of Oe)
      t === "junk" && L.locked || !!L[t] !== j && Z({ type: "item_mark", itemId: L.id, mark: t, on: j }, () => s.setItemMark(L.id, t, j));
  }, ma = (t) => {
    for (const j of t) Z({ type: "pickup_ground", groundItemId: j.id }, () => s.pickupGroundItem(j.id));
  }, Vs = (t, j) => {
    Y && (Z({ type: "swap_ground", groundItemId: Y.id, dropItemId: t, mode: j }, () => s.swapGroundItem(Y.id, t, j)), te(Y.id));
  }, $n = k?.category === "wand" ? Gl(c, k.id, s.getVisibleEnemies()) : null, ua = !!(k && (!ie && k.category !== "armor" && k.category !== "ring" && k.category !== "key" || k.templateId === "mages_staff")), xa = Ee.useRef(null), ga = Ee.useRef(null), ja = (t) => {
    const j = xa.current;
    if (!j || z || t.defaultPrevented || t.ctrlKey || t.metaKey || t.altKey) return;
    const L = t.target instanceof Element ? t.target : null;
    if (L?.closest('input, textarea, select, [contenteditable="true"]')) return;
    const ee = L?.closest("[data-bag-id]"), je = !!ga.current?.getClientRects().length;
    if (t.key === "Enter") {
      if (!k || ne || L?.closest("button, a") && !(ee && je)) return;
      t.preventDefault(), t.repeat || ws(k, ie);
      return;
    }
    if (t.key.startsWith("Arrow")) {
      if (Ps && !j.querySelector(".spd-inv-left [data-bag-id]")?.checkVisibility({ visibilityProperty: !0 })) return;
      const Ge = yo(j, t.key, k?.id);
      Ge && (t.preventDefault(), te(Ge));
      return;
    }
    if (t.key === " ") {
      if (ne || !ee || !k || ie) return;
      t.preventDefault(), vs(Ks?.ids ?? [k.id]);
      return;
    }
    if (t.repeat) return;
    const pe = t.key.toLowerCase(), se = k && !ne ? k : void 0, us = se && !se.questId && se.category !== "key";
    if (pe === "t" && he.length > 0 && !ne) ge();
    else if (pe === "l" && ne && Oe.length) pa("locked", !Oe.every((Ge) => Ge.locked));
    else if (pe === "l" && us) Cs(se, "locked");
    else if (pe === "f" && us) Cs(se, "favorite");
    else if (pe === "j" && us && !ie && !se.locked) Cs(se, "junk");
    else if (pe === "x" && se && !ie && !ds(se))
      U === se.id ? ca([se.id]) : (Nn(), de(se.id));
    else if (pe === "delete" && se && !ie && !se.locked && !se.questId) Sn(se);
    else if (/^[1-4]$/.test(pe) && se && ua) da(Number(pe) - 1, se.id);
    else return;
    t.preventDefault();
  }, ba = Ee.useRef(ja);
  ba.current = ja, w.useEffect(() => {
    const t = (j) => ba.current(j);
    return window.addEventListener("keydown", t), () => window.removeEventListener("keydown", t);
  }, []);
  const fa = (t) => {
    const j = c.quickslots.indexOf(t);
    return j >= 0 ? j + 1 : null;
  }, In = (t) => {
    if (t.category === "weapon") {
      const j = Ti(Te(t) ? t : { ...t, level: 0 });
      return `${j.min}–${j.max} dmg`;
    }
    if (t.category === "armor") {
      const j = Di(Te(t) ? t : { ...t, level: 0 });
      return `${j.min}–${j.max} DR`;
    }
    return t.maxCharges ? `${t.charges ?? 0}/${t.maxCharges} charges` : t.quantity > 1 ? `×${t.quantity}` : Ba(t);
  }, Xe = k ? Rn(k, ie) : null, Qs = !!(k && k.maxCharges && k.templateId !== "spirit_bow" && (Xe?.kind === "zap" || Xe?.kind === "cloak" || Pa.has(k.templateId)) && (k.charges ?? 0) <= 0), Kt = typeof window < "u" && window.matchMedia?.("(pointer: coarse)").matches, Vt = (t, j) => {
    const L = Te(t), ee = t.category === "weapon" || t.category === "armor" ? _s(t) : null, je = ee !== null && c.strength < ee, pe = fa(t.id);
    return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      je ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tl spd-badge-heavy", title: `Needs ${ee} strength`, children: [
        /* @__PURE__ */ e.jsx(C, { name: "strength", size: 10 }),
        ee
      ] }) : L ? Ue(t) ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-tl spd-badge-new", children: "New" }) : null : /* @__PURE__ */ e.jsx("span", { className: "spd-badge-tl spd-badge-unid", children: "?" }),
      j > 1 ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr", children: [
        "×",
        j
      ] }) : t.level > 0 && L ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-lvl", children: [
        "+",
        t.level
      ] }) : t.quantity > 1 ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr", children: [
        "×",
        t.quantity
      ] }) : t.maxCharges ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-chg", children: [
        t.charges ?? 0,
        "/",
        t.maxCharges
      ] }) : null,
      t.cursed && t.cursedKnown ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-bl spd-badge-curse", children: /* @__PURE__ */ e.jsx(C, { name: "skull", size: 11 }) }) : L && (t.enchant || t.glyph) ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-bl spd-badge-ench", children: "✦" }) : null,
      pe !== null ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-br spd-badge-qs", children: pe }) : t.locked ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-br spd-badge-mark", title: "Protected", children: /* @__PURE__ */ e.jsx(C, { name: "lock", size: 11 }) }) : t.favorite ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-br spd-badge-mark", title: "Favourite", children: "★" }) : null
    ] });
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: a, children: /* @__PURE__ */ e.jsxs("div", { className: `spd-modal spd-inv-modal ${ne ? "spd-picking" : ""}`, ref: xa, onClick: (t) => t.stopPropagation(), onKeyDown: (t) => {
    if (t.key === "Escape" && ne) {
      t.stopPropagation(), t.preventDefault(), Rs();
      return;
    }
    t.key === "Escape" && Ps && Fs.current?.getClientRects().length && (t.stopPropagation(), t.preventDefault(), aa());
  }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head spd-inv-head", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-head-main", children: [
        /* @__PURE__ */ e.jsxs("h3", { children: [
          /* @__PURE__ */ e.jsx(C, { name: "bag", size: 18 }),
          " Backpack"
        ] }),
        /* @__PURE__ */ e.jsxs(
          "span",
          {
            className: `spd-pack-meter ${ke ? "spd-pack-over" : Pe >= Fe - 2 ? "spd-pack-tight" : ""}`,
            role: "img",
            "aria-label": `Backpack ${Pe} of ${Fe} slots${ke ? ", over the limit: new pickups wait on the floor" : ""}`,
            title: "Worn gear, gold, seeds, keys, throwing items and quest items take no slot. A stack takes one.",
            children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-pack-track", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("span", { className: "spd-pack-fill", style: { width: `${Math.min(100, Pe / Fe * 100)}%` } }) }),
              /* @__PURE__ */ e.jsxs("span", { "aria-hidden": "true", children: [
                Pe,
                "/",
                Fe
              ] })
            ]
          }
        ),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-pill-badge spd-inv-hp", role: "img", "aria-label": `Health ${c.hp} of ${c.maxHp}${c.shield > 0 ? `, shield ${c.shield}` : ""}`, children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-inv-hp-track", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("span", { className: "spd-inv-hp-fill", style: { width: `${Math.max(0, Math.min(100, c.hp / Math.max(1, c.maxHp) * 100))}%` } }) }),
          /* @__PURE__ */ e.jsxs("span", { "aria-hidden": "true", children: [
            c.hp,
            "/",
            c.maxHp,
            c.shield > 0 ? ` +${c.shield}` : ""
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-pill-badge spd-inv-str", title: "Strength", children: [
          /* @__PURE__ */ e.jsx(C, { name: "strength", size: 14 }),
          " ",
          c.strength
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-pill-badge spd-pill-gold", children: [
          /* @__PURE__ */ e.jsx(C, { name: "gold", size: 14 }),
          " ",
          c.gold,
          "g"
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", ref: na, onClick: a, "aria-label": "Close backpack", children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " ",
        /* @__PURE__ */ e.jsx("span", { className: "spd-hide-narrow", children: "Close" })
      ] })
    ] }),
    z && /* @__PURE__ */ e.jsxs("div", { className: "spd-scroll-banner", children: [
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "spark", size: 14 }),
        " ",
        /* @__PURE__ */ e.jsx("b", { children: z.kind === "upgrade" ? "Select a Weapon, Armor, Ring, or Wand to Upgrade (+1):" : z.kind === "rune" ? "Select a Weapon or Armor to set the rune into:" : "Select an Unidentified Item to Identify:" })
      ] }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => fe(null), children: "Cancel" })
    ] }),
    !z && Y && /* @__PURE__ */ e.jsxs("div", { className: "spd-ground-banner", role: "status", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-ground-what", children: [
        /* @__PURE__ */ e.jsx(C, { name: me ? "bag" : "warning", size: 14 }),
        " ",
        me ? "On the floor here:" : "Pack full. On the floor:",
        " ",
        as.length > 1 ? /* @__PURE__ */ e.jsx("select", { "aria-label": "Item on the floor", value: Y.id, onChange: (t) => _(t.target.value), children: as.map((t) => /* @__PURE__ */ e.jsx("option", { value: t.id, children: s.getDisplayName(t) }, t.id)) }) : /* @__PURE__ */ e.jsx("b", { style: es(Y), className: "spd-rar-name", children: s.getDisplayName(Y) }),
        " ",
        /* @__PURE__ */ e.jsx(Gs, { item: Y, compact: !0 })
      ] }),
      me ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "bag-take", onClick: () => ma([Y]), children: "Take it" }),
        X.length > 1 && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", "data-testid": "bag-take-all", onClick: () => ma(X), children: [
          "Take ",
          X.length === as.length ? "all" : "",
          " ",
          X.length
        ] })
      ] }) : ts ? /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", onClick: () => Vs(ts.id, "salvage"), children: [
        "Take it, salvage ",
        s.getDisplayName(ts),
        " (+",
        Is(ts),
        "g)"
      ] }) : Bs ? /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => Vs(Bs.id, "drop"), children: [
        "Take it, leave ",
        s.getDisplayName(Bs),
        " here"
      ] }) : /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Pick an item below, then “Swap” in its details." }),
      !ds(Y) && /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: "spd-btn",
          "data-testid": "bag-salvage-ground",
          "aria-label": `Salvage ${s.getDisplayName(Y)} from the floor for ${Is(Y)} gold`,
          onClick: () => {
            if (Ae !== Y.id) return oe(Y.id);
            oe(null), Z({ type: "salvage_ground", groundItemId: Y.id }, () => s.salvageGroundItem(Y.id));
          },
          children: [
            /* @__PURE__ */ e.jsx(C, { name: "salvage", size: 14 }),
            " ",
            Ae === Y.id ? "Sure? " : "",
            "Salvage it (+",
            Is(Y),
            "g)"
          ]
        }
      ),
      o && Ul(c) <= 0 && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "data-testid": "open-swap", onClick: o, children: "Compare & swap…" })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-layout", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-left", ref: we, onScroll: Ce, children: [
        /* @__PURE__ */ e.jsx("div", { className: "spd-equip-row", role: "group", "aria-label": "Equipped", children: ["weapon", "armor", "ring"].map((t) => {
          const j = c.equipment[t], L = j ? Cn(j) : !1, ee = j && (t === "weapon" || t === "armor") && c.strength < _s(j);
          return /* @__PURE__ */ e.jsxs(
            "button",
            {
              "aria-pressed": !!(j && k?.id === j.id),
              "aria-label": j ? `Worn ${t}: ${s.getDisplayName(j)}` : `No ${t} worn`,
              disabled: !j || ne || !!(z && !L),
              "data-bag-id": j?.id,
              style: j ? es(j) : void 0,
              className: `spd-equip-card ${j && k?.id === j.id ? "selected" : ""} ${z ? L ? "spd-target-eligible" : "spd-target-dim" : ""} ${j?.cursed && j.cursedKnown ? "spd-cursed" : ""}`,
              onClick: () => {
                j && (z ? oa(j) : wn(j.id));
              },
              onDoubleClick: () => {
                j && !z && ws(j, !0);
              },
              children: [
                /* @__PURE__ */ e.jsxs("span", { className: "tw-slot", children: [
                  j ? /* @__PURE__ */ e.jsx(Re, { item: j, displayColor: s.getItemDisplayColor(j), size: 32 }) : /* @__PURE__ */ e.jsx(C, { name: t === "weapon" ? "sword" : t === "armor" ? "shield" : "spark", size: 22, className: "tw-out" }),
                  j && j.level > 0 && /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-lvl", children: [
                    "+",
                    j.level
                  ] })
                ] }),
                /* @__PURE__ */ e.jsxs("span", { className: "spd-equip-info", children: [
                  /* @__PURE__ */ e.jsx("span", { className: "spd-equip-name spd-rar-name", children: j ? s.getDisplayName(j) : `No ${t}` }),
                  /* @__PURE__ */ e.jsxs("span", { className: "spd-equip-sub", children: [
                    j ? z?.kind === "upgrade" && Te(j) ? Bt(c, j).join(" · ") : t === "ring" ? "Worn" : In(j) : "Nothing worn",
                    ee && /* @__PURE__ */ e.jsx("span", { className: "tw-short", children: " Too heavy" })
                  ] })
                ] })
              ]
            },
            t
          );
        }) }),
        /* @__PURE__ */ e.jsx(Ir, { hero: c }),
        /* @__PURE__ */ e.jsx("div", { className: "tw-tabs spd-filter-tabs", role: "group", "aria-label": "Show", children: [["all", "All"], ["weapons", "Weapons"], ["armor", "Armor"], ["trinkets", "Trinkets"], ["potions", "Potions"], ["scrolls", "Scrolls"], ["supplies", "Supplies"]].filter(([t]) => t === "all" || Ve[t] > 0 || g === t).map(([t, j]) => /* @__PURE__ */ e.jsxs("button", { "aria-pressed": g === t, disabled: !!z, className: `tw-tab ${g === t ? "active" : ""}`, onClick: () => He(t), children: [
          j,
          " ",
          /* @__PURE__ */ e.jsx("span", { className: "tw-tab-n", children: Ve[t] })
        ] }, t)) }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-tools", children: [
          /* @__PURE__ */ e.jsxs("label", { className: "spd-inv-search", children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-sr-only", children: "Search backpack" }),
            /* @__PURE__ */ e.jsx(
              "input",
              {
                type: "search",
                value: R,
                disabled: !!z,
                placeholder: "Search items, or fire, dark, crit…",
                onChange: (t) => Be(t.target.value)
              }
            )
          ] }),
          /* @__PURE__ */ e.jsxs("button", { className: `spd-btn spd-mobile-tools-toggle ${W ? "active" : ""}`, "aria-expanded": W, "aria-controls": "spd-inv-tool-options", onClick: () => be(!W), children: [
            "Options",
            I !== "none" || x !== "any" ? " •" : "",
            " ",
            /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: W ? "▴" : "▾" })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { id: "spd-inv-tool-options", className: `spd-inv-tool-options ${W ? "spd-mobile-tools-open" : ""}`, children: [
            /* @__PURE__ */ e.jsxs("label", { className: "spd-inv-sort", children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-sr-only", children: "Sort by" }),
              /* @__PURE__ */ e.jsxs("select", { value: F, onChange: (t) => Le(t.target.value), "aria-label": "Sort by", children: [
                /* @__PURE__ */ e.jsx("option", { value: "category", children: "Sort: Type" }),
                /* @__PURE__ */ e.jsx("option", { value: "rarity", children: "Sort: Rarity" }),
                /* @__PURE__ */ e.jsx("option", { value: "useful", children: "Sort: Usefulness" }),
                /* @__PURE__ */ e.jsx("option", { value: "value", children: "Sort: Value" }),
                /* @__PURE__ */ e.jsx("option", { value: "strength", children: "Sort: Strength" }),
                /* @__PURE__ */ e.jsx("option", { value: "newest", children: "Sort: Newest" }),
                /* @__PURE__ */ e.jsx("option", { value: "name", children: "Sort: Name" })
              ] })
            ] }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-view-toggle", role: "group", "aria-label": "View", children: [
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-icon ${O === "grid" ? "active" : ""}`, "aria-pressed": O === "grid", "aria-label": "Grid view", onClick: () => le("grid"), children: /* @__PURE__ */ e.jsx(C, { name: "grid", size: 16 }) }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-icon ${O === "list" ? "active" : ""}`, "aria-pressed": O === "list", "aria-label": "List view", onClick: () => le("list"), children: /* @__PURE__ */ e.jsx(C, { name: "list", size: 16 }) })
            ] }),
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: `spd-btn spd-inv-filter-toggle ${I !== "none" || x !== "any" ? "active" : ""}`,
                "aria-expanded": M,
                "aria-controls": "spd-inv-more-filters",
                disabled: !!z,
                onClick: () => b(!M),
                children: [
                  "Filters",
                  I !== "none" || x !== "any" ? " •" : "",
                  " ",
                  /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: M ? "▴" : "▾" })
                ]
              }
            ),
            /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-icon ${c.autoSalvage?.enabled ? "active" : ""}`, "aria-expanded": Q, "aria-label": "Auto-salvage and pickup rules", title: `Pickup rules · auto-salvage: ${c.autoSalvage?.enabled ? "on" : "off"}`, onClick: () => B(!Q), children: /* @__PURE__ */ e.jsx(C, { name: "salvage", size: 16 }) }),
            !n && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-expanded": $, "aria-pressed": $, disabled: !!z, onClick: () => is(!$), children: "Sets" })
          ] })
        ] }),
        M && !z && /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-more-filters", id: "spd-inv-more-filters", children: [
          /* @__PURE__ */ e.jsx("div", { className: "spd-quick-filters", role: "group", "aria-label": "Quick filters", children: [
            ["works", "Fits my gear"],
            ["enchanted", "Special"],
            ["usable", "Usable now"]
          ].map(([t, j]) => /* @__PURE__ */ e.jsxs(
            "button",
            {
              "aria-pressed": I === t,
              disabled: !!z,
              className: `spd-chip-btn spd-quick ${I === t ? "active" : ""}`,
              onClick: () => ve(I === t ? "none" : t),
              children: [
                j,
                " ",
                /* @__PURE__ */ e.jsx("span", { className: "spd-tab-count", children: r[t] })
              ]
            },
            t
          )) }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-filter-options", children: [
            /* @__PURE__ */ e.jsxs("label", { className: "spd-inv-sort", children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-sr-only", children: "Rarity" }),
              /* @__PURE__ */ e.jsxs("select", { value: x, disabled: !!z, onChange: (t) => We(t.target.value), "aria-label": "Filter by rarity", children: [
                /* @__PURE__ */ e.jsx("option", { value: "any", children: "Any rarity" }),
                Yl.map((t) => /* @__PURE__ */ e.jsxs("option", { value: t, children: [
                  ls[t].glyph,
                  " ",
                  ls[t].name
                ] }, t))
              ] })
            ] }),
            (I !== "none" || x !== "any") && /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-inv-clear", onClick: () => {
              ve("none"), We("any");
            }, children: "Clear extra filters" })
          ] })
        ] }),
        $ && !z && !n && /* @__PURE__ */ e.jsx(Tr, { engine: s, onChange: i }),
        Q && /* @__PURE__ */ e.jsx(
          Dr,
          {
            rules: c.autoSalvage,
            onChange: (t) => Z({ type: "auto_salvage", rules: t }, () => s.setAutoSalvage(t))
          }
        ),
        Q && /* @__PURE__ */ e.jsx(
          Er,
          {
            rules: c.autoPickup,
            onChange: (t) => Z({ type: "auto_pickup", rules: t }, () => s.setAutoPickup(t))
          }
        ),
        !z && (g === "all" || g === "supplies") && (N.length > 0 || !!(c.salvageMaterials?.scrap || c.salvageMaterials?.arcaneDust)) && /* @__PURE__ */ e.jsx($o, { items: N, engine: s, selectedId: k?.id, disabled: ne, onPick: wn }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-inv-results", children: z ? /* @__PURE__ */ e.jsx("span", { children: "Choose an item" }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          [["new", "New"], ["upgrades", "Upgrades"], ["junk", "Junk"]].filter(([t]) => r[t] > 0 || I === t).map(([t, j]) => /* @__PURE__ */ e.jsxs("button", { "aria-pressed": I === t, className: `spd-chip-btn spd-quick ${I === t ? "active" : ""}`, onClick: () => ve(I === t ? "none" : t), children: [
            j,
            " ",
            /* @__PURE__ */ e.jsx("span", { className: "spd-tab-count", children: r[t] })
          ] }, t)),
          /* @__PURE__ */ e.jsxs("span", { className: As ? "" : "spd-sr-only", role: "status", children: [
            E.length,
            " ",
            E.length === 1 ? "item" : "items"
          ] }),
          As && /* @__PURE__ */ e.jsx("button", { className: "spd-inv-clear", onClick: ks, children: "Clear filters" }),
          !ne && V.length > 0 && /* @__PURE__ */ e.jsxs("span", { className: "spd-inv-many", children: [
            /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "data-testid": "bag-select", title: "Pick several items at once. Holding one down does the same.", onClick: () => {
              ce(/* @__PURE__ */ new Set()), K(!1);
            }, children: "Select" }),
            he.length > 0 && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", "data-testid": "bag-tidy", title: "Pick out the junk, ready to salvage", onClick: ge, children: [
              /* @__PURE__ */ e.jsx(C, { name: "salvage", size: 14 }),
              " Tidy up ",
              he.length
            ] })
          ] })
        ] }) }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid-scroll", ref: Ie, onScroll: Ce, children: V.length === 0 ? /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-empty", children: [
          c.inventory.length - N.length === 0 ? "Your backpack is empty." : "No items match your search and filter.",
          " ",
          As && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: ks, children: "Clear filters" })
        ] }) : O === "list" && !z ? /* @__PURE__ */ e.jsx("ul", { className: "spd-inv-list", "aria-label": "Backpack items", children: J.map(({ item: t, count: j, ids: L }, ee) => {
          const je = Se(t), pe = qe(ee);
          return /* @__PURE__ */ e.jsxs(Ee.Fragment, { children: [
            pe && /* @__PURE__ */ e.jsx("li", { className: "spd-shelf", children: pe }),
            /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsxs(
              "button",
              {
                "data-bag-id": t.id,
                "aria-pressed": ne ? os(L) : k?.id === t.id,
                onContextMenu: (se) => ia(se, t.id, L),
                className: `spd-inv-row ${k?.id === t.id ? "selected" : ""} ${ne && os(L) ? "spd-picked" : ""} ${t.cursed && t.cursedKnown ? "spd-cursed" : ""}`,
                style: es(t),
                onClick: (se) => la(se, t.id, L),
                onDoubleClick: () => {
                  ne || ws(t, !1);
                },
                children: [
                  /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Re, { item: t, displayColor: s.getItemDisplayColor(t), size: 22 }) }),
                  /* @__PURE__ */ e.jsxs("span", { className: "spd-row-main", children: [
                    /* @__PURE__ */ e.jsxs("span", { className: "spd-row-name spd-rar-name", children: [
                      s.getDisplayName(t),
                      j > 1 ? ` ×${j}` : t.quantity > 1 ? ` ×${t.quantity}` : ""
                    ] }),
                    /* @__PURE__ */ e.jsxs("span", { className: "spd-row-sub", children: [
                      /* @__PURE__ */ e.jsx(Gs, { item: t, compact: !0 }),
                      " ",
                      In(t),
                      !Te(t) && ms(t) ? " · unidentified" : ""
                    ] })
                  ] }),
                  /* @__PURE__ */ e.jsxs("span", { className: "spd-row-side", children: [
                    t.locked && /* @__PURE__ */ e.jsx("span", { title: "Protected", "aria-label": "Protected", children: /* @__PURE__ */ e.jsx(C, { name: "lock", size: 13 }) }),
                    t.favorite && /* @__PURE__ */ e.jsx("span", { title: "Favourite", "aria-label": "Favourite", children: "★" }),
                    /* @__PURE__ */ e.jsx(qn, { verdict: t.junk && je !== "junk" ? "junk" : je, compact: !0 }),
                    /* @__PURE__ */ e.jsxs("span", { className: "spd-row-val", children: [
                      $s(t),
                      "g"
                    ] })
                  ] }),
                  ne && /* @__PURE__ */ e.jsx("span", { className: "spd-pick-mark", "aria-hidden": "true", children: os(L) && "✓" })
                ]
              }
            ) })
          ] }, t.id);
        }) }) : /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-grid", children: [
          J.map(({ item: t, count: j, ids: L }, ee) => {
            const je = qe(ee), pe = s.getItemDisplayColor(t), se = Cn(t), us = s.getDisplayName(t), Ge = t.junk ? "junk" : Se(t), Js = hs(t);
            return /* @__PURE__ */ e.jsxs(Ee.Fragment, { children: [
              je && /* @__PURE__ */ e.jsx("h4", { className: "spd-shelf", children: je }),
              /* @__PURE__ */ e.jsxs(
                "button",
                {
                  "data-bag-id": t.id,
                  "aria-pressed": ne ? os(L) : k?.id === t.id,
                  onContextMenu: (Tn) => ia(Tn, t.id, L),
                  disabled: !!(z && !se),
                  "aria-label": `${us}${j > 1 ? `, ${j} identical` : ""}${Js ? `, ${ls[Js].name}` : ""}${Ge !== "none" ? `, ${sn[Ge].label}` : ""}`,
                  title: `${us} — ${Kt ? "Double-tap" : "Double-click"} to ${Rn(t, !1).label}`,
                  style: es(t),
                  className: `spd-item-card ${Te(t) ? "" : "spd-card-unid"} ${Js ? `spd-has-rar spd-rar-card-${Js}` : ""} ${k?.id === t.id ? "selected" : ""} ${ne && os(L) ? "spd-picked" : ""} ${z ? se ? "spd-target-eligible" : "spd-target-dim" : ""} ${t.cursed && t.cursedKnown ? "spd-cursed" : ""} ${Ge === "junk" ? "spd-card-junk" : ""}`,
                  onClick: (Tn) => {
                    z ? oa(t) : la(Tn, t.id, L);
                  },
                  onDoubleClick: () => {
                    z || ne || ws(t, !1);
                  },
                  children: [
                    /* @__PURE__ */ e.jsxs("div", { className: "spd-card-visual", style: { "--item-col": pe }, children: [
                      /* @__PURE__ */ e.jsx(Re, { item: t, displayColor: pe, size: 34 }),
                      Vt(t, j),
                      ne && /* @__PURE__ */ e.jsx("span", { className: "spd-pick-mark", "aria-hidden": "true", children: os(L) && "✓" })
                    ] }),
                    /* @__PURE__ */ e.jsx("span", { className: "spd-card-name", children: us }),
                    Ge !== "none" && /* @__PURE__ */ e.jsx("span", { className: `spd-card-verdict spd-verdict-${sn[Ge].tone}`, "aria-hidden": "true", title: sn[Ge].label, children: sn[Ge].glyph })
                  ]
                }
              )
            ] }, t.id);
          }),
          !z && g === "all" && !m && I === "none" && x === "any" && Array.from({ length: Math.max(0, Fe - Pe) }, (t, j) => /* @__PURE__ */ e.jsx("span", { className: "tw-well", "aria-hidden": "true" }, `free-${j}`))
        ] }) }),
        ne ? /* @__PURE__ */ e.jsx(
          jo,
          {
            items: Oe,
            hidden: Oe.filter((t) => !ys.includes(t.id)).length,
            salvage: An(c, Oe, s.evalCtx, "salvage"),
            mats: n ? "" : Kn(...Oe.filter((t) => !ds(t))),
            sell: ye ? An(c, Oe, s.evalCtx, "sell", s.getFloor().merchant?.kind) : null,
            resale: An(c, Oe.filter((t) => !ds(t)), s.evalCtx, "sell").gold,
            allShown: yn,
            nameOf: (t) => s.getDisplayName(t),
            onToggleShown: () => vs(ys),
            onSalvage: (t) => ha(t, "salvage"),
            onSell: (t) => ha(t, "sell"),
            onMark: pa,
            onDone: Rs
          }
        ) : !z && /* @__PURE__ */ e.jsx("p", { className: "spd-bag-keys", "aria-hidden": "true", children: [["Arrows", "move"], ["Enter", "use"], ["Space", "pick"], ["T", "tidy up"], ["X", "salvage"], ["Del", "drop"], ["L", "protect"], ["F", "favourite"], ["J", "junk"], ["1–4", "quick slot"]].map(([t, j]) => /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsx("kbd", { children: t }),
          " ",
          j
        ] }, t)) })
      ] }),
      !z && !ne && k && /* @__PURE__ */ e.jsxs("div", { className: "spd-mobile-sel-bar", role: "region", "aria-label": `Selected item: ${s.getDisplayName(k)}`, children: [
        /* @__PURE__ */ e.jsxs("button", { type: "button", className: "spd-mobile-sel-info", onClick: Nn, "aria-label": `Show details for ${s.getDisplayName(k)}`, children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Re, { item: k, displayColor: s.getItemDisplayColor(k), size: 24 }) }),
          /* @__PURE__ */ e.jsxs("span", { className: "spd-mobile-sel-text", children: [
            /* @__PURE__ */ e.jsx("strong", { className: "spd-rar-name", style: es(k), children: s.getDisplayName(k) }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              In(k),
              " · Details ▴"
            ] })
          ] })
        ] }),
        Xe && Xe.kind !== "none" && /* @__PURE__ */ e.jsxs(
          "button",
          {
            type: "button",
            className: "spd-btn spd-btn-accent",
            disabled: Qs,
            onClick: () => ws(k, ie),
            children: [
              /* @__PURE__ */ e.jsx(C, { name: Xe.iconName, size: 14 }),
              " ",
              Xe.label
            ]
          }
        )
      ] }),
      /* @__PURE__ */ e.jsx("div", { ref: ga, className: `spd-inv-right ${Ps ? "spd-sheet-open" : "spd-sheet-closed"}`, children: k ? /* @__PURE__ */ e.jsxs("div", { className: "spd-inspector", style: es(k), children: [
        /* @__PURE__ */ e.jsxs("button", { type: "button", className: "spd-btn spd-sheet-close", ref: Fs, onClick: aa, children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: "←" }),
          " Back to backpack"
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "tw-inspect-scroll", children: [
          /* @__PURE__ */ e.jsx(
            Gn,
            {
              engine: s,
              item: k,
              worn: ie,
              evaluation: vn,
              price: { label: "Worth", gold: $s(k) },
              copies: Ks?.count,
              quickslot: fa(k.id),
              coop: !!n,
              showUpgrade: z?.kind === "upgrade" || c.inventory.some((t) => t.templateId === "scroll_upgrade"),
              keyNote: k.category === "key" ? Ht(k, s.state.currentDepth) : ""
            }
          ),
          !s.isItemIdentified(k) && /* @__PURE__ */ e.jsxs("div", { className: "spd-id-note-box", children: [
            /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", style: { display: "block", marginBottom: 4 }, children: [
              /* @__PURE__ */ e.jsx(C, { name: "journal", size: 14 }),
              " Your note, kept on every one of these"
            ] }),
            /* @__PURE__ */ e.jsx(
              "input",
              {
                type: "text",
                className: "spd-note-input",
                placeholder: "e.g. Healing?, Flame?, Avoid!",
                value: s.getItemNote(k.templateId),
                onChange: (t) => {
                  s.setItemNote(k.templateId, t.target.value), i();
                }
              }
            ),
            /* @__PURE__ */ e.jsx("div", { className: "spd-note-chips", children: ["Healing?", "Flame?", "Upgrade?", "Avoid!"].map((t) => /* @__PURE__ */ e.jsx(
              "button",
              {
                type: "button",
                className: "spd-chip-btn",
                onClick: () => {
                  s.setItemNote(k.templateId, t), i();
                },
                children: t
              },
              t
            )) })
          ] }),
          !z && /* @__PURE__ */ e.jsxs("div", { className: "tw-more", children: [
            !ie && Y && !me && /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row", children: [
              /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: !!k.locked, onClick: () => Vs(k.id, "drop"), children: [
                "Swap for ",
                s.getDisplayName(Y)
              ] }),
              !ds(k) && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => Vs(k.id, "salvage"), children: [
                "Swap, salvage this (+",
                Is(k),
                "g)"
              ] })
            ] }),
            /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row has-ask", children: [
              !ie && U === k.id && !ds(k) && /* @__PURE__ */ e.jsxs("div", { className: "tw-ask-pop", role: "group", "aria-label": "Salvage this?", "data-testid": "salvage-ask", children: [
                /* @__PURE__ */ e.jsx(Po, { item: k, hero: c, merchant: s.getFloor().merchant?.kind, coop: !!n }),
                /* @__PURE__ */ e.jsxs("div", { className: "tw-ask-acts", children: [
                  /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => de(null), children: "Keep it" }),
                  /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-ghost-danger", onClick: () => ca([k.id]), children: [
                    "Salvage (+",
                    Is(k),
                    "g",
                    Kn(k),
                    ")"
                  ] })
                ] })
              ] }),
              ie && k.templateId === "mages_staff" && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => ra(k), children: [
                /* @__PURE__ */ e.jsx(C, { name: "rotateLeft", size: 14 }),
                " Unequip"
              ] }),
              !ie && (k.category === "potion" || k.category === "seed") && /* @__PURE__ */ e.jsxs(
                "button",
                {
                  className: "spd-btn",
                  onClick: () => {
                    l(k.id), a();
                  },
                  children: [
                    /* @__PURE__ */ e.jsx(C, { name: "target", size: 14 }),
                    " Throw"
                  ]
                }
              ),
              !ie && k.category === "food" && /* @__PURE__ */ e.jsxs(
                "button",
                {
                  className: "spd-btn",
                  title: `Render it into lamp oil instead of eating it (+${_a(k.templateId)} oil, ${Kl} turns).`,
                  onClick: () => {
                    n ? n({ type: "render_food", itemId: k.id }) : s.renderFood(k.id), i();
                  },
                  children: [
                    /* @__PURE__ */ e.jsx(C, { name: "torch", size: 14 }),
                    " Render into oil (+",
                    _a(k.templateId),
                    ")"
                  ]
                }
              ),
              !ie && k.category === "wand" && !!k.maxCharges && !s.getFloor().plainSenses && !vt(c, k) && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsxs(
                  "button",
                  {
                    className: "spd-btn",
                    "data-testid": "attune-wand",
                    disabled: !!$n,
                    title: "Let this wand gather charge in place of another",
                    onClick: () => Z({ type: "attune_wand", itemId: k.id }, () => s.attuneWand(k.id)),
                    children: [
                      /* @__PURE__ */ e.jsx(C, { name: "bolt", size: 14 }),
                      " Attune"
                    ]
                  }
                ),
                $n && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: $n })
              ] }),
              !ie && k.category === "wand" && c.equipment.weapon?.templateId === "mages_staff" && k.templateId.startsWith("wand_") && /* @__PURE__ */ e.jsxs(
                "button",
                {
                  className: "spd-btn",
                  onClick: () => {
                    n ? n({ type: "imbue_staff", itemId: k.id }) : s.imbueStaff(k.id), te(c.equipment.weapon?.id ?? null), i();
                  },
                  children: [
                    /* @__PURE__ */ e.jsx(C, { name: "spark", size: 14 }),
                    " Imbue Staff"
                  ]
                }
              ),
              !ie && ye && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsxs(
                  "button",
                  {
                    className: "spd-btn spd-btn-accent",
                    disabled: !!Ts(k),
                    title: Ts(k) ?? void 0,
                    onClick: () => {
                      n ? n({ type: "sell_item", itemId: k.id }) : (s.sellItem(k.id), i());
                    },
                    children: [
                      /* @__PURE__ */ e.jsx(C, { name: "gold", size: 14 }),
                      " Sell 1 (+",
                      Mt(k, s.getFloor().merchant?.kind),
                      "g)"
                    ]
                  }
                ),
                Ts(k) && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: Ts(k) })
              ] }),
              !ie && k.stackable && k.category !== "key" && !k.locked && /* @__PURE__ */ e.jsx(
                "button",
                {
                  className: "spd-btn",
                  title: "Leave it here and mark the spot on your map, to come back for",
                  onClick: () => Sn(k, !0),
                  children: "Stash here"
                }
              ),
              !ie && !ds(k) && /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${U === k.id ? "active" : ""}`, "aria-expanded": U === k.id, onClick: () => de(U === k.id ? null : k.id), title: "Break it down for 40% of its sale price. Works anywhere.", children: [
                /* @__PURE__ */ e.jsx(C, { name: "salvage", size: 14 }),
                " Salvage"
              ] })
            ] }),
            ms(k) || !k.stackable || k.locked || k.favorite || k.junk ? /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row", role: "group", "aria-label": "Marks", children: [
              /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${k.locked ? "active" : ""}`, "aria-pressed": !!k.locked, onClick: () => Cs(k, "locked"), title: "Protected items are never sold, dropped or salvaged.", children: [
                /* @__PURE__ */ e.jsx(C, { name: "lock", size: 13 }),
                " ",
                k.locked ? "Protected" : "Protect"
              ] }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-chip-btn ${k.favorite ? "active" : ""}`, "aria-pressed": !!k.favorite, onClick: () => Cs(k, "favorite"), title: "Favourites sort first and are kept out of bulk sales.", children: "★ Favourite" }),
              !ie && /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${k.junk ? "active" : ""}`, "aria-pressed": !!k.junk, disabled: !!k.locked, onClick: () => Cs(k, "junk"), title: "Junk is offered by the merchant's Sell all junk.", children: [
                /* @__PURE__ */ e.jsx(C, { name: "trash", size: 13 }),
                " Junk"
              ] })
            ] }) : null,
            ua && /* @__PURE__ */ e.jsxs("div", { className: "spd-qs-pin-bar", children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Quick slot" }),
              /* @__PURE__ */ e.jsx("div", { className: "spd-qs-pin-btns", children: [0, 1, 2, 3].map((t) => {
                const j = c.quickslots[t] === k.id;
                return /* @__PURE__ */ e.jsx(
                  "button",
                  {
                    className: `spd-qs-pin-btn ${j ? "active" : ""}`,
                    "aria-pressed": j,
                    "aria-label": j ? `Unpin from quickslot ${t + 1}` : `Pin to quickslot ${t + 1}`,
                    title: j ? `Unpin from Quickslot ${t + 1}` : `Pin to Quickslot ${t + 1} (Key ${t + 1})`,
                    onClick: () => da(t, k.id),
                    children: t + 1
                  },
                  t
                );
              }) })
            ] })
          ] })
        ] }),
        !z && /* @__PURE__ */ e.jsxs("div", { className: "tw-cta spd-inspector-actions", children: [
          Xe && Xe.kind !== "none" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: "spd-btn spd-btn-accent spd-btn-primary-cta",
                disabled: Qs,
                "aria-describedby": Qs ? "spd-item-action-reason" : void 0,
                onClick: () => ws(k, ie),
                children: [
                  /* @__PURE__ */ e.jsx(C, { name: Xe.iconName, size: 15 }),
                  /* @__PURE__ */ e.jsx("span", { children: Xe.label })
                ]
              }
            ),
            Qs && /* @__PURE__ */ e.jsx("span", { id: "spd-item-action-reason", className: "spd-hint-line", children: "No charges left" })
          ] }),
          !ie && /* @__PURE__ */ e.jsxs(
            "button",
            {
              className: "spd-btn",
              disabled: !!k.locked,
              title: k.locked ? "Protected: take the protection off to drop it." : void 0,
              onClick: () => Sn(k),
              children: [
                /* @__PURE__ */ e.jsx(C, { name: "trash", size: 14 }),
                " Drop"
              ]
            }
          )
        ] })
      ] }) : /* @__PURE__ */ e.jsxs("div", { className: "spd-inspector-empty", children: [
        /* @__PURE__ */ e.jsx("div", { style: { opacity: 0.55 }, children: /* @__PURE__ */ e.jsx(C, { name: "bag", size: 28 }) }),
        /* @__PURE__ */ e.jsx("div", { children: "Select an item to inspect its stats, compare gear, or use it." })
      ] }) })
    ] })
  ] }) });
}, To = ({ engine: s, onCoopCommand: a, onClose: l, onRefresh: d }) => {
  const n = (i) => s.state.hero.inventory.filter((o) => o.templateId === i).reduce((o, c) => o + c.quantity, 0);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (i) => i.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "potion", size: 20 }),
        " Alchemy Pot"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: jt.map((i) => {
      const o = {};
      i.ingredients.forEach((p) => o[p] = (o[p] ?? 0) + 1);
      const c = Object.entries(o).every(([p, u]) => n(p) >= u);
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }, children: [
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("strong", { children: i.name }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: i.description }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
            "Needs: ",
            Object.entries(o).map(([p, u]) => `${Qe[p]?.name ?? p} (${n(p)}/${u})`).join(", ")
          ] })
        ] }),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-accent",
            disabled: !c,
            onClick: () => {
              a ? a({ type: "brew_recipe", recipeId: i.id }) : (s.brewRecipe(i.id), d());
            },
            children: "Brew"
          }
        )
      ] }, i.id);
    }) })
  ] }) });
}, Do = ({ engine: s, shrine: a, onClose: l, onRefresh: d, onCoopAccept: n }) => {
  const i = ji[a.kind], o = s.state.hero, c = Math.max(4, Math.round(o.maxHp * 0.25)), p = a.kind === "blood" ? o.hp > c : a.kind === "greed" ? o.gold >= Bn(s.getFloor().depth) : !0, u = Bn(s.getFloor().depth), h = Bn(s.getFloor().depth, !0), g = (y) => {
    n ? n(a.id, y) : s.activateShrine(a.id, y), d(), l();
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", onClick: (y) => y.stopPropagation(), style: { maxWidth: 420 }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", style: { width: "100%" }, children: [
      /* @__PURE__ */ e.jsxs("h3", { style: { margin: 0, color: i.color }, children: [
        i.icon,
        " ",
        i.name
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: i.desc }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { width: "100%", textAlign: "left", borderColor: i.color }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", marginBottom: 4 }, children: [
        /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--blood-hi)" }, children: "Offering:" }),
        " ",
        a.kind === "blood" ? `${c} HP (25% Max HP)` : a.kind === "greed" ? `${u}g (you carry ${o.gold}g)` : i.costLabel
      ] }),
      /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)" }, children: [
        /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--venom-hi)" }, children: "Blessing / Outcome:" }),
        " ",
        i.rewardLabel
      ] }),
      a.kind === "greed" && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "A grand offering (",
        h,
        "g) buys a guardian's hoard instead: identified weapon or armor, Epic or better. The altar answers once."
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { marginTop: 6 }, children: [
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          disabled: !p,
          onClick: () => g(!1),
          children: p ? `${i.icon} ${a.kind === "greed" ? `Offer ${u}g` : "Accept Trade"}` : a.kind === "greed" ? `Need ${u - o.gold}g more` : "Cannot Afford Offering"
        }
      ),
      a.kind === "greed" && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: o.gold < h, title: "Identified weapon or armor, Epic or better", onClick: () => g(!0), children: o.gold < h ? `Grand offering: ${h}g` : `Grand offering · ${h}g` }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: l, children: "Leave Shrine" })
    ] })
  ] }) });
}, Eo = ({ offer: s, onUse: a, onPast: l, onClose: d }) => s ? /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: d, "data-testid": "station-prompt", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", role: "alertdialog", "aria-modal": "true", "aria-labelledby": "spd-station-title", onClick: (n) => n.stopPropagation(), style: { maxWidth: 440 }, children: [
  /* @__PURE__ */ e.jsx("h3", { id: "spd-station-title", style: { margin: 0 }, children: s.title }),
  /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { width: "100%", textAlign: "left", fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: [
    /* @__PURE__ */ e.jsxs("div", { children: [
      /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--blood-hi)" }, children: "Takes:" }),
      " ",
      s.takes
    ] }),
    /* @__PURE__ */ e.jsxs("div", { style: { marginTop: 4 }, children: [
      /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--venom-hi)" }, children: "Gives:" }),
      " ",
      s.gives
    ] })
  ] }),
  /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { marginTop: 6 }, children: [
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn", autoFocus: !0, onClick: d, children: "Leave it" }),
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
      l(), d();
    }, children: "Step past" }),
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !!s.short, title: s.short, onClick: () => {
      a(), d();
    }, children: s.short ?? s.action })
  ] })
] }) }) : null, Ro = ({ engine: s, challengeId: a, onClose: l, onRefresh: d }) => {
  const n = s.getChallengeBargain(a);
  if (!n) return null;
  const i = s.state.hero, { champion: o, rewardItem: c } = n, p = c ? c.category === "weapon" ? i.equipment.weapon : i.equipment.armor : void 0, u = (h) => h.category === "weapon" ? `${h.minDmg ?? 0}-${h.maxDmg ?? 0} dmg, tier ${h.tier ?? 1}, +${h.level}` : `${h.minDr ?? 0}-${h.maxDr ?? 0} armor, tier ${h.tier ?? 1}, +${h.level}`;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", onClick: (h) => h.stopPropagation(), style: { maxWidth: 440 }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", style: { width: "100%" }, children: [
      /* @__PURE__ */ e.jsxs("h3", { style: { margin: 0, color: n.color }, children: [
        n.icon,
        " ",
        n.name,
        " ",
        /* @__PURE__ */ e.jsx("span", { style: { fontSize: "var(--spd-fs-md)", color: "var(--bone-2)" }, children: "(optional)" })
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: n.desc }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { width: "100%", textAlign: "left", borderColor: "var(--blood-hi)" }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", marginBottom: 4 }, children: [
        /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--blood-hi)" }, children: "Risk:" }),
        " ",
        n.risk
      ] }),
      o && /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: [
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx(C, { name: "sword", size: 14 }),
          " ",
          /* @__PURE__ */ e.jsx("strong", { children: o.name }),
          ": ",
          o.hp,
          " HP, hits for ",
          o.minDmg,
          "-",
          o.maxDmg
        ] }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx(C, { name: "spark", size: 14 }),
          " ",
          o.tell
        ] }),
        /* @__PURE__ */ e.jsxs("div", { style: { color: i.hp < o.hp ? "var(--blood-hi)" : "var(--venom-hi)" }, children: [
          /* @__PURE__ */ e.jsx(C, { name: "heart", size: 14 }),
          " You: ",
          i.hp,
          "/",
          i.maxHp,
          " HP"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { width: "100%", textAlign: "left", borderColor: "#22c55e" }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", marginBottom: 4 }, children: [
        /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--venom-hi)" }, children: "Reward:" }),
        " ",
        n.reward
      ] }),
      c && /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: [
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx(C, { name: "crown", size: 14 }),
          " ",
          /* @__PURE__ */ e.jsx("strong", { children: s.getDisplayName(c) }),
          ": ",
          u(c)
        ] }),
        /* @__PURE__ */ e.jsxs("div", { style: { color: "var(--bone-2)" }, children: [
          "Now wearing: ",
          p ? `${s.getDisplayName(p)} (${u(p)})` : "nothing"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { marginTop: 6 }, children: [
      /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          autoFocus: !0,
          onClick: () => {
            s.acceptChallenge(a), d(), l();
          },
          children: [
            n.icon,
            " Break the Seal"
          ]
        }
      ),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: l, children: "Not now" })
    ] })
  ] }) });
}, Ao = ({ engine: s, onCoopCommand: a, onClose: l, onRefresh: d }) => {
  const n = s.state.hero, [i, o] = w.useState(null), c = w.useRef(0), p = ae[n.heroClass], u = p.subclasses.find((h) => h.id === n.subclass);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal tw-sheet", role: "dialog", "aria-label": "Character sheet", onClick: (h) => h.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: Yn(n.heroClass), size: 22 }),
        " ",
        u ? u.name : p.name,
        ", level ",
        n.level
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("dl", { className: "tw-statgrid", children: [
      ["heart", "Health", `${n.hp}/${n.maxHp}`],
      ["shield", "Shield", `${n.shield}/${n.maxShield}`],
      ["strength", "Strength", n.strength],
      ["target", "Accuracy", n.attackSkill],
      ["move", "Evasion", n.defenseSkill],
      ["skull", "Kills", n.kills]
    ].map(([h, g, y]) => /* @__PURE__ */ e.jsxs("div", { children: [
      /* @__PURE__ */ e.jsx(C, { name: h, size: 18 }),
      /* @__PURE__ */ e.jsx("dt", { children: g }),
      /* @__PURE__ */ e.jsx("dd", { children: y })
    ] }, g)) }),
    /* @__PURE__ */ e.jsxs("h4", { children: [
      "Subclass ",
      /* @__PURE__ */ e.jsx("small", { children: n.subclass !== "none" ? u?.name : n.level >= 3 ? "Choose one; it is for the whole run" : "You choose at level 3" })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-two", children: p.subclasses.map((h) => /* @__PURE__ */ e.jsxs("div", { className: `spd-inspect-box ${n.subclass === h.id ? "tw-chosen" : ""}`, children: [
      /* @__PURE__ */ e.jsx("strong", { children: h.name }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: h.desc }),
      n.subclass === "none" && n.level >= 3 && /* @__PURE__ */ e.jsx(
        "button",
        {
          className: `spd-btn ${i === h.id ? "spd-btn-accent" : ""}`,
          "data-path": h.id,
          onClick: () => {
            if (i !== h.id) {
              o(h.id), c.current = performance.now();
              return;
            }
            performance.now() - c.current < Ot || (a ? a({ type: "choose_subclass", subclassId: h.id }) : (s.chooseSubclass(h.id), d()));
          },
          children: i === h.id ? `Yes, ${h.name} for this run` : `Choose ${h.name}`
        }
      )
    ] }, h.id)) }),
    /* @__PURE__ */ e.jsxs("h4", { children: [
      "Relics ",
      /* @__PURE__ */ e.jsxs("small", { children: [
        (n.runRelics ?? []).length,
        " of ",
        St(n),
        " carried"
      ] })
    ] }),
    (n.runRelics ?? []).length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", style: { margin: "0 0 8px" }, children: "Each boss you defeat offers a choice of three relics. Each one helps and costs." }) : /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 6, marginBottom: 8 }, "data-testid": "hero-relics", children: (n.runRelics ?? []).map((h) => {
      const g = Hs.get(h);
      return g ? /* @__PURE__ */ e.jsxs("div", { className: "spd-path-card", children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          g.icon,
          " ",
          g.name
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-up", children: "▲" }),
          " ",
          g.up
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-down", children: "▼" }),
          " ",
          g.down
        ] })
      ] }, h) : null;
    }) }),
    n.bargain && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("h4", { children: [
        "Bargain ",
        /* @__PURE__ */ e.jsx("small", { children: n.bargain.deep ? "for good" : "until the Lender comes back" })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-path-card", style: { marginBottom: 8 }, "data-testid": "hero-bargain", children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          Ss[n.bargain.id].icon,
          " ",
          Ss[n.bargain.id].name
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-up", children: "▲" }),
          " ",
          n.bargain.deep ? Ss[n.bargain.id].deepUp : Ss[n.bargain.id].up
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-down", children: "▼" }),
          " ",
          n.bargain.deep ? Ss[n.bargain.id].deepDown : Ss[n.bargain.id].down
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("h4", { children: [
      "Talent paths ",
      /* @__PURE__ */ e.jsx("small", { children: n.talentPoints > 0 ? `${n.talentPoints} point${n.talentPoints === 1 ? "" : "s"} to spend` : "A point comes with each level" })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", style: { margin: "0 0 8px" }, children: "Each path opens tier by tier: one rank in a tier unlocks the next. You can finish only one path: its last tier closes the last tier of the others. Keystones come at levels 6 and 12: pick one of two." }),
    (() => {
      const h = (f) => {
        a ? a({ type: "spend_talent", talentId: f }) : (s.spendTalentPoint(f), d());
      }, g = (f, x, T, F, A) => {
        const O = n.talents[f] ?? 0, v = Ct(f), R = Oi(n, f), G = O > 0;
        return /* @__PURE__ */ e.jsxs(
          "div",
          {
            className: `spd-path-node${G ? " is-owned" : ""}${!R && !G ? " is-locked" : ""}`,
            children: [
              /* @__PURE__ */ e.jsxs("div", { style: { minWidth: 0 }, children: [
                /* @__PURE__ */ e.jsxs("strong", { children: [
                  /* @__PURE__ */ e.jsx("span", { className: "spd-path-tier", children: F }),
                  " ",
                  x,
                  " ",
                  v > 1 ? `${O}/${v}` : G ? "· learned" : ""
                ] }),
                /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: T }),
                !R && !G && A && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line spd-path-lock", children: [
                  /* @__PURE__ */ e.jsx(C, { name: "lock", size: 12 }),
                  " ",
                  A
                ] })
              ] }),
              O < v && R && n.talentPoints > 0 && /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "aria-label": `Learn ${x}`, onClick: () => h(f), children: "Learn" })
            ]
          },
          f
        );
      }, y = bi[n.heroClass] ?? [], I = fi(n);
      return /* @__PURE__ */ e.jsxs("div", { className: "tw-paths", children: [
        y.map((f) => {
          const x = p.talents.find((T) => T.id === f.tiers[0]);
          return /* @__PURE__ */ e.jsxs("div", { className: "spd-path-card", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "spd-path-head", children: [
              /* @__PURE__ */ e.jsx("strong", { children: f.name }),
              " ",
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: f.blurb })
            ] }),
            g(f.tiers[0], x?.name ?? f.tiers[0], x?.desc ?? "", "I", ""),
            g(f.tiers[1].id, f.tiers[1].name, f.tiers[1].desc, "II", `Needs a rank of ${x?.name ?? "tier I"}`),
            g(f.tiers[2].id, f.tiers[2].name, f.tiers[2].desc, "III", I && I.id !== f.id ? `Closed: you finished ${I.name}` : `Needs ${f.tiers[1].name}`)
          ] }, f.id);
        }),
        [6, 12].map((f) => /* @__PURE__ */ e.jsxs("div", { className: "spd-path-card spd-path-keystones", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "spd-path-head", children: [
            /* @__PURE__ */ e.jsxs("strong", { children: [
              "Keystone · level ",
              f
            ] }),
            " ",
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Choose one; the other closes." })
          ] }),
          yi.filter((x) => x.level === f).map(
            (x) => g(x.id, x.name, x.desc, "★", n.level < f ? `Reach level ${f}` : "You chose the other keystone")
          )
        ] }, f))
      ] });
    })()
  ] }) });
}, Bo = ({ engine: s, onCoopCommand: a, onClose: l, onRefresh: d }) => {
  const n = s.getFloor().questNpc;
  if (!n) return null;
  const i = Vl[n.npcName], o = s.state.hero, c = {
    torchFuel: o.torchFuel ?? 450,
    hpRatio: o.hp / Math.max(1, o.maxHp),
    bossDown: Object.values(s.state.floors).some((h) => h && h.bossDefeated && h.region === s.getFloor().region)
  }, p = Ql(), u = i?.knows.find((h) => p.has(h.entry));
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (h) => h.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "chat", size: 20 }),
        " ",
        n.npcName
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    i && /* @__PURE__ */ e.jsxs("div", { className: "spd-npc-voice", "data-testid": "npc-voice", children: [
      /* @__PURE__ */ e.jsx(Rr, { id: i.sigil, size: 20 }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-npc-epithet", children: i.epithet }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-npc-remark", children: [
        '"',
        Jl(i, c),
        '"'
      ] }),
      u && /* @__PURE__ */ e.jsxs("p", { className: "spd-npc-knows", children: [
        '"',
        u.line,
        '"'
      ] }),
      n.rewardClaimed && /* @__PURE__ */ e.jsx("p", { className: "spd-npc-secret", children: i.secret })
    ] }),
    n.accepted ? n.completed ? /* @__PURE__ */ e.jsxs("div", { children: [
      /* @__PURE__ */ e.jsx("p", { style: { fontSize: "var(--spd-fs-lg)", color: "var(--venom-hi)" }, children: La(n) === "flawless" && !n.flawlessBroken ? '"Not a scratch on you! Both treasures are yours:"' : '"Thank you! Please choose one of my treasures:"' }),
      /* @__PURE__ */ e.jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }, children: [
        /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: "spd-item-tile",
            onClick: () => {
              a ? a({ type: "quest_npc", rewardChoice: "weapon" }) : (s.interactQuestNpc("weapon"), d()), l();
            },
            children: [
              /* @__PURE__ */ e.jsxs("strong", { children: [
                /* @__PURE__ */ e.jsx(C, { name: "sword", size: 14 }),
                " ",
                s.getDisplayName(n.rewardWeapon)
              ] }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: n.rewardWeapon.description })
            ]
          }
        ),
        /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: "spd-item-tile",
            onClick: () => {
              a ? a({ type: "quest_npc", rewardChoice: "armor" }) : (s.interactQuestNpc("armor"), d()), l();
            },
            children: [
              /* @__PURE__ */ e.jsxs("strong", { children: [
                /* @__PURE__ */ e.jsx(C, { name: "shield", size: 14 }),
                " ",
                s.getDisplayName(n.rewardArmor)
              ] }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: n.rewardArmor.description })
            ]
          }
        )
      ] })
    ] }) : /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", color: "#cbd5e1" }, children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        '"Not yet? ',
        Oa(n),
        '"'
      ] }),
      La(n) === "flawless" && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: n.flawlessBroken ? "The flawless prize is lost: slaying it still earns one reward." : "Untouched so far: both prizes are still on offer." })
    ] }) : /* @__PURE__ */ e.jsxs("div", { children: [
      /* @__PURE__ */ e.jsxs("p", { style: { fontSize: "var(--spd-fs-lg)", color: "#e2e8f0" }, children: [
        '"',
        n.prompt || "A foul creature stalks this floor... please slay it and I will reward you.",
        '"'
      ] }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", style: { fontSize: "var(--spd-fs-lg)" }, children: [
        "Goal: ",
        Oa(n)
      ] }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          onClick: () => {
            a ? a({ type: "quest_npc" }) : (s.interactQuestNpc(), d());
          },
          children: "Accept Quest"
        }
      )
    ] })
  ] }) });
}, Fo = ({ picked: s }) => {
  const [a, l] = w.useState(() => Zn()), [d, n] = w.useState(!1), i = (p) => {
    Mi(p), l(p);
  }, o = a.unlocked.includes(`kit_${s}`), c = !!a.altKits?.includes(s);
  return /* @__PURE__ */ e.jsxs("section", { className: "tw-hearth", "data-testid": "hearth-panel", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "tw-hearth-head", children: [
      /* @__PURE__ */ e.jsxs("h4", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "torch", size: 18 }),
        " The Hearth"
      ] }),
      /* @__PURE__ */ e.jsxs("b", { children: [
        a.embers,
        " embers"
      ] }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-expanded": d, onClick: () => n((p) => !p), "data-testid": "hearth-toggle", children: d ? "Close" : "Unlocks and trophies" })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Runs earn embers. Unlocks add new things to find; they never make the hero stronger. Daily runs and typed-in seeds don't use them." }),
    o && /* @__PURE__ */ e.jsxs("label", { className: "tw-hearth-kit", children: [
      /* @__PURE__ */ e.jsx(
        "input",
        {
          type: "checkbox",
          checked: c,
          onChange: () => i({ ...a, altKits: c ? (a.altKits ?? []).filter((p) => p !== s) : [...a.altKits ?? [], s] })
        }
      ),
      /* @__PURE__ */ e.jsxs("span", { children: [
        "Alternate kit: ",
        Ri.get(`kit_${s}`)?.desc.replace(/^Start with /, "")
      ] })
    ] }),
    d && /* @__PURE__ */ e.jsxs("ul", { className: "tw-unlocks", children: [
      Ai.map((p) => {
        const u = a.unlocked.includes(p.id), h = p.cost - a.embers;
        return /* @__PURE__ */ e.jsxs("li", { className: u ? "owned" : "", children: [
          /* @__PURE__ */ e.jsxs("span", { children: [
            /* @__PURE__ */ e.jsx("strong", { children: p.name }),
            /* @__PURE__ */ e.jsx("small", { children: p.desc })
          ] }),
          u ? /* @__PURE__ */ e.jsxs("em", { children: [
            /* @__PURE__ */ e.jsx(C, { name: "check", size: 14 }),
            " Unlocked"
          ] }) : /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "data-unlock": p.id, disabled: !Fi(a, p.id), onClick: () => i(Bi(a, p.id)), children: h > 0 ? `${h} embers short` : `Unlock, ${p.cost}` })
        ] }, p.id);
      }),
      (() => {
        const p = Ga[(a.charterCount ?? 0) % Ga.length], u = Ua - a.embers;
        return /* @__PURE__ */ e.jsxs("li", { "data-testid": "hearth-charter-sink", children: [
          /* @__PURE__ */ e.jsxs("span", { children: [
            /* @__PURE__ */ e.jsxs("strong", { children: [
              p.icon,
              " Seal ",
              p.name
            ] }),
            /* @__PURE__ */ e.jsxs("small", { children: [
              p.lore,
              " (",
              a.charterCount ?? 0,
              " sealed)"
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "data-unlock": "buy_charter", disabled: !_i(a), onClick: () => i(Pi(a, p.id)), children: u > 0 ? `${u} embers short` : `Seal, ${Ua}` })
        ] });
      })()
    ] }),
    d && /* @__PURE__ */ e.jsx(Qr, { save: a })
  ] });
};
function Kn(...s) {
  let a = 0, l = 0;
  for (const d of s) {
    const n = $t(d);
    a += n.scrap, l += n.arcaneDust;
  }
  return `${a ? `, ${a} scrap` : ""}${l ? `, ${l} dust` : ""}`;
}
const Po = ({ item: s, hero: a, merchant: l, coop: d }) => {
  const n = d ? { scrap: 0, arcaneDust: 0 } : $t(s), i = (a.salvageMaterials?.scrap ?? 0) + n.scrap, o = (a.salvageMaterials?.arcaneDust ?? 0) + n.arcaneDust;
  return /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", "data-testid": "salvage-compare", children: [
    "Salvage: ",
    Is(s),
    "g",
    d ? "" : Kn(s),
    ". ",
    Ts(s) ? "No merchant will take it." : `Sold to a merchant: ${zs(s, l) * Math.max(1, s.quantity)}g.`,
    n.scrap > 0 && ` Scrap would stand at ${i}/${Ws} toward +1 on a weapon or armor${i >= Ws ? ": enough" : ""}.`,
    n.arcaneDust > 0 && ` Dust at ${o}/${qs} toward new affixes${o >= qs ? ": enough" : ""}.`
  ] });
}, _o = ({
  current: s,
  challenges: a = [],
  difficulty: l = "normal",
  ascensionLevel: d = 0,
  maxDepth: n = 25,
  achievements: i = [],
  origin: o,
  aids: c = [],
  cloak: p,
  onSelect: u,
  onStartDaily: h,
  onStartWeekly: g,
  onStartCode: y,
  classOnly: I = !1,
  onClose: f
}) => {
  const [x, T] = w.useState(s), [F, A] = w.useState(a), [O, v] = w.useState(l), [R, G] = w.useState(d), [$, P] = w.useState(Xl(n)), q = Zl(), [K, Q] = w.useState(!1), [B, M] = w.useState(!1), [b, W] = w.useState(!1), [be, U] = w.useState(!1), [de, Ae] = w.useState(c), [oe, ue] = w.useState({}), ce = oe.practice !== void 0 || !!oe.scenario, z = kt().deepestReached, fe = ei(oe.practice), [te, He] = w.useState(""), [ve, We] = w.useState(""), Le = ve.trim() ? _t(ve) : null, le = Le?.ok ? Le.setup : null, Be = si(ni(/* @__PURE__ */ new Date())), is = ai(), Ie = Xn(), we = Ie || ti(Zn()).includes("abyssal_start"), Je = Nt(), Ue = wt(Je), Ce = w.useMemo(() => li(), []), ye = ii(Ce), Te = ri(Ce), [Fe, Pe] = w.useState(o && Te.includes(o) ? o : void 0), ke = !!Os(te), Z = ke || ce || B || F.includes("iron_expedition") ? void 0 : Fe, _e = (m) => {
    A((N) => N.includes(m) ? N.filter((E) => E !== m) : [...N, m]);
  }, Se = Math.round(
    F.reduce((m, N) => m + (Ms.find((E) => E.id === N)?.scoreBonus ?? 0), 0) * 100
  ), Ye = Ma[Math.max(0, Math.min(5, R))], Ke = ae[x], rs = q.includes(x), $e = K && rs, Ve = () => {
    if (le && y) {
      y(le, x), f();
      return;
    }
    ce ? u(oe.scenario ? cs.heroClass : x, [], O, 0, 25, !1, !1, Os(te) || void 0, oe) : u(x, F, O, R, B ? 25 : b ? 999 : $, $e, B, Os(te) || void 0, { ...be ? { mysteryConsumables: !0 } : {}, ...b ? { abyssalStart: !0 } : {}, origin: Z, ...de.length ? { aids: de } : {} }), f();
  }, r = le ? `${Un({ ...le, heroClass: void 0 })} · seed ${le.seed}` : ce ? fe ? `Practice · ${Wn(fe)}` : cs.title : [
    B ? "Boss Rush" : b ? "Abyssal Descent (Floor 26+)" : $ === 5 ? "Quick run" : $ === 10 ? "Short run" : $ === 15 ? "Medium run" : "Full descent",
    `${O === "hard" ? "Hard" : "Normal"}${R > 0 ? ` A${R}` : ""}`,
    $e ? "Heroic" : "",
    Z ? bs.get(Z).name : "",
    be ? "Unlabelled" : "",
    ...on.filter((m) => de.includes(m.id)).map((m) => m.name),
    Se > 0 ? `+${Se}% score` : "",
    Os(te) ? `seed ${Os(te)}` : ""
  ].filter(Boolean).join(" · ");
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: f, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-hero-select", role: "dialog", "aria-label": "Choose your hero", onClick: (m) => m.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsx("h3", { children: I ? "Switch hero" : "New run" }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: f, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-body", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-hs-step", children: "Hero" }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-hs-classes", role: "radiogroup", "aria-label": "Hero class", children: Object.keys(ae).map((m) => {
        const N = ae[m], E = q.includes(m), H = q.includes(`${m}:heroic`);
        return /* @__PURE__ */ e.jsxs(
          "button",
          {
            role: "radio",
            "aria-checked": m === x,
            "data-testid": `class-${m}`,
            className: `spd-item-tile ${m === x ? "selected" : ""}`,
            onClick: () => T(m),
            onDoubleClick: () => I ? null : Ve(),
            children: [
              /* @__PURE__ */ e.jsx(C, { name: Yn(m), size: 28 }),
              /* @__PURE__ */ e.jsxs("strong", { children: [
                K && E ? `Heroic ${N.name}` : N.name,
                E && /* @__PURE__ */ e.jsx("small", { children: H ? "Won, and as Heroic" : "Won" })
              ] }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: K && !E ? "Win a run with this hero to open Heroic" : N.tagline })
            ]
          },
          m
        );
      }) }),
      !I && ye && /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-origin", "data-testid": "origins", children: [
        /* @__PURE__ */ e.jsxs("summary", { children: [
          "Origin",
          Z ? ` · ${bs.get(Z).name}` : " · As you are"
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-challenges", role: "radiogroup", "aria-label": "Origin", children: [
          /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "radio", name: "origin", checked: !Z, onChange: () => Pe(void 0) }),
            /* @__PURE__ */ e.jsxs("span", { children: [
              /* @__PURE__ */ e.jsx("b", { children: "As you are" }),
              /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Your class's own kit, and nothing owed." })
            ] })
          ] }),
          oi.map((m) => {
            const N = Te.includes(m.id);
            return /* @__PURE__ */ e.jsxs("label", { className: `tw-option ${N ? "" : "is-off"}`, children: [
              /* @__PURE__ */ e.jsx("input", { type: "radio", name: "origin", checked: Z === m.id, disabled: !N || ke || ce || B || F.includes("iron_expedition"), onChange: () => Pe(m.id) }),
              /* @__PURE__ */ e.jsxs("span", { children: [
                /* @__PURE__ */ e.jsx("b", { children: N ? `${m.icon} ${m.name}` : "Not yet known" }),
                /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: N ? `${m.gives} ${m.takes}` : m.hint })
              ] })
            ] }, m.id);
          })
        ] }),
        (ke || F.includes("iron_expedition")) && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: ke ? "A chosen seed starts everyone the same way." : "The Iron Expedition leaves origins behind." })
      ] }),
      !I && /* @__PURE__ */ e.jsx(Fo, { picked: x }),
      !I && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("div", { className: "spd-hs-step", children: "The descent" }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-run", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", children: [
            /* @__PURE__ */ e.jsx("strong", { children: "Length" }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-seg", children: [
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!B && !ce && !b && $ === 5 ? "spd-btn-accent" : ""}`, "aria-pressed": !B && !ce && !b && $ === 5, onClick: () => {
                ue({}), M(!1), W(!1), P(5);
              }, children: "Quick · 5 floors" }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!B && !ce && !b && $ === 10 ? "spd-btn-accent" : ""}`, "aria-pressed": !B && !ce && !b && $ === 10, onClick: () => {
                ue({}), M(!1), W(!1), P(10);
              }, children: "Short · 10 floors" }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!B && !ce && !b && $ === 15 ? "spd-btn-accent" : ""}`, "aria-pressed": !B && !ce && !b && $ === 15, onClick: () => {
                ue({}), M(!1), W(!1), P(15);
              }, children: "Medium · 15 floors" }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!B && !ce && !b && $ === 25 ? "spd-btn-accent" : ""}`, "aria-pressed": !B && !ce && !b && $ === 25, onClick: () => {
                ue({}), M(!1), W(!1), P(25);
              }, children: Ie ? "Full · 25 floors" : "Full descent" }),
              /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${B ? "spd-btn-accent" : ""}`, "aria-pressed": B, onClick: () => {
                ue({}), W(!1), M(!0);
              }, children: [
                /* @__PURE__ */ e.jsx(C, { name: "sword", size: 14 }),
                " Boss Rush"
              ] }),
              /* @__PURE__ */ e.jsx(
                "button",
                {
                  className: `spd-btn ${b ? "spd-btn-accent" : ""}`,
                  "aria-pressed": b,
                  disabled: !we,
                  "data-testid": "abyssal-start-btn",
                  title: we ? "Start directly at Floor 26 with a Level 20 draft" : "Finish a 25-floor expedition or unlock Abyssal Gate Charter at the Hearth",
                  onClick: () => {
                    ue({}), M(!1), W(!0);
                  },
                  children: "🌀 Abyssal 26+"
                }
              )
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: B ? Ie ? "The five bosses back to back, picking 1 of 3 items before each (~10–15 min)." : "Consecutive guardians, picking 1 of 3 items before each (~10–15 min)." : b ? "Begin immediately in Abyssal Descent at Floor 26 with a Level 20 kit and 3-choice Relic draft." : $ === 5 ? "One region and one boss, ~10–15 min, +50% XP; the Crown waits on Floor 5." : $ === 10 ? "3 bosses, ~20–30 min, +35% XP; the Crown waits on Floor 10." : $ === 15 ? "3 regions, a boss every 5th floor, ~35–45 min, +15% XP; the Crown waits on Floor 15." : Ie ? "5 regions, a boss every 5th floor, ~55–75 min." : "Descend into the unknown depths until the expedition reaches its end (~55–75 min)." }),
            ye && /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-trials", open: ce || void 0, children: [
              /* @__PURE__ */ e.jsx("summary", { children: "Practice and scenarios" }),
              /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-seg", role: "group", "aria-label": "Boss practice", children: [
                di.map((m) => {
                  const N = ci(z, m.stage), E = oe.practice === m.stage;
                  return /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-sm ${E ? "spd-btn-accent" : ""}`, "aria-pressed": E, disabled: !N, title: N ? void 0 : "Reach this guardian in a run to practise it", onClick: () => {
                    M(!1), ue(E ? {} : { practice: m.stage });
                  }, children: N ? Wn(m) : "Not yet met" }, m.stage);
                }),
                /* @__PURE__ */ e.jsxs("button", { className: `spd-btn spd-btn-sm ${oe.scenario ? "spd-btn-accent" : ""}`, "aria-pressed": !!oe.scenario, onClick: () => {
                  M(!1), ue(oe.scenario ? {} : { scenario: "one_ember" });
                }, children: [
                  cs.icon,
                  " ",
                  cs.title
                ] })
              ] }),
              /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
                oe.scenario ? `${cs.goal} Sword and leather armor.` : fe ? "A fixed kit and level for this fight." : "Fight a guardian you have met, or play a one-idea challenge.",
                " Nothing here counts toward your record."
              ] })
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", children: [
            /* @__PURE__ */ e.jsx("strong", { children: "Difficulty" }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-seg", children: [
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${O === "normal" ? "spd-btn-accent" : ""}`, "aria-pressed": O === "normal", onClick: () => v("normal"), children: "Normal" }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${O === "hard" ? "spd-btn-accent" : ""}`, "aria-pressed": O === "hard", onClick: () => v("hard"), children: "Hard" })
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: hi[O] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hs-seg", children: Ma.map((m) => {
              const N = m.level > is;
              return /* @__PURE__ */ e.jsxs(
                "button",
                {
                  disabled: N,
                  className: `spd-btn spd-btn-sm ${R === m.level ? "spd-btn-accent" : ""}`,
                  onClick: () => G(m.level),
                  title: N ? `Win Ascension ${m.level - 1} to unlock` : m.rule,
                  children: [
                    N && /* @__PURE__ */ e.jsx(C, { name: "lock", size: 12 }),
                    m.level === 0 ? "Plain" : `A${m.level}`
                  ]
                },
                m.level
              );
            }) }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
              /* @__PURE__ */ e.jsx("strong", { children: Ye.name }),
              ": ",
              Ye.rule,
              " (score ×",
              Ye.scoreMult.toFixed(2),
              ")"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-more", "data-testid": "run-aids", open: de.length > 0 || void 0, children: [
          /* @__PURE__ */ e.jsxs("summary", { children: [
            "Aids ",
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: de.length ? on.filter((m) => de.includes(m.id)).map((m) => m.name).join(", ") : "Make the dungeon gentler" })
          ] }),
          on.map((m) => /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: de.includes(m.id), onChange: (N) => Ae((E) => N.target.checked ? [...E, m.id] : E.filter((H) => H !== m.id)) }),
            /* @__PURE__ */ e.jsxs("span", { children: [
              /* @__PURE__ */ e.jsx("b", { children: m.name }),
              /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: m.desc })
            ] })
          ] }, m.id)),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Fixed for the whole run. It counts like any other, but opens no Ascension level." })
        ] }),
        ye && /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-more", children: [
          /* @__PURE__ */ e.jsxs("summary", { children: [
            "Extras ",
            /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Heroic, seed, challenges",
              Se > 0 ? ` · +${Se}% score` : ""
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: K, disabled: q.length === 0, onChange: (m) => Q(m.target.checked) }),
            /* @__PURE__ */ e.jsxs("span", { children: [
              /* @__PURE__ */ e.jsx("b", { children: "Heroic" }),
              " 3/4 max HP and no starting potions, for ×1.5 score.",
              " ",
              q.length === 0 ? "Win a run to open it, hero by hero." : "Only heroes you have won with can go Heroic."
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: be, onChange: (m) => U(m.target.checked) }),
            /* @__PURE__ */ e.jsxs("span", { children: [
              /* @__PURE__ */ e.jsx("b", { children: "Unlabelled potions and scrolls" }),
              " Learn what each one does by using it."
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("label", { className: "tw-option", style: { flexWrap: "wrap", alignItems: "center" }, children: [
            /* @__PURE__ */ e.jsx("b", { children: "Seed" }),
            /* @__PURE__ */ e.jsx(
              "input",
              {
                type: "text",
                value: te,
                onChange: (m) => He(m.target.value),
                placeholder: "Random",
                maxLength: 24,
                autoCapitalize: "characters",
                spellCheck: !1,
                "aria-label": "Custom seed; leave blank for a random dungeon"
              }
            ),
            /* @__PURE__ */ e.jsx("span", { children: "Same seed, same dungeon. A chosen seed fills the journal and the archive but earns no embers or Ascension." })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 10 }, children: [
            /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }, children: [
              /* @__PURE__ */ e.jsx("strong", { children: "Omens" }),
              /* @__PURE__ */ e.jsx("span", { style: { fontSize: "var(--spd-fs-sm)", color: "var(--gold-hi)", fontWeight: 700 }, children: Se > 0 ? `+${Se}% score · +${Math.round(F.length * pi * 100)}% embers` : "Standard Run" })
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hs-challenges", children: Ms.map((m) => {
              if (!mi(m.id, Ce))
                return /* @__PURE__ */ e.jsxs("div", { className: "tw-option is-off", children: [
                  /* @__PURE__ */ e.jsx(C, { name: "lock", size: 16 }),
                  /* @__PURE__ */ e.jsxs("span", { children: [
                    /* @__PURE__ */ e.jsx("b", { children: "An omen not yet read" }),
                    /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: ui[m.id].hint })
                  ] })
                ] }, m.id);
              const N = F.includes(m.id) ? null : xi(F, m.id);
              return /* @__PURE__ */ e.jsxs("label", { title: N?.why, className: `tw-option ${N ? "is-off" : ""}`, children: [
                /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: F.includes(m.id), disabled: !!N, onChange: () => _e(m.id) }),
                /* @__PURE__ */ e.jsxs("span", { children: [
                  /* @__PURE__ */ e.jsxs("b", { children: [
                    m.icon,
                    " ",
                    m.name
                  ] }),
                  /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: N ? `Can't combine with ${Ms.find((E) => E.id === N.other)?.name}: ${N.why}` : m.desc })
                ] })
              ] }, m.id);
            }) })
          ] }),
          p && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 10 }, children: [
            /* @__PURE__ */ e.jsx("strong", { children: "Cloak" }),
            " ",
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Looks only." }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-cloaks", role: "group", "aria-label": "Cloak colour", style: { marginTop: 6 }, children: [
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-sm ${za(p.id, i) ? "" : "spd-btn-accent"}`, "aria-pressed": !za(p.id, i), onClick: () => p.onPick("default"), children: "Plain" }),
              gi.filter((m) => i.includes(m.requiresAchievement)).map((m) => /* @__PURE__ */ e.jsxs("button", { className: `spd-btn spd-btn-sm ${p.id === m.id ? "spd-btn-accent" : ""}`, "aria-pressed": p.id === m.id, onClick: () => p.onPick(m.id), children: [
                /* @__PURE__ */ e.jsx("span", { className: "spd-cloak-dot", style: { background: m.tintHex } }),
                m.name
              ] }, m.id))
            ] })
          ] })
        ] })
      ] }),
      !I && y && /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-more", "data-testid": "run-code", children: [
        /* @__PURE__ */ e.jsxs("summary", { children: [
          "Run code ",
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Play a run somebody shared" })
        ] }),
        /* @__PURE__ */ e.jsx(
          "input",
          {
            type: "text",
            value: ve,
            onChange: (m) => We(m.target.value),
            placeholder: "TW2|…",
            autoComplete: "off",
            spellCheck: !1,
            "aria-label": "Run code",
            style: { width: "100%", marginTop: 6 }
          }
        ),
        Le && !Le.ok && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line spd-warn", role: "alert", children: Le.why }),
        le && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", role: "status", style: { marginTop: 6 }, children: [
          /* @__PURE__ */ e.jsxs("strong", { children: [
            "Seed ",
            le.seed
          ] }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: Un(le) }),
          Le?.ok && Le.notes.map((m) => /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: m }, m)),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Start run plays exactly this, whatever is chosen above. It fills the journal and the archive but earns no embers or Ascension." })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-footer", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-summary", children: [
        /* @__PURE__ */ e.jsxs("b", { children: [
          /* @__PURE__ */ e.jsx(C, { name: Yn(le?.heroClass ?? (oe.scenario ? cs.heroClass : x)), size: 16 }),
          " ",
          le?.heroClass ? ae[le.heroClass].name : oe.scenario ? ae[cs.heroClass].name : $e && !ce ? `Heroic ${Ke.name}` : Ke.name
        ] }),
        !I && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          " ",
          r
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-actions", children: [
        !I && h && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            title: `Daily Dungeon ${Je}: shared seed for everyone today. ${Ue.length > 0 ? `Best: Floor ${Ue[0].depth} in ${Ue[0].turns} turns` : "No attempts yet today."}`,
            onClick: () => {
              h(x), f();
            },
            children: "Daily"
          }
        ),
        !I && g && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            title: `Weekly Expedition: one shared seed all week, normal difficulty, no Hearth unlocks; verified board. This week: ${Be.name}. ${Be.line}`,
            onClick: () => {
              g(x), f();
            },
            children: Be.omens.length ? `Weekly ${Be.icon}` : "Weekly"
          }
        ),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "start-run", onClick: Ve, children: I ? `Switch to ${Ke.name}` : "Start run" })
      ] })
    ] })
  ] }) });
}, Oo = ({ engine: s, history: a, achievements: l, onClose: d, onReplaySeed: n, openInscriptions: i = !1, openTab: o }) => {
  const [c, p] = w.useState(o ?? "bestiary"), [u] = w.useState(Qn), [h, g] = w.useState(i), [y, I] = w.useState(""), f = vi(), x = ki(), T = s.getFloor(), F = T.inscription?.read ? T.inscription.entry : void 0, A = Fn.filter((b) => x.includes(b.id)).sort((b, W) => +(W.id === F) - +(b.id === F)), O = (/* @__PURE__ */ new Set([...f.enemies, ...s.state.discoveredEnemies])).size, v = Object.keys(js).length, R = Ni(), G = wi(), $ = Nt(), P = wt($), q = Xn(), K = kt(), Q = x.filter((b) => Ci.some((W) => W.id === b)).length + G.length, B = [.../* @__PURE__ */ new Set([...f.items, ...f.legendaries, ...s.state.identifiedTemplates, ...Si(s.state).items])], M = [
    { id: "bestiary", label: "Codex", count: `${O + A.length}/${v + Fn.length}` },
    { id: "items", label: "Items", count: `${B.filter((b) => Qe[b]).length}/${Object.keys(Qe).length}` },
    { id: "relics", label: "Relics", count: `${f.legendaries.length}/${nn.length}` },
    { id: "lore", label: "World", count: `${Q}`, icon: /* @__PURE__ */ e.jsx(C, { name: "journal", size: 14 }) },
    { id: "fieldcraft", label: "Fieldcraft" },
    { id: "endings", label: "Endings", count: Object.keys(u.endings).length || void 0 },
    { id: "daily", label: "Daily", count: P.length },
    { id: "identified", label: "Identified", count: s.state.identifiedTemplates.length },
    { id: "achievements", label: "Badges", count: `${l.length}/${Ha.filter((b) => !b.hidden || l.includes(b.id)).length}`, icon: /* @__PURE__ */ e.jsx(C, { name: "crown", size: 14 }) },
    { id: "history", label: "Runs", count: a.length },
    { id: "stats", label: "Stats" }
  ];
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: d, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (b) => b.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "journal", size: 20 }),
        " Dungeon Journal"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: d, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-tabs spd-journal-tabs", role: "group", "aria-label": "Journal section", children: M.map(({ id: b, label: W, count: be, icon: U }) => /* @__PURE__ */ e.jsxs("button", { className: `tw-tab ${c === b ? "active" : ""}`, "aria-pressed": c === b, onClick: () => p(b), children: [
      U && /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: U }),
      W,
      be !== void 0 && /* @__PURE__ */ e.jsx("span", { className: "tw-tab-n", children: be })
    ] }, b)) }),
    c === "bestiary" && /* @__PURE__ */ e.jsxs("div", { className: "spd-codex-sections", role: "group", "aria-label": "Codex section", children: [
      /* @__PURE__ */ e.jsxs("button", { "aria-pressed": !h, onClick: () => g(!1), children: [
        "Creatures ",
        O,
        "/",
        v
      ] }),
      /* @__PURE__ */ e.jsxs("button", { "aria-pressed": h, onClick: () => g(!0), children: [
        "Inscriptions ",
        A.length,
        "/",
        Fn.length
      ] })
    ] }),
    c === "bestiary" && h && /* @__PURE__ */ e.jsxs("div", { className: "spd-world-list", "data-testid": "codex-inscriptions", children: [
      !A.length && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Look for a relief or plaque on a dungeon wall. Stand before it and read it to keep a copy here." }),
      A.map((b) => /* @__PURE__ */ e.jsx(Ar, { entry: b, floor: T }, b.id))
    ] }),
    c === "bestiary" && !h && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "The Codex remembers every creature you have met, in every run." }),
      /* @__PURE__ */ e.jsx(
        "input",
        {
          type: "search",
          "aria-label": "Search bestiary by creature, move, weakness, or resistance",
          placeholder: "Search bestiary (name, move, weakness, resistance)...",
          value: y,
          onChange: (b) => I(b.target.value)
        }
      ),
      O < v && !y && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "There are more down there. Meet one and it is written in here." }),
      zt(y, { discovered: f.enemies, thisRun: s.state.discoveredEnemies, knowledge: (b, W) => It(b, W, u, s.state.chronicle) }).filter((b) => b.discovered).map((b) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
        /* @__PURE__ */ e.jsx("strong", { children: b.name }),
        b.metThisRun ? /* @__PURE__ */ e.jsx("small", { className: "tw-met", children: " met this run" }) : null,
        " ",
        b.known >= 2 && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          "HP ",
          b.hp,
          " · Dmg ",
          b.minDmg,
          "–",
          b.maxDmg,
          " · DR ",
          b.dr,
          " · XP ",
          b.exp
        ] }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: b.description }),
        (b.known === 1 || b.known === 2) && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: b.known === 1 ? "Beat one to learn its measure." : "Fight more of them, or walk out of one of its marked attacks, to learn its ways." }),
        b.known >= 3 && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("strong", { children: "Weak:" }),
          " ",
          b.weaknesses.join(", "),
          " · ",
          /* @__PURE__ */ e.jsx("strong", { children: "Resists:" }),
          " ",
          b.resistances.join(", ")
        ] }),
        b.known >= 2 && b.temper && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsxs("strong", { children: [
            b.temper.icon,
            " ",
            b.temper.label,
            ":"
          ] }),
          " ",
          b.temper.reads,
          " ",
          /* @__PURE__ */ e.jsx("em", { children: b.temper.beat })
        ] }),
        b.known >= 3 && b.move?.counter ? /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("strong", { children: "Move:" }),
          " ",
          b.move.icon,
          " ",
          b.move.name,
          ". ",
          b.move.text,
          " ",
          /* @__PURE__ */ e.jsx("em", { children: b.move.counter })
        ] }) : null
      ] }, b.kind))
    ] }),
    c === "items" && /* @__PURE__ */ e.jsx(go, { found: B }),
    c === "relics" && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, "data-testid": "codex-relics", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Every legendary you have carried, every hidden chamber you have read in a wall, and how the guardians have fared against you." }),
      /* @__PURE__ */ e.jsx("strong", { children: "Legendary artifacts" }),
      f.legendaries.length < nn.length && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        nn.length - f.legendaries.length,
        " still undiscovered. Carry one once to record it here."
      ] }),
      nn.filter((b) => f.legendaries.includes(b.id)).map((b) => {
        const W = "boss" in b.source ? `Trophy of ${js[b.source.boss]?.name ?? b.source.boss}` : `Hidden reliquary, ${Es[b.source.chamber]?.name ?? b.source.chamber}`;
        return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, borderColor: b.color }, children: [
          /* @__PURE__ */ e.jsx("strong", { children: b.name }),
          " ",
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: W }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
            b.power,
            " ",
            /* @__PURE__ */ e.jsxs("em", { children: [
              "Cost: ",
              b.cost
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: /* @__PURE__ */ e.jsx("i", { children: b.lore }) })
        ] }, b.id);
      }),
      /* @__PURE__ */ e.jsx(Gr, { found: [...f.items, ...s.state.identifiedTemplates], heroClass: s.state.hero.heroClass }),
      /* @__PURE__ */ e.jsx("strong", { children: "Hidden chambers" }),
      f.chambers.length < Object.keys(an).length && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Look for a wall that breathes: water, moss or ash where none should be." }),
      Object.keys(an).filter((b) => f.chambers.includes(b)).map((b) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
        /* @__PURE__ */ e.jsx("strong", { children: an[b].name }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: an[b].enter })
      ] }, b)),
      /* @__PURE__ */ e.jsx("strong", { children: "Guardian records" }),
      !Wa.some((b) => f.bosses[b] || f.enemies.includes(b)) && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "No guardian met yet." }),
      Wa.filter((b) => f.bosses[b] || f.enemies.includes(b)).map((b) => {
        const W = f.bosses[b];
        return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
          /* @__PURE__ */ e.jsx("strong", { children: js[b]?.name ?? b }),
          " ",
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: W ? `Felled ${W.slain}× · ended ${W.fell} run${W.fell === 1 ? "" : "s"}` : "Met, never felled" })
        ] }, b);
      })
    ] }),
    c === "stats" && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, "data-testid": "expedition-journal-summary", children: [
        /* @__PURE__ */ e.jsx("strong", { children: "Expedition Journal" }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: K.completedExpedition && K.discoveredMaxDepth != null ? `Expedition completed — charted depth: Floor ${K.discoveredMaxDepth}.` : `Deepest reached: Floor ${K.deepestReached}. The dungeon's true bottom remains uncharted.` })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-grid", children: [
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Runs" }),
          /* @__PURE__ */ e.jsx("strong", { children: R.runs })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Wins" }),
          /* @__PURE__ */ e.jsx("strong", { children: R.wins })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Win rate" }),
          /* @__PURE__ */ e.jsxs("strong", { children: [
            R.runs ? Math.round(R.wins / R.runs * 100) : 0,
            "%"
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Monsters slain" }),
          /* @__PURE__ */ e.jsx("strong", { children: R.kills.toLocaleString() })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Turns played" }),
          /* @__PURE__ */ e.jsx("strong", { children: R.turns.toLocaleString() })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Codex" }),
          /* @__PURE__ */ e.jsxs("strong", { children: [
            f.enemies.length,
            " foes · ",
            f.items.length,
            " items"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", children: [
        /* @__PURE__ */ e.jsx("h3", { children: "Best floor by class" }),
        /* @__PURE__ */ e.jsxs("table", { className: "spd-floor-table", children: [
          /* @__PURE__ */ e.jsx("thead", { children: /* @__PURE__ */ e.jsxs("tr", { children: [
            /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Class" }),
            /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Best floor" }),
            /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Wins" })
          ] }) }),
          /* @__PURE__ */ e.jsx("tbody", { children: Object.keys(ae).map((b) => /* @__PURE__ */ e.jsxs("tr", { children: [
            /* @__PURE__ */ e.jsxs("td", { children: [
              ae[b].icon,
              " ",
              ae[b].name
            ] }),
            /* @__PURE__ */ e.jsx("td", { children: R.bestDepthByClass[b] ?? "—" }),
            /* @__PURE__ */ e.jsx("td", { children: R.winsByClass[b] ?? 0 })
          ] }, b)) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", children: [
        /* @__PURE__ */ e.jsx("h3", { children: "Deaths by cause" }),
        Object.keys(R.deathsByCause).length === 0 ? /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "No deaths recorded yet. Long may it last." }) : /* @__PURE__ */ e.jsx("ul", { className: "spd-dmg-list", children: Object.entries(R.deathsByCause).sort((b, W) => W[1] - b[1]).slice(0, 10).map(([b, W]) => {
          const be = Math.max(...Object.values(R.deathsByCause));
          return /* @__PURE__ */ e.jsxs("li", { children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-name", children: b }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-bar", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("span", { style: { width: `${Math.round(W / be * 100)}%` } }) }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-val", children: W })
          ] }, b);
        }) })
      ] })
    ] }),
    c === "lore" && /* @__PURE__ */ e.jsx(Br, { collectedLore: G, visitedRegions: s.state.visitedRegions }),
    c === "daily" && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Daily Dungeon Scoreboard for ",
        /* @__PURE__ */ e.jsx("b", { children: $ }),
        " (ranked by deepest floor, then fewest turns):"
      ] }),
      P.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "No Daily Dungeon runs completed today. Launch a Daily Run from Switch Class!" }) : P.map((b, W) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsxs("b", { children: [
            "#",
            W + 1
          ] }),
          " · ",
          b.outcome === "victory" ? "Won" : "Fell",
          " ",
          b.heroClass,
          " · ",
          /* @__PURE__ */ e.jsxs("b", { children: [
            "Floor ",
            b.depth
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          b.turns,
          " turns · ",
          b.score,
          " pts"
        ] })
      ] }, `${b.dateKey}-${W}`))
    ] }),
    c === "identified" && /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", children: s.state.identifiedTemplates.map((b) => /* @__PURE__ */ e.jsxs("div", { className: "spd-item-tile", children: [
      /* @__PURE__ */ e.jsx("strong", { children: Qe[b]?.name ?? b }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: Qe[b]?.description })
    ] }, b)) }),
    c === "achievements" && /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", children: Ha.filter((b) => !b.hidden || l.includes(b.id)).map((b) => {
      const W = l.includes(b.id), be = !!b.spoiler && !W && !q;
      return /* @__PURE__ */ e.jsxs(
        "div",
        {
          className: "spd-item-tile",
          style: { opacity: W ? 1 : 0.45, borderColor: W ? "var(--gold-hi)" : void 0 },
          children: [
            /* @__PURE__ */ e.jsx("strong", { children: be ? "Undiscovered deed" : `${b.icon} ${b.name}` }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: be ? "Continue descending to uncover this deed." : b.desc })
          ]
        },
        b.id
      );
    }) }),
    c === "endings" && /* @__PURE__ */ e.jsx(uo, { profile: u }),
    c === "fieldcraft" && /* @__PURE__ */ e.jsx(xo, { profile: u, now: s.state.chronicle }),
    c === "history" && /* @__PURE__ */ e.jsx(so, { engine: s, history: a, onReplaySeed: n })
  ] }) });
}, Lo = ({ bindings: s, onClose: a }) => {
  const l = $i(s);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: a, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (d) => d.stopPropagation(), style: { maxWidth: 460 }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsx("h3", { children: "⌨️ Keyboard & Camera Shortcuts" }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: a, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: l.map(([d, n]) => /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, fontSize: "var(--spd-fs-lg)", padding: "4px 6px", background: "rgba(28, 25, 23, 0.7)", borderRadius: 5 }, children: [
      /* @__PURE__ */ e.jsx("kbd", { style: { background: "#292524", border: "1px solid #57534e", borderRadius: 4, padding: "2px 6px", fontSize: "var(--spd-fs-sm)", color: "#fef08a", fontWeight: 700, whiteSpace: "nowrap" }, children: d }),
      /* @__PURE__ */ e.jsx("span", { style: { color: "var(--bone)", textAlign: "right" }, children: n })
    ] }, d)) })
  ] }) });
}, Mo = ({
  engine: s,
  onOpenTestMap: a,
  onConclude: l,
  coopState: d,
  coopDiag: n,
  showCoopDiagOverlay: i,
  onToggleCoopDiagOverlay: o,
  onRequestCoopSync: c,
  onClose: p,
  onRefresh: u
}) => {
  const [h, g] = w.useState("potion_healing"), [y, I] = w.useState("rat");
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: p, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (f) => f.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "debug", size: 20 }),
        " Developer Debug"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: p, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", style: { marginBottom: 10 }, children: [
      "Seed: ",
      /* @__PURE__ */ e.jsx("b", { children: s.state.config.seed }),
      " · Floor ",
      s.getFloor().depth,
      " · Turn ",
      s.state.turn,
      " · Time ",
      s.state.time.toFixed(2)
    ] }),
    l && /* @__PURE__ */ e.jsx(to, { engine: s, onConclude: l, onRefresh: u }),
    d && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, marginBottom: 10, fontSize: "var(--spd-fs-md)" }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 6 }, children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          "Multiplayer Diagnostics (Room ",
          d.roomCode,
          ")"
        ] }),
        /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", gap: 6 }, children: [
          o && /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${i ? "spd-btn-accent" : ""}`, onClick: o, children: i ? "Hide Live Overlay" : "Show Live Overlay" }),
          c && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: c, children: "↻ Force Sync" })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Mode: ",
        /* @__PURE__ */ e.jsx("b", { children: d.turnMode }),
        " · Turn: ",
        /* @__PURE__ */ e.jsx("b", { children: d.turnId }),
        " · Rev: ",
        /* @__PURE__ */ e.jsx("b", { children: d.stateRevision ?? 0 }),
        " · Status: ",
        /* @__PURE__ */ e.jsx("b", { children: d.status }),
        " · Eligible: ",
        /* @__PURE__ */ e.jsx("b", { children: (d.eligibleHeroIds ?? []).join(", ") || "none" })
      ] }),
      n && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", style: { marginTop: 3 }, children: [
        "Socket: ",
        /* @__PURE__ */ e.jsx("b", { children: n.connected ? "connected" : "disconnected" }),
        " · Packets: ",
        /* @__PURE__ */ e.jsx("b", { children: n.packetsReceived }),
        " · Last Cmd: ",
        /* @__PURE__ */ e.jsx("b", { children: n.lastCommandLabel || "—" }),
        n.lastCommandOk === !1 && n.lastCommandError ? /* @__PURE__ */ e.jsxs("span", { style: { color: "var(--blood-hi)" }, children: [
          " (",
          n.lastCommandError,
          ")"
        ] }) : null
      ] }),
      /* @__PURE__ */ e.jsx("div", { style: { marginTop: 6, display: "flex", flexDirection: "column", gap: 3 }, children: d.heroOrder.map((f) => {
        const x = d.heroes[f];
        if (!x) return null;
        const T = d.intents[f], F = x.botState;
        return /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-sm)", color: "#e2e8f0" }, children: [
          /* @__PURE__ */ e.jsx("b", { children: x.playerName }),
          " (",
          x.heroClass,
          x.isBot ? ", bot" : "",
          ") @(",
          x.x,
          ",",
          x.y,
          ") HP ",
          x.hp,
          "/",
          x.maxHp,
          " · ",
          x.dead ? "DEAD" : x.downed ? `DOWNED(${x.bleedoutTurns})` : x.connected ? "online" : "offline",
          x.readyForStairs ? " · STAIRS" : "",
          T ? ` · intent=${T.label}${T.confirmed ? "✓" : "?"}` : "",
          F ? ` · AI[${F.mode}] ${F.objective?.label ?? "idle"}${F.destination ? ` ->(${F.destination.x},${F.destination.y})` : ""} stuck=${F.stuckCount} (${F.lastDecisionReason})` : ""
        ] }, f);
      }) }),
      (d.diagnostics?.length ?? 0) > 0 && /* @__PURE__ */ e.jsx("div", { style: { marginTop: 6, maxHeight: 110, overflowY: "auto", fontFamily: "monospace", fontSize: "var(--spd-fs-sm)", background: "rgba(0,0,0,0.35)", padding: 6, borderRadius: 4 }, children: d.diagnostics.slice(-12).reverse().map((f) => /* @__PURE__ */ e.jsxs("div", { style: { color: f.accepted === !1 ? "var(--blood-hi)" : "#cbd5e1" }, children: [
        "[T",
        f.turnId,
        "/r",
        f.revision,
        "] [",
        f.category,
        "] ",
        f.message,
        f.reason ? ` — ${f.reason}` : ""
      ] }, f.seq)) })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginBottom: 10 }, children: [
      [
        [1, "F1 Cisterns"],
        [2, "F2 Lamplighter"],
        [5, "F5 Boss"],
        [6, "F6 Gaol"],
        [10, "F10 Boss"],
        [11, "F11 Warren"],
        [15, "F15 Boss"],
        [16, "F16 Underhold"],
        [20, "F20 Boss"],
        [21, "F21 Sanctum"],
        [25, "F25 Boss"]
      ].map(([f, x]) => /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          onClick: () => {
            s.debugJumpFloor(f), u();
          },
          children: x
        },
        f
      )),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          onClick: () => {
            s.debugVisitQuestNpc(), u();
          },
          children: "Visit quest NPC"
        }
      ),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          onClick: () => {
            s.debugNextRoom(), u();
          },
          children: "Next room"
        }
      ),
      /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          onClick: () => {
            s.debugRevealFloor(), u();
          },
          children: [
            /* @__PURE__ */ e.jsx(C, { name: "eye", size: 14 }),
            " Reveal Map"
          ]
        }
      ),
      /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          onClick: () => {
            s.debugFullHeal(), u();
          },
          children: [
            /* @__PURE__ */ e.jsx(C, { name: "heart", size: 14 }),
            " Full Heal"
          ]
        }
      ),
      a && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", onClick: a, children: [
        /* @__PURE__ */ e.jsx(C, { name: "potion", size: 14 }),
        " Test Map"
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginBottom: 10 }, children: [
      /* @__PURE__ */ e.jsx("select", { value: h, onChange: (f) => g(f.target.value), className: "spd-btn", children: Object.values(Qe).map((f) => /* @__PURE__ */ e.jsx("option", { value: f.templateId, children: f.name }, f.templateId)) }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          onClick: () => {
            s.debugSpawnItem(h, 1), u();
          },
          children: "+ Spawn Item (+1)"
        }
      )
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: [
      /* @__PURE__ */ e.jsx("select", { value: y, onChange: (f) => I(f.target.value), className: "spd-btn", children: Object.keys(js).map((f) => /* @__PURE__ */ e.jsx("option", { value: f, children: js[f].name }, f)) }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          onClick: () => {
            s.debugSpawnEnemy(y), u();
          },
          children: "+ Spawn Enemy"
        }
      )
    ] })
  ] }) });
}, zo = ({ engine: s, onChoose: a, onDismiss: l }) => {
  const d = s.state.hero, n = d.pendingLevelUpChoices ?? [];
  return w.useEffect(() => {
    const i = (o) => {
      o.key === "1" && n[0] ? a(n[0].talentId) : o.key === "2" && n[1] ? a(n[1].talentId) : o.key === "3" && n[2] ? a(n[2].talentId) : o.key === "Escape" && l();
    };
    return window.addEventListener("keydown", i), () => window.removeEventListener("keydown", i);
  }, [n, a, l]), n.length === 0 ? null : /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-levelup-modal", role: "dialog", "aria-label": `Level ${d.level}: choose one`, onClick: (i) => i.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        "Level ",
        d.level
      ] }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: l, children: "Later" })
    ] }),
    /* @__PURE__ */ e.jsxs("p", { className: "tw-gains", children: [
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "heart", size: 16 }),
        " +5 max health"
      ] }),
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "target", size: 16 }),
        " +1 accuracy"
      ] }),
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "move", size: 16 }),
        " +1 evasion"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: n[0]?.talentId.startsWith("ks_") ? "Choose a keystone. The other closes for this run." : "Choose a talent." }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-levelup-grid", children: n.map((i, o) => /* @__PURE__ */ e.jsxs(
      "button",
      {
        className: "spd-levelup-card",
        onClick: () => a(i.talentId),
        children: [
          /* @__PURE__ */ e.jsxs("div", { className: "spd-levelup-card-head", children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-keycap", children: o + 1 }),
            /* @__PURE__ */ e.jsx("strong", { children: i.name }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-levelup-rank", children: Ct(i.talentId) > 1 ? `Rank ${i.currentRank} → ${i.nextRank}` : "New" })
          ] }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-levelup-stat", children: i.statPreview }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: i.description })
        ]
      },
      i.talentId
    )) })
  ] }) });
};
function Ho({ offer: s, onPick: a }) {
  const l = s.kind === "antechamber", d = s.kind === "torch", n = l ? "Before the guardian" : d ? "You know this flame well" : `Ready yourself for ${Es[s.region].name}`;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-boon-draft", role: "dialog", "aria-label": n, "data-testid": "prep-modal", children: [
    /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsxs("h3", { children: [
      /* @__PURE__ */ e.jsx(C, { name: l ? "shield" : "torch", size: 18 }),
      " ",
      n
    ] }) }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", style: { margin: "0 0 8px" }, children: l ? "The way ahead is quiet for a moment. Choose one." : d ? "Floors behind you, and it never went out. Improve your torch for the rest of the run." : "The road changes here. Choose one." }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))" }, children: zi(s).map((i, o) => /* @__PURE__ */ e.jsxs("button", { autoFocus: o === 0, className: "spd-item-tile spd-boon-tile", "data-prep": i.id, onClick: () => a(i.id), children: [
      /* @__PURE__ */ e.jsx("span", { style: { fontSize: 28 }, "aria-hidden": "true", children: i.icon }),
      /* @__PURE__ */ e.jsx("strong", { children: i.label }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: i.summary })
    ] }, i.id)) }),
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", justifyContent: "flex-end", marginTop: 8 }, children: /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => a(""), children: l ? "Take none" : "Take neither" }) })
  ] }) });
}
function Wo(s) {
  const { offer: a, held: l, slots: d, onPick: n, onLater: i } = s, o = l.length >= d, [c, p] = w.useState(), u = (h) => Hs.get(h)?.name ?? h;
  return /* @__PURE__ */ e.jsx(
    Lt,
    {
      title: "Choose a relic",
      icon: "spark",
      testId: "relic-draft",
      intro: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        "You carry a relic for the rest of the run. Each one helps and costs.",
        o ? " Your relic slots are full, so a new one means giving one up." : ""
      ] }),
      options: a.flatMap((h) => {
        const g = Hs.get(h);
        return g ? [{ id: h, name: g.name, icon: g.icon, lines: [/* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-up", children: "▲" }),
          " ",
          g.up
        ] }), /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-down", children: "▼" }),
          " ",
          g.down
        ] })] }] : [];
      }),
      none: "Take none",
      verb: (h) => o && c ? `Take ${h}, give up ${u(c)}` : `Take ${h}`,
      also: o ? {
        answered: !!c,
        needs: "Choose what to give up",
        ask: /* @__PURE__ */ e.jsxs("div", { className: "tw-lasting-give", role: "radiogroup", "aria-label": "Relic to give up", children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Give up:" }),
          l.map((h) => /* @__PURE__ */ e.jsxs("button", { type: "button", role: "radio", "aria-checked": c === h, className: `spd-btn ${c === h ? "spd-btn-accent" : ""}`, onClick: () => p(h), children: [
            Hs.get(h)?.icon,
            " ",
            u(h)
          ] }, h))
        ] })
      } : void 0,
      onChoose: (h) => n(h, h && o ? c : void 0),
      onLater: i
    }
  );
}
function qo({
  onClose: s,
  discoveredEnemies: a = [],
  chronicle: l
}) {
  const [d] = w.useState(Qn), [n, i] = w.useState(""), [o, c] = w.useState("all"), { rules: p, monsters: u } = Vr(n, a, (y, I) => It(y, I, d, l)), h = o === "all" || o === "rules", g = (o === "all" || o === "bestiary") && a.length > 0;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: s, children: /* @__PURE__ */ e.jsxs("section", { className: "spd-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-rules-title", onClick: (y) => y.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsx("h3", { id: "spd-rules-title", children: "Mechanics Codex & Bestiary" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: s, children: "Back to pause menu" })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginBottom: 6 }, role: "group", "aria-label": "Codex filter", children: [
      /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${o === "all" ? "spd-btn-accent" : ""}`, "aria-pressed": o === "all", onClick: () => c("all"), children: "All" }),
      /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${o === "rules" ? "spd-btn-accent" : ""}`, "aria-pressed": o === "rules", onClick: () => c("rules"), children: [
        "Rules (",
        p.length,
        ")"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${o === "bestiary" ? "spd-btn-accent" : ""}`, "aria-pressed": o === "bestiary", onClick: () => c("bestiary"), children: [
        "Bestiary (",
        u.length,
        ")"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("label", { htmlFor: "spd-rules-search", children: "Search rules or creatures met" }),
    /* @__PURE__ */ e.jsx("input", { id: "spd-rules-search", type: "search", value: n, onChange: (y) => i(y.target.value), autoFocus: !0 }),
    /* @__PURE__ */ e.jsxs("div", { "aria-live": "polite", children: [
      h && p.map((y) => /* @__PURE__ */ e.jsxs("article", { className: "spd-inspect-box", children: [
        /* @__PURE__ */ e.jsx("strong", { children: y.title }),
        " ",
        /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: y.category }),
        /* @__PURE__ */ e.jsx("p", { children: y.body })
      ] }, y.id)),
      g && u.map((y) => /* @__PURE__ */ e.jsxs("article", { className: "spd-inspect-box", children: [
        /* @__PURE__ */ e.jsx("strong", { children: y.name }),
        " ",
        y.known >= 2 && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          "HP ",
          y.hp,
          " · Dmg ",
          y.minDmg,
          "–",
          y.maxDmg,
          " · DR ",
          y.dr
        ] }),
        /* @__PURE__ */ e.jsx("p", { children: y.description }),
        y.known < 3 && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: y.known === 1 ? "Beat one to learn its measure." : "Fight more of them to learn their ways." }),
        y.known >= 3 && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          "Weak: ",
          y.weaknesses.join(", "),
          " · Resists: ",
          y.resistances.join(", ")
        ] }),
        y.known >= 3 && y.move && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          "Move: ",
          y.move.icon,
          " ",
          y.move.name,
          " — ",
          y.move.text
        ] })
      ] }, y.kind)),
      h && !p.length && (!g || !u.length) && /* @__PURE__ */ e.jsx("p", { children: "No matching entries." })
    ] })
  ] }) });
}
function Wt(s) {
  const a = w.useRef(s);
  a.current = s, w.useEffect(() => {
    const l = performance.now(), d = (n) => {
      n.repeat || n.ctrlKey || n.metaKey || n.altKey || performance.now() - l < 250 || n.code !== "Space" && n.code !== "Enter" && n.code !== "Escape" || (n.preventDefault(), n.stopPropagation(), a.current());
    };
    return window.addEventListener("keydown", d, !0), () => window.removeEventListener("keydown", d, !0);
  }, []);
}
const Go = ({ offer: s, onChoose: a }) => /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end spd-crown", role: "dialog", "aria-label": "The Crown of the Shattered Heart", "data-testid": "crown-choice", children: [
  /* @__PURE__ */ e.jsxs("h2", { children: [
    /* @__PURE__ */ e.jsx(C, { name: "crown", size: 20 }),
    " The Crown of the Shattered Heart"
  ] }),
  /* @__PURE__ */ e.jsx("p", { children: "It is heavier than it looks, and warm on the side that faces down." }),
  s && /* @__PURE__ */ e.jsx("p", { className: "spd-crown-line", children: s.line }),
  /* @__PURE__ */ e.jsxs("div", { className: "spd-crown-choices", children: [
    s?.canReturn && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", "data-testid": "crown-return", onClick: () => a("return"), children: [
      /* @__PURE__ */ e.jsx("strong", { children: "Give it back" }),
      /* @__PURE__ */ e.jsx("span", { children: "Set it in the rock. Whatever you have been down here, it will answer to that." })
    ] }),
    /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${s?.canReturn ? "" : "spd-btn-accent"}`, "data-testid": "crown-leave", onClick: () => a("leave"), children: [
      /* @__PURE__ */ e.jsx("strong", { children: "Take it and go" }),
      /* @__PURE__ */ e.jsx("span", { children: "End the descent here, with the Crown under your arm." })
    ] }),
    /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", "data-testid": "crown-climb", onClick: () => a("climb"), children: [
      /* @__PURE__ */ e.jsx("strong", { children: "Climb" }),
      /* @__PURE__ */ e.jsx("span", { children: "Carry it all the way back up, floor by floor. More score, and nothing on the way has gone home." })
    ] })
  ] })
] }) }), Uo = 2800, Yo = ({ state: s, onDone: a }) => {
  const l = Tt(s), d = w.useRef(!1), n = () => {
    d.current || (d.current = !0, a());
  };
  return Wt(n), w.useEffect(() => {
    const i = window.setTimeout(n, Uo);
    return () => window.clearTimeout(i);
  }, []), /* @__PURE__ */ e.jsxs("button", { type: "button", className: "spd-death-scene", "data-testid": "death-scene", onClick: n, "aria-label": "Skip to the run summary", children: [
    /* @__PURE__ */ e.jsx("span", { className: "spd-death-name", children: s.chronicle?.name ?? ae[s.hero.heroClass].name }),
    /* @__PURE__ */ e.jsx("span", { className: "spd-death-cause", children: l.cause }),
    l.conditions.slice(0, 2).map((i, o) => /* @__PURE__ */ e.jsx("span", { className: "spd-death-cond", style: { animationDelay: `${0.7 + o * 0.35}s` }, children: i }, i)),
    /* @__PURE__ */ e.jsx("span", { className: "spd-death-skip", children: "Tap or press Space" })
  ] });
}, Ko = 2.3, Vo = ({ state: s, still: a, onDone: l }) => {
  const d = Ys(s.ending, s.config.maxDepth), n = d.scene.length, [i, o] = w.useState(a ? n : 0), c = () => i >= n ? l() : o(n);
  return Wt(c), w.useEffect(() => {
    if (i >= n) return;
    const p = window.setTimeout(() => o((u) => Math.min(n, u + 1)), Ko * 1e3);
    return () => window.clearTimeout(p);
  }, [i, n]), /* @__PURE__ */ e.jsxs("div", { className: `spd-ending spd-ending-${d.mood}`, style: { "--ending": d.color }, role: "dialog", "aria-label": d.title, "data-testid": "ending-scene", "data-ending": d.id, onClick: c, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-ending-text", "aria-live": "polite", children: [
      d.scene.map((p, u) => u <= i ? /* @__PURE__ */ e.jsx("p", { children: p }, u) : null),
      i >= n && /* @__PURE__ */ e.jsxs("div", { className: "spd-ending-name", children: [
        /* @__PURE__ */ e.jsx("span", { className: "spd-ending-rule", "aria-hidden": "true" }),
        /* @__PURE__ */ e.jsx("h2", { children: d.title }),
        /* @__PURE__ */ e.jsx("em", { children: d.epigraph }),
        /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", autoFocus: !0, onClick: (p) => {
          p.stopPropagation(), l();
        }, "data-testid": "ending-continue", children: "Continue" })
      ] })
    ] }),
    i < n && /* @__PURE__ */ e.jsx("span", { className: "spd-death-skip", children: "Tap or press Space to skip" })
  ] });
};
function ot(s) {
  return s.status === "dead" ? `${s.chronicle?.name ?? "You"} fell on Floor ${Us(s)}` : s.ending ? Ys(s.ending, s.config.maxDepth).title : "Victory";
}
const Qo = ({ state: s, settlement: a }) => {
  const l = s.status === "dead" ? Tt(s) : null, d = s.ending ? Ys(s.ending, s.config.maxDepth) : null, n = a?.record ?? null, i = (a?.badges ?? []).map((p) => Hi.find((u) => u.id === p)).filter((p) => !!p), o = !!(a && (a.newEnding || i.length || a.opened.length || a.bests.length)), c = Wi(s.config);
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    d && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section spd-conclusion", "data-testid": "summary-ending", children: [
      /* @__PURE__ */ e.jsx("p", { children: d.memory }),
      a?.newEnding && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Written in the journal, under Endings." })
    ] }),
    l && (l.conditions.length > 0 || l.lost > 0) && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section spd-conclusion", "data-testid": "summary-death", children: [
      /* @__PURE__ */ e.jsx("h3", { children: "How it stood" }),
      /* @__PURE__ */ e.jsxs("ul", { children: [
        l.conditions.map((p) => /* @__PURE__ */ e.jsx("li", { children: p }, p)),
        l.lost > 0 && /* @__PURE__ */ e.jsxs("li", { children: [
          l.lost,
          " health lost ",
          l.turns <= 1 ? "in one turn" : `over the last ${l.turns} turns`,
          l.worst ? `, ${l.worst.amount} of it at once to ${l.worst.source}` : ""
        ] })
      ] })
    ] }),
    o && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section spd-conclusion", "data-testid": "summary-brought", children: [
      /* @__PURE__ */ e.jsx("h3", { children: "What this run brought" }),
      /* @__PURE__ */ e.jsxs("ul", { className: "spd-brought", children: [
        a.newEnding && /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: d?.icon }),
          " An ending you had not seen: ",
          /* @__PURE__ */ e.jsx("strong", { children: d?.title })
        ] }),
        a.opened.map((p) => /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: p.icon }),
          " ",
          p.kind,
          ": ",
          /* @__PURE__ */ e.jsx("strong", { children: p.name })
        ] }, `${p.kind}${p.name}`)),
        i.map((p) => /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: p.icon }),
          " ",
          /* @__PURE__ */ e.jsx("strong", { children: p.name }),
          ". ",
          p.desc
        ] }, p.id)),
        a.bests.length > 0 && /* @__PURE__ */ e.jsxs("li", { children: [
          "Your best yet: ",
          a.bests.join(", ").toLowerCase()
        ] })
      ] })
    ] }),
    n && /* @__PURE__ */ e.jsx(Jo, { record: n }),
    c === "seeded" && a?.record && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", "data-testid": "summary-seeded", children: "Played on a chosen seed: kept in the archive and the journal, with no embers or Ascension." }),
    a && !a.saved && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line spd-warn", role: "alert", children: "This browser would not store the result of this run. Its storage may be full or blocked." })
  ] });
}, Jo = ({ record: s }) => {
  const a = [
    ["Wore", s.finalGear?.join(", ")],
    ["Aids", on.filter((l) => s.aids?.includes(l.id)).map((l) => l.name).join(", ") || void 0],
    ["Origin", s.origin ? bs.get(s.origin)?.name : void 0],
    ["Omens", s.challenges?.map(ut).join(", ")],
    ["Finds", s.rareFinds?.slice(0, 4).join(", ")]
  ];
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section spd-conclusion", "data-testid": "summary-build", children: [
    /* @__PURE__ */ e.jsx("h3", { children: mt(s) }),
    /* @__PURE__ */ e.jsx("dl", { children: a.filter(([, l]) => l).map(([l, d]) => /* @__PURE__ */ e.jsxs(Ee.Fragment, { children: [
      /* @__PURE__ */ e.jsx("dt", { children: l }),
      /* @__PURE__ */ e.jsx("dd", { children: d })
    ] }, l)) })
  ] });
}, Xo = (s) => s?.focus({ preventScroll: !0 }), Zo = ({ state: s, eng: a, settlement: l, bestItem: d, prefs: n, coopState: i, coopServerUrl: o, aside: c, onEndless: p, onEndlessRush: u, onCoopEndless: h, onAgain: g, onReplay: y, onPractice: I, onNewRun: f, onJournal: x, onOpenRoomResults: T, onToast: F }) => {
  const A = ae[s.hero.heroClass], O = Es[a.getFloor().region], v = !i && mn(s.config) ? un(s.config) : null, R = v && qi(v) ? jn(v) : null, G = i ? null : Gi(s);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-run-summary", "aria-labelledby": "spd-run-outcome", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-body", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-head", children: [
        /* @__PURE__ */ e.jsxs("h2", { id: "spd-run-outcome", className: s.status === "victory" ? "tw-won" : "tw-fell", children: [
          /* @__PURE__ */ e.jsx(C, { name: s.status === "victory" ? "crown" : "skull", size: 22 }),
          " ",
          s.status === "victory" ? s.ending ? ot(s) : s.config.practice !== void 0 ? "Guardian Beaten" : s.config.scenario ? `${cs.title}: Complete` : "Dungeon Conquered!" : ot(s)
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-sub", children: [
          A.name,
          ", level ",
          s.hero.level,
          " · ",
          O.name,
          ", Floor ",
          Us(s)
        ] }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-summary-cause", children: s.status === "victory" ? s.ending ? Ys(s.ending, s.config.maxDepth).epigraph : s.config.practice !== void 0 ? "Practice only: nothing was added to your record." : s.config.scenario ? `You climbed out with ${Math.ceil(s.hero.torchFuel ?? 0)} oil left in the torch.` : s.config.bossRush ? "Five guardians, one after another." : "As far down as anyone has been." : s.causeOfDeath })
      ] }),
      /* @__PURE__ */ e.jsxs("dl", { className: "tw-tally spd-summary-key", children: [
        /* @__PURE__ */ e.jsxs("div", { className: "main", children: [
          /* @__PURE__ */ e.jsx("dt", { children: "Final score" }),
          /* @__PURE__ */ e.jsx("dd", { children: s.score.toLocaleString() })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("dt", { children: "Deepest floor" }),
          /* @__PURE__ */ e.jsxs("dd", { children: [
            s.hero.deepestFloor,
            s.config.endless ? ", endless" : Dt(n) ? ` of ${s.config.maxDepth}` : ""
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("dt", { children: "Turns" }),
          /* @__PURE__ */ e.jsx("dd", { children: s.turn })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("dt", { children: "Foes slain" }),
          /* @__PURE__ */ e.jsx("dd", { children: s.hero.kills })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(Qo, { state: s, settlement: l }),
      i && /* @__PURE__ */ e.jsx(_r, { state: i }),
      /* @__PURE__ */ e.jsxs("details", { className: "spd-summary-section", children: [
        /* @__PURE__ */ e.jsx("summary", { children: "Run statistics" }),
        /* @__PURE__ */ e.jsxs("dl", { className: "tw-tally", children: [
          /* @__PURE__ */ e.jsxs("div", { children: [
            /* @__PURE__ */ e.jsx("dt", { children: "Damage dealt" }),
            /* @__PURE__ */ e.jsx("dd", { children: s.hero.damageDealt })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { children: [
            /* @__PURE__ */ e.jsx("dt", { children: "Damage taken" }),
            /* @__PURE__ */ e.jsx("dd", { children: s.hero.damageTaken })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { children: [
            /* @__PURE__ */ e.jsx("dt", { children: "Gold found" }),
            /* @__PURE__ */ e.jsx("dd", { children: s.goldFound ?? s.hero.gold })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { children: [
            /* @__PURE__ */ e.jsx("dt", { children: "Gold spent" }),
            /* @__PURE__ */ e.jsx("dd", { children: s.chronicle?.goldSpent ?? 0 })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { children: [
            /* @__PURE__ */ e.jsx("dt", { children: "Health drunk" }),
            /* @__PURE__ */ e.jsx("dd", { children: s.runStats?.healingConsumed ?? 0 })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { children: [
            /* @__PURE__ */ e.jsx("dt", { children: "Oil burned" }),
            /* @__PURE__ */ e.jsx("dd", { children: Math.round(s.runStats?.torchOilUsed ?? 0) })
          ] }),
          s.chronicle && /* @__PURE__ */ e.jsxs("div", { children: [
            /* @__PURE__ */ e.jsx("dt", { children: "Lowest sanity" }),
            /* @__PURE__ */ e.jsx("dd", { children: s.chronicle.sanityLow })
          ] }),
          s.chronicle && /* @__PURE__ */ e.jsxs("div", { children: [
            /* @__PURE__ */ e.jsx("dt", { children: "Turns in the dark" }),
            /* @__PURE__ */ e.jsx("dd", { children: s.chronicle.dark })
          ] }),
          s.hero.subclass !== "none" && /* @__PURE__ */ e.jsxs("div", { children: [
            /* @__PURE__ */ e.jsx("dt", { children: "Subclass" }),
            /* @__PURE__ */ e.jsx("dd", { children: A.subclasses.find(($) => $.id === s.hero.subclass)?.name })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "tw-keepsakes", children: [
        d && /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsx(Re, { item: d, displayColor: a.getItemDisplayColor(d), size: 26 }),
          " ",
          /* @__PURE__ */ e.jsxs("span", { children: [
            "Best find",
            /* @__PURE__ */ e.jsx("b", { children: a.getDisplayName(d) })
          ] })
        ] }),
        l?.embers != null && /* @__PURE__ */ e.jsxs("span", { "data-testid": "recap-embers", children: [
          /* @__PURE__ */ e.jsx(C, { name: "torch", size: 24 }),
          " ",
          /* @__PURE__ */ e.jsxs("span", { children: [
            "Embers earned",
            /* @__PURE__ */ e.jsxs("b", { children: [
              "+",
              l.embers
            ] }),
            (() => {
              const $ = Zn(), P = Ui($);
              return P ? /* @__PURE__ */ e.jsx("small", { children: $.embers >= P.cost ? `Ready at the Hearth: ${P.name}` : `${P.cost - $.embers} more for ${P.name}` }) : null;
            })()
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsxs("span", { children: [
            "Seed",
            /* @__PURE__ */ e.jsx("b", { children: s.config.seed })
          ] }),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-sm", onClick: () => void fn(v ? bn(v) : s.config.seed).then(($) => F({ text: $ ? v ? "Run code copied: it can be pasted into New run" : `Seed ${s.config.seed} copied` : "Could not copy the seed", tone: "warn" })), children: "Copy" })
        ] })
      ] }),
      (() => {
        const $ = Pr(s);
        return !$.highlights.length && !$.epilogue && !$.awards.length ? null : /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", "data-testid": "expedition-highlights", style: { marginTop: 10 }, children: [
          $.epilogue && /* @__PURE__ */ e.jsx("p", { className: "spd-summary-cause", style: { fontStyle: "italic" }, children: $.epilogue }),
          $.awards.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-run-awards", "data-testid": "run-awards", style: { display: "flex", flexWrap: "wrap", gap: 6, margin: "6px 0" }, children: $.awards.map((P) => /* @__PURE__ */ e.jsxs("span", { className: "spd-run-award", title: P.detail, children: [
            /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: P.icon }),
            " ",
            /* @__PURE__ */ e.jsx("strong", { children: P.name }),
            " · ",
            P.detail
          ] }, P.name)) }),
          $.highlights.length > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx("h3", { children: "Expedition highlights" }),
            /* @__PURE__ */ e.jsx("ul", { className: "spd-highlight-list", style: { listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 4 }, children: $.highlights.map((P, q) => /* @__PURE__ */ e.jsxs("li", { children: [
              /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: P.icon }),
              " ",
              P.text
            ] }, q)) })
          ] })
        ] });
      })(),
      (() => {
        const $ = Yi(s), P = Ki(s), q = s.runStats?.tacticalHits, K = s.runStats?.telegraphsEvaded ?? 0, Q = s.runStats?.recentHarm ?? [];
        return !$.length && P.length < 2 && !q && !K && !(s.status === "dead" && Q.length) ? null : /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-extra", children: [
          s.status === "dead" && Q.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", "data-testid": "death-recap-timeline", children: [
            /* @__PURE__ */ e.jsx("h3", { children: "Final moments" }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { lineHeight: 1.5 }, children: Q.map((B, M) => /* @__PURE__ */ e.jsxs("span", { children: [
              M > 0 ? " → " : "",
              "Turn ",
              B.turn,
              ": ",
              /* @__PURE__ */ e.jsx("strong", { children: B.source }),
              " (-",
              B.amount,
              ", ",
              B.hpAfter,
              " HP)"
            ] }, `${B.turn}-${M}`)) })
          ] }),
          K > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", children: [
            /* @__PURE__ */ e.jsx("h3", { children: "Attacks avoided" }),
            /* @__PURE__ */ e.jsxs("p", { children: [
              K,
              " marked ",
              K === 1 ? "attack" : "attacks",
              " escaped"
            ] })
          ] }),
          q && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", children: [
            /* @__PURE__ */ e.jsx("h3", { children: "Tactical hits" }),
            /* @__PURE__ */ e.jsxs("p", { children: [
              q.flanks,
              " flanks · ",
              q.openings,
              " openings · ",
              q.counters,
              " recovery counters"
            ] })
          ] }),
          $.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", children: [
            /* @__PURE__ */ e.jsxs("h3", { children: [
              "Damage taken · ",
              s.hero.damageTaken
            ] }),
            /* @__PURE__ */ e.jsx("ul", { className: "spd-dmg-list", children: $.map((B) => /* @__PURE__ */ e.jsxs("li", { children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-name", children: B.source }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-bar", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("span", { style: { width: `${Math.max(3, Math.round(B.share * 100))}%` } }) }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-dmg-val", children: [
                B.amount,
                " · ",
                Math.round(B.share * 100),
                "%"
              ] })
            ] }, B.source)) })
          ] }),
          P.length > 0 && /* @__PURE__ */ e.jsxs("details", { className: "spd-summary-section", open: P.length <= 6, children: [
            /* @__PURE__ */ e.jsxs("summary", { children: [
              "Floor by floor · ",
              P.length,
              " ",
              P.length === 1 ? "visit" : "visits"
            ] }),
            /* @__PURE__ */ e.jsxs("table", { className: "spd-floor-table", children: [
              /* @__PURE__ */ e.jsx("thead", { children: /* @__PURE__ */ e.jsxs("tr", { children: [
                /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Floor" }),
                /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Turns" }),
                /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Kills" }),
                /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Hurt" }),
                /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Gold" })
              ] }) }),
              /* @__PURE__ */ e.jsx("tbody", { children: P.map((B, M) => /* @__PURE__ */ e.jsxs("tr", { className: B.last ? "spd-floor-last" : void 0, children: [
                /* @__PURE__ */ e.jsxs("td", { children: [
                  B.depth,
                  B.levels > 0 ? /* @__PURE__ */ e.jsxs("span", { className: "spd-floor-lv", title: "Levels gained", children: [
                    "▲",
                    B.levels
                  ] }) : null
                ] }),
                /* @__PURE__ */ e.jsx("td", { children: B.turns }),
                /* @__PURE__ */ e.jsx("td", { children: B.kills }),
                /* @__PURE__ */ e.jsx("td", { children: B.damageTaken }),
                /* @__PURE__ */ e.jsx("td", { children: B.gold > 0 ? `+${B.gold}` : "—" })
              ] }, M)) })
            ] })
          ] })
        ] });
      })(),
      !i && Et(s.config.seed) && /* @__PURE__ */ e.jsx(Vi, { engine: a, serverUrl: o }),
      s.config.endless && (() => {
        const $ = Qi().slice(0, 5);
        return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 10 }, children: [
          /* @__PURE__ */ e.jsxs("strong", { style: { fontSize: "var(--spd-fs-lg)" }, children: [
            "Endless Depths: best on seed ",
            s.config.seed
          ] }),
          /* @__PURE__ */ e.jsx("ol", { className: "spd-endless-board", children: Ji(s.config.seed).map((P, q) => /* @__PURE__ */ e.jsxs("li", { children: [
            "Floor ",
            P.depth,
            " · ",
            P.score.toLocaleString(),
            " pts · ",
            ae[P.heroClass]?.name ?? P.heroClass,
            " · ",
            P.date
          ] }, q)) }),
          $.length > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx("strong", { style: { display: "block", marginTop: 8 }, children: "Abyssal Hall of Fame (Global)" }),
            /* @__PURE__ */ e.jsx("ol", { className: "spd-endless-board", "data-testid": "endless-hall-of-fame", children: $.map((P, q) => /* @__PURE__ */ e.jsxs("li", { children: [
              "Floor ",
              P.depth,
              " · ",
              P.score.toLocaleString(),
              " pts · ",
              ae[P.heroClass]?.name ?? P.heroClass,
              " (",
              P.mode,
              ") · ",
              P.date
            ] }, `${P.seed}-${q}`)) })
          ] })
        ] });
      })(),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row spd-summary-links", children: [
        G && I && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", "data-testid": "practise-guardian", title: "A fixed kit, and nothing counts toward your record.", onClick: () => I(G.stage), children: [
          "Practise against ",
          Wn(G)
        ] }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => x(), children: [
          /* @__PURE__ */ e.jsx(C, { name: "journal", size: 16 }),
          " Journal"
        ] }),
        T && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            onClick: () => {
              T();
            },
            children: "Room results"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row spd-summary-actions", children: [
      !i && a.canContinueEndless() && /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          title: "Keep going below the final boss: scaling floors with no end, ranked per seed",
          onClick: p,
          children: "Continue into the Endless Depths"
        }
      ),
      !i && a.canContinueEndlessRush() && u && /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          title: "Continue into remixed Stage 6+ Abyssal guardian trials",
          onClick: u,
          children: "Continue into Endless Boss Rush"
        }
      ),
      i && Xi(i) && h && /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          title: "Carry the party below Floor 25 or Stage 5 into Endless trials",
          onClick: h,
          children: "Continue Party into Endless"
        }
      ),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", ref: Xo, "data-testid": "play-again", onClick: g, children: [
        /* @__PURE__ */ e.jsx(C, { name: "sword", size: 16 }),
        " Play Again (",
        A.name,
        ")"
      ] }),
      c && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", "data-testid": "end-aside", onClick: c.onBack, children: [
        "Back to ",
        c.what
      ] }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          title: R ?? "The same dungeon, omens and origin again. A chosen seed earns no embers or Ascension.",
          onClick: y,
          children: "Replay this seed"
        }
      ),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => f(), children: "New run…" })
    ] })
  ] }) });
}, fs = [
  { id: "longsword", name: "Iron Longsword", minDmg: 6, maxDmg: 10, critBonus: 1.5 },
  { id: "daggers", name: "Twin Daggers", minDmg: 4, maxDmg: 7, critBonus: 2 },
  { id: "warhammer", name: "War Hammer", minDmg: 8, maxDmg: 13, critBonus: 1.4, armorPierce: 3 },
  { id: "spear", name: "Runed Spear", minDmg: 5, maxDmg: 11, critBonus: 1.6, armorPierce: 1 }
], ed = {
  straw: { kind: "straw", name: "Straw Target Dummy", maxHp: 60, dr: 0, statuses: [] },
  armored: { kind: "armored", name: "Ironclad Dummy", maxHp: 90, dr: 4, statuses: [] },
  wet: { kind: "wet", name: "Soaked Dummy", maxHp: 60, dr: 1, statuses: ["wet"] },
  oiled: { kind: "oiled", name: "Oiled Dummy", maxHp: 60, dr: 0, statuses: ["oiled"] }
};
function sa(s) {
  const a = ed[s];
  return {
    ...a,
    hp: a.maxHp,
    statuses: [...a.statuses]
  };
}
function qt(s) {
  const a = s?.weaponId && fs.some((d) => d.id === s.weaponId) ? s.weaponId : fs[0].id, l = sa(s?.dummyKind ?? "straw");
  return {
    heroClass: s?.heroClass ?? "warrior",
    weaponId: a,
    turn: 0,
    totalDamage: 0,
    hits: 0,
    combosTriggered: [],
    dummy: l,
    log: [`Entered Sanctuary Training Courtyard (${l.name}).`]
  };
}
function dt(s, a) {
  const l = a.weaponId && fs.some((n) => n.id === a.weaponId) ? a.weaponId : s.weaponId, d = a.dummyKind ? sa(a.dummyKind) : s.dummy;
  return {
    ...s,
    weaponId: l,
    dummy: d,
    log: [
      ...s.log.slice(-11),
      `Equipped ${fs.find((n) => n.id === l)?.name ?? l}; target: ${d.name}.`
    ]
  };
}
function sd(s) {
  return qt({
    heroClass: s.heroClass,
    weaponId: s.weaponId,
    dummyKind: s.dummy.kind
  });
}
function nd(s, a) {
  const l = fs.find((y) => y.id === s.weaponId) ?? fs[0], d = new Set(s.dummy.statuses);
  let n = 0, i = null, o = s.dummy.dr;
  a === "melee" ? (n = Math.round((l.minDmg + l.maxDmg) / 2), d.has("frozen") && (n = Math.round(n * 1.35), i = "Shatter", d.delete("frozen")), o = Math.max(0, o - (l.armorPierce ?? 0))) : a === "fire" ? (n = 9, o = 0, d.has("oiled") ? (n = Math.round(n * 1.8), i = "Flash Ignition", d.delete("oiled"), d.add("burning")) : d.has("wet") ? (n = Math.max(2, Math.round(n * 0.6)), i = "Steam Extinguish", d.delete("wet")) : d.add("burning")) : a === "frost" ? (n = 8, o = 0, d.has("wet") ? (n = Math.round(n * 1.25), i = "Deep Freeze", d.delete("wet"), d.add("frozen")) : d.has("burning") ? (n = Math.round(n * 1.4), i = "Thermal Shock", d.delete("burning")) : d.add("chilled")) : a === "lightning" ? (n = 8, o = 0, d.has("wet") && (n = Math.round(n * 1.5), i = "Shock Chain"), d.add("shocked")) : a === "poison" && (n = 6, o = 0, d.add("poisoned"));
  const c = Math.max(1, n - o);
  let p = s.dummy.hp - c;
  const u = i ? `Turn ${s.turn + 1}: ${a.toUpperCase()} triggers ${i} for ${c} dmg!` : `Turn ${s.turn + 1}: ${a.toUpperCase()} deals ${c} dmg.`;
  let h = "";
  if (p <= 0) {
    const y = sa(s.dummy.kind);
    p = y.maxHp, d.clear(), y.statuses.forEach((I) => d.add(I)), h = " Dummy shattered and reset.";
  }
  const g = i && !s.combosTriggered.includes(i) ? [...s.combosTriggered, i] : s.combosTriggered;
  return {
    damage: c,
    combo: i,
    state: {
      ...s,
      turn: s.turn + 1,
      totalDamage: s.totalDamage + c,
      hits: s.hits + 1,
      combosTriggered: g,
      dummy: {
        ...s.dummy,
        hp: p,
        statuses: [...d]
      },
      log: [...s.log.slice(-11), `${u}${h}`]
    }
  };
}
const ad = ({ mode: s }) => {
  const a = Object.values(nr[s]), l = Rt.find((d) => d.id === s)?.label ?? "Off";
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "cvd-palette-preview", "aria-label": `Palette preview for ${l}`, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      "Status colours (",
      l,
      ")"
    ] }),
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }, children: a.map((d) => /* @__PURE__ */ e.jsxs("span", { className: "spd-cvd-chip", style: { color: d.color, background: d.bg, borderColor: d.color }, children: [
      /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: d.shape }),
      " ",
      d.label
    ] }, d.label)) })
  ] });
}, td = ({ setup: s }) => {
  const [a, l] = w.useState(null), d = jn(s);
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "seed-share-panel", children: [
    /* @__PURE__ */ e.jsx("strong", { children: "Share this run" }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      "Seed ",
      s.seed,
      " · ",
      Un(s)
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginTop: 6 }, children: /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "copy-run-code", onClick: () => void fn(bn(s)).then((n) => l(n ? "Copied. It can be pasted into New run." : "Could not copy.")), children: "Copy run code" }) }),
    d && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: d }),
    a && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", role: "status", style: { marginTop: 4 }, children: a })
  ] });
}, ld = ({ heroClass: s, onClose: a }) => {
  const [l, d] = w.useState(() => qt({ heroClass: s })), n = Math.max(0, Math.min(100, Math.round(l.dummy.hp / l.dummy.maxHp * 100))), i = (o) => {
    d((c) => nd(c, o).state);
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: a, children: /* @__PURE__ */ e.jsxs("section", { className: "spd-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-sandbox-title", onClick: (o) => o.stopPropagation(), "data-testid": "hearth-sandbox-modal", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsx("h3", { id: "spd-sandbox-title", children: "Sanctuary Training Courtyard" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: a, children: "Close" })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Test weapons, spells, and elemental combos safely before descending." }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 8 }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsx("strong", { children: l.dummy.name }),
        /* @__PURE__ */ e.jsxs("span", { children: [
          l.dummy.hp,
          "/",
          l.dummy.maxHp,
          " HP (DR ",
          l.dummy.dr,
          ")"
        ] })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-sandbox-bar", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("div", { className: "spd-sandbox-bar-fill", style: { width: `${n}%` } }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", style: { marginTop: 4 }, children: [
        "Statuses: ",
        l.dummy.statuses.length ? l.dummy.statuses.join(", ") : "None",
        " · Total Damage: ",
        l.totalDamage,
        " (",
        l.hits,
        " hits)"
      ] }),
      l.combosTriggered.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Combos discovered: ",
        l.combosTriggered.join(", ")
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { marginTop: 8 }, children: "Target Dummy" }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: ["straw", "armored", "wet", "oiled"].map((o) => /* @__PURE__ */ e.jsx(
      "button",
      {
        className: `spd-btn ${l.dummy.kind === o ? "spd-btn-accent" : ""}`,
        "aria-pressed": l.dummy.kind === o,
        onClick: () => d((c) => dt(c, { dummyKind: o })),
        children: o[0].toUpperCase() + o.slice(1)
      },
      o
    )) }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { marginTop: 8 }, children: "Weapon" }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: fs.map((o) => /* @__PURE__ */ e.jsx(
      "button",
      {
        className: `spd-btn ${l.weaponId === o.id ? "spd-btn-accent" : ""}`,
        "aria-pressed": l.weaponId === o.id,
        onClick: () => d((c) => dt(c, { weaponId: o.id })),
        children: o.name
      },
      o.id
    )) }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { marginTop: 8 }, children: "Strike / Cast" }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: [
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: () => i("melee"), children: "Melee" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => i("fire"), children: "Firebolt" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => i("frost"), children: "Frost" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => i("lightning"), children: "Lightning" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => i("poison"), children: "Venom" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => d((o) => sd(o)), children: "↺ Reset" })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-inspect-box", style: { marginTop: 8 }, "aria-live": "polite", children: l.log.slice(-5).map((o, c) => /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: o }, c)) })
  ] }) });
}, id = ({ bundle: s, onClose: a }) => {
  const [l, d] = w.useState(s), [n, i] = w.useState(Math.max(0, s.frames.length - 1)), [o, c] = w.useState(!1), [p, u] = w.useState(0), [h, g] = w.useState(""), [y, I] = w.useState(null), f = l.frames, x = f[n] ?? f[0];
  w.useEffect(() => {
    if (!o) return;
    const A = window.setInterval(() => {
      i((O) => O >= f.length - 1 ? (c(!1), O) : O + 1);
    }, 450);
    return () => window.clearInterval(A);
  }, [o, f.length]);
  const T = 11, F = 5;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: a, children: /* @__PURE__ */ e.jsxs("section", { className: "spd-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-replay-title", onClick: (A) => A.stopPropagation(), "data-testid": "replay-viewer-modal", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsx("h3", { id: "spd-replay-title", children: "Turn-by-Turn Replay Viewer" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: a, children: "Close" })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      "Seed ",
      l.seed,
      " · ",
      l.heroClass,
      " · Outcome: ",
      l.outcome,
      " · Camera: ",
      p,
      "°"
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginTop: 6 }, children: [
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => i((A) => Ya(A, -1, f.length)), children: "◀ Step" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: () => c((A) => !A), children: o ? "⏸ Pause" : "▶ Play" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => i((A) => Ya(A, 1, f.length)), children: "Step ▶" }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => u((A) => (A + 90) % 360), children: [
        "↻ Rotate Camera (",
        p,
        "°)"
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("label", { style: { display: "block", marginTop: 6 }, children: [
      "Turn ",
      x?.turn ?? 0,
      " · Floor ",
      x?.depth ?? 1,
      " · HP ",
      x?.heroHp ?? 0,
      "/",
      x?.heroMaxHp ?? 0,
      " (Frame ",
      n + 1,
      "/",
      f.length,
      ")",
      /* @__PURE__ */ e.jsx(
        "input",
        {
          type: "range",
          min: 0,
          max: Math.max(0, f.length - 1),
          value: n,
          onChange: (A) => i(Number(A.target.value)),
          style: { width: "100%" }
        }
      )
    ] }),
    x && /* @__PURE__ */ e.jsx("div", { className: "spd-replay-grid", role: "img", "aria-label": `Replay frame at turn ${x.turn}, camera ${p} degrees`, children: Array.from({ length: T * T }, (A, O) => {
      const v = O % T - F, R = Math.floor(O / T) - F, G = v === 0 && R === 0, $ = x.enemies.find((P) => {
        const q = Zi(P.x, P.y, x.heroX, x.heroY, p);
        return q.x === v && q.y === R;
      });
      return /* @__PURE__ */ e.jsx(
        "span",
        {
          className: `spd-replay-cell ${G ? "is-hero" : $ ? "is-enemy" : ""}`,
          title: G ? "Hero" : $ ? `${$.name} (${$.hp}/${$.maxHp})` : void 0,
          children: G ? "@" : $ ? $.name[0]?.toUpperCase() ?? "E" : "·"
        },
        O
      );
    }) }),
    x?.event && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", style: { marginTop: 4 }, children: [
      "Event: ",
      x.event
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginTop: 8 }, children: /* @__PURE__ */ e.jsx(
      "button",
      {
        className: "spd-btn",
        onClick: () => void fn(er(l)).then((A) => I(A ? "Replay JSON copied!" : "Copy failed")),
        children: "Export replay"
      }
    ) }),
    /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", gap: 6, marginTop: 6 }, children: [
      /* @__PURE__ */ e.jsx(
        "input",
        {
          type: "text",
          "aria-label": "Import replay JSON",
          placeholder: "Paste exported replay JSON...",
          value: h,
          onChange: (A) => g(A.target.value),
          style: { flex: 1 }
        }
      ),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          onClick: () => {
            const A = sr(h);
            if (!A) {
              I("Invalid replay JSON");
              return;
            }
            d(A), i(0), g(""), I(`Loaded replay (${A.frames.length} frames)`);
          },
          children: "Import"
        }
      )
    ] }),
    y && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", role: "status", style: { marginTop: 4 }, children: y })
  ] }) });
}, Gt = 1, Ut = 12 * 1024 * 1024, xn = [
  "spd_achievements",
  "spd_archive_v1",
  "spd_class_wins",
  "spd_codex",
  "spd_ctx_tips_seen",
  "spd_expedition_journal_v1",
  "spd_hearth_v1",
  "spd_inv_view_v1",
  "spd_journal",
  "spd_lifetime",
  "spd_lore_pages",
  "spd_prefs",
  "spd_profile_v1",
  "spd_seed_bookmarks",
  "spd_tips_seen",
  "spd_unlocked_ascension"
];
function ct(s) {
  if (!s || lr(s) || ir(s) || s.status !== "playing") return !1;
  const a = s.floors;
  return !!(a && typeof a == "object" && Object.keys(a).length > 0 && a[s.currentDepth]);
}
async function rd(s, a) {
  const l = {};
  for (const o of xn) {
    const c = dn.getItem(o);
    c !== null && (l[o] = c);
  }
  const d = await Ka(s), n = await Ka(At(s)), i = {
    app: "torchworn",
    v: Gt,
    build: a,
    made: (/* @__PURE__ */ new Date()).toISOString(),
    keys: l,
    ...ct(d) ? { run: d } : {},
    ...ct(n) ? { aside: n } : {}
  };
  return JSON.stringify(i);
}
const On = "This is not a Torchworn progress file.", rn = "This file is damaged. Nothing was changed.";
function od(s) {
  if (s.length > Ut) return { ok: !1, why: On };
  let a;
  try {
    a = JSON.parse(s);
  } catch {
    return { ok: !1, why: On };
  }
  if (!a || typeof a != "object" || a.app !== "torchworn" || typeof a.v != "number") return { ok: !1, why: On };
  if (a.v > Gt) return { ok: !1, why: "This file is from a newer version of the game. Update first, then try again." };
  if (!a.keys || typeof a.keys != "object" || Array.isArray(a.keys)) return { ok: !1, why: rn };
  const l = new Set(xn);
  for (const [i, o] of Object.entries(a.keys)) {
    if (!l.has(i) || typeof o != "string") return { ok: !1, why: rn };
    try {
      JSON.parse(o);
    } catch {
      return { ok: !1, why: rn };
    }
  }
  let d = 0;
  for (const i of ["aside", "run"]) {
    if (a[i] === void 0) continue;
    if (Number(a[i]?.version ?? 0) > ar) return { ok: !1, why: "The run in this file is from a newer version of the game. Update first, then try again." };
    try {
      const c = tr.fromState(structuredClone(a[i]));
      if (c.state.status !== "playing" || !c.getFloor()?.tiles?.length || !(c.state.hero.hp > 0)) throw new Error("not a run in progress");
      i === "run" && (d = Us(c.state));
    } catch {
      return { ok: !1, why: rn };
    }
  }
  const n = typeof a.made == "string" && !Number.isNaN(Date.parse(a.made)) ? ` from ${new Date(a.made).toLocaleDateString()}` : "";
  return { ok: !0, file: a, what: `Progress${n}${d ? `, with a run on floor ${d}` : ", with no run under way"}${a.aside ? " and one set aside" : ""}` };
}
async function dd(s, a) {
  const l = new Map(xn.map((n) => [n, dn.getItem(n)])), d = (n) => rr(() => {
    for (const i of xn) {
      const o = n(i);
      o == null ? dn.removeItem(i) : dn.setItem(i, o);
    }
  });
  return a.aside && !await Va(At(s), a.aside) || a.run && !await Va(s, a.run) ? !1 : d((n) => a.keys[n]) ? !0 : (d((n) => l.get(n)), !1);
}
function cd({ port: s }) {
  const a = w.useRef(null), [l, d] = w.useState(""), [n, i] = w.useState(null), o = async () => {
    try {
      await s.beforeExport();
      const u = URL.createObjectURL(new Blob([await rd(s.slotKey, ea)], { type: "application/json" })), h = document.createElement("a");
      h.href = u, h.download = `torchworn-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`, h.click(), window.setTimeout(() => URL.revokeObjectURL(u), 1e4), d("Saved to a file. Keep it somewhere other than this device.");
    } catch {
      d("The file could not be made.");
    }
  }, c = async (u) => {
    if (!u) return;
    if (i(null), u.size > Ut) {
      d("This is not a Torchworn progress file.");
      return;
    }
    const h = od(await u.text());
    h.ok ? (d(""), i(h)) : d(h.why);
  }, p = async () => {
    n && (s.beforeImport(), await dd(s.slotKey, n.file) ? s.onImported() : (s.onRefused(), i(null), d("There is not enough room on this device. Nothing was changed.")));
  };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Your run, journal, unlocks and settings live only in this browser. A file moves them to another device. Scores stay behind." }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-set-options", children: [
      /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", "data-testid": "progress-save", onClick: () => void o(), children: "Save to a file" }),
      /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", "data-testid": "progress-load", onClick: () => a.current?.click(), children: "Bring back from a file" }),
      /* @__PURE__ */ e.jsx("input", { ref: a, type: "file", accept: "application/json,.json", hidden: !0, "data-testid": "progress-input", onChange: (u) => {
        c(u.target.files?.[0]), u.target.value = "";
      } })
    ] }),
    n && /* @__PURE__ */ e.jsxs("div", { className: "tw-progress-ask", role: "group", "aria-label": "Replace your progress?", "data-testid": "progress-ask", children: [
      /* @__PURE__ */ e.jsx("strong", { children: n.what }),
      /* @__PURE__ */ e.jsxs("span", { children: [
        "It replaces the journal, unlocks and settings here",
        n.file.run ? ", and the run under way" : "",
        ". Save what you have to a file first if you may want it."
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-set-options", children: [
        /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", onClick: () => i(null), children: "Keep what is here" }),
        /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn spd-btn-ghost-danger", "data-testid": "progress-replace", onClick: () => void p(), children: "Replace it" })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", role: "status", children: l })
  ] });
}
const hd = `Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`, pd = [
  ["three.js", "Copyright © 2010-2025 three.js authors"],
  ["React, React DOM and Scheduler", "Copyright (c) Meta Platforms, Inc. and affiliates."],
  ["Socket.IO client, Engine.IO client and their parsers", "Copyright (c) 2014-present Guillermo Rauch and Socket.IO contributors"],
  ["component-emitter", "Copyright (c) 2014 Component contributors <dev@component.io>"]
], md = "/games/shattered-LICENSE.txt", ud = "https://github.com/swena56/game-night/tree/main/shattered-dungeon", xd = () => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
  /* @__PURE__ */ e.jsxs("details", { className: "spd-about", "data-testid": "about-privacy", children: [
    /* @__PURE__ */ e.jsx("summary", { children: "What leaves this device" }),
    /* @__PURE__ */ e.jsxs("ul", { children: [
      /* @__PURE__ */ e.jsx("li", { children: "Your saved runs, settings, journal and play notes are kept in this browser." }),
      /* @__PURE__ */ e.jsx("li", { children: "The daily and weekly boards get a run only when you press the button to send it: the name you type, the hero and dungeon, your moves and the score. Everyone can see the name and score." }),
      /* @__PURE__ */ e.jsx("li", { children: "Played from Game Night, even alone, the room gets your hero, floor, health, gold, kills, score and result as you go. In a party the server also gets your name, every move and what you write, and keeps the game so people can come back to it." }),
      /* @__PURE__ */ e.jsx("li", { children: "On a Game Night server at home, the game also sends that server notes on faults, memory and graphics." }),
      /* @__PURE__ */ e.jsx("li", { children: "Torchworn has no adverts and no trackers. Game Night keeps its own record of games played." })
    ] })
  ] }),
  /* @__PURE__ */ e.jsxs("details", { className: "spd-about", "data-testid": "about-credits", children: [
    /* @__PURE__ */ e.jsx("summary", { children: "Credits and licences" }),
    /* @__PURE__ */ e.jsx("p", { children: "Torchworn is its own program, inspired by Shattered Pixel Dungeon by Evan Debenham, which grew from Pixel Dungeon by Oleg Dolya. Its weapon damage and strength rules and some item names follow Shattered Pixel Dungeon's. It isn't connected with either." }),
    /* @__PURE__ */ e.jsxs("p", { children: [
      "Copyright © 2026 the Torchworn authors. Torchworn is free software under the GNU General Public License, version 3: you may share and change it under the same terms. It comes with no warranty. ",
      /* @__PURE__ */ e.jsx("a", { href: md, target: "_blank", rel: "noopener noreferrer", children: "Read the licence" }),
      " or ",
      /* @__PURE__ */ e.jsx("a", { href: ud, target: "_blank", rel: "noopener noreferrer", children: "get the source code" }),
      "."
    ] }),
    /* @__PURE__ */ e.jsx("p", { children: "Lettering: Alegreya SC (Copyright 2011 The Alegreya Project Authors) and Barlow Semi Condensed (Copyright 2017 The Barlow Project Authors), under the SIL Open Font License 1.1. The licence comes with the fonts and is at openfontlicense.org." }),
    /* @__PURE__ */ e.jsx("p", { children: "Built with these, under the MIT License:" }),
    /* @__PURE__ */ e.jsx("ul", { children: pd.map(([s, a]) => /* @__PURE__ */ e.jsxs("li", { children: [
      /* @__PURE__ */ e.jsx("strong", { children: s }),
      /* @__PURE__ */ e.jsx("br", {}),
      a
    ] }, s)) }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-about-legal", children: hd })
  ] })
] }), gd = [
  ["display", "Display"],
  ["sound", "Sound"],
  ["gameplay", "Gameplay"],
  ["controls", "Controls"],
  ["access", "Accessibility"]
];
let ht = "display";
const jd = [
  { key: "resolutionScale", label: "Render resolution", options: [["0.5", "50%"], ["0.75", "75%"], ["1", "100%"]] },
  { key: "pixelRatio", label: "Pixel ratio limit", options: [["1", "1×"], ["1.5", "1.5×"], ["2", "2×"]] },
  { key: "ambientOcclusion", label: "Wall contact shading", options: [["false", "Off"], ["true", "On"]] },
  { key: "reflections", label: "Water and metal reflections", options: [["false", "Off"], ["true", "On"]] },
  { key: "modelDetail", label: "Model detail", options: [["adaptive", "Adaptive"], ["full", "Full"]] },
  { key: "shadowSize", label: "Shadows", options: [["0", "Off"], ["512", "512"], ["1024", "1024"], ["2048", "2048"]] },
  { key: "textureDetail", label: "Floor surface detail", options: [["shared", "Shared"], ["detailed", "Detailed"]] },
  { key: "particleQuality", label: "Particle density", options: [["low", "Low"], ["medium", "Medium"], ["high", "High"], ["ultra", "Ultra"]] },
  { key: "torchBudget", label: "Wall torch lights", options: [["0", "0"], ["2", "2"], ["4", "4"], ["6", "6"], ["8", "8"]] },
  { key: "postProcessing", label: "Bloom", options: [["false", "Off"], ["true", "On"]] },
  { key: "postSamples", label: "Post-processing antialiasing", options: [["0", "Off"], ["2", "2× MSAA"], ["4", "4× MSAA"]] },
  { key: "atmosphere", label: "Mist and ambient particles", options: [["false", "Off"], ["true", "On"]] }
], pt = (s) => `${Math.round(s * 100)}%`, ze = ({ title: s, children: a }) => /* @__PURE__ */ e.jsxs("section", { className: "spd-set-section", "aria-label": s, children: [
  /* @__PURE__ */ e.jsx("h4", { children: s }),
  a
] }), re = ({
  label: s,
  hint: a,
  checked: l,
  onChange: d,
  disabled: n,
  testId: i
}) => /* @__PURE__ */ e.jsxs("label", { className: `spd-set-row ${n ? "is-disabled" : ""}`, children: [
  /* @__PURE__ */ e.jsxs("span", { className: "spd-set-label", children: [
    s,
    a && /* @__PURE__ */ e.jsx("small", { children: a })
  ] }),
  /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: l, disabled: n, onChange: (o) => d(o.target.checked), "data-testid": i })
] }), ps = ({
  label: s,
  hint: a,
  value: l,
  onChange: d,
  min: n = 0,
  max: i = 1,
  step: o = 0.05,
  testId: c
}) => /* @__PURE__ */ e.jsxs("label", { className: "spd-set-row", children: [
  /* @__PURE__ */ e.jsxs("span", { className: "spd-set-label", children: [
    s,
    a && /* @__PURE__ */ e.jsx("small", { children: a })
  ] }),
  /* @__PURE__ */ e.jsxs("span", { className: "spd-set-slider", children: [
    /* @__PURE__ */ e.jsx("input", { type: "range", min: n, max: i, step: o, value: l, "aria-valuetext": pt(l), onChange: (p) => d(parseFloat(p.target.value)), "data-testid": c }),
    /* @__PURE__ */ e.jsx("output", { children: pt(l) })
  ] })
] });
function gs({ label: s, hint: a, value: l, options: d, onChange: n, testId: i }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-set-row is-choice", children: [
    /* @__PURE__ */ e.jsxs("span", { className: "spd-set-label", children: [
      s,
      a && /* @__PURE__ */ e.jsx("small", { children: a })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-set-options", role: "group", "aria-label": s, children: d.map(([o, c]) => /* @__PURE__ */ e.jsx("button", { type: "button", className: `spd-btn ${l === o ? "spd-btn-accent" : ""}`, "aria-pressed": l === o, "data-testid": i && `${i}-${o}`, onClick: () => n(o), children: c }, o)) })
  ] });
}
const bd = ({ prefs: s, onChange: a, onClose: l, hudLayout: d, onHudLayoutChange: n, initialTab: i, progress: o }) => {
  const [c, p] = w.useState(i ?? ht), [u, h] = w.useState(!1), g = w.useRef(null), y = (T, F) => a({ ...s, [T]: F }), I = (T) => {
    ht = T, p(T), h(!1), g.current && (g.current.scrollTop = 0);
  }, f = () => {
    if (!u) return h(!0);
    h(!1), Ls.clear(), a({ ...pr(), heroTint: s.heroTint }), n({ ...mr });
  }, x = { prefs: s, onChange: a, set: y, hudLayout: d, onHudLayoutChange: n, progress: o };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-settings", "aria-labelledby": "spd-settings-heading", "data-testid": "settings", onClick: (T) => T.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { id: "spd-settings-heading", children: [
        /* @__PURE__ */ e.jsx(C, { name: "settings", size: 20 }),
        " Settings"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-tabs spd-set-tabs", role: "group", "aria-label": "Settings section", children: gd.map(([T, F]) => /* @__PURE__ */ e.jsx("button", { type: "button", className: `tw-tab ${c === T ? "active" : ""}`, "aria-pressed": c === T, "data-testid": `settings-tab-${T}`, onClick: () => I(T), children: F }, T)) }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-set-body", ref: g, children: [
      c === "display" && /* @__PURE__ */ e.jsx(fd, { ...x }),
      c === "sound" && /* @__PURE__ */ e.jsx(yd, { ...x }),
      c === "gameplay" && /* @__PURE__ */ e.jsx(vd, { ...x }),
      c === "controls" && /* @__PURE__ */ e.jsx(kd, { ...x }),
      c === "access" && /* @__PURE__ */ e.jsx(Nd, { ...x }),
      /* @__PURE__ */ e.jsx(xd, {}),
      /* @__PURE__ */ e.jsx("div", { className: "spd-set-foot", children: /* @__PURE__ */ e.jsx("button", { type: "button", className: `spd-btn ${u ? "spd-btn-danger" : ""}`, onClick: f, "data-testid": "settings-reset", children: u ? "Tap again to reset every tab" : "Reset all settings" }) })
    ] })
  ] }) });
}, fd = ({ prefs: s, onChange: a, set: l, hudLayout: d, onHudLayoutChange: n }) => {
  const i = s.gfxAuto !== !1, o = Za(s.graphicsOverrides), c = (h, g) => {
    const y = { ...o };
    g === "auto" ? delete y[h] : g === "true" || g === "false" ? y[h] = g === "true" : h === "particleQuality" || h === "textureDetail" || h === "modelDetail" ? y[h] = g : y[h] = Number(g), a({ ...s, gfxAuto: !1, graphicsOverrides: Za(y) });
  }, [p, u] = w.useState(() => typeof document < "u" && !!document.fullscreenElement);
  return w.useEffect(() => {
    const h = () => u(!!document.fullscreenElement);
    return document.addEventListener("fullscreenchange", h), () => document.removeEventListener("fullscreenchange", h);
  }, []), /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(ze, { title: "Graphics", children: [
      /* @__PURE__ */ e.jsx(
        gs,
        {
          label: "Quality",
          testId: "gfx",
          value: i ? "auto" : s.gfxQuality,
          options: [["auto", "Auto"], ["low", "Low"], ["medium", "Medium"], ["high", "High"], ["ultra", "Ultra"]],
          onChange: (h) => {
            a(h === "auto" ? { ...s, gfxAuto: !0, gfxQuality: s.gfxQuality === "ultra" ? "high" : s.gfxQuality, graphicsOverrides: {} } : { ...s, gfxAuto: !1, gfxQuality: h, graphicsOverrides: {} });
          }
        }
      ),
      i && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", "data-testid": "gfx-auto-note", children: [
        "Now ",
        s.gfxQuality[0].toUpperCase() + s.gfxQuality.slice(1),
        ". Auto steps down when play stutters and back up once it runs smoothly."
      ] }),
      /* @__PURE__ */ e.jsxs("details", { className: "spd-set-more", children: [
        /* @__PURE__ */ e.jsx("summary", { children: "Advanced graphics" }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Changing one of these turns Auto off. Picking a quality above clears them." }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-graphics-grid", children: jd.map(({ key: h, label: g, options: y }) => /* @__PURE__ */ e.jsxs("label", { children: [
          /* @__PURE__ */ e.jsx("span", { children: g }),
          /* @__PURE__ */ e.jsxs("select", { value: String(o[h] ?? "auto"), onChange: (I) => c(h, I.target.value), children: [
            /* @__PURE__ */ e.jsx("option", { value: "auto", children: "Preset" }),
            y.map(([I, f]) => /* @__PURE__ */ e.jsx("option", { value: I, children: f }, I))
          ] })
        ] }, h)) }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Post-processing antialiasing needs bloom on. Your device may cap some of these." }),
        /* @__PURE__ */ e.jsx(re, { label: "Performance panel", hint: "Frame time, draw calls and triangles", checked: !!s.showPerf, onChange: (h) => l("showPerf", h) })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs(ze, { title: "View", children: [
      /* @__PURE__ */ e.jsx(gs, { label: "Camera", value: s.cameraMode ?? "classic", options: [["classic", "Classic"], ["topdown", "Top-down"], ["close", "Close-up"]], onChange: (h) => l("cameraMode", h) }),
      /* @__PURE__ */ e.jsx(ps, { label: "Brightness", min: 0.7, max: 1.4, value: s.brightness ?? 1, onChange: (h) => l("brightness", h) }),
      /* @__PURE__ */ e.jsx(re, { label: "Region colours", hint: "Each region has its own tint, and the view greys at low health", checked: s.colorGrade !== !1, onChange: (h) => l("colorGrade", h) }),
      /* @__PURE__ */ e.jsx(
        ps,
        {
          label: "Combat particles",
          hint: "0% turns them off",
          step: 0.1,
          value: s.combatParticles === !1 ? 0 : s.combatParticleIntensity ?? 1,
          onChange: (h) => a({ ...s, combatParticles: h > 0, combatParticleIntensity: h })
        }
      ),
      typeof document < "u" && document.fullscreenEnabled && /* @__PURE__ */ e.jsx(
        re,
        {
          label: "Full screen",
          checked: p,
          onChange: (h) => {
            (h ? document.documentElement.requestFullscreen() : document.exitFullscreen()).catch(() => {
            });
          }
        }
      )
    ] }),
    /* @__PURE__ */ e.jsxs(ze, { title: "Interface", children: [
      /* @__PURE__ */ e.jsx(gs, { label: "Interface size", value: s.uiScale, options: [[90, "90%"], [100, "100%"], [115, "115%"], [130, "130%"]], onChange: (h) => l("uiScale", h) }),
      /* @__PURE__ */ e.jsx(re, { label: "Larger text", hint: "Game log and item names", checked: s.largeText, onChange: (h) => l("largeText", h) }),
      /* @__PURE__ */ e.jsx(re, { label: "Compact action bar", checked: d.actionBarMode === "compact", onChange: (h) => n({ ...d, actionBarMode: h ? "compact" : "standard" }) }),
      /* @__PURE__ */ e.jsx(re, { label: "Corner map", hint: "On small screens the map button opens it", checked: !d.mapHidden, onChange: (h) => n({ ...d, mapHidden: !h }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-set-row is-choice", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "spd-set-label", children: [
          "Action bar buttons",
          /* @__PURE__ */ e.jsx("small", { children: "Anything left out stays in the Menu" })
        ] }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-set-options", role: "group", "aria-label": "Action bar buttons", children: or.map((h) => {
          const g = !d.dockHidden.includes(h);
          return /* @__PURE__ */ e.jsx("button", { type: "button", className: `spd-btn ${g ? "spd-btn-accent" : ""}`, "aria-pressed": g, "data-testid": `dock-${h}`, onClick: () => n({ ...d, dockHidden: g ? [...d.dockHidden, h] : d.dockHidden.filter((y) => y !== h) }), children: dr[h] }, h);
        }) })
      ] }),
      /* @__PURE__ */ e.jsx(gs, { label: "Controls held sideways", hint: "Which thumb gets the action bar on a phone turned on its side", value: d.dockSide, options: [["left", "Left"], ["right", "Right"]], onChange: (h) => n({ ...d, dockSide: h }) }),
      /* @__PURE__ */ e.jsx(re, { label: "Collapse the game log", checked: d.logCollapsed, onChange: (h) => n({ ...d, logCollapsed: h }) }),
      Xn() && /* @__PURE__ */ e.jsx(re, { label: "Show total floors", hint: "Floor 3/25 instead of Floor 3", checked: !!s.showConventionalDepth, onChange: (h) => l("showConventionalDepth", h) })
    ] })
  ] });
}, yd = ({ prefs: s, set: a }) => /* @__PURE__ */ e.jsxs(ze, { title: "Volume", children: [
  /* @__PURE__ */ e.jsx(ps, { label: "Master", value: s.masterVolume ?? 1, onChange: (l) => a("masterVolume", l) }),
  /* @__PURE__ */ e.jsx(ps, { label: "Effects", value: s.sfxVolume, onChange: (l) => a("sfxVolume", l) }),
  /* @__PURE__ */ e.jsx(ps, { label: "Music", value: s.musicVolume, onChange: (l) => a("musicVolume", l) }),
  /* @__PURE__ */ e.jsx(ps, { label: "Ambience", value: s.ambienceVolume, onChange: (l) => a("ambienceVolume", l) }),
  /* @__PURE__ */ e.jsx(ps, { label: "Interface", value: s.uiVolume, onChange: (l) => a("uiVolume", l) }),
  /* @__PURE__ */ e.jsx(ps, { label: "Unsettling sounds", hint: "Whispers, steps and breathing at low sanity", value: s.unsettlingVolume ?? 0.7, onChange: (l) => a("unsettlingVolume", l), testId: "pref-unsettling" })
] }), vd = ({ prefs: s, set: a, progress: l }) => {
  const [d, n] = w.useState(!1), [i, o] = w.useState(""), c = !!s.playNotes && Ls.any(), p = c ? cr(Ls.read(), ea) : "", u = () => {
    const h = () => {
      n(!0), o("This browser blocks copying. Select the text instead.");
    }, g = navigator.clipboard?.writeText(p);
    g ? g.then(() => o("Copied. Paste it wherever you like."), h) : h();
  };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(ze, { title: "Play", children: [
      /* @__PURE__ */ e.jsx(gs, { label: "Animation speed", value: s.animMode, options: [["normal", "Normal"], ["fast", "Fast"], ["instant", "Instant"]], onChange: (h) => a("animMode", h) }),
      /* @__PURE__ */ e.jsx(re, { label: "Enemy intent markers", hint: "Show what each foe will do next", checked: s.intentPips !== !1, onChange: (h) => a("intentPips", h) }),
      /* @__PURE__ */ e.jsx(re, { label: "Traces of earlier heroes", hint: "Your own fallen may be met again on later runs", checked: s.legacyTraces !== !1, onChange: (h) => a("legacyTraces", h), testId: "pref-traces" }),
      /* @__PURE__ */ e.jsx(re, { label: "First-time tips", hint: "Explain new things as they appear", checked: s.contextTips !== !1, onChange: (h) => a("contextTips", h) }),
      /* @__PURE__ */ e.jsx(re, { label: "I know the genre", hint: "New runs skip the small lessons on floors 1 to 3. Daily and weekly runs keep them, so they stay the same for everyone", checked: !!s.knowsGenre, onChange: (h) => a("knowsGenre", h), testId: "pref-genre" }),
      /* @__PURE__ */ e.jsx(re, { label: "Skip danger warnings", hint: "Step on traps and lava, drink unknown potions near foes, or use forge stations, without being asked", checked: !!s.skipConfirms, onChange: (h) => a("skipConfirms", h) })
    ] }),
    l && /* @__PURE__ */ e.jsx(ze, { title: "Your progress", children: /* @__PURE__ */ e.jsx(cd, { port: l }) }),
    /* @__PURE__ */ e.jsxs(ze, { title: "Play notes", children: [
      /* @__PURE__ */ e.jsx(
        re,
        {
          label: "Keep play notes on this device",
          hint: "Your hero, path and what killed you, and totals of time per floor, healing, guardian fights, taps, offers turned down and deaths, in solo runs. Never sent anywhere. Dropped after 30 days; turning this off deletes them.",
          checked: !!s.playNotes,
          onChange: (h) => {
            Ls.clear(), n(!1), o(""), a("playNotes", h);
          },
          testId: "pref-play-notes"
        }
      ),
      c && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsxs("div", { className: "spd-set-options", children: [
          /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", onClick: u, "data-testid": "copy-play-notes", children: "Copy my play notes" }),
          /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", "aria-expanded": d, onClick: () => n(!d), children: d ? "Hide" : "Read them" }),
          /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", onClick: () => {
            Ls.clear(), n(!1), o("Deleted.");
          }, children: "Delete" })
        ] }),
        d && /* @__PURE__ */ e.jsx("pre", { className: "spd-report-preview", "data-testid": "play-notes-text", children: p })
      ] }),
      /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", role: "status", children: i })
    ] })
  ] });
}, kd = ({ prefs: s, set: a, hudLayout: l, onHudLayoutChange: d }) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
  /* @__PURE__ */ e.jsxs(ze, { title: "Touch and mouse", children: [
    /* @__PURE__ */ e.jsx(
      re,
      {
        label: "On-screen D-pad",
        hint: "Tapping the floor to move always works",
        checked: hr(l, s.showDpad, !1),
        onChange: (n) => {
          l.mobileInputMode !== "auto" && d({ ...l, mobileInputMode: "auto" }), a("showDpad", n);
        }
      }
    ),
    /* @__PURE__ */ e.jsxs("dl", { className: "spd-set-help", children: [
      /* @__PURE__ */ e.jsx("dt", { children: "Move" }),
      /* @__PURE__ */ e.jsx("dd", { children: "Click or tap" }),
      /* @__PURE__ */ e.jsx("dt", { children: "Rotate" }),
      /* @__PURE__ */ e.jsx("dd", { children: "Right-drag" }),
      /* @__PURE__ */ e.jsx("dt", { children: "Zoom" }),
      /* @__PURE__ */ e.jsx("dd", { children: "Scroll or pinch" }),
      /* @__PURE__ */ e.jsx("dt", { children: "Pan" }),
      /* @__PURE__ */ e.jsx("dd", { children: "Shift-drag or two-finger swipe" })
    ] })
  ] }),
  /* @__PURE__ */ e.jsxs(ze, { title: "Keyboard", children: [
    /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
      "Pick an action, then press its new key. ",
      cn("help", s.keyBindings).map(hn).join("/"),
      " lists every shortcut."
    ] }),
    /* @__PURE__ */ e.jsx(wd, { bindings: s.keyBindings ?? {}, onChange: (n) => a("keyBindings", n) })
  ] })
] }), Nd = ({ prefs: s, onChange: a, set: l }) => {
  const d = s.mindEffects ?? "full", n = s.colorVision ?? "off", i = s.reduceMotion ? "Already off with reduced motion" : void 0;
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(ze, { title: "Motion and flashing", children: [
      /* @__PURE__ */ e.jsx(re, { label: "Reduce motion", hint: "No screen shake, hit pauses or pulsing overlays", checked: s.reduceMotion, onChange: (o) => l("reduceMotion", o) }),
      /* @__PURE__ */ e.jsx(re, { label: "Camera shake", hint: i, disabled: s.reduceMotion, checked: !s.reduceMotion && s.combatShake !== !1, onChange: (o) => l("combatShake", o) }),
      /* @__PURE__ */ e.jsx(re, { label: "Pause on heavy hits", hint: i, disabled: s.reduceMotion, checked: !s.reduceMotion && s.combatHitStop !== !1, onChange: (o) => l("combatHitStop", o) }),
      /* @__PURE__ */ e.jsx(re, { label: "Combat flashes", checked: s.combatFlashes !== !1, onChange: (o) => l("combatFlashes", o) }),
      /* @__PURE__ */ e.jsx(re, { label: "Steady flame", hint: "Your torch never flickers", checked: !!s.steadyFlame, onChange: (o) => l("steadyFlame", o), testId: "pref-steady-flame" })
    ] }),
    /* @__PURE__ */ e.jsxs(ze, { title: "Low sanity", children: [
      /* @__PURE__ */ e.jsx(gs, { label: "Visions", hint: "Looks only; the rules stay the same", testId: "pref-mind", value: d, options: [["full", "Full"], ["reduced", "Reduced"], ["off", "Off"]], onChange: (o) => l("mindEffects", o) }),
      /* @__PURE__ */ e.jsx(re, { label: "Blurred screen edges", disabled: d === "off", checked: d !== "off" && s.mindDistortion !== !1, onChange: (o) => l("mindDistortion", o), testId: "pref-distortion" })
    ] }),
    /* @__PURE__ */ e.jsxs(ze, { title: "Colour and shape", children: [
      /* @__PURE__ */ e.jsx(
        gs,
        {
          label: "Colour vision",
          value: n,
          options: Rt.map(({ id: o, label: c }) => [o, c]),
          onChange: (o) => a({ ...s, colorVision: o, shapeCues: o !== "off" ? !0 : s.shapeCues })
        }
      ),
      n !== "off" && /* @__PURE__ */ e.jsx(ad, { mode: n }),
      /* @__PURE__ */ e.jsx(re, { label: "Shape cues", hint: "Threat tiles show ✕ melee, ○ ranged, ◇ area", checked: !!s.shapeCues, onChange: (o) => l("shapeCues", o) })
    ] }),
    /* @__PURE__ */ e.jsxs(ze, { title: "Hearing and screen readers", children: [
      /* @__PURE__ */ e.jsx(re, { label: "Sound captions", hint: "Important sounds in words, with their direction", checked: s.soundCaptions === !0, onChange: (o) => l("soundCaptions", o), testId: "pref-captions" }),
      /* @__PURE__ */ e.jsx(re, { label: "Audio guide", hint: "Chimes from nearby doors, stairs, traps and lava", checked: !!s.audioCues, onChange: (o) => l("audioCues", o) }),
      /* @__PURE__ */ e.jsx(re, { label: "Announce the game log", hint: "Screen readers speak danger, bosses and finds", checked: s.announceLog !== !1, onChange: (o) => l("announceLog", o) })
    ] })
  ] });
}, wd = ({ bindings: s, onChange: a }) => {
  const [l, d] = w.useState(null), [n, i] = w.useState("");
  return w.useEffect(() => {
    if (!l) return;
    const o = (c) => {
      if (c.preventDefault(), c.stopPropagation(), c.key === "Escape") {
        d(null);
        return;
      }
      if (ur(c.key) || /^Digit[1-4]$/.test(c.code)) {
        i(`${hn(c.key)} is already taken (movement, quickslots or pausing); pick another key.`);
        return;
      }
      const p = Ja(c.key), u = Qa.find((g) => g.id !== l && cn(g.id, s).includes(p)), h = { ...s, [l]: [p] };
      if (u) {
        const g = cn(u.id, s).filter((y) => y !== p);
        h[u.id] = g.length ? g : u.keys.filter((y) => Ja(y) !== p), i(`${hn(p)} moved from ${u.label}.`);
      } else
        i("");
      a(h), d(null);
    };
    return window.addEventListener("keydown", o, !0), () => window.removeEventListener("keydown", o, !0);
  }, [l, s, a]), /* @__PURE__ */ e.jsxs("div", { className: "spd-rebind", "data-testid": "key-rebind", children: [
    Qa.filter((o) => o.rebindable).map((o) => /* @__PURE__ */ e.jsxs("div", { className: "spd-rebind-row", children: [
      /* @__PURE__ */ e.jsx("span", { children: o.label }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: `spd-btn ${l === o.id ? "spd-btn-accent" : ""}`,
          "aria-label": `Rebind ${o.label}`,
          onClick: () => d(l === o.id ? null : o.id),
          children: l === o.id ? "Press a key…" : cn(o.id, s).map(hn).join(" / ")
        }
      )
    ] }, o.id)),
    n && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: n }),
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
      a({}), i("");
    }, children: "Reset keys to defaults" })
  ] });
}, Ad = ({
  eng: s,
  state: a,
  hero: l,
  floor: d,
  classDefName: n,
  ready: i,
  modal: o,
  setModal: c,
  setTargetMode: p,
  coopState: u,
  coopLobby: h,
  coopClient: g,
  coopServerUrl: y,
  setCoopServerUrl: I,
  coopConnected: f,
  autoCoopRoomCode: x,
  roomSlotKey: T,
  maxDepth: F,
  testMap: A,
  isDevDebug: O,
  prefs: v,
  setPrefs: R,
  hudLayout: G,
  onHudLayoutChange: $,
  achievements: P,
  history: q,
  journalTab: K,
  setJournalTab: Q,
  abandonAsk: B,
  setAbandonAsk: M,
  asideMark: b,
  markText: W,
  onPutAside: be,
  onBackToAside: U,
  onConfirmAbandon: de,
  onRestart: Ae,
  onStartSetup: oe,
  titleOpen: ue,
  setTitleOpen: ce,
  onPlayUiSound: z,
  descent: fe,
  onFinishDescent: te,
  arrival: He,
  lateRun: ve,
  backAfter: We,
  setBackAfter: Le,
  relicKey: le,
  putOff: Be,
  setPutOff: is,
  edgeKey: Ie,
  putOffEdge: we,
  setPutOffEdge: Je,
  levelUpDismissed: Ue,
  setLevelUpDismissed: Ce,
  stationId: ye,
  onStepPastStation: Te,
  challengeId: Fe,
  sandboxOpen: Pe,
  setSandboxOpen: ke,
  replayOpen: Z,
  setReplayOpen: _e,
  replayFrames: Se,
  partyInspectId: Ye,
  isMate: Ke,
  testPanel: rs,
  setTestPanel: $e,
  testSpec: Ve,
  setTestSpec: r,
  testPlacement: m,
  setTestPlacement: N,
  coopDiag: E,
  showCoopDiagOverlay: H,
  setShowCoopDiagOverlay: J,
  onRequestCoopSync: D,
  chasmPrompt: V,
  setChasmPrompt: xe,
  showEndModal: qe,
  setShowEndModal: ne,
  settlement: Oe,
  bestItem: ys,
  onEndless: yn,
  onEndlessRush: os,
  onCoopEndless: vs,
  onOpenRoomResults: ks,
  onToast: Rs,
  onConnectCoop: As,
  onDispatchCoopOrLocal: he,
  onSyncAndSave: ge,
  onForceRefresh: De,
  onFlushSave: k,
  onSetSavesOpen: ie,
  onTileClick: Ks,
  sanctuarySlot: vn
}) => {
  const as = d?.inscription;
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    s && o === "inventory" && /* @__PURE__ */ e.jsx(
      Io,
      {
        engine: s,
        onOpenSwap: () => c("swap"),
        onClose: () => c("none"),
        onStartThrow: (S) => p({ kind: "throw", itemId: S }),
        onStartZap: (S) => p({ kind: "zap", itemId: S }),
        onCoopCommand: u ? (S) => he(S, () => {
        }) : void 0,
        onRefresh: () => {
          ge(), De();
        }
      }
    ),
    s && o === "quest" && /* @__PURE__ */ e.jsx(
      Bo,
      {
        engine: s,
        onCoopCommand: u ? (S) => he(S, () => {
        }) : void 0,
        onClose: () => c("none"),
        onRefresh: () => {
          ge(), De();
        }
      }
    ),
    l && o === "classSelect" && /* @__PURE__ */ e.jsx(
      _o,
      {
        current: l.heroClass,
        challenges: a && Et(a.config.seed) ? [] : a?.config.challenges,
        difficulty: a?.config.difficulty,
        ascensionLevel: a?.config.ascensionLevel ?? 0,
        maxDepth: a?.config.maxDepth ?? F,
        origin: a?.config.origin,
        aids: a?.config.aids,
        cloak: {
          id: v.heroTint,
          onPick: (S) => R((_) => {
            const Y = { ..._, heroTint: S };
            return jr(Y), Y;
          })
        },
        achievements: P,
        onStartDaily: u ? void 0 : (S) => de(() => Ae(S, [], gr(), "normal", 0, 25, !1, !1, {})),
        onStartCode: u ? void 0 : (S, _) => de(() => oe(S, _)),
        onStartWeekly: u ? void 0 : (S) => de(
          () => Ae(S, xr(Xa()), Xa(), "normal", 0, 25, !1, !1, {})
        ),
        classOnly: !!u,
        onSelect: (S, _, Y, X, me, ts, Bs, Fs, Ns) => {
          u ? he({ type: "switch_class", heroClass: S }, () => {
          }) : de(
            () => Ae(S, _, Fs, Y, X, me, ts, Bs, Ns)
          );
        },
        onClose: () => c("none")
      }
    ),
    B && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop spd-confirm-backdrop", "data-testid": "abandon-confirm", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-confirm", role: "alertdialog", "aria-modal": "true", "aria-labelledby": "spd-abandon-title", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsx("h3", { id: "spd-abandon-title", children: "Abandon this run?" }) }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
        "Your ",
        B.className,
        " on floor ",
        B.depth,
        " (level ",
        B.level,
        ") will be lost if you abandon it.",
        " ",
        b ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          "Another run is already set aside (",
          W(b),
          "), and there is room for one."
        ] }) : "Or set it aside, and come back to it from the main menu."
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-confirm-actions", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", autoFocus: !0, onClick: () => M(null), children: "Keep playing" }),
        !b && !u && !A && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-accent",
            "data-testid": "set-aside",
            onClick: () => {
              const S = B.onOk;
              M(null), be(S);
            },
            children: "Set it aside"
          }
        ),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-danger",
            onClick: () => {
              const S = B.onOk;
              M(null), S();
            },
            children: "Abandon run"
          }
        )
      ] })
    ] }) }),
    u && u.status === "playing" && (() => {
      const S = g?.playerId ?? "", _ = u.rush?.drafts[S] ?? [], Y = u.rush ? u.heroOrder.filter((X) => (u.rush.drafts[X]?.length ?? 0) > 0 && !u.heroes[X]?.dead) : [];
      return !u.rush || _.length === 0 && Y.length === 0 ? null : /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-rush-draft", "data-testid": "coop-rush-draft", children: [
        /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsxs("h3", { children: [
          /* @__PURE__ */ e.jsx(C, { name: "sword", size: 20 }),
          " Party Boss Rush: pick your reward (",
          u.rush.stage + 1,
          " of 5)"
        ] }) }),
        _.length > 0 ? /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))" }, children: _.map((X) => {
          const me = Qe[X], ts = {
            id: `draft-${X}`,
            templateId: X,
            name: me.name,
            category: me.category,
            quantity: 1,
            level: 0,
            identified: !0,
            stackable: me.stackable,
            tier: me.tier
          };
          return /* @__PURE__ */ e.jsxs(
            "button",
            {
              className: "spd-item-tile",
              onClick: () => void he({ type: "rush_pick", templateId: X }, () => {
              }),
              children: [
                /* @__PURE__ */ e.jsx(Re, { item: ts, displayColor: me.color, size: 30 }),
                /* @__PURE__ */ e.jsxs("strong", { children: [
                  me.name,
                  X === "potion_healing" ? " ×3" : X === "scroll_upgrade" ? " ×2" : ""
                ] }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: me.description })
              ]
            },
            X
          );
        }) }) : /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
          "Waiting for ",
          Y.map((X) => u.heroes[X]?.playerName ?? "a teammate").join(", "),
          " to pick…"
        ] })
      ] }) });
    })(),
    vn,
    fe && /* @__PURE__ */ e.jsx(br, { region: fe.region, depth: fe.depth, onDone: te }),
    He && !fe && a?.status === "playing" && /* @__PURE__ */ e.jsxs("div", { className: "spd-arrival", role: "status", "data-testid": "arrival-card", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-arrival-kicker", children: [
        "Floor 1 · ",
        He.region
      ] }),
      /* @__PURE__ */ e.jsx("strong", { className: "spd-arrival-line", children: fr[He.regionId] ?? "The dark goes on further than your light." }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-arrival-rule", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx(C, { name: "torch", size: 14 }) }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-arrival-goal", children: "Find the stairs down. Keep the flame fed: oil flasks, and the cold sconces on the walls." })
    ] }),
    i && ve && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-confirm", role: "alertdialog", "aria-modal": "true", "aria-label": "Your earlier run has loaded", "data-testid": "late-run", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsx("h3", { children: "Your earlier run has loaded" }) }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
        "It is on floor ",
        ve.floor,
        ", turn ",
        ve.turn,
        ". Only one of the two can go on. Nothing has been written over it."
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-confirm-actions", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: ve.drop, children: "Keep the new run" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", autoFocus: !0, onClick: ve.use, children: "Go back to it" })
      ] })
    ] }) }),
    i && We && s && a?.status === "playing" && !ue && o === "none" && /* @__PURE__ */ e.jsx(yr, { engine: s, mark: We, onClose: () => Le(null) }),
    s && a?.status === "playing" && o === "none" && le && Be !== le && /* @__PURE__ */ e.jsx(
      Wo,
      {
        offer: a.hero.relicOffer,
        held: a.hero.runRelics ?? [],
        slots: St(a.hero),
        onPick: (S, _) => void he(
          { type: "choose_relic", relicId: S, replaceId: _ },
          () => s.chooseRelic(S, _)
        ),
        onLater: () => is(le)
      }
    ),
    s && a?.status === "playing" && o === "none" && (!le || Be === le) && !a.boonOffer?.length && !fe && a.hero.prepOffer && /* @__PURE__ */ e.jsx(
      Ho,
      {
        offer: a.hero.prepOffer,
        onPick: (S) => void he({ type: "choose_prep", choice: S }, () => s.choosePrep(S))
      }
    ),
    s && a?.status === "playing" && o === "none" && (!le || Be === le) && Ie && we !== Ie && (() => {
      const { itemId: S, options: _ } = a.hero.edgeOffer, Y = [a.hero.equipment.weapon, a.hero.equipment.armor, ...a.hero.inventory].find(
        (X) => X?.id === S
      );
      return /* @__PURE__ */ e.jsx(
        Lt,
        {
          title: "Choose an edge",
          icon: "spark",
          testId: "edge-draft",
          intro: Y ? `${s.getDisplayName(Y)} can take an edge. It keeps the one you choose for good.` : "Your gear keeps the edge you choose.",
          options: _.flatMap((X) => {
            const me = vr.get(X);
            return me ? [{ id: X, name: me.name, icon: me.icon, lines: [me.text] }] : [];
          }),
          verb: (X) => `Take ${X}`,
          onChoose: (X) => void he({ type: "choose_edge", itemId: S, edge: X }, () => s.chooseEdge(S, X)),
          onLater: () => Je(Ie)
        }
      );
    })(),
    s && a?.status === "playing" && o === "none" && (a.hero.abyssalCacheOffer?.length ?? 0) > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-rush-draft", role: "dialog", "aria-label": "Abyssal Cache", "data-testid": "abyssal-cache-modal", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsx("h3", { children: "🌀 Abyssal Cache — Contract Fulfilled" }) }),
      /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Choose one Abyssal reward from the Vault below:" }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(175px, 1fr))" }, children: a.hero.abyssalCacheOffer.map((S) => {
        const _ = kr[S];
        return /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: "spd-item-tile",
            "data-cache-id": _.id,
            onClick: () => {
              he({ type: "choose_cache", cacheId: _.id }, () => s.chooseAbyssalCache(_.id));
            },
            children: [
              /* @__PURE__ */ e.jsxs("strong", { children: [
                _.icon,
                " ",
                _.name
              ] }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: _.desc })
            ]
          },
          _.id
        );
      }) })
    ] }) }),
    s && !u && a?.status === "playing" && (a.rush?.draft.length ?? 0) > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-rush-draft", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "sword", size: 20 }),
        " Boss Rush: pick your reward (",
        (a.rush?.stage ?? 0) + 1,
        a.config.endlessRush ? "" : " of 5",
        ")"
      ] }) }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))" }, children: a.rush.draft.map((S) => {
        const _ = Qe[S], Y = {
          id: `draft-${S}`,
          templateId: S,
          name: _.name,
          category: _.category,
          quantity: 1,
          level: 0,
          identified: !0,
          stackable: _.stackable,
          tier: _.tier
        };
        return /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: "spd-item-tile",
            onClick: () => {
              s.pickRushDraft(S), ge();
            },
            children: [
              /* @__PURE__ */ e.jsx(Re, { item: Y, displayColor: _.color, size: 30 }),
              /* @__PURE__ */ e.jsxs("strong", { children: [
                _.name,
                S === "potion_healing" ? " ×3" : S === "scroll_upgrade" ? " ×2" : ""
              ] }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: _.description })
            ]
          },
          S
        );
      }) })
    ] }) }),
    s && o === "none" && !Ue && (l?.pendingLevelUpChoices?.length ?? 0) > 0 && a?.status === "playing" && /* @__PURE__ */ e.jsx(
      zo,
      {
        engine: s,
        onChoose: (S) => {
          u ? he({ type: "spend_talent", talentId: S }, () => {
          }) : (s.chooseLevelUpTalent(S), ge());
        },
        onDismiss: () => Ce(!0)
      }
    ),
    s && o === "alchemy" && /* @__PURE__ */ e.jsx(
      To,
      {
        engine: s,
        onCoopCommand: u ? (S) => he(S, () => {
        }) : void 0,
        onClose: () => c("none"),
        onRefresh: () => {
          ge(), De();
        }
      }
    ),
    s && o === "shop" && /* @__PURE__ */ e.jsx(
      No,
      {
        engine: s,
        onCoopCommand: u ? (S) => he(S, () => {
        }) : void 0,
        onClose: () => c("none"),
        onRefresh: () => {
          ge(), De();
        }
      }
    ),
    s && o === "station" && ye && /* @__PURE__ */ e.jsx(
      Eo,
      {
        offer: s.getStationOffer(ye),
        onUse: () => void he(
          { type: "use_station", stationId: ye },
          () => s.getFloor().campfires?.some((S) => S.id === ye) ? s.tradeAtCampfire(ye) : s.activateStation(ye)
        ),
        onPast: () => Te(ye),
        onClose: () => c("none")
      }
    ),
    s && o === "challenge" && Fe && /* @__PURE__ */ e.jsx(
      Ro,
      {
        engine: s,
        challengeId: Fe,
        onClose: () => c("none"),
        onRefresh: () => {
          ge(), De();
        }
      }
    ),
    s && o === "meeting" && (() => {
      const S = s.getAdjacentMeeting();
      return S ? /* @__PURE__ */ e.jsx(
        qr,
        {
          engine: s,
          meeting: S,
          onClose: () => c("none"),
          onAnswer: (_) => {
            he({ type: "meeting", choice: _ }, () => s.answerMeeting(_)), c("none"), u || (ge(), De());
          }
        }
      ) : null;
    })(),
    s && o === "shrine" && (() => {
      const S = s.getAdjacentShrine();
      return S ? /* @__PURE__ */ e.jsx(
        Do,
        {
          engine: s,
          shrine: S,
          onCoopAccept: u ? (_, Y) => void he({ type: "use_shrine", shrineId: _, grand: Y }, () => {
          }) : void 0,
          onClose: () => c("none"),
          onRefresh: () => {
            ge(), De();
          }
        }
      ) : null;
    })(),
    s && o === "hero" && /* @__PURE__ */ e.jsx(
      Ao,
      {
        engine: s,
        onCoopCommand: u ? (S) => he(S, () => {
        }) : void 0,
        onClose: () => c("none"),
        onRefresh: () => {
          ge(), De();
        }
      }
    ),
    d && as?.read && o === "inscription" && /* @__PURE__ */ e.jsx(
      Fr,
      {
        floor: d,
        mark: as,
        onClose: () => c("none"),
        onCodex: () => c("inscriptionCodex")
      }
    ),
    s && (o === "journal" || o === "inscriptionCodex") && /* @__PURE__ */ e.jsx(
      Oo,
      {
        engine: s,
        openInscriptions: o === "inscriptionCodex",
        openTab: K,
        history: q,
        achievements: P,
        onClose: () => {
          Q(void 0), c("none");
        },
        onReplaySeed: u ? void 0 : (S) => de(() => {
          c("none"), oe(S, l?.heroClass);
        })
      }
    ),
    o === "settings" && /* @__PURE__ */ e.jsx(
      bd,
      {
        prefs: v,
        onChange: R,
        onClose: () => c("none"),
        hudLayout: G,
        onHudLayoutChange: $,
        progress: u || A ? void 0 : {
          slotKey: T,
          beforeExport: k,
          beforeImport: () => {
            ie(!1);
          },
          onImported: () => window.location.reload(),
          onRefused: () => {
            ie(!0);
          }
        }
      }
    ),
    o === "shortcuts" && /* @__PURE__ */ e.jsx(Lo, { bindings: v.keyBindings, onClose: () => c("none") }),
    o === "look" && a && s && /* @__PURE__ */ e.jsx(
      Nr,
      {
        state: a,
        look: s,
        onClose: () => c("none"),
        onWalk: (S, _) => {
          c("none"), Ks(S, _);
        }
      }
    ),
    o === "report" && a && /* @__PURE__ */ e.jsx(wr, { state: a, build: ea, onClose: () => c("pause") }),
    o === "rules" && /* @__PURE__ */ e.jsx(
      qo,
      {
        discoveredEnemies: a?.discoveredEnemies ?? [],
        chronicle: a?.chronicle,
        onClose: () => c("pause")
      }
    ),
    o === "pause" && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: () => c("none"), "data-testid": "pause-menu", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-pause", onClick: (S) => S.stopPropagation(), children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsx("h3", { children: "Paused" }) }),
      a && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line spd-pause-sub", children: [
        n,
        " · Level ",
        a.hero.level,
        " · Floor ",
        Us(a),
        Dt(v) ? `/${a.config.maxDepth}` : "",
        " · Turn ",
        a.turn,
        u ? " · Co-op keeps going while you are here" : ""
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-pause-list", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", autoFocus: !0, onClick: () => c("none"), children: "Resume" }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => c("settings"), children: [
          /* @__PURE__ */ e.jsx(C, { name: "settings" }),
          " Settings"
        ] }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => c("shortcuts"), children: "Controls & shortcuts" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => c("rules"), children: "Rules & bestiary codex" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => c("look"), children: "Look around" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => c("report"), children: "Report a problem" }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => c("journal"), children: [
          /* @__PURE__ */ e.jsx(C, { name: "journal" }),
          " Journal & bestiary"
        ] }),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            onClick: () => {
              c("none"), ke(!0);
            },
            children: "Training courtyard"
          }
        ),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            onClick: () => {
              c("none"), _e(!0);
            },
            children: "Watch or export replay"
          }
        ),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => c("classSelect"), children: u ? "Switch class" : "New run…" }),
        !u && !A && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            "data-testid": "to-title",
            onClick: () => {
              k(), ce(!0), c("none");
            },
            children: "Main menu"
          }
        ),
        !u && a?.status === "playing" && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-danger",
            onClick: () => de(() => {
              c("none"), Ae();
            }),
            children: "Abandon run"
          }
        )
      ] }),
      a && !u && mn(a.config) && /* @__PURE__ */ e.jsx(td, { setup: un(a.config) }),
      /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Your run is saved as you play. Esc resumes." })
    ] }) }),
    Pe && /* @__PURE__ */ e.jsx(ld, { heroClass: a?.hero.heroClass ?? "warrior", onClose: () => ke(!1) }),
    Z && a && /* @__PURE__ */ e.jsx(id, { bundle: Cr(a, Se), onClose: () => _e(!1) }),
    o === "coop" && g && /* @__PURE__ */ e.jsx(
      Hr,
      {
        client: g,
        serverUrl: y,
        onServerUrlChange: I,
        connected: f,
        lobby: h,
        defaultRoomCode: x ?? (T.startsWith("room_") ? T.split("_")[1] : void 0),
        onConnect: As,
        onClose: () => c("none")
      }
    ),
    o === "trade" && u && g && l && s && /* @__PURE__ */ e.jsx(
      Wr,
      {
        initialTargetId: Ye ?? void 0,
        allies: u.heroOrder.filter((S) => S !== g.playerId && Ke(u, g.playerId, S)).map((S) => u.heroes[S]).filter((S) => S && !S.dead && Math.max(Math.abs(S.x - l.x), Math.abs(S.y - l.y)) <= 2),
        items: l.inventory,
        getDisplayName: (S) => s.getDisplayName(S),
        getDisplayColor: (S) => s.getItemDisplayColor(S),
        me: l,
        onHand: (S, _) => {
          const Y = !S.isBot && [0, 1, 2, 3].every((X) => S.quickslots[X] && S.inventory.some((me) => me.id === S.quickslots[X]));
          return he(
            Y ? { type: "party_ask", kind: "hand", targetHeroId: S.id, itemId: _ } : { type: "give_item", targetHeroId: S.id, itemId: _, quick: !0 },
            () => {
            }
          );
        },
        onGive: (S, _, Y) => he({ type: "give_item", targetHeroId: S, itemId: _, quantity: Y }, () => {
        }),
        onClose: () => c("none")
      }
    ),
    s && O && rs && !u && /* @__PURE__ */ e.jsx(
      Or,
      {
        engine: s,
        spec: Ve,
        onSpec: r,
        placement: m,
        onPlacement: N,
        onRefresh: () => {
          ge(), De();
        },
        onClose: () => {
          $e(!1), N(null);
        }
      }
    ),
    s && o === "debug" && O && /* @__PURE__ */ e.jsx(
      Mo,
      {
        engine: s,
        onConclude: u ? void 0 : () => {
          c("none"), ge(), De();
        },
        onOpenTestMap: u ? void 0 : () => {
          s.debugLoadTestMap(s.state.currentDepth), $e(!0), c("none"), ge(), De();
        },
        coopState: u,
        coopDiag: E,
        showCoopDiagOverlay: H,
        onToggleCoopDiagOverlay: () => J((S) => !S),
        onRequestCoopSync: () => {
          D();
        },
        onClose: () => c("none"),
        onRefresh: () => {
          ge(), De();
        }
      }
    ),
    O && H && u && /* @__PURE__ */ e.jsxs(
      "div",
      {
        className: "spd-card",
        "data-testid": "coop-dev-diagnostics",
        style: {
          position: "absolute",
          left: 10,
          top: 10,
          zIndex: 45,
          pointerEvents: "none",
          maxWidth: 360,
          padding: "8px 10px",
          fontSize: "var(--spd-fs-sm)",
          fontFamily: "monospace",
          background: "rgba(10, 12, 16, 0.9)"
        },
        children: [
          /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }, children: [
            /* @__PURE__ */ e.jsxs("strong", { children: [
              "DEV CO-OP DIAG · ",
              u.roomCode
            ] }),
            /* @__PURE__ */ e.jsx(
              "button",
              {
                className: "spd-btn",
                "aria-label": "Close diagnostics",
                style: { padding: "1px 5px", pointerEvents: "auto" },
                onClick: () => J(!1),
                children: /* @__PURE__ */ e.jsx(C, { name: "close", size: 12 })
              }
            )
          ] }),
          /* @__PURE__ */ e.jsxs("div", { children: [
            "mode=",
            u.turnMode,
            " T",
            u.turnId,
            " rev=",
            u.stateRevision ?? 0,
            " F",
            u.currentDepth,
            " t=",
            u.time.toFixed(1)
          ] }),
          /* @__PURE__ */ e.jsxs("div", { children: [
            "pkts=",
            E.packetsReceived,
            " eligible=[",
            (u.eligibleHeroIds ?? []).join(","),
            "]"
          ] }),
          u.heroOrder.map((S) => {
            const _ = u.heroes[S];
            return _ ? /* @__PURE__ */ e.jsxs("div", { style: { color: _.isBot ? "var(--frost-hi)" : "#f8fafc", marginTop: 2 }, children: [
              _.playerName.slice(0, 12),
              " @(",
              _.x,
              ",",
              _.y,
              ") ",
              _.hp,
              "/",
              _.maxHp,
              _.botState ? ` [${_.botState.mode}:${_.botState.objective?.kind ?? "none"} s=${_.botState.stuckCount} rej=${_.botState.rejects ?? 0} pf=${_.botState.pathFails ?? 0}${_.personality ? ` ${_.personality}` : ""}${_.botState.orderId ? " ord" : ""}]` : "",
              _.botState?.lastDecisionReason ? /* @__PURE__ */ e.jsx("div", { style: { opacity: 0.7, paddingLeft: 8 }, children: _.botState.lastDecisionReason.slice(0, 70) }) : null,
              u.intents[S] ? ` ->${u.intents[S].label}` : ""
            ] }, S) : null;
          })
        ]
      }
    ),
    s && V && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: () => xe(!1), children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", onClick: (S) => S.stopPropagation(), children: [
      /* @__PURE__ */ e.jsxs("h3", { style: { margin: 0, color: "var(--blood-hi)" }, children: [
        /* @__PURE__ */ e.jsx(C, { name: "warning", size: 20 }),
        " Jump into the Chasm?"
      ] }),
      /* @__PURE__ */ e.jsxs("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: [
        "You are not levitating! Jumping drops you to Floor ",
        Us(s.state) + 1,
        " for ~35% max HP fall damage and bleeding."
      ] }),
      /* @__PURE__ */ e.jsx("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: s.previewFall() }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", children: [
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-danger",
            onClick: () => {
              xe(!1), s.fallIntoChasm(), ge();
            },
            children: "Jump Down"
          }
        ),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => xe(!1), children: "Cancel" })
      ] })
    ] }) }),
    s && a && !u && a.status === "playing" && a.hasAmulet && !a.ascending && o === "none" && /* @__PURE__ */ e.jsx(
      Go,
      {
        offer: s.crownOffer(),
        onChoose: (S) => {
          S === "climb" ? s.beginAmuletAscent() : s.claimAmuletVictory(S), ge();
        }
      }
    ),
    a && s && a.status === "dead" && !qe && !u?.match && !v.reduceMotion && v.animMode !== "instant" && /* @__PURE__ */ e.jsx(Yo, { state: a, onDone: () => ne(!0) }),
    a && s && a.status === "victory" && a.ending && !qe && !u?.match && /* @__PURE__ */ e.jsx(
      Vo,
      {
        state: a,
        still: v.reduceMotion || v.animMode === "instant",
        onDone: () => ne(!0)
      }
    ),
    a && s && a.status !== "playing" && qe && o === "none" && !u?.match && /* @__PURE__ */ e.jsx(
      Zo,
      {
        state: a,
        eng: s,
        settlement: Oe,
        bestItem: ys,
        prefs: v,
        coopState: u,
        coopServerUrl: y,
        aside: b ? { what: W(b), onBack: () => void U() } : void 0,
        onEndless: yn,
        onEndlessRush: os,
        onCoopEndless: vs,
        onAgain: () => Ae(a.hero.heroClass),
        onReplay: () => mn(a.config) ? oe(un(a.config)) : Ae(a.hero.heroClass, a.config.challenges, a.config.seed),
        onPractice: (S) => Ae(a.hero.heroClass, [], void 0, a.config.difficulty, 0, 25, !1, !1, {
          practice: S
        }),
        onNewRun: () => c("classSelect"),
        onJournal: () => c("journal"),
        onOpenRoomResults: ks ? () => {
          ne(!1), ks();
        } : void 0,
        onToast: Rs
      }
    )
  ] });
};
export {
  Ad as PromptHost
};
