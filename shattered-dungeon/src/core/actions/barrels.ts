import { LOUDNESS, makeNoise } from '../noise';
import { bresenhamLine, chebyshev, getTile, hasLineOfSight, isPassable, shotReaches } from '../fov';
import { igniteArea } from '../environment';
import { smashCoversAround } from '../cover';
import { breachWeakWall } from '../section4Features';
import { igniteOil, OIL_TURNS, spawnOilSlick } from '../elements';
import type { EventBus } from '../events';
import { applyStatus } from '../status';
import { TileType, type BarrelData, type DungeonFloor, type Enemy, type Hero, type Item } from '../types';

/** Powder kegs and oil barrels (#2563), shared by solo and co-op (polish plan phase 5). */
export interface BarrelCtx {
  floor: DungeonFloor;
  events: EventBus;
  log: (text: string, tone: 'info' | 'positive' | 'loot' | 'danger' | 'combat') => void;
  damageEnemy: (e: Enemy, amount: number, source: string) => void;
  /** Heroes standing at these tiles take the blast (solo: one, co-op: the party). */
  heroesNear: (x: number, y: number, r: number) => { damage: (n: number, source: string) => void }[];
  enemyAt: (x: number, y: number) => Enemy | undefined;
  heroAt: (x: number, y: number) => boolean;
}

export function detonateBarrel(ctx: BarrelCtx, barrel: BarrelData): void {
  if (!barrel.intact) return;
  barrel.intact = false;
  const { floor } = ctx;
  if (barrel.kind === 'explosive') {
    ctx.events.emit({ type: 'explosion', x: barrel.x, y: barrel.y, radius: 2, color: '#f97316' });
    if (!floor.plainSenses) makeNoise(floor, barrel.x, barrel.y, LOUDNESS.explosion, ctx.events);
    igniteArea(floor, barrel.x, barrel.y, 1);
    // TODO #4: the blast also breaks cover around it
    for (const line of smashCoversAround(floor, barrel.x, barrel.y, 1)) ctx.log(line, 'combat');
    for (const w of floor.weakWalls ?? []) if (chebyshev(w.x, w.y, barrel.x, barrel.y) <= 1) breachWeakWall(floor, w.x, w.y, ctx.events, ctx.log);
    const dmg = kegDamage(floor.depth);
    let kills = 0;
    for (const e of [...floor.enemies]) {
      if (e.hp > 0 && chebyshev(e.x, e.y, barrel.x, barrel.y) <= 1) {
        ctx.damageEnemy(e, dmg, 'Powder Keg explosion');
        if (e.hp <= 0 && !e.isAlly && getTile(floor, e.x, e.y)?.visible) kills++;
        applyStatus(e.statuses, 'burning', 4, 2, 'Powder Keg');
      }
    }
    for (const h of ctx.heroesNear(barrel.x, barrel.y, 1)) h.damage(Math.max(4, Math.round(dmg * 0.45)), 'Powder Keg blast');
    const result = kills ? ` ${kills} ${kills === 1 ? 'foe falls' : 'foes fall'}.` : '';
    ctx.log(`💥 The Powder Keg explodes in a 3×3 fireball!${result}`, 'combat');
  } else {
    let hasFireNearby = false;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const c = getTile(floor, barrel.x + dx, barrel.y + dy);
        if (c && (c.fire > 0 || c.type === TileType.Lava)) hasFireNearby = true;
      }
    }
    spawnOilSlick(floor, barrel.x, barrel.y, 1, OIL_TURNS);
    for (const e of floor.enemies) {
      if (e.hp > 0 && chebyshev(e.x, e.y, barrel.x, barrel.y) <= 1) {
        applyStatus(e.statuses, 'crippled', 5, 1, 'Oil slick');
        applyStatus(e.statuses, 'slow', 5, 1, 'Oil slick');
      }
    }
    if (hasFireNearby) {
      ctx.events.emit({ type: 'explosion', x: barrel.x, y: barrel.y, radius: 2, color: '#fb923c' });
      igniteArea(floor, barrel.x, barrel.y, 2);
      igniteOil(floor, ctx.events);
      ctx.log('🔥 The spilled oil catches fire in a blazing inferno!', 'combat');
    } else {
      ctx.events.emit({ type: 'explosion', x: barrel.x, y: barrel.y, radius: 1, color: '#a16207' });
      ctx.log('🛢️ Oil splashes across the floor, slowing nearby foes! Light it with fire!', 'positive');
    }
  }
  // Chain-detonate adjacent kegs
  if (barrel.kind === 'explosive') {
    for (const other of floor.barrels ?? []) {
      if (other.intact && other.id !== barrel.id && chebyshev(other.x, other.y, barrel.x, barrel.y) <= 1) detonateBarrel(ctx, other);
    }
  }
}

/** Where a kicked barrel ends up, and whether it smashes there. It changes nothing: the aim warning asks too. */
export function kegRest(
  floor: DungeonFloor,
  barrel: BarrelData,
  dx: number,
  dy: number,
  enemyAt: (x: number, y: number) => unknown,
  heroAt: (x: number, y: number) => boolean
): { x: number; y: number; smashed: boolean } {
  let { x, y } = barrel;
  for (let step = 0; step < 3; step++) {
    const tx = x + dx;
    const ty = y + dy;
    const tc = getTile(floor, tx, ty);
    if (enemyAt(tx, ty)) return { x: tx, y: ty, smashed: true };
    const hitBarrel = floor.barrels?.some((ob) => ob.intact && ob.id !== barrel.id && ob.x === tx && ob.y === ty);
    if (hitBarrel || heroAt(tx, ty) || !tc || !isPassable(tc.type, false)) return { x, y, smashed: true };
    x = tx;
    y = ty;
  }
  return { x, y, smashed: false };
}

