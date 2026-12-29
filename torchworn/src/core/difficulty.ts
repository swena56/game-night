/**
 * What Hard changes. It used to be a quarter more health on every foe: the same game, slower. Now foes are only a little
 * tougher, and it is the hero's room for error that shrinks, in ways that can be seen and planned round.
 *
 *   rest        a torch mends less of a body (wounds.ts)
 *   draughts    a second healing draught soon after the first does half: a fight can't be drunk through
 *   guardians   learn a repeated shot sooner, and from the first stage mark an attack without giving up their turn (bossScripts.ts)
 *
 * A floor remembers that it was made on Hard (`floor.hard`), so rules that only see the floor know it too.
 */
export type Difficulty = 'normal' | 'hard';

/** Every foe's health over its template. */
export const FOE_HEALTH: Record<Difficulty, number> = { normal: 1, hard: 1.1 };

/** On Hard, turns for a healing draught to settle, and what another one does before then. */
export const DRAUGHT_SETTLES = 12;
export const DRAUGHT_AGAIN = 0.5;

/** One line for each, shown where the choice is made. */
export const DIFFICULTY_TEXT: Record<Difficulty, string> = {
  normal: 'Rest by your own torch mends three quarters of your health; a fire of the dungeon’s does the rest.',
  hard: `Rest mends less. A second healing draught within ${DRAUGHT_SETTLES} turns does half. Guardians learn your habits sooner and give nothing away.`,
};

/** Share a healing draught does now, and note that one was drunk. */
export function draughtShare(hero: { draughtAt?: number }, difficulty: Difficulty | undefined, turn: number | undefined): number {
  if (difficulty !== 'hard' || turn === undefined) return 1;
  const soon = hero.draughtAt !== undefined && turn - hero.draughtAt < DRAUGHT_SETTLES;
  hero.draughtAt = turn;
  return soon ? DRAUGHT_AGAIN : 1;
}
