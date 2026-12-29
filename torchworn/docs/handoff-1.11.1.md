# Hand-over: 1.10.1

**Done with:** go on from [handoff-2.0.0.md](handoff-2.0.0.md).

Written 28 December 2026. Takes the place of [handoff-1.10.0.md](handoff-1.10.0.md). The order of work is in [ROADMAP.md](ROADMAP.md), section 18; what 2.0 asks for is in [RELEASE_CRITERIA.md](RELEASE_CRITERIA.md).

## Done

- **The co-op browser check passes from start to finish,** three times of three on 1.10.0 on a graphics card. The failures before were waits that ran out: in software drawing one page held still for 24 s. `SPD_ANGLE=gl` draws on the card.
- **The heroes, as a proposal** (1.10.1, on the branch `torchworn-1.11.1`): each keeps a mark of their own over any helmet, and wears their colour over mail and plate. This was suggestion 1 on the page of pictures. **The owner has not
  picked it yet:** the look is theirs to keep, change or refuse. Suggestions 2 and 3, weapons and armour in parts, are not begun. One or two more draws for each hero. Held by `tests/hero_marks.test.ts`; `?set=helmets` in the gallery shows every helmet on every hero.
- **Measured on the laptop:** three builds taking turns, the change of level (REL-20, closed), stairs, bag, shop, autosave. See the end of [render-profile.md](render-profile.md).
- **21,600 floors without a failure,** on the rules of 1.10.0, which 1.10.1 does not touch. The last time was 20 December, before floors were built differently.
- Three browser checks were wrong and not the game: the hero check played on behind the title screen on a slow machine, the phone shop expected a phone never to draw sharper, which it does since 1.9.1, and the co-op check as above.

## Checks on 1.10.1

| Check | Result |
|---|---|
| Types, content, regression runs, dependencies | Pass |
| Unit tests | 2,941 in 320 files, all pass. Vitest also reported two workers too busy to answer, so its exit code is 1 |
| Six heroes on the real page | Pass, with a graphics card and without |
| Play, input, phone shop, phase 6, after a run, two people and two bots | Pass |
| Fixed pictures | 27 of 28. The backpack differs by 2.1% where 2% is allowed: it was taken before its small pictures were drawn, on a slow machine. GitHub's own run decides |
| Four rooms of four for 31 minutes, a player dropping out every minute | No result was kept. It was run again for 2.0.0: see [handoff-2.0.0.md](handoff-2.0.0.md) |
| Not run | Firefox and WebKit, 168 full runs, the win band. No rule changed since 1.10.0; the nightly does them |

The soak could not have run since the co-op protocol got a number: its players never sent it and were turned away. Mended.

## Open, and why

| What | Needs |
|---|---|
| Keep the heroes' new look? Then merge, push, tag, deploy, restart | The owner's yes, each one |
| Seven green nights in a row | Nights. The count starts with the first nightly on the merged version |
| Floors 1 to 8 on the phone, and a full run by hand | The owner |
| Five people watched, an evening in co-op, somebody who relies on access tools | People |
| An hour on a phone, a second phone, a run moved between two devices | Devices |
| Origins (REL-1): weapon numbers and 16 names | The owner's decision, in writing |
| The three lists of open reports | The owner's approval |
| One deploy and one rollback from the written steps | The owner's yes |

## Setting up

- `npm ci` in `torchworn/` and in `tests/`. Chromium at `/usr/bin/chromium` or in `CHROMIUM`. On Node 26 the installer of playwright-core 1.48 hangs while unpacking: unzip its download by hand.
- **On a machine with a graphics card, use it.** Most browser checks ask for software drawing; a small script in `CHROMIUM` that swaps `--use-angle=swiftshader` for `--use-angle=gl` changes them all. The fixed pictures need software drawing.
- A leftover `dist/server.mjs` is used by the co-op check instead of the source: delete it or run `npm run build:server`.
