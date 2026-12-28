# Torchworn: technical debt

Rewritten 27 December 2026 for 1.6.1; every line was checked in the code that day unless it says otherwise. It replaces the register of 1.1.0, whose paid rows
are listed at the end. [ROADMAP.md](ROADMAP.md) sets the order of work. This file says what is owed and why it matters.

- Pay a debt with the feature that needs it. None of these justifies a release of its own.
- Add a row when a shortcut is taken. Remove a row only with the commit that fixed it.
- **High** causes faults or blocks a release, **Medium** slows work, **Low** is untidy.

The foundations are sound: the rules don't draw or import React, `Math.random` isn't used in `src/core`, typing is strict, and `any` appears 19 times in `src` and
`server`. No rewrite is justified.

| ID | Debt | Evidence | Severity | Repayment | With |
|---|---|---|---|---|---|
| D-01 | **Solo and co-op rules are written twice** | `engine.ts` 6,745 lines, `coopEngine.ts` 7,215, against 5,442 shared in the 23 files of `core/actions/`. Both engines have grown since 1.1.0 (6,356 and 6,597) | High | One rule a phase into `core/actions/`, each with a line in `one_dungeon_two_engines.test.ts`. Last: what can be used off the floor (1.6.1) | TW-305 |
| D-02 | `App.tsx` holds too much | 5,087 lines, from 5,815; about 80 `useState` and 40 `useEffect` | Medium | Under 4,500 lines, prompts and targeting first | TW-107 |
| D-03 | `scene.ts` is the largest file | 9,222 lines, from 8,520 | Medium | The camera, then the per-frame parts. Measure draw calls before and after | TW-505 |
| D-04 | The rules reach into storage and sound | `engine.ts` imports `collectLorePage` from `save/storage`; `contentIndex.ts` imports from `audio` | Low | Pass storage in from the page; move the voice table into `core` | TW-305 |
| D-05 | Competitive modes keep a second set of rules alive | Five modes, and switches such as `plainSenses` across `src/core` | Medium | Frozen. Count which are played for a month, then choose | TW-704 |
| D-06 | A recorded daily or weekly run can't be checked after a rule change | REL-8 in `known-issues.json` | Low | Close the board when the rules change | Later |
| D-07 | The built client is committed | Each build adds about 4 MB of text to the history, and one earlier build stays beside it | Low | Leave it until there is a deploy pipeline | None |
| D-08 | One browser script is in no workflow | `shattered_graphics_browser.js` runs through on 1.6.1 (2026-12-27; about three minutes). Two of its checks expected the old models and scenery built in one go, and were brought up to date | Low | Run it before each release, or add it to the nightly job | Phase 7 |
| D-09 | **No numbers from a phone** | One laptop measured, and one minute on one phone | High | The benchmark on two phones | TW-005 |
| D-10 | Some phones lose the 3D view after about 15 minutes | REL-4. Recovery works; the cause is unknown | High on those phones | An hour measured on such a phone | TW-505 |
| D-11 | The first load is large | 730 kB with gzip comes before the title screen, **582 kB with Brotli**, which only the server's image has (`Dockerfile`). The first step needs 1,240 or 1,000 kB. Moving the rules engine out of the first load would save 148 kB, but the title reads the run from it, so it would bring no step forward | Low | Time the first step on a phone's connection | TW-603 |
| D-12 | The co-op server's round and action checks are optional | Only required with `COOP_STRICT_PROTOCOL=1` | Medium | Require them once every client sends them | TW-405 |
| D-13 | Done work is still marked `TODO #n` | 92 lines in `src` | Low | Reword when touched, so that TODO means something | Any |

## Paid since 1.1.0

Slow storage losing a run; no export of progress; two tabs on one run; the nightly testing old code and stopping at its first failure; two win bands; no cap on rooms;
everything loaded at once; the misnamed "Chain Grovekeeper".

## Not debt

- **No framework for entities or events.** The plain state object is why saves, replays and headless runs work.
- **`Date.now()` in the co-op engine.** It drives turn timers and presence.
- **Synthesised sound.** It keeps the game small and usable offline.
