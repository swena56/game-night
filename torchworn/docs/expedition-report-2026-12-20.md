# Expedition report: dungeon identity round (2026-12-20)

> Out of date: made before the economy, builds, encounter and ecology work. See [baseline-1.0.1.md](baseline-1.0.1.md).

Made with `npx tsx scripts/expedition.ts --runs 20 --compare <baseline.json> --md <this file>`. "Before" is main at
4595d67, measured in a worktree with the same bot instrumentation (the bot's play is unchanged apart from never zapping
Lightning into its own pool). Numbers in brackets are changes from before. Other columns are averages for the runs that
reached that floor.

Careful bot, normal, 120 runs (seeds BAL-normal-<class>-0…19): **27 wins** (before: 24/120).

| Floor | Reached | Died | Turns | Damage taken | Heals | Oil burned | Refills | Pack | Gear | HP left | Level |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 120 (+0) | 0 (+0) | 264 (+0) | 8.3 (+0) | 0.3 | 265 | 0.3 | 12.7 | 8 | 100% | 1.1 |
| 2 | 120 (+0) | 3 (+2) | 353 (+16) | 14.4 (+0.1) | 0 | 353 | 1.3 | 21.8 | 13.3 | 97% | 2.6 |
| 3 | 117 (-2) | 0 (+0) | 354 (-2) | 12.5 (+1.1) | 0 | 356 | 1.1 | 29.6 | 15.1 | 100% | 4.2 |
| 4 | 117 (-2) | 0 (+0) | 483 (+27) | 13.6 (-1.1) | 0 | 530 | 1.7 | 34.7 | 17.6 | 100% | 5.8 |
| 5 | 117 (-2) | 0 (+0) | 100 (+2) | 9.8 (+1.5) | 0 | 120 | 0.4 | 35.2 | 18.2 | 99% | 6 |
| 6 | 117 (-2) | 0 (+0) | 469 (+30) | 30.6 (+3.2) | 0.2 | 591 | 1.8 | 39.6 | 22.6 | 99% | 7.3 |
| 7 | 117 (-2) | 0 (+0) | 588 (+12) | 35.9 (+2.1) | 0.1 | 723 | 1.7 | 42.1 | 25.7 | 98% | 8.9 |
| 8 | 117 (-2) | 1 (+1) | 621 (-8) | 33.1 (-0.1) | 0.1 | 682 | 1.2 | 43.2 | 26.2 | 96% | 10.4 |
| 9 | 116 (-3) | 0 (+0) | 618 (+2) | 24.9 (+0.7) | 0 | 616 | 0.9 | 44.4 | 28.4 | 96% | 11.8 |
| 10 | 116 (-3) | 0 (+0) | 136 (-4) | 16.1 (+1.5) | 0.1 | 152 | 0 | 45.4 | 28.6 | 97% | 12.1 |
| 11 | 116 (-3) | 0 (-1) | 558 (+5) | 38.5 (-5.5) | 0.1 | 644 | 1.3 | 49.2 | 30.7 | 95% | 13.3 |
| 12 | 116 (-2) | 1 (-3) | 674 (-1) | 47.1 (-6.4) | 0.3 | 583 | 0.7 | 50.2 | 32.8 | 94% | 14.8 |
| 13 | 115 (+1) | 0 (-1) | 694 (-263) | 42.8 (-15) | 0.2 | 551 | 0.6 | 50.9 | 33.2 | 92% | 15.9 |
| 14 | 115 (+3) | 1 (+1) | 741 (+0) | 56 (+15.1) | 0.3 | 416 | 0.4 | 51.6 | 34.6 | 86% | 16.6 |
| 15 | 114 (+3) | 4 (+1) | 115 (-9) | 56.2 (+2.5) | 0.4 | 67 | 0 | 52.3 | 34.8 | 80% | 16.9 |
| 16 | 110 (+2) | 0 (-2) | 663 (+23) | 131 (-27.7) | 1.1 | 634 | 1.1 | 55.5 | 37 | 87% | 18.4 |
| 17 | 110 (+4) | 4 (+2) | 696 (-10) | 117.6 (+2.8) | 0.9 | 520 | 0.5 | 56.4 | 38.5 | 82% | 19.6 |
| 18 | 106 (+2) | 3 (-2) | 735 (+28) | 144.1 (+1.3) | 1 | 475 | 0.5 | 56.7 | 39.3 | 77% | 20.8 |
| 19 | 103 (+4) | 3 (+3) | 719 (+7) | 118.6 (-22.9) | 0.8 | 423 | 0.3 | 56.7 | 41 | 76% | 21.5 |
| 20 | 100 (+1) | 1 (-1) | 97 (-4) | 82.5 (-25.3) | 0.6 | 62 | 0 | 57.5 | 41 | 73% | 21.9 |
| 21 | 99 (+2) | 27 (-1) | 714 (+101) | 489.2 (-5.7) | 4 | 571 | 0.8 | 60.1 | 42.5 | 56% | 23.1 |
| 22 | 71 (+2) | 22 (+1) | 685 (+78) | 384.1 (+16.1) | 2.6 | 534 | 0.4 | 61.5 | 46.4 | 49% | 24.6 |
| 23 | 49 (+1) | 13 (+1) | 765 (-100) | 432.6 (+109.5) | 3.2 | 570 | 0.3 | 61.3 | 47.4 | 52% | 25.9 |
| 24 | 36 (+1) | 9 (+1) | 670 (-185) | 297.6 (-43.8) | 1.8 | 493 | 0.4 | 61.4 | 49.1 | 56% | 26.8 |
| 25 | 27 (+1) | 0 (-2) | 156 (+21) | 108 (-93.6) | 0.8 | 86 | 0 | 64.1 | 49.9 | 72% | 27.2 |

## What the rows say

- **Win rate held.** 27/120 vs 24/120 before is within the ±6-run swing of a 120-run sample, so the band test
  (15–35%) holds with no difficulty tuning. Per class: Warrior 4, Mage 6, Rogue 4, Thornstalker 2, Bladedancer 5, Cleric 6.
- **Floor 21 is a cliff, in both builds.** About 29% of the runs that arrive on floor 21 die there, and damage taken jumps
  from roughly 110–150 a floor in region 4 to about 450–500. This is the biggest balance problem in the data. It is a
  design call (region 5's roster and the +15% late-foe step from round 2), so it was left as it is.
- **The pack keeps growing.** Carried items rise from about 12 on floor 1 to about 60 by floor 25. The bot salvages junk
  when it is nearly full, but most of the growth is stacks it never uses. The brief's "reduce accumulation" goal needs a
  loot-count pass, not a new system.
- **Healing draughts go unused until region 3.** The careful bot drinks fewer than 0.5 a floor before floor 11. Either the
  early game is too gentle (0 deaths on floors 3–10) or the bot hoards. A human playtest should settle which.
- **Oil is the steady clock.** 260–700 fuel a floor, refilled about once a floor, much the same in both builds.
