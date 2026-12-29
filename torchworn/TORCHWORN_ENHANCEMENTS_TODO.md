# Torchworn — 100 Game Enhancements & Improvements Todo List

A structured backlog of 100 distinct enhancements across gameplay, atmosphere, AI, world generation, progression, loot, rendering, audio, multiplayer, and UX.

---

**Checked for 1.0 on 2026-12-22.** Every function and class method in `src/` and `server/` was walked from the real entry points (page, engines, server), so code that only tests call no longer counts as done. Unticked items were removed or are half done; the note says which. This shows each feature can be reached, not that it is balanced or looks right.

## 1. Combat Mechanics & Tactical Depth

- [x] **1. Weapon-specific poise & stagger thresholds** — Give heavy weapons (maces, greataxes) higher poise damage that interrupts enemy wind-ups when a stagger threshold is met, rewarding deliberate weapon swapping.
- [x] **2. Directional shields & parry timing** — Allow shield-bearing heroes and tower-shield foes to gain a directional block arc; defending on the turn an enemy wind-up lands triggers a riposte opening.
- [x] **3. Elevation & knockback fall damage** — Add shallow ledges, pits, and sunken basins where kicking or blasting foes off elevation deals bonus impact damage or drops them into hazards below.
- [x] **4. Destructible cover & battlefield props** — Let crates, pillars, braziers, and bookshelves shatter under heavy blows or explosions, spilling oil, splinters, or temporary smoke clouds.
- [x] **5. Oil-slick & grease elemental chain** — Introduce flammable oil puddles (from shattered barrels or flask throws) that slow movement and ignite into a spreading blaze when touched by fire or sparks.
- [x] **6. Steam & mist line-of-sight clouds** — When fire or lava meets water, spawn a 3-turn steam cloud that blocks ranged targeting and grants stealth/evasion inside it.
- [x] **7. Momentum & charge attacks** — Reward moving 2+ tiles in a straight line before a melee strike with a "Lunge" bonus (extra pierce or knockback) for spears and polearms.
- [x] **8. Weak-point & armor-break statuses** — Add a "Sundered" debuff from blunt/acid hits that temporarily strips enemy armor plates, visibly exposing high-damage crits.
- [x] **9. Grappling & pull abilities** — Give chains, whips, or hooks the ability to yank ranged foes out of cover or pull allies out of lethal hazard tiles.
- [x] **10. Overkill & cleave momentum** — When a melee strike kills a weakened foe with excess damage, allow heavy sweeping weapons to carry a fraction of that damage onto an adjacent enemy.

## 2. Darkness, Torch & Atmosphere Systems

- [x] **11. Colored & alchemical torch fuels** — Add rare torch oils (e.g., *Brimstone Oil* that reveals invisible stalkers, *Frost-Wick* that slows adjacent undead, *Lumen Oil* with wider vision).
- [x] **12. Wind drafts & flickering corridors** — Add occasional subterranean wind gusts in cavern/cistern hallways that temporarily dim torch radius by 1 tile and extinguish unshielded wall sconces.
- [x] **13. Torch-throw distraction & illumination** — Let players toss a lit flare or spare torch onto a distant tile to illuminate a dark choke point for 8 turns, luring light-drawn foes or exposing stalkers.
- [x] **14. Shadow-meld stealth in Doused stance** — Make the Doused torch stance grant a true stealth radius against distant enemies when standing in unlit tiles, enabling ambush builds.
- [x] **15. Phosphorescent & bioluminescent flora** — Add glowing cave fungi and crystal clusters that softly illuminate 1–2 tiles; stepping on puff-shrooms releases light-dimming spores.
- [x] **16. Torchlight sanity / dread meter** — Expand `darkOmens.ts` with escalating sensory cues (whispering echoes, false shadow silhouettes at the edge of FOV) when exploring deeply in Low/Doused light.
- [x] **17. Wall-sconce chain relighting** — Allow fire spells or flaming arrows shot past unlit sconces to ignite them from afar, dynamically reshaping room lighting mid-fight.
- [x] **18. Eclipse / Blackout floor events** — Add a rare floor modifier where all ambient braziers snuff out periodically, forcing reliance on personal torches and spark spells.
- [x] **19. Mirror & prism light-bounce tiles** — In Crystal Grotto and Metropolis rooms, place reflective pillars that bounce torchlight or laser/beam spells around corners.
- [x] **20. Cinder-trail breadcrumbs** — Leave faint, fading ember footprints for 12 turns when walking with a Bright torch, helping players visually track recent paths in dark mazes.

