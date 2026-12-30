# Torchworn balance report (polish plan phase 6)

> Replaced later the same day: foes are tougher from floor 4 on and the careful bot wins 24% of 120 runs. See
> [simulation-qa-findings.md](simulation-qa-findings.md).

## 2026-12-30: choices and variety (2.3.0)

Merchant next-floor preparations and tighter gold, second marked answers for late guardians, balanced ending weights, Runecaster uplift, and recent-room rotation (`GENERATION` 8, `RULESET` 11):

- **Spending vs hoarding** (`tw930-check`, 36 shared dungeons each): `balanced` won **12/36 (33%)**, `hoarder` won **0/36 (0%)** (+33 points, target ≥ 12).
- **Gold** (`tw930-v2`, 36 `balanced` runs): **14/36 (39%)** won (inside 31–51% band), median found 3,522, spent 3,330, leftover 1,042 (then trimmed slightly further via `chests.gold` 0.20 and `boss` gold 40+5/floor).
- **Guardians** (`tw930-check`, `tw930-v2`, `tw934-mage`): Auric beat the careful player in 8–11% of bouts, Vaelor in 7–10%, and Colossus in 4% (up from 0%, 0%, and 1%).
- **Endings** (`tw933-base`, 24 runs across `lamplighter`, `darkness`, `mourner`, `watcher`): before tuning, `watcher` defaulted to `flame` (14.0 vs 6.5) on every run; after scaling `DEED_WEIGHT`, all 23/23 deep runs hit their intended ending (`rekindled`, `long_dark`, `last_verse`, `tenth_watch`).
- **Recent rooms** (`tests/recent_rooms.test.ts`): two consecutive runs share >35% fewer set rooms while keeping >90% of set-room count and identical floor determinism.

## 2026-12-30: the win band moves to 31–51%

The owner's decision. The careful player had been held to 15–35% of full Normal runs. It wins more than that, and has for some versions. The band now stands ten points either side of where the game is.

The same 240 dungeons each time (`T921A-<hero>-0` to `-19`, then `T921B-…`):

| Version | Test player | Locked doors opened | First 120 | Second 120 | Together |
|---|---|---:|---:|---:|---:|
| 2.0.1 | as it was | 8% | 59 | 44 | 103, **43%** |
| 2.1.0 | as it was | 8% | 54 | 44 | 98, **41%** |
| 2.1.0 | opens locked doors (TW-921) | 87% | 57 | 42 | 99, **41%** |

- **Opening the doors was not the reason,** though the roadmap expected it to be. A dozen more chests a run changed nothing that 240 runs can show. Neither did the levelling of 2.1.0.
- **It crept up earlier.** 1.9.1 won 39% and 1.10.0 35%, on other dungeons.
- **Samples differ.** The two sets above are ten points apart in the same version, and a set of 120 on 2.0.0 won 32%. A true 41% falls outside the new band about 3 times in 100, a true 38% about 6 times. One red night is a reason to
  run it again on other seeds, not to change the game.
- **The band says where the game is, not where it ought to be.** If the owner's own run feels easy, the game gets harder and the band goes down with it.

## 2026-12-30: the dark and the room (2.2.0)

Guard posts, and kegs and foes that stand where the room can be used. The careful player, on the 240 dungeons of the table above (`T921A`, `T921B`):

| | Before | After | Aim |
|---|---:|---:|---|
| Won | 99, 41% | 103, **43%** | in the band |
| Fights with a keg, a drop or lava ready | 9.0% | **12.7%** | 10% |
| Fights where one was used | 2.7% | 4.5% | |
| Kills made by the room | 3.8% | **4.5%** | 10%, **missed** |
| Runs ended by the hero's own fire | 6 | 5 | under 1 in 20 |

- **The share of kills stops short, and moving more kegs won't mend it.** Test players use a third of what is ready. Had they used all of it, the room would have made about 7% by the same reckoning. What is left is how hard
  a keg hits; that waits for the owner's own run. (The 3% "ready" of 24 December was counted another way and can't be compared.)
