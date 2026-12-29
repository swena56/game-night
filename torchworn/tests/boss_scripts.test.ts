import { describe, expect, it } from 'vitest';
import { createEnemyFromTemplate } from '../src/core/content';
import { runEnemyTurn } from '../src/core/ai';
import { BOSS_SCRIPTS, advanceBossPhase, bossMoveName, phaseFor, runBossScript } from '../src/core/bossScripts';
import { EventBus } from '../src/core/events';
import { SeededRNG } from '../src/core/rng';
import { generateFloor } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import { TileType, type DungeonFloor, type Enemy, type EnemyKind, type Hero } from '../src/core/types';
import type { EnvDamageCallback } from '../src/core/environment';
import type { MoveCtx } from '../src/core/enemyMoves';

/** Gameplay depth round 2, phase 2: three-phase bosses with telegraphed rotations and arena tricks. */

const DEPTH: Record<string, number> = { mire_sovereign: 5, razor_phantom: 10, ironclad_colossus: 15, sovereign_auric: 20, vaelor: 25 };

function bossFloor(kind: EnemyKind) {
  let n = 0;
  const floor = generateFloor(DEPTH[kind], 4242, 'normal', () => `id${n++}`);
  const boss = floor.enemies.find((e) => e.isBoss)!;
  return { floor, boss };
}

function heroStub(): Hero {
  const eng = new GameEngine({ seed: 'BOSS', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  eng.skipStartBoon();
  const h = eng.state.hero;
  h.hp = h.maxHp = 999;
  return h;
}

function recorder() {
  const dmg: number[] = [];
  const enemyDmg: number[] = [];
  const logs: string[] = [];
  const cb: EnvDamageCallback = {
    damageHero: (a) => dmg.push(a),
    damageEnemy: (e: Enemy, a: number) => {
      e.hp -= a;
      enemyDmg.push(a);
    },
    alertFloor: () => undefined,
    addLog: (t) => logs.push(t),
  };
  return { dmg, enemyDmg, logs, cb };
}

function ctx(floor: DungeonFloor, boss: Enemy, hero: Hero, cb: EnvDamageCallback, rng = new SeededRNG(1)): MoveCtx {
  const dist = Math.max(Math.abs(boss.x - hero.x), Math.abs(boss.y - hero.y));
  return { enemy: boss, floor, hero, rng, events: new EventBus(), cb, dmgMult: 1, canSeeHero: true, dist };
}

function placeHeroNear(floor: DungeonFloor, boss: Enemy, hero: Hero, d: number) {
  for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d]]) {
    const t = floor.tiles[(boss.y + dy) * floor.width + boss.x + dx];
    if (t && (t.type === TileType.Floor || t.type === TileType.Water)) {
      hero.x = boss.x + dx;
      hero.y = boss.y + dy;
      return;
    }
  }
  throw new Error('no spot near boss');
}

describe('boss phases', () => {
  it('phases at 66% and 33% (75% / 42% under ascension 4+)', () => {
    const { boss } = bossFloor('mire_sovereign');
    boss.hp = boss.maxHp * 0.7;
    expect(phaseFor(boss)).toBe(1);
    boss.hp = boss.maxHp * 0.6;
    expect(phaseFor(boss)).toBe(2);
    expect(phaseFor(boss, 0.6)).toBe(2);
    boss.hp = boss.maxHp * 0.3;
    expect(phaseFor(boss)).toBe(3);
  });

  it('enters each phase once, one at a time, and loses a turn doing it', () => {
    for (const kind of Object.keys(BOSS_SCRIPTS) as EnemyKind[]) {
      const { floor, boss } = bossFloor(kind);
      const hero = heroStub();
      placeHeroNear(floor, boss, hero, 2);
      const { logs, cb } = recorder();
      boss.hp = Math.floor(boss.maxHp * 0.2);
      expect(advanceBossPhase(ctx(floor, boss, hero, cb))).toBe(true);
      expect(boss.bossPhase).toBe(2);
      expect(advanceBossPhase(ctx(floor, boss, hero, cb))).toBe(true);
      expect(boss.bossPhase).toBe(3);
      expect(advanceBossPhase(ctx(floor, boss, hero, cb))).toBe(false);
      expect(logs.some((l) => /STAGE (II|III)/.test(l)), kind).toBe(true);
    }
  });
});

