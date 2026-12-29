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

On commit `c18d7b8b` (bundle `2.0.0+fcc634c1`), 29 December 2026:

| Check | Result |
|---|---|
| The whole release gate, on GitHub (run 52523323897) | Pass, 14 of 14: types, content, units, 10,800 floors, 60 full runs saved and reopened, two browser checks, fixed pictures, speed, memory, dependencies |
| The committed bundle is what the source builds, to the byte | Pass, same run |
| Nightly, nine jobs (run 52523330426) | Pass, nine of nine. 38 of 120 careful runs won, 32% (band 15–35%); 64 of 168 full runs by every test player |
| Weekly fuzz (run 52523337472) | Pass |
| Two people and two bots, computer and phone; six heroes on the real page | Pass, here |
| Saves of 1.1.0 to 2.0.0, and 68 real party saves of December | All open, with today's names. A run of 1.4.1 was brought in from a file on the real page |

On the build before, `2f271f3d`, which differs only in how old names in a save are refreshed:

| Check | Result |
|---|---|
| The release gate on this machine, four cores and no graphics chip | One of 60 long runs was cut off after 180 s; alone it ends after 152 s, and wins. The limit is 420 s now, as in the nightly. All else passed |
| Graphics, after a run, phone shop, saving and coming back, faults | Pass |
| Four rooms of four for 31 minutes, a player dropping out every minute | Pass. 16 of 16 connected at every sample, 28,784 commands taken and 592 refused (a hero down or dead, or a game just over), 30 returns, 95% of commands within 15 ms. The server's memory went up to 387 MB and came back to 298; no growth |

**The step from the live site's 1.3.1 to this** (release `5eeddd5f`, 25 December): a run started there was reopened after the change of server, in the same browser and on the same data: same floor, turn, health, gold and pack.
The first try showed a blank page: the browser may keep the list of games for an hour, and the kept one had no "torchworn". The page now asks whether that list changed. A page left open during the update has to be reloaded.

**A second time, on `c18d7b8b` itself, on the laptop** with its graphics chip:

| Check | Result |
|---|---|
| Six heroes; two people and two bots; after a run; phone shop; choices; party setup; input; endings; faults; match modes | Pass |
| Reload, resting, what guardians remember, a party going on below floor 25 | Pass, once the checks were mended: four had fallen behind the game. No fault in the game |
| Four rooms of four for 31 minutes | Pass: 29,408 commands, 30 returns, 95% within 18 ms, 16 of 16 connected at the end; the server's memory went from 185 to 239 MB |
| The release gate | No, for reasons of the machine: a unit test worker answered too late (all 2,967 tests passed), one speed figure was at 103% of its budget (83% when run again alone), the match modes ran out of time in software drawing, and eight pictures were 87 points too low in the Chromium used |

**Tagged:** `torchworn-v2.0.0` on `f396109e`, after the release workflow passed on that commit (run 52544347423). Smoke test on the laptop, through the real Game Night page: a solo run went down a floor, two people
met in one room, and the page served `2.0.0+fcc634c1`.

**Not proven by any of this:** a real phone, a person.

## Open

| What | Needs |
|---|---|
| The deploy | The owner runs `python3 droplet.py` from the repository root, on a clean `main` that is pushed. Then the smoke test in [RELEASE.md](RELEASE.md) |
| The benchmark on the slow computer | The owner; see the end of [render-profile.md](render-profile.md) |
| Torchworn reports in the live inbox | The server's access token |
| Everything under "Moved to after 2.0" in [RELEASE_CRITERIA.md](RELEASE_CRITERIA.md) | People, devices and nights |

## Setting up

As in [handoff-1.11.1.md](handoff-1.11.1.md), last section.
