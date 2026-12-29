/**
 * Who keeps the shop on a floor and what is on the tables. Everything here is drawn from the floor's seed on its own
 * stream, so a seeded run always meets the same merchants with the same wares, a restock always turns over the same
 * way, and nothing here moves the layout, foes or loot of a floor.
 */
import { createItemFromTemplate, ITEM_TEMPLATES } from './content';
import { ALL_RINGS, ALL_WANDS } from './dungeon';
import { effectiveStance } from './light';
import { askingPrice, ECONOMY, MERCHANT_DEFS, tidyPrice, type MerchantKind } from './economy';
import { applyRarity, ARMOR_GLYPHS, RARITY_DEFS, rarityName, rollLoot, sealPact, WEAPON_ENCHANTS, type Rarity } from './itemRarity';
import { ownArtifact, ownWares } from './expansionLoot';
import { isPassable } from './fov';
import { hashSeed, SeededRNG } from './rng';
import { RUNE_DEFS } from './runes';
import { TileType, type DungeonFloor, type Hero, type Item, type MerchantState, type RoomRect, type RuneId, type ShopItem } from './types';

interface Ware {
  tpl: string;
  quantity?: number;
  /** a sure-cursed, sure-strong bargain */
  pact?: boolean;
  /** forced tier: this is the merchant's showpiece */
  showpiece?: Rarity;
}

function stream(floorSeed: number, salt: string): SeededRNG {
  return new SeededRNG(hashSeed(`${floorSeed}|merchant|${salt}`));
}

function weighted<T extends string>(rng: SeededRNG, weights: Partial<Record<T, number>>): T {
  return rng.weightedPick(Object.entries(weights).map(([item, weight]) => ({ item: item as T, weight: weight as number })));
}

/** The merchant this floor should have, or null. Fixed shops need the generator's shop room; the rest are set up in a plain one. */
export function merchantPlan(depth: number, floorSeed: number, maxDepth = 25, roads = true): { kind: MerchantKind; wandering: boolean } | null {
  const rng = stream(floorSeed, 'who');
  if (maxDepth === 10) {
    const w = ECONOMY.shortRunShops[depth];
    return w ? { kind: weighted(rng, w), wandering: false } : null;
  }
  const fixed = ECONOMY.shops[depth];
  if (fixed) return { kind: weighted(rng, fixed), wandering: false };
  const r = ECONOMY.wandering;
  if (!roads) return null;
  if (rng.chance(r.floors[depth] ?? 0)) return { kind: weighted(rng, r.kinds), wandering: true };
  const l = ECONOMY.lampless;
  return depth >= l.from && stream(floorSeed, 'lampless').chance(l.chance) ? { kind: 'lampless', wandering: true } : null;
}

/**
 * Will the merchant in this room deal with this hero? The Lampless keeps no company with a torch held high: turn it
 * down, or out. Everyone else trades with anyone until they close.
 */
export function tradesWith(floor: DungeonFloor, hero: Pick<Hero, 'torchFuel' | 'hunger' | 'torchStance'>): boolean {
  const m = floor.merchant;
  return !m?.closed && (m?.kind !== 'lampless' || effectiveStance(hero) !== 'bright');
}

/** Weapons or armour of the depth's tier or the one below it. */
export function gearPool(category: 'weapon' | 'armor', depth: number): string[] {
  const top = Math.max(2, Math.min(5, Math.ceil(depth / 5) + 1));
  return Object.values(ITEM_TEMPLATES)
    .filter((t) => t.category === category && !t.alwaysIdentified && !t.exotic && (t.tier === top || t.tier === top - 1) && (t.tier ?? 0) >= 2 && t.templateId !== 'mages_staff')
    .map((t) => t.templateId);
}

