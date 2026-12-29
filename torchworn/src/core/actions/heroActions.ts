import { addFuel } from '../light';
import { setFloorMapNote } from '../exploration';
import { boonRing, getBoon } from '../boons';
import { resolveHeroAttack, willSurpriseAttack } from '../combat';
import { sweepExtras, WEAPON_ART_BASE_MULT, WEAPON_ART_MATCH_MULT, WEAPON_ART_MOMENT_MULT, weaponArtMoment } from '../combatTactics';
import { createItemFromTemplate, getWeaponFamilyArt, HERO_CLASS_DEFS, ownTalent, talentRank, UNIVERSAL_TALENTS } from '../content';
import { ALL_RINGS, ALL_WANDS, isBossDepth } from '../dungeon';
import type { EventBus } from '../events';
import { chebyshev, getTile, isSolid } from '../fov';
import { diagonalBlocked } from '../pathfinding';
import { ECONOMY, tidyPrice } from '../economy';
import { merchantOf } from '../merchantStock';
import { hashSeed, SeededRNG } from '../rng';
import { applyStatus } from '../status';
import { TileType, type DungeonFloor, type Enemy, type Hero, type Item, type LevelUpChoice } from '../types';
import { ABYSSAL_INFUSIONS, canTake, CLASS_PATHS, canPinTalent, DECOY_THROW, has, isInfusion, keystonesFor, pendingKeystoneLevel } from '../talentPaths';
import { hasRelic } from '../relics';

/**
 * Per-hero actions shared by the solo and co-op engines (polish plan phase 5): weapon arts, closing doors, haggling,
 * staff imbuing, starting boons and the pity timer.
 */
export type Log = (text: string, tone: 'info' | 'positive' | 'danger' | 'loot') => void;

export interface ArtCtx {
  floor: DungeonFloor;
  hero: Hero;
  rng: SeededRNG;
  events: EventBus;
  log: Log;
  enemyAt: (x: number, y: number) => Enemy | undefined;
  /** Land a hero hit (the engine applies guards, kills and xp). */
  hit: (target: Enemy, amount: number, source: string) => void;
  /** Told why the art was refused (co-op shows it as the reject reason). */
  reject?: (why: string) => void;
  /** In a competitive match: the PvP trims apply (the Weaponmaster's art bonus stays a dungeon power). */
  pvp?: boolean;
  /** Alive non-hostile allies (co-op) for Dagger Moment flank checks. */
  allies?: readonly Hero[];
}

/**
 * Can a Weapon Art reach (tx, ty) from where the hero stands? Null when it can, else the reason it can't. A diagonal
 * blow can't cut past a wall corner (as ordinary attacks), and a range-2 lunge needs the tile between to be open.
 * The aiming UI uses this too, so what it rings is exactly what the art will accept.
 */
export function weaponArtBlock(floor: DungeonFloor, hero: { x: number; y: number }, range: number, tx: number, ty: number): string | null {
  const dist = chebyshev(hero.x, hero.y, tx, ty);
  if (dist < 1) return 'Target an enemy, not yourself.';
  if (dist > range) return range === 1 ? 'Out of reach: step next to the foe first.' : `Out of reach: get within ${range} tiles.`;
  const dx = Math.sign(tx - hero.x);
  const dy = Math.sign(ty - hero.y);
  if (diagonalBlocked(floor, hero.x, hero.y, dx, dy)) return "A wall corner is in the way: you can't strike diagonally past it.";
  if (dist === 2) {
    const mx = hero.x + dx;
    const my = hero.y + dy;
    const mid = getTile(floor, mx, my);
    if (!mid || isSolid(mid.type) || diagonalBlocked(floor, mx, my, Math.sign(tx - mx), Math.sign(ty - my))) return 'A wall is in the way.';
  }
  return null;
}

/** Foes a Weapon Art could hit right now, nearest first (aiming rings, one-target auto-fire). */
export function weaponArtTargets<E extends { x: number; y: number; hp: number; isAlly?: boolean }>(
  floor: DungeonFloor,
  hero: { x: number; y: number },
  range: number,
  foes: readonly E[]
): E[] {
  return foes
    .filter((e) => e.hp > 0 && !e.isAlly && weaponArtBlock(floor, hero, range, e.x, e.y) === null)
    .sort((a, b) => chebyshev(hero.x, hero.y, a.x, a.y) - chebyshev(hero.x, hero.y, b.x, b.y));
}

