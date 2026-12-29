<<<<<<<< HEAD:static/games/torchworn-chunk-expeditionSummary-CzNmeCHZ.js
import { e1 as p, w as y, e2 as b, e3 as $, cl as w, e4 as S, e5 as v, e6 as x, cC as C, aa as j, af as E } from "./torchworn-chunk-gameNightEntry-C2z0W-8K.js";
import { c as B } from "./torchworn-chunk-IconText-C2Nxdu-0.js";
========
import { e1 as p, w as y, e2 as b, e3 as $, cl as w, e4 as S, e5 as v, e6 as x, cC as C, aa as j, af as E } from "./shattered-chunk-gameNightEntry-DPpmR1q2.js";
import { c as B } from "./shattered-chunk-IconText-Ddh2RRbh.js";
>>>>>>>> origin/torchworn-1.11.1-proof:static/games/shattered-chunk-expeditionSummary-CrTCLdOs.js
function T(s) {
  const t = [
    s.relicsCollected.length > 0 ? `The ${s.heroClass} comes up into daylight carrying ${s.relicsCollected.join(", ")}. People stand back to let the light through.` : `The ${s.heroClass} comes up into daylight with empty hands and a great many scars, and nobody asks to see anything else.`
  ];
  s.minibossesDefeated.length > 0 && t.push(`By evening the whole street knows that ${s.minibossesDefeated.join(" and ")} will not be heard below again.`);
  const n = new Set(s.roomsFinished ?? []), d = [
    ["cistern_memorial", `Six names are read out at the sluice house. An old woman says the sixth one twice. "Tamsin," she says. "That's my sister."`],
    ["the_night_shift", "At dawn you unlock a door, any door, and stand in it a while. It seems right that somebody should."],
    ["the_last_lift", 'Eleven strangers are waiting at the top of the shaft. "Bera said someone would bring the packs," one of them says.'],
    ["court_of_petitions", "You leave the red petition on the new council's table, open, where nobody can stamp it."],
    ["ash_pilgrim_shelter", "Two people come up the stair a week behind you, arguing about bread."]
  ].filter(([m]) => n.has(m)).pop();
  return d ? t.push(d[1]) : s.explorerSaved && t.push("The explorer you found is there before you, and has already told everyone a better version of it."), (s.commission ?? 0) >= 3 && t.push("On the last step, where the light changes, a small brass tree is ringing in the draught."), t.join(" ");
}
function k(s) {
  const t = [], n = Object.values(s.floors ?? {}).filter(Boolean).sort((e, h) => e.depth - h.depth), i = n.filter((e) => e.bossDefeated).map((e) => e.enemies.find((h) => h.isBoss)?.name ?? `the guardian of floor ${e.depth}`);
  i.length && t.push({ icon: "👑", text: `Felled ${i.join(", ")}` });
  const d = n.filter((e) => e.bossDefeated).flatMap((e) => p(e));
  d.length && t.push({ icon: "🪢", text: `The guardians knew you: ${d.map((e) => e.label.toLowerCase()).join(", ")}` });
  const r = [...new Set([...y(s.hero), ...s.hero.inventory].filter((e) => b(e.templateId)).map((e) => e.templateId))].map((e) => $(e)?.name ?? e);
  r.length && t.push({ icon: "★", text: `Carried ${r.join(", ")}` });
  const o = n.filter((e) => e.chamber?.entered);
  if (o.length) {
    const e = o.map((h) => w[h.chamber.kind].name);
    t.push({ icon: "👁️", text: `Read ${o.length} hidden ${o.length === 1 ? "wall" : "walls"}: ${e.join(", ")}` });
  }
  const a = n.filter((e) => e.chamber?.defeated).map((e) => S[e.chamber.region].name);
  a.length && t.push({ icon: "🦴", text: `Slew ${a.join(" and ")} in ${a.length === 1 ? "its lair" : "their lairs"}` });
  const l = n.flatMap((e) => (e.stories ?? []).filter((h) => h.room?.done).map((h) => h.id));
  l.length && t.push({ icon: "📖", text: `Finished ${l.length} forgotten ${l.length === 1 ? "room" : "rooms"}: ${l.map((e) => v(x(e)?.entry ?? "")?.title).filter(Boolean).join(", ")}` });
  const c = s.runStats;
  c?.quests && t.push({ icon: "🤝", text: `Helped ${c.quests} ${c.quests === 1 ? "soul" : "souls"} in the dark${c.rescues ? `, freed ${c.rescues} from chains` : ""}${c.flawless ? ", won a flawless duel" : ""}` }), (c?.telegraphsEvaded ?? 0) >= 10 && t.push({ icon: "💨", text: `Stepped out of ${c.telegraphsEvaded} marked attacks` });
  const u = (s.runAchievements ?? []).map((e) => C.find((h) => h.id === e)).filter(Boolean);
  u.length && t.push({ icon: "🏅", text: `Earned ${u.map((e) => `${e.icon} ${e.name}`).join(", ")}` }), s.config.challenges?.length && t.push({ icon: "🔥", text: `Under ${s.config.challenges.length} ${s.config.challenges.length === 1 ? "omen" : "omens"}` });
  const f = _(s, i.length);
  let g;
  return s.status === "victory" && !s.config.bossRush && !j(s.config) ? g = T({
    heroClass: E[s.hero.heroClass]?.name ?? s.hero.heroClass,
    relicsCollected: r,
    minibossesDefeated: a,
    roomsFinished: l,
    commission: s.hero.commission?.length ?? 0,
    explorerSaved: n.some((e) => e.explorer?.state === "helped")
  }) : s.status === "dead" && i.length && t.push({ icon: "🕯️", text: "The torch went out, but the guardians you felled stay in the codex for the next descent." }), { highlights: t, awards: f, epilogue: g };
}
function _(s, t) {
  const n = s.runStats, i = [];
  t > 0 && i.push({ icon: "👑", name: "Boss Slayer", detail: `${t} guardian${t === 1 ? "" : "s"} felled` });
  const d = Object.values(n?.damageBySource ?? {}).reduce((o, a) => o + a, 0), m = Object.entries(n?.damageBySource ?? {}).filter(([o]) => /trap/i.test(o)).reduce((o, [, a]) => o + a, 0);
  m >= 10 && d > 0 && m / d >= 0.25 && i.push({ icon: "🧲", name: "Trap Magnet", detail: `${m} damage from traps` }), (n?.torchOilUsed ?? 0) >= 60 && i.push({ icon: "🕯️", name: "Torchbearer", detail: `${n.torchOilUsed} oil burned` }), (n?.healingConsumed ?? 0) >= 80 && i.push({ icon: "🍖", name: "Well Mended", detail: `${n.healingConsumed} HP restored` });
  const r = n?.assists ?? 0;
  return r >= 1 && i.push({ icon: "⚡", name: "Most Assists", detail: `${r} combo assist${r === 1 ? "" : "s"}` }), i;
}
function I(s) {
  if (!s.match)
    return B(s).map((o) => {
      const a = s.heroes[o.heroId];
      return {
        heroId: o.heroId,
        playerName: a?.playerName ?? "Adventurer",
        color: a?.color ?? "#94a3b8",
        icon: o.icon,
        title: o.title,
        detail: o.detail
      };
    });
  const t = s.match, n = (t.roster?.map((o) => o.id) ?? s.heroOrder).filter((o) => !!t.stats[o]), i = (o) => {
    let a = null;
    for (const l of n)
      (t.stats[l]?.[o] ?? 0) > 0 && (!a || (t.stats[l]?.[o] ?? 0) > (t.stats[a]?.[o] ?? 0)) && (a = l);
    return a;
  }, d = [], m = /* @__PURE__ */ new Set(), r = (o, a, l, c) => {
    const u = i(o);
    if (!u || m.has(`${u}:${l}`)) return;
    m.add(`${u}:${l}`);
    const f = s.heroes[u], g = t.roster?.find((h) => h.id === u), e = t.stats[u]?.[o] ?? 0;
    d.push({
      heroId: u,
      playerName: f?.playerName ?? g?.name ?? "Contender",
      color: f?.color ?? "#94a3b8",
      icon: a,
      title: l,
      detail: `${e} ${c}`
    });
  };
  return r("relicValueExtracted", "💎", "Treasure Hauler", "treasure extracted"), r("objectives", "🎯", "Objective Seeker", "objectives"), r("rescues", "🤝", "Most Assists", "rescues"), r("healing", "✨", "Lifeline", "healing & shields"), r("rivalsDefeated", "⚔️", "Rival Slayer", "rivals defeated"), r("monstersDefeated", "👑", "Boss Slayer", "foes defeated"), r("damageTaken", "🛡️", "Bulwark", "damage absorbed"), d;
}
export {
  I as c,
  k as e
};
