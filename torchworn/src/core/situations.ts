/**
 * Reactive dungeon: rooms built out of the rules.
 *
 * A situation is an ordinary room set up so that the systems already in the game meet in it: water and lightning, grass
 * and fire, kegs and a guard with a brand, cold lamps and things that hate light, a seep of gas. Each lists the ways
 * through it (`ways`), and none of them needs a particular item: walking round, or straight in, always works.
 *
 *   - it uses the floor's own foes: up to `foes` of them are moved here, so a floor is never more crowded for it
 *   - one per floor at most, placed last from its own seeded stream, so nothing that was there before moves
 *   - it puts nothing solid on the floor (kegs can be kicked, struck or blown up), so it can't close a way, and the floor
 *     is checked whole afterwards: a situation that breaks a rule is taken back (dungeon.ts orUndo)
 *
 * What the other rooms already do (collapsing bridges, sealed and cursed vaults, ambushes, ritual altars, regional
 * templates) stays where it is; see docs/reactive-dungeon.md for the whole list.
 */
import { freshFirst } from './recentRooms';
import { hashSeed, SeededRNG } from './rng';
import { createItemFromTemplate } from './content';
import { tryBlock } from './variety';
import { claimedRooms, claimedTiles } from './worldPlaces';
import { FIRE_HANDS } from './enemyMoves';
import { LIGHT_SHY } from './variety';
import { DIRS_4, TileType, type DungeonFloor, type Enemy, type EnemyKind, type RegionId, type RoomRect } from './types';

export type SituationId = 'flooded_hall' | 'powder_store' | 'overgrown_den' | 'dead_sanctuary' | 'choked_cellar';

export interface SituationDef {
  id: SituationId;
  name: string;
  regions: readonly RegionId[];
  minDepth: number;
  /** Read once, when the room first comes into view: what is here, and a hint at what it answers to. */
  lore: string;
  /** Ways through, for the docs and the tests. */
  ways: readonly string[];
  /** How many of the floor's foes are moved here, and which it would rather have. */
  foes: number;
  prefers?: (k: EnemyKind) => boolean;
  rewards: readonly string[];
}

const BEASTS: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['rat', 'albino_rat', 'gnoll', 'fetid_rat', 'spinner', 'bat', 'scorpio', 'swarm', 'scavenger']);
const ANY: readonly RegionId[] = ['sewers', 'prison', 'caves', 'metropolis', 'halls'];

export const SITUATIONS: readonly SituationDef[] = [
  {
    id: 'flooded_hall', name: 'Flooded Hall', regions: ['sewers', 'prison', 'caves', 'metropolis'], minDepth: 2,
    lore: 'The floor has sunk, and black water stands from wall to wall. A charge would run through all of it; frost would make a floor of it.',
    ways: ['shock the pool from dry ground', 'freeze it and kick what stands on it', 'keep to the dry edge', 'wade in, and wash off fire and scent'],
    foes: 3, rewards: ['potion_frost', 'potion_shielding', 'oil_flask'],
  },
  {
    id: 'powder_store', name: 'Powder Store', regions: ['prison', 'caves', 'metropolis', 'halls'], minDepth: 4,
    lore: 'Kegs stand in a row beside a spill of lamp oil. Whoever stored them here did not expect anyone to come in with a flame.',
    ways: ['set a keg off from the doorway', 'kick a keg into them', 'draw them out and fight in the passage', 'go in and mind the oil'],
    foes: 2, prefers: (k) => FIRE_HANDS.has(k), rewards: ['potion_liquid_flame', 'smoke_bomb', 'oil_flask'],
  },
  {
    id: 'overgrown_den', name: 'Overgrown Den', regions: ['sewers', 'caves', 'metropolis'], minDepth: 2,
    lore: 'Grass has taken this room, waist high and dry as tinder. Something has trodden sleeping places in it.',
    ways: ['burn it from the door, and shut the door', 'creep in: the grass hides you too', 'wake them and hold the doorway'],
    foes: 3, prefers: (k) => BEASTS.has(k), rewards: ['potion_liquid_flame', 'seed_sungrass', 'potion_haste'],
  },
  {
    id: 'dead_sanctuary', name: 'Dead Sanctuary', regions: ANY, minDepth: 3,
    lore: 'A sanctuary, and its lamps are cold. What lives here now prefers it so. They would burn again if someone lit them.',
    ways: ['light the lamps and fight in the light', 'carry a Bright torch in', 'stay dark and strike first', 'throw a flare'],
    foes: 2, prefers: (k) => LIGHT_SHY.has(k), rewards: ['wick_cordial', 'oil_flask_large', 'potion_shielding'],
  },
  {
    id: 'choked_cellar', name: 'Choked Cellar', regions: ['sewers', 'prison', 'caves', 'halls'], minDepth: 3,
    lore: 'The air is yellow in there. It comes from a crack in the floor, and it does not stop coming. Gas burns; cracks freeze.',
    ways: ['burn it off from a distance', 'freeze the crack', 'seal it with a Potion of Purification', 'run in and out', 'leave it: nothing needs it'],
    foes: 0, rewards: ['potion_purification', 'scroll_enchantment', 'potion_healing'],
  },
];

