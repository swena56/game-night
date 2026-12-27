import { nudgeCompanyProps, placeCompanies } from './companies';
import { castOut } from './cast';
import { pactOf } from './affixData';
import { settleAbyssFloor } from './abyss';
import { arenaPlan } from './arenaPlans';
import { darkWalk, hangMissingSconces, MAX_DARK_WALK } from './lightPockets';
import { toughenLateFoes } from './lateFoes';
import { knob } from './tuning';
import { placeDarkness } from './spectral';
import { placeWayside } from './wayside';
import { placeDiscoveries } from './discoveries';
import { BIOMES, type ShapeId } from './biomes';
import { isPlanHall, routesOpen, pickPlan, planFloor, planRng, shapeContains, type FloorPlan } from './floorPlans';
import { placeWorks } from './regionMechanics';
import { bypassable, placeSituation } from './situations';
import { placeSleepers, quietWay } from './sleepers';
import { placeSetPieces } from './actions/setpieces';
import { placeTwinLevers } from './actions/party';
import { placeInscription } from './inscriptions';
import { placeSecretChamber } from './secretChambers';
import { placeRoomTemplate } from './roomTemplates';
import { claimedTiles, occupiedTiles, placeLandmark, placeRareEvents, placeRegionalScenes, storyTiles, placeStoryScenes } from './worldPlaces';
import {
  DIRS_4,
  TileType,
  type BarrelData,
  type ChallengeRoomData,
  type Chest,
  type DungeonFloor,
  type Enemy,
  type EnemyKind,
  type RegionId,
  type NpcQuest,
  type QuestKind,
  type FloorModifier,
  type GroundItem,
  type Item,
  type PuzzleData,
  type RoomRect,
  type SconceData,
  type ShopItem,
  type ShrineData,
  type TileCell,
  type TrapKind,
} from './types';

export const ALL_RINGS = [
  'ring_might',
  'ring_haste',
  'ring_furor',
  'ring_evasion',
  'ring_accuracy',
  'ring_regeneration',
  'ring_wealth',
  'ring_sharpshooting',
  'ring_energy',
] as const;

export const ALL_WANDS = [
  'wand_magic_missile',
  'wand_fireblast',
  'wand_frost',
  'wand_lightning',
  'wand_corruption',
  'wand_blast_wave',
  'wand_regrowth',
  'wand_warding',
  'wand_disintegration',
] as const;
import { placeRegionalFinds } from './expansionLoot';
import { hashSeed, SeededRNG } from './rng';
import { isPassable } from './fov';
import { crossRoomContains } from './roomShapes';
import { isArtifact, rollLoot, type LootSource } from './itemRarity';
import { ECONOMY, salePrice } from './economy';
import { merchantPlan, openShop, stallSpots } from './merchantStock';
import { placeSection4Features } from './section4Features';
import type { BranchId } from './types';
import { ALL_ELITE_AFFIXES, applyEliteAffix, createEnemyFromTemplate, createItemFromTemplate, FLOOR_MODIFIER_META, getRegionForDepth, REGION_META, rollChampionReward } from './content';
import {
  addRewardAlcoves,
  addSecretShortcuts,
  assignFeatures,
  carveCavern,
  planGrandHall,
  populateVariety,
  roomOpenings,
  varietyRng,
  type Alcove,
  tryBlock,
} from './variety';

export interface FloorValidationResult {
  valid: boolean;
  reason?: string;
}

function makeEmptyTiles(w: number, h: number, rng: SeededRNG): TileCell[] {
  const tiles: TileCell[] = new Array(w * h);
  for (let i = 0; i < tiles.length; i++) {
    tiles[i] = {
      type: TileType.Wall,
      visible: false,
      explored: false,
      fire: 0,
      toxicGas: 0,
      paralyticGas: 0,
      variant: rng.int(0, 3),
      roomId: -1,
    };
  }
  return tiles;
}

function setTile(tiles: TileCell[], w: number, x: number, y: number, type: TileType, roomId?: number) {
  const cell = tiles[y * w + x];
  cell.type = type;
  if (roomId !== undefined) cell.roomId = roomId;
}

function roomCenter(r: RoomRect): { x: number; y: number } {
  return {
    x: Math.floor(r.x + r.w / 2),
    y: Math.floor(r.y + r.h / 2),
  };
}

function roomsOverlap(a: RoomRect, b: RoomRect, pad = 1): boolean {
  return !(
    a.x + a.w + pad <= b.x ||
    b.x + b.w + pad <= a.x ||
    a.y + a.h + pad <= b.y ||
    b.y + b.h + pad <= a.y
  );
}

/**
 * Generates a deterministic dungeon floor for any depth 1..25 across all 5 regions.
 * Boss floors are depths 5 (Mire Sovereign), 10 (Vex), 15 (Ironclad Colossus), 20 (Sovereign Auric), and 25 (Vaelor).
 */
export function isBossDepth(depth: number, maxDepth = 25): boolean {
  if (maxDepth === 10) return depth === 3 || depth === 6 || depth === 10;
  if (depth > 25 && maxDepth <= 25) return false;
  return depth % 5 === 0;
}

/** How the last generateFloor call went (attempts used, whether it fell back); read by the floor validator sweep. */
export const lastFloorGen = { attempts: 0, fallback: false };

/**
 * TODO #3: shallow ledges along room walls and sunken basins in open floor. Only plain floor converts, so routes,
 * stairs and doors are unchanged; both tiles are walkable. A separate RNG keeps the rest of the layout's draws intact.
 */
export function placeElevation(floor: DungeonFloor, floorSeed: number): void {
  const rng = new SeededRNG(hashSeed(`${floorSeed}|elevation`));
  const { width, height, tiles } = floor;
  const at = (x: number, y: number) => (x >= 0 && y >= 0 && x < width && y < height ? tiles[y * width + x] : undefined);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const c = tiles[y * width + x];
      if (c.type !== TileType.Floor) continue;
      // story rooms keep their plain ground: scene props are placed on it
      if (c.roomId !== undefined && floor.rooms[c.roomId]?.story) continue;
      const r = rng.next();
      const wallSide = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at(x + dx, y + dy)?.type === TileType.Wall);
      if (wallSide) {
        if (r < 0.04) c.type = TileType.Ledge;
      } else if (r < 0.006) {
        let open = true;
        for (let dy = -1; dy <= 1 && open; dy++) for (let dx = -1; dx <= 1; dx++) if (at(x + dx, y + dy)?.type !== TileType.Floor) open = false;
        if (open) c.type = TileType.Basin;
      }
    }
  }
}

/**
 * TODO #4: destructible cover on plain floor, outside story rooms and clear of anything standing on a tile. Crates and
 * pillars need open ground all round; braziers sit against a wall with the floor running along it. Returns an undo, so
 * the caller can drop all of it when the layout fails validation.
 */
/** TODO #15: room kinds flora never grows in (their set pieces need plain ground). */
const FLORA_SKIP_KINDS: ReadonlySet<string> = new Set(['entrance', 'exit', 'shop', 'treasure', 'statue', 'elite_sanctum']);
/** TODO #15: tiles a puzzle or mechanism is built from; flora stays clear of them. */
const PUZZLE_TILES: ReadonlySet<TileType> = new Set([
  TileType.PushBlock, TileType.LeverOff, TileType.LeverOn, TileType.PressurePlate, TileType.CollapsingBridge,
  TileType.VaultGate, TileType.SealedDoor, TileType.Pedestal, TileType.PylonInactive, TileType.PylonActive,
  TileType.Barricade, TileType.DoorLocked, TileType.DoorSecret, TileType.BossExitLocked, TileType.StairsDown, TileType.StairsUp,
]);

/**
 * TODO #15: glowing fungus along room walls and the odd puff-shroom on open floor. Only plain floor outside story rooms
 * converts, and both tiles stay walkable, so routes are untouched.
 */
export function placeFlora(floor: DungeonFloor, floorSeed: number): void {
  const rng = new SeededRNG(hashSeed(`${floorSeed}|flora`));
  const { width, height, tiles } = floor;
  const at = (x: number, y: number) => (x >= 0 && y >= 0 && x < width && y < height ? tiles[y * width + x] : undefined);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const c = tiles[y * width + x];
      if (c.type !== TileType.Floor) continue;
      // ordinary rooms only, and never near a puzzle: its routes are built on plain floor
      const room = c.roomId !== undefined ? floor.rooms[c.roomId] : undefined;
      if (!room || room.story || FLORA_SKIP_KINDS.has(room.kind)) continue;
      let nearPuzzle = false;
      for (let dy = -2; dy <= 2 && !nearPuzzle; dy++) for (let dx = -2; dx <= 2; dx++) if (PUZZLE_TILES.has(at(x + dx, y + dy)?.type ?? TileType.Void)) nearPuzzle = true;
      if (nearPuzzle) continue;
      const r = rng.next();
      const wallSide = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at(x + dx, y + dy)?.type === TileType.Wall);
      if (wallSide) {
        if (r < 0.025) c.type = TileType.Fungus;
      } else if (r < 0.004) {
        c.type = TileType.PuffShroom;
      }
    }
  }
}

export function placeCovers(floor: DungeonFloor, floorSeed: number): () => void {
  const { width, height, tiles } = floor;
  const placed: number[] = [];
  // every tile something stands on or belongs to: any floor list of positioned objects, patrol routes, the prisoner
  const marked = new Set<number>();
  for (const v of Object.values(floor)) {
    const list: unknown[] = Array.isArray(v) ? v : v && typeof v === 'object' ? [v] : [];
    for (const o of list) {
      const p = o as { x?: unknown; y?: unknown; fx?: unknown; fy?: unknown } | null;
      if (p && typeof p.x === 'number' && typeof p.y === 'number') marked.add(p.y * width + p.x);
      // what hangs on a wall is used from the tile before it (fx, fy): a brazier there put a lamp out of reach
      if (p && typeof p.fx === 'number' && typeof p.fy === 'number') marked.add(p.fy * width + p.fx);
    }
  }
  for (const e of floor.enemies) for (const p of e.patrol ?? []) marked.add(p.y * width + p.x);
  const q = floor.questNpc;
  if (q?.prisonerX !== undefined && q.prisonerY !== undefined) marked.add(q.prisonerY * width + q.prisonerX);
  const at = (x: number, y: number) => (x >= 0 && y >= 0 && x < width && y < height ? tiles[y * width + x] : undefined);
  const passes: { type: TileType; chance: number; wall: boolean; tag: string; regions?: RegionId[] }[] = [
    { type: TileType.Crate, chance: 0.03, wall: false, tag: 'crate' },
    { type: TileType.Pillar, chance: 0.02, wall: false, tag: 'pillar' },
    { type: TileType.Brazier, chance: 0.012, wall: true, tag: 'brazier' },
    // TODO #19: mirror pillars, caves and metropolis only
    { type: TileType.Mirror, chance: 0.01, wall: false, tag: 'mirror', regions: ['caves', 'metropolis'] },
  ];
  for (const pass of passes) {
    if (pass.regions && !pass.regions.includes(floor.region)) continue;
    const rng = new SeededRNG(hashSeed(`${floorSeed}|cover|${pass.tag}`));
    for (let y = 2; y < height - 2; y++) {
      for (let x = 2; x < width - 2; x++) {
        const c = tiles[y * width + x];
        if (c.type !== TileType.Floor) continue;
        if (c.roomId !== undefined && floor.rooms[c.roomId]?.story) continue;
        if (!(rng.next() < pass.chance) || marked.has(y * width + x)) continue;
        let ok = true;
        if (pass.wall) {
          // on a room's edge: a full wall run on one side, and plain floor across the room behind it, so the brazier
          // never narrows a corridor or cuts a route
          const run = (dx: number, dy: number, t: TileType) => {
            for (let k = -1; k <= 1; k++) {
              const px = dx ? x + dx : x + k;
              const py = dy ? y + dy : y + k;
              if (at(px, py)?.type !== t) return false;
            }
            return true;
          };
          const edges: [number, number][] = [[0, -1], [0, 1], [-1, 0], [1, 0]];
          ok = edges.some(([dx, dy]) => run(dx, dy, TileType.Wall) && run(-dx, -dy, TileType.Floor));
        } else {
          for (let dy = -1; dy <= 1 && ok; dy++) for (let dx = -1; dx <= 1; dx++) if (at(x + dx, y + dy)?.type !== TileType.Floor) ok = false;
        }
        if (!ok) continue;
        c.type = pass.type;
        placed.push(y * width + x);
      }
    }
  }
  return () => {
    for (const i of placed) tiles[i].type = TileType.Floor;
  };
}

export function generateFloor(
  depth: number,
  floorSeed: number,
  difficulty: 'normal' | 'hard',
  allocId: () => string,
  maxDepth = 25,
  perilous = false,
  partySize = 1,
  /** Hearth-unlocked set pieces this run may draw (round 2 phase 4); none for daily and shared-seed runs. */
  extraEncounters: readonly string[] = [],
  /**
   * Competitive matches pass chambers: false (no hidden reliquaries or lairs in a fair hunt). Co-op passes
   * sideStairs: false: only solo runs can enter a side branch, and there they would lead to the ordinary next floor.
   * plans: false lays the floor out the classic way, without the region's great halls (tests that pin a layout, A/B runs).
   * cast is the run's seed: some creatures and set pieces sit that run out (cast.ts). Left out, everything may appear.
   */
  opts: { chambers?: boolean; sideStairs?: boolean; plans?: boolean; cast?: string; lessons?: boolean } = {}
): DungeonFloor {
  const isBossFloor = isBossDepth(depth, maxDepth);
  for (let attempt = 0; attempt < 12; attempt++) {
    const rng = new SeededRNG((floorSeed + attempt * 7919) >>> 0);
    const floor = isBossFloor
      ? generateBossFloor(depth, rng, difficulty, allocId, maxDepth, floorSeed)
      : generateStandardFloor(depth, rng, difficulty, allocId, perilous, partySize, (floorSeed + attempt * 7919) >>> 0, rollFloorModifier(floorSeed, depth, perilous || depth > 25) ?? null, extraEncounters, opts.chambers !== false && opts.plans !== false, opts.cast, opts.lessons !== false);

    const check = validateFloor(floor, maxDepth);
    if (check.valid) {
      floor.seed = floorSeed;
      if (difficulty === 'hard') floor.hard = true;
      if (isBossFloor && opts.chambers !== false && depth < maxDepth && !isBossDepth(depth + 1, maxDepth)) {
        // #2628: the short way down, beside the ordinary stairs behind the same locked door
        const short = { x: floor.exit.x + 2, y: floor.exit.y };
        if (floor.tiles[short.y * floor.width + short.x]?.type === TileType.Floor) {
          floor.tiles[short.y * floor.width + short.x].type = TileType.StairsDown;
          floor.perilousStairs = short;
          floor.regionExit = true;
        }
      }
      if (!isBossFloor) {
        addPerilousStairs(floor, floorSeed, maxDepth);
        placeWorld(floor, floorSeed, allocId, difficulty, maxDepth, opts.chambers !== false);
        placeElevation(floor, floorSeed);
        // flora and cover share the chambers gate: competitive matches keep their fair, unchanged maps (TODO #4, #15)
        if (opts.chambers !== false) {
          placeFlora(floor, floorSeed);
          const undoCovers = placeCovers(floor, floorSeed);
          if (!validateFloor(floor, maxDepth).valid) undoCovers();
          orUndo(floor, maxDepth, () => nudgeCompanyProps(floor, floorSeed));
        }
        // Phase 6 §5: the stamps above come after the check, and a story scene could fence off an item or a
        // landmark force a lava crossing (VG-205, VG-270…). Check again; a failing layout moves to the next attempt.
        if (!validateFloor(floor, maxDepth).valid) continue;
      }
      lastFloorGen.attempts = attempt + 1;
      lastFloorGen.fallback = false;
      finalizeFloorLoot(floor, depth, floorSeed, maxDepth, opts.chambers !== false);
      if (!isBossFloor && opts.chambers !== false) {
        placeLinkedFeatures(floor);
        placeSection4Features(floor, floorSeed, allocId, difficulty, maxDepth, undefined, (f) => validateFloor(f, maxDepth).valid, opts.sideStairs !== false);
        placeLateScenes(floor, floorSeed, allocId, maxDepth, partySize);
        thinHealing(floor, floorSeed, partySize);
        placeDarkness(floor, floorSeed, allocId);
        hangMissingSconces(floor);
        placeDiscoveries(floor, floorSeed, allocId, (f) => validateFloor(f, maxDepth).valid);
        // the room that asks for the dark chooses first: the other late rooms make do with what is left
        orUndo(floor, maxDepth, () => placeSleepers(floor, floorSeed, allocId));
        orUndo(floor, maxDepth, () => placeSituation(floor, floorSeed, allocId), quietWay);
        if (opts.plans !== false) orUndo(floor, maxDepth, () => placeWorks(floor, floorSeed), (f) => cellarOpen(f) && quietWay(f));
        // the rooms placed since put lamps out and close short ways
        hangMissingSconces(floor);
        if (darkWalk(floor).steps > MAX_DARK_WALK) continue;
        if (floor.plan) {
          if (!routesOpen(floor)) continue;
          // the rooms by the stairs can be anyone's on these layouts: whoever is that close is asleep
          for (const e of floor.enemies) if (!e.isBoss && !e.isAlly && e.aiState === 'wandering' && Math.max(Math.abs(e.x - floor.entrance.x), Math.abs(e.y - floor.entrance.y)) <= 5) e.aiState = 'sleeping';
        }
      }
      if (depth > 25) applyEndlessFloorLayer(floor, floorSeed, allocId);
      if (!isBossFloor && opts.chambers !== false) floor.heartNote = pickFloorHeart(floor, floorSeed);
      return floor;
    }
  }
  lastFloorGen.attempts = 12;
  lastFloorGen.fallback = true;
  const rng = new SeededRNG(floorSeed ^ 0x55aa55aa);
  return finalizeFloorLoot(
    isBossFloor ? generateBossFloor(depth, rng, difficulty, allocId, maxDepth, floorSeed) : generateLinearFallbackFloor(depth, rng, difficulty, allocId),
    depth,
    floorSeed,
    maxDepth,
    opts.chambers !== false
  );
}

/** #40: Generate a 2-floor side-branch sub-depth with higher risk and a guaranteed relic reward on sub-floor 2. */
export function generateBranchFloor(
  entryDepth: number,
  subFloor: 1 | 2,
  branchId: BranchId,
  branchName: string,
  floorSeed: number,
  difficulty: 'normal' | 'hard',
  allocId: () => string,
  maxDepth = 25
): DungeonFloor {
  let effectiveDepth = Math.max(2, Math.min(maxDepth - 1, entryDepth + subFloor));
  // a branch holds an elite, never the region's guardian: that would spoil the real fight and pay its trophy twice
  if (isBossDepth(effectiveDepth, maxDepth)) effectiveDepth -= 1;
  const floor = generateFloor(effectiveDepth, floorSeed, difficulty, allocId, maxDepth, true, 1, [], { chambers: true });
  delete floor.branchStairs;
  delete floor.perilousStairs;
  floor.branch = {
    branchId,
    name: branchName,
    subFloor,
    entryDepth,
    returnDepth: Math.min(maxDepth, entryDepth + 1),
  };

  // Higher risk: add an extra elite guardian
  const rng = new SeededRNG(hashSeed(`${floorSeed}|branch_elite`));
  const nonEntrance = floor.rooms.filter((r) => r.kind === 'standard');
  if (nonEntrance.length > 0) {
    const r = rng.pick(nonEntrance);
    const sx = r.x + Math.floor(r.w / 2);
    const sy = r.y + Math.floor(r.h / 2);
    const cell = floor.tiles[sy * floor.width + sx];
    if (cell && isPassable(cell.type) && !floor.enemies.some((e) => e.x === sx && e.y === sy)) {
      const region = getRegionForDepth(effectiveDepth);
      const table = region === 'sewers' ? ['gnoll', 'crab'] : region === 'prison' ? ['skeleton', 'prison_guard'] : region === 'caves' ? ['brute', 'shaman'] : ['dwarf_ghoul', 'dwarf_warlock'];
      const elite = createEnemyFromTemplate(rng.pick(table) as EnemyKind, allocId(), sx, sy, difficulty);
      applyEliteAffix(elite, rng.pick(ALL_ELITE_AFFIXES));
      elite.name = `Undercroft ${elite.name}`;
      floor.enemies.push(elite);
    }
  }

  // Sub-floor 2 guarantees a relic pedestal near the exit
  if (subFloor === 2) {
    const exitRoom = floor.rooms.find((r) => floor.exit.x >= r.x && floor.exit.x < r.x + r.w && floor.exit.y >= r.y && floor.exit.y < r.y + r.h);
    let rx = floor.exit.x;
    let ry = floor.exit.y;
    if (exitRoom) {
      for (let y = exitRoom.y; y < exitRoom.y + exitRoom.h; y++) {
        for (let x = exitRoom.x; x < exitRoom.x + exitRoom.w; x++) {
          if (x === floor.exit.x && y === floor.exit.y) continue;
          const t = floor.tiles[y * floor.width + x];
          if (t && t.type === TileType.Floor) {
            rx = x;
            ry = y;
            t.type = TileType.Pedestal;
            break;
          }
        }
        if (rx !== floor.exit.x || ry !== floor.exit.y) break;
      }
    }
    floor.branch.relicPos = { x: rx, y: ry };
    floor.branch.relicClaimed = false;
  }

  return floor;
}

/**
 * Inventory overhaul: loose gear scattered on the floor is thinned (it buried the backpack: ~90 weapons, armours,
 * rings and wands a run), then every piece of gear the floor holds rolls its tier for where it lies. Uses its own
 * RNG, so the layout and enemies of a seed are unchanged.
 */
export const SCATTER_KEEP = { gear: 0.6, ring: 0.6, wand: 1 };

/** Share of loose rings that carry a curse and a pact. */
const CURSED_RINGS = 0.25;

