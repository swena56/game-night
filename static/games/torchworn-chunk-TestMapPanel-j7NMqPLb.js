<<<<<<<< HEAD:static/games/torchworn-chunk-TestMapPanel-j7NMqPLb.js
import { r as k, j as e, R as F } from "./torchworn-chunk-react-XGxoARbO.js";
import { d1 as B, eX as G, ec as y, eY as W, eZ as M, e_ as H, ej as L, e$ as D, f0 as X, f1 as Y, f2 as q, f3 as U, f4 as K, f5 as V, f6 as J, f7 as Q, f8 as Z, f9 as I, fa as P, fb as tt, fc as et, fd as _, fe as O, ff as st, fg as at, eO as ot, fh as lt, fi as nt, fj as it, eI as rt, fk as dt, fl as ct, b0 as ht, az as T, U as N, fm as pt, bb as ut, fn as mt } from "./torchworn-chunk-gameNightEntry-C2z0W-8K.js";
========
import { r as k, j as e, R as F } from "./shattered-chunk-react-XGxoARbO.js";
import { d1 as B, eX as G, ec as y, eY as W, eZ as M, e_ as H, ej as L, e$ as D, f0 as X, f1 as Y, f2 as q, f3 as U, f4 as K, f5 as V, f6 as J, f7 as Q, f8 as Z, f9 as I, fa as P, fb as tt, fc as et, fd as _, fe as O, ff as st, fg as at, eO as ot, fh as lt, fi as nt, fj as it, eI as rt, fk as dt, fl as ct, b0 as ht, az as T, U as N, fm as pt, bb as ut, fn as mt } from "./shattered-chunk-gameNightEntry-DPpmR1q2.js";
>>>>>>>> origin/torchworn-1.11.1-proof:static/games/shattered-chunk-TestMapPanel-CSrSznvH.js
const z = {
  "#": y.Wall,
  ".": y.Floor,
  "+": y.DoorClosed,
  "'": y.DoorOpen,
  "~": y.Water,
  '"': y.HighGrass,
  O: y.Pillar,
  B: y.Crate
};
function v(t, n, l = {}) {
  const p = new B({ seed: l.seed ?? "ECO", difficulty: "normal", heroClass: l.heroClass ?? "warrior", maxDepth: 25 });
  p.skipStartBoon(), p.debugLoadTestMap(l.depth ?? 1);
  const r = p.getFloor(), c = G(r.depth, r.seed).tiles[r.width + 1];
  r.torches = [], r.sconces = [], r.chests = [], r.shopItems = [], r.merchant = void 0, r.groundItems = [], r.enemies = [], r.barrels = [], r.tiles = r.tiles.map(() => ({ ...c, type: y.Wall, roomId: -1, explored: !1, visible: !1 }));
  const i = /* @__PURE__ */ new Map();
  t.forEach((x, s) => [...x].forEach((a, h) => {
    const d = r.tiles[(s + 1) * r.width + h + 1];
    d.type = z[a] ?? y.Floor, d.type !== y.Wall && (d.roomId = 0), a in z || i.set(a, { x: h + 1, y: s + 1 });
  }));
  const m = (x) => {
    const s = i.get(x);
    if (!s) throw new Error(`No mark ${x} on this map`);
    return s;
  }, j = p.state.hero;
  Object.assign(j, m("@")), j.hp = j.maxHp = 200, j.torchStance = l.torch ?? "bright";
  const u = {};
  for (const x of n) {
    const s = m(x.mark), a = W(x.kind, `eco-${x.mark}`, s.x, s.y, "normal");
    a.aiState = x.state ?? "wandering", a.alerted = !1, a.targetX = null, a.targetY = null, r.enemies.push(a), u[x.mark] = a;
  }
  return p.debugResync(), { eng: p, floor: r, foes: u, at: m };
}
function A(t) {
  return Object.entries(t.foes).map(([n, l]) => l.hp <= 0 ? `${n} ${l.kind}: dead` : `${n} ${l.kind} (${l.x},${l.y}) ${M(l)}${l.aiState === "sleeping" ? ", asleep" : ""}${l.targetX !== null ? ` -> (${l.targetX},${l.targetY})` : ""} hp ${l.hp}`).join("; ");
}
function S(t, n, l = () => t.eng.waitTurn()) {
  const p = [`start: ${A(t)}`];
  for (let r = 0; r < n; r++)
    l(r), p.push(`turn ${r + 1}: ${A(t)}`);
  return p;
}
const ft = [
  "###################",
  "#......#..........#",
  "#......#..........#",
  "#...@..+....a.....#",
  "#......#..........#",
  "#......#.......b..#",
  "###################"
], bt = [
  "##################",
  "########.........#",
  "########..a......#",
  "#....@....b......#",
  "########..c......#",
  "########.........#",
  "##################"
], xt = [
  "############",
  "#..........#",
  "#......a...#",
  "#.@.....b..#",
  "#..........#",
  "############"
], gt = [
  {
    id: "next-room",
    what: "A fight behind a shut door brings a guard to look, without telling it who is there",
    run: () => {
      const t = v(ft, [{ mark: "a", kind: "prison_guard" }, { mark: "b", kind: "golem" }]);
      return { stage: t, lines: S(t, 8, (n) => n === 0 ? t.eng.debugNoise(t.at("@").x, t.at("@").y, 12) : t.eng.waitTurn()) };
    }
  },
  {
    id: "torch-out",
    what: "The same walk past the same guard: seen with a torch, missed without one",
    run: () => {
      const t = ["##########", "#........#", "#@.....a.#", "#........#", "##########"], n = v(t, [{ mark: "a", kind: "prison_guard" }]), l = v(t, [{ mark: "a", kind: "prison_guard" }], { torch: "doused" });
      return { stage: l, lines: ["torch bright", ...S(n, 3), "torch out", ...S(l, 3)] };
    }
  },
  {
    id: "dark-hunters",
    what: "In the dark a bat finds you by echo and a guard does not",
    run: () => {
      const t = v(["###########", "#.........#", "#a...@...b#", "#.........#", "###########"], [{ mark: "a", kind: "bat" }, { mark: "b", kind: "prison_guard" }], { torch: "doused" });
      return { stage: t, lines: S(t, 3) };
    }
  },
  {
    id: "corridor-mouth",
    what: "A pack will not file into a passage after you while it is unhurt, and runs out of patience",
    run: () => {
      const t = v(bt, [{ mark: "a", kind: "rat" }, { mark: "b", kind: "rat" }, { mark: "c", kind: "rat" }], { depth: 6 });
      for (const n of Object.values(t.foes)) Object.assign(n, { aiState: "hunting", awareness: 100, targetX: t.at("@").x, targetY: t.at("@").y });
      return { stage: t, lines: S(t, 10) };
    }
  },
  {
    id: "cover-the-caster",
    what: "A guard stands between you and the one doing the mending",
    run: () => {
      const t = v(xt, [{ mark: "a", kind: "prison_guard" }, { mark: "b", kind: "gilded_chaplain" }], { depth: 7 });
      t.foes.a.oozeCooldown = 9;
      for (const n of Object.values(t.foes)) Object.assign(n, { aiState: "hunting", awareness: 100, targetX: t.at("@").x, targetY: t.at("@").y });
      return { stage: t, lines: S(t, 5) };
    }
  }
], E = {
  unaware: "#64748b",
  suspicious: "#fde047",
  investigating: "#fb923c",
  engaged: "#ef4444",
  searching: "#c084fc",
  disengaged: "#38bdf8"
}, yt = (t) => {
  const n = V(t), l = [t.oozeCooldown > 0 ? `special in ${t.oozeCooldown}` : "", (t.moveCooldown ?? 0) > 0 ? `move in ${t.moveCooldown}` : "", t.windup ? "winding up" : ""].filter(Boolean).join(", ");
  return `
    ${J(t.kind)}${n ? `: ${n.act} (${n.why}) ${Object.entries(n.scores).map(([p, r]) => `${p} ${r}`).join(", ")}` : ""}${l ? `; ${l}` : ""}`;
}, b = 7, jt = ({ engine: t }) => {
  const n = k.useRef(null), [l, p] = k.useState("light"), [r, c] = k.useState(null), i = t.getFloor(), m = t.state.hero, j = i.enemies.filter((a) => a.hp > 0 && !a.isAlly), u = H(i).at(-1);
  k.useEffect(() => {
    const a = n.current?.getContext("2d");
    if (!a) return;
    a.fillStyle = "#05070b", a.fillRect(0, 0, i.width * b, i.height * b);
    for (let d = 0; d < i.height; d++)
      for (let $ = 0; $ < i.width; $++) {
        const f = i.tiles[d * i.width + $];
        if (f.type !== y.Void) {
          if (L(f.type)) a.fillStyle = "#1e293b";
          else if (l === "light") {
            const o = D(i, $, d, { hero: m }).brightness;
            a.fillStyle = `rgb(${Math.round(24 + o * 231)},${Math.round(24 + o * 190)},${Math.round(32 + o * 90)})`;
          } else if (l === "noise") {
            const o = u ? u.field[d * i.width + $] : 9999;
            a.fillStyle = u && o <= u.radius ? `rgba(56,189,248,${1 - o / (u.radius + 1) * 0.85})` : "#0f172a";
          } else
            a.fillStyle = f.fire > 0 ? "#f97316" : f.toxicGas > 0.35 ? "#65a30d" : (f.oil ?? 0) > 0 ? "#a16207" : f.type === y.Ice ? "#a5c9dc" : f.type === y.Water ? "#0369a1" : f.type === y.Lava ? "#b91c1c" : "#334155";
          a.fillRect($ * b, d * b, b, b);
        }
      }
    const h = (d) => d * b + b / 2;
    a.fillStyle = "rgba(163,230,53,0.55)";
    for (const d of i.scent ?? []) a.fillRect(d % i.width * b + 2, Math.floor(d / i.width) * b + 2, b - 4, b - 4);
    a.fillStyle = "#be123c";
    for (const d of i.carrion ?? []) a.fillRect(d.x * b + 1, d.y * b + 1, b - 2, b - 2);
    for (const d of j) {
      const $ = E[M(d)];
      d.targetX !== null && d.targetY !== null && (a.strokeStyle = $, a.beginPath(), a.moveTo(h(d.x), h(d.y)), a.lineTo(h(d.targetX), h(d.targetY)), a.stroke()), d.homeX !== void 0 && d.homeY !== void 0 && (a.strokeStyle = "rgba(148,163,184,0.6)", a.strokeRect(d.homeX * b + 1, d.homeY * b + 1, b - 2, b - 2)), a.fillStyle = $, a.beginPath(), a.arc(h(d.x), h(d.y), b / 2, 0, 7), a.fill();
    }
    a.fillStyle = "#f8fafc", a.beginPath(), a.arc(h(m.x), h(m.y), b / 2, 0, 7), a.fill();
  });
  const x = { padding: "2px 6px", fontSize: "var(--spd-fs-sm)" }, s = [...j].sort((a, h) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(h.x - m.x, h.y - m.y)).slice(0, 8);
  return /* @__PURE__ */ e.jsxs("div", { "data-testid": "eco-panel", style: { marginTop: 8 }, children: [
    /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", gap: 4, flexWrap: "wrap", alignItems: "center" }, children: [
      /* @__PURE__ */ e.jsx("b", { children: "Ecosystem" }),
      ["light", "noise", "ground"].map((a) => /* @__PURE__ */ e.jsx("button", { className: `spd-btn${l === a ? " spd-btn-accent" : ""}`, style: x, "aria-pressed": l === a, "data-testid": `eco-${a}`, onClick: () => p(a), children: a }, a))
    ] }),
    /* @__PURE__ */ e.jsx("canvas", { ref: n, width: i.width * b, height: i.height * b, style: { width: "100%", marginTop: 5, imageRendering: "pixelated" }, "aria-label": "Developer map of light, noise and what each foe knows" }),
    /* @__PURE__ */ e.jsxs("pre", { "data-testid": "eco-readout", style: { margin: "5px 0 0", whiteSpace: "pre-wrap", fontSize: "var(--spd-fs-xs)" }, children: [
      `${j.length} foes, ${j.filter((a) => a.aiState !== "sleeping").length} awake; stir ${(i.stir ?? 0).toFixed(1)}/${X}, feuds ${i.feuds ?? 0}/${Y}, bodies ${i.carrion?.length ?? 0}
`,
      `you are ${q(i, m) ? "given away by the light here" : "only as visible as your torch"}
`,
      u ? `last noise (${u.x},${u.y}) carried ${u.radius}, brought ${u.heard.length}
` : `no noise yet
`,
      s.map((a) => {
        const h = M(a);
        return `${a.name} (${a.x},${a.y}) ${a.aiState === "sleeping" ? "asleep" : h} ${a.awareness ?? 0}%${a.targetX !== null ? ` -> (${a.targetX},${a.targetY})` : ""}${a.search ? ` ${a.search.left}t left` : ""} [${U(a.kind) || "plain senses"}]${yt(a)}`;
      }).join(`
`)
    ] }),
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", gap: 4, flexWrap: "wrap", marginTop: 5 }, children: gt.map((a) => /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", style: x, title: a.what, onClick: () => c(a.run().lines), children: [
      "▶ ",
      a.id
    ] }, a.id)) }),
    r && /* @__PURE__ */ e.jsx("pre", { "data-testid": "eco-scenario", style: { margin: "5px 0 0", whiteSpace: "pre-wrap", fontSize: "var(--spd-fs-xs)" }, children: r.join(`
`) }),
    /* @__PURE__ */ e.jsx("div", { style: { fontSize: "var(--spd-fs-xs)" }, children: Object.keys(E).map((a) => /* @__PURE__ */ e.jsxs("span", { style: { color: E[a], marginRight: 6 }, children: [
      "● ",
      K[a].label.split(":")[0].split(" —")[0]
    ] }, a)) })
  ] });
}, $t = ["weapon", "armor", "ring"];
function wt(t) {
  const n = t.state.hero, l = t.getFloor(), p = Object.keys(I).map((i) => ({ k: i, v: P(n, i, { floor: l }), base: P({ ...n, equipment: { weapon: null, armor: null, ring: null } }, i) })).filter((i) => i.v !== i.base).map((i) => `${i.k} ${+i.v.toFixed(3)}${I[i.k].includes(i.v) ? " (limit)" : ""}`), r = n.gear, c = Object.entries(r?.rest ?? {}).map(([i, m]) => `${i} ${m}`);
  return `light: ${tt(l, n)}
${p.join(", ") || "nothing at work without a foe"}
resting: ${c.join(", ") || "none"}${r?.charged ? `, charged ${r.charged}` : ""}`;
}
const kt = ({ engine: t, onRefresh: n }) => {
  const l = Q(t.state.hero).map((p) => p.id);
  return /* @__PURE__ */ e.jsxs("details", { style: { marginTop: 8 }, "data-testid": "dev-gear", children: [
    /* @__PURE__ */ e.jsx("summary", { children: /* @__PURE__ */ e.jsx("b", { children: "Gear properties" }) }),
    $t.map((p) => {
      const r = Z.filter((i) => (i.slot === p || i.slot === "any" && p !== "ring") && i.tier !== "mythic"), c = t.state.hero.equipment[p]?.affixes ?? [];
      return /* @__PURE__ */ e.jsxs("fieldset", { style: { border: 0, padding: 0, margin: "4px 0" }, children: [
        /* @__PURE__ */ e.jsx("legend", { children: p }),
        r.map((i) => /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: `spd-btn${c.includes(i.id) ? " spd-btn-accent" : ""}`,
            style: { padding: "1px 5px", margin: 1, fontSize: "var(--spd-fs-xs)" },
            "aria-pressed": c.includes(i.id),
            title: `${i.text}${i.drawback ? ` Price: ${i.drawback}` : ""}`,
            onClick: () => {
              t.debugWearProperties(p, c.includes(i.id) ? c.filter((m) => m !== i.id) : [...c, i.id]), n();
            },
            children: [
              i.icon,
              " ",
              i.name
            ]
          },
          i.id
        ))
      ] }, p);
    }),
    /* @__PURE__ */ e.jsxs("pre", { style: { margin: 0, whiteSpace: "pre-wrap", fontSize: "var(--spd-fs-xs)" }, children: [
      l.join(", ") || "plain gear",
      `
`,
      wt(t)
    ] })
  ] });
}, vt = Object.keys(_), C = { padding: "1px 5px", margin: 1, fontSize: "var(--spd-fs-xs)" }, R = (t) => ({ turn: t, dealt: 0, taken: 0, by: {}, log: [] }), St = ({ engine: t }) => {
  const n = t.getFloor(), l = lt(n), p = n.enemies.find((s) => s.isBoss && s.hp > 0), r = t.state.hero;
  if (!l) return null;
  const c = 11, i = p?.windup?.tiles ?? [], m = i.length ? nt(n, r, i) ?? [] : [], j = p ? it(n, p.x, p.y, r.x, r.y, { avoidHazards: !1, allowGoalOccupied: !0 }) : [], u = (s) => `${(s.x - l.x + 0.5) * c},${(s.y - l.y + 0.5) * c}`, x = [];
  for (let s = l.y; s < l.y + l.h; s++)
    for (let a = l.x; a < l.x + l.w; a++) {
      const h = n.tiles[s * n.width + a], d = h.type === y.Lava ? "#b45309" : h.type === y.Water ? "#155e75" : L(h.type) ? "#78716c" : rt(h.type, !1) ? dt(n, a, s) ? "#57461f" : "#1c1a26" : "#111";
      x.push(/* @__PURE__ */ e.jsx("rect", { x: (a - l.x) * c, y: (s - l.y) * c, width: c - 1, height: c - 1, fill: h.fire > 0 ? "#ea580c" : d }, `${a},${s}`));
    }
  return /* @__PURE__ */ e.jsxs("svg", { width: l.w * c, height: l.h * c, role: "img", "aria-label": "Arena: lit ground, marked tiles, paths", "data-testid": "boss-lab-map", style: { display: "block", margin: "4px 0" }, children: [
    x,
    i.map((s) => /* @__PURE__ */ e.jsx("rect", { x: (s.x - l.x) * c + 1, y: (s.y - l.y) * c + 1, width: c - 3, height: c - 3, fill: "none", stroke: "#f87171", strokeWidth: 1.5 }, `m${s.x},${s.y}`)),
    p && j.length > 0 && /* @__PURE__ */ e.jsx("polyline", { points: [p, ...j].map(u).join(" "), fill: "none", stroke: "#c084fc", strokeDasharray: "2 2" }),
    m.length > 0 && /* @__PURE__ */ e.jsx("polyline", { points: [r, ...m].map(u).join(" "), fill: "none", stroke: "#4ade80", strokeWidth: 2 }),
    n.enemies.filter((s) => s.hp > 0).map((s) => /* @__PURE__ */ e.jsx("circle", { cx: (s.x - l.x + 0.5) * c, cy: (s.y - l.y + 0.5) * c, r: s.isBoss ? 4.5 : 3, fill: s.isBoss ? "#ef4444" : "#fb923c" }, s.id)),
    /* @__PURE__ */ e.jsx("circle", { cx: (r.x - l.x + 0.5) * c, cy: (r.y - l.y + 0.5) * c, r: 4, fill: "#60a5fa" })
  ] });
}, Ct = ({ engine: t, onRefresh: n }) => {
  const [l, p] = F.useState(""), r = F.useRef(R(t.state.turn));
  F.useEffect(() => t.events.subscribe((s) => {
    const a = r.current, h = (d) => {
      a.log = [...a.log.slice(-39), `${t.state.turn} ${d}`];
    };
    s.type === "damage" ? s.targetId === t.state.hero.id ? (a.taken += s.amount, a.by[s.source] = (a.by[s.source] ?? 0) + s.amount, h(`-${s.amount} from ${s.source}`)) : a.dealt += s.amount : s.type === "boss_telegraph" ? h(`${s.stage === 1 ? "announces" : "holds"} ${s.label ?? ""} (${s.turns ?? 1})`) : s.type === "boss_attack" ? h(`${s.move}: ${s.result}`) : s.type === "boss_phase" && h(`stage ${s.phase}`);
  }), [t]);
  const c = t.getFloor().enemies.find((s) => s.isBoss && s.hp > 0), i = c && et(c.kind) ? c.kind : void 0, m = (s) => () => {
    p(s() ?? ""), n();
  }, j = c ? t.debugBossChoices() : [], u = r.current, x = Math.max(1, t.state.turn - u.turn);
  return /* @__PURE__ */ e.jsxs("details", { style: { marginTop: 8 }, "data-testid": "dev-boss-lab", children: [
    /* @__PURE__ */ e.jsx("summary", { children: /* @__PURE__ */ e.jsx("b", { children: "Encounter laboratory" }) }),
    /* @__PURE__ */ e.jsx("div", { children: vt.map((s, a) => /* @__PURE__ */ e.jsx("button", { className: "spd-btn", style: C, "data-testid": `boss-lab-${s}`, onClick: m(() => {
      t.debugVisitBoss((a + 1) * 5), r.current = R(t.state.turn);
    }), children: s.replace(/_/g, " ") }, s)) }),
    c && i && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("div", { children: [
        [2, 3].map((s) => /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", style: C, onClick: m(() => t.debugBossStage(s)), children: [
          "Stage ",
          s
        ] }, s)),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", style: C, onClick: m(() => {
          for (const s of ct(t.getFloor())) s.lit = !s.lit;
          t.debugResync();
        }), children: "Flip sconces" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", style: C, onClick: m(() => {
          t.waitTurn();
        }), children: "Wait" })
      ] }),
      /* @__PURE__ */ e.jsx("div", { children: _[i].attacks.map((s) => /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", style: C, title: O[s].counter, "data-testid": `boss-lab-do-${s}`, onClick: m(() => t.debugBossAttack(s)), children: [
        O[s].icon,
        " ",
        O[s].name
      ] }, s)) }),
      /* @__PURE__ */ e.jsx("div", { children: st.filter((s) => s.boss === i).map((s) => {
        const a = at(t.getFloor(), s.id), h = (t.getFloor().ties?.ids ?? []).filter((d) => d !== s.id);
        return /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", style: C, "aria-pressed": a, title: s.text, "data-testid": `boss-lab-tie-${s.id}`, onClick: m(() => t.debugBossTies(a ? h : [...h, s.id])), children: [
          a ? "✓ " : "",
          s.icon,
          " ",
          s.label
        ] }, s.id);
      }) }),
      l && /* @__PURE__ */ e.jsxs("div", { role: "status", children: [
        "Can't: ",
        l
      ] }),
      /* @__PURE__ */ e.jsx(St, { engine: t }),
      /* @__PURE__ */ e.jsxs("pre", { style: { margin: 0, whiteSpace: "pre-wrap", fontSize: "var(--spd-fs-xs)" }, "data-testid": "boss-lab-read", children: [
        `stage ${c.bossPhase ?? 1}, hp ${c.hp}/${c.maxHp}, next attack in ${c.moveCooldown ?? 0}, open ${c.recoveryTurns ?? 0}
`,
        `ward ${c.stageWard ? c.stageWard.turns : "none"}; ${ot(t.getFloor(), c).map((s) => `${s.label} x${s.mult}`).join(", ") || "no conditions"}
`,
        `counters ${JSON.stringify(c.tally ?? {})}
`,
        j.map((s) => `${s.why === null ? "ok " : "-  "}${s.name}${s.why === null ? ` ${s.tiles.length} tiles, ${s.turns} turns` : `: ${s.why}`}`).join(`
`),
        `

${x} turns: dealt ${u.dealt} (${(u.dealt / x).toFixed(1)}/turn), took ${u.taken}
`,
        Object.entries(u.by).sort((s, a) => a[1] - s[1]).map(([s, a]) => `  ${a} ${s}`).join(`
`),
        `
${u.log.slice(-12).join(`
`)}`
      ] })
    ] })
  ] });
}, Tt = [
  [1, "Cisterns (1)"],
  [6, "Gaol (6)"],
  [11, "Warren (11)"],
  [16, "Underhold (16)"],
  [21, "Sanctum (21)"]
];
function Nt(t, n, l, p) {
  for (let r = 0; r < n.count; r++)
    t.debugSpawnEnemyAt(n.kind, l, p, { elite: n.elite || void 0, asleep: n.asleep, ally: n.ally });
}
function Ft(t) {
  const n = t.state.hero, l = pt(t.getFloor(), n), p = l.light.sources.map((r) => `${r.kind} ${r.brightness.toFixed(2)}/${r.comfort.toFixed(2)}`).join(", ") || "none";
  return `${l.band}: light ${l.light.brightness.toFixed(2)}, comfort ${l.light.comfort.toFixed(2)}
${p}
sanity ${ut(n).toFixed(1)} ${l.rate >= 0 ? "+" : ""}${l.rate.toFixed(2)}/turn (${l.reason})
grace ${l.grace}, dark turns ${n.darkTurns ?? 0}, comfort left ${mt(t.getFloor(), n).toFixed(0)}
notice ${(n.hollowNotice ?? 0).toFixed(0)} (stage ${n.hollowStage ?? 0})`;
}
const Mt = ({ engine: t, spec: n, onSpec: l, placement: p, onPlacement: r, onRefresh: c, onClose: i }) => {
  const [m, j] = k.useState(!1);
  k.useEffect(() => {
    t.debugGodMode = !0, c();
  }, [t]);
  const u = (o) => l({ ...n, ...o }), x = k.useMemo(() => {
    const o = /* @__PURE__ */ new Map();
    for (const g of Object.values(ht)) {
      const w = o.get(g.category) ?? [];
      w.push({ id: g.templateId, name: g.name }), o.set(g.category, w);
    }
    return [...o.entries()].sort((g, w) => g[0].localeCompare(w[0]));
  }, []), s = k.useMemo(
    () => Object.keys(T).sort((o, g) => T[o].name.localeCompare(T[g].name)),
    []
  ), a = t.state.hero, h = (o) => () => {
    o(), c();
  }, d = { display: "flex", gap: 4, flexWrap: "wrap", alignItems: "center", marginTop: 5 }, $ = { maxWidth: 190, padding: "3px 4px", fontSize: "var(--spd-fs-md)" }, f = (o = !1) => `spd-btn${o ? " spd-btn-accent" : ""}`;
  return /* @__PURE__ */ e.jsxs(
    "div",
    {
      className: "spd-card",
      "data-testid": "test-map-panel",
      onClick: (o) => o.stopPropagation(),
      onPointerDown: (o) => o.stopPropagation(),
      style: {
        position: "absolute",
        right: 8,
        top: 112,
        zIndex: 44,
        width: m ? "auto" : 290,
        padding: "6px 8px",
        fontSize: "var(--spd-fs-md)",
        background: "rgba(10, 12, 16, 0.92)",
        pointerEvents: "auto",
        maxHeight: "calc(100vh - 130px)",
        overflowY: "auto"
      },
      children: [
        /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }, children: [
          /* @__PURE__ */ e.jsxs("strong", { children: [
            /* @__PURE__ */ e.jsx(N, { name: "potion", size: 14 }),
            " Test map (dev)"
          ] }),
          /* @__PURE__ */ e.jsxs("span", { style: { display: "flex", gap: 4 }, children: [
            /* @__PURE__ */ e.jsx("button", { className: "spd-btn", style: { padding: "1px 6px" }, onClick: () => j((o) => !o), "aria-label": m ? "Expand test panel" : "Fold test panel", children: m ? "▸" : "▾" }),
            /* @__PURE__ */ e.jsx("button", { className: "spd-btn", style: { padding: "1px 6px" }, onClick: i, "aria-label": "Close test panel", children: /* @__PURE__ */ e.jsx(N, { name: "close", size: 14 }) })
          ] })
        ] }),
        !m && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("div", { style: d, children: Tt.map(([o, g]) => /* @__PURE__ */ e.jsx("button", { className: f(t.state.currentDepth === o), style: { padding: "2px 6px", fontSize: "var(--spd-fs-sm)" }, onClick: h(() => t.debugLoadTestMap(o)), children: g }, o)) }),
          /* @__PURE__ */ e.jsxs("div", { style: { ...d, marginTop: 8 }, children: [
            /* @__PURE__ */ e.jsx("b", { children: "Monster" }),
            /* @__PURE__ */ e.jsx("select", { "aria-label": "Monster", className: "spd-btn", style: $, value: n.kind, onChange: (o) => u({ kind: o.target.value }), children: s.map((o) => /* @__PURE__ */ e.jsxs("option", { value: o, children: [
              T[o].name,
              T[o].isBoss ? " (boss)" : ""
            ] }, o)) })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { style: d, children: [
            /* @__PURE__ */ e.jsx("select", { "aria-label": "How many", className: "spd-btn", style: $, value: n.count, onChange: (o) => u({ count: Number(o.target.value) }), children: [1, 2, 3, 5, 8].map((o) => /* @__PURE__ */ e.jsxs("option", { value: o, children: [
              "×",
              o
            ] }, o)) }),
            /* @__PURE__ */ e.jsxs("select", { "aria-label": "Elite affix", className: "spd-btn", style: $, value: n.elite, onChange: (o) => u({ elite: o.target.value }), children: [
              /* @__PURE__ */ e.jsx("option", { value: "", children: "normal" }),
              ["vampiric", "explosive", "swift", "shielded"].map((o) => /* @__PURE__ */ e.jsxs("option", { value: o, children: [
                "elite: ",
                o
              ] }, o))
            ] }),
            /* @__PURE__ */ e.jsxs("label", { children: [
              /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: n.asleep, onChange: (o) => u({ asleep: o.target.checked }) }),
              " asleep"
            ] }),
            /* @__PURE__ */ e.jsxs("label", { children: [
              /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: n.ally, onChange: (o) => u({ ally: o.target.checked }) }),
              " ally"
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { style: d, children: [
            /* @__PURE__ */ e.jsx("button", { className: f(), onClick: h(() => Nt(t, n, a.x, a.y - 2)), children: "Spawn near me" }),
            /* @__PURE__ */ e.jsx("button", { className: f(p?.what === "enemy"), onClick: () => r(p?.what === "enemy" ? null : { what: "enemy" }), children: p?.what === "enemy" ? "Tap a tile…" : "Place by tap" })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { style: { ...d, marginTop: 8 }, children: [
            /* @__PURE__ */ e.jsx("b", { children: "Item" }),
            /* @__PURE__ */ e.jsx("select", { "aria-label": "Item", className: "spd-btn", style: $, value: n.item, onChange: (o) => u({ item: o.target.value }), children: x.map(([o, g]) => /* @__PURE__ */ e.jsx("optgroup", { label: o, children: g.map((w) => /* @__PURE__ */ e.jsx("option", { value: w.id, children: w.name }, w.id)) }, o)) })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { style: d, children: [
            /* @__PURE__ */ e.jsx("select", { "aria-label": "Upgrade level", className: "spd-btn", style: $, value: n.level, onChange: (o) => u({ level: Number(o.target.value) }), children: [0, 1, 2, 3, 5, 10].map((o) => /* @__PURE__ */ e.jsxs("option", { value: o, children: [
              "+",
              o
            ] }, o)) }),
            /* @__PURE__ */ e.jsx("select", { "aria-label": "Quantity", className: "spd-btn", style: $, value: n.qty, onChange: (o) => u({ qty: Number(o.target.value) }), children: [1, 3, 10, 100].map((o) => /* @__PURE__ */ e.jsxs("option", { value: o, children: [
              "qty ",
              o
            ] }, o)) })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { style: d, children: [
            /* @__PURE__ */ e.jsx("button", { className: f(), onClick: h(() => t.debugSpawnItem(n.item, n.level)), children: "To bag" }),
            /* @__PURE__ */ e.jsx("button", { className: f(), onClick: h(() => t.debugDropItemAt(n.item, a.x, a.y, n.level, n.qty)), children: "Drop at feet" }),
            /* @__PURE__ */ e.jsx("button", { className: f(p?.what === "item"), onClick: () => r(p?.what === "item" ? null : { what: "item" }), children: p?.what === "item" ? "Tap a tile…" : "Place by tap" })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { style: { ...d, marginTop: 8 }, children: [
            /* @__PURE__ */ e.jsxs("button", { className: f(), onClick: h(() => t.debugFullHeal()), children: [
              /* @__PURE__ */ e.jsx(N, { name: "heart", size: 14 }),
              " Heal"
            ] }),
            /* @__PURE__ */ e.jsxs("button", { className: f(t.debugGodMode), "aria-pressed": t.debugGodMode, onClick: h(() => {
              t.debugGodMode = !t.debugGodMode;
            }), children: [
              /* @__PURE__ */ e.jsx(N, { name: "shield", size: 14 }),
              " God ",
              t.debugGodMode ? "on" : "off"
            ] }),
            /* @__PURE__ */ e.jsxs("button", { className: f(), onClick: h(() => t.debugClearEnemies()), children: [
              /* @__PURE__ */ e.jsx(N, { name: "trash", size: 14 }),
              " Clear monsters"
            ] }),
            /* @__PURE__ */ e.jsx("button", { className: f(), onClick: h(() => t.debugLoadTestMap(t.state.currentDepth)), children: "↺ Reset map" })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { style: { ...d, marginTop: 8 }, children: [
            /* @__PURE__ */ e.jsx("b", { children: "Darkness" }),
            [100, 70, 50, 30, 10].map((o) => /* @__PURE__ */ e.jsx("button", { className: f(), style: { padding: "2px 6px" }, "data-testid": `dev-sanity-${o}`, onClick: h(() => t.debugSetSanity(o)), children: o }, o))
          ] }),
          /* @__PURE__ */ e.jsxs("div", { style: d, children: [
            /* @__PURE__ */ e.jsx("button", { className: f(), "data-testid": "dev-torch-out", onClick: h(() => t.debugSetTorch(0)), children: "Torch out" }),
            /* @__PURE__ */ e.jsx("button", { className: f(), "data-testid": "dev-torch-dying", onClick: h(() => t.debugSetTorch(26)), children: "Dying" }),
            /* @__PURE__ */ e.jsx("button", { className: f(), onClick: h(() => t.debugSetTorch(450)), children: "Full" })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { style: d, children: [
            [10, 50, 150].map((o) => /* @__PURE__ */ e.jsxs("button", { className: f(), "data-testid": `dev-pass-${o}`, onClick: h(() => t.debugPassTurns(o)), children: [
              "Pass ",
              o
            ] }, o)),
            [["strange", t.getFloor().strange], ["echo", t.getFloor().echoes?.[0]], ["veiled", t.getFloor().veiled], ["way", t.getFloor().ways?.[0]], ["sign", t.getFloor().signs?.[0]]].map(([o, g]) => g && /* @__PURE__ */ e.jsxs("button", { className: f(), "data-testid": `dev-go-${o}`, onClick: h(() => t.debugGoToRoom(t.getFloor().tiles["fy" in g ? g.fy * t.getFloor().width + g.fx : g.y * t.getFloor().width + g.x].roomId)), children: [
              "Go: ",
              o
            ] }, o)),
            /* @__PURE__ */ e.jsx("button", { className: f(), "data-testid": "dev-hollow-stalk", onClick: h(() => t.debugSummonHollow("stalk")), children: "Hollow follows" }),
            /* @__PURE__ */ e.jsx("button", { className: f(), "data-testid": "dev-hollow-hunt", onClick: h(() => t.debugSummonHollow("hunt")), children: "Hollow hunts" })
          ] }),
          /* @__PURE__ */ e.jsx("pre", { "data-testid": "dev-illumination", style: { margin: "5px 0 0", whiteSpace: "pre-wrap", fontSize: "var(--spd-fs-xs)" }, children: Ft(t) }),
          /* @__PURE__ */ e.jsx(Ct, { engine: t, onRefresh: c }),
          /* @__PURE__ */ e.jsx(kt, { engine: t, onRefresh: c }),
          /* @__PURE__ */ e.jsx(jt, { engine: t })
        ] })
      ]
    }
  );
};
export {
  Mt as TestMapPanel,
  Ft as illuminationReadout,
  Nt as spawnEnemies
};
