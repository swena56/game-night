# World building, immersion and environmental storytelling (2026-12-20)

Phase 3 brief: make the descent feel like a forgotten world with a history, inhabitants and mysteries. As in the two
rounds before it, the existing systems were audited first and only the gaps were built. All gameplay-affecting parts are
seeded, deterministic and shared by the solo and co-op engines. The journal is the only exception: it lives on each
player's device and never affects play.

## What already existed (kept, extended where noted)

| Area | Already there | This round |
|---|---|---|
| Regions | Palettes, wall/floor/liquid colours, music, wind bed, footstep surfaces, region profiles (archetype weights, nests, ambush clues), room themes (storage/flooded/shrine/guardpost/collapsed/burial/cells/camp/ritual), one handcrafted room per region | Two **landmarks** per region, region-specific **storytelling scenes**, region distant cues, epigraph title card |
| Lore | 15 torn pages (3 per region, +2 Max HP per region set), a Lore tab | Pages rewritten into one story (same ids, so saves keep them); a **world journal** with mysteries, places, people, records, events |
| Opening | The Threshold, its vow "What the dark takes, the light remembers", the Descent gate, arrival caption | The vow is now the Wick's; the Threshold is a journal entry |
| NPCs | 8 quest-givers (slay, fetch, rescue, flawless), the wounded explorer, merchant | **Voices**: epithet, a remark chosen by the moment, a secret told on payment (journal entry), lines that react to your own journal; explorer pleas by name and a regional account |
| Events | Ambushes, set-piece encounters, dark omens (truthful distant sounds), sconces/rituals, floor twists | **Guttering chamber**, **Wick vigil lamp**, a floor's **aftermath** after its guardian falls |
| Transitions | Region banner on first visit (solo only), boss intro banner | Region **title sequence** (solo and now co-op), landmark **camera beat** + swell, boss intro story line |

## The canon (src/core/worldLore.ts)

A city raised over a shaft where a flame burned in the rock (the First Flame). The **Wick** (sigil: ringed flame)
hung a chain of lamps all the way down. **Sovereign Auric**'s court (sigil: open hand) cut the Heart out of the flame
and set it in gold: the Crown of the Shattered Heart. Something at the bottom woke and began to climb toward the light:
**Vaelor**. **The Guttering** — every lamp in the descent going out — was not a failure: the Wick put them out from the
bottom up so it would have nothing to climb toward, and the **Wardens** (key and chain), whose oaths were sworn on the
flame, jailed them for it. The **Ember Choir** (broken circle) went down to sing it back to sleep. **Nine** descents
went down before yours. The final floors are the Choir's vigil and the Heart Gate; Vaelor's fall is "The Rekindling".

Five **mysteries** (who let the lamps die, why the dead keep their posts, what the Crown is, who came before, what waits
at the bottom). Each has more clues than it needs (any 3–4 answer it), so no single find is mandatory; the last is also
answered outright by the end of the story. Torn pages count as clues.

## Places and scenes (src/core/worldPlaces.ts, src/render/worldProps.ts)

- **Landmarks** (≈25–50% of standard floors, region dependent): Weeping Culvert, Sunken Bell · Wardens' Gate, Gaol
  Beacon · Broken Span, Glimmer Garden · Sovereign's Likeness, Quiet Library · Ember Choir, Heart Gate (floors 22+).
  Stamped into the largest plain room through the generator's reachability guard (`tryBlock`), never touching a wall or
  a doorway, so there is always a way round. Drawn on the room-theme instanced kit; a diamond on the minimap once found.
- **Storytelling scenes** (13 templates, up to two per floor): last stand, the Ninth camp (marks a real hidden stash on
  the map: the seam still has to be searched), snuffed vigil, fallen lamplighter, the lamplighters' cell, last roll-call,
  last dig, wax laboratory, broken cache, feeding ground, unfinished feast, Choir marks, pilgrims' rest. Props are
  walkable, low and dull (bone, char, old wood); a reward, when there is one, is an ordinary item lying among them.
  Tapping a prop says what it is.
- Both run after the perilous stairs are placed, each from its own seeded stream, so no existing layout, loot or foe
  changes. Their rooms get the plain theme so wall clutter doesn't crowd the story.

## Rare events (src/core/actions/world.ts)

- **Guttering chamber** (~12% of floors from depth 3): the first time anyone walks in, every flame in it goes out, the
  room goes dark and the torch loses 25 turns (never below 1).
- **Wick vigil lamp** (~18% of floors from depth 2): first bump says the price; the second pays 60 turns of torch and
  shows every secret door and hidden trap on the floor. Refused when the torch has less than 80. A resource decision.
- **Aftermath**: when a region's guardian falls every sconce on the floor relights and the floor's line is read.

## Sound

Landmark beds only after the landmark is found (so sound never gives a place away): falling water, wind through the
gate and beacon, the Heart Gate's slow breath, a held Choir note; crystal chimes and the drowned bell sound now and then.
The library and the statue are **hushed** on purpose (wind ducks, no stray cues). New region cues: chains (Gaol),
crystal (Warren), a far bell (Underhold), deep rumble (Sanctum).

## Validation

- `tests/world_building.test.ts` (18 tests): canon integrity (unique ids, every link resolves, every entry has a source
  in play, every mystery answerable more than one way), placement determinism, reachability (nothing reachable without
  the landmark is cut off by it), props on plain ground only, every landmark and scene appears in a seed sample and
  every region gets landmarks and ≥3 scene kinds, each trigger fires once (landmark, scene + lead, guttering, vigil,
  aftermath, solo engine path), NPC voice coverage, co-op region title.
- Bot runs (careful bot, normal, 6 classes × 10 seeds, same seeds both sides): baseline torchworn-identity 14/60 wins,
  average deepest floor 21.4, 1 run at the turn cap; this branch 15/60, 21.4, 2. No stuck runs either side. The first
  run showed 9/60 with 21 runs at the turn cap: a bot with no oil walked to the nearest cold sconce, which was a vigil
  lamp that refused a low torch but still took the turn. Fixed in the game, not the bot: a vigil lamp meets a dying
  torch by kindling it like any cold sconce (its vigil is spent), so it is never a dead end for players either.
  Discoveries per 60 runs: Sewers 52 landmarks / 230 records, Gaol 121 / 106 (38 vigil lamps lit), Warren 44 / 98,
  Underhold 74 / 10, Sanctum 28 / 34 (54 guttering chambers).
- Screenshots: `node tests/shattered_world_shots.js outDir` (Vite on 5199, phone portrait, seed WORLD-SHOTS-1) walks
  the hero into each landmark and scene room on floors 1–24 via `engine.debugGoToRoom`; no page errors.
- Full suite: all green except wall-clock limits under heavy shared-host load (balance_sim's 120 s budget and a few
  co-op/level sims); each passes when rerun alone.

## Design calls left open

- Landmark frequency per region varies (Warren rooms are eroded and small, so its landmarks are the rarest).
- Underhold has few storytelling scenes turning up (10 per 60 runs): its rooms are mostly themed courts; more
  Underhold-specific scenes would even it out.
- The journal is per device; co-op players each keep their own (by design: no shared meta state).
- Lore pages still only appear on floors 1–3 of a region; the new entries are the deeper-floor story.
