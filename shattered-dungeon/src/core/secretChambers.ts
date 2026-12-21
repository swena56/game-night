/**
 * Secret chambers (content expansion, section 5).
 *
 * At most one hidden chamber per standard floor: a small room cut into solid rock behind a secret door, reached from
 * an ordinary room. It is never on the way anywhere, so it can never block progress, and the floor is validated again
 * after it is cut (dungeon.ts placeWorld).
 *
 * Observant players find them without tapping every wall: the tile in front of the hidden door carries a tell (seep
 * water in the cisterns, moss in the caves, ash in the halls…) and the first time it comes into view the log says
 * what you notice and the map marks the spot. Searching there (or anywhere close) opens the door as usual.
 *
 * Kinds:
 *  - relic: the region's legendary artifact on a pedestal (one floor per region at most: local depth 3)
 *  - lair:  the region's optional miniboss and its hoard (local depth 2), from regionalContent's minibosses
 *  - vault, library, camp, garden, nest: smaller finds, picked by region taste
 *
 * Everything here draws from its own generator seeded from the floor seed, so a floor without a chamber is laid out
 * exactly as before.
 */
import { SeededRNG } from './rng';
import { DIRS_4, TileType, type DungeonFloor, type Enemy, type EnemyKind, type Item, type RegionId } from './types';
import { applyEliteAffix, createEnemyFromTemplate, createItemFromTemplate, getRegionForDepth } from './content';
import { rollLoot } from './itemRarity';
import { chamberLegendary, makeLegendary } from './legendaries';
import { REGIONAL_ENCOUNTERS } from './regionalContent';

export type ChamberKind = 'relic' | 'lair' | 'vault' | 'library' | 'camp' | 'garden' | 'nest';

export interface SecretChamber {
  kind: ChamberKind;
  region: RegionId;
  /** Interior, inclusive top-left and size. */
  x: number;
  y: number;
  w: number;
  h: number;
  door: { x: number; y: number };
  /** The telltale tile in front of the door (inside the room it opens from). */
  clue: { x: number; y: number };
  clueSeen?: boolean;
  entered?: boolean;
  /** Lair: the miniboss's id and regional encounter id. */
  minibossId?: string;
  miniboss?: string;
  defeated?: boolean;
}

export interface ChamberDef {
  name: string;
  icon: string;
  /** Read on stepping inside. */
  enter: string;
  /** Journal entry unlocked on entry. */
  entry: string;
}

export const CHAMBER_DEFS: Record<ChamberKind, ChamberDef> = {
  relic: { name: 'Reliquary', icon: '★', enter: 'A sealed reliquary. Something on the pedestal has waited a long time for a hand.', entry: 'chamber_reliquary' },
  lair: { name: 'Lair', icon: '☠️', enter: 'Bones and a hoard. Whatever lives here is not one of the ordinary things.', entry: 'chamber_lair' },
  vault: { name: 'Forgotten Vault', icon: '💰', enter: 'A strongroom nobody came back for. The dust on the coins is undisturbed.', entry: 'chamber_vault' },
  library: { name: 'Hidden Library', icon: '📚', enter: 'Shelves of water-stained ledgers and a reading desk. Someone hid what they knew here.', entry: 'chamber_library' },
  camp: { name: 'Abandoned Sanctuary', icon: '🏕️', enter: "An adventurer's hideout: a bedroll, a cold pot, supplies left for whoever came next.", entry: 'chamber_camp' },
  garden: { name: 'Underground Garden', icon: '🌿', enter: 'Pale things grow here in the dark, tended once, wild now.', entry: 'chamber_garden' },
  nest: { name: 'Rare Nest', icon: '🥚', enter: 'A nest, and something large curled asleep around its hoard. Step softly.', entry: 'chamber_nest' },
};

/** What the tile in front of the hidden door looks like, and what the hero notices. */
const CLUE: Record<RegionId, { tile: TileType; line: string }> = {
  sewers: { tile: TileType.Water, line: 'Water seeps out from under the wall here, though there is no channel behind it.' },
  prison: { tile: TileType.Grass, line: 'Moss grows thick at the foot of one wall, fed by a draft that should not be there.' },
  caves: { tile: TileType.Grass, line: 'A cold draft and a ribbon of moss: the rock here is hollow.' },
  metropolis: { tile: TileType.Grass, line: 'The mortar along one wall is newer than the rest, and air moves through it.' },
  halls: { tile: TileType.Embers, line: 'Ash drifts out of a crack in the wall, warm, as if a fire burns behind it.' },
};

/** Chance a floor without a relic or lair gets a lesser chamber. */
export const CHAMBER_CHANCE = 0.35;
export const RELIC_CHANCE = 0.8;
export const LAIR_CHANCE = 0.65;

