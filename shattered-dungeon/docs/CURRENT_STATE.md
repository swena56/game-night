# Torchworn: current state

Written 2026-12-24 against `torchworn-content` at `5fb1ba2` (1.1.0). A snapshot: when it ages, replace it rather than patch it. What to do about it is in
[ROADMAP.md](ROADMAP.md). Contains spoilers.

## How this was made

| Mark | Means |
|---|---|
| **V** | Verified for this document: run or read in the code on 24 December |
| **R** | Reported by an earlier document in this repository, not repeated |
| **A** | Assumption or judgement |

**Method.** The checks ran on a clean export of the commit, so that unfinished edits in the working copies didn't count. Source, tests, workflows, server and older plans were read. Screens were looked at in captures and
in a software-rendered browser.

**Not done:** no person was watched, no phone was used, nothing was listened to, and the public site was not touched. Views on feel, sound and beauty are therefore **A**.

## In short

- The game is **complete and technically sound**. Every automatic check run on this commit passed. (V)
- It is **thinly proven on people and devices**. No session and no real-device measurement is on record. (V)
- **What is built isn't landed.** 1.1.1 is uncommitted; `origin/main` is 121 commits behind; the nightly has failed for four days, on that old code. (V)
- The main design problem is **shape**: uneven danger, empty guardian fights, choices that don't cost anything. (R, from 120-run batches)

## What was run

On a clean export of `5fb1ba2`, four-core Linux machine, software-rendered Chromium.

| Check | Result |
|---|---|
| Unit tests, without the six slow files | **1,815 of 1,815 pass**, 227 files |
| The six slow test files | **30 of 30 pass** |
| Types; content; old faults | Pass. Content: 0 errors, 3 warnings (no hazard in the Underhold's ecology, no swarm in the Ember Sanctum's, and one combination of omens) |
| 1,080 fresh floors | **0 fail**, 0 fallback layouts; 11 have a trap on a needed route (a warning) |
| Speed of the rules | Within budget: a turn 0.8–1.0 ms in the middle case, a floor 14 ms, save 6 ms, load 6 ms |
| 120 full runs, careful bot, Normal | **24 of 120 won, 20%** (band 15–35%); no run got stuck. By hero 3 to 6 of 20, too few to rank them |
| Main browser regression, built client | Passes |
| Resume, tab switch and swap, in a browser | Passes on phone and desktop: a reload resumes on the same tile and turn |
| Draw calls on Low, software renderer | 95 to 148 on five floors, highest on floor 16; 43,000 to 97,000 triangles |

**The same on 1.2.0** (branch `torchworn-1.2`, uncommitted, with 1.1.1 under it), 24 December:

| Check | Result |
|---|---|
| All unit tests, slow files included | 1,935 of 1,935 pass |
| Types, content, replays, 1,080 floors, speed | Pass; 13 floors have a trap on a needed route |
| 120 full runs | 22 won, 18%. The Runecaster won 1 of 20 there, then 5 of 30 on fresh seeds, the same as 1.1.0 on those seeds |
| Balance against 1.1.1 | Five Runecaster runs end on the same turn, floor and cause: 1.2 changes no rule the bot meets |
| Browser: main, co-op, resume, endings, safe progress | Pass |
| Explore on 200 emptied floors | 8 presses a floor in the middle case, 15 at worst |

**Not run for this document:** the 31-minute reconnect soak, the co-op and match mode sweep, the 10,800-floor nightly set, Hard difficulty, and other browsers.

## Size

| | V |
|---|---|
| Source | about 117,000 lines: rules 55,900, picture 26,800, interface 22,100, sound 5,100, simulators 4,600, saves 1,500, server 1,800 |
| Tests | 233 files, 30,900 lines, about 1,570 written tests |
| Content | 45 creature kinds, 149 item templates, 54 gear properties, 20 relics, 17 recipes, 13 set-piece encounters, 15 handcrafted rooms, 10 strange rooms, 14 hidden signs, 10 echoes, 6 origins, 6 endings |
| Client, compressed | 832 kB game, 134 kB three.js, 26 kB styles |
| Libraries players depend on | React, three.js, Socket.IO |
| Pace | 163 commits on this branch since 19 December, 52 of them on game files on the 23rd alone |

