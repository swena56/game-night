# Inventory, loot and merchant overhaul (2026-12-19)

Rules live in four shared modules; the solo engine, co-op engine (server-authoritative), bots and UI all call them.

| Module | What it owns |
|---|---|
| `src/core/itemRarity.ts` | Six tiers (Common → Mythic), colours + shape glyphs, affix pool, tier weights by depth and source, `rollLoot`, names, combat-rule helpers, Mythic Awakening, boss gear |
| `src/core/inventoryRules.ts` | Gear bag size, pouches and their limits, stacking, Pack Straps, save migration, junk / lock / favourite marks, bulk-sale protection, salvage value, auto-salvage rules, "least useful" item |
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

## Gear bag and pouches (1.5.0)

Until 1.5.0 there was one pack of 24 to 48 slots, and it was full on a quarter to a third of all steps past floor 5.

- **Worn:** nine slots: weapon, armor, helmet, gloves, boots, two rings and two trinkets. Worn gear takes no room.
- **Gear bag:** 16 slots, and 2 more for each region boss and each Pack Strap, 28 at most. Only what is worn, and wands, takes a slot.
- **Pouches:** potions, scrolls, food and oil, throwing and seeds, curios. They have no slots but a limit for each kind
  (`POUCH_LIMITS`): 5 healing potions, 5 of a food or oil, 6 of a seed, 12 of a throwing weapon, 3 of anything else. A strap
  adds 1 to every limit, 4 at most.
- **No limit:** gold, keys, quest and lore items, class tools, weapon runes, and what makes a hero for good (Scroll of Upgrade, Potion of
  Strength, Awakening Spark).
- A pouch takes what fits and leaves the rest of the stack on the floor. A full pouch offers no swap, a full gear bag does.
- Rewards and taking something off always go in, even past the limit. Old saves keep every item.

Helmets, gloves, boots and trinkets are never extra finds: `src/core/wornLoot.ts` puts them where one of the things that used to
fill the pack would have lain, and only scattered loot may give way. The list of what went and what came is in
[items-1.5.md](items-1.5.md).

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