export function finalizeFloorLoot(floor: DungeonFloor, depth: number, floorSeed: number, maxDepth = 25, roads = true): DungeonFloor {
  if (roads) toughenLateFoes(floor, depth, maxDepth); // `roads` is off in competitive matches
  const scattered = new Set(floor.groundItems.filter((g) => g.scatter));
  const thin = new SeededRNG(hashSeed(`${floorSeed}|thin-loot`));
  floor.groundItems = floor.groundItems.filter((g) => {
    if (!g.scatter) return true;
    delete g.scatter;
    const c = g.item.category;
    // wands are a delver's ranged answer (strong bots lost late fights without them); rings were the redundant pile
    const share = roads ? ECONOMY.scatter : SCATTER_KEEP;
    const keep = c === 'weapon' || c === 'armor' ? share.gear : c === 'ring' ? share.ring : c === 'wand' ? share.wand : 1;
    return thin.next() < keep;
  });
  if (roads) thinChests(floor, new SeededRNG(hashSeed(`${floorSeed}|thin-chests`)));
  // Echoes of the Depths: some finds are the region's own, in place of the usual ones
  if (roads) placeRegionalFinds(floor, floorSeed);
  // two finds on one floor are seldom the same thing twice
  const seen = new Set<string>();
  if (!roads) floor.classicGear = true;
  // a loose ring is sometimes cursed, and says so. Its own stream: nothing else on the floor moves
  if (roads) {
    const hex = new SeededRNG(hashSeed(`${floorSeed}|cursed-rings`));
    for (const g of floor.groundItems) if (g.item.category === 'ring' && !g.item.questId && !g.item.rarity && hex.chance(CURSED_RINGS)) g.item.cursed = true;
  }
  const roll = (item: Item | undefined, source: LootSource) => {
    if (item) rollLoot(item, depth, source, floorSeed, { seen, classic: !roads });
  };
  for (const g of floor.groundItems) roll(g.item, 'floor');
  // economy overhaul: deep floors stop littering plain gear nobody wears; most of it turns up as the coin it was worth
  if (depth >= ECONOMY.clutter.fromDepth) {
    for (const g of floor.groundItems) {
      const c = g.item.category;
      if (!scattered.has(g) || (c !== 'weapon' && c !== 'armor') || g.item.rarity !== 'common' || !thin.chance(ECONOMY.clutter.toGold) || pactOf(g.item)) continue;
      g.item = createItemFromTemplate('gold', g.item.id, { quantity: Math.max(15, salePrice({ ...g.item, identified: true })) });
    }
  }
  if (depth >= ECONOMY.looseUpgrades.fromDepth) {
    for (const g of floor.groundItems) {
      if (g.item.templateId === 'scroll_upgrade' && thin.chance(ECONOMY.looseUpgrades.toGold)) g.item = createItemFromTemplate('gold', g.item.id, { quantity: ECONOMY.looseUpgrades.purse });
    }
  }
  for (const c of floor.chests) for (const it of c.items) roll(it, c.locked || c.cursed ? 'vault' : 'chest');
  for (const e of floor.enemies) for (const it of e.carriedItems ?? []) roll(it, 'chest');
  roll(floor.questNpc?.rewardWeapon, 'reward');
  roll(floor.questNpc?.rewardArmor, 'reward');
  for (const r of floor.rituals ?? []) roll(r.reward, 'reward');
  roll(floor.explorer?.reward, 'reward');
  for (const c of floor.challengeRooms ?? []) roll(c.rewardItem, c.championId ? 'champion' : 'vault');
  placeMerchant(floor, floorSeed, maxDepth, roads);
  return floor;
}

/**
 * Economy round 2: an ordinary chest gave a ring and a wand on nearly every floor, about fifty a run, most of them the
 * third copy of something. Some now hold supplies instead, some hold less, and deep piles are smaller. A chest is never
 * left empty, and locked, cursed and early ones are as they were. Its own stream: nothing else on the floor moves.
 */
function thinChests(floor: DungeonFloor, rng: SeededRNG): void {
  const t = ECONOMY.chests;
  if (floor.depth >= t.goldFrom) {
    for (const it of [...floor.groundItems.map((g) => g.item), ...floor.chests.flatMap((c) => c.items)]) {
      if (it.templateId === 'gold') it.quantity = Math.max(5, Math.round(it.quantity * t.gold));
    }
  }
  if (floor.depth < t.fromDepth) return;
  // a statue's enchanted blade stood on one floor in three, the commonest loose Rare of all: some now guard supplies
  for (const g of floor.groundItems) {
    if (g.item.category !== 'weapon' || !g.item.enchant || g.item.questId || isArtifact(g.item)) continue;
    const room = floor.rooms.find((r) => g.x >= r.x && g.x < r.x + r.w && g.y >= r.y && g.y < r.y + r.h);
    if (room?.kind === 'statue' && !rng.chance(t.statue)) g.item = createItemFromTemplate(rng.pick(CHEST_SUPPLIES), g.item.id);
  }
  for (const c of floor.chests) {
    if (c.locked || c.cursed) continue;
    for (const it of [...c.items]) {
      const keep = it.category === 'ring' ? t.keep.ring : it.category === 'wand' ? t.keep.wand : it.category === 'weapon' || it.category === 'armor' ? t.keep.gear : 1;
      if (isArtifact(it) || it.questId || rng.chance(keep)) continue;
      const at = c.items.indexOf(it);
      if (c.items.length > 1 && !rng.chance(t.supplies)) c.items.splice(at, 1);
      else c.items[at] = createItemFromTemplate(rng.pick(CHEST_SUPPLIES), it.id);
    }
  }
}
/** What a chest holds in place of a spare trinket: things that are used up. */
const CHEST_SUPPLIES = ['oil_flask', 'ration', 'potion_healing', 'vigil_candle', 'scroll_identify', 'smoke_bomb', 'seed_sungrass'];

/**
 * Economy overhaul: open the floor's shop. Fixed shops use the room the generator set aside; a merchant on the road (and
 * a short expedition's) sets up in a plain, empty chamber. Stalls never block a step, so the checked layout stands.
 */
function placeMerchant(floor: DungeonFloor, floorSeed: number, maxDepth: number, roads: boolean): void {
  let room = floor.rooms.find((r) => r.kind === 'shop');
  const plan = merchantPlan(floor.depth, floorSeed, maxDepth, roads);
  if (room) {
    openShop(floor, room, floorSeed, plan?.kind ?? 'quartermaster', false);
    return;
  }
  if (!plan || isBossDepth(floor.depth, maxDepth)) return;
  const taken = occupiedTiles(floor);
  const reach = new Set(collectReachable(floor.tiles, floor.width, floor.height, floor.entrance.x, floor.entrance.y, false).map((p) => p.y * floor.width + p.x));
  const inRoom = (r: RoomRect, p: { x: number; y: number }) => p.x >= r.x && p.y >= r.y && p.x < r.x + r.w && p.y < r.y + r.h;
  const busy = new Set([...(floor.ambushes ?? []), ...(floor.rituals ?? []), ...(floor.encounters ?? []), ...(floor.vignettes ?? []), ...(floor.guttering ? [floor.guttering] : [])].map((a) => a.roomId));
  const stairs = [floor.entrance, floor.exit];
  const company = [...(floor.questNpc ? [floor.questNpc] : []), ...(floor.explorer ? [floor.explorer] : []), ...(floor.shrines ?? [])];
  const blocked = new Set([...floor.tiles.keys()].filter((i) => taken.has(i) || !reach.has(i)));
  const foesIn = (r: RoomRect) => floor.enemies.filter((e) => inRoom(r, e));
  const plain = floor.rooms
    .filter((r) => r.kind === 'standard' && r.feature !== 'nest' && !r.template && !r.landmark && !r.story && !busy.has(r.id) && !stairs.some((p) => inRoom(r, p)))
    .map((r) => ({ r, spots: stallSpots(floor, r, blocked, true).length, foes: foesIn(r), bare: !r.feature && !company.some((p) => inRoom(r, p)) }))
    .filter((c) => c.spots >= 4 && !c.foes.some((e) => e.isBoss || e.isElite || e.carriedItems?.length));
  // an empty, roomy, bare chamber first; failing that one with foes, one with a feature or company, and last a cramped one
  const roomy = plain.filter((c) => c.spots >= 8);
  const best = [
    roomy.filter((c) => c.bare && !c.foes.length), roomy.filter((c) => c.bare), roomy.filter((c) => !c.foes.length), roomy,
    plain.filter((c) => !c.foes.length), plain,
  ].find((l) => l.length);
  if (!best) return;
  const pick = new SeededRNG(hashSeed(`${floorSeed}|merchant|room`));
  const chosen = pick.pick(best);
  room = chosen.r;
  // nobody trades with a gnoll at their elbow: foes in the way are put in other rooms, never near the way in
  const away: { x: number; y: number }[] = [];
  if (chosen.foes.length) {
    for (const r of floor.rooms) {
      if (r === room || (r.kind !== 'standard' && r.kind !== 'exit')) continue;
      for (const s of stallSpots(floor, r, blocked, true)) if (Math.abs(s.x - floor.entrance.x) + Math.abs(s.y - floor.entrance.y) > 10) away.push(s);
    }
    if (away.length < chosen.foes.length) return;
    pick.shuffle(away);
    chosen.foes.forEach((e, n) => Object.assign(e, away[n]));
  }
  room.kind = 'shop';
  openShop(floor, room, floorSeed, plan.kind, plan.wandering, blocked, true);
}

/**
 * Guaranteed-valid linear room fallback for non-boss floors (fixes #2576 bug where
 * failed standard floors fell back to generateBossFloor).
 */
function generateLinearFallbackFloor(
  depth: number,
  rng: SeededRNG,
  difficulty: 'normal' | 'hard',
  allocId: () => string
): DungeonFloor {
  const region = getRegionForDepth(depth);
  const width = 32;
  const height = 16;
  const tiles = makeEmptyTiles(width, height, rng);
  const rooms: RoomRect[] = [];
  const specs: { x: number; y: number; w: number; h: number; kind: RoomRect['kind'] }[] = [
    { x: 2, y: 5, w: 5, h: 6, kind: 'entrance' },
    { x: 9, y: 4, w: 5, h: 8, kind: 'standard' },
    { x: 16, y: 5, w: 5, h: 6, kind: 'standard' },
    { x: 23, y: 4, w: 6, h: 8, kind: 'exit' },
  ];
  for (let i = 0; i < specs.length; i++) {
    const r: RoomRect = { id: i, ...specs[i] };
    rooms.push(r);
    for (let y = r.y; y < r.y + r.h; y++) {
      for (let x = r.x; x < r.x + r.w; x++) {
        setTile(tiles, width, x, y, TileType.Floor, r.id);
      }
    }
  }
  for (let i = 0; i < rooms.length - 1; i++) {
    const xStart = rooms[i].x + rooms[i].w;
    const xEnd = rooms[i + 1].x;
    for (let x = xStart; x < xEnd; x++) {
      setTile(tiles, width, x, 7, x === xStart ? TileType.DoorClosed : TileType.Floor, -1);
    }
  }
  const entrance = roomCenter(rooms[0]);
  const exit = roomCenter(rooms[rooms.length - 1]);
  setTile(tiles, width, entrance.x, entrance.y, TileType.StairsUp, rooms[0].id);
  setTile(tiles, width, exit.x, exit.y, TileType.StairsDown, rooms[rooms.length - 1].id);
  const fallbackKind: Record<typeof region, EnemyKind> = {
    sewers: 'rat',
    prison: 'skeleton',
    caves: 'bat',
    metropolis: 'dwarf_ghoul',
    halls: 'succubus',
  };
  const enemies: Enemy[] = [
    createEnemyFromTemplate(fallbackKind[region], allocId(), 11, 7, difficulty),
    createEnemyFromTemplate(fallbackKind[region], allocId(), 18, 7, difficulty),
  ];
  return {
    depth,
    region,
    width,
    height,
    tiles,
    rooms,
    entrance,
    exit,
    enemies,
    groundItems: [
      { x: 11, y: 6, item: createItemFromTemplate('ration', allocId()) },
      { x: 18, y: 8, item: createItemFromTemplate('potion_healing', allocId()) },
    ],
    chests: [],
    shopItems: [],
    bossDefeated: false,
    bossAwakened: false,
    torches: [
      { x: 2, y: 5 },
      { x: 9, y: 4 },
      { x: 16, y: 5 },
      { x: 23, y: 4 },
    ],
    seed: 0,
  };
}

/** Backward-compatible alias for Floor 1–5 callers/tests. */
export const generateSewerFloor = generateFloor;

/**
 * A guardian's health on its own floor, over its template (which matches use as it is). Every attack that matters is
 * warned now (encounter.ts), so a fight has to last long enough for the warnings to be the fight. Measured on full runs:
 * without it a hero who read the marks left floors 5-20 with over 85% health (scripts/bossLab.ts, balance-report.md).
 */
export const GUARDIAN_VIGOR: Partial<Record<EnemyKind, number>> = {
  mire_sovereign: 1.35, razor_phantom: 1.6, ironclad_colossus: 1.5, sovereign_auric: 1.25, vaelor: 1.4,
};

/**
 * How much harder a guardian hits on its own floor, over its template: about as hard as the ordinary foes of the floors
 * just above it do (lateFoes.ts). They had been left behind, so Sovereign Auric's blow was lighter than a City guard's.
 * It is no answer on its own: guardians were harmless because they spent nine turns in ten not striking (docs/descent-1.3.md).
 * The Mire Sovereign, met on floor 5, keeps its template; Auric gets least, since that fight is the hardest with the torch out.
 */
export const GUARDIAN_MIGHT: Partial<Record<EnemyKind, number>> = { razor_phantom: 1.15, ironclad_colossus: 1.35, sovereign_auric: 1.05, vaelor: 1.3 };

function generateBossFloor(
  depth: number,
  rng: SeededRNG,
  difficulty: 'normal' | 'hard',
  allocId: () => string,
  maxDepth = 25,
  /** Picks the arena's plan of cover (arenaPlans.ts). */
  floorSeed = 0
): DungeonFloor {
  const region = getRegionForDepth(depth);
  const meta = REGION_META[region];
  const cycleDepth = depth > 25 ? ((depth - 1) % 25) + 1 : depth;
  const endless = depth > 25;
  const width = 27;
  const height = 27;
  const tiles = makeEmptyTiles(width, height, rng);
  const rooms: RoomRect[] = [];

  // Entrance vestibule at top
  const entRoom: RoomRect = { id: 0, x: 11, y: 2, w: 5, h: 4, kind: 'entrance' };
  rooms.push(entRoom);
  for (let y = entRoom.y; y < entRoom.y + entRoom.h; y++) {
    for (let x = entRoom.x; x < entRoom.x + entRoom.w; x++) {
      setTile(tiles, width, x, y, TileType.Floor, entRoom.id);
    }
  }

  // Distinct per-boss arena shapes (#2576)
  const arena: RoomRect =
    cycleDepth === 20
      ? { id: 1, x: 7, y: 8, w: 13, h: 13, kind: 'boss' } // Sovereign Auric: elongated royal throne hall
      : { id: 1, x: 5, y: 8, w: 17, h: 13, kind: 'boss' };
  rooms.push(arena);
  for (let y = arena.y; y < arena.y + arena.h; y++) {
    for (let x = arena.x; x < arena.x + arena.w; x++) {
      const dx = Math.abs(x - 13);
      const dy = Math.abs(y - 14);
      if (cycleDepth === 10 || cycleDepth === 20) {
        // Vex rectangular prison courtyard & Sovereign Auric rectangular throne hall
        setTile(tiles, width, x, y, TileType.Floor, arena.id);
      } else if (cycleDepth === 5) {
        // Mire Sovereign rounded sewer cistern
        if (dx * dx * 0.8 + dy * dy > 56) continue;
        setTile(tiles, width, x, y, TileType.Floor, arena.id);
      } else {
        // The Ironclad Colossus & Vaelor octagonal arena
        if (dx + dy > 12) continue;
        setTile(tiles, width, x, y, TileType.Floor, arena.id);
      }
    }
  }

  // Corridor from entrance to arena with a door
  setTile(tiles, width, 13, 6, TileType.Floor, -1);
  setTile(tiles, width, 13, 7, TileType.DoorClosed, -1);

  // Region-styled cover pillars & Boss Arena mechanics
  for (const [px, py] of arenaPlan(depth, floorSeed)) {
    setTile(tiles, width, px, py, cycleDepth === 20 ? TileType.Statue : TileType.Pillar, arena.id);
  }

  // Floor 5 (Mire Sovereign): a drain valve either side; each empties its half of the cistern (pullArenaValve)
  if (cycleDepth === 5) for (const [vx, vy] of [[7, 13], [19, 15]]) setTile(tiles, width, vx, vy, TileType.LeverOff, arena.id);

  // Floor 15 (Ironclad Colossus): 4 corner Crystal Pylons!
  if (cycleDepth === 15) {
    for (const [px, py] of [[7, 11], [19, 11], [7, 17], [19, 17]]) {
      setTile(tiles, width, px, py, TileType.PylonInactive, arena.id);
    }
  }

  if (region === 'prison') {
    for (let x = 8; x <= 18; x += 2) {
      for (let y = 10; y <= 18; y += 4) {
        const cell = tiles[y * width + x];
        if (cell.type === TileType.Floor && rng.chance(0.45)) {
          cell.type = TileType.TrapRevealed;
          cell.trap = { kind: rng.pick(['fire', 'poison_dart', 'chilling']), triggered: false };
        }
      }
    }
  } else if (region === 'halls') {
    // Floor 25 (Vaelor): Lava moat ring with 4 cardinal obsidian bridges!
    for (let y = 10; y <= 18; y++) {
      for (let x = 8; x <= 18; x++) {
        const onRing = (x === 8 || x === 18 || y === 10 || y === 18) && !(x === 13 || y === 14);
        if (onRing && tiles[y * width + x].type === TileType.Floor) {
          setTile(tiles, width, x, y, TileType.Lava, arena.id);
        }
      }
    }
  } else {
    const liquid = TileType.Water;
    for (let x = 7; x <= 19; x++) {
      if (tiles[14 * width + x].type === TileType.Floor && Math.abs(x - 13) > 1 && rng.chance(0.65)) {
        setTile(tiles, width, x, 14, liquid, arena.id);
      }
    }
    for (let y = 10; y <= 18; y++) {
      if (tiles[y * width + 11].type === TileType.Floor && rng.chance(0.35)) {
        setTile(tiles, width, 11, y, liquid, arena.id);
      }
      if (tiles[y * width + 15].type === TileType.Floor && rng.chance(0.35)) {
        setTile(tiles, width, 15, y, liquid, arena.id);
      }
    }
  }

  if (region === 'sewers') {
    for (const [gx, gy] of [[8, 12], [8, 16], [18, 12], [18, 16], [11, 5], [15, 5]]) {
      if (tiles[gy * width + gx].type === TileType.Floor) {
        setTile(tiles, width, gx, gy, gy === 5 ? TileType.Grass : TileType.HighGrass, gy === 5 ? entRoom.id : arena.id);
      }
    }
  } else if (region === 'caves') {
    for (const [cx, cy] of [[6, 10], [20, 10], [6, 18], [20, 18]]) {
      if (tiles[cy * width + cx].type === TileType.Floor) {
        setTile(tiles, width, cx, cy, TileType.Crystal, arena.id);
      }
    }
  }

  // Exit room at south (locked until boss is defeated)
  const exitRoom: RoomRect = { id: 2, x: 11, y: 22, w: 5, h: 3, kind: 'exit' };
  rooms.push(exitRoom);
  for (let y = exitRoom.y; y < exitRoom.y + exitRoom.h; y++) {
    for (let x = exitRoom.x; x < exitRoom.x + exitRoom.w; x++) {
      setTile(tiles, width, x, y, TileType.Floor, exitRoom.id);
    }
  }
  setTile(tiles, width, 13, 21, TileType.BossExitLocked, -1);

  const entrance = { x: 13, y: 3 };
  const exit = { x: 13, y: 23 };
  setTile(tiles, width, entrance.x, entrance.y, TileType.StairsUp, entRoom.id);
  setTile(tiles, width, exit.x, exit.y, !endless && depth === 25 ? TileType.Pedestal : TileType.StairsDown, exitRoom.id);

  const enemies: Enemy[] = [
    createEnemyFromTemplate(meta.bossKind, allocId(), 13, 17, difficulty),
  ];
  let abyssalEchoTrait: import('./types').AbyssalEchoTraitId | undefined;
  {
    // a short run's hero reaches its guardians with half the gear, so they get half the extra health and might
    const extra = (GUARDIAN_VIGOR[meta.bossKind] ?? 1) - 1;
    const boss = enemies[0];
    boss.hp = boss.maxHp = Math.round(boss.maxHp * (1 + (maxDepth >= 25 ? extra : extra / 2)) * knob('bossHealth'));
    const harder = (GUARDIAN_MIGHT[meta.bossKind] ?? 1) - 1;
    const might = 1 + (maxDepth >= 25 ? harder : harder / 2);
    boss.minDmg = Math.round(boss.minDmg * might);
    boss.maxDmg = Math.round(boss.maxDmg * might);
    if (endless) {
      const cycle = Math.floor((depth - 26) / 25) + 1;
      boss.name = cycle >= 2 ? `Abyssal ${boss.name}` : `Echo of ${boss.name}`;
      abyssalEchoTrait = rng.pick(['echo_tide', 'echo_eclipse', 'echo_overclock', 'echo_tithe'] as const);
      boss.abyssalEchoTrait = abyssalEchoTrait;
      if (abyssalEchoTrait === 'echo_overclock') {
        boss.dr += 2;
        boss.moveSpeed = Math.min(1.3, boss.moveSpeed + 0.15);
      }
      boss.maxLvl = Math.max(boss.maxLvl, depth + 8);
      boss.exp = Math.round(boss.exp * (1 + cycle * 0.3));
    }
  }

  if (cycleDepth === 25) {
    // Vaelor's attendant: half a Cinder Talon. At full strength it did three times Vaelor's own damage to a hero.
    const talon = createEnemyFromTemplate('burning_fist', allocId(), 10, 16, difficulty);
    talon.hp = talon.maxHp = Math.round(talon.maxHp * 0.5);
    talon.minDmg = Math.round(talon.minDmg * 0.45);
    talon.maxDmg = Math.round(talon.maxDmg * 0.45);
    if (endless) talon.maxLvl = Math.max(talon.maxLvl, depth + 6);
    enemies.push(talon);
  }

  const groundItems: GroundItem[] = [
    { x: 12, y: 4, item: createItemFromTemplate('seed_earthroot', allocId()) },
    { x: 14, y: 4, item: createItemFromTemplate('potion_healing', allocId()) },
  ];

  if (!endless && depth === maxDepth) {
    groundItems.push({
      x: exit.x,
      y: exit.y,
      item: createItemFromTemplate('amulet_of_yendor', allocId(), { identified: true }),
    });
  }

  const torches = [
    { x: 11, y: 2 },
    { x: 15, y: 2 },
    { x: 9, y: 10 },
    { x: 17, y: 10 },
    { x: 9, y: 18 },
    { x: 17, y: 18 },
  ];

  return {
    depth,
    region,
    width,
    height,
    tiles,
    rooms,
    entrance,
    exit,
    enemies,
    groundItems,
    chests: [],
    shopItems: [],
    bossDefeated: false,
    bossAwakened: false,
    torches,
    sconces: bossArenaSconces(tiles, width, arena, allocId),
    ...(abyssalEchoTrait ? { abyssalEchoTrait } : {}),
    seed: 0,
  };
}

