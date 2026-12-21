# Combat presentation: remaining work

The simulation and multiplayer event stream remain authoritative. Presentation must never change damage, movement, collision, or turn order.

## Implemented foundation

- Procedural weapon-specific attack poses, material impacts, recoil, death styles, audio cues, and an attack timing plan.
- A bounded presentation cue queue, accelerated presentation, and independent combat feedback preferences.
- Graphics lab reference-image loading and scenario labels.

## Remaining

1. Coordinate spell, impact, death, loot, sound, lighting, camera, and indicators through authoritative event-driven presentation. Ensure misses never imply contact and visual queues resolve safely under rapid turns and floor changes.
2. Finish procedural weapon weight, footwork, guard reactions, creature-specific collapse and equipment movement. Keep model offsets separate from tile positions.
3. Refine casting anticipation, trajectories, spell illumination, explosion envelopes, and persistent hazard transitions without delaying turns.
4. Apply flash, shake, hit-stop, and particle controls consistently across combat effects, including existing effects and reduced-motion mode.
5. Verify deterministic and multiplayer behavior and test rapid turns, event ordering, interrupts, death/loot timing, and accessibility controls.
6. Capture actual before-and-after gameplay comparisons for multiple weapons, enemies, biomes, and outcomes. The graphics lab supports manually loading a baseline, but does not yet create deterministic combat scenarios or capture them automatically.

Update this list as work lands; do not mark visual comparisons complete without actual comparable captures.
