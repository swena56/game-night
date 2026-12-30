/**
 * Tactical enemy companies and nearby room-prop placement (Roadmap §20: TW-802 & TW-805).
 *
 * Ordinary foes used to spawn one at a time on random tiles, making half of all fights 1v1 duels where
 * temperaments (screening defenders, trailing menders, pack coordination) never got to act.
 * Now most foes on a floor spawn in companies of 2–4 inside rooms (pairs max on floors 1–2), built
 * dynamically from `TEMPERS`, `ENEMY_FACTIONS`, and the floor's cast-filtered spawn table.
 *
 * Companies also prefer rooms that already contain usable terrain/props, or relocate at most one existing
 * unattached barrel within 3 tiles without adding extra props or blocking any path.
 */
import { createEnemyFromTemplate, applyEliteAffix, ALL_ELITE_AFFIXES } from './content';
import { areRivalFactions } from './ecology';
import { temperOf } from './foeMind';
import { isTooHeavy, kickOutcome, NASTY } from './combatTactics';
import { chebyshev, hasLineOfSight, isPassable } from './fov';
import { hashSeed, SeededRNG } from './rng';
import { HEAVIES } from './lateFoes';
import { DIRS_4, DIRS_8, TileType, type DungeonFloor, type Enemy, type EnemyKind, type RoomRect, type SconceData, type TileCell } from './types';
import { LIGHT_SHY, tryBlock } from './variety';

export type CompanyArchetype = 'shield_and_bow' | 'pack' | 'mended' | 'trap' | 'mixed_blood' | 'odd_pair';

export interface CompanySpawnContext {
  tiles: TileCell[];
  width: number;
  height: number;
  rooms: RoomRect[];
  entrance: { x: number; y: number };
  exit: { x: number; y: number };
  enemies: Enemy[];
  groundItems: DungeonFloor['groundItems'];
  chests: DungeonFloor['chests'];
  shrines: DungeonFloor['shrines'];
  barrels: NonNullable<DungeonFloor['barrels']>;
  sconces: SconceData[];
  quietRoomIds: Set<number>;
  usedCoords: Set<string>;
  ambushRoomIds: Set<number>;
  encounterRoomIds: Set<number>;
  table: { item: EnemyKind; weight: number }[];
  depth: number;
  floorSeed: number;
  difficulty: 'normal' | 'hard';
  budget: number;
  /** Lone foes who walk a round of the rooms (variety.ts): a wandering company takes the round over from them. */
  patrolIds?: readonly string[];
  /** Floors 1 to 3 each hold one company that teaches something (TW-809), unless the player knows the genre. */
  lessons?: boolean;
  allocId: () => string;
  scaleRoleVariant: (e: Enemy, depth: number) => void;
  makeStrayFist: (e: Enemy) => void;
}

const NON_COMBAT_ROOMS = new Set<RoomRect['kind']>([
  'entrance',
  'shop',
  'treasure',
  'puzzle_vault',
  'barricade_vault',
  'chasm_vault',
  'cursed_vault',
  'timed_arena',
  'elite_sanctum',
  'boss',
]);

/** Foes whose own shot or death runs through water (elements.ts). */
const SHOCKERS: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['spark_automaton']);

type PropScene = {
  tiles: readonly TileCell[];
  width: number;
  height: number;
  barrels?: readonly { x: number; y: number; intact: boolean }[];
  sconces?: readonly SconceData[];
};

/**
 * How near (x, y) is something the hero can turn on this company: a keg or oil, lava, a drop, a trap in plain sight, a
 * door to shut on them, water if one of them carries a charge, a lamp if one of them hates light. Null when there is
 * nothing within `reach`. `doors` off leaves what does harm. Grass, plain water and any old lamp don't count: they were near every company and decided nothing.
 */
export function usableNear(scene: PropScene, x: number, y: number, kinds: readonly EnemyKind[], reach = 3, doors = true): number | null {
  const { width: w, height: h, tiles } = scene;
  const wet = kinds.some((k) => SHOCKERS.has(k));
  let best = Infinity;
  for (let ty = Math.max(0, y - reach); ty <= Math.min(h - 1, y + reach); ty++) {
    for (let tx = Math.max(0, x - reach); tx <= Math.min(w - 1, x + reach); tx++) {
      const c = tiles[ty * w + tx];
      const t = c.type;
      const use = t === TileType.Lava || t === TileType.Chasm || t === TileType.Ledge || t === TileType.TrapRevealed || (doors && (t === TileType.DoorClosed || t === TileType.DoorOpen)) || (c.oil ?? 0) > 0 || (wet && t === TileType.Water);
      if (use) best = Math.min(best, chebyshev(x, y, tx, ty));
    }
  }
  for (const b of scene.barrels ?? []) if (b.intact) best = Math.min(best, chebyshev(x, y, b.x, b.y));
  if (kinds.some((k) => LIGHT_SHY.has(k))) for (const l of scene.sconces ?? []) best = Math.min(best, chebyshev(x, y, l.fx, l.fy));
  return best <= reach ? best : null;
}

