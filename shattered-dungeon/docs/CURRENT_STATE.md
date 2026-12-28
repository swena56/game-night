# Torchworn: current state

Written 28 December 2026 for 1.8.2. It replaces the snapshot of 1.6.1. When it ages, replace it rather than patch it. What to do about it is in
[ROADMAP.md](ROADMAP.md), section 18, and phase by phase in [phases-after-1.8.md](phases-after-1.8.md). Contains spoilers.

## In short

- The game is **complete and technically sound**: 25 floors in five regions, six heroes with twelve paths, five guardians, six endings, the Endless Depths below, and co-op for four as a beta.
- It is for **friends**, not the public (decision 11), and it needs no more content.
- It is **thinly proven on people and devices**. No newcomer has been watched. One laptop has been measured, and one phone for a minute.
- The laptop **misses its frame targets even on Low**: about 14 ms of processor and 14 ms of graphics time in a typical frame, against 8 and 11.

## What was run

The nightly of 28 December on 1.8.0 (`9c846b9e`, GitHub run 52280809843), and the weekly fuzz on 1.5.1. 1.8.2 changes no foe, item or floor, and in fights only this: a sealed duel ends when its champion joins you, and a fading ally drops what it carried (`RULESET` 7).

| Check | Result |
|---|---|
| Unit tests, balance files included | Pass; about 2,290 are written, in 320 files |
| 10,800 fixed floors and 2,700 fresh ones | No failure |
| 120 careful runs, Normal | **36 won, 30%** (band 15–35%): Runecaster 2 of 20, Thornstalker 5, Duelist 5, Vanguard 7, Cleric 7, Nightblade 10. The same seeds gave the same wins, hero by hero, as on 1.6.0: 1.7 and 1.8 didn't change the fights. Twenty runs can't rank six heroes |
| 168 full runs, every test player | **47 won, 28%**, median last floor 22. No broken rule, no run without an end, no replay that differed. The two faults of the last sweep are gone |
| Guardians against every build, co-op and match modes, determinism, memory | Pass |
| One floor in Firefox and in WebKit | Pass |
| Fixed pictures | 23 of 28 the same. The other five show what 1.7 and 1.8 changed on purpose (title, shop, tips, buttons); new ones are drawn with 1.8.2 |
| Weekly fuzz, each run saved and reopened | Pass on 1.5.1; not run since |

Play figures from the 168 runs: 54% of ordinary fights and 21% of guardian fights cost no health, the room makes 2% of kills, the torch is out for 1% of turns, and 38 of 47 wins took the same ending.

## What nobody knows

1. Whether a newcomer gets past the first floors, and starts again
2. How long a run takes in minutes
3. Whether people notice the dark, the signs or the story
4. How it runs, and how warm it gets, on phones
5. Whether four people can finish an evening in co-op, and how long they wait for each other
6. Whether someone who relies on a keyboard, a switch or a screen reader can finish it unaided. A script can, over five floors: [access-runs.md](access-runs.md)

[hand-play-1.5.md](hand-play-1.5.md) and [play-session-sheet.md](play-session-sheet.md) are how to find out.

## Weak places

| Where | What | Next |
|---|---|---|
| Floors 6 and 7 | One dungeon of the sweep, `N361-9`, killed 16 of 18 runs there, whichever hero went in. Hard, not unfair: see [balance-report.md](balance-report.md) | Play it, then look at deaths by floor in the nightly |
| Floors 21 and 22 | A typical run takes 137 damage on floor 21 and 342 on floor 22, against 89 on floor 19 and about 105 on 16 to 18. Floors 22 to 24 end 36 of the 121 lost runs. In the sweep before, with other dungeons, floor 21 was the peak with 305: the region is hard, not one floor of it | Phase 11, if play agrees |
| Frame time | Measured by situation on one laptop at Medium: nine foes about 25 frames a second (21 in 1.6.0), a walk 26. **Short of a steady 30.** Most stairs take 0.1 to 0.3 s. See [render-profile.md](render-profile.md) | Phases 9 and 10 |
| Some Mali phones | Lose the 3D view after about 15 minutes, and recover (REL-4) | An hour on such a phone |
| Two engines | Solo and co-op rules are written twice ([TECHNICAL_DEBT.md](TECHNICAL_DEBT.md), D-01) | One rule a phase |
| Origins | Some numbers and names follow Shattered Pixel Dungeon (REL-1) | The owner's decision |

Open and accepted issues are in [known-issues.json](known-issues.json).
