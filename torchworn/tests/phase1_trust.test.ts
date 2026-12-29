import { describe, expect, it } from 'vitest';
import { GameEngine, SAVE_VERSION, SaveLoadError, migrateSaveState } from '../src/core/engine';
import { isDebugHost } from '../src/ui/debugHost';
import { isValidCommand } from '../server/roomManager';

function freshRun(): GameEngine {
  return new GameEngine({ seed: 'TRUST-1', difficulty: 'normal', heroClass: 'rogue', maxDepth: 10 });
}

describe('Phase 1: saves restore safely', () => {
  it('round-trips a run through JSON and keeps the current version', () => {
    const eng = freshRun();
    eng.moveOrAct(1, 0);
    const saved = JSON.parse(JSON.stringify(eng.exportState()));
    const back = GameEngine.fromState(saved);
    expect(back.state.version).toBe(SAVE_VERSION);
    expect(back.state.hero.x).toBe(eng.state.hero.x);
    expect(back.state.turn).toBe(eng.state.turn);
  });

  it('fills fields an older save lacks instead of crashing later', () => {
    const saved = JSON.parse(JSON.stringify(freshRun().exportState()));
    delete saved.version;
    delete saved.itemNotes;
    delete saved.visitedRegions;
    delete saved.discoveredEnemies;
    const migrated = migrateSaveState(saved);
    expect(migrated.version).toBe(SAVE_VERSION);
    expect(migrated.itemNotes).toEqual({});
    expect(migrated.visitedRegions).toEqual(['sewers']);
    expect(() => GameEngine.fromState(migrated)).not.toThrow();
  });

  it('refuses damaged or newer saves with a SaveLoadError', () => {
    const good = JSON.parse(JSON.stringify(freshRun().exportState()));
    const cases: unknown[] = [
      null,
      { corruptText: '{"half a save' },
      { ...good, hero: undefined },
      { ...good, floors: {} },
      { ...good, config: { seed: 3 } },
      { ...good, status: 'paused' },
      { ...good, version: SAVE_VERSION + 1 },
    ];
    for (const c of cases) {
      expect(() => GameEngine.fromState(c as never)).toThrow(SaveLoadError);
    }
  });
});

describe('Phase 1: debug tools stay off public hosts', () => {
  it('is on locally, opt-in on LAN, never on a public host', () => {
    expect(isDebugHost({ hostname: 'localhost', search: '' })).toBe(true);
    expect(isDebugHost({ hostname: '127.0.0.1', search: '' })).toBe(true);
    expect(isDebugHost({ hostname: '192.168.1.20', search: '' })).toBe(false);
    expect(isDebugHost({ hostname: '192.168.1.20', search: '?debug=1' })).toBe(true);
    expect(isDebugHost({ hostname: 'games.example.com', search: '?debug=1' })).toBe(false);
    expect(isDebugHost({ hostname: '203.0.113.5', search: '?x=1&debug=1' })).toBe(false);
    expect(isDebugHost({ hostname: '192.168.1.20', search: '?debug=10' })).toBe(false);
  });
});

describe('Phase 1: co-op command shape check', () => {
  it('accepts real commands and rejects junk', () => {
    expect(isValidCommand({ type: 'move', dx: 1, dy: -1 })).toBe(true);
    expect(isValidCommand({ type: 'zap_item', itemId: 'i_4', tx: 10, ty: 3 })).toBe(true);
    expect(isValidCommand({ type: 'spend_talent', talentId: 'iron_will' })).toBe(true);
    expect(isValidCommand(undefined)).toBe(false);
    expect(isValidCommand({ type: 'teleport_everyone' })).toBe(false);
    expect(isValidCommand({ type: 'move', dx: 3, dy: 0 })).toBe(false);
    expect(isValidCommand({ type: 'throw_item', itemId: 'i', tx: Number.NaN, ty: 0 })).toBe(false);
    expect(isValidCommand({ type: 'use_item', itemId: { $ne: 1 } })).toBe(false);
    expect(isValidCommand({ type: 'use_item', itemId: 'x'.repeat(500) })).toBe(false);
  });
});
