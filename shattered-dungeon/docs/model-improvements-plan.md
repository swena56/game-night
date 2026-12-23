# Torchworn model improvements plan

## Goal and scope

Eliminate the reported player shield flicker and improve readability, consistency, and animation across the model gallery: heroes and equipment, enemies and bosses, NPCs, ground items, props, and regional stairs. Review each entry and its relevant states; the findings below are code-review leads, not a completed visual audit. Preserve gameplay behavior, class recognition, animation pivots, and the existing rendering budget.

## 1. Shield flicker: first priority

The warrior's physical shield has a likely depth conflict: in `src/render/models.ts`, the extruded rim has depth 0.048 and bevel thickness 0.014, placing its front at z=0.062, the same plane as the inset face. Confirm with a moving camera and changing light in the gallery and in a game. Separate the surfaces with a visible depth margin, or make the rim an actual ring; keep the boss, seal, and rivets in front and check the merged geometry. Verify from both sides, at dungeon zoom, through idle, movement and block, and after equipment changes. Capture a short sequence, since a single screenshot cannot establish that flicker is gone.

The magical barrier is a separate animated translucent shader in the same file, driven by `src/render/scene.ts`. If the report concerns that effect or the physical shield still flickers after the geometry change, reproduce and diagnose that path separately; do not assume both symptoms have the same cause.

## 2. Establish a visual baseline and inventory

- Use `dev/gallery.ts` to enumerate heroes, enemy templates, items, NPCs, props, and stairs for all five regions. Record omissions and add gallery entries for missing variants and states, including open/closed or active/inactive props and boss variants where applicable.
- Capture labeled front and side views under game lighting at gameplay scale, plus a close view for diagnosis. Capture representative in-game sequences for movement, attack, damage, death, and applicable state changes. Include dark floors, shadows, and co-op; gallery stills alone do not exercise animation or gameplay lighting.
- Track findings per model: silhouette/readability, clipping or depth conflicts, material/color, animation attachment, and performance. Compare before and after with the same camera and lighting. Prioritize visible defects and gameplay readability over decorative detail.

## 3. Model passes

1. **Heroes and gear.** Review all six classes at default and across armor tiers and representative weapon families. Preserve class-specific colors or accents when armor changes, strengthen distinct silhouettes at dungeon zoom, and improve underdeveloped class details. Review weapon family shapes and hand grips. Check attachments through every pose: for example, the huntress bow and mage sleeves currently attach to the body while limbs animate. Retain the existing weapon, shield, and leg pivots and check equip/unequip rebuilds in solo and co-op.
2. **Enemies and bosses.** Review every enemy template and boss for a recognizable silhouette, facing, scale, and attack or danger cues. Check geometry intersections and weapon/limb attachments through idle, movement, attack, damage and death. Keep variants distinguishable without relying only on color.
3. **NPCs.** Review each quest NPC and prisoner for readable identity and distinction from enemies, grounded feet, clean silhouettes, and clipping in applicable states.
4. **Items.** Review every ground-item template at actual pickup distance. Make categories and important variants distinguishable by shape and color, check floor contact and rotation, and compare ground models with their equipped counterparts where applicable.
5. **Props and stairs.** Review every gallery prop in each interactive state, including regional stairs. Check tile bounds, floor and wall contact, occlusion, z-fighting, and whether active states are readable. Preserve interactions and regional identity.
6. **Shared rendering.** Consolidate repeated fixes in `src/render/modelKit.ts` or shared helpers when appropriate, without flattening class or enemy identity. Preserve animated pivots, material ownership, disposal, and static-merge behavior; check resource counts after repeated equipment changes.

## Agent work split

These workstreams can run concurrently after agreeing on the baseline and shared conventions. Each agent records the entries reviewed, reproducible defects, proposed changes, and before/after evidence. Assign disjoint files where possible; coordinate changes to `models.ts`, `modelKit.ts`, and the gallery through the integrator.

- **Agent A — shield and heroes:** reproduce and fix the shield; audit hero silhouettes, gear, attachment and animation. Own hero-specific changes in `models.ts`.
- **Agent B — enemies and NPCs:** audit enemy/boss and NPC models and animation; own `monsterModels.ts` and `npcModels.ts` changes.
- **Agent C — items, props and stairs:** inventory and audit item/prop states and regional stairs; prepare model-specific changes and coordinate shared `models.ts` edits with Agent A.
- **Integrator — gallery, shared systems and QA:** establish the inventory and capture workflow, integrate shared helper changes and overlapping edits, verify performance and all acceptance criteria, and maintain the findings list.

Land the shield fix independently once reproduced and validated. Follow with the inventory and baseline, then model passes in small reviewable batches; rerun the relevant visual checks after shared rendering changes.

## Acceptance and validation

- No visible physical-shield depth flicker in the recorded camera/animation sweep; separately verify magical shielding if affected. No new clipping or loss of the shield's readable crest.
- Every gallery entry and relevant variant/state is inventoried and reviewed, with outstanding issues recorded. Each hero remains identifiable at gameplay scale through armor and equipment changes; enemies, items, NPCs and interactive props remain legible in context.
- Add targeted automated checks where they catch meaningful regressions: model creation with representative equipment, finite geometry and bounding boxes, retained animation pivots, and any reproducible shield geometry invariant. Use rendered sequences and manual review for flicker and clipping, which geometry-only tests cannot prove absent.
- Run targeted Vitest coverage, `npm run build`, and `npm run build:gallery`. Exercise solo and co-op, equipment swaps, animation states, and representative floor lighting. Compare draw calls, triangles, and geometry/material counts against the baseline; investigate regressions rather than imposing an unmeasured budget.

## Progress

- The physical shield face has been separated from the rim, with a geometry regression test. A gameplay camera and animation sweep is still needed to verify the reported flicker visually.
- The mage's weapon-side sleeve and cuff now follow the weapon arm. Visual pose and clipping review remains open.
- The succubus veil, shade fencer wisps, and Turnkey's Widow veil no longer write translucent fragments to the depth buffer; visual comparison remains open.
- The gallery now includes every hero/armor combination, every weapon across representative heroes, more interactive prop states and trap kinds, and a downloadable inventory. The NPC set also includes the merchant and wounded explorer alongside quest givers and the prisoner. The broader visual audit and the remaining model passes are not complete.
- The huntress's hood keeps its class color across armor tiers. The Ashen Fencing Master's scar no longer overlaps an eye, and ground-item thumbnail previews omit rarity halos and artifact beams. Targeted geometry and thumbnail tests pass; visual review remains open.
- The huntress's bow now follows her off-hand and stays above the floor across representative armor tiers (`tests/hero_bow.test.ts`); pose and clipping review remains open. The Brimstone Warden's aura now follows its square tile range independently of model rotation (`tests/warden_aura.test.ts`); in-game visual review remains open.
- Automated geometry, bounding-box, and retained animation-pivot coverage now exercises all 6 hero classes across armor tiers and weapon families, all 44 enemy templates, all 127 ground item templates, all NPC figures, and enhanced story props (`tests/model_gallery_coverage.test.ts`). Manual visual review in the gallery and in-game sequences remains open.
