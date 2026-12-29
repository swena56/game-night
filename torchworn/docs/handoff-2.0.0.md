# Hand-over: 2.0.0

Written 29 December 2026. Takes the place of [handoff-1.11.1.md](handoff-1.11.1.md). What 2.0 asked for, and what it does not prove, is in [RELEASE_CRITERIA.md](RELEASE_CRITERIA.md).

## Done

- **1.11.1 is on `main`** with the heroes' new look, which had been a proposal.
- **Three decisions by the owner, 29 December:** 2.0 needs the machine checks and the owner's decisions only; the names close to Shattered Pixel Dungeon's change and the numbers stay; the three lists of
  open reports are approved.
- **14 new names** (2.0.0; [CHANGELOG.md](../CHANGELOG.md) has old and new side by side). Ids are as they were, so saves, seeds and run codes are too. `tests/borrowed_names.test.ts` keeps the old ones out.
- **A party's save shows today's names.** Only a solo run's did (`src/core/savedNames.ts`).

## Checks

@@CHECKS@@

## Open

| What | Needs |
|---|---|
| Merge, push, tag, restart, deploy | The owner's yes, each one |
| Marking the reports: commands at the end of [open-reports-2026-12-28.md](open-reports-2026-12-28.md) | The server's access token |
| Everything under "Moved to after 2.0" in [RELEASE_CRITERIA.md](RELEASE_CRITERIA.md) | People, devices and nights |

## Setting up

As in [handoff-1.11.1.md](handoff-1.11.1.md), last section.
