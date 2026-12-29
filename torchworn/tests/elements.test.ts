import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { combustGas, conductShock, flashDamage, flashFoeDamage, freezeWater, sharePool, waterPool, POOL_CAP } from '../src/core/elements';
import { frostBurst, tickEnvironment, type EnvDamageCallback } from '../src/core/environment';
import { EventBus } from '../src/core/events';
import { SeededRNG } from '../src/core/rng';
import { applyStatus, hasStatus } from '../src/core/status';
import { TileType, type DungeonFloor, type Enemy, type EnemyKind, type Hero } from '../src/core/types';

/** Dungeon identity round: element reactions (shock + water, fire + gas, frost + water). */

function arena(seed = 'ELEMENTS') {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass: 'mage', maxDepth: 25 });
  eng.skipStartBoon();
  const floor = eng.getFloor();
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  floor.enemies = [];
  floor.groundItems = [];
  floor.barrels = [];
  floor.chests = [];
  for (let y = cy - 7; y <= cy + 7; y++) {
    for (let x = cx - 7; x <= cx + 7; x++) {
      const t = floor.tiles[y * floor.width + x];
      if (!t) continue;
      t.type = TileType.Floor;
      t.toxicGas = 0;
      t.fire = 0;
      t.trap = undefined;
    }
  }
  const hero = eng.state.hero;
  hero.x = cx;
  hero.y = cy;
  hero.hp = hero.maxHp = 200;
  return { eng, floor, hero, cx, cy };
}

function foe(kind: EnemyKind, id: string, x: number, y: number): Enemy {
  const e = createEnemyFromTemplate(kind, id, x, y, 'normal');
  e.hp = e.maxHp = 300;
  return e;
}

function water(floor: DungeonFloor, cells: [number, number][]) {
  for (const [x, y] of cells) floor.tiles[y * floor.width + x].type = TileType.Water;
}

function shockCtx(floor: DungeonFloor, heroes: Hero[], log: string[]) {
  const hurt: Record<string, number> = {};
  return {
    hurt,
    ctx: {
      floor,
      heroes,
      events: new EventBus(),
      damageHero: (h: Hero, n: number) => (hurt[h.id] = (hurt[h.id] ?? 0) + n),
      damageEnemy: (e: Enemy, n: number) => (hurt[e.id] = (hurt[e.id] ?? 0) + n),
      addLog: (t: string) => log.push(t),
    },
  };
}

describe('shock + water', () => {
  it('waterPool follows connected water only, capped', () => {
    const { floor, cx, cy } = arena();
    water(floor, [[cx, cy], [cx + 1, cy], [cx + 2, cy], [cx + 4, cy]]);
    const pool = waterPool(floor, cx, cy);
    expect(pool.length).toBe(3);
    expect(waterPool(floor, cx + 3, cy)).toEqual([]);
    expect(sharePool(floor, cx, cy, cx + 2, cy)).toBe(true);
    expect(sharePool(floor, cx, cy, cx + 4, cy)).toBe(false);
    for (let y = cy - 6; y <= cy + 6; y++) for (let x = cx - 6; x <= cx + 6; x++) floor.tiles[y * floor.width + x].type = TileType.Water;
    expect(waterPool(floor, cx, cy).length).toBeLessThanOrEqual(POOL_CAP);
  });

  it('jolts every other foe and the hero wading in the same pool, not dry ones', () => {
    const { floor, hero, cx, cy } = arena();
    water(floor, [[cx, cy], [cx + 1, cy], [cx + 2, cy], [cx + 3, cy]]);
    const a = foe('rat', 'a', cx + 1, cy);
    const b = foe('rat', 'b', cx + 3, cy);
    const dry = foe('rat', 'dry', cx + 3, cy + 2);
    floor.enemies.push(a, b, dry);
    const log: string[] = [];
    const { hurt, ctx } = shockCtx(floor, [hero], log);
    const n = conductShock(ctx, a.x, a.y, 10, [a.id]);
    expect(n).toBe(2);
    expect(hurt.b).toBe(5);
    expect(hurt[hero.id]).toBe(5);
    expect(hurt.dry).toBeUndefined();
    expect(hurt.a).toBeUndefined();
    expect(log.join(' ')).toMatch(/races through the water/);
  });

  it('does nothing on dry ground or a lone puddle, and spares levitating actors', () => {
    const { floor, hero, cx, cy } = arena();
    water(floor, [[cx + 2, cy]]);
    const log: string[] = [];
    const { hurt, ctx } = shockCtx(floor, [hero], log);
    expect(conductShock(ctx, cx + 2, cy, 10)).toBe(0);
    expect(conductShock(ctx, cx + 4, cy, 10)).toBe(0);
    water(floor, [[cx, cy], [cx + 1, cy]]);
    applyStatus(hero.statuses, 'levitation', 5, 1, 'test');
    expect(conductShock(ctx, cx + 2, cy, 10)).toBe(0);
    expect(hurt[hero.id]).toBeUndefined();
  });

  it('a lightning wand in the engine carries through the pool', () => {
    const { eng, floor, hero, cx, cy } = arena('ELEMENTS-WAND');
    for (let x = cx + 2; x <= cx + 6; x++) water(floor, [[x, cy], [x, cy + 1]]);
    const target = foe('rat', 'tgt', cx + 3, cy);
    const far = foe('rat', 'far', cx + 6, cy + 1); // 3 tiles from the target: outside the old arc, inside the pool
    floor.enemies.push(target, far);
    const w = createItemFromTemplate('wand_lightning', 'wl', { identified: true, level: 1 });
    hero.inventory.push(w);
    const before = far.hp;
    expect(eng.zapItem(w.id, target.x, target.y)).toBe(true);
    expect(far.hp).toBeLessThan(before);
  });
});

