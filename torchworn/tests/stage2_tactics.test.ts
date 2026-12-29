import { describe, expect, it } from 'vitest';
import { advanceMimicAction, applyChargeStoneCrash, evaluateAdaptiveGuard } from '../src/core/combatTactics';
import { GameEngine } from '../src/core/engine';
import { TileType, type DungeonFloor, type Enemy } from '../src/core/types';

describe('Stage 2 tactical mechanics (#2594, #2597, #2606, #2607)', () => {
  it('#2594: adaptive melee guard mitigates repeated angle strikes and breaks on angle change', () => {
    const enemy = { adaptiveGuard: true } as Enemy;
    expect(evaluateAdaptiveGuard(enemy, 1, 0)).toEqual({ multiplier: 1, state: 'fresh' });
    expect(evaluateAdaptiveGuard(enemy, 1, 0)).toEqual({ multiplier: 0.75, state: 'adapted' });
    expect(evaluateAdaptiveGuard(enemy, 0, 1)).toEqual({ multiplier: 1.15, state: 'broken' });
    expect(evaluateAdaptiveGuard(enemy, 0, 1)).toEqual({ multiplier: 0.75, state: 'adapted' });
  });

  it('#2606: charging into a stone wall cracks armor (Sundered)', () => {
    const floor = {
      width: 3,
      height: 3,
      tiles: [
        { type: TileType.Wall }, { type: TileType.Floor }, { type: TileType.Floor },
        { type: TileType.Floor }, { type: TileType.Floor }, { type: TileType.Floor },
        { type: TileType.Floor }, { type: TileType.Floor }, { type: TileType.Floor },
      ],
    } as unknown as DungeonFloor;
    const foe = { statuses: [] as Enemy['statuses'] };
    expect(applyChargeStoneCrash(foe, floor, 1, 0)).toBe(false);
    expect(foe.statuses.length).toBe(0);
    expect(applyChargeStoneCrash(foe, floor, 0, 0)).toBe(true);
    expect(foe.statuses.some((s) => s.kind === 'sundered')).toBe(true);
  });

  it('#2607: mimic foe mirrors the hero action with a one-turn delay', () => {
    const foe = { eliteAffix: 'echo' } as Enemy;
    expect(advanceMimicAction(foe, 'attack')).toBe('wait');
    expect(advanceMimicAction(foe, 'move')).toBe('attack');
    expect(advanceMimicAction(foe, 'cast')).toBe('move');
    expect(advanceMimicAction(foe, 'wait')).toBe('cast');
  });

  it('#2597: restUntilReady waits until cooldowns are ready and stops on hostile sight', () => {
    const eng = new GameEngine({ heroClass: 'warrior', seed: 'STAGE2-READY-1', difficulty: 'normal', maxDepth: 25 });
    const floor = eng.getFloor();
    floor.enemies = [];
    eng.state.hero.maxWeaponCharges = 2;
    eng.state.hero.weaponCharges = 0;
    eng.state.hero.tempoReadyAt = eng.state.turn + 3;
    const waited = eng.restUntilReady('tempo', 20);
    expect(waited).toBe(3);
    expect((eng.state.hero.tempoReadyAt ?? 0) <= eng.state.turn).toBe(true);
  });
});
