/**
 * Handcrafted room templates (dungeon identity round, 2026-12-20).
 *
 * Now and then a plain room on a floor is laid out by hand instead of left empty: a drowned chapel in the
 * Cisterns, a gallows yard in the Gaol, a crystal grotto in the Caves, a fallen archive in the Metropolis, an ember
 * altar in the Halls. Each one plays differently (pillars to break line of sight, aisles that make chokepoints,
 * grass that hides what lies in it, water that carries a shock, lava that splits the floor) and holds something
 * worth the detour. The first time the room comes into view the hero reads a line about it.
 *
 * A template lays over plain floor or the generator's soft dressing (puddles, grass, embers) but never over
 * doors, traps, stairs or anything standing in the room.
 *
 * Placement draws from its own generator, seeded from the floor seed, and runs last in generateStandardFloor, so a
 * floor that gets no template is laid out exactly as before, and the same seed always gives the same room.
 * Every blocking tile goes through tryBlock, and lava is checked as if it were a wall, so nothing is ever cut off.
 */
import { SeededRNG } from './rng';
import { createItemFromTemplate } from './content';
import { tryBlock, type Grid } from './variety';
import { TileType, type Chest, type Enemy, type GroundItem, type Item, type RegionId, type RoomRect, type ShrineData } from './types';

export interface RoomTemplate {
  id: string;
  name: string;
  region: RegionId;
  /** Rows of the layout. '.' floor (kept), '#' pillar, '~' water, '"' tall grass, ',' grass, 'B' bookshelf,
   *  '*' crystal, 'L' lava, 'P' pedestal with the reward, 'R' the reward on the floor. */
  rows: string[];
  /** Shown once, the first time the room comes into view. */
  lore: string;
  /** Reward template ids, one picked. */
  rewards: string[];
}

export const ROOM_TEMPLATES: readonly RoomTemplate[] = [
  {
    id: 'drowned_chapel',
    name: 'Drowned Chapel',
    region: 'sewers',
    rows: ['~#~#~', '~~P~~', '~#~#~'],
    lore: 'A drowned chapel: pillars stand knee-deep around an altar, and something glints on it. Water carries a charge, and freezes.',
    rewards: ['potion_frost', 'scroll_magic_mapping', 'oil_flask_large', 'potion_shielding'],
  },
  {
    id: 'gallows_yard',
    name: 'Gallows Yard',
    region: 'prison',
    rows: ['#.#.#', '..R..', '#.#.#'],
    lore: 'A gallows yard: rows of posts where prisoners were chained. The posts block a bowshot, and a dropped bundle lies in the straw.',
    rewards: ['potion_healing', 'scroll_teleport', 'stone_blink', 'oil_flask_large'],
  },
  {
    id: 'crystal_grotto',
    name: 'Crystal Grotto',
    region: 'caves',
    rows: ['*"""*', '""R""', '*"""*'],
    lore: 'Crystals ring a grotto where the grass grows waist-high in their glow. Anything could be lying in it, or waiting in it.',
    rewards: ['seed_sungrass', 'potion_haste', 'scroll_enchantment', 'potion_healing'],
  },
  {
    id: 'fallen_archive',
    name: 'Fallen Archive',
    region: 'metropolis',
    rows: ['BB.BB', '..R..', 'BB.BB'],
    lore: 'A fallen archive: shelves stand in narrow aisles, books swollen with damp. One shelf was pulled aside, as if to hide something.',
    rewards: ['scroll_upgrade', 'scroll_enchantment', 'scroll_remove_curse', 'stone_enchantment'],
  },
  {
    id: 'ember_altar',
    name: 'Ember Altar',
    region: 'halls',
    rows: ['L...L', '..P..', 'L...L'],
    lore: 'An ember altar: molten channels cut the floor around a blackened offering stone. Fire spreads fast here; mind the gas.',
    rewards: ['potion_strength', 'scroll_upgrade', 'potion_purification', 'potion_shielding'],
  },
  {
    id: 'sunken_belltower',
    name: 'Sunken Belltower',
    region: 'sewers',
    rows: ['~#~#~', '~.P.~', '.~~~.'],
    lore: 'A sunken belltower: its cracked bronze frame rises from waist-deep water, ripples still circling the plinth.',
    rewards: ['potion_healing', 'scroll_identify', 'potion_levitation', 'oil_flask_large'],
  },
  {
    id: 'cistern_sluice',
    name: 'Cistern Sluice',
    region: 'sewers',
    rows: ['~~#~~', '..R..', '~~#~~'],
    lore: 'A cistern sluice: twin stone piers funnel dark runoff through the chamber, leaving dry footing only in the center.',
    rewards: ['potion_purification', 'scroll_teleport', 'potion_frost', 'oil_flask_large'],
  },
  {
    id: 'wardens_mess',
    name: "Warden's Mess",
    region: 'prison',
    rows: ['#...#', '.B.B.', '..R..'],
    lore: "A warden's mess: overturned trestles and water-stained ledgers. Someone left a satchel behind when the cells broke.",
    rewards: ['ration', 'potion_healing', 'scroll_remove_curse', 'oil_flask_large'],
  },
  {
    id: 'iron_pillory',
    name: 'Iron Pillory',
    region: 'prison',
    rows: ['.#.#.', '.~R~.', '.#.#.'],
    lore: 'An iron pillory: four chained posts ring a rusted floor drain. Narrow angles reward careful footwork.',
    rewards: ['potion_shielding', 'stone_blink', 'scroll_magic_mapping', 'potion_haste'],
  },
  {
    id: 'glowing_spring',
    name: 'Glowing Spring',
    region: 'caves',
    rows: ['*~~~*', '~.P.~', '*"."*'],
    lore: 'A glowing spring: mineral water pools beneath crystal veins, feeding a ring of pale cave grass.',
    rewards: ['potion_healing', 'seed_sungrass', 'potion_purification', 'potion_frost'],
  },
  {
    id: 'echo_sinkhole',
    name: 'Echo Sinkhole',
    region: 'caves',
    rows: ['*...*', '""R""', '#...#'],
    lore: 'An echo sinkhole: crystalline spires and waist-high moss muffle every footstep around the hollow.',
    rewards: ['scroll_magic_mapping', 'potion_invisibility', 'stone_enchantment', 'potion_haste'],
  },
  {
    id: 'clockwork_foundry',
    name: 'Clockwork Foundry',
    region: 'metropolis',
    rows: ['#L.L#', '..P..', '#...#'],
    lore: 'A clockwork foundry: twin quench-channels flank a blackened anvil where brass automatons were once tempered.',
    rewards: ['scroll_upgrade', 'potion_strength', 'stone_enchantment', 'potion_shielding'],
  },
  {
    id: 'guild_scriptorium',
    name: 'Guild Scriptorium',
    region: 'metropolis',
    rows: ['B.B.B', '..R..', 'B,,,B'],
    lore: 'A guild scriptorium: tall reading aisles of rotted vellum still shelter an intact scroll case.',
    rewards: ['scroll_enchantment', 'scroll_identify', 'scroll_teleport', 'scroll_remove_curse'],
  },
  {
    id: 'ashen_reliquary',
    name: 'Ashen Reliquary',
    region: 'halls',
    rows: ['#L#L#', '..P..', '.".".'],
    lore: 'An ashen reliquary: obsidian pillars and molten troughs guard a scorched offering plinth.',
    rewards: ['scroll_upgrade', 'potion_healing', 'potion_invisibility', 'stone_enchantment'],
  },
  {
    id: 'slag_basin',
    name: 'Slag Basin',
    region: 'halls',
    rows: ['L~~~L', '..R..', 'L...L'],
    lore: 'A slag basin: boiling channels hiss against a quench pool, shrouding the center in scalding mist.',
    rewards: ['potion_purification', 'potion_shielding', 'scroll_teleport', 'oil_flask_large'],
  },
];