/**
 * Round 2 boss scripts: four lit sconces on the arena's side walls, a third of the way in from top and bottom. Vex
 * snuffs them (relight them to pin him), and in Vaelor's eclipse they are the only light. No rng draws, so boss
 * floors keep their seeds.
 */
function bossArenaSconces(tiles: TileCell[], width: number, arena: RoomRect, allocId: () => string): SconceData[] {
  const out: SconceData[] = [];
  for (const y of [arena.y + Math.floor(arena.h / 3), arena.y + arena.h - 1 - Math.floor(arena.h / 3)]) {
    // left wall: first floor tile from the left; right wall: first from the right
    for (const dir of [1, -1]) {
      let x = dir === 1 ? arena.x - 1 : arena.x + arena.w;
      for (let i = 0; i < arena.w + 2; i++, x += dir) {
        const t = tiles[y * width + x];
        const prev = tiles[y * width + x - dir];
        if (t && t.type === TileType.Floor && t.roomId === arena.id && prev && prev.type === TileType.Wall) {
          out.push({ id: allocId(), x: x - dir, y, fx: x, fy: y, lit: true, roomId: arena.id });
          break;
        }
      }
    }
  }
  return out;
}

const DIRS_8_LOCAL: [number, number][] = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];

function generateStandardFloor(
  depth: number,
  rng: SeededRNG,
  difficulty: 'normal' | 'hard',
  allocId: () => string,
  perilous = false,
  partySize = 1,
  floorSeed = 0,
  forcedModifier?: FloorModifier | null,
  extraEncounters: readonly string[] = [],
  /** Lay the floor out on one of its region's plans (floorPlans.ts). Matches keep the classic scatter. */
  planned = false,
  /** The run's seed, for the creatures and set pieces that sit it out (cast.ts). */
  cast?: string,
  /** Floors 1 to 3 teach something (companies.ts placeLesson). */
  lessons = true
): DungeonFloor {
  const region = getRegionForDepth(depth);
  const localDepth = ((depth - 1) % 5) + 1;
  // Phase 4 variety layer: its own random stream, so the base layout's stream is untouched
  const vrng = varietyRng(floorSeed);
  // Configurable generation profile by party size, region, and depth
  const clampedParty = Math.max(1, Math.min(4, partySize));
  const biome = BIOMES[region];
  const partySizeBonus = clampedParty >= 3 ? 18 : clampedParty === 2 ? 10 : 0;
  // The piece the rest of the floor hangs from (own stream; null on a classic floor, which is laid out as it always was)
  const prng = planRng(floorSeed);
  const planId = planned ? pickPlan(prng, region, depth) : 'classic';
  // a great hall takes ground of its own, or the shops, workshops and vaults lose theirs
  const planBonus = planId === 'classic' ? 0 : 4;
  const width = Math.min(62, biome.size(localDepth) + partySizeBonus + planBonus);
  const height = Math.min(62, biome.size(localDepth) + partySizeBonus + planBonus);
  const tiles = makeEmptyTiles(width, height, rng);
  const rooms: RoomRect[] = [];

  const baseTargetRooms = biome.rooms + Math.min(3, localDepth);
  const plan: FloorPlan | null = planned ? planFloor(prng, planId, width, height, clampedParty) : null;
  // a plan's rooms come on top of the usual number, up to a point: the usual rooms have work to do
  const targetRooms = baseTargetRooms + (clampedParty >= 3 ? 7 : clampedParty === 2 ? 4 : 0) + (plan ? Math.min(4, plan.rooms.filter((r) => !r.closed).length + (plan.rooms.filter((r) => r.closed).length >> 1)) : 0);

  const minRoomDim = clampedParty >= 2 ? 5 : biome.roomDim[0];
  const maxRoomDim = clampedParty >= 3 ? 10 : biome.roomDim[1];
  // Phase 4: a large central chamber, offered right after the entrance room is placed
  const hallPlan = planGrandHall(vrng, region, width, height, clampedParty);

  // Iron Gaol: bias rooms into structured cell blocks flanking a central spine
  for (let tries = 0; tries < 440 && rooms.length < targetRooms; tries++) {
    const rw = rng.int(minRoomDim, maxRoomDim);
    const rh = rng.int(minRoomDim, maxRoomDim);
    let rx = rng.int(2, width - rw - 3);
    let ry = rng.int(2, height - rh - 3);
    if (region === 'prison' && rooms.length > 0 && rng.chance(0.55)) {
      // Snap near upper or lower cell-block wing
      ry = rng.chance(0.5) ? rng.int(2, Math.max(3, Math.floor(height * 0.35))) : rng.int(Math.floor(height * 0.55), height - rh - 3);
    }
    const cand: RoomRect = {
      id: rooms.length,
      x: rx,
      y: ry,
      w: rw,
      h: rh,
      kind: 'standard',
    };
    if (rooms.every((r) => !roomsOverlap(r, cand, 2)) && (rooms.length > 0 || !plan || plan.rooms.every((r) => !roomsOverlap(r.rect, cand, 2)))) {
      rooms.push(cand);
      if (rooms.length === 1 && plan) {
        for (const r of plan.rooms) {
          r.rect.id = rooms.length;
          rooms.push(r.rect);
        }
      } else if (rooms.length === 1 && hallPlan) {
        const hall: RoomRect = { id: 1, ...hallPlan, kind: 'standard', feature: 'grand_hall' };
        if (!roomsOverlap(rooms[0], hall, 2)) rooms.push(hall);
      }
    }
  }

  // Rooms of the plan, by their id on the floor (they were pushed straight after the entrance)
  const planRoom = (id: number) => plan?.rooms[id - 1];

  // Assign entrance room; temporary furthest room as placeholder until BFS runs after corridors
  rooms[0].kind = 'entrance';
  const entCenter = roomCenter(rooms[0]);
  let exitIdx = rooms.length - 1;
  let bestDist = -1;
  for (let i = 1; i < rooms.length; i++) {
    if (planRoom(i)) continue; // the way down is never in the middle of the plan's own rooms
    const c = roomCenter(rooms[i]);
    const d = Math.hypot(c.x - entCenter.x, c.y - entCenter.y);
    if (d > bestDist) {
      bestDist = d;
      exitIdx = i;
    }
  }
  rooms[exitIdx].kind = 'exit';

  // Pick special rooms among remaining rooms
  const freeIndices = rooms
    .map((_, i) => i)
    .filter((i) => i !== 0 && i !== exitIdx && rooms[i].feature !== 'grand_hall' && !isPlanHall(rooms[i]));
  rng.shuffle(freeIndices);

  let lockedRoomId: number | null = null;
  if (freeIndices.length > 0) {
    const tIdx = freeIndices.pop()!;
    rooms[tIdx].kind = 'treasure';
    lockedRoomId = rooms[tIdx].id;
  }
  if (freeIndices.length > 0 && (localDepth === 2 || localDepth === 4)) {
    rooms[freeIndices.pop()!].kind = 'alchemy';
  }
  if (freeIndices.length > 0 && (depth === 3 || depth === 6 || depth === 11 || depth === 16 || depth === 21)) {
    rooms[freeIndices.pop()!].kind = 'shop';
  }
  // Puzzle & Special rooms (Barricade Vault, Chasm Vault, Library, Statue Hall)
  if (freeIndices.length > 0 && rng.chance(0.45)) {
    rooms[freeIndices.pop()!].kind = 'barricade_vault';
  }
  const bigChasmIdx = freeIndices.findIndex((i) => rooms[i].w >= 5 && rooms[i].h >= 5);
  if (bigChasmIdx >= 0 && rng.chance(0.4)) {
    const [ci] = freeIndices.splice(bigChasmIdx, 1);
    rooms[ci].kind = 'chasm_vault';
  }
  if (freeIndices.length > 0 && rng.chance(0.5)) {
    rooms[freeIndices.pop()!].kind = 'library';
  }
  if (freeIndices.length > 0 && rng.chance(0.4)) {
    rooms[freeIndices.pop()!].kind = 'statue';
  }
  if (freeIndices.length > 0) {
    rooms[freeIndices.pop()!].kind = 'garden';
  }
  if (freeIndices.length > 0 && rng.chance(0.55)) {
    rooms[freeIndices.pop()!].kind = 'trap';
  }
  if (freeIndices.length > 0 && rng.chance(0.5)) {
    rooms[freeIndices.pop()!].kind = 'secret';
  }
  // Optional Challenge Room (cursed vault, timed arena, or elite sanctum) on ~45% of floors (depth >= 2)
  if (depth >= 2 && freeIndices.length > 0 && rng.chance(0.45)) {
    const chIdx = freeIndices.findIndex((i) => rooms[i].w >= 5 && rooms[i].h >= 5);
    const chosenIdx = chIdx >= 0 ? freeIndices.splice(chIdx, 1)[0] : freeIndices.pop()!;
    rooms[chosenIdx].kind = rng.pick(['cursed_vault', 'timed_arena', 'elite_sanctum'] as const);
  }
  // Optional Environmental Puzzle Room (lever, push-block, or collapsing bridge) on ~40% of floors (depth >= 2)
  if (depth >= 2 && freeIndices.length > 0 && rng.chance(0.4)) {
    const pIdx = freeIndices.findIndex((i) => rooms[i].w >= 5 && rooms[i].h >= 5);
    if (pIdx >= 0) {
      const [pi] = freeIndices.splice(pIdx, 1);
      rooms[pi].kind = 'puzzle_vault';
    }
  }

  // Phase 4 room archetypes (cavern, collapsed, armory, nest, ritual, sanctuary, crypt, cells, flooded) + dark rooms
  assignFeatures(vrng, region, rooms, depth, clampedParty);
  const grid = { tiles, width, height };

  // Carve rooms with varied architectural shapes (octagonal, cross, T-shaped, L-shaped, cavern)
  const shapes = plan ? Object.entries(biome.shapes).map(([item, weight]) => ({ item: item as ShapeId, weight: weight! })) : [];
  for (const r of rooms) {
    const own = planRoom(r.id);
    if (own) {
      for (const [i, t] of own.tiles) setTile(tiles, width, i % width, (i / width) | 0, t, r.id);
      continue;
    }
    if (r.feature === 'cavern') {
      carveCavern(grid, vrng, r);
      continue;
    }
    if (plan && r.kind === 'standard') {
      // on a planned floor plain rooms take the region's own outlines
      const shape = prng.weightedPick(shapes);
      const turn = prng.int(0, 3);
      if (shape === 'blob' && Math.min(r.w, r.h) >= 5) carveCavern(grid, prng, r);
      else for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) if (shapeContains(shape, x, y, r.w, r.h, turn)) setTile(tiles, width, r.x + x, r.y + y, TileType.Floor, r.id);
      continue;
    }
    if (r.feature === 'grand_hall') {
      for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) setTile(tiles, width, x, y, TileType.Floor, r.id);
      continue;
    }
    const shapeRoll = r.kind === 'standard' && r.w >= 5 && r.h >= 5 ? rng.next() : 1;
    const isOctagon = shapeRoll < 0.24 || (region === 'caves' && r.kind === 'standard' && r.w >= 5 && r.h >= 5);
    const isCross = !isOctagon && shapeRoll < 0.38 && r.w >= 6 && r.h >= 6;
    const isTShape = !isOctagon && !isCross && shapeRoll < 0.54 && r.w >= 6 && r.h >= 6;
    // Derive the orientation from the room location without perturbing later encounter rolls.
    const tDirection = (r.x + 3 * r.y + r.id) % 4;
    const cutCorner = !isOctagon && !isCross && !isTShape && shapeRoll < 0.76 ? rng.int(0, 3) : -1;

    for (let y = r.y; y < r.y + r.h; y++) {
      for (let x = r.x; x < r.x + r.w; x++) {
        const onCorner =
          (x === r.x || x === r.x + r.w - 1) && (y === r.y || y === r.y + r.h - 1);
        if (isOctagon && onCorner) continue;
        if (isCross && !crossRoomContains(x - r.x, y - r.y, r.w, r.h)) continue;
        if (
          isTShape &&
          ((tDirection === 0 && y >= r.y + Math.ceil(r.h * 0.45) && (x < r.x + 2 || x >= r.x + r.w - 2)) ||
           (tDirection === 1 && y < r.y + Math.floor(r.h * 0.55) && (x < r.x + 2 || x >= r.x + r.w - 2)) ||
           (tDirection === 2 && x >= r.x + Math.ceil(r.w * 0.45) && (y < r.y + 2 || y >= r.y + r.h - 2)) ||
           (tDirection === 3 && x < r.x + Math.floor(r.w * 0.55) && (y < r.y + 2 || y >= r.y + r.h - 2)))
        ) {
          continue;
        }
        if (
          (cutCorner === 0 && x < r.x + 2 && y < r.y + 2) ||
          (cutCorner === 1 && x >= r.x + r.w - 2 && y < r.y + 2) ||
          (cutCorner === 2 && x < r.x + 2 && y >= r.y + r.h - 2) ||
          (cutCorner === 3 && x >= r.x + r.w - 2 && y >= r.y + r.h - 2)
        ) {
          continue;
        }
        setTile(tiles, width, x, y, TileType.Floor, r.id);
      }
    }
  }

  // Crystal Warren: subtle organic cellular-automata cavern wall erosion on standard rooms (#2576)
  if (region === 'caves') {
    for (const r of rooms) {
      if (r.kind !== 'standard' || r.feature || planRoom(r.id)) continue;
      for (let y = Math.max(2, r.y - 1); y <= Math.min(height - 3, r.y + r.h); y++) {
        for (let x = Math.max(2, r.x - 1); x <= Math.min(width - 3, r.x + r.w); x++) {
          if (tiles[y * width + x].type !== TileType.Wall) continue;
          let floorN = 0;
          for (const d of DIRS_4) {
            const nc = tiles[(y + d.dy) * width + (x + d.dx)];
            if (nc.type === TileType.Floor && nc.roomId === r.id) floorN++;
          }
          if (floorN >= 2 && rng.chance(0.45)) {
            setTile(tiles, width, x, y, TileType.Floor, r.id);
          }
        }
      }
    }
  }

  // Connect rooms via Prim's MST + SHORT loop edges for natural kiting circuits (#2576)
  const isLeafRoom = (k: RoomRect['kind']) =>
    k === 'treasure' ||
    k === 'secret' ||
    k === 'barricade_vault' ||
    k === 'chasm_vault' ||
    k === 'cursed_vault' ||
    k === 'timed_arena' ||
    k === 'elite_sanctum' ||
    k === 'puzzle_vault';
  const connected = new Set<number>([0]);
  const edges: [number, number][] = [];
  // the plan's own openings come first, and joining one of its rooms joins all it opens onto
  if (plan) for (const l of plan.links) {
    edges.push([l.a + 1, l.b + 1]);
    for (const i of l.cells) setTile(tiles, width, i % width, (i / width) | 0, TileType.Floor, -1);
  }
  const planEdges = edges.length;
  const join = (id: number) => {
    connected.add(id);
    for (const [a, b] of edges.slice(0, planEdges)) {
      if (a === id && !connected.has(b)) join(b);
      if (b === id && !connected.has(a)) join(a);
    }
  };
  const closed = (id: number) => planRoom(id)?.closed ?? false;
  while (connected.size < rooms.length) {
    let bestA = -1;
    let bestB = -1;
    let bestD = Infinity;
    for (const a of connected) {
      if (isLeafRoom(rooms[a].kind) || closed(a)) continue;
      const ca = roomCenter(rooms[a]);
      for (let b = 0; b < rooms.length; b++) {
        if (connected.has(b) || closed(b)) continue;
        const cb = roomCenter(rooms[b]);
        const d = Math.hypot(ca.x - cb.x, ca.y - cb.y);
        if (d < bestD) {
          bestD = d;
          bestA = a;
          bestB = b;
        }
      }
    }
    if (bestA === -1 || bestB === -1) break;
    join(bestB);
    edges.push([bestA, bestB]);
  }

  // Join nearby rooms that are far apart along the existing network. A short edge between rooms already
  // connected by a short route adds little choice; a larger detour makes a useful shortcut and kiting loop.
  const loopCandidates = rooms.filter((r) => !isLeafRoom(r.kind) && !closed(r.id));
  const pairScores: { a: number; b: number; d: number }[] = [];
  for (let i = 0; i < loopCandidates.length; i++) {
    for (let j = i + 1; j < loopCandidates.length; j++) {
      const a = loopCandidates[i].id;
      const b = loopCandidates[j].id;
      if (edges.some(([u, v]) => (u === a && v === b) || (u === b && v === a))) continue;
      const ca = roomCenter(rooms[a]);
      const cb = roomCenter(rooms[b]);
      const d = Math.hypot(ca.x - cb.x, ca.y - cb.y);
      if (d <= 15) pairScores.push({ a, b, d });
    }
  }
  const treeEdgeCount = edges.length;
  // Vary the number of shortcuts between floors while retaining a connected spanning tree.
  const loopBudget = rng.int(2, 5);
  for (let l = 0; l < loopBudget && pairScores.length; l++) {
    // The room graph is small. Compute all distances once per added loop, rather than searching it for every pair.
    const n = rooms.length;
    const distances = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 0 : Infinity));
    for (const [a, b] of edges) {
      const p = roomCenter(rooms[a]), q = roomCenter(rooms[b]);
      distances[a][b] = distances[b][a] = Math.hypot(p.x - q.x, p.y - q.y);
    }
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++)
      distances[i][j] = Math.min(distances[i][j], distances[i][k] + distances[k][j]);
    let bestIndex = 0;
    let bestScore = -Infinity;
    for (let i = 0; i < pairScores.length; i++) {
      const p = pairScores[i];
      const score = distances[p.a][p.b] / p.d;
      if (score > bestScore) { bestScore = score; bestIndex = i; }
    }
    // Do not spend a corridor on a shortcut that barely improves the existing route.
    if (bestScore < 1.25) break;
    const [best] = pairScores.splice(bestIndex, 1);
    edges.push([best.a, best.b]);
  }

  // Ensure the entrance and exit rooms aren't degree-1 dead-end spurs when another non-leaf room is nearby.
  for (const anchor of [0, exitIdx]) {
    const deg = edges.filter(([u, v]) => u === anchor || v === anchor).length;
    if (deg >= 2) continue;
    const ca = roomCenter(rooms[anchor]);
    let bestPeer = -1;
    let bestDist = 22;
    for (const r of loopCandidates) {
      if (r.id === anchor) continue;
      if (edges.some(([u, v]) => (u === anchor && v === r.id) || (u === r.id && v === anchor))) continue;
      const cb = roomCenter(r);
      const d = Math.hypot(ca.x - cb.x, ca.y - cb.y);
      if (d < bestDist) {
        bestDist = d;
        bestPeer = r.id;
      }
    }
    if (bestPeer >= 0) edges.push([anchor, bestPeer]);
  }

  // Carve winding room-avoiding corridors via weighted Dijkstra (#2576)
  // a planned cave's tunnels follow the rock: a smooth field of soft and hard ground, fixed for the floor
  const winding = plan && biome.tunnels === 'winding';
  const phase = winding ? [prng.next() * 6.3, prng.next() * 6.3, prng.next() * 6.3] : [];
  const rock = (x: number, y: number) => winding ? 1.5 + Math.sin(x * 0.71 + phase[0] + Math.sin(y * 0.43 + phase[2]) * 1.6) + 0.5 * Math.sin(y * 0.83 + phase[1]) : 0;
  const carveCorridor = (aId: number, bId: number, loop: boolean) => {
    const ca = roomCenter(rooms[aId]);
    const cb = roomCenter(rooms[bId]);
    const total = width * height;
    const distArr = new Float32Array(total).fill(1e9);
    const prevArr = new Int32Array(total).fill(-1);
    const startIdx = ca.y * width + ca.x;
    const goalIdx = cb.y * width + cb.x;
    distArr[startIdx] = 0;
    const open: number[] = [startIdx];

    while (open.length > 0) {
      let bestI = 0;
      for (let i = 1; i < open.length; i++) {
        if (distArr[open[i]] < distArr[open[bestI]]) bestI = i;
      }
      const cur = open.splice(bestI, 1)[0];
      if (cur === goalIdx) break;
      const cx = cur % width;
      const cy = Math.floor(cur / width);

      for (const d of DIRS_4) {
        const nx = cx + d.dx;
        const ny = cy + d.dy;
        if (nx <= 1 || ny <= 1 || nx >= width - 2 || ny >= height - 2) continue;
        const ni = ny * width + nx;
        const cell = tiles[ni];
        // Heavily penalize cutting through unrelated rooms (especially leaf vaults!)
        let stepCost = 1.0;
        if (cell.roomId >= 0 && cell.roomId !== aId && cell.roomId !== bId) {
          stepCost = isLeafRoom(rooms[cell.roomId].kind) ? 90 : 22;
        } else if (cell.type === TileType.Floor && cell.roomId === -1) {
          stepCost = loop ? 4 : 0.7; // loops should create an alternative, not retrace the existing hallway
        }
        if (plan) {
          if (cell.type === TileType.Wall) stepCost += rock(nx, ny) + (plan.keep.has(ni) ? 60 : 0);
          else if (cell.type === TileType.Lava || cell.type === TileType.Chasm) stepCost += 400; // meet the road, not the drop
        }
        const nd = distArr[cur] + stepCost;
        if (nd < distArr[ni]) {
          distArr[ni] = nd;
          prevArr[ni] = cur;
          open.push(ni);
        }
      }
    }

    let cur = goalIdx;
    const pathPts: { x: number; y: number }[] = [];
    while (cur !== -1) {
      pathPts.push({ x: cur % width, y: Math.floor(cur / width) });
      if (cur === startIdx) break;
      cur = prevArr[cur];
    }

    const widenCorridor =
      !isLeafRoom(rooms[aId].kind) &&
      !isLeafRoom(rooms[bId].kind) &&
      rng.chance(clampedParty >= 2 ? 0.72 : 0.48);

    for (let pi = 0; pi < pathPts.length; pi++) {
      const pt = pathPts[pi];
      const cell = tiles[pt.y * width + pt.x];
      if (cell.type === TileType.Wall) {
        setTile(tiles, width, pt.x, pt.y, TileType.Floor, -1);
        // Widen interior corridor tiles to 2-wide for multiplayer flanking, keeping 1-wide doorways at room edges
        if (widenCorridor && pi >= 2 && pi <= pathPts.length - 3) {
          const prev = pathPts[pi - 1];
          const wx = pt.x + (prev.y !== pt.y ? 1 : 0);
          const wy = pt.y + (prev.x !== pt.x ? 1 : 0);
          if (wx > 1 && wy > 1 && wx < width - 2 && wy < height - 2) {
            const wCell = tiles[wy * width + wx];
            if (wCell.type === TileType.Wall && wCell.roomId === -1) {
              // Ensure widening doesn't punch into an unrelated room
              let touchesRoom = false;
              for (const d of DIRS_4) {
                if (tiles[(wy + d.dy) * width + (wx + d.dx)].roomId >= 0) {
                  touchesRoom = true;
                  break;
                }
              }
              if (!touchesRoom) setTile(tiles, width, wx, wy, TileType.Floor, -1);
            }
          }
        }
      }
    }
  };

  for (let i = planEdges; i < edges.length; i++) {
    const [a, b] = edges[i];
    carveCorridor(a, b, i >= treeEdgeCount);
  }

  // Place doors on 1-wide corridor entrances bordering rooms
  const placeDoors = () => {
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const cell = tiles[y * width + x];
        if (cell.type !== TileType.Floor || cell.roomId !== -1) continue;

        const n = tiles[(y - 1) * width + x];
        const s = tiles[(y + 1) * width + x];
        const w = tiles[y * width + (x - 1)];
        const e = tiles[y * width + (x + 1)];

        const horizDoor = w.type === TileType.Wall && e.type === TileType.Wall && n.type !== TileType.Wall && s.type !== TileType.Wall;
        const vertDoor = n.type === TileType.Wall && s.type === TileType.Wall && w.type !== TileType.Wall && e.type !== TileType.Wall;

        if (!horizDoor && !vertDoor) continue;
        const adjRooms = [n.roomId, s.roomId, w.roomId, e.roomId].filter((id) => id >= 0);
        if (adjRooms.length === 0) continue;

        // a cell or house shares its doorway with the hall: the room with a lock on it decides what hangs there
        const targetRoom = rooms[adjRooms.find((id) => rooms[id].kind === 'treasure' || rooms[id].kind === 'barricade_vault' || rooms[id].kind === 'secret') ?? adjRooms[0]];
        if (targetRoom.kind === 'treasure') {
          setTile(tiles, width, x, y, TileType.DoorLocked, -1);
        } else if (targetRoom.kind === 'barricade_vault') {
          setTile(tiles, width, x, y, TileType.Barricade, -1);
        } else if (targetRoom.kind === 'secret') {
          setTile(tiles, width, x, y, TileType.DoorSecret, -1);
        } else if (rng.chance(0.75)) {
          setTile(tiles, width, x, y, TileType.DoorClosed, -1);
        }
      }
    }
  };
  placeDoors();

  // Re-evaluate exit room using true BFS walking distance from entrance (#2576)
  {
    const bfsDist = new Int32Array(width * height).fill(-1);
    const sIdx = entCenter.y * width + entCenter.x;
    bfsDist[sIdx] = 0;
    const q: number[] = [sIdx];
    let head = 0;
    while (head < q.length) {
      const cur = q[head++];
      const cx = cur % width;
      const cy = Math.floor(cur / width);
      const cd = bfsDist[cur];
      for (const d of DIRS_4) {
        const nx = cx + d.dx;
        const ny = cy + d.dy;
        if (nx <= 0 || ny <= 0 || nx >= width - 1 || ny >= height - 1) continue;
        const ni = ny * width + nx;
        if (bfsDist[ni] !== -1) continue;
        const t = tiles[ni].type;
        if (t === TileType.Wall || t === TileType.Void || t === TileType.DoorLocked || t === TileType.Barricade || t === TileType.DoorSecret) {
          continue;
        }
        bfsDist[ni] = cd + 1;
        q.push(ni);
      }
    }
    let bestBfsIdx = exitIdx;
    let maxWalk = -1;
    for (let i = 1; i < rooms.length; i++) {
      if ((rooms[i].kind !== 'standard' && rooms[i].kind !== 'exit') || planRoom(i)) continue;
      const c = roomCenter(rooms[i]);
      const wd = bfsDist[c.y * width + c.x];
      if (wd > maxWalk) {
        maxWalk = wd;
        bestBfsIdx = i;
      }
    }
    if (bestBfsIdx !== exitIdx) {
      rooms[exitIdx].kind = 'standard';
      rooms[bestBfsIdx].kind = 'exit';
      exitIdx = bestBfsIdx;
    }
  }

  // The plan's pillars, statues and crystals, each only where it shuts nothing off
  if (plan) for (const p of plan.props) {
    const x = p.i % width;
    const y = (p.i / width) | 0;
    const c = tiles[p.i];
    if (c.type !== TileType.Floor || c.roomId < 0) continue;
    if (DIRS_4.some((d) => tiles[(y + d.dy) * width + x + d.dx].roomId === -1 && tiles[(y + d.dy) * width + x + d.dx].type !== TileType.Wall)) continue;
    tryBlock(grid, entCenter.x, entCenter.y, [{ x, y }], p.type);
  }

  // Phase 4: hidden passages that close loops, and optional dead ends with a stash
  addSecretShortcuts(grid, vrng, rooms, region);
  const alcoves: Alcove[] = addRewardAlcoves(grid, vrng, rooms, region);

  // Environmental decoration: Sewer water pools, moss/grass, garden, alchemy pot, traps, chasms
  const chests: Chest[] = [];
  const groundItems: GroundItem[] = [];
  const shopItems: ShopItem[] = [];
  const torches: { x: number; y: number }[] = [];

  for (const r of rooms) {
    // Place 1–2 torches on walls near room corners
    torches.push({ x: r.x, y: r.y });
    if (r.w >= 6) torches.push({ x: r.x + r.w - 1, y: r.y });

    if (r.kind === 'garden') {
      for (let y = r.y; y < r.y + r.h; y++) {
        for (let x = r.x; x < r.x + r.w; x++) {
          if (tiles[y * width + x].type === TileType.Floor) {
            setTile(tiles, width, x, y, rng.chance(0.75) ? TileType.HighGrass : TileType.Grass, r.id);
          }
        }
      }
      const c = roomCenter(r);
      groundItems.push({
        x: c.x,
        y: c.y,
        item: createItemFromTemplate(
          rng.pick(['seed_sungrass', 'seed_earthroot', 'seed_firebloom', 'seed_sorrowmoss', 'seed_icecap', 'seed_dreamleaf', 'seed_swiftthistle']),
          allocId()
        ),
      });
    } else if (r.kind === 'alchemy') {
      const c = roomCenter(r);
      setTile(tiles, width, c.x, c.y, TileType.AlchemyPot, r.id);
      groundItems.push({
        x: Math.max(r.x, c.x - 1),
        y: c.y,
        item: createItemFromTemplate(rng.pick(['seed_sungrass', 'seed_firebloom', 'seed_sorrowmoss']), allocId()),
      });
      groundItems.push({
        x: Math.min(r.x + r.w - 1, c.x + 1),
        y: c.y,
        item: createItemFromTemplate(rng.pick(['potion_healing', 'potion_liquid_flame', 'potion_frost']), allocId()),
      });
    } else if (r.kind === 'treasure' || r.kind === 'barricade_vault') {
      const c = roomCenter(r);
      setTile(tiles, width, c.x, c.y, TileType.Pedestal, r.id);
      const lootPool = [
        'hand_axe', 'spear', 'dirk', 'leather_armor', 'studded_jack', 'mail_armor', 'brigandine', 'sword',
        ...ALL_RINGS,
        ...ALL_WANDS,
        'artifact_chains', 'artifact_hourglass', 'artifact_chalice', 'artifact_horn', 'artifact_bell', 'artifact_lantern', 'artifact_censer',
      ];
      const chosen = rng.pick(lootPool);
      const isMimic = depth >= 2 && rng.chance(0.22);
      const bonusLvl = isMimic ? 1 : rng.chance(0.5) ? 1 : 0;
      chests.push({
        id: allocId(),
        x: c.x,
        y: c.y,
        opened: false,
        locked: false,
        isMimic,
        items: [
          createItemFromTemplate(chosen, allocId(), { level: bonusLvl }),
          createItemFromTemplate('gold', allocId(), { quantity: rng.int(isMimic ? 65 : 40, isMimic ? 120 : 85) }),
        ],
      });
    } else if (r.kind === 'chasm_vault') {
      const c = roomCenter(r);
      // Surround central pedestal with a 1-tile chasm ring (solvable with Potion of Levitation!)
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = c.x + dx;
          const ny = c.y + dy;
          if (nx > r.x && nx < r.x + r.w - 1 && ny > r.y && ny < r.y + r.h - 1) {
            setTile(tiles, width, nx, ny, TileType.Chasm, r.id);
          }
        }
      }
      setTile(tiles, width, c.x, c.y, TileType.Pedestal, r.id);
      chests.push({
        id: allocId(),
        x: c.x,
        y: c.y,
        opened: false,
        locked: false,
        items: [
          createItemFromTemplate(rng.pick([...ALL_RINGS, ...ALL_WANDS]), allocId(), { level: 1 }),
          createItemFromTemplate('gold', allocId(), { quantity: rng.int(50, 100) }),
        ],
      });
    } else if (r.kind === 'library') {
      for (let x = r.x; x < r.x + r.w; x += 2) {
        if (tiles[r.y * width + x].type !== TileType.Floor) continue;
        // never against an opening: a shelf next to a doorway or corridor mouth left only a diagonal squeeze past a
        // wall, which no one may take, and could cut the exit off (phase 6 balance bot found it on floor 4)
        const nearOpening = [
          [x, r.y - 1],
          [x - 1, r.y],
          [x + 1, r.y],
          [x - 1, r.y - 1],
          [x + 1, r.y - 1],
        ].some(([nx, ny]) => {
          if (nx < 0 || ny < 0 || nx >= width) return false;
          const t = tiles[ny * width + nx]?.type;
          const outside = ny < r.y || nx < r.x || nx >= r.x + r.w;
          return outside && t !== undefined && t !== TileType.Wall;
        });
        if (!nearOpening) setTile(tiles, width, x, r.y, TileType.Bookshelf, r.id);
      }
      const c = roomCenter(r);
      groundItems.push({
        x: c.x,
        y: c.y,
        item: createItemFromTemplate(rng.pick(['scroll_identify', 'scroll_magic_mapping', 'scroll_remove_curse']), allocId()),
      });
      groundItems.push({
        x: Math.min(r.x + r.w - 1, c.x + 1),
        y: c.y,
        item: createItemFromTemplate(
          rng.pick(['scroll_teleport', 'scroll_terror', 'scroll_lullaby', 'stone_blink', 'stone_blast', 'scroll_enchantment']),
          allocId()
        ),
      });
    } else if (r.kind === 'statue') {
      const c = roomCenter(r);
      setTile(tiles, width, c.x, c.y, TileType.Statue, r.id);
      const gear = createItemFromTemplate(
        rng.pick(['sword', 'mace', 'dirk', 'hand_axe', 'longsword']),
        allocId(),
        { level: 1 }
      );
      gear.enchant = rng.pick(['blazing', 'chilling', 'venomous', 'shocking', 'vampiric']);
      groundItems.push({ x: Math.max(r.x, c.x - 1), y: c.y, item: gear });
    } else if (r.kind === 'secret') {
      const c = roomCenter(r);
      groundItems.push({
        x: c.x,
        y: c.y,
        item: createItemFromTemplate(rng.pick(['scroll_upgrade', 'potion_strength', 'ration', ...ALL_RINGS, ...ALL_WANDS]), allocId()),
      });
      groundItems.push({
        x: Math.min(r.x + r.w - 1, c.x + 1),
        y: c.y,
        item: createItemFromTemplate('gold', allocId(), { quantity: rng.int(40, 90) }),
      });
    } else if (r.kind === 'trap') {
      // no gas vents before floor 3: gas was the top killer of new runs (#2589 item 1)
      const trapKinds: TrapKind[] =
        depth < 3
          ? ['poison_dart', 'chilling', 'gripping', 'alarm']
          : ['poison_dart', 'fire', 'chilling', 'toxic_vent', 'gripping', 'alarm'];
      for (let y = r.y + 1; y < r.y + r.h - 1; y++) {
        for (let x = r.x + 1; x < r.x + r.w - 1; x++) {
          if (tiles[y * width + x].type === TileType.Floor && rng.chance(0.35)) {
            const cell = tiles[y * width + x];
            cell.type = TileType.TrapRevealed;
            cell.trap = { kind: rng.pick(trapKinds), triggered: false };
          }
        }
      }
      const c = roomCenter(r);
      groundItems.push({
        x: c.x,
        y: c.y,
        item: createItemFromTemplate('gold', allocId(), { quantity: rng.int(25, 60) }),
      });
    } else if (r.kind === 'shop') {
      // the merchant and their wares are chosen in finalizeFloorLoot, on their own stream (merchantStock.ts); two draws
      // are kept so the rest of a seed's floor is laid out as it always was
      rng.next();
      rng.next();
    } else if (r.kind === 'standard' && (!r.feature || r.feature === 'cavern' || r.feature === 'collapsed' || r.feature === 'flooded')) {
      // Region-specific liquid pools (Water in Sunken Cisterns/Crystal Warren, Lava in Ashen Sanctum)
      const liquidTile = region === 'halls' ? TileType.Lava : TileType.Water;
      if (rng.chance(region === 'sewers' || region === 'halls' ? 0.6 : 0.35)) {
        const cx = rng.int(r.x + 1, r.x + r.w - 2);
        const cy = rng.int(r.y + 1, r.y + r.h - 2);
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = cx + dx;
            const ny = cy + dy;
            if (nx >= r.x && nx < r.x + r.w && ny >= r.y && ny < r.y + r.h) {
              // lava never touches a doorway or corridor mouth: one lava tile there, with walls blocking the diagonal,
              // made the only way in a burn every time (the balance bot died going back and forth over it)
              const mouth =
                liquidTile === TileType.Lava &&
                DIRS_8_LOCAL.some(([ddx, ddy]) => {
                  const ox = nx + ddx;
                  const oy = ny + ddy;
                  if (ox < 0 || oy < 0 || ox >= width || oy * width + ox >= tiles.length) return false;
                  const outside = ox < r.x || ox >= r.x + r.w || oy < r.y || oy >= r.y + r.h;
                  return outside && tiles[oy * width + ox].type !== TileType.Wall && tiles[oy * width + ox].type !== TileType.Void;
                });
              if (!mouth && tiles[ny * width + nx].type === TileType.Floor && rng.chance(0.62)) {
                setTile(tiles, width, nx, ny, liquidTile, r.id);
              }
            }
          }
        }
      }
      // Region-specific architectural identities (#2576)
      const grid = { tiles, width, height };
      const start = roomCenter(rooms[0]);
      if (region === 'sewers' && r.w >= 5 && rng.chance(0.55)) {
        // Sunken Cisterns: drainage water channel cutting across the room
        const cy = r.y + Math.floor(r.h / 2);
        for (let x = r.x + 1; x < r.x + r.w - 1; x++) {
          if (tiles[cy * width + x].type === TileType.Floor) {
            setTile(tiles, width, x, cy, TileType.Water, r.id);
          }
        }
      } else if (region === 'prison' && r.w >= 5 && r.h >= 5 && rng.chance(0.5)) {
        // Iron Gaol: iron bar cell partition
        const bx = r.x + 1;
        const bars: { x: number; y: number }[] = [];
        for (let y = r.y + 1; y < r.y + r.h - 2; y++) if (tiles[y * width + bx].type === TileType.Floor) bars.push({ x: bx, y });
        // in a room whose corners were already carved away the row can close off the strip behind it, and the door there
        if (tryBlock(grid, start.x, start.y, bars, TileType.IronBars)) for (const b of bars) tiles[b.y * width + b.x].roomId = r.id;
      } else if (region === 'caves' && rng.chance(0.6)) {
        const kx = rng.int(r.x + 1, r.x + r.w - 2);
        const ky = rng.int(r.y + 1, r.y + r.h - 2);
        if (tiles[ky * width + kx].type === TileType.Floor && tryBlock(grid, start.x, start.y, [{ x: kx, y: ky }], TileType.Crystal)) {
          tiles[ky * width + kx].roomId = r.id;
        }
      } else if (region === 'metropolis' && r.w >= 6 && r.h >= 6 && rng.chance(0.65)) {
        // Gilded Underhold: grand symmetric 4-pillar hall
        for (const [px, py] of [
          [r.x + 1, r.y + 1],
          [r.x + r.w - 2, r.y + 1],
          [r.x + 1, r.y + r.h - 2],
          [r.x + r.w - 2, r.y + r.h - 2],
        ]) {
          if (tiles[py * width + px].type === TileType.Floor && tryBlock(grid, start.x, start.y, [{ x: px, y: py }], TileType.Statue)) {
            tiles[py * width + px].roomId = r.id;
          }
        }
      } else if (region === 'halls' && r.w >= 6 && r.h >= 6 && rng.chance(0.55)) {
        // Ashen Sanctum: lava-moated island with stone bridges!
        const cx = r.x + Math.floor(r.w / 2);
        const cy = r.y + Math.floor(r.h / 2);
        for (let y = r.y + 1; y < r.y + r.h - 1; y++) {
          for (let x = r.x + 1; x < r.x + r.w - 1; x++) {
            const onBorder = x === r.x + 1 || x === r.x + r.w - 2 || y === r.y + 1 || y === r.y + r.h - 2;
            if (onBorder && x !== cx && y !== cy && tiles[y * width + x].type === TileType.Floor) {
              setTile(tiles, width, x, y, TileType.Lava, r.id);
            }
          }
        }
      }
      if (region === 'sewers' && rng.chance(0.4)) {
        const gx = rng.int(r.x, r.x + r.w - 1);
        const gy = rng.int(r.y, r.y + r.h - 1);
        if (tiles[gy * width + gx].type === TileType.Floor) {
          setTile(tiles, width, gx, gy, TileType.HighGrass, r.id);
        }
      }
      // Occasional hidden trap
      if (rng.chance(0.45)) {
        const tx = rng.int(r.x + 1, r.x + r.w - 2);
        const ty = rng.int(r.y + 1, r.y + r.h - 2);
        const cell = tiles[ty * width + tx];
        if (cell.type === TileType.Floor) {
          cell.type = TileType.TrapHidden;
          cell.trap = {
            kind: rng.pick(['poison_dart', 'fire', 'alarm', 'chilling', 'gripping']),
            triggered: false,
          };
        }
      }
    }
  }

  // Place entrance & exit stairs
  const entrance = roomCenter(rooms[0]);
  const exit = roomCenter(rooms[exitIdx]);
  setTile(tiles, width, entrance.x, entrance.y, TileType.StairsUp, rooms[0].id);
  setTile(tiles, width, exit.x, exit.y, TileType.StairsDown, rooms[exitIdx].id);

  // Helper to pick a random unlocked floor tile reachable from entrance
  const unlockedReachable = collectReachable(tiles, width, height, entrance.x, entrance.y, false);
  const openTiles = unlockedReachable.filter((pt) => {
    const cell = tiles[pt.y * width + pt.x];
    const kind = cell.roomId >= 0 ? rooms[cell.roomId].kind : undefined;
    return (
      cell.type === TileType.Floor &&
      cell.roomId >= 0 &&
      kind !== 'shop' &&
      kind !== 'puzzle_vault' &&
      kind !== 'cursed_vault' &&
      kind !== 'timed_arena' &&
      kind !== 'elite_sanctum' &&
      !(pt.x === entrance.x && pt.y === entrance.y) &&
      !(pt.x === exit.x && pt.y === exit.y)
    );
  });

  const pickOpenTile = () => {
    if (openTiles.length === 0) return { x: entrance.x, y: entrance.y };
    return rng.pick(openTiles);
  };

  // Distribute discoveries across the floor instead of repeatedly hiding several items in one stack.
  const pickGroundTile = () => {
    const occupied = new Set(groundItems.map((g) => g.y * width + g.x));
    const free = openTiles.filter((p) => !occupied.has(p.y * width + p.x) && tiles[p.y * width + p.x].type === TileType.Floor);
    return free.length ? rng.pick(free) : pickOpenTile();
  };

  // If there is a locked treasure room, place an Iron Key in an unlocked reachable tile!
  if (lockedRoomId !== null) {
    const hasLockedDoor = tiles.some((t) => t.type === TileType.DoorLocked);
    if (hasLockedDoor) {
      const kPos = pickGroundTile();
      groundItems.push({
        x: kPos.x,
        y: kPos.y,
        item: createItemFromTemplate('iron_key', allocId(), { keyDepth: depth }),
      });
    }
  }

  // Guarantee puzzle solutions on the same floor in unlocked reachable tiles!
  if (tiles.some((t) => t.type === TileType.Barricade)) {
    const fPos = pickGroundTile();
    groundItems.push({ x: fPos.x, y: fPos.y, item: createItemFromTemplate('potion_liquid_flame', allocId()) });
  }
  if (rooms.some((r) => r.kind === 'chasm_vault')) {
    const lPos = pickGroundTile();
    groundItems.push({ x: lPos.x, y: lPos.y, item: createItemFromTemplate('potion_levitation', allocId()) });
  }

  // A healing potion is guaranteed on the first floor (#2589 item 1)
  if (depth === 1) {
    const hPos = pickGroundTile();
    groundItems.push({ x: hPos.x, y: hPos.y, item: createItemFromTemplate('potion_healing', allocId()) });
  }

  // Guaranteed regional progression loot: a flask of lamp oil per floor keeps the torch going (phase 2: was a ration)
  const foodPos = pickGroundTile();
  groundItems.push({ x: foodPos.x, y: foodPos.y, item: createItemFromTemplate(floorLight(depth), allocId()) });
  // TODO #11: one floor in six also has a rare coloured oil beside the lamp oil (from the seed, so the layout's rng is untouched)
  if (depth > 1 && hashSeed(`${floorSeed}|coloured-oil|${depth}`) % 6 === 0) {
    const kind = (['oil_brimstone', 'oil_frostwick', 'oil_lumen'] as const)[hashSeed(`${floorSeed}|oil-kind`) % 3];
    const colourPos = pickGroundTile();
    groundItems.push({ x: colourPos.x, y: colourPos.y, item: createItemFromTemplate(kind, allocId()) });
  }
  // ...and food keeps hunger in check (core/hunger.ts): a ration every other floor, a strip of jerky on the rest
  if (depth > 1) {
    const rPos = pickGroundTile();
    groundItems.push({ x: rPos.x, y: rPos.y, item: createItemFromTemplate(depth % 2 === 0 ? 'ration' : 'trail_jerky', allocId()) });
  }

  if (localDepth === 1 || localDepth === 2 || localDepth === 4) {
    const upPos = pickGroundTile();
    groundItems.push({ x: upPos.x, y: upPos.y, item: createItemFromTemplate('scroll_upgrade', allocId()) });
  }
  if (localDepth === 2 || localDepth === 4) {
    const strPos = pickGroundTile();
    groundItems.push({ x: strPos.x, y: strPos.y, item: createItemFromTemplate('potion_strength', allocId()) });
  }

  // Random consumables, gold, and gear
  const miscCount = 4 + rng.int(1, 3);
  const miscPool = [
    'potion_healing',
    'potion_liquid_flame',
    'potion_toxic_gas',
    'potion_frost',
    'potion_invisibility',
    'potion_levitation',
    'potion_purification',
    'potion_haste',
    'scroll_identify',
    'scroll_remove_curse',
    'scroll_magic_mapping',
    'scroll_teleport',
    'scroll_terror',
    'scroll_lullaby',
    'throwing_knife',
    'fishing_spear',
    'throwing_bola',
    'smoke_bomb',
    'caltrops',
    'seed_sungrass',
    'seed_firebloom',
    'seed_earthroot',
    'seed_dreamleaf',
    'seed_swiftthistle',
    'trail_jerky',
    'gold',
    'gold',
  ];
  for (let i = 0; i < miscCount; i++) {
    const pos = pickGroundTile();
    const tpl = rng.pick(miscPool);
    const qty = tpl === 'gold' ? rng.int(15, 45) : tpl === 'throwing_knife' ? 2 : 1;
    groundItems.push({ x: pos.x, y: pos.y, item: createItemFromTemplate(tpl, allocId(), { quantity: qty }) });
  }

  // Occasional ground weapon/armor scaled by region
  if (rng.chance(0.75)) {
    const eqPos = pickGroundTile();
    const eqPool = BIOMES[region].groundGear;
    const tpl = rng.pick(eqPool);
    const cursed = rng.chance(0.2);
    const level = cursed ? 0 : rng.chance(0.3) ? rng.int(1, Math.min(2, Math.ceil(depth / 8))) : 0;
    groundItems.push({ x: eqPos.x, y: eqPos.y, item: createItemFromTemplate(tpl, allocId(), { level, cursed }), scatter: true });
  }
  // Guarantee varied ring or wand discovery across early/mid floors (#2580)
  if (rng.chance(0.68)) {
    const rwPos = pickGroundTile();
    const rwTpl = rng.chance(0.5) ? rng.pick([...ALL_RINGS]) : rng.pick([...ALL_WANDS]);
    groundItems.push({
      x: rwPos.x,
      y: rwPos.y,
      item: createItemFromTemplate(rwTpl, allocId(), { level: rng.chance(0.25) ? 1 : 0 }),
      scatter: true,
    });
  }

  const away = cast === undefined ? undefined : castOut(cast, region, [1, 2, 3, 4, 5].map((l) => regionSpawnTable(region, l)));
  const spawnLocalDepth = depth > 25 ? Math.min(5, 3 + (localDepth % 3)) : localDepth;
  const baseTable = regionSpawnTable(region, spawnLocalDepth).filter((e) => !away?.has(e.item));
  const table = depth > 25 ? abyssalMixTable(baseTable, region, depth) : baseTable;
  // Gentle global pacing ramp across depths 1..25 + quiet breather rooms & packs (#2576)
  // Softer start and a safe landing on the first floor of each region: floors 1-2 had 57% of all bot deaths and
  // the first floor of region 2 was a cliff after an easy boss (#2589 items 1, 3)
  const landing = localDepth === 1 && depth > 1;
  const enemyCount = Math.round((Math.min(18, 6 + Math.floor(depth * 0.45) + localDepth) - (depth <= 2 ? 1 : 0) - (landing ? 2 : 0)) * knob('foeCount'));
  const sleepChance = depth <= 2 ? 0.65 : landing ? 0.6 : 0.45;
  const quietRoomIds = new Set<number>([0]);
  // Nests are deliberate encounters; assigning them as quiet rooms silently removed their brood and hoard.
  const quietCandidates = rooms.filter((r) => r.id !== 0 && r.kind === 'standard' && r.feature !== 'nest').map((r) => r.id);
  rng.shuffle(quietCandidates);
  // TW-802: one more quiet breather room per floor so fights are distinct chapters with room to recover.
  const quietCount = planned ? (landing ? 4 : 3) : (landing ? 3 : 2);
  for (let q = 0; q < Math.min(quietCount, quietCandidates.length); q++) {
    quietRoomIds.add(quietCandidates[q]);
  }
  for (const r of rooms) if (r.feature === 'sanctuary') quietRoomIds.add(r.id);
  const enemies: Enemy[] = [];
  const usedCoords = new Set<string>([`${entrance.x},${entrance.y}`]);

  // TW-802: cut base foe count by ~20% on standard runs and deal most of the floor as companies after populateVariety.
  // Keep scout spawning on its own stream so enemy budget tuning never shifts downstream loot, barrel or puzzle rolls.
  const targetTotalFoes = planned ? Math.max(3, Math.round(enemyCount * 0.8)) : enemyCount;
  const scoutCount = planned ? Math.max(1, Math.min(2, Math.round(targetTotalFoes * 0.15))) : enemyCount;
  const scoutRng = planned ? new SeededRNG(hashSeed(`${floorSeed}|scouts|${depth}`)) : rng;
  const pickScoutTile = () => (openTiles.length === 0 ? { x: entrance.x, y: entrance.y } : scoutRng.pick(openTiles));

  for (let i = 0; i < scoutCount; i++) {
    for (let tries = 0; tries < 24; tries++) {
      const pos = pickScoutTile();
      const key = `${pos.x},${pos.y}`;
      if (usedCoords.has(key)) continue;
      // Don't spawn in entrance room or quiet breather rooms
      if (quietRoomIds.has(tiles[pos.y * width + pos.x].roomId)) continue;
      // Leave room for the themed brood instead of filling the nest with unrelated wandering monsters.
      if (rooms[tiles[pos.y * width + pos.x].roomId]?.feature === 'nest') continue;
      usedCoords.add(key);
      const kind = scoutRng.weightedPick(table);
      const enemy = createEnemyFromTemplate(kind, allocId(), pos.x, pos.y, difficulty);
      enemy.aiState = scoutRng.chance(sleepChance) ? 'sleeping' : 'wandering';
      scaleRoleVariant(enemy, depth);
      if (enemy.kind === 'burning_fist') makeStrayFist(enemy);
      // ~1 in 12 monsters spawns as an Elite with a special affix & better loot (#2553)
      if (depth >= 2 && !enemy.isBoss && scoutRng.chance(0.085)) {
        applyEliteAffix(enemy, scoutRng.pick(ALL_ELITE_AFFIXES));
      }
      enemies.push(enemy);
      break;
    }
  }

  // Spawn Regional NPC Quests (F2 Drowned Lamplighter, F7 Exiled Rodwright, F12 Ogre Smith, F17 Grinning Broker)
  let questNpc: NpcQuest | undefined = undefined;
  const questConfigs: Record<
    number,
    {
      npcName: string;
      targetKind: EnemyKind;
      prompt: string;
      r1: string[];
      r2: string[];
      lvl: number;
      kind?: QuestKind;
      fetchName?: string;
      prisonerName?: string;
      guardKind?: EnemyKind;
    }
  > = {
    // Content expansion: gather (torn pages, taken as found) and kindle (relight the floor's cold lamps)
    19: {
      kind: 'kindle',
      npcName: 'Court Lamplighter',
      targetKind: 'golem',
      prompt: 'The Court had my lamps put out. Three of them still have wicks. Light them again, for me, and pick a reward.',
      r1: ['greatsword', 'war_hammer', 'runic_blade', 'longsword'],
      r2: ['plate_armor', 'lamellar_coat', 'brigandine'],
      lvl: 4,
    },
    24: {
      kind: 'gather',
      npcName: 'Ember Scribe',
      targetKind: 'shade_duelist',
      fetchName: 'torn hymn pages',
      prompt: 'The hymnal was torn apart and the pages scattered on this floor. Find all three; I will remember the rest.',
      r1: ['greatsword', 'runic_blade', 'war_hammer'],
      r2: ['plate_armor', 'thornplate', 'lamellar_coat'],
      lvl: 5,
    },
    // New quest kinds (polish plan phase 4): fetch, rescue, flawless duel
    4: {
      kind: 'fetch',
      npcName: 'Sluice Warden',
      targetKind: 'rat',
      fetchName: "the Sluice Warden's Locket",
      prompt: 'I dropped my brass locket when the water rose. It is somewhere on this floor. Bring it back and pick a reward.',
      r1: ['spear', 'dirk', 'sword', 'mace'],
      r2: ['studded_jack', 'mail_armor', 'hide_wraps'],
      lvl: 1,
    },
    9: {
      kind: 'rescue',
      npcName: "Turnkey's Widow",
      targetKind: 'prison_guard',
      prisonerName: 'the shackled boy',
      guardKind: 'prison_guard',
      prompt: 'They shackled my boy in a cell on this floor and set guards on him. Clear them off and strike his chains!',
      r1: ['sword', 'mace', 'longsword', 'sai'],
      r2: ['brigandine', 'scale_armor', 'mail_armor'],
      lvl: 2,
    },
    14: {
      kind: 'fetch',
      npcName: 'Lost Cartographer',
      targetKind: 'bat',
      fetchName: 'the Survey Journal',
      prompt: 'Bats knocked my survey journal from my hands. It fell somewhere on this floor. Find it and I will share my best finds.',
      r1: ['wand_lightning', 'wand_frost', 'wand_blast_wave'],
      r2: [...ALL_RINGS],
      lvl: 2,
    },
    22: {
      kind: 'flawless',
      npcName: 'Ashen Fencing Master',
      targetKind: 'shade_duelist',
      prompt: 'A Shade Fencer mocks my school on this floor. Kill it. If its blade never touches you, take both my prizes.',
      r1: ['greatsword', 'war_hammer', 'runic_blade'],
      r2: ['plate_armor', 'thornplate', 'artifact_hourglass'],
      lvl: 3,
    },
    2: {
      npcName: 'Drowned Lamplighter',
      targetKind: 'fetid_rat',
      prompt: 'A foul Plague Vole haunts this floor... slay it and I will gift you enchanted gear.',
      r1: ['hand_axe', 'spear', 'dirk', 'sword', 'mace'],
      r2: ['leather_armor', 'mail_armor'],
      lvl: 1,
    },
    7: {
      npcName: 'Exiled Rodwright',
      targetKind: 'prison_guard',
      prompt: 'A brutal Chain Warden stole my arcane reagents! Defeat one and choose a fine wand.',
      r1: ['wand_fireblast', 'wand_lightning', 'wand_disintegration', 'wand_blast_wave'],
      r2: ['wand_frost', 'wand_corruption', 'wand_regrowth', 'wand_warding'],
      lvl: 2,
    },
    12: {
      npcName: 'Ogre Smith',
      targetKind: 'spinner',
      prompt: 'Venom Loomers keep fouling my forge! Squash one and I will gift you masterwork gear.',
      r1: ['longsword', 'runic_blade'],
      r2: ['scale_armor', 'artifact_chains'],
      lvl: 2,
    },
    17: {
      npcName: 'Grinning Broker',
      targetKind: 'golem',
      prompt: 'Bring down a Clockwork Sentinel for me, pal, and I will hook you up with a +2 Ring or Relic!',
      r1: [...ALL_RINGS],
      r2: ['artifact_hourglass', 'artifact_chalice', 'artifact_horn'],
      lvl: 2,
    },
  };

  const qCfg = questConfigs[depth];
  // The quest-giver stands in an ordinary room: vaults are sealed later (a bargain door or gate), which stranded
  // them behind an optional challenge (phase 6 §5 sweep: VF-50 floor 22, VF-112 floor 17).
  const vaultKinds = new Set<RoomRect['kind']>(['barricade_vault', 'chasm_vault', 'treasure']);
  const allNpcSpots = openTiles.filter((p) => !usedCoords.has(`${p.x},${p.y}`));
  const plainNpcSpots = allNpcSpots.filter((p) => !vaultKinds.has(rooms[tiles[p.y * width + p.x].roomId]?.kind));
  const npcSpots = plainNpcSpots.length ? plainNpcSpots : allNpcSpots;
  if (qCfg && npcSpots.length > 0) {
    const npcPos = rng.pick(npcSpots);
    if (!usedCoords.has(`${npcPos.x},${npcPos.y}`)) {
      usedCoords.add(`${npcPos.x},${npcPos.y}`);
      const qid = allocId();
      const quest: NpcQuest = {
        id: qid,
        npcName: qCfg.npcName,
        x: npcPos.x,
        y: npcPos.y,
        kind: qCfg.kind ?? 'slay',
        targetKind: qCfg.targetKind,
        prompt: qCfg.prompt,
        accepted: false,
        completed: false,
        rewardClaimed: false,
        rewardWeapon: createItemFromTemplate(rng.pick(qCfg.r1), allocId(), { level: qCfg.lvl, identified: true }),
        rewardArmor: createItemFromTemplate(rng.pick(qCfg.r2), allocId(), { level: qCfg.lvl, identified: true }),
      };
      const kind = quest.kind;
      if (kind === 'fetch') {
        // the keepsake lies in a room away from the giver
        const occupied = new Set(groundItems.map((g) => g.y * width + g.x));
        const far = openTiles.filter((t) => Math.max(Math.abs(t.x - npcPos.x), Math.abs(t.y - npcPos.y)) >= 10 && !occupied.has(t.y * width + t.x));
        const pos = far.length ? rng.pick(far) : pickGroundTile();
        const keepsake = createItemFromTemplate('quest_keepsake', allocId(), { identified: true });
        keepsake.name = (qCfg.fetchName ?? 'Lost Keepsake').replace(/^the /, '').replace(/^./, (c) => c.toUpperCase());
        keepsake.description = `${qCfg.npcName} is looking for this. Bring it back to them.`;
        keepsake.questId = qid;
        groundItems.push({ x: pos.x, y: pos.y, item: keepsake });
        quest.fetchName = qCfg.fetchName;
      } else if (kind === 'gather') {
        // three pieces in three different rooms, each well away from the giver
        const occupied = new Set(groundItems.map((g) => g.y * width + g.x));
        const usedRooms = new Set<number>([tiles[npcPos.y * width + npcPos.x].roomId]);
        quest.gatherNeed = 3;
        quest.gathered = 0;
        quest.fetchName = qCfg.fetchName;
        const far = rng.shuffle(openTiles.filter((t) => Math.max(Math.abs(t.x - npcPos.x), Math.abs(t.y - npcPos.y)) >= 6 && !occupied.has(t.y * width + t.x)));
        for (let i = 0; i < 3; i++) {
          const pos = far.find((t) => !usedRooms.has(tiles[t.y * width + t.x].roomId) && !occupied.has(t.y * width + t.x)) ?? far.find((t) => !occupied.has(t.y * width + t.x)) ?? pickGroundTile();
          usedRooms.add(tiles[pos.y * width + pos.x].roomId);
          occupied.add(pos.y * width + pos.x);
          const page = createItemFromTemplate('quest_keepsake', allocId(), { identified: true });
          page.name = 'Torn Hymn Page';
          page.description = `${qCfg.npcName} is gathering these. Picking one up sends it to them.`;
          page.questId = qid;
          groundItems.push({ x: pos.x, y: pos.y, item: page });
        }
      } else if (kind === 'kindle') {
        quest.kindleIds = []; // chosen once the floor's sconces are hung (prepareKindleQuest)
      } else if (kind === 'rescue') {
        const far = openTiles.filter(
          (t) => Math.max(Math.abs(t.x - npcPos.x), Math.abs(t.y - npcPos.y)) >= 8 && !usedCoords.has(`${t.x},${t.y}`)
        );
        const pos = far.length ? rng.pick(far) : pickOpenTile();
        usedCoords.add(`${pos.x},${pos.y}`);
        quest.prisonerX = pos.x;
        quest.prisonerY = pos.y;
        quest.prisonerName = qCfg.prisonerName;
        quest.prisonerFreed = false;
        // two guards posted beside the cell
        const spots = openTiles.filter(
          (t) => Math.max(Math.abs(t.x - pos.x), Math.abs(t.y - pos.y)) <= 2 && !usedCoords.has(`${t.x},${t.y}`) && !(t.x === pos.x && t.y === pos.y)
        );
        rng.shuffle(spots);
        for (const g of spots.slice(0, 2)) {
          usedCoords.add(`${g.x},${g.y}`);
          const guard = createEnemyFromTemplate(qCfg.guardKind ?? qCfg.targetKind, allocId(), g.x, g.y, difficulty);
          guard.aiState = 'wandering';
          enemies.push(guard);
        }
      } else if (kind === 'flawless' || !enemies.some((e) => e.kind === qCfg.targetKind)) {
        const tPos = pickOpenTile();
        const target = createEnemyFromTemplate(qCfg.targetKind, allocId(), tPos.x, tPos.y, difficulty);
        enemies.push(target);
        if (kind === 'flawless') {
          quest.targetId = target.id;
          target.name = `Rival ${target.name}`;
        }
      }
      questNpc = quest;
    }
  }

  // Spawn Hidden Lore Page on floors 1..3 of each region (#2569)
  if (localDepth <= 3 && openTiles.length > 0) {
    const lpPos = pickGroundTile();
    const loreId = `${region}_${localDepth}`;
    const pageItem = createItemFromTemplate('lore_page', allocId(), { identified: true });
    pageItem.loreId = loreId;
    groundItems.push({ x: lpPos.x, y: lpPos.y, item: pageItem });
  }

  // Spawn Random Shrine / Altar on ~50% of floors (depth >= 2) (#2562)
  const shrines: ShrineData[] = [];
  if (depth >= 2 && openTiles.length > 0 && rng.chance(0.5)) {
    for (let tries = 0; tries < 20; tries++) {
      const sp = pickOpenTile();
      const key = `${sp.x},${sp.y}`;
      if (usedCoords.has(key)) continue;
      if (tiles[sp.y * width + sp.x].roomId <= 0) continue;
      usedCoords.add(key);
      const isMirror = depth >= 6 && depth <= 18 && rng.chance(0.14);
      shrines.push({
        id: allocId(),
        x: sp.x,
        y: sp.y,
        kind: isMirror ? 'mirror' : rng.pick(['blood', 'greed', 'fate', 'omen'] as const),
        used: false,
        isMimic: !isMirror && depth >= 3 && rng.chance(0.12),
      });
      break;
    }
  }

  // Spawn 2–3 Explosive & Oil Barrels per floor for environmental combos (#2563)
  const barrels: BarrelData[] = [];
  const barrelCount = rng.int(2, 3);
  for (let b = 0; b < barrelCount && openTiles.length > 0; b++) {
    for (let tries = 0; tries < 20; tries++) {
      const bp = pickOpenTile();
      const key = `${bp.x},${bp.y}`;
      if (usedCoords.has(key)) continue;
      if (tiles[bp.y * width + bp.x].roomId <= 0) continue;
      usedCoords.add(key);
      barrels.push({
        id: allocId(),
        x: bp.x,
        y: bp.y,
        kind: rng.chance(0.55) ? 'explosive' : 'oil',
        intact: true,
      });
      break;
    }
  }

  // Optional Floor Modifier (~45% of non-boss floors, depth >= 2) (#2580)
  let modifier: FloorModifier | undefined;
  let swarmExtra = 0;
  // a perilous descent always lands on a twisted floor (#2585 item 6). Gameplay depth phase 4: the twist is decided
  // ahead by rollFloorModifier (so the stairs above can preview it); the old draws still run to keep the stream.
  const rolledOld = perilous || (depth >= 2 && rng.chance(0.45));
  if (rolledOld) rng.pick(['flooded', 'darkness', 'swarm', 'treasure', 'haunted'] as const);
  modifier = forcedModifier === undefined ? undefined : forcedModifier ?? undefined;
  if (modifier) {
    if (modifier === 'flooded') {
      for (let i = 0; i < tiles.length; i++) {
        if (tiles[i].type === TileType.Floor && tiles[i].roomId > 0 && rng.chance(0.35)) {
          tiles[i].type = TileType.Water;
        }
      }
      const fp = pickGroundTile();
      groundItems.push({
        x: fp.x,
        y: fp.y,
        item: createItemFromTemplate(rng.pick(['wand_frost', 'wand_lightning', 'potion_frost']), allocId(), { level: 1 }),
      });
    } else if (modifier === 'darkness') {
      const mp = pickGroundTile();
      groundItems.push({ x: mp.x, y: mp.y, item: createItemFromTemplate('scroll_magic_mapping', allocId()) });
      const rp = pickGroundTile();
      groundItems.push({
        x: rp.x,
        y: rp.y,
        item: createItemFromTemplate(rng.pick([...ALL_RINGS]), allocId(), { level: 1 }),
      });
    } else if (modifier === 'swarm') {
      const extra = Math.max(2, Math.round(enemyCount * 0.35));
      if (planned) swarmExtra = extra; // they come as companies, placed with the others below
      else for (let s = 0; s < extra; s++) {
        const sp = pickOpenTile();
        if (usedCoords.has(`${sp.x},${sp.y}`)) continue;
        if (quietRoomIds.has(tiles[sp.y * width + sp.x].roomId)) continue;
        if (rooms[tiles[sp.y * width + sp.x].roomId]?.feature === 'nest') continue;
        usedCoords.add(`${sp.x},${sp.y}`);
        const e = createEnemyFromTemplate(rng.weightedPick(table), allocId(), sp.x, sp.y, difficulty);
        if (e.kind === 'burning_fist') makeStrayFist(e);
        e.aiState = 'wandering';
        enemies.push(e);
      }
      const spLoot = pickGroundTile();
      groundItems.push({
        x: spLoot.x,
        y: spLoot.y,
        item: createItemFromTemplate(rng.pick(['scroll_upgrade', 'potion_healing']), allocId()),
      });
    } else if (modifier === 'treasure') {
      for (let g = 0; g < 3; g++) {
        const gp = pickGroundTile();
        groundItems.push({ x: gp.x, y: gp.y, item: createItemFromTemplate('gold', allocId(), { quantity: rng.int(40, 85) }) });
      }
      const cp = pickOpenTile();
      chests.push({
        id: allocId(),
        x: cp.x,
        y: cp.y,
        opened: false,
        locked: false,
        isMimic: rng.chance(0.35),
        items: [
          createItemFromTemplate(rng.pick([...ALL_RINGS, ...ALL_WANDS]), allocId(), { level: 1 }),
          createItemFromTemplate('gold', allocId(), { quantity: rng.int(55, 110) }),
        ],
      });
    } else if (modifier === 'haunted') {
      for (let h = 0; h < 2; h++) {
        const hp = pickOpenTile();
        if (usedCoords.has(`${hp.x},${hp.y}`)) continue;
        if (rooms[tiles[hp.y * width + hp.x].roomId]?.feature === 'nest') continue;
        usedCoords.add(`${hp.x},${hp.y}`);
        const e = createEnemyFromTemplate(rng.weightedPick(table), allocId(), hp.x, hp.y, difficulty);
        if (e.kind === 'burning_fist') makeStrayFist(e);
        applyEliteAffix(e, rng.pick(['vampiric', 'explosive', 'swift', 'shielded'] as const));
        enemies.push(e);
      }
      const ep = pickGroundTile();
      const gear = createItemFromTemplate(rng.pick(['sword', 'dirk', 'hand_axe', 'longsword', 'mace']), allocId(), { level: 1 });
      gear.enchant = rng.pick(['blazing', 'chilling', 'venomous', 'shocking', 'vampiric']);
      groundItems.push({ x: ep.x, y: ep.y, item: gear });
    }
  }

  // Phase 4: archetype contents, sconces, dark rooms, alcove stashes and encounters
  const variety = populateVariety({
    tiles,
    width,
    height,
    vrng,
    region,
    depth,
    partySize: clampedParty,
    difficulty,
    rooms,
    entrance,
    exit,
    enemies,
    groundItems,
    chests,
    shrines,
    torches,
    quietRoomIds,
    usedCoords,
    alcoves,
    allocId,
    table,
    extraEncounters,
    away,
  });

  if (planned) {
    // TW-802: an encounter set piece counts as one company on the floor.
    const encounterCredit = variety.encounters.length > 0 ? 2 : 0;
    const companyBudget = Math.max(0, targetTotalFoes + swarmExtra - scoutCount - encounterCredit);
    placeCompanies({
      tiles,
      width,
      height,
      rooms,
      entrance,
      exit,
      enemies,
      groundItems,
      chests,
      shrines,
      barrels,
      sconces: variety.sconces,
      quietRoomIds,
      usedCoords,
      ambushRoomIds: new Set(variety.ambushes.map((a) => a.roomId)),
      encounterRoomIds: new Set(variety.encounters.map((e) => e.roomId)),
      table,
      depth,
      floorSeed,
      difficulty,
      budget: companyBudget,
      lessons,
      patrolIds: variety.patrolIds,
      allocId,
      scaleRoleVariant,
      makeStrayFist,
    });
    // Raise XP per foe (~25%) to match the ~20% cut in foe count so hero leveling pace stays unchanged.
    for (const e of enemies) {
      if (!e.isBoss && !e.isAlly) e.exp = Math.max(1, Math.round(e.exp * 1.25));
    }
  }

  // Populate Optional Challenge Rooms (#2579 item 7) & Environmental Puzzles (#2580 item 5)
  const challengeRooms: ChallengeRoomData[] = [];
  const puzzles: PuzzleData[] = [];
  for (const r of rooms) {
    const c = roomCenter(r);
    if (r.kind === 'cursed_vault') {
      setTile(tiles, width, c.x, c.y, TileType.Pedestal, r.id);
      const reward = createItemFromTemplate(rng.pick([...ALL_RINGS, ...ALL_WANDS, 'sword', 'longsword', 'mail_armor']), allocId(), {
        level: 2,
      });
      if (reward.category === 'weapon') {
        reward.enchant = rng.pick(['blazing', 'chilling', 'shocking', 'vampiric']);
      }
      groundItems.push({ x: c.x, y: c.y, item: reward });
      challengeRooms.push({
        id: allocId(),
        roomId: r.id,
        kind: 'cursed_vault',
        triggered: false,
        completed: false,
      });
    } else if (r.kind === 'timed_arena') {
      setTile(tiles, width, c.x, c.y, TileType.Pedestal, r.id);
      challengeRooms.push({
        id: allocId(),
        roomId: r.id,
        kind: 'timed_arena',
        triggered: false,
        completed: false,
        turnsLeft: 12,
      });
    } else if (r.kind === 'elite_sanctum') {
      // Champion's Seal: one telegraphed champion and a reward that is rolled now and shown in the bargain prompt
      setTile(tiles, width, c.x, c.y, TileType.Pedestal, r.id);
      const elite = createEnemyFromTemplate(rng.weightedPick(table), allocId(), c.x, c.y, difficulty);
      if (elite.kind === 'burning_fist') makeStrayFist(elite);
      applyEliteAffix(elite, rng.pick(['vampiric', 'explosive', 'swift', 'shielded'] as const));
      elite.name = `Champion ${elite.name}`;
      elite.aiState = 'sleeping';
      enemies.push(elite);
      challengeRooms.push({
        id: allocId(),
        roomId: r.id,
        kind: 'elite_sanctum',
        triggered: false,
        completed: false,
        championId: elite.id,
        rewardItem: rollChampionReward(depth, (arr) => rng.pick(arr), allocId()),
      });
    } else if (r.kind === 'puzzle_vault') {
      let pKind: 'lever' | 'push_block' | 'bridge' = rng.pick(['lever', 'push_block', 'bridge'] as const);
      const rewardX = c.x;
      const rewardY = Math.max(r.y, c.y - 2);
      let leverGate: { x: number; y: number; lever: { x: number; y: number } } | undefined;
      if (pKind === 'lever') {
        // Only use an actual entrance whose closure isolates the reward, and put the lever on the accessible side.
        // A room can have more than one opening, and an arbitrary nearby door may belong to another room.
        const occupied = new Set<number>([
          ...groundItems.map((p) => p.y * width + p.x), ...enemies.map((p) => p.y * width + p.x),
          ...chests.map((p) => p.y * width + p.x), ...shrines.map((p) => p.y * width + p.x),
          ...barrels.map((p) => p.y * width + p.x),
          ...(questNpc ? [questNpc.y * width + questNpc.x] : []),
        ]);
        const obstacles = new Set<number>();
        for (let i = 0; i < tiles.length; i++) {
          if (tiles[i].type === TileType.Lava || tiles[i].type === TileType.SealedDoor || tiles[i].type === TileType.VaultGate || tiles[i].type === TileType.PushBlock) obstacles.add(i);
        }
        const initiallyReachable = collectReachable(tiles, width, height, entrance.x, entrance.y, false, obstacles);
        const canReachReward = initiallyReachable.some((p) => p.x === c.x && p.y === c.y);
        const candidates: { x: number; y: number }[] = [];
        for (let y = r.y - 1; y <= r.y + r.h; y++) {
          for (let x = r.x - 1; x <= r.x + r.w; x++) {
            if (x < 1 || y < 1 || x >= width - 1 || y >= height - 1 || (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h)) continue;
            const cell = tiles[y * width + x];
            if (cell.roomId !== -1 || (cell.type !== TileType.Floor && cell.type !== TileType.DoorClosed && cell.type !== TileType.DoorOpen)) continue;
            if (occupied.has(y * width + x)) continue;
            if (!DIRS_4.some((d) => tiles[(y + d.dy) * width + x + d.dx].roomId === r.id)) continue;
            candidates.push({ x, y });
          }
        }
        rng.shuffle(candidates);
        for (const gate of candidates) {
          if (!canReachReward) break;
          const blocked = new Set([...obstacles, gate.y * width + gate.x]);
          const accessible = collectReachable(tiles, width, height, entrance.x, entrance.y, false, blocked);
          if (accessible.some((p) => p.x === c.x && p.y === c.y)) continue;
          const spots = accessible.filter((p) => {
            const i = p.y * width + p.x;
            const room = rooms[tiles[i].roomId];
            return tiles[i].type === TileType.Floor && !!room && (room.kind === 'standard' || room.kind === 'entrance' || room.kind === 'exit') && !occupied.has(i);
          });
          if (spots.length) { leverGate = { ...gate, lever: rng.pick(spots) }; break; }
        }
        if (!leverGate) pKind = 'push_block';
      }
      if (pKind === 'lever' && leverGate) {
        const { x: gx, y: gy, lever: leverPos } = leverGate;
        setTile(tiles, width, leverPos.x, leverPos.y, TileType.LeverOff, tiles[leverPos.y * width + leverPos.x].roomId);
        setTile(tiles, width, gx, gy, TileType.VaultGate, -1);
        setTile(tiles, width, c.x, c.y, TileType.Pedestal, r.id);
        chests.push({
          id: allocId(),
          x: c.x,
          y: c.y,
          opened: false,
          locked: false,
          items: [
            createItemFromTemplate(rng.pick([...ALL_RINGS, ...ALL_WANDS]), allocId(), { level: 1 }),
            createItemFromTemplate('gold', allocId(), { quantity: rng.int(50, 100) }),
          ],
        });
        puzzles.push({
            id: allocId(),
            roomId: r.id,
            kind: 'lever',
            solved: false,
            gateX: gx,
            gateY: gy,
            leverX: leverPos.x,
            leverY: leverPos.y,
        });
      } else if (pKind === 'push_block') {
        const blockX = Math.max(r.x + 1, c.x - 1);
        const blockY = c.y;
        const plateX = Math.min(r.x + r.w - 2, c.x + 1);
        const plateY = c.y;
        const original = [tiles[blockY * width + blockX].type, tiles[c.y * width + c.x].type, tiles[plateY * width + plateX].type];
        setTile(tiles, width, blockX, blockY, TileType.PushBlock, r.id);
        // A block can only be pushed onto plain floor or the plate, not water left by a flooded modifier.
        setTile(tiles, width, c.x, c.y, TileType.Floor, r.id);
        setTile(tiles, width, plateX, plateY, TileType.PressurePlate, r.id);
        const blocked = new Set<number>();
        for (let i = 0; i < tiles.length; i++) {
          if (tiles[i].type === TileType.Lava || tiles[i].type === TileType.SealedDoor || tiles[i].type === TileType.VaultGate || tiles[i].type === TileType.PushBlock) blocked.add(i);
        }
        const reach = collectReachable(tiles, width, height, entrance.x, entrance.y, false, blocked);
        if (!reach.some((p) => p.x === blockX - 1 && p.y === blockY)) {
          setTile(tiles, width, blockX, blockY, original[0], r.id);
          setTile(tiles, width, c.x, c.y, original[1], r.id);
          setTile(tiles, width, plateX, plateY, original[2], r.id);
          pKind = 'bridge';
        } else {
          puzzles.push({ id: allocId(), roomId: r.id, kind: 'push_block', solved: false, gateX: rewardX, gateY: rewardY, plateX, plateY });
        }
      }
      if (pKind === 'bridge') {
        // An island with two one-use bridges: crossing one to the reward leaves the other as a safe way out.
        // Both outside landings must already be reachable without crossing either bridge or another optional puzzle.
        const ring: { x: number; y: number; old: TileType }[] = [];
        const occupied = new Set<number>([
          ...groundItems.map((p) => p.y * width + p.x), ...enemies.map((p) => p.y * width + p.x),
          ...chests.map((p) => p.y * width + p.x), ...shrines.map((p) => p.y * width + p.x),
          ...barrels.map((p) => p.y * width + p.x), ...(questNpc ? [questNpc.y * width + questNpc.x] : []),
          ...(variety.explorer ? [variety.explorer.y * width + variety.explorer.x] : []),
        ]);
        let suitable = true;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const x = c.x + dx, y = c.y + dy, cell = tiles[y * width + x];
          if (!cell || cell.roomId !== r.id || occupied.has(y * width + x) ||
              ![TileType.Floor, TileType.Water, TileType.Grass, TileType.HighGrass].includes(cell.type)) suitable = false;
          if (cell && (dx !== 0 || dy !== 0)) ring.push({ x, y, old: cell.type });
        }
        let crossing: { x: number; y: number }[] | undefined;
        if (suitable) {
          for (const p of ring) setTile(tiles, width, p.x, p.y, TileType.Chasm, r.id);
          const blocked = new Set<number>();
          for (let i = 0; i < tiles.length; i++) {
            if (tiles[i].type === TileType.Lava || tiles[i].type === TileType.SealedDoor || tiles[i].type === TileType.VaultGate || tiles[i].type === TileType.PushBlock) blocked.add(i);
          }
          const reach = new Set(collectReachable(tiles, width, height, entrance.x, entrance.y, false, blocked).map((p) => p.y * width + p.x));
          for (const [dx, dy] of rng.shuffle([[0, 1], [1, 0]] as [number, number][])) {
            const a = { x: c.x + dx, y: c.y + dy }, b = { x: c.x - dx, y: c.y - dy };
            const landingA = (c.y + 2 * dy) * width + c.x + 2 * dx;
            const landingB = (c.y - 2 * dy) * width + c.x - 2 * dx;
            if (reach.has(landingA) && reach.has(landingB)) { crossing = [a, b]; break; }
          }
        }
        if (crossing) {
          for (const p of crossing) setTile(tiles, width, p.x, p.y, TileType.CollapsingBridge, r.id);
          setTile(tiles, width, c.x, c.y, TileType.Pedestal, r.id);
          groundItems.push({ x: c.x, y: c.y, item: createItemFromTemplate(rng.pick([...ALL_RINGS, ...ALL_WANDS, 'scroll_upgrade']), allocId(), { level: 1 }) });
          puzzles.push({ id: allocId(), roomId: r.id, kind: 'bridge', solved: false, gateX: c.x, gateY: c.y });
        } else {
          // If no safe island fits, preserve the room and offer an ordinary cache instead of an empty vault.
          if (suitable) for (const p of ring) setTile(tiles, width, p.x, p.y, p.old, r.id);
          const reach = collectReachable(tiles, width, height, entrance.x, entrance.y, false);
          const spots = reach.filter((p) => {
            const i = p.y * width + p.x;
            return tiles[i].roomId === r.id && tiles[i].type === TileType.Floor && !occupied.has(i);
          });
          if (spots.length) {
            const at = rng.pick(spots);
            chests.push({ id: allocId(), x: at.x, y: at.y, opened: false, locked: false,
              items: [createItemFromTemplate(rng.pick([...ALL_RINGS, ...ALL_WANDS, 'scroll_upgrade']), allocId(), { level: 1 })] });
          }
          r.kind = 'standard';
        }
      }
    }
  }

  // A puzzle block or gate set down on a foe's tile would leave it stuck inside the stone: drop such foes
  for (let i = enemies.length - 1; i >= 0; i--) {
    const t = tiles[enemies[i].y * width + enemies[i].x].type;
    if (!enemies[i].isBoss && (t === TileType.PushBlock || t === TileType.VaultGate || t === TileType.Wall || t === TileType.Statue)) enemies.splice(i, 1);
  }

  // Phase 7 QA: two spawners can pick the same tile (a sanctum champion on its pedestal and a wandering elite), which
  // left two foes stacked on one tile. The later one steps to the nearest free floor tile (or is dropped).
  {
    const taken = new Set<number>();
    const champions = new Set(challengeRooms.map((c) => c.championId).filter(Boolean));
    // champions and bosses keep their spot; everyone else yields
    const order = [...enemies].sort((a, b) => Number(champions.has(b.id) || !!b.isBoss) - Number(champions.has(a.id) || !!a.isBoss));
    const drop = new Set<string>();
    for (const e of order) {
      let i = e.y * width + e.x;
      if (taken.has(i)) {
        let moved = false;
        for (let r = 1; r <= 4 && !moved; r++) {
          for (let dy = -r; dy <= r && !moved; dy++) {
            for (let dx = -r; dx <= r && !moved; dx++) {
              if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
              const nx = e.x + dx;
              const ny = e.y + dy;
              if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
              const j = ny * width + nx;
              const t = tiles[j].type;
              if (taken.has(j) || (t !== TileType.Floor && t !== TileType.Grass && t !== TileType.HighGrass)) continue;
              if (nx === entrance.x && ny === entrance.y) continue;
              e.x = nx;
              e.y = ny;
              i = j;
              moved = true;
            }
          }
        }
        if (!moved) {
          drop.add(e.id);
          continue;
        }
      }
      taken.add(i);
    }
    if (drop.size) for (let k = enemies.length - 1; k >= 0; k--) if (drop.has(enemies[k].id)) enemies.splice(k, 1);
  }

  // Seal every optional challenge room's doorways so the bargain is shown before entry (risk-and-reward rooms)
  for (const ch of challengeRooms) {
    const room = rooms.find((rr) => rr.id === ch.roomId);
    if (room) sealChallengeRoom(ch, room, { tiles, width, height, rooms, entrance, exit, groundItems });
  }

  // Dungeon identity round: now and then one plain room gets a handcrafted layout (own seeded stream, placed last)
  // Spots a stamped statue must not cover (#phase6 §5: gallows posts landed on rescue quest-givers)
  const reserved: { x: number; y: number }[] = [...shopItems, ...barrels];
  if (questNpc) {
    reserved.push({ x: questNpc.x, y: questNpc.y });
    if (questNpc.prisonerX !== undefined && questNpc.prisonerY !== undefined) reserved.push({ x: questNpc.prisonerX, y: questNpc.prisonerY });
  }
  // nobody stacks crates in front of a lamp
  if (planned) for (const s of variety.sconces ?? []) reserved.push({ x: s.fx, y: s.fy });
  if (variety.explorer) reserved.push({ x: variety.explorer.x, y: variety.explorer.y });
  const vignette = placeRoomTemplate({ late: planned, tiles, width, height, floorSeed, region, rooms, entrance, exit, enemies, groundItems, chests, shrines, allocId, reserved });

  // #25: Rare crate/pack mimic disguises on depth >= 3
  const mimicDisguises: { x: number; y: number; kind: 'crate' | 'pack'; revealed?: boolean }[] = [];
  if (depth >= 3 && rng.chance(modifier === 'treasure' ? 0.35 : 0.18)) {
    const crates: { x: number; y: number }[] = [];
    for (let i = 0; i < tiles.length; i++) {
      if (tiles[i].type === TileType.Crate) crates.push({ x: i % width, y: (i / width) | 0 });
    }
    if (crates.length > 0) {
      const chosen = rng.pick(crates);
      mimicDisguises.push({ x: chosen.x, y: chosen.y, kind: 'crate' });
    }
  }

  const floor: DungeonFloor = {
    depth,
    region,
    width,
    height,
    tiles,
    rooms,
    entrance,
    exit,
    enemies,
    groundItems,
    chests,
    shopItems,
    shopHaggled: 'none',
    shrines,
    barrels,
    questNpc,
    modifier,
    challengeRooms,
    puzzles,
    crackingBridges: [],
    bossDefeated: false,
    bossAwakened: false,
    torches,
    sconces: variety.sconces,
    explorer: variety.explorer,
    ambushes: variety.ambushes,
    encounters: variety.encounters,
    rituals: variety.rituals,
    vignettes: vignette ? [vignette] : [],
    ...(plan ? { plan: { id: plan.id, flow: plan.flow, gates: plan.gates } } : {}),
    mimicDisguises,
    seed: 0,
  };
  return floor;
}

