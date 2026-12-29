# Torchworn: quality strategy

Written 2026-12-24 against `5fb1ba2` (1.1.0). How the simulators work is in [simulation-qa.md](simulation-qa.md); this file says what to test, when, and what counts as
good enough.

## 1. Principles

1. **Test what a player can do.** Forge stations, party combos and ground items all had passing tests and didn't work, because the tests set up state by hand. Every feature needs at least one test through a
   real command, and online co-op one through the server's own checks.
2. **Bots find faults; people find problems.** Neither replaces the other.
3. **A red light must mean something.** A test that fails by chance or by slow machine gets fixed or removed the same week.
4. **Every fault leaves a test** that fails without the fix, and a seed where there is one.
5. **Measure, change one thing, measure.** Fresh seeds to confirm.

## 2. What exists, and what is missing

| Kind | Today | Gap | Item |
|---|---|---|---|
| Unit and integration | 233 test files, about 1,570 written tests, more when run (table cases) | Some set state by hand | 002 |
| Solo and co-op agree | Some parity tests | No list of which rules are shared | 305 |
| Generated floors | Validator with fresh seeds, all depths, party sizes, short runs | First-run layouts, once they exist | 105 |
| Whole-run agents | 14 kinds, with rule checks, loop detection and replayable failure bundles | They don't kick, buy badly, never douse on purpose; half the paths are never played | 301, 401, 403 |
| Balance | 120-run band, guardian lab, build lab, economy lab, tuning knobs | Co-op difficulty; class tables large enough to use | 301, 405 |
| Replay | Same moves give the same run; ranked runs are replayed on the server | Recordings from older builds | 604 |
| Saves | Version 2, migration, unreadable saves set aside, 7 old saves | Saves from 1.0 to 1.1; slow, full and shared storage; export | 001, 103 |
| Browser, end to end | About 20 scripts for Chromium | Firefox and WebKit; one stale script | 602 |
| Pictures | Galleries, laboratories, captures by hand | Nothing compares them automatically | 602 |
| Multiplayer | Socket soak with reconnects, chaos test, mode sweep | Real browsers and phones; waiting time | 405 |
| Speed of the rules | Budgets against a yardstick, so slow machines don't matter | None | |
| Frames, memory, heat | Benchmark panel, automatic quality | **No real device on record** | 005 |
| Access | Focus, keyboard and settings tests | Contrast, target size, a whole run by keyboard and by screen reader | 304 |
| Privacy and dependencies | Privacy test, dependency audit | None | |
| **People** | Protocol, never used | **Everything** | 003 |

## 3. Gates

### Every push (under 15 minutes)

| Gate | Command | Passes when |
|---|---|---|
| Types | `npm run typecheck` | No errors |
| Fast tests | `npm run test:fast` | All pass; no test limited by seconds |
| Content | `npx tsx scripts/validateContent.ts 2` | No errors |
| Floors | `npx tsx scripts/validateFloors.ts 40 --workers 3` | 0 of 1,080 fail, 0 fallback layouts |
| Old faults | `npm run simulate:regression` | None return |
| Speed | `npm run perf` | Inside `scripts/perf-budget.json` |
| Browser | `node tests/torchworn_browser.js`, `node tests/torchworn_qol_browser.js` | No page errors |
| Dependencies | `npm run audit:deps` | No high or critical |

### Every night: separate jobs, so one failure hides nothing

| Job | Passes when |
|---|---|
| Full unit suite | All pass |
| 10,800 fixed floors and 2,700 fresh ones | No failures |
| 168 full runs by all agents | No broken rule, loop or stuck run |
| 120 careful runs | Win rate 15–35% |
| Guardian sweep: lit, dark, frayed | Report; no guardian unbeatable for any class |
| Co-op and match modes; determinism | No divergence |
| Firefox and WebKit (from TW-602) | One floor finished in each |
| Co-op in a browser (from TW-905) | Two people and two bots play together, and a locked door opens from afar, alone and in a party |
| Fixed pictures (from TW-602) | Differences are looked at, not auto-failed |

A failure tells someone, names one job, and attaches a bundle that replays it.

### Every release

Everything above on the exact commit, plus: all browser scripts; the 31-minute reconnect soak on an idle machine; benchmarks on three real devices; a person plays three floors where something changed; [RELEASE_CRITERIA.md](RELEASE_CRITERIA.md).

### At the end of each stage

The stage's own measures in the roadmap, on fresh seeds, **and** its test with people.

## 4. Targets

**Baseline** is what was measured, with its source. **"Unknown" is honest**: set the target again once TW-005 has reported.

