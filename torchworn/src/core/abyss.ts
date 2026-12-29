import { applyEliteAffix } from './content';
import { abyssalScaling } from './bounty';
import type { SeededRNG } from './rng';
import type { DungeonFloor, Enemy } from './types';

/**
 * Floors below 25 visit the five regions again, and their creatures were made for floors 1-25: a rat from floor 2 is no
 * threat to a level 20 hero. So everything met down there is first lifted most of the way to a floor 24 creature, weak
 * ones staying a little weaker than strong ones, and only then does the abyss's own slow climb (bounty.ts) begin.
 */
const PEER = { hp: 100, dmg: 15.5, acc: 28, def: 19, exp: 15 };
const PEER_BOSS = { hp: 560, dmg: 38, acc: 35, def: 22, exp: 50 };
/** How much of the gap to its peer a weak creature makes up, and how much of its lead a strong one gives back. */
const LIFT = 0.7;
const EASE = 0.45;

const lift = (value: number, peer: number): number => (value <= 0 ? 1 : Math.pow(peer / value, value < peer ? LIFT : EASE));

export function liftToAbyss(e: Enemy, depth: number): void {
  if (depth <= 25 || e.isAlly) return;
  const peer = e.isBoss ? PEER_BOSS : PEER;
  const climb = abyssalScaling(depth);
  const dmg = lift((e.minDmg + e.maxDmg) / 2, peer.dmg) * climb.dmgMult;
  e.maxHp = Math.max(1, Math.round(e.maxHp * lift(e.maxHp, peer.hp) * climb.hpMult));
  e.hp = e.maxHp;
  e.minDmg = Math.round(e.minDmg * dmg);
  e.maxDmg = Math.round(e.maxDmg * dmg);
  e.attackSkill = Math.round(e.attackSkill * lift(e.attackSkill, peer.acc) * climb.accMult);
  e.defenseSkill = Math.round(e.defenseSkill * lift(e.defenseSkill, peer.def));
  e.exp = Math.round(e.exp * lift(e.exp, peer.exp));
  // experience never runs dry down here
  e.maxLvl = Math.max(e.maxLvl, depth + (e.isBoss ? 8 : 6));
}

/** The whole floor, and a few more elites the further down it is. For both engines, while the floor is being made. */
export function settleAbyssFloor(floor: DungeonFloor, rng: SeededRNG): void {
  if (floor.depth <= 25) return;
  for (const e of floor.enemies) liftToAbyss(e, floor.depth);
  if (floor.enemies.some((e) => e.isBoss)) return;
  let more = abyssalScaling(floor.depth).extraElites;
  for (const e of floor.enemies) {
    if (more <= 0) return;
    if (e.isElite || e.isAlly) continue;
    applyEliteAffix(e, rng.pick(['vampiric', 'explosive', 'swift', 'shielded'] as const));
    more--;
  }
}
