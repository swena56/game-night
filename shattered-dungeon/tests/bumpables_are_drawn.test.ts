/** Everything a step can set off has something drawn for it. Stations, campfires and weak walls once had nothing. */
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { createCampFlame, createCampfireMesh, createStationMesh, createWeakWallMesh } from '../src/render/stationModels';

const scene = readFileSync(new URL('../src/render/scene.ts', import.meta.url), 'utf8');

describe('things a hero can bump into are drawn', () => {
  // (the loose bars of floor.shortcut are drawn by their tile type)
  // a new kind of thing on the floor belongs in this list and in rebuildProps
  it.each(['stations', 'campfires', 'weakWalls', 'shrines', 'barrels', 'chests', 'wayside', 'strange', 'inscription', 'veiled', 'explorer', 'questNpc', 'sconces'])('floor.%s', (list) => {
    expect(scene).toMatch(new RegExp(`(floor|f)\\.${list}\\b`));
  });

  it('station, campfire and weak wall models stand on their tile, within budget', () => {
    const models: [string, THREE.Group][] = [
      ...(['anvil', 'brazier', 'distillation'] as const).flatMap((k) => [false, true].map((u): [string, THREE.Group] => [`${k} ${u}`, createStationMesh(k, u)])),
      ['campfire', createCampfireMesh()], ['flame', createCampFlame(0)], ['wall', createWeakWallMesh([{ dx: 1, dz: 0 }, { dx: -1, dz: 0 }])],
    ];
    for (const [name, m] of models) {
      const box = new THREE.Box3().setFromObject(m);
      expect(box.min.y, name).toBeGreaterThan(-0.06);
      expect(box.max.y, name).toBeLessThan(1.1);
      expect(Math.max(-box.min.x, box.max.x, -box.min.z, box.max.z), name).toBeLessThan(0.75);
      let calls = 0;
      m.traverse((o) => { if ((o as THREE.Mesh).isMesh) calls++; });
      expect(calls, `${name} draw calls`).toBeLessThanOrEqual(10);
    }
  });
});
