import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createGrassTuft, swayInstancedGrass } from '../src/render/grassTuft';

describe('instanced grass tufts', () => {
  it('batches seven blades by material and keeps their animation and reduced-motion pose', () => {
    const geometry = new THREE.BoxGeometry(0.1, 0.5, 0.02);
    const materials = [0, 1, 2].map(() => new THREE.MeshBasicMaterial());
    const tuft = createGrassTuft(4, 7, { blade: geometry, moss: geometry, mushroomStem: geometry, mushroomCap: geometry, grasses: materials, mushroomStemMaterial: materials[0], mushroomCapMaterial: materials[1] });
    const batches = tuft.children.filter((child): child is THREE.InstancedMesh => (child as THREE.InstancedMesh).isInstancedMesh);
    expect(batches.length).toBeLessThanOrEqual(3);
    expect(batches.reduce((sum, batch) => sum + batch.count, 0)).toBe(7);
    const initial = new THREE.Matrix4();
    batches[0].getMatrixAt(0, initial);
    expect(initial.elements.every(Number.isFinite)).toBe(true);
    swayInstancedGrass(tuft, 1, false);
    const moving = new THREE.Matrix4();
    batches[0].getMatrixAt(0, moving);
    expect(moving.elements).not.toEqual(initial.elements);
    swayInstancedGrass(tuft, 1, true);
    const restored = new THREE.Matrix4();
    batches[0].getMatrixAt(0, restored);
    expect(restored.elements).toEqual(initial.elements);
    for (const batch of batches) batch.dispose();
    geometry.dispose();
    materials.forEach((material) => material.dispose());
  });
});