describe('fire + gas', () => {
  it('a flame touching a cloud flashes the whole connected cloud', () => {
    const { floor, cx, cy } = arena();
    for (let x = cx; x <= cx + 4; x++) floor.tiles[cy * floor.width + x].toxicGas = 3;
    floor.tiles[cy * floor.width + cx + 7].toxicGas = 3; // separate cloud
    floor.tiles[cy * floor.width + cx - 1].fire = 3;
    const flashed = combustGas(floor, new EventBus());
    expect(flashed.length).toBe(5);
    for (let x = cx; x <= cx + 4; x++) {
      expect(floor.tiles[cy * floor.width + x].toxicGas).toBe(0);
      expect(floor.tiles[cy * floor.width + x].fire).toBeGreaterThan(0);
    }
    expect(floor.tiles[cy * floor.width + cx + 7].toxicGas).toBe(3);
  });

  it('tickEnvironment bursts foes and the hero inside, and is deterministic', () => {
    const run = () => {
      const { floor, hero, cx, cy } = arena('ELEMENTS-GAS');
      for (let x = cx - 1; x <= cx + 2; x++) floor.tiles[cy * floor.width + x].toxicGas = 4;
      floor.tiles[(cy + 1) * floor.width + cx + 2].fire = 3;
      const e = foe('rat', 'g', cx + 1, cy);
      floor.enemies.push(e);
      const hurt: Record<string, number> = {};
      const cb: EnvDamageCallback = {
        damageHero: (n, src) => (hurt[`hero:${src}`] = (hurt[`hero:${src}`] ?? 0) + n),
        damageEnemy: (en, n, src) => (hurt[`${en.id}:${src}`] = (hurt[`${en.id}:${src}`] ?? 0) + n),
        alertFloor: () => {},
        addLog: () => {},
      };
      tickEnvironment(floor, hero, new SeededRNG(7), new EventBus(), cb);
      return { hurt, gas: floor.tiles[cy * floor.width + cx].toxicGas };
    };
    const a = run();
    expect(a.hurt['hero:gas flash']).toBeGreaterThan(0);
    expect(a.hurt['g:gas flash']).toBe(flashFoeDamage(1));
    expect(a.gas).toBe(0);
    expect(run()).toEqual(a);
  });

  it('takes about half an ordinary foe at every depth, and stays a lighter burn for a hero', () => {
    for (const [depth, health] of [[7, 36], [12, 61], [17, 77], [24, 84]]) {
      expect(flashFoeDamage(depth) / health).toBeGreaterThan(0.35);
      expect(flashFoeDamage(depth) / health).toBeLessThan(0.6);
      expect(flashDamage(depth)).toBeLessThan(10);
    }
  });
});

describe('frost + water', () => {
  it('freezes foes and heroes wading inside the burst, not dry ones', () => {
    const { floor, hero, cx, cy } = arena();
    water(floor, [[cx, cy], [cx + 1, cy]]);
    const wet = foe('rat', 'w', cx + 1, cy);
    const dry = foe('rat', 'd', cx + 1, cy + 1);
    floor.enemies.push(wet, dry);
    frostBurst(floor, cx, cy, 1, hero, new EventBus());
    expect(hasStatus(wet.statuses, 'rooted')).toBe(true);
    expect(hasStatus(dry.statuses, 'rooted')).toBe(false);
    expect(hasStatus(hero.statuses, 'rooted')).toBe(true);
    expect(freezeWater(floor, cx + 5, cy + 5, 1, [hero])).toBe(0);
  });
});