## 3. Enemy AI, Bosses & Encounter Variety

- [x] **21. Multi-stage boss arena transformations** — Have regional bosses alter the room at 50% HP (e.g., flooding the Cisterns arena, cracking magma vents in the Halls, or collapsing pillars).
- [x] **22. Enemy healer & buffer archetypes** — Add cultist acolytes and clockwork repairers that prioritize shielding or mending wounded allies from the backline rather than rushing the hero.
- [x] **23. Territorial faction infighting** — Let certain rival dungeon ecologies (e.g., feral beasts vs. clockwork automatons) aggro each other when lured into the same chamber, creating emergent chaos.
- [x] **24. Scavenger & loot-thief enemies** — Introduce nimble gremlins or pack-rats that dart in to snatch dropped gold or potions and flee toward dark alcoves unless cornered.
- [x] **25. Mimic & disguised-prop ambushes** — Add rare mimics disguised as supply crates, shrines, or merchant packs, telegraphed by subtle breathing animations or inspection clues.
- [x] **26. Necromancer & bone-pile revival** — Let bone piles left by slain skeletons act as revival anchors for necromancers unless smashed or consecrated with fire/holy water.
- [x] **27. Dynamic patrol routes & horn-blowers** — Give garrisoned foes (Gaol guards, Metropolis sentinels) patrol loops and a "Sound Alarm" wind-up that alerts nearby rooms if not interrupted.
- [x] **28. Adaptive elite affixes** — Give mini-bosses and bounty targets visible, readable traits (e.g., *Volatile*, *Mirror-Carapace*, *Blood-Scent*) that change how players approach them.
- [x] **29. Boss-specific counterplay achievements** — Reward players with bonus relics or Hearth lore for beating bosses using environmental mechanics (e.g., shocking a boss in its own pool).
- [x] **30. Swarm leader morale breaks** — When a pack's alpha or banner-bearer is slain first, immediately trigger a brief panic or disarray state in its lesser minions.

## 4. Dungeon Generation, Regions & Environmental Storytelling

