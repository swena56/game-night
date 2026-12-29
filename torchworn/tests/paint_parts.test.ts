import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';

const paint = vi.hoisted(() => ({ off: false }));
vi.mock('../src/render/paintParts', async (original) => {
  const real = await original<typeof import('../src/render/paintParts')>();
  return { ...real, paintParts: (root: THREE.Object3D, wear?: never) => (paint.off ? root : real.paintParts(root, wear)) };
});

import { createEnemyFromTemplate, ENEMY_TEMPLATES } from '../src/core/content';
import type { Enemy, EnemyKind, HeroClass } from '../src/core/types';
import { createEnemyModel, createHeroModel } from '../src/render/models';
import { applyModelLod } from '../src/render/modelLod';
import * as real from '../src/render/paintParts';

const pen = new Proxy({}, { get: (_, k) => (k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 1 }) : () => undefined), set: () => true });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => pen }) });

const CLASSES: HeroClass[] = ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'];
const KINDS = Object.keys(ENEMY_TEMPLATES) as EnemyKind[];
const foe = (kind: EnemyKind, tint = 0): Enemy => {
  const e = createEnemyFromTemplate(kind, kind, 1, 1, 'normal');
  // another colour of the same kind, so the painted and the plain one don't share a cached shape
  return tint ? { ...e, color: `#${(new THREE.Color(e.color).getHex() ^ 1).toString(16).padStart(6, '0')}` } : e;
};
const meshesOf = (root: THREE.Object3D): THREE.Mesh[] => {
  const out: THREE.Mesh[] = [];
  root.traverseVisible((o) => (o as THREE.Mesh).isMesh && out.push(o as THREE.Mesh));
  return out;
};

/** How every corner is lit: where it stands and the numbers its light is worked out from. The order doesn't matter. */
function corners(root: THREE.Object3D): string[] {
  root.updateMatrixWorld(true);
  const out: string[] = [];
  const v = new THREE.Vector3(), rim = new THREE.Color();
  const f = (...n: number[]) => n.map((x) => (Math.round(x * 500) / 500 || 0).toFixed(3)).join(',');
  for (const mesh of meshesOf(root)) {
    const m = mesh.material as THREE.MeshStandardMaterial;
    if (!m.isMeshStandardMaterial || m.transparent) continue;
    const g = mesh.geometry, n = g.index ? g.index.count : g.attributes.position.count;
    const shade = m.userData.shade as { rim?: { color: number; strength: number }; ao?: boolean } | undefined;
    rim.setHex(shade?.rim?.color ?? 0).multiplyScalar(shade?.rim?.strength ?? 0);
    const at = (name: string, i: number) => [0, 1, 2].map((k) => (g.attributes[name] as THREE.BufferAttribute).getComponent(i, k));
    for (let k = 0; k < n; k++) {
      const i = g.index ? g.index.getX(k) : k;
      mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld);
      const look = g.attributes.twSurface
        ? [...at('color', i), ...at('twSurface', i), ...at('twRim', i), ...at('twGlow', i)]
        : [m.color.r, m.color.g, m.color.b, m.roughness, m.metalness, shade?.ao ? 1 : 0, rim.r, rim.g, rim.b, ...[m.emissive.r, m.emissive.g, m.emissive.b].map((x) => x * m.emissiveIntensity)];
      const bone = g.attributes.skinIndex ? (g.attributes.skinIndex as THREE.BufferAttribute).getX(i) : 0;
      out.push(`${f(v.x, v.y, v.z)}|${f(...look)}|${bone}|${m.side}${m.flatShading}${mesh.castShadow}${m.map ? 'pic' : ''}`);
    }
  }
  return out.sort();
}

const both = <T>(make: (plain: boolean) => T): [T, T] => {
  paint.off = true;
  const plain = make(true);
  paint.off = false;
  return [plain, make(false)];
};

describe('painted figures', () => {
  it('a hero looks the same corner for corner, in far fewer draws', () => {
    for (const c of CLASSES) {
      const [plain, painted] = both(() => createHeroModel(c));
      expect(corners(painted.root), c).toEqual(corners(plain.root));
      expect(meshesOf(painted.root).length, c).toBeLessThanOrEqual(19);
    }
  });

  it('so does every creature, and its joints still move the same corners', () => {
    const draws: Record<string, string> = {};
    let before = 0, after = 0;
    for (const kind of KINDS) {
      paint.off = false;
      const painted = createEnemyModel(foe(kind));
      paint.off = true;
      const plain = createEnemyModel(foe(kind, 1));
      paint.off = false;
      const a = meshesOf(plain.body).length, b = meshesOf(painted.body).length;
      draws[kind] = `${a}>${b}`;
      before += a; after += b;
      expect(b, kind).toBeLessThanOrEqual(a);
      expect(corners(painted.body).length, kind).toBe(corners(plain.body).length);
    }
    if (process.env.SHOW_DRAWS) console.log(before, after, JSON.stringify(draws));
    expect(after).toBeLessThan(before * 0.5);
  }, 60_000); // every creature twice: 14 s on GitHub's machines, 22 on a slow night. The limit only catches a hang

  it('joins only what may be joined', () => {
    const box = (over: THREE.MeshStandardMaterialParameters, set: (m: THREE.Mesh) => void = () => {}) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.02), new THREE.MeshStandardMaterial(over));
      set(m);
      return m;
    };
    const hinge = new THREE.Group();
    hinge.add(box({ color: 1 }), box({ color: 2, metalness: 0.9 }));
    const root = new THREE.Group().add(
      box({ color: 3 }), box({ color: 4 }), hinge,
      box({ color: 5 }, (m) => { m.name = 'heroCape'; }), box({ transparent: true, opacity: 0.5 }), box({ map: new THREE.Texture() }),
      box({ color: 6 }, (m) => { (m.material as THREE.Material).userData.unpainted = true; }), box({ color: 7 }, (m) => m.scale.setX(-1)),
      box({ color: 8 }, (m) => { (m.material as THREE.Material).onBeforeCompile = () => {}; }),
    );
    paint.off = false;
    real.paintParts(root);
    expect(hinge.children).toHaveLength(1);
    expect(root.children).toHaveLength(8); // the two plain ones became one; six kept their own, and the hinge
    expect(hinge.children[0].userData.lodKeep).toBeUndefined();
    const glow = real.paintParts(new THREE.Group().add(box({ color: 1 }), box({ emissive: 0xff0000 })));
    expect(applyModelLod(glow, 1, 3)).toBe(0); // a spark far away is still drawn
    expect(applyModelLod(hinge, 1, 3)).toBe(1);
  });
});