const ARTIFACTS = ['artifact_chains', 'artifact_hourglass', 'artifact_chalice', 'artifact_horn', 'artifact_bell', 'artifact_lantern', 'artifact_censer'];
const DRAUGHTS = ['potion_haste', 'potion_invisibility', 'potion_levitation', 'potion_purification', 'potion_shielding'];
const VIALS = ['potion_liquid_flame', 'potion_frost', 'potion_toxic_gas'];
const SEEDS = ['seed_sungrass', 'seed_earthroot', 'seed_firebloom', 'seed_icecap', 'seed_dreamleaf', 'seed_swiftthistle', 'seed_sorrowmoss'];
const UTILITY_SCROLLS = ['scroll_magic_mapping', 'scroll_teleport', 'scroll_terror', 'scroll_lullaby', 'scroll_identify', 'scroll_remove_curse'];
const THROWN: [string, number][] = [['throwing_knife', 4], ['fishing_spear', 2], ['throwing_bola', 2], ['smoke_bomb', 2], ['caltrops', 2]];

/** Always on the table and never dear: what it takes to stay fed, lit and alive. Not refilled by a restock. */
function staples(kind: MerchantKind, depth: number): Ware[] {
  const food = depth >= 16 ? 'honeyed_stew' : 'ration';
  const oil = depth >= 11 ? 'oil_flask_large' : 'oil_flask';
  if (kind === 'lampless') return [];
  if (kind === 'peddler') return [{ tpl: oil }, { tpl: food }];
  const base: Ware[] = [{ tpl: 'potion_healing' }, { tpl: food }, { tpl: oil }];
  if (kind === 'quartermaster') base.push({ tpl: 'potion_healing' }, { tpl: 'ration' });
  if (kind === 'alchemist') base.push({ tpl: 'potion_healing' });
  return base;
}

/** The trade goods: turned over by a restock. */
function tradeGoods(kind: MerchantKind, depth: number, rng: SeededRNG): Ware[] {
  const out: Ware[] = [];
  const thrown = (): Ware => {
    const [tpl, quantity] = rng.pick(THROWN);
    return { tpl, quantity };
  };
  const some = (pool: readonly string[], n: number) => rng.shuffle([...pool]).slice(0, n).map((tpl) => ({ tpl }));
  switch (kind) {
    case 'quartermaster':
      out.push(thrown(), { tpl: 'potion_shielding' }, { tpl: 'scroll_magic_mapping' });
      break;
    case 'armorer':
      out.push(...some(gearPool('weapon', depth), 2), ...some(gearPool('armor', depth), 2), thrown());
      break;
    case 'alchemist':
      out.push({ tpl: rng.chance(0.6) ? 'potion_strength' : 'potion_shielding' }, ...some(DRAUGHTS, 2), ...some(VIALS, 1), ...some(SEEDS, 1));
      break;
    case 'arcanist':
      out.push(...some(ALL_WANDS, 2), ...some(ALL_RINGS, 1), { tpl: 'scroll_upgrade' }, ...some(UTILITY_SCROLLS, 1));
      break;
    case 'curio':
      out.push(...some(ALL_RINGS, 2), ...some(ALL_WANDS, 1), { tpl: rng.pick(gearPool(rng.chance(0.5) ? 'weapon' : 'armor', depth)), pact: true });
      break;
    case 'archivist':
      out.push(...some(UTILITY_SCROLLS, 3), { tpl: rng.chance(0.4) ? 'scroll_upgrade' : 'scroll_enchantment' }, { tpl: 'keepers_charm' }, { tpl: 'wick_cordial' });
      break;
    case 'lampless':
      out.push(
        { tpl: rng.pick(gearPool('weapon', depth)), pact: true }, { tpl: rng.pick(gearPool('armor', depth)), pact: true },
        { tpl: 'oil_lumen' }, { tpl: rng.chance(0.4) ? 'ring_gloam' : 'keepers_charm' }, { tpl: rng.pick([...ALL_RINGS]), pact: true }
      );
      return out;
    case 'peddler':
      out.push(...some(['scroll_upgrade', 'potion_strength', 'scroll_enchantment', 'potion_healing', 'potion_haste', 'scroll_magic_mapping', ...ALL_RINGS.slice(0, 3), ...ALL_WANDS.slice(0, 3)], 2), thrown());
      break;
  }
  if (kind === 'arcanist') out.push({ tpl: 'keepers_charm' });
  if (rng.chance(ECONOMY.strapChance[kind])) out.push({ tpl: 'pack_strap' });
  if ((kind === 'arcanist' || kind === 'curio') && rng.chance(0.6)) out.push({ tpl: 'stillglass_ward' });
  if ((kind === 'arcanist' || kind === 'curio' || kind === 'peddler') && rng.chance(0.5)) out.push({ tpl: 'lampblack_salt' });
  // something for the dark (no draw, so the rest of the stock is what it was)
  if (kind === 'quartermaster' || kind === 'peddler') out.push({ tpl: 'vigil_candle' });
  if (kind === 'alchemist' || kind === 'peddler') out.push({ tpl: 'wick_cordial' });
  return out;
}

