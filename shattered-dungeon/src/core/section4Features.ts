/**
 * Section 4 Dungeon & World Features (#34–#40):
 *  #34 Optional risk-reward "Locked Treasury" keys (Crystal Key on elite -> sealed VaultGate)
 *  #35 Dynamic room transitions between regions (final standard floor of each biome)
 *  #36 Interactive alchemy & forge stations (single-use anvil, enchanting brazier, distillation bench)
 *  #37 Secret wall-breach shortcuts (weakened masonry cracked by explosives, pickaxes, or earth-shatter)
 *  #38 Campfire & rest-site encounters (extra HP/oil rest + optional wandering NPC trade)
 *  #39 Haunted echo-rooms (ghostly silhouettes hinting at trap locations, plus optional past-run echoes)
 *  #40 Branching mid-run sub-depths (2-floor side branch with higher risk & guaranteed relic reward)
 */
import { walkableFromEntrance } from './actions/consumables';
import {
  ALL_ELITE_AFFIXES,
  applyEliteAffix,
  createEnemyFromTemplate,
  createItemFromTemplate,
  getRegionForDepth,
  REGION_META,
} from './content';
import type { EventBus } from './events';
import { getTile, isPassable } from './fov';
import { rollLoot } from './itemRarity';
import { addFuel } from './light';
import { hashSeed, SeededRNG } from './rng';
import {
  TileType,
  type BranchId,
  type CampfireData,
  type CraftStationData,
  type CraftStationKind,
  type DungeonFloor,
  type EchoRoomData,
  type EnemyKind,
  type Hero,
  type Item,
  type RegionId,
  type RoomRect,
  type TransitionRoomData,
} from './types';
import { occupiedTiles } from './worldPlaces';

const REGION_ENEMY_BY_DEPTH: Record<RegionId, EnemyKind[]> = {
  sewers: ['gnoll', 'crab', 'slime'],
  prison: ['skeleton', 'thief', 'prison_guard', 'spark_automaton'],
  caves: ['bat', 'brute', 'shaman', 'spinner'],
  metropolis: ['dwarf_ghoul', 'dwarf_warlock', 'monk_enemy', 'golem'],
  halls: ['succubus', 'evil_eye', 'scorpio'],
};

const TRANSITION_FLAVOR: Partial<Record<RegionId, { to: RegionId; title: string; flavor: string }>> = {
  sewers: {
    to: 'prison',
    title: 'Cistern–Gaol Border',
    flavor: 'Rusted iron grates and damp gaol stonework bleed into the cistern walls — the Iron Gaol lies just beyond.',
  },
  prison: {
    to: 'caves',
    title: 'Gaol–Cavern Border',
    flavor: 'Rough-hewn cavern stone and faint crystal seams fracture the prison masonry ahead.',
  },
  caves: {
    to: 'metropolis',
    title: 'Cavern–Metropolis Border',
    flavor: 'Dwarven-forged brass trim and carved flagstones emerge from the raw cavern rock.',
  },
  metropolis: {
    to: 'halls',
    title: 'Metropolis–Halls Border',
    flavor: 'Obsidian fissures and pale ash drift up through the cracked marble — the Demon Halls await below.',
  },
};

const BRANCH_DEFS: { minDepth: number; maxDepth: number; branchId: BranchId; name: string }[] = [
  { minDepth: 3, maxDepth: 4, branchId: 'flooded_undercroft', name: 'The Flooded Undercroft' },
  { minDepth: 7, maxDepth: 9, branchId: 'sunken_ossuary', name: 'The Sunken Ossuary' },
  { minDepth: 12, maxDepth: 14, branchId: 'obsidian_vaults', name: 'The Obsidian Vaults' },
];

function inRoom(r: RoomRect, x: number, y: number): boolean {
  return x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
}

function reservedTiles(floor: DungeonFloor): Set<number> {
  const busy = occupiedTiles(floor);
  const m = floor.inscription;
  if (m) {
    const dx = m.searchX - m.fx;
    const dy = m.searchY - m.fy;
    const steps = Math.abs(dx) + Math.abs(dy);
    for (let s = 0; s <= steps; s++) {
      const x = m.fx + s * Math.sign(dx);
      const y = m.fy + s * Math.sign(dy);
      busy.add(y * floor.width + x);
    }
  }
  return busy;
}