const LESSER: Record<RegionId, [ChamberKind, number][]> = {
  sewers: [['vault', 2], ['camp', 3], ['garden', 2], ['nest', 2]],
  prison: [['vault', 3], ['library', 3], ['camp', 2], ['nest', 1]],
  caves: [['vault', 2], ['garden', 3], ['nest', 3], ['camp', 1]],
  metropolis: [['vault', 3], ['library', 3], ['garden', 1], ['camp', 1]],
  halls: [['vault', 2], ['library', 2], ['camp', 2], ['nest', 2]],
};

/** The miniboss each region's lair holds: the regional encounter, a base creature and what it becomes. */
export const LAIR_MINIBOSS: Record<RegionId, { encounter: string; base: EnemyKind; name: string }> = {
  sewers: { encounter: 'drowned_bellkeeper', base: 'bog_chanter', name: 'The Drowned Bellkeeper' },
  prison: { encounter: 'the_redactor', base: 'prison_guard', name: 'The Redactor' },
  caves: { encounter: 'geode_choir', base: 'shard_caller', name: 'Choirmother of the Geodes' },
  metropolis: { encounter: 'tax_hound', base: 'golem', name: 'The Tax Hound' },
  halls: { encounter: 'ash_cartographer', base: 'shade_duelist', name: 'The Ash Cartographer' },
};

const NEST_KIND: Record<RegionId, EnemyKind> = { sewers: 'crab', prison: 'skeleton', caves: 'brute', metropolis: 'golem', halls: 'scorpio' };

export function chamberRng(floorSeed: number): SeededRNG {
  return new SeededRNG((floorSeed ^ 0x5ec2e7c4) >>> 0);
}

function localDepthOf(depth: number): number {
  return ((depth - 1) % 5) + 1;
}

/** Which chamber (if any) this floor gets. Pure: the seed and depth decide. */
export function chamberKindFor(depth: number, floorSeed: number, maxDepth = 25): ChamberKind | null {
  if (depth > Math.min(25, maxDepth)) return null; // endless depths repeat regions: no second reliquary
  const rng = chamberRng(floorSeed);
  const local = localDepthOf(depth);
  const region = getRegionForDepth(depth);
  const roll = rng.next();
  if (local === 3) return roll < RELIC_CHANCE ? 'relic' : null;
  if (local === 2 && depth > 1) return roll < LAIR_CHANCE ? 'lair' : null;
  if (roll >= CHAMBER_CHANCE) return null;
  const pool = LESSER[region];
  const total = pool.reduce((s, [, w]) => s + w, 0);
  let r = rng.next() * total;
  for (const [k, w] of pool) {
    if ((r -= w) < 0) return k;
  }
  return pool[0][0];
}

const at = (f: DungeonFloor, x: number, y: number) => (x >= 0 && y >= 0 && x < f.width && y < f.height ? f.tiles[y * f.width + x] : undefined);
const rock = (f: DungeonFloor, x: number, y: number) => {
  const c = at(f, x, y);
  return Boolean(c && c.type === TileType.Wall && c.roomId === -1);
};

/** Find a place to cut the chamber: a room edge, a wall, then untouched rock for a short passage and the room. */
function findSite(floor: DungeonFloor, rng: SeededRNG, occupied: Set<number>): Omit<SecretChamber, 'kind' | 'region'> | null {
  const entranceRoom = at(floor, floor.entrance.x, floor.entrance.y)?.roomId;
  const rooms = rng.shuffle(floor.rooms.filter((r) => r.kind === 'standard' && r.id !== entranceRoom && !r.template && !r.landmark && !r.story));
  for (const room of rooms) {
    const edge: { x: number; y: number }[] = [];
    for (let y = room.y; y < room.y + room.h; y++) for (let x = room.x; x < room.x + room.w; x++) {
      if (x === room.x || y === room.y || x === room.x + room.w - 1 || y === room.y + room.h - 1) edge.push({ x, y });
    }
    for (const t of rng.shuffle(edge)) {
      const c = at(floor, t.x, t.y);
      if (!c || c.type !== TileType.Floor || occupied.has(t.y * floor.width + t.x)) continue;
      for (const d of rng.shuffle([...DIRS_4])) {
        const door = { x: t.x + d.dx, y: t.y + d.dy };
        const hall = { x: t.x + d.dx * 2, y: t.y + d.dy * 2 };
        if (!at(floor, door.x, door.y) || at(floor, door.x, door.y)!.type !== TileType.Wall || occupied.has(door.y * floor.width + door.x)) continue;
        const px = d.dy !== 0 ? 1 : 0;
        const py = d.dx !== 0 ? 1 : 0;
        if (!rock(floor, hall.x, hall.y) || !rock(floor, hall.x + px, hall.y + py) || !rock(floor, hall.x - px, hall.y - py)) continue;
        // the chamber: 5 across (or 3 where the rock is tight), 3 deep, beyond the passage
        for (const half of [2, 1]) {
        const deep = 3;
        const cells: { x: number; y: number }[] = [];
        for (let k = 0; k < deep; k++) for (let s = -half; s <= half; s++) cells.push({ x: hall.x + d.dx * (k + 1) + px * s, y: hall.y + d.dy * (k + 1) + py * s });
        let ok = true;
        for (const p of cells) {
          for (let oy = -1; oy <= 1 && ok; oy++) for (let ox = -1; ox <= 1 && ok; ox++) {
            const q = { x: p.x + ox, y: p.y + oy };
            if (q.x === hall.x && q.y === hall.y) continue;
            if (!rock(floor, q.x, q.y)) ok = false;
          }
          if (!ok) break;
        }
        if (!ok) continue;
        const xs = cells.map((p) => p.x);
        const ys = cells.map((p) => p.y);
        const x0 = Math.min(...xs);
        const y0 = Math.min(...ys);
        return { x: x0, y: y0, w: Math.max(...xs) - x0 + 1, h: Math.max(...ys) - y0 + 1, door, clue: t, ...{ _hall: hall, _cells: cells, _d: d, _half: half } } as never;
        }
      }
    }
  }
  return null;
}

