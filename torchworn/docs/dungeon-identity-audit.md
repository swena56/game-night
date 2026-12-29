# Torchworn: dungeon identity and gameplay depth audit (2026-12-20)

The brief asked for an audit of what exists before anything new was added. Most of it was already in the
game from earlier rounds. This round filled only the gaps and did not duplicate existing systems.

Legend: **Existing** = already shipped before this round · **New** = added in this round · **Open** = not done, with the reason.

## 1. Unpredictable exploration

| Brief item | State | Where |
|---|---|---|
| Room archetypes with purpose, danger, reward | Existing | `variety.ts assignFeatures`: cavern, collapsed, armory, nest, ritual, sanctuary, crypt, cells, flooded, grand hall; `roomThemes.ts` camp/ritual dressing |
| Optional encounters, sealed chambers, cursed shrines, camps | Existing | 14 set pieces (`encounters.ts`), challenge rooms behind rune seals (cursed vault, timed arena, champion's seal), shrines, explorer NPC, cursed chests, reward alcoves, secret shortcuts |
| Clues for threats, treasure, hidden passages | Existing | ambush clues per region, set-piece clue lines, "a draught: a secret door", sensed exit at 70% explored, route previews |
| Reward for investigating odd details | Existing + **New** | hidden alcoves and secrets existed; **handcrafted rooms** (below) each hold a reward and a lore line |
| Explore-or-descend decisions | Existing | oil clock, forked stairs (perilous stairs with known twist), floor contracts, descent previews |
| Not every room is fight + loot | Existing + **New** | quiet rooms, sanctuaries, rituals, puzzles, shops, and now templated set pieces |

## 2. Darkness as a defining mechanic

| Brief item | State | Where |
|---|---|---|
| Torch condition drives behaviour | Existing | `light.ts`: Bright/Low/Doused stances, notice range, guttering penalties; visuals in `visionField.ts`, `torchLighting.ts` |
| Light-shy and light-drawn foes | Existing | `variety.ts LIGHT_SHY / LIGHT_DRAWN`, sconce lighting scatters or draws them, light-shy foes fight badly in firelight |
| Unsettling effects as the torch weakens | **New** | `darkOmens.ts`: unease lines when the torch gutters; omens get more frequent as the flame weakens |
| Distant sounds suggesting unseen threats | **New** | `darkOmens.ts hearOmen`: a real, awake, unseen foe is heard with a compass bearing ("claws click on stone close by to the north-east. It is coming closer."), plus a soft panned creature voice (`distant_sound` event) |
| Conserving torch is a real decision | Existing | oil is the early-game clock (docs/early-game-pacing-2026-12-20.md); stalkers (below) now also reward a bright torch |
| Darkness never unfair | **New**, by rule | omens never lie and never report sleeping foes; the event carries only a rough bearing, never the foe's tile (no hidden-position leak to clients) |

## 3. Enemy intelligence

| Brief item | State | Where |
|---|---|---|
| Telegraphs and counterplay | Existing | every regular foe has a signature move (`enemyMoves.ts`), wind-ups mark tiles; intent pips; boss scripts |
| Swarms coordinate | Existing | pack flank tiles (`ai.ts pickPackFlankTile`), vole swarm bonus |
| Defensive foes hold chokepoints | Existing | ward guards hold the tile in front of their charge; tower-shield facing |
| Ranged foes seek position | Existing | ranged kiting (`tryRangedKiteStep`) |
| Predators stalk, pursue, retreat | **New** | `foeTactics.ts`: hounds, gilded ghouls and shade fencers keep 3–5 tiles out from a strong, brightly lit hero, preferring dark tiles, and commit when the torch is low, the hero is under half health, another foe engages, they are hurt, or after 6 turns of patience. The intent card says "Stalking". |
| Injured foes flee to logical places | **New** | `foeTactics.ts refugeFor`: a frightened foe runs to an awake packmate on its own side (and rouses it once), or a light-shy foe runs into the nearest dark. Each step never brings it closer to the hero. Terror still means plain flight. |
| Foes and hazards | Existing + **New** | foes path around hazards; spark automatons now electrify water they discharge into (and hit their own kind there) |
| Not just HP/damage scaling | Existing | moves, roles, set pieces, regional rosters |

## 4. Tactical combat

| Brief item | State | Where |
|---|---|---|
| Doorways, corners, narrow passages | Existing | doorway surprise, flank/opening bonuses, kick-into-wall stagger, corridor counters to swarms |
| Element interactions | Existing + **New** | before: water douses fire/burning, frost douses fire, lightning/frost wands +40–50% on wet targets. **New** (`elements.ts`): lightning runs through a whole connected pool (caster included); fire touching toxic gas flashes the whole cloud (burst + fire, gas gone); frost over water roots whoever is wading for 2 turns |
| Class identities | Existing | six classes, talent paths with keystones, subclasses (`talentPaths.ts`) |
| Deterministic, multiplayer-safe | **New** code holds this | every new rule draws no random numbers; competitive matches skip stalking, refuge, omens and pool shocks |

## 5. Loot and equipment

Existing (inventory overhaul, 2026-12-19, `docs/inventory-overhaul.md`): six rarity tiers with combat-rule affixes, signature powers, trade-off items, Mythic Awakening, item verdicts and swap compare, stacking, junk marks, auto-salvage, full-pack swap sheet, merchant buyback. No new loot system this round. The handcrafted rooms add region-themed, chosen rewards (a floor's best consumable, never another sword).

## 6. Floor identities

| Brief item | State | Where |
|---|---|---|
| Regional architecture, hazards, inhabitants, sound | Existing | `REGION_PROFILE`, regional rosters and set pieces, volcanic floors, ground detail, soundscapes |
| New challenges per region, not stronger copies | Existing | each region's foes bring a new move type |
| Handcrafted templates in procgen, seeded | **New** | `roomTemplates.ts`: Drowned Chapel (Cisterns), Gallows Yard (Gaol), Crystal Grotto (Caves), Fallen Archive (Metropolis), Ember Altar (Halls). Each has its own seeded stream and is placed last, so floors without one are unchanged. It turns to fit tall rooms, and every blocking tile and lava tile passes a reachability guard. It appears on roughly 1 floor in 5. |

## 7. Progression

Existing: talent paths with tier I/II/III nodes and level-6/12 keystones, subclasses, relics, upgrade edges, the Hearth's meta unlocks. No change this round. The open balance question is below.

## 8. Bots and automated playtesting

| Brief item | State | Where |
|---|---|---|
| Threat evaluation, retreat, consumables, torch | Existing | `balanceBot.ts` careful/strong/rogue policies, `coopBotAI.ts` |
| Bots understand the new rules | **New** | both bots refuse to Lightning a foe that shares their pool |
| Reproducible reports | Existing + **New** | `scripts/balance.ts` (win rate, deaths by floor and cause, item use). **New** `scripts/expedition.ts`: per-floor rows (reached, died, turns, damage taken, heals, oil burned, refills, pack size, gear score, HP left, level), with `--compare` deltas against an earlier JSON |

## 9. Pacing and tension

Existing pacing work: arrival captions, quiet rooms, the log fold, and the early-game pacing report. **New**: omens put quiet tension into empty corridors, stalkers create stand-offs instead of rushes, and the lore lines of the handcrafted rooms add small moments of discovery. All three are rate-limited (at most one omen every 6–16 turns, depending on the flame).

## Measurements

See `docs/expedition-report-2026-12-20.md` for the before/after seeded comparison.