/** Universal Weapon Art per weapon family (#2566). False (no turn) when it can't be used; `ctx.reject` gets why. */
export function useWeaponArt(ctx: ArtCtx, tx: number, ty: number): boolean {
  const { hero, floor } = ctx;
  const refuse = (why: string) => {
    ctx.log(why, 'info');
    ctx.reject?.(why);
    return false;
  };
  if (hero.weaponCharges <= 0) return refuse('No Weapon Art charges ready! Charges recover as you fight and explore.');
  const art = getWeaponFamilyArt(hero.equipment.weapon);
  const enemy = ctx.enemyAt(tx, ty);
  if (!enemy || enemy.isAlly) return refuse(`Target an enemy within range ${art.range} for ${art.name}.`);
  const blocked = weaponArtBlock(floor, hero, art.range, tx, ty);
  if (blocked) return refuse(`${art.name}: ${blocked}`);
  const dist = chebyshev(hero.x, hero.y, tx, ty);
  const moment = ctx.pvp ? { active: false } : weaponArtMoment(floor, hero, enemy, {
    surprise: willSurpriseAttack(floor, hero, enemy),
    allies: ctx.allies,
  });
  const shackleBonus = moment.active && !ctx.pvp && hasRelic(hero, 'mirror_shackle') ? 0.25 : 0;
  const infusionMoment = (hero.talents['infuse_moment'] ?? 0) * 0.1;
  const primaryMult = ctx.pvp ? WEAPON_ART_MATCH_MULT[art.family] : (moment.active ? WEAPON_ART_MOMENT_MULT : WEAPON_ART_BASE_MULT) + shackleBonus + (moment.active ? infusionMoment : 0);
  const momentTag = moment.active ? ' (Moment!)' : '';
  hero.weaponCharges -= 1;
  if (moment.active && !ctx.pvp && hasRelic(hero, 'mirror_shackle')) {
    addFuel(hero, 10);
  }
  const weapon = hero.equipment.weapon;
  const vanguardShield = !ctx.pvp && has(hero, 'ks_iron_vanguard') ? Math.min(6, hero.shield) : 0;
  if (vanguardShield > 0) hero.shield -= vanguardShield;
  const bonus = (hero.heroClass === 'duelist' ? 4 : 2) + ownTalent(hero, 'duelist', 'arms_mastery') * 3 + Math.round(vanguardShield * 1.5);
  const strike = (target: Enemy, mult: number, crit = true) => {
    const outcome = resolveHeroAttack(hero, target, ctx.rng, { surprise: true, floor: ctx.floor, pvp: ctx.pvp });
    const champMult = hero.subclass === 'champion' && !ctx.pvp ? 1.15 : 1;
    const dmg = Math.max(3, Math.round((outcome.damage + bonus) * mult * champMult));
    ctx.events.emit({ type: 'attack', attackerId: hero.id, defenderId: target.id, damage: dmg, hit: true, surprise: true, crit, x: target.x, y: target.y });
    hero.damageDealt += dmg;
    ctx.hit(target, dmg, `${weapon?.name ?? 'Weapon'} (${art.name})`);
    return dmg;
  };
  if (art.family === 'sword') {
    const mainDmg = strike(enemy, primaryMult, moment.active);
    const extras = sweepExtras(floor, hero, enemy, floor.enemies).slice(0, 2);
    for (const ex of extras) strike(ex, 1.1, false);
    ctx.log(`⚔️ ${art.name}${momentTag} cleaves ${enemy.name} for ${mainDmg}${extras.length > 0 ? ` + ${extras.length} more` : ''}!`, 'positive');
  } else if (art.family === 'spear') {
    const dx = Math.sign(tx - hero.x);
    const dy = Math.sign(ty - hero.y);
    const mid = dist === 2 ? ctx.enemyAt(hero.x + dx, hero.y + dy) : undefined;
    const dmg = strike(enemy, primaryMult, moment.active);
    if (mid && mid.id !== enemy.id && !mid.isAlly) strike(mid, 1.25, false);
    ctx.log(`🔱 ${art.name}${momentTag} skewers ${enemy.name} for ${dmg} damage!`, 'positive');
  } else if (art.family === 'axe') {
    const dmg = strike(enemy, primaryMult, moment.active);
    if (enemy.hp > 0) applyStatus(enemy.statuses, 'vulnerable', 4, 1, art.name);
    ctx.log(`🪓 ${art.name}${momentTag} shatters ${enemy.name}'s guard for ${dmg} damage (Vulnerable)!`, 'positive');
  } else if (art.family === 'dagger') {
    const dmg = strike(enemy, primaryMult, moment.active);
    applyStatus(hero.statuses, 'invisibility', 2, 1, art.name);
    ctx.log(`🗡️ ${art.name}${momentTag} strikes ${enemy.name} for ${dmg} and shrouds you in shadow!`, 'positive');
  } else {
    const dmg = strike(enemy, primaryMult, moment.active);
    if (enemy.hp > 0) applyStatus(enemy.statuses, 'paralysis', 2, 1, art.name);
    ctx.log(`🔨 ${art.name}${momentTag} stuns ${enemy.name} for ${dmg} damage!`, 'positive');
  }
  const parry = ownTalent(hero, 'duelist', 'iron_will');
  if (parry > 0) hero.shield = Math.max(hero.shield, parry * 3);
  if (hero.subclass === 'champion' && !ctx.pvp) {
    hero.shield = Math.min(Math.max(hero.maxShield, 8), hero.shield + 3);
  }
  if (hero.subclass === 'monk') {
    hero.hp = Math.min(hero.maxHp, hero.hp + 4);
    hero.shield = Math.max(hero.shield, 4);
    ctx.events.emit({ type: 'heal', targetId: hero.id, amount: 4, x: hero.x, y: hero.y });
  }
  if (!ctx.pvp && has(hero, 'ks_slipstream')) {
    applyStatus(hero.statuses, 'haste', 2, 1, 'Slipstream');
  }
  return true;
}

