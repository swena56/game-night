# Items in 1.5: what goes, what stays, what is new

Status: **approved by the owner, 27 December 2026.**

## What the baseline says

120-run win band on 9a70ee7f (nightly): **29 of 120, 24%**. Mage 3, warrior 4, rogue 9, huntress 3, duelist 7, cleric 3 of 20.

Careful bot, 60 runs, seeds `GEAR-0…59` (`scripts/economy.ts 60 --jobs 3 --prefix GEAR`, then `scripts/itemCensus.ts`): 17 wins.
Full pack on 2 / 28 / 33 / 36 / 25% of steps, by region. Gear picked up: 48.6 pieces a run, 12.3 of them Epic or better.

The bot seldom reads, throws or wears for effect, so "unused" is a hint about supply, not proof that an item is bad.

**The pack fills with a few things that come too often:**

| Item | Found a run | Still in the pack at the end |
|---|---|---|
| Vigil Candle | 11.2 | 99% |
| Scroll of Magic Mapping | 8.8 | 94% |
| Scroll of Identify | 8.7 | 93% |
| Potion of Levitation | 8.7 | 85% |
| Scroll of Remove Curse | 5.9 | 87% |
| Smoke Bomb | 5.3 | all |

About half of these give way to the new gear. Levitation is never touched where a chasm vault needs it.
Rings (8.7 a run) and wands (9.6) are thinned too.

## Merged away: 14

The plan guessed 45. Read one by one, most of those do something of their own; these 14 do not. A saved one becomes the item on
the right, and its recipe now makes that.

| Goes | Becomes | Why |
|---|---|---|
| Lamplighter's Firepot | Liquid Flame | Thrown, both set the same 1-tile fire |
| Lanternwine | Lumen Oil | Same longer torch reach; Wick-Keeper's Cordial has the sanity |
| Draught of Stoneblood | Potion of Shielding | Both soak blows; this one also slows you |
| Draught of Dusk | Potion of Invisibility | The same, shorter |
| Scroll of the Way Back | Scroll of Teleport | Both leave a fight. Teleport now lands out of sight of any foe |
| Scroll of Rage | Scroll of Terror | One rare source, and it mostly harms the reader |
| Stone of Aggression | Stone of Blast | No floor, shop or recipe gives one |
| Flash Powder | Smoke Bomb | Both make foes lose you |
| Chain Net | Weighted Bola | Both hold legs; the net was made of two bolas |
| Wand of Briars | Wand of Regrowth | Both root the foe |
| Gravewax Oil | Jar of Rendered Tallow | Calm in the dark is what candles and cordial are for |
| Frostwick Oil | Spitfire Oil | Both work on foes beside you |
| Cistern Broth | Honeyed Stew | A weaker stew |
| Miner's Stew | Meat Pie | The same slow mending |

**199 - 14 + 30 = 215 items**, not the 185 of the plan. With pouches a rare kind no longer costs a slot, so there is less reason to cut.

## Changed

- **Last Word** shares its effect with the Confessor's Dirk. It becomes: below 50 sanity, kills give 6 sanity (every 3 turns) and
  hits deal 15% more.
- **Scroll of Earth-Shatter** is in no floor, shop or recipe list today. It joins the scrolls floors can hold.
- **Studded Gloves** is a weapon: renamed Studded Knuckles.

## New: 30 pieces

All are data for the property engine (`affixData.ts` conditions and triggers), so `LIMITS` and rests hold for them.

- **Helmets, gloves and boots** have no level, no strength need, no curse and nothing hidden. What you read is what it does.
- They take the place of other loot. The floor's layout and foes don't move.
- Regions say where a piece is found. Armorers sell the rest.

### Helmets

| Piece | Region | Style | Does |
|---|---|---|---|
| Diver's Helm | Cisterns | water | Standing in water, blows hurt 12% less |
| Lamplighter's Cap | Cisterns | light | In good light, +6% accuracy. Kindling a sconce gives 6 sanity |
| Watchman's Kettle Hat | Gaol | defence | Charged blows, and blows from elites and guardians, hurt 8% less |
| Pit Helmet | Warren | heavy | +1 armor, and nothing else to remember |
| Rodwright's Circlet | Metropolis | wands | Wands and spells hit 8% harder |
| Court Mask | Metropolis | precision | +8% critical chance against a foe with no other foe near it |
| Ash Veil | Halls | mind | The dark costs you 20% less sanity |
| Gloamhood | sold | dark | In darkness, foes notice you from 1 tile less |

### Gloves

