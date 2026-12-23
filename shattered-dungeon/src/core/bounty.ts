/**
 * Floor bounties (#2589 item 7): one optional mini-goal per floor, announced on arrival, shown on the stairs button
 * and paid out when it is met. The pick is seeded from the run seed and the depth (not the run RNG), so the same
 * floor always offers the same bounty and the daily run stays fair.
 */
import { hashSeed, SeededRNG } from './rng';
import { TileType, type AbyssalContract, type DungeonFloor, type FloorBounty, type Hero } from './types';

export const BOUNTY_META: Record<FloorBounty['kind'], { icon: string; name: string }> = {
  untouched: { icon: '🛡️', name: 'Untouched' },
  swift: { icon: '⏱️', name: 'Swift Descent' },
  elite: { icon: '💀', name: 'Elite Hunt' },
  secret: { icon: '🔎', name: 'Hidden Way' },
  hunter: { icon: '⚔️', name: 'Cull the Floor' },
  survey: { icon: '🗺️', name: 'Map the Wings' },
  unsprung: { icon: '🪤', name: 'Light Feet' },
};

const REWARD_ITEMS = ['potion_healing', 'scroll_identify', 'throwing_bola', 'seed_sungrass', 'smoke_bomb'];

function countSecrets(floor: DungeonFloor): number {
  let n = 0;
  for (const t of floor.tiles) if (t.type === TileType.DoorSecret) n++;
  return n;
}

function countTraps(floor: DungeonFloor, sprung: boolean): number {
  let n = 0;
  for (const t of floor.tiles) if (sprung ? t.type === TileType.TrapTriggered : t.type === TileType.TrapHidden || t.type === TileType.TrapRevealed) n++;
  return n;
}

/** Rooms whose middle has been seen. Sealed rooms don't count toward the target, so it never needs a secret door. */
function roomsMapped(floor: DungeonFloor): number {
  return floor.rooms.filter((r) => floor.tiles[Math.floor(r.y + r.h / 2) * floor.width + Math.floor(r.x + r.w / 2)]?.explored).length;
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
  if (floor.rooms.length >= 6) kinds.push('survey');
  if (countTraps(floor, false) >= 3) kinds.push('unsprung');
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
    case 'survey': {
      const roomTarget = Math.ceil(floor.rooms.length * 0.65);
      return { ...base, roomTarget, rooms: roomsMapped(floor), goal: `Map ${roomTarget} rooms on this floor.` };
    }
    case 'unsprung':
      return { ...base, goal: 'Leave this floor without setting off a trap.' };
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
    case 'survey':
      b.rooms = roomsMapped(floor);
      return b.rooms >= (b.roomTarget ?? Infinity) ? 'done' : 'active';
    case 'unsprung':
      if (countTraps(floor, true) > 0) return 'failed';
      return leaving ? 'done' : 'active';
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
  if (b.kind === 'survey') return `${m.icon} ${m.name}: ${b.rooms ?? 0}/${b.roomTarget} rooms`;
  return `${m.icon} ${m.name}: ${b.goal}`;
}

// ---------------------------------------------------------------------------------------------------------------
// #50: Endless "Abyssal Descent" scaling & escalating floor contracts (depth > 25)
// ---------------------------------------------------------------------------------------------------------------

export function abyssalScaling(depth: number): { hpMult: number; dmgMult: number; extraElites: number; scoreBonus: number } {
  const over = Math.max(0, depth - 25);
  return {
    hpMult: 1 + over * 0.12,
    dmgMult: 1 + over * 0.08,
    extraElites: Math.min(3, Math.floor(over / 3)),
    scoreBonus: over * 150,
  };
}

export function rollAbyssalContract(seed: string, depth: number, hero: Hero): AbyssalContract {
  const over = Math.max(1, depth - 25);
  const rng = new SeededRNG((hashSeed(seed) ^ hashSeed(`abyssal-${depth}`)) >>> 0);
  if (depth % 5 === 0) {
    return {
      depth,
      kind: 'boss_echo',
      name: `Abyssal Echo (Depth ${depth})`,
      desc: `Slay 8 foes including the Abyssal Echo on Floor ${depth}.`,
      status: 'active',
      startKills: hero.kills,
      killTarget: 8,
      rewardGold: 150 + over * 30,
      rewardItem: 'scroll_upgrade',
    };
  }
  const kind = rng.pick(['blood_tithe', 'dark_pact', 'iron_trial'] as const);
  const rewardGold = 80 + over * 25;
  if (kind === 'blood_tithe') {
    const killTarget = Math.min(12, 5 + Math.floor(over / 2));
    return {
      depth,
      kind,
      name: 'Contract: Blood Tithe',
      desc: `Slay ${killTarget} foes on Floor ${depth} to claim the Abyssal cache.`,
      status: 'active',
      startKills: hero.kills,
      killTarget,
      rewardGold,
      rewardItem: 'scroll_upgrade',
    };
  }
  if (kind === 'dark_pact') {
    return {
      depth,
      kind,
      name: 'Contract: Pale Dark',
      desc: `Descend from Floor ${depth} with your torch intact for bonus oil and gold.`,
      status: 'active',
      startKills: hero.kills,
      rewardGold: rewardGold + 60,
      rewardItem: 'oil_flask_large',
    };
  }
  return {
    depth,
    kind: 'iron_trial',
    name: 'Contract: Iron Trial',
    desc: `Slay ${Math.min(10, 4 + Math.floor(over / 2))} foes on Floor ${depth} without fleeing.`,
    status: 'active',
    startKills: hero.kills,
    killTarget: Math.min(10, 4 + Math.floor(over / 2)),
    rewardGold,
    rewardItem: 'potion_healing',
  };
}

export function evaluateAbyssalContract(c: AbyssalContract, hero: Hero, leaving = false): AbyssalContract['status'] {
  if (c.status !== 'active') return c.status;
  if (c.kind === 'dark_pact') return leaving && (hero.torchFuel ?? 0) > 0 ? 'done' : 'active';
  return hero.kills - c.startKills >= (c.killTarget ?? 1) ? 'done' : 'active';
}
