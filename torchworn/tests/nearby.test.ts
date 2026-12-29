import { describe, expect, it } from 'vitest';
import { merchantSpot } from '../src/core/merchantSpot';
import { TileType, type DungeonFloor } from '../src/core/types';
import { actionForKey } from '../src/ui/keymap';
import { reachFor, tapWindow, windowAt } from '../src/ui/nearby';

const hero = { x: 3, y: 3 };
function floor(o: Record<string, unknown> = {}, tiles: Record<string, TileType> = {}): DungeonFloor {
  const cells = Array.from({ length: 49 }, (_, i) => {
    const x = i % 7, y = Math.floor(i / 7);
    const edge = x === 0 || y === 0 || x === 6 || y === 6;
    return { type: tiles[`${x},${y}`] ?? (edge ? TileType.Wall : TileType.Floor), visible: true, explored: true, roomId: 0 };
  });
  return { width: 7, height: 7, depth: 1, tiles: cells, enemies: [], chests: [], groundItems: [], shopItems: [], rooms: [], ...o } as unknown as DungeonFloor;
}

describe('walking into things opens their window', () => {
  it('altars, pots and quest givers', () => {
    expect(windowAt(floor({ shrines: [{ x: 4, y: 3, used: false }] }), 4, 3, false)).toBe('shrine');
    expect(windowAt(floor({ shrines: [{ x: 4, y: 3, used: true }] }), 4, 3, false)).toBeNull();
    expect(windowAt(floor({}, { '4,3': TileType.AlchemyPot }), 4, 3, false)).toBe('alchemy');
    expect(windowAt(floor({ questNpc: { x: 4, y: 3 } }), 4, 3, false)).toBe('quest');
  });
  it('a foe on the tile is a fight, not a conversation', () => {
    expect(windowAt(floor({ shrines: [{ x: 4, y: 3 }], enemies: [{ x: 4, y: 3, hp: 5 }] }), 4, 3, false)).toBeNull();
  });
  it('the merchant and their wares, while they trade', () => {
    const room = { kind: 'shop', x: 0, y: 0, w: 7, h: 7 };
    const f = floor({ rooms: [room], shopItems: [{ x: 1, y: 1 }] });
    expect(merchantSpot(f, room)).toEqual({ x: 5, y: 5 });
    expect(windowAt(f, 5, 5, true)).toBe('shop');
    expect(windowAt(f, 1, 1, true)).toBe('shop');
    expect(windowAt(f, 5, 5, false)).toBeNull();
  });
});

// #2800: a tap on an altar only walked onto it
describe('a tap on something that opens a window', () => {
  const altar = { shrines: [{ x: 4, y: 3, used: false }] };
  it('asks for that window, near or far', () => {
    expect(tapWindow(floor(altar), 4, 3, hero)).toBe('shrine');
    expect(tapWindow(floor(altar), 4, 3, { x: 1, y: 1 })).toBe('shrine');
    expect(tapWindow(floor({ meeting: { x: 4, y: 3 } }), 4, 3, hero)).toBe('meeting');
    expect(tapWindow(floor(altar), 2, 3, hero)).toBeNull();
  });
  it('is a blow with a foe in the way, takes what lies underfoot, and gives nothing unseen away', () => {
    expect(tapWindow(floor({ ...altar, enemies: [{ x: 4, y: 3, hp: 5 }] }), 4, 3, hero)).toBeNull();
    const on = floor({ shrines: [{ x: 3, y: 3 }], groundItems: [{ x: 3, y: 3 }] });
    expect(tapWindow(on, 3, 3, hero)).toBeNull();
    on.groundItems = [];
    expect(tapWindow(on, 3, 3, hero)).toBe('shrine');
    const unseen = floor(altar);
    unseen.tiles[3 * 7 + 4].explored = false;
    expect(tapWindow(unseen, 4, 3, hero)).toBeNull();
  });
});

describe('Enter reaches for what is beside you', () => {
  it('a chest before loot, and nothing when there is nothing', () => {
    expect(reachFor(floor(), hero)).toBeNull();
    expect(reachFor(floor({ groundItems: [{ x: 2, y: 3 }] }), hero)).toEqual({ dx: -1, dy: 0 });
    expect(reachFor(floor({ groundItems: [{ x: 2, y: 3 }], chests: [{ x: 4, y: 4, opened: false }] }), hero)).toEqual({ dx: 1, dy: 1 });
  });
  it('leaves alone what you stashed, what a foe stands on, and what you have not noticed', () => {
    expect(reachFor(floor({ groundItems: [{ x: 2, y: 3, cached: true }] }), hero)).toBeNull();
    expect(reachFor(floor({ chests: [{ x: 4, y: 3 }], enemies: [{ x: 4, y: 3, hp: 1 }] }), hero)).toBeNull();
    expect(reachFor(floor({ inscription: { x: 3, y: 2, fx: 3, fy: 3 } }), hero)).toBeNull();
  });
  it('a cold sconce only from the tile in front of it', () => {
    const f = floor({ sconces: [{ x: 3, y: 2, fx: 3, fy: 3, lit: false }] });
    expect(reachFor(f, hero)).toEqual({ dx: 0, dy: -1 });
    expect(reachFor(f, { x: 2, y: 3 })).toBeNull();
  });
});

it('+ and − zoom, shifted or not', () => {
  expect(['+', '=', '-', '_'].map((k) => actionForKey(k))).toEqual(['zoomIn', 'zoomIn', 'zoomOut', 'zoomOut']);
});