| Piece | Region | Style | Does |
|---|---|---|---|
| Fighter's Wraps | Gaol | heavy | +8% damage with two or more foes beside you |
| Cutpurse Gloves | Gaol | dark | +10% damage to a foe you catch unaware |
| Tanner's Gauntlets | Cisterns | venom | Every fifth hit poisons for 3 turns |
| Pikeman's Grips | Warren | precision | +10% damage to a foe that is winding up |
| Linesman's Gloves | Warren | storm | Using a wand charges you: the next hit arcs a fifth of it to foes nearby (every 4 turns) |
| Rimed Mitts | Metropolis | frost | Every fourth hit chills for 2 turns |
| Furnace Mitts | Halls | fire | +10% damage to burning foes |
| Herbalist's Gloves | sold | alchemy | Using or throwing a seed gives 3 shielding (every 6 turns) |

### Boots

| Piece | Region | Style | Does |
|---|---|---|---|
| Cistern Waders | Cisterns | water | Standing in water, +12% evasion |
| Soft Soles | Gaol | dark | Your blows are heard 2 tiles less far |
| Hobnailed Boots | Warren | defence | With a wall right beside you, blows hurt 8% less |
| Sapper's Boots | Warren | elemental | Fire, gas, traps and shocks hurt 20% less |
| Courier's Boots | Metropolis | pace | You move 6% faster |
| Duelling Slippers | Metropolis | precision | Evading a blow gives 3 shielding (every 4 turns) |
| Gravedigger's Boots | Halls | curse | +10% evasion while you wear anything cursed or with a pact |
| Pilgrim's Sandals | sold | light | Your torch burns 8% less oil |

### Trinkets

Six styles had no trinket. Like the others, each has a price.

| Trinket | Style | Does | Costs |
|---|---|---|---|
| Rimeheart | frost | Every fifth hit freezes the water round the foe and chills it for 3 turns | Your torch burns 10% faster |
| Coilspring | storm | Using a wand charges you: your next hit arcs 40% of it to foes nearby (every 6 turns) | Shocks, fire and traps hurt you 20% more |
| Adderstone | venom | A hit on a poisoned foe deepens the poison by 1, up to 3 a turn | -6% damage from the blow itself |
| Still-Head | alchemy | A potion or scroll gives 5 shielding (every 8 turns) | Food, potions and gear heal you 10% less |
| Gallows Token | curse | With one cursed or pact piece worn, +6% damage; with three, blows hurt 10% less too | The Hollow notices you half again as fast |
| Plumb Bob | precision | Your critical hits strike a quarter harder | Foes notice you from 1 tile farther |

## Items no bot run turned up

In 120 full runs the bot never held these. None of them is out of reach of a player:

| Items | Why the bot has none |
|---|---|
| Gloamhood, Herbalist's Gloves, Pilgrim's Sandals, Lamplighter's Sword, Tollkeeper's Mail, Unlit Shroud, Broker's Ring, Wand of Hush, Scroll of Rekindling, Stillglass Ward, Lampblack Salt, Keeper's Charm, Gloam Ring | Merchants sell them; the bot doesn't buy them. All were on the tables of 40 counted dungeons |
| Riveter's Pike, Two-Crowned Misstrike, Hearth Hardtack | Prizes or trades of one room in one region, which the bot doesn't work through |
| Glassroot Lamp, Chargrilled Meat, Cracked Insulator | Made, not found: brewed, cooked by a fire, or what is left of a Porcelain Insulator |
| Bell | Lies in treasure rooms and barricaded vaults, which the bot seldom opens |
| Relic shards, lore pages, Awakening Spark, golden key, pickaxe, Pack Strap, gold | Not kept as items: counted, used on the spot, or only found past floor 25 or in side areas |

The bot takes only two or three pieces of gear a run out of chests. A player who opens them all finds more than the counts above.

## How it measured

Careful bot, normal difficulty, the same seeds for both versions: 120 of the economy set (`GEAR`) and 120 of the win band (`BAND`).

| | 1.4.1 | 1.5.0 |
|---|---|---|
| Wins | 62 of 240 (26%) | 75 of 240 (31%) |
| Gear bag full, by region | 3 / 30 / 29 / 38 / 29% of steps | 0 / 1 / 1 / 1 / 0% |
| Gear found a run | 49.9 | 46.6 |
| Epic or better a run | 12.4 | 12.5 |
| Gold earned a run | 6,271 | 6,538 |

- **Difficulty:** inside the agreed 15 to 35%, no class under 10% (mage 5 of 40, 6 of 40 before). It may be a little easier; the difference is
  within what chance gives. Without the second ring the bot won 35 of 120, without helmets, gloves and boots 35, with both 40, and
  33 on 1.4.1: they add up, and no single one is too strong.
- **Finds missed the plan's goal** (about 35 a run, 6 to 8 Epic or better). The plan had forgotten that guardians leave about eight Epic or
  better pieces a run. Those stay. Fewer finds than this would have to come out of quests, armories and hidden rooms.
- **What was tried:** fewer relics, rings and wands in chests; supplies in unlit rooms; plain gear as coin; elites with a wider list; gear
  sells for 20% of its worth instead of 30%; the new pieces a fifth weaker.