function isQuietRoom(floor: DungeonFloor, r: RoomRect): boolean {
  if (r.kind !== 'standard' || r.template || r.landmark || r.story) return false;
  if (r.feature === 'nest' || r.feature === 'ritual' || r.feature === 'crypt' || r.feature === 'sanctuary') return false;
  if (floor.landmark?.roomId === r.id) return false;
  if (floor.stories?.some((s) => s.roomId === r.id)) return false;
  if (inRoom(r, floor.entrance.x, floor.entrance.y) || inRoom(r, floor.exit.x, floor.exit.y)) return false;
  if (floor.perilousStairs && inRoom(r, floor.perilousStairs.x, floor.perilousStairs.y)) return false;
  if (floor.branchStairs && inRoom(r, floor.branchStairs.x, floor.branchStairs.y)) return false;
  if (floor.explorer && inRoom(r, floor.explorer.x, floor.explorer.y)) return false;
  if (floor.questNpc) {
    if (inRoom(r, floor.questNpc.x, floor.questNpc.y)) return false;
    if (
      floor.questNpc.prisonerX !== undefined &&
      floor.questNpc.prisonerY !== undefined &&
      inRoom(r, floor.questNpc.prisonerX, floor.questNpc.prisonerY)
    ) {
      return false;
    }
  }
  if (floor.wayside && inRoom(r, floor.wayside.x, floor.wayside.y)) return false;
  if (
    floor.inscription &&
    (inRoom(r, floor.inscription.x, floor.inscription.y) ||
      inRoom(r, floor.inscription.fx, floor.inscription.fy) ||
      inRoom(r, floor.inscription.searchX, floor.inscription.searchY))
  ) {
    return false;
  }
  if (floor.chests.some((c) => inRoom(r, c.x, c.y))) return false;
  if (
    floor.puzzles?.some(
      (p) =>
        p.roomId === r.id ||
        inRoom(r, p.gateX, p.gateY) ||
        (p.leverX !== undefined && p.leverY !== undefined && inRoom(r, p.leverX, p.leverY)) ||
        (p.plateX !== undefined && p.plateY !== undefined && inRoom(r, p.plateX, p.plateY))
    )
  ) {
    return false;
  }
  if (floor.shrines?.some((s) => inRoom(r, s.x, s.y))) return false;
  if (floor.sconces?.some((s) => s.roomId === r.id)) return false;
  if (floor.rituals?.some((rit) => rit.roomId === r.id)) return false;
  if (floor.ambushes?.some((a) => a.roomId === r.id)) return false;
  if (floor.encounters?.some((e) => e.roomId === r.id)) return false;
  if (floor.vignettes?.some((v) => v.roomId === r.id)) return false;
  if (floor.guttering?.roomId === r.id) return false;
  return true;
}

function roomOpenTiles(floor: DungeonFloor, r: RoomRect, busy: Set<number>, reach: Uint8Array): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (let y = r.y; y < r.y + r.h; y++) {
    for (let x = r.x; x < r.x + r.w; x++) {
      const idx = y * floor.width + x;
      const t = floor.tiles[idx];
      if (!t || t.roomId !== r.id || t.type !== TileType.Floor) continue;
      if (busy.has(idx) || !reach[idx]) continue;
      out.push({ x, y });
    }
  }
  return out;
}

function roomDoorways(floor: DungeonFloor, r: RoomRect): { x: number; y: number }[] {
  const doors: { x: number; y: number }[] = [];
  const seen = new Set<number>();
  for (let y = r.y - 1; y <= r.y + r.h; y++) {
    for (let x = r.x - 1; x <= r.x + r.w; x++) {
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) continue;
      // Skip outer corners
      if ((x === r.x - 1 || x === r.x + r.w) && (y === r.y - 1 || y === r.y + r.h)) continue;
      const t = getTile(floor, x, y);
      if (!t) continue;
      if (
        t.type === TileType.DoorClosed ||
        t.type === TileType.DoorOpen ||
        t.type === TileType.DoorLocked ||
        t.type === TileType.VaultGate ||
        t.type === TileType.DoorSecret ||
        t.type === TileType.SealedDoor ||
        isPassable(t.type)
      ) {
        const idx = y * floor.width + x;
        if (!seen.has(idx)) {
          seen.add(idx);
          doors.push({ x, y });
        }
      }
    }
  }
  return doors;
}

