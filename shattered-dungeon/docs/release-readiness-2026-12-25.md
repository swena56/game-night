# Release readiness, 25 December 2026

Version 1.3.1 with the changes under "Unreleased" in the changelog, on branch `torchworn-quality`. Every number was measured on one
four-core Linux machine with software-rendered Chromium. Open issues: [known-issues.json](known-issues.json).

## Decision

**Ready for play at home. Not ready for the public.** No known fault loses progress, crashes or blocks a floor. Two high issues stop
a public release, and only the owner can settle them: names and numbers that follow a GPL-3 game (REL-1), and the missing licence
(REL-2). Nobody has measured a real phone or watched a new player either.

## What was run

| Check | Result |
|---|---|
| Unit and integration tests | 2,007 of 2,007 pass; the slow balance files, 30 of 30 |
| Floors | 10,800, none fail, no fallback layouts; 113 have a trap on a needed route (a warning) |
| Full runs, 15 agents | 60 runs, 337,159 turns, every fifth saved and reopened as it was replayed. 9 won (15%, 95% range 8–26%). One fight without an end (REL-9, fixed since), no broken rule |
| Against 1.3.1, same 30 seeds, 6,000 turns | Every run ends the same: the fixes change no ordinary play. Measured before chaplains were limited |
| Careful bot, 120 full runs, chaplains limited | 27 won (23%), target 15–35% |
| Gear pairs | 1,421 pairs worn together in 47 builds: no fault, no endless trigger |
| Every omen, 16 runs | No fault |
| Pictures | 28 scenes; a second full drawing differs in 0% of blocks. A dimmer torch and a changed panel colour were planted, and both were caught |
| Browser | Main, match modes, co-op, terrain save, safe progress, resume, and endings on a phone: pass |

Not run: the 31-minute reconnect soak, the guardian sweep, endings on a desktop, Firefox and Safari's engine. The
workflows were checked for syntax only: they have never run on GitHub.

`check:release --quick` ran every quick gate and all passed. Its answer is still no: uncommitted changes, REL-1 and REL-2.
Building the bundle twice gives the same bytes.

## Speed and memory

| | Before | After |
|---|---|---|
| Page held by autosave, all 25 floors seen, while playing | 3.1 s of 12 s (26%) | 0.7 s of 12 s (6%) |
| Saves in those 12 s | 21 | 6 |
| Longest single hitch | 106 ms | 101 ms |

A turn takes 0.7–0.9 ms in the middle case, the same as in 1.0.1 and 1.3.1. After 24 runs in one process the heap grows 25 kB a run,
which is flat. One run's save grows by about 210 kB a floor, to 4.5 MB.

The single hitch hasn't gone, only become rare (REL-6). It goes when each floor is saved as its own record.

## Faults found and fixed

| Fault | Found by |
|---|---|
| Foes forgot their patrol, patience and cry for help when a run was reopened | saving and reopening during a replay |
| An upgrade to a quest or challenge reward no longer matched after a reload | the same |
| The first action after a load could count as a move, which Echoes copy | the same |
| Autosave held a late run for a quarter of the time | measured in the browser |
| A page left open across an update could join a newer co-op server | reading the connection code |
| Two chaplains could mend an armoured foe for ever. Each now has five mends | 60 full runs |
| The speed check called every machine busy, and so never judged the slow tails | it refused to write a baseline |

The first three could also have made an honest daily run that was closed and reopened fail its check. That follows from the code and was
not reproduced.

## The endless fight, before and after

`npm run simulate -- --seed RC-1 --agent optimizer --classes mage`: it was stuck on floor 19 by turn 12,681, where two chaplains mended a
Gaol Bulwark for ever. With five mends each the same run goes on, and ends on floor 22.

## Next

1. Owner: REL-1 and REL-2.
2. Five people new to the game, with [play-session-sheet.md](play-session-sheet.md), and the benchmark on two phones.
3. One run of each new workflow on GitHub, then the runner's own pictures as its baseline.
4. A minor version that saves each floor as its own record.