/** World building: a landmark, storytelling scenes and the rare events, each from its own stream, placed last
 *  (after the perilous stairs, so nothing is laid over them). */
/**
 * A kindle quest names three sconces in three rooms away from the giver and puts them out. Hung after the variety
 * pass; its own generator, so the rest of the floor is unchanged.
 */
function prepareKindleQuest(floor: DungeonFloor, floorSeed: number, allocId: () => string): void {
  const q = floor.questNpc;
  if (!q || q.kind !== 'kindle' || q.kindleIds?.length) return;
  const rng = new SeededRNG((floorSeed ^ 0x6b1e3d57) >>> 0);
  const giverRoom = floor.tiles[q.y * floor.width + q.x]?.roomId;
  const shut = new Set<RoomRect['kind']>(['boss', 'barricade_vault', 'chasm_vault', 'treasure', 'puzzle_vault', 'timed_arena']);
  const pool = rng.shuffle((floor.sconces ?? []).filter((s) => !s.vigil && s.roomId !== giverRoom && !shut.has(floor.rooms[s.roomId]?.kind)));
  const picked: SconceData[] = [];
  for (const s of pool) if (picked.length < 3 && !picked.some((p) => p.roomId === s.roomId)) picked.push(s);
  // too few on this floor: hang cold lamps of the giver's own on ordinary rooms' walls
  if (picked.length < 3) {
    const taken = occupiedTiles(floor);
    // any open room: never a sealed vault, an arena or the boss's hall (they can lock or fight back)
    const closed = new Set<RoomRect['kind']>(['boss', 'barricade_vault', 'chasm_vault', 'treasure', 'puzzle_vault', 'timed_arena']);
    const rooms = rng.shuffle(floor.rooms.filter((r) => !closed.has(r.kind) && r.id !== giverRoom && !picked.some((p) => p.roomId === r.id)));
    for (const r of rooms) {
      if (picked.length >= 3) break;
      const spots: SconceData[] = [];
      for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
        const t = floor.tiles[y * floor.width + x];
        if (t.type !== TileType.Floor || t.roomId !== r.id || taken.has(y * floor.width + x)) continue;
        for (const d of DIRS_4) {
          const wx = x + d.dx;
          const wy = y + d.dy;
          const w = floor.tiles[wy * floor.width + wx];
          if (!w || w.type !== TileType.Wall || (floor.sconces ?? []).some((o) => o.x === wx && o.y === wy)) continue;
          spots.push({ id: '', x: wx, y: wy, fx: x, fy: y, lit: false, roomId: r.id });
        }
      }
      if (!spots.length) continue;
      const sc = { ...rng.pick(spots), id: allocId() };
      floor.sconces = [...(floor.sconces ?? []), sc];
      picked.push(sc);
    }
  }
  for (const s of pool) if (picked.length < 3 && !picked.includes(s)) picked.push(s);
  for (const s of picked) s.lit = false;
  q.kindleIds = picked.map((s) => s.id);
}

