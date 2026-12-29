import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import { GameEngine } from '../src/core/engine';
import { generateFloor } from '../src/core/dungeon';
import { hashSeed } from '../src/core/rng';
import { getTile } from '../src/core/fov';
import { TileType, type DungeonFloor, type SimEvent } from '../src/core/types';
import { packStateTiles, unpackStateTiles } from '../src/core/wire';
import { inspectNearbyTiles } from '../src/ui/accessibility';

function sluice(f: DungeonFloor) {
  const p = f.puzzles?.find((p) => p.kind === 'sluice');
  if (p?.kind !== 'sluice') throw new Error('Expected a generated sluice');
  const chest = f.chests.find((c) => getTile(f, c.x, c.y)?.roomId === p.roomId)!;
  const flooded = f.tiles.filter((t) => t.roomId === p.roomId && t.type === TileType.Water);
  const gate = getTile(f, p.gateX, p.gateY)!;
  const valve = getTile(f, p.leverX, p.leverY)!;
  return { p, chest, flooded, gate, valve };
}

/** These read one known floor, laid out the classic way, tile by tile. */
function pin(state: { floors: Record<number, DungeonFloor> }, seed: string): void {
  let id = 0;
  state.floors[2] = generateFloor(2, (hashSeed(seed) ^ hashSeed('floor-2')) >>> 0, 'normal', () => `pin_${id++}`, 25, false, 1, [], { plans: false });
}

