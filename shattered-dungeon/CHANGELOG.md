# Torchworn changelog

Newest first. See docs/RELEASE.md for how versions are cut.

## 1.0.1 (unreleased)

### Changed
- The view zooms out further: 34 tiles tall, up from 24 (#2785).
- Wall torches are drawn brighter and reach a little further. What counts as lit in the rules is unchanged (#2786).
- Tall grass parts around heroes, foes you can see and loot, so it no longer hides them (#2788).
- You can see through two tiles of tall grass, and so can foes. The third still hides what is behind it (#2788).

### Fixed
- Tapping a sealed vault opened its bargain and the same tap closed it again, so only the button worked. A tap that opens
  any window no longer presses what appears under the finger (#2789).
- Keys no longer move the hero behind a window that is waiting for a choice (relic, edge, preparation, Boss Rush, the chasm
  warning) or behind the title. Those choices can't be taken by a key held down as they open, and Escape closes the chasm warning.
- Co-op: a sleeping foe in view could hold the party in combat for ever while a patrol moved elsewhere.

## 1.0.0 (release candidate, 2026-12-23)

### Added
- **Darkness means something.** Light is worked out tile by tile from every real source, so putting your torch out takes
  away only its own light. Time in the dark wears down a sanity meter (0 to 100, five states). It never costs health.
- **The Hollow**, which notices those who stay in the dark too long. It warns, watches, follows and then hunts. Real light
  undoes it, and it pays nothing.
- Vigil Candles, the Wick-Keeper's Cordial, the Gloam Ring, and marks that only the dark shows.
- Settings for low-sanity effects, a steady flame and the volume of unsettling sounds. None of them changes the rules.
- Bosses fight in stages, with wards to break between them.
- Regional rooms, party teamwork, run modes, preparation choices and accessibility options.
- Co-op: lead an absent teammate's hero from the party panel until they return.
- Doors, traps, drains, pipes, bones, cracks, chasm edges, casks and crates are modelled, and cost fewer draw calls.
- New models for the Loot Gremlin, the Clockwork Repairer and the Scavenger Hound.

### Changed
- Deaths have weight: a stagger, a fall, a bounce and a beat lying still.
- Ordinary foes from floor 11 on are tougher, to keep pace with what merchants sell (docs/balance-report.md).
- The Thornwood Bow gains a little extra damage from level 13, to keep pace with those foes.
- Player against player: the Thornstalker has 6 more health.
- Runs saved in 1.0 can't be opened by older versions, which now say so instead of crashing. Older runs still open.
- When nobody conquers the dungeon, nobody is named the winner.

### Fixed
- Wand bolts, arrows and thrown weapons were removed the moment they were fired.
- The aim line and Quick Throw ignored crates and pillars that stop a shot.
- Flares gave no light.
- Dying in a side branch named "Floor 1072", as did the floor badge, the run history and the room's scoreboard. A hero who died
  there also left their bones on a floor nobody could reach.
- Co-op: a follower could keep stepping out of a doorway to make way for a leader already on the stairs.
- Storeroom barrels could be drawn without their wood.
- A chasm island could strand a hero.
- About one floor in 2,500 put a story scene behind bars or in a sealed cave pocket, where nobody could reach it.

### Known limits
- Side branches, runes and endless descent are solo only.
- Some phones reset their graphics. The view recovers by itself.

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