/**
 * From here a company may hold both of the prison's heavies (lateFoes.ts). They live four to ten blows where everybody round
 * them lives two, so a pair of them just behind the sewers was most of what hurt there: one to a company at first.
 */
export const HEAVIES_PAIR_FROM = 8;

/** Build a company roster from the floor's eligible spawn table using temperaments and rival factions. */
export function buildCompanyRoster(
  table: readonly { item: EnemyKind; weight: number }[],
  depth: number,
  maxSize: number,
  rng: SeededRNG
): { archetype: CompanyArchetype; members: EnemyKind[] } {
  const kinds = [...new Set(table.filter((e) => e.weight > 0 && e.item !== 'mimic' && e.item !== 'hollow' && e.item !== 'arcane_ward').map((e) => e.item))];
  if (kinds.length === 0) return { archetype: 'pack', members: ['rat', 'rat'] };

  const pickBy = (pred: (k: EnemyKind) => boolean): EnemyKind[] => kinds.filter(pred);
  const weightPick = (pool: EnemyKind[]): EnemyKind => {
    const sub = table.filter((e) => pool.includes(e.item) && e.weight > 0);
    return sub.length ? rng.weightedPick(sub) : rng.pick(pool);
  };

  const lighter = pickBy((k) => !HEAVIES.has(k) && temperOf(k) !== 'support');
  const oneHeavy = (members: EnemyKind[]): EnemyKind[] => {
    let heavies = 0;
    return depth >= HEAVIES_PAIR_FROM || !lighter.length ? members : members.map((k) => (HEAVIES.has(k) && ++heavies > 1 ? weightPick(lighter) : k));
  };

  const defenders = pickBy((k) => temperOf(k) === 'defender');
  const shooters = pickBy((k) => temperOf(k) === 'shooter' || temperOf(k) === 'caster');
  const packs = pickBy((k) => temperOf(k) === 'pack');
  const fighters = pickBy((k) => temperOf(k) === 'berserker' || temperOf(k) === 'defender');
  const menders = pickBy((k) => temperOf(k) === 'support');
  const ambushers = pickBy((k) => temperOf(k) === 'ambusher');
  const chasers = pickBy((k) => temperOf(k) === 'pack' || temperOf(k) === 'opportunist' || temperOf(k) === 'berserker');

  const rivalPairs: [EnemyKind, EnemyKind][] = [];
  for (let i = 0; i < kinds.length; i++) {
    for (let j = i + 1; j < kinds.length; j++) {
      if (areRivalFactions(kinds[i], kinds[j])) rivalPairs.push([kinds[i], kinds[j]]);
    }
  }

  const options: { archetype: CompanyArchetype; build: () => EnemyKind[] }[] = [];
  if (defenders.length && shooters.length) {
    options.push({
      archetype: 'shield_and_bow',
      build: () => {
        const list: EnemyKind[] = [weightPick(defenders), weightPick(shooters)];
        if (maxSize >= 3 && rng.chance(0.65)) {
          const extra = packs.length ? packs : defenders;
          list.push(weightPick(extra));
        }
        if (maxSize >= 4 && rng.chance(0.35)) list.push(weightPick(shooters));
        return list;
      },
    });
  }
  if (packs.length) {
    options.push({
      archetype: 'pack',
      build: () => {
        const primary = weightPick(packs);
        const count = maxSize <= 2 ? 2 : rng.int(2, Math.min(maxSize, 4));
        return Array.from({ length: count }, () => (packs.length > 1 && rng.chance(0.3) ? weightPick(packs) : primary));
      },
    });
  }
  if (fighters.length && menders.length) {
    options.push({
      archetype: 'mended',
      build: () => {
        const list: EnemyKind[] = [weightPick(fighters), weightPick(menders)];
        if (maxSize >= 3 && rng.chance(0.65)) list.push(weightPick(fighters));
        if (maxSize >= 4 && rng.chance(0.3)) list.push(weightPick(packs.length ? packs : fighters));
        return list;
      },
    });
  }
  if (ambushers.length && chasers.length) {
    options.push({
      archetype: 'trap',
      build: () => {
        const list: EnemyKind[] = [weightPick(ambushers), weightPick(chasers)];
        if (maxSize >= 3 && rng.chance(0.55)) list.push(weightPick(chasers));
        return list;
      },
    });
  }
  if (rivalPairs.length && depth >= 3) {
    options.push({
      archetype: 'mixed_blood',
      build: () => {
        const [a, b] = rng.pick(rivalPairs);
        const list: EnemyKind[] = [a, b];
        if (maxSize >= 3 && rng.chance(0.5)) list.push(rng.chance(0.5) ? a : b);
        return list;
      },
    });
  }

  // Floors 1 and 2 know few kinds, and nearly every group was a plain pack: a pack hunter with somebody who fights otherwise
  const odd = pickBy((k) => temperOf(k) === 'berserker' || temperOf(k) === 'coward');
  if (depth <= 2 && packs.length && odd.length) options.push({ archetype: 'odd_pair', build: () => [weightPick(odd), weightPick(packs)] });

  if (options.length === 0) {
    const count = Math.min(maxSize, depth <= 2 ? 2 : 3);
    return {
      archetype: 'pack',
      members: oneHeavy(Array.from({ length: count }, () => rng.weightedPick([...table]))),
    };
  }
  const picked = rng.pick(options);
  return { archetype: picked.archetype, members: oneHeavy(picked.build().slice(0, maxSize)) };
}