function placeWorld(floor: DungeonFloor, floorSeed: number, allocId: () => string, difficulty: 'normal' | 'hard' = 'normal', maxDepth = 25, chambers = true): void {
  const landmark = placeLandmark(floor, floorSeed);
  if (landmark) floor.landmark = landmark;
  const stories = placeStoryScenes(floor, floorSeed, allocId);
  if (stories.length) floor.stories = stories;
  placeRareEvents(floor, floorSeed);
  prepareKindleQuest(floor, floorSeed, allocId);
  if (!chambers) return;
  // content expansion: a hidden chamber, cut into untouched rock last (its own generator)
  const taken = occupiedTiles(floor);
  for (const st of floor.stories ?? []) for (const t of storyTiles(st, floor.width)) taken.add(t);
  for (const sc of floor.sconces ?? []) taken.add(sc.y * floor.width + sc.x); // the wall a lamp hangs on is not a door
  const chamber = placeSecretChamber(floor, floorSeed, allocId, taken, difficulty, maxDepth);
  if (chamber) floor.chamber = chamber;
  // content expansion §6: a wayside choice carved into a wall (never on the chamber's door)
  if (chamber) taken.add(chamber.door.y * floor.width + chamber.door.x);
  const way = placeWayside(floor, floorSeed, allocId, taken);
  if (way) floor.wayside = way;
}

