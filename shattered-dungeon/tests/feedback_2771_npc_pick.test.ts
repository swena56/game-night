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
});
