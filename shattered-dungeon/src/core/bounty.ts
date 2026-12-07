/**
 * Floor bounties (#2589 item 7): one optional mini-goal per floor, announced on arrival, shown on the stairs button
 * and paid out when it is met. The pick is seeded from the run seed and the depth (not the run RNG), so the same
 * floor always offers the same bounty and the daily run stays fair.
 */
import { hashSeed, SeededRNG } from './rng';
import { TileType, type DungeonFloor, type FloorBounty, type Hero } from './types';

export const BOUNTY_META: Record<FloorBounty['kind'], { icon: string; name: string }> = {
  untouched: { icon: '🛡️', name: 'Untouched' },
  swift: { icon: '⏱️', name: 'Swift Descent' },
  elite: { icon: '💀', name: 'Elite Hunt' },
  secret: { icon: '🔎', name: 'Hidden Way' },
  hunter: { icon: '⚔️', name: 'Cull the Floor' },
};

const REWARD_ITEMS = ['potion_healing', 'scroll_identify', 'throwing_bola', 'seed_sungrass', 'smoke_bomb'];

function countSecrets(floor: DungeonFloor): number {
  let n = 0;
  for (const t of floor.tiles) if (t.type === TileType.DoorSecret) n++;
  return n;
}

/** Pick the bounty for a floor, or null for boss floors (the boss is the goal there). */
export function rollFloorBounty(seed: string, floor: DungeonFloor, hero: Hero, turn: number): FloorBounty | null {
  if (floor.depth % 5 === 0) return null;
  const rng = new SeededRNG((hashSeed(seed) ^ hashSeed(`bounty-${floor.depth}`)) >>> 0);
  const elite = floor.enemies.find((e) => e.isElite && !e.isBoss && e.hp > 0);
  const secrets = countSecrets(floor);
  const kinds: FloorBounty['kind'][] = ['untouched', 'swift', 'hunter'];
  if (elite) kinds.push('elite', 'elite');
  if (secrets > 0) kinds.push('secret');
  const kind = rng.pick(kinds);
  const gold = 20 + floor.depth * 8;
  const rewardItem = rng.pick(REWARD_ITEMS);
  const base = {
    depth: floor.depth,
    kind,
    startTurn: turn,
    startDamage: hero.damageTaken,
    startKills: hero.kills,
    rewardGold: gold,
    rewardItem,
    status: 'active' as const,
  };
  switch (kind) {
    case 'untouched':
      return { ...base, goal: 'Reach the stairs without taking any damage.' };
    case 'swift': {
      const limit = Math.round(Math.max(floor.width, floor.height) * 6 + 60);
      return { ...base, turnLimit: limit, goal: `Take the stairs within ${limit} turns.` };
    }
    case 'hunter': {
      const target = Math.max(3, Math.min(8, Math.round(floor.enemies.filter((e) => !e.isBoss && !e.isAlly).length * 0.6)));
      return { ...base, killTarget: target, goal: `Defeat ${target} foes on this floor.` };
    }
    case 'elite':
      return { ...base, targetId: elite!.id, goal: `Slay the elite ${elite!.name}.` };
    case 'secret':
      return { ...base, secretsAtStart: secrets, goal: 'Find a hidden door on this floor.' };
  }
}

/**
 * Check a bounty after each action. Returns the new status; 'done' and 'failed' are final. `leaving` is true when
 * the hero is taking the stairs down, which completes Untouched and Swift.
 */
export function evaluateBounty(b: FloorBounty, floor: DungeonFloor, hero: Hero, turn: number, leaving = false): FloorBounty['status'] {
  if (b.status !== 'active') return b.status;
  switch (b.kind) {
    case 'untouched':
      if (hero.damageTaken > b.startDamage) return 'failed';
      return leaving ? 'done' : 'active';
    case 'swift':
      if (turn - b.startTurn > (b.turnLimit ?? 0)) return 'failed';
      return leaving ? 'done' : 'active';
    case 'hunter':
      return hero.kills - b.startKills >= (b.killTarget ?? 1) ? 'done' : 'active';
    case 'elite':
      return floor.enemies.some((e) => e.id === b.targetId && e.hp > 0) ? 'active' : 'done';
    case 'secret':
      return countSecrets(floor) < (b.secretsAtStart ?? 0) ? 'done' : 'active';
  }
}

/** Short text for the stairs button and the HUD chip. */
export function bountyLabel(b: FloorBounty, turn?: number): string {
  const m = BOUNTY_META[b.kind];
  if (b.status === 'done') return `${m.icon} ${m.name} ✓`;
  if (b.status === 'failed') return `${m.icon} ${m.name} ✗`;
  if (b.kind === 'swift' && turn !== undefined) {
    return `${m.icon} ${m.name}: ${Math.max(0, (b.turnLimit ?? 0) - (turn - b.startTurn))} turns left`;
  }
  return `${m.icon} ${m.name}: ${b.goal}`;
}