/** Nobody is made to breathe the gas of a choked cellar: a gate hung later must not close the way round it. */
function cellarOpen(floor: DungeonFloor): boolean {
  const room = floor.situation?.id === 'choked_cellar' && floor.rooms.find((r) => r.id === floor.situation!.roomId);
  return !room || bypassable(floor, room);
}

/** Run a late placement, and take all of it back if the floor no longer passes its own rules. */
function orUndo(floor: DungeonFloor, maxDepth: number, place: () => void, also?: (f: DungeonFloor) => boolean): void {
  // two levels deep is as far as any of them reaches: a tile's type, a foe's place, a room's story, a new list entry
  const fRec = floor as unknown as Record<string, unknown>;
  const keys = Object.keys(fRec);
  const before: Record<string, unknown> = {};
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const v = fRec[k];
    if (k === 'tiles') {
      const src = floor.tiles;
      const copy = new Array<TileCell>(src.length);
      for (let j = 0; j < src.length; j++) copy[j] = { ...src[j] };
      before[k] = copy;
    } else if (Array.isArray(v)) {
      const copy = new Array(v.length);
      for (let j = 0; j < v.length; j++) {
        const o = v[j];
        copy[j] = o && typeof o === 'object' && !Array.isArray(o) ? { ...o } : o;
      }
      before[k] = copy;
    } else if (v && typeof v === 'object') {
      before[k] = { ...v };
    } else {
      before[k] = v;
    }
  }
  place();
  if (validateFloor(floor, maxDepth).valid && (!also || also(floor))) return;
  for (const k of Object.keys(fRec)) delete fRec[k];
  Object.assign(floor, before);
}