/**
 * Cut and furnish this floor's chamber, if it gets one. Called from placeWorld after the landmark and scenes, before
 * the floor is checked again.
 */
export function placeSecretChamber(
  floor: DungeonFloor,
  floorSeed: number,
  allocId: () => string,
  occupied: Set<number>,
  difficulty: 'normal' | 'hard' = 'normal',
  maxDepth = 25
): SecretChamber | null {
  const kind = chamberKindFor(floor.depth, floorSeed, maxDepth);
  if (!kind) return null;
  const rng = new SeededRNG((floorSeed ^ 0x2b1d7a93) >>> 0);
  const site = findSite(floor, rng, occupied) as (SecretChamber & { _hall: { x: number; y: number }; _cells: { x: number; y: number }[]; _d: { dx: number; dy: number }; _half: number }) | null;
  if (!site) return null;
  const region = getRegionForDepth(floor.depth);
  const { _hall: hall, _cells: cells, _d: d, _half: half, ...rest } = site;
  const chamber: SecretChamber = { ...rest, kind, region };
  // cut
  at(floor, chamber.door.x, chamber.door.y)!.type = TileType.DoorSecret;
  at(floor, hall.x, hall.y)!.type = TileType.Floor;
  for (const p of cells) at(floor, p.x, p.y)!.type = TileType.Floor;
  // the tell
  const clueCell = at(floor, chamber.clue.x, chamber.clue.y)!;
  clueCell.type = CLUE[region].tile;
  // furnish: the back row is the far side from the door
  const px = d.dy !== 0 ? 1 : 0;
  const py = d.dx !== 0 ? 1 : 0;
  const side = (p: { x: number; y: number }) => (p.x - hall.x) * px + (p.y - hall.y) * py;
  const rowAt = (k: number) => cells.filter((p) => (p.x - hall.x) * d.dx + (p.y - hall.y) * d.dy === k).sort((a, b) => side(a) - side(b));
  // slots are named on the wide layout (0..4); a narrow chamber folds them onto its three tiles
  const slots = (row: { x: number; y: number }[]) => [0, 1, 2, 3, 4].map((i) => row[Math.max(0, Math.min(row.length - 1, i - 2 + half))]);
  const back = slots(rowAt(3));
  const mid = slots(rowAt(2));
  const centre = (row: { x: number; y: number }[]) => row[2];
  const drop = (p: { x: number; y: number }, item: Item) => floor.groundItems.push({ x: p.x, y: p.y, item });
  const item = (tpl: string, opts: Parameters<typeof createItemFromTemplate>[2] = {}) => createItemFromTemplate(tpl, allocId(), opts);
  const loot = (tpl: string, source: 'vault' | 'reward' | 'champion' | 'elite') => rollLoot(item(tpl), floor.depth, source, floorSeed);
  const gear = (): string =>
    rng.pick(
      region === 'sewers' || region === 'prison'
        ? ['sword', 'mace', 'spear', 'leather_armor', 'mail_armor', 'studded_jack']
        : region === 'caves'
          ? ['longsword', 'runic_blade', 'brigandine', 'scale_armor']
          : ['greatsword', 'war_hammer', 'runic_blade', 'plate_armor', 'lamellar_coat', 'thornplate']
    );
  const gold = (n: number) => item('gold', { quantity: n });

  switch (kind) {
    case 'relic': {
      const id = chamberLegendary(region);
      const p = centre(back);
      at(floor, p.x, p.y)!.type = TileType.Pedestal;
      if (id) drop(p, makeLegendary(id, allocId(), (t, i) => createItemFromTemplate(t, i)));
      if (half === 2) for (const s of [back[0], back[4]]) at(floor, s.x, s.y)!.type = TileType.Statue;
      break;
    }
    case 'lair': {
      const m = LAIR_MINIBOSS[region];
      const p = centre(mid);
      const boss = makeMiniboss(m.base, m.name, allocId(), p.x, p.y, floor.depth, difficulty, rng);
      boss.carriedItems = [loot(gear(), 'champion'), gold(60 + floor.depth * 12)];
      floor.enemies.push(boss);
      chamber.minibossId = boss.id;
      chamber.miniboss = m.encounter;
      drop(centre(back), item(rng.pick(['potion_healing', 'scroll_upgrade', 'potion_strength'])));
      break;
    }
    case 'vault': {
      drop(centre(back), loot(gear(), 'vault'));
      drop(back[1], gold(40 + floor.depth * 8));
      drop(back[3], gold(30 + floor.depth * 6));
      if (rng.chance(0.35)) drop(mid[0], item('scroll_upgrade'));
      break;
    }
    case 'library': {
      for (const s of half === 2 ? [back[0], back[1], back[3], back[4]] : [back[0], back[4]]) at(floor, s.x, s.y)!.type = TileType.Bookshelf;
      drop(centre(back), item(rng.chance(0.4) ? 'scroll_upgrade' : rng.pick(['scroll_magic_mapping', 'scroll_identify', 'scroll_remove_curse', 'scroll_teleport'])));
      drop(centre(mid), item(rng.pick(['scroll_enchantment', 'scroll_magic_mapping', 'scroll_lullaby'])));
      break;
    }
    case 'camp': {
      drop(centre(back), item('ration'));
      drop(back[1], item('oil_flask'));
      drop(back[3], item('potion_healing'));
      if (rng.chance(0.5)) drop(mid[4], item(rng.pick(['throwing_knife', 'smoke_bomb', 'caltrops'])));
      break;
    }
    case 'garden': {
      for (const p of cells) if (rng.chance(0.6)) at(floor, p.x, p.y)!.type = rng.chance(0.5) ? TileType.HighGrass : TileType.Grass;
      at(floor, centre(back).x, centre(back).y)!.type = TileType.Grass;
      drop(centre(back), item(rng.pick(['seed_sungrass', 'seed_earthroot', 'seed_icecap', 'seed_firebloom'])));
      drop(back[1], item(rng.pick(['seed_dreamleaf', 'seed_swiftthistle', 'seed_sorrowmoss'])));
      drop(back[3], item(rng.pick(['honeyed_stew', 'pasty', 'trail_jerky'])));
      break;
    }
    case 'nest': {
      const p = centre(mid);
      const e = createEnemyFromTemplate(NEST_KIND[region], allocId(), p.x, p.y, difficulty);
      applyEliteAffix(e, rng.pick(['shielded', 'regenerating', 'vampiric'] as const));
      e.aiState = 'sleeping';
      floor.enemies.push(e);
      drop(centre(back), loot(gear(), 'elite'));
      drop(back[1], gold(25 + floor.depth * 6));
      break;
    }
  }
  for (const p of [hall, ...cells]) occupied.add(p.y * floor.width + p.x);
  return chamber;
}

