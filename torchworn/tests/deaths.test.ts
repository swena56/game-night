import * as THREE from 'three';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createEnemyFromTemplate, ENEMY_TEMPLATES } from '../src/core/content';
import type { EnemyKind } from '../src/core/types';
import { deathStyle } from '../src/render/combatAnim';
import { beginDeath, poseDeath, type Fallen } from '../src/render/deaths';
import { createEnemyModel } from '../src/render/models';

const KINDS = Object.keys(ENEMY_TEMPLATES) as EnemyKind[];
const BLOWS = { front: { x: 0, z: -1 }, side: { x: 1, z: 0 }, behind: { x: 0, z: 1 } };

function kill(kind: EnemyKind, toward: { x: number; z: number }) {
  const vis = createEnemyModel(createEnemyFromTemplate(kind, kind, 1, 1, 'normal'));
  const tall = extent(vis.body, vis.root).high;
  const fall = beginDeath({ ...vis, kind }, toward, false, 0);
  return { vis, fall, tall };
}

/** Play the death up to `p`, a picture at a time as the game does: loose joints ease from one to the next. */
function play(fall: Fallen, p: number): void {
  for (let t = 1 / 30; t < p * fall.duration; t += 1 / 30) poseDeath(fall, t / fall.duration, 1 / 30);
  poseDeath(fall, p, 1 / 30);
}

const v = new THREE.Vector3();
/** Highest and lowest point of what is drawn of a body, bones and all. */
function extent(body: THREE.Object3D, root: THREE.Object3D): { high: number; low: number } {
  root.updateMatrixWorld(true);
  let high = -Infinity, low = Infinity;
  body.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    (mesh as THREE.SkinnedMesh).skeleton?.update();
    const n = mesh.geometry.attributes.position.count;
    for (let i = 0; i < n; i += 5) {
      const y = mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld).y;
      high = Math.max(high, y);
      low = Math.min(low, y);
    }
  });
  return { high, low };
}

beforeAll(() => {
  const ctx = new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 1 }) : k === 'createImageData' || k === 'getImageData' ? (w: number, h: number) => ({ data: new Uint8ClampedArray(Math.max(4, w * h * 4)) }) : () => ({ addColorStop() {} })), set: () => true });
  vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) });
});
afterAll(() => vi.unstubAllGlobals());

describe('a foe goes down', () => {
  it('without standing on its tail, whatever its build and wherever the blow came from', () => {
    for (const kind of KINDS) {
      const style = deathStyle(kind);
      if (style === 'dissolve' || kind === 'ironclad_colossus' || kind === 'mimic') continue; // smoke, a boiler on tracks, a box
      for (const [from, toward] of Object.entries(BLOWS)) {
        const { vis, fall, tall } = kill(kind, toward);
        play(fall, 0.7);
        const lying = extent(vis.body, vis.root);
        // long, low bodies are no taller on their side than on their feet; the rest lie much lower than they stood
        expect(lying.high, `${kind} from the ${from}`).toBeLessThan(tall * (style === 'keel' ? 1.25 : 0.95));
        expect(lying.high, `${kind} from the ${from} is still above the floor`).toBeGreaterThan(0.02);
      }
    }
  });

  it('and is all the way into the floor, or gone as smoke, before it is taken away', () => {
    for (const kind of KINDS) {
      const { vis, fall } = kill(kind, BLOWS.front);
      play(fall, 1);
      if (deathStyle(kind) === 'dissolve') expect(vis.body.scale.x, kind).toBeLessThan(vis.baseScale * 0.15);
      else expect(extent(vis.body, vis.root).high, kind).toBeLessThan(0.05);
    }
  });

  it('starting from where it stood, over a shadow that stays flat, with its rings and bars gone', () => {
    for (const kind of KINDS) {
      const vis = createEnemyModel(createEnemyFromTemplate(kind, kind, 1, 1, 'normal'));
      vis.root.position.set(4, 0.1, 7);
      vis.body.rotation.y = 0.6;
      vis.root.updateMatrixWorld(true);
      const before = vis.body.matrixWorld.clone();
      const fall = beginDeath({ ...vis, kind }, { x: 0.6, z: 0.8 }, false, 0);
      poseDeath(fall, 0, 0);
      vis.root.updateMatrixWorld(true);
      vis.body.matrixWorld.elements.forEach((x, i) => expect(x, kind).toBeCloseTo(before.elements[i], 4));
      play(fall, 0.7);
      vis.root.updateMatrixWorld(true);
      const shadow = vis.root.getObjectByName('shadow')!;
      expect(shadow.visible).toBe(true);
      expect(new THREE.Vector3(0, 0, 1).transformDirection(shadow.matrixWorld).y, `${kind}'s shadow`).toBeCloseTo(1, 5);
      for (const child of vis.root.children) if (child !== shadow && child !== fall.frame) expect(child.visible, kind).toBe(false);
    }
  });

  it('a skeleton comes apart: skull, arms and legs end on the floor away from its ribs', () => {
    const { vis, fall } = kill('skeleton', BLOWS.front);
    const at = (name: 'head' | 'armL' | 'armR' | 'legL' | 'legR') => vis.joints![name]!.getWorldPosition(new THREE.Vector3());
    vis.root.updateMatrixWorld(true);
    const stood = at('head').y;
    play(fall, 0.7);
    vis.root.updateMatrixWorld(true);
    for (const name of ['head', 'armL', 'armR', 'legL', 'legR'] as const) {
      expect(at(name).y, name).toBeLessThan(0.2);
      expect(at(name).y, name).toBeGreaterThan(0);
    }
    expect(stood).toBeGreaterThan(0.5);
    expect(at('armL').distanceTo(at('armR'))).toBeGreaterThan(0.4);
  });
});