/**
 * Everything that takes whatever room is left: the set pieces, then the regional rooms, document sets, camps and the
 * artisan (regionalRooms.ts), then the twin levers. They come after the shop, the treasury, the side stairs
 * and the craft stations, so none of those lose their place, and a piece that spoils the floor is taken out again
 * instead of costing the whole layout.
 */
function placeLateScenes(floor: DungeonFloor, floorSeed: number, allocId: () => string, maxDepth: number, partySize: number): void {
  const attempt = (place: () => void) => orUndo(floor, maxDepth, place);
  // the set pieces need the biggest rooms, so they choose first
  attempt(() => placeSetPieces(floor, floorSeed, allocId, claimedTiles(floor)));
  attempt(() => {
    const regional = placeRegionalScenes(floor, floorSeed, allocId);
    if (regional.length) floor.stories = [...(floor.stories ?? []), ...regional];
  });
  if (partySize > 1) attempt(() => placeTwinLevers(floor, floorSeed, claimedTiles(floor)));
}

/**
 * The light a floor always gives. Heroes left the middle floors with four to six spare flasks and the deep ones with none
 * (roadmap TW-402), so some middle floors give a vigil candle instead: a place to be safe in, set down where it matters,
 * rather than more walking. The deep floors keep their flask.
 */
export function floorLight(depth: number): 'oil_flask' | 'vigil_candle' {
  return depth > 3 && depth < 10 && depth % 2 === 0 ? 'vigil_candle' : 'oil_flask';
}

/** Of the healing potions lying on a floor past the second, the share swapped for another potion (solo). */
export const HEAL_SWAP = 0.8;
const HEAL_STANDINS = ['potion_frost', 'potion_haste', 'potion_purification', 'potion_shielding', 'potion_liquid_flame'] as const;

/**
 * Balance: every source of loot on a floor can lay down a healing potion, and by floor 16 a careful hero carried ten to
 * twenty spare full heals, so nothing on the way could threaten them (docs/balance-report.md, 2026-12-22). Past the second
 * floor most of them become another potion, so a floor holds as much loot as before. A party shares what it finds
 * and keeps more of them.
 */
function thinHealing(floor: DungeonFloor, floorSeed: number, partySize: number): void {
  if (floor.depth <= 2) return;
  for (const gi of floor.groundItems) {
    if (gi.item.templateId !== 'potion_healing' || gi.item.questId) continue;
    const roll = hashSeed(`heal|${floorSeed}|${gi.x},${gi.y}`);
    if ((roll % 1000) / 1000 >= HEAL_SWAP / Math.max(1, partySize)) continue;
    gi.item = createItemFromTemplate(HEAL_STANDINS[(roll >>> 10) % HEAL_STANDINS.length], gi.item.id);
  }
}

export const FLOOR_MODIFIERS: readonly FloorModifier[] = ['flooded', 'darkness', 'swarm', 'treasure', 'haunted'];
/** TODO #18: the blackout twist: from this depth, and about one calm floor in twelve without another modifier. */
export const BLACKOUT_MIN_DEPTH = 3;
export const BLACKOUT_ODDS = 1 / 12;

/**
 * Gameplay depth phase 4: a floor's twist, decided from its seed alone (its own RNG, not the layout's), so the stairs
 * above can show where they lead. Calm descents get one ~45% of the time from depth 2; a perilous descent always gets
 * one, and never the same as the calm way down would have.
 */
export function rollFloorModifier(floorSeed: number, depth: number, perilous: boolean): FloorModifier | undefined {
  const prng = new SeededRNG((floorSeed ^ 0x7f4a11d) >>> 0);
  const calmRoll = prng.next();
  const calm = depth >= 2 && calmRoll < 0.45 ? FLOOR_MODIFIERS[prng.int(0, FLOOR_MODIFIERS.length - 1)] : undefined;
  if (!perilous) {
    // TODO #18: a rare blackout on a calm floor that drew no modifier (its own draw, so the others are unchanged)
    if (!calm && depth >= BLACKOUT_MIN_DEPTH && prng.next() < BLACKOUT_ODDS) return 'blackout';
    return calm;
  }
  const pool = FLOOR_MODIFIERS.filter((m) => m !== calm);
  return pool[prng.int(0, pool.length - 1)];
}

/** A way down from a floor and what waits below it. */
export interface DescentPreview {
  x: number;
  y: number;
  perilous: boolean;
  /** #2628: this is the choice at a boss's exit: a short rough way, or a long supplied one */
  regionExit?: boolean;
  /** the next floor is a boss chamber */
  boss: boolean;
  modifier?: FloorModifier;
}

/** Where each Stairs Down on this floor leads, given the seed the engine will build the next floor from. */
export function descentPreviews(floor: DungeonFloor, nextSeed: number, maxDepth = 25): DescentPreview[] {
  if (floor.depth >= maxDepth) return [];
  const nextDepth = floor.depth + 1;
  const boss = isBossDepth(nextDepth, maxDepth);
  const out: DescentPreview[] = [
    { x: floor.exit.x, y: floor.exit.y, perilous: false, boss, modifier: boss ? undefined : rollFloorModifier(nextSeed, nextDepth, false) },
  ];
  if (floor.regionExit) out[0].regionExit = true;
  if (floor.perilousStairs) {
    out.push({ x: floor.perilousStairs.x, y: floor.perilousStairs.y, perilous: true, boss: false, modifier: rollFloorModifier(nextSeed, nextDepth, true), ...(floor.regionExit ? { regionExit: true } : {}) });
  }
  return out;
}

/** One line for the log when a floor offers two ways down. */
export function describeForks(ds: DescentPreview[]): string | null {
  if (ds.length < 2) return null;
  const name = (d: DescentPreview) => (d.boss ? '👑 a boss' : d.modifier ? `${FLOOR_MODIFIER_META[d.modifier].icon} ${FLOOR_MODIFIER_META[d.modifier].name}` : 'a plain floor');
  const calm = ds.find((d) => !d.perilous);
  const peril = ds.find((d) => d.perilous);
  if (calm?.regionExit) return `Two ways out of here: the supply gallery is the long way, to ${name(calm)} stocked with food and oil; the collapsed shaft is short, to ${peril ? name(peril) : '?'} with an elite, but you will see the way through.`;
  return `🔀 Two ways down here: the calm stairs lead to ${calm ? name(calm) : '?'}; the red, perilous stairs to ${peril ? name(peril) : '?'} with an elite and an Upgrade Scroll.`;
}

/** Depths that offer a second, perilous way down (#2585 item 6): every few floors, never next to a boss. */
export function offersPerilousStairs(depth: number, maxDepth = 25): boolean {
  return depth >= 2 && depth < maxDepth - 1 && depth % 3 === 2 && !isBossDepth(depth, maxDepth) && !isBossDepth(depth + 1, maxDepth);
}

/**
 * Branching descents (#2585 item 6): a second Stairs Down in a room away from both stairs. Uses its own RNG so the
 * rest of the floor (and every existing seed's layout) is unchanged. Reachable because rooms are all connected; the
 * tile must be a plain room floor with nothing on it.
 */
function addPerilousStairs(floor: DungeonFloor, floorSeed: number, maxDepth: number): void {
  if (!offersPerilousStairs(floor.depth, maxDepth)) return;
  const prng = new SeededRNG((floorSeed ^ 0x2585a11) >>> 0);
  const busy = new Set<number>([
    ...floor.groundItems.map((g) => g.y * floor.width + g.x),
    ...floor.enemies.map((e) => e.y * floor.width + e.x),
    ...floor.chests.map((c) => c.y * floor.width + c.x),
    ...(floor.barrels ?? []).map((b) => b.y * floor.width + b.x),
  ]);
  const reach = new Set(
    collectReachable(floor.tiles, floor.width, floor.height, floor.entrance.x, floor.entrance.y, false).map(
      (p) => p.y * floor.width + p.x
    )
  );
  const spots: { x: number; y: number }[] = [];
  for (const r of floor.rooms) {
    // never inside a vault or sealed challenge room: the way down must not wait on a key, a puzzle or a bargain
    if (r.kind !== 'standard' && r.kind !== 'exit' && r.kind !== 'library' && r.kind !== 'statue' && r.kind !== 'garden') continue;
    // interior tiles only, so the stairs never block a doorway
    for (let y = r.y + 1; y < r.y + r.h - 1; y++) {
      for (let x = r.x + 1; x < r.x + r.w - 1; x++) {
        const idx = y * floor.width + x;
        const t = floor.tiles[idx];
        if (!t || t.type !== TileType.Floor || busy.has(idx) || !reach.has(idx)) continue;
        if (Math.hypot(x - floor.entrance.x, y - floor.entrance.y) < 6 || Math.hypot(x - floor.exit.x, y - floor.exit.y) < 6) continue;
        spots.push({ x, y });
      }
    }
  }
  if (spots.length === 0) return;
  let at = prng.pick(spots);
  // the reach above walks through crates and pillars: a corner shut in by them is no place for stairs (MAIN-16, floor 17)
  const solid = new Set(floor.tiles.flatMap((t, i) => (t.type !== TileType.DoorLocked && t.type !== TileType.DoorSecret && !isPassable(t.type, false) ? [i] : [])));
  const onFoot = new Set(collectReachable(floor.tiles, floor.width, floor.height, floor.entrance.x, floor.entrance.y, false, solid).map((p) => p.y * floor.width + p.x));
  if (!onFoot.has(at.y * floor.width + at.x)) {
    const open = spots.filter((p) => onFoot.has(p.y * floor.width + p.x));
    if (!open.length) return;
    at = prng.pick(open);
  }
  floor.tiles[at.y * floor.width + at.x].type = TileType.StairsDown;
  floor.perilousStairs = at;
}

/** Both the valve and the inscription must be reachable before opening any gates or finding any secrets. */
function placeLinkedFeatures(floor: DungeonFloor): void {
  const p = floor.puzzles?.find((p) => p.kind === 'lever');
  const { tiles, width, height, entrance } = floor;
  const hasSecret = tiles.some((t) => t.type === TileType.DoorSecret);
  if (!p && !hasSecret) return;
  const index = ({ x, y }: { x: number; y: number }) => y * width + x;
  const blocked = new Set<number>();
  for (let i = 0; i < tiles.length; i++) {
    if (!isPassable(tiles[i].type) || tiles[i].type === TileType.Lava) blocked.add(i);
  }
  if (floor.explorer) blocked.add(index(floor.explorer));
  for (const b of floor.barrels ?? []) if (b.intact) blocked.add(index(b));
  const outside = new Set(collectReachable(tiles, width, height, entrance.x, entrance.y, false, blocked).map(index));
  if (p?.kind === 'lever' && outside.has(index(floor.exit))) placeSluice(floor, p, outside, blocked);
  if (hasSecret) placeInscription(floor, outside);
}

/** #32. Keep the original chest, loot and gate. If the link won't fit, leave the ordinary lever as generated. */
function placeSluice(floor: DungeonFloor, p: Extract<PuzzleData, { kind: 'lever' | 'sluice' }>, outside: Set<number>, blocked: Set<number>): void {
  const { tiles, rooms, width, height } = floor;
  const vault = rooms[p.roomId];
  // roomOpenings ignores the closed gate itself. A second opening could bypass it.
  if (roomOpenings(floor, vault).length) return;
  const reward = roomCenter(vault);
  const inside = collectReachable(tiles, width, height, reward.x, reward.y, false, blocked);
  if (!inside.some(({ x, y }) => Math.abs(x - p.gateX) + Math.abs(y - p.gateY) === 1)) return;

  const gate = p.gateY * width + p.gateX;
  // A barrel, a brazier or a secret door can disappear. Trace the carved passage to every chamber it
  // borders, even behind obstacles, so clearing the passage never makes the valve just one room away.
  const adjacent = new Set<number>();
  const passage = new Set([gate]);
  for (const i of passage) {
    for (const { dx, dy } of DIRS_4) {
      const n = i + dy * width + dx;
      const t = tiles[n];
      if (t.type === TileType.Wall || t.type === TileType.Void) continue;
      if (t.roomId >= 0) adjacent.add(t.roomId);
      else passage.add(n);
    }
  }

  // Count chambers along routes the hero can actually walk. Entering a different room costs one.
  // Moving within a room or through merging corridors costs zero. Stop after the second room.
  const distance = new Uint8Array(tiles.length).fill(3);
  distance[gate] = 0;
  const layers: number[][] = [[gate], [], []];
  for (let d = 0; d <= 2; d++) {
    for (const i of layers[d]) {
      if (distance[i] !== d) continue;
      const from = tiles[i].roomId;
      for (const { dx, dy } of DIRS_4) {
        const n = i + dy * width + dx;
        if (!outside.has(n)) continue;
        const to = tiles[n].roomId;
        const cost = d + Number(to >= 0 && to !== from);
        if (cost >= distance[n]) continue;
        distance[n] = cost;
        layers[cost].push(n);
      }
    }
  }
  const busy = occupiedTiles(floor);
  const spots = layers[2].filter((i) => {
    const t = tiles[i], r = rooms[t.roomId];
    if (distance[i] !== 2 || !r || adjacent.has(r.id) || busy.has(i) || t.type !== TileType.Floor) return false;
    if (r.template || r.story || r.landmark || !['standard', 'garden', 'library', 'alchemy', 'exit'].includes(r.kind)) return false;
    // Keep the valve off thresholds and give its map marker space beside the stairs.
    if (DIRS_8_LOCAL.some(([dx, dy]) => tiles[i + dy * width + dx].type === TileType.StairsDown)) return false;
    return DIRS_4.every(({ dx, dy }) => tiles[i + dy * width + dx].roomId === r.id);
  });
  if (!spots.length) return;
  const at = new SeededRNG(`${floor.seed}|sluice`).pick(spots);
  tiles[p.leverY * width + p.leverX].type = TileType.Floor;
  p.kind = 'sluice';
  p.leverX = at % width;
  p.leverY = Math.floor(at / width);
  tiles[at].type = TileType.LeverOff;
  // #2624: the water has to go somewhere. A plain, dry, empty room takes it, and the valve says which.
  const dry = rooms.filter((r) => {
    if (r.kind !== 'standard' || r.template || r.story || r.landmark || r.feature || r.id === vault.id || r.id === tiles[at].roomId || r.id === floor.breathing?.roomId) return false;
    let open = 0;
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
      const t = tiles[y * width + x];
      if (t.roomId === r.id && t.type === TileType.Floor) open++;
    }
    return open >= 12;
  });
  if (dry.length) p.floodRoomId = new SeededRNG(`${floor.seed}|flood`).pick(dry).id;
  for (const t of tiles) {
    if (t.roomId === vault.id && t.type === TileType.Floor) {
      t.type = TileType.Water;
      t.waterDepth = 2;
    }
  }
}

const REACHABLE_LOCKED_MASK = new Uint8Array(64);
const REACHABLE_OPEN_MASK = new Uint8Array(64);
const REACHABLE_SAFE_MASK = new Uint8Array(64);
const REACHABLE_ALL_NO_OBSTACLE_MASK = new Uint8Array(64);
const REACHABLE_PASSABLE_MASK = new Uint8Array(64);
{
  const blocked = new Set<TileType>([
    TileType.Void,
    TileType.Wall,
    TileType.Barricade,
    TileType.Bookshelf,
    TileType.IronBars,
    TileType.Crystal,
    TileType.PylonInactive,
    TileType.PylonActive,
    TileType.Statue,
    TileType.Chasm,
  ]);
  const locked = new Set<TileType>([TileType.DoorLocked, TileType.DoorSecret, TileType.BossExitLocked]);
  const obstacles = new Set<TileType>([TileType.PushBlock, TileType.VaultGate, TileType.SealedDoor]);
  for (let t = 0; t < 64; t++) {
    const tt = t as TileType;
    if (!blocked.has(tt)) {
      REACHABLE_OPEN_MASK[t] = 1;
      if (!obstacles.has(tt)) REACHABLE_ALL_NO_OBSTACLE_MASK[t] = 1;
      if (!locked.has(tt)) {
        REACHABLE_LOCKED_MASK[t] = 1;
        if (isPassable(tt, false)) {
          REACHABLE_PASSABLE_MASK[t] = 1;
          if (tt !== TileType.Lava) REACHABLE_SAFE_MASK[t] = 1;
        }
      }
    }
  }
}

