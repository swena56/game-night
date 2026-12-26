import { dD as p, dE as b, dF as y, bK as $, dG as w, dH as S, dI as v, c1 as x, i as j, H as C } from "./shattered-chunk-gameNightEntry-Bn9YP1vx.js";
import { c as E } from "./shattered-chunk-IconText-6j5eqBgY.js";
function B(s) {
  const t = [
    s.relicsCollected.length > 0 ? `The ${s.heroClass} comes up into daylight carrying ${s.relicsCollected.join(", ")}. People stand back to let the light through.` : `The ${s.heroClass} comes up into daylight with empty hands and a great many scars, and nobody asks to see anything else.`
  ];
  s.minibossesDefeated.length > 0 && t.push(`By evening the whole street knows that ${s.minibossesDefeated.join(" and ")} will not be heard below again.`);
  const n = new Set(s.roomsFinished ?? []), h = [
    ["cistern_memorial", `Six names are read out at the sluice house. An old woman says the sixth one twice. "Tamsin," she says. "That's my sister."`],
    ["the_night_shift", "At dawn you unlock a door, any door, and stand in it a while. It seems right that somebody should."],
    ["the_last_lift", 'Eleven strangers are waiting at the top of the shaft. "Bera said someone would bring the packs," one of them says.'],
    ["court_of_petitions", "You leave the red petition on the new council's table, open, where nobody can stamp it."],
    ["ash_pilgrim_shelter", "Two people come up the stair a week behind you, arguing about bread."]
  ].filter(([m]) => n.has(m)).pop();
  return h ? t.push(h[1]) : s.explorerSaved && t.push("The explorer you found is there before you, and has already told everyone a better version of it."), (s.commission ?? 0) >= 3 && t.push("On the last step, where the light changes, a small brass tree is ringing in the draught."), t.join(" ");
}
function A(s) {
  const t = [], n = Object.values(s.floors ?? {}).filter(Boolean).sort((e, d) => e.depth - d.depth), r = n.filter((e) => e.bossDefeated).map((e) => e.enemies.find((d) => d.isBoss)?.name ?? `the guardian of floor ${e.depth}`);
  r.length && t.push({ icon: "👑", text: `Felled ${r.join(", ")}` });
  const h = n.filter((e) => e.bossDefeated).flatMap((e) => p(e));
  h.length && t.push({ icon: "🪢", text: `The guardians knew you: ${h.map((e) => e.label.toLowerCase()).join(", ")}` });
  const i = [...new Set(s.hero.inventory.filter((e) => b(e.templateId)).map((e) => e.templateId))].map((e) => y(e)?.name ?? e);
  i.length && t.push({ icon: "★", text: `Carried ${i.join(", ")}` });
  const o = n.filter((e) => e.chamber?.entered);
  if (o.length) {
    const e = o.map((d) => $[d.chamber.kind].name);
    t.push({ icon: "👁️", text: `Read ${o.length} hidden ${o.length === 1 ? "wall" : "walls"}: ${e.join(", ")}` });
  }
  const a = n.filter((e) => e.chamber?.defeated).map((e) => w[e.chamber.region].name);
  a.length && t.push({ icon: "🦴", text: `Slew ${a.join(" and ")} in ${a.length === 1 ? "its lair" : "their lairs"}` });
  const l = n.flatMap((e) => (e.stories ?? []).filter((d) => d.room?.done).map((d) => d.id));
  l.length && t.push({ icon: "📖", text: `Finished ${l.length} forgotten ${l.length === 1 ? "room" : "rooms"}: ${l.map((e) => S(v(e)?.entry ?? "")?.title).filter(Boolean).join(", ")}` });
  const c = s.runStats;
  c?.quests && t.push({ icon: "🤝", text: `Helped ${c.quests} ${c.quests === 1 ? "soul" : "souls"} in the dark${c.rescues ? `, freed ${c.rescues} from chains` : ""}${c.flawless ? ", won a flawless duel" : ""}` }), (c?.telegraphsEvaded ?? 0) >= 10 && t.push({ icon: "💨", text: `Stepped out of ${c.telegraphsEvaded} marked attacks` });
  const u = (s.runAchievements ?? []).map((e) => x.find((d) => d.id === e)).filter(Boolean);
  u.length && t.push({ icon: "🏅", text: `Earned ${u.map((e) => `${e.icon} ${e.name}`).join(", ")}` }), s.config.challenges?.length && t.push({ icon: "🔥", text: `Under ${s.config.challenges.length} ${s.config.challenges.length === 1 ? "omen" : "omens"}` });
  const f = D(s, r.length);
  let g;
  return s.status === "victory" && !s.config.bossRush && !j(s.config) ? g = B({
    heroClass: C[s.hero.heroClass]?.name ?? s.hero.heroClass,
    relicsCollected: i,
    minibossesDefeated: a,
    roomsFinished: l,
    commission: s.hero.commission?.length ?? 0,
    explorerSaved: n.some((e) => e.explorer?.state === "helped")
  }) : s.status === "dead" && r.length && t.push({ icon: "🕯️", text: "The torch went out, but the guardians you felled stay in the codex for the next descent." }), { highlights: t, awards: f, epilogue: g };
}
function D(s, t) {
  const n = s.runStats, r = [];
  t > 0 && r.push({ icon: "👑", name: "Boss Slayer", detail: `${t} guardian${t === 1 ? "" : "s"} felled` });
  const h = Object.values(n?.damageBySource ?? {}).reduce((o, a) => o + a, 0), m = Object.entries(n?.damageBySource ?? {}).filter(([o]) => /trap/i.test(o)).reduce((o, [, a]) => o + a, 0);
  m >= 10 && h > 0 && m / h >= 0.25 && r.push({ icon: "🧲", name: "Trap Magnet", detail: `${m} damage from traps` }), (n?.torchOilUsed ?? 0) >= 60 && r.push({ icon: "🕯️", name: "Torchbearer", detail: `${n.torchOilUsed} oil burned` }), (n?.healingConsumed ?? 0) >= 80 && r.push({ icon: "🍖", name: "Well Mended", detail: `${n.healingConsumed} HP restored` });
  const i = n?.assists ?? 0;
  return i >= 1 && r.push({ icon: "⚡", name: "Most Assists", detail: `${i} combo assist${i === 1 ? "" : "s"}` }), r;
}
function k(s) {
  if (!s.match)
    return E(s).map((o) => {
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
  const t = s.match, n = (t.roster?.map((o) => o.id) ?? s.heroOrder).filter((o) => !!t.stats[o]), r = (o) => {
    let a = null;
    for (const l of n)
      (t.stats[l]?.[o] ?? 0) > 0 && (!a || (t.stats[l]?.[o] ?? 0) > (t.stats[a]?.[o] ?? 0)) && (a = l);
    return a;
  }, h = [], m = /* @__PURE__ */ new Set(), i = (o, a, l, c) => {
    const u = r(o);
    if (!u || m.has(`${u}:${l}`)) return;
    m.add(`${u}:${l}`);
    const f = s.heroes[u], g = t.roster?.find((d) => d.id === u), e = t.stats[u]?.[o] ?? 0;
    h.push({
      heroId: u,
      playerName: f?.playerName ?? g?.name ?? "Contender",
      color: f?.color ?? "#94a3b8",
      icon: a,
      title: l,
      detail: `${e} ${c}`
    });
  };
  return i("relicValueExtracted", "💎", "Treasure Hauler", "treasure extracted"), i("objectives", "🎯", "Objective Seeker", "objectives"), i("rescues", "🤝", "Most Assists", "rescues"), i("healing", "✨", "Lifeline", "healing & shields"), i("rivalsDefeated", "⚔️", "Rival Slayer", "rivals defeated"), i("monstersDefeated", "👑", "Boss Slayer", "foes defeated"), i("damageTaken", "🛡️", "Bulwark", "damage absorbed"), h;
}
export {
  k as c,
  A as e
};