---

## What works, what half works, what doesn't

### Works, with a real way in

Solo descent of 5, 10, 15 or 25 floors; six heroes and twelve paths; torch stances, oil, logical light; sanity and The Hollow; senses, noise and searching foes; elements and terrain; five staged guardians;
merchants and services; gear properties, runes, pacts, salvage; discoveries and journal; six endings; omens, Ascension, Boss Rush; daily and weekly runs that the server replays; co-op for four with bots, reconnection and
taking over a hero; settings and access options; recovery from a lost graphics context. (V in code, R in play)

### Half works

| Feature | What's missing | |
|---|---|---|
| Explore | Walks to one target and stops; 38 presses a floor; walks into powder kegs. The kegs are fixed in 1.1.1 | R |
| The Hollow | Followed a hero once in 15 runs | R |
| Terrain as a weapon | A chance is near in 26% of fights; at most 3% of kills | R |
| Story endings | 61 of 67 simulated wins took the same one | R |
| Co-op | Side branches, runes, curio boxes and the salvage anvil are solo only; bots don't shop; difficulty unmeasured | R |
| "Larger text" | An older rule undercuts it. Fixed in 1.1.1 | R |
| Play notes | Five counters; the better version sits on another branch | V |
| Run lengths on the room card | "55–75 min" for a full run; no measurement behind it. The middle run takes about 9,400 turns, so it would need two or more a second | V |

### Broken in 1.1.0

| Fault | Effect | Fixed in 1.1.1? | |
|---|---|---|---|
| Forge stations have no picture and act at once | One step can use two potions or replace an enchantment | Yes | V |
| Co-op combos | Never fire: nothing records who caused the ailment (`appliedByHeroId` is read, never set) | Yes | V |
| Campfires, their traders, and weak walls aren't drawn | Can't be found | Yes | V |
| Two "daily" dungeons | Game Night uses `SPD-<date>`, the game `DAILY-<date>`; room runs can't reach the board | Yes | V |
| Path names in the HUD | All twelve are wrong: a Pit Fighter is called "Gladiator" | **No** | V |
| "Chain Grovekeeper" | A gaoler with the name of a hero's path, probably a rename that slipped | **No** | V |
| Relic choice | One tap takes it for the whole run; with full slots it also gives up a held one | **No** | V |
| **Slow storage loses the run** (fixed in 1.2, uncommitted) | If the browser's store takes over 7.5 s to answer, a new run opens. Its autosaves then replace the old run and its backup. Reproduced in a browser: a run on turn 30 was gone after three saves | **No** | V |
| When all people in a co-op room have fallen | The room invents the bots' progress from random numbers, even a win (fixed in 1.2, uncommitted) | **No** | V |
| Hidden depth | The room card names five regions before anyone has played | **No** | V |
| Nightly checks | Fail, skip the rest, and test old code | **No** | V |

### Placeholders

- **Art:** none left that are plainly temporary. Everything is modelled in code. Whether each model is *good* hasn't been judged as a set: the visual review in `model-improvements-plan.md` was never finished. (V, A)
- **Mechanics:** 26 exported names are used nowhere; small leftovers. (V)

### Complexity with little return

Five competitive modes with their own rules (about 2,800 lines). Six kinds of bonus on gear. Three ladders of difficulty. Five money sinks that leave 2,650 gold unspent. See roadmap section 9. (V for the code, A for the verdict)

---

## Scorecard

### How scores are given

Five parts of 20 points each. The same question is asked of every domain.

