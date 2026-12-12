import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { CoopEngine } from '../src/core/coopEngine';
import { setFloorMapNote } from '../src/core/exploration';

describe('map reminders (#2629)', () => {
  it('adds, edits and removes a note on an explored tile and survives a save round trip', () => {
    const e = new GameEngine({ seed: 'NOTE', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const f = e.getFloor(), { x, y } = e.state.hero;
    f.tiles[y * f.width + x].explored = true;
    expect(setFloorMapNote(f, x, y, '  Need   key  ')).toBe(true);
    expect(setFloorMapNote(f, x, y, 'Come back with gold')).toBe(true);
    expect(f.mapNotes).toEqual([{ x, y, label: 'Come back with gold' }]);
    const saved = e.exportState();
    expect(saved.floors[saved.currentDepth].mapNotes).toEqual([{ x, y, label: 'Come back with gold' }]);
    expect(setFloorMapNote(f, x, y, '')).toBe(true);
    expect(f.mapNotes).toEqual([]);
    f.tiles[y * f.width + x].explored = false;
    expect(setFloorMapNote(f, x, y, 'Hidden')).toBe(false);
    expect(setFloorMapNote(f, -1, y, 'Invalid')).toBe(false);
  });

  it('shares a note through a free co-op command and persists it in the authoritative state', () => {
    const e = new CoopEngine('NOTE', { seed: 'NOTE', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Notes' }, [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' }]);
    const h = e.state.heroes.p1, floor = e.getFloor();
    floor.tiles[h.y * floor.width + h.x].explored = true;
    const turn = e.state.turnId;
    expect(e.handlePlayerCommand('p1', { type: 'map_note', x: h.x, y: h.y, label: 'Need key' }, { confirm: true }).ok).toBe(true);
    expect(e.state.turnId).toBe(turn);
    expect(e.exportState().floors[e.state.currentDepth].mapNotes).toEqual([{ x: h.x, y: h.y, label: 'Need key' }]);
    expect(e.handlePlayerCommand('p1', { type: 'map_note', x: h.x, y: h.y, label: '' }, { confirm: true }).ok).toBe(true);
    expect(floor.mapNotes).toEqual([]);
  });
});