/** Chance a floor gets one templated room. */
export const TEMPLATE_CHANCE = 0.6;

export function templateRng(floorSeed: number): SeededRNG {
  return new SeededRNG((floorSeed ^ 0x51ab7e3c) >>> 0);
}

export interface TemplateCtx extends Grid {
  floorSeed: number;
  region: RegionId;
  rooms: RoomRect[];
  entrance: { x: number; y: number };
  exit: { x: number; y: number };
  enemies: Enemy[];
  groundItems: GroundItem[];
  chests: Chest[];
  shrines: ShrineData[];
  allocId: () => string;
  /** Other things standing on the floor (quest-giver, prisoner, shop stalls, barrels) that a block must not cover. */
  reserved?: { x: number; y: number }[];
}

export interface PlacedTemplate {
  roomId: number;
  templateId: string;
  lore: string;
  clued: boolean;
  x: number;
  y: number;
}

/** Ground a template may lay over: plain floor and the soft dressing the generator scatters (puddles, grass). */
const SOFT = new Set<TileType>([TileType.Floor, TileType.Water, TileType.Grass, TileType.HighGrass, TileType.Embers]);
const BLOCK: Record<string, TileType> = { '#': TileType.Statue, B: TileType.Bookshelf, '*': TileType.Crystal };
const OPEN: Record<string, TileType> = { '~': TileType.Water, '"': TileType.HighGrass, ',': TileType.Grass, P: TileType.Pedestal };

