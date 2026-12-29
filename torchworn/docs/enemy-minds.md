# What foes choose, and why

Built 2026-12-25 on branch `torchworn-secrets`. Senses, searching, territory and ecology are in `living-dungeon.md`; hazards,
stalking and doors in `reactive-dungeon.md`; marked blows in `core/enemyMoves.ts`. Those were kept as they were.

## What the audit found

- A stalker's patience and a coward's one cry for help were kept in memory only, so reloading reset them.
- A hunter with no free tile took a random step: queues in corridors jittered, and the last in line wandered off.
- Packs filed into a passage one at a time to be killed one at a time.
- Nobody stood in front of a caster, and menders walked to the front with everyone else.
- Only weak kinds, or a leader's death, ever made a foe back off.
- Nothing recorded why a foe did what it did.

## The rules (`core/foeMind.ts`)

Every ordinary kind has one of eleven temperaments. A foe that can see a hero scores its options; the best wins, and ties
go to the order below. `decide` changes nothing and draws no random numbers, so the intent label, the developer panel and
the turn cannot disagree.

| Choice | Who | When | Ends |
| --- | --- | --- | --- |
| Roar | berserkers | half health, hero within 5 | once; costs its turn. Then 5 turns of hitting more often and taking 33% more |
| Lose heart | packs, scavengers, opportunists, helpers | had 2 or more with it, all gone, at 60% health | once, 3 turns |
| Stand in the way | defenders, floor 6 on | a caster, shooter or helper 3 to 7 tiles from the hero | 5 turns in all |
| Hang back | chaplain, acolyte, repairer | 3 or 4 tiles off while somebody else fights | as soon as nobody does |
| Wait outside | packs, floor 4 on | hero in a passage, foe in the open, unhurt, with another of the pack | 5 turns in all, or when hurt |
| Come on | everybody | otherwise | |

A hunter shut out by its own side now waits its turn. One that is being shot from somewhere it can't reach steps out of
sight. Guardians, allies, The Hollow and competitive matches use none of this.

Nothing here raises health or damage. What a foe is, and how to beat it, is in the bestiary after its second rung of
knowledge; what it is about to do is in its intent label.

## Watching it

The developer panel's Ecosystem section shows each nearby foe's temperament, last choice, reason, every score and its
cooldowns. Two set pieces replay from a fixed seed there and in `scripts/ecosystem.ts`: `corridor-mouth` and
`cover-the-caster`. The panel opens on debug hosts only; the
record it reads is kept in memory, never saved and never read by a rule. Tests: `tests/foe_mind.test.ts`.
