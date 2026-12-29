# Risk and reward

Built 2026-12-25 on branch `torchworn-secrets`, on the meetings framework (`secrets-and-meetings.md`).

## What was already there, and was left alone

Merchants identify, lift curses, temper, set edges, transmute, mend, refuel, steady, scout and survey; the Lampless takes
sanity as its price; the five shrines trade health, gold and oil; cursed gear carries pacts; relics help and cost; cursed
vaults, arenas and elite rooms are optional and announced; camps, springs and waysides are the quiet rooms. No currency
was added. `economy-overhaul.md` has the resale tests.

What was missing: a price that stays with you and that you chose, a way for one resource to stand in for another when you
are short, and choices that reach the merchants.

## Bargains (`core/bargains.ts`)

The Lender offers one of three loans, one at a time. They work through `gearStat`, so gear's limits hold them too.

| Loan | Gives | Costs | Gone deeper |
| --- | --- | --- | --- |
| Edge | +18% damage | food and potions heal 35% less | +30%; half healing, The Hollow comes faster |
| Wick | 40% less oil burnt | noticed from 2 tiles further | and +15% dodge; 3 tiles, The Hollow comes faster |
| Voice | wands and spells +25% | the dark costs 50% more sanity | +40%; 80% more, The Hollow comes faster |

Two to four floors later the Lender is back: end it for gold (60 + 10 a floor), end it for two fifths of full health,
deepen it for good, or walk away and keep it as it is. The hero sheet shows it.

## Exchanges

The Thirsty Lamp drinks once: a fifth of your health for 160 oil, or 90 oil for a quarter of your health, or a spare piece
of fine or levelled gear for one level on the piece you wear. One answer a run, so there is no way back and no loop.

The Cage holds an elite foe and a good piece of gear. Fight it as it is, spend food to fight it at three fifths of its
health, or strip a little silver off the bars and go.

## Word gets round

Robbing the chained man or clearing the table makes merchants on later floors a tenth dearer, until the Collector is
settled with. Freeing them or leaving a coin makes merchants 8% cheaper. Both at once cancel. The merchant says so.

## Measuring

`npx tsx scripts/decisions.ts [seeds per class]` plays the same seeds four ways: refuse everything, careful, bold, and by
what the hero needs. Tests: `tests/bargains.test.ts`.
