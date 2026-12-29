# Echoes of the Depths: 149 items become 201

52 items whose point is where, when and against whom they work. Base numbers sit at or under the plain piece of the tier.

## Where things live

| What | File |
| --- | --- |
| The items: numbers, regions, merchants, properties | `core/expansionItems.ts` |
| Properties a pattern carries itself (`innate`) | played by `core/gearMods.ts` and `core/actions/gear.ts`, like any rolled one |
| Potions, scrolls, thrown, seeds, wands, artifacts, pools | `core/actions/expansion.ts`, called by both engines |
| Where they turn up | `core/expansionLoot.ts` |
| Drawing out a rune, recasting a pattern | `core/merchantServices.ts` (`extract`, `recast`) |
| The journal's Items page | `core/compendium.ts`, `ui/journalPanels.tsx` |
| Ground models and pack pictures | `render/expansionItemModels.ts` |
| Checks | `core/expansionChecks.ts`, `tests/expansion_*.test.ts` |

## Rules it keeps

- **No more loot.** A regional find takes the place of another of its kind, gear only of its own tier, and a merchant's own
  piece takes the place of a ware. Draughts and scrolls go kind for kind (`STANDS_IN`), so a pack fills no faster. Healing, strength, upgrades, identify, remove curse, food and plain oil are never replaced.
- **Old saves load.** An innate property follows from the template and is never written on the item.
- **Matches are as they were.** Competitive floors, shops and rules see none of it.
- `exotic: true` keeps a template out of every pool that draws on the whole catalog.
- **Limits.** Innates share the caps, rests, four triggers a turn and floor allowances of all properties. Briars can't take
  hold of a foe that is still dragging. The three charged artifacts share one 12-turn breath, and a second copy gathers
  nothing. Shields are set, not added. Pools drain after 20 turns. Guardians keep their wind-ups and their footing.

## Gold

- The arcanist **draws out a rune** whole. The armorer **recasts** a plain piece in a regional pattern of its tier: level,
  rarity, properties, enchantment and rune stay, once a piece, and the quote names the pattern.
- Seven pieces are only ever sold: Tollman's Mace, Tollkeeper's Mail, Lamplighter's Sword, Broker's Ring, Unlit Shroud,
  Wand of Hush, Scroll of Rekindling.

## Measuring

    npx tsx scripts/expansion_census.ts --seeds 40
    npx tsx scripts/economy.ts 24 --immortal --prefix ECHO --jobs 2

Run both on two checkouts with the same seeds.

RESULTS_HERE
