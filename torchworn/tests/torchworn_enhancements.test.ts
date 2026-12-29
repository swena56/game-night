import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { cleaveRatio } from '../src/core/combat';
import { igniteOil, inOil, OIL_TURNS, spawnOilSlick } from '../src/core/elements';
import { tickEnvironment, type EnvDamageCallback } from '../src/core/environment';
import { EventBus } from '../src/core/events';
import { getTile } from '../src/core/fov';
import { SeededRNG } from '../src/core/rng';
import { recordHeroDamage } from '../src/core/runStats';
import { hasStatus } from '../src/core/status';
import { packTiles, unpackTiles } from '../src/core/wire';
import { detonateBarrel, type BarrelCtx } from '../src/core/actions/barrels';
import { FLARE_OIL_COST, FLARE_TURNS, isLit, tickFlares } from '../src/core/actions/delve';
import { runEnemyTurn } from '../src/core/ai';
import { willSurpriseAttack } from '../src/core/combat';
import { breakSwarmMorale } from '../src/core/foeTactics';
import { TORCH_MAX } from '../src/core/light';
import { TileType } from '../src/core/types';

function arena(seed = 'ENHANCE') {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  eng.skipStartBoon();
  const floor = eng.getFloor();
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  floor.enemies = [];
  floor.groundItems = [];
  floor.barrels = [];
  floor.chests = [];
  for (let y = cy - 6; y <= cy + 6; y++) {
    for (let x = cx - 6; x <= cx + 6; x++) {
      const t = floor.tiles[y * floor.width + x];
      if (!t) continue;
      t.type = TileType.Floor;
      t.toxicGas = 0;
      t.fire = 0;
      delete t.steam;
      delete t.oil;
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

describe('Oil-slick & grease elemental chain', () => {
  it('splashes oil on dry passable tiles, skips water/walls, and survives wire pack/unpack', () => {
    const { floor, cx, cy } = arena('OIL-1');
    getTile(floor, cx + 1, cy)!.type = TileType.Water;
    getTile(floor, cx - 1, cy)!.type = TileType.Wall;

    const count = spawnOilSlick(floor, cx, cy, 1, OIL_TURNS);
    expect(count).toBe(7);
    expect(inOil(floor, cx, cy)).toBe(true);
    expect(inOil(floor, cx + 1, cy)).toBe(false);
    expect(inOil(floor, cx - 1, cy)).toBe(false);

    const unpacked = unpackTiles(packTiles(floor.tiles));
    expect(unpacked[cy * floor.width + cx].oil).toBe(OIL_TURNS);
  });

  it('slows actors standing in oil and ignites connected slicks into a 5-turn blaze on fire', () => {
    const { floor, hero, cx, cy } = arena('OIL-2');
    const events = new EventBus();
    const rng = new SeededRNG(42);
    const enemy = createEnemyFromTemplate('rat', 'e1', cx + 1, cy, 'normal');
    floor.enemies.push(enemy);

    spawnOilSlick(floor, cx, cy, 1, OIL_TURNS);
    tickEnvironment(floor, hero, rng, events, noopEnvCb());

    expect(hasStatus(hero.statuses, 'slow')).toBe(true);
    expect(hasStatus(enemy.statuses, 'slow')).toBe(true);

    // Touch one edge of the oil slick with fire
    getTile(floor, cx + 2, cy)!.fire = 2;
    const hitSources: string[] = [];
    tickEnvironment(floor, hero, rng, events, {
      ...noopEnvCb(),
      damageHero: (_amt, src) => hitSources.push(`hero:${src}`),
      damageEnemy: (_e, _amt, src) => hitSources.push(`enemy:${src}`),
    });

    expect(inOil(floor, cx, cy)).toBe(false);
    expect(getTile(floor, cx, cy)!.fire).toBeGreaterThanOrEqual(4);
    expect(hitSources).toContain('hero:oil blaze');
    expect(hitSources).toContain('enemy:oil blaze');
  });

  it('coats floor when an oil barrel detonates or torch_oil is thrown', () => {
    const { eng, floor, hero, cx, cy } = arena('OIL-3');
    const ctx: BarrelCtx = {
      floor,
      events: eng.events,
      log: () => {},
      damageEnemy: () => {},
      heroesNear: () => [],
      enemyAt: () => undefined,
      heroAt: () => false,
    };
    detonateBarrel(ctx, { id: 'b1', kind: 'oil', x: cx + 2, y: cy, intact: true });
    expect(inOil(floor, cx + 2, cy)).toBe(true);

    const oilFlask = createItemFromTemplate('oil_flask', 'oil-1');
    hero.inventory.push(oilFlask);
    const ok = eng.throwItem(oilFlask.id, cx - 3, cy);
    expect(ok).toBe(true);
    expect(inOil(floor, cx - 3, cy)).toBe(true);
  });
});

describe('Overkill & cleave momentum', () => {
  it('computes cleave ratios by weapon family and carries excess kill damage to an adjacent foe', () => {
    const axe = createItemFromTemplate('hand_axe', 'axe-1', { level: 5 });
    const dagger = createItemFromTemplate('dagger', 'dag-1');
    expect(cleaveRatio(axe)).toBe(0.5);
    expect(cleaveRatio(dagger)).toBe(0);

    const { eng, floor, hero, cx, cy } = arena('CLEAVE-1');
    hero.equipment.weapon = axe;
    hero.strength = 18;

    const primary = createEnemyFromTemplate('rat', 'e-prim', cx + 1, cy, 'normal');
    primary.hp = 1;
    const adjacent = createEnemyFromTemplate('gnoll', 'e-adj', cx + 1, cy + 1, 'normal');
    adjacent.hp = 30;
    adjacent.maxHp = 30;
    floor.enemies.push(primary, adjacent);

    // Ensure deterministic hit by boosting hero accuracy via level
    hero.level = 10;
    const ok = eng.moveOrAct(1, 0);
    expect(ok).toBe(true);
    expect(primary.hp).toBeLessThanOrEqual(0);
    expect(adjacent.hp).toBeLessThan(30);
    expect(eng.state.log.some((l) => l.text.includes('cleaves into'))).toBe(true);
  });
});

describe('Death-recap timeline', () => {
  it('records up to the last 6 harm events with turn, source, amount, and remaining HP', () => {
    const { eng, hero } = arena('RECAP-1');
    for (let i = 1; i <= 8; i++) {
      eng.state.turn = 100 + i;
      hero.hp = Math.max(0, 100 - i * 10);
      recordHeroDamage(eng.state, `foe-${i}`, 10);
    }
    const harm = eng.state.runStats?.recentHarm ?? [];
    expect(harm).toHaveLength(6);
    expect(harm[0].turn).toBe(103);
    expect(harm[0].source).toBe('foe-3');
    expect(harm[5].turn).toBe(108);
    expect(harm[5].hpAfter).toBe(20);
  });
});

describe('Torch-throw distraction & illumination', () => {
  it('tosses a flare that illuminates tiles for 8 turns, reveals secrets, lures foes, and decays', () => {
    const { eng, floor, hero, cx, cy } = arena('FLARE-1');
    floor.sconces = [];
    hero.torchFuel = TORCH_MAX;
    const tx = cx + 4;
    const ty = cy;
    const trapCell = getTile(floor, tx + 1, ty)!;
    trapCell.type = TileType.TrapHidden;
    trapCell.trap = { kind: 'fire', triggered: false };
    const wanderer = createEnemyFromTemplate('rat', 'e-wand', tx + 2, ty, 'normal');
    wanderer.aiState = 'wandering';
    floor.enemies.push(wanderer);

    expect(isLit(floor, tx, ty)).toBe(false);
    const ok = eng.tossFlare(tx, ty);
    expect(ok).toBe(true);
    expect(hero.torchFuel).toBeLessThanOrEqual(TORCH_MAX - FLARE_OIL_COST);
    expect(isLit(floor, tx, ty)).toBe(true);
    expect(isLit(floor, tx + 2, ty)).toBe(true);
    expect(trapCell.type).toBe(TileType.TrapRevealed);
    expect(wanderer.aiState).toBe('investigating');
    expect(wanderer.targetX).toBe(tx);

    for (let i = 0; i < FLARE_TURNS; i++) tickFlares(floor);
    expect(isLit(floor, tx, ty)).toBe(false);
  });
});

describe('Shadow-meld stealth in Doused stance', () => {
  it('drops hunting enemies to investigating beyond doused notice range and grants surprise attacks', () => {
    const { floor, hero, cx, cy } = arena('SHADOW-1');
    floor.torches = []; // a wall torch this close would give the hero away (living dungeon)
    floor.sconces = [];
    floor.flares = [];
    hero.torchStance = 'doused';
    hero.torchFuel = TORCH_MAX;

    const hunter = createEnemyFromTemplate('gnoll', 'e-hunt', cx + 4, cy, 'normal');
    hunter.aiState = 'hunting';
    hunter.alerted = true;
    hunter.targetX = cx + 1;
    hunter.targetY = cy;
    floor.enemies.push(hunter);

    const rng = new SeededRNG(99);
    const events = new EventBus();
    runEnemyTurn(hunter, floor, hero, rng, events, noopEnvCb());

    expect(hunter.aiState).toBe('investigating');
    expect(willSurpriseAttack(floor, hero, hunter)).toBe(true);
  });
});

describe('Swarm leader morale breaks', () => {
  it('panics nearby awake minions when a pack leader or elite is slain', () => {
    const { floor, cx, cy } = arena('MORALE-1');
    const leader = createEnemyFromTemplate('gnoll', 'e-lead', cx + 1, cy, 'normal');
    leader.isElite = true;
    const minion = createEnemyFromTemplate('rat', 'e-min', cx + 3, cy, 'normal');
    minion.aiState = 'hunting';
    const sleeper = createEnemyFromTemplate('rat', 'e-sleep', cx + 3, cy + 1, 'normal');
    sleeper.aiState = 'sleeping';
    floor.enemies.push(leader, minion, sleeper);

    const panicked = breakSwarmMorale(floor, leader, new EventBus());
    expect(panicked).toBe(1);
    expect(minion.aiState).toBe('fleeing');
    expect(hasStatus(minion.statuses, 'terror')).toBe(true);
    expect(sleeper.aiState).toBe('sleeping');
  });
});