/** #34: Place a Locked Treasury vault sealed by a VaultGate + an elite guardian carrying the Crystal Key. */
export function placeLockedTreasury(
  floor: DungeonFloor,
  rng: SeededRNG,
  allocId: () => string,
  difficulty: 'normal' | 'hard',
  isValid?: (floor: DungeonFloor) => boolean
): void {
  if (floor.depth < 2) return;
  if (!rng.chance(0.45)) return;
  const busy = reservedTiles(floor);

  const candidates = floor.rooms.filter((r) => {
    if (!isQuietRoom(floor, r)) return false;
    if (
      floor.groundItems.some(
        (g) =>
          inRoom(r, g.x, g.y) &&
          ['iron_key', 'potion_liquid_flame', 'potion_levitation', 'scroll_upgrade', 'boss_key'].includes(g.item.templateId)
      )
    ) {
      return false;
    }
    if (
      floor.enemies.some(
        (e) => inRoom(r, e.x, e.y) && (e.isBoss || (e.patrol && e.patrol.length > 0))
      )
    ) {
      return false;
    }
    if (floor.shopItems.some((s) => inRoom(r, s.x, s.y))) return false;
    const doors = roomDoorways(floor, r);
    return doors.length === 1;
  });
  if (candidates.length === 0) return;

  for (const vault of rng.shuffle(candidates)) {
    const gate = roomDoorways(floor, vault)[0];
    const gateTile = getTile(floor, gate.x, gate.y);
    if (!gateTile) continue;

    // Pick a chest spot inside the vault
    const cx = vault.x + Math.floor(vault.w / 2);
    const cy = vault.y + Math.floor(vault.h / 2);
    const centerIdx = cy * floor.width + cx;
    const center = getTile(floor, cx, cy);
    if (!center || center.roomId !== vault.id || !isPassable(center.type) || busy.has(centerIdx)) {
      continue;
    }

    // Ensure sealing this room does not cut off the exit, perilous/branch stairs, or any validated floor content
    const prevType = gateTile.type;
    const prevKind = vault.kind;
    gateTile.type = TileType.VaultGate;
    vault.kind = 'treasure';
    const afterReach = walkableFromEntrance(floor);
    const exitOk = afterReach[floor.exit.y * floor.width + floor.exit.x] === 1;
    const perilousOk =
      !floor.perilousStairs || afterReach[floor.perilousStairs.y * floor.width + floor.perilousStairs.x] === 1;
    const branchOk =
      !floor.branchStairs || afterReach[floor.branchStairs.y * floor.width + floor.branchStairs.x] === 1;
    if (!exitOk || !perilousOk || !branchOk || (isValid && !isValid(floor))) {
      gateTile.type = prevType;
      vault.kind = prevKind;
      continue;
    }

    // Find an unlocked reachable spot in another room for the key-bearing elite
    const eliteSpots: { x: number; y: number }[] = [];
    for (const r of floor.rooms) {
      if (r.id === vault.id || r.kind === 'entrance' || r.kind === 'shop') continue;
      for (const pt of roomOpenTiles(floor, r, busy, afterReach)) {
        if (Math.max(Math.abs(pt.x - floor.entrance.x), Math.abs(pt.y - floor.entrance.y)) > 5) {
          eliteSpots.push(pt);
        }
      }
    }
    if (eliteSpots.length === 0) {
      gateTile.type = prevType;
      vault.kind = prevKind;
      continue;
    }

    const region = getRegionForDepth(floor.depth);
    const eliteKind = rng.pick(REGION_ENEMY_BY_DEPTH[region]);
    const ePos = rng.pick(eliteSpots);
    const elite = createEnemyFromTemplate(eliteKind, allocId(), ePos.x, ePos.y, difficulty);
    applyEliteAffix(elite, rng.pick(ALL_ELITE_AFFIXES));
    elite.name = `Vault-Keeper ${elite.name}`;
    const keyItem = createItemFromTemplate('crystal_key', allocId(), { keyDepth: floor.depth });
    elite.carriedItems = [...(elite.carriedItems ?? []), keyItem];
    floor.enemies.push(elite);

    const rewardPool = ['sword', 'plate_armor', 'scale_armor', 'ring_might', 'ring_furor', 'wand_lightning', 'wand_fireblast'];
    const rewardTpl = rng.pick(rewardPool);
    const reward = rollLoot(
      createItemFromTemplate(rewardTpl, allocId(), { identified: true, level: 1 + Math.floor(floor.depth / 6) }),
      floor.depth,
      'vault',
      floor.seed
    );
    const gold = createItemFromTemplate('gold', allocId(), { quantity: 60 + floor.depth * 18 });
    floor.chests.push({
      id: allocId(),
      x: cx,
      y: cy,
      locked: false,
      opened: false,
      items: [reward, gold],
    });

    floor.treasuries = [
      ...(floor.treasuries ?? []),
      { roomId: vault.id, gateX: gate.x, gateY: gate.y, opened: false, keyId: keyItem.id },
    ];
    return;
  }
}

