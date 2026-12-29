import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { TileType } from '../src/core/types';

function setup(twoPlayers = false) {
  const settings: CoopRoomSettings = { seed: 'puzzle-coop', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 20, isPublic: false, roomName: 'Puzzles' };
  const engine = new CoopEngine('TEST', settings, [
    { playerId: 'p1', name: 'Ada', heroClass: 'warrior' },
    ...(twoPlayers ? [{ playerId: 'p2', name: 'Bea', heroClass: 'mage' as const }] : []),
  ]);
  const floor = engine.getFloor();
  floor.enemies = [];
  floor.barrels = [];
  floor.sconces = [];
  floor.explorer = undefined;
  floor.groundItems = [];
  floor.chests = [];
  floor.puzzles = [];
  const hero = engine.state.heroes.p1;
  hero.x = 10; hero.y = 10;
  for (let y = 9; y <= 11; y++) for (let x = 9; x <= 15; x++) floor.tiles[y * floor.width + x].type = TileType.Floor;
  engine.recomputeAllFOV();
  engine.updateTurnMode();
  return { engine, floor, hero };
}

describe('co-op vault puzzles', () => {
  it('opens the linked gate when a hero steps on the lever', () => {
    const { engine, floor } = setup();
    floor.tiles[10 * floor.width + 11].type = TileType.LeverOff;
    floor.tiles[10 * floor.width + 14].type = TileType.VaultGate;
    floor.puzzles!.push({ id: 'lever', roomId: 1, kind: 'lever', solved: false, gateX: 14, gateY: 10, leverX: 11, leverY: 10 });
    expect(engine.handlePlayerCommand('p1', { type: 'move', dx: 1, dy: 0 }).ok).toBe(true);
    expect(floor.puzzles![0].solved).toBe(true);
    expect(floor.tiles[10 * floor.width + 11].type).toBe(TileType.LeverOn);
    expect(floor.tiles[10 * floor.width + 14].type).toBe(TileType.DoorOpen);
  });

  it('pushes a block onto its plate and awards its cache only once', () => {
    const { engine, floor } = setup();
    floor.tiles[10 * floor.width + 11].type = TileType.PushBlock;
    floor.tiles[10 * floor.width + 13].type = TileType.PressurePlate;
    floor.puzzles!.push({ id: 'block', roomId: 1, kind: 'push_block', solved: false, gateX: 14, gateY: 10, plateX: 13, plateY: 10 });
    for (let i = 0; i < 3; i++) expect(engine.handlePlayerCommand('p1', { type: 'move', dx: 1, dy: 0 }).ok).toBe(true);
    expect(floor.puzzles![0].solved).toBe(true);
    expect(floor.tiles[10 * floor.width + 13].type).toBe(TileType.PushBlock);
    expect(floor.groundItems).toHaveLength(1);
  });

  it('leaves a way back for teammates when bridges collapse', () => {
    const { engine, floor, hero } = setup(true);
    for (let y = 7; y <= 13; y++) for (let x = 8; x <= 16; x++) floor.tiles[y * floor.width + x].type = TileType.Floor;
    for (let y = 9; y <= 11; y++) for (let x = 11; x <= 13; x++) if (x !== 12 || y !== 10) floor.tiles[y * floor.width + x].type = TileType.Chasm;
    const left = floor.tiles[10 * floor.width + 11], right = floor.tiles[10 * floor.width + 13];
    left.type = right.type = TileType.CollapsingBridge;
    floor.exit = { x: 9, y: 10 };
    hero.x = 11; hero.y = 10;
    const teammate = engine.state.heroes.p2;
    teammate.x = 12; teammate.y = 10;
    expect(engine.handlePlayerCommand('p1', { type: 'move', dx: -1, dy: 0 }).ok).toBe(true);
    expect(left.type).toBe(TileType.Chasm);
    expect(engine.handlePlayerCommand('p2', { type: 'move', dx: 1, dy: 0 }).ok).toBe(true);
    expect(engine.handlePlayerCommand('p2', { type: 'move', dx: -1, dy: 0 }).ok).toBe(true);
    expect(right.type).toBe(TileType.CollapsingBridge);
    expect(engine.handlePlayerCommand('p2', { type: 'move', dx: 1, dy: 0 }).ok).toBe(true);
    expect(engine.handlePlayerCommand('p2', { type: 'move', dx: 1, dy: 0 }).ok).toBe(true);
    expect(right.type).toBe(TileType.Chasm);
  });
});
