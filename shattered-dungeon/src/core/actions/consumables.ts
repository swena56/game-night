import { wornItems } from '../equipment';
import { draughtShare, type Difficulty } from '../difficulty';
import { LOUDNESS, makeNoise } from '../noise';
import { applyStatus, removeStatus } from '../status';
import { breachWeakWall } from '../section4Features';
import { edgeOptions, EDGE_LEVELS } from '../loot';
import { gearStat } from '../gearMods';
import { relicHealMult, relicOverflowShield, relicPotionHealMult } from '../relics';
import { artifactHealMult } from '../legendaries';
import { frostBurst, igniteArea, purifyArea, releaseGas } from '../environment';
import { chebyshev, hasLineOfSight, isPassable } from '../fov';
import { diagonalBlocked } from '../pathfinding';
import type { EventBus } from '../events';
import type { SeededRNG } from '../rng';
import { TileType, type DungeonFloor, type Enemy, type Hero, type Item } from '../types';
import { drinkExotic, readExotic } from './expansion';

/**
 * Potion and scroll effects shared by the solo and co-op engines (polish plan phase 5). Both engines used to keep
 * their own copy and co-op had drifted: a levitation potion and six scrolls did nothing there. One copy now.
 */
export interface ConsumeCtx {
  floor: DungeonFloor;
  hero: Hero;
  rng: SeededRNG;
  events: EventBus;
  /** Log line; co-op prefixes the player's name. */
  log: (text: string, tone: 'info' | 'combat' | 'danger' | 'positive' | 'loot' | 'boss' | 'system') => void;
  identifyTemplate: (templateId: string) => void;
  isIdentified: (item: Item) => boolean;
  displayName: (item: Item) => string;
  /** Re-derive stats after gear changes. */
  recalc: () => void;
  /** The item a targeted scroll points at, if any. */
  findItem: (id?: string) => Item | undefined;
  /** Foes the reader can see (co-op: the party's shared sight). */
  visibleEnemies: () => Enemy[];
  alertFloor: (x: number, y: number) => void;
  /** True when some actor stands on the tile (teleport won't land there). */
  occupied: (x: number, y: number) => boolean;
  frostTargets?: readonly Hero[];
  /** Challenge modifier: scales healing potion output (e.g. 0.6 for scarce_healing). */
  healMult?: number;
  /** Hard: a second draught before the first has settled does half (difficulty.ts). */
  difficulty?: Difficulty;
  turn?: number;
  /** Competitive matches: no upgrade edges. */
  competitive?: boolean;
}

/** A teleport lands where no foe within this many tiles has a clear line to it. */
const UNSEEN_WITHIN = 12;

export const SHARED_POTIONS = [
  'potion_healing', 'potion_strength', 'potion_invisibility', 'potion_levitation', 'potion_haste', 'potion_purification',
  'potion_liquid_flame', 'potion_toxic_gas', 'potion_frost', 'potion_shielding',
  'potion_undertow',
] as const;

export const SHARED_SCROLLS = [
  'scroll_upgrade', 'scroll_identify', 'scroll_remove_curse', 'scroll_magic_mapping', 'scroll_teleport', 'scroll_terror',
  'scroll_lullaby', 'scroll_enchantment', 'scroll_earth_shatter',
  'scroll_stillness', 'scroll_rekindling',
] as const;

/** Scrolls that act on one thing you pick. Read off the floor they need that pick; from the pack an old command may leave it out. */
export function scrollTargets(scroll: Pick<Item, 'templateId'>, target: Pick<Item, 'category'>, identified: boolean): boolean {
  if (scroll.templateId === 'scroll_upgrade') return ['weapon', 'armor', 'ring', 'wand'].includes(target.category);
  return scroll.templateId === 'scroll_identify' && !identified;
}
export const needsTarget = (it: Pick<Item, 'templateId'>): boolean => it.templateId === 'scroll_upgrade' || it.templateId === 'scroll_identify';

/** What can be used where it lies, without room for it in the pack. The same in solo and in a party. */
export function usableFromFloor(it: Pick<Item, 'category'>): boolean {
  return it.category === 'food' || it.category === 'fuel' || it.category === 'potion' || it.category === 'seed' || it.category === 'scroll';
}