/** What a room offers a fight (TW-805): kegs first, then anything else that can be turned on a foe. */
function roomTacticalScore(r: RoomRect, scene: PropScene): number {
  const keg = (scene.barrels ?? []).some((b) => b.intact && b.x >= r.x && b.x < r.x + r.w && b.y >= r.y && b.y < r.y + r.h);
  let near = 0;
  for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (usableNear(scene, x, y, [], 2) !== null) near++;
  return (keg ? 1 : 0) + near / Math.max(1, r.w * r.h);
}

/**
 * Place tactical enemy companies of 2–4 foes in unclaimed rooms (and remaining budget as lone scouts).
 */
export function placeCompanies(ctx: CompanySpawnContext): void {
  if (ctx.budget <= 0) return;
  const rng = new SeededRNG(hashSeed(`${ctx.floorSeed}|companies`));
  const maxCompanySize = ctx.depth <= 2 ? 2 : ctx.depth <= 5 ? 3 : 4;
  const sleepChance = ctx.depth <= 2 ? 0.65 : ctx.depth % 5 === 1 && ctx.depth > 1 ? 0.6 : 0.45;
  const key = (x: number, y: number) => `${x},${y}`;

  const roomEnemies = new Set<number>();
  for (const e of ctx.enemies) {
    const rid = ctx.tiles[e.y * ctx.width + e.x]?.roomId;
    if (rid !== undefined && rid >= 0) roomEnemies.add(rid);
  }

  const candidateRooms = ctx.rooms.filter((r) => {
    if (NON_COMBAT_ROOMS.has(r.kind)) return false;
    if (ctx.quietRoomIds.has(r.id)) return false;
    if (r.feature === 'nest' || r.feature === 'sanctuary' || r.feature === 'ritual' || r.feature === 'crypt') return false;
    if (ctx.ambushRoomIds.has(r.id) || ctx.encounterRoomIds.has(r.id)) return false;
    const cx = r.x + (r.w >> 1);
    const cy = r.y + (r.h >> 1);
    if (chebyshev(cx, cy, ctx.entrance.x, ctx.entrance.y) <= 5) return false;
    return r.w * r.h >= 12;
  });

  // Prefer rooms that already have tactical terrain/props (TW-805), breaking ties randomly.
  rng.shuffle(candidateRooms);
  const scores = new Map(candidateRooms.map((r) => [r.id, roomTacticalScore(r, ctx)]));
  candidateRooms.sort((a, b) => {
    const aEmpty = roomEnemies.has(a.id) ? 0 : 1;
    const bEmpty = roomEnemies.has(b.id) ? 0 : 1;
    if (aEmpty !== bEmpty) return bEmpty - aEmpty;
    return (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0);
  });

  const openSpotsIn = (r: RoomRect): { x: number; y: number }[] => {
    const out: { x: number; y: number }[] = [];
    for (let y = r.y; y < r.y + r.h; y++) {
      for (let x = r.x; x < r.x + r.w; x++) {
        const cell = ctx.tiles[y * ctx.width + x];
        if (!cell || cell.roomId !== r.id) continue;
        if (!isPassable(cell.type, false) || cell.type === TileType.Lava || cell.type === TileType.TrapRevealed || cell.type === TileType.TrapHidden) continue;
        if (ctx.usedCoords.has(key(x, y))) continue;
        if (x === ctx.entrance.x && y === ctx.entrance.y) continue;
        if (x === ctx.exit.x && y === ctx.exit.y) continue;
        if (chebyshev(x, y, ctx.entrance.x, ctx.entrance.y) <= 5) continue;
        if (ctx.barrels.some((b) => b.x === x && b.y === y)) continue;
        if (ctx.chests.some((c) => c.x === x && c.y === y)) continue;
        if ((ctx.shrines ?? []).some((s) => s.x === x && s.y === y)) continue;
        out.push({ x, y });
      }
    }
    return out;
  };

  const enlist = (kind: EnemyKind, pos: { x: number; y: number }, state: Enemy['aiState'], companyId?: string, mayBeElite = true): void => {
    ctx.usedCoords.add(key(pos.x, pos.y));
    const enemy = createEnemyFromTemplate(kind, ctx.allocId(), pos.x, pos.y, ctx.difficulty);
    enemy.aiState = state;
    if (companyId) enemy.companyId = companyId;
    ctx.scaleRoleVariant(enemy, ctx.depth);
    if (enemy.kind === 'burning_fist') ctx.makeStrayFist(enemy);
    if (ctx.depth >= 2 && !enemy.isBoss && mayBeElite && rng.chance(0.085)) {
      applyEliteAffix(enemy, rng.pick(ALL_ELITE_AFFIXES));
    }
    ctx.enemies.push(enemy);
  };
  const placed: { id: string; room: RoomRect; anchor: { x: number; y: number }; members: EnemyKind[]; state: Enemy['aiState'] }[] = [];

  let remaining = ctx.budget;
  let companySeq = 0;
  // Preserve one spacious (>= 5x5) plain room uncrowded on depth >= 2 when other rooms can host companies, so sleepers/situations keep room.
  const roomy = candidateRooms.filter((r) => !r.feature && Math.min(r.w, r.h) >= 5 && r.w * r.h >= 25);
  const keepOpenId = ctx.depth >= 2 && roomy.length >= 1 && candidateRooms.length >= 2 ? roomy[roomy.length - 1].id : -1;

  const lessonRoom = ctx.lessons && ctx.depth <= 3 && remaining >= 2 ? placeLesson(ctx, candidateRooms.filter((r) => r.id !== keepOpenId), openSpotsIn, enlist) : null;
  if (lessonRoom) remaining -= 2;

  for (const r of candidateRooms) {
    if (r.id === keepOpenId || r === lessonRoom) continue;
    if (remaining < 2) break;
    const spots = openSpotsIn(r);
    if (spots.length < 2) continue;

    const cap = Math.min(maxCompanySize, remaining, spots.length);
    const { archetype, members } = buildCompanyRoster(ctx.table, ctx.depth, cap, rng);
    if (members.length < 2) continue;

    const cx = r.x + (r.w - 1) / 2;
    const cy = r.y + (r.h - 1) / 2;
    // They gather two or three tiles from something that can be used on them, or else in the middle of the room. Rivals stand a little apart.
    const pull = new Map(spots.map((p) => {
      const near = usableNear(ctx, p.x, p.y, members);
      return [p, Math.hypot(p.x - cx, p.y - cy) + (near === null ? 4 : near === 1 ? 1.5 : 0)] as const;
    }));
    const orderedSpots = [...spots].sort((a, b) => pull.get(a)! - pull.get(b)!);
    const chosen: { x: number; y: number }[] = [orderedSpots[0]];
    for (let i = 1; i < members.length; i++) {
      const anchor = chosen[0];
      const next =
        archetype === 'mixed_blood'
          ? orderedSpots.find((p) => !chosen.some((c) => c.x === p.x && c.y === p.y) && chebyshev(p.x, p.y, anchor.x, anchor.y) >= 2)
          : orderedSpots.find((p) => !chosen.some((c) => c.x === p.x && c.y === p.y) && chebyshev(p.x, p.y, anchor.x, anchor.y) <= 3);
      if (!next) break;
      chosen.push(next);
    }
    if (chosen.length < 2) continue;

    const companyId = `co_${ctx.depth}_${companySeq++}`;
    const state: Enemy['aiState'] = archetype === 'trap' || archetype === 'mixed_blood' || rng.chance(sleepChance) ? 'sleeping' : 'wandering';

    chosen.forEach((pos, idx) => enlist(members[idx], pos, state, companyId, idx === 0));
    placed.push({ id: companyId, room: r, anchor: chosen[0], members: members.slice(0, chosen.length), state });

    remaining -= chosen.length;
  }

  // whoever is left over joins a company that has room for one more, the smallest first, with one of its own kinds
  const full = new Set<string>();
  while (remaining > 0) {
    const co = placed.filter((c) => !full.has(c.id) && c.members.length < maxCompanySize).sort((a, b) => a.members.length - b.members.length)[0];
    if (!co) break;
    const pos = openSpotsIn(co.room).filter((p) => chebyshev(p.x, p.y, co.anchor.x, co.anchor.y) <= 3).sort((a, b) => Math.hypot(a.x - co.anchor.x, a.y - co.anchor.y) - Math.hypot(b.x - co.anchor.x, b.y - co.anchor.y))[0];
    if (!pos) { full.add(co.id); continue; }
    const alike = co.members.filter((k) => temperOf(k) !== 'support' && (ctx.depth >= HEAVIES_PAIR_FROM || !HEAVIES.has(k)));
    if (!alike.length && ctx.depth < HEAVIES_PAIR_FROM) { full.add(co.id); continue; }
    const kind = rng.pick(alike.length ? alike : co.members);
    enlist(kind, pos, co.state, co.id, false);
    co.members.push(kind);
    remaining--;
  }

  handOverPatrols(ctx);

  // Place any remaining budget as lone scouts across non-quiet rooms.
  if (remaining > 0) {
    const scoutPool: { x: number; y: number }[] = [];
    for (const r of ctx.rooms) {
      if (r.id === keepOpenId || NON_COMBAT_ROOMS.has(r.kind) || ctx.quietRoomIds.has(r.id) || r.feature === 'nest' || r.feature === 'sanctuary') continue;
      scoutPool.push(...openSpotsIn(r));
    }
    if (scoutPool.length === 0 && keepOpenId >= 0) {
      const reserved = ctx.rooms.find((r) => r.id === keepOpenId);
      if (reserved) scoutPool.push(...openSpotsIn(reserved));
    }
    rng.shuffle(scoutPool);
    const roomAt = (p: { x: number; y: number }) => ctx.tiles[p.y * ctx.width + p.x].roomId;
    const taken = new Set(ctx.enemies.map(roomAt));
    for (const pos of scoutPool) {
      if (remaining <= 0) break;
      if (ctx.usedCoords.has(key(pos.x, pos.y))) continue;
      // two left over stand together, in a room nobody else is in; the last one walks alone
      const rid = roomAt(pos);
      if (remaining >= 2 && !taken.has(rid) && !ctx.ambushRoomIds.has(rid) && !ctx.encounterRoomIds.has(rid)) {
        const beside = scoutPool.find((p) => p !== pos && roomAt(p) === rid && !ctx.usedCoords.has(key(p.x, p.y)) && chebyshev(p.x, p.y, pos.x, pos.y) <= 2);
        const { members } = buildCompanyRoster(ctx.table, ctx.depth, 2, rng);
        if (beside && members.length === 2) {
          const id = `co_${ctx.depth}_${companySeq++}`;
          const state = rng.chance(sleepChance) ? 'sleeping' : 'wandering';
          enlist(members[0], pos, state, id);
          enlist(members[1], beside, state, id, false);
          taken.add(rid);
          remaining -= 2;
          continue;
        }
      }
      enlist(rng.weightedPick([...ctx.table]), pos, rng.chance(sleepChance) ? 'sleeping' : 'wandering');
      remaining--;
    }
  }
}