export const SITUATION_CHANCE = 0.45;
export const situationDef = (id: string): SituationDef | undefined => SITUATIONS.find((s) => s.id === id);

export interface PlacedSituation { id: SituationId; roomId: number; lore: string; clued: boolean; x: number; y: number }

/** Ordinary rooms: the ones whose dressing nothing else depends on. Not trap rooms: floor traps would answer for everything that happens there. */
export const ORDINARY_ROOMS: ReadonlySet<RoomRect['kind']> = new Set<RoomRect['kind']>(['standard', 'garden', 'statue']);

const SOFT: ReadonlySet<TileType> = new Set([TileType.Floor, TileType.Grass, TileType.HighGrass, TileType.Embers, TileType.Water]);

/** A foe that is only here because the spawn table put it here: nothing else on the floor counts on where it is. */
export function unattached(e: Enemy): boolean {
  return !e.companyId?.startsWith('lesson_') && !e.isBoss && !e.isElite && !e.isAlly && !e.patrol?.length && !e.wardId && !e.encounterId && e.ambushRoom === undefined && e.guardX === undefined
    && !e.anchored && !e.summonerId && !(e.carriedItems?.length) && e.kind !== 'mimic' && e.kind !== 'hollow';
}

interface Spot { x: number; y: number }

/** Lay one out in a room. False when the room doesn't suit it. */
function lay(def: SituationDef, floor: DungeonFloor, r: RoomRect, open: Spot[], rng: SeededRNG, allocId: () => string): Spot | null {
  const W = floor.width;
  const at = (p: Spot) => floor.tiles[p.y * W + p.x];
  const mx = r.x + (r.w - 1) / 2;
  const my = r.y + (r.h - 1) / 2;
  const inward = [...open].sort((a, b) => Math.hypot(a.x - mx, a.y - my) - Math.hypot(b.x - mx, b.y - my) || a.y - b.y || a.x - b.x);
  const edge = (p: Spot) => p.x === r.x || p.y === r.y || p.x === r.x + r.w - 1 || p.y === r.y + r.h - 1;
  const byDoor = (p: Spot) =>
    DIRS_4.some((d) => {
      const t = floor.tiles[(p.y + d.dy) * W + p.x + d.dx]?.type;
      return (
        t === TileType.DoorClosed ||
        t === TileType.DoorOpen ||
        t === TileType.DoorLocked ||
        t === TileType.DoorSecret ||
        t === TileType.VaultGate ||
        t === TileType.SealedDoor ||
        t === TileType.Barricade ||
        t === TileType.PushBlock
      );
    });
  const inscWalk = new Set<number>();
  if (floor.inscription) {
    const m = floor.inscription;
    const dx = Math.sign(m.searchX - m.fx);
    const dy = Math.sign(m.searchY - m.fy);
    const steps = Math.abs(m.searchX - m.fx) + Math.abs(m.searchY - m.fy);
    for (let s = 0; s <= steps; s++) inscWalk.add((m.fy + s * dy) * W + m.fx + s * dx);
  }
  const heart = inward.find((p) => !inscWalk.has(p.y * W + p.x)) ?? inward[0];
  switch (def.id) {
    case 'flooded_hall': {
      const pool = open.filter((p) => !edge(p));
      if (pool.length < 9) return null;
      for (const p of pool) at(p).type = TileType.Water;
      return heart;
    }
    case 'overgrown_den': {
      const den = open.filter((p) => !byDoor(p));
      if (den.length < 14) return null;
      for (const p of den) at(p).type = rng.chance(0.8) ? TileType.HighGrass : TileType.Grass;
      return heart;
    }
    case 'powder_store': {
      const walls = open.filter((p) => edge(p) && !byDoor(p));
      // a run of three side by side along a wall, clear of the doors
      for (const a of rng.shuffle([...walls])) {
        for (const d of [{ dx: 1, dy: 0 }, { dx: 0, dy: 1 }]) {
          const row = [0, 1, 2].map((i) => ({ x: a.x + d.dx * i, y: a.y + d.dy * i }));
          if (!row.every((p) => walls.some((q) => q.x === p.x && q.y === p.y))) continue;
          if (row.some((p) => inscWalk.has(p.y * W + p.x))) continue;
          if (floor.barrels?.some((b) => row.some((p) => Math.max(Math.abs(b.x - p.x), Math.abs(b.y - p.y)) <= 1))) continue;
          (floor.barrels ??= []).push(...row.map((p) => ({ id: allocId(), x: p.x, y: p.y, kind: 'explosive' as const, intact: true })));
          const spare = walls.filter((p) => !inscWalk.has(p.y * W + p.x) && !row.some((q) => Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y)) <= 1));
          if (spare.length) floor.barrels.push({ ...rng.pick(spare), id: allocId(), kind: 'oil', intact: true });
          return heart;
        }
      }
      return null;
    }
    case 'dead_sanctuary': {
      // the room's own lamps have gone cold: wall torches and sconces both, with more hung if there are too few
      const inRoom = (t: Spot) => t.x >= r.x - 1 && t.x <= r.x + r.w && t.y >= r.y - 1 && t.y <= r.y + r.h;
      const own = (floor.sconces ?? []).filter((q) => q.roomId === r.id);
      if (own.some((q) => q.vigil || floor.questNpc?.kindleIds?.includes(q.id))) return null;
      const lamps: { x: number; y: number; fx: number; fy: number }[] = [];
      const near = (p: Spot) => [...lamps, ...own].some((l) => Math.max(Math.abs(l.fx - p.x), Math.abs(l.fy - p.y)) < 3);
      const sites = rng.shuffle(open.filter((q) => edge(q) && !byDoor(q) && !inscWalk.has(q.y * W + q.x))).flatMap((p) => {
        const d = DIRS_4.find(({ dx, dy }) => floor.tiles[(p.y + dy) * W + p.x + dx]?.type === TileType.Wall);
        return d ? [{ x: p.x + d.dx, y: p.y + d.dy, fx: p.x, fy: p.y }] : [];
      });
      // the far walls first: a lamp on a near wall has its back to the player
      sites.sort((p, q) => Number(q.x < q.fx || q.y < q.fy) - Number(p.x < p.fx || p.y < p.fy));
      for (const q of sites) if (own.length + lamps.length < 3 && !near({ x: q.fx, y: q.fy })) lamps.push(q);
      if (own.length + lamps.length < 2) return null;
      floor.torches = floor.torches.filter((t) => !inRoom(t));
      for (const q of own) q.lit = false;
      for (const l of lamps) (floor.sconces ??= []).push({ id: `sit_${l.x}_${l.y}`, ...l, lit: false, roomId: r.id });
      return heart;
    }
    case 'choked_cellar': {
      if (!bypassable(floor, r)) return null; // nobody is made to breathe it
      const far = open.filter((p) => !byDoor(p) && !inscWalk.has(p.y * W + p.x) && at(p).type === TileType.Floor).sort((a, b) => Math.hypot(a.x - mx, a.y - my) - Math.hypot(b.x - mx, b.y - my))[1];
      if (!far) return null;
      (floor.seeps ??= []).push({ x: far.x, y: far.y, roomId: r.id });
      return heart.x === far.x && heart.y === far.y ? (inward.find((p) => !inscWalk.has(p.y * W + p.x) && (p.x !== far.x || p.y !== far.y)) ?? inward[1]) : heart;
    }
  }
}

