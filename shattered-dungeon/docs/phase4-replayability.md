# Torchworn — Phase 4: Replayability, Build Diversity, and Emergent Gameplay

## Summary of Changes

1. **Character Build Diversity & Subclass Depth**
   - Deepened subclass mechanical identities across all classes in `src/core/combat.ts`, `src/core/engine.ts`, `src/core/coopEngine.ts`, and `src/core/actions/heroActions.ts`:
     - **Bloodrager (`berserker`)**: Gains +15% accuracy below 50% HP and +2 shielding on kills while enraged.
     - **Pit Fighter (`gladiator`)**: Gains +2 dodge at 3+ combo and applies `vulnerable` on 5+ combo hits.
     - **Spellblade (`battlemage`)**: Imbues Staff melee hits with elemental riders matching carried wands (burn, slow, shock, weakness, or shielding).
     - **Hexbinder (`warlock`)**: Deals +25% damage to foes suffering from 2+ debuffs.
     - **Shadow (`assassin`)**: Surprise hits inflict bleeding; surprise kills restore 1 Smokeweave Mantle charge.
     - **Windrunner (`freerunner`)**: +25% thrown damage, +15% thrown accuracy, and brief Haste on kills.
     - **Deadeye (`sniper`)**: Ranged crits apply `vulnerable` and pierce 50% DR on vulnerable/rooted targets.
     - **Vanguard of Arms (`champion`)**: Weapon Arts deal +15% damage and grant +3 shielding.
     - **Radiant (`priest`)**: Guiding Light cleanses 1 negative status and deals bonus damage to undead/demonic foes.
     - **Templar (`paladin`)**: +20% melee damage against elites, bosses, and undead.
   - Added 6 cross-category build synergies in `src/core/content.ts` (`aegis_reflector`, `frostbite_execution`, `ember_monk`, `cursed_pact`, `torch_warden`, plus existing 8).

2. **Equipment & Rarity Trade-offs**
   - Added trade-off notable affixes in `src/core/itemRarity.ts`: `reckless` (+25% dmg, -10% evasion), `arcane_edged` (+30% dmg vs elemental debuffs, -1 min dmg), `thorned` (reflects 2 melee dmg, -1 max DR), and `nimble_make` (+12% evasion & -1 STR req, -1 max DR).
   - Updated `swapDeltas` in `src/core/swapCompare.ts` to surface notable/signature affixes, enchantments, and glyphs directly in item comparisons.

3. **Elemental & Environmental Interactions**
   - Extended `src/core/elements.ts` with deterministic, bounded interactions:
     - `thermalShock`: Fire hitting chilled/frozen foes thaws them and deals a thermal-shock burst.
     - `shatterImpact`: Heavy physical weapons (axes, maces) and Gale Blast deal +35% shatter damage to frozen/slowed/corroded foes and apply `vulnerable`.
     - `interactTrapsWithMagic`: Frost disarms fire/dart traps, fire detonates fire/toxic vents at range, and shock/blast shorts out mechanical/alarm traps.

4. **Elite Modifiers, Risk/Reward & Run Variation**
   - Added 5 tactical elite modifiers in `src/core/types.ts`, `src/core/content.ts`, `src/core/ai.ts`, and `src/core/engine.ts`: `regenerating`, `blinking`, `coordinated`, `summoner`, and `shadow_bound`, while moderating raw HP/damage multipliers.
   - Added **Altar of the Pale Flame** (`omen` shrine) in `src/core/actions/shrines.ts` (trades 90 torch oil for Haste + Barkskin + Shielding while Vulnerable for 4 turns).
   - Added seeded unusual/pact trades in merchant stock (`src/core/dungeon.ts`) using a forked RNG stream to preserve base layout determinism.

5. **Challenge Modes, Run History & Balance Telemetry**
   - Added 5 optional challenge modifiers (`scarce_healing`, `small_pack`, `volatile_dungeon`, `unstable_magic`, `restricted_gear`) in `src/core/content.ts` and `src/core/engine.ts`.
   - Expanded `RunStats` (`src/core/runStats.ts`), `RunRecord` (`src/save/storage.ts`), and the post-game summary UI (`src/ui/App.tsx`, `src/ui/Modals.tsx`) with subclass, damage dealt/taken, healing consumed, torch oil used, chronological milestones, and a **Replay Seed** button.
   - Expanded `src/sim/balanceBot.ts` to report subclass win rates, average resource consumption, and relic pick frequencies.