/** A round of the rooms is walked by a whole company where one is awake, the nearest to where the round begins. */
/** The company that a floor's lesson is about; the page's tips (ui/contextTips.ts) look for it by this name. */
export const lessonCompany = (depth: number): string => `lesson_${depth}`;

/**
 * TW-809: floor 1, a pair near a doorway, where only one of them can reach you; floor 2, a foe whose blow is marked and
 * room to step off it; floor 3, a guard before a caster, with a keg between them if the floor has one. All asleep, so
 * they are seen before they see you, and on floor 3 in a room the way down does not need.
 */
function placeLesson(ctx: CompanySpawnContext, rooms: RoomRect[], spotsIn: (r: RoomRect) => { x: number; y: number }[], enlist: (kind: EnemyKind, pos: { x: number; y: number }, state: Enemy['aiState'], companyId?: string, mayBeElite?: boolean) => void): RoomRect | null {
  const here = ctx.table.filter((t) => t.weight > 0).map((t) => t.item);
  const first = (...want: EnemyKind[]) => want.find((k) => here.includes(k));
  let pair: (EnemyKind | undefined)[];
  if (ctx.depth === 1) pair = [first('rat'), first('rat')];
  else if (ctx.depth === 2) pair = [first('gnoll'), first('rat', 'gnoll')];
  else pair = [first('crab', 'gnoll'), first('bog_chanter', 'cultist_acolyte')];
  const [front, back] = pair;
  if (!front || !back) return null;
  const roomy = (r: RoomRect) => Math.min(r.w, r.h) >= (ctx.depth === 1 ? 3 : 5);
  const from = (r: RoomRect) => Math.hypot(r.x + r.w / 2 - ctx.entrance.x, r.y + r.h / 2 - ctx.entrance.y);
  const doorBy = (p: { x: number; y: number }) => {
    let best = 9;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const t = ctx.tiles[(p.y + dy) * ctx.width + p.x + dx]?.type;
      if (p.x + dx >= 0 && p.x + dx < ctx.width && (t === TileType.DoorClosed || t === TileType.DoorOpen)) best = Math.min(best, Math.max(Math.abs(dx), Math.abs(dy)));
    }
    return best;
  };
  const optional = (r: RoomRect) => {
    const seen = new Set([ctx.entrance.y * ctx.width + ctx.entrance.x]);
    const queue = [ctx.entrance];
    for (let i = 0; i < queue.length; i++) {
      const p = queue[i];
      if (p.x === ctx.exit.x && p.y === ctx.exit.y) return true;
      for (const d of DIRS_8) {
        const x = p.x + d.dx, y = p.y + d.dy, k = y * ctx.width + x;
        const c = ctx.tiles[k];
        if (!c || seen.has(k) || c.roomId === r.id || !(isPassable(c.type, false) || c.type === TileType.DoorClosed)) continue;
        seen.add(k);
        queue.push({ x, y });
      }
    }
    return false;
  };
  const near = [...rooms].sort((a, b) => Number(roomy(b)) - Number(roomy(a)) || from(a) - from(b));
  const order = ctx.depth === 3 ? [...near.filter(optional), ...near] : near;
  for (const r of order) {
    const spots = spotsIn(r);
    const cx = r.x + (r.w - 1) / 2, cy = r.y + (r.h - 1) / 2;
    const middle = [...spots].sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy));
    const at = ctx.depth === 1 ? middle.find((p) => { const d = doorBy(p); return d === 2 || d === 3; }) : middle[0];
    if (!at) continue;
    const [lo, hi] = ctx.depth === 3 ? [2, 3] : [1, 2];
    const mate = middle.find((p) => { const d = chebyshev(p.x, p.y, at.x, at.y); return d >= lo && d <= hi; });
    if (!mate) continue;
    enlist(front, at, 'sleeping', lessonCompany(ctx.depth), false);
    enlist(back, mate, 'sleeping', lessonCompany(ctx.depth), false);
    return r;
  }
  return null;
}