| Part | 0 | 10 | 20 |
|---|---|---|---|
| **Works** | Missing | Main path works, with gaps | Every promise can be reached and works, solo and co-op |
| **Design** | Works against the identity | Fits, with real problems | Serves the identity and makes interesting choices |
| **Checked** | Untested | Tests on parts | Tested through real commands, at scale |
| **Holds up** | Breaks | Known weaknesses | Reliable, fast, recovers |
| **Seen** | Never seen by a person or on a real device | Some reports | Watched, measured, confirmed |

Because almost nothing has been watched, **"Seen" is low everywhere, and no domain can pass 85 until that changes**. The parts are judgements (A) resting on the evidence named.

| Domain | Works | Design | Checked | Holds up | Seen | **Total** | In a line |
|---|---|---|---|---|---|---|---|
| Core gameplay | 17 | 12 | 17 | 16 | 2 | **64** | Solid rules, uneven danger |
| Torch, darkness, sanity | 15 | 12 | 16 | 16 | 2 | **61** | Best idea, rarely met |
| Generation and world | 17 | 14 | 19 | 18 | 2 | **70** | Strongest; shows too much at once |
| Items and economy | 16 | 10 | 17 | 16 | 2 | **61** | Safe from exploits; spending doesn't matter |
| Graphics and art | 17 | 14 | 14 | 10 | 4 | **59** | Strong mood; no device measured |
| Animation and feel | 16 | 11 | 12 | 14 | 4 | **57** | Good timing; shared motions |
| Audio | 16 | 12 | 11 | 13 | 3 | **55** | Rich; never judged by ear on record |
| Interface | 16 | 14 | 13 | 13 | 5 | **61** | Consistent; risky one-tap choices |
| Multiplayer and bots | 14 | 11 | 14 | 12 | 2 | **53** | Stable; combos broken, waiting unknown |
| Progression and replay | 16 | 12 | 15 | 15 | 2 | **60** | Fair; novelty fades |
| Architecture | 17 | 12 | 17 | 15 | 5 | **66** | Clean rules; two engines |
| Quality engineering | 16 | 13 | 15 | 13 | 3 | **60** | Excellent tools; false nightly |
| Production and release | 12 | 10 | 10 | 12 | 4 | **48** | Written down, not landed |

Plain average: **60**. Lowest 48, highest 70. The average matters less than the "Seen" column.

**How to read it.** 50 to 60 means "works, with real gaps"; 60 to 70 "solid, unproven"; over 80 "ready for strangers". For technical domains, "Design" means fit for purpose.

---

## Domain by domain

### Core gameplay
- **Good:** strict turn order, exact marks, poise, flanking, senses, forty-five kinds of foe with roles. Refused actions cost nothing, and simulations check it. (R)
- **Weak:** health is back at 94–100% at the end of nearly every floor. Damage jumps from 143–193 on floors 16–19 to 494 on floor 21. In 426 guardian fights none was lost. The foes that hurt most give no warning. 41% of turns are rest. (R)
- **Fairness:** the *rules* are fair. Whether they *look* fair is unknown. (A)

### Torch, darkness and sanity
- **Good:** the best idea in the game. Light is worked out from real sources, separately from the picture. Darkness never drains health. No reachable tile is more than 30 steps from light. (R)
- **Weak:** the median lowest sanity in 120 careful runs was 100, and the torch was out for 1% of turns. The careful player never meets the system. Oil is plentiful for ten floors, then short. (R)
- **Verdict:** needs reasons to use it, not more mechanics. (A)

### Dungeon generation and world
- **Good:** the strongest domain. 0 of 1,080 fresh floors failed. Regions differ in light, stone, sound, foes and rooms. Story, signs and strange rooms share one idea. (V, R)
- **Weak:** everything is shown at once: under two new kinds by run 10. Most early deaths would hide 9 of 13 encounters. The Underhold is short of scenes. (R)
- **25 floors:** enough variety; uneven tension. Guardian floors cost less than any ordinary floor. (R)

### Items and economy
- **Good:** no resale profit, one place for prices, clear comparison, a panel that describes an item the same way everywhere. (R)
- **Weak:** hoarding wins as often as spending. The pack is full on up to 41% of turns on floor 9. Too many near-equal things. (R)

