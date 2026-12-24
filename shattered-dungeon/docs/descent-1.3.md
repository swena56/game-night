# The descent bites (1.3)

Written 2026-12-24. What changed in 1.3, why, and what was measured. The plan is in [ROADMAP.md](ROADMAP.md) (TW-201 to 204, and parts of 302, 401, 402 and 403).
Contains spoilers.

**Everything measured here is bots.** Nobody has played these rules. A bot can show that something is possible, how often, and where the damage falls. It can't show that it is tense, fair or fun.

## What was wrong

The brief said guardians had won none of 426 fights. The reason was not their numbers:

- **Wands.** Every hero carried six or seven wands by floor 10, all refilling at once: about 20 charges there and 36 by floor 25. All six classes won the same way, from a distance.
- **Guardians hardly acted.** They struck on 2 to 7% of turns. About half of each fight they were warded or reeling, and they fled in terror for up to 23% of it. A marked attack cost the guardian its turn, so a hero who read marks was safer than one who was never attacked.
- **Rest erased every fight.** Heroes left nearly all floors at 94 to 100% health.
- **Floor 21 was a wall** because all of the last region's creatures arrived there together.
- **A lit torch cured the mind completely**, so sanity stood at 100 in the middle run.

## What changed

| Rule | Where | In short |
|---|---|---|
| Wounds | `core/wounds.ts` | Rest mends to 75% (60% on Hard) from floor 3. A fire of the place gives up to 15% more a floor |
| Attunement | `core/attunement.ts` | Only the best wands refill: Mage 4, Cleric 3, others 1. Merchants refill the rest |
| Difficulty | `core/difficulty.ts` | Hard is quicker guardians and weaker second draughts; foe health +10%, was +25% |
| Guardians | `core/bossScripts.ts`, `core/encounter.ts` | An answer to distance, to the third identical attack, and pressure in the last stage (`presses`, `patience`, `reach`) |
| Warnings | `core/enemyMoves.ts` | Ember Stinger's heavy spine and Brass Acolyte's palm strike are marked |
| Curve | `core/dungeon.ts`, `core/lateFoes.ts` | Last-region creatures arrive from floor 19; four smaller steps in place of the wall |
| Mind | `core/sanity.ts` | A torch steadies up to a line that falls by region (100, 90, 85, 80, 75); four foes fray the mind |
| Kegs | `core/actions/barrels.ts` | A throw or bolt sets one off |
| Light | `core/dungeon.ts` | A vigil candle for the oil flask on floors 4, 6 and 8 |

Competitive matches keep the old rules. Boss Rush and side runs keep the old rest.

## Full runs, before and after

Balanced bot, Normal, all six classes, the same seeds (`DESC-0` to `DESC-119`).

| | 1.2.0 | 1.3, first final batch | 1.3 as committed |
|---|---|---|---|
| Won | 23 of 106 (22%) | 41 of 106 (39%) | 5 of the first 22 (23%) |
| Damage on floor 21, middle run | 507 | 248 | not measured yet |
| Died on floors 21 to 24, of those who reached 21 | 34 of 57 | 17 of 58 | |
| Guardian fights lost | 1 of 356 | 3 of 384 | |
| Runs whose sanity fell below 80 | 18 | 73 | |
| Runs that broke a rule or hung | 1 | 0 | |

The first final batch had made the game easier. Foe toughness on floors 4 and up had been lowered as well as the unfair parts being taken out. It is back where it was on floors 4 to 20 and a touch higher from 21 (`lateFoes.ts`), and the
Cleric refills three wands, not two: that hero won 1 of 18 both before and after. **The committed numbers have only 22 runs behind them**; a full batch and a batch on Hard are still owed.

## Guardians

**With real runs' gear**: 96 arrivals taken from full runs, replayed by a bot that leaves marks and by one that ignores them.

| | Loses, leaving marks | Loses, ignoring marks |
|---|---|---|
| 1.2.0 | 0 to 1% | 0 to 1% |
| 1.3 | 1% | 23% |

**With shop gear and no stores** (`bossLab`, defensive build, 24 seeds), wins:

| | Mire | Vex | Colossus | Auric | Vaelor |
|---|---|---|---|---|---|
| 1.2.0, lit | 16 | 20 | 23 | 12 | 23 |
| 1.3, lit | 16 | 22 | 16 | 18 | 22 |
| 1.2.0, torch out and mind frayed | 7 | 23 | 21 | 7 | 14 |
| 1.3, torch out and mind frayed | 11 | 19 | 12 | 9 | 13 |

**The roadmap's target, a careful bot losing 8 to 15% from floor 10, is not met, and shouldn't be chased with these tools.** A harder version got nearer to it: the careful bot lost 4%. But it left a hero in shop gear with 1 win in 24 against the
Mire Sovereign, on floor 5, and none against Auric with the torch out. The two causes were guardians that mark and strike in one turn, and a pull that punished stepping back to drink. The first is now kept for the last stage of
Vex, the Colossus and Vaelor, and the Mire waits five turns before it pulls. A bot that never misreads a mark is a poor judge of this; people are needed.

## Defects found on the way

- A foe killed twice in one moment paid experience and loot twice (seed DESC-2).
- Two Clockwork Repairers could keep each other alive for ever.
- A guardian that marked an attack and kept its turn lost the attack: the ordinary foes' code took the wind-up for its own. This made a first round of guardian figures worthless; those above are from after the fix.

## Limits of these figures

- 14 of the 120 baseline runs were killed when the machine ran out of memory. They are left out on both sides of paired figures.
- Twenty runs a class can't rank classes.
- One bot, one style, one difficulty, except where it says otherwise.
