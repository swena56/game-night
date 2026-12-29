# Torchworn: release criteria

Written 2026-12-24. This says **when** a version may go out. [RELEASE.md](RELEASE.md) says **how**. Stage and item numbers are in [ROADMAP.md](ROADMAP.md).

Tick a box only with evidence: a run, a commit, a session note. "The code exists" isn't evidence.

## Every release

- [ ] All gates in [QUALITY_STRATEGY.md](QUALITY_STRATEGY.md), section 3, are green on the exact commit
- [ ] The last nightly on that commit, or the same commands by hand, is green
- [ ] Saves from every released version load. If the format changed, `SAVE_VERSION` went up and the older build refuses the save politely
- [ ] No open fault that loses progress, blocks a floor, or crashes
- [ ] The full-run win band holds on **fresh** seeds, and the curve by floor has been looked at, not only the rate
- [ ] A person has played three floors where something changed, on a phone
- [ ] Changelog written in plain words; version, tag and served build id agree
- [ ] The owner has approved the merge, push, tag, restart and deploy, each one separately
- [ ] The step back has been thought through: revert, or fix forward?

## By stage

| Release | May ship when |
|---|---|
| **1.1.1** | It is on `main` and tagged; stations and combos have been seen working in a real co-op room; the reconnect soak passed |
| **1.2** | Explore takes under 10 presses on an empty lit floor; 20 fast taps through a guardian's death choose nothing; every interruption case keeps the run; five newcomers did better than the first five |
| **1.3** | No ordinary floor costs over 1.5 times the one before; the careful bot loses 8–15% of guardian fights from floor 10; two people name a tense moment before floor 10. **State 24 December:** built, not met; see [descent-1.3.md](descent-1.3.md). The 8–15% line needs the owner's decision: the bots only reach it by shutting out a hero in shop gear |
| **1.4** | Fewer items than before; every class within 12 points of the average; five floors finished by keyboard, by screen reader and with one thumb |
| **1.5** | Two of three testers douse the torch unprompted; the room causes 10–15% of kills; three or more new kinds in run 10 |
| **1.6** | An hour on a mid-range phone with no lost context; the owner approves the pictures and the sound; half of testers can say what light has to do with memory |
| **2.0** | Everything below |

## 2.0: finished, for the owner and friends

**Decided by the owner on 29 December 2026: 2.0 needs the machine checks and the owner's decisions, nothing else.** Torchworn is for friends (decision 11), so 2.0 means finished and left alone,
not launched. What only a public game needs is kept further down.

| Needed for 2.0 | State |
|---|---|
| - [x] Every machine gate on the exact commit | Pass: [handoff-2.0.0.md](handoff-2.0.0.md) |
| - [x] A green nightly and a green fuzz run | Pass, same page |
| - [x] The browser checks no workflow runs, the 31-minute soak, saves of older versions | Pass, same page |
| - [x] No critical or high fault open | [known-issues.json](known-issues.json) |
| - [x] The owner's decisions: what 2.0 needs, the names, the reports | 29 December 2026 |
| - [ ] Tagged and live, and the build on the site is the one tagged | The owner: [ROAD_TO_DONE.md](ROAD_TO_DONE.md), A7 and A8 |

**Moved to after 2.0, and not done.** Nobody should read 2.0 as proof of any of these:

| | State on 29 December |
|---|---|
| - [ ] The owner has finished a full run by hand | None on record |
| - [ ] Five friends watched, three with a finished run, more than half starting again unasked | 0 |
| - [ ] One five-floor evening in co-op played to its end by two to four friends | None on record |
| - [ ] Someone who relies on access tools has played from the title to floor 2 unaided | A script has, over five floors: [access-runs.md](access-runs.md) |
| - [ ] It holds 30 frames a second on a computer and two phones, and keeps its view for an hour on a phone | One laptop on 1.8.2 to 1.10.0: 25 to 38 in a large fight while cool, 14 to 24 once hot and busy ([render-profile.md](render-profile.md)). No phone measured for an hour |
| - [ ] The owner's ears on the music, and eyes on the creatures rebuilt in 1.7 | Open |
| - [ ] One run moved between two real devices by file, both ways | Not done |
| - [ ] Seven green nights in a row | The count starts with the first nightly on 2.0.0 |
| - [ ] One deploy and one rollback from the written steps alone | Written, not practised |

**Co-op** stays a **beta** until that evening has gone well. **Competitive modes** ship frozen, under "More". Neither can hold up the release unless it damages a solo run or someone's progress.

## Not needed for 2.0

New regions, heroes or guardians. Recorded music. Translation. App stores. Accounts. The run card. The co-op rework.

## Stop the release if

- Any fault loses a run or progress, however rare
- The origins audit finds copied text or code that is still in the game
- More than one watched newcomer in five can't get past the first floor unaided

## If it ever goes public

**State today** is what was found on 2026-12-24.

| | Blocker? | State today |
|---|---|---|
| **Play** | | |
| - [ ] Stages 0 to 4 are done | Yes | Not started |
| - [ ] 15 people have been watched, at least five of them on 1.5 | Yes | 0 |
| - [ ] More than half start a second run unprompted | Yes | Unknown |
| - [ ] No known softlock; 21,600 floors with no failure | Yes | 0 of 1,080 fail in this check; 0 of 21,600 on 20 December |
| - [ ] At least three people besides the owner have finished a full run | Yes | None on record |
| **Trust** | | |
| - [ ] Export and import work between two real devices | Yes | Missing |
| - [ ] Slow or full storage never costs a run | Yes | **Fails** in 1.1.0: reproduced (D-07). Passes in 1.2, uncommitted |
| - [ ] A crash leads to a page that says the run is safe | Yes | Partial |
| - [ ] A short privacy page: what is kept, where, for how long | Yes | Terms exist in the settings text only |
| **Reach** | | |
| - [ ] Budgets met on three real devices | Yes | No device measured |
| - [ ] One run each in Chrome, Firefox, and Safari on an iPhone | Yes | Chromium only |
| - [ ] First step in under 10 s on a mobile connection | Yes | Not measured |
| - [ ] Text at least 12 px on phones, contrast checked, main controls 44 px | Yes | Base text starts at 11 px |
| - [ ] A complete keyboard run and a complete screen-reader run | Yes | Neither on record |
| **Right to publish** | | |
| - [ ] Origins audit signed off by the owner | **Yes** | Not started |
| - [x] A licence for the project, chosen by the owner | **Yes** | GPL-3 for Torchworn, 25 December 2026 |
| - [ ] Credits: three.js, React, Socket.IO, fonts, inspiration | **Yes** | Font licences are in the repository; notices for three.js and React are inside the bundle |
| **Running it** | | |
| - [ ] A deploy and a rollback, each done once from the page alone | Yes | Written, not practised |
| - [ ] Limits on rooms and connections; twice the expected load for 30 minutes | Yes | Rate limits per socket; no cap on rooms |
| - [ ] Someone hears when the site or the co-op server is down | Yes | Health checks exist; no alert found |
| - [ ] A way to send feedback from inside the game | Yes | Through Game Night only |
| **Front door** | | |
| - [ ] A page of its own, six screenshots from real play, five-floor demo | Yes | Missing |
| - [ ] Trailer | No | Missing |
