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
| Check speed | `npm run perf` |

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

Reports and failure bundles are kept as artifacts. Bundles hold the config, commands, state and log of one run, and no
name, address or file path. At most 40 are written per batch; the dashboard folder keeps the newest 20 reports and 60 bundles.

## Tuning

`src/core/tuning.ts` holds twelve multipliers with limits and a version. All ship at 1. To change the game: play a baseline,
try the knob on the same seeds with `--compare`, confirm on seeds not used so far, then change the real number in the rules and
bump `TUNING_VERSION`. Nothing changes balance by itself.
