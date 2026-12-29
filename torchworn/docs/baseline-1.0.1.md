# Torchworn on one page: 1.0.1+d4ec374

> **The baseline for phases 10 to 18.** To set a new build beside it:
> `npm run simulate -- --runs 120 --agent balanced --prefix <fresh> --json new.json`, then
> `npm run one-page -- new.json --before docs/baseline-1.0.1.json`. It replaces the tables in `expedition-report-2026-12-20.md`, which are from
> before the economy, builds, encounter and ecology work. Developers only: it names guardians and endings.

## What it says

- **Win rate: in the band.** 30 of 120 here. An earlier batch on the same rules (`LIVE101`) won 18 of 120, the bottom edge. Together that is 48 of 240, 20%.
  Two batches that far apart are ordinary luck: 120 runs only settle it to about 8 points either way.
- **The middle has teeth now, but floor 21 is still a cliff.** Floors 16 to 20 no longer jump, because floors 6 to 15 climb to meet them. Floor 21
  costs two and a half times the worst floor before it, and 37 of the 88 deaths are on floors 21 to 24. Ember Stingers alone made 17.
- **Guardians are still the safest floors.** 426 fights, none lost, and 1 to 6% of their marks hit. Phase 13 stands as planned.
- **Gold is not scarce.** The median run ends with about 2,650 unspent, out of 5,100 found.
- **Classes can't be ranked on 20 runs each.** Every interval overlaps. The Duelist's lead over the others in 1.0 isn't here.

**Rules broken: 2.** A burning foe shared the hero's tile (fixed since, with a test). A Cleric and a Gaol Bulwark mended by a chaplain couldn't hurt each
other: known, open and low, see `simulation-qa-findings.md`. The baseline was played before the two fixes of this phase; they touch about one run in 80.

Made 2026-12-24 with `npm run simulate -- --runs 120 --agent balanced --workers 2 --prefix P9BASE --json baseline.json --bundles sim-failures --log quiet`. 120 runs by balanced, normal.
Ranges in square brackets are 95% intervals. A bot is not a player: it never gets bored, lost or frightened, and never misses a tap.

**Won 30/120 = 25% [18%-33%]**. Median last floor 21, median run 9446 turns.
Rules broken: 1 loop, 1 invariant. Runs that reached the turn limit: 0.
Sudden steps in what a floor costs: floor 6 (14 to 24), floor 7 (24 to 56), floor 11 (56 to 98), floor 21 (193 to 494).

## By floor

| Floor | Region | Reached | Died | Median damage | Worst tenth | Healing | Health left | Turns | Pack full |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Sunken Cisterns | 120 | 1 | 8 | 25 | 2.9 | 100% | 251 | 0% |
| 2 | Sunken Cisterns | 119 | 0 | 11 | 32 | 3.8 | 100% | 318 | 0% |
| 3 | Sunken Cisterns | 119 | 0 | 10 | 27 | 2.2 | 100% | 336 | 4% |
| 4 | Sunken Cisterns | 119 | 0 | 14 | 34 | 3.2 | 100% | 358 | 14% |
| 5 | Sunken Cisterns | 119 | 0 | 3 | 25 | 5.4 | 100% | 57 | 13% |
| 6 | Iron Gaol | 119 | 1 | 24 | 79 | 16.5 | 100% | 374 | 7% |
| 7 | Iron Gaol | 118 | 5 | 56 | 194 | 53.9 | 100% | 463 | 9% |
| 8 | Iron Gaol | 113 | 0 | 42 | 137 | 25.9 | 100% | 431 | 28% |
| 9 | Iron Gaol | 113 | 0 | 49 | 180 | 43.3 | 100% | 468 | 41% |
| 10 | Iron Gaol | 113 | 0 | 17 | 56 | 17.4 | 99% | 69 | 30% |
| 11 | Crystal Warren | 113 | 4 | 98 | 270 | 73.7 | 99% | 590 | 13% |
| 12 | Crystal Warren | 108 | 3 | 113 | 362 | 88.2 | 98% | 639 | 13% |
| 13 | Crystal Warren | 105 | 3 | 111 | 281 | 85.6 | 97% | 637 | 32% |
| 14 | Crystal Warren | 102 | 5 | 105 | 333 | 94.3 | 98% | 593 | 39% |
| 15 | Crystal Warren | 97 | 0 | 15 | 83 | 22.3 | 99% | 81 | 31% |
| 16 | Gilded Underhold | 97 | 4 | 158 | 526 | 184.4 | 99% | 606 | 11% |
| 17 | Gilded Underhold | 93 | 9 | 193 | 632 | 201.5 | 98% | 631 | 8% |
| 18 | Gilded Underhold | 84 | 10 | 143 | 580 | 173.3 | 98% | 605 | 14% |
| 19 | Gilded Underhold | 73 | 6 | 162 | 438 | 158.3 | 98% | 568 | 27% |
| 20 | Gilded Underhold | 67 | 0 | 0 | 72 | 13.5 | 99% | 84 | 32% |
| 21 | Ashen Sanctum | 67 | 14 | 494 | 1010 | 416.7 | 97% | 758 | 17% |
| 22 | Ashen Sanctum | 53 | 12 | 342 | 1018 | 281.2 | 94% | 747 | 16% |
| 23 | Ashen Sanctum | 41 | 7 | 307 | 714 | 235.6 | 94% | 735 | 21% |
| 24 | Ashen Sanctum | 34 | 4 | 346 | 739 | 264 | 97% | 719 | 16% |
| 25 | Ashen Sanctum | 30 | 0 | 102 | 214 | 74.1 | 97% | 121 | 28% |

Deaths by cause: Ember Stinger 17, Crystal Mite 6, Hex Scribe 6, burning 6, Spark Weaver 5, Oculus of Ruin (charged blast) 4, Oculus of Ruin 4, Brass Acolyte 4.

## Guardians

| Guardian | Fights | Lost | Left | Median turns | Median healing | Marks that hit |
|---|---:|---:|---:|---:|---:|---:|
| mire sovereign | 119 | 0 | 0 | 31 | 0 | 2% |
| razor phantom | 113 | 0 | 0 | 36 | 0 | 1% |
| ironclad colossus | 97 | 0 | 0 | 49 | 0 | 3% |
| sovereign auric | 67 | 0 | 0 | 44 | 0 | 6% |
| vaelor | 30 | 0 | 0 | 73 | 0 | 2% |

## Classes

| Class | Won | Median last floor | Median turns |
|---|---:|---:|---:|
| cleric | 4/20 = 20% [8%-42%] | 18 | 7794 |
| duelist | 4/20 = 20% [8%-42%] | 22 | 11060 |
| huntress | 6/20 = 30% [14%-52%] | 22 | 9136 |
| mage | 4/20 = 20% [8%-42%] | 18 | 9488 |
| rogue | 4/20 = 20% [8%-42%] | 19 | 9510 |
| warrior | 8/20 = 40% [22%-61%] | 23 | 10338 |

## Gold, pack and dark

| A run | Now |
|---|---:|
| Gold found | 5081.4 |
| Gold spent | 3974.7 |
| Gold left, median | 2647 |
| Things bought | 13 |
| Services | 12.1 |
| Share of turns with a full pack | 17% |
| Lowest sanity, median | 100 |
| Share of turns with the torch out | 1% |

