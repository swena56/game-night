# Regions: layouts, mechanics and borders

What makes the five regions different to play, where each part lives, and the rules a new one must keep.

## Where things are

| What | File |
|---|---|
| Everything a region is made of in play: size, plans, room shapes, foes by depth, gear, dark, border, its mechanic's rule | `src/core/biomes.ts` |
| The great layouts and the route check | `src/core/floorPlans.ts` |
| The five mechanics: placing, ticking, tooltips, settling | `src/core/regionMechanics.ts` |
| Things the deeper floors do by themselves | `src/core/disturbances.ts` |
| Hand-made rooms (25, five a region) | `src/core/roomTemplates.ts` |
| Stone colours and the staining near a border | `src/render/regionLook.ts` |
| Current, gates, winches, crystal light, watchers, cracks | `src/render/regionWorks.ts` |

## Layouts and mechanics

Floor 1 is always laid out the classic way. Deeper floors usually hang from one of their region's two great layouts, and
sometimes from none.

| Region | Layouts | Mechanic | What it asks of you |
|---|---|---|---|
| Sunken Cisterns | canal, basin | Running water: stand still in it and it carries you; a shove goes further | Keep moving, fight from the bank, freeze it, shove foes in |
| Iron Gaol | cell block, rotunda | Drop gates: bars you bring down, that climb back by themselves | Split a pack, shoot through, pin one underneath. Brutes break them |
| Crystal Warren | warren, mine | Waking crystal: a Bright torch or a spark wakes one, and it wakes the next | Trade being seen for ground that light-shy foes avoid |
| Gilded Underhold | avenue, court | Watchers: statues that call the guard on a flame crossing their stare | Go dark, go round, block the line, break it |
| Ashen Sanctum | causeway over lava, span over a gulf | Breathing stone: cracks glow two turns, then burn for one | Read the beat, lure foes across, choke it with frost |

## Rules a mechanic has to keep

- It can be seen before it matters, and its tooltip says exactly what it will do.
- It never hurts anyone without a choice. Cracks always leave a way round; gates never shut on a hero.
- Foes are under the same rule.
- It moves only when a turn is taken, draws no random numbers, and lives in `floor.works`, which is saved and sent.
- Competitive matches have none of it, and their maps are unchanged.

## Disturbances

From region 2 on, rarely: a body gone, a lamp out, a door standing open, every creature in sight stopping at once. Unlike
what a frayed mind invents (`psyche.ts`), these really happen to the floor. They cost nothing. At most one a floor, two
from floor 16, never in a fight or on a guardian's floor.

## Generation checks

`npm run validate:floors` has rules for each mechanic: water that is water, winches that can be worked, watchers that see
something and never the stairs, cracks with a way round. A planned floor is also thrown back when its stairs or a lever can
only be reached over lava, through a secret door or past the waiting explorer.

`generateFloor(..., { plans: false })` gives the classic layout for the same seed, for pinned tests and A/B runs.

## Saves

`plan`, `works`, `odd`, a tile's `heat`, a hero's `lessons` and a foe's `walk` are all optional. A floor saved before this
keeps its layout and has no mechanic; the next new floor has both.
