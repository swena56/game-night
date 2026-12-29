/** A foe behind a vault gate hunts, paces and never arrives: it must not hold a party in turns for ever. */
import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import { evaluateBotDecision } from '../src/core/coopBotAI';
import { diagonalBlocked } from '../src/core/pathfinding';
import { TileType, type Enemy } from '../src/core/types';

function party(gate: TileType) {
  const eng = new CoopEngine('SHUT', { seed: 'SHUT', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'x' },
    [{ playerId: 'a', name: 'A', heroClass: 'warrior', isBot: false }]);
  const f = eng.getFloor();
  f.tiles.forEach((t, i) => Object.assign(t, { type: i % f.width > 5 && i % f.width < 20 && i / f.width > 5 && i / f.width < 9 ? TileType.Floor : TileType.Wall, visible: true, explored: true, fire: 0 }));
  for (let y = 5; y < 10; y++) f.tiles[y * f.width + 12].type = y === 7 ? gate : TileType.Wall;
  Object.assign(f, { barrels: [], chests: [], groundItems: [], explorer: undefined });
  const foe = f.enemies.find((e) => !e.isBoss)! as Enemy;
  f.enemies = [foe];
  Object.assign(foe, { x: 16, y: 7, kind: 'rat', aiState: 'hunting', alerted: true, homeX: undefined, homeY: undefined });
  Object.assign(eng.state.heroes.a, { x: 7, y: 7 });
  eng.recomputeAllFOV();
  for (const t of f.tiles) Object.assign(t, { visible: true, explored: true });
  eng.updateTurnMode();
  return { eng, foe, note: () => { for (const t of f.tiles) t.visible = true; (eng as unknown as { noteCombatProgress(): void }).noteCombatProgress(); eng.updateTurnMode(); } };
}

describe('a foe shut in a vault', () => {
  it('stops holding the party in turns after twenty still rounds, however it paces', () => {
    const { eng, foe, note } = party(TileType.VaultGate);
    expect(eng.state.turnMode).toBe('combat');
    for (let i = 0; i < 24; i++) { foe.x = 15 + (i % 2); note(); }
    expect(eng.state.turnMode).toBe('exploration');
    foe.x = 9; foe.y = 7; // let out
    note();
    expect(eng.state.turnMode).toBe('combat');
  });

  it('one that can walk up is still a fight', () => {
    const { eng, foe, note } = party(TileType.Floor);
    for (let i = 0; i < 24; i++) { foe.x = 15 + (i % 2); note(); }
    expect(eng.state.turnMode).toBe('combat');
  });

  it('bots never ask for a slanting step past a corner', () => {
    const { eng } = party(TileType.Floor);
    const f = eng.getFloor(), h = eng.state.heroes.a;
    f.enemies = [];
    eng.state.turnMode = 'exploration';
    Object.assign(h, { x: 11, y: 6 });
    f.chests = [{ id: 'c', x: 12, y: 7, opened: false } as never];
    const c = evaluateBotDecision({ state: eng.state, floor: f, hero: h, claimedTargets: new Set() }).command;
    if (c.type === 'move') expect(diagonalBlocked(f, h.x, h.y, c.dx, c.dy), `${c.dx},${c.dy}`).toBe(false);
  });
});

describe('a co-op kick does what the button says', () => {
  const kick = (under: TileType, onto: TileType) => {
    const { eng, foe } = party(TileType.Floor);
    const f = eng.getFloor(), h = eng.state.heroes.a;
    Object.assign(foe, { x: 8, y: 7, hp: 30, maxHp: 30, scale: 0.7, statuses: [] });
    f.tiles[7 * f.width + 8].type = under;
    f.tiles[7 * f.width + 9].type = onto;
    (eng as unknown as { kickEnemy(h: unknown, e: Enemy, dx: number, dy: number): void }).kickEnemy(h, foe, 1, 0);
    return foe;
  };
  it('off a ledge it falls and is hurt', () => {
    const foe = kick(TileType.Ledge, TileType.Floor);
    expect([foe.x, foe.y]).toEqual([9, 7]);
    expect(foe.hp).toBeLessThan(30);
  });
  it('into a basin it is hurt and stuck', () => {
    const foe = kick(TileType.Floor, TileType.Basin);
    expect(foe.hp).toBeLessThan(30);
    expect(foe.statuses.some((s) => s.kind === 'rooted')).toBe(true);
  });
  it('along the flat it only moves', () => expect(kick(TileType.Floor, TileType.Floor).hp).toBe(30));
});
