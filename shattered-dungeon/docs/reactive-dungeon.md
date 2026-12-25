# The reactive dungeon

What the ground, the doors and the light do, and what the creatures make of it. Everything here runs in the
simulation on floor state (`src/core`), takes no random draws, and moves only when a turn is taken: a browser left
alone changes nothing. The renderer reads the results. Bosses, The Hollow, allies and competitive matches keep their
older rules unless a line says otherwise.

It builds on `elements.ts` / `environment.ts` (fire, oil, gas, steam, shock, frost), `docs/living-dungeon.md` (senses,
noise, awareness, ecosystem) and `illumination.ts` / `sanity.ts` (light bands, sanity).

## Rules

| What | Rule | File |
|---|---|---|
| Ice | Frost turns pool tiles to ice for 12 turns, cracked for the last 3. It carries no charge, puts out no fire, washes off nothing. Whoever stands on it defends at 80%. A kicked foe slides up to 3 more tiles into whatever is there; the kick preview says so. Fire or lava beside it melts it into steam. | `elements.ts` |
| Latched doors | A door **you** shut is latched. Beasts batter it (4 blows, 2 for big ones); hands lift it; brutes, golems, bulwarks and burning fists go through it. A broken door is gone, and loud. Doors the dungeon left shut are loose, as before. | `doors.ts` |
| Blasts and wood | An explosion takes doors off their hinges and breaks barricades. A mace or greataxe breaks a barricade too. | `cover.ts` |
| Wary foes | Step out of flame and thick gas, wait up to 4 turns for a way to clear (out of your sight if they can), then come through. A fleeing foe won't run into fire, lava or a known trap unless it is terrified. | `hazards.ts` |
| Relentless foes | Skeletons, slimes, swarms, golems, bulwarks, automatons and mimics ignore all of that and take the damage. | `hazards.ts` |
| Firebrand | A foe with fire that sees you 2–6 tiles off standing in oil, grass or gas marks the ground, then lights it next turn. Only what already burns is lit. Once every 9 turns. | `enemyMoves.ts` |
| Snuffers | Thieves, shade duelists, succubi, necromancers and acolytes hunting you will put out one lit sconce near you, unless you carry a Bright torch. You can light it again. | `snuffers.ts` |
| Slammed doors | A cunning foe on the run pulls an open door shut behind it. | `doors.ts` |
| Gas seeps | Breathe 2 gas a turn while a hero is near; the cloud settles at a few tiles. Fire burns one off for good, frost plugs it for 25 turns, Purification seals it. | `seeps.ts` |

## Situations

`situations.ts` sets up at most one per ordinary floor from depth 2 (45% chance, own seeded stream), out of a room and
foes the floor already had (standard, garden and statue rooms; never one already full of traps). A situation that breaks any floor rule is taken back.

| Room | Systems that meet | Ways through |
|---|---|---|
| Flooded Hall | water, shock, frost, kicks, scent | shock the pool; freeze it and kick; keep to the edge; wade |
| Powder Store | kegs, oil, fire-handed guards | set a keg off; kick one in; draw them out; go in carefully |
| Overgrown Den | grass, fire, doors, stealth | burn it and shut the door; creep in; hold the doorway |
| Dead Sanctuary | sconces, light-shy foes, sanity | light the lamps; Bright torch; stay dark and strike first; flare |
| Choked Cellar | gas, fire, frost, doors | burn it off; freeze it; purify it; run; leave it |

Already covered elsewhere, and not repeated: unstable bridges (`CollapsingBridge`), cursed and sealed vaults
(`actions/vaults.ts`), ambush rooms, rituals and the regional templates (`roomTemplates.ts`).

## Limits on chains

Fire needs fuel and uses it up. Gas thins by a fixed share a turn, so a steady seep has a largest size. A slide stops
after 3 tiles. A door breaks once. `tests/reactive_dungeon.test.ts` burns a room holding all of it and checks that it ends.

## Saves

New state is optional (`ice`, `latched`, `doorWear` on tiles; `held`, `snuffedOne`, `brandCooldown` on foes; `seeps`,
`situation` on floors), so older saves load unchanged and floors already generated stay as they were.
