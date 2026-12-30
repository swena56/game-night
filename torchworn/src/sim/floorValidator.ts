/**
 * Production-readiness §5: validate the floor the game actually receives.
 *
 * `validateFloor` (dungeon.ts) runs inside generateFloor before perilous stairs, landmarks and story scenes are
 * stamped, and it stops at the first problem. This validator runs on generateFloor's *returned* floor and reports
 * every problem it sees, so a sweep over thousands of seeds can say which rule fails, where, and how often.
 *
 * Pure and deterministic: no engine, no renderer. Used by scripts/validateFloors.ts and tests/floor_validator.test.ts.
 */
import { isWearable } from '../core/equipment';
import { postWay } from '../core/guardPost';
import { quietWay } from '../core/sleepers';
import { GENERATION } from '../core/versions';
import { darkWalk, MAX_DARK_WALK } from '../core/lightPockets';
import { generateFloor, isBossDepth, lastFloorGen, validateFloor } from '../core/dungeon';
import { isPassable } from '../core/fov';
import { getRegionForDepth } from '../core/content';
import { hashSeed } from '../core/rng';
import { gazeOf } from '../core/regionMechanics';
import { TileType, type DungeonFloor, type Item, type RegionId } from '../core/types';

/** Bump when generation changes in a way that makes old failing-seed records meaningless. */
export const GENERATOR_VERSION = `g${GENERATION}`;

export interface FloorIssue {
  /** `warn:` prefixed rules are reported but do not fail a floor. */
  rule: string;
  detail: string;
}

export interface FloorCase {
  seed: string;
  depth: number;
  maxDepth: number;
  perilous: boolean;
  partySize: number;
}

export interface FloorReport extends FloorCase {
  region: RegionId;
  generator: string;
  /** Generation attempts used (1 = the first layout passed); `fallback` = every attempt failed. */
  attempts: number;
  fallback: boolean;
  issues: FloorIssue[];
  warnings: FloorIssue[];
  /** What the floor offers before a foe drops anything. */
  supplies: Supplies;
  ms: number;
}

export interface Supplies { food: number; oil: number; healing: number; gear: number; gold: number; chests: number; foes: number; merchant: number; flames: number; secrets: number }

export function suppliesOf(floor: DungeonFloor): Supplies {
  const items = [...floor.groundItems.map((g) => g.item), ...floor.chests.filter((c) => !c.isMimic).flatMap((c) => c.items)];
  const count = (f: (i: Item) => boolean) => items.filter(f).reduce((a, i) => a + (i.quantity ?? 1), 0);
  return {
    food: count((i) => i.category === 'food' && !i.templateId.startsWith('oil_flask')), oil: count((i) => i.templateId.startsWith('oil_flask')),
    healing: count((i) => i.templateId === 'potion_healing'), gear: count((i) => isWearable(i)), gold: count((i) => i.category === 'gold'),
    chests: floor.chests.length, foes: floor.enemies.length, merchant: floor.shopItems.length ? 1 : 0, flames: floor.torches.length + (floor.sconces?.length ?? 0),
    secrets: floor.tiles.filter((t) => t.type === TileType.DoorSecret).length + (floor.chamber ? 1 : 0),
  };
}

const DIRS4 = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

/** Tiles a hero can stand on or walk through once doors are open (secret doors count as found). */
function walkable(t: TileType, openDoors: boolean): boolean {
  if (t === TileType.Chasm) return false;
  if (openDoors && (t === TileType.DoorLocked || t === TileType.DoorSecret || t === TileType.BossExitLocked)) return true;
  return isPassable(t, false);
}

function reach(floor: DungeonFloor, sx: number, sy: number, openDoors: boolean, avoid?: (t: TileType) => boolean): Uint8Array {
  const { width: w, height: h, tiles } = floor;
  const seen = new Uint8Array(w * h);
  if (sx < 0 || sy < 0 || sx >= w || sy >= h) return seen;
  const q = [sy * w + sx];
  seen[q[0]] = 1;
  for (let head = 0; head < q.length; head++) {
    const i = q[head], x = i % w, y = (i / w) | 0;
    for (const [dx, dy] of DIRS4) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const n = ny * w + nx;
      if (seen[n]) continue;
      const t = tiles[n].type;
      // the goal tile itself may be any walkable type; avoided tiles are only avoided in transit
      if (!walkable(t, openDoors) || (avoid && avoid(t))) continue;
      seen[n] = 1;
      q.push(n);
    }
  }
  return seen;
}

