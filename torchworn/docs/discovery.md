# Discovery: signs, echoes, strange rooms and veiled things

The dungeon remembers, and it can be read. Built 2026-12-23 on branch `torchworn-discovery` (from `torchworn-ecosystem`).
The landmarks, scenes, inscriptions, regional rooms, secret chambers and gloam marks that came before are in
`world-building.md` and `darkness.md`, and sealed ways and meetings in `secrets-and-meetings.md`; this adds what depends on *how* you look.

| Part | Files | What it is |
| --- | --- | --- |
| Hidden signs | `core/hiddenSigns.ts` | 14 pieces of writing, each brought out by one kind of light |
| Echoes | `core/echoes.ts` | 10 moments the stone kept, 5 with a second half for a frayed mind |
| Strange rooms | `core/strangeRooms.ts` | 10 rare rooms in three tiers, one a floor at most |
| Veiled things | `core/veiled.ts` | A door, a shrine and a peddler only a frayed mind sees |
| Playing them out | `core/actions/discovery.ts` | One tick a turn (from `tickDarkness`), one bump handler, inspect text |
| Placing them | `core/discoveries.ts` | Last step of `generateFloor`, own seeded streams |
| The story | `core/discoveryLore.ts` | Canon for the dark half, and its journal entries |
| Drawing them | `render/discoveryModels.ts`, `render/worldProps.ts` | Shared shapes and materials only |

## The story underneath

The First Flame was where the deep kept its memory: what its light fell on was remembered. Since the Wick put the lamps out, what lies in the
dark is forgotten, and people are forgotten while they stand in it. That is what losing sanity is. The Hollow is what is left of someone wholly
forgotten; fire reminds it of what it was. Three new questions in the journal carry this: what the dark takes, what follows you, and why the
place knows you. The last is `open`: enough threads bring up two readings and no answer.

Each region shows one step of it: something was forgotten (Cisterns), people were (Gaol), the Wick knew (Warren), the court was warned
(Underhold), what became of them (Sanctum). No line gives the depth of the descent or names what waits at the end; a test checks this.

## Rules that must keep holding

- **Logical light only.** `lightShows` reads `illumination.ts`. Graphics settings cannot hide or reveal anything.
- **Say how, never which button.** A sign's trace is always faintly there and its one line tells you what is wrong with the light.
- **Ask first.** The first bump makes the offer, the second accepts it. Auto-explore and the bots never accept anything.
- **Settled when the floor is made.** Contents are rolled at generation and `done` / `read` / `used` are saved with the floor, so reloading or
  coming back pays nothing twice.
- **Zero sanity is never best.** Signs and veiled things answer between 20 and 59. Below 20 there is only noise.
- **A figment is not a discovery.** Figments are dark, stand in the open, vanish, and cannot be inspected. Veiled things are pale, set in a wall, stay
  put, have a name when inspected, and answer a bump. Echoes are pale and move, and nothing about them can be touched.
- **An offer is read whole.** `offerRows` (`ui/logView.ts`) keeps a fresh offer and what follows it unclipped in the closed log, wayside bargains included.
- **The depth is not given away.** `runLengthLabel` says "Full descent" until this player has finished one.
- **Echoes wait.** They need quiet (nothing hunting within 8 tiles), take no turn and leave the camera alone. "Mind effects: off" hides the figures and
  keeps the text; reduced motion makes them stand still and fade.
- **Matches have none of it.** `opts.chambers === false` skips placement, and the competitive view drops the fields as well.

## Signs

| Light | Reads by | Placed |
| --- | --- | --- |
| flame | a bright, healthy torch close by | anywhere |
| fire | a sconce, brazier, candle, flare or burning ground that isn't your torch | beside a cold sconce |
| cold | crystal, fungus or pylon light with the torch low or out; or a spell cast, or lumen oil, beside it | near crystal, fungus or a mirror |
| dark | your torch out, in the dark | dark ground |
| fray | any light, sanity 20 to 59 | anywhere |

A sign gives its journal entry and one of: a stashed item, the floor's hidden doors and traps, the way down, 15 sanity, or a hint about the
region's guardian.

## Strange rooms

Chance 40% to try, about one floor in five after looking for space (some four a run). Tiers weigh 62 / 28 / 10. Rooms that start a fight are skipped on
swarm floors and floors with 18 foes or more. A strange room may take the place of a common scene, never of a regional room.

| Room | Tier | Offer | Catch |
| --- | --- | --- | --- |
| Forgotten Shrine | uncommon | 60 oil → 25 sanity and 60 turns the dark can't touch | the oil |
| Honest Stall | uncommon | an item for gold, or a ration if you are short | |
| Shut Grave | uncommon | vault-grade gear | two dead rise, unless your torch is out |
| Flame in a Jar | uncommon | 220 oil and a far clear light | below 60 sanity you drop it |
| Unlit Library | rare | floor survey, guardian hint, a scroll | a bright torch burns the book |
| Unclosed Circle | rare | an enchantment or a potion | 35 sanity |
| Black Hearth | rare | 90 oil → a real hearth on this floor | those it kept get up |
| Kept Flame | storied | rest by it, or take it: full torch, full sanity, a burning blade | it goes out, and the floor stirs |
| Listening Stone | storied | where everything on the floor is | it says your name, loudly |
| Tenth Camp | storied | an upgrade scroll | |

## Late scenes

`LATE_SCENES` in `worldPlaces.ts` are ordinary story scenes placed here rather than with the first ones. Scenes placed early claim a room before the
shop does: when these eight were in the early table, shops fell from 84% to 80% of eligible floors.

## Adding one

A sign, echo or strange room is one table row plus its journal entry; `npx tsx scripts/validateContent.ts 2` (`discoveryChecks.ts`) reports a missing entry or a region left
short. A strange room also needs a case in `bumpStrange` and in `createStrangeFocal`. Run `tests/discoveries.test.ts` and `scripts/validateFloors.ts`.
On a debug host the test panel has "Go:" buttons to whatever the current floor holds.
