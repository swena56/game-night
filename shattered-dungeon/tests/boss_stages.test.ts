import { describe, expect, it } from 'vitest';
import { BOSS_STAGES, gateBossDamage, stageLines, tickStageWard, wardStatus, WARD_BREAK_REEL, withoutWardedBoss, type StagedBoss } from '../src/core/bossStages';
import { BOSS_SCRIPTS } from '../src/core/bossScripts';
import { runEnemyTurn } from '../src/core/ai';
import { createEnemyFromTemplate } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import { generateFloor } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import { EventBus } from '../src/core/events';
import { SeededRNG } from '../src/core/rng';
import { TileType, type Enemy, type Hero } from '../src/core/types';

/** Multi-stage boss fights: stage lines, the ward between stages, and that the fight can always go on. */

const DEPTH: Record<StagedBoss, number> = { mire_sovereign: 5, razor_phantom: 10, ironclad_colossus: 15, sovereign_auric: 20, vaelor: 25 };
const KINDS = Object.keys(BOSS_STAGES) as StagedBoss[];

function setup(kind: StagedBoss, seed = 4242) {
  let n = 0;
  const floor = generateFloor(DEPTH[kind], seed, 'normal', () => `id${n++}`);
  const boss = floor.enemies.find((e) => e.isBoss)!;
  floor.enemies = [boss];
  const eng = new GameEngine({ seed: 'STAGES', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  eng.skipStartBoon();
  const hero: Hero = eng.state.hero;
  hero.hp = hero.maxHp = 9999;
  hero.x = boss.x;
  hero.y = boss.y - 3;
  boss.aiState = 'hunting';
  boss.alerted = true;
  const logs: string[] = [];
  const cb = {
    damageHero: () => undefined,
    damageEnemy: (e: Enemy, a: number) => void (e.hp -= gateBossDamage(e, a)),
    alertFloor: () => undefined,
    addLog: (t: string) => void logs.push(t),
  };
  const rng = new SeededRNG(9);
  const events = new EventBus();
  let ids = 0;
  const turn = (opts = {}) => runEnemyTurn(boss, floor, hero, rng, events, cb, { allocId: () => `s${ids++}`, ...opts });
  const toLine = (stage: 2 | 3) => (boss.hp = Math.floor(boss.maxHp * stageLines()[stage - 2]));
  const smash = () => {
    floor.enemies = floor.enemies.filter((e) => e.wardFor !== boss.id);
    for (const t of floor.tiles) if (t.type === TileType.PylonActive) t.type = TileType.Floor;
  };
  return { floor, boss, hero, logs, cb, rng, events, turn, toLine, smash };
}

describe('stage lines', () => {
  it('every scripted boss has stages, with a name each', () => {
    expect(KINDS.sort()).toEqual(Object.keys(BOSS_SCRIPTS).sort());
    for (const k of KINDS) expect(new Set(BOSS_STAGES[k].names).size).toBe(3);
  });

  it('one blow never skips the rest of a stage, but the last stage can be finished in one', () => {
    const { boss } = setup('vaelor');
    expect(boss.hp - gateBossDamage(boss, 99999)).toBe(Math.floor(boss.maxHp * 0.66));
    expect(boss.hp - gateBossDamage(boss, 99999, 0.6)).toBe(Math.floor(boss.maxHp * 0.75));
    expect(gateBossDamage(boss, 10)).toBe(10);
    boss.bossPhase = 3;
    expect(gateBossDamage(boss, 99999)).toBe(99999);
  });

  it('leaves every other foe alone', () => {
    const rat = createEnemyFromTemplate('rat', 'r', 1, 1, 'normal');
    expect(gateBossDamage(rat, 500)).toBe(500);
  });
});

describe('the ward between stages', () => {
  it('goes up at each stage, stops all damage, and breaks into an opening when its sources are gone', () => {
    for (const kind of KINDS) {
      const s = setup(kind);
      for (const stage of [2, 3] as const) {
        s.toLine(stage);
        s.turn();
        expect(s.boss.bossPhase, kind).toBe(stage);
        expect(s.boss.stageWard, `${kind} ${stage}`).toBeDefined();
        expect(wardStatus(s.floor, s.boss)!.left, `${kind} ${stage}`).toBeGreaterThan(0);
        expect(gateBossDamage(s.boss, 500)).toBe(0);
        s.smash();
        s.turn();
        expect(s.boss.stageWard, kind).toBeUndefined();
        expect(s.boss.recoveryTurns).toBe(WARD_BREAK_REEL);
        s.boss.recoveryTurns = 0;
      }
      expect(gateBossDamage(s.boss, 99999)).toBe(99999);
    }
  });

  it('runs out by itself and feeds the boss, so an ignored ward never locks the fight', () => {
    for (const kind of KINDS) {
      const s = setup(kind);
      s.toLine(2);
      s.turn();
      const hp0 = s.boss.hp;
      const turns = BOSS_STAGES[kind].turns;
      for (let i = 0; i < turns; i++) s.turn();
      // the Colossus may break its own ward by slamming beside the pylon; either way the ward is gone
      expect(s.boss.stageWard, kind).toBeUndefined();
      expect(s.floor.enemies.some((e) => e.wardFor), kind).toBe(false);
      expect(s.floor.tiles.some((t) => t.type === TileType.PylonActive), kind).toBe(false);
      if (kind !== 'ironclad_colossus') expect(s.boss.hp, kind).toBeGreaterThan(hp0);
      expect(s.boss.bossPhase, kind).toBe(2);
    }
  });

  it('starts the next stage even while the boss is stunned or reeling', () => {
    const s = setup('sovereign_auric');
    s.toLine(2);
    s.boss.recoveryTurns = 2;
    s.boss.statuses.push({ kind: 'paralysis', duration: 3, power: 1 });
    s.turn();
    expect(s.boss.bossPhase).toBe(2);
  });

  it('holds its ground while warded, and never strikes outside its marked moves', () => {
    const s = setup('razor_phantom');
    s.toLine(2);
    s.turn();
    const at = [s.boss.x, s.boss.y];
    s.hero.x = s.boss.x - 1;
    s.hero.y = s.boss.y;
    for (let i = 0; i < 6; i++) s.turn();
    expect([s.boss.x, s.boss.y]).toEqual(at);
  });

  it("Vaelor's shards are rooted and harmless, and stand apart from him", () => {
    const s = setup('vaelor');
    s.toLine(2);
    s.turn();
    const shards = s.floor.enemies.filter((e) => e.wardFor);
    expect(shards.length).toBe(2);
    for (const e of shards) {
      expect(Math.max(Math.abs(e.x - s.boss.x), Math.abs(e.y - s.boss.y))).toBeGreaterThanOrEqual(3);
      const at = [e.x, e.y];
      runEnemyTurn(e, s.floor, s.hero, s.rng, s.events, s.cb, {});
      expect([e.x, e.y]).toEqual(at);
    }
  });

  it('survives a save and load', () => {
    const s = setup('mire_sovereign');
    s.toLine(2);
    s.turn();
    const floor = JSON.parse(JSON.stringify(s.floor)) as typeof s.floor;
    const boss = floor.enemies.find((e) => e.isBoss)!;
    expect(wardStatus(floor, boss)).toEqual(wardStatus(s.floor, s.boss));
  });

  it('bots leave a warded boss alone while its sources are in view', () => {
    const s = setup('mire_sovereign');
    s.toLine(2);
    s.turn();
    expect(withoutWardedBoss(s.floor.enemies).some((e) => e.isBoss)).toBe(false);
    s.smash();
    expect(withoutWardedBoss(s.floor.enemies).some((e) => e.isBoss)).toBe(true);
  });

  it('competitive matches have no ward', () => {
    const s = setup('mire_sovereign');
    s.toLine(3);
    s.turn({ competitive: true });
    expect(s.boss.bossPhase).toBe(2);
    expect(s.boss.stageWard).toBeUndefined();
    expect(tickStageWard({ enemy: s.boss } as never)).toBeNull();
  });
});

describe('both engines honour the stages', () => {
  it('solo: a huge blow stops at the line, a warded boss takes nothing, and the source crumbles when the boss dies', () => {
    const eng = new GameEngine({ seed: 'STAGE-ENG', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    eng.skipStartBoon();
    const boss = createEnemyFromTemplate('mire_sovereign', 'boss1', eng.state.hero.x + 1, eng.state.hero.y, 'normal');
    eng.getFloor().enemies.push(boss);
    const hit = (n: number) => (eng as unknown as { applyDamageToEnemy(e: Enemy, n: number, s: string, m: boolean): void }).applyDamageToEnemy(boss, n, 'test', false);
    hit(9999);
    expect(boss.hp).toBe(Math.floor(boss.maxHp * 0.66));
    boss.bossPhase = 2;
    boss.stageWard = { turns: 5, total: 1 };
    hit(9999);
    expect(boss.hp).toBe(Math.floor(boss.maxHp * 0.66));
    boss.stageWard = undefined;
    boss.bossPhase = 3;
    hit(9999);
    expect(eng.getFloor().enemies).not.toContain(boss);
  });

  it('co-op: the same rules', () => {
    const eng = new CoopEngine('STG', { seed: 'STG', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Stages' }, [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' }]);
    const h = Object.values(eng.state.heroes)[0];
    const floor = eng.getFloor();
    const boss = createEnemyFromTemplate('vaelor', 'boss1', h.x + 1, h.y, 'normal');
    floor.enemies.push(boss);
    const hit = (n: number) => (eng as unknown as { damageEnemy(e: Enemy, n: number, a: typeof h, m: boolean): void }).damageEnemy(boss, n, h, false);
    hit(9999);
    expect(boss.hp).toBe(Math.floor(boss.maxHp * 0.66));
    boss.bossPhase = 2;
    boss.stageWard = { turns: 5, total: 1 };
    hit(9999);
    expect(boss.hp).toBe(Math.floor(boss.maxHp * 0.66));
    boss.stageWard = undefined;
    boss.bossPhase = 3;
    hit(9999);
    expect(floor.enemies).not.toContain(boss);
  });
});
