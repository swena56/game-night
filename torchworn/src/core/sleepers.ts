/**
 * The Sleepers: a reason to put the torch out.
 *
 * Light is the game's own idea, and the safest way to play was to keep it burning and never think about it. On most floors
 * there is now one unlit room where some of the floor's own foes lie asleep round some of the floor's own loot. A bright
 * flame in the doorway wakes them. Dark or creeping feet do not, as long as they never come right beside a sleeper, and
 * there is always a way in that keeps that distance.
 *
 *   - nothing new to learn: a sleeper two tiles off never wakes to a hero who is doused or sneaking (ai.ts), and a blow
 *     from the dark hits harder (light.ts). The room only asks the question
 *   - it uses the floor's own foes and finds, so a floor is no more crowded for it and hardly richer. What may be added
 *     is one small find where nothing lay loose, and a flask of oil from floor 11 on, where oil runs short: going dark pays for the light
 *   - nothing solid is put down, and nothing needed to go on ever lies here, so the room can always be left alone
 *   - placed from its own seeded stream, before the other late rooms (they are many, and plain rooms are few); dungeon.ts takes it back if the floor no longer passes its rules
 */
import { hashSeed, SeededRNG } from './rng';
import { createItemFromTemplate } from './content';
import { itemRarity, rarityRank } from './itemRarity';
import { illuminationAt } from './illumination';
import { isPassable } from './fov';
import { diagonalBlocked } from './pathfinding';
import { ORDINARY_ROOMS, unattached } from './situations';
import { claimedRooms, claimedTiles } from './worldPlaces';
import { DIRS_8, TileType, type DungeonFloor, type GroundItem, type ItemCategory, type RoomRect } from './types';

export interface Sleepers {
  roomId: number;
  lore: string;
  clued: boolean;
  x: number;
  y: number;
  quiet?: { prize: string; guards: string[]; claimed?: boolean; disturbed?: boolean; credit: Record<string, number> };
}

/** How often a floor with a fitting room gets one. */
export const SLEEPERS_CHANCE = 0.75;
export const SLEEPERS_FROM = 2;
/** From here on the hoard has a flask of its own. */
export const SLEEPERS_OIL_FROM = 11;
/** A sleeper this near may wake even to a careful hero (ai.ts). */
const NEAR = 1;
/** Rooms whose foes and finds nothing else is built on, so that some of them can be somewhere else. */
const GIVING: ReadonlySet<string> = new Set(['canal', 'basin', 'flooded', 'cellblock', 'rotunda', 'great_cavern', 'gallery', 'cavern', 'avenue', 'court', 'gulf', 'grand_hall', 'collapsed']);
/** Any brighter and the room itself would give a doused hero away (senses.ts). */
export const DARK_ENOUGH = 0.3;

const LORE = 'Breathing, slow and heavy, more than one of them, and something worth having in the middle. No lamp burns in there. Yours would wake them.';

const SOFT: ReadonlySet<TileType> = new Set([TileType.Floor, TileType.Grass, TileType.HighGrass, TileType.Embers, TileType.Water]);
const LOOT: ReadonlySet<ItemCategory> = new Set<ItemCategory>(['weapon', 'armor', 'head', 'hands', 'feet', 'ring', 'wand', 'potion', 'scroll']);

export interface Spot { x: number; y: number }
/** Somebody to be crept past: `near` is how far they take in a hero in the dark, `door` how far they hear one opened. */
export interface Watcher extends Spot { near?: number; door?: number }
export const gap = (a: Spot, b: Spot) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

