# Torchworn balance report (polish plan phase 6)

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