let listed: Partial<Record<MerchantKind, ReadonlySet<string>>> | null = null;
/** What each merchant can have out (showpieces aside), read off the stock rules themselves by laying many tables. */
export function wareLists(): Partial<Record<MerchantKind, ReadonlySet<string>>> {
  if (listed) return listed;
  listed = {};
  for (const kind of Object.keys(MERCHANT_DEFS) as MerchantKind[]) {
    const seen = new Set<string>();
    for (let depth = 2; depth <= 24; depth += 2) {
      for (const w of staples(kind, depth)) seen.add(w.tpl);
      for (let i = 0; i < 40; i++) for (const w of tradeGoods(kind, depth, new SeededRNG(depth * 1000 + i))) seen.add(w.tpl);
    }
    listed[kind] = seen;
  }
  return listed;
}

/** The one thing worth saving for. */
function showpiece(kind: MerchantKind, depth: number, rng: SeededRNG): Ware | null {
  if (!rng.chance(ECONOMY.showpiece.chance[kind])) return null;
  const tiers = [...ECONOMY.showpiece.tiers].reverse().find((t) => depth >= t.from) ?? ECONOMY.showpiece.tiers[0];
  const tier = weighted<Rarity>(rng, tiers.weights as Partial<Record<Rarity, number>>);
  const artifact = kind === 'quartermaster' || kind === 'alchemist' || kind === 'archivist' || ((kind === 'curio' || kind === 'peddler' || kind === 'lampless') && rng.chance(0.5));
  if (artifact) return { tpl: rng.pick(ARTIFACTS), showpiece: 'epic' };
  if (kind === 'arcanist') return { tpl: rng.pick([...ALL_WANDS, ...ALL_RINGS]), showpiece: tier };
  return { tpl: rng.pick(gearPool(rng.chance(0.5) ? 'weapon' : 'armor', depth)), showpiece: tier };
}

/** #53: Reputation discount per point (4% per bounty/rescue, capped at 25%). */
export function reputationDiscount(reputation = 0): number {
  return Math.min(0.25, Math.max(0, reputation) * 0.04);
}

/** Price multipliers every ware and service on this floor shares: ascension, haggle, and #53 reputation discount. */
export function floorPriceMult(floor: Pick<DungeonFloor, 'merchant' | 'shopHaggled'>, reputation?: number): number {
  const h = floor.shopHaggled;
  const rep = reputation ?? floor.merchant?.reputation ?? 0;
  return (floor.merchant?.markup ?? 1) * (h === 'success' ? ECONOMY.buy.haggleWin : h === 'fail' ? ECONOMY.buy.haggleLose : 1) * (1 - reputationDiscount(rep));
}

