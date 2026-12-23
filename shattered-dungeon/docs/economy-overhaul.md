# Economy overhaul (2026-12-21)

All numbers live in `src/core/economy.ts`. Stock is in `merchantStock.ts`, services in `merchantServices.ts`, transactions
in `merchant.ts`; solo and co-op share all four.

## What was wrong

A full run earned about 8,500 gold (runs that reached the end: 9,000–11,500) and spent about 180: 2%. By floor 21 the
purse held over 6,000 and nothing in the game cost more than a few hundred, so every ware was always affordable.

Faults found on the way: price ignored rarity (a Legendary ring for 84g; a deal could be resold at a profit); the sale
price of unidentified gear leaked its level; a double tap bought the next ware along; haggling could be rerolled by
reloading, and solo could haggle from anywhere; buyback forgot everything past 12 items; the score counted gold only if
it was not spent; short expeditions had no shops.

## Measured

Careful bot, the same 12 seeds (`ECO-0…5, 12…17`) on the old and the new code.

| Per run | Before | After |
|---|---|---|
| Runs won | 8 of 12 | 8 of 12 |
| Gold earned | 8,400 | 10,800 |
| Gold spent | 180 (2%) | 6,500 (60%) |
| Left at the end | 8,300 | 4,300 |
| Share of income from selling and salvage | 11% | 28% |
| Merchants visited | 4.1 | 6.4 |
| Purse on arriving at floor 21 | 6,300 | 3,400 |
| Showpieces affordable when met | – | 31 of 44 |

Food, oil and healing were affordable at every visit. Tempering takes 55% of what is spent.

**Difficulty.** Bought power came on top of free power at first and the careful bot won 10 of 16 runs instead of 6. Moving
part of the loose Upgrade scrolls to coin and steepening the temper price brought it back: 12 wins in 28 before,
13 in 28 after (16 warrior and mage, 12 of the other classes). The balance test's 15–35% band runs the 16 warrior and
mage games: the old code wins 6 (37.5%) and this one 7 (44%), so it fails on both. Runs vary a lot: these samples are too small to compare classes.

## Rules the numbers keep

- Nothing resells at a profit, whatever discounts stack (tested for every item, tier and merchant).
- The same thing costs the same on every floor. Deeper merchants are dearer because they sell better things.
- Supplies stay cheap; each temper costs 1.8× the last level and 50% more per work at the same forge.
- Every service carries the price the player saw. If it has changed, it is refused and nothing is taken.
- Stock, haggling and restocks come from the floor's seed on their own stream.

## Tuning

    npx tsx scripts/economy.ts 6 --policy careful          # earned, spent, purse and affordability per floor
    npx tsx scripts/economy.ts 6 --policy careful --from 6 # another slice, to run side by side
    npx vitest run tests/economy.test.ts

`--immortal` measures the economy without deaths, `--json file` keeps the raw runs.

## Known limits

- The Viscosity glyph has no effect in combat (it had none before), so no merchant sells it.
- Bots in co-op do not shop.
- A ranked run recorded before this change cannot be replayed after it.
- The bot sticks on floor 3 with seed `ECO-6` (warrior), in the old code too.
