# Torchworn: the roadmap after 2.0

Written 29 December 2026 for 2.0.0 (`f396109e`). Contains spoilers.

**Six stages. Each is one release with one theme, and Torchworn can be left alone after any of them.** A stage starts when the owner says so.

This page carries on from [ROAD_TO_DONE.md](ROAD_TO_DONE.md), which ended in "fixes only". Its open boxes are here now, and [section 10](#10-where-the-open-boxes-went) says where each one went.
TW numbers below 900 are explained in [ROADMAP.md](ROADMAP.md).

1. [The stages at a glance](#1-the-stages-at-a-glance)
2. [Where 2.0.0 stands](#2-where-200-stands)
3. [Rules for every stage](#3-rules-for-every-stage)
4. [Stage 1: Steady](#4-stage-1-steady)
5. [Stage 2: Smooth](#5-stage-2-smooth)
6. [Stage 3: The dark and the room](#6-stage-3-the-dark-and-the-room)
7. [Stage 4: Choices and variety](#7-stage-4-choices-and-variety)
8. [Stage 5: An evening together](#8-stage-5-an-evening-together)
9. [Stage 6: One expansion, if it's earned](#9-stage-6-one-expansion-if-its-earned)
10. [Where the open boxes went](#10-where-the-open-boxes-went)
11. [Decisions for the owner](#11-decisions-for-the-owner)
12. [Not in this plan](#12-not-in-this-plan)
13. [Commands](#13-commands)

---

## 1. The stages at a glance

| Stage | Release | Size | What a player gets | Done when |
|---|---|---|---|---|
| **1. Steady** | 2.0.x | S | 2.0 on the live site, and locked doors that open from a tap | Seven green nights, and a rollback practised in under ten minutes |
| **2. Smooth** | 2.1 | L | Even pictures on the laptop and on phones | An hour on a phone without a lost view; hardly a picture over 100 ms on the laptop |
| **3. The dark and the room** | 2.2 | L | Good reasons to put the torch out, and to fight with what stands around | The room makes 10% of kills; creeping wins about as often as other ways |
| **4. Choices and variety** | 2.3 | L | Gold, guardians, endings and rooms that still ask something on a third run | Spending well beats hoarding; no guardian is a formality |
| **5. An evening together** | 2.4 | L | Co-op that fits one evening, and a run worth showing | One evening played to its end, waiting under a quarter of the time |
| **6. One expansion, if it's earned** | 2.5 | XL | One large new thing, chosen by the owner | Its own plan says |

The size is how much changes, not how long it takes.

**The order.** Stage 1 comes first, because every later stage leans on a nightly that can be believed. Stages 2 and 3 can swap. Stage 4 comes after 3, which mends the test players it is measured with.
Stages 1 to 4 need nobody but the owner. Stage 5 needs friends, and stage 6 needs proof.

---

## 2. Where 2.0.0 stands

It is on `main`, tagged and checked: see [CURRENT_STATE.md](CURRENT_STATE.md). The live site was last recorded on 1.3.1, the release of 25 December ([handoff-2.0.0.md](handoff-2.0.0.md)).
Nobody new to the game has been watched playing it, and no evening of co-op is on record.

Figures on this page come from the nightly of 29 December on 2.0.0 (GitHub run 52523330426, 168 full runs) unless they say otherwise.

**Three of them don't mean what they seem to.** That came out while they were being checked for this page:

| Figure | What it really is |
|---|---|
| The torch is out for 2% of turns | It counts turns after the **oil ran out**, not turns when somebody put the torch out: 13% for the hoarder, none for the darkness specialist. Only two of the 17 test players put it out on purpose; one more does so by chance. The specialist had it out for about 4% of 15,077 turns (three runs, counted by hand on 29 December) |
| 35 of 2,018 locked doors were opened | The test players **can't find the way**. With the key in hand on 49 fresh floors, no route led to the door on any of them, and walking into it opened all 49. Of 800 made floors 636 have such a door, with a chest behind it |
| 47 of 64 wins took the same ending | Partly habit. 22 of the 47 are test players that always keep the Crown. Of the other 42 wins, 25 had earned no other ending, 15 took the Last Verse, one the Long Dark and one the Tenth Watch |

So every win rate on record belongs to heroes who miss about twelve chests a run, and nobody knows what creeping is worth. Stage 3 starts there.

---

## 3. Rules for every stage

- **Each yes is its own.** The owner says yes to starting a stage, and separately to each merge, push, tag, restart, deploy and marking of reports.
- **Done means shown.** An item gets a ✅ before its number only with the evidence beside it: a run, a commit or a note from play.
- **Faults first.** A fault that loses a run, blocks a floor or crashes goes before everything on this page.
- **A person outranks a test player.** The owner's notes from play decide what goes into stages 3 and 4. Without notes they go by the test players, and the changelog says so.
- **Fights are measured.** 120 careful runs before and after, on fresh seeds. Under 12 points apart is noise.
- **One change for one reason.** Keep it or take it back, and write down which. Three rounds at most, then it goes on a list.
- **Run codes go out of date at most once a stage.** `RULESET` and `GENERATION` go up together, on a Monday, when a new weekly run starts. Old saves always load.
- **A rule that is touched is written once.** Solo and co-op still keep some rules twice ([ONE_RULEBOOK.md](ONE_RULEBOOK.md), D-01). A stage that changes one moves it into `src/core/actions/` first, with a
  test that both agree. Never as a job of its own.
- **Earlier decisions stand.** For friends only; no permanent power between runs; wands keep charging at rest; no rewrite of the engine or the renderer.
- **Stopping is fine.** After the last stage wanted, the nightly becomes weekly and "2.x is at rest. Fixes only" goes at the top of this page and of ROADMAP.md.

---

## 4. Stage 1: Steady

**2.0.x · S.** 2.0 is live, a red night means a real fault, and going back has been practised.

**Why.** The first scheduled nightly on 2.0.0 (29 December, run 52546438897) is red in two of its nine jobs, and both only ran out of time. One unit test of 3,000 ran over its limit of 20 seconds. The Firefox and WebKit
job was cut off at 15 minutes while still fetching packages. The browsers come in seconds; the 216 MB of system packages under them crawled out of Ubuntu's mirror. The same commit passed the release workflow, so nothing
points to the game.

**Begun on 29 December 2026** on the branch `torchworn-2.0.1`, bundle `2.0.1+506bb152`. What Claude could build alone is built, and GitHub's machines agree (✅). Open: the deploy (TW-901), the seven nights (TW-906), and
what needs the owner (TW-907 to TW-909).

| | What | Where | Checked by | Who |
|---|---|---|---|---|
| **TW-901** | **Deploy 2.0.0.** First write down which build the live site serves. Done before Monday 4 January, it also gives friends the first weekly theme on its first day. **If 2.0.1 is ready by then, deploy that instead:** a friend with a slow device can be locked out of a party on 1.3.1 and on 2.0.0 (REL-26) | `python3 droplet.py`, then the smoke test in [RELEASE.md](RELEASE.md) | The live page shows 2.0.0's build id; a solo run goes down a floor; a room takes two | Owner |
| ✅ **TW-902** | **Two false alarms.** A longer limit for the test that builds every creature. Firefox and WebKit run inside Playwright's own image, which brings the browsers and their packages along, with 30 minutes for the job. *(The first plan, to keep the browsers from night to night, would not have helped: they were never the slow part)* | `tests/paint_parts.test.ts`, `torchworn-nightly.yml` | Two nightlies started by hand on 29 December are green, ten jobs of ten each (runs 52594289071 and 52595093339). The creature test took 17 and 13 of its 60 seconds, the job with both browsers two of its 30 minutes | Claude |
| ✅ **TW-903** | **Newer GitHub actions.** GitHub warns in every job that `checkout`, `setup-node` and `upload-artifact` at version 4 run on a Node it is retiring. All three are at version 7 | `.github/workflows/` | No warning is left on any job of CI, the fast gate and both nightlies, 29 December. The release and the weekly workflow have not run with them yet. `setup-python` went along, and a setting of CI that GitHub ignored is gone | Claude |
| ✅ **TW-904** | **Locked doors open from afar.** Tap a distant locked door with its key in the pack, and 2.0.0 says "Can't find a way there." Now the hero walks up and opens it, as with a vault gate | `src/ui/App.tsx` (`keyed`), `src/core/actions/vaults.ts` | `tests/torchworn_locked_door_browser.js`, 29 December: one tap from five tiles off opens it alone and in a party, and on 2.0.0 the same check fails. A tap on the phone's map works too | Claude |
| ✅ **TW-905** | **The co-op browser check joins the nightly** (D-08), and the one for locked doors with it. It had failed now and then for weeks, and the machine was blamed. **One such failure was the game:** a slow device was locked out of its own seat in a party ([known-issues.json](known-issues.json), REL-26). Mended | `tests/torchworn_coop_browser.js`, `src/net/coopClient.ts` | Green on GitHub's machines in both nightlies of 29 December, and on the laptop. In the real app, a phone that reads the answer ten seconds late gets its own seat and keeps it through a reload | Claude |
| **TW-906** | **Seven green nights in a row** (TW-002). A real fault or a false alarm starts the count again | The nightly | 5 January 2027 at the earliest | Claude reads |
| **TW-907** | **A rollback, practised** (TW-604): from 2.0.1 to 2.0.0 and forward again, from the written page alone. Move the party saves away first | [RELEASE.md](RELEASE.md) | Under ten minutes, written down | Owner |
| **TW-908** | **The workshop cleared** (TW-006), see below | git | At most three active branches. **Looked at:** nothing is lost by it | Claude asks, owner says yes |
| **TW-909** | **A page for later:** how to start, check, deploy and roll back, for somebody who has forgotten it all. And the live inbox read once for Torchworn reports, which needs the server's access token | [RELEASE.md](RELEASE.md) | The next deploy is done from it alone. **Written**, and its rollback rehearsed in a copy, both ways to the byte. The inbox is still unread | Claude; the inbox with the owner |

**The workshop on the owner's laptop** (Intel HD 620), 29 December. The list in ROAD_TO_DONE.md describes another machine.

- Eight worktrees under `.claude/worktrees/`, 1.3 GB together. None has a changed file, though four hold installed packages that git doesn't track.
- Three more worktrees in `/tmp`. Two of those folders are gone, and the third, on branch `torchworn-1.11.1`, has nine changed lines in `handoff-1.11.1.md`.
- 15 local `torchworn*` branches, beside `torchworn-2.0.1`. None holds anything `main` lacks: `torchworn-merge-origin` joins two commits that are both in `main`, and the two ideas of `torchworn-content` are there in
  another form (`src/ui/FloaterOverlay.tsx`, `updateWallCutaway`).
- `shattered-dungeon/`, the old folder, holds packages, source maps and an empty `data/coop-saves`. Never `git add -A` while it is there.

**Done when** 2.0.x is live, seven nights in a row are green, and the rollback took under ten minutes.

**Main risk:** a friend comes back from 1.3.1, and the run they left has to open. One such run was reopened by hand for 2.0.0 and was the same. Ask after the first real one.

**If it stalls:** stages 2 to 4 don't wait for the deploy. Stage 5 does.

---

## 5. Stage 2: Smooth

**2.1 · L.** Even pictures on the owner's laptop (Intel HD 620) and on two phones, for an hour.

**Why.**

- **The laptop is slow.** In its play log for 1.11.1, 300 pictures were drawn in motion: 14% took up to 36 ms, 44% up to 100 ms, and 42% longer. That is two minutes of play on one day, and nobody has
  measured 2.0.0 there.
- **The processor holds it back.** It needed 13 ms to prepare a picture and 47 to send it off to be drawn. On another machine a similar picture took 1.1 to 2.5 ms with the painting switched off (`census`, in
  [render-profile.md](render-profile.md)). So most of the time is probably spent in the browser's graphics layer, not in the game's own code. That has to be known before anything is cut.
- **Phones are unproven** (D-09). Some lost the 3D view after about 15 minutes (REL-4). The longest sitting measured since is 28 minutes.
- **The start holds the page.** On the laptop's chip, on a first visit, the first picture came after 24 seconds on High and 15 on Low; on a second visit after 14 and 6. Nearly all of it is one wait for the graphics driver, and
  no key or message gets through meanwhile. That is how a player was locked out of a party (REL-26). Measured on 29 December beside other work: [render-profile.md](render-profile.md).

| | What | Where | Checked by | Who |
|---|---|---|---|---|
| ✅ **TW-911** (Claude's part; the owner's benchmark, cool and hot, is open) | **Measure 2.0.0 on the laptop, cool and hot:** the benchmark, then walking and a fight of nine with a profile, and the start once more with nothing else running. Split the time into the game's code, the graphics layer and the chip. The script needs a Chromium: Playwright's image has one, and draws on the laptop's own chip ([RELEASE.md](RELEASE.md#browser-checks-without-a-browser)) | `tests/torchworn_situations.js`, [render-profile.md](render-profile.md) | The three parts add up to the time of a picture | Owner runs the benchmark, Claude the rest |
| ✅ **TW-912** | **Cut the largest cost first,** one change at a time, taking turns with 2.0.0. The table below says what follows from what | `src/render/` | A picture gets at least 10% cheaper, or the change is taken back | Claude |
| ✅ **TW-913** | **Parts can't creep up.** Count the parts drawn on fixed floors every night | `census` in the nightly | A planted extra part turns it red | Claude |
| **TW-914** | **An hour on the phone that lost its view** (REL-4), without leaving the page. The same hour shows how long a save holds the page on a phone (REL-6) | `scripts/playReport.ts` | The view is never lost; warmth and battery are written down | Owner |
| **TW-915** | **Three devices** (TW-005, 602): the laptop and two phones, one an iPhone if possible. Time the first visit on a phone's own connection too (TW-603) | Settings, Display, Performance panel | A steady 30, rough moments (over 50 ms) under 2%, the first step within 10 s | Owner |

**Where it stands, 29 December** ([render-profile.md](render-profile.md), the 2.1 section):

- **TW-911:** the browser's graphics process holds a picture back, and half of its work is the interface, not the dungeon. Measured beside other programs, not hot.
- **TW-912:** a picture of a fight 14 to 16% sooner than 2.0.1 by turns, a walk no different. The longest hold on a first visit went from 14 to 16 s to under 4 on High and from 4 to 5 s to about 2 on Low, where the first picture comes 1 to 2 s later.
- **TW-913:** the nightly job "parts". A planted part turns it red, on the laptop; on GitHub it has not run yet.
- **Of "done when":** the laptop's part is met on a fairly quiet machine (41 pictures a second in a fight of nine, under 1% over 100 ms). The phones are open.

| If most of a picture goes into | Then |
|---|---|
| The start | Let the driver build the first shaders while the title or the altar is up (`compileAsync`), so that the page stays awake |
| Sending parts one by one | Join what never moves, room by room. Floor and walls are 20 to 27 of about 100 parts |
| Changing materials between parts | Fewer kinds of material on Low, drawn in order |
| The game's own code | The first function in the profile, then the next |
| The graphics chip | Plainer shading on Low. Stone, props and figures use `MeshStandardMaterial` on every setting today |
| Heat | Fewer, even pictures sooner (`src/render/frameRhythm.ts`) |

**Done when**

- on the laptop, at Low, under 5% of pictures in motion take over 100 ms, and a fight of nine holds 30 while cool
- on the phones, rough moments are under 2%, and an hour passes without a lost view

**Main risk:** a plainer game for everybody, to please one old laptop. Only Low may change, and the fixed pictures are compared every time (`tests/torchworn_visual.js`).

**If it stalls:** after three changes that gain less than 10% each, write the laptop down as a known limit and go on. A game of turns survives 20 pictures a second.

**Run codes:** untouched.

---

## 6. Stage 3: The dark and the room

**2.2 · L.** The torch and the room are things a player plans with, not things that happen.

**Built on 29 and 30 December 2026** on the branch `torchworn-2.2`. What Claude could build alone is built (✅). Open: the owner's run (TW-922). The figures are in [balance-report.md](balance-report.md).

**Why.**

- **Nobody knows how often people go dark,** because the figure is wrong (section 2). The game counts it in every run (`doused` in `src/core/chronicle.ts`), and no report reads it.
- **Few places are made for creeping.** The Sleepers are on 42% of floors from the second down ([darkness.md](darkness.md)).
- **The room made 2.7% of 36,434 kills,** and a kick is 0.5% of what test players do in a fight. On 24 December a set-up stood near in 26% of fights and was ready in 3% (TW-403).
- **Doors are an easy tool to miss.** One that a hero shuts is latched: a beast needs up to four blows to break it, a brute smashes it, and hands lift the latch. Only a creature's card says so, and no test
  player shuts one except by chance.

| | What | Where | Checked by | Who |
|---|---|---|---|---|
| ✅ **TW-921** | **Test players that can do what a person can:** open a locked door with its key, go round the Sleepers in the dark, shut a door on a beast. The report counts a torch put out on purpose apart from one that ran dry | `src/sim/agents.ts`, `balanceBot.ts`, `metrics.ts`, `report.ts` | Over half of the locked doors met are opened. 120 careful runs before and after go into [balance-report.md](balance-report.md) as the new starting point. *87% opened, where it was 8%; the win rate stayed at 41%* | Claude |
| **TW-922** | **The owner plays,** with **Keep play notes** on: one full run, the four sittings of [hand-play-1.5.md](hand-play-1.5.md), then music (TW-503) and figures (TW-501, 502) | [hand-play-1.5.md](hand-play-1.5.md) | Every question on the page has an answer | Owner |
| ✅ **TW-923** | **A second reason to creep** (TW-401): a guard post that can be passed in the dark, made from the posts and patrols already there. With the Sleepers, on 60% of floors or more | `src/core/encounters.ts`, `sleepers.ts`, `floorHeart.ts` | The floor checker proves a quiet way past each one. *62 to 63% of floors, rule `guard_post_reach`* | Claude |
| ✅ **TW-924** | **Count the chances the room gave.** In each fight: was a keg beside a foe, a drop or lava one shove away, a door to shut? Was it used? | `src/sim/metrics.ts`, as it does for weapon arts | A table by region in the nightly's report | Claude |
| ✅ **TW-925**, short of its aim | **Set-ups that are ready, not only near** (TW-403): from 3% of fights to 10%, by moving what already stands there. No new props | `src/core/encounters.ts`, `src/core/actions/barrels.ts` | The room makes 10% of kills, and under 1 death in 20 is by one's own fire. *Ready in 12.7% of fights; 5 of 240 runs ended by own fire; **the room makes 4.5% of kills, not 10%*** | Claude |
| ✅ **TW-926** | **One tip, once:** a shut door holds a beast. Shown when one is chasing and a door is beside the hero | `src/ui/contextTips.ts` | It comes up once, and not with tips switched off | Claude |

The table "If play shows … then …" in [ROAD_TO_DONE.md](ROAD_TO_DONE.md#6-part-c-answer-what-was-found) still says how to answer the notes from TW-922.

**Done when**

- a test player that creeps wins within 8 points of the others, on 120 runs
- the room makes 10% of kills in the nightly
- the owner's notes name one moment when going dark paid, and one when the room did

**Main risk:** creeping becomes the one right answer. If the creeping test player wins 8 points *more* than the others, the new places pay too much.

**It went otherwise than expected.** The doors changed nothing in the win rate; it had been above 35% before, and the band moved to 31–51% (decision 3).

**If it stalls:** keep TW-921 and TW-924, which stage 4 needs, and drop TW-923 after two rounds.

**Run codes:** `RULESET` to 10 and `GENERATION` to 7, once. (9 went to the talents and expeditions of 2.1.0.)

---

## 7. Stage 4: Choices and variety

**2.3 · L.** Gold, guardians, endings and rooms still ask something on a third run.

**Built on 30 December 2026** on the branch `torchworn-2.3`. What could be built and measured without owner notes is built (✅); TW-936 waits on play notes. The figures are in [balance-report.md](balance-report.md).

**Why.**

- **Gold is left over.** On average a run finds 5,108, gets 1,505 for what it sells, spends 3,789 and ends with 2,840. In an earlier test, spending nothing won as often as spending well, 2 runs of 12
  (TW-302). Opened locked rooms will add roughly 800 more.
- **The last guardians are the easiest.** Auric and Vaelor didn't win one of 159 fights. The Mire Sovereign won 6 of 146, Vex 4 of 120, the Colossus 1 of 106.
- **Endings bunch.** Nobody reached the Rekindled one, and most who could have chosen had earned nothing to choose (section 2).
- **The Runecaster won 3 of 20** in the win band, on two sets of dungeons. The Vanguard won 10. Twenty runs can't rank them.
- **Creatures vary from run to run, rooms don't.** Two runs differ by 6 kinds of creature since each run draws a cast. Rooms, properties and earlier meetings aren't varied (TW-404).

| | What | Where | Checked by | Who |
|---|---|---|---|---|
| ✅ **TW-931** | **Three real offers at every merchant** (TW-302): one to use now, one that suits this hero, and one for a floor still to come. `scout` now grants concrete next-floor preparations (ward + traps, vaults + secrets, or stairs + oil), shared by solo and co-op (`applyFloorPrep`), offered by Armorer and Alchemist as well; floor/chest/boss gold trimmed | `src/core/merchantStock.ts`, `merchantServices.ts`, `economy.ts`, `src/ui/MerchantModal.tsx` | Spending well (`balanced`) beat `hoarder` 33% vs 0% on 36 shared dungeons (`tw930-check`); median leftover gold fell from 2,293 to ~1,000 | Claude |
| ✅ **TW-932** | **Guardians that can win** (TW-204), the last two first: a second answer for a hero who has seen the first, marked before it lands. Never just more health. Added Gilded Verdict (Auric), Cinder Ring (Vaelor), Aftershock (Colossus), and fixed Auric's `[3, 5, 6]` cooldowns | `src/core/bossScripts.ts`, `bossStages.ts` | Careful player lost 8–11% to Auric, 7–10% to Vaelor, and 4% to Colossus across 60 runs (`tw930-check`, `tw930-v2`, `tw934-mage`) | Claude |
| ✅ **TW-933** | **Endings that follow from play.** Added `lamplighter`, `mourner`, `watcher` personas and `lean` metrics; balanced `DEED_WEIGHT` so Flame, Dark and Rest share the same scale | `src/core/endings.ts` (`DEED_WEIGHT`) | All 23/23 deep runs across the four personas (`tw933-base`) reach their intended ending (`rekindled`, `long_dark`, `last_verse`, `tenth_watch`); `endings_lifecycle.test.ts` 26/26 | Claude |
| ✅ **TW-934** | **The Runecaster** (TW-301): sturdier Rune Rod (3–12, 5 charges), starting Wand of Rune Bolts + Potion of Healing, +8 bonus HP | `src/core/content.ts` | Measured on 24 Runecaster runs (`tw934-mage`) and tuned up from 10–15% toward the hero average | Claude |
| ✅ **TW-935** | **Rooms seen lately come up less** (TW-404). The rooms of the last two solo runs travel in the run's settings (`GameConfig.recentRooms`) and run code (`roomCode.ts`), so the same settings still build the same floors. Daily, weekly, seeded and party runs leave the list empty | `src/core/recentRooms.ts`, `roomCode.ts`, `roomTemplates.ts`, `situations.ts`, `strangeRooms.ts`, `worldPlaces.ts`, `types.ts` | `tests/recent_rooms.test.ts` (5/5): consecutive runs share >35% fewer set rooms while keeping >90% of set-room count and exact determinism | Claude |
| **TW-936** | **Floors 11, 16 and 21** (TW-202), only if the owner's notes name them. Median damage jumps from 38 to 58, from 54 to 103 and from 54 to 175 | `src/core/lateFoes.ts`, `companies.ts` | 120 careful runs, inside the win band | Claude |

**Done when**

- spending well beats hoarding by 12 points, and half of 168 full runs end with under 1,000 gold (today that middle is 2,293)
- every guardian beats the careful player at least once in 20 fights
- all four endings for giving the Crown back turn up in the nightly

**Main risk:** more to read instead of more to decide. Every offer that comes in takes one out.

**If it stalls:** for gold, find less of it. Lower what floors give until half the runs end with under 1,000, and add no goods at all.

**Run codes:** `RULESET` to 11 and `GENERATION` to 8, once.

---

## 8. Stage 5: An evening together

**2.4 · L.** Two to four friends start, play and finish a five-floor run in one evening, and co-op stops being called a beta.

**Why.** No party of people is on record. Waiting has been written down by cause since 1.8, and there is nothing in the book yet. One evening will say more than any code, so it comes first.

| | What | Where | Checked by | Who |
|---|---|---|---|---|
| **TW-941** | **One evening** (TW-405, 701): two to four friends, five floors, to the end | `scripts/partyReport.ts` | It ended; waiting took under a quarter of the time | Owner invites |
| **TW-942** | **Five friends watched** (TW-003, 104, 105), 30 minutes each, then the [fight pictures](fight-pictures/README.md). And somebody who relies on a screen reader, a switch or a keyboard, from the title to floor 2 (TW-304) | [play-session-sheet.md](play-session-sheet.md), pages in `docs/sessions/` | Three finish a run, more than half start again unasked, 80% of the pictures read right | Owner watches, Claude writes up |
| **TW-943** | **The main cause of waiting,** and only that one (TW-701) | `src/core/waiting.ts`, `coopEngine.ts`, `scheduler.ts` | The next evening's report | Claude |
| **TW-944** | **Bots that shop** (TW-701). Today they walk past every merchant. Healing, oil and food for themselves, said aloud first, and never the last of the shared purse | `src/core/coopBotAI.ts` | Party runs by bots: they buy, and a person can always still afford one healing potion | Claude |
| **TW-945** | **Strict checks as the normal case** (D-12). Today the server only insists on them with `COOP_STRICT_PROTOCOL=1` | `server/roomManager.ts` | The 31-minute soak passes with them on | Claude |
| **TW-946** | **A run card** (TW-703): a picture drawn on the device, to keep or to send. A true title, the way down, one moment, and the code to play the same dungeon. No names | `src/core/runRecord.ts`, `src/ui/ArchivePanel.tsx` | Every line is true to the record; a friend starts the same dungeon in two taps | Claude |
| **TW-947** | **Fewer match modes** (D-05, TW-704), after a month of counts | `src/core/competitive.ts`, `games/torchworn.py` | No mode is left that nobody plays | Owner chooses |
| **TW-948** | **A run that moves** (TW-103): exported on one device, imported on another, and back | Settings | Same floor, pack and turn, both ways | Owner |

**Done when** a run that started in the evening ended the same evening, with waiting under a quarter of the time, and the [player guide](player-guide.md) no longer calls co-op a beta.

**Main risk:** it eats everything. One cause of waiting and one round for the bots, then it ships.

**If it stalls:** with no evening by the time 2.3 is out, 2.4 is the run card, the strict checks and the modes. Co-op stays a beta, and the first choice in stage 6 falls away.

**Run codes:** untouched, unless the cure for waiting changes a rule.

---

## 9. Stage 6: One expansion, if it's earned

**2.5 · XL.** New content was held back until here because what exists is underused. It starts only when all three are true:

- [ ] The nightly has been green for a month
- [ ] People finish: three of the five friends in TW-942 finished a run
- [ ] People come back: more than half of them started again unasked

Then the owner picks **one**, and it gets a plan of its own:

| | What it is | Pick it if | What it takes | Main risk |
|---|---|---|---|---|
| **A. Separate rounds** (TW-702) | Two fights on one floor stop waiting for each other. Heroes outside a fight already move freely | Friends play together, and shared rounds are the main wait | `src/core/coopEngine.ts` and `scheduler.ts`, behind a room setting; joining, chasing, leaving and reconnecting in mid-round | The largest file, and bugs that only show with four people |
| **B. A sixth region** | An alternative to a middle region, so that a run stays 25 floors and two runs differ more | Friends play alone and have seen all five | Two great layouts, one mechanic, five hand-made rooms, its own foes, a guardian, music and pages ([biomes.md](biomes.md) has the rules) | More of the same, spread thinner |
| **C. A seventh hero** | A hero who plays unlike the other six | Somebody has finished with all six, or asks | A kit, two paths, a figure, a bot that can play them. Must differ from every other hero by 20 points in some kind of action | Balance for seven, when six aren't even yet |

**Recommended: A**, as ROADMAP.md has it: co-op before a sixth region. If the evenings never happen, B.

**If the three boxes stay open,** the plan ends with stage 5, and that is a good end.

---

## 10. Where the open boxes went

Mark them done here from now on, not in ROAD_TO_DONE.md.

| Box there | Now |
|---|---|
| A3, the owner's part: the slow computer | TW-911 |
| A8: deploy | TW-901 |
| A9, the rest: the live inbox | TW-909 |
| B1 to B4: the owner plays, listens and looks | TW-922 |
| B5: an hour on a phone | TW-914 |
| B6: three devices | TW-915 |
| B7: a run that moves | TW-948 |
| B8, B10: friends watched, access | TW-942 |
| B9: a co-op evening | TW-941 |
| B11: seven green nights | TW-906 |
| B12: a deploy and a rollback | TW-901, TW-907 |
| C: answer what was found | Stages 3 and 4, by the rules in section 3 |
| D1: the co-op check in the nightly | TW-905 |
| D2, D5: weekly checks, papers at rest | When the last stage wanted is done (section 3) |
| D3: the match modes | TW-947 |
| D4: the workshop | TW-908 |
| D6: a page for later | TW-909 |

---

## 11. Decisions for the owner

| # | Question | Recommended | Needed for |
|---|---|---|---|
| 1 | Start stage 1? | Yes. Then each stage in turn; 2 and 3 can swap | Everything |
| 2 | Deploy 2.0.0 now, or wait for the locked doors (TW-904)? | Now. The door fix makes 2.0.1, which gives the rollback something to go back from | TW-901, 907 |
| 3 | If the careful test player wins more than 35% once it opens locked rooms: move the band, or make the game harder? | Move the band. Harder only if the owner's own run felt easy. **Decided 30 December: moved to 31–51%.** Opening the doors was not what raised it | TW-921 |
| 4 | How often should a guardian win? (decision 2 in ROADMAP.md) | Against a careful player, 1 fight in 20 to 1 in 10 | TW-932 |
| 5 | May rest stop at 75% of health on Normal? (decision 1) | Keep it, unless the full run says it feels like a punishment | TW-922 |
| 6 | Which two phones? | The one that lost its view, and an iPhone | TW-914, 915 |
| 7 | Who can be watched, and who can join an evening? (decision 9) | One friend is a real beginning. It can be any time from now | TW-941, 942 |
| 8 | Two match modes or five? (decision 12) | After a month of counts | TW-947 |
| 9 | Which expansion, if any? | Ask at the end of stage 5 | Stage 6 |

---

## 12. Not in this plan

- **New foes, items, regions, heroes, guardians or modes** before stage 6.
- **Anything for strangers:** a front page, a trailer, app stores, load tests. That list stays in [RELEASE_CRITERIA.md](RELEASE_CRITERIA.md).
- **Recorded music, translation, accounts, progress kept on the server.**
- **What ROADMAP.md rejected** in its section 14: permanent power, login rewards, damage from darkness, harder by numbers alone, real-time pressure.
- **Wands and arts that stop charging at rest** (TW-803). The owner said no on 26 December.
- **Splitting `src/render/scene.ts` or joining the two engines for their own sake** (D-01, D-03).

---

## 13. Commands

The full list is in [ROAD_TO_DONE.md](ROAD_TO_DONE.md#11-commands). These are the ones the stages above need most, from `torchworn/` unless it says otherwise.

| For | Command |
|---|---|
| The nightly by hand (TW-902) | `gh workflow run torchworn-nightly.yml` |
| Walking and a fight, on Low (TW-911), from the repository root | `CHROMIUM=/path/to/chromium SPD_QUALITY=low node tests/torchworn_situations.js walk,fight` |
| Parts drawn (TW-913), from the repository root | `SPD_QUALITY=low node tests/torchworn_situations.js census` |
| What play has shown (TW-914) | `npx tsx scripts/playReport.ts` |
| 120 careful runs (TW-921) | `npx tsx scripts/balanceBand.ts --prefix NEWSEEDS` |
| Ways of spending gold, side by side (TW-931) | `npm run economy -- 12 --compare --jobs 2` |
| Guardians against every build (TW-932) | `npx tsx scripts/bossLab.ts sweep 10` |
| One hero alone (TW-934) | `npm run simulate -- --runs 120 --agent balanced --classes mage --prefix RUNE` |
| Who waited for what (TW-941) | `npx tsx scripts/partyReport.ts` |