/** Is everything beyond this room still in reach without setting foot in it? */
export function bypassable(floor: DungeonFloor, r: RoomRect): boolean {
  const cells: Spot[] = [];
  for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (floor.tiles[y * floor.width + x]?.roomId === r.id) cells.push({ x, y });
  // a way round over lava is no way round
  const lava = floor.tiles.filter((t) => t.type === TileType.Lava);
  for (const t of lava) t.type = TileType.Wall;
  const was = cells.map((c) => floor.tiles[c.y * floor.width + c.x].type);
  const ok = tryBlock(floor, floor.entrance.x, floor.entrance.y, cells, TileType.Wall);
  cells.forEach((c, i) => (floor.tiles[c.y * floor.width + c.x].type = was[i]));
  for (const t of lava) t.type = TileType.Lava;
  return ok;
}

/** Set up at most one situation on a finished floor. The caller checks the floor and takes it back if it broke a rule. */
export function placeSituation(floor: DungeonFloor, floorSeed: number, allocId: () => string, recent?: readonly string[]): void {
  const rng = new SeededRNG(hashSeed(`${floorSeed}:situation`));
  if (!rng.chance(SITUATION_CHANCE)) return;
  const defs = freshFirst(rng.shuffle(SITUATIONS.filter((d) => floor.depth >= d.minDepth && d.regions.includes(floor.region))), recent, floorSeed);
  if (!defs.length) return;
  const used = claimedRooms(floor);
  // a scene with something to do in it stays; a purely decorative one can give up its room (as strangeRooms.ts does)
  for (const s of floor.stories ?? []) if (s.room) used.add(s.roomId);
  for (const o of [floor.landmark, floor.guttering, floor.wayside, floor.strange]) if (o) used.add(o.roomId);
  for (const s of [...(floor.vignettes ?? []), ...(floor.encounters ?? []), ...(floor.ambushes ?? []), ...(floor.rituals ?? [])]) used.add(s.roomId);
  for (const p of [floor.entrance, floor.exit]) used.add(floor.tiles[p.y * floor.width + p.x].roomId ?? -1);
  const rooms = rng.shuffle(floor.rooms.filter((r) => ORDINARY_ROOMS.has(r.kind) && !r.template && !r.landmark && r.feature !== 'ritual' && !used.has(r.id) && Math.min(r.w, r.h) >= 4 && r.w * r.h >= 24));
  if (!rooms.length) return;
  const W = floor.width;
  for (const def of defs) {
    for (const r of rooms) {
      const scenes = floor.stories;
      floor.stories = scenes?.filter((q) => q.roomId !== r.id);
      const taken = claimedTiles(floor);
      floor.stories = scenes;
      const open: Spot[] = [];
      let traps = 0;
      for (let y = r.y; y < r.y + r.h; y++) {
        for (let x = r.x; x < r.x + r.w; x++) {
          const c = floor.tiles[y * W + x];
          if (c.type === TileType.TrapHidden || c.type === TileType.TrapRevealed) traps++;
          if (c.roomId === r.id && SOFT.has(c.type) && !taken.has(y * W + x)) open.push({ x, y });
        }
      }
      if (open.length < 16 || traps > 1) continue;
      const prize = lay(def, floor, r, open, rng, allocId);
      if (!prize) continue;
      if (scenes) floor.stories = scenes.filter((q) => q.roomId !== r.id);
      r.story = undefined;
      floor.groundItems.push({ ...prize, item: createItemFromTemplate(rng.pick([...def.rewards]), allocId(), {}) });
      gather(def, floor, r, open, prize, rng);
      floor.situation = { id: def.id, roomId: r.id, lore: def.lore, clued: false, ...prize };
      return;
    }
  }
}

