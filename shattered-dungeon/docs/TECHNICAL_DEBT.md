# Torchworn: technical debt register

Written 2026-12-24 against `5fb1ba2` (1.1.0). Order of work is set in [ROADMAP.md](ROADMAP.md); this file says what is owed and why it matters.

**Verified** means read or run for this register. **Reported** means taken from an earlier document and not rechecked.

## How to use it

- Pay a debt with the feature that needs it. None of these justifies a release of its own.
- Add a row when a shortcut is taken. Remove a row only with the commit that fixed it.
- Severity is about the cost of leaving it: **High** causes faults or blocks a release, **Medium** slows work, **Low** is untidy.

## Summary

The foundations are sound. The rules don't import the renderer or React, `Math.random` doesn't appear in `src/core`, strict typing is on, and
there are 16 uses of `any` in `src` and `server`. **No rewrite is justified.** The debt sits in three places: rules written twice, three very large files, and
a pipeline that doesn't test the current game.

## Register

### Architecture

| ID | Debt | Evidence | Severity | Repayment | With |
|---|---|---|---|---|---|
| D-01 | **Solo and co-op rules are written twice** | Verified: `engine.ts` has 6,356 lines and `coopEngine.ts` 6,597. They share 18 files (3,970 lines) in `core/actions/`. Faults have come from the two drifting apart: talents, runes, forge stations, the shield rule | High | Move one rule at a time into `core/actions/`, each with a test that both engines agree. Start with attack resolution, death handling and stepping | TW-305 |
| D-02 | **`App.tsx` holds everything on screen** | Verified: 5,815 lines, 80 `useState`, 39 `useEffect`, 72 `useRef` matches | Medium | Take out prompts and targeting first, since they need one shared rule | TW-107 |
| D-03 | **`scene.ts` is the largest file, with very long methods** | Verified: 8,520 lines. `frame` is about 1,290 lines, `rebuildProps` 780, `rebuildFloor` 740 | Medium | Move out camera, then per-frame animation by kind of object. Measure draw calls before and after | TW-505 |
| D-04 | Very long rule methods | Verified: `executeTurnCommandInner` is about 1,270 lines, `stepOrAct` 550, `zapItem` 460 | Medium | Shrinks as D-01 is paid. Don't split for its own sake | TW-305 |
| D-05 | The rules reach into storage and sound | Verified: `engine.ts:96` imports `collectLorePage` from `save/storage`; `contentIndex.ts:34` imports from `audio` | Low | Pass storage in from the page; move the voice table into `core` | TW-305 |
| D-06 | Competitive modes keep a second set of rules alive | Verified: seven files, and switches such as `plainSenses` and `classic` across `src/core` | Medium | Freeze the modes, then decide which to keep | TW-704 |

### Saves

| ID | Debt | Evidence | Severity | Repayment | With |
|---|---|---|---|---|---|
| D-07 | **Slow storage loses the run** (fixed in 1.2, uncommitted) | Verified in a browser with a store that answered after 20 s: the page opened a fresh run after 6 s + 1.5 s, ignored the saved one once `turn > 0`, and three autosaves replaced both the save and its backup (`App.tsx`, `HYDRATE_TIMEOUT_MS`) | **Critical** | Keep the veil up, or refuse to save over an unread slot | TW-103 |
| D-08 | No export, and one previous copy per slot | Verified: no export code; `saveGameSlot` keeps one earlier copy | High for players | Export and import | TW-103 |
| D-09 | Two tabs on one run overwrite each other | Reported; no guard found | Medium | `BroadcastChannel` or a lock, with a plain message | TW-103 |
| D-10 | Few old saves in the fixtures | Verified: 7 files, all from before 1.0. None from 1.0 to 1.1 | Medium | Add one solo and one co-op save from every release | TW-001 |
| D-11 | Ranked runs die with every rule change | Reported: a recorded run can't be replayed after loot or stock changes | Low | Store the build with each entry; close a board when rules change | TW-604 |

### Pipeline