function handOverPatrols(ctx: CompanySpawnContext): void {
  for (const id of ctx.patrolIds ?? []) {
    const walker = ctx.enemies.find((e) => e.id === id);
    if (!walker?.patrol?.length) continue;
    const from = walker.patrol[0];
    const leads = ctx.enemies.filter((e, i, all) => e.companyId && e.aiState === 'wandering' && !all.some((o) => o.companyId === e.companyId && o.patrol) && all.findIndex((o) => o.companyId === e.companyId) === i);
    leads.sort((a, b) => chebyshev(a.x, a.y, from.x, from.y) - chebyshev(b.x, b.y, from.x, from.y));
    if (!leads[0]) return;
    leads[0].patrol = walker.patrol;
    leads[0].patrolIdx = 0;
    delete walker.patrol;
    delete walker.patrolIdx;
  }
}

/** Ground somebody can stand on and act from. */
const footing = (floor: DungeonFloor, x: number, y: number): boolean => {
  const t = floor.tiles[y * floor.width + x]?.type;
  return t !== undefined && isPassable(t, false) && t !== TileType.Lava && t !== TileType.Chasm && t !== TileType.TrapRevealed;
};

/** Tiles a keg must be open to from three to six tiles off. Fewer, and nobody would come to stand on one. */
const THROW_SPOTS = 6;
/** How far a foe is moved to stand by an edge. */
const EDGE_STEP = 4;