/** Place at most one template on a standard floor. Returns what was placed, or null. */
export function placeRoomTemplate(ctx: TemplateCtx): PlacedTemplate | null {
  const rng = templateRng(ctx.floorSeed);
  if (!rng.chance(TEMPLATE_CHANCE)) return null;
  const pool = ROOM_TEMPLATES.filter((t) => t.region === ctx.region);
  if (pool.length === 0) return null;
  const tpl = rng.pick(pool);
  // the layout turns on its side to fit a tall room
  const turned: RoomTemplate = { ...tpl, rows: [...tpl.rows[0]].map((_, i) => tpl.rows.map((row) => row[i]).join('')) };
  const fits = (r: RoomRect, t: RoomTemplate) => r.w >= t.rows[0].length && r.h >= t.rows.length;
  const candidates = ctx.rooms.filter((r) => r.kind === 'standard' && !r.feature && (fits(r, tpl) || fits(r, turned)));
  for (const r of rng.shuffle([...candidates])) {
    // try both turns that fit, and every offset in the room from the middle outward
    for (const use of [tpl, turned].filter((t) => fits(r, t)).sort((a, b) => (r.w >= r.h ? b.rows[0].length - a.rows[0].length : a.rows[0].length - b.rows[0].length))) {
      const tw = use.rows[0].length;
      const th = use.rows.length;
      const mx = r.x + (r.w - tw) / 2;
      const my = r.y + (r.h - th) / 2;
      const spots: { x: number; y: number }[] = [];
      for (let oy = r.y; oy <= r.y + r.h - th; oy++) for (let ox = r.x; ox <= r.x + r.w - tw; ox++) spots.push({ x: ox, y: oy });
      spots.sort((a, b) => Math.abs(a.x - mx) + Math.abs(a.y - my) - (Math.abs(b.x - mx) + Math.abs(b.y - my)) || a.y - b.y || a.x - b.x);
      for (const o of spots) {
        const placed = tryStamp(ctx, r, use, o.x, o.y);
        if (!placed) continue;
        r.template = tpl.id;
        const reward = createItemFromTemplate(rng.pick(tpl.rewards), ctx.allocId(), { level: 1 });
        ctx.groundItems.push({ x: placed.x, y: placed.y, item: reward as Item });
        return { roomId: r.id, templateId: tpl.id, lore: tpl.lore, clued: false, x: placed.x, y: placed.y };
      }
    }
  }
  return null;
}

function tryStamp(ctx: TemplateCtx, r: RoomRect, tpl: RoomTemplate, ox: number, oy: number): { x: number; y: number } | null {
  const at = (x: number, y: number) => ctx.tiles[y * ctx.width + x];
  const occupied = (x: number, y: number) =>
    ctx.enemies.some((e) => (e.x === x && e.y === y) || e.patrol?.some((p) => p.x === x && p.y === y)) ||
    ctx.groundItems.some((g) => g.x === x && g.y === y) ||
    ctx.chests.some((c) => c.x === x && c.y === y) ||
    ctx.shrines.some((s) => s.x === x && s.y === y) ||
    !!ctx.reserved?.some((p) => p.x === x && p.y === y) ||
    (x === ctx.entrance.x && y === ctx.entrance.y) ||
    (x === ctx.exit.x && y === ctx.exit.y);
  let reward: { x: number; y: number } | null = null;
  // every cell the template touches must be this room's plain floor, and nothing may stand where it changes a tile
  for (let j = 0; j < tpl.rows.length; j++) {
    for (let i = 0; i < tpl.rows[j].length; i++) {
      const ch = tpl.rows[j][i];
      const x = ox + i;
      const y = oy + j;
      const c = at(x, y);
      if (!c || c.roomId !== r.id || !SOFT.has(c.type)) return null;
      if (ch !== '.' && occupied(x, y)) return null;
      if (ch === 'P' || ch === 'R') reward = { x, y };
    }
  }
  if (!reward) return null;
  const saved: { x: number; y: number; t: TileType }[] = [];
  const set = (x: number, y: number, t: TileType) => {
    saved.push({ x, y, t: at(x, y).type });
    at(x, y).type = t;
  };
  const undo = () => {
    for (let k = saved.length - 1; k >= 0; k--) at(saved[k].x, saved[k].y).type = saved[k].t;
  };
  // open tiles first (they never block), then blocking ones and lava through the reachability guard
  const blocks: Record<string, { x: number; y: number }[]> = {};
  const lava: { x: number; y: number }[] = [];
  tpl.rows.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      const x = ox + i;
      const y = oy + j;
      if (OPEN[ch] !== undefined) set(x, y, OPEN[ch]);
      else if (BLOCK[ch] !== undefined) (blocks[ch] ??= []).push({ x, y });
      else if (ch === 'L') lava.push({ x, y });
    })
  );
  for (const [ch, cells] of Object.entries(blocks)) {
    const before = cells.map((p) => at(p.x, p.y).type);
    if (!tryBlock(ctx, ctx.entrance.x, ctx.entrance.y, cells, BLOCK[ch])) {
      undo();
      return null;
    }
    cells.forEach((p, k) => saved.push({ x: p.x, y: p.y, t: before[k] }));
  }
  if (lava.length) {
    const before = lava.map((p) => at(p.x, p.y).type);
    // lava "connects" for the flood fill (you can walk into it), so check it as a wall: it must never be the only way
    if (!tryBlock(ctx, ctx.entrance.x, ctx.entrance.y, lava, TileType.Wall)) {
      undo();
      return null;
    }
    lava.forEach((p, k) => {
      saved.push({ x: p.x, y: p.y, t: before[k] });
      at(p.x, p.y).type = TileType.Lava;
    });
  }
  return reward;
}