/** Bring some of the floor's own foes here: the ones the room suits first, then the nearest. */
function gather(def: SituationDef, floor: DungeonFloor, r: RoomRect, open: Spot[], prize: Spot, rng: SeededRNG): void {
  const inside = (e: Enemy) => e.x >= r.x && e.x < r.x + r.w && e.y >= r.y && e.y < r.y + r.h;
  const want = def.foes - floor.enemies.filter((e) => e.hp > 0 && inside(e)).length;
  if (want <= 0) return;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  // a nest's brood stays with its hoard, and the sleepers with theirs
  const nests = new Set(floor.rooms.filter((r) => r.feature === 'nest' || r.id === floor.sleepers?.roomId || r.id === floor.guardPost?.roomId).map((r) => r.id));
  const pool = floor.enemies.filter((e) => unattached(e) && !inside(e) && !nests.has(floor.tiles[e.y * floor.width + e.x].roomId)).sort((a, b) =>
    Number(def.prefers?.(b.kind) ?? false) - Number(def.prefers?.(a.kind) ?? false) || Number(Boolean(a.companyId)) - Number(Boolean(b.companyId)) || Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy) || a.id.localeCompare(b.id));
  const full = new Set(floor.enemies.map((e) => e.y * floor.width + e.x));
  const spots = rng.shuffle(open.filter((p) => (p.x !== prize.x || p.y !== prize.y) && !floor.barrels?.some((b) => b.x === p.x && b.y === p.y) && !floor.groundItems.some((g) => g.x === p.x && g.y === p.y)
    && [TileType.Floor, TileType.Water, TileType.Grass, TileType.HighGrass, TileType.Embers].includes(floor.tiles[p.y * floor.width + p.x].type)
    && Math.hypot(p.x - floor.entrance.x, p.y - floor.entrance.y) >= 6));
  for (const e of pool.slice(0, want)) {
    const p = spots.find((s) => !full.has(s.y * floor.width + s.x));
    if (!p) return;
    full.add(p.y * floor.width + p.x);
    e.x = p.x;
    e.y = p.y;
    e.companyId = undefined;
    if (def.id === 'overgrown_den') e.aiState = 'sleeping';
  }
}
