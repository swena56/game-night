/**
 * Floor bounties (#2589 item 7): one optional mini-goal per floor, announced on arrival, shown on the stairs button
 * and paid out when it is met. The pick is seeded from the run seed and the depth (not the run RNG), so the same
 * floor always offers the same bounty and the daily run stays fair.
 */
import { hashSeed, SeededRNG } from './rng';
import { TileType, type AbyssalCacheOptionId, type AbyssalContract, type DungeonFloor, type FloorBounty, type Hero } from './types';
import { addFuel, torchFuel } from './light';
import { restoreSanity, sanityOf } from './sanity';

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
export function rollFloorBounty(seed: string, floor: DungeonFloor, hero: Hero, turn: number, people = 1): FloorBounty | null {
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
      // in a party every player's step is a turn, so four who walk together spend four of them
      const limit = Math.round(Math.max(floor.width, floor.height) * 6 + 60) * people;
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

export function abyssalScaling(depth: number): {
  hpMult: number;
  dmgMult: number;
  accMult: number;
  extraElites: number;
  scoreBonus: number;
} {
  const over = Math.max(0, depth - 25);
  // quick at first, then slower: the abyss should kill by what it asks of you, not by walls of health
  const near = Math.min(10, over);
  const far = over - near;
  // past floor 40 it bends upward: a hero gains a level a floor down here, and one that has solved the abyss must still fall one day
  const deep = Math.max(0, over - 15);
  return {
    hpMult: Number((1 + near * 0.06 + far * 0.045 + deep * deep * 0.0015).toFixed(3)),
    dmgMult: Number((1 + near * 0.045 + far * 0.035 + deep * deep * 0.0009).toFixed(3)),
    // accuracy barely climbs, so dodge and stealth builds stay alive past floor 35; past 50 it follows the hero's levels
    accMult: Number((1 + Math.min(0.25, over * 0.01) + Math.max(0, over - 25) * 0.015).toFixed(3)),
    extraElites: over === 0 ? 0 : Math.min(4, 1 + Math.floor(over / 4)),
    scoreBonus: over * 200,
  };
}

export interface AbyssalCacheDef {
  id: AbyssalCacheOptionId;
  icon: string;
  name: string;
  desc: string;
}

export const ABYSSAL_CACHE_DEFS: Record<AbyssalCacheOptionId, AbyssalCacheDef> = {
  cache_upgrade: {
    id: 'cache_upgrade',
    icon: '📜',
    name: 'Forged Scrolls',
    desc: 'Receive 2 Scrolls of Tempering.',
  },
  cache_spark: {
    id: 'cache_spark',
    icon: '🔥',
    name: 'Awakening Spark',
    desc: 'Receive an Awakening Spark (+1 Awakening up to +5) and 100 gold.',
  },
  cache_restore: {
    id: 'cache_restore',
    icon: '🕯️',
    name: 'Abyssal Respite',
    desc: 'Restore 60% HP, 120 Torch Oil, and +30 Sanity.',
  },
};

/** What a kept contract offers: all three, in an order of the seed's own. The third relic slot is the floor 30 echo's to give. */
export function rollAbyssalCacheOffer(seed: string, depth: number): AbyssalCacheOptionId[] {
  const rng = new SeededRNG((hashSeed(seed) ^ hashSeed(`abyssal-cache-${depth}`)) >>> 0);
  return rng.shuffle<AbyssalCacheOptionId>(['cache_upgrade', 'cache_spark', 'cache_restore']);
}

/** Take one thing from the cache on offer. The same for both engines: each says how it hands over goods and gold. */
export function claimAbyssalCache(hero: Hero, id: AbyssalCacheOptionId, give: (template: string, quantity: number) => void, gold: (n: number) => void): AbyssalCacheDef | null {
  if (!hero.abyssalCacheOffer?.includes(id)) return null;
  hero.abyssalCacheOffer = undefined;
  if (id === 'cache_upgrade') give('scroll_upgrade', 2);
  else if (id === 'cache_spark') {
    give('awakening_spark', 1);
    gold(100);
  } else {
    hero.hp = Math.min(hero.maxHp, hero.hp + Math.max(8, Math.round(hero.maxHp * 0.6)));
    addFuel(hero, 120);
    restoreSanity(hero, 30);
  }
  return ABYSSAL_CACHE_DEFS[id];
}

export function rollAbyssalContract(
  seed: string,
  depth: number,
  hero: Hero,
  counters: { envKills?: number; darkKills?: number } = {}
): AbyssalContract {
  const over = Math.max(1, depth - 25);
  const rng = new SeededRNG((hashSeed(seed) ^ hashSeed(`abyssal-${depth}`)) >>> 0);
  if (depth % 5 === 0) {
    return {
      depth,
      kind: 'boss_echo',
      name: `Abyssal Echo (Depth ${depth})`,
      desc: `Vanquish the Abyssal Guardian Echo on Floor ${depth}.`,
      status: 'active',
      startKills: hero.kills,
      rewardGold: 180 + over * 35,
      rewardItem: 'awakening_spark',
    };
  }
  const kind = rng.pick(['blood_tithe', 'dark_pact', 'iron_trial', 'doused_delve', 'room_breaker', 'unbroken_flame'] as const);
  const rewardGold = 80 + over * 25;
  if (kind === 'blood_tithe') {
    const killTarget = Math.min(12, 5 + Math.floor(over / 2));
    return {
      depth,
      kind,
      name: 'Contract: Blood Tithe',
      desc: `Slay ${killTarget} foes on Floor ${depth} to claim an Abyssal Cache.`,
      status: 'active',
      startKills: hero.kills,
      killTarget,
      rewardGold,
      rewardItem: 'scroll_upgrade',
    };
  }
  if (kind === 'doused_delve') {
    const killTarget = 4;
    return {
      depth,
      kind,
      name: 'Contract: Shadow Cleaver',
      desc: `Slay ${killTarget} foes while Low/Doused or unseen on Floor ${depth}.`,
      status: 'active',
      startKills: hero.kills,
      startDarkKills: counters.darkKills ?? 0,
      killTarget,
      rewardGold: rewardGold + 40,
      rewardItem: 'oil_lumen',
    };
  }
  if (kind === 'room_breaker') {
    const killTarget = 2;
    return {
      depth,
      kind,
      name: 'Contract: Room Breaker',
      desc: `Finish ${killTarget} foes using terrain, kicks, barrels, or elements on Floor ${depth}.`,
      status: 'active',
      startKills: hero.kills,
      startEnvKills: counters.envKills ?? 0,
      killTarget,
      rewardGold: rewardGold + 50,
      rewardItem: 'stone_blast',
    };
  }
  if (kind === 'unbroken_flame') {
    return {
      depth,
      kind,
      name: 'Contract: Unbroken Mind',
      desc: `Reach the stairs down on Floor ${depth} without dropping below 40 Sanity.`,
      status: 'active',
      startKills: hero.kills,
      rewardGold: rewardGold + 55,
      rewardItem: 'wick_cordial',
    };
  }
  if (kind === 'dark_pact') {
    return {
      depth,
      kind,
      name: 'Contract: Pale Dark',
      desc: `Descend from Floor ${depth} with your torch intact for an Abyssal Cache.`,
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
    desc: `Slay ${Math.min(10, 4 + Math.floor(over / 2))} foes on Floor ${depth} to claim an Abyssal Cache.`,
    status: 'active',
    startKills: hero.kills,
    killTarget: Math.min(10, 4 + Math.floor(over / 2)),
    rewardGold,
    rewardItem: 'potion_healing',
  };
}

/** How far along a counted contract is, for the HUD; null when it isn't a matter of counting. */
export function contractProgress(c: AbyssalContract, hero: Pick<Hero, 'kills'>, counters: { envKills?: number; darkKills?: number } = {}): { done: number; of: number } | null {
  if (!c.killTarget) return null;
  const now = c.kind === 'doused_delve' ? (counters.darkKills ?? 0) - (c.startDarkKills ?? 0)
    : c.kind === 'room_breaker' ? (counters.envKills ?? 0) - (c.startEnvKills ?? 0)
      : hero.kills - c.startKills;
  return { done: Math.min(c.killTarget, Math.max(0, now)), of: c.killTarget };
}

export function evaluateAbyssalContract(
  c: AbyssalContract,
  hero: Hero,
  leaving = false,
  floor?: Pick<DungeonFloor, 'bossDefeated'>,
  counters: { envKills?: number; darkKills?: number } = {}
): AbyssalContract['status'] {
  if (c.status !== 'active') return c.status;
  if (c.kind === 'boss_echo') return floor?.bossDefeated ? 'done' : 'active';
  if (c.kind === 'dark_pact') return leaving && torchFuel(hero) > 0 ? 'done' : 'active';
  if (c.kind === 'unbroken_flame') {
    if (sanityOf(hero) < 40) return 'failed';
    return leaving ? 'done' : 'active';
  }
  if (c.kind === 'doused_delve') {
    const gained = (counters.darkKills ?? 0) - (c.startDarkKills ?? 0);
    return gained >= (c.killTarget ?? 4) ? 'done' : 'active';
  }
  if (c.kind === 'room_breaker') {
    const gained = (counters.envKills ?? 0) - (c.startEnvKills ?? 0);
    return gained >= (c.killTarget ?? 2) ? 'done' : 'active';
  }
  return hero.kills - c.startKills >= (c.killTarget ?? 1) ? 'done' : 'active';
}
