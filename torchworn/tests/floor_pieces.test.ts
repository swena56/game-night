import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import * as F from '../src/render/floorPieces';
import type { TrapKind } from '../src/core/types';

const tris = (g: THREE.BufferGeometry) => g.attributes.position.count / 3;
const bounds = (g: THREE.BufferGeometry) => (g.computeBoundingBox(), g.boundingBox!);

describe('floor pieces', () => {
  it('each piece is one shared, coloured, finite geometry that stays inside its tile', () => {
    const all = { grate: F.grateGeometry(), pipe: F.pipeGeometry(), moss: F.mossGeometry(), caps: F.mushroomGeometry(true), mushrooms: F.mushroomGeometry(false), bones: F.bonesGeometry(), spikes: F.spikeRingGeometry(), edge0: F.chasmEdgeGeometry(0), edge1: F.chasmEdgeGeometry(1), edge2: F.chasmEdgeGeometry(2), cask: F.caskGeometry(), crate: F.crateGeometry() };
    for (const [name, g] of Object.entries(all)) {
      expect(g.userData.shared, name).toBe(true);
      expect(g.attributes.color, name).toBeDefined();
      for (const v of g.attributes.position.array) expect(Number.isFinite(v)).toBe(true);
      const b = bounds(g);
      expect(Math.max(b.max.x, -b.min.x, b.max.z, -b.min.z), name).toBeLessThan(0.56);
      expect(tris(g), name).toBeLessThan(600);
    }
    expect(F.grateGeometry()).toBe(F.grateGeometry());
  });

  it('drains and chasm lips lie low enough to walk over', () => {
    expect(bounds(F.grateGeometry()).max.y).toBeLessThan(0.05);
    for (let v = 0; v < F.CHASM_EDGE_VARIANTS; v++) {
      const b = bounds(F.chasmEdgeGeometry(v));
      expect(b.max.y).toBeLessThan(0.005);
      expect(b.min.y).toBeLessThan(-0.9);
    }
  });

  it('traps take two draws, and every kind has its own shape and colour', () => {
    const kinds: TrapKind[] = ['poison_dart', 'fire', 'alarm', 'chilling', 'toxic_vent', 'gripping'];
    const shapes = new Set<string>(), colours = new Set<number>();
    for (const k of kinds) {
      const t = F.createTrapMesh(k);
      const [body, glow] = t.children as THREE.Mesh[];
      expect(t.children.length).toBe(2);
      expect(tris(body.geometry) + tris(glow.geometry), k).toBeLessThan(900);
      const b = new THREE.Box3().setFromObject(t, true);
      expect(Math.max(b.max.x, b.max.z, -b.min.x, -b.min.z), k).toBeLessThan(0.36);
      shapes.add(glow.geometry.uuid);
      colours.add((glow.material as THREE.MeshStandardMaterial).color.getHex());
    }
    expect(shapes.size).toBe(6);
    expect(colours.size).toBe(6);
    expect((F.createTrapMesh('dart').children[0] as THREE.Mesh).geometry).toBe((F.createTrapMesh('poison_dart').children[0] as THREE.Mesh).geometry);
  });

  it('chasm sides stand only where known ground meets the drop, facing into it', () => {
    const pits = new Set(['1,1', '2,1']);
    const edges = F.chasmEdges([{ x: 1, y: 1 }, { x: 2, y: 1 }], (x, y) => (x === 3 ? null : pits.has(`${x},${y}`)));
    expect(edges.map((e) => `${e.x},${e.y}:${e.dx},${e.dy}`).sort()).toEqual(['1,1:-1,0', '1,1:0,-1', '1,1:0,1', '2,1:0,-1', '2,1:0,1']);
    // the wall of every side lies on that side of the tile
    for (const e of edges) {
      const root = F.createChasmEdges([e]);
      const c = new THREE.Box3().setFromObject(root, true).getCenter(new THREE.Vector3());
      expect((c.x - e.x) * e.dx + (c.z - e.y) * e.dy).toBeGreaterThan(0.35);
    }
  });
});
