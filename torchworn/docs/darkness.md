# Darkness, sanity and The Hollow

Light means security, darkness means uncertainty, and stepping past the edge of the light is a choice with a price and
sometimes a reward. Each part is its own module and only depends on the ones above it:

| Part | File | Reads | Writes |
| --- | --- | --- | --- |
| Visual lighting | `render/torchLighting.ts`, `render/scene.ts` | the state | nothing in the rules |
| Logical illumination | `core/illumination.ts` | tiles, fires, torches, oil | nothing |
| Exposure and sanity | `core/sanity.ts` | illumination | `hero.sanity`, `darkTurns`, `sanityWard`, `floor.solace` |
| What the mind makes up | `core/psyche.ts` | sanity | nothing (`psyche` events only) |
| The Hollow | `core/hollow.ts` | sanity, illumination | `hero.hollowNotice`, `hollowStage`, `floor.hollow`, its own enemy |
| Marks and supplies | `core/spectral.ts` | illumination | `floor.spectral` |
| One turn of all of it | `core/actions/darkness.ts` | | called once per hero per world turn by both engines |

Rules that must keep holding:

- Nothing here draws from the engine's random stream. Cues and spawn spots are hashed from the seed and turn; supplies
  and marks have their own seeded stream after the floor is finished. Everything is plain data on the state, so saves,
  replays and co-op agree.
- Sanity moves only when a world turn does. Menus, thinking and a closed tab cost nothing; an idle co-op player doesn't tick.
- Sanity costs no health and no combat stats (only hunger drains health). It draws The Hollow, and changes what is shown and heard.
- What the mind makes up is never on a health bar, in the bag or in a combat line, and never names a foe.
- The Hollow gives nothing, so it can't be farmed. Real light drives it off in 3 turns. Its tile is always visible with a clear line to it.
- Competitive matches skip all of it and keep their own sight rules.
- Settings (effects, edge blur, steady flame, unsettling sounds) change looks and sound only.

Numbers are in `SANITY`, `LIGHT_PROFILES`, `BAND_LINES`, `REGION_DARK` and `HOLLOW`.

## A reason to go dark: the Sleepers (1.4)

`core/sleepers.ts` puts an unlit room on just under half of all floors from the second down (42% of 120 made floors): two or three
of the floor's own foes asleep, two or three tiles from some of the floor's own loot. No new rule is behind it. A sleeper two tiles off
never wakes to a doused or sneaking hero, and does to a bright one in the doorway. `quietReach` proves that a way in exists that never
comes beside a sleeper, by the game's own walking rules (no cutting past wall corners), and the floor validator checks it on every floor.

It is placed before the other late rooms because plain rooms are scarce: about 2 of 13 on a finished floor. It may take the
room of a purely decorative scene, never of one with something to do in it. `tests/sleepers.test.ts` walks a real hero in both ways.

The status strip's "Seen from N" (`ui/hud/lightRead.ts`, `seenRead`) is `noticeRange` as the foes use it. Some creatures notice
from further or nearer; their card says so.

Two things found while building the guard post (2.2). **It takes both:** with the torch out but walking upright, an ordinary step is heard two tiles off and wakes them, so the tip now
says to put it out *and* sneak. **The quiet way** counts people, kegs, chests and benches as in the way, since a step at one of those is not a step.

## A second reason: the guard post (2.2)

`core/guardPost.ts`, on floors from the second down that have no Sleepers. Two or three of the floor's own foes stand **awake** in an unlit room over some of its own loot. A bright torch is seen from
eight tiles and walks into a fight; with the torch out there is a way to the find and out again. With the Sleepers that is 62 to 63% of floors (three samples of 418), against 48 to 50% for the Sleepers alone, and
as many situations as before.

- **The guards** see three tiles or less in the dark (no bats, ghouls, shade duelists or succubi), are no scavengers, who would be off with the loot, and don't hate each other.
- **Their beat is one tile** (`guardBeat`), not the three of other posts. The way keeps clear of what each of them sees and hears from anywhere on it, of lit ground in their sight, and of shut doors within earshot.
- **It is proved,** not hoped for: the floor check has the rule `guard_post_reach`, and `tests/guard_post.test.ts` walks a hero in ordinary boots in and out of 30 of them, dark and bright.

## Measured (`npx tsx scripts/darkness.ts 6`, 2026-12-22)

| Region (floor) | Turns in full dark to 80 / 40 / 0 | Dark share of the floor, no torch | Steps to steady light, median / 90% / worst | Entrance to stairs, no torch: lowest sanity, median / worst |
| --- | --- | --- | --- | --- |
| Cisterns (1) | 26 / 67 / 108 | 45% | 2 / 4 / 11 | 89 / 64 |
| Cisterns (3) | 20 / 48 / 77 | 48% | 2 / 5 / 10 | 90 / 78 |
| Gaol (7) | 17 / 39 / 61 | 49% | 2 / 6 / 12 | 73 / 57 |
| Warren (12) | 17 / 41 / 64 | 55% | 2 / 6 / 14 | 88 / 62 |
| Underhold (17) | 15 / 35 / 55 | 56% | 2 / 6 / 16 | 63 / 46 |
| Sanctum (22) | 14 / 32 / 49 | 62% | 3 / 9 / 16 | 63 / 33 |

These are for a hero with no resistance. The walk follows the shortest path and meets no foes, so real play is slower and lower.

Developer controls: `?testmap=1` on a debug host, "Darkness" in the panel (set sanity, torch out / dying, pass turns,
call The Hollow, live illumination readout).
