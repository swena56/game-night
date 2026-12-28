# Torchworn — Phase 6: production readiness report (2026-12-20)

Audit first, then fixes for verified defects only. Every claim below comes with a measurement or a reproducible
command. Branch `torchworn-world`, on top of `1722865`.

## 1. Summary

| | Before | After |
| --- | --- | --- |
| Generated floors failing validation (final floor, all rules) | 8/540 → **15 of 21,600 (0.07%)** across 3 seed sets | **0 of 21,600** (generator `2026-12-20.3`) |
| Bot runs ending in a stall or loop (18-run sweep) | **15/18** (auto-explore loops) | **0/60** (60-run sweep), 0/12 on a fresh seed set |
| Careful-bot wins, full 25 floors (normal) | 0/18 in the harness; the old harness hid loops behind its 700-turn floor cap | 20/60 (33%), average deepest floor 22.1 |
| Refused actions that still spent a turn | not measured | **0** (in ~710 refusals; the harness now checks this every run) |
| Vitest (full suite, balance bands included) | 960/962 (1 stale regex, 1 CPU-timing check) | **987/987** (25 new tests in 5 new files). The fast gate `npm run check:fast` passes in 2 min 42 s on 4 cores |
| Browser regression (`tests/shattered_browser.js`) | failing (stale: did not get past the Threshold intro) | passing, plus a new `tests/shattered_phase6_browser.js` |
| Runtime dependency audit (high or critical) | 2 high (`ws` under `engine.io-client`) | 0 |
| Torchworn CI | none (the repository CI ran no Torchworn checks) | fast gate on every push or PR + nightly long suite |

**Release readiness: ready for a release candidate**, with two open conditions. Neither blocks a candidate, but both
are needed before calling it final:
1. Frame-time and GPU-memory baselines on real devices (§2/§3). This host has no GPU, and SwiftShader numbers are
   not performance evidence. The in-game *Run benchmark* report is the instrument.
2. Root cause of the Mali-G78 WebGL context losses (~15 min into a session). Recovery is in place (9f85d56,
   1722865). The cause needs that hardware.

## 2. Architecture audit (§1)

Measured on `src/` (168 modules, 76.7k lines):

* **Layering holds.** `src/core` and `src/sim` import nothing from `render/`, `ui/`, `audio/` or `three`. The
  authoritative game state is plain data (`GameState`), the renderer reads it and listens to engine events, and
  animation cannot change turn resolution because the engine never waits on the view (see `combatAnim.ts`, which
  only reads events). Node runs the full game headless (bot sweeps, the co-op server).
* **No runtime import cycles** (Tarjan SCC over non-type imports: 0 cycles).
* **Coupling found:** `core/engine.ts` imports `save/storage.ts` (`collectLorePage`, bones cache). These are
  localStorage side effects inside game logic. They are wrapped in try/catch, so Node is unaffected, but in the browser
  they bypass the save path. *Backlog P3:* route them through an injected persistence port.
* **Largest structural debt: two engines.** `engine.ts` (solo, 4.8k lines) and `coopEngine.ts` (co-op/PvP, 5.6k lines)
  share 10 modules in `core/actions/`, but much rule code is still written twice. Every solo fix needs a co-op check.
  This phase found one example: the auto-explore fixes (D2–D4) live in `engine.ts`, while co-op bots pick frontiers
  with their own BFS in `coopBotAI.ts` (already ranked by walking distance). *Backlog
  P2:* keep moving rules into `core/actions/`, with a parity test per moved rule. Not done here, because the regression
  risk is high and no verified defect called for it.
* **God components:** `render/scene.ts` (7.3k), `ui/App.tsx` (5.3k), `ui/Modals.tsx` (3.1k). They work, but every
  feature lands in them. *Backlog P3:* split by concern as features touch them. No speculative refactor this phase.
* **Configuration:** balance values live in `content.ts` (3.3k lines of templates) and constants spread across
  modules (`light.ts`, `hunger.ts`, `inventoryRules.ts`). Each is testable and named, so no consolidation was done.
* **Error handling:** saves quarantine unreadable data, the renderer self-heals (CrashGuard, rebuilds after a context
  loss), and the co-op server validates and rate-limits commands. Gap found and fixed: the save connection leak (§6).

## 3. Defects found and fixed (§4, §5, §6, §10)

Each was found by the new tooling or the audit and has a regression test. D1–D10 and D12 were seen failing in a
sweep or bundle before the fix, and D11's test was run against the old `storage.ts` and fails there.

