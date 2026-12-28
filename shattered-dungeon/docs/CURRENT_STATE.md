# Torchworn: current state

Written 27 December 2026 for 1.6.1. It replaces the snapshot of 1.1.0. When it ages, replace it rather than patch it. What to do about it is in
[ROADMAP.md](ROADMAP.md), section 18. Contains spoilers.

## In short

- The game is **complete and technically sound**: 25 floors in five regions, six heroes with twelve paths, five guardians, six endings, the Endless Depths below, and co-op for four as a beta.
- It is for **friends**, not the public (decision 11), and it needs no more content.
- It is **thinly proven on people and devices**. No newcomer has been watched. One laptop has been measured, and one phone for a minute.
- The laptop **misses its frame targets even on Low**: about 14 ms of processor and 14 ms of graphics time in a typical frame, against 8 and 11.

## What was run

The nightly of 27 December on 1.6.0 (`cb83b3ea`), and the weekly fuzz on 1.5.1.

| Check | Result |
|---|---|
| Unit tests, balance files included | Pass; about 2,200 are written, in 304 files |
| 10,800 fixed floors and 2,700 fresh ones | No failure |
| 120 careful runs, Normal | **36 won, 30%** (band 15–35%): Runecaster 2 of 20, Thornstalker 5, Duelist 5, Vanguard 7, Cleric 7, Nightblade 10. Twenty runs can't rank six heroes |
| **168 full runs, every test player** | **Two faults, both fixed in 1.6.1.** A hero killed by gas gained a level from a foe the same gas killed next, and the run ended lost with 5 health. One test player walked between two tiles for 400 steps: its own mistake, not the game's |
| Guardians against every build, co-op and match modes, determinism, memory | Pass |
| One floor in Firefox and in WebKit | Pass |
| Fixed pictures | Pass, for the first time since the 1.5 backpack |
| Weekly fuzz, each run saved and reopened | Pass |

Play figures from the sweep of 1.5.1: 53% of ordinary fights and 23% of guardian fights cost no health, the room makes 3.3% of kills, the torch is out for 0.8% of turns, and 48 of 56 wins took the same ending.

## What nobody knows

1. Whether a newcomer gets past the first floors, and starts again
2. How long a run takes in minutes
3. Whether people notice the dark, the signs or the story
4. How it runs, and how warm it gets, on phones
5. Whether four people can finish an evening in co-op, and how long they wait for each other
6. Whether it can be finished by keyboard alone, or by screen reader

[hand-play-1.5.md](hand-play-1.5.md) and [play-session-sheet.md](play-session-sheet.md) are how to find out.

## Weak places

| Where | What | Next |
|---|---|---|
| Floors 6 and 7 | One dungeon of the sweep, `N361-9`, killed 16 of 18 runs there, whichever hero went in. Hard, not unfair: see [balance-report.md](balance-report.md) | Play it, then look at deaths by floor in the nightly |
| Floor 21 | A typical run takes 305 damage there, against 85 on floor 19 | Phase 3, if play agrees |
| Frame time | Measured by situation on one laptop at Medium: nine foes about 25 frames a second (21 in 1.6.0), a walk 26. **Short of a steady 30.** Most stairs take 0.1 to 0.3 s. See [render-profile.md](render-profile.md) | Phase 4, then devices |
| Some Mali phones | Lose the 3D view after about 15 minutes, and recover (REL-4) | An hour on such a phone |
| Two engines | Solo and co-op rules are written twice ([TECHNICAL_DEBT.md](TECHNICAL_DEBT.md), D-01) | One rule a phase |
| Origins | Some numbers and names follow Shattered Pixel Dungeon (REL-1) | The owner's decision |

Open and accepted issues are in [known-issues.json](known-issues.json).