function solo() {
  const engine = new GameEngine({ seed: 'SLUICE-5', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
  engine.debugJumpFloor(2);
  pin(engine.state, 'SLUICE-5');
  Object.assign(engine.state.hero, engine.getFloor().entrance);
  engine.debugResync();
  engine.debugClearEnemies();
  return engine;
}

function walk(engine: GameEngine, path: { x: number; y: number }[]) {
  const h = engine.state.hero;
  for (const { x, y } of path) {
    // Bumping a chest or rolling a keg costs a turn before the hero can enter that tile.
    for (let i = 0; i < 2 && (x !== h.x || y !== h.y); i++) {
      expect(engine.moveOrAct(x - h.x, y - h.y)).toBe(true);
    }
    expect([h.x, h.y]).toEqual([x, y]);
  }
}

describe('linked sluice rooms (#32)', () => {
  it('gives clues at either end, drains just this vault and preserves its single reward across saves', () => {
    const engine = solo();
    const f = engine.getFloor();
    const { p, chest, gate, valve, flooded } = sluice(f);
    const otherWater = f.tiles.filter((t) => t.type === TileType.Water && t.roomId !== p.roomId);
    expect(flooded.length).toBeGreaterThan(0);
    expect(otherWater.length).toBeGreaterThan(0);
    const hero = engine.state.hero;
    walk(engine, engine.planPathTo(p.gateX, p.gateY + 1));
    expect(engine.inspectTile(p.gateX, p.gateY)?.detail).toContain('two rooms to the east');
    expect(engine.inspectTile(p.leverX, p.leverY)).toBeNull();
    expect(valve.explored).toBe(false);
    expect(engine.planPathTo(chest.x, chest.y)).toHaveLength(0);
    expect(engine.moveOrAct(0, -1)).toBe(false);
    expect(gate.type).toBe(TileType.VaultGate);
    expect(p.solved).toBe(false);

    const path = engine.planPathTo(p.leverX, p.leverY);
    expect(path.length).toBeGreaterThan(2);
    walk(engine, path.slice(0, -1));
    engine.recomputeFOV();
    engine.recomputeFOV();
    expect(engine.state.log.filter((l) => l.text.includes('Step on the valve'))).toHaveLength(1);
    expect(inspectNearbyTiles(engine.state, engine).find((t) => t.x === p.leverX && t.y === p.leverY)?.summary).toContain('two rooms west');
    const events: SimEvent[] = [];
    engine.events.subscribe((e) => events.push(e));
    const dx = p.leverX - hero.x, dy = p.leverY - hero.y;
    expect(engine.moveOrAct(dx, dy)).toBe(true);
    expect(p.solved).toBe(true);
    expect(valve.type).toBe(TileType.LeverOn);
    expect(gate.type).toBe(TileType.DoorOpen);
    expect(flooded.every((t) => t.type === TileType.Floor && t.waterDepth === undefined)).toBe(true);
    expect(otherWater.every((t) => t.type === TileType.Water)).toBe(true);
    expect(engine.inspectTile(p.leverX, p.leverY)?.detail).toContain('has drained');
    expect(engine.moveOrAct(-dx, -dy)).toBe(true);
    expect(engine.moveOrAct(dx, dy)).toBe(true);
    expect(events.filter((e) => e.type === 'door_toggled')).toEqual([{ type: 'door_toggled', x: p.gateX, y: p.gateY, open: true }]);

    const restored = GameEngine.fromState(engine.exportState());
    const saved = sluice(restored.getFloor());
    expect(saved.p.solved).toBe(true);
    expect(saved.flooded).toHaveLength(0);
    const toChest = restored.planPathTo(chest.x, chest.y);
    expect(toChest).toContainEqual({ x: p.gateX, y: p.gateY });
    expect(saved.chest.items).toEqual(chest.items);
    const h = restored.state.hero;
    walk(restored, toChest.slice(0, -1));
    expect(restored.moveOrAct(chest.x - h.x, chest.y - h.y)).toBe(true);
    expect(saved.chest.opened).toBe(true);
    expect(restored.moveOrAct(chest.x - h.x, chest.y - h.y)).toBe(true);
    expect(h.gold).toBeGreaterThan(hero.gold);
    expect(saved.chest.items).toHaveLength(0);
  });

  it('can find the valve first and activate it by swapping with a summon without revealing the gate', () => {
    const engine = solo();
    const { p, gate, valve } = sluice(engine.getFloor());
    const hero = engine.state.hero;
    Object.assign(hero, engine.planPathTo(p.leverX, p.leverY).at(-2));
    engine.recomputeFOV();
    expect(gate.explored).toBe(false);
    expect(engine.inspectTile(p.leverX, p.leverY)?.detail).toContain('two rooms west');
    expect(engine.debugSpawnEnemyAt('rat', p.leverX, p.leverY, { ally: true })).toBe(true);
    expect(engine.moveOrAct(p.leverX - hero.x, p.leverY - hero.y)).toBe(true);
    expect(valve.type).toBe(TileType.LeverOn);
    expect(gate.type).toBe(TileType.DoorOpen);
    expect(gate.explored).toBe(false);
    expect(engine.inspectTile(p.gateX, p.gateY)).toBeNull();
  });

  it('lets one player open the gate for another and sends the drained terrain on the wire', () => {
    const engine = new CoopEngine('PAIR', {
      seed: 'SLUICE-4', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false,
      lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Vault',
    }, [{ playerId: 'a', name: 'Ada', heroClass: 'warrior' }, { playerId: 'b', name: 'Bea', heroClass: 'mage' }]);
    const { a, b } = engine.state.heroes;
    engine.getFloor().enemies = [];
    Object.assign(a, engine.getFloor().exit);
    Object.assign(b, { x: a.x + 1, y: a.y });
    engine.updateTurnMode();
    expect(engine.handlePlayerCommand('a', { type: 'stairs' }).ok).toBe(true);
    pin(engine.state, 'SLUICE-5');
    const f = engine.getFloor();
    f.enemies = [];
    const { p, gate, flooded } = sluice(f);
    Object.assign(b, { x: p.gateX, y: p.gateY + 1 });
    Object.assign(a, { x: p.leverX - 1, y: p.leverY });
    engine.recomputeAllFOV();
    engine.updateTurnMode();
    const walkIn = () => engine.handlePlayerCommand('b', { type: 'move', dx: 0, dy: -1 });
    expect(walkIn().error).toContain('brass valve');
    expect(gate.type).toBe(TileType.VaultGate);
    expect(flooded.length).toBeGreaterThan(0);
    expect(engine.handlePlayerCommand('a', { type: 'move', dx: 1, dy: 0 }).ok).toBe(true);
    expect(engine.state.log.some((l) => l.text.includes('Ada turns the brass valve'))).toBe(true);
    const packet = packStateTiles(engine.exportState());
    unpackStateTiles(packet);
    const mirror = sluice(packet.floors[2]);
    expect(mirror.flooded).toHaveLength(0);
    expect(mirror.p.solved).toBe(true);
    expect(mirror.gate.type).toBe(TileType.DoorOpen);
    expect(walkIn().ok).toBe(true);
    expect(b).toMatchObject({ x: p.gateX, y: p.gateY });
  });
});