/** #35: Mark the exit room on the final standard floor of a biome as a transitional border room. */
export function placeTransitionRoom(
  floor: DungeonFloor,
  maxDepth: number,
  isValid?: (floor: DungeonFloor) => boolean
): void {
  if (floor.depth >= maxDepth || floor.depth % 5 !== 4) return;
  const meta = TRANSITION_FLAVOR[floor.region];
  if (!meta) return;
  const exitRoom = floor.rooms.find((r) => inRoom(r, floor.exit.x, floor.exit.y)) ?? floor.rooms.find((r) => r.kind === 'exit');
  if (!exitRoom) return;

  const propType =
    floor.region === 'sewers'
      ? TileType.IronBars
      : floor.region === 'prison'
        ? TileType.Crystal
        : floor.region === 'caves'
          ? TileType.Pillar
          : TileType.Embers;

  // Place up to 2 non-blocking border props in room corners
  const corners = [
    { x: exitRoom.x, y: exitRoom.y },
    { x: exitRoom.x + exitRoom.w - 1, y: exitRoom.y },
    { x: exitRoom.x, y: exitRoom.y + exitRoom.h - 1 },
    { x: exitRoom.x + exitRoom.w - 1, y: exitRoom.y + exitRoom.h - 1 },
  ];
  const busy = reservedTiles(floor);
  let placed = 0;
  for (const c of corners) {
    if (placed >= 2) break;
    if (c.x === floor.exit.x && c.y === floor.exit.y) continue;
    const idx = c.y * floor.width + c.x;
    const t = floor.tiles[idx];
    if (!t || t.type !== TileType.Floor || busy.has(idx)) continue;
    // Never place a solid prop beside a doorway or outside-room passage
    const besideDoorOrExit = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].some(([dx, dy]) => {
      const n = getTile(floor, c.x + dx, c.y + dy);
      if (!n) return false;
      if (
        n.type === TileType.DoorClosed ||
        n.type === TileType.DoorOpen ||
        n.type === TileType.DoorLocked ||
        n.type === TileType.DoorSecret
      ) {
        return true;
      }
      return n.roomId !== exitRoom.id && isPassable(n.type, false);
    });
    if (besideDoorOrExit) continue;
    const prev = t.type;
    t.type = propType;
    const reach = walkableFromEntrance(floor);
    if (reach[floor.exit.y * floor.width + floor.exit.x] !== 1 || (isValid && !isValid(floor))) {
      t.type = prev;
      continue;
    }
    placed++;
  }

  const transition: TransitionRoomData = {
    roomId: exitRoom.id,
    fromRegion: floor.region,
    toRegion: meta.to,
    title: meta.title,
    flavor: meta.flavor,
    seen: false,
  };
  floor.transitionRoom = transition;
}

/** #36: Place a rare single-use anvil, enchanting brazier, or distillation bench in a quiet room. */
export function placeCraftStations(
  floor: DungeonFloor,
  rng: SeededRNG,
  allocId: () => string,
  reach = walkableFromEntrance(floor),
  busy = reservedTiles(floor)
): void {
  if (!rng.chance(0.4)) return;
  const quiet = floor.rooms.filter((r) => isQuietRoom(floor, r));
  if (quiet.length === 0) return;

  const room = rng.pick(quiet);
  const spots = roomOpenTiles(floor, room, busy, reach);
  if (spots.length === 0) return;

  const spot = spots[Math.floor(spots.length / 2)];
  const kind = rng.pick<CraftStationKind>(['anvil', 'brazier', 'distillation']);
  const station: CraftStationData = {
    id: allocId(),
    kind,
    x: spot.x,
    y: spot.y,
    roomId: room.id,
    used: false,
  };
  floor.stations = [...(floor.stations ?? []), station];
}

/** #37: Identify 1–2 1-tile-thick masonry walls separating passable floor areas as weak breachable walls. */
export function placeWeakWalls(floor: DungeonFloor, rng: SeededRNG): void {
  if (!rng.chance(0.5)) return;
  const forbidden = new Set<number>();
  if (floor.inscription) forbidden.add(floor.inscription.y * floor.width + floor.inscription.x);
  if (floor.wayside) forbidden.add(floor.wayside.y * floor.width + floor.wayside.x);
  for (const s of floor.sconces ?? []) forbidden.add(s.y * floor.width + s.x);

  const candidates: { x: number; y: number }[] = [];
  for (let y = 2; y < floor.height - 2; y++) {
    for (let x = 2; x < floor.width - 2; x++) {
      const idx = y * floor.width + x;
      const cell = floor.tiles[idx];
      if (!cell || cell.type !== TileType.Wall || forbidden.has(idx)) continue;
      const n = getTile(floor, x, y - 1);
      const s = getTile(floor, x, y + 1);
      const w = getTile(floor, x - 1, y);
      const e = getTile(floor, x + 1, y);
      const horiz = w && e && isPassable(w.type) && isPassable(e.type) && w.roomId !== e.roomId;
      const vert = n && s && isPassable(n.type) && isPassable(s.type) && n.roomId !== s.roomId;
      if (horiz || vert) {
        candidates.push({ x, y });
      }
    }
  }
  if (candidates.length === 0) return;

  const picked = rng.shuffle(candidates).slice(0, rng.chance(0.4) ? 2 : 1);
  floor.weakWalls = picked.map((p) => ({ x: p.x, y: p.y, breached: false, seen: false }));
}