/** A keg here stands right beside one of them, and can be hit from far enough away to be safe (barrels.ts `kegShot`). */
export function kegReady(floor: DungeonFloor, keg: { x: number; y: number }, members: readonly { x: number; y: number }[]): boolean {
  if (!members.some((m) => chebyshev(m.x, m.y, keg.x, keg.y) <= 1)) return false;
  let spots = 0;
  for (let y = keg.y - 6; y <= keg.y + 6; y++) for (let x = keg.x - 6; x <= keg.x + 6; x++) {
    if (chebyshev(x, y, keg.x, keg.y) >= 3 && footing(floor, x, y) && hasLineOfSight(floor, x, y, keg.x, keg.y, 7) && ++spots >= THROW_SPOTS) return true;
  }
  return false;
}

/** Standing at `at`, this foe could be kicked over an edge or onto something by a hero on open ground beside it. */
export const edgeReady = (floor: DungeonFloor, e: Enemy, at: { x: number; y: number }): boolean =>
  !isTooHeavy(e) && DIRS_8.some((d) => footing(floor, at.x + d.dx, at.y + d.dy) && NASTY.has(kickOutcome(floor, at.x + d.dx, at.y + d.dy, { ...e, x: at.x, y: at.y }).kind));

/**
 * TW-805: Ensure companies fight near something usable by moving at most one existing unattached barrel
 * into a company room that currently has no nearby tactical terrain/prop within 3 tiles.
 * Adds nothing and verifies routes stay clear.
 */
