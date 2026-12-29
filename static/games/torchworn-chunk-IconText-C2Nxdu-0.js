<<<<<<<< HEAD:static/games/torchworn-chunk-IconText-C2Nxdu-0.js
import { j as b } from "./torchworn-chunk-react-XGxoARbO.js";
import { U as m } from "./torchworn-chunk-gameNightEntry-C2z0W-8K.js";
========
import { j as b } from "./shattered-chunk-react-XGxoARbO.js";
import { U as m } from "./shattered-chunk-gameNightEntry-DPpmR1q2.js";
>>>>>>>> origin/torchworn-1.11.1-proof:static/games/shattered-chunk-IconText-Ddh2RRbh.js
const p = {
  warrior: "vanguard",
  mage: "caster",
  rogue: "skirmisher",
  huntress: "marksman",
  cleric: "support",
  duelist: "bladedancer"
}, v = {
  vanguard: { label: "Vanguard", blurb: "Holds the front, steps between foes and fragile allies, takes the blows meant for them." },
  caster: { label: "Caster", blurb: "Keeps distance, saves charges for real threats, and blasts packs it can hit without allies in the way." },
  skirmisher: { label: "Skirmisher", blurb: "Flanks foes an ally is already fighting and slips out before a fight drags on." },
  marksman: { label: "Marksman", blurb: "Keeps a firing lane and shoots the most dangerous foe first." },
  support: { label: "Support", blurb: "Stays near the hurt, shields and heals, and carries spare draughts for the party." },
  bladedancer: { label: "Bladedancer", blurb: "Strikes foes pinned by allies and finishes the wounded." }
};
function S(e) {
  return p[e.heroClass] ?? "vanguard";
}
const f = {
  balanced: {
    label: "Balanced",
    icon: "⚖️",
    blurb: "Adapts: plays safe when the party is hurt, presses on when it is healthy.",
    params: { healAt: 0.45, retreatAt: 0.3, leash: 12, lootRange: 8, regroupAt: 9, engageBonus: 0, escort: 0, gambleAt: 0.7 }
  },
  aggressive: {
    label: "Aggressive",
    icon: "🔥",
    blurb: "Looks for the fight and holds the line longer before backing off.",
    params: { healAt: 0.38, retreatAt: 0.22, leash: 13, lootRange: 7, regroupAt: 10, engageBonus: 4, escort: 0, gambleAt: 0.55 }
  },
  cautious: {
    label: "Cautious",
    icon: "🛡️",
    blurb: "Heals early, backs off sooner and keeps close to the group.",
    params: { healAt: 0.55, retreatAt: 0.4, leash: 7, lootRange: 6, regroupAt: 6, engageBonus: -2, escort: 0, gambleAt: 0.9 }
  },
  explorer: {
    label: "Explorer",
    icon: "🧭",
    blurb: "Scouts side passages and searches for secrets, further from the group.",
    params: { healAt: 0.45, retreatAt: 0.3, leash: 18, lootRange: 8, regroupAt: 16, engageBonus: 0, escort: 0, gambleAt: 0.7 }
  },
  scavenger: {
    label: "Scavenger",
    icon: "🎒",
    blurb: "Goes out of the way for chests, gear and supplies, and shares the spares.",
    params: { healAt: 0.45, retreatAt: 0.32, leash: 12, lootRange: 14, regroupAt: 11, engageBonus: -1, escort: 0, gambleAt: 0.65 }
  },
  guardian: {
    label: "Guardian",
    icon: "🪽",
    blurb: "Sticks by the most vulnerable teammate and fights what threatens them.",
    params: { healAt: 0.45, retreatAt: 0.28, leash: 6, lootRange: 5, regroupAt: 5, engageBonus: 0, escort: 3, gambleAt: 0.8 }
  }
}, R = Object.keys(f), k = {
  follow: { label: "Follow me", icon: "👣", target: "none", turns: 80, hint: "Bots keep close to you and skip far-off loot." },
  regroup: { label: "Regroup", icon: "🚩", target: "none", turns: 40, hint: "Everyone gathers where you stand." },
  hold: { label: "Hold", icon: "✋", target: "none", turns: 40, hint: "Bots stay put and only fight what reaches them or is in range." },
  explore: { label: "Explore", icon: "🧭", target: "none", turns: 90, hint: "Bots roam freely and scout the floor." },
  attack: { label: "Attack", icon: "⚔️", target: "enemy", turns: 30, hint: "Tap a foe: bots focus it (unless it would get them killed)." },
  retreat: { label: "Fall back", icon: "🏃", target: "none", turns: 20, hint: "Bots disengage and fall back to you." },
  defend: { label: "Defend", icon: "🛡️", target: "tile", turns: 60, hint: "Tap a spot: bots guard it and fight what comes near." },
  collect: { label: "Collect", icon: "🎒", target: "tile", turns: 40, hint: "Tap an item: the nearest bot fetches it." },
  avoid: { label: "Avoid", icon: "⛔", target: "tile", turns: 60, hint: "Tap a spot: bots keep out of that area." },
  stairs: { label: "To stairs", icon: "🪜", target: "none", turns: 120, hint: "Bots head for the stairs down." },
  help: { label: "Help!", icon: "🆘", target: "none", turns: 25, hint: "Bots come to you and fight what is near you." }
}, E = Object.keys(k);
function d() {
  return {
    damageDealt: 0,
    damagePrevented: 0,
    healingGiven: 0,
    alliesRescued: 0,
    kills: 0,
    bossDamage: 0,
    roomsDiscovered: 0,
    secretsFound: 0,
    trapsFound: 0,
    itemsShared: 0,
    objectivesDone: 0,
    timesDowned: 0,
    floorsReached: 1
  };
}
function D(e) {
  const n = e.heroOrder.filter((t) => e.heroes[t]), i = (t) => e.contributions?.[t] ?? d(), r = [
    { key: "alliesRescued", title: "Lifeline", icon: "💖", unit: "allies rescued", min: 1 },
    { key: "assists", title: "Most Assists", icon: "⚡", unit: "combo assists", min: 1 },
    { key: "healingGiven", title: "Mender", icon: "✨", unit: "healing given", min: 8 },
    { key: "damagePrevented", title: "Bulwark", icon: "🛡️", unit: "damage taken off allies", min: 6 },
    { key: "itemsShared", title: "Quartermaster", icon: "🎒", unit: "items shared", min: 1 },
    { key: "torchOilUsed", title: "Torchbearer", icon: "🕯️", unit: "oil burned", min: 30 },
    { key: "roomsDiscovered", title: "Pathfinder", icon: "🧭", unit: "rooms found first", min: 4 },
    { key: "secretsFound", title: "Secret-keeper", icon: "🗝️", unit: "secrets found", min: 1 },
    { key: "trapsFound", title: "Trapwise", icon: "⚠️", unit: "traps found", min: 1 },
    { key: "objectivesDone", title: "Relic-seeker", icon: "💠", unit: "party objectives", min: 1 },
    { key: "bossDamage", title: "Boss Slayer", icon: "👑", unit: "damage to bosses", min: 10 },
    { key: "kills", title: "Vanquisher", icon: "⚔️", unit: "foes defeated", min: 3 },
    { key: "damageDealt", title: "Spearhead", icon: "🗡️", unit: "damage dealt", min: 20 },
    { key: "trapDamageTaken", title: "Trap Magnet", icon: "🧲", unit: "damage from traps", min: 10 }
  ], s = [], a = /* @__PURE__ */ new Set();
  for (const t of r) {
    let o = null, l = 0;
    for (const c of n) {
      if (a.has(c)) continue;
      const h = i(c)[t.key] ?? 0;
      h >= t.min && h > l && (o = c, l = h);
    }
    o && (a.add(o), s.push({ heroId: o, title: t.title, icon: t.icon, detail: `${l} ${t.unit}` }));
  }
  for (const t of n) {
    if (a.has(t)) continue;
    const o = e.heroes[t];
    s.push({
      heroId: t,
      title: o.dead ? "Fallen Companion" : "Steadfast",
      icon: o.dead ? "🕯️" : "🔥",
      detail: o.dead ? "gave everything for the party" : "kept the torch lit to the end"
    });
  }
  return s;
}
function B(e) {
  const n = e.heroOrder.filter((s) => e.heroes[s]);
  if (n.length < 2) return 0;
  let i = 0, r = 0;
  for (const s of n) {
    const a = e.contributions?.[s] ?? d();
    i += a.alliesRescued * 12 + a.itemsShared * 6 + a.healingGiven * 0.6 + a.damagePrevented * 0.8 + a.objectivesDone * 10, r += a.damageDealt * 0.3 + a.kills * 2;
  }
  return Math.max(0, Math.min(100, Math.round(i / Math.max(1, i + r * 0.5) * 100)));
}
const g = {
  "⚔": "sword",
  "🗡": "sword",
  "🛡": "shield",
  "❤": "heart",
  "💪": "strength",
  "🎯": "target",
  "✨": "spark",
  "⭐": "spark",
  "⚡": "bolt",
  "⚠": "warning",
  "👁": "eye",
  "🧪": "potion",
  "🎒": "bag",
  "🚪": "door",
  "🪜": "stairsDown",
  "✅": "check",
  "✓": "check",
  "✕": "close",
  "👑": "crown",
  "🏆": "crown",
  "💀": "skull",
  "☠": "skull",
  "🗨": "chat",
  "📯": "gather",
  "🛒": "gold",
  "💎": "gold",
  "📜": "journal",
  "🧭": "explore",
  "⏳": "wait",
  "🔧": "settings",
  "🧹": "trash"
}, y = Object.keys(g).sort((e, n) => n.length - e.length), u = new RegExp(`(${y.map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})️?`, "u");
function O(e, n = 14) {
  return u.test(e) ? e.split(u).map(
    (r, s) => s % 2 === 1 ? /* @__PURE__ */ b.jsx(m, { name: g[r], size: n, className: "spd-inline-icon" }, s) : r.replace(/^\uFE0F/, "")
  ) : e;
}
export {
  k as O,
  R as P,
  v as R,
  E as a,
  f as b,
  D as c,
  d as e,
  B as f,
  O as i,
  S as r
};
