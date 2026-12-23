# Working plan: doors and arches (phase 5, group 1)

Written 2026-12-22 by reading `scene.ts`. Part of `remaining-work.md`.

**Result wanted:** doors look carved and built instead of stacked from boxes, read clearly at phone size, and cost far less to draw.

## What is there now

- `rebuildProps` in `scene.ts` builds each door by hand from boxes, thin cylinders and rings.
- **An ordinary door is 22 separate meshes; a locked or boss door is 26.** The budget for architecture in `ASSET_BUDGETS` is 4 draw calls.
  Nothing merges them, and shadows can add more.
- That matters more now: drawing the scenery that used to vanish raised one storage room from 162 to 251 draw calls.
- Doorways also get a stone block from `wallArchInst` at the same height as the door's own lintel (centres 1.01 and 1.13), so the two
  overlap. The boss exit has only the lintel.
- Wall niches are plain dark boxes.

## Build

- [ ] New `src/render/doorModel.ts` with `createDoorMesh({ kind, seed, stone })`, using `modelKit.ts`. Follow `chestModel.ts`, which also has a hinge
- [ ] Two parts: a fixed frame and a hinged leaf. Merge each by material with `mergeStaticParts`. Stone frame 1 call; leaf 2–3 (wood, iron,
      glow). Target **4 at most, 5 for locked doors**; if 5 stays, record the exception beside the budget
- [ ] The scene passes in the region's stone, as it does for `coverModels.ts`, so frames match the walls
- [ ] Remove the `wallArchInst` block where a door frame stands, or make it the frame's arch. One of them, not both

| Kind | Look | Must be readable at a glance |
|---|---|---|
| Ordinary | Uneven planks, two straps, ring pull | Shut, ajar or open |
| Locked | Same leaf, cross-bar, brass padlock, amber keyhole | Needs a key |
| Boss exit | Heavier, darker, banded iron, red keyhole | Not yet |
| Niche | Recessed stone with a sill; sometimes a candle or skull | Decoration, not a door |

Region touches stay small: moss and damp in the Sunken Cisterns, rust and soot in the Iron Gaol, crystal growth in the Crystal Warren,
gilding in the Gilded Underhold, basalt and embers in the Ashen Sanctum.

## Must not break

- `userData.doorKey`, `doorHinge` and `doorBaseYaw` on the **root** object. The swing looks them up there (#2752, #2759)
- The hinge must stay outside the merge, or the door won't swing
- Three positions: open 1, ajar 0.32, shut 0, with a turn of 0.48π
- The padlock and cross-bar at default zoom in a dark room (#2699)
- Shared materials are not disposed when one door is rebuilt
- Secret doors must keep looking like walls. A sealed door has its own drawing; leave it alone

## Checks

- [ ] Unit: draw calls and triangles per kind; hinge data present; the leaf's bounds fill the opening without crossing the jambs at any angle
- [ ] Unit: disposing one door leaves another door's materials working
- [ ] Gallery: add every kind, shut, ajar and open. The coverage test then guards them
- [ ] Browser: open, close, unlock; walk through; stand behind a doorway and check the cut-away still hides what it should
- [ ] #2759 "closing door does not work": the comments in the code say the swing was fixed. Confirm it while here
- [ ] Before and after for approval: Cisterns and Sanctum, phone and desktop, one bright and one dark, with draw calls and triangles

**Expected gain:** about 18 fewer draw calls per visible door, before shadows. Confirm with `tests/shattered_profile.js`.
**Undo:** one commit, render files only; no saves or rules involved.
**Wait for:** the boss merge, since both change `scene.ts`.