/** #38: Generate a safe hearth-alcove with extra rest recovery and an optional wandering NPC trader. */
export function placeCampfire(
  floor: DungeonFloor,
  rng: SeededRNG,
  allocId: () => string,
  reach = walkableFromEntrance(floor),
  busy = reservedTiles(floor)
): void {
  if (!rng.chance(0.35)) return;
  const quiet = floor.rooms.filter(
    (r) =>
      isQuietRoom(floor, r) &&
      !floor.stations?.some((s) => s.roomId === r.id) &&
      // never a room with a chest's guard or a foe that carries something: clearing it took the treasury's only key away
      !floor.enemies.some((e) => inRoom(r, e.x, e.y) && (e.isBoss || !!e.carriedItems?.length || floor.chests.some((c) => c.guardId === e.id)))
  );
  if (quiet.length === 0) return;

  const room = rng.pick(quiet);
  const spots = roomOpenTiles(floor, room, busy, reach);
  if (spots.length === 0) return;

  // Clear ordinary enemies out of the safe hearth-alcove (never chest guards or bosses)
  const guardIds = new Set(floor.chests.map((c) => c.guardId).filter((id): id is string => Boolean(id)));
  floor.enemies = floor.enemies.filter((e) => e.isBoss || guardIds.has(e.id) || !inRoom(room, e.x, e.y));
  const spot = spots[Math.floor(spots.length / 2)];
  const tile = getTile(floor, spot.x, spot.y);
  if (tile) tile.type = TileType.Embers;

  const hasNpc = rng.chance(0.65);
  const offerTpl = rng.pick(['potion_healing', 'potion_haste', 'scroll_upgrade', 'ration', 'oil_flask']);
  const offerItem = createItemFromTemplate(offerTpl, allocId(), { identified: true });
  const price = Math.max(20, Math.round((offerItem.value || 30) * 0.8));

  const campfire: CampfireData = {
    id: allocId(),
    x: spot.x,
    y: spot.y,
    roomId: room.id,
    rested: false,
    ...(hasNpc
      ? {
          npc: {
            name: rng.pick(['Old Brigid', 'Tallow', 'Brother Corin', 'Mirella']),
            title: 'Wandering Delver',
            greeted: false,
            traded: false,
            offerItem,
            price,
          },
        }
      : {}),
  };
  floor.campfires = [...(floor.campfires ?? []), campfire];
}

/** #39: Designate a room with hidden traps as a Haunted Echo-Room. */
export function placeEchoRoom(
  floor: DungeonFloor,
  rng: SeededRNG,
  runSeed?: string,
  reach = walkableFromEntrance(floor),
  busy = reservedTiles(floor)
): void {
  if (!rng.chance(0.35)) return;
  const candidate = floor.rooms.find(
    (r) =>
      isQuietRoom(floor, r) &&
      !floor.stations?.some((s) => s.roomId === r.id) &&
      !floor.campfires?.some((c) => c.roomId === r.id)
  );
  if (!candidate) return;

  const traps: { x: number; y: number }[] = [];
  for (let y = candidate.y; y < candidate.y + candidate.h; y++) {
    for (let x = candidate.x; x < candidate.x + candidate.w; x++) {
      const t = getTile(floor, x, y);
      if (t?.type === TileType.TrapHidden) traps.push({ x, y });
    }
  }
  if (traps.length === 0) {
    const spots = roomOpenTiles(floor, candidate, busy, reach);
    if (spots.length === 0) return;
    const spot = rng.pick(spots);
    const cell = getTile(floor, spot.x, spot.y);
    if (!cell) return;
    cell.type = TileType.TrapHidden;
    cell.trap = { kind: rng.pick(['poison_dart', 'fire', 'chilling', 'gripping']), triggered: false };
    traps.push({ x: spot.x, y: spot.y });
  }

  const echoes = traps.slice(0, 2).map((tr) => ({ x: tr.x, y: tr.y, trapX: tr.x, trapY: tr.y, label: 'ghostly explorer' }));

  const echoRoom: EchoRoomData = {
    roomId: candidate.id,
    triggered: false,
    echoes,
  };
  floor.echoRooms = [...(floor.echoRooms ?? []), echoRoom];
}