/** A regional miniboss: a named, tougher version of a regional creature with an elite affix. */
export function makeMiniboss(base: EnemyKind, name: string, id: string, x: number, y: number, depth: number, difficulty: 'normal' | 'hard', rng: SeededRNG): Enemy {
  const e = createEnemyFromTemplate(base, id, x, y, difficulty);
  applyEliteAffix(e, rng.pick(['shielded', 'regenerating', 'explosive'] as const));
  const hpMult = 3.2 + depth * 0.05;
  e.maxHp = e.hp = Math.round(e.maxHp * hpMult);
  e.minDmg = Math.round(e.minDmg * 1.35);
  e.maxDmg = Math.round(e.maxDmg * 1.35);
  e.exp = Math.round(e.exp * 4);
  e.name = name;
  e.isElite = true;
  e.aiState = 'sleeping';
  return e;
}

export function regionalMinibossLore(encounter: string): string | undefined {
  return REGIONAL_ENCOUNTERS.find((r) => r.id === encounter)?.loreSnippet;
}

/** The clue line for a region. */
export function chamberClueLine(region: RegionId): string {
  return CLUE[region].line;
}

export function insideChamber(c: SecretChamber, x: number, y: number): boolean {
  return x >= c.x && y >= c.y && x < c.x + c.w && y < c.y + c.h;
}