/** Open doors next to (x, y) that nothing stands in (#2585 item 4). `blocked` covers actors. */
export function closableDoors(floor: DungeonFloor, x0: number, y0: number, blocked: (x: number, y: number) => boolean): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const x = x0 + dx;
      const y = y0 + dy;
      const cell = getTile(floor, x, y);
      if (!cell || cell.type !== TileType.DoorOpen) continue;
      if (blocked(x, y)) continue;
      if (floor.groundItems.some((g) => g.x === x && g.y === y)) continue;
      if (floor.barrels?.some((b) => b.intact && b.x === x && b.y === y)) continue;
      out.push({ x, y });
    }
  }
  return out;
}

const CACHE_NOTE = 'Cache: ';

/** Take a stack out of the hands (already out of the pack) and leave it on the hero's tile. */
export function layDown(floor: DungeonFloor, hero: Hero, item: Item, cache: boolean, name: string): void {
  floor.groundItems.push(cache ? { x: hero.x, y: hero.y, item, cached: true } : { x: hero.x, y: hero.y, item });
  hero.quickslots = hero.quickslots.map((q) => (q === item.id ? null : q)); // no slot pinned to a dropped item
  if (cache) setFloorMapNote(floor, hero.x, hero.y, `${CACHE_NOTE}${name}${item.quantity > 1 ? ` ×${item.quantity}` : ''}`);
}

/** A cache taken back comes off the map, unless something else is still in it. */
export function clearCacheNote(floor: DungeonFloor, gi: { x: number; y: number; cached?: boolean }): void {
  if (!gi.cached || floor.groundItems.some((g) => g.cached && g.x === gi.x && g.y === gi.y)) return;
  floor.mapNotes = floor.mapNotes?.filter((n) => n.x !== gi.x || n.y !== gi.y || !n.label.startsWith(CACHE_NOTE));
}

/** #2599: orthogonal shut (or ajar) doors beside a hero: the ones whose gap they can stand square to. */
export function doorsToCrack(floor: DungeonFloor, x0: number, y0: number): { x: number; y: number }[] {
  return [[0, -1], [1, 0], [0, 1], [-1, 0]]
    .map(([dx, dy]) => ({ x: x0 + dx, y: y0 + dy }))
    .filter((d) => getTile(floor, d.x, d.y)?.type === TileType.DoorClosed);
}

/** Ease a shut door ajar or push an ajar one to. Quiet: it only carries a tile. */
export function crackDoor(floor: DungeonFloor, hero: { x: number; y: number }, x: number, y: number, events: EventBus, log: (rest: string) => void): boolean {
  if (!doorsToCrack(floor, hero.x, hero.y).some((d) => d.x === x && d.y === y)) return false;
  const cell = getTile(floor, x, y)!;
  cell.ajar = cell.ajar ? undefined : true;
  events.emit({ type: 'door_toggled', x, y, open: Boolean(cell.ajar) });
  log(cell.ajar ? 'ease the door ajar: shots pass the gap, and little else shows.' : 'push the door to.');
  return true;
}

