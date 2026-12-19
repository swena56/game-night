# Inventory, loot and merchant overhaul (2026-12-19)

Rules live in four shared modules; the solo engine, co-op engine (server-authoritative), bots and UI all call them.

| Module | What it owns |
|---|---|
| `src/core/itemRarity.ts` | Six tiers (Common → Mythic), colours + shape glyphs, affix pool, tier weights by depth and source, `rollLoot`, names, combat-rule helpers, Mythic Awakening, boss gear |
| `src/core/inventoryRules.ts` | Backpack capacity, what takes a slot, stacking, Pack Straps, save migration, junk / lock / favourite marks, bulk-sale protection, salvage value, auto-salvage rules, "least useful" item |
| `src/core/itemEval.ts` | Verdicts (upgrade, maybe upgrade, sidegrade, weaker, unique, suggested junk) with reasons and stat deltas vs worn gear |
| `src/core/merchant.ts` | All-or-nothing sales (whole stacks), buyback (12 per merchant), salvage, full-pack swap with a floor item |

## Tiers

| Tier | Glyph | Weapons / armour get | Rings / wands get |
|---|---|---|---|
| Common | ● | nothing (may be cursed) | — |
| Uncommon | ▲ | 1 minor affix (stat) | +1 |
| Rare | ◆ | minor + notable (combat rule); never cursed | +1, wands +1 charge |
| Epic | ✦ | minor + notable + enchant/glyph (or edge), +1 | +2, wands +1 charge |
| Legendary | ★ | minor + notable + signature power, +1, unique name | +3, name |
| Mythic | ✺ | minor + 2 notables + signature + enchant/glyph + Awakening, +2, name | (capped at Legendary) |

Luck = depth + source bonus (floor 0, shop 2, chest 3, reward 4, vault 5, elite 6, champion 8, boss 10).
Vaults give at least Uncommon, champions Rare, bosses Epic. Every region boss drops one piece of Epic+ gear.

## Backpack

- 24 slots; +4 per region boss and per Pack Strap (merchants, 90g + 6g/floor), up to 48.
- No slot: worn gear, gold, keys, quest items, lore pages, and the belt pouch (seeds, throwing items).
- A full pack refuses floor pickups (the item stays and the bag offers a swap) and purchases. Rewards and
  unequipping always go in, even past the limit. Old saves keep every item.

## Drop rates

Loose gear scattered on floors is thinned in `finalizeFloorLoot` (weapons/armour and rings keep 60%, wands all) with
its own RNG, so a seed's layout and enemies are unchanged. Measured with `scripts/loot_census.ts`: ~90 gear pieces
picked up per full run before, about half now, each with a tier.

## Bot balance check (normal difficulty, same seeds before and after)

| Policy | Seeds | Before | After |
|---|---|---|---|
| careful | 18 | 22% wins, avg deepest floor 21.6 | 22%, 22.1 |
| strong | 36 | 44%, 22.1 | 33%, 21.7 |

The first build (no belt pouch, bots unaware of the limit) won 0%: the pack limit is the lever, not rarity.