/** Drink: the effect only (the caller consumes the item, identifies it and spends the turn). */
export function applyPotion(ctx: ConsumeCtx, item: Item): void {
  const { hero, floor } = ctx;
  ctx.events.emit({ type: 'gesture', actorId: hero.id, kind: 'drink', x: hero.x, y: hero.y, color: item.color });
  if (drinkExotic(ctx, item)) return;
  switch (item.templateId) {
    case 'potion_healing': {
      // round 2 & synergy relics: Cinder Heart, Blood Canticle, Thorned Vow
      const share = relicPotionHealMult(hero) * relicHealMult(hero) * artifactHealMult(hero) * gearStat(hero, 'mend') * (ctx.healMult ?? 1);
      const settled = draughtShare(hero, ctx.difficulty, ctx.turn);
      const rawHeal = Math.round(hero.maxHp * share * settled);
      const heal = Math.max(0, Math.min(hero.maxHp - hero.hp, rawHeal));
      const overflow = Math.max(0, rawHeal - heal);
      hero.hp += heal;
      const bonusShield = relicOverflowShield(hero, overflow);
      if (bonusShield > 0) {
        hero.shield = Math.min(hero.maxShield + 10, hero.shield + bonusShield);
        ctx.log(`🩸 Blood Canticle converts overflow healing into +${bonusShield} shielding!`, 'positive');
      }
      for (const k of ['poison', 'bleeding', 'crippled', 'weakness'] as const) removeStatus(hero.statuses, k);
      ctx.events.emit({ type: 'heal', targetId: hero.id, amount: heal, x: hero.x, y: hero.y });
      ctx.log(settled < 1 ? `Too soon after the last: the Potion of Healing mends only ${heal} HP.` : share >= 1 ? 'A Potion of Healing closes every wound.' : `A Potion of Healing mends ${heal} HP.`, 'positive');
      break;
    }
    case 'potion_strength':
      hero.strength += 1;
      ctx.log(`Newfound vigor surges through you! Strength is now ${hero.strength}.`, 'positive');
      break;
    case 'potion_invisibility':
      applyStatus(hero.statuses, 'invisibility', 20, 1, 'potion');
      ctx.log('You fade from sight, completely invisible!', 'positive');
      break;
    case 'potion_levitation':
      applyStatus(hero.statuses, 'levitation', 20, 1, 'potion');
      ctx.log('You float gently above the dungeon floor!', 'positive');
      break;
    case 'potion_haste':
      applyStatus(hero.statuses, 'haste', 20, 1, 'potion');
      ctx.log('Time seems to slow as your feet blur with haste!', 'positive');
      break;
    case 'potion_purification':
      purifyArea(floor, hero.x, hero.y, 2);
      applyStatus(hero.statuses, 'magic_immunity', 20, 1, 'potion');
      ctx.log('Clean air surrounds you, granting immunity to toxic gases.', 'positive');
      break;
    case 'potion_liquid_flame':
      igniteArea(floor, hero.x, hero.y, 1);
      applyStatus(hero.statuses, 'burning', 4, 2, 'potion');
      ctx.log('Ouch! Liquid Flame bursts into fire!', 'danger');
      break;
    case 'potion_toxic_gas':
      releaseGas(floor, hero.x, hero.y, 1, 7);
      ctx.log('Choking green vapors pour from the flask!', 'danger');
      break;
    case 'potion_frost':
      frostBurst(floor, hero.x, hero.y, 1, hero, ctx.events, ctx.frostTargets);
      ctx.log('Bitter frost chills everything nearby!', 'info');
      break;
    case 'potion_shielding': {
      const shield = 12 + hero.level * 3;
      hero.shield = Math.max(hero.shield, shield);
      ctx.log(`An arcane barrier absorbs up to ${shield} damage!`, 'positive');
      break;
    }
  }
}

