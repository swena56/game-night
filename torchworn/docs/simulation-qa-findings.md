# What the simulations found, 2026-12-23

How the tools work: [simulation-qa.md](simulation-qa.md). Developers only: this names guardians and endings.
Version 1.0.0 on `torchworn-qa`. Ranges in brackets are 95% intervals.

## Samples

| Batch | Runs | Won | Broken rules |
|---|---:|---:|---|
| `BASE`, all 14 agents, before the balance change | 168 | 34 (20%) [15-27] | 2 (one was the check's own mistake), 1 exploit |
| `VAL`, the same on fresh seeds | 168 | 33 (20%) [14-26] | none; 2 runs reached the turn limit |
| `TUNE`, six capable agents, five settings on the same seeds | 310 | see below | 3 saves that changed on load (one cause), 1 loop |
| `SHORT`, ten-floor runs, three settings | 180 | see below | none |
| Win band, careful bot, final setting (`FINAL2`) | 120 | 29 (24%) [17-33] | none; every run ended |
| Floors, fresh seeds | 8,100 + 1,620 | | 1 + 24 floors before the fixes, 0 after |

## Defects

Every one is fixed, with a test that fails without the fix unless noted.

| Severity | Defect |
|---|---|
| High | Any talent, of any class or none, could be learnt by a client that asked for it (solo and co-op) |
| High | A camp could replace the Vault-Keeper, and the treasury's only key went with it |
| High | Iron bars could seal a room or a vault door |
| High | A brazier could stand on the tile a wall lamp is used from: about 1 floor in 70, and rekindling quests need named lamps |
| Medium | Lamp light was not worked out again when a door, steam or grass changed, so it was wrong until the run was reloaded |
| Medium | A necromancer raised bones under its own feet: two foes on one tile |
| Medium | A side branch's merchant could share item ids with a main floor's |
| Medium | Tithe Gold lost its name on load, and its curse then never lifted |
| Medium | A relic pick that was not on offer threw the offer away (solo; co-op refused it) |
| Low | The check that keeps scenery from cutting ground off ignored crates, pillars, braziers and mirrors: 1 floor in 8,100 |
| Low | `moveOrAct` took steps of several tiles; refused actions dropped a shield or a run-up |

Open, low: a Gaol Bulwark that hits for 0 beside a chaplain that heals it can hold a hero who only strikes the front one.
A player can go for the chaplain or leave; the agents do not think of it.

## Balance

**The game was too easy in the middle.** Of 192 runs by capable agents, 6 had died by floor 5, 14 by floor 10 and 18 by floor
15. The median hero lost 14-16 health on floor 15 and 145-244 on floor 16. Ten-floor runs were won 47 times in 48.

Same 60 seeds and agents (`TUNE`):

| Setting | Won | Damage taken, floor 7 | Floor 12 |
|---|---:|---:|---:|
| Before | 20/60 | 9 | 46 |
| Guardians 1.3 health and damage, floors 16-20 halved | 23/60 | - | 53 |
| Guardians 1.6 and 1.5, floors 16-20 halved | 19/60 | - | 45 |
| Floors 4-15 tougher (1.2/1.2, 1.35/1.4, 1.6/1.5) | 15/60 | 33 | 93 |
| Tougher still (1.25/1.3, 1.5/1.6, 1.75/1.75, 1.5/1.45) | 6/60 | 42 | 186 |

**Changed.** Ordinary foes, health and damage over their templates (`lateFoes.ts`): floors 4-5 1.25 / 1.3, 6-10 1.45 / 1.5,
11-15 1.65 / 1.6 (was 1.4 / 1.2), 16-25 1.4 / 1.4 as before. Ten-floor runs count each floor as 1.6 floors deep. Guardians hit
1.1 to 1.3 times as hard (`GUARDIAN_MIGHT`), half of that in short runs, except Sovereign Auric, who is unchanged. A vampiric
elite heals by the blow as it was before its depth made it stronger: otherwise a vampiric Gaol Bulwark could not be killed.
These last two came after the win band and the ten-floor runs below; both make the game slightly easier.

Careful bot on fresh seeds with this setting: 29 of 120 (24%), against 82 of 240 (34%) measured before it. By class: duelist 9,
rogue 6, huntress 5, warrior 4, cleric 3, mage 2, of 20 each. With floors 21-25 at 1.35 it was 33 of 120 (28%).

| Ten-floor runs, same seeds | Before | After |
|---|---:|---:|
| Capable agents | 47/48 | 38/48 |
| Beginner | 5/12 | 3/12 |

**Guardians stay easy for a hero who reads the marks.** They killed 3 heroes in about 1,040 fights before the change, and the
agents were caught by 3-4% of the marks. Health of 1.6 times made fights longer (Vaelor 65 to 93 turns) and killed nobody more. In the lab, with
gear that matches the floor, heroes win about 80%, and a hero with one healing potion 0-42%. That gap is gear, so
raising guardians far enough to trouble a rich hero would shut out a poor one.

## Darkness and sanity

Of capable runs past floor 10, 14 of 31 that fell under 40 sanity won, and 45 of 168 that stayed at 60 or more. Longer runs have
more time to lose it, so this does not show that low sanity helps; it does show it is no clear penalty. Guardian fights begun at 20 sanity went as at
100 (76% and 75% for the first guardian). With the torch out they are harder for the Mire Sovereign (57%) and Sovereign Auric
(52%), and easier for the Razor Phantom (90%), who is made for it.

## Economy

Capable heroes spent 82% of the gold they found and ended with 2,600-4,700 in hand. The pack was full 27% of the time.

## Classes and weapons

Capable runs past floor 10, before the change: rogue 22/40, duelist 13/38, huntress 10/31, warrior 10/36, mage 7/40,
cleric 4/37. The spear was the last weapon in 70 of 222 runs and won 13; the longsword won 23 of 53. Not acted on: too few runs a class, and the bots
do not play each class equally well. In two win bands after the change the mage won
2 of 20 both times: the class to look at next.

## Endings

67 wins gave 61 daylight and 6 of one other ending. In the first batch the agents never chose the other way. The endings the runs did not reach
are covered by unit tests only.

## What this cannot tell you

- Agents do not get bored, misread the screen or panic. They read every mark, apart from the beginner, who misses half.
- The two balance bots walk to stairs they have not seen, which flatters them a little.
- Twelve runs an agent or class is a hint. Only the 120-run band is meant to judge anything.
- Co-op was not measured for difficulty: a party plays too slowly here to finish a run. The foes' new strength applies there too.
- Frame rate, memory on phones and heat need real devices (`docs/render-profile.md`).
- The workflows have not run on GitHub yet.