function makeWare(w: Ware, id: string, floor: DungeonFloor, floorSeed: number, rng: SeededRNG): { item: Item; ask: number } {
  const item = createItemFromTemplate(w.tpl, id, { identified: true, quantity: w.quantity ?? 1, level: w.pact ? 2 : 0, cursed: w.pact });
  if (w.showpiece) applyRarity(item, w.showpiece, rng, { classic: floor.classicGear });
  else if (w.pact) {
    item.rarity = 'uncommon';
    item.value = Math.round(item.value * RARITY_DEFS.uncommon.valueMult);
    item.cursedKnown = true;
    if (!floor.classicGear) sealPact(item, String(floorSeed));
  } else rollLoot(item, floor.depth, 'shop', floorSeed, { classic: floor.classicGear });
  // a merchant knows what they are selling: nothing on the table hides a curse
  if (!w.pact) item.cursed = false;
  return { item, ask: askingPrice(item, { showpiece: Boolean(w.showpiece), pact: w.pact }) * Math.max(1, w.quantity ?? 1) };
}

/** Lay wares on the free stalls. `staplesToo` on the first stocking only. */
function layTables(floor: DungeonFloor, floorSeed: number, staplesToo: boolean): void {
  const m = floor.merchant!;
  const rng = stream(floorSeed, `stock|${m.restocks}`);
  // their own stream, so everything else on the tables is what it was; matches keep the old stock
  const own = floor.classicGear ? null : stream(floorSeed, `echoes|${m.restocks}`);
  const plain = tradeGoods(m.kind, floor.depth, rng);
  const goods = own ? ownWares(plain, m.kind, floor.depth, own) : plain;
  const show = showpiece(m.kind, floor.depth, rng);
  if (own && show?.tpl.startsWith('artifact_')) show.tpl = ownArtifact(m.kind, own) ?? show.tpl;
  // the showpiece goes down before the ordinary goods, so a small room never leaves it out
  const wares: (Ware & { staple?: boolean })[] = [
    ...(staplesToo ? staples(m.kind, floor.depth).map((w) => ({ ...w, staple: true })) : []),
    ...(show ? [show] : []),
    ...goods,
  ];
  const free = m.slots.filter((s) => !floor.shopItems.some((si) => si.x === s.x && si.y === s.y));
  const laid = wares.slice(0, Math.min(free.length, m.wandering ? ECONOMY.wandering.wares : wares.length));
  // one ordinary ware is the deal of the floor
  const dealPool = laid.map((w, i) => ({ w, i })).filter(({ w }) => !w.staple && !w.showpiece && !w.pact && w.tpl !== 'pack_strap');
  const deal = dealPool.length ? rng.pick(dealPool).i : -1;
  const mult = floorPriceMult(floor);
  // a side floor has the depth of a main one: named by depth alone, what was bought there shared an id with this floor's stock
  laid.forEach((w, i) => {
    const { item, ask } = makeWare(w, `m${floor.depth}r${m.restocks}_${i}_${(floorSeed >>> 0).toString(36)}`, floor, floorSeed, rng);
    const full = tidyPrice(ask * mult);
    const si: ShopItem = { x: free[i].x, y: free[i].y, item, price: i === deal ? tidyPrice(ask * mult * ECONOMY.buy.deal) : full };
    if (i === deal) {
      si.isDeal = true;
      si.originalPrice = full;
    }
    if (w.staple) si.staple = true;
    if (w.showpiece) si.showpiece = true;
    floor.shopItems.push(si);
  });
}

/** Enchantments this merchant can cut (a few of each kind, so what is on offer matters). Viscosity has no effect in
 * combat yet, so nobody is charged for it. */
function offeredEnchants(kind: MerchantKind, floorSeed: number): string[] {
  if (!MERCHANT_DEFS[kind].services.includes('enchant')) return [];
  const rng = stream(floorSeed, 'enchants');
  return [...rng.shuffle([...WEAPON_ENCHANTS]).slice(0, 3), ...rng.shuffle([...ARMOR_GLYPHS]).slice(0, 2)];
}

