# Torchworn: roadmap

Written 2026-12-24 against `torchworn-content` at `5fb1ba2` (1.1.0). **Updated 27 December: everything up to 1.5.0 is on `main` and pushed,** and the game is for friends, not the public.
The scores and the sprint page of 24 December are in the git history. Sections 1 to 6 keep the picture of that day. **What is left until Torchworn is done, in order, is in [ROAD_TO_DONE.md](ROAD_TO_DONE.md)** (29 December); section 18 is how it got there. Each stage needs the owner's go-ahead.

| Read this | For |
|---|---|
| [CURRENT_STATE.md](CURRENT_STATE.md) | What was run, what is weak, and what nobody knows |
| [TECHNICAL_DEBT.md](TECHNICAL_DEBT.md) | What the code owes |
| [QUALITY_STRATEGY.md](QUALITY_STRATEGY.md) | Tests, gates and measured targets |
| [RELEASE_CRITERIA.md](RELEASE_CRITERIA.md) | What must be true before a release |
| [phases-after-1.8.md](phases-after-1.8.md) | The next five phases, from 1.8.0 to 2.0, in detail. A proposal until the owner approves it |
| [roadmap-after-2.0.md](roadmap-after-2.0.md) | **What comes after 2.0.0, in six stages.** Newer than this page about what to do next |

Contains spoilers.

## Contents