/**
 * Play the locks: walk what is open, pick up the iron keys on the way, spend one per door, and go on until nothing more
 * opens. A puzzle's gate opens once its lever can be walked up to (a puzzle without one counts as solvable). Returns the
 * ground covered and the doors that stay shut. Secret doors count as found.
 */
export function openInOrder(floor: DungeonFloor): { seen: Uint8Array; shut: { x: number; y: number }[]; keysLeft: number } {
  const { width: w, tiles } = floor;
  const doors = tiles.flatMap((t, i) => (t.type === TileType.DoorLocked ? [i] : []));
  const opened = new Set<number>();
  const freed = new Set<number>(); // puzzle gates, which cost no key
  const sweep = () => {
    for (const i of [...opened, ...freed]) tiles[i].type = TileType.DoorOpen;
    const secret = tiles.flatMap((t, i) => (t.type === TileType.DoorSecret ? [i] : []));
    for (const i of secret) tiles[i].type = TileType.DoorOpen;
    const seen = reach(floor, floor.entrance.x, floor.entrance.y, false);
    for (const i of secret) tiles[i].type = TileType.DoorSecret;
    for (const i of opened) tiles[i].type = TileType.DoorLocked;
    for (const i of freed) tiles[i].type = TileType.VaultGate;
    return seen;
  };
  const beside = (seen: Uint8Array, i: number) => DIRS4.map(([dx, dy]) => i + dy * w + dx).filter((n) => seen[n]);
  for (;;) {
    const seen = sweep();
    const near = (x: number, y: number) => [-1, 0, 1].some((dy) => [-1, 0, 1].some((dx) => seen[(y + dy) * w + x + dx]));
    const gate = (floor.puzzles ?? []).find((p) => p.gateX !== undefined && p.gateY !== undefined && tiles[p.gateY * w + p.gateX]?.type === TileType.VaultGate
      && !opened.has(p.gateY * w + p.gateX) && !freed.has(p.gateY * w + p.gateX) && (p.leverX === undefined || p.leverY === undefined || near(p.leverX, p.leverY)));
    if (gate) { freed.add(gate.gateY! * w + gate.gateX!); continue; }
    const keys = floor.groundItems.filter((g) => g.item.templateId === 'iron_key' && (g.item.keyDepth ?? floor.depth) === floor.depth && seen[g.y * w + g.x])
      .reduce((a, g) => a + (g.item.quantity ?? 1), 0) - opened.size;
    // a second door into a room already open needs no key of its own
    const useful = doors.filter((i) => !opened.has(i) && beside(seen, i).length > 0 && DIRS4.some(([dx, dy]) => { const n = i + dy * w + dx; return tiles[n] && isPassable(tiles[n].type, false) && !seen[n]; }));
    if (!useful.length || keys <= 0) return { seen, shut: (useful.length ? useful : doors.filter((i) => !opened.has(i) && !beside(seen, i).length)).map((i) => ({ x: i % w, y: (i / w) | 0 })), keysLeft: keys };
    opened.add(useful[0]);
  }
}

const OPTIONAL_ROOMS = new Set(['barricade_vault', 'chasm_vault', 'cursed_vault', 'timed_arena', 'elite_sanctum', 'puzzle_vault', 'treasure']);