export function shutDoors(floor: DungeonFloor, doors: { x: number; y: number }[], events: EventBus): void {
  for (const d of doors) {
    const cell = getTile(floor, d.x, d.y)!;
    cell.type = TileType.DoorClosed;
    cell.ajar = undefined;
    if (!floor.plainSenses) cell.latched = true; // doors.ts
    events.emit({ type: 'door_toggled', x: d.x, y: d.y, open: false });
  }
}

/**
 * One haggle per shop, over wares and services alike. The merchant's temper is set by the floor's seed, so trying
 * again from an older save changes nothing. Null when there's nothing to haggle over.
 */
export function haggle(floor: DungeonFloor, log: Log): 'success' | 'fail' | null {
  const m = merchantOf(floor);
  if (m.closed || (floor.shopItems.length === 0 && !m.slots.length) || floor.shopHaggled === 'success' || floor.shopHaggled === 'fail') return null;
  const b = ECONOMY.buy;
  const won = new SeededRNG(hashSeed(`${floor.seed}|merchant|haggle|${floor.depth}`)).chance(b.haggleChance);
  floor.shopHaggled = won ? 'success' : 'fail';
  for (const si of floor.shopItems) {
    if (won) si.originalPrice = si.originalPrice ?? si.price;
    si.price = tidyPrice(si.price * (won ? b.haggleWin : b.haggleLose));
  }
  if (won) log(`🎲 Haggle succeeded! The merchant grins and takes ${Math.round((1 - b.haggleWin) * 100)}% off everything.`, 'positive');
  else log(`🎲 Haggle failed! The merchant scowls and raises prices by ${Math.round((b.haggleLose - 1) * 100)}%.`, 'danger');
  return floor.shopHaggled;
}

/** Fuse a wand into an equipped Rune Rod. */
export function imbueStaff(hero: Hero, wandId: string, log: Log): boolean {
  const staff = hero.equipment.weapon;
  if (!staff || staff.templateId !== 'mages_staff') return false;
  const idx = hero.inventory.findIndex((i) => i.id === wandId && i.category === 'wand' && i.templateId.startsWith('wand_'));
  if (idx < 0) return false;
  const [wand] = hero.inventory.splice(idx, 1);
  staff.imbuedWand = wand.templateId;
  staff.level = Math.max(staff.level, wand.level);
  staff.maxCharges = Math.max(staff.maxCharges ?? 4, (wand.maxCharges ?? 3) + 1);
  staff.charges = staff.maxCharges;
  log(`Rune Rod imbued with ${wand.name}!`, 'positive');
  return true;
}

/** Grant a starting boon (#2589 item 8). False for an unknown id. */
export function grantBoon(hero: Hero, id: string, seed: string, allocId: () => string, give: (item: Item) => void, identify: (tpl: string) => void, log: Log): boolean {
  const def = getBoon(id);
  if (!def) return false;
  for (const it of def.items ?? []) {
    const item = createItemFromTemplate(it.tpl, allocId(), { quantity: it.qty ?? 1, level: it.level, identified: true });
    if (item.category === 'wand') item.charges = item.maxCharges;
    give(item);
    identify(it.tpl);
  }
  const ringTpl = boonRing(seed, def);
  if (ringTpl) {
    give(createItemFromTemplate(ringTpl, allocId(), { identified: true, cursed: false }));
    identify(ringTpl);
  }
  if (def.maxHp) {
    hero.maxHp += def.maxHp;
    hero.hp += def.maxHp;
  }
  log(`${def.icon} Starting boon: ${def.name}. ${def.desc}`, 'positive');
  return true;
}

/**
 * Pity timer (#2585 item 11): after 2 new floors without a notable find, the next new floor hides one in a room.
 * Returns the new dry count.
 */