export function nudgeCompanyProps(floor: DungeonFloor, floorSeed: number): void {
  const barrels = floor.barrels;
  if (!barrels?.length) return;
  const { width: w, height: h, tiles } = floor;
  const rng = new SeededRNG(hashSeed(`${floorSeed}|company_props`));

  const byCompany = new Map<string, Enemy[]>();
  const companyRooms = new Set<number>();
  for (const e of floor.enemies) {
    if (!e.companyId || e.hp <= 0) continue;
    const list = byCompany.get(e.companyId) ?? [];
    list.push(e);
    byCompany.set(e.companyId, list);
    const rid = tiles[e.y * w + e.x]?.roomId;
    if (rid !== undefined && rid >= 0) companyRooms.add(rid);
  }

  const kindsOf = (members: Enemy[]) => members.map((m) => m.kind);
  // a door is near almost every company: a keg goes to whoever has nothing by them that hurts
  const hasNearbyProp = (members: Enemy[]): boolean => members.some((m) => usableNear(floor, m.x, m.y, kindsOf(members), 3, false) !== null);

  // Free to move once: barrels in rooms without a company or an encounter first, then any whose company has something else at hand.
  const encounterRooms = new Set((floor.encounters ?? []).map((e) => e.roomId));
  const roomOf = (b: { x: number; y: number }) => tiles[b.y * w + b.x]?.roomId ?? -1;
  const idle = barrels.filter((b) => b.intact && (roomOf(b) < 0 || (!companyRooms.has(roomOf(b)) && !encounterRooms.has(roomOf(b)))));
  const doubled = barrels.filter((b) => {
    if (!b.intact || !companyRooms.has(roomOf(b)) || encounterRooms.has(roomOf(b))) return false;
    const rest = { ...floor, barrels: barrels.filter((o) => o.id !== b.id) };
    return [...byCompany.values()].every((ms) => !ms.some((m) => chebyshev(m.x, m.y, b.x, b.y) <= 3) || ms.some((m) => usableNear(rest, m.x, m.y, kindsOf(ms), 3, false) !== null));
  });
  // popped from the end
  const moved = new Set<string>();
  const spareBarrels = [...rng.shuffle(doubled), ...rng.shuffle(idle)];

  const occupied = new Set<number>([
    ...floor.enemies.map((e) => e.y * w + e.x),
    ...floor.groundItems.map((g) => g.y * w + g.x),
    ...floor.chests.map((c) => c.y * w + c.x),
    ...(floor.shrines ?? []).map((s) => s.y * w + s.x),
    ...(floor.sconces ?? []).map((s) => s.fy * w + s.fx),
    floor.entrance.y * w + floor.entrance.x,
    floor.exit.y * w + floor.exit.x,
  ]);
  if (floor.questNpc) occupied.add(floor.questNpc.y * w + floor.questNpc.x);
  if (floor.explorer) occupied.add(floor.explorer.y * w + floor.explorer.x);
  if (floor.inscription) {
    const m = floor.inscription;
    const dx = Math.sign(m.searchX - m.fx);
    const dy = Math.sign(m.searchY - m.fy);
    const steps = Math.abs(m.searchX - m.fx) + Math.abs(m.searchY - m.fy);
    for (let s = 0; s <= steps; s++) occupied.add((m.fy + s * dy) * w + m.fx + s * dx);
  }

  const byDoorOrPinch = (x: number, y: number, roomId: number) =>
    DIRS_8.some((d) => {
      const cell = tiles[(y + d.dy) * w + x + d.dx];
      if (!cell) return true;
      const t = cell.type;
      return (
        t === TileType.DoorClosed ||
        t === TileType.DoorOpen ||
        t === TileType.DoorLocked ||
        t === TileType.DoorSecret ||
        t === TileType.VaultGate ||
        t === TileType.SealedDoor ||
        t === TileType.Barricade ||
        t === TileType.StairsUp ||
        t === TileType.StairsDown ||
        (cell.roomId !== roomId && t !== TileType.Wall && t !== TileType.Void)
      );
    });

  // the lesson of floor 3 is a keg between the two of them, whatever else they stand by
  const lesson = lessonCompany(3);

  // TW-925: first the powder kegs, each to right beside somebody and in reach of a throw from a safe distance
  const encountersOwn = (b: { x: number; y: number }) => encounterRooms.has(roomOf(b));
  const alone = new Map<string, Enemy[]>();
  for (const e of floor.enemies) if (!e.companyId && !e.isBoss && !e.isAlly && e.hp > 0 && roomOf(e) >= 0) alone.set(`${roomOf(e)}`, [...(alone.get(`${roomOf(e)}`) ?? []), e]);
  // whoever sleeps will still be there when a hero comes by, and more of them are worth more
  const groups = [...[...byCompany].filter(([id]) => !id.startsWith('lesson_')).map(([, ms]) => ms), ...alone.values()].filter((ms) => !encountersOwn(ms[0]))
    .sort((a, b) => Number(a[0].aiState !== 'sleeping') - Number(b[0].aiState !== 'sleeping') || b.length - a.length || a[0].id.localeCompare(b[0].id));

  // where the room has an edge, one of them stands by it
  for (const members of groups) {
    if (members.some((m) => edgeReady(floor, m, m))) continue;
    let best: { m: Enemy; x: number; y: number; d: number } | null = null;
    for (const m of members) {
      if (m.guardX !== undefined || m.patrol?.length || m.ambushRoom !== undefined || m.anchored || m.wardId || isTooHeavy(m)) continue;
      for (let y = m.y - EDGE_STEP; y <= m.y + EDGE_STEP; y++) for (let x = m.x - EDGE_STEP; x <= m.x + EDGE_STEP; x++) {
        const i = y * w + x, d = chebyshev(x, y, m.x, m.y);
        if ((best && d >= best.d) || tiles[i]?.type !== TileType.Floor || roomOf({ x, y }) !== roomOf(m) || occupied.has(i) || barrels.some((b) => b.x === x && b.y === y) || chebyshev(x, y, floor.entrance.x, floor.entrance.y) < 6 || !edgeReady(floor, m, { x, y })) continue;
        best = { m, x, y, d };
      }
    }
    if (!best) continue;
    occupied.delete(best.m.y * w + best.m.x);
    best.m.x = best.x;
    best.m.y = best.y;
    occupied.add(best.y * w + best.x);
  }

  const lessonFolk = byCompany.get(lesson) ?? [];
  const powder = barrels.filter((b) => {
    if (!b.intact || b.kind !== 'explosive' || encountersOwn(b)) return false;
    // one that is well placed already stays
    if (!lessonFolk.some((m) => chebyshev(m.x, m.y, b.x, b.y) <= 2) && !groups.some((ms) => kegReady(floor, b, ms))) return true;
    moved.add(b.id);
    return false;
  });
  for (const members of groups) {
    if (!powder.length) break;
    if (barrels.some((b) => b.intact && b.kind === 'explosive' && kegReady(floor, b, members)) || members.some((m) => edgeReady(floor, m, m))) continue;
    const spots = new Map<number, number>();
    for (const m of members) for (const d of DIRS_8) {
      const x = m.x + d.dx, y = m.y + d.dy, i = y * w + x, rid = tiles[i]?.roomId ?? -1;
      if (rid < 0 || spots.has(i) || tiles[i].type !== TileType.Floor || occupied.has(i) || barrels.some((b) => b.x === x && b.y === y) || byDoorOrPinch(x, y, rid) || !kegReady(floor, { x, y }, members)) continue;
      spots.set(i, members.filter((o) => chebyshev(o.x, o.y, x, y) <= 1).length);
    }
    for (const [i] of rng.shuffle([...spots]).sort((a, b) => b[1] - a[1])) {
      const spot = { x: i % w, y: (i / w) | 0 }, prev = tiles[i].type;
      const canPass = tryBlock({ tiles, width: w, height: h }, floor.entrance.x, floor.entrance.y, [spot], TileType.Crate);
      tiles[i].type = prev;
      if (!canPass) continue;
      // the nearest one is the least missed
      const k = powder.sort((a, b) => chebyshev(a.x, a.y, spot.x, spot.y) - chebyshev(b.x, b.y, spot.x, spot.y) || a.id.localeCompare(b.id)).shift()!;
      Object.assign(k, spot);
      occupied.add(i);
      moved.add(k.id);
      break;
    }
  }

  for (const [id, members] of [...byCompany].sort((a, b) => Number(b[0] === lesson) - Number(a[0] === lesson))) {
    while (spareBarrels.length && moved.has(spareBarrels[spareBarrels.length - 1].id)) spareBarrels.pop();
    if (spareBarrels.length === 0) break;
    if (id === lesson ? members.some((m) => barrels.some((b) => b.intact && chebyshev(b.x, b.y, m.x, m.y) <= 2)) : hasNearbyProp(members)) continue;
    const anchor = members[0];
    const rid = tiles[anchor.y * w + anchor.x]?.roomId;
    const room = rid !== undefined && rid >= 0 ? floor.rooms[rid] : undefined;
    if (!room) continue;

    const spots: { x: number; y: number }[] = [];
    for (let y = room.y + 1; y < room.y + room.h - 1; y++) {
      for (let x = room.x + 1; x < room.x + room.w - 1; x++) {
        const idx = y * w + x;
        const cell = tiles[idx];
        if (!cell || cell.roomId !== room.id || cell.type !== TileType.Floor) continue;
        if (occupied.has(idx) || barrels.some((b) => b.x === x && b.y === y) || byDoorOrPinch(x, y, room.id)) continue;
        const off = chebyshev(x, y, anchor.x, anchor.y);
        if (id === lesson ? members.some((m) => chebyshev(x, y, m.x, m.y) > 2) : off < 2 || off > 3) continue;
        spots.push({ x, y });
      }
    }
    if (!spots.length) continue;
    rng.shuffle(spots);

    for (const spot of spots) {
      // Ensure placing a solid barrel here does not block movement between room tiles/exit.
      const prev = tiles[spot.y * w + spot.x].type;
      const canPass = tryBlock({ tiles, width: w, height: h }, floor.entrance.x, floor.entrance.y, [spot], TileType.Crate);
      tiles[spot.y * w + spot.x].type = prev;
      if (!canPass) continue;

      const barrel = spareBarrels.pop()!;
      barrel.x = spot.x;
      barrel.y = spot.y;
      occupied.add(spot.y * w + spot.x);
      break;
    }
  }
}
