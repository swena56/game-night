# Builds, gear properties and how they stack

Brief: "Character Builds, Equipment Identity, and Systemic Synergies" (2026-12-23), branch `torchworn-builds`.

## Where things live

| What | File |
|---|---|
| Every property, as data | `src/core/affixData.ts` |
| Passive side: `gearStat`, conditions, `LIMITS` | `src/core/gearMods.ts` |
| Triggered side: rests, costs, caps, allowances | `src/core/actions/gear.ts` |
| Rolling, reworking, pacts | `src/core/itemRarity.ts` |
| Build lab | `src/sim/buildLab.ts`, `scripts/buildLab.ts` |
| Dev gear bench | `src/ui/GearPanel.tsx` (test map panel, debug hosts only) |

To add a property, add one entry to `AFFIX_DEFS`. No other rule should know its name.

## What the audit found (before)

- Paying 2 Arcane Dust to re-roll properties **removed them all**. It now changes one property and keeps the rest.
- Rare rings were identical to Uncommon rings. Rare and better rings now carry a charm.
- Co-op never applied elemental armor runes. It does now.
- A curse was only a trap: worse, with nothing in return. Common and Uncommon cursed gear now carries a pact.
- Each property was tested for by name in several files, and nothing depended on light, sanity or the environment.
- `cruel` and `deflecting` were flat bonuses that repeated other properties. They are now conditional.

## Tiers

| Tier | Found on | Is |
|---|---|---|
| minor | Uncommon and up | a small, always-on specialization |
| notable | Rare and up | a conditional property that rewards a way of playing |
| charm | Rare rings and up | the same, for the ring |
| signature | Legendary, Mythic | a power a build can be made around |
| pact | cursed gear | real power at a real price |

**Curse and pact are separate.** The curse is what binds the item to you. Lifting it lets you take the item off; the pact,
power and price both, stays.

## Stacking

1. Worn weapon, armor and ring count. The pack does not.
2. The same property worn twice counts once.
3. Multipliers multiply; critical chance, healing, thorns and noise add.
4. `LIMITS` then holds the total, whatever was stacked (critical chance 45%, healing 20% of damage, damage taken never
   below 55%, hazards never below 40% and never below 1 damage).
5. A trigger can not set off another trigger. At most 4 fire per hero per turn.
6. Rests are kept on the hero, so swapping gear does not reset them.
7. All gear together returns at most 100 oil and 30 sanity per floor.

"Lit" and "dark" are the rules' own light (`illumination.ts`), never the picture on screen. Competitive matches keep the
properties and numbers they had before (`classic`).

## Loot and shops

- Loot leans slightly towards themes the hero already wears (1.5x), and away from properties already worn or already
  lying on the floor (0.25x).
- The armorer reworks one property for another of the same kind, twice an item at most. So do 2 Arcane Dust.

## Measuring

    npx tsx scripts/buildLab.ts singles
    npx tsx scripts/buildLab.ts pairs
    npx tsx scripts/buildLab.ts mix emberlit,lanternbearer,charm_lucid

`power` compares a hero with the same hero in plain gear, in the same setting: damage dealt times how much longer they
last. The lab gives free wand charges and never lets the hero run or hide, so it overstates wand properties and says
nothing about noise, stealth, oil or exploration. A 1.00 there means "not a fighting property", not "useless".

### Results, 2026-12-23

- No single property passes 1.8 and no weapon and armor pair passes 3. The strongest pair is Bloodsong with Bulwark at 2.6.
- That pair was 4.9 at first. Bloodsong now heals only below 60% health, and Bulwark always lets half a blow through.
- The first version of the lab let ranged foes shoot a hero who stood still, which hid this. Its hero now closes in.
- Glass Pact measures below 1 because the lab hero fights with a sword. It is meant for a hero who mostly casts.
- Full runs (careful bot, 120 runs, seeds `DISC`): 45 wins (38%), against 44 (37%) before this work, both before and after the
  last tuning. The target is 15-35%. The excess is the Duelist (15 of 20); the other five classes win 30%. The careful
  bot uses weapon arts for the Duelist only (balance-report.md, "Open question for the band"), so this is left open.
