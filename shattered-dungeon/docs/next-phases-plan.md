# Torchworn after 1.0: phases 9 to 18

A plan for making Torchworn better to play, rather than bigger. Written 2026-12-23 against `torchworn-content` at `5d79356`.
**Status: proposal.** Nothing here is approved or started, and 1.0 stays feature-frozen until it ships.

- What is left for 1.0 is in `remaining-work.md`. This plan starts where that one ends.
- Phase numbers carry on from phase 8 (`player-experience-phase8.md`).
- **Order of work and releases:** see `roadmap.md`, which replaces section 7 here where they differ.
- Contains spoilers.

## Contents

1. [The short version](#1-the-short-version)
2. [What the evidence says](#2-what-the-evidence-says)
3. [What "more enjoyable" means here](#3-what-more-enjoyable-means-here)
4. [Rules for every phase](#4-rules-for-every-phase)
5. [The phases](#5-the-phases)
6. [Engineering track](#6-engineering-track)
7. [Order, dependencies and what to cut](#7-order-dependencies-and-what-to-cut)
8. [Decisions for the owner](#8-decisions-for-the-owner)
9. [Open player reports, and where each one goes](#9-open-player-reports-and-where-each-one-goes)
10. [Not planned](#10-not-planned)
11. [Sources and limits](#11-sources-and-limits)
12. [Revision log](#12-revision-log)

---

## 1. The short version

Torchworn has more systems than it has evidence about how they feel. It holds 45 creature kinds, about 149 item templates, 20 relics,
54 gear properties, 13 set-piece encounters, 26 regional rooms, 10 strange rooms, eight merchants, five staged guardians, six endings,
sanity, an ecology and co-op. Six of those pieces of work were merged together on one day. No observed player session is on record.

So the plan is mostly about **shape**: when the game is tense, whether choices matter, and whether a person on a phone can see and
understand what is happening. Three problems matter most:

1. **The tension is upside down.** Guardians, the climax of each region, killed the test bot in none of about 480 fights. Ordinary floors
   from 16 on do nearly all the killing, after 15 floors where little is at stake.
2. **Many choices don't change the outcome.** A bot that hoards its gold wins as often as one that shops well, and a long run fills in every talent path.
3. **Recent reports from play are about seeing and touching, not content.** The newest five ask for zoom, light, clearer attacks, grass that
   doesn't hide things, and a door prompt that behaves.

| Phase | Name | What the player notices | Size |
|---|---|---|---|
| 9 | Ship 1.0 and listen | Nothing new; we learn what they feel | S |
| 10 | See it, touch it | The phone view is clear and taps do what was meant | M |
| 11 | The first hour | A new player understands, and wants a second run | M |
| 12 | The tension curve | Danger builds, instead of arriving all at once on floor 16 | L |
| 13 | Guardians worth fearing | Bosses are the fights people talk about | L |
| 14 | Choices that cost something | Fewer items, and harder decisions about them | L |
| 15 | Six different heroes | Each class plays its own game to the end | L |
| 16 | Better together | Co-op has less waiting and more teamwork | XL |
| 17 | The hundredth floor | Runs stay surprising, using what is already built | M |
| 18 | Weight and voice | Attacks, deaths and music carry the mood | M |

Sizes compare scope only (S = a few files and one test pass; XL = changes a core assumption in both engines). They are not time estimates.

**If only three get done: 9, 10 and 12.** Together they answer actual reports, fix the largest measured problem, and give the later phases
something to be judged against.

---

## 2. What the evidence says

Each finding names its source and how far to trust it. **Bot numbers are not player numbers:** the careful bot never gets bored, confused
or frightened, and never misses a tap.

### 2.1 Danger arrives late and all at once

**Partly fixed since.** Ordinary foes on floors 4–15 became tougher on 12-23 (`7384fb3`, now live). On the same 60 seeds, damage on floor 7 went from 9 to 33 and on
floor 12 from 46 to 93, and the careful bot's win rate from 34% to 24% (29 of 120). So the step up to floor 16 is now nearer two times than four, and there is some
headroom again. The figures below are from before that change. See `simulation-qa-findings.md`.

From the balance check of the merged build (`5d79356`, 2026-12-23, careful bot, Normal):

- In 120 runs, only 11 deaths came before floor 16.
- Damage taken jumps about fourfold between floors 11–14 and floor 16.
- The build wins 34% (82 of 240) after two bot and co-op fixes, with a target of 15–35%. **There is almost no headroom**: anything that
  helps the hero must be paid for somewhere else.

From older builds, so the direction is useful but the values are not:

- 60 careful runs had no deaths on floors 1–5 (`early-game-pacing-2026-12-20.md`). Health sat at 95–100% at the end of most early floors.
- The bot drank fewer than half a healing draught a floor before floor 11 (`expedition-report-2026-12-20.md`).

**Why it happens.** Two causes stand out:

- *Resting is almost free.* `balance-report.md`: "Health or damage alone hardly moved the rate: the hero rests to full between fights." A
  fight that doesn't kill you costs some oil, so all the danger must fit inside a single fight, which makes it a spike.
- *Region 4's creatures are a different class of threat.* This has now been tested (12A). Give floors 16–19 the region 3 creatures and the jump disappears; give
  floors 11–14 the region 4 creatures and it arrives there instead. The 1.2x to 1.4x damage step in `lateFoes.ts` plays a smaller part.
- *There is a second jump.* The median cost of a floor rises again at floor 21, by about two and a half times, mostly from scorpions.

### 2.2 The climaxes are the safest floors

- No deaths on guardian floors in about 480 fights; median damage of 0–20 on floors 5–20.
- The bot kites them with wands. In the boss laboratory, with weaker gear, it wins 79–89%, which hid the problem.
- The design itself is sound: five guardians, each asking a different question (`boss-encounters.md`), with fair warnings and capped blows. What
  is missing is a reason to answer the question instead of standing far away and shooting.

A person will find these fights harder than the bot does. How much harder is the first thing phase 9 should find out.

### 2.3 Gold and loot don't force decisions

From round 2 in `economy-overhaul.md`:

- The `conserve` strategy spends 180 gold a run and wins 2 of 12, the same as strategies that spend thousands.
- Ordinary goods are always affordable. Only showpieces and tempering make the bot choose.
- The pack is full on 30–38% of steps on floors 6–15. Supplies fill it, not gear, so thinning gear further won't help.

### 2.4 Classes part ways early, then converge

- Keystones come at levels 6 and 12 and are **the same four for all six classes** (`talentPaths.ts`). In the last full report, heroes reached level 27 by
  floor 25, so the second half of a run holds no new keystone.
- **Talent paths don't make anyone choose.** A class has 17 ranks to take, counted from the code: three full paths (15) and two keystones. A level-27 hero has earned
  about 26 points, one a level. So a long run ends with every path complete, plus some of the 15 general ranks, and two heroes of a class differ only in the *order* they
  took them, their keystones and their subclass.
- Results are uneven: the Duelist won 22 of 40 where the average is about a third.
- **Part of that is measurement error.** The careful bot uses weapon arts for the Duelist only. Classes can't be compared fairly until it plays
  each one with its own tools.

### 2.5 What players actually wrote

Five of the seven newest reports (#2785–#2789) came from one phone-sized screen (571×1077) in one room, within half an hour of play. All are about seeing or
touching. That is one sitting, not a survey, but it is the most direct evidence there is, and it asks for no new content.

### 2.6 What nobody knows yet

- How long a run takes in minutes. Bots report 370–700 turns a floor, but turns aren't minutes.
- Where new players stop, and whether they return.
- Whether sanity, The Hollow, signs, echoes and strange rooms are noticed, understood or enjoyed.
- Whether anyone but the owner has finished a full run.
- How it runs on a range of real phones. Device benchmarks are still waiting (`remaining-work.md`, 6C).

---

## 3. What "more enjoyable" means here

"More fun" can't be tested, so each phase aims at one or more of these.

| Aim | What it looks like in play | How we would know |
|---|---|---|
| **Clarity** | "I see what's about to happen and what I can do" | Asked after a death, players name the real cause at least 8 times in 10 |
| **Tension** | Danger rises, breaks, and rises higher | Damage by floor climbs in steps no larger than 1.5x; players name a tense moment before floor 10 |
| **Agency** | Two sensible options, and neither is obviously right | Different strategies win at different rates; players can describe a choice they agonised over |
| **Identity** | "My Nightblade run was nothing like my Vanguard run" | Classes differ in what they do each turn, not only in win rate |
| **Discovery** | Something new, even on the tenth run | The novelty measure in phase 17 |
| **Flow** | No fighting the interface, no waiting | Fewer mis-taps; less time blocked in co-op |
| **Return** | "One more" | Second run started within a session; runs per player over a week |

The five questions to ask any player, always in this order, before explaining anything:

1. What killed you, or what nearly did?
2. What was the hardest choice you made?
3. Was there a time you didn't know what to do, or what the game wanted?
4. What will you do differently next time?
5. Do you want to go again now?

---

## 4. Rules for every phase

### 4.1 Working rules

- **1.0 first.** No code from this plan goes on the release branch.
- Each phase gets its own branch off the released `main`, and the next one starts after it merges. Stacking six briefs made one large merge and left more than a
  dozen worktrees; don't repeat it.
- Merges, pushes, restarts and tags each need the owner's explicit OK. The owner deploys to production.
- Reports are handed over for acceptance, never marked done by an agent.
- A phase is finished when a person has played it, not when its tests pass.
- **One new system means one removed or merged.** This plan adds none, and phase 14 should remove some.

### 4.2 Design decisions that stand

These were made on purpose. Changing one is an owner decision, not a tuning step.

- Hunger is the only thing that drains health over time. Darkness and sanity never do.
- No permanent stat bonuses between runs, and dead heroes' gear isn't handed on. Origins and omens are trades.
- The Hollow and the ecology pay nothing.
- The rules use logical light only. Graphics settings can't hide or reveal anything.
- Marked tiles are exactly the tiles hit, and every marked attack can be escaped.
- The depth isn't revealed to first-time players.
- The engine never reads storage, so runs replay from their config.
- Competitive matches keep their own rules.

### 4.3 Checks for every balance change

1. Write down the expected effect, and what would prove it wrong, before running anything.
2. Use fresh seeds to confirm, never the ones used to tune.
3. Use at least 120 runs a side for win rates, and treat a gap under 12 points as noise.
4. Look at the curve by floor, not only the win rate. The win rate alone passed while the boss fights were empty.
5. Then play three floors by hand at the point that changed.

---

## 5. The phases

### Phase 9: Ship 1.0 and listen

**Aim:** return, clarity. **Size:** S. **Depends on:** nothing.

**Why first.** Every later phase rests on guesses about how the game feels. A handful of watched sessions will confirm or overturn more of this plan than
another thousand bot runs.

#### 9A. Finish the release

Follow "Next steps" in `remaining-work.md`: full suite, browser scripts, reconnect soak, art approval, version, and the owner's merge, push and tag. Two
additions since it was written:

- [ ] Commit the co-op stalemate fix and the bot's lava fix, both uncommitted in the working tree with a test
- [ ] Decide whether the merged briefs ship in 1.0. The release notes and the freeze were written before they were merged, so the changelog, the balance numbers
      and the save fixtures need to cover them too

#### 9B. Watch people play

The protocol is written (`player-experience-phase8.md`) and has never been used.

- [ ] Five first-time players on their own phones, 30 minutes each, no help given
- [ ] Two people who know roguelikes, one full run each if they are willing
- [ ] One co-op pair
- [ ] The owner plays one full solo run and writes down every sigh
- [ ] Ask the five questions from section 3. Write what was seen separately from what it might mean

Five people won't produce percentages. They will show where the same thing goes wrong twice.

#### 9C. Let the game remember more, on the device only

Local counters exist, are off by default, never leave the device, and record five events: floor changes, deaths, pickups, a full pack and level-ups. Extend them under
the same privacy terms.

- [ ] Real minutes per floor and per run, ignoring time with the page hidden
- [ ] Healing used, and health when it was used
- [ ] Guardian fights: turns, health lost, result
- [ ] Taps that did nothing, and taps undone or contradicted within two turns
- [ ] Prompts closed without choosing
- [ ] A "Copy my play notes" button, so a willing player can paste them into a report. No automatic upload

All six are built on the branch `torchworn-phase9` (not merged). The notes hold totals only, never a list of what was done and when. They are off by default, solo only, and deleted after 30 days.

**What is still missing, set against the questions this plan asks** (read from `playNotes.ts`, 2026-12-23):

| Question | Can the notes answer it? | Smallest addition |
|---|---|---|
| Which hero and path do people play, and how far do they get? (15) | **No.** A finished run holds its time, floor and result only | Hero, path and difficulty on each finished run |
| What kills people? The bot says the Ember Stinger. (12A) | **No.** Deaths are only counted | The name of the killer on each finished run |
| Is running out of torchlight a real problem? | No | Minutes played with the torch out |
| Do people use relics, wands and weapon arts, or forget them? (14A) | No | One total for each kind of tool |
| Do people start another run? (17) | Partly. Finished runs are listed, abandoned ones are not | A count of runs started |
| Where is the time spent? (12C) | Yes | |
| Are guardians too easy for people too? (13) | Yes: turns, health lost and results | |
| Do taps misfire? (10B) | Yes | |

- [ ] Add hero, path, difficulty and killer to each finished run. These come first: without them, a pasted note can't be compared with a bot run of the same hero (S)
- [ ] Add runs started, tool totals and minutes in the dark (S)
- [ ] Update the wording beside the setting at the same time, since it promises exactly what is kept. Someone who already agreed should be asked again, as was done when the five old counters were replaced
- [ ] Leave out anything that could identify a person or retrace a run: no seeds, names, dates of play or order of events

#### 9D. One measuring page

- [ ] A script that prints, for one build: win rate, damage and deaths by floor, guardian results, full-pack share, spending, and results per class
- [ ] Keep the 1.0 output as the baseline for this plan
- [ ] Refresh the expedition report: the published one predates the economy, encounter, builds and ecology work

**Exit:** 1.0 tagged; at least five sessions written up; baseline saved; this plan revised in light of both.
**Risk:** sessions keep slipping because code is easier to start. Treat 9B as blocking phases 12 to 15.

---

### Phase 10: See it, touch it

**Aim:** clarity, flow. **Size:** M. **Depends on:** 1.0 released. Can run while sessions are being arranged.

**Why.** It is what recent reports ask for, it helps every player on every floor, and it carries little balance risk.

#### 10A. The view

| Report | Now | Proposal | Watch out for |
|---|---|---|---|
| #2785 zoom out further | `zoomBy` and `setZoom` in `scene.ts` both cap the view at 24 | Raise the cap to about 34 and add a one-tap "whole room" view. Past 24, simplify small props | Draw calls on Low; marks must stay readable when small |
| #2786 wall torches too dim | A sconce lights 5 tiles in the rules | Raise the *drawn* brightness and warmth first and leave the rules alone | More rules light weakens sanity, stealth and the oil clock. That would be a balance change and belongs in phase 12 |
| #2788 grass hides things | No fading was found in the grass code | Thin or fade grass around the hero, foes, items and marks, and near the camera line | Hidden foes must stay hidden: fade the grass, never reveal what the rules conceal |
| #2787 enemy attack animations | Eight shared attack motions | Readability here, in 10C. The full pass is in phase 18 | |

- [ ] Before and after pictures for each: same seed and camera, phone and desktop, Low and High

#### 10B. The touch

- [x] **#2789, the cursed door prompt** (1.0.1). Reproduced on a phone-sized screen: the tap opened the prompt on `pointerup`, then the same tap's `click`
      landed inside the new window and closed it. Fixed for every window in `ghostClick.ts`
- [ ] One rule for all prompts: tapping outside closes it and costs nothing; tapping the same object again never accepts; accepting always takes a labelled
      button. The audit below shows where today's windows differ
- [ ] Mis-tap protection: when a foe comes into view during a walk, ignore taps for a short moment so the next tap isn't spent by accident
- [ ] A long press on any tile says what is there and what a tap would do
- [ ] Reach: the actions used most sit within a thumb's reach at 360×640 and 390×844, held in either hand
- [ ] The action row scrolls on phones, and "Talk" can start out of sight. Put the action for what stands beside you first

##### Window audit (2026-12-23)

From reading every use of `spd-modal-backdrop` in `src/ui`. The cursed door and problem 2 have been reproduced in a browser; the rest hasn't.

| Group | Windows | Outside tap | Notes |
|---|---|---|---|
| Browsing | Inventory, swap, merchant, alchemy, shrine, sealed vault, quest, hero, journal, inscription, settings, shortcuts, rules, look around, report, replay, Hearth, co-op lobby, trade, pause | Closes, free | The rule already holds |
| Level up | Talent or keystone choice | Closes, choice kept for later | A good model for the next group |
| Confirming | Chasm jump, abandon run | Chasm closes; abandon doesn't | Abandon should close too, and mean "keep playing" |
| **Must choose now** | Relic, edge, preparation, Boss Rush reward, the Crown | Nothing happens | See 1 and 2 below |
| Results | Run summary, match results | Nothing happens | Fine: they are screens, not prompts |

Problems, worst first:

1. **A permanent choice can be made by accident.** The relic window opens as a guardian dies, when a player is likely to be tapping quickly. Each relic is one large
   button, and one tap takes it for the whole run. With full slots it also gives up the first relic held, unless another is chosen first. The
   guard added for #2789 stops the *same* tap from choosing; it can't stop the *next* one.
2. **The game keeps running behind those windows on a keyboard.** The key handler in `App.tsx` stops for `modal`, the abandon prompt, the boon offer and the
   Crown. The relic, edge, preparation, Boss Rush and chasm windows are drawn from other state, so movement keys still reach the hero. `windowOpen`,
   which moves focus into a window and keeps Tab there, leaves them out as well. For the same reason, Escape on the chasm prompt would open the pause menu instead of closing the prompt.
3. **The risky button has the focus.** The sealed vault puts it on "Break the Seal" and preparation on its first option, so Enter or Space accepts. The abandon
   prompt does it properly: focus starts on "Keep playing".
4. **"Do it again to confirm" is easy to do by accident.** Stepping on a known trap or lava, and drinking an unknown potion beside a foe, warn only in the log. A second
   tap on the same tile or item then goes ahead. This is the one place where tapping the same thing again accepts.

Fixes, in order:

- [x] One test that covers every window, used by the key handler and the focus trap: `windowInWay` in `focusNav.ts` (1.0.1)
- [ ] Choices that last the run ignore input for the first 400 ms, then take two steps: tap to select, then a labelled "Take this relic" button. This also gives room to
      compare it with what is held (S)
- [ ] "Decide later" on relic and edge windows, with a badge like the one for unspent talents. A relic offer must survive a save and a floor change (M)
- [ ] Focus starts on the safe button, or on the window's title when there isn't one (S)
- [ ] The confirm warning appears on the tile or item itself, lapses after about three seconds, and ignores a second tap within 300 ms (S)

**Checked in a browser, 2026-12-23:** with the relic window open, and again with the preparation window, two arrow keys moved the hero two tiles and spent two turns. The same keys
also moved the focus inside the window. So problem 2 was a real bug. **Fixed for 1.0.1** by asking the page whether any window is open; relic,
edge, preparation and Boss Rush were rechecked in the real app, the chasm warning wasn't.

**Done when:** in a scripted run, 20 fast taps through a guardian's death choose no relic, and no key moves the hero behind any window.

#### 10C. The read

The question for any screenshot of a fight: *can someone who wasn't playing say who is about to act, where it will land, and what the hero could do?*

- [ ] A priority list for combat visuals: marks, then foes, then the hero, then items, then the world. When two compete, the lower one dims
- [ ] Each foe's wind-up reads from its silhouette at default zoom, not only from the mark or label
- [ ] Preview the area of a thrown item before committing, including where walls cut it off (#2598; no sign of it was found in the inbox review)
- [ ] A last-turn recap on the log button: what hit you, for how much, and why
- [ ] Repeat all checks with reduced motion, the colour-vision modes and Low graphics

**Exit:** the five reports accepted by the owner; five people read eight fight pictures and get at least 80% of the answers right; Low costs no more draw calls at the
default zoom than 1.0 did.
**Out of scope:** new art, new controls, moving the whole HUD.
**Risk:** "clearer" turns into "brighter" and the mood goes. The darkness is the game's identity: clear up what matters and leave the rest black.

##### Bug: forge stations are invisible, and one of them uses up potions (found 2026-12-23)

Some solo floors hold a single-use forge station: an anvil (+1 to the weapon), a brazier (a new enchantment) or a distillation bench. **Nothing draws them.** A brazier gives off light; the other two
show nothing at all. They appeared on 7 of 60 floors checked. The only way to find one is to tap its tile and read the description, or to walk into it.

Walking into one uses it at once, with no question. Tried on real floors:

| Station | What one ordinary step did |
|---|---|
| Distillation bench | **Two Potions of Healing became one Potion of Shielding** |
| Brazier | **A Vampiric weapon became Chilling** |
| Anvil | The weapon gained a level |

So a player can lose healing or a good enchantment without knowing why. The combat log is the only clue.

- [x] (1.1.1) Ask before a bench or brazier is used, and say what it will take (S). **Do this first: it stops the loss even while the stations can't be seen**
- [x] (1.1.1, with campfires, traders and weak walls) Draw all three. The Ogre Smith's model already contains an anvil to start from (M)
- [x] (1.1.1) Make auto-walk go around them (S)
- [x] (1.1.1: they work) In co-op, either make them work or stop placing them (S)
- [x] (1.1.1, `bumpables_are_drawn.test.ts`) Add a check that every floor feature a hero can bump into has something drawn for it. This one was missed because each part worked by itself (S)

---

### Phase 11: The first hour

**Aim:** clarity, return. **Size:** M. **Depends on:** 9B.

**Why.** The title screen gives a newcomer one button and one sentence, which is right. After that they meet hunger, oil, sanity, noise, searching foes, sconces,
elements, unidentified items, eight merchants, talents and gear properties. There are 15 one-time tips. Nobody has checked whether the order works.

#### 11A. Reveal in a planned order

Plan what a *first* run teaches. Later runs skip all of this.

| Floor | Teaches | Held back until later |
|---|---|---|
| 1 | Move, bump, wait, the torch, one safe fight | Sanity effects, gear properties, curses |
| 2 | Marks: a foe that winds up slowly in an open room, so stepping aside is the obvious answer | Specialist merchants |
| 3 | Darkness as a choice: something worth having, just outside the light | Strange rooms |
| 4 | Preparing: a plain merchant and a camp before the guardian | |
| 5 | The guardian: everything so far, once | |

- [ ] Build this from the existing floor generator, set pieces and tips. No separate tutorial level
- [ ] Prefer a room that teaches over a card that explains. Any tip a room makes unnecessary is removed
- [ ] Nothing in the interface appears before its system matters: no sanity meter until sanity first moves, no property list until the first item has one
- [ ] The first-run layout must be a stated config option, so that seeds still replay

#### 11B. Death as the best teacher

The summary already has the cause, a damage breakdown and highlights.

- [ ] Lead with one sentence of cause: "The Gaol Bulwark's slam hit you from the marked tile"
- [ ] Then at most one suggestion drawn from the run, such as two healing draughts left unused. If nothing certain can be said, say nothing
- [ ] Show the last five turns (#2590; a search of the code found nothing like it)
- [ ] "Go again" is the largest button and starts within two taps

#### 11C. A reason for run two

- [ ] After the first death, name *one* thing now open: an origin, an omen or an unanswered journal question. Not a list
- [ ] Suggest a different class, with one line on how it plays
- [ ] Offer the five-floor expedition to anyone who died before floor 5. It exists, and a complete short run beats a fifth of a long one

**Measures:** new players reach floor 3 without asking for help; four out of five can say what the torch, a mark and the pack limit do; more than half start a second run
unprompted.
**Exit:** five *new* people watched, with better results than in phase 9.
**Risk:** boring experienced players. Everything here switches off after the first run, or by choosing "I know the genre".

---

### Phase 12: The tension curve

**Aim:** tension. **Size:** L. **Depends on:** 9 (baseline). Do it before 13, 14 and 15, because all three are tuned against it.

**Why.** This is the largest problem that has been measured. It is also the easiest to make worse, so it is broken into small steps.

#### 12A. Find what the floor-16 jump is made of

**Done, 2026-12-23.** The careful bot played full Normal runs from one list of seeds, with every hit recorded by source. Three variants changed one thing each.
Damage is per floor; a "health bar" is the hero's maximum health at that depth.

| Floors | Runs | Median damage a floor | In health bars | Mostly from |
|---|---|---|---|---|
| 11–14 | 24 | 52 | about half | Bats, shamans, brutes |
| 16–19 | 23 | 205 | about 1.5 | Dwarf warlocks, monks, golems |
| 21–24 | 20 | 514 | about 3 | Scorpions, the evil eye's charged blast |

| One change, same seeds | Pairs | Median damage: normal → changed | Lower in |
|---|---|---|---|
| Region 3 creatures on floors 16–19 | 23 | 205 → **60** | 22 of 23 |
| Region 4 creatures on floors 11–14 | 9 | 60 → **277** | 0 of 9 |
| Damage step held at 1.2x from floor 16 on | 14 | 205 → 137 | 11 of 14, but the mean hardly moved (277 → 269) |

What it says:

- **The roster is the jump.** The region 3 swap kept the 1.4x step and floor 16's group sizes, and still brought damage back to floor-14 levels.
- **Group size isn't.** Floors 14 and 16 to 19 hold similar numbers of foes: 20 against 15 to 21.
- **Heroes are hit more often *and* harder.** Between floors 14 and 16, hits a floor go from 13 to 43 and damage a hit from 4 to 8. Warlocks hit from range. Monks
  strike every 0.65 turns, with better accuracy than anything in region 3.
- **Everything arrives together.** Ghouls, warlocks and monks all have full weight on floor 16; only golems and chaplains wait for floor 17. The Gaol holds five of its creatures back.
- **Floor 21 needs the same treatment.** Scorpions alone deal a third to a half of all damage in region 5.

Limits: these are bot runs, and the samples are small, the 9-pair test above all. Each batch ran for a fixed time, which slightly favours seeds that finish quickly. The
baseline won 12 of 24, too few to say anything about the win rate. Distance from the last rest wasn't measured. The probe was a throwaway script and isn't in the repository.

**Which of these creatures can a player answer?** The codex gives each one a counter. Checked against the code, with damage shares from the 12A runs:

| Creature | Share of damage | Warning | The game's advice | Does it work? |
|---|---|---|---|---|
| Hex Scribe (warlock) | 35% on 16–19 | None; its bolt lands the turn it is cast | "Close in: it is frail up close" | **Poorly.** It steps back as you arrive, at your speed |
| Brass Acolyte (monk) | 19%, plus 6% from its palm strike | None | "Keep open floor behind you" | Partly. That avoids the crush, not the flurry |
| Clockwork Sentinel (golem) | 18%, plus 3% from its slam | Marked ring | "Step out of the ring" | Yes |
| Gilded Ghoul | 8% | Marked line | "Step off the marked line" | Yes |
| Ember Stinger (scorpio) | **48% on 21–24** | None | "Corner it" | **Poorly.** It retreats from two tiles away, and its sting halves your speed for 4 turns |
| Oculus of Ruin (evil eye) | 12%, plus 18% from its beam | Two turns for the beam, none for the ordinary shot | "Break line of sight" | Yes for the beam, if cover is within two steps |
| Cinder Herald | 6% | Marked square | "Step out of the square" | Yes |
| Veil Siren (succubus) | 6% | None | "Break line of sight" | Partly |

*The pattern: creatures that mark their attack do little damage, and creatures that don't do most of it.* The two worst are both unmarked shooters.

**Chasing a shooter, measured.** One hero walked straight at one foe that started 5 tiles away, in the open 31×23 test room, 30 times each:

| Foe | Turns to reach it, long room behind it | Hits taken on the way | Turns to reach it, wall closer behind it | Hits taken |
|---|---|---|---|---|
| Ember Stinger | 12 | 9.7 | 7 | 4.8 |
| Hex Scribe | 12 | 5.8 | 7 | 3.9 |
| Oculus of Ruin | 8 | 1.9 | 6 | 1.9 |
| Clockwork Sentinel (walks to you) | 3 | 1.0 | 4 | 1.0 |

The hero only catches a stinger when it runs out of room. The advice is true, but it costs five to ten hits. The test hero had starting gear, so trust the counts and not
the damage. Wands and thrown items weren't tested.

**Hiding, measured on real floors.** One hero against one shooter 5 tiles away in plain sight, on generated floors 17–19 and 22–24, about 35 starts each:

| Foe | What the hero does | Turns, middle case | Hits taken, middle case | Bad case (1 in 10) | Not managed in 30 turns |
|---|---|---|---|---|---|
| Ember Stinger | Walk up to it | 9 | 7 | 15 hits | 4 of 35 |
| Ember Stinger | Get out of its sight | 3 | **0** | 8 hits | 1 of 35 |
| Hex Scribe | Walk up to it | 10 | 6 | 15 hits | 5 of 36 |
| Hex Scribe | Get out of its sight | 3 | **2** | 5 hits | 1 of 36 |

- **The right answer exists, and the game teaches the wrong one.** "Corner it" and "close in" cost three times or more what stepping out of sight does.
- Cover is near but not next door. Over 840 positions, safety was 3 steps away in the middle case and 7 or 8 in the worst tenth. Only about 40% had it within two steps, which
  is what the Oculus's beam allows, so that beam is often unavoidable when it starts in the open.
- **Hiding buys two turns, not an ambush.** In 110 of 112 tries the shooter came round and shot again, after 2 turns for a stinger and 1 for a scribe in the middle case. Every
  stinger fired from 3 tiles away or more; 20 of 58 scribes came within 2. So hiding is good for a drink or a retreat, but it doesn't bring a stinger into reach. No advice alone fixes this creature.

**What the harder middle changed.** Floors 11–15 now use 1.65x health and 1.6x damage, but 16–25 still use 1.4x. The multiplier *falls* at floor 16, so nearly all of what
is left of the jump comes from the roster. That supports the list below. Repeat the baseline before acting on it.

**So tune the roster, not the multiplier:**

- [x] (1.0.3) Change both counters in the codex: keep after it, it gives two steps and then has to stand
- [ ] **Give the Ember Stinger a tell.** It raises its tail and marks your tile, then fires next turn; stepping behind anything spoils the shot. Same damage, half as often (M)
- [x] (1.0.3, live) **Let a chase succeed.** A shooter that has backed off twice is winded for a turn and then stands. On real floors the worst tenth of stinger chases went
  from 17 turns and 15 hits to 9 and 7. It didn't make the game easier: 60 matched runs won 12 before and 10 after, and deaths on floors 16–20 went from 10 to 15. That is within chance, but
  check it in the next 120-run band, since a shooter that stops retreating also shoots more
- [ ] A crippled hero can't be crippled again until it has worn off, as the chain binder's root already works (S)
- [ ] Hex Scribe: the same retreat rule first, then measure. Add a tell only if it still leads its floors (S)
- [ ] Brass Acolyte: a visible stance the turn before its palm strike, so there is a moment to step aside (S)
- [ ] Add a test: every creature that deals over 10% of a region's damage must have a warning or a counter that works in the test room (M)

- [ ] Stagger floor 16: ghouls and one warlock first, monks from 17, golems from 18, using the `localDepth` weights in `dungeon.ts` (S)
- [ ] Bring one region 4 creature forward as a lone, announced visitor on floors 13 and 14. It teaches the creature and raises a flat stretch (S)
- [ ] Stagger floor 21 too: one stinger at a time until floor 22 (S)
- [ ] Only then touch the multipliers. Rerun this probe after each step, with at least 40 paired seeds

#### 12B. Make a fight leave a mark

As long as resting refills everything, only a fight that kills can matter. Options:

| Option | How it works | For | Against |
|---|---|---|---|
| A. **Rest ceiling** *(recommended)* | Resting restores up to 75% of max health. Food, draughts, springs, camps and hearths go above it | Makes healing finds exciting; easy to explain; leaves small fights alone | Must be shown clearly on the health bar |
| B. Slower regeneration in dim light | Resting is quicker while the torch is bright | Uses the oil clock; suggested in the pacing report | Players may just wait longer, which is dull |
| C. Wounds | A heavy hit leaves an injury until treated | Memorable | One more system to learn; the plan says none |
| D. Leave it | Damage per fight goes up instead | No new rule | Deepens the spikes, which is the present problem |

- [ ] Try A in the simulator at 65, 75 and 85%, from floor 3 on, on Normal
- [ ] It must not become a drain. Health never falls because of it, so hunger stays the only drain
- [ ] Once 12A's roster changes are in, settle the win band at 20–30% with the late-foe multipliers, which also restores headroom
- [ ] Check co-op separately: revives, shared rests and healers change the sums

#### 12C. Shape the descent

Aim for a wave in each region instead of a ramp: arrival, build-up, spike, breath, guardian.

| Floor in region | Role | Built from |
|---|---|---|
| 1 | Arrival: new creatures alone or in pairs, one landmark | Existing roster and arrival captions |
| 2 | Build-up: first group whose moves work together | Set-piece encounters |
| 3 | **Spike:** the hardest ordinary floor, with the best optional prize | Elite pair or challenge room |
| 4 | Breath and preparation: camp, merchant, hints about the guardian | Existing camps, signs, scouting |
| 5 | Guardian | Phase 13 |

- [ ] Set the role per floor in one table, so it can be read and tuned in one place
- [ ] Put a first real spike on floor 3. An elite pair is better than raising every foe
- [ ] Keep danger optional where possible: the spike guards a prize and can be walked around
- [ ] Leave some floors quiet on purpose. The dark needs silence to work

**Measures**

| Measure | Now | Target |
|---|---|---|
| Bot deaths before floor 16 | 11 of 120 | 30–40% of all deaths, few of them on floors 1–2 |
| Largest rise in damage between neighbouring ordinary floors | About 4x from floors 11–14 to 16–19, then 2.5x to 21–24 (medians) | 1.5x or less |
| Healing used on floors 3–10 | Under 0.5 a floor (older build) | About 1 a floor |
| Careful bot, Normal | 34% | 20–30% |
| Turns a floor | 370–700 (older builds) | No more than 10% higher |

The last row is a guard: if turns go up, players are waiting instead of deciding.

**Exit:** targets met on 120 fresh seeds; Hard and co-op checked; two people play floors 1–10 and name a tense moment before floor 10.
**Risk:** new players may find floors 3 to 5 harsh. Test with people from phase 11, and consider leaving the rest ceiling out of a first run.

---

### Phase 13: Guardians worth fearing

**Aim:** tension, agency. **Size:** L. **Depends on:** 12.

**Why.** The warnings, stages, wards, arenas and laboratory already exist and are good. The fights fail for one reason: distance is safe.

#### 13A. Close the safe distance

First confirm that people also kite. If they don't, much of this phase is unnecessary.

| Option | Effect | Verdict |
|---|---|---|
| More health | Longer fights, not harder ones | No |
| Resist ranged damage | Punishes the Runecaster and Thornstalker for being themselves | No |
| **Arena pressure** | Each guardian makes far-away ground worse over time, in its own way | **Yes, main tool** |
| **Answers to repetition** | The third identical attack in a row is met with a marked counter, and the guardian says so | **Yes, second tool** |
| Faster closing moves | One marked gap-closer when a hero stays out of reach | Where it suits the guardian |

What pressure means for each, in keeping with the question it already asks:

| Guardian | Its question | Pressure on a hero who stays away |
|---|---|---|
| Mire Sovereign (5) | Where are you standing? | The pool creeps outward until a valve is turned |
| Vex (10) | Who holds the light? | He puts out the sconce nearest a hero who hangs back |
| Colossus (15) | Can you make it miss? | Loose rock falls on the edges, never in the middle |
| Auric (20) | Can you hold the court shut? | Retainers come from behind the hero farthest from the graves |
| Vaelor (25) | Everything at once | The veil thickens with distance, so the eye opens only for someone near |

- [ ] Build one, for Vex, and play it before doing the others
- [ ] Each uses the existing attack framework, so marks, warnings and damage caps still apply
- [ ] Each must leave ranged classes a good way to win. Test the Runecaster and Thornstalker first

#### 13B. The fight as an event

- [ ] A beat before it starts: the name, one line, and a look at the arena. Skippable, and shorter on repeat visits
- [ ] A change you can see and hear at every stage: arena, music, stance
- [ ] A finish that lands: a pause, the light coming back, then the reward
- [ ] Mastery feats (#2602), one per guardian and open to every class, such as beating the Colossus with every pillar standing. Rewards are looks and journal entries, never power
- [ ] After a defeat, offer boss practice for that guardian. The mode exists; the moment it is wanted is right after losing

**Measures:** the careful bot loses 8–15% of guardian fights from floor 10 on, and 3–8% on floor 5; median damage is 35–55% of max health; the `blind` policy, which ignores
marks, does at least 30 points worse; no class is more than 15 points from the average.
**Exit:** targets met with *real run gear*, not laboratory gear; three people fight at least two guardians and can say what each one wanted from them.
**Risk:** this lowers the win rate. Phase 12 should leave headroom for it, and ordinary floors 21 to 24 can give some back.

---

### Phase 14: Choices that cost something

**Aim:** agency. **Size:** L. **Depends on:** 12.

**Why.** Many items plus a full pack makes tidying, not deciding. Saving every coin works as well as spending well, so spending is decoration.

#### 14A. Fewer, clearer things in the pack

- [ ] Count what fills a full pack by kind, on floors 6 to 15 (`scripts/economy.ts` already reports it)
- [ ] For each supply, ask: did anyone use it, and would anyone miss it? Merge near-duplicates, and cut anything the simulator and testers never use
- [ ] Give common supplies one shared pouch with a limit per kind, so that a tenth flask is a decision on the spot and not a slot problem later
- [ ] Drop fewer supplies, each worth more. Aim for a full pack on under 15% of steps
- [ ] Old saves: anything removed is turned into gold or its nearest relative, with a line in the log

#### 14B. Gold that answers a question

- [ ] Each merchant visit should pose one real question, such as *be safer now* or *be stronger later*. Aim for three meaningful offers and cheap basics, not a wall of stock
- [ ] More purchases that change the *next* floors rather than a number: scouting, a marked shortcut, a guardian's weakness, a lit path
- [ ] Decide what hoarding means. **Recommended:** let it be a legitimate, harder way to play, and raise the value of spending well until it clearly wins more
- [ ] Bots in co-op should shop, or co-op balance stays unknown (see phase 16)

#### 14C. Finds worth a pause

- [ ] When a better item turns up, the comparison says what would change about *how you play*, not only the numbers
- [ ] More offers of one from three, fewer automatic pickups
- [ ] A signature item should alter the plan for a run. Review all nine legendaries and the signature properties; rework any that only add damage
- [ ] Item text: one line for what it does, one for when it is good. Hide the arithmetic behind a tap

**Measures:** good spending beats hoarding by at least 12 points over 120 runs each; no single strategy is best for every class; full pack on under 15% of steps; median inventory
actions a floor go down; testers can recall one difficult purchase.
**Exit:** targets met, saves migrate, and the item count is lower than at the start.
**Risk:** players love their hoards. Remove duplicates before removing anything with character.

---

### Phase 15: Six different heroes

**Aim:** identity, agency. **Size:** L. **Depends on:** 12 and 14.

#### 15A. Measure fairly first

Read from the code, 2026-12-23. The bot already plays most class tools, so the job is smaller than this plan first said:

| Hero | Defining tool | Careful bot uses it? | Path it always takes |
|---|---|---|---|
| Vanguard | Aegis Sigil, weapon arts | Sigil works by itself; **arts no** | Bloodrager |
| Runecaster | Staff | Yes; arts no | Spellblade |
| Nightblade | Smokeweave Mantle | Yes; arts no | Cutthroat |
| Thornstalker | Thornwood Bow | Yes, but it never tries to stay at a distance | Deadeye |
| Bladedancer | Weapon arts | **Yes, the only class that does** | Weaponmaster |
| Lampbearer | Ember Psalter | Yes, as a bolt; arts no | Lightspeaker |

- **Weapon arts skew the comparison.** All classes have them, but only the Bladedancer's bot uses them. That is a likely part of its 55% win rate, so don't weaken the class on that figure.
- **Half the paths are never played.** The bot takes the first of each hero's two paths, so Pit Fighter, Hexbinder, Skirmisher, Grovekeeper, Ascetic and Oathkeeper have no balance figures from it at all.

- [ ] Compare classes with weapon arts on for all six, and again with them off for all six. The `strong` policy covers the first (S)
- [ ] Let the bot be told which path to take, and run both (S)
- [ ] Teach the Thornstalker's bot to step back when it has room, as a person with a bow would (S)
- [ ] Run 120 per class. Earlier class results came from 10 to 40 runs, too few to act on
- [ ] Reset the win band for this policy. `balance-report.md` has left this question open since 12-12: with all tools in use, the bot won 53%

##### What each path says, and what it does (read from the code, 2026-12-23)

The choice comes at level 3, can't be undone, takes one tap without a confirmation, and rests on one sentence per path. That sentence is often incomplete.

| Path | What the card says | What the card leaves out |
|---|---|---|
| Pit Fighter | "Consecutive melee hits build Combo for devastating bonus strikes" | A hit adds 1 damage per combo, up to 8. From 3 combo, +2 evasion; from 5, each hit leaves the foe Vulnerable. **Only a miss resets it**, so it carries over between fights and floors. **The screen never shows it** |
| Hexbinder | Zaps weaken; melee on weakened foes siphons health and feeds the torch | It heals 35% of the damage dealt. A foe with two or more ailments takes 25% more. It asks the least sturdy hero to fight up close |
| Skirmisher | Moves 35% faster, +3 evasion | Thrown weapons are 15% more accurate and hit 25% harder, and a kill gives 2 turns of haste. **It is a thrown-weapon path and doesn't say so** |
| Grovekeeper | Tall grass gives Barkskin and more aether | Barkskin is worth 2 + level for 6 turns, but only from *trampling* tall grass, which uses the grass up. It adds nothing to the bow |
| Ascetic | Weapon arts heal 4 and shield 4 | Nothing. But 4 is a fixed number: useful at level 3, barely noticeable at level 20 |
| Oathkeeper | "Holy Smite empowers melee attacks with +4 radiant damage and +2 shielding" | **It is always on, for every melee hit.** Elites, guardians and undead also take 20% more. The card reads as if a skill must be used first |
| Weaponmaster | +2 charges, faster recovery | Arts also hit 15% harder and shield 3 |

- **The HUD uses the wrong names.** Someone who picks Pit Fighter is called "Gladiator" from then on, a Hexbinder becomes "Warlock", a Skirmisher "Freerunner". The screen prints
  the internal id instead of the name on the card (`App.tsx`, the hero title). It affects all twelve paths.
- **The Pit Fighter's whole idea is invisible.** A combo that nobody can see can't shape a decision. Showing it is worth more than any number change.

- [ ] Show the path's real name in the HUD (S)
- [ ] Show the Pit Fighter's combo beside the health bar, with a mark at 3 and at 5 (S)
- [ ] Decide whether combo should fade out of combat. If it stays as it is, say so on the card: "only a miss resets it" (S)
- [ ] Rewrite the cards so each says what the hero will *do* differently, then the numbers (S)
- [ ] Ask for a second tap before the choice is final (S)
- [ ] Let the Ascetic's heal and shield grow with level (S, a balance change: check with matched games)
- [ ] Give the Grovekeeper a reason to choose *where* to use its grass. There is enough everywhere: about 28 tall-grass tiles a floor in all five regions, and none of 80 generated
      floors had fewer than 10. But a tile works once, for 6 turns, on floors that take about 600 turns. So the skill is saving a patch for a fight, and the card should say that (S)

**Do the unplayed paths hold up?** A first look: 34 matched games on the same seeds, careful bot, Normal, build 1.0.2. The batch was cut short, so this is 5 to 7 games a hero.

| Hero | Usual path: won, mean deepest floor | Other path: won, mean deepest floor |
|---|---|---|
| Vanguard (6) | Bloodrager: 1, 21.7 | Pit Fighter: 1, 18.5 |
| Runecaster (5) | Spellblade: 0, 16.2 | Hexbinder: 0, 16.0 |
| Nightblade (5) | Cutthroat: 1, 20.0 | Skirmisher: 2, 22.6 |
| Thornstalker (5) | Deadeye: 3, 22.2 | Grovekeeper: **0, 15.2** |
| Bladedancer (7) | Weaponmaster: 1, 20.6 | Ascetic: 2, 20.0 |
| Lampbearer (6) | Lightspeaker: 0, 15.7 | Oathkeeper: 1, 18.5 |
| **All (34)** | **6 won, 19.4** | **6 won, 18.6** |

- **Overall the two sets are level**, and no game got stuck. The unplayed paths aren't broken as a group.
- **Grovekeeper is the one to check first.** Five games prove nothing alone, but the direction fits the code: it gives up the Deadeye's 35% stronger bow for armour the bot never goes looking for. A
  person who saves grass for a fight may do better.
- Don't rank single paths on this table.

- [ ] Play 40 matched Thornstalker games, Deadeye against Grovekeeper, before changing either (S)

#### 15B. A loop for each hero

Each class should have one sentence describing its best turn. Proposed targets, to be checked against what the class does now:

| Hero | The loop | Strong when | Uneasy when |
|---|---|---|---|
| Vanguard | Stand where it hurts, turn the blow into an opening | Walls and doorways | Open rooms, many archers |
| Runecaster | Set up the ground, then set it off | There is time to prepare | Ambushed |
| Nightblade | Vanish, choose the moment, strike once | Dark, single targets | Light, crowds |
| Thornstalker | Control the distance and the terrain | Long sight lines, grass | Cornered |
| Bladedancer | Spend charges in the right order | Mixed groups | Long fights of attrition |
| Lampbearer | Carry the light and decide who gets it | Darkness, a party | The light is put out |

- [ ] For each, find the turns in a typical fight where the best move is the *same* as for any other class. That is the work list
- [ ] Prefer changing what an existing talent does over adding one

#### 15C. A choice in the second half

Today a hero can finish all three paths (see 2.4). A choice that everyone eventually makes both ways isn't a choice.

| Option | How it works | For | Against |
|---|---|---|---|
| A. **Commit to a path** *(recommended)* | The third tier of one path closes the third tiers of the other two | Small change; paths start to mean something | Slightly weaker late heroes; needs a clear warning |
| B. Fewer points | One point every second level after 12 | Forces choices without new rules | Level-ups feel empty |
| C. More to buy | A fourth tier in every path | More variety | 18 new effects to balance; adds instead of sharpening |

- [ ] Do A, then class-specific keystones at about level 18, two for each class, each changing the loop above
- [ ] Old saves keep whatever they have already taken
- [ ] Consider moving the shared level-12 keystones to the class list as well, if testers call them generic
- [ ] Subclasses already have their own aura, lantern and trail colours. Check in play that anyone can tell them apart

**Measures:** every class within 12 points of the average with the fair policy; two heroes of one class at floor 20 share at most two thirds of their class talents; two builds per class each win; in a blind test, someone can name the class from a written list of
actions in one fight.
**Exit:** measures met; one person plays three classes in a row and describes them differently without prompting.
**Risk:** six classes times two keystones, in solo, co-op and matches, is a lot of testing. Ship two classes at a time, starting with the weakest under the fair policy.

---

### Phase 16: Better together

**Aim:** flow, identity. **Size:** XL. **Depends on:** the engineering track (6A). Can run beside 14 or 15 if they don't touch the engines.

**Why.** Co-op is one of the best reasons to play this inside Game Night, and it has the most structural debt.

**Correction, 2026-12-23.** This plan first said a fight puts every player on the floor into rounds. That is no longer true. A hero is in a fight if they can see a foe the party sees, are
within 9 tiles of one, or are within 6 tiles of a teammate who is. Everyone else moves freely. What is left is smaller than first thought, and one part of it is a bug.

#### 16A. Measure the waiting

Where a player can be stopped, read from the code:

| Cause | How long | Notes |
|---|---|---|
| **Joining a fight after exploring** | One round for every step taken ahead of the fight | **Bug, below** |
| A teammate hasn't confirmed | Up to the turn timer, 25 seconds by default | The button names who you are waiting for |
| Recovering from a slow action | A round or so | Meant to happen |
| Gathering at the stairs | Until every connected player is within 2 tiles or has voted | No time limit |
| A teammate picking a relic | Until they pick | The window names them |
| Downed | Until revived | 16C gives them something to do |

**The bug: running to help gets you frozen.** Free steps outside a fight move that hero's clock on, while the fight's clock waits for its own rounds. On joining, a hero may act only when
their clock is within 0.45 of the earliest. Slow clocks are brought forward, but fast ones are never brought back. Measured on six floors: 5, 10, 20 and 40 steps ahead cost exactly 5, 10, 20 and
40 rounds locked out, every time. Foes can still attack that hero, and the only explanation is "recovering from slower action".

- [x] (1.0.2) On joining a fight, set a hero's clock to no later than one round after the fight's. Not in matches, where the clock is what keeps rivals fair (S)
- [x] A test: explore 20 steps, join, act within two rounds. And one that stepping in and out of a fight doesn't earn extra turns (S)
- [ ] Time each player spends unable to act, by the causes above, in real sessions
- [ ] Watch the co-op pair from phase 9 with this in mind

#### 16B. Fights belong to those in them

- [x] Define who is in an encounter, and let the others keep exploring: already in the game (see above)
- [ ] Two separate fights on one floor still share one round. Decide whether they should (M)
- [ ] Settle the awkward cases on paper first: joining mid-round, a foe chased from one fight into another, a downed player outside the fight, stairs taken during combat, a reconnection
- [ ] Put it behind a room setting until it has survived real use

#### 16C. Things only a party can do

Corrected 2026-12-23 after reading the code: **most of this already exists. What's missing is that players are told, and one part of it doesn't work.**

| What two heroes can do together | In the game? | Does the player find out? |
|---|---|---|
| Stand on both sides of a foe: +20% | Yes | Combat log and help page |
| Hit a foe a friend has stunned, rooted or crippled: +30% | Yes | Combat log and help page |
| Vanguard beside a friend draws the foe and takes a quarter off the blow | Yes | Only a "Guard" column in the party table. Not on the class card or in the help page |
| Trade places, hand over an item, give a turn away | Yes | Buttons appear when they apply |
| Breach a door together; pull twin levers | Yes | Buttons appear when they apply |
| **Combo: a friend's ailment set off by your hit, +15%** | **No. It has never worked in play** | It couldn't be seen anyway |
| Fire on oil, shock in water: +25% | Only with a Blazing or Shocking melee weapon. Wands don't count | Combat log only |

- **The combo is dead code.** It looks for who applied the ailment (`appliedByHeroId`), and nothing in the game ever fills that in. Its test passes because the test writes the field by hand.
  Tried in a real co-op fight: a Bladedancer stunned a foe, a Vanguard hit it, and no combo fired. The `combo_assist` event also has no picture or sound.
- **A downed hero can do nothing at all.** Every command is refused with "Wait for a teammate to revive you". They can still ping the map.

- [x] (1.1.1, once for each ailment laid) Record who applied each ailment, so combos fire, and test it through real commands. It adds 15% on top of the +30% for a stunned foe, so check the balance first (S)
- [x] (1.1.1) Give the combo a short callout and sound, naming both heroes (S)
- [ ] Let wands set off oil and water combos too. That is where most fire and shock comes from (S)
- [ ] Say on the Vanguard's card what standing beside a friend does (S)
- [ ] Add assists to the party table, and carried light: who burned oil is counted already but not shown (S)
- [ ] One small action each round while downed: crawl one tile, or point out a foe so the next hit on it is an opening (M)
- [ ] Bring over what solo has and co-op doesn't: side branches, the salvage anvil, curio boxes, breakable weak walls. Decide on each; leaving one out is fine if the game says so
- [x] (1.1.1) Forge stations are placed on co-op floors (4 of 12 first floors) but co-op has no code to use them. See the station bug in 10C
- [ ] Teach co-op bots to shop

#### 16D. Trust

- [ ] The message after a reconnection already says whether the last action counted (#2693). Check that players see it and believe it
- [ ] Protocol checks that are optional today become required, once all clients send them
- [ ] A soak with real browsers and phones

**Measures:** waiting under 25% of a session for two players and under 35% for four; no lost or doubled actions in the soak; a two-person party finishes a five-floor expedition without asking
what they are waiting for.
**Exit:** three real parties on the new combat; the old mode removed or kept by decision.
**Risk:** the largest change in the plan, to the least-tested part. If 16A shows that waiting mostly comes from timers and animations, fix those and postpone 16B.

---

### Phase 17: The hundredth floor

**Aim:** discovery, return. **Size:** M. **Depends on:** 12 and 14.

**Why.** There is plenty of content. The question is whether a player *meets* it, and whether the game combines it in ways that still surprise.

#### 17A. Measure novelty

**Done, 2026-12-23.** Ten imagined players, 25 runs each, with every floor generated and its contents listed: about 300 kinds of thing across rooms, creatures, scenes,
events, merchants and set pieces. This counts what is *placed*, not what is noticed, so real players meet less than this.

| Kinds never met before | Run 1 | Run 2 | Run 3 | Run 5 | Run 10 | Run 15 | Run 25 |
|---|---|---|---|---|---|---|---|
| Runs that end on floor 10 | 102 | 29 | 19 | 8 | 1.7 | 0.7 | 0.3 |
| Full 25-floor runs | 194 | 39 | 20 | 8 | 1.7 | 0.3 | 0.1 |

| Kind (full runs) | There are | Met after 1 run | After 5 | After 25 |
|---|---|---|---|---|
| Creatures | 42 | 41.7 | 42 | 42 |
| Elite affixes | 13 | 11.5 | 13 | 13 |
| Room kinds | 18 | 17.8 | 18 | 18 |
| Handcrafted rooms | 15 | 5.8 | 13 | 15 |
| Set-piece encounters | 13 | 4.7 | 9.2 | 10 |
| Strange rooms | 10 | 4.5 | 7.9 | 9.8 |
| Story scenes | 77 | 24 | 58 | 76 |

What it says:

- **The game shows nearly everything at once.** One full run places about two thirds of all there is. By run 10 there are fewer than two new kinds, and the target below is three.
- **Creatures are the clearest case.** All but a fraction of one appear in a single full run, so meeting a creature is never an event after the first.
- **Story scenes last longest,** because there are many and each is used sparingly. That is the pattern to copy.
- **Almost nothing is too rare.** The rarest things (treasuries, the eternal flame, a few scenes) still appear in 6–8% of full runs. The three encounters never met are
  Hearth unlocks, which the probe left locked. So raising odds isn't the answer; spreading things out is.
- **Shorter runs hide half the game.** Someone who keeps dying by floor 10 can meet only 4 of the 13 encounters, 6 of 15 handcrafted rooms and 4 of 10 landmarks, however often they play.

So:

- [ ] **Each run draws a cast.** From the seed, leave out about a quarter of each region's creatures, affixes and events. Two runs then differ in *who* is down there, and
      tactics change with it. Keep the region's basic foe and anything a quest needs (M)
- [ ] Don't repeat lately seen handcrafted rooms and encounters: remember the last three runs on the device and give those a lower weight. Leave shared seeds, ranked and weekly runs alone (S)
- [ ] Bring two or three encounters and landmarks up to floors 6–10, where most early runs end (S)
- [ ] Rerun the count. **Target:** at most half of all kinds in run 1, and at least three new ones in run 10
- [ ] Settle this together with 12A: a drawn cast changes which creatures hurt, so both use the same roster tables

#### 17B. Combine what exists

- [ ] Let systems meet on purpose: a feud across a flooded room, a thief who puts out sconces, a merchant sheltering from what is hunting you
- [ ] Two or three *floor stories* per region: a cause, its traces and a result across several rooms, made of existing parts
- [ ] Recurring characters who remember. The rival expeditions and wayside figures exist; let them refer to earlier meetings in the same run

#### 17C. Reasons to come back

- [ ] The weekly expedition exists (one shared seed, a verified board) but is a button in the new-run window. Give it a theme each week, and one line about how others fared
- [ ] Journal questions as goals: show the *nearest* unanswered one before a run
- [ ] Omens and Ascension as a readable ladder. Levels 1 to 4 once measured within a floor of each other, so check that each rung feels different
- [ ] Lengths honestly labelled, using the real minutes from 9C: "about 20 minutes" beats "five floors"

**Measures:** at least three first sights in run 10; no room type seen in more than two runs out of three unless it is meant to be common; people who finish one run start another.
**Exit:** novelty report before and after; two returning players say something surprised them.
**Risk:** the pull to write new rooms, because that is enjoyable work. Limit: no more than five new scenes in the phase, and only to fill gaps that 17A proves.

---

### Phase 18: Weight and voice

**Aim:** tension, identity. **Size:** M. **Depends on:** 10C. Parts can be fitted between other phases.

#### 18A. Attacks with weight (#2787, #2783)

The 45 creatures share eight attack motions (`enemyMove` in `combatAnim.ts`): bite, slam, sweep, thrust, jab, lunge, shoot and cast.

- [ ] Rank the 45 creatures by how often they are met and how alike they look when attacking
- [ ] Give the top 12 their own wind-up, strike and recovery. The wind-up carries the meaning, so it comes first
- [ ] The strike lands when the sound and number do. Check this at normal and fast speeds
- [ ] A miss, a block and a dodge look different from each other
- [ ] Death animations were redone for 1.0; have the owner look before doing more

**How loud things are, measured 2026-12-23** (#2791). The game's sound code at its default volumes, in a desktop browser. "Phone" removes the low notes a small speaker can't play. Closer to 0 is louder:

| Sound | Peak, full | Peak, phone |
|---|---|---|
| Music and ambience together | -47 dB | -52 dB (ambience alone reached -43) |
| Sword hit | -29 dB | **-39 dB** |
| Magic missile | -37 dB | -34 dB |
| Frost wand | -29 dB | -29 dB |
| Sword swing | **-52 dB** | **-50 dB** |
| A foe's swing | **-56 dB** | **-55 dB** |

- Hits and wands do stand out from the background, so they aren't drowned out. Everything is quiet, though, so a phone at a normal volume may lose it.
- Swings are as quiet as the background, so a miss is close to silent. A sword hit loses 10 dB on a phone because most of it is bass.
- [x] (1.0.3) Raise swings, and give hits a higher, sharper layer that a phone can play
- [x] (1.0.3) Raise the overall level by about 5 dB; the limiter was already there
- [ ] Judge it by ear on two phones (S)

#### 18B. Music that knows what is happening

Music is synthesised: a 16-step pattern per region with a four-bar variation, plus layers for fights. That keeps it small and offline.

- [ ] Listen for a full hour first. The volume, repetition and fatigue questions can't be answered from code
- [ ] A short theme for each guardian, built on its region's pattern so that it is hinted at on the four floors before
- [ ] Use silence: let the music leave when the torch does
- [ ] Motifs for the Crown, the Lamplighters and The Hollow, returning in the endings
- [ ] If the owner wants recorded music, that is a separate decision about size, licences and offline play

#### 18C. Quiet feedback

- [ ] Phone vibration, off by default, for heavy hits, marks under your feet and the torch going out. None exists today
- [ ] One celebratory moment per rarity tier, and no more; rare must look rare
- [ ] Footsteps, doors and cloth differ by region and surface. Check first what the foley already covers

**Exit:** the owner approves the animations from side-by-side clips; someone names the region from ten seconds of sound; nothing costs more on Low than it did before.
**Risk:** no natural end. Stop at 12 creatures.

---

## 6. Engineering track

Players never see this, but it decides how fast and safely the rest goes. Take one item alongside each phase, never as a phase of its own.

| # | Problem | Work | Best done before |
|---|---|---|---|
| 6A | `engine.ts` (6,324 lines) and `coopEngine.ts` (6,573) both hold many of the same rules, so a fix can miss one of them | Move shared rules to `core/actions/`, one at a time, each with a test that both engines agree | 13, 15, 16 |
| 6B | `App.tsx` is 5,952 lines with about 80 state hooks | Split out prompts, action row, targeting and HUD. Prompts first, since 10B needs one rule for them | 10 |
| 6C | `scene.ts` is 8,352 lines | Continue moving pieces out, starting with camera and zoom | 10, 18 |
| 6D | Performance numbers from real devices are thin | A benchmark set from the owner's phone and desktop, repeated at each phase's end | 10 |
| 6E | The bundle is about 2.5 MB, plus 0.5 MB for three.js, before compression | Measure the first load on a phone connection, then load late what isn't needed at the start | 11 |
| 6F | Balance checks take many runs and compete for the machine | Run the big sweeps in the nightly job, and keep results by build | 12 |
| 6G | Many worktrees remain, some holding old uncommitted copies | Check each for unique work, then remove with the owner's OK | Now |
| 6H | Long suites fail when the machine is busy | Limits in turns or steps, not seconds | 12 |

---

## 7. Order, dependencies and what to cut

```
 9 ship and listen ──┬─> 10 see and touch ──────────────┬─> 18 weight and voice
                     ├─> 11 first hour                  │
                     └─> 12 tension curve ──┬─> 13 guardians
                                            └─> 14 choices ──┬─> 15 heroes
                                                             └─> 17 hundredth floor
 6A shared rules ───────────────────────────────> 16 together
```

**Releases that make sense to a player**

| Release | Phases | One-line promise |
|---|---|---|
| 1.1 | 10, 11 | Clearer, kinder to newcomers, better on a phone |
| 1.2 | 12, 13 | The descent bites, and guardians matter |
| 1.3 | 14, 15 | Fewer things, bigger choices, six real heroes |
| 1.4 | 16 | Better together |
| 1.5 | 17, 18 | Stranger and louder |

**What to cut first, if something must go:** 18C, 17B, 15C, then 16B. Never cut 9B, 12A or a phase's test with people.

**When to stop and rethink**

- Phase 9 shows that people don't get far enough for floor 16 to matter: do phase 11 before 12, and make it bigger
- People already struggle with guardians: shrink phase 13 to 13B
- Phase 12's rest ceiling feels like a punishment in play, whatever the numbers say: drop it and rely on 12C
- Nobody plays co-op: postpone phase 16

---

## 8. Decisions for the owner

The first is decided. Question 10 affects 1.0.1; the others can wait until 1.0 ships.

| # | Question | Recommendation | Needed by |
|---|---|---|---|
| 1 | Do the merged briefs (ecology, discovery, builds, encounters, endings, economy 2) ship in 1.0? | **Decided 2026-12-23: yes, they ship in 1.0.** Release notes, balance figures and test saves must now cover them | 9A |
| 2 | Can five people be found for 30 minutes each? | Yes, and it matters more than any code here | 9B |
| 3 | Should fights leave lasting damage through a rest ceiling? | Yes, at 75% on Normal, once simulated and played | 12B |
| 4 | Who is Normal for? The present band is a bot's | A careful newcomer should reach floor 10 in the first few runs, and win rarely | 12 |
| 5 | How hard should guardians be? | The careful bot loses about one fight in ten | 13 |
| 6 | May items be removed or merged? | Yes, duplicates first | 14A |
| 7 | Should hoarding be a valid way to win? | Valid, but clearly weaker | 14B |
| 8 | Is co-op worth its largest change? | Decide after 16A measures the waiting | 16 |
| 9 | Synthesised music only, or recorded as well? | Synthesised for now | 18B |
| 10 | Should tall grass stop blocking sight completely (#2788)? It is opaque in `isOpaque` (`fov.ts`), so a hero standing in it sees one tile around | **Decided 2026-12-23: yes.** Sight passes two grass tiles and the third blocks, for heroes and foes alike. Built on `torchworn-1.0.1`. It needs the co-op stalemate fix, now committed on both branches: without it, seeing further let a sleeping foe hold a bot party in combat on floor 7 | 1.0.1 |

---

## 9. Open player reports, and where each one goes

Reports from play that still need something. Generated idea lists are left out; see `inbox-review-2026-12-22.md`.

| Report | Text, shortened | Goes to |
|---|---|---|
| #2782 | Goblins are low-quality models | 1.0 art group 3, awaiting the owner's look |
| #2783 | Wand projectiles and death animations | Projectiles fixed and deaths redone in 1.0; confirm. Any rest: 18A |
| #2784 | Use an item from the "pack full" window | Checked on 12-22: works, except putting on found gear directly. Rest: 14C |
| #2785 | Zoom out further | Done in 1.0.1 |
| #2786 | Wall torches should give more light | Looks: done in 1.0.1. Rules: 12 |
| #2787 | Better enemy attack animations | 10C for reading them, 18A for the full pass |
| #2788 | Grass shouldn't block the view completely | Done in 1.0.1 (decision 10) |
| #2789 | Cursed door closes the prompt | Done in 1.0.1 |
| #2790 | Hard to tell an enemy from a temporary ally | Done in 1.0.2: blue ring, blue health bar, and a card that says ally |
| #2791 | Wands and attacks need sound effects | Both already have sounds, and the code sends them out with no obvious fault. Measured, see 18A: not drowned out, but quiet overall, and a swing is almost silent |
| #2598 | Preview a throw's area (idea list) | 10C |
| #2602 | Boss mastery objective (idea list) | 13B |

**Decided 2026-12-23:** #2785, #2786, #2788 and #2789 go in a 1.0.1, after 1.0. Merged into `torchworn-content` and live the same day.

---

## 10. Not planned

Each is tempting, and each would make the main problems worse now.

- **New regions, classes, guardians, meters or currencies.** What exists isn't yet balanced or understood
- **Permanent power between runs.** Rejected on purpose
- **More kinds of item.** Phase 14 goes the other way
- **More health and damage as difficulty.** It makes longer fights, not better ones
- **Online accounts or behaviour uploads.** Local notes that a player chooses to paste are enough
- **An engine rewrite.** The engineering track moves rules a piece at a time
- **New competitive modes.** Keep the present ones working

---

## 11. Sources and limits

**Read for this plan:** `remaining-work.md`, `balance-report.md`, `economy-overhaul.md`, `boss-encounters.md`, `builds.md`, `endings-and-progression.md`, `discovery.md`,
`living-dungeon.md`, `darkness.md`, `multiplayer-phase5-audit.md`, `player-experience-phase8.md`, `completion-ledger.md`, the expedition and early-pacing reports, the 12-22 inbox review, the
changelog, open reports up to #2789, and the code named in the text.

**Limits**

- The first version ran no simulations. The 12A probe came later the same day, on `5d79356` plus the uncommitted bot fixes. The merged-build figures in 2.1 and 2.2 come from that day's balance check and aren't in `balance-report.md` yet. Add them in 9D
- The game wasn't played for this plan, and no player was observed
- Older reports predate the economy, encounter, builds, ecology and discovery work. They are marked where used
- Targets are starting points chosen by judgement. Revise them after phase 9
- Where the text says "check first", the feature may already exist in part. Past plans listed work that had been done

---

## 12. Revision log

| Date | Change |
|---|---|
| 2026-12-23 | First version |
| 2026-12-23 | Decision 1 made; four small reports moved to 1.0.1; #2789 explained; decision 10 added for grass and sight |
| 2026-12-23 | 12A answered by simulation: the roster causes the floor-16 jump, and there is a second one at floor 21. Window audit added to 10B |
| 2026-12-23 | 17A counted: new things run out by about run 10, so the plan now spreads content between runs. Keys behind windows confirmed as a bug (10B) |
| 2026-12-23 | Counters for region 4 and 5 creatures checked: most damage comes from two shooters that give no warning and are hard to catch (12A). 15A corrected: the bot already uses most class tools, but only one class uses weapon arts and half the paths are never played |
| 2026-12-23 | Updated for 1.0.1 and the harder middle, both live (2.1, 12A). Phase 16 corrected: co-op fights are already local. Found that exploring before joining a co-op fight locks a hero out (16A). Reports #2790 and #2791 added |
| 2026-12-23 | Hiding from shooters measured on real floors: it works far better than the chase the codex recommends (12A). Co-op lockout and ally look done in 1.0.2 |
| 2026-12-23 | Shooters do follow a hero who hides, but stay at range, so advice alone won't fix the stinger (12A). Loudness measured for #2791 (18A) |
| 2026-12-23 | 15A: what each path really does against what its card says, wrong path names in the HUD, and a first look at the six unplayed paths. 9C: what the new play notes can't answer yet. Shooters that stand their ground don't raise the win rate (12A) |
| 2026-12-23 | 16C corrected: most teamwork already exists, but the combo bonus has never worked and is now a repair item. New bug in 10C: invisible forge stations that use up potions or replace an enchantment on contact. 1.0.3 is live |

**Worth deepening next:** whether the Grovekeeper is really weak (15A), whether deaths on floors 16 to 20 rose with the shooter change (12A), and whether campfires, weak walls and echo rooms can be seen (10C).
Each can be done by reading code or with a small simulation, without touching the 1.0 branch.
