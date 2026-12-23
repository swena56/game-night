import { describe, expect, it } from 'vitest';
import { computeMvpCards, runAwards } from '../src/core/expeditionSummary';
import type { CoopGameState } from '../src/core/coopTypes';
import type { GameState } from '../src/core/types';

const stateWith = (runStats: unknown) => ({ runStats } as unknown as GameState);

describe('post-run awards (TODO #89)', () => {
  it('gives nothing to a quiet run', () => {
    expect(runAwards(stateWith({ damageBySource: { goblin: 5 } }), 0)).toEqual([]);
  });

  it('awards Boss Slayer for felled guardians', () => {
    expect(runAwards(stateWith({ damageBySource: {} }), 2).map((a) => a.name)).toEqual(['Boss Slayer']);
  });

  it('awards Trap Magnet only when traps dominate the damage', () => {
    const trapHeavy = stateWith({ damageBySource: { 'gripping trap': 12, rat: 20 } });
    expect(runAwards(trapHeavy, 0).map((a) => a.name)).toContain('Trap Magnet');
    const light = stateWith({ damageBySource: { 'gripping trap': 4, rat: 60 } });
    expect(runAwards(light, 0).map((a) => a.name)).not.toContain('Trap Magnet');
  });

  it('awards Torchbearer and Iron Stomach at their thresholds', () => {
    const names = runAwards(stateWith({ damageBySource: {}, torchOilUsed: 60, healingConsumed: 80 }), 0).map((a) => a.name);
    expect(names).toEqual(['Torchbearer', 'Iron Stomach']);
  });

  it('awards Most Assists when combo assists are recorded', () => {
    const names = runAwards(stateWith({ damageBySource: {}, assists: 3 }), 0).map((a) => a.name);
    expect(names).toContain('Most Assists');
  });

  it('builds co-op and competitive MVP cards for Torchbearer, Most Assists, Trap Magnet, and Boss Slayer', () => {
    const coopState = {
      heroOrder: ['h1', 'h2', 'h3', 'h4'],
      heroes: {
        h1: { id: 'h1', playerName: 'Aria', color: '#38bdf8', dead: false },
        h2: { id: 'h2', playerName: 'Bram', color: '#f87171', dead: false },
        h3: { id: 'h3', playerName: 'Cora', color: '#4ade80', dead: false },
        h4: { id: 'h4', playerName: 'Dain', color: '#facc15', dead: false },
      },
      contributions: {
        h1: { damageDealt: 10, damagePrevented: 0, healingGiven: 0, alliesRescued: 0, kills: 1, bossDamage: 45, roomsDiscovered: 0, secretsFound: 0, trapsFound: 0, itemsShared: 0, objectivesDone: 0, timesDowned: 0, floorsReached: 2, assists: 0 },
        h2: { damageDealt: 5, damagePrevented: 0, healingGiven: 0, alliesRescued: 0, kills: 0, bossDamage: 0, roomsDiscovered: 0, secretsFound: 0, trapsFound: 0, itemsShared: 0, objectivesDone: 0, timesDowned: 0, floorsReached: 2, assists: 4 },
        h3: { damageDealt: 5, damagePrevented: 0, healingGiven: 0, alliesRescued: 0, kills: 0, bossDamage: 0, roomsDiscovered: 0, secretsFound: 0, trapsFound: 0, itemsShared: 0, objectivesDone: 0, timesDowned: 0, floorsReached: 2, torchOilUsed: 55 },
        h4: { damageDealt: 5, damagePrevented: 0, healingGiven: 0, alliesRescued: 0, kills: 0, bossDamage: 0, roomsDiscovered: 0, secretsFound: 0, trapsFound: 0, itemsShared: 0, objectivesDone: 0, timesDowned: 0, floorsReached: 2, trapDamageTaken: 18 },
      },
    } as unknown as CoopGameState;

    const titles = computeMvpCards(coopState).map((c) => c.title);
    expect(titles).toContain('Boss Slayer');
    expect(titles).toContain('Most Assists');
    expect(titles).toContain('Torchbearer');
    expect(titles).toContain('Trap Magnet');

    const compState = {
      heroOrder: ['h1', 'h2'],
      heroes: {
        h1: { id: 'h1', playerName: 'Aria', color: '#38bdf8' },
        h2: { id: 'h2', playerName: 'Bram', color: '#f87171' },
      },
      match: {
        mode: 'crucible',
        stats: {
          h1: { rivalsDefeated: 2, monstersDefeated: 4, damageToRivals: 40, damageFromRivals: 10, damageTaken: 15, healing: 0, rescues: 0, relicsFound: 0, relicValueExtracted: 0, objectives: 0, survivedTurns: 20 },
          h2: { rivalsDefeated: 0, monstersDefeated: 1, damageToRivals: 12, damageFromRivals: 30, damageTaken: 35, healing: 15, rescues: 2, relicsFound: 0, relicValueExtracted: 0, objectives: 0, survivedTurns: 20 },
        },
      },
    } as unknown as CoopGameState;

    const compTitles = computeMvpCards(compState).map((c) => c.title);
    expect(compTitles).toContain('Most Assists');
    expect(compTitles).toContain('Boss Slayer');
    expect(compTitles).toContain('Rival Slayer');
  });
});
