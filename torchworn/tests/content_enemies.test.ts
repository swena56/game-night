import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { createEnemyFromTemplate, ENEMY_TEMPLATES } from '../src/core/content';
import { computeEnemyTelegraphs, getEnemyIntent, runEnemyTurn } from '../src/core/ai';
import { FOE_MOVES, foeMoveInfo, swarmMult, tryFoeMove } from '../src/core/enemyMoves';
import { ENCOUNTER_DEFS, encounterPool } from '../src/core/encounters';
import { EventBus } from '../src/core/events';
import { SeededRNG } from '../src/core/rng';
import { hasStatus } from '../src/core/status';
import { generateFloor } from '../src/core/dungeon';
import { TileType, type DungeonFloor, type Enemy, type EnemyKind, type Hero, type RegionId } from '../src/core/types';
import type { EnvDamageCallback } from '../src/core/environment';
import { setFuel, torchFuel } from '../src/core/light';
import { regionNiches } from '../src/core/ecology';

/** Content expansion: the Bog Chanter and the Gaol Bellringer, and regional ecology. */

const BOSSES = new Set<EnemyKind>(['mire_sovereign', 'razor_phantom', 'ironclad_colossus', 'sovereign_auric', 'vaelor']);

function clearRoom(floor: DungeonFloor, cx: number, cy: number) {
  floor.enemies = [];
  floor.groundItems = [];
  floor.barrels = [];
  floor.chests = [];
  floor.questNpc = undefined;
  for (let y = cy - 7; y <= cy + 7; y++) {
    for (let x = cx - 7; x <= cx + 7; x++) {
      const t = floor.tiles[y * floor.width + x];
      if (!t) continue;
      t.type = TileType.Floor;
      t.toxicGas = 0;
      t.fire = 0;
      t.trap = undefined;
      t.visible = true;
      t.explored = true;
    }
  }
}

function arena(seed = 'MOVES') {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  eng.skipStartBoon();
  const floor = eng.getFloor();
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  clearRoom(floor, cx, cy);
  const hero = eng.state.hero;
  hero.x = cx;
  hero.y = cy;
  hero.hp = hero.maxHp = 500;
  return { eng, floor, hero, cx, cy };
}

function foe(kind: EnemyKind, id: string, x: number, y: number, hero: Hero): Enemy {
  const e = createEnemyFromTemplate(kind, id, x, y, 'normal');
  e.hp = e.maxHp = 999;
  e.attackSkill = 999; // always lands, so tests read the geometry not the dice
  e.aiState = 'hunting';
  e.alerted = true;
  e.targetX = hero.x;
  e.targetY = hero.y;
  return e;
}

function recorder() {
  const dmg: number[] = [];
  const logs: string[] = [];
  const cb: EnvDamageCallback = {
    damageHero: (a) => dmg.push(a),
    damageEnemy: () => undefined,
    alertFloor: () => undefined,
    addLog: (t) => logs.push(t),
  };
  return { dmg, logs, cb };
}

/** Run turns until the foe starts a wind-up (the moves are chancy); returns false if it never did. */
function untilWindup(e: Enemy, floor: DungeonFloor, hero: Hero, rng: SeededRNG, cb: EnvDamageCallback, events = new EventBus()): boolean {
  for (let i = 0; i < 60 && !e.windup; i++) {
    e.moveCooldown = 0;
    e.recoveryTurns = 0;
    runEnemyTurn(e, floor, hero, rng, events, cb, {});
    if (e.windup) return true;
  }
  return Boolean(e.windup);
}