| Quality | Baseline | Target | Gate |
|---|---|---|---|
| Frame rate, mid-range phone, Medium | Unknown | 30 fps; 95 frames in 100 under 40 ms | Release |
| Frame rate, desktop, High | Unknown | 60 fps; 95 in 100 under 20 ms | Release |
| Draw calls a floor, Low | 95–148 (five floors, software renderer, 23 December) | At most 150 | Each visual change |
| First load, compressed | About 990 kB | 600 kB before the first step | From 603 |
| Time to first step, mobile connection | Unknown | Under 10 s on a first visit, 4 s after | From 603 |
| Memory after an hour | Unknown | Less than 20% growth after the first ten minutes | Release |
| Lost graphics contexts in an hour | Seen after about 15 minutes on one GPU | None on the three devices | Release |
| Time for a turn, 95th percentile | 1.5 ms on floors 1–10, 2.3 ms on 11–25 | Under 5 ms | Every push |
| Time to make a floor, 95th percentile | 23 ms | Under 50 ms | Every push |
| Save and load, 95th percentile | 7.0 and 7.2 ms | Under 15 ms each | Every push |
| Tap to first movement | Unknown | Under 100 ms | 104 |
| Runs lost in interruption tests | Not tested | None | From 103 |
| Old saves that load | 7 of 7 fixtures | All, from every release | Every push |
| Floors that fail validation | 0 of 1,080 (fresh seeds, 24 December) | None in 21,600 | Every push and night |
| Runs that loop or break a rule | 2 in 120 (1.0.1 baseline; one fixed since) | None in 168 | Night |
| Careful bot, full Normal run | 20% (24 of 120, fresh seeds, 24 December) | 15–35% now; 20–30% from 1.3 | Night |
| Largest rise between neighbouring ordinary floors | 2.5 times, at floor 21 | 1.5 | From 1.3 |
| Guardian fights lost by the careful bot, floor 10 on | 0% | 8–15% | From 1.3 |
| Full pack, share of turns | 17% overall, up to 41% on floor 9 | Under 15% on every floor | From 1.4 |
| Presses to explore an empty lit floor | 38 | Under 10 | From 1.2 |
| People who read a fight picture correctly | Unknown | 80% | From 1.2 |
| People who name the true cause of death | Unknown | 8 in 10 | From 1.2 |
| Co-op command time, 95th percentile | 7–25 ms (11 December soak) | Under 25 ms | Release |
| Co-op states that disagree after a soak | None reported | None | Release |
| Smallest text on phones | 11 px base | 12 px | From 1.4 |
| Browsers tested automatically | Chromium | Chromium, Firefox, WebKit | From 2.0 |
| Crashes | Unknown on the public site | Under 1 in 200 runs, from reports people choose to send | From 2.0 |

**Test coverage** has no percentage target. A line count would have called the forge stations covered. The targets instead: every player command is used by at least one agent; every rule in the parity table has a test; every
fault has a regression test.

## 5. Explorers that play for us

The 14 agents already finish runs, find softlocks and collect balance figures. Add skills, not more agents:

| Skill | Finds | Item |
|---|---|---|
| Kicks, and lines up kicks | Whether the room can win fights | 403 |
| Refills oil late | Whether The Hollow turns up as designed | 401 |
| Takes either path, and uses every weapon art | Fair class tables | 301 |
| Shops for oil and healing | Why rich heroes run out | 302, 402 |
| Taps at random through every window | Accidental choices, stuck windows | 102 |
| Presses Explore only | Loops, forbidden steps | 101 |
| Plays a whole party run to its end | Co-op difficulty | 405 |

**Reading the numbers.** Win rates: 120 runs a side, and under 12 points is noise. Classes: 120 each. Always look at the curve by floor. The win rate alone stayed green while guardian fights were empty.

## 6. Pictures

- Twelve fixed scenes: one per region, two fights, a guardian, the backpack, a merchant, the title and a death. Same seed, camera and time, on Low and High, phone and desktop.
- Compare on the software renderer in the nightly. Show differences side by side. A person decides.
- A picture test never replaces playing: flicker, timing and weight don't show in a still.

## 7. People

| When | Who | Looking for |
|---|---|---|
| Now | 5 newcomers, 2 who know the genre, 1 pair, the owner | Everything in the roadmap that rests on bots |
| End of 1.2 | 5 **new** people | The first hour got better |
| End of 1.3 | 3 people, at least two guardians each | What each guardian wanted |
| 1.4 | Someone who uses a screen reader or switch every day | What a checklist misses |
| 1.5 | 3 returning players | Did anyone choose the dark? |
| Before 2.0 | 3 strangers with only a link | Can they start alone? |

Facts apart from guesses. No names. Results go in `docs/sessions/`, one page each.

## 8. When a fault is found

| Grade | Means | Answer |
|---|---|---|
| **Stop** | Loses a run or progress, blocks a floor, crashes | Before anything else; a release waits |
| **High** | Feature does harm or can't be used | In the current release |
| **Medium** | Wrong but avoidable | Next release |
| **Low** | Looks or words | When the file is touched |

Every report from a player is handed to the owner to accept. It is never closed by an agent.
