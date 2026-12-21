# Torchworn changelog

Newest first. See docs/RELEASE.md for how versions are cut.

## Unreleased — economy overhaul

Details, numbers and how to tune it: docs/economy-overhaul.md.

### Added
- Six kinds of merchant (Quartermaster, Armorer, Alchemist, Arcanist, Curio Dealer, Wandering Peddler), each with their
  own wares, services and prices for what you sell. Some meet you on the road, on floors without a fixed shop.
- Services: temper (+1), enchant (you choose), identify, lift a curse, and new wares.
- Showpieces: one Rare to Mythic item on some merchants' tables, worth saving for.
- A grand offering at the Altar of Greed: Epic or better gear.
- Short expeditions have merchants (they had none).
- New merchant screen: comparison with what you wear, one-tap junk sale with Undo, trade-in when the pack is full.
- Coins fly to the purse, hoards get a burst, and the phone HUD shows your gold.

### Changed
- All prices come from `src/core/economy.ts`. The same item costs the same on every floor, and price now follows rarity.
- Past floor 5, 60% of loose Common gear and 60% of loose Upgrade scrolls are coin instead.
- The run score counts gold found, spent or not (it used to count only what was left in the purse).
- Haggling is fixed by the floor's seed: reloading cannot reroll it.

### Fixed
- A second tap on Buy could buy whatever moved into the gap.
- Rarity was ignored in shop prices, so a deal could be resold at a profit.
- The sale price of unidentified gear gave away its level.
- Selling more than 12 items at once lost the oldest from buyback.
- Co-op: gold from a wayside event went to a purse nobody could spend.

## Unreleased — production readiness (phase 6)

### Fixed
- **Softlock**: a wounded explorer could spawn in the only corridor to the stairs. They block their tile until helped,
  so a player with no food or healing draught to give could never pass. Such layouts are now regenerated.
- Auto-explore no longer:
  - walks back and forth onto an item that won't fit in a full pack;
  - shuffles between two tiles when two unexplored edges trade places as "nearest" (targets are now ranked by walking
    distance, and every target has a real path);
  - switches off while an ally (a ward or a charmed creature) is in view;
  - offers a target its own pathing can't reach.
- Routes walk through allies (bumping one swaps places). A ward going in and out of sight used to flip the planned
  route with every step.
- In brimstone armour, standing in fire or on lava (harmless to you) no longer counts as a hazard to escape.
- Solo log line "You relights the sconce" now reads "You relight the sconce".
- Rescue quest-givers (and their prisoners) could be buried under a gallows-yard post. Room templates now keep clear
  of quest NPCs, shop stalls and barrels.
- Quest-givers no longer spawn inside optional vaults sealed behind a bargain door.
- Story scenes and landmarks stamped after floor validation could fence off a floor item or force a lava crossing.
  Floors are now validated again after those stamps.
- Saves share one IndexedDB connection: a new connection per autosave leaked, and two quick saves could land out of
  order.

### Added
- Auto graphics: an **Auto** option (now the default) that steps down when play stutters and back up after a long
  smooth stretch, with hysteresis and cooldowns so it can't bounce. Picking a preset or an advanced setting by hand turns
  it off.
- Perf panel: build id, a run line (seed, floor, turn, Auto status) and "Copy repro" (a state snapshot to rebuild the
  moment offline).
- QA tooling: `scripts/validateFloors.ts` (final-floor validator, thousands of seeds), `scripts/simulate.ts`
  (headless bot runs with stall/loop detection, failure bundles and exact replay), CI workflows (fast + nightly),
  `npm run check:fast` / `check:nightly`.

### Security
- `ws` under `engine.io-client` updated to 8.23.1 (GHSA-37g9-w4hg-h9qr). Lockfile only.