| # | Severity | Defect | Found by | Fix | Test |
| --- | --- | --- | --- | --- | --- |
| D1 | **Critical (softlock)** | A wounded explorer NPC could spawn in the only corridor to the stairs. They block their tile until helped, and with no food or draught to give, the floor past them was cut off for good. | bot sweep (SIM-12, floor 2): 400 turns of searching | `validateFloor` rejects layouts where the explorer is a cut tile to the exit, and generation retries | `auto_explore_phase6` (SIM-12), floor validator `npc_choke` rule |
| D2 | High | Auto-explore kept walking onto an item that didn't fit a full pack, then off and back ("Backpack full" forever). Players' auto-explore (X) did the same. | 15/18 bot runs looped | items that can't be picked up (and aren't auto-salvaged, lore or pack straps) are skipped | `auto_explore_phase6` (full pack, SIM-0) |
| D3 | High | Auto-explore shuffled between two tiles: targets were ranked by straight-line distance, and two frontiers on either side of a wall traded places as "nearest" with every step. | SIM-13 floor 22 | ranked by walking distance over known ground | bot sweep, `auto_explore_phase6` |
| D4 | High | Auto-explore could offer a target its own pathing couldn't reach (pathing avoids hazards). The hero stepped towards it and back forever. | SIM-16 floor 4 | every target must have a `planPathTo` route (nearest first, ≤12 tries) | `every auto-explore target has a real path` |
| D5 | Medium | `planPathTo` counted allies as obstacles only while they were in sight, so the route flipped as a ward went in and out of view. The hero shuffled for 18k turns (BAL-normal-rogue-1). Allies swap places when bumped, so they never block. | balance suite (one run turn-capped) | allies don't block planning | `route planning walks through allies` |
| D6 | Medium | Auto-explore stopped completely whenever an ally (ward or charmed creature) was visible | code read while fixing D2 | only hostile foes stop it | `a visible ally does not switch auto-explore off` |
| D7 | Medium | In brimstone armour, standing on lava or fire (harmless) still counted as "in a hazard", prompting an escape and stopping auto-walk | RS-2 floor 22 | brimstone is honoured, the same way `environment.ts` applies damage | `in brimstone armour, lava and fire are not hazards` |
| D8 | Medium | A gallows-yard room template could stamp a post onto a rescue quest-giver (prison floors), leaving the NPC inside a statue | floor validator (VF-5/6/17) | templates keep clear of quest NPC, prisoner, shop stalls and barrels | `floor_validator` |
| D9 | Medium | A quest-giver could spawn inside an optional vault that is later sealed behind a bargain door | floor validator (VF-50, VF-112) | quest NPCs are placed in ordinary rooms | `floor_validator` |
| D10 | Medium | Story scenes and landmarks are stamped *after* the generator's own validation: a `broken_cache` scene could fence off an item, and a landmark could force a lava crossing to the stairs | floor validator, fresh seed set (VG-205/239/270/291/370) | `generateFloor` validates again after the stamps and retries | `floor_validator` |
| D11 | Medium | Saves opened a new IndexedDB connection per write (never closed). The asynchronous open could also commit two quick saves out of order. | code audit; the test shows 7 opens for 7 saves | one shared connection, reopened if it closes | `save_integrity` (fails on the old code) |
| D12 | Low | Bot: after its 700-turn floor cap it stopped exploring even when it had never seen the stairs, then searched one spot forever | SIM-12 | keep exploring until the exit is seen | `auto_explore_phase6` |
| D13 | Low | Bot cleared an edge offer by writing state directly, which a replay can't reproduce | replay harness | `engine.declineEdge()` | `sim_harness` |
| D14 | Low | Auto graphics: a single check, step-down only, and it **overwrote a quality the player had picked** | code audit | see §5 | `auto_quality` |
| D16 | Low | Solo log read "You relights the sconce" (the shared co-op line substitutes the actor) | bot log tail | "You relight" in solo | `phase4_variety` |
| D15 | Test debt | `shattered_browser.js` had been failing since the Threshold intro shipped (fixed 150 ms sleep, intro never dismissed). One qol test regex was stale. | baseline run | dismisses the intro and waits on the turn counter | itself |

Balance after D2–D5: the careful bot's full-run win band (15–35%) still holds (`balance_sim` green). The 60-run sweep
has 33% wins, avg deepest floor 22.1, and reaches floor 21 in 88% of runs. Deaths cluster on floors 21–23 (Oculus
of Ruin charged blast 13, Ember Stinger 6, molten lava 8). Lava deaths are a bot habit: its fallback path accepts
hazards, and with `confirmDangers` off it never sees the prompt players get. *Backlog P3.*