/** Kick a barrel 1–3 tiles along (dx, dy); it smashes on whatever stops it. Returns true when it smashed. */
export function kickBarrel(ctx: BarrelCtx, barrel: BarrelData, dx: number, dy: number): boolean {
  const { x: bx, y: by, smashed: hitTarget } = kegRest(ctx.floor, barrel, dx, dy, ctx.enemyAt, ctx.heroAt);
  if (bx !== barrel.x || by !== barrel.y) ctx.events.emit({ type: 'barrel_rolled', kind: barrel.kind, fromX: barrel.x, fromY: barrel.y, toX: bx, toY: by, smashed: hitTarget });
  barrel.x = bx;
  barrel.y = by;
  const name = barrel.kind === 'explosive' ? 'Powder Keg' : 'Oil Barrel';
  if (hitTarget) {
    ctx.log(`The ${name} smashes on impact!`, 'combat');
    detonateBarrel(ctx, barrel);
  } else {
    ctx.log(`The ${name} rolls across the floor.`, 'info');
  }
  return hitTarget;
}

/** What a powder keg does to a foe beside it. */
export const kegDamage = (depth: number): number => 12 + depth * 3;

/** Something plain to throw at a keg, the cheapest first. */
const MISSILES = ['throwing_stone', 'throwing_knife', 'fishing_spear', 'throwing_hatchet'];
export function missileFor(hero: Pick<Hero, 'inventory'>): Item | undefined {
  for (const id of MISSILES) {
    const it = hero.inventory.find((i) => i.templateId === id);
    if (it) return it;
  }
  return undefined;
}

// Only connected, visible powder kegs belong in a player's blast preview.
export function visibleKegChain(floor: DungeonFloor, x: number, y: number): BarrelData[] {
  if (floor.plainSenses || !floor.barrels?.length) return [];
  const kegs = floor.barrels.filter((b) => b.intact && b.kind === 'explosive' && getTile(floor, b.x, b.y)?.visible);
  const first = kegs.find((b) => b.x === x && b.y === y);
  if (!first) return [];
  const chain = new Set([first]);
  for (const at of chain) {
    for (const b of kegs) if (chebyshev(b.x, b.y, at.x, at.y) <= 1) chain.add(b);
  }
  return [...chain];
}

/** Like a thrown missile, stop at intervening creatures. Don't disclose unseen obstructions. */
export function canAimAtKeg(floor: DungeonFloor, from: { x: number; y: number }, to: { x: number; y: number }): boolean {
  if (floor.plainSenses || !getTile(floor, to.x, to.y)?.visible) return false;
  return bresenhamLine(from.x, from.y, to.x, to.y).slice(1, -1).every(({ x, y }) =>
    getTile(floor, x, y)?.visible && !floor.enemies.some((e) => e.hp > 0 && e.x === x && e.y === y)
  ) && shotReaches(floor, from.x, from.y, to.x, to.y);
}

/** The keg most worth hitting from where the hero stands: in sight and reach, foes beside it, the hero and friends clear of it. */
export function kegShot(floor: DungeonFloor, hero: { x: number; y: number }, range = 7): { x: number; y: number; foes: number; harm: number } | null {
  let best: { x: number; y: number; foes: number; harm: number } | null = null;
  const blow = kegDamage(floor.depth);
  for (const b of floor.barrels ?? []) {
    if (!b.intact || b.kind !== 'explosive' || !getTile(floor, b.x, b.y)?.visible) continue;
    const d = chebyshev(b.x, b.y, hero.x, hero.y);
    if (d < 3 || d > range || !hasLineOfSight(floor, hero.x, hero.y, b.x, b.y) || !canAimAtKeg(floor, hero, b)) continue;
    const chain = visibleKegChain(floor, b.x, b.y);
    const inBlast = (p: { x: number; y: number }) => chain.some((k) => chebyshev(k.x, k.y, p.x, p.y) <= 1);
    if (inBlast(hero)) continue;
    const by = floor.enemies.filter((e) => e.hp > 0 && getTile(floor, e.x, e.y)?.visible && inBlast(e));
    if (!by.length || by.some((e) => e.isAlly)) continue;
    const harm = by.reduce((n, e) => n + Math.min(e.hp, blow), 0);
    if (!best || harm > best.harm) best = { x: b.x, y: b.y, foes: by.length, harm };
  }
  return best;
}

/** A shot, a bolt or a throw aimed at a barrel and reaching it sets it off, from as far away as the hero can hit. */
export function strikeBarrel(floor: DungeonFloor, landX: number, landY: number, aimX: number, aimY: number): void {
  if (floor.plainSenses || landX !== aimX || landY !== aimY) return;
  const b = floor.barrels?.find((o) => o.intact && o.x === landX && o.y === landY);
  if (b) b.struck = true;
}

/** Barrels sitting on fire or lava, or just struck, go off (called after the environment ticks). */
export function igniteBurningBarrels(ctx: BarrelCtx): void {
  for (const b of ctx.floor.barrels ?? []) {
    if (!b.intact) continue;
    const c = getTile(ctx.floor, b.x, b.y);
    if (b.struck || (c && (c.fire > 0 || c.type === TileType.Lava))) detonateBarrel(ctx, b);
  }
}