### Graphics and art direction
- **Good:** strong mood in captures: one warm pool of light in cold stone. Water, lava, decals and region palettes go far beyond what a top-down game needs. Low quality exists, and quality adjusts itself. (V in captures, A)
- **Weak:** figures are the least convincing part, and small at play zoom. Much of each picture is black, which suits the mood and hides the room. **No real device has been measured**, and one phone GPU resets after about 15 minutes. (V, R)

### Animation and game feel
- **Good:** timing tables for each kind of weapon; blows land with their number; deaths by material; input never waits. (V)
- **Weak:** 45 creatures share eight attack motions. #2787 asks for better ones. Not judged in motion here. (V, R)

### Audio
- **Good:** fully synthesised, layered by danger and region, panned left and right, sound by surface and weapon, captions, separate volumes. (V)
- **Weak:** nobody has judged it by ear on record. Swings were near silent until 1.0.3. Guardians have little musical identity. (R)

### Interface
- **Good:** since 1.1.0, one design system; meters that differ by shape; no jump to the title when returning. The captures are clear and consistent. (V)
- **Weak:** permanent choices by one tap; five or more chips under the meters in danger; base text at 11 px; learning order never tested; first captures show a new item grid that relies on small icons. (V)
- **Tab switching:** runs are saved when the page is hidden, and resuming waits behind a veil instead of flashing a new game. A browser check confirms it. (V)

### Multiplayer and bots
- **Good:** the server decides everything; reconnection by token; commands 7–25 ms at the 95th percentile in a 31-minute soak; matches hide what a rival can't know. (R)
- **Weak:** difficulty, waiting and use are unmeasured. Combos and stations never worked in 1.1.0. Five competitive modes split a small audience. (V, R)
- **Verdict: beta at public release; its rework afterwards.** (A)

### Progression and replay
- **Good:** knowledge and looks carry over, never power. Seeds, verified daily and weekly boards, archive, endings. (R)
- **Weak:** talent paths all fill up; keystones are shared by all heroes; novelty runs out by about run 10; three difficulty ladders. (R)

### Architecture
- **Good:** rules import neither the renderer nor React; no `Math.random` in the rules; plain, versioned state; strict types. (V)
- **Weak:** two engines of about 6,400 lines each; `App.tsx` and `scene.ts` hold too much. (V)
- **Security:** the server checks commands, limits their rate and replays ranked runs. No cap on rooms. No known vulnerable library on 23 December. (V, R)

### Quality engineering
- **Good:** rare for a project this size: 14 agents, rule checks on every turn, replayable failures, a band of 120 runs, budgets for speed. (V)
- **Weak:** the nightly. Some tests build impossible states by hand. Chromium only. (V)

### Production and release
- **Good:** a written release process, containers with health checks, a rollback plan, a committed client. (V)
- **Weak:** no tag, `main` out of date, no licence file, no origins audit, no error signal from the public site, no page of its own. (V)

---

## What players wrote

252 Torchworn reports are in the local inbox; 202 have no "done" mark. Most are generated idea lists. About three dozen come from play. (V)

The newest, #2782 to #2792, ask for: better goblins, visible shots and deaths, zoom, brighter wall torches, better enemy attacks, see-through grass, a cursed door that stays open, telling allies from foes, attack sounds, and no jump in the
layout when salvaging. **None asks for more content.** Most have been answered in 1.0.1 to 1.1.0 and wait for the owner to accept. **#2792 (layout shift on Salvage) isn't mentioned in any plan** and should be checked.

This is one household's inbox, not a survey.

---

## What nobody knows

1. Do people keep away from guardians, as the bots do?
2. How long does a run take, in minutes?
3. Where do newcomers stop, and do they start again?
4. Does anyone notice the dark, sanity, signs or the story?
5. How does it run, and how hot does it get, on real phones?
6. Does anyone play co-op, or the matches?
7. Has anyone but the owner finished a full run?

The first five are answered by TW-003 and TW-005.