export function applyPity(floor: DungeonFloor, dryBefore: number, maxDepth: number, rng: SeededRNG, allocId: () => string): number {
  if (floor.depth <= 1 || isBossDepth(floor.depth, maxDepth)) return dryBefore;
  const dry = dryBefore + 1;
  if (dry < 3) return dry;
  const taken = new Set(floor.groundItems.map((g) => g.y * floor.width + g.x));
  const spots: { x: number; y: number }[] = [];
  for (const r of floor.rooms) {
    for (let y = r.y + 1; y < r.y + r.h - 1; y++) {
      for (let x = r.x + 1; x < r.x + r.w - 1; x++) {
        const t = getTile(floor, x, y);
        if (!t || t.type !== TileType.Floor || taken.has(y * floor.width + x)) continue;
        if (Math.hypot(x - floor.entrance.x, y - floor.entrance.y) < 4) continue;
        spots.push({ x, y });
      }
    }
  }
  if (spots.length === 0) return dry;
  const at = spots[Math.floor(rng.next() * spots.length)];
  const pool = [...ALL_RINGS, ...ALL_WANDS, 'scroll_upgrade', 'scroll_upgrade'];
  const tid = pool[Math.floor(rng.next() * pool.length)];
  const level = tid !== 'scroll_upgrade' && floor.depth >= 8 ? 1 : 0;
  floor.groundItems.push({ x: at.x, y: at.y, item: createItemFromTemplate(tid, allocId(), { level }) });
  floor.pityHint = true;
  return 0;
}

/** Spend a talent point (max rank 3). Arcane Surge also adds a charge to every charged item. The caller recalcs. */
/**
 * Arcane Surge gives "+1 Max Charge to all wands" per rank: settle an item to its holder's rank, so wands found,
 * bought or traded after the talent was taken get it too (and a traded wand doesn't keep someone else's).
 * Returns the change in max charges.
 */
export function benefitsFromArcaneSurge(it: Item): boolean {
  return it.templateId.startsWith('wand_') || it.templateId === 'mages_staff' || it.templateId === 'holy_tome';
}

export function settleArcaneSurge(hero: Pick<Hero, 'talents'>, it: Item): number {
  if (!it.maxCharges || it.templateId === 'spirit_bow') return 0;
  const want = benefitsFromArcaneSurge(it) ? (hero.talents['arcane_surge'] ?? 0) + (hero.talents['infuse_charges'] ?? 0) : 0;
  // an item from an older save has no record: its holder's surge was already added the old way
  if (it.surgeApplied === undefined) {
    it.surgeApplied = want;
    return 0;
  }
  const delta = want - it.surgeApplied;
  if (delta === 0) return 0;
  it.maxCharges = Math.max(1, it.maxCharges + delta);
  it.surgeApplied = want;
  it.charges = Math.min(it.maxCharges, it.charges ?? 0);
  return delta;
}

/**
 * Is this a talent the hero's class has at all? `canTake` only knows ranks and order, and any other string used to pass:
 * a co-op client could name another class's talent, or one that doesn't exist, and be given it (found by sim/agents.ts).
 */
function isTalentOf(hero: Pick<Hero, 'heroClass'>, id: string): boolean {
  return (hero.heroClass === 'rogue' && id === DECOY_THROW.id)
    || keystonesFor(hero.heroClass, 6).some((k) => k.id === id)
    || keystonesFor(hero.heroClass, 12).some((k) => k.id === id)
    || keystonesFor(hero.heroClass, 18).some((k) => k.id === id)
    || ABYSSAL_INFUSIONS.some((i) => i.id === id)
    || UNIVERSAL_TALENTS.some((t) => t.id === id)
    || (CLASS_PATHS[hero.heroClass] ?? []).some((p) => p.tiers[0] === id || p.tiers[1].id === id || p.tiers[2].id === id)
    || (HERO_CLASS_DEFS[hero.heroClass]?.talents ?? []).some((t) => t.id === id);
}

export function setTalentPin(hero: Hero, id?: string): boolean {
  if (id !== undefined && !canPinTalent(hero, id)) return false;
  hero.pinnedTalent = id;
  return true;
}

export function spendTalent(hero: Hero, talentId: string, advanced = true): boolean {
  if (!advanced && talentId === DECOY_THROW.id) return false;
  if (hero.talentPoints <= 0) return false;
  const cur = hero.talents[talentId] ?? 0;
  // gameplay depth phase 3: path nodes need their tier, keystones their level, and only one keystone per level
  if (!isTalentOf(hero, talentId) || !canTake(hero, talentId)) return false;
  // record what older-save wands already carry before the rank goes up, so they still get this rank's charge
  const chargeTalent = talentId === 'arcane_surge' || talentId === 'infuse_charges';
  if (chargeTalent) for (const it of [hero.equipment.weapon, ...hero.inventory]) if (it) settleArcaneSurge(hero, it);
  hero.talents[talentId] = cur + 1;
  hero.talentPoints--;
  if (hero.pinnedTalent && !canPinTalent(hero, hero.pinnedTalent)) delete hero.pinnedTalent;
  if (chargeTalent) {
    for (const it of [hero.equipment.weapon, ...hero.inventory]) {
      if (it && settleArcaneSurge(hero, it) > 0) it.charges = Math.min(it.maxCharges ?? 0, (it.charges ?? 0) + 1);
    }
    if (talentId === 'infuse_charges') {
      hero.maxWeaponCharges += 1;
      hero.weaponCharges = Math.min(hero.maxWeaponCharges, hero.weaponCharges + 1);
    }
  }
  if (talentId === 'infuse_vigor') {
    hero.maxHp += 6;
    hero.hp = Math.min(hero.maxHp, hero.hp + 6);
  }
  if (isInfusion(talentId)) {
    (hero.abyssalInfusions ??= {})[talentId] = (hero.abyssalInfusions?.[talentId] ?? 0) + 1;
  }
  return true;
}