/** #40: Place an optional side-branch descent stairs on eligible mid-run floors. */
export function placeBranchStairs(floor: DungeonFloor, maxDepth: number): void {
  if (floor.branch || maxDepth < 10) return;
  const def = BRANCH_DEFS.find((d) => floor.depth >= d.minDepth && floor.depth <= d.maxDepth);
  if (!def) return;
  // Deterministic per-biome depth: place on the first eligible depth of each range (3, 7, 12)
  if (floor.depth !== def.minDepth) return;

  const reach = walkableFromEntrance(floor);
  const busy = reservedTiles(floor);
  const rooms = floor.rooms.filter(
    (r) =>
      r.kind === 'standard' &&
      !r.template &&
      !r.landmark &&
      !r.story &&
      r.feature !== 'nest' &&
      floor.landmark?.roomId !== r.id &&
      !floor.stories?.some((s) => s.roomId === r.id) &&
      !inRoom(r, floor.entrance.x, floor.entrance.y) &&
      !inRoom(r, floor.exit.x, floor.exit.y) &&
      !(floor.perilousStairs && inRoom(r, floor.perilousStairs.x, floor.perilousStairs.y))
  );
  if (rooms.length === 0) return;

  for (const r of rooms) {
    const spots = roomOpenTiles(floor, r, busy, reach);
    if (spots.length === 0) continue;
    const spot = spots[0];
    const tile = getTile(floor, spot.x, spot.y);
    if (!tile) continue;
    tile.type = TileType.StairsDown;
    floor.branchStairs = {
      x: spot.x,
      y: spot.y,
      branchId: def.branchId,
      name: def.name,
    };
    return;
  }
}

/** Master hook called from `generateFloor` when `opts.chambers !== false` on non-boss floors. */
export function placeSection4Features(
  floor: DungeonFloor,
  floorSeed: number,
  allocId: () => string,
  difficulty: 'normal' | 'hard',
  maxDepth: number,
  runSeed?: string,
  isValid?: (floor: DungeonFloor) => boolean,
  sideStairs = true
): void {
  const rng = new SeededRNG(hashSeed(`${floorSeed}|section4`));
  if (sideStairs) placeBranchStairs(floor, maxDepth);
  placeTransitionRoom(floor, maxDepth, isValid);
  placeLockedTreasury(floor, rng, allocId, difficulty, isValid);
  const reach = walkableFromEntrance(floor);
  const busy = reservedTiles(floor);
  placeCraftStations(floor, rng, allocId, reach, busy);
  placeWeakWalls(floor, rng);
  placeCampfire(floor, rng, allocId, reach, busy);
  placeEchoRoom(floor, rng, runSeed, reach, busy);
}

/** #37: Breach a weak wall at (x, y) if present and unbreached. Returns true if breached. */
export function breachWeakWall(
  floor: DungeonFloor,
  x: number,
  y: number,
  events: EventBus,
  log: (text: string, tone: 'info' | 'positive' | 'loot' | 'danger' | 'combat') => void
): boolean {
  const ww = floor.weakWalls?.find((w) => !w.breached && w.x === x && w.y === y);
  if (!ww) return false;
  const cell = getTile(floor, x, y);
  if (!cell) return false;
  ww.breached = true;
  cell.type = TileType.Floor;
  cell.explored = true;
  events.emit({ type: 'explosion', x, y, radius: 1, color: '#a8a29e' });
  log('⛏️ The weakened masonry cracks and collapses, opening a shortcut!', 'positive');
  return true;
}

/** The potions a distillation bench takes: the first two in the pack, one line per kind with how many go. */
export function benchTakes(hero: Hero): { item: Item; count: number }[] {
  const out: { item: Item; count: number }[] = [];
  let left = 2;
  for (const item of hero.inventory) {
    if (item.category !== 'potion' || left <= 0) continue;
    const count = Math.min(left, item.quantity);
    if (count <= 0) continue;
    out.push({ item, count });
    left -= count;
  }
  return out;
}

export interface StationOffer {
  title: string;
  /** What is lost or changed, naming the hero's own things. */
  takes: string;
  gives: string;
  action: string;
  /** Why it can't be taken up right now. */
  short?: string;
}

