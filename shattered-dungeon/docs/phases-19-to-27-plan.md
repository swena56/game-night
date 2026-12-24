# Torchworn: phases 19 to 27

Further phases for making Torchworn better to play. Written 2026-12-23 against `torchworn-content` at `7890829` (1.0.3), and
revised the same day against `d3b1fc4` (1.1.0, the rebuilt interface) and `e744e23` (quick keys, refill and eat buttons). Last revised 2026-12-24 at `763d1f1`.
**Status: proposal.** Nothing here is approved or started.

- This continues `next-phases-plan.md`, which covers phases 9 to 18. It repeats none of that work and points to it where the two meet.
- Its working rules, standing design decisions and balance checks (section 4 there) apply here unchanged.
- **Order of work and releases:** see `ROADMAP.md`, which replaces section 6 here where they differ.
- Contains spoilers.

## Contents

1. [The short version](#1-the-short-version)
2. [New evidence: where a run's turns go](#2-new-evidence-where-a-runs-turns-go)
3. [How these phases fit with 9 to 18](#3-how-these-phases-fit-with-9-to-18)
4. [The phases](#4-the-phases)
   - [19: No empty turns](#phase-19-no-empty-turns)
   - [20: The dark is a place to go](#phase-20-the-dark-is-a-place-to-go)
   - [21: The room is a weapon](#phase-21-the-room-is-a-weapon)
   - [22: A story you can follow](#phase-22-a-story-you-can-follow)
   - [23: A game that fits in a day](#phase-23-a-game-that-fits-in-a-day)
   - [24: Playable by more people](#phase-24-playable-by-more-people)
   - [25: The dungeon at game night](#phase-25-the-dungeon-at-game-night)
   - [26: A run worth telling](#phase-26-a-run-worth-telling)
   - [27: Light and steady](#phase-27-light-and-steady)
5. [Small fixes that need no phase](#5-small-fixes-that-need-no-phase)
6. [Order, dependencies and what to cut](#6-order-dependencies-and-what-to-cut)
7. [Decisions for the owner](#7-decisions-for-the-owner)
8. [Considered and left out](#8-considered-and-left-out)
9. [Sources, method and limits](#9-sources-method-and-limits)

---

## 1. The short version

Phases 9 to 18 fix the shape of danger, choices, heroes and guardians. They mostly concern the moments when something is happening.
These phases concern the rest: the walking between fights, the darkness the game is named for, the rooms themselves, and everything around a run, such as coming
back to it, following its story, sharing it and playing it with friends.

Three findings shape the plan:

1. **Most turns hold no decision.** In 15 bot runs, 41% of turns were spent resting and 27% on steps that revealed nothing new. Fights took 14%, and
   discovering new ground 13%. Clearing one floor with the Explore button takes about 38 presses.
2. **The game's signature ideas rarely come up.** The Hollow stalked a hero once in those 15 runs and never hunted one: from floor 6, it takes 33 to 48 unbroken turns of full
   darkness to bring it. At most 3% of kills came from fire, gas, lava, powder kegs or slams, although a chance to use the room was near in about a quarter of ordinary fights (2.5).
3. **Some edges break trust.** Explore walks into powder kegs that are in plain sight. Game Night's "Daily Seed" and the game's own daily are two different dungeons. Runs and progress live only in one browser, with no way to
   back them up.

| Phase | Name | What the player notices | Size |
|---|---|---|---|
| 19 | No empty turns | Exploring flows, and dead walking disappears | M |
| 20 | The dark is a place to go | Putting out the torch is a plan, not a mistake | L |
| 21 | The room is a weapon | Fights are won with the floor, not only the sword | M |
| 22 | A story you can follow | They can say what happened down there, and want to know more | M |
| 23 | A game that fits in a day | Stopping and returning cost nothing; progress is safe | M |
| 24 | Playable by more people | Readable, reachable, and adjustable without shame | M |
| 25 | The dungeon at game night | It works as part of an evening with friends | L |
| 26 | A run worth telling | Every run leaves a story someone can show | M |
| 27 | Light and steady | It loads fast, stays cool and doesn't crash | M |

Sizes compare scope only: S is a few files and one test pass, M is one system, L crosses several, XL changes a core assumption. They are not time estimates.

**If only three get done: 19, 20 and 23.** The first improves every minute of play, the second makes Torchworn unlike its rivals, and the third keeps the players it wins.

---

## 2. New evidence: where a run's turns go

Measured 2026-12-23 on the real engine with a throwaway probe. It covered 15 solo Normal runs, 93,693 turns and 3,027 kills, using seven bot personalities.
Section 9 explains the method and why these figures should be treated as a direction, not a result.

### 2.1 Turns by what the hero was doing

| Doing | All | Region 1 | Region 2 | Region 3 | Region 4 | Region 5 |
|---|---|---|---|---|---|---|
| Resting | **41%** | 22% | 35% | 48% | 40% | 57% |
| Walking, nothing new revealed | **27%** | 42% | 32% | 24% | 25% | 16% |
| Fighting (a foe aware of the hero, in view) | 14% | 13% | 15% | 11% | 20% | 13% |
| Walking, new ground revealed | 13% | 18% | 14% | 12% | 11% | 9% |
| A foe in view that isn't aware yet, or has just appeared | 3% | 4% | 3% | 3% | 3% | 3% |
| Everything else | 1% | 2% | 1% | 1% | 1% | 1% |

Three things to take from this:

- **Resting grows with depth.** Health comes back at one point every ten turns, while maximum health and damage keep rising. By region 5 more than half of all turns are rest.
- **Resting is a turn problem more than a time problem.** One press rests up to 80 turns at once, so a person barely sees it. Its real cost is to the *design*: it erases the
  result of every fight, at a price nobody weighs. Phase 12B already proposes the rest ceiling for that.
- **Walking is a pressing problem.** More than twice as many steps reveal nothing as reveal something, and in region 1, where first impressions form, the gap is the widest. Watching them is
  quick, since autopilot takes a step every 95 ms. Asking for them again and again is not (2.4).

"Nothing new revealed" is not always waste. It includes crossing a room seen from its doorway, fetching visible loot and positioning before a fight. But a good part of it is
backtracking, and phase 19 begins by separating the two.

The way of playing matters: rest ranged from 0% to 63% of a run and unrevealing steps from 12% to 54%. The aggressive bot hardly rested at all, but more than half its turns were such steps.
Some walking is therefore built into the floors, whatever the player does.

### 2.2 How foes die

| Measure | Result |
|---|---|
| Foe was already aware of the hero when the killing action began | 90% of kills |
| Foe was unaware | 7.5% |
| Hits that were surprise attacks | 8% overall; 17% for the stealth-minded bot |
| Killed by fire, gas, lava, a keg, a slam or poison | 93 of 3,027 (3%) |
| Times The Hollow followed a hero | 1 in 15 runs |
| Times The Hollow hunted a hero | 0 |

The 3% is an upper limit: some "burning" deaths began with a fire wand, not with the room. The figures for The Hollow come from bots that look after their light, and a person will do
worse. Even so, one of these bots is a darkness specialist, and it reached the deep floors without meeting it.

Together with earlier work this suggests one pattern: **Torchworn builds systems well, then lets the safest way of playing walk past them.**

### 2.3 Found while reading the code

| Finding | Where | Goes to |
|---|---|---|
| Game Night's daily uses the seed `SPD-<date>`; the game's daily and its verified board use `DAILY-<date>`. Players who choose "daily" in a room get a different dungeon, which the board can't accept | `games/shattered.py`, `storage.ts`, `rankedRun.ts` | Section 5 |
| **Explore walks into powder kegs in plain sight.** Reproduced on the real engine: see 2.4 | `engine.ts`, `planPathTo` | Section 5 |
| The Explore button says "Explore until something turns up", but each press walks to one target and stops | `App.tsx` | Phase 19 |
| Resting on the button stops after 80 turns even when nothing has happened | `engine.ts` | Phase 19 |
| Runs and progress live in this browser only. Nothing asks the browser to keep them, and there is no export | `src/save` | Phase 23 |
| No summary of where you were is shown when a run is resumed | `src/ui` | Phase 23 |
| Most interface text is 11 to 15 px before scaling (1.1.0 raised it by one) | `theme.css` | Phase 24 |
| "Larger text" is weaker than 1.1.0 meant: an older rule in `styles.css` is more specific, so it wins over the new sizes in `theme.css` | `styles.css`, `theme.css` | Section 5 |
| When every person in a co-op room has fallen, Game Night advances the remaining bot seats with made-up progress | `games/shattered.py`, `bot_tick` | Phase 25 |

### 2.4 What the Explore button does

Measured 2026-12-23. The game's own Explore ran on generated floors with every foe removed, until it said the floor was done. This leaves out fights, rest and any bot's habits, so what remains is
the button and the floor.

| Floors | Presses, middle / 1 in 10 | Steps | Steps that reveal nothing | Longest such stretch | Then back to the stairs |
|---|---|---|---|---|---|
| All (533) | **38** / 45 | 202 | **63%** | 30 | 33 more steps |
| Region 1 (122) | 36 / 40 | 174 | 61% | 25 | 27 |
| Region 2 (116) | 38 / 43 | 198 | 64% | 30 | 33 |
| Region 3 (104) | 39 / 44 | 212 | 64% | 33 | 36 |
| Region 4 (101) | 38 / 42 | 206 | 63% | 32 | 30 |
| Region 5 (90) | 43 / 48 | 231 | 63% | 34 | 40 |

What it says:

- **The presses are the burden.** A walk is 3 steps in the middle case, and 31% are one or two steps. Exploring 25 floors fully would take about 950 presses. The 5,000 or so steps between
  them take only about eight minutes to watch.
- **It is the same in every region,** so this isn't a fault of one kind of floor.
- The stairs are first seen about 42% of the way through. From there on, carrying on exploring is the player's choice.
- Of the steps that reveal nothing, about a third fetch loot. The rest cross known ground to reach the next unknown part.

**Would a smarter route help? No.** Three other orders were tried on the same 149 floors. All of them uncovered the same ground:

| Order | Mean steps | Reveal nothing | Presses |
|---|---|---|---|
| **Nearest first (today)** | **208** | **64%** | 38 |
| Finish the current room first | 221 | 66% | 38 |
| Large unknown areas first | 224 | 66% | 36 |
| Both | 239 | 68% | 36 |

So today's order should stay. Fewer *presses* can come from the button (19B); fewer *steps* can come only from the floors (19C).

**The keg bug.** Walking onto a barrel kicks it, and the route-finder doesn't know barrels are there. On 538 floors, Explore kicked a powder keg on 205 of them (38%). Every keg was in view at the time. The
blast hurt the hero 54 times, for 6 or 7 damage on floor 1 and up to 38 on floor 24. It also kicked oil barrels on 158 floors. Tapping a distant tile uses the same route-finder, so it probably does the same.

### 2.5 How near the dark and the room come to mattering

Measured 2026-12-23, to answer two questions the first version left open.

**What does it take to meet The Hollow?** One bot played the same seeds with different habits about oil. It couldn't die, so that every run would reach the depths where The Hollow lives. Only runs that
passed floor 5 are counted, and turns are counted from floor 6 on.

| Habit | Turns with the torch out | Followed | Hunted |
|---|---|---|---|
| Refills in good time | 0% | 0 of 4 runs | 0 of 4 |
| Refills 40 turns after the torch goes out | 10% | 0 of 7 | 0 of 7 |
| Refills 80 turns after | 17% | 1 of 7 | 1 of 7 |
| Refills 160 turns after | 31% | 4 of 7 | 3 of 7 |
| Never refills | 74% | 5 of 7 | 4 of 7 |

The rules explain it. This is how many turns in a row a calm hero must spend in *full darkness* before it comes, worked out from the game's own numbers. The Nightblade gets about 30% longer.

| Region | It may follow | It may hunt |
|---|---|---|
| 2, Iron Gaol (from floor 6; hunting from floor 8) | 44 turns | 52 |
| 3, Crystal Warren | 48 | 57 |
| 4, Gilded Underhold | 37 | 45 |
| 5, Ashen Sanctum | 33 | 41 |

- **It works, but only against neglect.** Letting the torch die and forgetting it for 40 turns costs sanity and brings nothing. No ordinary mistake lasts long enough.
- **There is no middle.** It was nearly absent, or it came again and again: the runs that never refilled and met it more than twice were followed 4 to 35 times. Repeated that often, a monster stops being frightening.
- **Creeping is safer than it feels.** Ten or twenty turns with the torch out come nowhere near the limit. That is good news for 20A, and the player can't see it.

**How often could the room be used?** 28 mortal runs by four bots, 2,430 fights without a guardian. Each fight counts once, if the chance came up at any moment in it.

| In the fight | Share of fights | By region, 1 to 5 |
|---|---|---|
| A powder keg in view | 18% | 20, 22, 16, 20, 13% |
| A slam against a wall, door or other foe, one kick away | 16% | 11, 14, 24, 20, 12% |
| A foe beside a chasm, lava, basin or known trap | 13% | 15, 8, 11, 14, 19% |
| A foe standing in water | 9% | 11, 9, 9, 7, 10% |
| A powder keg right beside a foe, hero clear of the blast | 7% | 7, 9, 6, 7, 5% |
| An oil barrel right beside a foe | 6% | 5, 7, 7, 8, 3% |
| **A kick that would drop a foe into one of those, or off a ledge, right now** | **3%** | 3, 1, 3, 4, 4% |
| Two foes in water together | 2% | 1, 1, 2, 3, 2% |
| *Any set-up: a ready drop, a drop, keg or oil beside a foe, or two foes in water* | *26%* | |

- **Chances are near, but seldom ready.** About one fight in four has something to work with. Only one in thirty has the finishing kick waiting. The missing piece is *getting the foe there*.
- **Kegs are strong.** One does 0.7 to 1.5 times a typical foe's full health in every region, so weakness is not why they go unused. But they are awkward: the code shows only two ways to set
  one off, kicking it or fire reaching it. A thrown dagger or an arrow does nothing.
- **Most bots don't try.** Only the balance bots know how to kick. The one in this sample took 14 of its 22 ready drops. The three personality bots took none of 55, because they have no code for it. So the 3% of
  kills in 2.2 comes partly from bots that can't play this way, and says less about people than it seemed to.

### 2.6 Whether oil is ever short

Measured 2026-12-24 over 39 mortal runs. "Reserve" is what is in the torch plus what is in the pack when the hero goes down a floor, in turns of bright light.

| Region | Times a floor was left | Middle reserve | Left with less than one flask in all | Middle purse when short |
|---|---|---|---|---|
| 1 | 190 | 1,141 | 1% | 1,011 gold (2 cases) |
| 2 | 174 | 1,806 | 5% | 1,684 |
| 3 | 157 | 1,482 | 21% | 2,051 |
| 4 | 113 | 1,030 | **33%** | 2,678 |
| 5 | 40 | 405 | **43%** | 3,093 |

In 17 of the 39 runs the torch went out completely at least once.

What each floor costs, from the 16 runs where resting was counted separately:

| Region | Burnt while doing things, per floor | Burnt while resting, per floor | Resting's share |
|---|---|---|---|
| 1 | 246 | 38 | 13% |
| 2 | 301 | 106 | 26% |
| 3 | 304 | 189 | 38% |
| 4 | 378 | 234 | 38% |
| 5 | 404 | 710 | **64%** |

- **Oil is plentiful, then suddenly it isn't.** For ten floors the pack fills with flasks and the torch is no decision at all. After that a growing share of floors are left with less than one flask.
- **Resting is where it goes.** Every floor has one flask lying on it, worth 300 turns. That nearly covers what a hero burns by *doing* things, at any depth. The rest of the bill is healing by waiting. So rest already
  has a price. Nobody is told it, and it arrives ten floors late.
- **The bot that barely rests never ran short** (0 of 74 floors, four runs). Its low resting is a likely reason, though it also plays differently in other ways.
- **They had the money.** Heroes who left a floor short of oil usually carried a good deal of gold (last column above). Either they met no merchant in time, or the bots don't shop for oil well. That was not separated.
- **Runs differ widely.** One batch of 23 runs was short on 36% of region 3 floors, and the other batch of 16 on 4%. The direction is safe to use. The exact share is not.

---

## 3. How these phases fit with 9 to 18

| New phase | Needs first | Must be settled together with |
|---|---|---|
| 19 No empty turns | 9 (watched sessions) | 12B rest ceiling, 12C floor roles |
| 20 The dark | 12 (tension curve) | 10A wall-torch light, 13A pressure from Vex |
| 21 The room | 10C (clear reads) | 13A arena pressure, 14A fewer supplies |
| 22 Story | 9 (do people notice it?) | 17B floor stories, 11A reveal order |
| 23 Fits in a day | Nothing | 17C honest run lengths |
| 24 More people | 10B (one rule for prompts) | 11A reveal order |
| 25 Game night | 16A (measured waiting) | 17C weekly theme |
| 26 Telling | 11B (better death screen) | 25 |
| 27 Light and steady | Nothing | 6D and 6E in the engineering track |

**Overlaps, and who owns what:**

- **Resting:** 12B owns the *rule*, meaning how far rest can heal. Phase 19 owns the *experience*: how many turns and presses it takes.
- **Backtracking:** 12C owns what each floor is *for*. Phase 19 owns the distance walked within it.
- **Light:** 12 may change how much light the rules give. Phase 20 assumes that is settled and changes what darkness is *worth*.
- **Floor stories:** 17B builds them. Phase 22 makes sure a player can put them together.
- **Accessibility:** 10C repeats its own checks with existing settings. Phase 24 raises the baseline.

---

## 4. The phases

### Phase 19: No empty turns

**Aim:** flow, tension. **Size:** M. **Depends on:** 9 for a baseline from real play; do it beside 12.

**Why.** Pace is the most common thing to lose in a long roguelike, and the hardest to notice from inside. A bot that gets to the last floors takes 4,000 to 14,000 turns. If most
button presses only ask to carry on walking, removing them improves every run without adding anything.

The goal isn't a shorter game. It is more decisions in the same evening.

#### 19A. Separate good walking from bad

- [ ] Extend the simulator's metrics (`metrics.ts`) with the split from section 2, so it is reported for every batch (S)
- [x] Divide unrevealing steps by purpose, and record the way back to the stairs. Done for empty floors, see 2.4: a third fetch loot, two thirds cross known ground, and the way back adds 33 steps
- [ ] Add seconds, not only turns, to the on-device play notes from 9C: walking, fighting, in windows, idle. Totals only, on the same privacy terms (S)
- [ ] Rank the 20 worst generated floors by return cost, look at each on the map, and write down what they share (S)

**What this already settles:** do 19B first. It removes most presses and costs little. The walking itself lasts about 20 seconds a floor, so 19C is worth doing only if watched players mind it.

#### 19B. Movement that carries on

**Approved 2026-12-24 and moved to release 1.2.** The full specification is in `release-1.2-spec.md`, section 6.5. It replaces the lists below where they differ: ordinary items no longer stop Explore, and it is weaker with the torch out.

| Now | Proposal |
|---|---|
| Explore walks to one target, then needs another press | It keeps going until something deserves attention |
| Rest stops at 80 turns | It rests until healed, interrupted, or a stated limit is reached |
| No button for going down once a floor is done | Explore becomes "To the stairs" when nothing is left, and says what was left behind |
| Every autopilot step takes 95 ms, or 45 ms on the fast setting | Leave it at first. Try speeding up known, safe ground only if people still find walking slow |

Explore should stop for these, and say which one it was:

- A foe comes into view, or a noise is heard close by
- An item, chest, shrine, merchant, sign, station or other thing worth a look is seen for the first time
- Health, oil, hunger or sanity crosses a warning line
- A door that is locked, sealed or cursed
- The floor's first look at the stairs

It should *not* stop for ordinary doors, empty rooms, or things already declined.

- [ ] Build the continuous explore on the existing `findAutoExploreTarget`, with one table of reasons to stop (M)
- [ ] Any tap or key cancels it at once, before the next step is taken (S)
- [ ] Declined things are remembered for the floor, so Explore doesn't stop for them twice (S)
- [ ] "To the stairs" shows what is known to be left: "2 items and a locked door remain" (S). The stairs button already gives such a tally, but only once you stand on the stairs
- [ ] Keep the present order, nearest first. Three others were measured and were worse (2.4)
- [ ] In co-op, walks still wait for the server's answer to each step; test with 200 ms of delay (S)
- [ ] The ranked recording must still replay exactly, since it stores each step (S)

**Safety rule:** continuous movement may never take a step the single version would refuse. No lava, chasms, known traps, gas, sealed rooms, or offers accepted by bumping. No barrels either: today's version already breaks this rule, so fix that first (section 5).
A button that walks further on its own makes every such mistake worse.

#### 19C. Floors that fold back

If 19A shows that backtracking is built into the floors, change their shape. Options, cheapest first:

| Option | How it works | For | Against |
|---|---|---|---|
| A. **Loops** *(recommended first)* | Raise the share of rooms with two exits, so exploring ends near where it began | Also helps escape and hiding, which 12A found to be the right answer to shooters | More routes make ambushes harder to set |
| B. **One-way shortcuts** | A ledge, a barred door that opens from the far side, a collapsed wall | Feels like a discovery; the generator already has ledges and weak walls | Needs a check that nobody is trapped |
| C. Stairs placed late | The way down sits near the end of the natural route | Simple | Predictable: players would learn it |
| D. Smaller floors | Fewer rooms in total | Shortens everything | Takes away places for content that already struggles to be met |

- [ ] Try A in the generator behind a tuning knob: 0%, 25% and 50% more loops, 400 floors each, through `floorValidator.ts` (M)
- [ ] Confirm that every floor-quality rule still holds: light pockets, shop share, handcrafted rooms (S)
- [ ] Add one shortcut kind per region, dressed as something from that region (M)
- [ ] Old saves keep their floors as they were made (S)

#### 19D. Rest as one decision

12B decides how much rest can heal. Whatever it decides, the act itself should be short and honest.

- [ ] Before resting, show the price in one line: "To full: about 90 turns, 90 oil at Bright or 45 at Low, a little hunger" (S). In region 5 this is where two thirds of all oil goes (2.6), and today nothing says so
- [ ] Offer two amounts where they differ enough to matter, such as "until steady" and "until full" (S)
- [ ] Test a denser rest: double the healing and double the oil and hunger per turn while resting, so the price in supplies is unchanged and the turns are halved (M). Watch what else
      counts turns: patrols, status effects, sanity, wand charges
- [ ] An interruption gives a fair picture before the first blow: who, where, and how far away (S)

**Measures**

| Measure | Now | Target |
|---|---|---|
| Presses to explore an empty floor | 38 | Under 10 |
| Barrels kicked by Explore | On 38% of floors (powder kegs) | None |
| Unrevealing steps on an empty floor, only if 19C is done | 63% | Under 55% |
| Longest stretch with no foe, find or new ground | Up to 394 turns, mostly rest | Under 120 |
| Win rate of the careful bot | 24% | Within chance of it. This phase should not change difficulty |

**Exit:** targets met; two people play floors 1 to 5 before and after, and the second time neither mentions walking.
**Risk:** speed can erase the mood. Slow, uncertain steps into the dark are the best part of the game. Only *known, safe* ground may be hurried.
**Not in this phase:** skipping fights, automatic combat, or teleporting to any known tile.

---

### Phase 20: The dark is a place to go

**Aim:** identity, tension, agency. **Size:** L. **Depends on:** 12, and 10A for how light looks.

**Why.** The name, the title screen and the story are all about light. In play, the sensible thing is to keep the torch lit and never think about it. The systems for a real choice
already exist: three torch stances, sneaking, foes with senses, sanity in five stages, The Hollow in four, signs that need particular light, and veiled things. Few of them pull
the player towards the dark.

A simple test for the phase: *how often does a player put the torch out on purpose, and what were they hoping for?*

#### 20A. Give the dark a reason

Standing rules stay: darkness never drains health, sanity changes no combat numbers, The Hollow pays nothing, and zero sanity is never best. So the reward must be in what the dark *lets you do*.

| What the dark offers | Built from | The price already in place |
|---|---|---|
| **Seeing first.** With the torch out, lit foes and distant lights show further away | Sight and light rules | You can't read marks and traps as well |
| **Striking first.** Ambush is already strong; make its odds visible before committing | Awareness, surprise attacks | Sanity, and what happens if it fails |
| **Passing by.** A group too strong to fight can be crept past | Senses, sound, patrols | Slower, and noise carries |
| **Finding what light hides.** Signs, crystal light, veiled doors | Discovery | Only between 20 and 59 sanity, or with the right light |

- [ ] Say that a short time in the dark is safe. The limit is 33 turns or more (2.5), so a creep of ten or twenty costs a little sanity and nothing else (S)
- [ ] Show what the current stance does as a drawn radius on the floor when it changes: how far you see, and how far you are seen (M). The number exists as text today
- [ ] Before an ambush, the target's card says so plainly: "Unaware. Surprise blow: about 24 damage" (S)
- [ ] Put one *dark-worthwhile* thing on most floors from 3 on: a guarded prize where creeping is clearly the better plan (M). Use existing set pieces; add no new room kinds
- [ ] Mark such places honestly. A sleeping pack around a chest says it without words (S)
- [ ] After a clean approach, say so in the log and count it in the summary (S)

#### 20B. Make stealth a small game

Creeping up works today but offers little to *do* on the way.

- [ ] Give each approach two or three beats: wait for a patrol to turn, cross a noisy floor or go round it, snuff or avoid a light (M)
- [ ] Let the player make a distraction. Today only a Stone of Blast makes a noise where it lands; any thrown item should make a small one. Foes already investigate sounds (S)
- [ ] Let the hero put out a sconce, so light becomes something to arrange (S). Guardians can snuff lights; no way for a hero to do it was found
- [ ] When stealth fails, it fails in stages: suspicious, investigating, then engaged, with a turn to react at each. The states exist, so check that players can *see* them change (S)
- [ ] Every class gets some use from it. The Nightblade is best at it; the Vanguard should still be able to creep past a sleeping hall

#### 20C. Let The Hollow be met

The Hollow is the game's best original monster, and most runs never meet it. It can follow only from floor 6, below 60 sanity, after 33 to 48 turns of unbroken full darkness. Section 2.5 shows the
result: it never comes for a player who makes a mistake, and comes endlessly for one who has given up on light. Neither is a good story.

So the job is not "more often". It is **a middle**: rare, known about, and reached by choice.

- [ ] Every full run gets one scripted near-meeting in region 2: footsteps, a figure beyond the light, gone when lit. No danger (M). It teaches the rule: light sends it away
- [ ] Places where its notice rises about three times as fast, always announced, always optional, always guarding something worth having (M). There notice alone would fill in roughly 15 to 20 turns, which is a
      crossing a player can plan. Its sanity condition needs settling too: a calm hero takes over 20 turns to fall below 60, so speeding up notice alone isn't enough
- [ ] Leave the rate everywhere else alone. Raising it generally would punish the creeping that 20A tries to encourage
- [ ] Cap how often it returns across a run, not only per floor (S). After the third meeting, let the dark hold something other than the same chase. Today's limit is 1 to 3 a floor
- [ ] When it follows, the player should have a plan: where the nearest light is, and how long until it turns (S). The rules already promise that no reachable tile is more than
      30 steps from a flame
- [ ] Add the "refills 80 turns late" bot to the simulator, so this is watched from now on (S). A throwaway version made the table in 2.5
- [ ] The reward is never the kill. It is whatever was worth going into the dark for

**Target:** the bot that refills 80 turns late is followed in about half of full runs (now 1 in 7) and hunted in about one in five. A bot that refills in time still never is unless it enters a marked
place, and no run has more than about four meetings (now up to 35).

#### 20D. Oil as a decision

Measured in 2.6: for ten floors there is so much oil that stance doesn't matter, and then resting eats it. A choice needs a steadier supply, not simply less of it.

- [ ] **Settle 12B first.** If resting stops at 75% of health, much of the late shortage goes with it. Changing oil and rest together would hide which one worked
- [ ] Then move oil, don't add it: fewer spare flasks on floors 3 to 10, more certain ones from 11 to 20 (S). Aim for a reserve of one to three flasks at every depth
- [ ] Never let bad luck decide it. A hero who comes down with less than one flask should find a source of light early on that floor: a flask, a cold sconce, or a merchant (M)
- [ ] Find out why heroes with full purses run dry: no merchant near, or bots that don't buy (S)
- [ ] Say "about two floors of oil left" beside the count, worked out from the player's own last few floors (S). It is easier to act on than a number out of 450
- [ ] Offer trades against light more often than against gold: the oil-for-sanity shrine and the Black Hearth are the pattern (S)

**Measures:** people put out the torch by choice at least once in most runs that pass floor 5; surprise blows reach 12 to 15% of hits for ordinary play, and at least 25% for a stealth build; stealth builds win
within 8 points of open-fighting builds; asked afterwards, players can describe one plan that used the dark.
**Exit:** measures met; three people play region 2; at least two choose the dark without being told to.
**Risk:** stealth can become the one right answer, slow and safe. Watch turns a floor: if they rise more than 10%, players are waiting in corners.
Darkness also hides things on poor screens. Every new cue needs a second signal, by shape or sound.
**Not in this phase:** new meters, damage from darkness, or rewards for killing The Hollow.

---

### Phase 21: The room is a weapon

**Aim:** agency, discovery. **Size:** M. **Depends on:** 10C. Best after 14A, which reduces competing supplies.

**Why.** Fire spreads, gas ignites, water carries lightning, frost freezes a pool, barrels explode, cover breaks and foes can be kicked into chasms. This is the material good stories come from:
"I kicked it into the lava." Yet the room accounts for at most 3% of the bots' kills.
Section 2.5 narrows down why: something usable is near in about a quarter of fights, but it is ready to use in only 3%, and kegs are strong enough already. The gap is in *setting up* the play, and possibly in noticing it.

#### 21A. Finish finding out

Partly answered in 2.5. What the numbers say about each kind of play:

| Play | Verdict | So |
|---|---|---|
| Kick into a drop, trap or basin | Strong, near in 13% of fights, ready in 3% | Help the player line it up (21B, 21D) |
| Powder kegs | Strong, in view in 18%, beside a foe in 7%, few ways to set off | More ways to set one off (21C) |
| Slam into a wall, door or foe | The most often ready, 16% | Check that it is worth the turn, and that players know it exists |
| Lightning through water | Two foes in the same water in only 2% | Rare. Fix with placing (21D), not with numbers |
| Gas and fire | Gas around a foe in 1.5%, nearly all in region 1 | Rare. The same |

- [ ] Teach the personality bots to kick, using the balance bot's own rule (`kickPays`), and rerun the balance band (S). Until then they understate the room
- [ ] Teach one of them to *set up*: step round a foe to line up the drop, wait beside a keg's path (M). That gives a ceiling to compare with
- [ ] Watch for it in the phase 9 sessions: does anyone kick, shove, burn or freeze anything on purpose? Bots can't show whether people notice the chance

#### 21B. Make the chance visible

- [ ] When a drop is one step away, mark the tile to stand on: "From here: kick into the chasm" (M). This serves the 13% and not only the 3%, so it matters most
- [ ] When a target is selected, show what the ground would do: "Kick: into lava", "Standing in water: lightning spreads to 3" (M). Kick outcomes are worked out already (`kickOutcome`)
- [ ] Tell the player when *they* are the one standing in the wrong place, before a foe uses it (S)
- [ ] Preview fire honestly for one turn: which tiles will burn next (M). Fire that surprises people teaches them never to use it
- [ ] A first-time tip only when a real chance is on the board, shown once (S)

#### 21C. Make it worth a turn

- [ ] Compare each terrain play with an ordinary attack by the same hero on the same floor. Aim for about twice the value, since it needs setting up (S)
- [ ] Let a hard throw or a shot set off a powder keg from a distance (M). Today only a kick or fire does. This is probably the largest single gain here: a keg is in view in 18% of fights and beside a foe in 7%.
      Foes that shoot should not do it by accident
- [ ] Leave keg damage alone. It already keeps up with foes at every depth. Check the same for slams, lava, gas and burning, since an effect that fades with depth teaches players to stop trying (S)
- [ ] Prefer *position* over damage: knocked down, blinded, separated, driven back. These stay useful at any depth and don't inflate numbers (S)
- [ ] Foes should use the room too, always announced. An enemy that lights the oil you are standing in teaches the rule better than any text (M)

#### 21D. Rooms that ask for it

- [ ] Tag existing rooms by the play they allow, and count how often each region offers each one (S)
- [ ] Fill the gaps by moving props, not by making rooms: a barrel near a doorway, oil under a chandelier, water in front of a shooter's perch (M)
- [ ] Give each region one signature play, so it feels different to *fight* in:

| Region | Signature play | Uses |
|---|---|---|
| Sunken Cisterns | Lightning and frost through water | Pools, gas |
| Iron Gaol | Doors, bars and shoves | Doors that close, narrow halls |
| Crystal Warren | Drops and falling rock | Chasms, pillars, crystal light |
| Gilded Underhold | Breaking the finery | Destructible cover, statues, oil lamps |
| Ashen Sanctum | Fire, and denying it | Magma, vents, embers |

**Measures:** the room causes or sets up 10 to 15% of kills in ordinary play; the terrain bot wins no more than 10 points above the careful bot; fewer than 1 death in 20 is caused by the player's own
fire or gas *without* a warning having been shown.
**Exit:** measures met; four out of five testers tell at least one story about something they did with a room.
**Risk:** previews on everything would clutter the screen that phase 10 cleaned up. Show one line, for the selected target only.
Co-op: decide first whether a player's fire hurts teammates, and say it on screen.
**Not in this phase:** new elements or new hazard kinds.

---

### Phase 22: A story you can follow

**Aim:** discovery, return. **Size:** M. **Depends on:** 9, to learn what people notice.

**Why.** The writing is there: 77 story scenes, regional journals, signs, echoes, inscriptions, voices, six endings, and one strong idea. *What the First Flame's light fell on was remembered;
what lies in the dark is forgotten.* That explains the torch, sanity, The Hollow and the ending in one sentence. The open question is whether anyone who plays can say it back.

Story in a roguelike arrives in pieces, out of order, to someone being chased. The job is to help the pieces join up, not to write more of them.

#### 22A. Test what gets through

- [ ] After each watched session, ask: "What is this place? What happened here? Who are you?" Write the answers down word for word (S)
- [ ] Count the words shown in a typical run to floor 5, 10 and 25, and how many of them interrupt play (S)
- [ ] Take ten random journal entries to someone who hasn't played, and ask what they'd want to know next (S)

#### 22B. One question per region

Give each region a single question that its scenes, signs and guardian all bear on. The underlying steps are already in `discoveryLore.ts`:

| Region | What it shows today | The question a player should leave with |
|---|---|---|
| Sunken Cisterns | Something was forgotten | What was kept here, and who stopped tending it? |
| Iron Gaol | People were | Why were they locked in the dark? |
| Crystal Warren | The Wick knew | Who put the lamps out? |
| Gilded Underhold | The court was warned | Why did nobody listen? |
| Ashen Sanctum | What became of them | What will you do with what is left? |

- [ ] Sort every scene, sign, echo and inscription by the question it bears on. Reword or move the ones that bear on none (M)
- [ ] State the question softly on arrival, in the existing caption. Answer it, in part, after the guardian (S)
- [ ] Keep the rule that no line names what waits at the end or how deep it goes (a test checks this)

#### 22C. A journal that connects

- [ ] Open the journal on *questions*, with the pieces found for each, instead of on lists of entries (M). Mysteries with threads exist; make them the front page
- [ ] When a piece fits a question already open, say so once: "This is the same hand as the note in the Gaol" (S)
- [ ] Between runs, show one new connection made, on the title screen (S)
- [ ] Everything found stays readable later, so nobody has to stop and read while in danger (S; check which texts can still be lost)

#### 22D. Someone to care about

- [ ] Pick **three** recurring people, no more, and give each a small arc across a run and a different line on later runs (M). The rival expeditions, merchants and wayside figures are candidates
- [ ] Let them react to what the player did, using the deeds the chronicle already records (S)
- [ ] Give each hero class one line of its own at five fixed moments: the first floor, first guardian, first time out of light, the last stairs, and the end (S)

#### 22E. Endings that are chosen

In the simulations, 61 of 67 wins ended in Daylight. Bots don't care about story, so that says little about people, but it is worth checking how a player would ever learn that there was a choice.

- [ ] Ask people who finish: "Did you know you could have done something else?" (S)
- [ ] Make sure at least one earlier moment in the run shows that the Crown can be *given back* (S)
- [ ] After an ending, hint at one unseen ending by its feeling, never by its steps or name (S)

**Measures:** after three runs, half of testers can say in their own words what the light has to do with memory; reading time stays under 5% of a run; no text blocks play during danger;
people who skip everything lose nothing they need to win.
**Exit:** the questions in 22A asked again of new people, with clearly better answers.
**Risk:** writing is pleasant, so it grows. **Limit: the total word count may not rise.** Each new line replaces an old one.
**Not in this phase:** cutscenes, voice acting, or dialogue trees.

---

### Phase 23: A game that fits in a day

**Aim:** return, flow. **Size:** M. **Depends on:** nothing. Can start as soon as 1.0 ships.

**Why.** This is a long game played on phones, in browsers, between other things. The run is saved often and turns never pass while you are away, which is a very good start. What is missing
is coming back *well*, and knowing that your progress is safe.

#### 23A. Coming back

**What happens today, read from the code.** A saved run opens straight into the dungeon, behind a short "Returning to the dungeon…". The title screen is skipped, so its Continue button, which names the hero,
level and floor, isn't seen on return. The camera and the remembered map come back as they were. Nothing says where you are, what you were doing or how long you have been away.

That is right after five minutes, and hard after five days. Most of what a reminder needs is already in the saved run: floor, health, oil, hunger, bounty, map notes and the message log. **The time of the
last save is not**, and without it the game can't tell five minutes from five days. So that comes first.

- [ ] Store the time with each save (S). An old save without one counts as a short break. Keep it beside the run, not in its state, because replays and seeds must not depend on the clock
- [ ] Resuming after more than about an hour shows a small card over the waiting game (M):
  - where you are and what you were doing: "Floor 9, Iron Gaol. Two rooms unexplored; the stairs are found"
  - what matters now: health, oil, hunger, any status running out
  - the last three things that happened, from the log
  - your open quest or bounty, and your own map notes
- [ ] One tap dismisses it. It never spends a turn, and doesn't appear after a short break (S)
- [ ] If a foe is in view, name it on the card's first line (S). Tapping by reflex in the middle of a forgotten fight is the worst way to come back
- [ ] The first tap after the card only closes it, and never also walks (S)
- [ ] Show when you last played on the title screen's Continue button too (S)

#### 23B. Good places to stop

- [ ] After each guardian, offer a natural end to the sitting: a short summary of the region and "Rest here" (S). Continuing stays the default
- [ ] Say how long is left in honest terms, using the minutes from 9C: "Most people take about 25 minutes for the next region" (S). Not before the first full run, because the depth is still secret
- [ ] Let one short run sit beside a long one: a second slot for five-floor runs, dailies and practice, so a quick game never costs the big one (M). Today a room has a single slot

#### 23C. Progress that can't vanish

Everything lives in this browser's storage. Clearing site data, a new phone, or a browser that tidies up unused sites would erase runs, endings, the archive and unlocks. Some browsers do
that on their own: Safari may remove a site's stored data after about a week without a visit.

- [ ] Ask the browser to keep the data (`navigator.storage.persist()`), at a moment that makes sense, such as after a first guardian (S). Nothing asks today
- [ ] **Export and import** in Settings: one file or a copyable code with progress and, optionally, the current run (M)
- [ ] Imports are checked like any untrusted input. A file from a newer version is refused with a clear message, and nothing is overwritten without a confirmation that names what would be lost (M)
- [ ] An imported run can't be entered on the daily or weekly board. The board already replays runs, so check that this holds (S)
- [ ] Later, and only by the owner's decision: keep a copy in the Game Night profile, which already stores XP on the server (L)

#### 23D. Small interruptions

- [ ] Test a phone call, a locked screen, a dead battery, a full disk and two open tabs, in the middle of a fight. Write down what each one does (M)
- [ ] Two tabs on one run: the second says so, instead of the last writer winning silently (S). No guard against this was found in the code
- [ ] A slow start must not cost a run (S). If storage takes more than about 7.5 seconds to answer, the page gives up and shows a *new* run. Once a turn is taken there, the old run is no longer loaded, and
      the new run's saves go into the same slot: the first moves the old run to the backup, and the second replaces that as well. Read from the code, not reproduced. Offer "still looking for your run" with a choice instead
- [ ] When a save fails, say what to do about it, not only that it failed (S)

**Measures:** ten testers who return after a day act sensibly within 15 seconds, without opening three windows to find out where they were; no progress lost in any interruption test; export and import
round-trip for every save in the test set.
**Exit:** all interruption cases written up and passing on one iPhone and one Android phone.
**Risk:** import is a way to cheat. That is fine for solo progress on one's own device, and must not touch boards or matches.
**Not in this phase:** accounts, or automatic sync between devices.

---

### Phase 24: Playable by more people

**Aim:** clarity, flow. **Size:** M. **Depends on:** 10B.

**Why.** The settings are already generous: colour vision modes, shape cues, sound captions, an audio guide, reduced motion, interface size, larger text and announced logs. They share
one weakness: a player must know to look for them. Improving the *defaults* helps everyone, including people who would never open that tab.

#### 24A. Raise the floor

- [ ] **Text.** The base sizes run from 11 to 15 px since 1.1.0. Set the smallest to 12 px on phones, and fix what no longer fits (M)
- [ ] **Contrast.** Check every text and icon colour against its real background, dark scenes included. Aim for 4.5 to 1 for text and 3 to 1 for icons (M)
- [ ] **Touch size.** 1.1.0 set the rule: 44 px, or 40 for secondary controls. About 27 minimum heights below 40 px remain in the stylesheets. Check which of them a finger must hit, and raise those (S)
- [ ] **Long text.** Test every window with text 30% longer and at the largest size (#2700). Nothing may be cut off or hidden (S)
- [ ] **Colour never alone.** Rarity, threat, marks and team each have a second sign without turning a setting on (S; much of this exists, so audit first)

#### 24B. Ask once, kindly

- [ ] On first launch, one optional screen with four choices and a live sample: text size, motion, sound cues, and hand (S). Skippable, and never shown again
- [ ] Follow the device's own settings for motion, contrast and text size when nothing has been chosen (S; check what is already followed)
- [ ] Put a "make this easier to see" link where trouble shows up, such as after a death caused by a mark (S)

#### 24C. Adjust the challenge without shame

There are two difficulties, plus omens and Ascension that make the game harder. Nothing makes it gentler, except playing a shorter run.

| Option | How it works | For | Against |
|---|---|---|---|
| A. **Separate aids** *(recommended)* | Three switches: more warning before marked attacks land, gentler foes, slower oil | Players fix the one thing that stops them | Three more things to test |
| B. An Easy difficulty | One lower setting | Simple | Doesn't help someone who needs time but not weaker foes |
| C. Nothing | The game stays as it is | Pure | Shuts out people who would love the rest of it |

- [ ] Do A as part of the run's setup, fixed at the start and stored in its config, so that seeds still replay (M)
- [ ] The words matter: "Aids", never "easy mode". The summary lists them neutrally, like omens
- [ ] Runs with aids earn endings, journal and discoveries in full. They don't enter boards. Whether they earn Ascension is an owner decision

#### 24D. Without sight, without a mouse, with one hand

- [ ] A complete five-floor run by **keyboard only**, in windows and out of them. List every place it gets stuck (S)
- [ ] The same with a **screen reader**: what is near, what is dangerous, what can be done. The look list and announced log are a strong base (M)
- [ ] The same with **one thumb** at 390×844, each hand in turn (S)
- [ ] Invite at least one person who uses such tools every day, and pay attention to what they say over any checklist (S)

**Measures:** each of the three runs in 24D can be finished; no text under 12 px on phones; every main control is at least 44 px and every other at least 40; at 130% size nothing is cut off.
**Exit:** the audits pass on two phones, and the changes are the default, not a setting.
**Risk:** larger text and buttons take room from the dungeon. Solve that by showing *less*, not by shrinking again. Phase 11A's "nothing appears before it matters" helps.
**Not in this phase:** translation. It would touch every string in the game; section 7 asks the question.

---

### Phase 25: The dungeon at game night

**Aim:** return, identity. **Size:** L. **Depends on:** 16A, and the daily fix in section 5.

**Why.** Torchworn lives inside a site where friends gather for short games. A 25-floor descent for one is its opposite. Yet the pieces for a social version exist: five-floor runs, co-op, a race on a shared
seed, four combat modes, spectating and daily seeds. They need to be shaped into something a group picks on a Friday night and finishes.

#### 25A. The thirty-minute expedition

Design one session from start to finish, and make it the default when a room has two or more people.

- [ ] Five floors, one guardian, and a clear end, aiming at 25 to 35 minutes for a party (M)
- [ ] From "Start" to everyone's first step in under 60 seconds: sensible hero picks filled in, one tap to change, no wall of settings (M)
- [ ] Newcomers join veterans without shame: suggested heroes by experience, and tips only on the newcomer's screen (S)
- [ ] A late arrival can take over a bot's hero. Hero takeover exists; make it one obvious button (S)
- [ ] Someone who has to leave hands over just as easily, and the party isn't held up (S)
- [ ] End with a shared screen: three highlights, one kind award for each person, and "Again?" (S)

#### 25B. Same dungeon, apart

Not every group can move at one pace. A race on the same seed involves no waiting at all.

- [ ] Race to the Depths, or solo runs on one seed, with each player's progress quietly visible: floor, health, alive or fallen (S). The room already receives these numbers
- [ ] Show where others fell, once you are past that floor yourself (M). It says "this place is hard" without spoiling anything
- [ ] Compare afterwards: who found what, who took which path, where the runs parted (M)
- [ ] People who fall early can start again on the same seed, watch, or join a teammate (S)

#### 25C. Watching

- [ ] Someone who opens the room as a guest sees a view that makes sense without knowing the rules: the board, names, and one line saying what is going on (M)
- [ ] A calm "big screen" layout for a television or shared screen: larger text, no controls, the camera following the action (M)
- [ ] Reactions from watchers that don't affect play (S). The platform may have these already

#### 25D. Honest rooms

- [ ] When every person has fallen, `bot_tick` advances the remaining bot seats using random numbers: depth, kills, score and even victory. End the room on what the bots had really done instead, or
      let them play on in the real engine (M)
- [ ] Results of ordinary runs are taken from the player's own device. That is fine among friends, but the scoreboard shouldn't present it as verified. Competitive matches already use the server's record (S)
- [ ] Send a few more moments to the room's log: a guardian beaten, a narrow escape, a rare find. No more than one a floor (S)

#### 25E. The competitive modes: keep, merge or rest

Four combat modes and a race divide a small audience.

- [ ] Count which modes are played, from rooms already started, without recording who (S)
- [ ] Watch one match of each with real people, not bots (M)
- [ ] Choose **two** to feature: probably one short fight and the race. Leave the others available, under "More" (S)
- [ ] Give a featured mode one full pass: first minute, clarity, ending, rematch (M). No new modes

**Measures:** a group of three goes from choosing the game to its first fight in under three minutes; at least two thirds of started party runs are finished; people ask to play again.
**Exit:** three separate groups each finish an evening's run, and at least one returns to it unprompted.
**Risk:** the solo game is the heart, and party work can eat everything. If phase 9 or room counts show that nobody plays together, do only 25B and 25D.
**Not in this phase:** matchmaking with strangers, public chat, or rankings between friends.

---

### Phase 26: A run worth telling

**Aim:** return, identity. **Size:** M. **Depends on:** 11B, which rebuilds the death screen.

**Why.** Roguelikes are remembered as stories: "I had one health left and the torch went out." The game already records highlights, awards, final moments, a chronicle, an archive of 40 runs
and full replays of ranked ones. Almost none of it reaches anyone but the player, and most of it is numbers.

#### 26A. Find the story

- [ ] Choose at most three moments from the run by how *unusual* they were: lowest health survived, longest time in the dark, a guardian beaten in a strange way, a rare find (M)
- [ ] Say each in one plain sentence with a place in it: "On floor 14 you outran two Hex Scribes with 3 health" (M)
- [ ] Give the run a title built from its facts, such as "The Lampbearer who paid in oil" (S). It must always be true
- [ ] Never invent. If a run had no such moment, show fewer lines

#### 26B. Show it

- [ ] A **run card**: a picture with the hero, the title, the path down through the regions, one moment and the ending or cause (M). Drawn on the device
- [ ] Save or share it with the phone's own share sheet, with a text version beside it (S)
- [ ] No spoilers by default: an unseen ending or final guardian appears as a silhouette (S)
- [ ] The card carries the seed, so that a friend can try the same dungeon in two taps (S). A share card with text exists already; join the two
- [ ] It contains no player name unless the player types one in (S)

#### 26C. Look back

- [ ] The archive opens as a shelf of cards instead of a table; the numbers are one tap away (M)
- [ ] Replay the final moments of a run: the last ten turns, on the board, at any speed (M). A replay viewer exists; check how much it can already show
- [ ] "Against yourself": on a repeated seed, mark where your earlier run fell (S). Traces do something similar on ordinary runs

#### 26D. Deeds instead of chores

- [ ] Review the badges and remove those that count repetition, such as "kill 500". Keep those that ask for a different way of playing (S)
- [ ] Add a small number that point at neglected systems: finish a region without being seen, beat a guardian using only the arena (S). Coordinate with the feats in 13B
- [ ] Rewards are looks, titles and journal pages, never power

**Measures:** half of testers, asked about their run the next day, tell the story the card told; at least a quarter of finished runs have their card opened or saved. Count this on the device only.
**Exit:** five cards from real runs are shown to people who don't play, and three of them ask about the game.
**Risk:** false praise. A card that calls an ordinary run "legendary" teaches people to ignore cards.
**Not in this phase:** posting to social networks directly, video export, or public profiles.

---

### Phase 27: Light and steady

**Aim:** flow. **Size:** M. **Depends on:** nothing. The measuring part should start early and run alongside the others.

**Why.** On 12-20, crashes on a phone were traced to the graphics context being lost. Recovery, a heartbeat and automatic quality now exist. The next step is to need them less. A run lasts for hours, so
heat, battery and memory matter more here than in a short game, and a better-looking dungeon is worth nothing if the phone gets hot.

The engineering track lists device benchmarks (6D) and first load (6E) as side tasks. This phase finishes both, and adds the long session.

#### 27A. Measure a real hour

- [ ] Play for one hour on the owner's phone and one mid-range Android phone. Record frame rate, memory, battery used, quality steps and context losses every minute (M)
- [ ] Repeat on Low, Medium and High, in one quiet region and one with water and magma (S)
- [ ] Write a budget for each: frame time, memory after an hour, battery an hour, first load (S). Keep it beside `scripts/perf-budget.json`

#### 27B. Draw less when nothing moves

A turn-based game spends most of its time waiting for a person to think.

Much of this is done: the renderer drops to 30 frames a second when idle, and a hidden page isn't drawn. What is left:

- [ ] Measure how much work an idle frame still costs, and how much of an hour is spent idle (S). `frameStats` already counts drawn and skipped frames
- [ ] Try 15 to 20 frames a second after a longer pause, with full speed back on the first touch (S). It must not be noticeable
- [ ] Stop drawing behind windows that cover the whole board (S; check first)
- [ ] Offer "Save battery" as a plain choice beside quality (S)

#### 27C. Get in faster

- [ ] Measure the time from tapping the game to the first possible step, on a slow phone connection, first visit and return visit (S)
- [ ] Load what the first floor needs, then the rest while the player chooses a hero: deeper regions, guardians, merchants, the archive (M)
- [ ] Show something true and useful while waiting, never a frozen screen (S)

#### 27D. Fail gently

- [ ] After a context loss, Auto already limits itself to Low. Remember that for the next session on the same device, and tell the player why the picture changed (S; check first whether it is kept)
- [ ] A plain 2D view of the board that is always available as a last resort, so no device is ever locked out of its own run (L). Decide after 27A shows whether anyone needs it
- [ ] One "Something went wrong" page that says the run is safe, shows the last saved turn, and offers to copy a report (S)

**Measures:** an hour on the mid-range phone with no lost context and no visible slowdown; battery use at least 25% lower than before; first step on a fresh visit in under 10 seconds on a typical mobile connection.
**Exit:** the budget is met on two real phones and checked again in the nightly run where a machine can check it.
**Risk:** savings that make the dungeon look dead. The flicker of the torch is part of the mood; slow it, don't stop it.
**Not in this phase:** a new renderer, or new effects of any kind.

---

## 5. Small fixes that need no phase

These can go into the next small release. None is meant to change balance. The first may slightly: routes get longer, and bots stop setting off kegs by accident, so rerun the band.

**Status, 2026-12-24:** fixes 1 to 6 are in 1.1.1. A keg in the only way on is planned through last: auto-walk stops beside it and says why, and the bots kick it. Fix 7 is open.

| # | Fix | Size | Why now |
|---|---|---|---|
| 1 | **Explore must go round barrels.** Treat intact barrels as blocked when planning a route, unless the player taps the barrel itself. Check tap-to-walk, the bots, and co-op's own planner too. Add a test: a keg in a corridor is walked around, or Explore stops and says why | S | It sets off explosions beside players who only pressed Explore. Reproduced |
| 2 | **One daily.** Make Game Night's "Daily Seed" use the same seed as the game's own daily, so that everyone shares one dungeon and the board can accept those runs. Check that hero, difficulty and length match the board's rules too, or label the room version differently | S | The room promises "today's shared dungeon", and it isn't the one others are playing |
| 3 | Correct the Explore tooltip, or make it true (19B) | S | It describes something the button doesn't do |
| 4 | Ask the browser to keep saved data (23C) | S | One call that may save someone's progress |
| 5 | Remove the old `.spd-root.spd-large-text` sizes in `styles.css`, so the setting gives 13 to 20 px as designed. Now it gives 12 to 18, and the largest headings get *smaller* (24 to 22) | S | Someone who asked for larger text gets about one pixel. Read from the code: look at it once in a browser |
| 6 | Ask before a forge bench or brazier is used | S | Already in 10C of the first plan as the most urgent item there. Repeated because it destroys potions today |
| 7 | Add the turn split from section 2 to the simulator's report (19A) | S | Every later phase can use it |

---

## 6. Order, dependencies and what to cut

```
 1.0 ─> 9 listen ─┬─> 10, 11, 12 ──┬─> 19 no empty turns ──> 20 the dark ──> 21 the room
                  │                └─> 13, 14, 15
                  ├─> 22 story (once 9 shows what people notice)
                  ├─> 23 fits in a day            (no dependency: fill any gap)
                  ├─> 24 more people              (after 10B)
                  └─> 27 light and steady         (measure early, fix alongside)
 16A waiting ─────────> 25 game night ──> 26 telling
```

**Suggested releases, continuing from the first plan**

| Release | Phases | One-line promise |
|---|---|---|
| 1.1 | 10, 11, **23** | Clearer, kinder, and safe to put down |
| 1.2 | 12, 13, **19** | The descent bites, and never drags |
| 1.3 | 14, 15, **24** | Bigger choices, real heroes, for more people |
| 1.4 | 16, **25** | Better together, in one evening |
| 1.5 | 17, 18, **20**, **21** | The dark and the deep are worth exploring |
| 1.6 | **22**, **26**, **27** | A story to follow, a story to tell, and a cooler phone |

19 belongs beside 12 because both change what a floor costs, and tuning one without the other means tuning twice. 20 and 21 come late because they need a settled difficulty curve.

**What to cut first:** 25E, 26C, 22D, 19C, then 21D.
**Never cut:** a phase's first step, where it finds out whether the problem is real. Phases 19, 20, 21, 22, 25 and 27 each start with one, and any of them may end there.

**When to stop and rethink**

- People don't mind the walking: keep 19B, drop 19C
- People find the dark frustrating, not tense: do 20A only, and leave The Hollow rare
- Nobody can retell the story after phase 22: the problem is the story's structure, not its delivery. Stop adding hints
- Few people get past floor 5: phases 20 to 22 can wait. Go back to 11

---

## 7. Decisions for the owner

| # | Question | Recommendation | Needed by |
|---|---|---|---|
| 1 | Should Game Night's daily and the in-game daily be the same dungeon? | Yes. Use the game's seed, since that one has the verified board | Next small release |
| 2 | May Explore keep walking by itself until something happens? | Yes, with the list of stops in 19B | 19 |
| 3 | Should most runs meet The Hollow at least once? | Yes, as a harmless near-meeting; the danger stays a player's choice, in marked places, with a limit on meetings per run | 20C |
| 4 | Should a player's fire and gas hurt teammates in co-op? Aimed attacks don't today; spreading fire and gas need checking | Yes, with a warning first, because it makes them matter. Never by surprise | 21 |
| 5 | Is the story's word count capped? | Yes, at today's total | 22 |
| 6 | Export file only, or also a copy on the Game Night server? | File first. The server copy brings duties about privacy and safekeeping | 23C |
| 7 | Should there be aids that make the game gentler? Do they count for Ascension? | Yes to aids. No to Ascension, yes to everything else | 24C |
| 8 | Is translation wanted at all? | Not now. If ever, decide before phase 22 rewords text | 22 |
| 9 | Which two competitive modes should be featured? | Decide after counting; probably the Crucible and the race | 25E |
| 10 | Should oil matter from the start, or stay generous for the first ten floors? | Generous to floor 2, then a steady reserve of one to three flasks | 20D |
| 11 | Is a 2D fallback worth its size? | Only if 27A finds phones that can't manage | 27D |

---

## 8. Considered and left out

| Idea | Why not |
|---|---|
| New regions, classes, guardians or items | The first plan rules them out, and section 2 strengthens the case: what exists is underused |
| Real-time or timed pressure | The game waits for you, and phase 23 depends on that promise |
| Pets or permanent companions | A new system on top of allies, bots and rival expeditions |
| Base building between runs | Pulls attention from the descent and invites permanent power |
| Daily login rewards or streaks inside the game | The ranked mode was built without them on purpose: missing a day costs nothing |
| Paid or random cosmetics | Not what this project is |
| A level editor | Large, and the generator already makes endless floors. Seeds are easier to share |
| AI-written story text | The lore depends on a few exact rules that a test checks, and the word count is capped |
| Automatic combat | Removes the part worth playing |

---

## 9. Sources, method and limits

**The turn measurement.** A script outside the repository wrapped every player command on the real engine and booked its turns by what was true when it began. In order: a foe aware of the hero in view is
*fighting*; a rest command is *resting*; any other foe in view before or after is *foe in view*; a step that revealed at least one tile is *new ground*; any other step is *nothing new*. A foe that is
suspicious, investigating or searching counted as aware. Seeds were `P19-a-*`, `P19-b-*` and `P19-c-*`, on Normal, at full length.

**The Explore measurement.** On floors 1 to 24, guardian floors left out, foes were cleared and health and oil refilled before each step. A press is one call to `findAutoExploreTarget` followed by its whole route.
Of 602 floors, 69 were left out because the level-1 test hero died to a trap, keg or statue guardian. The order comparison and the keg count used a hero who couldn't die, and the keg count kept the
game's danger warnings on. Real floors have foes, which interrupt walks and add presses. The interface's own limits on walking were read, not run, so the keg bug should be seen once in the real app before it is fixed.

**The darkness measurement (2.5).** One bot personality ("strategist") on seeds `P20-0` onwards, Normal, up to 14,000 turns a run. Its oil use was blocked until the torch had been out for the stated time, and its health was refilled
after every action. That removes most resting, so real runs hold more turns and perhaps more darkness. Seven runs a habit can tell "never" from "often", not 1 in 7 from 2 in 7. Two late-refilling runs ended early when the bot
walked in circles; one of them never reached floor 6 and isn't counted. The table of turns assumes full sanity, no notice, no relevant gear, and darkness that is never broken.

**The room measurement (2.5).** Seeds `P21-*`, full length, with the strategist, aggressive, explorer and balanced bots. A fight is a run of actions with an aware foe in view, ending after more than five turns without one. It
counts what was on the board, not whether the hero held the right wand, so the figures for water, gas and oil are upper limits. Keg strength compares the blast with a foe's full health, turn by turn, before armour.

**The oil measurement (2.6).** Seeds `P20D-*`: 23 runs by the balanced (Normal and Hard), strategist and explorer bots, then 16 by the balanced, practised, strategist and aggressive bots with rest counted separately.
Special side floors are left out. Only heroes still alive are counted at each depth, so the deep rows describe the better runs. Region 5 rests on few floors. Hard had six runs, too few to compare with Normal, and three or four runs a class
in the first batch are too few to compare classes. Bots rest until nearly healed, which people may not do, so people may burn less.

**What limits the turn measurement:**

- **Fifteen runs is few.** They give 93,693 turns, but the runs differ a lot from one another. Trust the order of magnitude and the pattern by region, not the decimals.
- **The sample is uneven.** Six runs were the speedrunner's and most others were Vanguards. Batches ran for a fixed time on a busy machine, which favours seeds that finish quickly.
- **Bots aren't people.** They rest to a set level, explore in their own order, look after their light and never get lost. Real players probably rest less, backtrack more and meet The Hollow more often.
- **Turns aren't seconds.** 19A exists to close that gap.
- The kill sources come from the engine's own damage labels. "Burning" doesn't say who lit the fire.

**Checked in the code for this plan:** Explore and rest behaviour, regeneration, The Hollow's conditions, torch and awareness rules, terrain reactions, kick outcomes, daily and weekly seeds, saving, settings, text sizes
and touch heights in the stylesheet, run summary, competitive modes, and Game Night's side of rooms (`games/shattered.py`).

**Not done:** the game wasn't played by hand, nothing was tested on a phone, and no player was observed. The findings in 2.3 were read from code, not reproduced, apart from the keg bug. Items marked "check first" may partly exist
already; earlier plans listed work that had been done.

**Read:** `next-phases-plan.md`, `simulation-qa-findings.md`, `darkness.md`, `living-dungeon.md`, `discovery.md`, `endings-and-progression.md`, `player-experience-phase8.md`, `multiplayer-phase5-audit.md`,
`inbox-review-2026-12-22.md` and the changelog.

## 10. Revision log

| Date | Change |
|---|---|
| 2026-12-23 | First version |
| 2026-12-23 | 19A partly answered (2.4): 38 presses a floor, and the present exploring order is the best of four. So 19B comes first and 19C is optional. Found that Explore kicks powder kegs. Claims rechecked against 1.1.0 |
| 2026-12-23 | The Hollow and the room measured (2.5). 20C now aims for a middle rather than more meetings, with a limit per run. 21 puts lining up kicks and setting off kegs from range first, and drops the claim that blasts fade with depth. Corrected: the personality bots never kick |
| 2026-12-24 | Oil measured (2.6): plentiful for ten floors, then short, because resting burns it. 20D now waits for the rest rule and moves oil instead of only showing it. 23A rewritten: a return skips the title screen, and saves carry no time. Added the slow-storage risk to 23D |

**Worth deepening next:** reproduce the slow-storage case in a browser (23D), and find out why heroes with gold run out of oil (20D).