| ID | Debt | Evidence | Severity | Repayment | With |
|---|---|---|---|---|---|
| D-12 | **The nightly tests the wrong code** | Verified: it runs on `origin/main` (`252c872`, 21 December), which is 121 commits behind | High | Bring `main` up to date | TW-001 |
| D-13 | **The nightly stops at its first failure** | Verified: failed on 21, 22, 23 and 24 December. On the last two, every step after the unit suite was skipped: floors, bots, modes and determinism | High | Separate jobs, so one failure hides nothing | TW-002 |
| D-14 | Tests limited by the clock | Verified: `enemy_moves` timed out at 5 s and again at 15 s in CI; `feedback_2579_2580` at 20 s. The runner itself gives up when a worker is silent for 60 s, which failed runs whose tests had all passed (fixed in 1.2, uncommitted). `balance_sim` had a 120 s limit on `origin/main`; this commit already counts turns | High | Limit turns or steps, and keep one speed test with a calibrated yardstick (`npm run perf` has one) | TW-002 |
| D-15 | Two win bands on `origin/main` | Verified: there, `balance_sim.test.ts` still judges a small sample. On this commit only `balanceBand.ts` does, with 120 runs | Low | Goes away when `main` is brought up to date | TW-001 |
| D-16 | No version was ever tagged | Verified: no git tags, though the changelog runs from 1.0.0 to 1.1.0 | Medium | Tag 1.1.1 and follow `RELEASE.md` after that | TW-001 |
| D-17 | The built client is committed | Verified: a 2.6 MB file changes with every build. It makes rollback easy, and merges noisy | Low | Leave it until there is a deploy pipeline | TW-604 |
| D-18 | One browser script is stale | Reported: `shattered_graphics_browser.js` fails on 1.0.3, and passes without checking anything when given another client | Medium | Repair or remove it | TW-602 |

### Rendering and resources

| ID | Debt | Evidence | Severity | Repayment | With |
|---|---|---|---|---|---|
| D-19 | **No numbers from a real device** | Verified: every capture in `render-profile.md` comes from a software renderer | High | Benchmarks from two phones and a desktop | TW-005 |
| D-20 | Some phones lose the graphics context after about 15 minutes | Reported: seen on a Mali-G78. Recovery works; the cause is unknown | High on those phones | An hour-long measured session on that phone | TW-005, TW-505 |
| D-21 | Everything loads at once | Verified: about 990 kB compressed (shattered.js 832, three.js 134, CSS 26) | Medium | Load deeper regions, guardians, merchants and the archive later | TW-603 |

### Server

| ID | Debt | Evidence | Severity | Repayment | With |
|---|---|---|---|---|---|
| D-22 | No limit on the number of rooms | Verified by search: idle rooms are dropped and each socket is rate-limited, but nothing caps rooms or sockets | Medium for a public site | A cap, and a limit per address | TW-604 |
| D-23 | Round and action checks are optional in the protocol | Reported in `multiplayer-phase5-audit.md` | Medium | Require them once every client sends them | TW-405 |
| D-24 | Socket server accepts any origin | Verified: `cors: { origin: '*' }`. Game Night proxies it and seats use tokens, so the risk is small | Low | Restrict it in production | TW-604 |

### Housekeeping

| ID | Debt | Evidence | Severity | Repayment | With |
|---|---|---|---|---|---|
| D-25 | Many worktrees, several with uncommitted work | Verified: about 15 for Torchworn. 1.1.1 is entirely uncommitted | High: one mistake loses it | Commit 1.1.1 first. Then check each one and remove it with the owner's OK | TW-001, TW-006 |
| D-26 | Plans overlap | Verified: ten or more plan and audit files, with different phase numbers | Medium | ROADMAP.md is the order; the rest are detail or history | TW-006 |
| D-27 | Dead code | Verified: 26 exported names are used nowhere else in the project | Low | Delete when a file is touched | Any |
| D-28 | Done items are written `TODO #n` in the source | Verified: about 25 comments | Low | Reword when touched, so that TODO means something | Any |
| D-29 | A rename slipped | Verified: the Iron Gaol's armoured warden is called "Chain Grovekeeper", in its own name and in a quest line. "Grovekeeper" is the Thornstalker's path | Low | Rename it | TW-102 |

## Not debt

These look like debt and aren't.

- **No runtime framework for entities or events.** The plain state object is why saves, replays and headless runs work.
- **`Date.now()` in the co-op engine.** It drives turn timers and presence. Whether it can ever affect a result is worth one test, not a rewrite.
- **Three runtime libraries.** Players depend on React, three.js and Socket.IO. Nothing more is needed.
- **Synthesised sound.** It keeps the game small and usable offline.