/** Every rule, all reported. `floor` must be generateFloor's returned value. */
export function inspectFloor(floor: DungeonFloor, maxDepth = 25, partySize = 1): FloorIssue[] {
  const issues: FloorIssue[] = [];
  const add = (rule: string, detail: string) => issues.push({ rule, detail });
  const { width: w, height: h, tiles } = floor;
  const at = (x: number, y: number) => (x >= 0 && y >= 0 && x < w && y < h ? tiles[y * w + x] : undefined);
  const idx = (x: number, y: number) => y * w + x;

  if (tiles.length !== w * h) add('shape', `tiles ${tiles.length} != ${w}x${h}`);
  // the generator's own rules, re-run after every later stamp (landmarks, stories, perilous stairs)
  const core = validateFloor(floor, maxDepth);
  if (!core.valid) add('core', core.reason ?? 'validateFloor failed');

  const boss = isBossDepth(floor.depth, maxDepth);
  const ent = at(floor.entrance.x, floor.entrance.y), ex = at(floor.exit.x, floor.exit.y);
  if (!ent || !isPassable(ent.type, false)) add('entrance', `entrance ${floor.entrance.x},${floor.entrance.y} is ${ent ? TileType[ent.type] : 'off-map'}`);
  if (!ex) add('exit', 'exit off-map');
  else if (!boss && ex.type !== TileType.StairsDown && floor.depth < maxDepth) add('exit', `exit tile is ${TileType[ex.type]}`);

  const open = reach(floor, floor.entrance.x, floor.entrance.y, true);
  const closed = reach(floor, floor.entrance.x, floor.entrance.y, false);
  // hazards: a regular descent should not force a walk over a known trap or lava when a key-free route exists at all
  if (!boss && ex && closed[idx(floor.exit.x, floor.exit.y)]) {
    const noLava = reach(floor, floor.entrance.x, floor.entrance.y, false, (t) => t === TileType.Lava);
    if (!noLava[idx(floor.exit.x, floor.exit.y)]) add('hazard_route', 'every key-free route to the exit crosses lava');
    else {
      const noTrap = reach(floor, floor.entrance.x, floor.entrance.y, false, (t) => t === TileType.Lava || t === TileType.TrapRevealed || t === TileType.TrapHidden);
      // a warning, not a failure: a trap is survivable damage the hero can search for, not a dead end
      if (!noTrap[idx(floor.exit.x, floor.exit.y)]) add('warn:trap_route', 'every key-free route to the exit crosses a trap');
    }
  }
  if (floor.perilousStairs) {
    const p = floor.perilousStairs;
    if (at(p.x, p.y)?.type !== TileType.StairsDown) add('perilous', `perilous stairs tile is ${TileType[at(p.x, p.y)?.type ?? 0]}`);
    if (!open[idx(p.x, p.y)]) add('perilous', `perilous stairs ${p.x},${p.y} unreachable`);
  }

  // actors: on walkable tiles, never stacked, never on the stairs heroes arrive on
  const occupied = new Map<number, string>();
  for (const e of floor.enemies) {
    const c = at(e.x, e.y);
    if (!c) {
      add('enemy_tile', `${e.kind} off-map at ${e.x},${e.y}`);
      continue;
    }
    // swimmers and lava-dwellers may stand on their element; nothing stands in a wall
    if (!isPassable(c.type, false) && c.type !== TileType.Chasm) add('enemy_tile', `${e.kind} inside ${TileType[c.type]} at ${e.x},${e.y}`);
    const k = idx(e.x, e.y);
    if (occupied.has(k)) add('enemy_stack', `${e.kind} shares ${e.x},${e.y} with ${occupied.get(k)}`);
    occupied.set(k, e.kind);
    if (e.x === floor.entrance.x && e.y === floor.entrance.y) add('enemy_spawn', `${e.kind} on the entrance`);
    const room = floor.rooms[c.roomId];
    if (!open[k] && (!room || !OPTIONAL_ROOMS.has(room.kind)) && !e.isBoss) add('enemy_reach', `${e.kind} at ${e.x},${e.y} unreachable`);
  }
  for (const g of floor.groundItems) {
    const c = at(g.x, g.y);
    if (!c || !isPassable(c.type, false)) add('item_tile', `${g.item.templateId} on ${c ? TileType[c.type] : 'off-map'} at ${g.x},${g.y}`);
  }
  for (const ch of floor.chests) {
    const c = at(ch.x, ch.y);
    if (!c || c.type === TileType.Wall || c.type === TileType.Void) add('chest_tile', `chest in ${c ? TileType[c.type] : 'off-map'} at ${ch.x},${ch.y}`);
  }
  if (floor.questNpc) {
    const q = floor.questNpc as unknown as { x: number; y: number };
    if (typeof q.x === 'number' && !open[idx(q.x, q.y)]) add('npc_reach', `quest NPC at ${q.x},${q.y} unreachable`);
  }
  if (floor.shopItems.length) {
    const unreachable = floor.shopItems.filter((s) => !open[idx(s.x, s.y)]);
    if (unreachable.length) add('shop_reach', `${unreachable.length} shop items unreachable`);
  }
  // the waiting explorer is an obstacle until helped: nothing on the main route may lie only past them
  if (floor.explorer && floor.explorer.state === 'waiting') {
    const exI = idx(floor.explorer.x, floor.explorer.y);
    const saved = tiles[exI].type;
    tiles[exI].type = TileType.Wall;
    const around = reach(floor, floor.entrance.x, floor.entrance.y, false);
    tiles[exI].type = saved;
    if (ex && !around[idx(floor.exit.x, floor.exit.y)]) add('npc_choke', `explorer at ${floor.explorer.x},${floor.explorer.y} stands in the only way to the exit`);
  }
  // world stamps must not strand their own centre or block the route (core covers the route)
  // reactive dungeon: the prize of a situation can be walked to, and a gas seep sits in open floor
  const sit = floor.situation;
  if (sit && (!open[idx(sit.x, sit.y)] || at(sit.x, sit.y)?.roomId !== sit.roomId)) add('situation_reach', `${sit.id} at ${sit.x},${sit.y} cannot be reached`);
  // the sleepers: their find can be walked to without waking them
  const nap = floor.sleepers;
  if (nap && !quietWay(floor)) add('sleepers_reach', `the find at ${nap.x},${nap.y} cannot be reached quietly`);
  const post = floor.guardPost;
  if (post && nap) add('guard_post', 'a floor asks for the dark twice');
  if (post && !postWay(floor)) add('guard_post_reach', `the find at ${post.x},${post.y} cannot be reached past the guards`);
  for (const q of floor.seeps ?? []) if (at(q.x, q.y)?.type !== TileType.Floor) add('seep_ground', `the gas seep at ${q.x},${q.y} is not in open floor`);

  // the region's own mechanic: made of the tiles it says it is, workable, and never the price of getting through
  const works = floor.works;
  if (works) {
    for (const [a, b] of works.flow ?? []) {
      const to = tiles[b];
      if (tiles[a]?.type !== TileType.Water) add('works_current', `the current at ${a % w},${(a / w) | 0} runs over ${TileType[tiles[a]?.type ?? 0]}`);
      else if (!to || !isPassable(to.type, false) || to.type === TileType.Lava || to.type === TileType.TrapHidden || to.type === TileType.TrapRevealed || Math.max(Math.abs((a % w) - (b % w)), Math.abs(((a / w) | 0) - ((b / w) | 0))) !== 1) add('works_current', `the current carries from ${a % w},${(a / w) | 0} onto ${TileType[to?.type ?? 0]}`);
    }
    for (const g of works.gates ?? []) {
      if (at(g.x, g.y)?.type !== TileType.Floor || !open[idx(g.x, g.y)]) add('works_gate', `the gateway at ${g.x},${g.y} is ${TileType[at(g.x, g.y)?.type ?? 0]}, or out of reach`);
      if (at(g.wx, g.wy)?.type !== TileType.IronBars || ![-1, 0, 1].some((dy) => [-1, 0, 1].some((dx) => open[idx(g.wx + dx, g.wy + dy)]))) add('works_gate', `the winch at ${g.wx},${g.wy} can't be worked`);
    }
    for (const o of works.watchers ?? []) {
      const line = gazeOf(floor, o);
      if (!line.length) add('works_watcher', `the watcher at ${o.x},${o.y} sees nothing`);
      if (line.includes(idx(floor.entrance.x, floor.entrance.y)) || line.includes(idx(floor.exit.x, floor.exit.y))) add('works_watcher', `the watcher at ${o.x},${o.y} stares at the stairs`);
    }
    if (works.vents?.length) {
      const cracks = new Map(works.vents.map((v) => [idx(v.x, v.y), tiles[idx(v.x, v.y)].type]));
      for (const [i, t] of cracks) if (t !== TileType.Floor) add('works_vent', `the crack at ${i % w},${(i / w) | 0} is in ${TileType[t]}`);
      for (const i of cracks.keys()) tiles[i].type = TileType.Wall;
      const cold = reach(floor, floor.entrance.x, floor.entrance.y, true);
      for (const [i, t] of cracks) tiles[i].type = t;
      const cut = tiles.findIndex((_, i) => open[i] && !cold[i] && !cracks.has(i));
      if (cut >= 0) add('works_vent', `${cut % w},${(cut / w) | 0} can only be reached over a breathing crack`);
    }
  }

  for (const s of floor.stories ?? []) {
    let near = false;
    for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1 && !near; dx++) if (open[idx(s.x + dx, s.y + dy)] ?? 0) near = true;
    if (!near) add('story_reach', `story ${s.id} at ${s.x},${s.y} cannot be approached`);
  }

  // discoveries: everything a hero has to stand beside can be stood beside, and nothing shares a tile
  const beside = (x: number, y: number) => [-1, 0, 1].some((dy) => [-1, 0, 1].some((dx) => (dx || dy) && (open[idx(x + dx, y + dy)] ?? 0)));
  for (const s of floor.signs ?? []) if (!open[idx(s.x, s.y)]) add('sign_reach', `sign ${s.id} at ${s.x},${s.y} cannot be stood on`);
  for (const e of floor.echoes ?? []) if (!open[idx(e.x, e.y)]) add('echo_reach', `echo ${e.id} at ${e.x},${e.y} is not on open ground`);
  if (floor.strange && !beside(floor.strange.x, floor.strange.y)) add('strange_reach', `${floor.strange.id} at ${floor.strange.x},${floor.strange.y} cannot be approached`);
  if (floor.veiled) {
    const v = floor.veiled;
    if (!open[idx(v.fx, v.fy)]) add('veiled_reach', `veiled ${v.kind} at ${v.x},${v.y} cannot be stood before`);
    if (at(v.x, v.y)?.type !== TileType.Wall) add('veiled_wall', `veiled ${v.kind} at ${v.x},${v.y} is not in a wall`);
    if (v.cells?.some((c) => at(c.x, c.y)?.type !== TileType.Wall)) add('veiled_rock', `the room behind ${v.x},${v.y} is not solid rock`);
  }

  if (floor.meeting && !floor.meeting.done && !beside(floor.meeting.x, floor.meeting.y)) add('meeting_reach', `${floor.meeting.id} at ${floor.meeting.x},${floor.meeting.y} cannot be approached`);
  for (const w of floor.ways ?? []) {
    if (!open[idx(w.fx, w.fy)]) add('way_reach', `sealed way ${w.id} at ${w.x},${w.y} cannot be stood before`);
    if (!w.open && at(w.x, w.y)?.type !== TileType.Wall) add('way_wall', `sealed way ${w.id} at ${w.x},${w.y} is not in a wall`);
    if (w.cells?.some((c) => at(c.x, c.y)?.type !== TileType.Wall)) add('way_rock', `what lies behind ${w.x},${w.y} is not solid rock`);
  }

  // a wall lamp is lit and put out from the tile before it: cover standing there makes it, and a quest for it, impossible
  for (const l of floor.sconces ?? []) {
    const front = at(l.fx, l.fy)?.type;
    if (front === undefined || !isPassable(front, false)) add('lamp_front', `the tile before the lamp at ${l.x},${l.y} is filled (${front === undefined ? 'off the map' : TileType[front]})`);
  }

  // locks, in the order a hero meets them: a key for every room behind one, and none of those keys behind its own door
  const locks = openInOrder(floor);
  if (locks.shut.length) add('key_order', `locked door at ${locks.shut.map((d) => `${d.x},${d.y}`).join(' and ')} can never be opened with the keys on this floor`);
  for (const t of floor.treasuries ?? []) {
    if (t.opened) continue;
    const loose = floor.groundItems.some((g) => g.item.id === t.keyId && locks.seen[idx(g.x, g.y)]);
    const keeper = floor.enemies.find((e) => e.carriedItems?.some((i) => i.id === t.keyId));
    if (!loose && !(keeper && locks.seen[idx(keeper.x, keeper.y)])) add('treasury_key', `the crystal key for the gate at ${t.gateX},${t.gateY} is out of reach`);
  }
  // ground nothing can reach with every door, gate and puzzle open: a room, or a piece of one, that was walled away
  {
    const wasGate = tiles.flatMap((t, i) => (t.type === TileType.VaultGate || t.type === TileType.SealedDoor || t.type === TileType.Barricade || t.type === TileType.Chasm || t.type === TileType.PushBlock ? [[i, t.type] as const] : []));
    for (const [i] of wasGate) tiles[i].type = TileType.Floor;
    const all = reach(floor, floor.entrance.x, floor.entrance.y, true);
    for (const [i, t] of wasGate) tiles[i].type = t;
    const lost = tiles.flatMap((t, i) => (!all[i] && isPassable(t.type, false) ? [i] : []));
    if (lost.length >= 6) add('cut_off', `${lost.length} tiles of open ground nobody can reach, the first at ${lost[0] % w},${(lost[0] / w) | 0}`);
  }
  // the hidden chamber's clue can be walked up to, and its door really leads in
  if (floor.chamber) {
    const c = floor.chamber;
    if (!open[idx(c.clue.x, c.clue.y)]) add('chamber_clue', `the clue at ${c.clue.x},${c.clue.y} cannot be reached`);
    let inside = false;
    for (let y = c.y; y < c.y + c.h; y++) for (let x = c.x; x < c.x + c.w; x++) if (open[idx(x, y)]) inside = true;
    if (!inside) add('chamber_door', `the hidden ${c.kind} at ${c.x},${c.y} has no way in`);
  }
  for (const [what, list] of [['campfire', floor.campfires], ['station', floor.stations], ['branch', floor.branchStairs ? [floor.branchStairs] : []]] as const) {
    for (const o of list ?? []) if (!open[idx(o.x, o.y)] && !beside(o.x, o.y)) add(`${what}_reach`, `${what} at ${o.x},${o.y} cannot be reached`);
  }
  // one id, one thing: a command names its target by id
  const ids = [...floor.enemies.map((e) => e.id), ...floor.groundItems.map((g) => g.item.id), ...floor.chests.flatMap((c) => [c.id, ...c.items.map((i) => i.id)])];
  if (new Set(ids).size !== ids.length) add('duplicate_id', `${ids.length - new Set(ids).size} ids used twice`);

  // boss arenas: enough open floor around the boss to fight a party
  if (boss) {
    const b = floor.enemies.find((e) => e.isBoss);
    if (b) {
      let room = 0;
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const c = at(b.x + dx, b.y + dy);
        if (c && isPassable(c.type, false) && c.type !== TileType.Lava && open[idx(b.x + dx, b.y + dy)]) room++;
      }
      if (room < 24) add('boss_arena', `only ${room} open tiles within 3 of the boss`);
    }
  }

  // light to get back to, so the dark can't strand anyone
  if (!boss) {
    const { steps } = darkWalk(floor);
    if (steps > MAX_DARK_WALK) add('dark_walk', steps === Infinity ? 'part of the floor has no flame to walk to' : `${steps} steps to the nearest flame at worst`);
  }

  // party spawn: 4 safe tiles (not lava/traps/enemies) within a short walk of the entrance
  {
    const want = Math.max(partySize, 4);
    let safe = 0;
    const q = [idx(floor.entrance.x, floor.entrance.y)];
    const dist = new Map<number, number>([[q[0], 0]]);
    for (let head = 0; head < q.length && safe < want; head++) {
      const i = q[head], x = i % w, y = (i / w) | 0;
      const c = tiles[i];
      if (isPassable(c.type, false) && c.type !== TileType.Lava && c.type !== TileType.TrapHidden && c.type !== TileType.TrapRevealed && !occupied.has(i)) safe++;
      const d = dist.get(i)!;
      if (d >= 4) continue;
      for (const [dx, dy] of DIRS4) {
        const nx = x + dx, ny = y + dy, n = ny * w + nx;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h || dist.has(n) || !walkable(tiles[n].type, false)) continue;
        dist.set(n, d + 1);
        q.push(n);
      }
    }
    if (safe < want) add('party_spawn', `only ${safe}/${want} safe tiles within 4 steps of the entrance`);
  }
  return issues;
}

