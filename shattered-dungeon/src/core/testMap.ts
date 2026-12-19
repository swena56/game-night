import { createItemFromTemplate, getRegionForDepth } from './content';
import { TileType, type DungeonFloor, type ShopItem, type TileCell } from './types';

/**
 * Dev-only test map (debug hosts only, see ui/debugHost.ts): one open, fully lit arena for trying any monster or item
 * in a real run. A few pillars to break line of sight, a water pool, grass, stairs both ways, torches on the walls.
 * A wall with a door and an alchemy pot sit beside the start, and three chests (one a mimic) just north of it. The region (and so its textures, music and lighting)
 * follows the depth it is loaded at.
 */
export const TEST_MAP_W = 31;
export const TEST_MAP_H = 23;

export function buildTestMapFloor(depth: number, seed = 1): DungeonFloor {
  const W = TEST_MAP_W;
  const H = TEST_MAP_H;
  const tiles: TileCell[] = [];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const edge = x === 0 || y === 0 || x === W - 1 || y === H - 1;
      tiles.push({ type: edge ? TileType.Wall : TileType.Floor, visible: false, explored: true, fire: 0, toxicGas: 0, paralyticGas: 0, variant: (x * 7 + y * 13) % 4, roomId: edge ? -1 : 0 });
    }
  }
  const set = (x: number, y: number, type: TileType, extra: Partial<TileCell> = {}) => Object.assign(tiles[y * W + x], { type }, extra);
  // pillars: a ring of four plus two near the walls, to test line of sight and ranged foes
  for (const [x, y] of [[9, 7], [21, 7], [9, 15], [21, 15], [15, 4], [15, 18]]) set(x, y, TileType.Wall, { roomId: -1 });
  // a shallow pool and some grass (high grass hides, so it is worth testing stealth against)
  for (let y = 16; y <= 19; y++) for (let x = 3; x <= 6; x++) set(x, y, TileType.Water, { waterDepth: x === 3 || x === 6 || y === 16 || y === 19 ? 1 : 2 });
  for (let y = 3; y <= 6; y++) for (let x = 24; x <= 27; x++) set(x, y, (x + y) % 3 === 0 ? TileType.HighGrass : TileType.Grass);
  // a wall with a wooden door just south of the start, and an alchemy pot beside it, for tap and door tests
  // (#2752, #2753, #2759); the hero starts at (15, 14)
  for (let x = 11; x <= 19; x++) set(x, 17, x === 13 ? TileType.DoorClosed : TileType.Wall, { roomId: -1 });
  set(18, 14, TileType.AlchemyPot);
  // a small market corner, a patch of burning floor and perilous down stairs, so the shop, fire and stair looks can be
  // checked without hunting for them (botwatch review 2026-12-09)
  const shop = { id: 1, x: 22, y: 9, w: 7, h: 5, kind: 'shop' } as DungeonFloor['rooms'][number];
  for (let y = shop.y; y < shop.y + shop.h; y++) for (let x = shop.x; x < shop.x + shop.w; x++) tiles[y * W + x].roomId = 1;
  const wares: [string, number, number?][] = [['potion_healing', 75], ['scroll_identify', 55], ['scroll_remove_curse', 65], ['oil_flask', 35], ['ration', 40], ['trail_jerky', 28], ['spear', 110], ['scroll_upgrade', 84, 140]];
  const shopItems: ShopItem[] = wares.map(([tpl, price, was], i) => ({
    x: shop.x + 1 + (i % (shop.w - 2)),
    y: shop.y + 1 + Math.floor(i / (shop.w - 2)),
    item: createItemFromTemplate(tpl, `tm_shop_${i}`, { identified: true }),
    price,
    ...(was ? { isDeal: true, originalPrice: was } : {}),
  }));
  // fire burns down one step a turn: a long-lived patch stays lit for a whole test session
  for (let y = 10; y <= 11; y++) for (let x = 6; x <= 7; x++) tiles[y * W + x].fire = 400;
  const entrance = { x: 3, y: 3 };
  const exit = { x: W - 4, y: H - 4 };
  set(entrance.x, entrance.y, TileType.StairsUp);
  set(exit.x, exit.y, TileType.StairsDown);
  const torches: { x: number; y: number }[] = [];
  for (let x = 4; x < W - 2; x += 8) torches.push({ x, y: 0 }, { x, y: H - 1 });
  for (let y = 5; y < H - 2; y += 8) torches.push({ x: 0, y }, { x: W - 1, y });
  return {
    depth,
    region: getRegionForDepth(depth),
    width: W,
    height: H,
    tiles,
    rooms: [{ id: 0, x: 1, y: 1, w: W - 2, h: H - 2, kind: 'standard' } as DungeonFloor['rooms'][number], shop],
    perilousStairs: { ...exit },
    entrance,
    exit,
    enemies: [],
    groundItems: [],
    // a shut chest, an emptied one and a dormant mimic near the start, to check the chest looks and the lid opening
    chests: [
      { id: 'tm_chest', x: 13, y: 12, opened: false, locked: false, items: [createItemFromTemplate('potion_healing', 'tm_chest_potion', { identified: true })] },
      { id: 'tm_chest_open', x: 15, y: 11, opened: true, locked: false, items: [] },
      { id: 'tm_mimic', x: 17, y: 12, opened: false, locked: false, isMimic: true, items: [createItemFromTemplate('ration', 'tm_mimic_ration', { identified: true })] },
    ],
    shopItems,
    shrines: [],
    barrels: [],
    bossDefeated: true,
    bossAwakened: false,
    torches,
    seed,
  };
}