/** Every tile a hero can creep to from the stairs without coming beside one of `sleepers`, or as near as each `Watcher` says. `shown` rules out more. */
export function quietReach(floor: DungeonFloor, sleepers: readonly Watcher[], shown?: (p: Spot) => boolean): Set<number> {
  const W = floor.width;
  const open = (i: number) => {
    const t = floor.tiles[i]?.type;
    return t !== undefined && t !== TileType.Lava && t !== TileType.TrapHidden && t !== TileType.TrapRevealed && isPassable(t, false);
  };
  // a step at somebody is a talk, one at a workbench or a chest opens it, and one at a keg is a kick
  const busy = [...(floor.explorer?.state === 'waiting' ? [floor.explorer] : []), ...(floor.questNpc ? [floor.questNpc] : []), ...(floor.campfires ?? []).filter((c) => c.npc), ...(floor.stations ?? []), ...floor.chests.filter((c) => !c.opened)];
  const inWay = new Set([...busy, ...(floor.barrels ?? []).filter((b) => b.intact)].map((p) => p.y * W + p.x));
  const seen = new Set([floor.entrance.y * W + floor.entrance.x]);
  for (const i of seen) {
    const x = i % W, y = (i / W) | 0;
    for (const { dx, dy } of DIRS_8) {
      const nx = x + dx, ny = y + dy, n = ny * W + nx;
      if (nx < 0 || ny < 0 || nx >= W || ny >= floor.height || seen.has(n) || inWay.has(n) || !open(n) || diagonalBlocked(floor, x, y, dx, dy)) continue;
      const p = { x: nx, y: ny };
      const door = floor.tiles[n].type === TileType.DoorClosed;
      if (sleepers.some((s) => gap(s, p) <= Math.max(s.near ?? NEAR, door ? s.door ?? 0 : 0)) || shown?.(p)) continue;
      seen.add(n);
    }
  }
  return seen;
}

/** The find can still be crept to. Whatever is placed after the sleepers must leave this true: a door locked elsewhere can shut the quiet way. */
export function quietWay(floor: DungeonFloor): boolean {
  const nap = floor.sleepers;
  if (!nap) return true;
  const beds = floor.enemies.filter((e) => e.hp > 0 && e.aiState === 'sleeping' && floor.tiles[e.y * floor.width + e.x]?.roomId === nap.roomId);
  return quietReach(floor, beds).has(nap.y * floor.width + nap.x);
}

/** Loot that is lying about and that nothing else on the floor counts on. */
function looseLoot(floor: DungeonFloor, plain: ReadonlySet<number>, taken: ReadonlySet<number>): GroundItem[] {
  return floor.groundItems.filter((g) => {
    const i = g.y * floor.width + g.x;
    const room = floor.tiles[i]?.roomId;
    return LOOT.has(g.item.category) && !g.cached && (room === undefined || room === null || plain.has(room)) && !taken.has(i);
  });
}