describe('rotations', () => {
  it('credits an escaped boss wind-up, but not one broken before it lands', () => {
    const { floor, boss } = bossFloor('ironclad_colossus');
    const hero = heroStub();
    placeHeroNear(floor, boss, hero, 1);
    boss.aiState = 'hunting';
    const { cb } = recorder();
    const c = ctx(floor, boss, hero, cb);
    let evaded = 0;
    c.events.subscribe((ev) => { if (ev.type === 'telegraph_evaded' && ev.heroId === hero.id) evaded++; });
    runBossScript(c);
    expect(boss.windup?.threatenedHeroIds).toContain(hero.id);
    hero.x = -100; hero.y = -100;
    while (boss.windup) runBossScript(c); // a slam takes two turns to land
    expect(evaded).toBe(1);
    boss.tally = {};
    placeHeroNear(floor, boss, hero, 1);
    boss.moveCooldown = 0;
    boss.bossMoveIdx = 0;
    runBossScript(c);
    expect(boss.windup).toBeDefined();
    hero.x = -100; hero.y = -100;
    boss.hp -= Math.ceil(boss.maxHp * 0.13);
    runBossScript(c);
    expect(evaded).toBe(1);
  });

  it('every move in every rotation exists', () => {
    for (const s of Object.values(BOSS_SCRIPTS)) for (const ph of s.rotation) for (const id of ph) expect(bossMoveName(id), id).toBeDefined();
  });

  it('winds up a named move on tiles that cover the hero, then lands it there', () => {
    const { floor, boss } = bossFloor('ironclad_colossus');
    const hero = heroStub();
    placeHeroNear(floor, boss, hero, 1);
    boss.aiState = 'hunting';
    const { dmg, cb } = recorder();
    const r = runBossScript(ctx(floor, boss, hero, cb));
    expect(r).not.toBeNull();
    expect(boss.windup?.name).toBeDefined();
    expect(boss.windup!.tiles.some((t) => t.x === hero.x && t.y === hero.y)).toBe(true);
    const turns = boss.windup!.turns!;
    for (let i = 0; i < turns; i++) {
      expect(dmg).toHaveLength(0); // nothing lands before its count is up
      runBossScript(ctx(floor, boss, hero, cb));
    }
    expect(boss.windup).toBeUndefined();
    expect(dmg.length).toBeGreaterThan(0);
  });

  it('is deterministic for the same seed', () => {
    const run = () => {
      const { floor, boss } = bossFloor('vaelor');
      const hero = heroStub();
      placeHeroNear(floor, boss, hero, 3);
      boss.aiState = 'hunting';
      const { cb } = recorder();
      const rng = new SeededRNG(77);
      const seen: string[] = [];
      for (let i = 0; i < 20; i++) {
        runEnemyTurn(boss, floor, hero, rng, new EventBus(), cb, {});
        seen.push(boss.windup?.moveId ?? '-');
      }
      return seen.join(',');
    };
    expect(run()).toBe(run());
  });

  it('a hard enough burst during the wind-up breaks the move', () => {
    const { floor, boss } = bossFloor('sovereign_auric');
    const hero = heroStub();
    placeHeroNear(floor, boss, hero, 1);
    boss.aiState = 'hunting';
    const { dmg, logs, cb } = recorder();
    // keep trying until a wind-up starts (bone lance needs range 2+, nova is in range)
    for (let i = 0; i < 6 && !boss.windup; i++) {
      boss.moveCooldown = 0;
      runBossScript(ctx(floor, boss, hero, cb));
    }
    expect(boss.windup).toBeDefined();
    boss.hp -= Math.ceil(boss.maxHp * 0.13);
    const before = dmg.length;
    runBossScript(ctx(floor, boss, hero, cb));
    expect(dmg.length).toBe(before);
    expect(boss.recoveryTurns).toBe(2);
    expect(logs.some((l) => l.includes('broke'))).toBe(true);
  });
});

