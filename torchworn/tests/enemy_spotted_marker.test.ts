import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { DungeonRenderer } from '../src/render/scene';

describe('enemy-spotted marker (auto-walk interrupted)', () => {
  it('is a timed effect, so it cannot stay on the floor after the enemy moves or dies', () => {
    const fake = {
      fxGroup: new THREE.Group(),
      transientFx: [] as { mesh: THREE.Object3D; age: number; life: number; kind: string }[],
      floorGlow: (DungeonRenderer.prototype as unknown as { floorGlow: unknown }).floorGlow,
      addFloater: () => {},
      poke: () => {},
    };
    DungeonRenderer.prototype.highlightInterruptedTarget.call(fake as unknown as DungeonRenderer, 4, 6, '!');
    expect(fake.fxGroup.children).toHaveLength(1);
    expect(fake.transientFx).toHaveLength(1);
    expect(fake.transientFx[0].mesh).toBe(fake.fxGroup.children[0]);
    expect(fake.transientFx[0].life).toBeLessThanOrEqual(2);
  });
});