/** What a late room of foes and finds is made of: rooms nothing is built on (`rooms` the plain ones, `halls` those with a character of their own), foes and loot that can be somewhere else, and the free tiles of a room. */
export function roomsToWatch(floor: DungeonFloor) {
  const W = floor.width;
  const at = (p: Spot) => floor.tiles[p.y * W + p.x];

  const used = claimedRooms(floor);
  // a scene with something to do in it stays; a purely decorative one can give up its room (as situations.ts does)
  for (const s of floor.stories ?? []) if (s.room) used.add(s.roomId);
  for (const o of [floor.landmark, floor.guttering, floor.wayside, floor.strange, floor.situation]) if (o) used.add(o.roomId);
  for (const s of [...(floor.vignettes ?? []), ...(floor.encounters ?? []), ...(floor.ambushes ?? []), ...(floor.rituals ?? []), ...(floor.seeps ?? [])]) used.add(s.roomId);
  for (const p of [floor.entrance, floor.exit]) used.add(at(p).roomId ?? -1);
  // a lamp somebody is meant to light, or to keep, stays as it is
  for (const q of floor.sconces ?? []) if (q.vigil || floor.questNpc?.kindleIds?.includes(q.id)) used.add(q.roomId ?? -1);

  const plainRooms = floor.rooms.filter((r) => ORDINARY_ROOMS.has(r.kind) && !r.template && !r.landmark && !r.feature && !used.has(r.id));
  const giving = new Set(floor.rooms.filter((r) => !r.template && !r.landmark && !used.has(r.id) && ORDINARY_ROOMS.has(r.kind) && (!r.feature || GIVING.has(r.feature))).map((r) => r.id));
  // a find lying loose claims its own tile, and so does the foe on it: neither is a reason to leave them where they are
  const others = claimedTiles({ ...floor, groundItems: [], enemies: [] });
  const loot = looseLoot(floor, giving, others).sort((a, b) => rarityRank(itemRarity(b.item)) - rarityRank(itemRarity(a.item)) || a.item.id.localeCompare(b.item.id));
  // a brood stays with its nest, and whoever is in a claimed room is there for a reason
  const homes = new Set([...used, ...floor.rooms.filter((r) => r.feature === 'nest').map((r) => r.id)]);
  const cast = floor.enemies.filter((e) => e.hp > 0 && unattached(e) && !homes.has(at(e).roomId ?? -1));
  /** Free tiles of a room to stand foes and finds on. Null when there are traps in it. */
  const openIn = (r: RoomRect): Spot[] | null => {
    const stories = floor.stories?.filter((s) => s.roomId !== r.id);
    const taken = claimedTiles({ ...floor, stories });
    const free = claimedTiles({ ...floor, groundItems: [], enemies: [], stories });
    const open: Spot[] = [];
    for (let y = r.y; y < r.y + r.h; y++) {
      for (let x = r.x; x < r.x + r.w; x++) {
        const c = at({ x, y });
        if (c.type === TileType.TrapHidden || c.type === TileType.TrapRevealed) return null;
        const mine = floor.enemies.some((e) => e.x === x && e.y === y) || loot.some((g) => g.x === x && g.y === y);
        if (c.roomId === r.id && SOFT.has(c.type) && !c.visible && (!taken.has(y * W + x) || (mine && !free.has(y * W + x)))) open.push({ x, y });
      }
    }
    return open;
  };
  return { rooms: plainRooms, halls: floor.rooms.filter((r) => giving.has(r.id) && r.feature), cast, loot, openIn };
}

/** Put a room's lamps out: what counts is how dark it is afterwards. Returns how to light them again. */
export function darken(floor: DungeonFloor, r: RoomRect): () => void {
  const inRoom = (t: Spot) => t.x >= r.x - 1 && t.x <= r.x + r.w && t.y >= r.y - 1 && t.y <= r.y + r.h;
  const torches = floor.torches;
  const lamps = (floor.sconces ?? []).filter((q) => q.lit && inRoom(q));
  floor.torches = torches.filter((t) => !inRoom(t));
  for (const q of lamps) q.lit = false;
  return () => { floor.torches = torches; for (const q of lamps) q.lit = true; };
}

export function placeSleepers(floor: DungeonFloor, floorSeed: number, allocId: () => string): void {
  if (floor.depth < SLEEPERS_FROM) return;
  const rng = new SeededRNG(hashSeed(`${floorSeed}:sleepers`));
  if (!rng.chance(SLEEPERS_CHANCE)) return;
  const { rooms, cast, loot, openIn } = roomsToWatch(floor);
  if (cast.length < 2) return;

  const tryRooms = (minSide: number, minArea: number, minOpen: number): boolean => {
    for (const r of rng.shuffle(rooms.filter((q) => Math.min(q.w, q.h) >= minSide && q.w * q.h >= minArea))) {
      const inside = (p: Spot) => p.x >= r.x - 1 && p.x <= r.x + r.w && p.y >= r.y - 1 && p.y <= r.y + r.h;
      // whoever is in there already and is not one of ours would spoil it
      if (floor.enemies.some((e) => e.hp > 0 && inside(e) && !cast.includes(e))) continue;
      const open = openIn(r);
      if (!open || open.length < minOpen) continue;
      if (setOut(floor, r, open, loot, cast, rng, allocId)) return true;
    }
    return false;
  };
  if (!tryRooms(5, 25, 18)) tryRooms(4, 20, 16);
}

