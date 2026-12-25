# Boss encounters

Every guardian is data in `src/core/bossScripts.ts`, run by the framework in `src/core/encounter.ts`. Attack shapes are in
`encounterShapes.ts`, stages and wards in `bossStages.ts`, what happens after the kill in `encounterAftermath.ts`.
Competitive matches keep the older two-phase bosses.

## What each one asks for

| Guardian | The question | Strong when | Weak when | Arena |
|---|---|---|---|---|
| Mire Sovereign (5) | Where are you standing? | in water | on fire | two drain valves, each empties half the pool |
| Vex (10) | Who holds the light? | in shadow | in firelight; pinned if no shadow is left | sconces he puts out, pillars that stop his blades |
| Colossus (15) | Can you make it miss? | plates shut | core open after three heavy attacks | pillars it can be made to run into, a pylon its own slam overloads |
| Auric (20) | Can you hold the court shut? | a retainer beside him | no tithe on the floor in stage III | graves you can stand on, statues that block his eye |
| Vaelor (25) | Everything at once | veiled in its own dark | while the eye is open | sconces, breakable pillars, magma |

## What a guardian already knows

`src/core/encounterTies.ts`. As a guardian wakes it is settled, once, which *ties* hold between it and the run so far; each
says in a line what the hero did, and shows as a chip on the boss bar with what it means. At most one that helps and one that
costs (Vaelor: what the hero has become, and one more), never health or damage, and never needed.

| Guardian | Helps | Costs |
|---|---|---|
| Mire Sovereign | helped two people in the sewers: one drain already runs | drank at the oil seep: reaches for you sooner |
| Vex | kept the watch's lamps or finished its work: one flame won't go out in stage III, and with every sconce lit **he stands down** (same reward, once) | walked in the dark: one sconce starts out |
| Colossus | served the Wick or learned how it was drawn: starts a blow closer to overheating | carries a borrowed flame: charges sooner |
| Auric | laid the dead to rest: three fewer retainers in all | 2,400 gold or more: his tithe comes a stage early |
| Vaelor | three guardians undone by their own halls: one shard fewer in its first ward | (omen only) it was told |

Vaelor also answers to `leanOf` (endings.ts): flame, dark, rest or balance each change what it does, for and against. Side
runs, the laboratory and matches have no ties unless put there: `npm run` has no shortcut, use
`npx tsx scripts/bossLab.ts --ties relief,dark_told_him` or the toggles in the dev laboratory. The omen *Word Went Down*
brings the cost whatever the run did.

## Three layouts a hall

`src/core/arenaPlans.ts`: each hall has three mirrored arrangements of cover, chosen by the floor's seed. Every one has at
least four pieces with some in each half, so a ray can always be broken. Adding one: put it in `ARENA_PLANS`, then compare
it with the others in the laboratory before keeping it (one was moved for costing the Colossus fight 17 points).

## Rules every attack gets for free

- The marks are the strike: the tiles shown are the tiles hit, and nothing else is.
- The warning is as long as the attack asks for, or as long as the slowest marked hero needs to walk off, up to three boss
  turns. If nobody could leave in time, the attack isn't used. Rooted and slowed heroes count.
- A guardian's marks show even when the guardian itself is hidden by the dark.
- One blow never takes more than 55% of max health (35% for a plain, unmarked one): `GUARDIAN_BLOW` in `combat.ts`.
- Armour turns at most 60% of a guardian's plain blow (`GUARDIAN_ARMOR_LIMIT`), or late plate would make it nothing.
- On its own floor a guardian has more health than its template (`GUARDIAN_VIGOR` in `dungeon.ts`), so that the marks are
  the fight and not two blows of a good weapon. Matches use the template as it is; a short run gets half the extra.
- A guardian holds its arena (`holdArena`): it can't lose a visible hero who is still in the room.
- Side branches never hold a guardian, so no trophy or feat is paid twice.
- Summons have a cap at once and a cap for the whole fight, and fall with their master.
- Attacks on the mind stop at 15 sanity. Relighting a sconce a guardian put out gives 10 back.
- "Light" is the place's own light (sconces, wall torches, fire, lava, flares). A hero's torch never counts, so a hero whose
  torch has died has the same safe ground as everyone else.
- A solid thing on the way stops rays, charges, rings and gazes.

## Adding an attack

Add an entry to `LIST`, name it in the boss's `attacks` and in a stage's `rotation`:

```ts
{
  id: 'fire_line', name: 'Fire Line', icon: '🔥', pose: 'aim', counter: 'Step off the line.',
  shape: { k: 'ray', len: 6 }, warn: 1, range: [1, 6],
  effects: [{ k: 'ignite', where: 'all' }, { k: 'strike', mult: 0.75 }],
}
```

`tests/encounter_framework.test.ts` picks it up by itself: it checks that a hero who walks off is never touched, that one
who stays is hit for no more than the cap, and that it can be used at all.

## The laboratory

- In the game (developer hosts, `?testmap=1`): **Encounter laboratory** loads any guardian, puts it in any stage, forces any
  attack, and draws lit ground, marks, the way out, the boss's path and why each attack is or isn't available.
- From the shell: `npx tsx scripts/bossLab.ts sweep 12 --jobs 3`, with `--light torch_out|dark_arena`, `--sanity 15`,
  `--policy strong|blind`, `--boss 0-4`, `--build dark`. `blind` never reads the marks: the gap between it and the
  ordinary bot is what the warnings are worth. `fight 1 dark seed7` prints one fight turn by turn.
