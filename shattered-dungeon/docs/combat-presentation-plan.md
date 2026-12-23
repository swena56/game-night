# Combat presentation: remaining work

The simulation and multiplayer event stream remain authoritative. Presentation must never change damage, movement, collision, or turn order.

## Implemented foundation

- Procedural weapon-specific attack poses (4-phase windup → strike → contact → recover), material impacts, recoil, death styles, audio cues, and an attack timing plan (`combatAnim.ts`, `combatPresentation.ts`).
- A bounded presentation cue queue (`VisualImpactQueue`), pooled projectile meshes and temporary point lights (`ProjectileMeshPool`, `TemporaryLightPool`), distance-scaled flight durations, accelerated presentation, and independent combat feedback preferences.
- Graphics lab reference-image loading, scenario labels, and automated deterministic biome × weapon before/after capture (`VisualRegressionHarness` in `dev/graphics-lab.ts`, `tests/visual_regression.test.ts`, `tests/combat_overhaul.test.ts`).

## Remaining

1. Coordinate any remaining spell, impact, death, loot, sound, lighting, camera, and indicators through authoritative event-driven presentation; verify misses never imply contact under rapid turns and floor changes (`visual_impact_queue_safety.test.ts`, `combat_overhaul.test.ts` cover core queue safety and flight timing).
2. Complete any remaining visual sign-off for procedural weapon weight, footwork, guard reactions, creature-specific collapse, and equipment movement.
3. Refine any remaining casting anticipation, trajectories, spell illumination, explosion envelopes, and persistent hazard transitions without delaying turns.
4. Verify flash, shake, hit-stop, and particle controls consistently across all remaining combat effects and reduced-motion mode.
5. Verify deterministic and multiplayer behavior across rapid turns, event ordering, interrupts, death/loot timing, and accessibility controls.
6. Run manual visual review of captured before-and-after gameplay comparisons in the Graphics Lab across biomes and weapons.

Update this list as work lands; do not mark visual comparisons complete without actual comparable captures.