/** Two of the four elements, for a merchant who cuts runes. */
function offeredRunes(kind: MerchantKind, floorSeed: number): RuneId[] | undefined {
  if (!MERCHANT_DEFS[kind].services.includes('attune')) return undefined;
  return stream(floorSeed, 'runes').shuffle(Object.keys(RUNE_DEFS) as RuneId[]).slice(0, 2);
}

/** The elements on offer (a shop from an older save works them out on first asking). */
export function runesOf(floor: DungeonFloor): RuneId[] {
  const m = merchantOf(floor);
  return (m.runes ??= offeredRunes(m.kind, floor.seed)) ?? [];
}

/**
 * Floor tiles where a stall can stand: the inside of a shop room, or, for a merchant who takes what room there is
 * (`wide`), every tile that is not in a doorway. A plain chamber's box can hold a wall with a stretch of the next room
 * behind it, sealed perhaps (VF-64, floor 18): then only the largest part one can walk about in counts.
 */
export function stallSpots(floor: DungeonFloor, r: RoomRect, taken?: ReadonlySet<number>, wide = false): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  const inset = wide ? 0 : 1;
  const inside = (x: number, y: number) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
  const doorway = (x: number, y: number) =>
    [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
      if (inside(x + dx, y + dy)) return false;
      const t = floor.tiles[(y + dy) * floor.width + x + dx]?.type;
      return t !== undefined && t !== TileType.Wall;
    });
  const part = wide ? largestPart(floor, r) : null;
  for (let y = r.y + inset; y < r.y + r.h - inset; y++) {
    for (let x = r.x + inset; x < r.x + r.w - inset; x++) {
      const i = y * floor.width + x;
      if (part && !part.has(i)) continue;
      if (floor.tiles[i].type === TileType.Floor && !taken?.has(i) && !(wide && doorway(x, y))) out.push({ x, y });
    }
  }
  return out;
}

const DOORS: ReadonlySet<TileType> = new Set([TileType.DoorClosed, TileType.DoorOpen, TileType.DoorLocked, TileType.DoorSecret, TileType.SealedDoor, TileType.VaultGate]);

/** The largest stretch of ground inside a room's box that can be walked without a door or a step outside it. */
function largestPart(floor: DungeonFloor, r: RoomRect): Set<number> {
  const w = floor.width;
  const seen = new Set<number>();
  let best = new Set<number>();
  const open = (x: number, y: number) => {
    const t = floor.tiles[y * w + x]?.type;
    return t !== undefined && isPassable(t) && !DOORS.has(t);
  };
  for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
    if (seen.has(y * w + x) || !open(x, y)) continue;
    const part = new Set([y * w + x]);
    for (const i of part) { // a Set hands out what is added while it is walked
      const px = i % w, py = (i / w) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = px + dx, ny = py + dy;
        if (nx >= r.x && ny >= r.y && nx < r.x + r.w && ny < r.y + r.h && open(nx, ny)) part.add(ny * w + nx);
      }
    }
    for (const i of part) seen.add(i);
    if (part.size > best.size) best = part;
  }
  return best;
}

/** Most stalls a shop puts out (the rest of the room stays open to walk in). */
const MAX_STALLS = 12;

export function openShop(floor: DungeonFloor, room: RoomRect, floorSeed: number, kind: MerchantKind, wandering: boolean, taken?: ReadonlySet<number>, wide = false): MerchantState {
  const spots = stallSpots(floor, room, taken, wide).slice(0, wandering ? ECONOMY.wandering.wares : MAX_STALLS);
  floor.merchant = { kind, slots: spots, restocks: 0, tempers: 0, enchants: offeredEnchants(kind, floorSeed) };
  if (wandering) floor.merchant.wandering = true;
  floor.merchant.runes = offeredRunes(kind, floorSeed);
  floor.shopItems = [];
  layTables(floor, floorSeed, true);
  return floor.merchant;
}

