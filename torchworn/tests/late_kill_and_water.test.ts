import { describe, expect, it } from 'vitest';
import { runEnemyTurn } from '../src/core/ai';
import { EventBus } from '../src/core/events';
import { getTile } from '../src/core/fov';
import { SeededRNG } from '../src/core/rng';
import { applyStatus } from '../src/core/status';
import { TileType } from '../src/core/types';
import { stage } from '../src/sim/ecoScenarios';

const ROOM = ['##########', '#........#', '#..a@....#', '#........#', '##########'];

describe('two rules the simulations broke on 1.0.1', () => {
  it('a burning foe never runs into water the hero stands in, even unseen (seed LIVE101-rogue-18)', () => {
    const s = stage(ROOM, [{ mark: 'a', kind: 'monk_enemy', state: 'hunting' }]);
    const { hero } = s.eng.state;
    getTile(s.floor, hero.x, hero.y)!.type = TileType.Water;
    applyStatus(hero.statuses, 'invisibility', 9, 1, 'cloak');
    for (let i = 0; i < 6; i++) {
      applyStatus(s.foes.a.statuses, 'burning', 5, 1, 'test');
      runEnemyTurn(s.foes.a, s.floor, hero, new SeededRNG(i), new EventBus(), { damageEnemy: () => {}, damageHero: () => {}, addLog: () => {}, alertFloor: () => {} } as never);
      expect([s.foes.a.x, s.foes.a.y]).not.toEqual([hero.x, hero.y]);
    }
  });

  it('thorns do not answer the blow that killed, so no level-up heals the dead (seed LIVE101-rogue-3)', () => {
    const s = stage(ROOM, [{ mark: 'a', kind: 'golem', state: 'hunting' }]);
    const { hero } = s.eng.state;
    hero.equipment.armor!.affixes = ['thorned'] as never;
    hero.defenseSkill = 0;
    hero.shield = 0;
    hero.hp = 1;
    hero.level = 1;
    hero.exp = hero.expToNext - 1;
    s.foes.a.hp = 1;
    s.foes.a.attackSkill = 999;
    for (let i = 0; i < 20 && s.eng.state.status === 'playing'; i++) s.eng.waitTurn();
    expect(s.eng.state.status).toBe('dead');
    expect(hero.hp).toBe(0);
    expect(hero.level).toBe(1);
  });
});