/** Every tile reachable on foot from the floor's entrance (closed doors count as open). */
export function walkableFromEntrance(floor: DungeonFloor): Uint8Array {
  const w = floor.width;
  const seen = new Uint8Array(w * floor.height);
  const q = [floor.entrance.y * w + floor.entrance.x];
  seen[q[0]] = 1;
  while (q.length) {
    const i = q.pop()!;
    const x = i % w;
    const y = (i / w) | 0;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= floor.height) continue;
        const j = ny * w + nx;
        if (seen[j]) continue;
        if (diagonalBlocked(floor, x, y, dx, dy)) continue;
        const t = floor.tiles[j].type;
        if (!isPassable(t, false) && t !== TileType.DoorClosed) continue;
        seen[j] = 1;
        q.push(j);
      }
    }
  }
  return seen;
}

/**
 * +1 to a piece of gear (a Scroll of Tempering, or a smith's work): identifies it, burns off a curse, and at +2 and +4
 * offers an edge. `line` is the log line, with %s for the item's new name.
 */
export function empowerItem(ctx: Pick<ConsumeCtx, 'hero' | 'events' | 'log' | 'displayName' | 'recalc' | 'competitive'>, target: Item, line: string): void {
  const { hero } = ctx;
  target.level += 1;
  target.identified = true;
  if (target.cursed) {
    target.cursed = false;
    target.cursedKnown = true;
  }
  ctx.recalc();
  ctx.events.emit({ type: 'item_upgraded', itemId: target.id, itemName: ctx.displayName(target), level: target.level, kind: 'upgrade', x: hero.x, y: hero.y });
  ctx.log(line.replace('%s', ctx.displayName(target)), 'positive');
  // round 2: at +2 and +4 a weapon or armor takes an edge of your choosing
  if (!ctx.competitive && EDGE_LEVELS.includes(target.level)) {
    const options = edgeOptions(target, target.level);
    if (options.length) {
      hero.edgeOffer = { itemId: target.id, options };
      ctx.log(`✨ ${ctx.displayName(target)} can take an edge: choose one.`, 'loot');
    }
  }
}