1. [Executive summary](#1-executive-summary)
2. [What Torchworn is](#2-what-torchworn-is)
3. [Strengths and weaknesses](#3-strengths-and-weaknesses)
4. [Stages at a glance](#4-stages-at-a-glance)
5. [Dependencies and critical path](#5-dependencies-and-critical-path)
6. [Quick wins and larger investments](#6-quick-wins-and-larger-investments)
7. [Work items](#7-work-items)
8. [Systems that should meet](#8-systems-that-should-meet)
9. [Existing decisions, challenged](#9-existing-decisions-challenged)
10. [Architectural decisions](#10-architectural-decisions)
11. [Performance strategy](#11-performance-strategy)
12. [Content strategy](#12-content-strategy)
13. [Risks](#13-risks)
14. [Deferred and rejected](#14-deferred-and-rejected)
15. [After the public release](#15-after-the-public-release)
16. [The 20 most valuable tasks](#16-the-20-most-valuable-tasks)
17. [Decisions for the owner](#17-decisions-for-the-owner)
18. [What to do next, and why](#18-what-to-do-next-and-why)
19. [How this fits the older plans](#19-how-this-fits-the-older-plans)
20. [The gameplay plan](#20-the-gameplay-plan)

---

## 1. Executive summary

Torchworn is a complete game that has hardly been watched being played. It has 25 floors in five regions, six heroes with twelve paths, five staged guardians,
six endings, co-op and competitive modes. It also has unusually good machinery for a project this size: a deterministic engine, about 1,570 tests, a floor validator and
fourteen kinds of test player.

**It doesn't need more content.** One full run already places about two thirds of the roughly 300 kinds of thing in the game. What it needs, in order:

1. **To be seen by people.** No observed session is on record. Almost every figure in the plans comes from bots.
2. **To be landed.** `origin/main` is 121 commits behind, no version is tagged, the nightly has failed four days running on old code, and the 1.1.1 fixes exist only as
   uncommitted files.
3. **A better shape.** Danger comes late and in jumps, and guardians are the safest floors of all.
4. **Choices that matter.** Hoarding gold wins as often as spending it. A long run fills every talent path.
5. **Its own idea, used.** Light is the game's name and its best idea, yet the safest way to play is to keep the torch lit and never think about it.

The plan has seven stages. **Public release comes after the fifth.** Co-op stays in as it is, labelled beta, and its large rework waits until people are known to play it.

**Next:** the owner plays it by hand while look and sound are built (section 18). The gameplay plan of section 20 is built and on `main`.

---

## 2. What Torchworn is

> **You carry the only light down into a place that forgets whatever the dark covers.**

The story already says this: what the First Flame lit was remembered, and what lies in the dark is lost. That one idea should decide what belongs in the game.

| Pillar | In play | Test for any feature |
|---|---|---|
| **Light is a decision** | Being seen, seeing, oil and calm pull against each other | Does it change when a player raises or douses the flame? |
| **The dark is uncertain, never unfair** | It hides, unsettles and tempts. It never drains health, and every marked attack can be escaped | Can the player explain afterwards what happened? |
| **The room is a weapon** | Water, oil, gas, fire, ledges and foes all act on each other | Could someone tell a story about it? |
| **Every step is yours** | Turn-based, with no clock. What is about to happen is shown | Does the player know enough to choose? |
| **Loss teaches** | Runs end; knowledge stays; no power is carried over | Does the next run start wiser, not stronger? |

**Look:** a small warm circle in a cold, wet, heavy place. Amber means safety and is earned. Bright colour is kept for facts of play. **Sound:** you hear what you can't see. Silence
is part of the score.

### Does each system serve this?

| System | Fit | Note |
|---|---|---|
| Light, darkness, sanity, The Hollow | Core | Well built and rarely met (TW-401) |
| Senses, noise, searching foes | Strong | Turns light and sound into tactics |
| Elements, terrain, kicks | Strong | Behind at most 3% of kills (TW-403) |
| Signs, echoes, strange rooms | Strong | Read by light; shows the story in play |
| Guardians | Strong in design | Can be ignored from a distance (TW-204) |
| Oil | Strong idea | Plentiful for ten floors, then short (TW-402) |
| Hunger | Fair | The one true clock. Keep it quiet |
| Merchants, services, gambling, salvage | Mixed | Many ways to spend, few that matter (TW-302) |
| Properties, runes, enchantments, charms, pacts, legendaries | Mixed | Six kinds of bonus on gear. Merge before adding |
| Omens, challenges, Ascension | Mixed | Three ladders for one purpose |
| Five competitive modes | Weak | They switch most of the above off |

---

## 3. Strengths and weaknesses

| Strengths | Weaknesses |
|---|---|
| Rules separate from the picture, deterministic, and replayable | Almost no evidence from people or real devices |
| Hard safety rules that tests enforce: marks are exact, floors can be finished | Danger is uneven by floor; guardians rarely threaten |
| A story and a mechanic that are the same idea | The mechanic can be ignored |
| Local, private, offline-friendly, no accounts | Progress lives in one browser, with no backup |
| One interface design system since 1.1.0 | A relic can be chosen for the whole run by one stray tap |
| Honest records: the project's own documents list what is broken | Rules written twice; features tested without being reachable |
| Fast: a turn takes about a millisecond | Work piles up unmerged, in many worktrees |

---

## 4. Stages at a glance

Older plans already use the numbers 9 to 27 for phases, so these are called stages. Sizes compare scope only: **S** a few files, **M** one system, **L** several systems,
**XL** a core assumption in both engines.

| Stage | Release | Promise to the player | Older phases | Size |
|---|---|---|---|---|
| **0. Land and listen** | 1.1.1 | What is in the dungeon can be seen and used | 9 | S |
| **1. Clear and safe** | 1.2 | Clearer, kinder, and safe to put down | 10, 11, 23, 19 (Explore) | L |
| **2. The descent bites** | 1.3 | Danger builds, and guardians matter | 12, 13, 19 (rest) | L |
| **3. Choices and heroes** | 1.4 | Fewer things, bigger choices, six real heroes | 14, 15, 24 | L |
| **4. The dark and the room** | 1.5 | Putting out the torch is a plan | 17, 20, 21 | L |
| **5. Look, voice and story** | 1.6 | It looks, sounds and reads like one thing | 18, 22, 27 | L |
| **6. Open the doors** | none | For friends only (decision 11): credits and a cap on rooms, both built. The rest is not planned | (new) | done |
| **7. After release** | 2.x | Better together, and steady care | 16, 25, 26 | L–XL |

**How the brief's twelve phases map here:** 0 → stage 0. 1 → stage 2. 2 → stage 4. 3 → stage 5. 4 → stage 1, with access in 3. 5 → stage 3. 6 and 7 → stage 4, with story in 5.
8 → stage 7. 9 → in every stage, finished in 6. 10 → stage 6. 11 → stage 7.

**Why the order differs from the brief.** Clear and safe comes before combat because it answers what players wrote, carries little balance risk, and protects progress. The curve comes before
economy, classes and darkness because all three are tuned against it. Visual work comes after them because the largest visual risk is unmeasured performance, not looks.

**Where this differs from the earlier plan, now `release-1.2-spec.md`:** the dark now comes before co-op. It is what makes this game unlike others. Co-op is the largest job in the plan, and nobody has counted who plays it.

---

## 5. Dependencies and critical path

```
TW-001 land 1.1.1 ─> TW-002 nightly ─┬─> TW-101 Explore ─> TW-102 safe choices ─> TW-103 safe progress ─┐
        │                            └─> TW-107 prompts out of App.tsx ─^                               │
        ├─> TW-004 notes, baseline ─> TW-003 WATCH PEOPLE ──┬─> TW-104, 105 (clarity, first hour) ──────┤
        │                                                   v                                           v
        │              TW-201 warnings ─> TW-202 floor roles ─> TW-203 rest ─> TW-204 guardians ─> [1.3 settled]
        │                                                                                               │
        │                              ┌────────────────────────────────────────────────────────────────┤
        │                              v                                                                v
        │            TW-301 fair classes ─> TW-302 pack ─> TW-303 paths        TW-401 dark ─> TW-402 oil, TW-403 room, TW-404 cast
        │                                                                                               │
        ├─> TW-005 real devices ───────────────────────────────> TW-505 steady phone ──> TW-501 look ───┤
        └─> TW-601 origins and licence (start now) ───────────────────────────────────> [2.0 public] <──┘
                                                                                             │
                                                                               TW-701 better together
```

**Critical path:** 001 → 004 → 003 → 201 → 202 → 203 → 204 → 401 → 2.0.
**Can start at any time:** 005, 107, 601. They have long lead times or block nobody.

---

## 6. Quick wins and larger investments

**Quick wins** (each S, no change to balance)

| | Item | In |
|---|---|---|
| 1 | Land the finished 1.1.1 fixes: visible stations, one daily, larger text, browser asked to keep saves | TW-001 |
| 2 | Split the nightly so one failure hides nothing | TW-002 |
| 3 | Relic, edge and path choices ignore the first 400 ms and need a labelled button | TW-102 |
| 4 | Show the path's real name. Everyone with a path sees the wrong one today | TW-102 |
| 5 | Rename the "Chain Grovekeeper", which looks like a slip from an earlier rename | TW-102 |
| 6 | Show the Pit Fighter's combo, which is invisible | TW-301 |
| 7 | Say what rest will cost before it starts | TW-203 |
| 8 | Stop the game's own card naming all five regions, when the game keeps its depth a secret | TW-105 |
| 9 | Stop the backpack jumping when Salvage is tapped (#2792) | TW-102 |
| 10 | Replace the guessed run times ("55–75 min") with measured ones | TW-004 |

**Larger investments:** safe progress (103), the curve and guardians (201–204), one set of rules for two engines (305), the dark (401), one art pass (501).

---

## 7. Work items

**P0** blocks everything after it. **P1** high impact. **P2** important. **P3** optional. **P4** experiment.

**Every item shares this definition of done**, and each adds its own line:

- Works through the real screen or command, not only in a unit test, in solo and co-op unless it says otherwise
- All gates in [QUALITY_STRATEGY.md](QUALITY_STRATEGY.md) pass on the commit; saves from every released version still load
- Runs still replay exactly; changelog written; a person has played it

*Files* are under `src/` unless they say otherwise.

### Stage 0: land and listen (1.1.1)

#### TW-001 Land 1.1.1 and bring `main` up to date
**P0 · size S · risk low · status: done long since, except the tag: no version of Torchworn is tagged**
- **Evidence:** worktree `game-night-finish` holds about 39 changed files and no commit. `origin/main` is at `252c872`, 121 commits behind. No git tag exists.
- **Problem:** finished work can be lost in one mistake, and every automatic check looks at an old game.
- **Solution:** finish its gates, commit, merge, push `main`, tag `torchworn-v1.1.1`.
- **Player benefit:** stations are visible and ask first, co-op combos fire, Explore walks round kegs, everyone gets the same daily.
- **Approach:** source first, bundle second, as in `RELEASE.md`. Drop the copy of its small fixes that sits in the main checkout. Add 1.1 saves to the fixtures.
- **Files:** that worktree; `tests/fixtures/saves`; `static/games/torchworn*`.
- **Accept when:** the tag, `main` and the served build id match. **Test:** full gates, all browser scripts, reconnect soak. **Performance:** `npm run perf` within budget.
- **Done:** the owner has played one floor of it.

#### TW-002 A nightly that tells the truth
**P0 · S · risk low · status: built; every job was green on 27 December. Seven green nights are still to come · needs: 001**
- **Evidence:** failed on 21, 22, 23 and 24 December. On the last two, floors, bots, modes and determinism were all skipped after a unit failure.
- **Problem:** a red light nobody believes. The checks that matter most never ran.
- **Solution:** one job per kind of check; limits in turns rather than seconds. The second win band is already gone on this commit.
- **Player benefit:** faults are found before players meet them.
- **Approach:** split `torchworn-nightly.yml`; give heavy tests less work rather than more time.
- **Files:** `.github/workflows/torchworn-nightly.yml`, `tests/enemy_moves`, `tests/feedback_2579_2580`.
- **Accept when:** seven nights without a false alarm, and a planted fault turns exactly one job red. **Test:** the planted fault. **Performance:** under 120 minutes in all.
- **Done:** someone is told when it fails.

#### TW-003 Watch people play
**P0 for stage 2 · S · risk: it keeps slipping · status: protocol written, never used · needs: 004; the owner to find people**
- **Evidence:** `player-experience-phase8.md` holds a protocol; no session is recorded anywhere.
- **Problem:** bots never get bored, confused or frightened, and never mis-tap. Nobody knows whether the curve, the dark or the story work on people.
- **Solution:** five newcomers for 30 minutes each on their own phones, two roguelike players for a full run, one co-op pair, and one full run by the owner.
- **Player benefit:** later work fixes what really bothers people.
- **Approach:** no help given; the same five questions afterwards; facts written apart from guesses. The sheet is on branch `torchworn-phase9`.
- **Files:** `docs/sessions/` (new).
- **Accept when:** five or more sessions are written up and this roadmap has been revised. **Test:** none. **Performance:** note device and any stutter.
- **Done:** the top three findings each have a work item.

#### TW-004 Play notes and a baseline page
**P1 · S · risk low · status: built (1.2), on `main` · needs: 001**
- **Evidence:** four commits not in `torchworn-content`. The notes can't yet say which hero was played or what killed them.
- **Problem:** a person's run can't be compared with a bot's, and run lengths on screen are guesses.
- **Solution:** merge it; add hero, path, difficulty, killer and minutes to each finished run.
- **Player benefit:** honest run lengths; notes stay on the device and are off by default.
- **Approach:** totals only, no seeds, names or dates. Ask again anyone who agreed to the older wording.
- **Files:** `ui/playNotes.ts` (that branch), `ui/playNotes.ts`, `scripts/`, `games/torchworn.py`.
- **Accept when:** a pasted note and the one-page report share the same columns. **Test:** `privacy_audit`. **Performance:** no measurable cost a turn.
- **Done:** a 1.1.1 baseline is saved.

#### TW-005 Numbers from real devices
**P1 · S · risk low · status: tool exists, never used on record · needs: the owner's phone and desktop, one mid-range Android**
- **Evidence:** every capture in `render-profile.md` comes from a software renderer. One phone GPU loses its context after about 15 minutes.
- **Problem:** no frame-rate, memory or heat target can be set or defended.
- **Solution:** the built-in benchmark at each quality, then one hour of real play.
- **Player benefit:** a phone that stays cool and doesn't reset.
- **Approach:** "Run benchmark" in the performance panel; log frame time, memory, battery and context losses each minute.
- **Files:** `render/benchmark.ts`, `render/autoQuality.ts`, `docs/render-profile.md`.
- **Accept when:** three devices are on record with a budget for each. **Test:** repeat each release. **Performance:** this is the baseline.
- **Done:** targets in QUALITY_STRATEGY.md are replaced by measured ones.

#### TW-006 Tidy the workshop
**P2 · S · risk: deleting unique work · status: open · needs: 001**
- **Evidence:** about 15 Torchworn worktrees, several with uncommitted files; ten or more overlapping plans.
- **Problem:** work gets built twice, lost, or tested against the wrong copy.
- **Solution:** check each worktree for unique work, then remove it with the owner's OK. Mark old plans as detail or history (section 19).
- **Player benefit:** none directly; fewer regressions. **Approach:** `git worktree list`, a diff of each against `main`. **Files:** docs, git.
- **Accept when:** each remaining worktree has a purpose. **Test:** none. **Performance:** none. **Done:** at most three active branches.

### Stage 1: clear and safe (1.2)

#### TW-101 Explore that keeps going
**P1 · M · risk medium · status: built (1.2), on `main` · needs: 001**
- **Evidence:** one press walks to one target. Measured: 38 presses a floor in the middle case, about 950 for a full run. The logic is written out three times in `App.tsx`.
- **Problem:** the most repeated action in the game is a chore.
- **Solution:** walk on until there is a reason to stop, and say the reason. In full darkness it only feels its way, six steps at a time.
- **Player benefit:** exploring flows; stops mean something. **Approach:** one `explore` action, and one pure function that returns the reason to stop.
- **Files:** `ui/App.tsx`, `core/exploration.ts`, `core/engine.ts`. Full rules: `release-1.2-spec.md` section 6.5 (named `roadmap.md` on `torchworn-1.1.1`).
- **Accept when:** under 10 presses on an empty lit floor; any tap stops it within one step. **Test:** 200 floors with no forbidden step or loop; pressing step by step and in one go give the same state; ranked replay matches; co-op with 200 ms delay.
- **Performance:** target search under 5 ms. **Done:** the owner has explored three floors with it.

#### TW-102 Nothing permanent by accident
**P1 · S–M · risk low · status: built (1.2), on `main` · needs: 001, helped by 107**
- **Evidence:** `RelicDraft.tsx:33` calls `onPick` straight from the tile. With full slots, one tap also gives up a held relic. `hud/HeroStatus.tsx:56` prints the path's internal id. Salvage grows into a longer button and opens a panel when tapped, so the layout jumps (#2792).
- **Problem:** the window opens as a guardian dies, when people are tapping fast.
- **Solution:** ignore the first 400 ms; tap to select, then a labelled button; "Decide later"; focus starts on the safe choice. Fix the wrong names, and keep the Salvage row the same size while it asks.
- **Player benefit:** no run is changed by a stray tap. **Approach:** one shared window for choices that last the run.
- **Files:** `ui/RelicDraft.tsx`, `ui/focusNav.ts`, `ui/ghostClick.ts`, `ui/hud/HeroStatus.tsx`, `ui/Modals.tsx`, `core/content.ts`.
- **Accept when:** 20 fast taps through a guardian's death choose nothing. **Test:** that, scripted in a browser, by touch and by keyboard. **Performance:** none. **Done:** every permanent choice uses the shared window.

#### TW-103 Progress that can't vanish
**P0 for slow storage, P1 for the rest · L · risk: import handles untrusted files · status: built (1.2), on `main` · needs: 001**
- **Evidence:** no export in the code; one earlier copy per slot; if storage takes over 7.5 s to answer, a fresh run opens and overwrites the old one and its backup (reproduced in a browser on 24 December); no guard for two tabs.
- **Problem:** a full descent is hours of play held in one browser.
- **Solution:** fix slow storage first; then the second tab; then export and import; then a second slot for short runs.
- **Player benefit:** a lost phone or a cleared browser doesn't mean starting again. **Approach:** export a named list of keys, never everything: some identify the device or a co-op seat. Refuse a file whole if any part is invalid.
- **Files:** `save/storage.ts`, `save/kv.ts`, `save/profile.ts`, `save/archive.ts`, `ui/resumeGate.ts`, `ui/SettingsModal.tsx`.
- **Accept when:** every interruption case keeps the run, and all test saves make the round trip. **Test:** delayed and full storage, killed page, two tabs, damaged and newer files.
- **Performance:** export under a second. **Done:** checked on one iPhone and one Android phone.

#### TW-104 Fights you can read
**P1 · L · risk: brighter kills the mood · status: every throw and the fire and frost wands show what they cover (1.2); a hard turn is summed up in the log; the whole-room view is built (1.7), and foes' badges no longer hide their health; the picture test is made and waits for five people · needs: 003 for the test pictures**
- **Evidence:** reports #2787, #2788 and #2790 were about reading a fight. No preview exists for where a throw's blast is cut off by walls (#2598).
- **Problem:** the rules warn fairly, but the picture doesn't always pass it on.
- **Solution:** an order of importance (marks, foes, hero, items, world); throw previews; a last-turn recap; a whole-room view.
- **Player benefit:** "I see what is about to happen and what I can do." **Approach:** dim the less important thing; don't brighten the other.
- **Files:** `render/scene.ts`, `render/combatPresentation.ts`, `ui/turnPreview.ts`, `ui/logView.ts`.
- **Accept when:** five people read eight fight pictures and get 80% right. **Test:** the same pictures on Low, in colour-vision modes and with reduced motion. **Performance:** no extra draw calls on Low. **Done:** the owner accepts the related reports.

#### TW-105 The first hour
**P1 · M · risk: bores veterans · status: 24 tips in a set order, one at a time (1.7; `scripts/firstHour.ts` shows what comes when); not yet tried on new people. The end screen already opens with the cause; the room card no longer names the regions (1.2) · needs: 003**
- **Evidence:** a newcomer meets hunger, oil, sanity, noise, elements, merchants and gear properties within a few floors. The room card names all five regions, though the game hides its depth.
- **Problem:** nothing decides what is taught when.
- **Solution:** a handmade order for a first run; meters appear when they matter; the death screen opens with one sentence of cause; "Go again" is the largest button.
- **Player benefit:** understands, and wants another go. **Approach:** a stated config option, so seeds still replay. Prefer a room that teaches to a card that explains.
- **Files:** `core/dungeon.ts`, `ui/contextTips.ts`, `ui/RunEnd.tsx`, `core/deathReport.ts`, `games/torchworn.py`.
- **Accept when:** four in five *new* people reach floor 3 unaided and can say what the torch does; over half start again unprompted. **Test:** first-run seeds pass the floor validator. **Performance:** none. **Done:** switched off by "I know the genre".

#### TW-106 Coming back
**P2 · M · risk low · status: built (1.2), on `main` · needs: 103**
- **Evidence:** a saved run opens straight into the dungeon, and saves hold no time.
- **Problem:** after a day away, a player lands in a forgotten fight.
- **Solution:** after an hour, a small card: where you are, what matters, who is near. It never costs a turn.
- **Player benefit:** pick up in 15 seconds. **Approach:** keep the time beside the run, not in it, so replays still match. **Files:** `save/storage.ts`, `ui/App.tsx`, `ui/Title.tsx`.
- **Accept when:** a tester acts sensibly within 15 s after a day. **Test:** the first tap only closes the card. **Performance:** no flash on resume (`torchworn_qol_browser.js`). **Done:** old saves count as a short break.

#### TW-107 Prompts and targeting out of `App.tsx`
**P2 · M · risk medium · status: done in 1.8 for `App.tsx` (4,360 lines, and a test holds it under 4,500): prompts, keys, gamepad and the row of offers have files of their own. The camera is out of `scene.ts` (`render/cameraRig.ts`), and so is the movement of figures (`render/actorFrame.ts`); 8,571 lines are left · needs: 001**
- **Evidence and problem:** each window has its own rules, which caused #2789 and keys moving the hero behind windows.
- **Solution:** one prompt host with one set of rules, and one targeting module. **Player benefit:** windows behave the same everywhere.
- **Approach:** move, don't rewrite; one kind of window at a time. **Files:** `ui/App.tsx`, `ui/Modals.tsx`, `ui/focusNav.ts`.
- **Accept when:** no window handles its own closing rules. **Test:** existing browser suites unchanged. **Performance:** no extra renders a turn. **Done:** `App.tsx` under 4,500 lines.

#### TW-108 Fail gently
**P2 · S · risk low · status: the page says what is saved and copies a report (1.2). Faults outside drawing show a bar with the same · needs: 001**
- **Evidence:** errors are reported only on a local address. The public site reports nothing.
- **Problem:** a crash on someone's phone is never known. **Solution:** one page that says the run is safe, shows the last saved turn, and offers "Copy report".
- **Player benefit:** trust. **Approach:** the player chooses to send it; no automatic upload. **Files:** `ui/CrashGuard.tsx`, `devDiagnostics.ts`.
- **Accept when:** a planted crash in render, rules and storage each reach that page. **Test:** those three. **Performance:** none. **Done:** a report names the build, not the person.

### Stage 2: the descent bites (1.3)

#### TW-201 Fair warnings for deep foes
**P1 · M · risk medium · status: built in 1.3 (heavy spine, palm strike; the harm rule is not automated) · needs: 003**
- **Evidence:** the Ember Stinger dealt 48% of damage on floors 21–24, with no warning, and led the causes of death in the 1.0.1 baseline (17 of about 90). Foes that mark their attacks do little damage; those that don't do most.
- **Problem:** the deadliest attacks can't be answered. **Solution:** the stinger raises its tail and marks a tile a turn ahead; the acolyte shows a stance; no crippling again until it wears off.
- **Player benefit:** hard, and fair. **Approach:** reuse the marked-move system. **Files:** `core/enemyMoves.ts`, `core/ai.ts`, `render/combatAnim.ts`, `core/content.ts`.
- **Accept when:** every foe behind over 10% of a region's damage has a warning, or a counter that works in the test room. **Test:** that rule, automated; 40 paired seeds. **Performance:** none. **Done:** the codex advice is true.

#### TW-202 A role for every floor
**P1 · M · risk: moves the win rate · status: built in 1.3 by spreading arrivals, floor 11 still jumps · needs: 201**
- **Evidence:** median damage is 143 to 193 a floor on floors 16–19, then 494 on floor 21 (1.0.1 baseline). A roster swap showed that new creatures arriving together cause the jump, more than the multiplier.
- **Problem:** calm, then a cliff. **Solution:** one table: arrival, build-up, spike, breath, guardian. New creatures arrive one at a time. First real spike on floor 3, and it can be walked round.
- **Player benefit:** danger rises, breaks and rises higher. **Approach:** weights in `dungeon.ts`; leave multipliers for last. **Files:** `core/dungeon.ts`, `core/ecology.ts`, `core/lateFoes.ts`, `core/encounters.ts`.
- **Accept when:** no ordinary floor costs over 1.5 times the one before; 30–40% of deaths come before floor 16. **Test:** 120 fresh runs; Hard; co-op spot check. **Performance:** none. **Done:** two people name a tense moment before floor 10.

#### TW-203 Rest that costs something
**P1 · M · risk: feels like punishment · status: built in 1.3 at 75% (60% on Hard); decision 1 is still the owner's · needs: 202**
- **Evidence:** 41% of bot turns are rest, 57% in region 5. Health at the end of nearly every floor is 94–100%.
- **Problem:** only a fight that kills can matter. Rest also burns 64% of the oil in region 5, and nothing says so.
- **Solution:** rest restores up to 75%; food, draughts, springs and camps go above. State the price before resting.
- **Player benefit:** healing finds are exciting. **Approach:** try 65, 75 and 85% in the simulator, then by hand. Health never falls because of it. **Files:** `core/engine.ts`, `core/coopEngine.ts`, `core/tuning.ts`, `ui/hud/`.
- **Accept when:** about one healing used a floor on floors 3–10, and the win band holds. **Test:** 120 runs a setting. **Performance:** none. **Done:** testers don't call it a punishment. If they do, drop it.

#### TW-204 Guardians worth fearing
**P1 · L · risk: shuts out ranged heroes · status: built in 1.3; the 8–15% target is not met on purpose, see descent-1.3.md · needs: 202, and 003 to confirm people also keep away**
- **Evidence:** 426 fights in the 1.0.1 baseline, none lost; 1–6% of marks hit. Earlier, 3 losses in about 1,040.
- **Problem:** the high points are the safest floors, because distance is safe.
- **Solution:** arena pressure on a hero who hangs back; a marked answer to the third identical attack; a beat before, a change at each stage, a finish that lands.
- **Player benefit:** the fights people talk about. **Approach:** data in the existing framework. Build Vex alone and play it first. **Files:** `core/bossScripts.ts`, `core/encounter.ts`, `core/bossStages.ts`, `core/encounterAftermath.ts`.
- **Accept when:** the careful bot loses 8–15% of fights from floor 10; ignoring marks does 30 points worse; no class is over 15 points from the average. **Test:** real run gear, not lab gear. **Performance:** arenas within the frame budget. **Done:** three people can say what each guardian wanted.

### Stage 3: choices and heroes (1.4)

#### TW-301 Measure heroes fairly, then sharpen them
**P1 · M · risk low · status: partial · needs: 204**
- **Evidence:** only the Bladedancer's bot uses weapon arts; six of twelve paths are never played; 20 runs a class can't rank anything. The Pit Fighter's combo is never shown.
- **Problem:** nobody can say which hero is weak. **Solution:** arts on for all, both paths, 120 runs a class. Rewrite the path cards; show the combo; one line per hero for its best turn.
- **Player benefit:** "my Nightblade run was nothing like my Vanguard run." **Approach:** measure before changing a number. **Files:** `sim/balanceBot.ts`, `core/content.ts`, `ui/hud/HeroStatus.tsx`, `ui/Modals.tsx`.
- **Accept when:** every class is within 12 points of the average. **Test:** the class table in the nightly. **Performance:** none. **Done:** one person plays three classes and describes them differently.

#### TW-302 Fewer things, better choices
**P1 · L · risk: players love their hoards · status: partial (two economy rounds; wand refills and dearer mending in 1.3; 1.4: two true duplicates merged and a find can be salvaged where it lies; 1.5: pouches, 14 more merged, nine slots, see items-1.5.md; merchant offers and what gold is worth are open) · needs: 204, decision 7**
- **Evidence:** 149 item templates. The pack is full on 27–38% of steps in the middle floors in economy runs. Spending nothing won 2 of 12, the same as spending well. Median purse at the end: 2,647.
- **Problem:** tidying instead of deciding. **Solution:** merge near-duplicates; one pouch for common supplies; three real offers per merchant; more purchases that change the *next* floors.
- **Player benefit:** a find is worth a pause. **Approach:** count what fills packs and what is never used, then cut. Turn removed items into gold on load. **Files:** `core/content.ts`, `core/inventoryRules.ts`, `core/economy.ts`, `core/merchantStock.ts`, `ui/MerchantModal.tsx`.
- **Accept when:** a full pack on under 15% of steps; spending well beats hoarding by 12 points; fewer items than before. **Test:** six spending styles, 120 runs each; no resale profit. **Performance:** saves get smaller. **Done:** old saves load.

#### TW-303 A path is a commitment
**P2 · L · risk: test load · status: built (1.4; a finished path closes the last tier of the others); class keystones are open · needs: 301, decision 3**
- **Evidence:** a class has 17 ranks to take and a level-27 hero has about 26 points, so a long run takes everything. Keystones are the same four for all heroes.
- **Problem:** a choice made both ways isn't one. **Solution:** finishing one path closes the top of the others. Then two class keystones at about level 18, two classes at a time.
- **Player benefit:** builds differ. **Approach:** old saves keep what they have. **Files:** `core/talentPaths.ts`, `ui/Modals.tsx`.
- **Accept when:** two heroes of a class at floor 20 share at most two thirds of their talents. **Test:** 120 runs a class. **Performance:** none. **Done:** two builds a class win.

#### TW-304 Playable by more people
**P1 · M · risk: takes room from the dungeon · status: built (12 px smallest text in 1.2; aids for solo runs in 1.4; aids in co-op, the offer before a first run and "Speak every turn" in 1.8). Whole runs by keyboard, also with speech, are on record in [access-runs.md](access-runs.md), played by a script; by thumb only floor 1 so far. Nobody who relies on these tools has tried it yet · needs: 102**
- **Evidence:** colour-vision modes, captions, reduced motion and larger text exist. Base text starts at 11 px, and contrast has not been checked as a whole. No full run by keyboard or screen reader is on record.
- **Problem:** help hidden in settings doesn't reach those who need it. **Solution:** 12 px smallest text on phones, 44 px main controls and checked contrast as defaults; a skippable first-launch choice; three aids fixed at the start of a run.
- **Player benefit:** more people can play. **Approach:** show less, rather than shrink. **Files:** `ui/theme.css`, `ui/hud.css`, `ui/accessibility.ts`, `core/types.ts` (aids in the config).
- **Accept when:** five floors can be finished by keyboard, by screen reader and with one thumb. **Test:** automated contrast and target-size checks. **Performance:** none. **Done:** someone who relies on these tools has tried it.

#### TW-305 One set of rules for two engines
**P1 · L, in small pieces across stages 1–4 · risk medium · status: 20 shared files; throws and shoves joined them in 1.4.1 and the softening of blows in 1.8, and `tests/one_dungeon_two_engines.test.ts` plays one scene in both engines: add a line there for every rule moved · needs: 002**
- **Evidence:** 6,356 and 6,597 lines side by side. Forge stations, runes and combos all worked in one engine and not the other.
- **Problem:** every fix has to be made twice, and sometimes isn't. **Solution:** move attack, death, stepping, rest and use of items into `core/actions/`.
- **Player benefit:** co-op stops missing things. **Approach:** one rule per change, each with a test that both engines agree. No rewrite. **Files:** `core/engine.ts`, `core/coopEngine.ts`, `core/actions/`.
- **Accept when:** a table lists every rule as shared or deliberately different. **Test:** parity tests; determinism; mode sweep. **Performance:** turn time within budget. **Done:** no new rule is ever added to one engine alone.

### Stage 4: the dark and the room (1.5)

#### TW-401 The dark is a place to go
**P1 · L · risk: stealth becomes the one right answer · status: partial (1.3: a torch steadies only so far, four foes fray the mind; 1.4: one harmless meeting on floors 4–7, the Sleepers on 42% of floors, "Seen from N" on the status strip; stealth not yet measured against other styles) · needs: 1.3 settled, decision 5**
- **Evidence:** The Hollow followed a hero once in 15 runs. It takes 33 to 48 unbroken dark turns. Surprise blows are 8% of hits.
- **Problem:** the best way to use the signature idea is to avoid it. **Solution:** show how far you see and are seen; one thing on most floors where creeping is clearly better; noise and putting out sconces as tools; one harmless early meeting; marked places where it comes sooner; a limit per run.
- **Player benefit:** choosing the dark is a plan. **Approach:** existing set pieces and numbers. No new meter, no damage from darkness. **Files:** `core/hollow.ts`, `core/sanity.ts`, `core/noise.ts`, `core/actions/darkness.ts`, `core/encounters.ts`.
- **Accept when:** surprise blows are 12–15% of hits; stealth wins within 8 points of other styles; turns a floor rise less than 10%. **Test:** the bot that refills late, added to the simulator; The Hollow never appears without a way to light. **Performance:** none. **Done:** two of three testers douse the torch unprompted.

#### TW-402 Oil that is always a question
**P2 · S · risk low · status: started in 1.3 (candles for oil on floors 4, 6 and 8) · needs: 203**
- **Evidence:** 1% of floors in region 1 are left with under one flask, 33% in region 4 and 43% in region 5.
- **Problem:** no decision, then no choice. **Solution:** move flasks from floors 3–10 to 11–20; never a floor without an early source of light; show "about two floors left".
- **Player benefit:** light is on the player's mind from the start. **Approach:** after the rest change, since rest burns most of it. **Files:** `core/loot.ts`, `core/lightPockets.ts`, `ui/hud/`.
- **Accept when:** the middle reserve is one to three flasks at every depth. **Test:** `scripts/economy.ts`. **Performance:** none. **Done:** no run in 120 ends in darkness it couldn't have avoided.

#### TW-403 The room is a weapon
**P1 · M · risk: clutters the screen · status: partial (1.3: a throw or bolt sets off a keg; 1.4: co-op warns whom fire, gas or a keg would catch, which it always hurt; a foe's card says where to stand for a kick; 1.7: the floor shows it) · needs: 104, decision 8**
- **Evidence:** a set-up is near in 26% of fights and ready in 3%. A keg is in view in 18% but beside a foe in 7%. Only a kick or fire sets one off.
- **Problem:** the best stories are there and nobody sees them. **Solution:** mark where to stand for a kick that drops a foe; set kegs off with a throw or a shot; one signature play per region.
- **Player benefit:** clever wins. **Approach:** one line, for the chosen target only. Move props; don't build rooms. **Files:** `core/actions/barrels.ts`, `core/elements.ts`, `ui/turnPreview.ts`, `sim/agents.ts`.
- **Accept when:** the room causes 10–15% of kills, and under 1 death in 20 is by one's own fire. **Test:** teach the bots to kick first. **Performance:** spreading fire within the turn budget. **Done:** four in five testers tell a story about a room.

#### TW-404 Each run draws a cast
**P1 · M · risk: thins a region · status: built (1.4; creatures and their set pieces; affixes, rooms seen lately and earlier encounters are not) · needs: 202**
- **Evidence:** nearly all 42 creature kinds counted appear in one full run; under two new kinds by run 10. A player who keeps dying by floor 10 can meet 4 of 13 encounters.
- **Problem:** everything is shown at once. **Solution:** the seed leaves out about a quarter of each region's creatures, affixes and events; recently seen rooms come up less; a few encounters move up to floors 6–10.
- **Player benefit:** the tenth run still surprises. **Approach:** weights only; seeded, ranked and weekly runs unaffected by history. **Files:** `core/ecology.ts`, `core/encounters.ts`, `core/roomTemplates.ts`, `core/dungeon.ts`.
- **Measured 24 December** (`scripts/castCount.ts`, 20 made runs): two full runs differ by 6.0 kinds of creature, were 1.3; a run shows 32.5 of 37, was 36.3. **The target below can't be met this way:** nearly every kind has still turned up by the second run, so nothing is new in the tenth. Only new content, or locking kinds away, would do that. Better target: two runs differ by five kinds or more. Balance, 120 paired runs (`CASTB-0` to `119`, balanced bot, Normal): 32 won without it, 26 with it (p 0.4), so no change that 120 pairs can show; the median run ended a floor or so earlier, also within noise.
- **Accept when:** three or more new kinds in run 10. **Test:** a count over 10 imagined players, 25 runs each. **Performance:** none. **Done:** two returning players say something surprised them.

#### TW-405 Honest co-op
**P2 · M · risk low · status: a beta. Waiting is recorded by cause since 1.8 (`npx tsx scripts/partyReport.ts` prints it), and the party reads its own figure at the end; no real session is on record yet · needs: 305 in part**
- **Evidence:** co-op difficulty and waiting time have never been measured. When every person has fallen, `games/torchworn.py` advances the bots with random numbers, even to a win. Wands didn't set off party combos.
- **Problem:** it isn't known to be good, and its results can be invented. **Solution:** measure waiting by cause; end a room on what happened; let wands set off combos; require round checks.
- **Player benefit:** less waiting, true results. **Approach:** small fixes only; the rework waits for TW-701. **Files:** `core/coopEngine.ts`, `games/torchworn.py`, `server/`.
- **Accept when:** waiting is reported by cause for one real session. **Test:** soak with reconnects; chaos test. **Performance:** commands under 25 ms at the 95th percentile. **Done:** labelled beta, with known limits listed.

### Stage 5: look, voice and story (1.6)

#### TW-501 One art pass
**P2 · L · risk: no natural end · status: twelve rebuilt in 1.6; the owner named 9 of 10 by outline (27 December) and marked four that still looked wrong, rebuilt in 1.7 (Gilded Husk, Cistern Jelly, Cinder Herald, Cutpurse Shade) · needs: 005, 505**
- **Evidence:** everything is modelled in code; no model file is used. The 44 creature kinds had automatic geometry checks, and the visual review was never finished. #2782 called goblins low quality.
- **Problem:** pieces from many rounds don't always look like one hand. **Solution:** a two-page style sheet, then a review of every creature at play zoom, ranked by how often it is met; rework the worst twelve.
- **Player benefit:** the place feels like one place, and foes are known by outline. **Approach:** stay procedural for architecture, props, water, fire and decals. Try **one** guardian made in Blender before deciding on more: figures with bending limbs are where code-built models are weakest. **Files:** `render/monsterModels.ts`, `render/models.ts`, `render/modelKit.ts`, `dev/gallery.ts`.
- **Accept when:** people name 9 of 10 common foes from outline alone. **Test:** gallery pictures before and after, same camera and light. **Performance:** triangles and draw calls no higher per floor. **Done:** stops at twelve; the owner approves the pictures.

#### TW-502 Weight in every blow
**P2 · L · risk: no natural end · status: all five steps built; on `main`, waiting for the owner to look · needs: 201**
- **Evidence:** `render/combatAnim.ts`; #2787. Every ordinary foe but the mimic was one rigid baked body, so the shared attack motions could only tilt and slide it: weapon and leg poses had nothing to turn. **Problem:** a bite and a slam can look alike, so the warning is lost. **Solution:** foes get moving parts, then their own wind-up, strike and recovery for the twelve met most; miss, block and dodge look different.
- **Player benefit:** reads the foe, not the label. **Approach:** one bone per part and one mesh per material (`render/foeJoints.ts`), so joints add no draw calls and every graphics preset can have them.
- **Steps:**
  1. [x] Joints, tried on the rats (bite), hound (pounce) and crab (pinch)
  2. [x] Wind-ups: the held "about to strike" stance uses the joints instead of one shared lean and pulse; every foe in reach takes it (only the first one did). Foes without joints keep the lean
  3. [x] The twelve: nine more, by how often they are met: skeleton, thief, chain warden; bat, brute, shaman; husk, monk, siren
  4. [x] Walking: a trot, a scuttle, a squash and a wingbeat in place of the shared waddle, and a real step for every foe built with legs. Robed foes and the spider, scorpion and golem still waddle
  5. [x] Reactions: hit, critical, block and miss differ by body; a blow stopped by a shield jars back; the dying go limp
  6. [x] Deaths (#2783, 1.6.1): the body tips inside a frame of its own and lies at the height its shape needs (`render/deaths.ts`). `dev/filmstrip.html` shows every foe's step, blow, hit and fall in a row of pictures
  7. [ ] The owner looks at all of it in motion. Falls: accepted for all eight shown (27 December)
- **Files:** `render/foeJoints.ts`, `render/combatAnim.ts`, `render/monsterModels.ts`, `render/models.ts`, `audio/combatFoley.ts`.
- **Accept when:** the blow, the sound and the number land together at both speeds. **Test:** `foe_joints`, `combat_feel`; side-by-side pictures from `dev/gallery.html?set=enemies&only=crab&attack=0.4` (add `&joints=0` for the old look). **Performance:** input is never held back; draw calls per foe no higher; reduced motion shows the stance but moves nothing. **Done:** stops at twelve.

#### TW-503 Voice of the deep
**P2 · M · risk: taste · status: five guardian themes and hints in 1.6. The owner named 1 region of 5 by ear (27 December) and turned down two themes, so 1.7 has new music for all five regions and new themes for Vex and Auric; both wait for a second listen · needs: ears**
- **Evidence:** swings measured near the background level before 1.0.3 raised them; nobody has judged it on two phones. Guardians share musical layers.
- **Problem:** correct sound, little identity. **Solution:** a short theme per guardian, hinted at on the floors before; the music leaves when the torch does; different distances sound different.
- **Player benefit:** hears danger and place. **Approach:** stay synthesised; listen for an hour first. **Files:** `audio/sound.ts`, `audio/mixer.ts`, `audio/guardianVoices.ts`.
- **Accept when:** someone names the region from ten seconds. **Test:** `dev/audio-lab.html`; loudness on phone speakers. **Performance:** no crackle at 4x slower CPU. **Done:** captions cover each new cue.

#### TW-504 A story you can follow
**P2 · M · risk: writing grows · status: 77 scenes, six endings; the journal opens on its questions, and giving the Crown back is hinted at from the Gaol on (1.7); delivery untested · needs: 003**
- **Evidence:** 61 of 67 simulated wins took the same ending. **Problem:** the idea is strong, and nobody knows if it gets through. **Solution:** one question per region; the journal opens on questions; three recurring people; one earlier hint that the Crown can be given back.
- **Player benefit:** can say what happened down there. **Approach:** the total word count may not rise. **Files:** `core/worldLore.ts`, `core/discoveryLore.ts`, `core/endings.ts`, `ui/journalPanels.tsx`.
- **Accept when:** after three runs, half of testers can say what light has to do with memory. **Test:** `validateContent`; the rule against revealing depth. **Performance:** none. **Done:** no text interrupts danger.

#### TW-505 A steady phone
**P1 · M · risk: cause unknown · status: recovery built · needs: 005**
- **Evidence:** context loss after about 15 minutes on one GPU; `scene.ts` `frame` is about 1,290 lines; nobody has measured what an idle frame costs.
- **Problem:** a turn-based game mostly waits, and still draws. **Solution:** a budget per device from TW-005; draw less when nothing moves; none behind full windows; take the camera and per-frame parts out of `scene.ts`.
- **Player benefit:** cooler, longer, no resets. **Approach:** measure, change one thing, measure. The flame must keep moving. **Files:** `render/scene.ts`, `render/autoQuality.ts`, `render/mobileGpu.ts`, `render/resourceMemory.ts`.
- **Accept when:** an hour on a mid-range phone with no lost context. **Test:** `torchworn_render_soak.js`, plus real devices. **Performance:** battery use at least 25% lower. **Done:** the budget is checked each release.

### Stage 6: open the doors (2.0)

**Not planned since 27 December 2026:** Torchworn is for friends (decision 11). The credits (601) and the cap on rooms (604) are built, and the nightly plays a floor in Firefox and
WebKit (602). The items stay here in case that changes.

#### TW-601 Its own name on everything
**P0 for a public release · M · risk: may force renames or rewrites · status: first reading done, see `origins.md`: 14 names replaced (1.2); credits and licences are in Settings; the weapon numbers match the original's and wait for the owner · start the reading now**
- **Evidence:** `games/torchworn.py` says "inspired by Shattered Pixel Dungeon", a GPL-licensed game. An originality pass was made on 7 December (`f718cb1`), and names on screen are mostly its own. The six classes and twelve paths still use that game's ids inside, and parts such as strength requirements, upgrade scrolls and several item names follow it closely. There is no licence file for this project.
- **Problem:** ideas are free to share, but copied text or code is not. Nobody has checked which is which, and only the owner can take advice on it.
- **Solution:** list every name, text, number table and formula that resembles the original; replace what isn't clearly its own; choose a licence; add a credits page with three.js, React, Socket.IO and the fonts.
- **Player benefit:** a game with its own face. **Approach:** reading first, since results may change stages 3 and 5. This is not legal advice. **Files:** `core/content.ts`, `core/types.ts`, `games/torchworn.py`, `static/fonts/OFL-*.txt`.
- **Accept when:** each listed item is marked own, common to the genre, or replaced. **Test:** a script that fails on a list of names not to use. **Performance:** none. **Done:** the owner has signed it off.

#### TW-602 Every browser, and pictures that don't drift
**P1 · M · risk low · status: Chromium only on record; a one-floor run for Firefox and WebKit is in the nightly (1.2; green on 27 December) · needs: 002**
- **Evidence:** no browser script runs Firefox or Safari's engine; `RELEASE.md` promises both. `torchworn_graphics_browser.js` is stale.
- **Problem:** support is claimed, not tested. **Solution:** one short run in Firefox and WebKit each night; 12 fixed pictures compared; repair or remove the stale script.
- **Player benefit:** works on an iPhone. **Approach:** WebKit on Linux is not Safari on a phone, so also try one iPhone by hand. **Files:** `tests/torchworn_browser.js`, workflows, `render/visualRegression.ts`.
- **Accept when:** both engines finish a floor. **Test:** itself. **Performance:** under 15 minutes. **Done:** the supported list is true.

#### TW-603 In by the first torch
**P1 · M · risk medium · status: about 1,012 kB compressed in one go; a test stops it growing past 1,030 · needs: 005**
- **Evidence:** torchworn.js 832 kB, three.js 134 kB, CSS 26 kB, all compressed. **Problem:** a first visit on a phone may be slow; it has not been timed. **Solution:** load the first region, then the rest while the player chooses a hero.
- **Player benefit:** playing in seconds. **Approach:** the bundle must stay usable offline through the service worker. **Files:** `vite.config.ts`, `gameNightEntry.tsx`, `static/sw.js`.
- **Accept when:** first step in under 10 s on a typical mobile connection. **Test:** throttled browser, first and second visit. **Performance:** first load at most 600 kB. **Done:** the size is a gate.

#### TW-604 Running it for strangers
**P1 · M · risk medium · status: deploys by hand; the co-op server has a cap on rooms (1.2); what leaves the device is told in Settings · needs: 001**
- **Evidence:** the public site sends no error signal; the co-op server has no limit on rooms; rollback is written down, never practised.
- **Problem:** fine for friends, thin for strangers. **Solution:** a cap on rooms; origin limits; an alert on health; a practised rollback; a feedback link inside the game; a short privacy page.
- **Player benefit:** it is up, and someone listens. **Approach:** keep it small: one server, one script. **Files:** `server/index.ts`, `server/roomManager.ts`, `compose*.yaml`, `docs/RELEASE.md`.
- **Accept when:** a rollback takes under ten minutes, tried once. **Test:** twice the expected load for 30 minutes. **Performance:** memory flat over that time. **Done:** the owner has done a deploy from the page alone.

#### TW-605 A front door
**P2 · M · risk low · status: missing · needs: 501, 601**
- **Evidence:** the game is reached only through a Game Night room. **Problem:** nobody can find it or send it to a friend. **Solution:** a page of its own, six honest screenshots, a 45-second trailer from real play, and the five-floor expedition as the demo.
- **Player benefit:** playing within two taps of a link. **Approach:** the web first; stores only if the web version is liked. **Files:** `standalone.tsx`, `index.html`, static pages.
- **Accept when:** three strangers start a run from the link unaided. **Test:** phone and desktop. **Performance:** as TW-603. **Done:** no picture shows anything the player can't see in play.

### Stage 7: after release (2.x)

#### TW-701 Better together
**P2 · L · risk: eats everything · status: playable beta; five floors are the default for two people or more since 1.8. The rest waits for one real evening · needs: 405, and proof that people play it**
- **Evidence:** a 25-floor run doesn't fit an evening; the five-floor one exists. **Problem:** great idea, wrong length, too much waiting. **Solution:** a thirty-minute expedition as the group default; first step within 60 seconds; late arrivals take over a bot; something to do while downed; bots that shop.
- **Player benefit:** chosen, played and finished in one evening. **Approach:** `phases-19-to-27-plan.md`, phase 25. **Files:** `core/coopEngine.ts`, `core/coopBotAI.ts`, `games/torchworn.py`, `ui/CoopModal.tsx`.
- **Accept when:** two thirds of started party runs finish. **Test:** real phones; soak. **Performance:** waiting under 25% of the session for two. **Done:** one of three groups comes back unprompted.

#### TW-702 Separate rounds for separate fights
**P4 · XL · risk high · status: fights are already local; rounds are shared · needs: 701**
- **Evidence:** `next-phases-plan.md` 16A–B. **Problem:** two fights on one floor wait for each other. **Solution:** only if measured waiting proves it matters. **Player benefit:** less waiting. **Approach:** behind a room setting. **Files:** `core/coopEngine.ts`, `core/scheduler.ts`.
- **Accept when:** TW-405 shows it is a main cause. **Test:** joining, chasing, leaving, reconnecting in mid-round. **Performance:** as today. **Done:** the old mode is removed or kept on purpose.

#### TW-703 A run worth telling
**P3 · M · risk: false praise · status: text card and archive exist · needs: 105**
- **Evidence:** highlights, awards and 40 archived runs are recorded. **Problem:** the story is kept as numbers. **Solution:** a card with a true title, the path down, one moment and the seed; the last ten turns replayed.
- **Player benefit:** something to show. **Approach:** drawn on the device, no names, no spoilers. **Files:** `core/chronicle.ts`, `ui/ArchivePanel.tsx`, `ui/replayViewer.ts`.
- **Accept when:** three people who don't play ask about it. **Test:** every line is true to the record. **Performance:** under a second. **Done:** a friend starts the same seed in two taps.

#### TW-704 Two competitive modes, not five
**P3 · S · risk low · status: five modes, about 2,800 lines; starts are counted by mode, and never by person, since 1.8. Choose after a month of counts · needs: use counts**
- **Evidence:** they need their own rules, bots and screens, and turn off sanity, senses and most discovery. **Problem:** upkeep without known players. **Solution:** freeze now; count which are played; feature two; retire the rest if unused.
- **Player benefit:** fuller rooms, better care. **Approach:** count modes, never people. **Files:** `core/competitive.ts`, `core/race.ts`, `core/hunt.ts`, `core/relicRush.ts`, `games/torchworn.py`.
- **Accept when:** the choice rests on a month of counts. **Test:** mode sweep. **Performance:** none. **Done:** no mode exists that nobody plays.

---

## 8. Systems that should meet

Most of these are already built. The work is to let players see and cause them.

| Meeting | Today | Next |
|---|---|---|
| Fire with water, oil, gas, grass, foes | Works: steam, blazes, flashes, foes that run for water | Set off kegs from range; show which tiles burn next (403) |
| Lightning with water, frost with water | Works, through the whole pool | Say so before the shot: "spreads to 3" (403) |
| Darkness and foes | Works: senses, search, light-shy and light-drawn kinds | Show it on the floor when the stance changes (401) |
| Sanity and what you see | Works; never costs health | Let a frayed mind be *worth* choosing: signs and veiled things exist at 20–59 (401) |
| Noise and foes | Works by weapon, walls and doors | Any thrown item distracts (401) |
| Gear with noise and light | Partly, through properties | Say it on the item in one line (302) |
| Merchants and depth | Works; the Lampless trades in the dark | More offers about the next floors (302) |
| Rival creatures | Works, capped, pays nothing | Lure them on purpose: noise and light as bait (401) |
| Guardians and light | Vex and Vaelor | Pressure on those who hide from it (204) |
| Kicks and ledges | Works | Mark where to stand (403) |

**Three combinations worth building first:** noise as bait between rival groups; dousing a sconce to split a pack; a keg set off by a shot. Each uses finished systems and needs no new art.

---

## 9. Existing decisions, challenged

| Decision | Verdict | Why |
|---|---|---|
| 25 floors | **Keep.** Fix the pace instead | Regions differ well. The trouble is flat stretches and cliffs. Offer the ten-floor run first to newcomers |
| 149 items, and six kinds of bonus on gear | **Reduce** | Full packs, and hoarding that works. Merge runes with enchantments first |
| Omens, challenges and Ascension | **Merge into one ladder** | Three lists that say "make it harder" |
| Five competitive modes | **Freeze, then cut to two** | Their own rules, bots and screens for an unknown number of players |
| Salvage, dust, re-rolls, gambling, tempering | **Simplify** | Five sinks, and money still doesn't matter |
| Free resting | **Change** | It erases the result of every fight |
| Pit Fighter's combo that never fades | **Change or say so** | A rule nobody can see |
| Endless descent after winning | **Extended after all**, by the owner's decision of 26 December 2026 (section 20, last part) | It was a stub: the same region for ever, foes that only grew |
| Shared keystones | **Replace late** | Sameness where heroes should differ |
| Handmade or generated? | **Handmade for five places** | The first two floors of a first run, guardian floors, strange rooms, landmarks, the last floor. Generation is best at everything between |
| "Do it again to confirm" | **Replace** | Easy to do by accident |
| Everything built in code, no model files | **Keep, test one exception** | Small, consistent and tunable. Weakest for figures |
| Several test-only laboratories | **Keep** | They pay for themselves. Add none |

**Technically impressive, little felt:** water caustics, lava crust, 14 bots, five laboratories. They are finished and cheap to keep. Further work on them should wait.

---

## 10. Architectural decisions

| | Decision | Why | Look again if |
|---|---|---|---|
| A1 | Keep plain state plus pure rules | Saves, replays, bots and co-op all rest on it | Never |
| A2 | **No rewrite**; move shared rules a piece at a time | Two engines cost faults, but a rewrite would cost all the tested behaviour | A third engine appears |
| A3 | Stay on three.js and WebGL 2 | No evidence that the renderer limits the game | TW-005 finds otherwise |
| A4 | Runs replay exactly from their setup | Ranked boards, bug reports and tests depend on it | Never |
| A5 | Nothing on screen or in sound affects the rules | The same promise, from the other side | Never |
| A6 | Saves carry a version, move forward only, and are never deleted when unreadable | Already so; extend to export files | Never |
| A7 | No new runtime libraries | Three are enough | A security need |
| A8 | Progress stays on the device; a file to move it | No accounts, few privacy duties | Decision 6 |
| A9 | The co-op server decides everything | Already so | Never |

---

## 11. Performance strategy

1. **Measure on real devices first** (TW-005). No speed work before that.
2. **The rules are fast enough.** About a millisecond a turn. Leave them.
3. **Look for heat and memory, not frames.** A run lasts hours and mostly waits.
4. **Draw calls before triangles**, on Low first: 95 to 148 a floor there, floor 16 the worst.
5. **First load is the other half** (TW-603).
6. **Every visual change shows its cost** in the same picture: draw calls, triangles, textures.

Targets and baselines are in QUALITY_STRATEGY.md.

---

## 12. Content strategy

- **Use before you add.** No new regions, classes, guardians, currencies or meters before 2.0.
- **Spread, don't pile.** Each run shows a part (TW-404).
- **One in, one out**, for items, tips, scenes and settings.
- **Handmade where first impressions form**; generated everywhere else.
- **Add only to fill a counted gap.** Example: the Underhold had 10 story scenes in 60 runs, against 98 to 230 in the first three regions.
- **Each region gets one fight, one sound and one question of its own.**

---

## 13. Risks

| # | Risk | Chance | Harm | What to do |
|---|---|---|---|---|
| 1 | Sessions with people keep slipping | High | High | Stage 2 can't start without them. Ask the first person this week |
| 2 | Uncommitted 1.1.1 is lost, or meets other edits | Medium | High | Commit it before anything else |
| 3 | Tuning to bots makes a worse game for people | High | High | People confirm each big change; three floors by hand |
| 4 | Too close to the game that inspired it | Medium | High for release | Start TW-601's reading now |
| 5 | A phone resets its graphics in mid-run | Medium | High | TW-005, 505; runs are saved every turn or so |
| 6 | Several sessions edit the same files | High | Medium | One release branch at a time |
| 7 | The win band breaks when several balance changes meet | Medium | Medium | One change at a time, fresh seeds, ease floors 21–24 first |
| 8 | Slow storage loses a run | Low on a healthy device | High | Reproduced. Fix it before anything else in stage 1 |
| 9 | New features crowd back in | High | Medium | Section 12, and one in, one out |
| 10 | Clearer means brighter | Medium | Medium | Dim the rest instead |
| 11 | One person holds the decisions, devices and deploys | High | Medium | Write procedures; keep the list of decisions short |

---

## 14. Deferred and rejected

| Deferred | Until |
|---|---|
| Separate rounds in co-op | Waiting is measured |
| Copy of progress on the server | Export has been used, and privacy duties accepted |
| Translation | 2.0 has players who ask; it touches every line |
| Recorded music | The synthesised score has been judged by ear |
| 2D fallback view | A real device needs it |
| App stores | The web version is liked |

| Rejected | Why |
|---|---|
| New regions, classes, guardians, meters | What exists is underused |
| Permanent power between runs, login rewards, streaks | Skill should be what grows |
| Damage from darkness or sanity | A drain, not a choice; the game's own rule |
| Harder by numbers alone | Longer fights, not better ones |
| Real-time pressure, automatic combat | Against the third pillar |
| Accounts, or uploading how people play | Local notes a player pastes are enough |
| Rewriting the engine or renderer | No evidence for it |
| Paid or random cosmetics; matchmaking with strangers | Not this project |
| Transmog, pact relics, shared stash, voice murmurs | The owner removed them on 2026-12-22 |

---

## 15. After the public release

- **First two weeks:** fixes only. Read every report.
- **Then small releases**, each with one theme from stage 7, balance notes and one thing removed.
- **Seasons without pressure:** the weekly expedition gets a theme. Missing one costs nothing. *(Built on branch torchworn-guardians: docs/replay-and-versions.md.)*
- **Community:** shared seeds and run cards first; a public list of what is being worked on; credit for ideas used.
- **Balance** from the nightly table and players' notes together. Never from win rate alone.
- **Expansion** only when three conditions hold: people finish runs, people return, and the nightly has been green for a month. The first candidate is co-op, not a sixth region.

---

## 16. The 20 most valuable tasks

| # | Task | Item | Size |
|---|---|---|---|
| 1 | Watch five newcomers play | 003 | S |
| 2 | Commit, merge, push and tag 1.1.1 | 001 | S |
| 3 | A nightly that runs every check on the current game | 002 | S |
| 4 | Fix slow storage losing a run (reproduced) | 103 | S |
| 5 | Two-step, labelled choices for relic, edge and path | 102 | S |
| 6 | Explore that keeps going, with reasons to stop | 101 | M |
| 7 | A visible warning for the Ember Stinger and its kind | 201 | M |
| 8 | New creatures arrive one at a time on floors 16 and 21 | 202 | S |
| 9 | Export and import of progress | 103 | M |
| 10 | Benchmarks and one hour on three real devices | 005 | S |
| 11 | Rest up to 75%, tried and played | 203 | M |
| 12 | Arena pressure for Vex, played before the others | 204 | M |
| 13 | Read through for origins and licence | 601 | S |
| 14 | Hero, path, killer and minutes in the play notes | 004 | S |
| 15 | First-run order, and a death screen that opens with the cause | 105 | M |
| 16 | Merge duplicate items and add a supply pouch | 302 | L |
| 17 | Show how far you see and are seen, and one reason per floor to go dark | 401 | L |
| 18 | Kegs set off from range, and where to stand for a kick | 403 | M |
| 19 | Attack and death rules shared by both engines | 305 | M |
| 20 | Each run draws a cast | 404 | M |

---

## 17. Decisions for the owner

The owner said yes to 3, 4, 5, 7 and 8 on 24 December 2026.

| # | Question | Recommended | Needed for |
|---|---|---|---|
| 1 | May rest stop at 75% of health on Normal? | Yes, once simulated and played | 203 |
| 2 | How hard should guardians be? | The careful bot loses about one fight in ten | 204 |
| 3 | Does finishing one talent path close the top of the others? | Yes | 303 |
| 4 | Aids that make the game gentler? | Yes; everything counts except Ascension and boards | 304 |
| 5 | Should most runs meet The Hollow? | Once, harmlessly. Danger stays a choice | 401 |
| 6 | A copy of progress on the server? | Not now; a file first | 103 |
| 7 | May items be merged or removed? | Yes, duplicates first | 302 |
| 8 | Do fire and gas hurt teammates? | Yes, with a warning first | 403 |
| 9 | Can five people be found for 30 minutes each? | Worth more than any code here | 003 |
| 10 | **New:** the dark before co-op? | Yes | Stage 4 |
| 11 | **Decided 27 December: for friends only.** Is a public release wanted at all? | Stage 6 shrinks to 601's credits and 604's room cap, and both exist | Stage 6 |
| 12 | **New:** two competitive modes instead of five? | Freeze now, choose after a month of counts | 704 |
| 13 | **Decided 26 December: no.** May wands and weapon arts stop gathering charge at rest? | It was yes. They keep recharging at rest, as today | 803, dropped |
| 15 | **Decided 29 December: the machine checks and the owner's decisions, nothing else.** What does 2.0 need? | Playing by people comes after it ([RELEASE_CRITERIA.md](RELEASE_CRITERIA.md)) | 2.0 |
| 16 | **Decided 29 December: new names, same numbers.** What about names and numbers close to Shattered Pixel Dungeon's (REL-1)? | Keep both, with credit | 2.0 |
| 14 | **New:** may older run codes and boards go out of date once more, for grouped foes? | Yes, once, with 802 | 802 |

**Still open:** 1, 2, 6, 9, 10 and 12. None of them holds up section 18. Decision 9 (five people) is set aside for now, not refused.

---

## 18. What to do next, and why

**29 December 2026: 2.0.0 is built.** The owner settled its three open questions that day (section 17, 15 and 16, and the [lists of reports](open-reports-2026-12-28.md)). Where it stands, and what comes after it, is in
[handoff-2.0.0.md](handoff-2.0.0.md). The rest of this section is how it got there.

**Approved by the owner on 27 December 2026,** with 1.5.0 (nine worn slots, pouches, the new backpack) on `main`. Each merge, push, restart, tag and deploy, and marking reports, still needs its own yes.

| Step | What | Who | Done when |
|---|---|---|---|
| **1. Faults (1.5.1)** | What the weekly fuzz found, and two browser checks that failed. Below | Claude | A fuzz run and seven nightlies in a row without a false alarm (TW-002) |
| **2. Play it** | Four sittings, how foes move, and the benchmark on real devices: [hand-play-1.5.md](hand-play-1.5.md) | Owner | Each question there has an answer |
| **3. Answer what was felt** | Only the change the table names, one at a time, 120 runs each. Then the largest cost the benchmark shows (TW-505): draw less while nothing moves | Claude | The owner plays the changed part again; an hour on a phone without losing the picture |
| **4. Look and sound (1.6)** | The twelve weakest creatures (TW-501), a theme for each guardian (TW-503), touch-ups to how foes move (TW-502) | Claude builds, the owner picks and listens | **Built as 1.6.0.** The owner chose the twelve and left the themes to Claude, who put in all five on measurements (no shrill notes, warnings 8 to 12 dB louder). Still wanted: the owner's ears, and notes on how foes move |
| **5. Open reports** | 184 are open, and most are built. Sorted into three lists: [open-reports-2026-12-28.md](open-reports-2026-12-28.md) | Claude | The owner has approved the lists |

```
1 ─> 2 ─> 3
└──> 4 (beside 2 and 3) ─> 1.6        5 in the gaps
```

**Step 1, as found.** The first weekly fuzz (27 December, on 1.4.1) saved, closed and reopened 456 runs, and five went wrong:

| Fault | Cause | State |
|---|---|---|
| A traded item changed twice, once in the pack and once at the campfire | One object in two places; an explorer's reward had the same fault | Fixed |
| A reload in a shop showed more of the room (three runs) | A lamp filled at a merchant's, or oil from a stair preparation, lit nothing until the next step | Fixed; `RULESET` 6 |
| A test player paced between two tiles | Two altars or seals took turns as the nearest | Fixed, in the test player only |
| Supply buttons on a phone were 32 px high | `hud.css` | 40 px |
| The slow-storage check never saw the late run | The check broke the store's transaction, which a slow disk doesn't | The check was wrong; the game was right |

**And in 1.6.1.** The nightly of 27 December, on 1.6.0, passed eight jobs of nine. The ninth, 168 runs by every test player, found two more:

| Fault | Cause | State |
|---|---|---|
| A lost run ended with 5 health | The gas that killed the hero killed a foe a moment later, and the hero gained a level from it | Fixed |
| A test player paced between two tiles | Two unexplored edges took turns as the nearest | Fixed, in the test player only |

The seven nightlies in a row (TW-002) start again with the first one on 1.6.1. That sweep now covers 56 dungeons instead of ten.

**And in 1.8.2.** The nightly on 1.8.0 passed eight jobs of nine. The ninth, the fixed pictures, was a false alarm: five screens had been changed on purpose in
1.7 and 1.8 (the title, the portrait, when tips come up) and their reference pictures had not been renewed. They have been now, from the runner's own
drawings. **Renew them in the same change that alters a screen.** The six newest reports are answered too ([list](open-reports-2026-12-28.md)).

**Next, approved on 28 December 2026: get it played.** In this order:

| Step | What | Who | Done when |
|---|---|---|---|
| **1. Ship 1.9.0 or 1.9.1** | A green nightly, tag, deploy, mark the reports, clean up | Claude prepares, the owner says yes to each | The live site shows the build |
| **2. 1.9.1** | No ring round the hero; a sharper picture on phones in smaller steps; three questions after a run; `scripts/playReport.ts` | Claude | Built. **The owner then plays floors 1 to 5 on the phone, about 30 minutes** |
| **3. 1.10.0, early fights** | Fights on floors 2 to 4 that cost something, more kinds of groups on 1 and 2, a fair way into the prison. Below | Claude, one change at a time | Built. **The owner then plays floors 1 to 8 on the phone** |
| **3. 1.10.0, the look** | Hero and gear only (the owner's choice): a page of pictures, the owner marks up to three | Owner marks, Claude rebuilds those only | Draw calls up by 5% at most. Without marks it becomes 1.10.1 **Without a mark, suggestion 1 was built as a proposal on the branch `torchworn-1.11.1`; the owner has yet to look at it** ([hand-over](handoff-1.11.1.md)) |

| **4. 1.11.0, smooth on phone and laptop** | Honest speed figures, less work for a picture, an even pace, a step below Low for computers | Claude | Built. **Real rough moments on the phone under 2%, and a steady 30 in a fight of nine on the laptop: both need somebody to play** |

**And in 1.11.0** (28 December). About half of the "rough" moments reported from the phone were the game's own slow pace at rest, counted as stutter. The rest came from two things: a picture needed a little
more than one beat of a 90 Hz screen, and nothing evened that out. Figures, and what was tried and left out: [render-profile.md](render-profile.md), last section. Read the phone's own with
`npx tsx scripts/playReport.ts`: from this version it counts every picture in motion.

**And in 1.10.0** (28 December). The older figure here, "49 to 70% of foes are alone", was a wrong measure: it counted foes without a group number, and set pieces, ambushes and nests have none on
purpose. Truly alone are 12 to 28%. What made early fights easy was something else: most foes died before they struck once, and armour could stop the whole of a blow. The jump at the prison was two creatures.
Figures and what was tried: [balance-report.md](balance-report.md), first section. Found on the way: in a party the Crystal Key opened nothing (REL-23).

**And in 1.9.0** (28 December, merged). **The view had been broken for every Thornstalker since 1.6.1** (REL-22), and is mended; a new script now plays all six heroes on the real page. Three long pauses are shorter: the change of level under Automatic graphics, the first autosave after many new floors, and the swing in
a fight on Low ([figures](render-profile.md), in software drawing only). Three rules moved into `core/actions/`: torn pages, contracts of the Endless Depths, and what is used up on gear.
A party could own runes, sparks and pages and do nothing with them. What the two engines share is now on one page: [ONE_RULEBOOK.md](ONE_RULEBOOK.md). The eight fight pictures of TW-104 exist
again: [fight-pictures](fight-pictures/README.md).

### What each answer leads to

| Asked after playing | If the answer is | Then |
|---|---|---|
| Did you have to think about a fight before floor 6? | No | Companies, not health: more guard-and-caster groups on floors 4 and 5 (`companies.ts`) |
| Did a fight feel long or unfair? | Yes | Take back one step of `lateFoes.ts`. It is the newest and bluntest change |
| Did you use a keg, a drop or a door on purpose? | No | The room's 4% of kills is real for people too: make the chance easier to see before adding more of it |
| Could you say what each guardian wanted? | No | Clearer marks for the second attack |
| Were the guardians too kind? | Yes | A quicker rhythm for heroes with good gear only, since harder settings shut out shop gear |
| Did you do what the floor asked near the stairs? | Always, or never noticed | Always: it costs too little. Never: say it louder, once, and if they saw it and stayed away, make it pay more |
| Did floor 1 to 3 feel like school? | Yes | Turn the lessons off after a first finished run |

### After it

What gold is worth (TW-302), stealth measured against other styles (TW-401), aids in co-op and whole runs by keyboard and by screen reader (TW-304), and how long partners wait (TW-405), if the
owner's play shows they matter. The story (TW-504) waits for people to test it on.

**Not in this phase:** new foes, items, regions or modes; the large co-op rework; a public page; chasing missed targets with bots; moving charge at rest (dropped, decision 13).

---

## 19. How this fits the older plans

This file sets the **order**. The others stay for detail and history; none was changed for this.

| Document | Role now |
|---|---|
| `release-1.2-spec.md` (was `roadmap.md` on `torchworn-1.1.1`) | **Replaced by this file for order.** Its Explore rules (6.5) and build notes (6.6) are still the detail for stage 1. When that branch merges, rename it `release-1.2-spec.md`: two names that differ only in capitals clash on macOS and Windows |
| `next-phases-plan.md` (9–18), `phases-19-to-27-plan.md` (19–27) | Detail and measurements. Their release tables no longer apply |
| `remaining-work.md` | History of 1.0. Owner decisions in it stand |
| `RELEASE.md` | Still the way to cut a release. RELEASE_CRITERIA.md says when |
| `simulation-qa.md`, `render-profile.md`, `ui-design-system.md`, `boss-encounters.md`, `darkness.md`, `builds.md`, `discovery.md`, `living-dungeon.md`, `economy-overhaul.md`, `endings-and-progression.md` | Reference for how each system works. Still true |
| `completion-ledger.md`, `phase*`, `*-audit.md`, `*-report*.md`, `inbox-*` | Records of their date |
| `TORCHWORN_ENHANCEMENTS_TODO.md` | Closed. Its ticks don't prove that a player can reach a feature |

**Design rules carried over unchanged:** hunger is the only thing that drains health over time; The Hollow and the ecology pay nothing; graphics settings never hide or reveal anything; every marked
tile is hit and every marked attack can be escaped; no permanent power; merges, pushes, tags, restarts and deploys each need the owner's OK; a phase is done when a person has played it.

---

## 20. The gameplay plan

Written 26 December 2026 against `main` at `d10bfda0` (1.4.0). **Status: built, and merged to `main` on 27 December 2026, except TW-803 (dropped). No person has played it yet.** What was built and what it measured is at the end of this section. Items TW-801 to TW-809.

### In short

**The rules are rich, and most fights don't need them.** Foes stand alone, everything the hero has is full again before the next fight, and the best answer is to hit from a distance. So the plan adds no content. It does three things, in this order:

1. **Fewer fights, against groups that work together** (802)
2. **Reasons to be up close, and to use the room** (804, 805)
3. **Then** guardians, heroes and floors, tuned on top of that (806 to 808)

Charges earned by playing instead of waiting (803) was the fourth. The owner said no on 26 December 2026: wands and arts keep recharging at rest.

### What was measured

Six full-length runs, one a hero, by the capable test player (`policy: strong`), 559 fights. It *prefers* to open from range, so its choice of attack shows what works, not what people do.

| | Fights | No damage taken | Cost 40% of health or more | Against a single foe | Took only one kind of action |
|---|---|---|---|---|---|
| All | 559 | 64% | 10% | 51% | 36% |
| Floors 1–5 | 134 | 86% | 3% | 57% | 61% |
| Floors 6–10 | 120 | 66% | 7% | 54% | 38% |
| Floors 11–15 | 134 | 57% | 13% | 43% | 23% |
| Floors 16–20 | 85 | 54% | 18% | 48% | 14% |
| Floors 21–25 | 64 | 55% | 11% | 56% | 47% |
| Guardians | 22 | 36% | 23% | 32% | 5% |

- **A tenth of the fights do 79% of the damage.** A floor has about five fights, and a third are over within three turns.
- **What a turn of fighting is spent on:** wands, bow and psalter 32% (three quarters of it real wands), throws 20%, steps 14%, weapon arts 12%, plain blows 10%, items 8%, kicks 2%.
- **Resting is 32% of all turns, fighting 13%.**
- No guardian fight took this player below 35% health. The careful one, on six runs of its own, fell that low in a fifth of them; its other figures are much the same (63% of fights without damage, 50% against one foe).

**Full runs, 1.4.0 as it stands:** 48 by the careful player on Normal, fresh seeds (`PLAN1226`), no broken rule.

| | |
|---|---|
| Won | **20 of 48, 42%** (95% range 29–56%). The target is 15–35%; the last 120-run band, on 25 December, gave 21% |
| By hero, of 8 | Vanguard 5, Nightblade 4, Thornstalker 4, Bladedancer 4, Lampbearer 2, Runecaster 1. Too few to rank |
| Middle damage a floor | 4–10 on floors 1–5, 31–52 on 6–9, 69–92 on 11–14, 175–246 on 16–19, 211–337 on 21–24 |
| Health on leaving a floor | 89–100%, on every floor |
| Guardian fights lost | 3 of 179 |
| Deaths with three or more foes hunting | 17 of 28 |
| Pack full | 29% of turns |
| Torch out | 0.6% of turns |

- **The game may have become easier again.** Two samples a day apart disagree by more than chance usually allows, so the first job is a fresh 120-run band. If it stays over 35%, 802 has room to make fights harder without anything being eased.
- **Company is what kills.** Six deaths in ten were against three or more foes, while half of all fights are against one.

### Why, in the code

| Cause | Where |
|---|---|
| Ordinary foes are placed **one at a time on random tiles**. Designed groups exist, but at most one a floor | `core/dungeon.ts`, the `enemyCount` loop; `core/encounters.ts` |
| Wands and weapon arts gather charge **every turn, resting included**, and a button waits until they are full | `core/engine.ts`, the end-of-turn tick and `restUntilReady` |
| A weapon art is a sure critical hit for 125–185%, **whatever the situation**, so there is no wrong moment for it | `useWeaponArt` in `core/actions/heroActions.ts` |
| Openings, flanks, braces and kicks exist and pay 20–30%, less than a zap that risks nothing | `core/combatTactics.ts` |

### The order

```
merge torchworn-next (1.4.1) ─> 801 measure ─> 802 groups ─┬─> 804 up close ─┬─> 806 guardians ─> 807 heroes
                                                           └─> 805 the room ─┴─> 808 floors, 809 first floors
```

- **`torchworn-next` goes first.** It holds seven commits that are not on `main`, and moves throws and shoves into `core/actions/`, the code 804 and 805 change.
- **One balance change at a time.** Each gets its own 120 runs. 802 should make the game harder. Ease foe health (`lateFoes.ts`) after it only if the band falls below 15%.
- **Play after every item.** Three floors by hand. If it isn't better to play, it goes back, whatever the bots say.
- TW-003 (watching people) still matters more than any item here. It can run beside 801 and 802.

### The items

#### TW-801 Measure fights, not only runs
**P0 for the rest · size S · risk low · status: built**
- **Problem:** the report knows who won. It doesn't know which fights mattered or what the hero did in them.
- **Solution:** for each fight record its cost in health, number of foes, turns, kinds of action, and kills by blow, art, wand, throw and room. Add two test players on the same seeds: one that stays at arm's length and one that stays away. The gap between them is the number this plan has to close.
- **Files:** `src/sim/metrics.ts`, `report.ts`, `agents.ts`, `onePage.ts`.
- **Accept when:** `npm run one-page` shows the table above for any build. **Test:** `sim_quality`: measuring changes no run.
- **Done:** a 1.4.1 baseline of 120 runs is saved, and says whether the win rate really is over 35%.

#### TW-802 Foes come in company
**P1 · L · risk: moves the win rate, floors change · needs: 801 · status: built**
- **Evidence:** 51% of fights are against one foe. The temperaments built in 1.4 (guards that screen casters, packs that wait outside a passage, menders that hang back) all need company, so half the time none of them can show.
- **Solution:** deal most of a floor's foes as companies of two to four in one room, and the rest as lone scouts.

  | Company | Made of | What it asks |
  |---|---|---|
  | Shield and bow | a defender, a shooter or caster | Go round, or break the line of sight? |
  | Pack | three of a pack | Where do I stand? |
  | Mended | a berserker or brute, a helper | Whom first? |
  | Trap | an ambusher, something that chases | Do I run where it wants me to? |
  | Mixed blood | two kinds that feud (`ecosystem.ts`) | Can I let them do the work? |

- **Approach:** build companies from `TEMPERS` and the run's cast, so no list has to be kept by hand. They sleep, wander and wake together. Cut foes a floor by about a fifth and raise the experience each gives by as much. Floors 1 and 2 get pairs at most. A set piece from `encounters.ts` counts as one of the companies. One more quiet room a floor, so there is a breath between fights.
- **Files:** `core/dungeon.ts`, new `core/companies.ts`, `core/ecology.ts`, `sim/floorValidator.ts`. Raises `GENERATION` to 3: older run codes say they are from another version.
- **Accept when:** a single foe in under 25% of fights; no damage in under 45% of ordinary fights; three to four fights a floor; hero level at floors 10 and 20 within one of today's; win band holds. **Test:** 10,800 floors; 120 paired runs; co-op sweep. **Performance:** turn time within budget with four foes thinking.
- **Done:** two people can each describe a fight they had to think about before floor 6.

#### TW-803 Charge comes from playing
**Status: dropped, the owner said no on 26 December 2026 (decision 13).** Wands and arts keep today's recharge, at rest too. The proposal stays below for the record; don't build it.
- **Evidence:** a wand charge comes back every 12 turns and an art every 10, also at rest. A hero who waits 40 turns starts each fight full, at no cost but oil and food.
- **Solution:** resting and waiting mend the body, not the weapons. Wands and arts gather on turns that go somewhere or risk something: first steps on new ground, blows struck, marks stepped off, kills.
- **Approach:** one shared rule, `gathers(turn)`, asked by both engines in place of today's tick. "Wait until ready" keeps the shield and the tempo, and drops arts. Class foci (staff, mantle, psalter) still gather at rest up to half, so no hero is left with nothing. **The Thornwood bow is a case of its own:** its arrows never end, so no charge rule touches it, and it was three quarters of the Thornstalker's fighting turns. Leave it alone here. If companies don't push that hero to move, let a second arrow in a row from the same tile do less. The charge bar says why it stands still. If throws are still over 15% of fighting turns afterwards, a thrown weapon that hits stays in the foe until it falls.
- **Files:** `core/attunement.ts`, `core/weaponCharges.ts`, the end-of-turn ticks in `core/engine.ts` and `coopEngine.ts`, `ui/hud/`. Raises `RULESET`.
- **Accept when:** wands, foci and throws together under 35% of fighting turns (52% now, bow included), under 55% for the Runecaster, the Lampbearer and the Thornstalker; rest under 25% of turns (32% now); the arm's-length player wins within 8 points of the one who stays away. **Test:** 120 runs; the Runecaster on her own seeds, since that hero has often won least.
- **Done:** testers say what they were saving a charge for. If they say it is a chore, go back to today's tick and try half speed at rest.

#### TW-804 A reason to be close
**P1 · M · risk: more to read on screen · needs: 802 · status: built**
- **Evidence:** plain blows are 10% of fighting turns, arts 12%.
- **Solution,** all with rules and states that exist:
  1. **An art has its moment.** About 110% at any time and 180% in its own situation, shown on the button before it is spent:

     | Weapon | Its moment |
     |---|---|
     | Sword | two or more foes beside you |
     | Spear | a foe winding up, or coming at you in a line |
     | Axe | a shell, shield or ward |
     | Dagger | a foe that hasn't seen you, or is held by somebody else |
     | Mace | a foe that is staggered or recovering |

  2. **Openings pay in charge.** A blow on a recovering, staggered or flanked foe gives half an art back. Reading a foe well is how you afford the next art.
  3. **Brace is for everybody.** Today only a raised shield turns a marked blow into an opening. A braced hero does the same, and takes more of the blow than a shield would.
- **Files:** `core/actions/heroActions.ts`, `core/combatTactics.ts`, `core/loot.ts` (traits and moments in one table), `core/enemyMoves.ts`, `ui/hud/`.
- **Accept when:** a third of blows land on an opening; blows, arts and kicks are 45% of fighting turns for the Vanguard and the Bladedancer; no weapon wins over 1.3 times as often as the average. **Test:** build lab for each weapon; `one_dungeon_two_engines` (it comes with `torchworn-next`) plays each moment in both engines.
- **Done:** somebody changes weapon because of what it *does*, not its numbers.

#### TW-805 Fights happen beside something
**P1 · M · risk: clutter · needs: 802 · finishes TW-403 · status: built**
- **Evidence:** kicks are 2% of fighting turns. TW-403 found a set-up near in 26% of fights and ready in 3%. The rules work; things stand in the wrong places.
- **Solution:** when a company is placed, prefer a room with something to use, or move a prop the floor already has to within three tiles of where they stand: a keg, oil, water, a ledge, a door to shut, a lamp to put out. At most one prop a company, and nothing added.
- **Approach:** one signature play a region: water and lightning; doors and gates; ledges; statues and cover; lava and ice. Teach the test players to walk one step round for a kick (`kickSetup` already finds it).
- **Files:** `core/companies.ts`, `core/situations.ts`, `core/dungeon.ts`, `sim/balanceBot.ts`.
- **Accept when:** something usable within three tiles in 60% of company fights; the room makes 10–15% of kills; under 1 death in 20 by one's own fire. **Test:** floor validator, since a moved prop must never close a way.
- **Done:** four in five testers tell a story about a room.

#### TW-806 Guardians, again
**P1 · M · risk: shuts out poor gear · needs: 802, 804 · status: built**
- **Evidence:** 36% of guardian fights cost the capable player nothing, and the careful one lost 3 of 179. 1.3 stopped short because a harder version was unfair to a hero in shop gear.
- **Solution:** measure first, against a hero who arrives with everything full, since charges still come back at rest (803 was dropped). Then, only if needed, one change: from the second stage a guardian's marks and its arena act in the same turn, so the safe tile has to be *chosen*. No more health, and no bigger blows.
- **Files:** `core/bossScripts.ts`, `core/encounter.ts`. One guardian at a time, Vex first, because light is the game's idea.
- **Accept when:** a median cost of 40–60% of health, draughts included; fights without damage under 10%; shop gear wins at least 10 of 24 in the guardian lab, for every guardian. **Test:** `bossLab` with shop gear **and** real gear; the first alone misled us once.
- **Done:** three people can say what each guardian wanted.

#### TW-807 A hero is a way of fighting
**P2 · L · risk: test load · needs: 804 · finishes TW-303 · status: built**
- **Problem:** the four keystones are the same for all six heroes, and much of what a path gives is a percentage.
- **Solution:** one class keystone at level 18, a choice of two that change what a turn can be. Two heroes at a time. First ideas:

  | Hero | One of the two |
  |---|---|
  | Vanguard | A marked blow you block throws its owner back a tile |
  | Runecaster | A bolt at a foe standing in water, oil, gas or ice costs no charge, once a fight |
  | Nightblade | A kill from the dark leaves you unseen for three turns |
  | Thornstalker | Arrows go through a rooted or crippled foe into the next |
  | Bladedancer | After an art, one free step |
  | Lampbearer | Foes beside a lamp you kindled can't mend or be shielded |

- **Files:** `core/talentPaths.ts`, `core/combat.ts`, `core/actions/heroActions.ts`, `ui/Modals.tsx`.
- **Accept when:** every hero is within 12 points of the average over 120 runs each; the share of each kind of action differs by 15 points or more between any two heroes. **Done:** one person plays three heroes and describes them differently.

#### TW-808 A floor has a question
**P2 · M · risk: a checklist · needs: 802 · status: built**
- **Problem:** a floor offers seals, altars, meetings, sleepers, odd walls and quests with equal voice, so none is *the* thing about it.
- **Solution:** each ordinary floor picks one of the things it already holds as its heart. You learn of it near the stairs, by a sound, a sign or a glow, and it costs something you have to weigh: health, light, or a fight you could walk past. The others get quieter.
- **Approach:** choose and announce; build nothing. Never the same kind two floors running. No marker and no list of tasks.
- **Files:** `core/dungeon.ts`, `core/hiddenSigns.ts`, `core/situations.ts`, `core/variety.ts`.
- **Accept when:** 40–70% of testers go for it, since near 0 or 100% means it isn't a choice; test players who always take it and never take it win within 8 points of each other (measured 27 December: 12.5 apart, never ahead). **Done:** asked about a floor, people name its heart.

#### TW-809 The first three floors ask something
**P1 · S–M · risk: scares newcomers · needs: 802, 805; part of TW-105 · status: built**
- **Evidence:** on floors 1 to 5, 86% of fights cost nothing and 61% take one kind of action. A newcomer learns that hitting is enough, and nobody tells them otherwise until floor 11.
- **Solution:** one small lesson a floor, always from a company beside a prop. Floor 1: a pair and a doorway. Floor 2: a marked blow with room to step off. Floor 3: the first real fight, a guard before a caster with a keg between them, which can be seen from outside and walked round.
- **Files:** `core/dungeon.ts`, `core/encounters.ts`, `ui/contextTips.ts`.
- **Accept when:** the test player `beginner` dies on floors 1 to 3 in under 10% of runs; four in five new people reach floor 4 and can name one thing they would do differently. **Done:** "I know the genre" switches it off.

### Targets in one place

| | Now | Goal | Item |
|---|---|---|---|
| Ordinary fights that cost nothing | 66% | under 45% | 802 |
| Fights against one foe | 51% | under 25% | 802 |
| Wands, foci, bow and throws, share of fighting turns | 52% | no goal since 803 was dropped; watch it after 804 | – |
| Turns spent resting | 32% | no goal since 803 was dropped | – |
| Fights that took one kind of action | 36% | under 20% | 804 |
| Kills made by the room | 3% at most (before 1.3) | 10–15% | 805 |
| Guardian fights that cost nothing | 36% | under 10% | 806 |
| Careful test player wins, Normal | 42% of 48; to be repeated | 15–35%, unchanged | all |

"Now" is the capable test player, six runs, except the last two rows' own sources. TW-801 replaces it with 120 runs before anything is changed.

### What was built, and what it measured

The careful test player on Normal, 120 runs on seeds nothing was tuned on (`N27`), played on 26 December 2026:

| | Measured | Goal | |
|---|---|---|---|
| Wins | 28% (20–36%) | 15–35% | met |
| Fights against one foe | 27% | under 25% | nearly |
| Ordinary fights that cost nothing | 48% | under 45% | nearly |
| Ordinary fights that took one kind of action | 27% | under 20% | missed |
| Something usable within three tiles of a company | 87–89% | 60% | met |
| Kills made by the room | 4% | 10–15% | **missed** |
| Guardian fights that cost nothing | 14% | under 10% | nearly |
| Guardian fights lost | about 1 in 100 | about 1 in 10 | **missed** |
| Shop gear against each guardian, guardian lab, 192 fights each | 51–64% won | at least 42% | met |
| Beginner test player dead on floors 1 to 3 | 2 of 60 | under 10% | met |
| Hero level on floors 10 and 20 | 14 and 23, as before | within one | met |

- **Guardians.** From the second stage (the third for Auric and Vaelor) two attacks land together. With the gear a run really brings, a win costs a median 20% of
  health against the Mire, 64% against Vex, 35% against the Colossus, 43% against Auric and 95% against Vaelor. Every harder setting tried pushed shop gear under its
  floor, so this is where it stopped.
- **The room.** Kegs, fire and drops stand where the fights are, and burning gas and oil now take half an ordinary foe. The test players still kill with them only
  in passing. Whether people do more is a question for hand play.
- **Foes from floor 4 are a step tougher** (`lateFoes.ts`). The rest of the plan, with the third keystone, had made the game easier: 59% won before that step.
- **Weapon Moments** are open in 22 to 50% of the turns an art could be used.
- **The Runecaster wins least:** 28% of 54 runs by the capable test player, against about 40% for all heroes. Stronger bolts were tried and are not in:
  Arcane Surge at +3 a rank instead of +2 won 22 of 60 on her own seeds against 18 of 60 (p = 0.50), which is no more than luck. It stays at +2.
- **A floor's question costs the test player more than it gives.** The careful one, 120 runs each on the `N27` seeds: 37 won (31%) when it never went, 22 (18%) when it always did. That is
  12.5 points apart (p = 0.02), and the goal was 8, so **missed**. This "always" is blunt: from 60% health it walks straight there, often before it has seen the rest of the floor. So it shows that
  going early and every time is dear, not that a person who picks the moment pays too much. Nothing was changed for it; what people do with it (the table in section 18) decides.
- **Heroes** fight differently: any two differ by 20 points or more in some kind of action, except the Vanguard and the Bladedancer (7).

**Still owed, and only a person can do it:** play it by hand. The plan asked for three floors after every item. None of that has happened.

### Below floor 25

Built in the same days from a separate plan the owner approved. Any win of a full descent can go on, alone or in a party, and a later run can start on floor 26. The five
regions come round again with an echo of a guardian every fifth floor, contracts, caches of three, two rooms of its own and foes that grow slowly. The leg pays its own embers.
Checked by rules tests, by the floor validator (floors 26 to 55) and in a browser, alone and in a party. No band of runs has measured how far a good player gets.

### What this plan leaves out

- **New foes, items, regions, meters, classes.** What exists is underused; that is the finding.
- **More health or damage** as a way to make fights matter. It was tried on 23 December: fights got longer, not better.
- **Taking back 1.4.** Temperaments, reactive ground and the Sleepers are what companies are made to show off.

### What could go wrong

| Risk | Answer |
|---|---|
| Fewer, bigger fights make early deaths feel unfair | Companies are seen before they see you; pairs only on floors 1 and 2; ease `lateFoes.ts` if the band falls |
| Tuned to bots, again | The hand-played floors decide. The bots only guard the edges |
| Co-op falls behind | Every rule goes into `core/actions/`, with a line in `one_dungeon_two_engines` |
| The Runecaster, who leans on wands, is left behind when 804 pays for being close | Charges still come back at rest, and she is measured on her own seeds |