/**
 * The level-up talent draft (gameplay depth phase 3): a waiting keystone is offered on its own (a choice of two);
 * otherwise three picks from the hero's open path nodes and tier-1 class talents, with at most one universal talent
 * when the paths can fill the rest. Once open talents run out, Abyssal Infusions fill the draft.
 */
export function talentDraft(hero: Hero, rng: SeededRNG, advanced = true): LevelUpChoice[] {
  const ks = pendingKeystoneLevel(hero);
  if (ks) {
    return keystonesFor(hero.heroClass, ks).map((k) => ({
      talentId: k.id, name: k.name, description: k.desc, currentRank: 0, nextRank: 1, statPreview: `Keystone (level ${k.level})`,
    }));
  }
  const classDef = HERO_CLASS_DEFS[hero.heroClass] ?? HERO_CLASS_DEFS.warrior;
  const paths = CLASS_PATHS[hero.heroClass] ?? [];
  const pathOf = (tid: string) => paths.find((p) => p.tiers[0] === tid || p.tiers[1].id === tid || p.tiers[2].id === tid);
  type Pick = { id: string; name: string; desc: string; preview: (r: number) => string };
  const classPool: Pick[] = [
    ...classDef.talents.map((t) => ({
      id: t.id,
      name: t.name,
      desc: t.desc,
      preview: (r: number) => {
        const stat = t.id.endsWith('_iron_will') ? `+${r * 2} Shield / Barrier` : t.id.endsWith('_arms_mastery') ? `+${r * 2} Surprise & Zap DMG` : `+${r * 3} Eat Heal / +${r} Charge`;
        const p = pathOf(t.id);
        return p ? `${p.name} I · ${stat}` : stat;
      },
    })),
    ...paths.flatMap((p) => [p.tiers[1], p.tiers[2]].map((n, i) => ({ id: n.id, name: n.name, desc: n.desc, preview: () => (i === 0 ? `${p.name} II` : `${p.name} III · closes the last tier of your other paths`) }))),
  ].filter((p) => canTake(hero, p.id));
  const universal: Pick[] = UNIVERSAL_TALENTS.map((t) => ({ id: t.id, name: t.name, desc: t.desc, preview: t.statFormula })).filter((p) => canTake(hero, p.id));
  const infusions: Pick[] = ABYSSAL_INFUSIONS.map((i) => ({ id: i.id, name: i.name, desc: i.desc, preview: i.preview })).filter((p) => canTake(hero, p.id));
  if (advanced && canTake(hero, DECOY_THROW.id)) {
    classPool.push({ id: DECOY_THROW.id, name: DECOY_THROW.name, desc: DECOY_THROW.desc, preview: () => 'Capstone · closes the other capstones' });
  }
  const fromClass = rng.shuffle(classPool);
  const fromUni = rng.shuffle(universal);
  const fromInf = rng.shuffle(infusions);
  const picks = [...fromClass.slice(0, Math.max(2, 3 - fromUni.length)), ...fromUni.slice(0, 1)];
  // top up from whatever is left (including infusions once standard pools fill up)
  for (const p of [...fromClass, ...fromUni, ...fromInf]) if (picks.length < 3 && !picks.includes(p)) picks.push(p);
  const planned = advanced ? fromClass.find((p) => p.id === hero.pinnedTalent) : undefined;
  if (planned && !picks.includes(planned)) {
    const slot = picks.map((p) => fromClass.includes(p)).lastIndexOf(true);
    if (slot >= 0) picks[slot] = planned;
  }
  return picks.slice(0, 3).map((p) => {
    const cur = hero.talents[p.id] ?? 0;
    return { talentId: p.id, name: p.name, description: p.desc, currentRank: cur, nextRank: cur + 1, statPreview: p.preview(cur + 1) };
  });
}
