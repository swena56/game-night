# Simulation and quality checks

Torchworn can be played without a screen, by the same rules players get, thousands of times. This page says what is where,
how to use it. What it found, and what it cannot tell you, is in
[simulation-qa-findings.md](simulation-qa-findings.md). Developers only: it names guardians and endings.

## Quick use

Run from `shattered-dungeon/`.

| To | Run |
|---|---|
| Play a batch | `npm run simulate -- --runs 1000 --agent balanced` |
| Watch one run in text | `npm run simulate -- --seed 827194 --agent explorer --trace` |
| Use more processes | `npm run simulate -- --runs 10000 --workers 8` (about 600 MB each) |
| Play every agent and keep it for the dashboard | `npm run simulate:balance` |
| Replay runs that once broke a rule | `npm run simulate:regression` |
| See results | `npm run dashboard`, then choose a report |
| Watch a failure drawn by the game | the dashboard links to `dev/replay.html`; choose the bundle |
| Replay a failure in text | `npm run simulate -- --replay sim-failures/x.json --trace` |
| One page about a build, beside an older one | `npm run one-page -- report.json --before older.json --md docs/x.md` |
| Compare two versions on the same seeds | `npm run simulate -- --compare before.json after.json` |
| Try a change without making it | `npm run simulate -- --runs 120 --tune foeDamage=0.9` (`--knobs` lists them) |
| Check floors | `npm run validate:floors -- 400 --workers 3` |
| Fight guardians in a grid of builds | `npx tsx scripts/bossLab.ts sweep 10 --light torch_out --sanity 20` |
| Check speed | `npm run perf` (`-- --baseline` writes a new one, only on a quiet machine) |
| Compare two revisions of the code | `npm run compare:revisions -- v1 HEAD --runs 60 --agent all` |
| Cut a failure down to the commands that cause it | `npm run simulate -- --minimize sim-failures/x.json --out small.json` |
| Save, close and reopen runs on the way | `npm run simulate -- --runs 20 --resume 1` |
| Play every omen | `npm run simulate -- --runs 32 --agent gambler --challenges each` |
| Play a saved setup | `npm run simulate -- --config sim-configs/survival-start.json` |
| Fuzz | `npm run simulate:fuzz -- --prefix ANYTHING-NEW` |
| See whether a long session keeps growing | `npm run memory -- --rounds 24` |
| Check that it still looks the same | `npm run visual`, or `npm run visual -- boss shop` for some scenes |
| Ask whether a version may go out | `npm run check:release` (`-- --quick` without the long parts) |

`npm run simulate -- --help` lists every option and agent. A batch exits 1 when a run breaks a rule, hangs or does not
replay. A win rate never fails one; only `npm run balance:band` judges that, on 120 runs.

## How it is put together

```
 rules (src/core)      GameEngine: seeded, no screen, no clock, no Math.random. Emits events; saves and loads itself.
     ^        ^
 commands     events
     |        |
 agents ---- harness ---- invariants, metrics      (src/sim)
                 |
        report (pure) ---- command line (scripts/simulate.ts), dashboard (dev/sim-dashboard.html)
```

- **One set of rules.** Agents call `execute(engine, command)` (`sim/commands.ts`). It accepts only what a player can do, by
  name, and the engine decides whether it is allowed. Nothing in `sim/` changes the state directly.
- **Decisions are apart from presentation.** Animation, sound and pacing live in `src/render` and `src/ui` and listen to
  events. The engine never waits for them.
- **Repeatable.** A run is its config plus its commands. The dice are saved with the state. Every 50 steps the harness notes a
  fingerprint, so a replay can say where it left the recording, not only that it did. Cosmetic randomness is in `src/render`
  and never touches the run's dice.
- **What an agent may see.** Ordinary agents (`sight: player`) use what is lit, explored and identified. The three older
  balance bots (`knows_stairs`) also walk to stairs they have not seen. `exploit` sends nonsense on purpose.
- **Not shipped.** The game does not import the agents, reports, dashboard or replay page; a test holds that. Tuning knobs are
  in the shipped code at 1, and a test holds that nothing in the game turns them.

Known untidiness, left alone: `core/contentIndex.ts` imports a name list from `audio/`. Solo and co-op are two engines that
share their rules through `core/actions`, `combat`, `ai` and others; the agents play solo only, and co-op is played by
`sim/coopSim.ts` and `sim/qaSweep.ts`.

## Agents

