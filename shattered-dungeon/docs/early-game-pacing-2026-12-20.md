# Early-game pacing — bot measurements (2026-12-20)

`npx tsx scripts/earlyGame.ts --runs 10 --classes <list> [--floors 5] [--policy careful|strong]`
plays seeded careful-bot runs (`EARLY-<class>-<n>`, normal difficulty) and records each floor separately.
60 runs, 10 per class, floors 1–5 (floor 5 = the Cisterns boss).

| floor | turns | dmg taken | lowest HP | end HP | level | kills | fled / escaped | oil burnt / refilled | lowest oil | rest turns |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 240–300 | 2–16 | 64–95% | 100% | 1.0 | 6.3 | 1.4–3.4 / ≤0.3 | ~270 / 60–120 | ~190–220 | 1–71 |
| 2 | 310–385 | 10–27 | 54–77% | 100% | 2.4–2.7 | 8.4–10 | 2–5 / ~0 | ~350 / ~390 | ~135–155 | 60–120 |
| 3 | 320–445 | 7–20 | 72–87% | 100% | 3.9–4.6 | 10.6–13.6 | 2–4 / 0 | ~350 / ~360 | ~140–150 | 45–56 |
| 4 | 360–545 | 13–20 | 75–86% | 100% | 5.3–6.2 | 10.8–15.2 | 1–2.5 / ~0 | ~400–640 / ~360–630 | ~120–126 | 98–112 |

No careful-bot deaths on floors 1–5 in 60 runs.

## What this says

- **Oil is the real early clock, and it works.** Every floor from 2 on, the torch drops into the low-oil band (warning at 150)
  before the bot refuels. Almost all refills are oil flasks (about one 300-oil flask a floor). Wall sconces barely show up
  because the careful bot rarely bumps cold sconces. Resting is paid for in oil (45–120 turns a floor), so "rest to full"
  is a real trade, not free.
- **Combat is gentle on floors 1–4.** The careful bot takes 2–27 damage a floor and its lowest point averages 54–95% HP.
  The Thornstalker (huntress) is the only class that regularly dips near half (floor 2: 54%). Healing items are almost
  never needed: natural regeneration while fed, plus resting, covers it. The tension is in the oil, not in HP.
- **Fleeing foes are flavour, not a leak.** 1–5 foes a floor turn tail, but almost none survive to the stairs (≤0.3 a floor),
  so the player isn't losing XP to runners.
- **Progression is steady.** About 1.3 levels a floor, 6–15 kills, 120–285 gold and 10–20 pickups a floor.

## Recommendations (not applied — design calls)

Nothing here is broken, so no numbers were changed (the brief said not to raise enemy health or damage without a cause).
If floors 2–4 should feel tighter, these address the underlying cause, which is that HP is free to recover while oil lasts:

1. Make healing compete with the oil clock: slow natural regeneration on floors 2+ (for example, regen only while the torch
   is bright), so potions and rests both get used.
2. Put 1–2 stronger "spike" encounters (an elite pair or a set-piece) on floors 3–4, instead of raising every foe's numbers.
3. Teach sconces: the bot (and likely new players) leave cold sconces unlit. A first-floor contextual tip near one would
   make the second oil source visible.

Raw output: `early-game-report.json` (run the script); the class table prints to stdout.
