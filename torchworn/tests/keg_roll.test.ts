import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { kickBarrel, type BarrelCtx } from '../src/core/actions/barrels';
import { EventBus } from '../src/core/events';
import { TileType, type BarrelData, type SimEvent } from '../src/core/types';
import { createRollingKeg, poseKegRoll, startKegRoll } from '../src/render/kegRoll';

/** A 7×3 hall with a keg at (2,1), and `wall` closed. */
function kick(wall: number) {
  const width = 7, height = 3;
  const tiles = Array.from({ length: width * height }, (_, i) => ({ type: i % width === wall ? TileType.Wall : TileType.Floor, visible: true, explored: true }));
  const keg: BarrelData = { id: 'k', x: 2, y: 1, kind: 'oil', intact: true };
  const events = new EventBus(), seen: SimEvent[] = [];
  events.subscribe((e) => seen.push(e));
  const floor = { width, height, tiles, barrels: [keg], enemies: [], depth: 1, groundItems: [], rooms: [] };
  kickBarrel({ floor, events, log: () => {}, enemyAt: () => undefined, heroAt: () => undefined, heroesNear: () => [], damageEnemy: () => {} } as unknown as BarrelCtx, keg, 1, 0);
  return { keg, seen, roll: seen.find((e) => e.type === 'barrel_rolled') };
}

describe('a kicked keg rolls to where it stops', () => {
  it('says where it started and where it ended', () => {
    const { keg, roll } = kick(99);
    expect(roll).toMatchObject({ fromX: 2, fromY: 1, toX: keg.x, toY: keg.y, smashed: false });
    expect(keg.x).toBeGreaterThan(2);
  });

  it('tells of the roll before the smash, and of no roll when it breaks where it stands', () => {
    const { seen } = kick(5);
    expect(seen.map((e) => e.type).indexOf('barrel_rolled')).toBe(0);
    expect(seen.some((e) => e.type === 'explosion')).toBe(true);
    expect(kick(3).roll).toBeUndefined();
  });

  it('is on its side halfway, never under the floor, and upright on its tile at the end', () => {
    const ev = { type: 'barrel_rolled', kind: 'explosive', fromX: 2, fromY: 1, toX: 5, toY: 1, smashed: false } as const;
    const k = startKegRoll(ev, 1);
    const mesh = createRollingKeg('explosive');
    const keg = mesh.userData.spin as THREE.Object3D;
    let last = 2;
    for (let i = 0; i <= 20; i++) {
      k.age = (k.duration * i) / 20;
      poseKegRoll(mesh, k);
      mesh.updateMatrixWorld(true);
      expect(mesh.position.x).toBeGreaterThanOrEqual(last - 1e-6);
      last = mesh.position.x;
      expect(new THREE.Box3().setFromObject(mesh, true).min.y).toBeGreaterThan(-0.06);
      const up = new THREE.Vector3(0, 1, 0).transformDirection(keg.matrixWorld);
      if (i === 10) expect(Math.abs(up.y)).toBeLessThan(0.05);
      if (i === 20) expect(up.y).toBeCloseTo(1);
    }
    expect(mesh.position.x).toBeCloseTo(5);
  });
});
