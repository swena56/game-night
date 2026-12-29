import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { FloorSplats, MAX_SPLATS } from '../src/render/floorSplats';

const half = () => 0.5;
const seenEverywhere = () => true;
const alphas = (s: FloorSplats): number[] => {
  const c = s.mesh.geometry.getAttribute('color');
  return Array.from({ length: MAX_SPLATS }, (_, i) => c.getW(i * 8));
};
const drawn = (s: FloorSplats) => (s.mesh.onAfterRender as () => void)();

describe('stains on the floor', () => {
  it('lie face up where the hit landed, in its colour', () => {
    const s = new FloorSplats();
    s.add(4, 7, 0x8b1a1a, half);
    const p = s.mesh.geometry.getAttribute('position');
    const c = s.mesh.geometry.getAttribute('color');
    expect([p.getX(0), p.getZ(0)]).toEqual([4, 7]);
    expect(Math.hypot(p.getX(1) - 4, p.getZ(1) - 7)).toBeCloseTo(0.23);
    const want = new THREE.Color(0x8b1a1a);
    expect([c.getX(0), c.getY(0), c.getZ(0)].map((v) => v.toFixed(4))).toEqual([want.r, want.g, want.b].map((v) => v.toFixed(4)));
    const corner = (i: number) => new THREE.Vector3().fromBufferAttribute(p, s.mesh.geometry.index!.getX(i));
    expect(new THREE.Triangle(corner(0), corner(1), corner(2)).getNormal(new THREE.Vector3()).y).toBeCloseTo(1);
  });

  it('fade over six seconds, and the mesh is left out once the last is gone', () => {
    const s = new FloorSplats();
    drawn(s);
    s.add(1, 1, 0xff0000, half);
    s.update(3, seenEverywhere);
    expect(alphas(s)[0]).toBeCloseTo(0.275);
    s.add(2, 2, 0xff0000, half);
    s.update(3.1, seenEverywhere);
    expect(s.count).toBe(1);
    expect(s.mesh.visible).toBe(true);
    s.update(3, seenEverywhere);
    expect(s.count).toBe(0);
    expect(s.mesh.visible).toBe(false);
  });

  it('go when their tile is out of sight', () => {
    const s = new FloorSplats();
    s.add(1, 1, 0xff0000, half);
    s.add(5, 1, 0xff0000, half);
    s.update(0, (x) => x === 5);
    expect(s.count).toBe(1);
    expect(alphas(s)[0]).toBe(0);
    expect(alphas(s)[1]).toBeCloseTo(0.55);
  });

  it('are never more than the limit: the oldest makes room', () => {
    const s = new FloorSplats();
    for (let i = 0; i < MAX_SPLATS; i++) {
      s.add(i, 0, 0xff0000, half);
      s.update(0.01, seenEverywhere);
    }
    s.add(99, 0, 0xff0000, half);
    expect(s.count).toBe(MAX_SPLATS);
    expect(s.mesh.geometry.getAttribute('position').getX(0)).toBe(99);
    s.clear();
    expect(s.count).toBe(0);
    expect(alphas(s).every((a) => a === 0)).toBe(true);
  });

  it('draw once while empty, so the first hit has its shader ready', () => {
    const s = new FloorSplats();
    s.update(0.1, seenEverywhere);
    expect(s.mesh.visible).toBe(true);
    drawn(s);
    s.update(0.1, seenEverywhere);
    expect(s.mesh.visible).toBe(false);
  });
});
