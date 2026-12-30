# Torchworn: current state

Written 29 December 2026 for 2.0.0. When it ages, replace it rather than patch it. What is left to do is in [ROAD_TO_DONE.md](ROAD_TO_DONE.md). Contains spoilers.
The stages after 2.0.0 are in [roadmap-after-2.0.md](roadmap-after-2.0.md). Its section 2 says how three figures on this page (light, endings, wins) should be read.

**Since then:** 2.0.1 mended two faults, and 2.1.0 (29 December) brought smoother fights, a start that doesn't freeze, and talents that lead somewhere, which was not in the roadmap. It raised `RULESET` to 9.
2.2.0 adds guard posts and set-ups that can be used at once (`RULESET` 10, `GENERATION` 7).
2.3.0 adds next-floor merchant preparations and tighter gold, second marked answers for late guardians, balanced ending weights, a stronger Runecaster, and less-repeated recent rooms (`RULESET` 11, `GENERATION` 8).
The figures below are still those of 2.0.0.

## In short

- The game is **complete and technically sound**: 25 floors in five regions, six heroes with twelve paths, five guardians, six endings, the Endless Depths below, and co-op for four as a beta.
- It is for **friends**, not the public (decision 11), and it needs no more content.
- **No critical or high fault is open** ([known-issues.json](known-issues.json)).
- It is **thinly proven on people and devices**. Nobody has been watched playing it, and no full run by hand is on record.

## What was run

The checks of 2.0.0, with their results, are in [handoff-2.0.0.md](handoff-2.0.0.md). What the test players showed in the nightly of 29 December (GitHub run 52523330426):

| | Result |
|---|---|
| 120 careful runs, Normal | **38 won, 32%** (band 15–35% then; 31–51% since 30 December, [why](balance-report.md)): Runecaster 3 of 20, Cleric 4, Thornstalker 6, Duelist 7, Nightblade 8, Vanguard 10. Twenty runs can't rank six heroes |
| 168 full runs, every test player | **64 won, 38%**, median last floor 22. No broken rule, no run without an end, no replay that differed |
| Ordinary fights | 53% cost no health, 13% cost 40% of it or more; 10.7 turns in the middle |
| Guardian fights lost | Mire Sovereign 4%, Vex 3%, the Colossus 1%; Auric and Vaelor not once |
| Light | The torch is out for 2% of turns |
| Endings | 47 of the 64 wins took the same one |
| Gold | About 5,100 found in a run, 3,800 spent, 2,300 left over |

## Speed

| Device | Known |
|---|---|
| A phone, 571 points wide, always on Low | 12 minutes in motion on 1.11.0, floors 1 to 6: no rough moments, aiming at 90 a second |
| A laptop with an HD 620 | At Medium with nine foes 25 to 38 frames a second while cool, 14 to 24 once hot and busy, alike on 1.8.2, 1.9.0 and 1.10.0 |
| A computer on 1.11.1, 29 December | About 7 a second in the middle, on Low. Half of the readings were the slow pace of an untouched scene; in motion the processor needed 35 to 55 ms for a picture. No recent version made it slower. Probably the same laptop, hot: see the end of [render-profile.md](render-profile.md) |
| An hour in one sitting | Unproven; the longest is 28 minutes |

## What nobody knows

1. Whether a newcomer gets past the first floors, and starts again
2. How long a run takes in minutes
3. Whether people notice the dark, the signs or the story
4. How warm a phone gets, and whether one that lost its view before 1.6 still does (REL-4)
5. Whether four people can finish an evening in co-op, and how long they wait for each other
6. Whether someone who relies on a keyboard, a switch or a screen reader can finish it unaided. A script can, over five floors: [access-runs.md](access-runs.md)

[hand-play-1.5.md](hand-play-1.5.md) and [play-session-sheet.md](play-session-sheet.md) are how to find out.

## Weak places

| Where | What | Next |
|---|---|---|
| Floors 6 and 7 | Were a jump; eased in 1.10.0 ([balance-report.md](balance-report.md)) | Play it |
| Floors 21 to 24 | The hardest stretch for every test player | Only if play agrees |
| Heroes | The Runecaster won 3 of 20 again, as on 120 other dungeons | 120 runs of her own, if somebody finds her weak |
| Two engines | Six rules are still written twice, for solo and co-op: [ONE_RULEBOOK.md](ONE_RULEBOOK.md) | When a fix touches one of them |
| Origins | Weapon numbers follow Shattered Pixel Dungeon, by decision, under GPL-3 with credit. The last borrowed names went in 2.0.0 | Nothing, unless it goes public |