- [x] **31. More handcrafted regional set-piece templates** — Expand `roomTemplates.ts` with 2–3 additional seeded templates per region (e.g., *Sunken Belltower*, *Clockwork Foundry*, *Warden's Mess*) for greater visual variety.
- [x] **32. Multi-room connected puzzles** — Add paired lever-and-sluice rooms where pulling a valve in one chamber drains a flooded vault two rooms away.
- [x] **33. Persistent wall-carving & mural lore** — Place inspectable reliefs and ruined plaques tied to each region's history that unlock codex entries and hint at nearby secret doors.
- [x] **34. Optional risk-reward "Locked Treasury" keys** — Spawn ornate iron/crystal keys on dangerous elite enemies that unlock sealed vaults on the same floor.
- [x] **35. Dynamic room transitions between regions** — Add transitional border rooms on the final floor of each biome (e.g., rusted grates leading from Cisterns into Gaol stonework).
- [x] **36. Interactive alchemy & forge stations** — Spawn rare single-use anvils, enchanting braziers, or distillation benches in quiet rooms to upgrade gear or brew mixed potions mid-run.
- [x] **37. Secret wall-breach shortcuts** — Allow heavy explosives, pickaxes, or earth-shatter spells to crack weakened masonry walls marked by faint dust-trickle particles.
- [x] **38. Campfire & rest-site encounters** — Occasionally generate safe hearth-alcoves where resting restores extra HP/oil, or triggers a quiet dialogue/trade with a wandering NPC.
- [x] **39. Haunted echo-rooms** — Create rare rooms that replay ghostly silhouettes of previous explorers (or the player's own past failed runs on that seed) hinting at trap locations.
- [x] **40. Branching mid-run sub-depths** — Offer an optional side-branch descent (e.g., *The Flooded Undercroft*) for 2 floors with higher risk and guaranteed relic rewards before rejoining the main path. *(Solo only: the party can't split across two floors, so co-op floors have no side stairs. `generateFloor` option `sideStairs`)*

## 5. Classes, Talents, Relics & Progression

- [x] **41. Cross-class relic synergies** — Design rare relics that bridge two archetypes (e.g., converting excess block into spell power, or making ranged crits refresh dash cooldowns). *(The three bridge relics act in both engines since da0ac58. `relics.ts`, `relic_bolts.test.ts`)*
- [x] **42. Alternate starting loadouts per class** — Let players unlock a second starting weapon/spell kit for each of the 6 classes via Hearth milestones, changing early-game playstyle.
- [x] **43. Talent respec shrine** — Add a rare mid-run *Mirror of Unmaking* shrine that lets players refund and reallocate talent points once per expedition.
- [ ] **44. Cursed / Pact relics with high upside** — Introduce optional *Pact Relics* (e.g., "+35% melee damage, but healing potions restore 30% less") for high-skill risk-takers. *(Removed 2026-12-22: pact relics were never offered. The ordinary relics already pair a strength with a cost)*
- [x] **45. Subclass visual aura & title badges** — Reflect chosen subclasses on the hero's 3D model (e.g., glowing shoulder mantle, distinct lantern hue, or weapon trail). *(Aura and lantern hue only; title badges and weapon trims were removed. `render/models.ts`)*
- [x] **46. Daily & weekly seeded challenge mutators** — Add curated expedition mutators (e.g., *Glass Cannon*, *Endless Fog*, *Double Bounties*) with separate ranked leaderboards. *(Daily and weekly boards are real; the extra mutators were never applied and were removed. Omens cover chosen challenges)*
- [x] **47. Hearth trophy room & run memorials** — Expand the Sanctuary/Hearth hub with physical trophies for defeated bosses and plaques recording victorious builds. *(Shown in the Hearth. `ui/HearthHonours.tsx`)*
- [x] **48. Mastery challenges per weapon family** — Track feats like "Defeat 25 foes with spears at max reach" to unlock small cosmetic weapon trims or codex lore. *(Feat counts and lore are shown in the Hearth; weapon trims were removed. `ui/HearthHonours.tsx`)*
- [ ] **49. Companion & ward customization** — Allow summoners/ward-users to pick between specialized ward behaviors (aggressive flanker, defensive bodyguard, or lantern-bearer). *(Removed 2026-12-22: no screen offered the choice. The ward keeps its flanker behaviour)*
- [x] **50. Endless "Abyssal Descent" post-win mode** — Let victorious heroes optionally continue past the final floor into scaling endless depths with escalating floor contracts. *(Solo only)*

## 6. Loot, Crafting, Economy & Inventory UX

- [x] **51. Quick-compare tooltip directly on ground hover** — Show an inline green/red stat delta badge when hovering or standing near dropped gear without opening the full swap modal.
- [x] **52. Item enchantment & rune socketing** — Allow rare elemental runes dropped by elites to be socketed into weapons or armor to add status procs or resistances.
- [x] **53. Merchant haggling & reputation** — Give merchants a loyalty/reputation discount when players complete floor bounties or rescue wandering explorers.
- [ ] **54. Equipment transmog / visual lock** — Let players keep the 3D appearance of a favorite armor or weapon model while equipping higher-stat gear. *(Removed 2026-12-22: no screen offered it. Old saves still load)*
- [x] **55. Smart auto-pickup filters** — Add configurable toggles to auto-collect gold, arrows, and oil flasks while prompting only on gear upgrades or unread scrolls. *(Backpack → Options. Co-op command `auto_pickup`)*
- [x] **56. Loadout presets (2-slot quick-swap)** — Add a single hotkey to swap between two saved weapon+offhand sets (e.g., sword-and-shield for corridors vs. bow for open rooms). *(Backpack, solo only. `LoadoutBar` in `ui/inventoryUi.tsx`)*
- [x] **57. Potion & scroll identification mystery toggle** — Offer an optional classic roguelike "Unidentified Potions/Scrolls" mode for veterans who enjoy deduction and risk. *(New Run → Extras → Unlabelled potions and scrolls, solo only)*
- [x] **58. Salvage material crafting** — Convert auto-salvaged junk gear into *Scrap* or *Arcane Dust* used at merchants or camp anvils to repair or re-roll affixes.
- [x] **59. Favoriting / locking items against accidental sale** — Add a star/lock toggle on inventory slots so cherished items cannot be salvaged, dropped, or sold by mistake.
- [x] **60. Gold-sink gambling / mystery chests** — Add a shady subterranean peddler or curio chest where players can wager surplus late-game gold for a chance at Mythic Awakening sparks.

## 7. 3D Rendering, Combat Presentation & Visual Polish

- [x] **61. Authoritative hit-stop & impact spark sync** — Complete the event-driven presentation queue (`combat-presentation-plan.md`) so heavy crits trigger crisp 40–60ms hit-stop frames without delaying turn input.
- [x] **62. Weapon-trail ribbons & swing arcs** — Render subtle, fade-out mesh ribbons along melee weapon swings and arrow flight paths, colored by elemental enchantments.
- [x] **63. Creature-specific death collapse & dissolve** — Give skeletons clattering bone-scatter collapses, clockwork foes spark-shorting bursts, and shadow creatures wispy smoke dissipation.
- [x] **64. Dynamic puddles & wet-surface sheen** — Increase specular reflections on stone tiles adjacent to water pools and during damp Cisterns drips.
- [x] **65. Volumetric dust motes & ember drift** — Add subtle floating motes in shaft-lit rooms and rising ash embers in volcanic Halls (scaling down cleanly under Auto graphics).
- [x] **66. Visible equipped gear on hero 3D models** — Reflect equipped shields, helms, cloaks, and off-hand lanterns accurately on the player rig in real time.
- [x] **67. Telegraphed hazard tile decals** — Render crisp, diegetic ground runes or cracked-earth outlines for enemy wind-ups so danger zones are readable even in dark rooms.
- [x] **68. Smooth camera framing & doorway peek** — Gently shift camera framing slightly toward open doorways or ranged targets without disorienting tile-grid alignment.
- [x] **69. Automated visual regression screenshot harness** — Extend the Graphics Lab (`dev/gallery`) to capture deterministic before/after combat frames across all biomes and weapons.
- [x] **70. Context-loss & mobile GPU recovery banner** — Gracefully rebuild WebGL resources if a mobile browser drops the context, preserving turn state with a brief "Restoring dungeon view…" overlay.

## 8. Audio, Soundscapes & Dynamic Music

- [x] **71. Adaptive intensity music layers** — Crossfade ambient dungeon drones into rhythmic percussion/strings when elites or bosses enter combat, fading back out once the room clears.
- [x] **72. Material-aware footstep & impact foley** — Vary footstep and weapon-clash audio by tile surface (splashy water, crunching gravel, hollow grate, echoing marble) and armor weight.
- [x] **73. Distinct audio signatures for enemy wind-ups** — Pair every major enemy telegraph with a recognizable, directional wind-up sound so players learn threats by ear as well as sight.
- [x] **74. Torch crackle & low-oil sputter cues** — Modulate continuous subtle torch crackle pitch and add a distinct hiss/sputter warning when oil drops below 20%.
- [x] **75. Echo & reverb zones by room size** — Apply stronger acoustic reverb in Grand Halls and Cisterns compared to tight, dry Gaol corridors.
- [x] **76. Spatialized UI & loot drop chimes** — Differentiate rarity tiers (Common vs. Rare vs. Mythic) with distinct harmonic chimes when items hit the floor.
- [ ] **77. Optional procedural NPC voice murmurs** — Add short, non-intrusive tonal murmurs or chime motifs for merchants, wounded explorers, and shrine spirits. *(Removed 2026-12-22 at the owner's request)*
- [x] **78. Boss theme stingers & phase transitions** — Trigger a dramatic brass/percussion stinger when entering a boss chamber or triggering a phase shift.
- [x] **79. Audio-only accessibility cues** — Add optional stereo panning cues for nearby doors, stairs, and hazards for players who rely heavily on sound. *(Options, off by default. `audio/nearbyCues.ts`)*
- [x] **80. Per-category volume & focus-ducking sliders** — Let players independently tune Ambience, Combat Foley, UI, and Distant Omens, plus auto-duck volume when the tab loses focus.

## 9. Multiplayer (Co-op, Competitive & Spectators)

- [x] **81. Local-encounter combat isolation** — Upgrade floor-wide co-op combat so heroes in distant, separate rooms aren't locked into turn-by-turn waiting for a teammate's skirmish across the map.
- [x] **82. Combo & assist callouts in co-op** — Highlight when one player's status effect (e.g., Wet, Staggered, Oiled) is detonated by an ally's strike, awarding small assist bonuses.
- [x] **83. Tactical map pings with intent icons** — Expand co-op pings with quick radial wheels ("Stack here", "Pull back", "Need oil", "Chest/Trap") visible on both 3D world and minimap.
- [x] **84. Strict fog-of-war server filtering for competitive** — Strip unexplored tile/floor metadata from competitive client snapshots (`multiplayer-phase5-audit.md`) so map-hacking is impossible.
- [x] **85. Seamless mid-floor drop-in / bot-takeover** — Allow a disconnected friend to reclaim their seat smoothly or let a trusted party member temporarily pilot a disconnected hero. *(Done: a returning friend gets their seat back, the bot covers meanwhile, and teammates can click Lead on an absent hero's party card. `leadHero` / `takeoverHero` in `ui/App.tsx`)*
- [ ] **86. Co-op shared stash / camp mule chest** — Place a shared party chest near floor stairs so teammates can drop spare consumables or class-specific gear for each other without trading one-by-one. *(Removed 2026-12-22: no screen opened it. Heroes can still trade and drop items)*
- [x] **87. Spectator free-cam & split-follow controls** — Let spectators cycle smoothly between living players, toggle fog-of-war view (in non-competitive rooms), and view live damage breakdowns. *(Cycling and the damage breakdown (hidden in matches). There is no free camera or fog toggle. `SpectatorControls` in `ui/MatchHud.tsx`)*
- [x] **88. Quick-ready & turn-timer visual urgency** — Show subtle avatar rings around party members who have locked in their combat intent, plus a clear gentle pulse in the final 5 seconds. *(The final-seconds pulse is real; the avatar rings were removed because the party list already shows who is ready)*
- [x] **89. Post-match co-op & competitive MVP cards** — Add fun end-of-run awards ("Torchbearer", "Most Assists", "Trap Magnet", "Boss Slayer") to the expedition summary screen.
- [x] **90. Automated network-chaos & packet-loss CI test** — Add a deterministic test harness simulating delayed/duplicate Socket.IO packets and mid-turn reconnects to prevent desync regressions.

## 10. UI/UX, Accessibility, Mobile & Meta-Tooling

- [x] **91. Interactive turn-preview & danger-arc indicator** — When hovering a move or attack tile, preview the exact path, oil cost, hazard ticks, and which enemies will gain line-of-sight.
- [x] **92. Comprehensive death-recap timeline** — Expand the death summary with the last 5 turns of damage/status events ("Turn 412: Burned (-6) → Turn 413: Stalker Ambush (-18)") so deaths always feel understandable.
- [x] **93. Customizable HUD layout & compact mobile mode** — Let desktop and phone players toggle compact action bars, thumb-friendly d-pad vs. tap-to-move, and collapsible log panels.
- [x] **94. Full keyboard-only & controller navigation** — Ensure every modal, merchant screen, talent tree, and targeting reticle works seamlessly with WASD/arrows, Tab, or a standard gamepad.
- [x] **95. Colorblind-safe & high-contrast status palettes** — Audit all elemental, rarity, and telegraph colors against deuteranopia/protanopia/tritanopia presets (`colorVision.ts`) with distinct icon shapes.
- [x] **96. Searchable in-game Bestiary & Mechanics Codex** — Let players inspect defeated monsters' moves, resistances, and elemental weaknesses, plus quick-search rules mid-run.
- [x] **97. Instant "Re-roll Seed" & Seed-Sharing Cards** — Add a one-click seed copy/paste card with class & mutator tags so friends can race the exact same dungeon layout.
- [x] **98. Built-in sandbox / training room from Hearth** — Let players test new weapons, spells, and elemental combos against target dummies in a safe Sanctuary courtyard before descending.
- [x] **99. Local run-history & build-comparison browser** — Store compact summaries of past solo/co-op runs locally so players can compare gear, talents, and floor-by-floor pacing over time.
- [x] **100. Exportable turn-by-turn replay viewer** — Leverage the deterministic simulation/repro snapshot system to let players scrub through and watch key boss fights or deaths from any camera angle. *(A flat grid of the last 200 recorded turns that can be rotated, not a 3D replay. `ReplayViewerModal` in `ui/Section10Panels.tsx`)*