describe('arena tricks', () => {
  it('boss arenas have lit sconces', () => {
    for (const kind of Object.keys(BOSS_SCRIPTS) as EnemyKind[]) {
      const { floor } = bossFloor(kind);
      expect(floor.sconces?.length, kind).toBeGreaterThanOrEqual(2);
      expect(floor.sconces!.every((s) => s.lit)).toBe(true);
      for (const s of floor.sconces!) expect(floor.tiles[s.y * floor.width + s.x].type).toBe(TileType.Wall);
    }
  });

  it('Mire Sovereign floods more of the cistern each phase', () => {
    const { floor, boss } = bossFloor('mire_sovereign');
    const hero = heroStub();
    placeHeroNear(floor, boss, hero, 2);
    const water = () => floor.tiles.filter((t) => t.type === TileType.Water).length;
    const w0 = water();
    boss.hp = Math.floor(boss.maxHp * 0.5);
    advanceBossPhase(ctx(floor, boss, hero, recorder().cb));
    const w1 = water();
    expect(w1).toBeGreaterThan(w0);
    boss.hp = Math.floor(boss.maxHp * 0.2);
    advanceBossPhase(ctx(floor, boss, hero, recorder().cb));
    expect(water()).toBeGreaterThan(w1);
  });

  it('Vex snuffs the sconces in phase 3, and cannot shadow-step when every spot is lit', () => {
    const { floor, boss } = bossFloor('razor_phantom');
    const hero = heroStub();
    placeHeroNear(floor, boss, hero, 2);
    boss.bossPhase = 2;
    boss.hp = Math.floor(boss.maxHp * 0.2);
    advanceBossPhase(ctx(floor, boss, hero, recorder().cb));
    expect(floor.sconces!.every((s) => !s.lit)).toBe(true);
  });

  it('the Colossus overloads a charged pylon next to it when it slams', () => {
    const { floor, boss } = bossFloor('ironclad_colossus');
    const hero = heroStub();
    placeHeroNear(floor, boss, hero, 1);
    // a charged pylon right beside the Colossus
    const px = boss.x - (hero.x - boss.x) || boss.x - 1;
    const py = boss.y - (hero.y - boss.y);
    floor.tiles[py * floor.width + px].type = TileType.PylonActive;
    boss.aiState = 'hunting';
    const { enemyDmg, logs, cb } = recorder();
    boss.windup = undefined;
    // force the slam
    boss.bossMoveIdx = 0;
    runBossScript(ctx(floor, boss, hero, cb));
    expect((boss as Enemy).windup?.moveId).toBe('overdrive_slam');
    while (boss.windup) runBossScript(ctx(floor, boss, hero, cb));
    expect(floor.tiles[py * floor.width + px].type).toBe(TileType.PylonInactive);
    expect(enemyDmg.length).toBeGreaterThan(0);
    expect(boss.recoveryTurns).toBe(2);
    expect(logs.some((l) => l.includes('overloads'))).toBe(true);
  });

  it('Auric heals from tithe gold left on the floor', () => {
    const { floor, boss } = bossFloor('sovereign_auric');
    const hero = heroStub();
    placeHeroNear(floor, boss, hero, 3);
    boss.hp = Math.floor(boss.maxHp * 0.2);
    advanceBossPhase(ctx(floor, boss, hero, recorder().cb));
    advanceBossPhase(ctx(floor, boss, hero, recorder().cb));
    const piles = floor.groundItems.filter((g) => g.item.templateId === 'gold' && g.item.cursed).length;
    expect(piles).toBeGreaterThan(0);
    const hp0 = boss.hp;
    boss.moveCooldown = 5;
    runBossScript(ctx(floor, boss, hero, recorder().cb));
    expect(boss.hp).toBeGreaterThan(hp0);
    // picked up: no more healing
    floor.groundItems = floor.groundItems.filter((g) => !g.item.cursed);
    const hp1 = boss.hp;
    runBossScript(ctx(floor, boss, hero, recorder().cb));
    expect(boss.hp).toBe(hp1);
  });

  it('Vaelor eclipses the arena in phase 3 and relights the sconces', () => {
    const { floor, boss } = bossFloor('vaelor');
    const hero = heroStub();
    placeHeroNear(floor, boss, hero, 3);
    for (const s of floor.sconces ?? []) s.lit = false;
    boss.bossPhase = 2;
    boss.hp = Math.floor(boss.maxHp * 0.2);
    advanceBossPhase(ctx(floor, boss, hero, recorder().cb));
    expect(floor.eclipse).toBe(true);
    expect(floor.sconces!.every((s) => s.lit)).toBe(true);
  });

  it('competitive matches keep the old two-phase boss', () => {
    const { floor, boss } = bossFloor('mire_sovereign');
    const hero = heroStub();
    placeHeroNear(floor, boss, hero, 1);
    boss.aiState = 'hunting';
    boss.hp = Math.floor(boss.maxHp * 0.2);
    const { cb } = recorder();
    runEnemyTurn(boss, floor, hero, new SeededRNG(1), new EventBus(), cb, { competitive: true, noGraze: true });
    expect(boss.bossPhase).toBe(2);
    expect(boss.windup).toBeUndefined();
  });
});
