/** A tap on a locked door asks `doorOpener` whether to walk up to it. What it says and what happens at the door must be the same, alone and in a party. */
import { describe, expect, it } from 'vitest';
import { doorOpener, LOCKED_DOOR } from '../src/core/actions/vaults';
import { createItemFromTemplate } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import { GameEngine } from '../src/core/engine';
import { knownRouteEstimate } from '../src/core/exploration';
import { TileType, type DungeonFloor, type Hero } from '../src/core/types';

const X = 6, Y = 6;
const item = (id: string, keyDepth?: number) => createItemFromTemplate(id, `t_${id}`, { identified: true, ...(keyDepth === undefined ? {} : { keyDepth }) });

/** The hero in a small room, a locked door to the right of them. */
function lay(f: DungeonFloor, h: Hero): () => TileType {
  f.tiles.forEach((t, i) => {
    const x = i % f.width, y = (i / f.width) | 0;
    Object.assign(t, { type: x >= X - 2 && x <= X && y >= Y - 1 && y <= Y + 1 ? TileType.Floor : TileType.Wall, explored: true, roomId: 0 });
  });
  Object.assign(f, { enemies: [], barrels: [], chests: [], groundItems: [], sconces: [], puzzles: [], treasuries: [], explorer: undefined, inscription: undefined });
  Object.assign(h, { x: X, y: Y });
  h.inventory.length = 0;
  const door = f.tiles[Y * f.width + X + 1];
  door.type = TileType.DoorLocked;
  return () => door.type;
}

const PACKS: [string, string[], 'key' | 'seal' | null][] = [
  ['nothing', [], null],
  ["this floor's key", ['key'], 'key'],
  ["another floor's key", ['other'], null],
  ['a Petition Seal', ['seal'], 'seal'],
  ['a key and a seal: the key goes first', ['seal', 'key'], 'key'],
];

describe('a locked door', () => {
  for (const [what, pack, want] of PACKS) {
    it(`alone, with ${what}`, () => {
      const e = new GameEngine({ seed: 'LOCK', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
      e.skipStartBoon();
      const f = e.getFloor(), h = e.state.hero, door = lay(f, h);
      for (const p of pack) h.inventory.push(p === 'seal' ? item('artifact_petition_seal') : item('iron_key', p === 'key' ? f.depth : f.depth + 1));
      expect(doorOpener(f.depth, h)).toBe(want);
      expect(e.moveOrAct(1, 0)).toBe(want !== null);
      expect(door()).toBe(want ? TileType.DoorOpen : TileType.DoorLocked);
      expect(h.inventory.some((i) => i.templateId === 'artifact_petition_seal')).toBe(pack.includes('seal') && want !== 'seal');
      if (!want) expect(e.state.log.at(-1)?.text).toBe(LOCKED_DOOR);
    });

    it(`in a party, with ${what}`, () => {
      const e = new CoopEngine('LOCK', { seed: 'LOCK', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'x' }, [{ playerId: 'a', name: 'Ana', heroClass: 'warrior', isBot: false }]);
      const f = e.getFloor(), h = e.state.heroes.a, door = lay(f, h), any = e as any;
      for (const p of pack) {
        if (p === 'seal') h.inventory.push(item('artifact_petition_seal'));
        else { const d = p === 'key' ? f.depth : f.depth + 1; e.state.sharedKeys[d] = (e.state.sharedKeys[d] ?? 0) + 1; }
      }
      expect(doorOpener(f.depth, h, e.state.sharedKeys)).toBe(want);
      expect(any.executeTurnCommand(h, { type: 'move', dx: 1, dy: 0 }) > 0).toBe(want !== null);
      expect(door()).toBe(want ? TileType.DoorOpen : TileType.DoorLocked);
      expect(h.inventory.some((i) => i.templateId === 'artifact_petition_seal')).toBe(pack.includes('seal') && want !== 'seal');
      if (!want) expect(any.lastRejectReason).toBe(LOCKED_DOOR);
    });
  }

  it('is no goal for the walk the big map plans itself, so a tap there is a tap on the door too', () => {
    const e = new GameEngine({ seed: 'LOCK', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const f = e.getFloor(), h = e.state.hero;
    lay(f, h);
    h.inventory.push(item('iron_key', f.depth));
    h.x = X - 2;
    expect(knownRouteEstimate(f, h, X, Y)?.path).toHaveLength(2); // the floor in front of it
    expect(knownRouteEstimate(f, h, X + 1, Y)).toBe(null);
  });
});