## 4. Procedural generation validation (§5)

`src/sim/floorValidator.ts` + `scripts/validateFloors.ts`. These run on the floor `generateFloor` actually returns
(the same entry point both engines use), after every stamp. Every issue is reported, not just the first.

Rules: the generator's own `validateFloor` (exit, keys, barricade and levitation solutions, rooms, items, enemies,
chests, sconces, explorer, rituals), tile shape, entrance and exit tiles, perilous stairs (type, reachable), lava on the
only key-free route (failure), traps on the only route (*warning*: survivable, can be found by searching), enemies on
walkable tiles / not stacked / not on the entrance / reachable, item and chest tiles, quest NPC and shop reachability,
story scenes approachable, boss arena ≥ 24 open tiles within 3 of the boss, ≥ 4 safe spawn tiles within 4 steps of the
entrance (party spawn), explorer not a cut tile.

Coverage per seed: depths 1–25 (all 5 regions and 5 bosses), party sizes 1–4 in rotation, perilous floors every 4th
seed, and the 10-floor run every 5th seed. Each failing case records the seed, depth, run length, party size,
generator version, attempts used, fallback use and reasons (JSON via `--out`).

| Run | Generator | Floors | Failing | Fallback layouts |
| --- | --- | --- | --- | --- |
| VF × 400 (pre-fix) | .1 | 10,800 | 2 (npc_reach) | 0 |
| VG × 400 (pre-fix) | .2 | 10,800 | 5 (item stranded / lava route) | 0 |
| VF × 400 | .3 | 10,800 | **0** | 0 |
| VH × 400 | .3 | 10,800 | **0** | 0 |

About 0.8% of floors have a trap on every route to the stairs (warning, 86–97 per 10,800). Generation averages
4.6 ms (Sunken Cisterns) to 8.7 ms (Ashen halls) per floor. Retries are most common in the halls (453 per 2,000 floors).
Report: `docs/floor-validation-2026-12-20.json`.

## 5. Adaptive graphics (§3)

Presets Low/Medium/High/Ultra, plus independent overrides, already existed (render-profile.md §12). Added:
`render/autoQuality.ts`, a pure governor fed only by back-to-back *busy* frames (idle frames are throttled to 30 fps
on purpose). Frames go into 3 s windows. It steps down after 2 slow windows (< 40 fps) and up after 6 fast ones
(≥ 56 fps; on a phone 46, and down under 34, from 1.9.1), with a 15 s cooldown after any change. A level that was just dropped stays blocked for 180 s, and Ultra is
never chosen automatically. After a GPU context loss it is capped at Low for the session. Settings gain an **Auto**
button, which is the default and also applies to existing players' prefs, since they already had the old automatic
step-down. Picking a preset or any advanced override turns Auto off, so a player's choice is never overwritten. The
choice persists in `spd_prefs`, separate from run saves. Tests cover step-down, ignoring short hitches, slow climbing,
no oscillation over 10 simulated minutes at the edge, idle and gap filtering, and cap/sync.

## 6. Simulation framework (§6)

> Replaced on 2026-12-23. How it works now: [simulation-qa.md](simulation-qa.md).

`src/sim/simHarness.ts` + `scripts/simulate.ts`. These wrap the existing bot with:
* the **action history**: every top-level engine call, with nested calls excluded so each replays exactly once;
* **detectors**: stall (300 decisions on one turn), loop (400 decisions on ≤ 3 tiles with no foe in sight, no healing,
  same floor), exceptions, invariant breaks (actor and item sanity every 25 steps), and the bot giving up;
* **failure bundles** (config, actions, log tail, full state, FNV state hash) written to `data/sim-failures/`, and
  `--replay <bundle>`, which rebuilds the run from the seed and actions and confirms the hash. Every bundle in this
  phase replayed identically;
* **metrics**: wins, deaths, turn caps, per-floor reach, causes of death, damage dealt and taken, healing, torch oil,
  refused actions by kind, **refused actions that still spent a turn** (must be 0), and time per run;
* **parameters**: seed prefix, classes, policy (careful/strong/rogue), difficulty, depth, turn cap, ascension,
  unlocks.

60-run sweep (careful, normal, 25 floors, 6.5 s per run): `docs/sim-sweep-2026-12-20.json`. Bot survival is reported,
but it isn't the quality measure. The detectors and the zero-spent-refusals check are.

## 7. Saves (§10)