/**
 * The floor's merchant. A shop from a save made before merchants had trades becomes a quartermaster with the wares
 * it already had, so nothing the player saw changes.
 */
export function merchantOf(floor: DungeonFloor): MerchantState {
  if (floor.merchant) return floor.merchant;
  const kind = ECONOMY.shops[floor.depth] ? merchantPlan(floor.depth, floor.seed)!.kind : 'quartermaster';
  const room = floor.rooms.find((r) => r.kind === 'shop');
  const slots = floor.shopItems.map((s) => ({ x: s.x, y: s.y }));
  if (room) for (const s of stallSpots(floor, room)) if (slots.length < 9 && !slots.some((o) => o.x === s.x && o.y === s.y)) slots.push(s);
  for (const si of floor.shopItems) if (['potion_healing', 'oil_flask', 'ration'].includes(si.item.templateId)) si.staple = true;
  return (floor.merchant = { kind, slots, restocks: 0, tempers: 0, enchants: offeredEnchants(kind, floor.seed) });
}

/** Clear the unsold trade goods and lay out new ones. Staples stay, and sold ones do not come back. */
export function restockShop(floor: DungeonFloor): void {
  const m = merchantOf(floor);
  m.restocks++;
  floor.shopItems = floor.shopItems.filter((s) => s.staple || s.held);
  layTables(floor, floor.seed, false);
}

/** Ascension: everything at this merchant costs more. */
export function markUpShop(floor: DungeonFloor, mult: number): void {
  if (!floor.merchant) return;
  floor.merchant.markup = mult;
  for (const s of floor.shopItems) {
    s.price = tidyPrice(s.price * mult);
    if (s.originalPrice) s.originalPrice = tidyPrice(s.originalPrice * mult);
  }
}

/** #53: Sync merchant reputation to the floor and re-price existing shop wares if discount changed. */
export function applyReputationToShop(floor: DungeonFloor, reputation: number): void {
  if (!floor.merchant) return;
  const prevRep = floor.merchant.reputation ?? 0;
  if (prevRep === reputation) return;
  floor.merchant.reputation = reputation;
  const prevFactor = 1 - reputationDiscount(prevRep);
  const nextFactor = 1 - reputationDiscount(reputation);
  if (prevFactor <= 0) return;
  const ratio = nextFactor / prevFactor;
  for (const s of floor.shopItems) {
    s.originalPrice = s.originalPrice ?? s.price;
    s.price = tidyPrice(s.price * ratio);
  }
}

/** A hero walks up to the Lampless with a bright torch: say, once, why nobody will deal. */
export function shyMerchant(floor: DungeonFloor, hero: Pick<Hero, 'x' | 'y' | 'torchFuel' | 'hunger' | 'torchStance'>, log: (t: string, tone: 'info') => void): void {
  const m = floor.merchant;
  if (!m || m.kind !== 'lampless' || m.closed || m.shied || tradesWith(floor, hero)) return;
  if (floor.rooms[floor.tiles[hero.y * floor.width + hero.x]?.roomId]?.kind !== 'shop') return;
  m.shied = true;
  log('🌑 Tables, and wares on them, and a shape behind that turns away from your torch. It might deal with you if the light were lower.', 'info');
}

/** What a merchant says when a hero first walks in: who they are, and the piece they are proudest of. */
export function merchantIntro(floor: DungeonFloor): { title: string; subtitle: string; line: string } {
  const def = MERCHANT_DEFS[merchantOf(floor).kind];
  const show = floor.shopItems.find((s) => s.showpiece);
  const piece = show ? rarityName(show.item, show.item.name, true) : null;
  return {
    title: def.name,
    subtitle: piece ? `On the centre table: ${piece}` : def.blurb,
    line: `${def.icon} ${def.name}: ${def.greeting}${piece ? ` On the centre table lies ${piece}.` : ''}`,
  };
}
