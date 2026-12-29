# Torchworn: the road to done

Written 29 December 2026 against `main` at `6a16c8db` (1.11.1, with the folder renamed from `shattered-dungeon/` to `torchworn/`) and the unmerged branch `torchworn-1.11.1-proof` at `ecd7dcc4` (2.0.0).

**This page lists everything left, in order.** [ROADMAP.md](ROADMAP.md) stays as the record of what was planned, built and rejected; "TW" numbers point there. Where its section 18 and
[phases-after-1.8.md](phases-after-1.8.md) disagree with this page about what comes next, this page is newer.

1. [What "done" means](#1-what-done-means)
2. [Where it stands today](#2-where-it-stands-today)
3. [Everything left, at a glance](#3-everything-left-at-a-glance)
4. [Part A: ship 2.0.0](#4-part-a-ship-200)
5. [Part B: prove it with people and devices](#5-part-b-prove-it-with-people-and-devices)
6. [Part C: answer what was found](#6-part-c-answer-what-was-found)
7. [Part D: put it to rest](#7-part-d-put-it-to-rest)
8. [Decisions only the owner can make](#8-decisions-only-the-owner-can-make)
9. [Unfinished on purpose](#9-unfinished-on-purpose)
10. [Not part of done](#10-not-part-of-done)
11. [Commands](#11-commands)

---

## 1. What "done" means

Torchworn is for the owner and friends, not the public (decision 11). The branch for 2.0.0 records the owner's decision of 29 December: 2.0 needs **the machine checks and the owner's own decisions, nothing
else**. So there are two finish lines:

| | Means | Reached when |
|---|---|---|
| **Finished: 2.0.0** | Nothing is left to build, every machine check has passed on one commit, and that build is tagged and live | Every box in Part A is ticked |
| **Done** | People have played it, it runs on real devices, what they found is answered, and it can be left alone | Every box in Parts B, C and D is ticked, or crossed out by the owner with a reason |

2.0.0 alone proves nothing about people. The game needs no more content for either line.

**Rules for every step**

- Merge, push, tag, restart, deploy and marking reports each need their own yes from the owner.
- A box is ticked with evidence only: a run, a commit or a note from play.
- A fault that loses a run, blocks a floor or crashes goes before everything on this page.

---

## 2. Where it stands today

Checked on 29 December 2026.

| | State | Source |
|---|---|---|
| Content | Complete: 25 floors, six heroes with twelve paths, five guardians, six endings, the Endless Depths, co-op for four as a beta | [CURRENT_STATE.md](CURRENT_STATE.md) |
| `main` | 1.11.1, pushed, and since the rename under Torchworn's own name in folders, files and ids. Fast checks green before the rename; the run on the rename was still going | GitHub runs 52472292419 and 52488439485 |
| 2.0.0 | Built on its branch, not merged. New names for 14 things. **It was made before the folder was renamed,** so the two have parted: three commits each | `git log --left-right main...origin/torchworn-1.11.1-proof` |
| **2.0.0's checks** | **Red: 1 test of 2,958. Every step after the unit tests was skipped** | GitHub run 52477445124 |
| Nightly | All nine jobs green on 1.11.0, started by hand. None yet on 1.11.1 or 2.0.0 | GitHub run 52458382064 |
| Weekly fuzz | Green on 1.5.1, started by hand. Not run since | GitHub, 27 December |
| Tags and release workflow | No tag exists; the workflow has never run | `git tag`, GitHub |
| Live site | Which build it serves is not recorded here | Ask, or read it in the game's performance panel |
| Known critical or high faults | None open | [known-issues.json](known-issues.json) |
| Phone, 1.11.0 | 12 minutes in motion on floors 1 to 6: 0% rough moments, aiming at 90 a second. Goal: under 2% | `scripts/playReport.ts` |
| **A computer, 1.11.1** | **About 7 frames a second (middle of 87 readings), floors 1 and 2, on the lowest step** | The play log, 29 December; see A3 |
| Longest sitting on record | 28 minutes. An hour without losing the view is unproven | `scripts/playReport.ts` |
| Full run by hand | The play log shows a phone on floors 16 to 24 on 21 December and 14 to 23 on 23 December, on older builds. No ending is on record | `data/torchworn-dev.jsonl` |
| Friends watched, co-op evenings, answers after a run | 0, 0, 0 | `docs/sessions/` does not exist |

---

## 3. Everything left, at a glance

| Step | What | Who | Waits for |
|---|---|---|---|
| **A1** | Bring the 2.0.0 branch up to date with the rename (see A5), then turn its checks green | Claude | Nothing |
| **A2** | Fill the holes in the 2.0.0 papers | Claude | A3, A4 for the results |
| **A3** | Find out why a computer ran at 7 frames a second | Owner measures, Claude fixes | Nothing |
| **A4** | Every machine check on the final commit | Claude | A1, A3 |
| **A5** | Merge and push | Owner's yes | A2, A4 |
| **A6** | A green nightly and a fuzz run on it | Claude starts them | A5 |
| **A7** | Release candidate, then the tag | Owner's yes | A6 |
| **A8** | Deploy and smoke test | Owner | A7 |
| **A9** | Mark 205 reports | Owner's yes, then Claude | Nothing |
| **B1 to B4** | The owner plays, listens and looks | Owner | A5 is enough |
| **B5 to B7** | Phones and computers measured, a run moved between devices | Owner | A5 |
| **B8 to B10** | Five friends, a co-op evening, somebody who relies on access tools | Owner finds them, Claude writes up | A8 |
| **B11, B12** | Seven green nights; a deploy and a rollback practised | Claude reads, owner deploys | A5, A8 |
| **C** | One change for each finding, three rounds at most | Claude changes, the finder replays | B |
| **D** | Rest: fixes only, weekly checks, a clean workshop | Claude, with yeses | C |

```
A1 ─┐
A3 ─┴─> A4 ─> A2 ─> A5 ─> A6 ─> A7 ─> A8 ─┬─> B8–B10, B12 ─┬─> C ─> D
                     ├─> B1–B7 (play) ────┘                │
                     └─> B11 (seven nights) ───────────────┘
A9 at any time
```

**Shortest path to 2.0.0:** A1, A3, A4, A2, A5, A6, A7, A8. **Most likely to slip:** B8 to B10. They need other people, and have been "next" since 24 December.

---

## 4. Part A: ship 2.0.0

### A1. Turn the checks green
- [ ] **Do:** in `tests/run_code.test.ts`, put `82be005e` in place of `f72374dc` as the print of the rules. Leave `RULESET` at 8.
- **Why this is safe:** the print also covers the *words* in item and creature lists, so new names move it. On 29 December one run for each of the six heroes was played on both versions: the results were identical to
  the byte. Items without their words are the same, and the only difference among creatures is one description. The print for floors did not move.
- **Why not raise `RULESET`:** older run codes and boards would be marked as from another version for nothing.
- **Better still:** leave names and descriptions out of that print, so the next rename doesn't trip it.
- **Done when:** the `Torchworn` workflow is green on the branch, including the eight steps that were skipped: floors, old faults, every agent, speed, build, two browser checks and dependencies.

### A2. Fill the holes in the papers
- [ ] `RELEASE_CRITERIA.md`, line 38: `@@NEEDED@@` stands where the list of what 2.0 needs should be. Use the boxes of Part A
- [ ] `handoff-2.0.0.md`, line 15: `@@CHECKS@@` stands where the results should be. Fill it from A4
- [ ] `handoff-1.11.1.md`, line 25: `@@SOAK@@`. Write the result of the 31-minute soak, or that none was kept. `main` has this one too
- [ ] `README.md`, credit: "some item names follow Shattered Pixel Dungeon's" stops being true with 2.0.0
- [ ] `CURRENT_STATE.md`: written for 1.9.0 and patched four times. Its own first line says to replace it. Use section 2 above
- **Done when:** `git grep '@@[A-Z]*@@' -- torchworn` finds nothing.

### A3. The computer at 7 frames a second
The one finding here that could be a real fault in the newest build.

- **Seen:** 29 December, on 1.11.1, for about 20 minutes on floors 1 and 2. Window 1400 by 622, Low, already drawing at three quarters of its size. Preparing a picture took the processor mostly 30 to 80 ms; the graphics chip needed 10 to 24 ms.
  1.11.0 had set out to bring a steady 30 to such machines.
- **Compare:** on 23 to 24 December, an older build in a window of the same width ran at 19 to 26 frames a second on floors 11 to 13. It is probably the same computer; the log can't say.
- **Not known:** whether the game got slower, or the machine was hot, on battery or busy. If checks were running on it at the time, that alone could explain it.

- [ ] **Owner:** on that computer, plugged in and with nothing else running, open Settings, Display, **Performance panel**, **Run benchmark**, and copy the report. Then play floor 1 for five minutes
- [ ] **If it is still under 25:** Claude compares 1.10.0, 1.11.0 and 1.11.1 there, builds taking turns (`tests/torchworn_situations.js` with `SPD_STATIC`), finds the version that did it, and fixes that. First suspects are what changed in
  1.11: `paintParts.ts`, `wallTorches.ts`, `frameRhythm.ts`
- **Done when:** the cause has a name, and the game either runs at 25 or more there or has a written reason why it can't.
- **Does it hold up 2.0?** Under the owner's rule, speed doesn't. **Recommended: do the benchmark first anyway,** and wait only if it shows a real step back from 1.10.0.

### A4. Every machine check on one commit
After the last change to the source, with the bundle rebuilt and committed:

- [ ] `npm run check:release`, about 40 minutes on four cores. It must say yes for the exact commit, with nothing uncommitted
- [ ] Browser scripts no workflow runs: `torchworn_coop_browser.js`, `torchworn_graphics_browser.js`, `torchworn_after_run_browser.js`, `torchworn_phone_shop.js`, `torchworn_qol_browser.js`
- [ ] `torchworn_heroes_browser.js`: all six heroes on the built bundle. This would have caught the broken Thornstalker (REL-22)
- [ ] Fixed pictures: screens that show a renamed thing may differ. Look at each, then renew it in the same change
- [ ] The 31-minute reconnect soak on an idle machine, **with its result written down**
- [ ] An old solo save and an old party save open and show the new names
- **21,600 floors:** last passed on the rules of 1.10.0. The print for floors is unchanged, so that result still counts.
- **Done when:** each line has a result in `handoff-2.0.0.md`.

### A5. Merge and push
- [ ] **First bring the branch up to date with `main`,** before A1 and A4, or their results are about the wrong files. A trial merge on 29 December clashed only in built files, and asked where `handoff-2.0.0.md` belongs (`torchworn/docs/`). Don't pick
  between built files: remove the branch's `static/games/shattered*` and build the bundle again
- [ ] Then look for old paths the branch brings back: `git grep shattered-dungeon`, and `tests/shattered_faults_browser.js`, which is now `torchworn_faults_browser.js`
- [ ] Owner's yes to merge `torchworn-1.11.1-proof` into `main`
- [ ] Owner's yes to push
- [ ] Restart the local server, so friends on the network and `playReport.ts` see 2.0.0
- **Watch for:** the branch and the rename came from other working copies, about an hour apart. Make sure no other session is still working on either.

### A6. Nightly and fuzz
- [ ] Start `Torchworn nightly` by hand on the merged commit: nine jobs of nine
- [ ] Start `Torchworn fuzz` by hand. The last green one was on 1.5.1, before two changes of the rules. The next one by itself is due on Sunday, 3 January 2027
- **If the win band goes over 35%:** 1.10.0 measured exactly 35% on kinder dungeons. Look at two nights before changing anything.

### A7. Candidate and tag
- [ ] Tag `torchworn-v2.0.0-rc.1`. The release workflow has never run, so this tests the workflow as well as the game
- [ ] It passes, and the committed bundle is what the source builds
- [ ] Tag `torchworn-v2.0.0`, with release notes in plain words and the accepted issues from `known-issues.json`: REL-3 to REL-8

### A8. Deploy
- [ ] Write down which build the live site serves now. That is what a rollback goes back to
- [ ] Deploy by [RELEASE.md](RELEASE.md), step 8. Correct the page wherever it was wrong
- [ ] Smoke test there: a solo run down one floor, a co-op room for two, the build id in the performance panel
- **Done when:** version, tag and the build on the live site agree.

### A9. Mark the reports
The owner approved all three lists on 29 December: 188 as done and 17 closed without building. #2749 stays open for B10.

- [ ] **Don't use the commands at the end of `open-reports-2026-12-28.md` as they stand.** They go to the live server over SSH, but all 205 numbers are in the *local* inbox. At best the script
  refuses unknown numbers. If the live inbox has reports with the same numbers, it would close the wrong ones
- [ ] Mark them in the local inbox (`/admin.html` on port 8000), and correct those commands. 13 are marked already
- [ ] Read the live inbox once for Torchworn reports. The lists were made without it
- **Done when:** every Torchworn report in both inboxes has a state, and #2749 is the only old one open.

---

## 5. Part B: prove it with people and devices

All of this was moved to after 2.0 by the owner's decision. None of it is done. [hand-play-1.5.md](hand-play-1.5.md) has the questions, and [play-session-sheet.md](play-session-sheet.md) the sheet for watching others.

### The owner

| | What | Done when |
|---|---|---|
| - [ ] **B1. A full run** | Floor 1 to an ending on 2.0.0, over as many evenings as you like, with **Keep play notes** on | The notes show the ending, the minutes, and where it dragged |
| - [ ] **B2. Four sittings** | Floors 1 to 3, floors 4 to 10, one guardian in practice, a party of two | Every question on the page has an answer. The two that matter most: did floors 2 to 4 make you think, and is the prison still a jump? |
| - [ ] **B3. Ears** | Name each region from ten seconds of its music; hear Vex and Auric in their fights (TW-503) | Yes or no to each. Last time it was one region of five, and both themes were turned down |
| - [ ] **B4. Eyes** | The four creatures rebuilt in 1.7 (TW-501), and how foes move and strike (TW-502, step 7) | A yes closes both; or name the worst one |

### Devices

| | What | Done when |
|---|---|---|
| - [ ] **B5. An hour on a phone** | Ordinary play without leaving the page, on the phone that lost its view five times between 23 and 26 December (REL-4) | The view is never lost; warmth and battery are written down |
| - [ ] **B6. Three devices measured** | The benchmark on a computer and two phones, one of them an iPhone if possible: WebKit in the nightly is not Safari on a phone (TW-005, TW-602). Also time the first visit on a phone's own connection (TW-603) | A steady 30 on all three, rough moments under 2%, first step within 10 s |
| - [ ] **B7. A run that moves** | Settings: export on one device, import on another, and back (TW-103) | Same floor, pack and turn on both sides, both ways |

### Other people

| | What | Done when |
|---|---|---|
| - [ ] **B8. Five friends watched** | 30 minutes each on their own device, then the eight [fight pictures](fight-pictures/README.md) (TW-003, 104, 105) | Five pages in `docs/sessions/`; three finished a run; more than half started again unasked; 80% of the pictures read right |
| - [ ] **B9. A co-op evening** | Two to four friends, the five-floor run, to its end (TW-405, 701). Then `scripts/partyReport.ts` | It ended; waiting took under a quarter of the time. If not, co-op stays a beta |
| - [ ] **B10. Access** | Somebody who relies on a screen reader, a switch or a keyboard, from the title to floor 2, unaided (TW-304). Ask about still poses with reduced motion (#2749) | Written up. A script has managed five floors; no person has tried |

**Start with one friend.** One is a real beginning, and shows whether the sheet works. If more than one newcomer in five can't get past floor 1, that goes before everything else in Part C.

### Running it

- [ ] **B11. Seven green nights in a row.** They count from the first nightly on 2.0.0. If it is merged on 29 December, 5 January 2027 is the earliest. A real fault or a false alarm starts the count again; a planted fault should turn exactly one job red (TW-002)
- [ ] **B12. A deploy and a rollback from the written steps alone.** Under ten minutes for the rollback (TW-604). Easiest right after A8. A run saved by a newer build may not open in an older one, so move the party saves away first

---

## 6. Part C: answer what was found

Each note gets one change, or a written reason for none. A person's note outranks a test player's figure.

1. Take the note that hurt most, and make the smallest change that could answer it.
2. If it touches a fight, play 120 careful runs before and after on fresh seeds. Under 12 points apart is noise; stay inside 15 to 35%.
3. Whoever gave the note plays that part again. Keep it or take it back, and write down which.
4. **Three rounds at most.** What is left then goes on a list for later.

| If play shows | Then |
|---|---|
| No fight before floor 6 needed thought | More guard-and-caster groups on floors 4 and 5 (`companies.ts`) |
| A fight felt long or unfair | Take back one step of `lateFoes.ts` |
| The prison is still a jump | Ease the Gaol Bulwark and the Chain Warden first: 64% of the damage there is theirs |
| Floors 21 and 22 felt like a wall | Look at which foes arrive together before touching numbers. Test players lose most there |
| Guardians too kind, or unclear | A quicker rhythm for good gear only; or clearer marks for the second attack |
| Nobody used a keg, a drop or a door | Make the chance easier to see before adding more (TW-403) |
| Nobody put the torch out | One place on most floors where creeping is plainly better (TW-401) |
| Gold didn't matter | Three real offers from each merchant (TW-302) |
| Floors 1 to 3 felt like school | Turn the lessons off after a first finished run |
| Music or a theme still doesn't fit | One more try each, then it stays |
| A phone lost its view | Two honest tries, then a lighter start on that chip and a known limit in writing |
| Waiting ate the co-op evening | Its main cause first, nothing else (TW-701) |

- [ ] The three findings that hurt most have been changed and replayed
- [ ] Every other note has a reason
- [ ] The result is released as 2.0.x or 2.1.0, by the same steps as Part A
- [ ] If a change alters fights or floors: `RULESET` or `GENERATION` goes up, all such changes in one release

---

## 7. Part D: put it to rest

- [ ] **D1. The co-op browser check joins the nightly** (D-08). It would have shown a critical fault that lived through several releases, and it passes on a graphics card. See first that it passes on GitHub's machines
- [ ] **D2. Weekly instead of nightly,** once B11 is reached. Somebody hears when it fails
- [ ] **D3. Choose the competitive modes** (TW-704) after a month of counts, which starts when friends play. If nobody can say by then: freeze all five and stop thinking about it
- [ ] **D4. Clear the workshop** (TW-006), asking first
  - The old folder `shattered-dungeon/` holds leftovers git used to ignore and no longer does, so never `git add -A` while it is there. Its `data/coop-saves` are the saved party runs: the new server looks in `torchworn/data/coop-saves`, so move them first. The rest is packages, builds and bot pictures
  - The worktree `~/game-night-111` is clean and fully merged. A second entry points at a folder in `/tmp` that is gone
  - 59 local Torchworn branches hold nothing that `main` lacks
  - **Look before deleting:** `torchworn-phase9` (4 commits), `torchworn-next` (7), `saved/codex-kicks-2026-12-27` (2), and the `saved/` branches with one commit each. Most of it was probably built again on `main`; check that
- [ ] **D5. Papers at rest.** At the top of this page and of ROADMAP.md: "2.x is at rest. Fixes only; anything new needs a new plan." The finished plans are marked as history
- [ ] **D6. A page for later:** how to start, check, deploy and roll back, for somebody who has forgotten all of it. `RELEASE.md` and the last section of the hand-over are most of it

**Done when** the game has gone a month with nothing but fixes, and no box above is open without a reason.

---

## 8. Decisions only the owner can make

| | Question | Recommended | Needed for |
|---|---|---|---|
| 1 | Should 2.0 wait for A3, the slow computer? | Benchmark first; wait only if 1.11 made it slower | A5 |
| 2 | Merge, push, tag, restart, deploy, mark reports | Each when its step is ready | A5 to A9 |
| 3 | Who can be watched, and who can join an evening? (decision 9) | One friend this week, five in all | B8, B9 |
| 4 | Which two phones? | The one that lost its view, and an iPhone | B5, B6 |
| 5 | May rest stop at 75% of health on Normal? (decision 1) | Keep it, unless B2 says it feels like a punishment | C |
| 6 | How hard should guardians be? (decision 2) | Leave it until B2. Test players lose about 1 fight in 100; the plan wanted 1 in 10 | C |
| 7 | Two competitive modes or five? (decision 12) | After a month of counts | D3 |
| 8 | Is Part B needed at all for you to call it done? | Yes to B1, B2, B5 and one evening (B9). The rest is worth having | The word "done" |

**If the answer to 8 is no,** Torchworn is done at A9 plus Part D. That is a fair choice. It then has to be said plainly that hardly anybody has played it.

---

## 9. Unfinished on purpose

These missed a target or were only partly built. **None is needed for done.** Each is taken up only if somebody feels it in play.

| Item | What is left | Taken up when |
|---|---|---|
| TW-202, 204 | Floor 11 and floors 21 to 22 still jump; guardians are lost about 1 time in 100, not 1 in 10 | B2 or B8 says so |
| TW-301 | Heroes differ in wins: on 120 dungeons the Runecaster won 3 of 20, the Cleric 11. Too few to rank them | 120 runs of her own first |
| TW-302, 402 | Spending gold has not been shown to beat hoarding it; oil is plentiful early | Somebody says gold or oil doesn't matter |
| TW-401, 403 | The torch is out for 1% of turns; the room makes 2% of kills, not 10 to 15 | B8 |
| TW-404 | Affixes, rooms seen lately and earlier meetings are not varied from run to run | Returning players are bored |
| TW-504 | Whether anybody follows the story | B8, asked at the end |
| TW-305, D-01 | Six rules are still written twice, for solo and co-op ([ONE_RULEBOOK.md](ONE_RULEBOOK.md)) | A fix touches one of them |
| D-03, D-04, D-12, D-13 | `scene.ts` is large; rules reach into storage; optional protocol checks; 92 old `TODO` notes | The file is open anyway |
| REL-6, 7, 8 | A late save holds the page for up to 74 ms; the co-op server accepts any page; old daily runs can't be checked | B5 shows a stutter; the port is published; the rules change |

---

## 10. Not part of done

- **New foes, items, regions, heroes, guardians or modes.** What exists is underused.
- **The large co-op rework** (TW-702), the run card (TW-703), recorded music, translation, accounts, progress kept on the server.
- **Anything for strangers:** a front page, a trailer, app stores, load tests, a code comparison with Shattered Pixel Dungeon. The list for going public is kept in [RELEASE_CRITERIA.md](RELEASE_CRITERIA.md).
- **Wands and arts that stop charging at rest** (TW-803): the owner said no on 26 December.
- **Chasing a test player's target that nobody has felt.**

---

## 11. Commands

From `torchworn/` unless it says otherwise.

| For | Command |
|---|---|
| Fast checks (A1) | `npm run check:fast` |
| Only the red test (A1) | `npx vitest run tests/run_code.test.ts` |
| The whole gate (A4) | `npm run check:release` |
| Reconnect soak, 31 minutes (A4) | `node --import tsx scripts/network-soak.ts --seconds 1860 --sample-ms 30000` |
| A browser check (A4), from the repository root | `node tests/torchworn_coop_browser.js`. Delete an old `dist/server.mjs` first, or it is used instead of the source |
| Situations on a laptop (A3), from the repository root | `SPD_QUALITY=low node tests/torchworn_situations.js walk,fight` |
| Nightly and fuzz by hand (A6) | `gh workflow run torchworn-nightly.yml`, `gh workflow run torchworn-fuzz.yml` |
| What play has shown (A3, B5, B6) | `npx tsx scripts/playReport.ts` |
| Who waited for what (B9) | `npx tsx scripts/partyReport.ts` |
| 120 careful runs (C) | `npx tsx scripts/balanceBand.ts --prefix NEWSEEDS` |
