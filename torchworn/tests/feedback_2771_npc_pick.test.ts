import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { GameEngine } from '../src/core/engine';
import { pickTallTile } from '../src/render/scene';
import type { DungeonFloor, NpcQuest } from '../src/core/types';

/** A camera-like ray from above and in front that passes through (x, h, y). */
const rayThrough = (x: number, y: number, h: number) => {
  const target = new THREE.Vector3(x, h, y), origin = target.clone().add(new THREE.Vector3(0, 21, 24));
  return [origin, target.clone().sub(origin).normalize()] as const;
};

describe('#2771 tapping a character hits that character', () => {
  it('a tap on the wounded explorer or a shackled prisoner picks their tile, not the floor behind', () => {
    const e = new GameEngine({ seed: 'NPCPICK', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const f = e.getFloor();
    f.enemies = [];
    const { x, y } = e.state.hero;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const t = f.tiles[(y + dy) * f.width + x + dx]; if (t) t.explored = true; }
    f.questNpc = undefined;
    f.explorer = { x, y, state: 'waiting' } as unknown as NonNullable<DungeonFloor['explorer']>;
    expect(pickTallTile(f, ...rayThrough(x, y, 0.7))).toEqual({ x, y });
    f.explorer = undefined;
    const quest = { id: 'q', npcName: 'Test', x: x + 3, y, targetKind: 'rat', accepted: true, completed: false, rewardClaimed: false, prisonerX: x, prisonerY: y, prisonerFreed: false } as unknown as NpcQuest;
    f.questNpc = quest;
    expect(pickTallTile(f, ...rayThrough(x, y, 1.1))).toEqual({ x, y });
    quest.prisonerFreed = true;
    expect(pickTallTile(f, ...rayThrough(x, y, 1.1))).not.toEqual({ x, y });
  });

  it('#2800: a tap on an altar\'s gem picks the altar until it is used, and a waiting stranger the same way', () => {
    const e = new GameEngine({ seed: 'NPCPICK', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const f = e.getFloor();
    const { x, y } = e.state.hero;
    Object.assign(f, { enemies: [], questNpc: undefined, explorer: undefined, chests: [], barrels: [], meeting: undefined });
    f.tiles[y * f.width + x].explored = true;
    f.shrines = [{ id: 's', x, y, kind: 'fate', used: false }] as unknown as DungeonFloor['shrines'];
    expect(pickTallTile(f, ...rayThrough(x, y, 0.84))).toEqual({ x, y });
    f.shrines![0].used = true;
    expect(pickTallTile(f, ...rayThrough(x, y, 0.84))).not.toEqual({ x, y });
    f.meeting = { id: 'm', x, y, done: false } as unknown as DungeonFloor['meeting'];
    expect(pickTallTile(f, ...rayThrough(x, y, 1.1))).toEqual({ x, y });
  });
});
