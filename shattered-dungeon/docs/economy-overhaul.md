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

# Round 2 (2026-12-23): scarcity, specialists and services

## Measured

`npx tsx scripts/economy.ts 24`, the careful bot, seeds `ECO-0…23`, the old rules and the new ones.

| Per run | Before | After |
|---|---|---|
| Runs won | 6 of 24 | 6 of 24 |
| Gold earned | 8,700 | 7,660 |
| Gold spent | 5,110 (59%) | 4,460 (58%) |
| Left at the end, median | 3,970 | 2,650 |
| Left at the end, mean | 3,580 | 3,200 |
| Gold spent on tempering, all runs | 66,800 | 39,900 |
| Showpieces affordable when met | 91% | 69% |
| Gear picked up | about 68 | about 61 |
| Rare gear picked up | 18.3 | 12.8 |
| Steps with a full pack, floors 6–10 / 11–15 / 16–20 | 38 / 39 / 20% | 30 / 38 / 14% |

Six ways of playing, 12 seeds each (`--compare`): every one won 2 or 3 of 12, so none dominates; 13 of 72 in all
against 14 of 72 before. Twelve runs a strategy only shows large differences.

Win band (20 runs a class, seeds `BAND-<class>`): 32 of 120, 26.7%, inside 15–35%; the builds branch measured 38%.
Duelist 10, rogue 7, warrior 5, huntress 4, cleric 4, mage 2 of 20.

What still falls short:

- **Saving everything is not punished.** `conserve` spends 180 gold a run and wins 2 of 12, like the rest. Gold buys
  choice and depth (gear +11 against +8), but healing decides most deaths.
- **Ordinary goods are always affordable.** Only showpieces and tempering make the bot choose.
- **Packs are still often full on floors 6–15.** Weapons and armor are about 6% of a full pack; the rest is varied supplies
  and wands, so thinning gear further would not help. The bot seldom sells supplies; a player can.

## What changed

- **Income**: gold piles from floor 6 hold 65%; loose gear, rings and wands, the spare trinkets in ordinary chests and
  statue-room weapons are thinned, some of them into supplies. Rare and better roll less often from the floor. Locked and
  cursed chests keep their items. Competitive matches keep the old tables.
- **Merchants**: eight kinds, each with its own figure, sound, stock and services. New: the archivist, and the Lampless
  (floor 7 on, 22%), who will not trade with a hero whose torch burns bright and takes some prices in sanity.
- **Services**: refuel, mend, steady, alms (for a hero short of oil and coin), set an edge, attune, transmute, survey; the
  Lampless whisper, barter and unname. Two tempers per merchant. No service takes a hero below 20 sanity.
- **Keeper's Charm**: burns by itself when the torch goes out or sanity falls under 20.
- **Screen**: filters, search, one question before a dear, irreversible, sanity-priced or fine sale, lock, favourite and
  sell-later marks, "Tick weaker gear" (never sells by itself). A piece the player marked goes with "Sell all junk" even if
  the game thinks it might be an upgrade; Legendary, Mythic, locked, favourite and class items never do.

## Exploits closed (tests/economy_services.test.ts)

- Curio boxes could be opened anywhere, without limit, and overfilled the pack: now one of each tier per merchant.
- A slain guardian struck again in the same blow paid twice, in solo and co-op.
- Called-up foes paid gold to a Ring of Wealth or a Lucky blade without end.
- The co-op server refused the Rework service.
- A wandering merchant could move into a monster nest and turn out its brood (not an exploit, found by the same tests).
- 220 random trades at each of seven merchants never leave a hero worth more; reloading never restocks a table.

## The lab

    npm run economy -- 24 --jobs 2                  # one strategy: regions, tiers, what fills a full pack
    npm run economy -- 12 --compare --jobs 2        # balanced, cautious, aggressive, stealth, conserve, specialist
    SPD_URL=http://localhost:5201/ node tests/shattered_economy_shots.js outDir phone trade   # needs the dev server

## Limits

- Curio boxes and the salvage anvil are solo only. Bots in co-op still do not shop.
- Ranked runs recorded before this round cannot be replayed after it: loot and stock differ.