/** A campfire trader's one offer, or null when there is none left. */
export function campOffer(camp: CampfireData, gold: number, displayName: (item: Item) => string): StationOffer | null {
  const npc = camp.npc;
  if (!npc || npc.traded) return null;
  return {
    title: `${npc.name}, ${npc.title}`,
    takes: `${npc.price} gold. You have ${gold}.`,
    gives: `${displayName(npc.offerItem)}.`,
    action: 'Trade',
    ...(gold < npc.price ? { short: 'Not enough gold' } : {}),
  };
}

/** The station or trader waiting on this tile, for the question asked before stepping into it. */
export function askableAt(floor: DungeonFloor, x: number, y: number): { id: string } | null {
  if (floor.enemies.some((e) => e.hp > 0 && e.x === x && e.y === y)) return null;
  return (
    floor.stations?.find((s) => !s.used && s.x === x && s.y === y) ??
    floor.campfires?.find((c) => c.npc && !c.npc.traded && c.x === x && c.y === y) ??
    null
  );
}

/** What using a station would do to this hero, for the question asked first. Null when it can't be used yet. */
export function stationOffer(station: CraftStationData, hero: Hero, displayName: (item: Item) => string): StationOffer | null {
  if (station.used) return null;
  if (station.kind === 'anvil') {
    const target = hero.equipment.weapon ?? hero.equipment.armor;
    if (!target) return null;
    return { title: 'Ancient Anvil', takes: 'Nothing. The anvil works once.', gives: `${displayName(target)} gains a level, and any curse on it is lifted.`, action: 'Hammer it' };
  }
  if (station.kind === 'brazier') {
    const w = hero.equipment.weapon;
    if (!w) return null;
    return {
      title: 'Enchanting Brazier',
      takes: w.enchant ? `The ${w.enchant} enchantment on ${displayName(w)}. It is replaced for good.` : 'Nothing. The brazier works once.',
      gives: `A random ${w.enchant ? 'different ' : ''}enchantment on ${displayName(w)}, and any curse on it is lifted.`,
      action: w.enchant ? 'Replace it' : 'Enchant it',
    };
  }
  const takes = benchTakes(hero);
  const count = takes.reduce((n, t) => n + t.count, 0);
  return {
    title: 'Distillation Bench',
    takes: count ? `${takes.map((t) => `${t.count} × ${displayName(t.item)}`).join(' and ')}.` : 'Nothing. The bench works once.',
    gives: count >= 2 ? 'One Potion of Shielding, Haste or Healing, at random.' : 'One Potion of Healing.',
    action: 'Distill',
  };
}

/** #36: Activate a craft station (anvil, enchanting brazier, or distillation bench). */
export function activateCraftStation(
  station: CraftStationData,
  hero: Hero,
  rng: SeededRNG,
  events: EventBus,
  recalc: () => void,
  displayName: (item: Item) => string,
  giveItem: (item: Item) => void,
  allocId: () => string,
  log: (text: string, tone: 'info' | 'positive' | 'loot' | 'danger' | 'combat') => void
): boolean {
  if (station.used) {
    log('This station has already been used.', 'info');
    return false;
  }
  if (station.kind === 'anvil') {
    const target = hero.equipment.weapon ?? hero.equipment.armor;
    if (!target) {
      log('Equip a weapon or armor piece first to temper it at the anvil.', 'info');
      return false;
    }
    station.used = true;
    target.level += 1;
    target.identified = true;
    target.cursed = false;
    recalc();
    events.emit({
      type: 'item_upgraded',
      itemId: target.id,
      itemName: displayName(target),
      level: target.level,
      kind: 'upgrade',
      x: station.x,
      y: station.y,
    });
    log(`🔨 You hammer ${displayName(target)} at the ancient anvil (+1 level)!`, 'positive');
    return true;
  }
  if (station.kind === 'brazier') {
    const w = hero.equipment.weapon;
    if (!w) {
      log('Equip a weapon first to imbue it in the enchanting brazier.', 'info');
      return false;
    }
    station.used = true;
    const enchants = ['blazing', 'chilling', 'venomous', 'shocking', 'vampiric', 'lucky'] as const;
    const pool = w.enchant ? enchants.filter((e) => e !== w.enchant) : enchants;
    w.enchant = rng.pick(pool);
    w.identified = true;
    w.cursed = false;
    recalc();
    events.emit({
      type: 'item_upgraded',
      itemId: w.id,
      itemName: displayName(w),
      level: w.level,
      kind: 'enchant',
      x: station.x,
      y: station.y,
    });
    log(`🔥 The enchanting brazier flares — ${displayName(w)} is imbued with ${w.enchant}!`, 'positive');
    return true;
  }

  // Distillation bench: combine 2 potions into a potent mixed elixir, or distill 1 from residual reagents
  station.used = true;
  let consumed = 0;
  for (const { item, count } of benchTakes(hero)) {
    item.quantity -= count;
    consumed += count;
  }
  hero.inventory = hero.inventory.filter((it) => it.quantity > 0);

  const elixirTpl = consumed >= 2 ? rng.pick(['potion_shielding', 'potion_haste', 'potion_healing']) : 'potion_healing';
  const brewed = createItemFromTemplate(elixirTpl, allocId(), { identified: true });
  giveItem(brewed);
  log(
    consumed >= 2
      ? `⚗️ You distill two potions into a potent ${brewed.name}!`
      : `⚗️ You gather residual reagents from the bench and distill a ${brewed.name}.`,
    'positive'
  );
  return true;
}

