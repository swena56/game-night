# Torchworn inbox review, 2026-12-22

194 Torchworn reports were not marked done. 28 come from people playing (#2755–#2784); the rest are generated idea lists.
Nothing was marked done here: accept or reject each group on the feedback admin page. This follows
`inbox-triage-2026-12-20.md`, which is out of date on "not wired" and "not started".

"Checked" means tried in the running game or generated floors for this review. "In code" means a route from the game to the
feature exists, but it was not played for this review.

## Player reports

| Report | Result | How |
|---|---|---|
| #2757 title | Checked | No player-facing text uses the old working title |
| #2759 closing a door | Checked | Close button turns an open door shut at 485×916 |
| #2762 map buttons, #2773 map taps | Checked | Buttons sit above the map; a tap walks the hero there |
| #2763 looted chest | Checked | Opens and shows light, not a full chest |
| #2771 Talk button | Checked | Text fits; the button opens the talk window. The action row scrolls, so on a phone it can start off-screen to the right |
| #2774 large backpack, #2776 hotkeys | Checked | Seen at 1536×864; `G` was pressed, its result not confirmed |
| #2775 alchemy Close | Checked | Stays in view with the recipe list scrolled to the end |
| #2778 floor 22 light | Checked | Room, door and hero readable at 94% torch |
| #2779, #2784 use an item from "Backpack full" | Checked | Drinking the found potion works. Carried items have Drink, Eat, Refuel and Equip. A found weapon or armour can only be swapped in, not put on directly |
| #2780, #2783 wand projectiles | **Fixed** | Every shot was removed the moment it was fired. All wands but Regrowth seen in flight; Regrowth's target tile was out of sight in the test |
| #2781 "brown rings" | Fixed earlier (`871a9c9`) | Barrel wood is drawn again |
| #2755, #2756, #2758, #2761, #2765–#2770, #2772, #2777 | In code | See the 2026-12-20 triage |
| #2782 goblins, #2783 death animations | **Open** | Phase 5 (art) |

## Idea lists

| Reports | Result |
|---|---|
| #2641–#2690 rooms, items, lore, rivals | Checked for rooms: all 26 regional rooms turn up on generated floors. The items are prizes in those rooms; each was traced in code, not collected |
| #2584–#2589 long reports | In code, cited in many files |
| #2590–#2597, #2599–#2601, #2603–#2640 combat, items, floors, co-op | In code |
| #2691–#2699 saves, access, controls | In code |
| #2701–#2706, #2708–#2730, #2741, #2742, #2744, #2746 animation | In code |
| #2598 preview of a throw's blast area | No sign of it found |
| #2602 boss mastery objective | No sign of it found |
| #2700 long-text layout test | No sign of it found |
| #2707, #2731–#2740, #2743, #2745, #2747–#2749 art | Not confirmed; judge with the phase 5 captures |

Under the feature freeze, #2598 and #2602 go to the post-1.0 list.
