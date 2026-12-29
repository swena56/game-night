# Builds, gear properties and how they stack

Brief: "Character Builds, Equipment Identity, and Systemic Synergies" (2026-12-23), branch `torchworn-builds`.

## Where things live

| What | File |
|---|---|
| Every property, as data | `src/core/affixData.ts` |
| Passive side: `gearStat`, conditions, `LIMITS` | `src/core/gearMods.ts` |
| Triggered side: rests, costs, caps, allowances | `src/core/actions/gear.ts` |
| Rolling, reworking, pacts, working a property in | `src/core/itemRarity.ts` |
| What works with what, for the player | `src/core/gearLinks.ts` |
| Build lab | `src/sim/buildLab.ts`, `scripts/buildLab.ts` |
| Dev gear bench | `src/ui/GearPanel.tsx` (test map panel, debug hosts only) |

To add a property, add one entry to `AFFIX_DEFS`. No other rule should know its name. Links, warnings and "missing" hints
in the item panel are derived from the same entry, so they need no writing either.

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

## Ten ways of playing (second round, 2026-12-24)

Brief: "Character Build Diversity and Equipment Synergy Overhaul", branch `torchworn-synergy`. No classes: these are what the
themes add up to.

| Way | Made of | Weak where |
|---|---|---|
| Fire | Pyrebound, Candlewake, Hearthbound, Wyrmheart, blazing | water, foes that don't burn, open ground without flame |
| Frost | Rimebound, Winterbite, Coldhearted, Frostbite, chilling | low damage; guardians can't be pinned |
| Storm | Stormtouched, Stormcaller, Lightning Rod, Coil, a wand | dry rooms, an empty wand |
| Venom | Festering, Plaguewright, Toadskin, Adder, venomous | slow; short fights |
| Darkness | Gloamforged, Duskfang, Umbral, Nightmantle, Cold Comfort | sanity, The Hollow, light sources |
| Light | Emberlit, Dawnbrand, Lanternbearer, Daybreak | oil |
| Curses | Malison, Penitent, Reliquary and every pact | each piece has a price, and binds without Penitent |
| Defence | Reckless, Retort, Bulwark, Answering | foes that shoot, or that shielding doesn't meet |
| Alchemy | Distilled, Alchemist's, Gardener | nothing left to use |
| Precision | Keen-Eyed, Starfall, Sidestep | crowds, armor |

What was missing before: one `elemental` theme for four elements, nothing that rewarded frost, poison, seeds or wearing
curses, five events and two effects that no property used, lightning that ignored how big the pool was, cursed gear only at
the two lowest tiers, and cursed rings with nothing to offer.

**One charge.** Every "charges you" sets the same charge and any "while charged" uses it. That is what lets a block feed a
storm weapon. The first property that spends it uses it up (weapon, then armor, then ring), so two spenders raise one blow and
do not get a turn each.

**Roused.** The other shared state: a kill (Famished Pact), an accursed kill (Reliquary) or a draught (Distilled) rouses you, and
anything that waits for it answers.

**Curses at every tier.** A curse no longer disappears when gear rolls Rare or better: it stays, in the open, with a pact and
one more level. Rings take pacts too. Four ways to deal with one: a scroll, a merchant, Penitent armor, or wearing it on
purpose.

**Plain gear is a blank.** The armorer works a property of a chosen kind into Common
or Uncommon gear: three kinds a smith, one property a piece, the result shown before paying. Finer gear can't take one.

## Stacking

1. Whatever is worn counts: nine slots since 1.5.0. The pack does not. A match keeps weapon, armor and one ring.
2. The same property worn twice counts once.
3. Multipliers multiply; critical chance, healing, thorns and noise add.
4. `LIMITS` then holds the total, whatever was stacked (critical chance 45%, healing 20% of damage, damage taken never
   below 55%, hazards never below 40% and never below 1 damage).
5. A trigger can not set off another trigger. At most 4 fire per hero per turn. They answer in slot order: weapon, armor,
   helmet, gloves, boots, rings, trinkets. Each effect of one property has its own rest.
6. Rests are kept on the hero, so swapping gear does not reset them.
7. All gear together returns at most 100 oil and 30 sanity per floor.

"Lit" and "dark" are the rules' own light (`illumination.ts`), never the picture on screen. Competitive matches keep the
properties and numbers they had before (`classic`).

Healing from potions, food and gear is scaled by one number (`mend`, held between 0.5 and 1.5). Gear can't pin or paralyse a
guardian. Deepened poison stops at 5 a turn.

## Loot and shops

- Loot leans slightly towards themes the hero already wears (1.5x), and away from properties already worn or already
  lying on the floor (0.25x).
- The armorer reworks one property for another of the same kind, twice an item at most. So do 2 Arcane Dust.

## Measuring

    npx tsx scripts/buildLab.ts singles
    npx tsx scripts/buildLab.ts pairs      every pair once, then the strongest measured properly
    npx tsx scripts/buildLab.ts builds     the ten ways of playing, early and late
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

### Results, 2026-12-24 (second round)

- No single property passes 1.8 and no pair passes 3; the strongest pair measured is about 2.1.
- The ten ways of playing against plain gear: early 0.98 (fire) to 1.63 (darkness), late 1.30 (precision) to 2.82 (curses).
  That first pass left early fire and alchemy no better than plain gear: fire waited for a blazing enchantment, and Distilled
  spent itself on one blow. Pyrebound now lights every third foe it hits, and a draught rouses Distilled for eight turns. With
  12 seeds: early 1.08 (alchemy) to 1.66 (darkness), late 1.35 (venom) to 2.89 (curses).
- Full runs (careful bot, 120 runs, seeds `SYN`): 34 wins (28%), against 35 (29%) before. The target is 15-35%.