function setOut(floor: DungeonFloor, r: RoomRect, open: Spot[], loot: GroundItem[], cast: DungeonFloor['enemies'], rng: SeededRNG, allocId: () => string): boolean {
  const W = floor.width;
  const mid = { x: r.x + (r.w - 1) / 2, y: r.y + (r.h - 1) / 2 };
  const far = (p: Spot) => Math.hypot(p.x - mid.x, p.y - mid.y);
  const inRoom = (t: Spot) => t.x >= r.x - 1 && t.x <= r.x + r.w && t.y >= r.y - 1 && t.y <= r.y + r.h;

  const relight = darken(floor, r);

  const prizes = open.filter((p) => far(p) <= 2 && illuminationAt(floor, p.x, p.y).brightness < DARK_ENOUGH).sort((a, b) => far(a) - far(b) || a.y - b.y || a.x - b.x);
  for (const prize of prizes.slice(0, 4)) {
    // the ring round it, preferring distance 2 (with 3 as fallback), so that standing on the find is safe
    const ring = rng.shuffle(open.filter((p) => gap(p, prize) >= 2 && gap(p, prize) <= 3 && gap(p, floor.entrance) >= 6)).sort((a, b) => gap(a, prize) - gap(b, prize));
    for (const count of [3, 2]) {
      if (cast.length < count) continue;
      const beds: Spot[] = [];
      for (const p of ring) if (beds.length < count && beds.every((b) => gap(b, p) >= 2)) beds.push(p);
      if (beds.length < count) continue;
      const quiet = quietReach(floor, beds);
      const second = open.find((p) => gap(p, prize) === 1 && quiet.has(p.y * W + p.x));
      if (!second || !quiet.has(prize.y * W + prize.x)) continue;
      const sleepers = [...cast].sort((a, b) => Number(!inRoom(a)) - Number(!inRoom(b)) || Number(Boolean(a.companyId)) - Number(Boolean(b.companyId)) || gap(a, prize) - gap(b, prize) || a.id.localeCompare(b.id)).slice(0, count);
      // anybody else of the floor's who was strolling about in here changes places with one who sleeps here
      const strays = cast.filter((e) => !sleepers.includes(e) && inRoom(e));
      if (strays.length) continue;
      sleepers.forEach((e, i) => { e.x = beds[i].x; e.y = beds[i].y; e.aiState = 'sleeping'; e.alerted = false; e.companyId = undefined; });
      const finds = loot.slice(0, 2);
      finds.forEach((g, i) => { g.x = (i ? second : prize).x; g.y = (i ? second : prize).y; });
      // nothing lying loose to bring here: something small of its own
      const first = finds[0]?.item ?? createItemFromTemplate(rng.pick(['wick_cordial', 'potion_shielding', 'smoke_bomb']), allocId(), {});
      if (!finds.length) floor.groundItems.push({ ...prize, item: first });
      if (floor.depth >= SLEEPERS_OIL_FROM) {
        const spot = finds.length > 1 ? open.find((p) => gap(p, prize) === 1 && gap(p, second) >= 1 && quiet.has(p.y * W + p.x)) : second;
        floor.groundItems.push({ ...(spot ?? second), item: createItemFromTemplate('oil_flask', allocId(), {}) });
      }
      if (floor.stories) floor.stories = floor.stories.filter((s) => s.roomId !== r.id);
      r.story = undefined;
      floor.sleepers = {
        roomId: r.id, lore: LORE, clued: false, x: prize.x, y: prize.y,
        quiet: { prize: first.id, guards: sleepers.map((enemy) => enemy.id), credit: {} },
      };
      return true;
    }
  }
  relight();
  return false;
}
