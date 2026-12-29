# Open reports: three lists to approve

**The owner approved all three lists on 29 December 2026.** #2749 stays open, for somebody who plays with these settings. The marking itself needs the server's access
token (`DIGITALOCEAN_TOKEN`); the commands are at the end of this page.

This rests on the two reviews in this folder (20 and 22 December), the full texts in `docs/shattered-dungeon-feedback-plan.md`, and what has
shipped since. The live inbox was not read for it: that needs the server's access token. What came in after #2784 is in the short table
at the end of list 1, from the local inbox.

## 1. Mark as done

| Reports | Asked for | Where it is |
|---|---|---|
| #2755–#2781, #2784 | Everything people reported while playing | Seen working on 22 December, or in the code since; the review of that day has a line for each |
| #2782 | Goblins look poor | 1.6: rebuilt with the twelve weakest creatures. You named nine of ten by outline |
| #2783 | How foes die | 1.6.1: they fall away from the blow, each kind in its own way. You found the new one better for all eight |
| #2584–#2589 | The six long reports | Built over 1.0 and 1.1; cited all through the code |
| #2590–#2597, #2599–#2601, #2603–#2640 | Fights, practice, items, floors, routes | In the game |
| #2598 | Show where a thrown thing will burst, and what a wall stops | In the game: the tiles are washed blue while you aim, red if you stand on one. The review had missed it |
| #2641–#2690 | Rooms, items, lore, rivals | All 26 regional rooms turn up on generated floors |
| #2691–#2699 | Saves, access, controls | In the game |
| #2701–#2706, #2708–#2730, #2741, #2742, #2744, #2746 | How things move and strike | In the game; you judged movement and falls by eye in 1.6 and 1.7 |

**Newer than #2784, and still open in the local inbox:**

| Report | Asked for | Where it is |
|---|---|---|
| #2787 | Better attack animations for foes | Built as TW-502; your look in motion settles it ([hand-play-1.5.md](hand-play-1.5.md)) |
| #2797 | A painted panel "looks weird" | 1.8.2: it stood askew and its figures had sunk into the board |
| #2798 | The interface size buttons do nothing | 1.5.1 |
| #2799 | A kick can't be seen | 1.8.2: a leg, a flight, a landing |
| #2800 | An altar doesn't answer a tap | 1.8.2, from beside it or from afar |
| #2801 | Pictures in the alchemy pot | 1.8.2 |
| #2802 | Locked in a sealed room with no foe | 1.8.2: the champion had been turned to the hero's side. A run stuck in one opens by itself |
| #2803 | The map should lie over the hints | 1.9.0, on phones |
| #2804 | A metal grate turned into a wooden door | 1.10.0: the gate of a vault is drawn up into the doorway and stays a gate. Seen on the reported seed |
| #2805 | Bigger stacks of seeds | 1.10.0: 12 of a kind in the pouch, like thrown weapons. It was 6 |

## 2. Close without building

| Reports | Asked for | Why not |
|---|---|---|
| #2602 | A feat for each guardian, with a prize of its own | New rewards, under the freeze on new content. Guardians were made to be read more clearly instead (1.2 to 1.4) |
| #2700 | Trying the windows with long translated texts | There is one language, and no plan for a second |
| #2707 | Armour that settles after a drop | Too small to see at the game's distance |
| #2745 | Drawn plates of each creature in the bestiary | Not built: the bestiary is words. A nice thing to have, and 44 drawings |
| #2748 | Drawings of items to one scale | The bag shows each item's real model instead |
| #2747 | A gesture for each class when you choose it | Not built, and nothing depends on it |

## 3. Your eye decides

Eleven ideas about how the regions look. Parts of each exist, and no check can say whether they are *enough*. If you had no complaint
about how a region looks, close them all.

| Reports | Asked for |
|---|---|
| #2731, #2732, #2733, #2734, #2735 | Building work that belongs to one region: sewer brick, prison iron, crystal veins, city carvings, obsidian |
| #2736, #2738 | Fallen roof ribs along the edges; wear where people walked and gates dragged |
| #2737 | The first landing of a region still showing the last one's stone |
| #2739, #2740 | Unfinished work on benches; broken pieces that belong together |
| #2743 | Edges of danger that follow slopes, rubble and water |

**#2749** (still poses instead of lunges with reduced motion) is a question of access and not of taste. With reduced motion a foe about to strike
stands in its raised pose, but the blow itself has none: you see the number and the mark. Ask the person who tries the game with these settings.

## The commands

From the root of the repository, with `DIGITALOCEAN_TOKEN` set. The script reads each report back and changes nothing if a number is unknown.
The regional looks of list 3 are closed as "won't fix", since nothing more will be built for them. The reports newer than #2784 came from a local
inbox, so they have a command of their own: it only works where those numbers exist.

```sh
# List 1
python3 fetch_feedback.py --resolve 2584 2585 2586 2587 2588 2589 2590 2591 2592 2593 2594 2595 2596 2597 2598 2599 2600 2601 2603 2604 2605 2606 2607 2608 2609 2610 2611 2612 2613 2614 2615 2616 2617 2618 2619 2620 2621 2622 2623 2624 2625 2626 2627 2628 2629 2630 2631 2632 2633 2634 2635 2636 2637 2638 2639 2640 2641 2642 2643 2644 2645 2646 2647 2648 2649 2650 2651 2652 2653 2654 2655 2656 2657 2658 2659 2660 2661 2662 2663 2664 2665 2666 2667 2668 2669 2670 2671 2672 2673 2674 2675 2676 2677 2678 2679 2680 2681 2682 2683 2684 2685 2686 2687 2688 2689 2690 2691 2692 2693 2694 2695 2696 2697 2698 2699 2701 2702 2703 2704 2705 2706 2708 2709 2710 2711 2712 2713 2714 2715 2716 2717 2718 2719 2720 2721 2722 2723 2724 2725 2726 2727 2728 2729 2730 2741 2742 2744 2746 2755 2756 2757 2758 2759 2760 2761 2762 2763 2764 2765 2766 2767 2768 2769 2770 2771 2772 2773 2774 2775 2776 2777 2778 2779 2780 2781 2782 2783 2784
# List 1, newer than #2784
python3 fetch_feedback.py --resolve 2787 2797 2798 2799 2800 2801 2802 2803 2804 2805
# Lists 2 and 3
python3 fetch_feedback.py --wontfix 2602 2700 2707 2731 2732 2733 2734 2735 2736 2737 2738 2739 2740 2743 2745 2747 2748
```