| Agent | Plays |
|---|---|
| `balanced`, `practised`, `nightblade` | the older balance bots: careful, stronger, and stealthy |
| `beginner` | misses marks, heals late, wears what it finds |
| `explorer`, `speedrunner` | sees every room; takes the first stairs |
| `aggressive`, `survivalist` | picks every fight; avoids what it can |
| `strategist`, `optimizer`, `hoarder` | plans purchases; chases gear; never uses anything up |
| `darkness` | torch low or out |
| `gambler` | opens seals, uses altars, wears cursed gear, takes the dangerous stairs |
| `random` | any legal command |
| `exploit` | plays well, and slips in malformed and impossible commands |

## What is checked after every few steps

Health, sanity, hunger, oil, gold and charges in range; no item in two places; no two creatures with one id; no creature in
a wall; time never runs back; guardians never skip or repeat a stage; one bounty at a time; no endless summons; a reachable
way down; no number that is not a number; a save that loads to the same state. Also stalls, circles, exceptions, refused
commands that cost a turn, and a clock for runs that never end.

Floors (`sim/floorValidator.ts`): everything above that applies, plus locks played in the order a hero meets them (keys
are counted and spent), treasury keys that exist, no ground walled away, merchants, quests, fires and hidden rooms that can be
reached, room to fight a guardian, and light near enough to walk back to.

## Continuous integration

| When | What | Fails on |
|---|---|---|
| Every push and pull request | type check with scripts, fast tests, 40 seeds of floors, regression runs, every agent once, speed, browser scripts | a broken rule, a failed test, a rule several times slower |
| `main` | 160 seeds of floors, 42 full runs, guardian grid | a broken rule |
| Nightly | everything, 400 seeds and 100 fresh ones, 168 full runs on that day's seeds, guardian grids, win band, co-op modes | the above, and a win rate outside 15-35% of 120 runs |
| Nightly, not blocking | memory over a long session; the fixed pictures | growth; pictures never block |
| Weekly (`torchworn-fuzz.yml`) | 360 hostile runs on new seeds, each saved and reopened; every omen | a broken rule |
| Release candidate (`torchworn-release.yml`) | `check:release` on the tagged commit, and whether the committed bundle is what the source builds | any gate, or an open critical or high issue |

Reports and failure bundles are kept as artifacts. Bundles hold the config, commands, state and log of one run, and no
name, address or file path. At most 40 are written per batch; the dashboard folder keeps the newest 20 reports and 60 bundles.

## Pictures

`tests/shattered_visual.js` draws 28 fixed scenes with the shipped bundle: regions, light, water, lava, fire, foes, a marked blow,
a swing, the five halls, and the main screens on a desktop and a phone. The page's clock, frames and randomness belong to the
script, so a scene is drawn at the same moment every time. Two full runs on one machine differ in 0% of blocks.

- **Tolerance:** pictures are cut into blocks of 16 by 16 pixels. A block counts when its mean colour has moved by more than 12 of
  255, and a scene fails when more than 2% of its blocks count. Edges and grain pass; a light, a model or a panel doesn't.
- **A scene fails:** open `report.html` (the path is printed): before, now, and the changed blocks in red. A scene that shows
  nothing, or not what it is meant to, fails whatever the baseline says.
- **The change was meant:** look at it, then `node tests/shattered_visual.js --update <scene>` and commit the picture with the change.
- Another machine's graphics driver may need pictures of its own. In CI the comparison is uploaded and never blocks.

Build the bundle first. Run nothing heavy beside it: a scene that waits too long for the page is called broken.

## Adding a check

- **A rule that must always hold:** `src/sim/invariants.ts`. Return a sentence that names the thing and the tile. Every agent, the
  replay page and the minimiser use it at once.
- **A rule for floors:** `src/sim/floorValidator.ts`.
- **Something to measure:** `src/sim/metrics.ts`, then a line in `buildReport`. Raise the version when an old field changes its
  meaning, and give every rate its sample.
- **State a foe or floor needs from one turn to the next** belongs in the saved state. `--resume` finds what doesn't: it plays a
  recording beside a copy that is saved and reopened, and stops where they part.

## When it is slow

`npm run perf` gives each part of a turn in milliseconds, and as a share of its budget. The budget is in units of a yardstick (sums
and object work timed just before), so a slower computer doesn't fail it. If it says the machine was busy, only medians are
judged. For the picture: Settings, Performance panel, or `node tests/shattered_profile.js`.

## Tuning

`src/core/tuning.ts` holds twelve multipliers with limits and a version. All ship at 1. To change the game: play a baseline,
try the knob on the same seeds with `--compare`, confirm on seeds not used so far, then change the real number in the rules and
bump `TUNING_VERSION`. Nothing changes balance by itself.