- **Fresh dungeons** (`balanceBand.ts --prefix T926C`): 47 of 120, 39%. The Runecaster won 2 of 20, as before the change.
- **Creeping is not the one right answer.** On the same 120 dungeons (`T923`) the darkness specialist won 40%, the strategist 45% and the survivalist 19%.
- **Floors 1 to 8 cost what they did.** Median damage to the careful player, seeds `TUNE`: 5, 9, 13, 21, 9, 32, 39, 46, where 1.10.0 had 4, 8, 14, 20, 10, 30, 41, 37. Nobody died on floors 1 to 3.

## 2026-12-28: early floors that cost something (1.10.0)

The owner played floors 1 to 7 and found the fights too easy or alike, and the prison a jump. Chosen: floors 2 to 5 cost something and rarely kill.

**What was wrong.** Of ten foes on floors 3 and 4 two struck at all; the rest died in two blows, mostly on their way to the hero. Armour could turn a whole blow, so a gnoll that swung for five landed one.
Stronger foes alone only fed the armour (second row). In the prison the Gaol Bulwark and the Chain Warden dealt 91% of the damage of ordinary foes.

Median damage taken on a floor, 120 runs each, seeds `TUNE`, `npx tsx scripts/earlyGame.ts --cost 120 --agent balanced --prefix TUNE`:

| Player | Version (before the guardian's helpers were put back) | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Careful | 1.9.1 | 4 | 8 | 4 | 6 | 9 | 35 | 62 | 31 |
| Careful | groups, one heavy, first steps | 4 | 8 | 8 | 8 | 12 | 30 | 37 | 27 |
| Careful | + armour lets 60% through, sturdier | 4 | 9 | 18 | 19 | 12 | 32 | 45 | 42 |
| Careful | elites and mimics as before | 4 | 8 | 17 | 14 | 12 | 30 | 38 | 44 |
| Careful | **1.10.0**: floor 3 and side areas softer | 4 | 8 | 14 | 20 | 10 | 30 | 41 | 37 |
| Beginner | 1.9.1 | 8 | 12 | 4 | 2 | 24 | 32 | 66 | 32 |
| Beginner | groups, one heavy, first steps | 8 | 13 | 14 | 6 | 19 | 24 | 35 | 25 |
| Beginner | + armour lets 60% through, sturdier | 8 | 16 | 32 | 15 | 22 | 37 | 42 | 42 |
| Beginner | elites and mimics as before | 8 | 15 | 27 | 16 | 19 | 34 | 50 | 42 |
| Beginner | **1.10.0**: floor 3 and side areas softer | 8 | 15 | 24 | 27 | 20 | 28 | 45 | 43 |

Aimed at 20, 30, 40 and 50 on floors 2 to 5 and 50 to 65 in the prison. **It stops short of that on purpose:** the step before killed 12 of 120 beginners on floors 1 to 3, and about 11 more in the side area
off floor 3. As shipped it is 7 of 120. The guardian of floor 5 was left alone, and so were the foes it calls up: it ends more beginners than any other early floor.

**On dungeons not used for tuning** (`KEEP`, 120 runs each):

| Player | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | Fights on floors 1 to 5 that cost nothing | Dead on floors 1 to 3 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Careful | 6 | 13 | 16 | 20 | 8 | 31 | 42 | 52 | 63% (1.9.1, other dungeons: 76%) | 2 |
| Beginner | 7 | 15 | 22 | 26 | 17 | 36 | 61 | 69 | 50% (67%) | 8 |

The Gaol Bulwark and the Chain Warden still deal 64% of the damage of ordinary foes on floors 6 to 8 (91% before; the aim was under 60%). Groups of one role: 69% on floor 1 and 51% on floor 2, from 94% and 77%.

**Whole runs,** careful player, Normal, the same 120 dungeons (`KEEP-<hero>-0` to `-19`): **42 won (35%), 1.9.1 won 47 (39%).** That is no difference that 120 runs could prove, and no easier. These dungeons are
kinder than the band's own, on which 1.8.0 won 36 (30%). 35% is the top of the band, so the nightly may go over it by chance; look at two before changing anything.

| Version | Vanguard | Runecaster | Nightblade | Thornstalker | Duelist | Cleric |
|---|---:|---:|---:|---:|---:|---:|
| 1.9.1 | 6 | 2 | 10 | 12 | 6 | 11 |
| 1.10.0 | 7 | 3 | 7 | 9 | 5 | 11 |

## 2026-12-23: the 1.0 numbers

Careful bot, Normal, full runs, 120 fresh seeds (prefix `FINAL`, not used for tuning): **33/120 = 28%**, target 15–35%.
Every run ended. This was before the Huntress's bow was raised (below); with it the total comes to about 30%, worked out, not replayed.

| Warrior | Mage | Rogue | Huntress | Duelist | Cleric | All |
|---:|---:|---:|---:|---:|---:|---:|
| 5/20 | 4/20 | 6/20 | 2/20 | 11/20 | 5/20 | 33/120 |

One of the 87 deaths was on floors 1–2; 48 were on floors 21–24. Damage over time (burning, gas, bleeding, lava) made 17 of 87 (20%).
Reproduce: `npx tsx scripts/balanceBand.ts --prefix FINAL`.

**Why it needed tuning.** With the merchants, chests and services of the economy work, the bot won about 60%.

**What changed.** `lateFoes.ts`: ordinary foes from floor 11 on have 1.4 times the health, and hit for 1.2 times (floors 11–15) or 1.4 times
(floors 16–25) as much. The 1.4 replaces the old `LATE_FOE_DMG` of 1.15; it is not on top of it. Bosses, allies and matches are untouched.

Sweeps, health / damage on floors 11, 16 and 21. Rows with different seeds can't be compared closely: one setting won 2 of 14 on one set and
9 of the first 14 on another.

| Setting | Seeds | Wins |
|---|---|---:|
| 1.3 / 1.2, 1.35, 1.3 | T1 | 14/36 |
| 1.35 / 1.2, 1.4, 1.35 | T1 | 17/35 |
| **1.4 / 1.2, 1.4, 1.4 (shipped)** | T2 | 18/60 |
| 1.4 / 1.3, 1.5, 1.4 | T2 | 18/60 |

Health or damage alone hardly moved the rate: the hero rests to full between fights.

**Player against player.** Over 120 bot duels a class, the Thornstalker (huntress) won 18%. With 6 more health in PvP only it wins 34%. The duel test
used 30 duels a class, which was too few, and blamed the Duelist; it now uses 80.

**Bot fix.** It paced for ever outside a spore room that airs out when nobody is near (seed T2-12).

**The Huntress.** 2/20 here and 3/40 on more fresh seeds: 5/60, under the 10% floor. The bow does 8–15 at level 18, set when late foes had
less health. From level 13 it now gains one extra damage every second level: 9/40 on those same seeds (one extra a level gave 18/40, too much), and
**10/42 = 24%** on fresh ones.

**Spot checks.** Hard: 3/30, all ended (before the bow change). The nine known stuck-bot runs all end, P3C-19 included. Co-op parties
(`coopSim.ts --depth 12 --seeds 2`, 4,000 ticks): none reached floor 12, most were on floors 7–9 when time ran out, 2 of 12 died. Two humans with
two bots stood on floor 2 for the whole run on both seeds, and did so before this work too. On seed 1 a follower kept clearing a doorway for a
leader already on the stairs: fixed. On seed 2 the two scripted humans each wait for the other to lead: the script's fault, left alone.

## 2026-12-20: why the Rogue fell to 1–2 wins in 20

Careful bot, normal, seeds `BAL-normal-rogue-0…19`, on HEAD dfcdbcd: **2/20** wins. Five of the 18 deaths were to the
Gilded Husk on floors 16–20. Traces of three of those deaths all show the same thing. The bot activates the Smokeweave
Mantle when a foe comes within 2 tiles (the careful policy's cloak rule), then zaps a wand on its next turn because
the ranged step comes before the melee step. A zap or a throw ends invisibility. So the mantle never bought a surprise
blow, the bot cloaked again (1/5 → 0/5 charges), and it reached the region 4–5 fights with no charges left. Round 2 made
regular foes from floor 16 hit harder, and the class had nothing left to answer that with.

Fix (bot only, no rule change): under the mantle, the careful bot and the co-op bot hold wands and throws and close in
for the dagger surprise strike. Only the Rogue carries the mantle, so the Warrior/Mage band seeds are unchanged.

| Build | Rogue wins | Gilded Husk deaths | Median deepest floor |
|---|---:|---:|---:|
| dfcdbcd | 2/20 | 5 | 20.5 |
| cloaked bot closes for the blow | **4/20** | 0 | 21.5 |

The Rogue now dies mostly in region 5, like the other classes. Round 1's baseline was 6/20; twenty runs swing by
about ±3 wins, so the rest of the gap is not established. Reproduce with `runBotGame('BAL-normal-rogue-<i>', 'rogue', 'normal')`.

## Gameplay audit: food and competitive frost

Food healing modifiers now apply to Honeyed Herb Stew, Delver's Pie and Spiced Meat Pie, including Thin Oil, Ember Mend and Thorned Vow. Grave Salt still prevents food healing. Competitive frost bursts now affect rivals and honor the friendly-fire setting for teammates; ordinary co-op targeting is unchanged.

Paired careful-policy runs on normal difficulty, five seeds per class (30 before and 30 after, base unlocks), produced the same outcomes and reported floor and turn averages: eight wins in each sample. This small bot sample does not establish human balance. The documented Rogue and late-region difficulty concerns remain open; the Rogue policy comparison below shows why a class buff cannot be inferred from these results alone. Human playtesting of these fixes remains outstanding.

## Tactical update: paired Rogue policy comparison

Ten full-length normal runs per class, seeds `BAL-normal-<class>-0…9`, base unlocks. The `rogue` policy changes only the Rogue: it uses weapon arts and briefly douses the torch for an adjacent, unaware foe outside sconce light. The `careful` baseline already uses the cloak. These two changes were measured together, so the comparison does not isolate either one's contribution.

| Policy | Warrior | Mage | Rogue | Huntress | Duelist | Cleric |
|---|---:|---:|---:|---:|---:|---:|
| careful | 3/10 | 4/10 | 0/10 | 3/10 | 5/10 | 6/10 |
| rogue | 3/10 | 4/10 | 6/10 | 3/10 | 5/10 | 6/10 |

The small sample suggests that available tools and bot behavior matter substantially; it does not establish player win rates or justify a class buff on its own. The bot still does not plan routes around light or set up ambushes. Reproduce with `npm run balance -- --runs 10 --difficulty normal --policy careful --out /tmp/torchworn-careful.json` and the same command with `--policy rogue` and a different output path.

## 2026-12-12: gameplay depth round 2 (foe moves, boss scripts, relics and edges, the Hearth)

Careful bot, normal, full-length runs, seeds `BAL-normal-<class>-0…19` (20 per class, 120 per row). Ten-run rows
swing by ±6 points, so this round compares 120-run rows on the same seeds. "Baseline" is round 1's HEAD (7fade30),
measured with the same harness (the careful bot uses the Bladedancer's arts, as in the row above).

| Build | Warrior | Mage | Rogue | Huntress | Duelist | Cleric | All |
|-------|---------|------|-------|----------|---------|--------|-----|
| Baseline (round 1) | 7 | 4 | 6 | 6 | 13 | 7 | 43/120 (36%) |
| Round 2, no compensation | 8 | 9 | 6 | 7 | 19 | 13 | 62/120 (52%) |
| …relic offers, weapon traits and edges switched off | 8 | 9 | 5 | 7 | 14 | 10 | 53/120 (44%) |
| …all on, regular foes from floor 16 hit +10% | 11 | 6 | 5 | 9 | 13 | 9 | 53/120 (44%) |
| …+20% | 4 | 2 | 4 | 4 | 9 | 6 | 29/120 (24%) |
| **…+15% (shipped)** | 6 | 7 | 1 | 5 | 10 | 9 | **38/120 (32%)** |

What made the bot win more: it steps off marked wind-up tiles, and a foe that whiffs is left Recovering for a
free counter. Set pieces add foes (and so XP) to a floor. Relics, weapon traits and upgrade edges are upsides the bot
always takes. Free boss wind-ups were tried and dropped: the boss duel test rose to 0.9–1.0 wins. A boss winding up
still spends its turn.

Compensation shipped:
- `LATE_FOE_DMG = 1.15` in `ai.ts`: regular foes (not bosses) from floor 16 on, PvE only.
- Weapon traits are +20% (not +30%), and Knife Work is +10%.
- Vicious gives +1 max damage and +10% accuracy (not +1/+2).
- A set piece removes a third as many plain wanderers as it brings.

Open: the Rogue fell from 6/20 to 1/20 wins on these seeds. The other classes are within noise of baseline.
`--unlocks all` exists in `npm run balance`; Hearth unlocks are sidegrades only (see tests/hearth.test.ts).

## 2026-12-12: gameplay depth phase 4 (forked stairs, pacing) and the harness

Careful bot, normal, 10 runs per class; `turns/floor` is new in the report (engine turns per floor reached).

| Build | Warrior | Mage | Rogue | Huntress | Duelist | Cleric | All |
|-------|---------|------|-------|----------|---------|--------|-----|
| Phase 4 (twists rolled ahead, exit sense, Beacon every 8, Flamekeeper burns +25%, psalter trimmed) | 30% | 20% | 40% | 30% | 0% | 30% | 15/60 (25%) |
| …and the careful bot uses the Bladedancer's weapon arts | 30% | 20% | 40% | 30% | 70% | 30% | 22/60 (37%) |
| …and every class uses its weapon art (the `strong` policy now does) | 40% | 50% | 50% | 60% | 70% | 50% | 32/60 (53%) |

Turns per floor: 370–500 for most classes (Rogue 455–865 depending on arts).

**Open question for the band.** The careful bot never used weapon arts, the Thornwood Bow or the psalter bolt.
Those are buttons every player sees, so the old 15–35% band was measured with a bot that left them unused. With
each class's defining tool (the bow, the psalter, the Bladedancer's arts), the careful bot wins 37%; with every
class's art, 53%. Duelist trims tried here (art bonus 4→2, slower charge recovery) made no measurable difference at
10 runs, so they were reverted. Bringing the full-tool bot back into the band needs a global difficulty step
(late-region enemy toughness, or fewer art charges), which is a design call left open. The banded test seeds
(Warrior and Mage, `balance_sim.test.ts`) still win 5/16.

Two bot deaths in these runs were from walking into lava on floor 22, and one from a guttered torch ("the dark") on
floor 13: both bot-play gaps, not balance.

## 2026-12-12: gameplay depth phases 1–3 (tactics, torch, talent paths)

Careful bot, normal difficulty, 10 seeded full-length runs per class (60 per row), `npm run balance -- --runs 10
--policy careful --difficulty normal`.

| Build | Warrior | Mage | Rogue | Huntress | Duelist | Cleric | All |
|-------|---------|------|-------|----------|---------|--------|-----|
| Before (81603fd) | 20% | 40% | 10% | 0% | 10% | 20% | 10/60 (17%) |
| Phase 2: graze, flank/stagger, the torch | 30% | 30% | 10% | 0% | 10% | 10% | 9/60 (15%) |
| Phase 3: talent paths | 50% | 40% | 40% | 0% | 10% | 10% | 15/60 (25%) |
| Phase 3, bot fires the bow and psalter | 50% | 40% | 40% | 50% | 10% | 60% | 25/60 (42%) |
| Phase 3, after trims (below) | 40% | 40% | 40% | 50% | 10% | 70% | 25/60 (42%) |

The careful bot never fired the Huntress's Thornwood Bow or the Cleric's psalter bolt: neither was in its list of
ranged attacks, so both classes were measured without their main weapon. Huntress averaged floor 11.5 and lost
twice on floor 1 to rats. With the bow in use it won 7 of 10, so the bow's late scaling was flattened
(`spiritBowRange`: 2+L/3 to 6+L/2, was 2+L/2 to 6+L; level-1 damage is unchanged) and the psalter bolt went from
4+L..8+2L to 3+L..6+1.5L. Trims to the path nodes the bots lean on: Kindler 25%→15%, Pyre +4→+3, Shield Bash +3→+2,
Unbroken only at a full sigil, Ember Heart once every three floors for 150 oil.

The banded 16 seeds (Warrior and Mage, `balance_sim.test.ts`) win 5/16 (31%). The 60-run number is above the 15–35%
band now that the harness plays every class with its weapon: the Cleric (70%) and Duelist (10%) are the outliers left for
phase 4's tuning step, along with the floor 21–24 death cluster.

## 2026-12-11: 4,000-turn cutoff investigation

Ran one deterministic normal-difficulty, careful-policy run per class with seed `BAL-normal-<class>-0`, first with
`maxTurns: 4000` and again with the same seed and `maxTurns: 20000`. All six were alive and unstuck at the shorter
cutoff, on floors 9–12. The Warrior stopped at turn 4007 because the limit is checked between bot decisions, and one
decision can advance several turns. The longer runs ended as follows:

| Class | Outcome | Floor | Turns |
|-------|---------|-------|-------|
| Warrior | Died | 21 | 8,412 |
| Mage | Died | 17 | 9,521 |
| Rogue | Won | 25 | 11,054 |
| Huntress | Died | 22 | 8,573 |
| Duelist | Died | 24 | 11,072 |
| Cleric | Died | 21 | 9,051 |

Thus the 4,000-turn cutoff, rather than death, ended these six short runs. Raising it allowed all six to reach a
decisive outcome, but five died along the way. One seed per class cannot establish a class win rate or rule out
other seeds ending before the cutoff. Reproduce with `runBotGame(seed, heroClass, 'normal', { maxTurns: 4000 })`
and `maxTurns: 20000`; `maxDepth` defaults to 25 and the policy defaults to careful.

Measured 2026-12-08 with the headless bot in `src/sim/balanceBot.ts`, on full-length runs (to floor 25). Each
number below is from 10 seeded runs per class (60 per row) unless noted. Rerun with
`npm run balance -- --runs 10 --policy strong` (about 2 minutes on the single-core dev box); add `--ascension N`
for an ascension level.

## Update, later on 2026-12-08: the hero can win

Normal difficulty, 5 seeded runs per class (30 runs per policy):

| Policy | Wins | Notes |
|--------|------|-------|
| careful | 9/30 (30%) | inside the 15–35% target; `tests/balance_sim.test.ts` now checks the band as a plain test, no longer a known miss |
| strong  | 8/30 (27%) | was 1/60 |

What changed:
- **Region 5 regulars hit softer** (Veil Siren 19–28, from 22–32; Ember Stinger 20–33, from 24–38), on top of the region-4 trim below.
- **Lava never sits in a doorway or corridor mouth**, so the only way into a room is never a forced burn.
- **Ascension 1–4 rules restated and retuned** (Keen Foes +10%, Lean Rations also slows healing, more elites, bosses +30% HP and 15% harder hits).
- **The bot plays like a player:** it presses Claim Victory when holding the Crown, uses escape scrolls and potions when out of healing, throws known attack potions as grenades, chases a foe it loses sight of for a step, and ducks out of the line of sight of a charging Oculus of Ruin or Vaelor (their 6–7 tile beam was the strong bot's top killer). The strong bot also drinks healing at 35% HP like the careful bot: drinking at 50% ran it dry before region 5.

Still open: floor 21 (first floor of region 5) holds about a quarter of all deaths, and the Rogue won 0 of 5 under both policies. The sample is small, so check with `--runs 10` before tuning the Rogue.

## What the bot now does

- **Grows its hero:** it takes a subclass at level 3 and spends talent points, taking the level-up draft by priority
  (Arms Mastery, Iron Will, Second Wind, Hearty Meal, …). In shops it buys healing, upgrade scrolls and food, it
  accepts quests, and it puts upgrade scrolls on whichever of weapon or armour is behind.
- **Reads boss warnings:** before anything else, it steps out of range when a boss is charging, and it smashes the
  active Crystal Pylon instead of hitting an invulnerable Ironclad Colossus.
- **Stopped misplaying:** it no longer Fireblasts a foe close enough to set itself alight, and it puts up one Arcane
  Ward at a time (it used to keep re-zapping a ward that blocked its own corridor).
- **Two policies:** "careful" plays like a cautious new player; "strong" plays like a practised one (heals earlier,
  rests to full, opens at range).

## Earlier results (normal difficulty, before the later update above)

| Policy | Wins | Average floor | Deaths by region, boss share |
|--------|------|---------------|------------------------------|
| careful | 0/60 | 13.2 | R1 0/1 · R2 0/15 · R3 13/29 (45%) · R4 0/10 · R5 0/5 |
| strong  | 0/60 | 16.6 | R1 0/1 · R2 0/5 · R3 0/9 · R4 6/31 (19%) · R5 0/13 |

**Biggest killers.** Careful bot: Crystal Mite swarms, toxic gas, Brass Acolyte, Stonejaw Mauler. Strong bot: Gilded
Husk, Brass Acolyte, Hex Scribe, and the Oculus of Ruin's charged blast. Damage over time causes 8% of strong-bot
deaths.

## Changes made from these numbers

1. **A generation bug.** A library room could put a bookshelf on the tile where a corridor met the room, leaving only
   a diagonal squeeze past a wall. Nobody may take that squeeze, so the exit could be cut off (the bot starved for
   10,000 turns on floor 4). Bookshelves now stay clear of every opening.
2. **Region 4 was a cliff.** Its regular foes hit as hard as the region-3 boss or harder, and 38 of the strong bot's
   60 deaths came on floors 16–20. Their damage is now about 20% lower:

   | Foe | Old damage | New damage |
   |-----|-----------|-----------|
   | Gilded Husk | 14–24 | 12–20 |
   | Hex Scribe | 12–20 | 10–17 |
   | Brass Acolyte | 12–25 | 10–21 |
   | Clockwork Sentinel | 20–32 | 16–26 |

3. **The Ironclad Colossus takes about 45% of the careful bot's region-3 deaths.** Its charged blast now vents half as
   much gas: the gas filled the arena and was the single biggest floor-15 killer. Cutting its HP (to 180, 200 or 212)
   did bring the careful bot under 40%, but it broke the older duel band in `tests/feedback_2579_2580.test.ts`: a
   geared level-14 hero must win at most 90% of the time, and lower HP pushed that win rate to 95–98%. Its HP stays
   225. The practised bot loses no runs to it (0 of 9 region-3 deaths).

   A shorter phase-2 blast range was also tried and made no difference, so the range was left as designed.

## Ascension (strong bot, 18 runs per level on the same seeds)

| Level | 0 | 1 | 2 | 3 | 4 | 5 |
|-------|---|---|---|---|---|---|
| Average floor | 14.1 | 12.9 | 13.3 | 13.1 | 12.5 | 9.7 |

Each level is harder than level 0, and level 5 is clearly the hardest. Levels 1 to 4 sit within about one floor of
each other. Level 2 (hunger 15% faster, shops 15% dearer) measures slightly easier than level 1, which is inside the
spread between seeds at 18 runs. For a clearly stepped curve, level 2 needs a sharper rule; that is a design call
left open.

## Bands

| Band | Status |
|------|--------|
| Each boss under 40% of its region's deaths | Met for the practised bot in every region and for the careful bot everywhere but region 3 (Colossus ≈45%; see change 3). CI checks region 1. |
| Damage over time under 20% of deaths | Met (8% strong; CI checks floors 1–8). |
| Every class within 60% of the best class's depth | Met (CI). |
| Careful bot wins 15–35% on normal | Met in the later 30-run sample above. `tests/balance_sim.test.ts` checks a 16-run sample across Warrior and Mage. |
| Ascension lowers the win rate level by level | Not established by the earlier depth proxy; a fresh win-rate comparison is still needed. |

The earlier zero-win runs exposed several weaknesses that remain candidates for investigation:
- It stands in Crystal Mite swarms.
- It doesn't pull fights back into corridors.
- It never brews.

Corridor fighting and retreating on low HP remain possible bot improvements.
`tests/balance_deep.test.ts` plays two classes to floor 15 on every CI run, so long runs can't quietly start getting
stuck or crashing.

## Dungeon N361-9 (27 December 2026)

In the nightly sweep of 1.5.1 all 15 Thornstalker runs in dungeon `N361-9` died on floors 6 and 7: about half of all deaths there. The Thornstalker had played only two dungeons, so the sweep
could not tell a hard dungeon from a weak hero. Two sets of runs on 1.6.1, down to floor 8 with three test players (balanced, survivalist, explorer):

| | Reached the end of floor 8 |
|---|---|
| Six heroes in `N361-9`, 18 runs | 1. Every hero died on floor 6, 7 or 8 |
| Thornstalker in nine other dungeons, 27 runs | 11 |

**It is the dungeon, not the hero, and it is hard rather than unfair.** Against floor 7 of 60 other dungeons it has 14 foes (middle 12, most 18) with 793 health in all (middle 699, most 976), three
elites (nine in ten have two or fewer) and four Spark Automatons (nine in ten have three or fewer). Each is within what the generator makes; here they come together. Nothing was changed for it.

The sweep now gives each dungeon to three test players instead of all 17 (`--share 3`): 56 dungeons a night, so that one hard one can't colour the figures. The 120 careful runs now record the floor each
one died on.
