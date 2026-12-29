# Torchworn: the phases after 1.8

Written 28 December 2026 against 1.8.0 (`9c846b9e` on `main`, pushed). Five phases, from 1.8.0 to a finished 2.0. Contains spoilers.

**29 December: the owner narrowed 2.0 to the machine checks and their own decisions,** so the sittings of phase 9 come after it ([RELEASE_CRITERIA.md](RELEASE_CRITERIA.md)).

**Status, 28 December.** What needs no person and no device is built, on the branch `torchworn-1.9`: 8.2, 8.3, the fight pictures (9.6), 10.3, 10.6, most of 10.2 and 10.5, 12.4, and a draft of
12.1. Left are the sittings and devices of phase 9, what follows from them (10.7, 10.8, 11), the owner's decisions (12.2, 12.3), and the steps that need a yes: merge, tag, nightly, deploy, reports. Every merge, push, tag, restart and deploy, and marking
reports, still needs its own yes. What was approved on 27 December is in [ROADMAP.md](ROADMAP.md#18-what-to-do-next-and-why), section 18.

The numbers carry on from the earlier phase plan, a page kept outside this repository. What its phases 1 to 7 left open is taken up here, and its phase 8, "Finish", is phase 12. File names are relative to `shattered-dungeon/` unless they begin with `../`. "TW" numbers are the work items in the roadmap.

1. [Where 1.8.0 stands](#where-180-stands)
2. [What finished means](#what-finished-means)
3. [The phases at a glance](#the-phases-at-a-glance)
4. [Phase 8: Prove 1.8](#phase-8-prove-18)
5. [Phase 9: Play and measure](#phase-9-play-and-measure)
6. [Phase 10: Smooth on real hardware](#phase-10-smooth-on-real-hardware)
7. [Phase 11: Answer what was felt](#phase-11-answer-what-was-felt)
8. [Phase 12: Finish](#phase-12-finish)
9. [Beside every phase](#beside-every-phase)
10. [Decisions for the owner](#decisions-for-the-owner)
11. [What stays out](#what-stays-out)

---

## Where 1.8.0 stands

The game is complete: 25 floors in five regions, six heroes with twelve paths, five guardians, six endings, the Endless Depths and co-op for four as a beta. It needs
no more content. Almost everything known about it comes from test players and one laptop, so what is left is **proof, speed and tuning**.

| | Today | Source |
|---|---|---|
| Fast checks on 1.8.0 | Green | GitHub, 28 December |
| Nightly | **Has not run since 1.6.0.** That run failed one job of nine; both faults it found were fixed in 1.6.1 | GitHub, 28 December |
| Tagged versions | None | `git tag`, 28 December |
| People watched playing | None on record | [CURRENT_STATE.md](CURRENT_STATE.md) |
| Devices with benchmark figures | One laptop | [render-profile.md](render-profile.md) |
| Nine-foe fight on that laptop, Medium | 25 to 26 frames a second, 95% of frames within 67 to 83 ms | [render-profile.md](render-profile.md), 1.6.1 |
| Careful test player, Normal | 36 of 120 runs won, 30% (band 15 to 35%) | [CURRENT_STATE.md](CURRENT_STATE.md), 1.6.0 |
| Whole runs without a mouse | Five floors by keyboard, and again with speech, both played by a script. By one thumb: floor 1 | [access-runs.md](access-runs.md), 1.8 |
| Real co-op evenings on record | None. Waiting is recorded by cause since 1.8 | [ROADMAP.md](ROADMAP.md), TW-405 |
| Open player reports | 184, sorted into three lists that wait for approval | [open-reports-2026-12-28.md](open-reports-2026-12-28.md) |

**No balance or speed figure here was measured on 1.7 or 1.8.** Phase 8 renews the first kind and phase 10 the second.

## What finished means

This assumes 2.0 is **finished for the owner and friends**, in line with decision 11 (friends only). The 2.0 list in [RELEASE_CRITERIA.md](RELEASE_CRITERIA.md) was written for strangers and asks
for things nobody needs now, such as a front page and load tests. Phase 12 rewrites it to match this table.

| 2.0 is ready when | Proof | Phase |
|---|---|---|
| The owner has finished a full run by hand | One run from floor 1 to an ending, with notes | 9 |
| Friends enjoy it without help | Five watched, three with a finished run, more than half starting again unasked | 9 |
| Four friends can spend an evening in co-op | One five-floor session to its end, with waiting by cause | 9 |
| Someone who relies on access tools has played it | Their session, written up | 9 |
| It runs well on a computer and two phones | The targets of phase 10, and an hour on a phone without losing the 3D view | 10 |
| Every note from play has an answer | A change, or a written reason for none | 11 |
| It looks and sounds finished | The owner's yes on the rebuilt creatures and the 1.7 music | 9, 11 |
| No run can be lost or stuck | No open fault of that kind, 21,600 floors without a failure, one run moved between two devices | 12 |
| Origins are settled | REL-1 decided in writing | 12 |
| It can be left alone | Seven green nights, one deploy and one rollback from the written steps | 8, 12 |

## The phases at a glance

| Phase | Ships as | Size | Who | Needs |
|---|---|---|---|---|
| **8. Prove 1.8** | 1.8.2 | S | Claude; the owner approves | Nothing. Can start now |
| **9. Play and measure** | No release | M | The owner and friends; Claude writes up | The 1.8.2 tag |
| **10. Smooth on real hardware** | 1.9.0 | L | Claude; the owner measures | The 1.8.2 tag. Its phone work needs phase 9's figures |
| **11. Answer what was felt** | 1.9.x | M, repeated | Claude; the owner replays | Notes from phase 9 |
| **12. Finish** | 2.0.0 | M | Claude prepares; the owner decides | All of the above |

```
8 ─┬─> 9  play ──────┬─> 11 ─> 12
   └─> 10 speed ─────┘
```

9 and 10 run side by side, so waiting for a sitting doesn't stop the work. Sizes say how much changes, not how long it takes: **S** a few files, **M** one system, **L** several.

---

## Phase 8: Prove 1.8

**Goal:** a tagged 1.8.2 that every check has passed. **Size S · ships as 1.8.2.**

**Why first.** 1.7 and 1.8 were built and merged within hours of each other, and no nightly has seen either. Everything later is compared with this version, so it has to be clean and repeatable.

### Work

| # | What | Where | Checked by |
|---|---|---|---|
| 8.1 | **Get the nightly green on 1.8** (TW-002), then keep it green seven nights in a row. The picture job may complain: its reference pictures are older than 1.7, which changed marks, badges and four creatures. Look at each difference before accepting it | `../.github/workflows/torchworn-nightly.yml`, `../tests/visual-baselines/torchworn/` | Nine jobs of nine; the weekly fuzz green too |
| 8.2 | **Finish the one-thumb run** (TW-304): floors 2 to 5 of the recorded win, and fix what blocks it | `../tests/shattered_access_run.js` with `THUMB=1`, `scripts/accessRuns.ts` | The run is won with single taps, and `access-runs.md` says so |
| 8.3 | **Turning the view by thumb** takes the Menu and a scroll. Offer one button outside it, if there is room at 390 px | `src/ui/App.tsx`, `src/ui/hud.css` | 44 px high, covers no tile that matters, the phone scripts pass |
| 8.4 | **Read the new balance figures.** 1.7 and 1.8 weren't meant to change fights. Compare wins, deaths by floor and floor 21 with 1.6.0 | The nightly's win band and sweep | Still inside 15 to 35%. A gap under 12 points is noise |
| 8.5 | **Mark the open reports** from the three lists, once each list is approved. The seven newer than #2784 are at the end of list 1 | [open-reports-2026-12-28.md](open-reports-2026-12-28.md), `../fetch_feedback.py` | Every report has a state and a reason |
| 8.6 | **Make the first tag** (TW-001): a release candidate, then `torchworn-v1.8.2`. The release workflow has never run, so its first run is a test of the workflow too | `../.github/workflows/torchworn-release.yml`, [RELEASE.md](RELEASE.md) | `npm run check:release` green on the tagged commit |
| 8.7 | **Clear the workshop** (TW-006). See below | `git worktree list`, `git branch` | At most three branches left, each with a purpose |
| 8.8 | **Bring the papers up to date.** See below | `docs/` | No page describes an older version as today's |

**8.7 in detail.** The worktrees for 1.6.1, 1.7 and 1.8 hold nothing that isn't on `main`, and two more point at folders in `/tmp`. Seven branches are merged and can go: `torchworn-1.6.1`, `torchworn-1.7`,
`torchworn-1.8`, `torchworn-ci-fixes`, `torchworn-floater-overlay`, `torchworn-performance-measurements` and `torchworn-render-perf`. `torchworn-merge-origin` has only a merge commit of its own.
**`torchworn-content` is the one to look at:** three commits from 23 December aren't on `main`. Two are speed fixes (no redraw of the page on every frame, and a camera turn that updates only
the walls in the way). 1.6.1 has changes with the same aim, so compare them, then ask before deleting.

**8.8 in detail.**

- [CURRENT_STATE.md](CURRENT_STATE.md) describes 1.6.1: replace it with the figures of 8.1 and 8.4.
- [TECHNICAL_DEBT.md](TECHNICAL_DEBT.md): D-02 is paid (`App.tsx` has 4,360 lines, and a test holds it under 4,500), and D-03 is down to 8,571 lines.
- [known-issues.json](known-issues.json): the plan for REL-6 is "keep each floor as its own record". `src/save/floorStore.ts` has done that since 25 December, and a long hold remains. Write down the real cause (10.3).
- [RELEASE.md](RELEASE.md) still says 60 bot runs a night. It is 168.

**Done when** seven nights are green, 1.8.2 is tagged, the thumb run is won, and the reports are marked. Phases 9 and 10 start at the tag; the count of nights goes on beside them.

**Main risk:** a red night starts the count again. **If it stalls:** tag on one green night plus `check:release`, and let the seven nights become a condition of 1.9.0 instead.

---

## Phase 9: Play and measure

**Goal:** answers from people and real devices to the questions bots can't settle. **Size M · no release.**

**Why now.** The first five questions in CURRENT_STATE's "What nobody knows" need a person or a device; the sixth, whether it can be finished by keyboard or by ear, still needs someone who relies on those tools.
Phase 11 changes only what this phase finds.

### Sittings

| # | Who | What | Settles |
|---|---|---|---|
| 9.1 | The owner | The four sittings of [hand-play-1.5.md](hand-play-1.5.md): floors 1 to 3 (15 min), floors 4 to 10 (40), one guardian in practice (15), a party of two (20) | Pace, fairness, the pack, how foes move |
| 9.2 | The owner | One full run from floor 1 to an ending, with play notes on | Length in minutes; whether the late floors hold up |
| 9.3 | The owner | A second listen to the 1.7 music: name each region from ten seconds, then hear the themes of Vex and Auric in their fights (TW-503) | Last time it was one region of five, and two themes were turned down |
| 9.4 | The owner | The four creatures rebuilt in 1.7, in play: Gilded Husk, Cistern Jelly, Cinder Herald, Cutpurse Shade (TW-501) | Whether the art pass can close |
| 9.5 | Five newcomers | 30 minutes each on their own device, with [play-session-sheet.md](play-session-sheet.md) (TW-003) | The first hour (TW-105), and whether they start again |
| 9.6 | The same five | Eight pictures of fights: what is about to happen, and what would you do? (TW-104) | Whether fights can be read. Goal: 80% right |
| 9.7 | Two to four friends | One five-floor evening in co-op, to its end (TW-405, TW-701) | Whether it fits an evening, and who waits for what |
| 9.8 | Someone who uses a screen reader, a switch or only a keyboard | From the title to floor 2, unaided. The three questions are at the end of [access-runs.md](access-runs.md) (TW-304) | What a script can't tell |

### Devices

| # | What | Record |
|---|---|---|
| 9.9 | **Run benchmark** in the performance panel, on a computer and two phones (TW-005) | The copied report, in the table of `hand-play-1.5.md` |
| 9.10 | One hour of ordinary play on one phone, without leaving the page. A Mali chip is best, since those lose the view (REL-4) | Picture lost or not, warmth, battery used |
| 9.11 | The first visit on a phone's own connection: time from the link to the first step (TW-603) | Seconds. The target is 10 |

### What Claude does

- Update `hand-play-1.5.md` for 1.8: the build to look for, the new music, the whole-room view and the kick marks.
- Find the eight fight pictures. The roadmap says the test is made, but no file for it turned up in the repository on 28 December. If it is lost, make it again from fixed seeds.
- After the co-op evening, run `npx tsx scripts/partyReport.ts` on the server's save folder. It prints waiting by cause and how often each mode was started.
- Write one page for each session in `docs/sessions/` (new): facts apart from guesses, no names.
- Turn each finding into one line: what was felt, how many people felt it, the change it points to, and which phase takes it.

**Done when** each question on the hand-play page has an answer, three devices have figures, five newcomer sessions and one co-op evening are written up, and the top three findings each have a work item.

**Main risk:** it slips. It has been the next step since 24 December, and no session is on record. **If it stalls:** play floors 4 to 10 and do the phone hour. Those two decide the most about phases 10 and 11. One friend is a real start; five is the
goal. Phase 10 goes on meanwhile.

---

## Phase 10: Smooth on real hardware

**Goal:** a steady 30 frames a second in the worst fight on the owner's laptop, and an hour on a phone. **Size L · ships as 1.9.0.**

**Why now.** The laptop misses its targets today, so there is work to do before any phone reports. It touches the drawing code and phase 11 mostly the rules, so the two can overlap.

### Targets

| | 1.6.1, Medium | Target for 1.9.0 |
|---|---|---|
| Fight with nine foes | 24.6 to 26.1 frames a second | At least 29 |
| The same, 95% of frames within | 67 to 83 ms | 36 ms |
| Walk | 26.5 frames a second | At least 29 |
| Stairs within a region | 125 to 281 ms | 250 ms for 95% of them |
| Into a new region | 309 ms | 500 ms (met) |
| Ordinary autosave late in a run | 2.4 to 3.3 ms | 8 ms at 30 frames a second (met) |
| Worst autosave | Holds the page 80 to 170 ms | No hold over 50 ms |
| First download before the title | 734 kB with gzip (1.8.0), 582 kB with Brotli (1.6.1) | First step within 10 s on a phone's connection |

The first figures are from one laptop (Intel HD 620, 1280 by 800), whose clock swings about twofold: compare builds taking turns, and trust counts over times. The frame and stairs targets are the 30-frame tier of
[performance-plan.md](performance-plan.md). The 50 ms limit on a single save is this plan's own.

### Work

| # | What | Where | Checked by |
|---|---|---|---|
| 10.1 | **Measure 1.8.2 first**, by situation, against 1.6.1: walk, fight, stairs, pack, shop, save | `../tests/shattered_situations.js` (`SPD_STATIC` compares two builds) | Three runs each, builds taking turns |
| 10.2 | **Why a fight stays uneven on Low.** 1.6.1 made Medium faster but not Low: 31 to 32 frames a second, against 34 on 1.6.0, and 95% of frames within 67 ms in both. The average is near 30 and the pace isn't, so find what makes single frames long. Take a profile at both settings before touching effects | `SPD_PROFILE=...` on the same script; `src/render/scene.ts`, `src/render/actorFrame.ts` | The largest cost has a name and a figure |
| 10.3 | **Shorten the worst autosave** (REL-6). Floors are already separate records, so profile what still runs in one go: copying, fingerprinting or the backup. Then spread it over several quiet moments | `src/save/floorStore.ts`, `src/save/storage.ts`, `src/core/engine.ts` | The save situation at floor 25; every old save still loads; a page closed halfway keeps the last whole save |
| 10.4 | **Fix the largest cost of a step, then of a fight,** one at a time, measuring after each | As 10.2 finds | Before and after in `render-profile.md` |
| 10.5 | **Let Auto graphics aim for a steady 30** where 60 is out of reach. On 26 December, 75% resolution gave a third more frames on this laptop. That is the first lever if 10.2 finds the graphics chip is the limit. **And let it change level without a standstill** (REL-20): lowering from High to Medium in play held the page for 8 to 9 s on 28 December | `src/render/autoQuality.ts`, `src/render/graphicsQuality.ts` | The change is visible in the panel; it doesn't bounce between settings; no frame over 200 ms when the level changes |
| 10.6 | **Draw less while nothing moves** (TW-505). A turn-based game mostly waits | `src/render/framePacer.ts`, `src/render/scene.ts` | The torch still flickers; battery used in an hour, before and after |
| 10.7 | **The lost view on Mali phones** (REL-4). Needs 9.10. Note memory, textures and context losses each minute on the phone itself | `src/render/mobileGpu.ts`, `src/render/resourceMemory.ts` | One hour without a loss, or a known limit in writing |
| 10.8 | **The first visit**, if 9.11 is over 10 s: load what the title needs first, the rest while a hero is chosen (TW-603). Moving the rules engine alone brings no step forward ([TECHNICAL_DEBT.md](TECHNICAL_DEBT.md), D-11) | `vite.config.ts`, `src/gameNightEntry.tsx` | `tests/bundle_size.test.ts`, and the same phone again |
| 10.9 | **Carry on splitting `scene.ts`** where the profile leads, never for its own sake (D-03) | `src/render/scene.ts` | Draw calls no higher |

**Rules for this phase**

- A change that saves nothing measurable is taken out again.
- Nothing may hide or reveal more than before: fog, marks and outlines stay the same at every setting.
- New reference pictures come with the change that needs them, never later.
- If 10.3 changes how a run is stored, raise `SAVE_VERSION`. That is allowed in a minor version, and an older build must refuse the save politely.

**Done when** the laptop meets the table, both phones hold 30 frames a second after 30 minutes, one keeps the view for an hour, and the release checks are green on 1.9.0.

**Main risk:** the phone fault can't be repeated here. **If it stalls:** after two honest tries, start that chip on a lighter setting, write it down as a known limit, and move on. The laptop's targets don't wait for the phones.

---

## Phase 11: Answer what was felt

**Goal:** each thing a person noticed gets one change, or a written reason for none. **Size M, repeated · ships as 1.9.x.**

**Why now.** It needs phase 9's notes. Bots have tuned this game for weeks, and what they still disagree with is small. From here a person's note outranks a bot's figure.

### How each change is made

1. Take the note that hurt most.
2. Make **one** change, the smallest that could answer it.
3. Play 120 careful runs before and after on fresh seeds. Under 12 points apart is noise.
4. The person who gave the note plays that part again.
5. Keep it, or take it back. Write down which.

If a change alters what the same floors do, raise `RULESET` in `src/core/versions.ts`; if it alters the floors, raise `GENERATION`. Older run codes and boards are then marked as from another version, so gather such
changes into one release.

### If play shows this

| If play shows | Then | Where |
|---|---|---|
| No fight before floor 6 needed thought | More guard-and-caster groups on floors 4 and 5 | `src/core/companies.ts` |
| A fight felt long or unfair | Take back one step of the late foes' strength | `src/core/lateFoes.ts` |
| Nobody used a keg, a drop or a door on purpose | Make the chance easier to see before adding more of it (TW-403) | `src/ui/turnPreview.ts`, `src/render/scene.ts` |
| Nobody could say what a guardian wanted | Clearer marks for its second attack | `src/core/bossScripts.ts` |
| The guardians were too kind | A quicker rhythm, for heroes with good gear only (decision 2) | `src/core/bossScripts.ts` |
| Everybody took the floor's offer near the stairs, or nobody saw it | Raise its cost, or say it louder, once | [ROADMAP.md](ROADMAP.md#what-each-answer-leads-to), section 18 |
| Floors 1 to 3 felt like school | Turn the lessons off after a first finished run | `src/ui/contextTips.ts` |
| A region's music or a theme still doesn't fit | One more try each, then the owner chooses or it stays | `src/audio/sound.ts`, `src/audio/guardianVoices.ts` |
| Waiting took over a quarter of a party's evening | Fix its main cause first (TW-701) | `src/core/coopEngine.ts` |

### Leads from the bots

Follow these **only where a person felt the same thing**. The figures are from the nightlies of 1.5.1 to 1.8.0; each row says which where it matters.

| Lead | What the bots showed | First step |
|---|---|---|
| **Floors 21 and 22** | On 1.8.0 a typical run takes 137 damage on floor 21 and 342 on floor 22, against 89 on floor 19. The sweep before, with other dungeons, had its peak on floor 21 (305). The target is a step of at most 1.5 times between ordinary floors | Look at which foes arrive together, before touching health or damage |
| **The room** | It makes 2% of kills on 1.8.0 (3.3% on 1.5.1); the goal is 10 to 15% | Ask whether people saw the chance. 1.7 marked where to kick from, but the test players don't look at marks |
| **Gold** (TW-302) | In an early test of 12 runs, spending nothing won as often as spending well | Compare spending styles on 1.8: `npx tsx scripts/economy.ts --compare`. Then three real offers per merchant |
| **The dark** (TW-401) | The torch is out for 1% of turns | Measure a stealthy style beside the others, then give most floors one place where creeping is plainly better |
| **The Runecaster** | Won 2 of 20 in the last band, too few to judge | 120 runs of her own before any number moves (TW-301) |
| **Dungeon `N361-9`** | Killed 16 of 18 runs on floors 6 and 7 (1.6.1) | It is hard rather than unfair ([balance-report.md](balance-report.md)). Leave it unless a person meets one like it |

**Done when** every note has a change or a reason, the careful test player still wins 15 to 35% of 120 runs, every hero is within 12 points of the average, and the owner has replayed each part that changed.

**Main risk:** tuning without end. **If it stalls:** at most three rounds. What is left after the third goes on a list for after 2.0.

---

## Phase 12: Finish

**Goal:** a 2.0.0 that can be left alone. **Size M · ships as 2.0.0.** From here on only faults are fixed.

| # | What | Where | Checked by |
|---|---|---|---|
| 12.1 | **Rewrite the 2.0 list for friends**, from the table under [What finished means](#what-finished-means), and move the rest to "if it ever goes public" | [RELEASE_CRITERIA.md](RELEASE_CRITERIA.md) | The owner agrees with every line |
| 12.2 | **Settle origins** (REL-1, TW-601): the weapon and strength numbers that match Shattered Pixel Dungeon's, 16 shared names the audit leaves to the owner, and whether the code gets compared. The repository is public under GPL-3 with credit, so this matters without a launch | [origins.md](origins.md) | The owner's decision, in writing. New numbers mean 120 runs first |
| 12.3 | **Choose the competitive modes** (TW-704) from a month of counts. The month starts when friends play on a server running 1.8, so note that day | `scripts/partyReport.ts`, `src/core/competitive.ts`, `../games/shattered.py` | No mode is left that nobody plays. Rooms and boards of a retired mode end cleanly |
| 12.4 | **List every rule** as shared by solo and co-op, or different on purpose (TW-305) | `tests/one_dungeon_two_engines.test.ts`, a new page in `docs/` | Each shared rule has a line in the test |
| 12.5 | **Move one run between two real devices** by file, both ways (TW-103) | Settings; `src/save/transfer.ts` | The same floor, pack and turn on the other side |
| 12.6 | **One deploy and one rollback** from the written steps alone (TW-604) | [RELEASE.md](RELEASE.md) | The rollback takes under ten minutes. Fix the page wherever it was wrong |
| 12.7 | **Answer every open report** | The inbox | None without a reason |
| 12.8 | **The full gate on one commit**, 21,600 floors, the 31-minute reconnect test, then seven green nights | `npm run check:release`, `scripts/validateFloors.ts`, `scripts/network-soak.ts` | No failure, and no open critical or high issue |
| 12.9 | **Tag 2.0.0**, with notes in plain words and a list of known limits. Co-op stays a beta unless 9.7 went well | `CHANGELOG.md`, [known-issues.json](known-issues.json) | Version, tag and served build agree |
| 12.10 | **Set the resting state:** a weekly check in place of the nightly, fixes only, and no new feature without a new plan | `../.github/workflows/torchworn-nightly.yml` | Written at the top of the roadmap |

**Done when** every line under [What finished means](#what-finished-means) has its proof.

**Main risk:** the month of counts (12.3) is the one wait that can't be shortened. **If it stalls:** freeze all five modes as they are, ship 2.0, and choose later. Unplayed modes cost upkeep, not players.

---

## Beside every phase

- **One rule moves** into `src/core/actions/`, with a line in `tests/one_dungeon_two_engines.test.ts` (TW-305). `engine.ts` has 6,834 lines and `coopEngine.ts` 7,219, more than when the roadmap was written. A good first one is `updateBounty`:
  both engines pay out a floor bounty with almost the same 20 lines. `updateAbyssalContract` and `pickupItemsAt` come after it.
- **Reports are read** as they come. A fault that loses a run goes before everything else.
- **`TODO #n` notes** on finished work are reworded when the file is touched. 92 lines are left (D-13).
- **Each release** goes by [RELEASE.md](RELEASE.md), and a person plays three floors where something changed.

## Decisions for the owner

| # | Question | Recommended | Needed for |
|---|---|---|---|
| 1 | Start phase 8? | Yes. It is small, and everything else compares with it | 8 |
| 2 | Is "finished for friends" the right 2.0? | Yes, as this page assumes | 12 |
| 3 | Approve the three lists of reports? | Lists 1 and 2 as they stand. List 3 is a matter of taste | 8.5 |
| 4 | Who can be watched, and who can join a co-op evening? (roadmap decision 9) | Start with one friend; aim for five | 9 |
| 5 | Which two phones? | One of them with a Mali chip, if there is one | 9.9, 9.10 |
| 6 | May rest stop at 75% of health on Normal? (roadmap decision 1) | Decide after sitting 9.1. It has been in the game since 1.3 | 11 |
| 7 | How hard should guardians be? (roadmap decision 2) | Decide after the guardian sitting. The bots lose about 1 fight in 100; the roadmap wanted 1 in 10 | 11 |
| 8 | Weapon numbers and item names close to the original's: keep or change? (REL-1) | Keep, with the credit already given, unless a code comparison finds copied parts | 12.2 |
| 9 | Two competitive modes instead of five? (roadmap decision 12) | After a month of counts | 12.3 |

**What 2.0 can't claim without people:** that newcomers get past the first floors, that four friends can finish an evening, or that it works for someone who relies on access tools. If nobody can be found, ship it as 1.9.x and say so. The number 2.0 should mean
that people have played it.

## What stays out

New foes, items, regions, heroes, guardians or modes. The large co-op rework (TW-702). A public page, a trailer and load tests for strangers (TW-604 beyond 12.6, TW-605). Chasing a bot's target that nobody has felt.
A copy of progress on the server. Translation and recorded music. The reasons are in [ROADMAP.md](ROADMAP.md#14-deferred-and-rejected), section 14.