describe('bog chanter: murk call', () => {
  it('marks the 3x3 around the hero; the surge slows and drowns oil but never snuffs the torch', () => {
    const { floor, hero, cx, cy } = arena('CHANTER');
    const c = foe('bog_chanter', 'c', cx + 3, cy, hero);
    floor.enemies.push(c);
    const rng = new SeededRNG(3);
    const { cb, logs } = recorder();
    expect(untilWindup(c, floor, hero, rng, cb)).toBe(true);
    expect(c.windup!.tiles.length).toBe(9);
    expect(c.windup!.tiles[0]).toEqual({ x: hero.x, y: hero.y });
    setFuel(hero, 300);
    runEnemyTurn(c, floor, hero, rng, new EventBus(), cb, {});
    expect(hasStatus(hero.statuses, 'slow')).toBe(true);
    expect(torchFuel(hero)).toBe(255);
    expect(logs.some((l) => l.includes('Black water'))).toBe(true);
    // a low torch keeps a little oil
    c.windup = { moveId: 'bog_chanter', tiles: [{ x: hero.x, y: hero.y }], fromX: c.x, fromY: c.y };
    setFuel(hero, 30);
    runEnemyTurn(c, floor, hero, rng, new EventBus(), cb, {});
    expect(torchFuel(hero)).toBe(30);
  });

  it('stepping off the square takes nothing', () => {
    const { floor, hero, cx, cy } = arena('CHANTER2');
    const c = foe('bog_chanter', 'c', cx + 3, cy, hero);
    floor.enemies.push(c);
    const rng = new SeededRNG(5);
    const { cb, dmg } = recorder();
    expect(untilWindup(c, floor, hero, rng, cb)).toBe(true);
    hero.x = cx - 2;
    setFuel(hero, 300);
    dmg.length = 0;
    runEnemyTurn(c, floor, hero, rng, new EventBus(), cb, {});
    expect(dmg.length).toBe(0);
    expect(torchFuel(hero)).toBe(300);
  });
});

describe('gaol bellringer: alarm bell', () => {
  it('raises the bell on sight, then wakes sleepers within 10 tiles and sends them to the hero', () => {
    const { floor, hero, cx, cy } = arena('BELL');
    const b = foe('bell_ringer', 'b', cx + 3, cy, hero);
    const near = createEnemyFromTemplate('skeleton', 'near', cx + 6, cy + 2, 'normal');
    near.aiState = 'sleeping';
    const far = createEnemyFromTemplate('skeleton', 'far', cx + 15, cy, 'normal');
    far.aiState = 'sleeping';
    floor.enemies.push(b, near, far);
    const rng = new SeededRNG(1);
    const { cb, logs } = recorder();
    expect(untilWindup(b, floor, hero, rng, cb)).toBe(true);
    expect(b.windup!.tiles.length).toBe(0);
    runEnemyTurn(b, floor, hero, rng, new EventBus(), cb, {});
    expect(near.aiState).toBe('investigating');
    expect([near.targetX, near.targetY]).toEqual([hero.x, hero.y]);
    expect(far.aiState).toBe('sleeping');
    expect(logs.some((l) => l.includes('CLANG'))).toBe(true);
    expect(b.aiState).toBe('fleeing');
    expect(b.recoveryTurns ?? 0).toBe(0);
  });

  it('a stagger while the bell is raised stops the ring', () => {
    const { floor, hero, cx, cy } = arena('BELL2');
    const b = foe('bell_ringer', 'b', cx + 2, cy, hero);
    const sleeper = createEnemyFromTemplate('skeleton', 's', cx + 5, cy, 'normal');
    sleeper.aiState = 'sleeping';
    floor.enemies.push(b, sleeper);
    const rng = new SeededRNG(2);
    const { cb } = recorder();
    expect(untilWindup(b, floor, hero, rng, cb)).toBe(true);
    b.statuses.push({ kind: 'paralysis', duration: 2, power: 1 });
    runEnemyTurn(b, floor, hero, rng, new EventBus(), cb, {});
    expect(sleeper.aiState).toBe('sleeping');
  });
});

describe('regional ecology', () => {
  it('every region fills at least six niches, and the new foes close the cistern caster and gaol support gaps', () => {
    for (const r of ['sewers', 'prison', 'caves', 'metropolis', 'halls'] as RegionId[]) expect(regionNiches(r).size, r).toBeGreaterThanOrEqual(6);
    expect(regionNiches('sewers').get('caster')).toContain('bog_chanter');
    expect(regionNiches('prison').get('support')).toContain('bell_ringer');
  });

  it('a generated cistern floor can field a chanter and a gaol floor a bellringer', () => {
    let chanter = false;
    let bell = false;
    let n = 0;
    for (let s = 0; s < 40 && !(chanter && bell); s++) {
      chanter ||= generateFloor(4, 1000 + s, 'normal', () => `x${n++}`).enemies.some((e) => e.kind === 'bog_chanter');
      bell ||= generateFloor(8, 2000 + s, 'normal', () => `x${n++}`).enemies.some((e) => e.kind === 'bell_ringer');
    }
    expect(chanter).toBe(true);
    expect(bell).toBe(true);
  });
});
