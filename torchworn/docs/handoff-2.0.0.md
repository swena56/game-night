# Hand-over: 2.0.0

Written 29 December 2026. Takes the place of [handoff-1.11.1.md](handoff-1.11.1.md). What 2.0 asked for, and what it does not prove, is in [RELEASE_CRITERIA.md](RELEASE_CRITERIA.md).

## Done

- **1.11.1 is on `main`** with the heroes' new look, which had been a proposal.
- **Three decisions by the owner, 29 December:** 2.0 needs the machine checks and the owner's decisions only; the names close to Shattered Pixel Dungeon's change and the numbers stay; the three lists of
  open reports are approved.
- **14 new names** (2.0.0; [CHANGELOG.md](../CHANGELOG.md) has old and new side by side). Ids are as they were, so saves, seeds and run codes are too. `tests/borrowed_names.test.ts` keeps the old ones out.
- **An old save shows today's names everywhere.** A party's save showed none of them, and in either kind rewards, offers, buy-backs, hidden finds and talents on offer kept the old ones (`src/core/savedNames.ts`).
- **The weekly fuzz found a real fault:** of two altars side by side the button always offered the same one. Mended, and its run is one of the fixed ones now.
- **Altars say what they do:** the Sanctuary Spring promised 40% of health and gives everything; two altars took a "yes" they were going to refuse.
- **Still poses with reduced motion** (#2749), **the even pace** on a slowed-down screen, and four screens put right: see the changelog.
- **The release workflow can pass.** Its first run ever showed that its bundle check never could. The committed bundle now has to come out of the source to the byte.
- **The 205 reports are marked** in the local inbox.

## Checks

@@CHECKS@@

## Open

| What | Needs |
|---|---|
| The deploy | The owner runs `python3 droplet.py` from the repository root, on a clean `main` that is pushed. Then the smoke test in [RELEASE.md](RELEASE.md) |
| The tags `torchworn-v2.0.0-rc.1` and `torchworn-v2.0.0` | The owner's yes |
| The benchmark on the slow computer | The owner; see the end of [render-profile.md](render-profile.md) |
| Torchworn reports in the live inbox | The server's access token |
| Everything under "Moved to after 2.0" in [RELEASE_CRITERIA.md](RELEASE_CRITERIA.md) | People, devices and nights |

## Setting up

As in [handoff-1.11.1.md](handoff-1.11.1.md), last section.