/** #35, #37, #38, #39: Per-step world notifications & automatic triggers. */
export function noticeSection4World(
  floor: DungeonFloor,
  heroes: Hero[],
  events: EventBus,
  log: (text: string, tone: 'info' | 'positive' | 'loot' | 'danger' | 'combat') => void
): void {
  // #35 Transition room
  const tr = floor.transitionRoom;
  if (tr && !tr.seen) {
    const inside = heroes.some((h) => getTile(floor, h.x, h.y)?.roomId === tr.roomId);
    if (inside) {
      tr.seen = true;
      const toName = REGION_META[tr.toRegion]?.name ?? tr.toRegion;
      log(`🚪 ${tr.title}: ${tr.flavor} (${toName} ahead)`, 'info');
    }
  }

  // #37 Weak walls dust-trickle notice
  for (const ww of floor.weakWalls ?? []) {
    if (ww.breached || ww.seen) continue;
    const cell = getTile(floor, ww.x, ww.y);
    if (!cell?.visible) continue;
    if (heroes.some((h) => Math.max(Math.abs(h.x - ww.x), Math.abs(h.y - ww.y)) <= 4)) {
      ww.seen = true;
      log('💨 Faint dust trickles from hairline cracks in the masonry nearby.', 'info');
    }
  }

  // #38 Campfire NPC greeting
  for (const cf of floor.campfires ?? []) {
    if (!cf.npc || cf.npc.greeted) continue;
    if (heroes.some((h) => Math.max(Math.abs(h.x - cf.x), Math.abs(h.y - cf.y)) <= 3)) {
      cf.npc.greeted = true;
      log(`🔥 ${cf.npc.name} (${cf.npc.title}) tends the hearth: "Rest by the embers, traveler — or trade if you have ${cf.npc.price}g for my ${cf.npc.offerItem.name}."`, 'info');
    }
  }

  // #39 Haunted echo-rooms
  for (const er of floor.echoRooms ?? []) {
    if (er.triggered) continue;
    const inside = heroes.some((h) => getTile(floor, h.x, h.y)?.roomId === er.roomId);
    if (!inside) continue;
    er.triggered = true;
    for (const echo of er.echoes) {
      const trapCell = getTile(floor, echo.trapX, echo.trapY);
      if (trapCell?.type === TileType.TrapHidden) {
        trapCell.type = TileType.TrapRevealed;
        trapCell.explored = true;
      }
      events.emit({ type: 'echo_replay', x: echo.x, y: echo.y, trapX: echo.trapX, trapY: echo.trapY, label: echo.label });
      log(`👻 A pale ${echo.label} flickers across the stones and falters at (${echo.trapX}, ${echo.trapY}), revealing a hidden trap!`, 'info');
    }
  }
}

/** #38: Apply hearth rest bonus when resting near a campfire. Returns extra HP healed. */
export function applyCampfireRestBonus(
  floor: DungeonFloor,
  hero: Hero,
  events: EventBus,
  log: (text: string, tone: 'info' | 'positive' | 'loot' | 'danger' | 'combat') => void
): number {
  const cf = floor.campfires?.find((c) => Math.max(Math.abs(hero.x - c.x), Math.abs(hero.y - c.y)) <= 2);
  if (!cf) return 0;

  let healed = 0;
  if (!cf.rested) {
    cf.rested = true;
    const hpBoost = Math.max(3, Math.round(hero.maxHp * 0.2));
    const actualHp = Math.min(hero.maxHp - hero.hp, hpBoost);
    hero.hp += actualHp;
    healed += actualHp;
    const oil = Math.round(addFuel(hero, 40));
    if (actualHp > 0) events.emit({ type: 'heal', targetId: hero.id, amount: actualHp, x: hero.x, y: hero.y });
    log(`🔥 You warm yourself by the hearth-alcove (+${actualHp} HP${oil > 0 ? `, +${oil} torch oil` : ''}).`, 'positive');
  }
  return healed;
}
