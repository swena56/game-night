/**
 * What a thrown thing does where it lands, for both engines. These rules lived in the solo engine alone: in a party a
 * thrown oil flask, rune stone or purifying draught was used up for nothing, a bola held nobody, and every knife and
 * spear was gone after one throw.
 */
import { breachWeakWall } from '../section4Features';
import { purifyArea } from '../environment';
import { igniteOil, OIL_TURNS, spawnOilSlick } from '../elements';
import { chebyshev, getTile, isPassable } from '../fov';
import { torchFuel } from '../light';
import { DECOY_THROW, has } from '../talentPaths';
import { LOUDNESS, makeNoise } from '../noise';
import type { EventBus } from '../events';
import type { SeededRNG } from '../rng';
import { applyStatus } from '../status';
import { TileType, type DungeonFloor, type Enemy, type Hero, type Item } from '../types';
import { hatchetHit } from './expansion';

export interface ThrowCtx {
  floor: DungeonFloor;
  hero: Hero;
  rng: SeededRNG;
  events: EventBus;
  /** "You" or the hero's name, and "Your" or "Name's". */
  who: string;
  whose: string;
  log: (text: string, tone: 'info' | 'positive' | 'combat') => void;
  foeAt: (x: number, y: number) => Enemy | undefined;
  /** Anybody, friend or foe, stands there. */
  taken: (x: number, y: number) => boolean;
  hurt: (e: Enemy, amount: number, source: string) => void;
  alertFloor: (x: number, y: number) => void;
}

/** Rune stones, the purifying draught and oil. False when this isn't one of them. */
export function landSpecial(ctx: ThrowCtx, item: Item, x: number, y: number): boolean {
  const { floor, hero, rng, events, log, who } = ctx;
  switch (item.templateId) {
    case 'stone_blink': {
      const dest = getTile(floor, x, y);
      if (dest && isPassable(dest.type, true) && !ctx.taken(x, y)) {
        const fromX = hero.x, fromY = hero.y;
        hero.x = x;
        hero.y = y;
        events.emit({ type: 'actor_moved', actorId: hero.id, fromX, fromY, toX: x, toY: y });
        log(`✨ ${who} leap${who === 'You' ? '' : 's'} instantly to the Stone of Leaping!`, 'positive');
      }
      return true;
    }
    case 'stone_blast':
      events.emit({ type: 'explosion', x, y, radius: 1, color: '#f97316' });
      makeNoise(floor, x, y, LOUDNESS.explosion, events);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const c = getTile(floor, x + dx, y + dy);
          if (c?.type === TileType.Barricade || c?.type === TileType.DoorClosed) c.type = TileType.Embers;
          breachWeakWall(floor, x + dx, y + dy, events, (m, t) => log(m, t as 'info'));
          const e = ctx.foeAt(x + dx, y + dy);
          if (e) ctx.hurt(e, rng.int(10 + floor.depth * 2, 18 + floor.depth * 3), 'Stone of Bursting');
        }
      }
      log('💥 Stone of Bursting detonates in a thunderous shockwave!', 'combat');
      return true;
    case 'potion_purification':
      purifyArea(floor, x, y, 2);
      log('Purifying vapors cleanse the surrounding air.', 'positive');
      return true;
    case 'oil_flask':
    case 'oil_flask_large': {
      const radius = item.templateId === 'oil_flask_large' ? 2 : 1;
      const oiled = spawnOilSlick(floor, x, y, radius, OIL_TURNS);
      const flashed = igniteOil(floor, events);
      if (flashed.length) log(`🔥 The ${item.name} shatters in flame, igniting a blazing slick!`, 'combat');
      else if (oiled > 0) {
        events.emit({ type: 'explosion', x, y, radius, color: '#a16207' });
        log(`🛢️ The ${item.name} shatters, coating the floor in a slippery oil slick!`, 'positive');
      } else log(`The ${item.name} shatters harmlessly.`, 'info');
      return true;
    }
  }
  return false;
}

/** What a thrown weapon does besides its damage. True when it said so itself. */
export function throwRider(ctx: ThrowCtx, item: Item, foe: Enemy, damage: number): boolean {
  if (item.templateId === 'throwing_bola' && foe.hp > 0) {
    applyStatus(foe.statuses, 'rooted', 3, 1, 'bola');
    ctx.log(`🕸️ ${ctx.whose} Weighted Bola tangles ${foe.name}, rooting them in place!`, 'combat');
  } else if (item.templateId === 'caltrops' && foe.hp > 0) {
    applyStatus(foe.statuses, 'bleeding', 4, 2, 'caltrops');
    applyStatus(foe.statuses, 'crippled', 3, 1, 'caltrops');
    ctx.log(`🩸 ${ctx.whose} Iron Caltrops slice ${foe.name} (Bleeding & Crippled)!`, 'combat');
  } else if (hatchetHit(item, foe)) {
    ctx.log(`🪓 ${ctx.whose} ${item.name} bites into ${foe.name} for ${damage} and splits its armor!`, 'combat');
  } else return false;
  return true;
}

/** Heavy enough to knock what it hits back a tile (#2585 item 10). */
export const HEAVY_THROWS: ReadonlySet<string> = new Set(['throwing_stone', 'fishing_spear']);

export function canDecoyThrow(hero: Hero, item: Item): boolean {
  return hero.heroClass === 'rogue' && has(hero, DECOY_THROW.id) && hero.torchStance === 'doused'
    && torchFuel(hero) > 0 && item.templateId === 'throwing_knife';
}

export function decoyThrow(ctx: ThrowCtx, item: Item, x: number, y: number): void {
  const tile = getTile(ctx.floor, x, y);
  if (!canDecoyThrow(ctx.hero, item) || !tile || !isPassable(tile.type) || (ctx.hero.x === x && ctx.hero.y === y) || ctx.taken(x, y)) return;
  makeNoise(ctx.floor, x, y, 4, ctx.events, { responders: 1, distraction: true });
  ctx.log(`Decoy Throw: ${ctx.whose} knife clatters on the floor.`, 'combat');
}

/** It lies where it landed, to be picked up again, unless the ground took it. */
export function dropThrown(floor: DungeonFloor, x: number, y: number, item: Item, log: ThrowCtx['log']): boolean {
  const t = getTile(floor, x, y);
  if (t && (t.type === TileType.Chasm || t.type === TileType.Lava)) {
    log(`The ${item.name} ${t.type === TileType.Lava ? 'is swallowed by the lava' : 'tumbles into the chasm'}.`, 'info');
    return false;
  }
  floor.groundItems.push({ x, y, item });
  return true;
}
