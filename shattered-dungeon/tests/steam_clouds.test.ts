import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { createEnemyFromTemplate } from '../src/core/content';
import { resolveEnemyAttack, resolveHeroAttack } from '../src/core/combat';
import { inSteam, spawnSteam, STEAM_TURNS } from '../src/core/elements';
import { igniteArea, tickEnvironment, type EnvDamageCallback } from '../src/core/environment';
import { EventBus } from '../src/core/events';
import { computeFOV, getTile, hasLineOfSight } from '../src/core/fov';
import { SeededRNG } from '../src/core/rng';
import { packTiles, unpackTiles } from '../src/core/wire';
import { TileType, type DungeonFloor, type EnemyKind } from '../src/core/types';

function arena(seed = 'STEAM') {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass: 'rogue', maxDepth: 25 });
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
      delete t.steam;
      t.trap = undefined;
    }
  }
  const hero = eng.state.hero;
  hero.x = cx;
  hero.y = cy;
  hero.hp = hero.maxHp = 200;
  return { eng, floor, hero, cx, cy };
}

function noopEnvCb(): EnvDamageCallback {
  return {
    damageHero: () => {},
    damageEnemy: () => {},
    alertFloor: () => {},
    addLog: () => {},
  };
}

function foe(kind: EnemyKind, id: string, x: number, y: number) {
  const e = createEnemyFromTemplate(kind, id, x, y, 'normal');
  e.hp = e.maxHp = 200;
  return e;
}

describe('Steam & mist line-of-sight clouds', () => {
  it('spawns a 3-turn steam cloud when igniteArea hits water and decays over 3 turns', () => {
    const { floor, hero, cx, cy } = arena();
    const wx = cx + 2;
    const wy = cy;
    floor.tiles[wy * floor.width + wx].type = TileType.Water;

    igniteArea(floor, wx, wy, 1);

    const waterTile = getTile(floor, wx, wy)!;
    expect(waterTile.fire).toBe(0);
    expect(waterTile.steam).toBe(STEAM_TURNS);
    expect(inSteam(floor, wx, wy)).toBe(true);

    // Adjacent non-water tile caught fire; clear its fire so it doesn't refresh steam on water
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const t = getTile(floor, wx + dx, wy + dy);
        if (t) t.fire = 0;
      }
    }

    const rng = new SeededRNG('STEAM_DECAY');
    const bus = new EventBus();
    tickEnvironment(floor, hero, rng, bus, noopEnvCb());
    expect(waterTile.steam).toBe(2);
    tickEnvironment(floor, hero, rng, bus, noopEnvCb());
    expect(waterTile.steam).toBe(1);
    tickEnvironment(floor, hero, rng, bus, noopEnvCb());
    expect(waterTile.steam ?? 0).toBe(0);
    expect(inSteam(floor, wx, wy)).toBe(false);
  });

  it('spawns steam when fire or lava is adjacent to water during tickEnvironment', () => {
    const { floor, hero, cx, cy } = arena();
    const w1x = cx + 2;
    const w2x = cx - 2;
    floor.tiles[cy * floor.width + w1x].type = TileType.Water;
    floor.tiles[cy * floor.width + (w1x + 1)].fire = 2;

    floor.tiles[cy * floor.width + w2x].type = TileType.Water;
    floor.tiles[cy * floor.width + (w2x - 1)].type = TileType.Lava;

    tickEnvironment(floor, hero, new SeededRNG('LAVA_WATER'), new EventBus(), noopEnvCb());

    expect(getTile(floor, w1x, cy)?.steam).toBe(STEAM_TURNS);
    expect(getTile(floor, w2x, cy)?.steam).toBe(STEAM_TURNS);
  });

  it('blocks ranged line-of-sight and FOV behind steam while allowing adjacent melee', () => {
    const { floor, cx, cy } = arena();
    expect(hasLineOfSight(floor, cx, cy, cx + 4, cy)).toBe(true);

    // Steam between hero and target blocks ranged LoS
    spawnSteam(floor, cx + 2, cy);
    expect(hasLineOfSight(floor, cx, cy, cx + 4, cy)).toBe(false);

    // FOV cannot see past the steam cloud
    const visible = computeFOV(floor, cx, cy, 8);
    expect(visible.has(cy * floor.width + (cx + 2))).toBe(true);
    expect(visible.has(cy * floor.width + (cx + 4))).toBe(false);

    // Standing inside steam blocks ranged targeting (dist >= 2) but allows adjacent melee (dist === 1)
    expect(hasLineOfSight(floor, cx + 2, cy, cx + 4, cy)).toBe(false);
    expect(hasLineOfSight(floor, cx + 2, cy, cx + 3, cy)).toBe(true);
  });

  it('grants evasion to actors standing inside steam', () => {
    const { floor, hero, cx, cy } = arena();
    const enemy = foe('gnoll', 'e1', cx + 1, cy);
    enemy.attackSkill = 12;
    hero.defenseSkill = 10;

    let missesDry = 0;
    let missesSteam = 0;
    const trials = 400;

    for (let i = 0; i < trials; i++) {
      const r1 = resolveEnemyAttack(enemy, hero, new SeededRNG(`DRY_${i}`), { floor });
      if (!r1.hit) missesDry++;
    }

    spawnSteam(floor, hero.x, hero.y);
    for (let i = 0; i < trials; i++) {
      const r2 = resolveEnemyAttack(enemy, hero, new SeededRNG(`STEAM_${i}`), { floor });
      if (!r2.hit) missesSteam++;
    }
    expect(missesSteam).toBeGreaterThan(missesDry);

    // Symmetric: enemy standing in steam also gains evasion against hero attacks
    delete getTile(floor, hero.x, hero.y)!.steam;
    let heroMissDry = 0;
    let heroMissSteam = 0;
    for (let i = 0; i < trials; i++) {
      if (!resolveHeroAttack(hero, enemy, new SeededRNG(`HDRY_${i}`), { surprise: false, floor }).hit) heroMissDry++;
    }
    spawnSteam(floor, enemy.x, enemy.y);
    for (let i = 0; i < trials; i++) {
      if (!resolveHeroAttack(hero, enemy, new SeededRNG(`HSTM_${i}`), { surprise: false, floor }).hit) heroMissSteam++;
    }
    expect(heroMissSteam).toBeGreaterThan(heroMissDry);
  });

  it('packs and unpacks steam over the wire', () => {
    const { floor, cx, cy } = arena();
    spawnSteam(floor, cx + 1, cy, 3);
    const unpacked = unpackTiles(packTiles(floor.tiles));
    expect(unpacked[cy * floor.width + (cx + 1)].steam).toBe(3);
  });
});
