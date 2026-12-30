# One dungeon, two engines: what is shared and what is not

Written 28 December 2026 for 1.9.0. A hero alone is played by `src/core/engine.ts`, a party by `src/core/coopEngine.ts`. Players should not have to learn two games, so
a rule belongs to both unless this page says why not. Read it before you change a rule, and change it with the rule.

**Where a rule lives.** What a thing *does* goes into `src/core/actions/` or another shared file. Each engine keeps what only it can know: whose turn it is, who hears of
it, and how it is told. `tests/one_dungeon_two_engines.test.ts` plays the same moment in both and fails when they part.

## Shared: one rule, called by both

| Rule | File | Held by |
|---|---|---|
| Potions and scrolls, drunk, read, or used straight off the floor | `actions/consumables.ts` | parity test |
| Throwing: flasks, seeds, runestones, bolas, knives, bombs | `actions/throws.ts` | parity test |
| Runes and the Awakening Spark, used on gear | `actions/infuse.ts` | parity test |
| Seeds eaten, charged artefacts, food, lamp oil | `actions/items.ts`, `actions/food.ts` | unit tests |
| Putting gear on and taking it off | `actions/wear.ts`, `equipment.ts` | unit tests |
| What softens a blow, and the class's last line of defence | `actions/hurt.ts` | parity test |
| Being shoved, falling, slamming into things | `actions/shove.ts` | parity test |
| Fire, gas, oil, water, wind, ice, doors, kegs | `environment.ts`, `actions/barrels.ts`, `hazards.ts` | parity test for wind, blackout, ice, smoke and shoves |
| Light, sanity, the Hollow | `actions/darkness.ts` | unit tests |
| Shrines, set pieces, meetings, camps | `actions/shrines.ts`, `setpieces.ts`, `meetings.ts`, `prep.ts` | unit tests |
| Vaults and regional rooms | `actions/vaults.ts`, `actions/regional.ts` | only by whole runs in the tests: no test of their own calls these two files |
| A floor's bounty | `actions/bounty.ts` | parity test |
| A torn page, and the strength a finished region gives | `actions/lore.ts` | parity test |
| A contract of the Endless Depths | `actions/contract.ts` | parity test |
| Gear that answers a hit, a kill, a step into the dark | `actions/gear.ts` | unit tests |
| Foes' marked blows and the guardians' fights | `enemyMoves.ts`, `encounter.ts`, `bossScripts.ts` | unit tests |
| Finds that can be crept to: the Sleepers and the guard post | `sleepers.ts`, `guardPost.ts` | unit tests, and the floor check proves each quiet way |
| Floors, loot, merchants, prices | `dungeon.ts`, `itemRarity.ts`, `merchantStock.ts`, `merchantServices.ts` | unit tests |

## Different on purpose

| What | Alone | In a party | Why |
|---|---|---|---|
| Turns | You act, then the world does | Heroes act in rounds; a waiting hero can be passed over | Nobody should wait for one person |
| Falling | The run ends, unless something saves you | You are downed, and a friend can raise you | Losing a friend's evening to one blow is no fun |
| Gold | Your purse | One purse for all | No arguments over coins |
| Setting a rune | Free | Takes your turn | All handling of gear takes a turn in a party, so that nobody re-arms in the middle of a round |
| Hidden doors and traps | Found by searching, or by the classes that sense them | Also noticed now and then in passing, by a roll of its own | A party walks past more than it searches |
| "Drink an unknown potion next to a foe?" | Asked first, if the setting is on | Not asked | The server takes a command as meant |
| Bounty rewards | Yours | Gold to the shared purse, the item to one hero | One item can't be split |
| Challenges such as On Diet, the daily and weekly runs, Echoes | Yes | No | They measure one player. Endings are for both |
| Party orders, trading places, rescue, reactions | No | Yes (`actions/party.ts`) | They need a friend |
| Matches (five modes) | No | Their own switches: no lore, no rituals, no gear answers, plain senses | Frozen; see D-05 in [TECHNICAL_DEBT.md](TECHNICAL_DEBT.md) |

## Still written twice

These do the same thing in two places. The numbers come from shared files (`combat.ts`, `balance.ts`, `classCombat.ts`), but the order of steps is kept by hand. Move one
with the feature that needs it, never as a job of its own, and give it a parity test first.

| Rule | Alone | In a party |
|---|---|---|
| A melee blow, from aim to on-hit effects | `attackEnemy` | `heroAttackEnemy` |
| Damage to a foe, and its death and loot | `applyDamageToEnemy`, `handleEnemyDeath` | `damageEnemy` |
| Wands | `zapItem` | the `zap_item` command |
| Damage to a hero after the shared softening | `damageHero` | `damageHero` |
| A turn of the world: statuses, hunger, regrowth | `tickHeroSurvivalAndWorld` | `tickPartyAndEnvironment` |
| A hero's derived numbers from gear and talents | `recalcHeroDerived` | `recalcHeroDerived` |

## How the gaps were found

On 28 December every item in the game was used, thrown and, where it can be, zapped once in each engine, on the same small stage, and the outcomes were compared. The only
differences left came from the world moving on: solo runs it at once, the server at the end of the round, so a foe in fresh flames is already burning in one and not yet in
the other. Reading the two item paths side by side then found what a
sweep without a target can't: a party could buy runes and find Awakening Sparks, and the engine dropped both without a word. Torn pages had the same fate: they took a slot
in someone's pack for good. All three are fixed in 1.9.0.
