# The living dungeon: senses, sound, searching and ecology

What a creature does follows from what it could see, hear or smell. Built 2026-12-23 on branch `torchworn-ecosystem`, on top of the
systems that were already there.

| Part | File | What it holds |
| --- | --- | --- |
| Senses | `core/senses.ts` | One table: hearing, sight in the dark, how it tracks, how long it looks. `vigilance` by region |
| Sound | `core/noise.ts` | `makeNoise`: how far a noise carries, who reacts, and the limits on how many |
| Awareness | `core/awareness.ts` | Noticing, searching, giving up, going home, resting |
| Ecology | `core/ecosystem.ts` | Carrion, fear of fire, dousing, feud limits, ducking, scent, floors left alone |
| Enemy turns | `core/ai.ts` | Calls all of it, only when `living` is true |
| Tools | `ui/EcoPanel.tsx`, `sim/ecoScenarios.ts`, `scripts/ecosystem.ts` | Overlay, replayable scenarios, printed traces |

## Rules that must keep holding

- **A foe knows only what its senses told it.** Hunting means going to where it last saw you. A noise gives a place, never a person.
- **Nothing here draws a random number,** and nothing happens unless a turn does. Guesses are hashed from the place and the creature.
- **Logical light only.** `revealedByLight` reads `illumination.ts`, never the renderer.
- **The new state is optional fields on `Enemy` and `DungeonFloor`,** so older 1.0 saves load, and saves and co-op carry it as it is.
- **Bosses, The Hollow, allies and competitive matches keep their old rules.** Matches set `floor.plainSenses`.
- **Ecology pays nothing:** no loot from carrion, and at most `FEUD_CAP` foes a floor die to rivals.

## Awareness

unaware → suspicious → investigating → engaged → searching → disengaged. The state is read from the fields the AI already used, so it can't
disagree with them. The mark over a foe is a yellow **?** (it caught something), a red **!** (it has you) or a grey **…** (it gave up), each with
its own sound or none. The inspect card says the state in words and lists the creature's senses.

At the far end of its range a foe needs two looks. Once it gives up it forgets you, so a blow from the dark is a surprise again.

| Tracking | Who | How it looks for you | How to beat it |
| --- | --- | --- | --- |
| scent | hounds, pack scavengers | follows the tiles you walked | wade through water |
| cunning | guards, thieves, fencers, most casters | the way you were heading, then the doorways | double back |
| restless | rats, bats, ghouls, brutes | pokes about near the spot | get a room away |
| dull | skeletons, golems, slimes | stands there, then leaves | just step out of sight |

## Sound

Numbers are tiles of open floor for average ears. A shut door adds 3; walls stop it.

| Noise | Carries |
| --- | --- |
| Killing a foe that never saw you | 3 |
| Quiet spells, bows / dagger or bare hands / traps | 4 / 5 / 5 |
| Swords, spears, other spells | 6 |
| Smashing cover / heavy weapons | 7 / 8 |
| Fire, thunder and force spells, a gas flash | 9 |
| Blasts / alarms | 12 / 20 |

Limits: 5 creatures react to one noise (8 to an alarm), nearest first. A faint sound only stirs a sleeper. `floor.stir` counts who was roused lately;
past 6, only noise within 4 tiles wakes anyone else. It fades by one every four turns.

Heavy weapons pay for the noise with poise breaks and smashed cover, and a clean kill is quiet with any weapon.

## Deeper floors

`vigilance` grows by region, instead of more health and damage: foes are sure sooner (60% to 90% of their range), search up to 4 turns longer, and
their call to packmates carries 4 to 9 tiles.

## What was already there

Fire, oil, gas, steam, ice and charged water (`elements.ts`, `environment.ts`), fire as a light source, light-shy and light-drawn kinds, stalking and refuge
(`foeTactics.ts`), rival factions, ambush rooms, patrols, guardians, telegraphed moves, and floors kept in memory. This round connected them and
filled gaps: flame-dwellers no longer burn, beasts balk at fire, burning creatures run for water, light from fire and lava gives a doused hero away,
and a floor you return to has had time pass on it.

No reachable tile on an ordinary floor may be more than 30 steps from a flame or a sconce that can be lit (`core/lightPockets.ts`). The generator hangs a
sconce on the rare floor that falls short, and `floorValidator.ts` checks it (`dark_walk`).

## Developer tools

On a debug host, `?testmap=1` opens the panel. **Ecosystem** has three layers (light, last noise, ground hazards), every foe's state, target and
territory, scent and bodies, and buttons that play the scenarios. `npx tsx scripts/ecosystem.ts` prints them.