/** Generate one floor exactly as the engines do and inspect it. */
export function checkFloorCase(c: FloorCase): FloorReport {
  const t0 = performance.now();
  let seq = 1;
  const floor = generateFloor(c.depth, hashSeed(`${c.seed}|${c.depth}`), 'normal', () => `v_${seq++}`, c.maxDepth, c.perilous, c.partySize, [], { cast: c.seed });
  const gen = { ...lastFloorGen };
  const all = inspectFloor(floor, c.maxDepth, c.partySize);
  const issues = all.filter((i) => !i.rule.startsWith('warn:'));
  const warnings = all.filter((i) => i.rule.startsWith('warn:'));
  return { ...c, region: getRegionForDepth(c.depth), generator: GENERATOR_VERSION, attempts: gen.attempts, fallback: gen.fallback, issues, warnings, supplies: suppliesOf(floor), ms: +(performance.now() - t0).toFixed(1) };
}

/** The sweep's case list: every depth of both run lengths, solo and party, ordinary and perilous. */
export function floorCases(seeds: number, prefix = 'VF'): FloorCase[] {
  const out: FloorCase[] = [];
  for (let s = 0; s < seeds; s++) {
    const seed = `${prefix}-${s}`;
    for (let d = 1; d <= 25; d++) out.push({ seed, depth: d, maxDepth: 25, perilous: s % 4 === 3 && !isBossDepth(d), partySize: 1 + (s % 4) });
    // the abyss: one turn of the five regions, and the first guardian of the next
    if (s % 3 === 0) for (let d = 26; d <= 55; d++) out.push({ seed, depth: d, maxDepth: 999, perilous: false, partySize: 1 + (s % 4) });
    if (s % 5 === 0) for (let d = 1; d <= 10; d++) out.push({ seed, depth: d, maxDepth: 10, perilous: false, partySize: 1 });
  }
  return out;
}
