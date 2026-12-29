# Open reports: three lists to approve

**The owner approved all three lists on 29 December 2026, and they are marked.** #2749 was built the same day, in 2.0.0: with reduced motion a blow is held as one still pose.
Somebody who plays with that setting should still say whether it is enough.

This rests on the two reviews in this folder (20 and 22 December), the full texts in `docs/torchworn-feedback-plan.md`, and what has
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

**#2749** (still poses instead of lunges with reduced motion) is a question of access and not of taste. **Built in 2.0.0:** the one who strikes holds the pose of the blow for about a third of
a second, on the spot. Ask the person who tries the game with these settings.

## Marked

All 205 were marked in the **local** inbox on 29 December 2026: 188 done, 17 "won't fix". Every number on this page belongs to that inbox (port 8000), not to the live
server's, where the same numbers are other reports. So don't use them with `fetch_feedback.py`, which talks to the live server. An earlier version of this page had commands that did.
