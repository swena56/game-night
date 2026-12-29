# Torchworn: roadmap

Written 2026-12-24, against `torchworn-content` at `5fb1ba2` (1.1.0) plus the 1.1.1 fixes on branch `torchworn-1.1.1`.
**Status: proposal.** Only 1.1.1 is built. Everything after it needs the owner's go-ahead, one release at a time.
The one exception so far is continuous Explore (section 6.5), approved 2026-12-24.

This puts the two longer proposals into one order of work. They hold the measurements, options and full task lists:

- [next-phases-plan.md](next-phases-plan.md): phases 9 to 18
- [phases-19-to-27-plan.md](phases-19-to-27-plan.md): phases 19 to 27

Phase numbers are theirs. Where this file and those disagree about **order or release**, this file wins. About **detail**, they do.

Sizes compare scope, not time: **S** a few files and one test pass, **M** one system, **L** several systems, **XL** a core assumption in both engines.

## Contents

1. [Where the game stands](#1-where-the-game-stands)
2. [What is wrong, in order](#2-what-is-wrong-in-order)
3. [The releases at a glance](#3-the-releases-at-a-glance)
4. [Release 1.1.1: finish what is there](#4-release-111-finish-what-is-there)
5. [Listening: phase 9, alongside everything](#5-listening-phase-9-alongside-everything)
6. [Release 1.2: clear and safe](#6-release-12-clear-and-safe)
7. [Release 1.3: the descent bites](#7-release-13-the-descent-bites)
8. [Release 1.4: choices and heroes](#8-release-14-choices-and-heroes)
9. [Release 1.5: better together](#9-release-15-better-together)
10. [Release 1.6: the dark and the deep](#10-release-16-the-dark-and-the-deep)
11. [Release 1.7: a run worth telling](#11-release-17-a-run-worth-telling)
12. [Engineering work, one piece per release](#12-engineering-work-one-piece-per-release)
13. [Rules that hold throughout](#13-rules-that-hold-throughout)
14. [Decisions for the owner](#14-decisions-for-the-owner)
15. [What to cut, and when to change course](#15-what-to-cut-and-when-to-change-course)
16. [Not planned](#16-not-planned)

---

## 1. Where the game stands

Torchworn is a complete game: 25 floors in five regions, six heroes with twelve subclass paths, five staged guardians, six endings, solo, co-op,
competitive modes and a verified daily. The interface was rebuilt in 1.1.0.

| Area | State |
|---|---|
| Content | Plenty. One full run places about two thirds of the roughly 300 kinds of thing in the game |
| Difficulty | The careful bot wins 23% of full Normal runs, inside the 15–35% band. The curve by floor is still uneven |
| Interface | One design system since 1.1.0. Some permanent choices still take one careless tap |
| Co-op | Playable and stable. Party difficulty has never been measured |
| Safety of progress | Runs and unlocks live in one browser, with no backup |
| Evidence from people | **Almost none.** No watched session is on record |

The last row matters most. Nearly every number in the plans comes from bots, which never get bored, confused or frightened, and never mis-tap.

---

## 2. What is wrong, in order

| # | Problem | Evidence | Trust | Fixed in |
|---|---|---|---|---|
| 1 | Nobody knows how the game feels to a new player | No session recorded | Certain | Phase 9 |
| 2 | Danger arrives late, in jumps at floors 16 and 21 | 120-run bot batches. The middle was toughened on 12-23, which halved the first jump | Good for direction | 1.3 |
| 3 | Guardians are the safest floors | 3 deaths in about 1,040 bot fights: distance is safe | Good for bots, unknown for people | 1.3 |
| 4 | Most turns hold no decision | 41% resting, 27% walking known ground, over 15 bot runs | Good for direction | 1.2, 1.3 |
| 5 | Choices rarely matter | Hoarding gold wins as often as spending it. A long run completes every talent path | Good | 1.4 |
| 6 | Permanent choices can be made by accident | One tap takes a relic for the whole run, just as a guardian dies | Read from the code | 1.2 |
| 7 | Progress can vanish | No export, and Safari may clear unused sites | Read from the code | 1.2 |
| 8 | The signature ideas seldom come up | The Hollow followed a hero once in 15 runs. The room causes at most 3% of kills | Good for bots | 1.6 |
| 9 | New things run out | Fewer than two new kinds by run 10 | Counted | 1.6 |

---

## 3. The releases at a glance

| Release | Promise to the player | Phases | Size |
|---|---|---|---|
| **1.1.1** | What is in the dungeon can be seen and used | Fixes | S, built |
| **Listening** | (nothing visible) | 9 | S, needs people |
| **1.2** | Clearer, kinder, and safe to put down | 10, 11, 23, 19 (Explore) | L |
| **1.3** | The descent bites, and never drags | 12, 13, 19 (the rest) | L |
| **1.4** | Fewer things, bigger choices, six real heroes, for more people | 14, 15, 24 | L |
| **1.5** | Better together, in one evening | 16, 25 | XL |
| **1.6** | The dark, the room and the hundredth floor | 17, 18, 20, 21 | L |
| **1.7** | A story to follow, a story to tell, and a cooler phone | 22, 26, 27 | L |

```
1.1.1 ──> 1.2 ──────> 1.3 ──────> 1.4 ──────> 1.6 ──────> 1.7
   │                   ▲           └──> 1.5 (needs shared rules, 12)
   └──> listening ─────┘
        (must report before 1.3 starts)
27A, measuring a real hour on a phone, runs from now on
```

**If only three things get done:** listening, 1.2 (Explore first), and the tension curve in 1.3.

Only 1.2 is planned in detail, in 6.5 and 6.6. Later releases stay in outline until the sessions in section 5 have reported, because those may change them.

**Why this order.** 1.2 carries little balance risk and answers what players wrote. 1.3 settles the difficulty that 1.4 and 1.6 are tuned against.
1.5 can move earlier or later: it depends on engineering, not on the others.

---

## 4. Release 1.1.1: finish what is there

**State:** built on `torchworn-1.1.1` (worktree `~/game-night-finish`). Not committed, merged, pushed or live.

Done:

- [x] Forge stations, campfires with their traders, and breakable walls are drawn. None of them had a model
- [x] Stepping into a station or trader asks first. One step used to use up two potions or replace an enchantment
- [x] Stations, campfires and pickaxes work in co-op
- [x] Co-op combos fire. They never had, because nothing recorded who caused an ailment
- [x] Online co-op accepts picking up and using ground items with a full pack. The server refused those commands
- [x] Explore and tap-to-walk go round kegs, stations and traders, and can't be trapped by a keg in the only passage
- [x] Two rule breaks: a foe sharing the hero's tile in water, and thorns levelling up a dead hero
- [x] One daily dungeon for Game Night and the game; larger text at full size; the browser is asked to keep saves
- [x] A test that everything a hero can bump into is drawn

Left:

- [ ] Finish the full unit suite. One third is being rerun after a test-runner timeout
- [x] The 120-run win band: 27 of 120 (23%), against 24% before. Bots now walk round kegs and stations
- [x] Type check, content, 1,080 generated floors, simulation regressions, mode sweep, determinism, speed budgets and dependency audit
- [ ] The browser scripts, co-op included
- [ ] Reconnect soak with nothing else running
- [ ] Commit, bundle, merge, push, tag and restart, each with the owner's OK

**Exit:** all gates green on one commit, and the owner has played one floor of it.

---

## 5. Listening: phase 9, alongside everything

**Aim:** find out whether the rest of this plan is about real problems. **Size:** S. **Needs:** people, which only the owner can arrange.

- [ ] Five first-time players on their own phones, 30 minutes each, no help given
- [ ] Two people who know roguelikes, ideally one full run each
- [ ] One co-op pair
- [ ] The owner plays one full solo run and notes every sigh

Ask everyone the same five questions, before explaining anything:

1. What killed you, or nearly did?
2. What was the hardest choice you made?
3. Was there a time you didn't know what to do?
4. What will you do differently next time?
5. Do you want to go again now?

Can be done without anyone:

- [ ] Review and merge `torchworn-phase9`: opt-in play notes kept on the device, a session sheet and a one-page build report. Its two bug fixes are already in 1.1.1
- [ ] Add hero, path, difficulty and killer to each finished run in those notes. Without them a note can't be compared with a bot run
- [ ] Save a 1.1.1 baseline to compare every later release with

**Exit:** at least five sessions written up, and this roadmap revised in their light.
**Risk:** sessions keep slipping because code is easier to start. **1.3 doesn't begin without them.**

---

## 6. Release 1.2: clear and safe

**Aim:** a player sees what is happening, never loses a run to a careless tap, and can put the game down. **Phases:** 10, 11, 23, and 19B.

### 6.1 Safe choices (10B)

- [ ] Choices that last the run ignore input for the first 400 ms, then take two steps: tap to select, then a labelled button (S)
- [ ] "Decide later" on relic and edge windows, surviving a save and a floor change (M)
- [ ] Focus starts on the safe button everywhere (S)
- [ ] "Do it again to confirm" shows on the tile or item, lapses after about three seconds and ignores a fast second tap (S)
- [ ] When a foe appears during a walk, the next tap is held back for a moment (S)
- [ ] The subclass choice asks for a second tap, and the HUD shows the path's real name. A Pit Fighter is called "Gladiator" today (S)

### 6.2 Readable fights (10A, 10C)

- [ ] When visuals compete: marks, then foes, hero, items, world (M)
- [ ] Preview a throw's area, including where walls cut it off (M)
- [ ] A last-turn recap on the log button: what hit you, how hard, and why (S)
- [ ] A one-tap view of the whole room (S)
- [ ] Repeat every check on Low graphics, with reduced motion and in the colour-vision modes

### 6.3 The first hour (11)

- [ ] First runs teach in a planned order: one safe fight, then marks, then darkness as a choice, then preparing, then the guardian (M)
- [ ] Nothing appears in the HUD before its system matters. No sanity meter until sanity first moves (S)
- [ ] The death screen leads with one sentence of cause, at most one suggestion, and the last five turns (M)
- [ ] "Go again" is the largest button and starts within two taps (S)
- [ ] All of it switches off after the first run, or with "I know the genre"

### 6.4 Coming back, and not losing it (23)

- [ ] Store the time with each save, beside the run rather than in its state, so replays still match (S)
- [ ] After more than about an hour away: a small card with where you are, what matters now and the last three events. It never spends a turn (M)
- [ ] **Export and import** of progress and, optionally, the current run. Imports are checked like any untrusted input and never overwrite without naming what would be lost (M)
- [ ] Storage that takes over about 7.5 seconds must not start a new run over the old one. Reproduce it first: this was read from the code (S)
- [ ] A second tab on the same run says so, instead of the last writer winning silently (S)
- [ ] A second save slot for short runs (M)

### 6.5 Explore that keeps going (19B)

**Approved 2026-12-24, and first in line once 1.1.1 is live.** Moved up from 1.3: it helps every player from the first floor and doesn't depend on the difficulty work.

**Today, read from the code**

- One press finds the nearest item or unexplored edge (`findAutoExploreTarget`), walks there and stops.
- The walk already stops for a visible foe, damage, a status effect about to kill, a blocked route, and a keg that fills the way.
- Explore is written out three times in `App.tsx`: button, X key and gamepad. The gamepad copy says nothing when there is nothing left, and in co-op it plans without going round teammates.
- Ordinary items are walked to and picked up already. So Explore shouldn't stop for *seeing* one: at five or six finds a floor, that would use up most of the target below.

**When it stops, and what it says**

| Reason | Stops | Says, for example |
|---|---|---|
| A foe comes into view | Always | "Gaol Bulwark, north-east" |
| Damage, or a status about to kill | Always | "You took damage" |
| Health, oil, hunger or sanity crosses a warning line | Once per crossing | "Torch low: about 60 turns" |
| A chest, shrine, merchant, trader, station, sign or quest figure first seen | Once each per floor | "A merchant" |
| An item that needs a decision: full pack, or rare and better | Once each | "Pack full: Oil Flask left here" |
| A locked, sealed or cursed door | Once each | "A sealed door" |
| The stairs first seen | Once per floor | "The stairs down" |
| Any window or prompt opens | Always | Nothing: the window says it |
| An ordinary item, plain door, empty room, or something already declined | Never | |

**Cases that need a stated answer**

| Case | What happens |
|---|---|
| Pressing again after a stop | Carries on, and doesn't stop for the same thing twice |
| Pressing with a foe in sight | Refused with the reason, as today. An ally in sight doesn't count |
| The torch goes out in mid-walk | Stops: "Your torch is out". The next press is the dark version |
| Torch out, and a reason to stop comes up | The reason wins over the step limit |
| Sneaking | Stays on, and the walk continues at sneaking pace |
| An item the player left or dropped on purpose | Never fetched and never a reason to stop |
| Standing in a sealed challenge room, or a guardian's floor before the fight | Challenge rooms: explores only that room. Guardian floors: the same rules, and the guardian coming into view stops it |
| Speed | Today's step times, normal and fast. Unchanged |
| "Warning line" | The lines the HUD already uses for health, oil, hunger and sanity. No new thresholds |
| "Rare and better" | Rare or above, and shown as an upgrade by the comparison the backpack already makes |

**Tasks, in order**

- [ ] One `explore` action used by the button, key and gamepad, with no change in behaviour (S)
- [ ] A pure function that takes the floor before and after a step and returns the reason to stop, if any. All of the table lives there, tested without a browser (M)
- [ ] On arrival with no reason to stop, pick the next target and carry on (S)
- [ ] Any tap or key cancels before the next step, and that tap does nothing else (S)
- [ ] What has been seen is remembered on the page, not in the run: runs must replay from their moves alone. After a reload, everything already explored counts as seen (S)
- [ ] With nothing left, the button reads "To the stairs" and lists what remains, such as "2 items and a locked door". It stops beside the stairs and never takes them (S)
- [ ] Co-op: wait for the server's answer to each step, stop when combat starts, and don't leave a downed teammate without saying so. Try it with 200 ms of delay (M)
- [ ] Update the button's hint, the first-time tip and the help page, which all describe one walk per press (S)

**With the torch out** (the owner's request, 2026-12-24)

Explore gets worse in the dark, whether the hero put the torch out or the oil ran dry:

| | Torch lit | Torch out |
|---|---|---|
| One press | Carries on until something stops it | One short stretch, 6 steps at most, then stops: "You feel your way forward" |
| Where it looks | The whole known floor | Only the ground in sight and the tiles just walked |
| Loose items | Fetches any it knows of | Only those in sight |
| Nothing left nearby | Looks further off | "Too dark to tell the way", and the player steers |
| "To the stairs" | Walks the whole way | Not offered. Tapping the known stairs still works |

- Standing in the light of a sconce, campfire or other flame counts as lit. Low flame counts as lit too, or saving oil would become a chore.
- It costs presses and certainty, never health, extra turns or a worse route. Darkness doesn't drain, and that rule stands.
- It must not strand anyone. Tap-to-walk, the map and single steps stay as they are, so a hero out of oil can still reach a remembered light.
- The button shows it: a dimmed icon and "Feel ahead" instead of "Explore".
- The player must be able to tell why. The first time, one line says that a flame brings the full Explore back.
- Bots keep the full version, so win rates still compare with earlier builds.
- Six steps is a starting guess. Judge it by hand: creeping past something on purpose (10.1) should feel careful, not tedious.

- [ ] Build it right after the basic version, in the same batch, as a limit passed to the shared `explore` action (S)
- [ ] Tests: the step limit, no target out of sight, firelight counting as lit, and full Explore back on the turn the torch is relit (S)

**It must never** step onto lava, chasms, known traps or gas; kick a barrel; accept an offer; enter a sealed room; or attack.

**Tests that must pass**

- Over 200 generated floors: no forbidden step, no loop, and every floor ends in "To the stairs" or a stated reason
- The same moves made one press at a time and in one go leave the same game state
- A ranked run recorded with it replays exactly
- The careful bot's win rate doesn't move, since the target picking is unchanged
- In a browser on a phone-sized screen: a tap in mid-walk stops it within one step and doesn't move the hero

### 6.6 The other parts, in build order

Each batch can be released alone. Explore comes first, then these, chosen so that the safest and most useful arrive early.

| Batch | Contents | Size | Finished when |
|---|---|---|---|
| **1. Explore** | 6.5 | M | The tests above pass, and the owner has explored three floors with it |
| **2. No accidents** | 6.1 | M | A script of 20 fast taps through a guardian's death takes no relic. No risky button has the focus |
| **3. Safe progress** | Save times, slow storage, second tab, export and import | L | Every interruption case is tried in a browser, and all test saves make the round trip |
| **4. Coming back** | The return card, last played on Continue, second slot | M | A tester returning after a day acts sensibly within 15 seconds |
| **5. Readable fights** | 6.2 | L | Five people read eight fight pictures and get 80% right |
| **6. The first hour** | 6.3 | M | Five *new* people do better than in the phase 9 sessions |

Batches 1 to 4 need nobody but the owner. 5 and 6 need people, so the sessions in section 5 should start while 1 to 4 are being built.

**Notes for batch 2, from the code**

- `RelicDraft.tsx` calls `onPick` straight from the tile's click. With full slots, the first relic held is already chosen as the one to give up. Neither should happen without a labelled button.
- The HUD builds the path name from its internal id (`HeroStatus.tsx`). All twelve names on the cards differ from their ids, so every hero with a path is mislabelled. The character sheet does it properly.

**Notes for batch 3**

- The save slot keeps one earlier copy. A new run started by mistake replaces the current save first and that copy second, so two saves are enough to lose the old run.
- Export has to cover more than the run: codex, journal, endings, achievements, class wins, Hearth, Ascension, archive, daily scores, bookmarks and settings are stored separately.
- Export a named list of what belongs in the file, never everything in storage. The player id and co-op seat details identify this device, and in someone else's hands could take over a seat.
- An imported file never enters a board, never runs as code, and is refused whole if any part of it is invalid.

**Measures**

| Measure | Now | Target |
|---|---|---|
| Presses to explore an empty floor, torch lit | 38 | Under 10 |
| 20 fast taps through a guardian's death choose a relic | Possible | Never |
| New players who reach floor 3 unaided | Unknown | 4 in 5 |
| Can say what the torch, a mark and the pack limit do | Unknown | 4 in 5 |
| Start a second run unprompted | Unknown | More than half |
| Progress lost in the interruption tests | Not tested | None |
| Export and import round trip, over the test saves | None exists | All |

**Exit:** measures met, with *new* people for the first-hour rows.
**Risk:** clearer turns into brighter, and the mood goes. Clear up what matters, and leave the rest black.

---

## 7. Release 1.3: the descent bites

**Aim:** danger builds floor by floor, guardians matter, and dead time goes. **Phases:** 12, 13, 19. **Needs:** listening reported.

These ship together because all three change what a floor costs. Tuning them apart means tuning twice.

### 7.1 The curve (12)

In this order, rerunning the damage-by-floor probe after each step with at least 40 paired seeds:

1. [ ] Give the Ember Stinger a visible aim, and fix the other region 4 and 5 creatures that hit without warning (M)
2. [ ] Stagger floors 16 and 21, so new creatures arrive one at a time, and send one region 4 visitor up to floors 13 and 14 (S)
3. [ ] One table giving each floor of a region a role: arrival, build-up, spike, breath, guardian. The first real spike is on floor 3, and it can be walked round (M)
4. [ ] **Rest ceiling:** resting restores up to 75% of health; food, draughts, springs and camps go above it. Try 65, 75 and 85% (M, needs decision 1)
5. [ ] Only then touch damage multipliers

### 7.2 Guardians (13)

- [ ] First check from the sessions whether people keep their distance as bots do. If not, keep only the last two items here
- [ ] Arena pressure on a hero who stays away. Build Vex alone and play it before the other four (M, then L)
- [ ] The third identical attack in a row meets a marked counter (M)
- [ ] A beat before the fight, a visible change at each stage, and a finish that lands (M)
- [ ] After a defeat, offer practice against that guardian (S)

### 7.3 No empty turns (19)

Continuous Explore, the first half of this phase, moved to 1.2 (section 6.5).

- [ ] Before resting, one line gives the price in turns, oil and hunger (S)
- [ ] More loops in floor layouts only if watched players mind the walking (M)

**Measures**

| Measure | Now | Target |
|---|---|---|
| Careful bot, Normal, 120 fresh runs | 23% | 20–30% |
| Largest rise in damage between neighbouring ordinary floors | About 2x, estimated since the 12-23 change | 1.5x or less |
| Deaths before floor 16, share of all | About 1 in 10 before the 12-23 change; measure again | 30–40%, few on floors 1–2 |
| Guardian fights the careful bot loses, from floor 10 | Near 0% | 8–15% |
| Turns a floor | 1.1.1 baseline | No more than 10% higher |

**Exit:** targets met on fresh seeds with real run gear, Hard and co-op checked, and two people can name a tense moment before floor 10.
**Risk:** each part lowers the win rate. If the band breaks, ease floors 21–24 before weakening guardians again.

---

## 8. Release 1.4: choices and heroes

**Aim:** fewer things to manage and harder decisions about them, with six heroes who play differently. **Phases:** 14, 15, 24.

### 8.1 The pack and the purse (14)

- [ ] Count what fills a full pack on floors 6 to 15. Merge near-duplicates and cut what nobody uses (M)
- [ ] A shared pouch for common supplies, with a limit for each kind (M)
- [ ] Merchants: three meaningful offers and cheap basics. More purchases that change the *next* floors rather than a number (M)
- [ ] Legendaries and signature properties that only add damage are reworked to change a plan (M)
- [ ] Anything removed from an old save becomes gold or its nearest relative, with a line in the log

### 8.2 Six heroes (15)

- [ ] **Measure fairly first:** weapon arts on for all six bots, both paths played, 120 runs a class. The Runecaster won 2 of 20 in two bands and 4 of 20 in the 1.1.1 one; 20 runs a class is too few to rank them (M)
- [ ] Show the Pit Fighter's combo, with marks at 3 and 5. The path is built on a number nobody can see (S)
- [ ] Rewrite the twelve path cards: what you will *do* differently, then the numbers (S)
- [ ] Finishing the third tier of one path closes it on the others, so that a path is a commitment (M, needs decision 3)
- [ ] Two class keystones at about level 18, two classes per batch, weakest first (L)

### 8.3 More people (24)

- [ ] 12 px smallest text on phones, checked contrast, and 44 px main controls, as **defaults** and not settings (M)
- [ ] One skippable first-launch screen: text size, motion, sound cues, hand (S)
- [ ] Three separate aids: longer warnings, gentler foes, slower oil. Fixed at the start and stored in the run's setup (M, needs decision 4)
- [ ] A complete five-floor run by keyboard, by screen reader, and with one thumb. Fix every place it sticks (M)

**Measures:** good spending beats hoarding by at least 12 points; full pack on under 15% of steps (now 27–38%); every class within 12 points of the
average; two heroes of one class at floor 20 share at most two thirds of their talents; the item count is *lower* than at the start.
**Exit:** measures met, old saves load, and one person plays three classes and describes them differently without prompting.
**Risk:** players love their hoards. Remove duplicates before anything with character.

---

## 9. Release 1.5: better together

**Aim:** a group picks it, plays it and finishes it in one evening. **Phases:** 16, 25. **Needs:** shared rules (12, item A).

- [ ] **Measure first:** time each player spends unable to act, by cause, and the difficulty of co-op. Neither is known (M)
- [ ] The thirty-minute expedition: five floors, one guardian, a clear end. Everyone takes a first step within 60 seconds of Start. The default for two or more (M)
- [ ] Late arrivals take over a bot in one tap, and leavers hand over just as easily (S)
- [ ] Wands set off oil and water combos. Most fire and shock comes from them, and today only an enchanted blade counts (S)
- [ ] One small action a round while downed (M)
- [ ] Co-op bots shop (M)
- [ ] Tell players what heroes can already do together. Most of it is on no card (S)
- [ ] Same dungeon, apart: solo runs on one seed with each other's progress quietly visible (M)
- [ ] When every person has fallen, the room ends on what really happened. Today the leftover bot seats advance on random numbers (M)
- [ ] Count which competitive modes are played, and feature two (S)
- [ ] Separate rounds for separate fights on one floor, only if waiting proves to be the problem (XL)

**Measures:** waiting under 25% of a session for two players and 35% for four; first fight within three minutes of choosing the game; at least two
thirds of started party runs finished; nothing lost or doubled in a soak with real phones.
**Exit:** three separate groups each finish an evening's run, and one comes back unprompted.
**Risk:** party work can eat everything. If room counts show that nobody plays together, do only the same-seed runs, honest room endings and mode count.

---

## 10. Release 1.6: the dark and the deep

**Aim:** the ideas the game is named for come up in play, and the tenth run still surprises. **Phases:** 17, 18, 20, 21. **Needs:** 1.3 settled.

### 10.1 The dark is a place to go (20)

- [ ] Show how far you see and are seen when the stance changes, and what a surprise blow would do before committing (M)
- [ ] One thing on most floors from 3 on where creeping is plainly the better plan, built from existing set pieces (M)
- [ ] Noise as a tool: any thrown item distracts, and the hero can put out a sconce (S)
- [ ] The Hollow: one harmless near-meeting in region 2, optional marked places where it comes faster, and a limit on meetings per run (M, needs decision 5)
- [ ] Oil: fewer spare flasks on floors 3 to 10, more certain ones from 11 to 20, and never a floor without a source of light (S)

### 10.2 The room is a weapon (21)

- [ ] Mark the tile to stand on when a kick would drop a foe (M)
- [ ] Set off a keg with a throw or a shot. One is in view in 18% of fights but beside a foe in 7% (M)
- [ ] Teach the test bots to kick and to set up a kick, so the numbers mean something (M)
- [ ] One signature play for each region, by moving props and not by making rooms (M)

### 10.3 The hundredth floor (17)

- [ ] **Each run draws a cast:** leave out about a quarter of each region's creatures, affixes and events, by seed (M)
- [ ] Rooms and encounters seen in the last three runs come up less often. Shared seeds are left alone (S)
- [ ] Bring two or three encounters and landmarks up to floors 6–10, where most early runs end (S)
- [ ] A theme for each weekly expedition (S)

### 10.4 Weight and voice (18)

- [ ] Own attack motions for the 12 creatures met most often. Stop at 12 (M)
- [ ] A short theme for each guardian, hinted at on the floors before (M)
- [ ] Silence when the torch goes out (S)

**Measures:** surprise blows are 12–15% of hits in ordinary play; the room causes 10–15% of kills; at least three kinds never met before in run 10
(now under two); stealth builds win within 8 points of others.
**Exit:** two of three testers put the torch out without being told to, and two returning players say something surprised them.
**Risk:** stealth becomes the one right answer, slow and safe. Watch turns a floor.

---

## 11. Release 1.7: a run worth telling

**Aim:** players can say what happened down there, show it to someone, and trust the phone. **Phases:** 22, 26, 27.

- [ ] Ask testers "What is this place? Who are you?", then sort every scene by one question per region (M)
- [ ] The journal opens on questions, with the pieces found for each (M)
- [ ] Three recurring people with small arcs, and no more (M)
- [ ] One earlier moment in the run shows that the Crown can be given back. 61 of 67 simulated wins took the same ending (S)
- [ ] A run card: hero, a true title, the path down, one moment and the cause, drawn on the device, with the seed (M)
- [ ] Replay of the last ten turns on the board (M)
- [ ] Performance budgets from a real hour on two phones, then the fixes they point to: idle drawing, first load, and one "your run is safe" error page (M)

**Measures:** after three runs, half of testers can say what light has to do with memory; first step in under 10 seconds on a mobile connection; an
hour on a mid-range phone without a lost graphics context.
**Exit:** three people who don't play ask about the game after seeing a card, and the budgets hold on two phones.
**Risk:** writing grows because it is pleasant. **The total word count may not rise.**

---

## 12. Engineering work, one piece per release

Never a release of its own. Each piece goes with the release that needs it.

| | Work | Why | With |
|---|---|---|---|
| A | Move rules shared by `engine.ts` (6,424 lines) and `coopEngine.ts` (6,656) into `core/actions/`, each with a test that both agree | Most faults in 1.1.1 came from solo and co-op drifting apart | Start in 1.2, needed by 1.5 |
| B | Split prompts and targeting out of `App.tsx` (5,816 lines) | 6.1 needs one rule for every prompt | 1.2 |
| C | Keep moving pieces out of `scene.ts` (8,561 lines), camera first | It is the largest file in the game | 1.2, 1.6 |
| D | Features are tested through real commands, wire check included | Combos, stations and ground items all had passing tests and didn't work | Now |
| E | Run the long balance suites as separate jobs | One shard died on a runner timeout and left 77 files unrun, while its summary still said "passed" | Now |
| F | Device benchmarks from two phones and a desktop, repeated for each release | There is no real baseline yet | From now |
| G | Check old worktrees for unique work, then remove them with the owner's OK | There are 30, and nine hold uncommitted changes | Now |

---

## 13. Rules that hold throughout

**Working**

- One release at a time, on its own branch. The next starts after the last has merged
- Merge, push, tag, restart and production deploys each need the owner's OK
- Player reports are handed over for acceptance, never closed by an agent
- A phase is done when a person has played it, not when its tests pass
- A new system means one removed or merged

**Design decisions that stand**

- Hunger is the only thing that drains health over time. Darkness and sanity never do
- No permanent power between runs
- The Hollow and the ecology pay nothing
- Graphics settings never hide or reveal anything
- Every marked tile is a tile that gets hit, and every marked attack can be escaped
- Runs replay exactly from their setup
- Competitive matches keep their own rules

**Every balance change**

1. Write down the expected effect, and what would prove it wrong, before running anything
2. Confirm on fresh seeds, never the ones used to tune
3. At least 120 runs a side for win rates. Under 12 points is noise
4. Look at the curve by floor, not only the win rate
5. Play three floors by hand where it changed

---

## 14. Decisions for the owner

| # | Question | Recommendation | Blocks |
|---|---|---|---|
| 1 | May resting stop at 75% of health on Normal? | Yes, once simulated and played | 1.3 |
| 2 | How hard should guardians be? | The careful bot loses about one fight in ten | 1.3 |
| 3 | Should a finished talent path close the top of the others? | Yes. Otherwise paths aren't a choice | 1.4 |
| 4 | Aids that make the game gentler? | Yes. They earn everything except Ascension and boards | 1.4 |
| 5 | Should most runs meet The Hollow? | Yes, once and harmlessly. The danger stays a choice | 1.6 |
| 6 | Export file only, or also a copy on the server? | File first. A server copy brings privacy duties | 1.2 |
| 7 | May items be removed or merged? | Yes, duplicates first | 1.4 |
| 8 | Do fire and gas hurt teammates? | Yes, always with a warning first | 1.6 |
| 9 | Can five people be found for 30 minutes each? | This is worth more than any code here | 1.3 |

**Needed first:** 9, then 6. The rest can wait for their release.

---

## 15. What to cut, and when to change course

**Cut in this order:** separate rounds in co-op (1.5), extra floor loops (1.3), recurring characters (1.7), class keystones (1.4), signature play by region (1.6).

**Never cut:** watching people, step 1 of the tension curve, export and import, or the measuring step that opens each phase.

| If this turns out to be true | Then |
|---|---|
| New players rarely pass floor 5 | Enlarge the first hour, and put 1.6 off |
| People already struggle with guardians | Keep the staging in 7.2 and drop arena pressure |
| The rest ceiling feels like a punishment | Drop it, whatever the numbers say, and rely on floor roles |
| Nobody minds the walking | Keep continuous Explore and leave layouts alone |
| The dark is frustrating, not tense | Do the information items in 10.1 only |
| Nobody plays co-op | Shrink 1.5 to honest rooms and same-seed runs |

---

## 16. Not planned

- New regions, classes, guardians, meters or currencies: what exists is underused
- Permanent power, login rewards or streaks
- Difficulty through bigger numbers alone
- Automatic combat
- Accounts, or uploading how people play
- An engine or renderer rewrite
- New competitive modes