/** Read: the effect only (the caller consumes, identifies and spends the turn). */
export function applyScroll(ctx: ConsumeCtx, item: Item, targetItemId?: string): void {
  const { hero, floor } = ctx;
  ctx.events.emit({ type: 'gesture', actorId: hero.id, kind: 'read', x: hero.x, y: hero.y });
  if (readExotic(ctx, item)) return;
  switch (item.templateId) {
    case 'scroll_upgrade': {
      // gear and wands only (a potion or scroll target would soak up the upgrade for nothing)
      const picked = ctx.findItem(targetItemId);
      const upgradable = (it: Item | null | undefined) => Boolean(it && ['weapon', 'armor', 'ring', 'wand'].includes(it.category));
      const target = (upgradable(picked) ? picked : null) ?? hero.equipment.weapon ?? hero.equipment.armor ?? hero.equipment.ring;
      if (!target) {
        ctx.log('The Scroll of Tempering fades with no gear to empower.', 'info');
        break;
      }
      empowerItem(ctx, target, '%s glows with golden power!');
      break;
    }
    case 'scroll_identify': {
      const target = ctx.findItem(targetItemId) ?? hero.inventory.find((i) => !ctx.isIdentified(i)) ?? hero.equipment.weapon;
      if (!target) {
        ctx.log('Everything you carry is already identified.', 'info');
        break;
      }
      target.identified = true;
      target.cursedKnown = true;
      if (target.category === 'potion' || target.category === 'scroll') ctx.identifyTemplate(target.templateId);
      ctx.log(`Identified: ${ctx.displayName(target)}.`, 'positive');
      break;
    }
    case 'scroll_remove_curse': {
      let cleansed = 0;
      for (const it of [...wornItems(hero), ...hero.inventory]) {
        if (it.cursed) {
          it.cursed = false;
          it.cursedKnown = true;
          cleansed++;
        }
      }
      ctx.log(cleansed > 0 ? `A cleansing light banishes ${cleansed} curse${cleansed > 1 ? 's' : ''}!` : 'A gentle chime: nothing was cursed.', 'positive');
      break;
    }
    case 'scroll_magic_mapping':
      for (const tile of floor.tiles) {
        tile.explored = true;
        if (tile.type === TileType.DoorSecret) tile.type = TileType.DoorClosed;
        if (tile.type === TileType.TrapHidden) tile.type = TileType.TrapRevealed;
      }
      ctx.log('The entire floor layout burns into your mind!', 'positive');
      break;
    case 'scroll_teleport': {
      // only tiles reachable from the entrance: never inside a barricaded or locked vault (#2585 item 9 softlock)
      const reach = walkableFromEntrance(floor);
      const safe: { x: number; y: number }[] = [];
      for (let y = 1; y < floor.height - 1; y++) {
        for (let x = 1; x < floor.width - 1; x++) {
          const c = floor.tiles[y * floor.width + x];
          if (c.type === TileType.Floor && reach[y * floor.width + x] && !ctx.occupied(x, y) && !(x === hero.x && y === hero.y)) safe.push({ x, y });
        }
      }
      if (safe.length > 0) {
        // out of sight of every foe, if there is such a place: it is read to get away
        const foes = floor.enemies.filter((e) => e.hp > 0 && !e.isAlly);
        const hidden = safe.filter((p) => !foes.some((e) => chebyshev(e.x, e.y, p.x, p.y) <= UNSEEN_WITHIN && hasLineOfSight(floor, e.x, e.y, p.x, p.y)));
        const dest = ctx.rng.pick(hidden.length ? hidden : safe);
        const ox = hero.x;
        const oy = hero.y;
        hero.x = dest.x;
        hero.y = dest.y;
        ctx.events.emit({ type: 'actor_moved', actorId: hero.id, fromX: ox, fromY: oy, toX: dest.x, toY: dest.y });
        ctx.log('In a blink of arcane light, you are somewhere else on the floor, and nothing has seen you arrive.', 'positive');
      }
      break;
    }
    case 'scroll_terror': {
      const foes = ctx.visibleEnemies();
      for (const e of foes) {
        applyStatus(e.statuses, 'terror', 12, 1, 'scroll');
        e.aiState = 'fleeing';
      }
      ctx.log(`A wave of dread sends ${foes.length} foe${foes.length === 1 ? '' : 's'} fleeing!`, 'positive');
      break;
    }
    case 'scroll_lullaby':
      for (const e of ctx.visibleEnemies()) {
        e.aiState = 'sleeping';
        e.pumpedUp = 0;
      }
      ctx.log('A soothing melody lulls nearby enemies to sleep.', 'positive');
      break;
    case 'scroll_enchantment': {
      const w = hero.equipment.weapon;
      if (!w) {
        ctx.log('Equip a weapon first to enchant it.', 'info');
        break;
      }
      w.enchant = ctx.rng.pick(['blazing', 'chilling', 'venomous', 'shocking', 'vampiric', 'lucky']);
      w.identified = true;
      ctx.events.emit({ type: 'item_upgraded', itemId: w.id, itemName: ctx.displayName(w), level: w.level, kind: 'enchant', x: hero.x, y: hero.y });
      ctx.log(`${ctx.displayName(w)} shimmers with elemental power!`, 'positive');
      break;
    }
    case 'scroll_earth_shatter': {
      ctx.events.emit({ type: 'explosion', x: hero.x, y: hero.y, radius: 3, color: '#a8a29e' });
      if (!floor.plainSenses) makeNoise(floor, hero.x, hero.y, LOUDNESS.collapse, ctx.events);
      let breached = 0;
      for (const ww of floor.weakWalls ?? []) {
        if (!ww.breached && Math.max(Math.abs(ww.x - hero.x), Math.abs(ww.y - hero.y)) <= 3) {
          if (breachWeakWall(floor, ww.x, ww.y, ctx.events, ctx.log)) breached++;
        }
      }
      for (const e of floor.enemies) {
        if (e.hp > 0 && !e.isAlly && Math.max(Math.abs(e.x - hero.x), Math.abs(e.y - hero.y)) <= 2) {
          applyStatus(e.statuses, 'paralysis', 2, 1, 'Earth-Shatter');
        }
      }
      if (breached === 0) {
        ctx.log('🪨 A seismic tremor shakes the stone around you!', 'combat');
      }
      break;
    }
  }
}
