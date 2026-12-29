# Torchworn: current state

Written 28 December 2026 for 1.9.0, with the phone figures and the nightly added for 1.9.1, the fights of 1.10.0, and the pace of 1.11.0. When it ages, replace it rather than patch it. What to do about it is in
[ROADMAP.md](ROADMAP.md), section 18, and phase by phase in [phases-after-1.8.md](phases-after-1.8.md). Contains spoilers.

**2.0.0, 29 December 2026:** new names for 14 things and no change to a rule. Its checks are in [handoff-2.0.0.md](handoff-2.0.0.md); everything below was measured on the versions it names.

## In short

- The game is **complete and technically sound**: 25 floors in five regions, six heroes with twelve paths, five guardians, six endings, the Endless Depths below, and co-op for four as a beta.
- It is for **friends**, not the public (decision 11), and it needs no more content.
- It is **thinly proven on people and devices**. No newcomer has been watched. One laptop has been measured, and one phone in play.
- The laptop **missed its frame targets even on Low** when it was last measured, on 1.6.1: about 14 ms of processor and 14 ms of graphics time in a typical frame, against 8 and 11.
- The phone, an Android 571 points wide, sent 144 minutes from play on floors 1 to 7 between 26 and 28 December, always on Low: **about 55 frames a second in play.** The share of rough moments given here before was wrong: of 39 since the 27th, 17 were the game's own slow pace at rest. 1.11.0 counts them properly, and nobody has played it yet. It lost its view
  once, on the 26th. The longest sitting since is 27 minutes. `npx tsx scripts/playReport.ts` prints this.
- 1.9.0 takes out three long pauses. On the laptop a change of graphics level now holds the page for 61 ms at most, where it had been 8 to 9 s. No phone has been measured for it.

- 1.10.0 makes floors 2 to 4 cost something and takes the jump out of floors 6 and 7 ([balance-report.md](balance-report.md)). **Whether it feels that way is for the owner to say:** play floors 1 to 8 on the phone.
- 1.11.0 draws about a fifth less on a calm floor and a third less in a fight, and keeps an even pace when a screen's full rate is out of reach. Proven by counting and by simulation; **no phone or laptop has shown it yet.**
- Until 1.10.0 a sealed treasury could not be opened in a party at all (REL-23).

## What was run

The nightly of 28 December on 1.8.0 (`9c846b9e`, GitHub run 52280809843), and the weekly fuzz on 1.5.1. Nothing since then changes a foe, an item or a floor. In fights, 1.8.2 changed two things: a sealed
duel ends when its champion joins you, and a fading ally drops what it carried (`RULESET` 7). 1.9.0 changes no rule for a hero alone; in a party, runes, sparks and torn pages work now. The nightly on 1.8.2 passed nine jobs of nine, with the win band at 32%. The one on 1.9.0 (run 52371766854) was red for one picture: the fire scene differed by 2.4% where 2% was
allowed. The same code gives 1.5% or 2.4% depending on the processor, so the fire is now allowed 4%, as lava is allowed 30%.

**Run by hand on 1.9.0, 28 December,** on a machine with four cores and no graphics chip:

| Check | Result |
|---|---|
| Unit tests | 2,933 in 322 files, all pass. One expected the old size of a button and was corrected |
| Types, content, fixed floors, the regression runs, speed of the rules | Pass |
| 42 full runs, every test player | No broken rule, no run without an end, no replay that differed. 21 were won, but over three dungeons only, so that is no win rate |
| All six heroes on the real page | Pass. **On 1.8.2 the Thornstalker's view breaks** (REL-22), since 1.6.1 |
| Two people and two bots, computer and phone | Pass |
| The page: play, input, phone, shop, reports, choices, wiring, safety, saving and coming back | Pass |
| Not run | Firefox and WebKit, 13,500 floors, 168 runs, the win band, guardians by build. The nightly does those |

**The last nightly, on 1.8.0:**

| Check | Result |
|---|---|
| Unit tests, balance files included | Pass; about 2,290 are written, in 320 files |
| 10,800 fixed floors and 2,700 fresh ones | No failure |
| 120 careful runs, Normal | **36 won, 30%** (band 15–35%): Runecaster 2 of 20, Thornstalker 5, Duelist 5, Vanguard 7, Cleric 7, Nightblade 10. The same seeds gave the same wins, hero by hero, as on 1.6.0: 1.7 and 1.8 didn't change the fights. Twenty runs can't rank six heroes |
| 168 full runs, every test player | **47 won, 28%**, median last floor 22. No broken rule, no run without an end, no replay that differed. The two faults of the last sweep are gone |
| Guardians against every build, co-op and match modes, determinism, memory | Pass |
| One floor in Firefox and in WebKit | Pass |
| Fixed pictures | On 1.8.0, 23 of 28 the same; the other five were changed on purpose and were drawn anew for 1.8.2. On 1.9.0, here: 27 of 28. The fire scene differs by 2.4% where 2% is allowed, and by the same 2.4% on 1.8.2, so it is this computer and not the change |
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
| Floors 6 and 7 | One dungeon of the sweep, `N361-9`, killed 16 of 18 runs there, whichever hero went in. Hard, not unfair: see [balance-report.md](balance-report.md) | Eased in 1.10.0: a careful hero takes about 42 on floor 7 instead of 62. Play it |
| Floors 21 and 22 | A typical run takes 137 damage on floor 21 and 342 on floor 22, against 89 on floor 19 and about 105 on 16 to 18. Floors 22 to 24 end 36 of the 121 lost runs. In the sweep before, with other dungeons, floor 21 was the peak with 305: the region is hard, not one floor of it | Phase 11, if play agrees |
| Frame time | One laptop at Medium, nine foes: 25 to 38 frames a second while cool, 14 to 24 once hot and busy, and no difference between 1.8.2, 1.9.0 and 1.10.0. The profile is flat. See the end of [render-profile.md](render-profile.md) | Phones |
| Some Mali phones | Lose the 3D view after about 15 minutes, and recover (REL-4) | An hour on such a phone |
| Two engines | Part of the solo and co-op rules is still written twice. Which part: [ONE_RULEBOOK.md](ONE_RULEBOOK.md) | One rule a phase |
| Origins | Weapon numbers follow Shattered Pixel Dungeon, by decision, under GPL-3 with credit. The last borrowed names went in 2.0.0 (REL-1) | Nothing, unless it goes public |

Open and accepted issues are in [known-issues.json](known-issues.json).