Already in place and verified this phase: `SAVE_VERSION` with `migrateSaveState` (each field added since v1 is
defaulted, newer saves are refused with a clear message, damaged ones are quarantined under `corrupt-<time>-<slot>`),
a transactional IndexedDB write that keeps the previous save as `previous:<slot>`, a localStorage fallback, settings
stored apart from saves, and the QA sweep's mid-run save round trip (state identical after restore, co-op and solo).
Fixed: D11. New test: a round trip after combat turns and a floor change restores identical state.

## 8. Diagnostics (§14) and release (§15, §16)

* Perf panel (dev): build id (`<version>+<sha>[.dirty]`), seed, class, floor, turn, run status, Auto graphics status,
  and **Copy repro**: a JSON snapshot (build, config, hash, recent log, full state) that `GameEngine.fromState`
  restores. Dev diagnostics events now carry the build id.
* CI: `.github/workflows/torchworn.yml` runs on every push or PR touching the game: type check, vitest without the
  long balance bands, 1,080 floors, 6 bot runs, production build, the two browser tests and the dependency audit,
  keeping failure artifacts. `torchworn-nightly.yml` runs the full suite, 10,800 floors, 60 bot runs, the mode sweep
  and determinism, keeping reports and bundles.
* `npm run check:fast` / `check:nightly` / `validate:floors` / `simulate` / `audit:deps`.
* `docs/RELEASE.md` covers versioning, the checklist, deploy, rollback, privacy-conscious error reporting, supported
  browsers and known limitations. `CHANGELOG.md` is new.

## 9. Not done this phase, and why

| § | Item | Status |
| --- | --- | --- |
| 2 | GPU frame time, texture memory, shader-compile cost on real devices | Needs hardware: SwiftShader gives 2–3 fps. Instruments exist (perf panel, *Run benchmark*, soak test). Last SwiftShader sample: 96 calls, 51k triangles, 43 textures, 6 lights, ≈ 14.7 MiB estimated GPU memory (floor 1, Medium). |
| 7 | Browser e2e for co-op join, spectator, refresh/suspend, touch, fullscreen | Existing scripts cover parts (`shattered_coop_browser.js`, `shattered_qol_browser.js`, `shattered_phone_shop.js`, `shattered_webgl_recovery.js`) but need a dev server and aren't in CI yet. *P2:* fold them into the CI browser step. |
| 8 | Visual regression with reference images and tolerances | Fixed-seed captures exist (`docs/graphics-comparison/`, `shattered_fx_shots.js`, `shattered_world_shots.js`), but nothing compares them automatically. *P2.* |
| 11 | Network fault injection (latency, duplicates, reordering) | Covered earlier: `scripts/network-soak.ts`, `coop_reliability_phase5`, `coop_reload_phase5` (seq and duplicate-command handling). Not extended this phase. |
| 12/13 | Accessibility and polish sweep | Covered by phases 2/7 (keymap rebinding, reduced motion, colour-vision filters, shape cues, UI scale, volume channels). One overlap found: the dev perf panel draws over modals. *P3.* |

## 10. Prioritised backlog

| P | Item |
| --- | --- |
| P1 | Real-device benchmark reports (one desktop, one mid phone, the Mali-G78 phone) from *Run benchmark*. Record them in render-profile.md. |
| P1 | Mali-G78 context-loss root cause (GPU heartbeat data is in `data/torchworn-dev.jsonl`). |
| P2 | Move remaining duplicated solo/co-op rules into `core/actions/`, with a parity test each. |
| P2 | Put the co-op, qol and phone browser scripts into CI (start a vite server in the job). |
| P2 | Automatic image comparison for the fixed-seed captures, with a review step before updating references. |
| P2 | In-game runtime fallback for an explorer already blocking a corridor in an existing save: let the hero squeeze past after asking (D1 prevents new cases only). |
| P3 | Bot: never take lava on the fallback path (8 of 40 bot deaths). |
| P3 | Bot: cut refused calls (`useWeaponArt`, `interactQuestNpc`, `buyShopItem`: ~60–80 a run). They cost no turns, only noise. |
| P3 | Route `collectLorePage` / bones cache out of `core/engine.ts`. |
| P3 | Dev perf panel: sit below modals. |

## Reproduce

```
cd shattered-dungeon
npm run check:fast                                   # ~3 min on 4 cores
npx tsx scripts/validateFloors.ts 400 --prefix VH     # 10,800 floors, ~70 s
npx tsx scripts/simulate.ts 60 --json /tmp/sim.json  # ~7 min
npx tsx scripts/simulate.ts --replay sim-failures/<bundle>.json
node ../tests/shattered_phase6_browser.js            # after npm run build:bundle
```
