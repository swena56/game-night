# Working plan: old saves and rollback (phase 6B)

Written 2026-12-22 from a real test, not only from reading. Part of `remaining-work.md`.

**Result wanted:** nobody loses a run to the 1.0 update, and we know what a rollback costs before we need one.

## What the test showed

Bots played on two older versions and wrote 31 saves: 15 on `98c8865` (12-20) and 16 on `main` at `252c872` (12-21). Thirteen were taken
mid-boss, between 30% and 57% health. Each was then loaded into `871a9c9` (`da0ac58` plus the three small fixes).

| Direction | Solo | Co-op |
|---|---|---|
| Old save, new version | **27 of 27 load** with the same gold, items and health. A bot then played up to 250 turns, checked every 25 steps, and saved again: no fault | 4 of 4 load, save and load again. **Not played on** |
| New save, old version (a rollback) | 15 of 16. **One crashed** | 2 of 2 load; not played on |

**So rollback isn't free, even though `SAVE_VERSION` didn't change.** The crash was in `updateBounty`: the save held the new
"Light Feet" bounty (`unsprung`), which the older version doesn't know. "Map the Wings" (`survey`) is new too, and new foes, items
and services could do the same. `RELEASE.md` says saves stay compatible while the
number is unchanged. That is true going forward, not going back.

**Not covered:** the unfinished phase 2 work and the staged bosses; saves from floors 11–23 and full packs (the late save is from floor 24);
a real browser's storage; ranked and competitive rooms; saves older than 12-20.

## Decided 2026-12-22: a rollback refuses newer saves (choice A)

| Choice | Effect after a rollback |
|---|---|
| **A. Raise `SAVE_VERSION` to 2 (chosen)** | The older game says the save is from a newer version and sets it aside. Predictable, but the run can't continue there |
| B. Leave it at 1 | Most runs continue; some crash part-way, and nobody can say which |

With A, old saves still load in 1.0: the step from 1 to 2 only fills defaults. Set-aside saves are kept, but nothing brings them back
automatically. Either way, prefer fixing forward to rolling back once people have played 1.0.

## Work

Do this after the boss merge, on the frozen rules:

- [ ] Raise the number, add the `if (v < 2)` step in `migrateSaveState`, and correct "Rollback" in `RELEASE.md`
- [ ] **Co-op has no version check at all.** `COOP_SAVE_VERSION` is written, but `CoopEngine.fromState` never reads it, although
      `RELEASE.md` says changed saves are quarantined. Refuse newer saves with a clear message, and keep the file
- [ ] Removed fields (transmog, ward behaviour, trims, stash, pact relics, mutators): ignore them on load. Test a hero already holding a pact
      relic, a transmogged item and a full stash. **Items in a stash must not vanish:** move them to the pack or say what happened.
      First check whether any player could ever have put one there
- [ ] A boss saved mid-fight under the old rules, now with stages: load at 57%, 42% and 30%, and check the right stage starts
- [ ] Co-op: load, then play 200 rounds with bots, with one player leaving and rejoining

## Test files to keep

- [ ] Commit six of the saves, compressed, as `tests/fixtures/saves/*.json.gz`: about 140 KB in all. Early solo, two mid-boss, floor 24, and
      two co-op
- [ ] Add saves from the last phase 2 commit, and one full pack from floors 15–20
- [ ] One test, `tests/old_saves.test.ts`: load each, compare gold, items and health, play 100 turns, check the invariants, save and reload.
      Under 10 seconds
- [ ] From 1.0 on, every release adds two saves of its own, so the next version is tested against what players really have

All 31 saves and the two scripts are in `~/torchworn-backup-2026-12-22/old-saves/` (17 MB, not in git). From `shattered-dungeon/`:

```
D=~/torchworn-backup-2026-12-22/old-saves
npx tsx $D/make.mts <checkout>/shattered-dungeon <label> <output folder>    # write saves with that version, about 30 s
npx tsx $D/load.mts "$PWD" $D main                                         # load them here, about 10 s
```

**Done when:** every fixture loads and plays on in solo and co-op, a newer save is refused politely in both, and `RELEASE.md` matches.
