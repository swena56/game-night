# Torchworn: technical debt

Rewritten 27 December 2026 for 1.6.1; every line was checked in the code that day unless it says otherwise. D-01 to D-03 were counted again on 28 December for 1.9.0. It replaces the register of 1.1.0, whose paid rows
are listed at the end. [ROADMAP.md](ROADMAP.md) sets the order of work. This file says what is owed and why it matters.

- Pay a debt with the feature that needs it. None of these justifies a release of its own.
- Add a row when a shortcut is taken. Remove a row only with the commit that fixed it.
- **High** causes faults or blocks a release, **Medium** slows work, **Low** is untidy.

The foundations are sound: the rules don't draw or import React, `Math.random` isn't used in `src/core`, typing is strict, and `any` appears 19 times in `src` and
`server`. No rewrite is justified.

| ID | Debt | Evidence | Severity | Repayment | With |
|---|---|---|---|---|---|
| D-01 | **Solo and co-op rules are written twice** | `engine.ts` 6,805 lines, `coopEngine.ts` 7,242, against 5,638 shared in the 28 files of `core/actions/`. Both engines have grown since 1.1.0 (6,356 and 6,597). What is still written twice is listed in [ONE_RULEBOOK.md](ONE_RULEBOOK.md) | High | One rule a phase into `core/actions/`, each with a line in `one_dungeon_two_engines.test.ts`. Last: pages, contracts, and runes and sparks (1.9.0) | TW-305 |
| D-03 | `scene.ts` is the largest file | 8,682 lines, from 9,222 in 1.6.1 | Medium | The camera, then the per-frame parts. Measure draw calls before and after | TW-505 |
| D-04 | The rules reach into storage and sound | `engine.ts` imports `collectLorePage` from `save/storage`; `contentIndex.ts` imports from `audio` | Low | Pass storage in from the page; move the voice table into `core` | TW-305 |
| D-05 | Competitive modes keep a second set of rules alive | Five modes, and switches such as `plainSenses` across `src/core` | Medium | Frozen. Count which are played for a month, then choose | TW-704 |
| D-06 | A recorded daily or weekly run can't be checked after a rule change | REL-8 in `known-issues.json` | Low | Close the board when the rules change | Later |
| D-07 | The built client is committed | Each build adds about 4 MB of text to the history, and one earlier build stays beside it | Low | Leave it until there is a deploy pipeline | None |
| D-08 | Browser scripts that are in no workflow | `torchworn_graphics_browser.js` and `torchworn_coop_browser.js`. The second would have shown the broken Thornstalker (REL-22), since it has one in its party, but nobody ran it between 1.6.1 and 1.9.0, and it had two faults of its own by then. It takes two minutes and passes on 1.9.0 | **Medium** | Run both before each release. Add the co-op one to the nightly once it has passed a few times on GitHub's machines | Phase 8 |
| D-09 | **No numbers from a phone** | One laptop measured, and one minute on one phone | High | The benchmark on two phones | TW-005 |
| D-10 | Some phones lose the 3D view after about 15 minutes | REL-4. Recovery works; the cause is unknown | High on those phones | An hour measured on such a phone | TW-505 |
| D-11 | The first load is large | 730 kB with gzip comes before the title screen, **582 kB with Brotli**, which only the server's image has (`Dockerfile`). The first step needs 1,240 or 1,000 kB. Moving the rules engine out of the first load would save 148 kB, but the title reads the run from it, so it would bring no step forward | Low | Time the first step on a phone's connection | TW-603 |
| D-12 | The co-op server's round and action checks are optional | Only required with `COOP_STRICT_PROTOCOL=1` | Medium | Require them once every client sends them | TW-405 |
| D-13 | Done work is still marked `TODO #n` | 92 lines in `src` | Low | Reword when touched, so that TODO means something | Any |

## Paid since 1.1.0

Slow storage losing a run; no export of progress; two tabs on one run; the nightly testing old code and stopping at its first failure; two win bands; no cap on rooms;
everything loaded at once; the misnamed "Chain Grovekeeper"; `App.tsx` over 5,000 lines (D-02: 4,351 in 1.8.2, and a test holds it under 4,500).

## Not debt

- **No framework for entities or events.** The plain state object is why saves, replays and headless runs work.
- **`Date.now()` in the co-op engine.** It drives turn timers and presence.
- **Synthesised sound.** It keeps the game small and usable offline.
