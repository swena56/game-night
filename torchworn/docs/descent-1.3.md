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

| | 1.2.0 | An easier draft | 1.3.0 as released |
|---|---|---|---|
| Won | 23 of 106 (22%) | 41 of 106 (39%) | 20 of 106 (19%); 23 of 120 over all seeds |
| Damage on floor 21, middle run | 507 | 248 | 300 |
| Died on floors 21 to 24, of those who reached 21 | 34 of 57 | 17 of 58 | 25 of 46 |
| Deaths before floor 16 | 30 of 83 | 26 of 65 | 33 of 86 |
| Guardian fights lost | 1 of 356 | 3 of 384 | 4 of 343 |
| Runs whose sanity fell below 80 | 18 | 73 | 67 |
| Runs that broke a rule or hung | 1 | 0 | 0 |

The draft had lowered foe toughness on floors 4 and up as well as taking the unfair parts out. It is back where it was on floors 4 to 20 and a touch higher from 21 (`lateFoes.ts`).

By hero, won of about 18 each, 1.2.0 then 1.3.0: Warrior 6, 1; Rogue 3, 6; Huntress 2, 6; Duelist 6, 3; Mage 5, 4; Cleric 1, 0. Too few to rank, but the two who fight at arm's length were plainly behind.

**Why, and what 1.3.1 did.** With the same spear a Duelist dealt 25 a swing, the Vanguard 14 and the Lampbearer 15. Both had been promised strength in melee and had none outside one path each; a pack of wands hid it. And the balance bot never
raised the Lampbearer's barrier, so that hero had always been measured without its main defence. Now (`core/aegis.ts`) the Aegis Sigil grows a point a level and is whole again in about 72 turns whatever its size, a Vanguard's blows land 25%
harder while it holds, and a Lampbearer's carry light from a Bright torch. The bots raise the barrier.

| 40 runs each: 20 old seeds, 20 fresh | Won | Typical damage, floors 16 to 19 |
|---|---|---|
| Vanguard | 9 of 40 (23%); was 2 of 20 | 180, was 304 |
| Lampbearer | 6 of 40 (15%); was 1 of 20 | 288, was 333 |

The Lampbearer is still the hardest hero to win with. The other four are untouched.

**Hard**: 24 runs, 5 won (21%), about the same as Normal. The new Hard may not be harder. There is no 1.2.0 figure for Hard to compare it with.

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
