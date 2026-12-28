# Whole runs by keyboard, by ear and with one thumb

For TW-304: *five floors can be finished by keyboard, by screen reader and with one thumb.* Run on 28 December 2026: by keyboard on the build that became 1.8.0, by thumb on a build of 1.8.1.

**What this is, and is not.** A script plays a recorded five-floor win in the real page, in a real browser, and may use only what the person could: keys and
nothing else, or single taps on a phone-sized screen. After every action it checks that the hero stands where the recording says. So a won run proves that nothing
*blocks* it. It can't say whether the run is pleasant, or whether the spoken lines are the right ones. **No real screen reader, no real phone and nobody who relies on these
tools was part of it.** That is still to do, and "done" in the roadmap means a person has tried it.

| Run | How | Result |
|---|---|---|
| Warrior, floors 1 to 5 (`ACCESS-9`, 1,049 actions) | Keys only | **Won**, 2,822 key presses |
| The same | Keys only, "Speak every turn" on | **Won.** All 24 losses of health were said. Before 1.8 it was 5 of 24 |
| Cleric, floors 1 to 5 (`ACCESS-8`, 1,052 actions) | Keys only | **Won**, 2,080 key presses |
| Warrior, floors 1 to 5 (`ACCESS-9`, 1,049 actions) | One thumb | **Won**, 1,429 taps, no second finger, nothing held. The view was turned 10 times to reach a tile |

## What was in the way

| Found | State |
|---|---|
| In the bag the arrows moved the light from item to item, but Enter used the one chosen before | Fixed |
| No diagonal steps on a keyboard without a number pad | Home, Page Up, End, Page Down |
| No key for "Escape hazard" | Enter |
| Escape on the level choice opened the pause menu; choosing with 1 to 3 also used a quick slot | Fixed |
| The Ember Psalter could be used on yourself only by moving the marker off and back | Enter without moving it; the banner says so |
| Sliders, lists and text fields lost their arrow keys inside a window | Fixed |
| Most blows were never spoken, and the same words twice were read once | "Speak every turn", offered before the first run |
| A screen reader kept single letters for itself | The dungeon is marked as an application while no window is open |
| On a phone: quick slots and the hero's portrait 40 px, buttons in windows and the run-code field 42 | 44 |
| On a phone a find's card lies over the floor until Wear, Keep or Salvage is tapped | As meant; one more tap |
| Turning the view by thumb took the Menu and a pull along its list | A button beside the offered actions. In the Menu, where four of the five view buttons lay out of sight, all of them show now |
| The note of a new journal page lay over the bag and took the tap meant for its second tab | It waits until the window is closed, 1.8.1 |
| The merchant's buttons were 40 px high | 44, 1.8.1 |
| Four steps had only 8 px of their tile to hit, the rest being behind a wall or a foe | As it is: turning the view helps |
| The other half of the bag is a tap near the top of the screen, 34 times in five floors | Open: a stretch for one hand |

It also turned up something else: a region's three lore pages gave 2 health by what this browser's journal held, so a server could not play an honest daily run again. Fixed.

## Do it again

```
cd shattered-dungeon && npm run build
npx tsx scripts/accessRuns.ts run.json 12 --class warrior        # look through 12 seeds for a won five-floor run, and record it
node ../tests/shattered_access_run.js run.json out               # keys only
READER=1 node ../tests/shattered_access_run.js run.json out      # and check what is said
THUMB=1 node ../tests/shattered_access_run.js run.json out       # single taps, 390 by 844; lists small and hard-to-reach targets
```

The runs by keyboard take four to six minutes, the one by thumb about 13. `FLOORS=3` or `FROM=870` plays only a part of it, to find out what is in the way. Pictures of every floor, and of the place it stopped, go to `out`.

## For the person who tries it

1. With their own screen reader or switch or keyboard, from the title to floor 2, with nobody helping.
2. Ask afterwards: where did you not know what was happening? What was said too often? What did you give up on?
3. With reduced motion on: could you tell when a blow landed? (#2749)
