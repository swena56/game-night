# Torchworn inbox triage, 2026-12-20

186 open Torchworn reports (`context.game == 'shattered'`) had no 👀 flag. Each one below was checked against the
code and git history. **No status was changed to done**; flagged reports wait for your check in the admin page.

## Flagged 👀 verify: shipped, please check

| Report | Where |
|---|---|
| #2584–#2589 (graphics 4/5, gameplay 4/5, phone and desktop size reports) | d7ae82b and the phase 1–7 polish commits; many `#258x` citations in src/ |
| #2591 weapon speed in the comparison | c7384b2, `src/ui/weaponSpeed.ts`, shown in the bag and the swap panel |
| #2629 map notes on explored tiles | c7384b2, `map_note` command, Minimap |
| #2630 route turn estimate on the map | c7384b2, `knownRouteEstimate` in Minimap |
| #2695 reason an action is unavailable | c7384b2, tests/action_reason_2695 |
| #2698 searchable rules reference | c7384b2, `RulesReference.tsx` |
| #2706 shallow-water gait, #2728 downed-ally idle | c7384b2 |
| #2755 fire effects, #2756 darker atmosphere | 444b0f4, graphics overhaul 0804228 |
| #2758 compact inventory grid, #2774 large-view inventory | c5da20f (rarity, backpack, grid/list) |
| #2761 room result covered, #2762 map buttons, #2763 looted chest | 94adc15 (verified there), c7384b2 |
| #2765 bookshelves, #2766 visible gear, #2767 swing, #2769 pinch/pan | already in code (see torchworn-finish §2) |
| #2768 hotkeys, #2771 talk/NPC tap, #2772 crash report | 94adc15 |
| #2770 sunken down stairs | 4af70a4 |
| #2773 map tap walks | b8bfc26 |
| #2777 spring water flicker | this round: the water disc sat on the bowl's top cap (z-fighting), now raised |
| #2778 poor lighting on floor 22 | dfcdbcd (Ashen Sanctum palette, memory lift) |

## Still open: small, worth doing next

- **#2775** DONE: `.spd-modal > .spd-modal-head` is sticky (bleeds over the modal padding via --spd-mp/--spd-mpx).
- **#2776** DONE: `G` = weapon art (same path as the HUD button), `B` = throw (quickslotted throwable first);
  both rebindable in Settings and listed in Shortcuts.

## Logic written but not wired into the game

These have a helper module, sometimes with a unit test, but nothing in the UI or engine calls it. They are cheaper
than starting from scratch.

- Combat (`core/combatTactics.ts`): #2590 final turns recap, #2592 knockback preview, #2593 brace, #2598 throw area
  preview, #2605 reactive-trigger text
- Exploration and economy (`core/exploration.ts`): #2611 reserved slot, #2612 salvage vs resale, #2617 shop reserve,
  #2627 floor contracts, #2637 short expedition, #2640 seed bookmarks
- Co-op (`core/coopCoordination.ts`): #2631 swap, #2632 turn handoff, #2633 breach, #2635 intent markers, #2636 quickslot handoff
- Content (`core/regionalContent.ts`): #2641–#2679 rooms, items and minibosses, #2686 class relic readings, #2687 campfire
  recipes, #2690 surface return scenes
- Accessibility (`ui/accessibility.ts`): #2692 board inspector, #2696 sound captions, #2697 diagnostic snapshot
- Animation (`render/animationCues.ts`): #2701–#2705 locomotion poses, #2709–#2715 contact poses, #2741 impact
  silhouettes, #2742 status anchor offsets

## Partly in code

- **#2595** cancel walking with any input: a move key or stick press already stops auto-walk, but it also takes
  that step. The report asks for a stop with no step.
- **#2694** cancel targeting: Escape and the controller Back button leave aiming without spending a turn. Not checked: whether focus
  goes back to the item afterwards.

## Not started (ideas)

- Combat and controls: #2594, #2596, #2597, #2599
- Practice and bosses: #2600 training dummy, #2601, #2602, #2603, #2604
- Enemies: #2606, #2607, #2608, #2609, #2610
- Items and shops: #2613, #2614, #2615, #2616, #2618, #2619, #2620
- Floors and routes: #2621–#2626, #2628, #2634, #2638, #2639
- Content and story: #2680–#2685, #2688, #2689
- Reliability and polish: #2691 save backup, #2693 co-op reconnect, #2699, #2700
- Art and animation: #2707, #2708, #2716–#2727, #2729–#2740, #2743–#2749
