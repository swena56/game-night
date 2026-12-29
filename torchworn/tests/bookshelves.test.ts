import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { CoopEngine } from '../src/core/coopEngine';
import { searchBookshelf } from '../src/core/bookshelves';
import { TileType } from '../src/core/types';
import * as THREE from 'three';
import { pickTallTile } from '../src/render/scene';

describe('searching bookshelves (#2765)', () => {
  it('produces a scroll at the searcher and can never be farmed, including after serialization', () => {
    const e = new GameEngine({ seed: 'BOOKS', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const floor = e.getFloor();
    const x = e.state.hero.x, y = e.state.hero.y;
    const cell = floor.tiles[y * floor.width + x + 1];
    cell.type = TileType.Bookshelf;
    const rng = { chance: () => true, pick: <T>(items: readonly T[]) => items[0] };
    expect(searchBookshelf(floor, cell, x, y, rng, () => 'book-scroll')).toBe('scroll');
    expect(floor.groundItems).toContainEqual(expect.objectContaining({ x, y, item: expect.objectContaining({ id: 'book-scroll', templateId: 'scroll_identify' }) }));
    const restored = JSON.parse(JSON.stringify(cell));
    expect(searchBookshelf(floor, restored, x, y, rng, () => 'duplicate')).toBe('searched');
    expect(floor.groundItems.some(i => i.item.id === 'duplicate')).toBe(false);
  });

  it('solo: bumps spend one turn once and the shelf remains an obstacle', () => {
    const e = new GameEngine({ seed: 'BOOKS', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    e.skipStartBoon();
    const f = e.getFloor(), h = e.state.hero, cell = f.tiles[h.y * f.width + h.x + 1];
    f.enemies = []; cell.type = TileType.Bookshelf;
    const x = h.x, turn = e.state.turn;
    expect(e.moveOrAct(1, 0)).toBe(true);
    expect(h.x).toBe(x);
    expect(e.state.turn).toBeGreaterThan(turn);
    expect(e.moveOrAct(1, 0)).toBe(false);
    expect(cell.bookshelfSearched).toBe(true);
  });

  it('co-op: a shelf is shared and cannot be searched twice', () => {
    const e = new CoopEngine('BOOK', { seed: 'BOOKS', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Books' }, [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' }]);
    const f = e.getFloor(), h = e.state.heroes.p1, cell = f.tiles[h.y * f.width + h.x + 1];
    f.enemies = []; cell.type = TileType.Bookshelf;
    expect(e.handlePlayerCommand('p1', { type: 'move', dx: 1, dy: 0 }, { confirm: true }).ok).toBe(true);
    expect(cell.bookshelfSearched).toBe(true);
    expect(e.handlePlayerCommand('p1', { type: 'move', dx: 1, dy: 0 }, { confirm: true }).ok).toBe(false);
  });

  it('picks the visible shelf rather than the ground behind it', () => {
    const e = new GameEngine({ seed: 'BOOKS', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const f = e.getFloor(), { x, y } = e.state.hero;
    const cell = f.tiles[y * f.width + x]; cell.type = TileType.Bookshelf; cell.explored = true;
    const target = new THREE.Vector3(x, 1, y), origin = target.clone().add(new THREE.Vector3(0, 21, 24));
    expect(pickTallTile(f, origin, target.clone().sub(origin).normalize())).toEqual({ x, y });
  });
});