let bfsQueueBuf = new Int32Array(4096);

function collectReachableMask(
  tiles: TileCell[],
  w: number,
  h: number,
  startX: number,
  startY: number,
  walkMask: Uint8Array,
  blocked?: Set<number>,
  skipIdx = -1
): Uint8Array {
  const len = w * h;
  const visited = new Uint8Array(len);
  if (bfsQueueBuf.length < len) bfsQueueBuf = new Int32Array(len);
  const queue = bfsQueueBuf;
  const startIdx = startY * w + startX;
  visited[startIdx] = 1;
  queue[0] = startIdx;
  let head = 0;
  let tail = 1;

  if (blocked === undefined && skipIdx < 0) {
    while (head < tail) {
      const idx = queue[head++];
      const cx = idx % w;
      const cy = (idx - cx) / w;
      if (cy > 0) {
        const nIdx = idx - w;
        if (!visited[nIdx] && walkMask[tiles[nIdx].type] === 1) { visited[nIdx] = 1; queue[tail++] = nIdx; }
      }
      if (cx + 1 < w) {
        const nIdx = idx + 1;
        if (!visited[nIdx] && walkMask[tiles[nIdx].type] === 1) { visited[nIdx] = 1; queue[tail++] = nIdx; }
      }
      if (cy + 1 < h) {
        const nIdx = idx + w;
        if (!visited[nIdx] && walkMask[tiles[nIdx].type] === 1) { visited[nIdx] = 1; queue[tail++] = nIdx; }
      }
      if (cx > 0) {
        const nIdx = idx - 1;
        if (!visited[nIdx] && walkMask[tiles[nIdx].type] === 1) { visited[nIdx] = 1; queue[tail++] = nIdx; }
      }
    }
  } else {
    while (head < tail) {
      const idx = queue[head++];
      const cx = idx % w;
      const cy = (idx - cx) / w;
      if (cy > 0) {
        const nIdx = idx - w;
        if (!visited[nIdx] && nIdx !== skipIdx && (!blocked || !blocked.has(nIdx)) && walkMask[tiles[nIdx].type] === 1) { visited[nIdx] = 1; queue[tail++] = nIdx; }
      }
      if (cx + 1 < w) {
        const nIdx = idx + 1;
        if (!visited[nIdx] && nIdx !== skipIdx && (!blocked || !blocked.has(nIdx)) && walkMask[tiles[nIdx].type] === 1) { visited[nIdx] = 1; queue[tail++] = nIdx; }
      }
      if (cy + 1 < h) {
        const nIdx = idx + w;
        if (!visited[nIdx] && nIdx !== skipIdx && (!blocked || !blocked.has(nIdx)) && walkMask[tiles[nIdx].type] === 1) { visited[nIdx] = 1; queue[tail++] = nIdx; }
      }
      if (cx > 0) {
        const nIdx = idx - 1;
        if (!visited[nIdx] && nIdx !== skipIdx && (!blocked || !blocked.has(nIdx)) && walkMask[tiles[nIdx].type] === 1) { visited[nIdx] = 1; queue[tail++] = nIdx; }
      }
    }
  }
  return visited;
}

function collectReachable(
  tiles: TileCell[],
  w: number,
  h: number,
  startX: number,
  startY: number,
  canOpenLocked: boolean,
  blocked?: Set<number>
): { x: number; y: number }[] {
  const len = w * h;
  const visited = new Uint8Array(len);
  if (bfsQueueBuf.length < len) bfsQueueBuf = new Int32Array(len);
  const queue = bfsQueueBuf;
  const walkMask = canOpenLocked ? REACHABLE_OPEN_MASK : REACHABLE_LOCKED_MASK;
  const startIdx = startY * w + startX;
  visited[startIdx] = 1;
  queue[0] = startIdx;
  const result: { x: number; y: number }[] = [];

  let head = 0;
  let tail = 1;
  while (head < tail) {
    const idx = queue[head++];
    const cx = idx % w;
    const cy = (idx - cx) / w;
    result.push({ x: cx, y: cy });

    for (let d = 0; d < 4; d++) {
      const dir = DIRS_4[d];
      const nx = cx + dir.dx;
      const ny = cy + dir.dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const nIdx = ny * w + nx;
      if (visited[nIdx]) continue;
      if (blocked !== undefined && blocked.has(nIdx)) continue;
      if (walkMask[tiles[nIdx].type] !== 1) continue;
      visited[nIdx] = 1;
      queue[tail++] = nIdx;
    }
  }
  return result;
}

/**
 * Put rune seals (TileType.SealedDoor) on every walkable tile in the ring around a challenge room. The room has to stay
 * optional: if sealing it would cut the entrance off from the exit, another room, or any item outside the room, the
 * room is left unsealed and works the old way.
 */
export function sealChallengeRoom(
  ch: ChallengeRoomData,
  room: RoomRect,
  f: Pick<DungeonFloor, 'tiles' | 'width' | 'height' | 'rooms' | 'entrance' | 'exit' | 'groundItems'>
): boolean {
  const { tiles, width, height } = f;
  const ring: number[] = [];
  for (let y = room.y - 1; y <= room.y + room.h; y++) {
    for (let x = room.x - 1; x <= room.x + room.w; x++) {
      if (x >= room.x && x < room.x + room.w && y >= room.y && y < room.y + room.h) continue;
      if (x < 0 || y < 0 || x >= width || y >= height) continue;
      const t = tiles[y * width + x].type;
      if (t === TileType.DoorClosed || t === TileType.DoorOpen || t === TileType.Floor || t === TileType.Grass) {
        ring.push(y * width + x);
      }
    }
  }
  if (ring.length === 0) return false;
  const blocked = new Set(ring);
  const inRoom = (x: number, y: number) => x >= room.x && x < room.x + room.w && y >= room.y && y < room.y + room.h;
  // routes through an unfound secret door don't count: a seal across the only open corridor left the bargain (or a
  // search) as the only way on, and the balance bot starved on floor 2 searching for it
  // (and with secrets found, nothing behind one may be cut off either)
  const before = collectReachableMask(tiles, width, height, f.entrance.x, f.entrance.y, REACHABLE_LOCKED_MASK);
  const reach = collectReachableMask(tiles, width, height, f.entrance.x, f.entrance.y, REACHABLE_LOCKED_MASK, blocked);
  const beforeAll = collectReachableMask(tiles, width, height, f.entrance.x, f.entrance.y, REACHABLE_OPEN_MASK);
  const reachAll = collectReachableMask(tiles, width, height, f.entrance.x, f.entrance.y, REACHABLE_OPEN_MASK, blocked);
  const lost = (x: number, y: number) => {
    const i = y * width + x;
    if (inRoom(x, y) || blocked.has(i)) return false;
    return (before[i] === 1 && !reach[i]) || (beforeAll[i] === 1 && !reachAll[i]);
  };
  if (lost(f.exit.x, f.exit.y)) return false;
  for (const r of f.rooms) {
    if (r.id === room.id) continue;
    const c = roomCenter(r);
    if (lost(c.x, c.y)) return false;
  }
  for (const gi of f.groundItems) if (lost(gi.x, gi.y)) return false;

  ch.doorCoords = ring.map((i) => ({ x: i % width, y: Math.floor(i / width) }));
  ch.sealOriginal = ring.map((i) => tiles[i].type);
  for (const i of ring) tiles[i].type = TileType.SealedDoor;
  return true;
}

/** Open every challenge seal on a floor (co-op): restore the doorways and put a champion's reward on its pedestal. */
export function unsealChallengeRooms(floor: DungeonFloor): void {
  for (const ch of floor.challengeRooms ?? []) {
    (ch.doorCoords ?? []).forEach((d, i) => {
      const cell = floor.tiles[d.y * floor.width + d.x];
      if (cell.type === TileType.SealedDoor) cell.type = ch.sealOriginal?.[i] ?? TileType.DoorOpen;
    });
    ch.accepted = true;
    if (ch.rewardItem && !ch.rewardClaimed) {
      const room = floor.rooms.find((r) => r.id === ch.roomId);
      if (room) {
        const c = roomCenter(room);
        floor.groundItems.push({ x: c.x, y: c.y, item: structuredClone(ch.rewardItem) });
        ch.rewardClaimed = true;
      }
    }
  }
}

const OPTIONAL_ROOM_KINDS = new Set<RoomRect['kind']>([
  'barricade_vault',
  'chasm_vault',
  'cursed_vault',
  'timed_arena',
  'elite_sanctum',
  'puzzle_vault',
  'treasure',
]);

/**
 * Validates that entrance -> exit is reachable (or boss arena is reachable on depth 5),
 * and that if a locked door exists, an Iron Key is reachable without passing through any locked door.
 */
export function validateFloor(floor: DungeonFloor, maxDepth = 25): FloorValidationResult {
  const { width, height, tiles, entrance, exit, depth } = floor;
  const unlockedMask = collectReachableMask(tiles, width, height, entrance.x, entrance.y, REACHABLE_LOCKED_MASK);

  if (isBossDepth(depth, maxDepth)) {
    const boss = floor.enemies.find((e) => e.isBoss);
    if (!boss) return { valid: false, reason: `Missing boss on Floor ${depth}` };
    if (!unlockedMask[boss.y * width + boss.x]) {
      return { valid: false, reason: `Boss is not reachable from entrance on Floor ${depth}` };
    }
    const allMask = collectReachableMask(tiles, width, height, entrance.x, entrance.y, REACHABLE_OPEN_MASK);
    if (!allMask[exit.y * width + exit.x]) {
      return { valid: false, reason: `Boss exit not reachable on Floor ${depth}` };
    }
    return { valid: true };
  }

  const exitIdx = exit.y * width + exit.x;
  if (!unlockedMask[exitIdx]) {
    return { valid: false, reason: 'Exit stairs unreachable from entrance without keys' };
  }

  // A regular descent must not require walking through lava or accepting an optional challenge.
  // Check the finished floor: decorations and puzzles can change the route after corridors are carved.
  let hasUnsafe = false;
  let hasLockedDoor = false;
  let hasBarricade = false;
  for (let i = 0; i < tiles.length; i++) {
    const t = tiles[i].type;
    if (t === TileType.Lava || !isPassable(t, false)) hasUnsafe = true;
    if (t === TileType.DoorLocked) hasLockedDoor = true;
    else if (t === TileType.Barricade) hasBarricade = true;
  }
  if (hasUnsafe) {
    // solid scenery too: a crate across the dry way left only the one through the lava (MAIN-133, floor 21)
    const safeMask = collectReachableMask(tiles, width, height, entrance.x, entrance.y, REACHABLE_SAFE_MASK);
    if (!safeMask[exitIdx]) {
      return { valid: false, reason: 'Exit requires lava or an optional puzzle' };
    }
  }

  if (hasLockedDoor) {
    const keyReachable = floor.groundItems.some(
      (gi) => gi.item.templateId === 'iron_key' && unlockedMask[gi.y * width + gi.x] === 1
    );
    if (!keyReachable) {
      return { valid: false, reason: 'Locked door present but Iron Key is not reachable' };
    }
  }

  if (hasBarricade) {
    const flameReachable = floor.groundItems.some(
      (gi) => gi.item.templateId === 'potion_liquid_flame' && unlockedMask[gi.y * width + gi.x] === 1
    );
    if (!flameReachable) {
      return { valid: false, reason: 'Barricade vault present but Potion of Liquid Flame is not reachable' };
    }
  }

  // Phase 4: everything a hero can interact with must be reachable (secret doors count as found)
  {
    const allMask = collectReachableMask(tiles, width, height, entrance.x, entrance.y, REACHABLE_ALL_NO_OBSTACLE_MASK);
    for (const room of floor.rooms) {
      if (OPTIONAL_ROOM_KINDS.has(room.kind)) continue;
      let total = 0, reached = 0;
      for (let y = room.y; y < room.y + room.h; y++) for (let x = room.x; x < room.x + room.w; x++) {
        const i = y * width + x, tile = tiles[i];
        if (tile.roomId !== room.id || !isPassable(tile.type) || tile.type === TileType.Water || tile.type === TileType.Lava) continue;
        total++;
        if (allMask[i]) reached++;
      }
      if (!total || reached / total <= 0.85) return { valid: false, reason: `Room ${room.id} is mostly inaccessible` };
    }
    for (const s of floor.sconces ?? []) {
      if (!allMask[s.fy * width + s.fx]) return { valid: false, reason: `Sconce at ${s.x},${s.y} cannot be reached` };
    }
    if (floor.explorer) {
      const exIdx = floor.explorer.y * width + floor.explorer.x;
      if (!isPassable(tiles[exIdx].type, false) || !allMask[exIdx]) {
        return { valid: false, reason: 'Explorer unreachable' };
      }
      // Phase 6 §4: the waiting explorer blocks their tile (bumping only talks), so they must never stand in the only
      // way on: with nothing to give them, the floor past them was cut off for good (bot sweep SIM-12, floor 2).
      // crates, pillars and other solid scenery count as closed here: a crate across the other way left no way on (MAIN-110, floor 13)
      const aroundMask = collectReachableMask(tiles, width, height, entrance.x, entrance.y, REACHABLE_PASSABLE_MASK, undefined, exIdx);
      if (!aroundMask[exitIdx]) return { valid: false, reason: 'Explorer blocks the only way to the exit' };
    }
    for (const r of floor.rituals ?? []) {
      if (!allMask[r.y * width + r.x]) return { valid: false, reason: 'Ritual altar unreachable' };
    }
    // Furnishings and puzzles are added after actors and loot; do not leave ordinary content stranded by them.
    for (const item of floor.groundItems) {
      const i = item.y * width + item.x;
      const room = floor.rooms[tiles[i].roomId];
      if ((!room || !OPTIONAL_ROOM_KINDS.has(room.kind)) && !allMask[i]) return { valid: false, reason: `Item at ${item.x},${item.y} unreachable` };
    }
    for (const enemy of floor.enemies) {
      const i = enemy.y * width + enemy.x;
      const room = floor.rooms[tiles[i].roomId];
      if ((!room || !OPTIONAL_ROOM_KINDS.has(room.kind)) && !allMask[i]) return { valid: false, reason: `Enemy at ${enemy.x},${enemy.y} unreachable` };
    }
    for (const c of floor.chests) {
      const rid = tiles[c.y * width + c.x].roomId;
      const kind = rid >= 0 ? floor.rooms[rid]?.kind : 'standard';
      if (kind !== 'standard' && kind !== 'exit') continue; // vault chests have their own puzzle checks
      if (!allMask[c.y * width + c.x]) return { valid: false, reason: `Chest at ${c.x},${c.y} unreachable` };
    }
  }

  if (floor.rooms.some((r) => r.kind === 'chasm_vault')) {
    const levReachable = floor.groundItems.some(
      (gi) => gi.item.templateId === 'potion_levitation' && unlockedMask[gi.y * width + gi.x] === 1
    );
    if (!levReachable) {
      return { valid: false, reason: 'Chasm vault present but Potion of Levitation is not reachable' };
    }
  }

  return { valid: true };
}

/** Home depth of each positional role (#2585 item 3); deeper spawns come back as tougher rare variants. */
const ROLE_HOME_DEPTH: Partial<Record<EnemyKind, number>> = {
  silt_lurker: 4,
  gaol_bulwark: 8,
  chain_binder: 8,
  shard_caller: 13,
  gilded_chaplain: 18,
};

/** Scale a positional-role enemy met below its home region: +5% stats per floor deeper, with an 'Elder' prefix. */
export function scaleRoleVariant(enemy: Enemy, depth: number): void {
  const effectiveDepth = Math.min(25, depth);
  const home = ROLE_HOME_DEPTH[enemy.kind];
  if (!home || effectiveDepth - home < 5) return;
  const k = 1 + (effectiveDepth - home) * 0.05;
  enemy.maxHp = Math.round(enemy.maxHp * k);
  enemy.hp = enemy.maxHp;
  enemy.minDmg = Math.round(enemy.minDmg * k);
  enemy.maxDmg = Math.round(enemy.maxDmg * k);
  enemy.attackSkill = Math.round(enemy.attackSkill * k);
  enemy.defenseSkill = Math.round(enemy.defenseSkill * k);
  enemy.dr = Math.round(enemy.dr * k);
  enemy.exp = Math.round(enemy.exp * k);
  enemy.maxLvl += effectiveDepth - home;
  if (!enemy.name.startsWith('Elder ')) enemy.name = `Elder ${enemy.name}`;
}

const ABYSSAL_VISITORS: Record<RegionId, EnemyKind[]> = {
  sewers: ['chain_binder', 'shade_duelist'],
  prison: ['spinner', 'dwarf_warlock'],
  caves: ['gaol_bulwark', 'shade_duelist'],
  metropolis: ['evil_eye', 'cinder_herald'],
  halls: ['dwarf_warlock', 'chain_binder'],
};

function abyssalMixTable(
  base: { item: EnemyKind; weight: number }[],
  region: RegionId,
  depth: number
): { item: EnemyKind; weight: number }[] {
  const visitors = ABYSSAL_VISITORS[region] ?? ['evil_eye', 'shade_duelist'];
  const extraWeight = 12;
  const out = [...base];
  for (const kind of visitors) {
    if (!out.some((e) => e.item === kind)) out.push({ item: kind, weight: extraWeight });
  }
  return out;
}

/** Below floor 25: creatures fit for the depth (abyss.ts), and from floor 31 often a second twist on top of the first. */
function applyEndlessFloorLayer(floor: DungeonFloor, floorSeed: number, allocId: () => string): void {
  settleAbyssFloor(floor, new SeededRNG(hashSeed(`${floorSeed}|abyss-foes|${floor.depth}`)));
  if (isBossDepth(floor.depth, 999) || floor.depth < 31) return;
  const erng = new SeededRNG(hashSeed(`${floorSeed}|abyssal-twist|${floor.depth}`));
  if (!erng.chance(0.65)) return;
  const pool = (['blackout', 'flooded', 'darkness', 'haunted', 'swarm', 'treasure'] as const).filter(
    (m) => m !== floor.modifier && !(m === 'blackout' && floor.modifier === 'darkness') && !(m === 'darkness' && floor.modifier === 'blackout')
  );
  if (!pool.length) return;
  const sec = erng.pick([...pool]);
  floor.secondaryModifier = sec;
  if (sec === 'haunted') {
    const pick = floor.enemies.find((e) => !e.isBoss && !e.isAlly && !e.isElite);
    if (pick) applyEliteAffix(pick, erng.pick(ALL_ELITE_AFFIXES));
  } else if (sec === 'treasure') {
    const gp = floor.tiles.findIndex((t, i) => t.type === TileType.Floor && i !== floor.entrance.y * floor.width + floor.entrance.x);
    if (gp >= 0) {
      floor.groundItems.push({
        x: gp % floor.width,
        y: Math.floor(gp / floor.width),
        item: createItemFromTemplate('awakening_spark', allocId(), { identified: true }),
      });
    }
  }
}

/** TW-808: highlight one existing standout hook on each standard floor without adding new markers or clutter. */
function pickFloorHeart(floor: DungeonFloor, floorSeed: number): DungeonFloor['heartNote'] {
  const options: NonNullable<DungeonFloor['heartNote']>[] = [];
  if (floor.situation) {
    options.push({ kind: 'situation', title: 'Reactive Chamber', hint: floor.situation.lore.split('.')[0] + '.' });
  }
  if (floor.sleepers) {
    options.push({ kind: 'sleepers', title: 'Slumbering Hoard', hint: 'Foes lie asleep around unguarded loot in the dark.' });
  }
  if (floor.ways?.length) {
    options.push({ kind: 'way', title: 'Sealed Wall', hint: 'A wall on this floor opens to element, darkness, or noise rather than a key.' });
  }
  if (floor.strange) {
    options.push({ kind: 'strange', title: 'Strange Place', hint: 'An unusual room sits off the main route with a steep offer.' });
  }
  if (floor.meeting) {
    options.push({ kind: 'meeting', title: 'A Waiting Figure', hint: 'Someone waits on this floor with a choice that follows you down.' });
  }
  if (floor.treasuries?.length) {
    options.push({ kind: 'treasury', title: 'Crystal Vault', hint: 'An elite carries a crystal key to a locked vault here.' });
  }
  if (floor.enemies.some((e) => e.isElite && !e.isBoss)) {
    options.push({ kind: 'elite', title: 'Empowered Threat', hint: 'An elite foe prowls this floor with rare treasure.' });
  }
  if (!options.length) return undefined;
  return options[hashSeed(`heart|${floorSeed}|${floor.depth}`) % options.length];
}

/**
 * A burning fist met on an ordinary Halls floor (polish plan phase 4): the arena guardian's little sibling, about
 * half as tough and hard-hitting, so it's a dangerous regular rather than a second boss.
 */
export function makeStrayFist(enemy: Enemy): void {
  enemy.name = `Stray ${enemy.name}`;
  enemy.maxHp = enemy.hp = Math.round(enemy.maxHp * 0.45);
  enemy.minDmg = Math.round(enemy.minDmg * 0.5);
  enemy.maxDmg = Math.round(enemy.maxDmg * 0.5);
  enemy.exp = Math.round(enemy.exp * 0.8);
}

/** Who lives on this floor of the region (biomes.ts). Exported so the content validator can read them. */
export function regionSpawnTable(region: RegionId, localDepth: number): { item: EnemyKind; weight: number }[] {
  return BIOMES[region].foes(localDepth);
}
