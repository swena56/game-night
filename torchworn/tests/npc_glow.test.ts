import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createMerchantFigure, createQuestNpcMesh, scaleNpcGlow } from '../src/render/npcModels';

describe('NPC glow animation', () => {
  it.each([
    ['lamplighter', () => createQuestNpcMesh('Drowned Lamplighter'), [1, 1.5, 1]],
    ['widow', () => createQuestNpcMesh("Turnkey's Widow"), [1, 1.7, 1]],
    ['merchant', createMerchantFigure, [1, 1, 1]],
  ] as const)('preserves the %s glow proportions through repeated flickers', (_name, create, expected) => {
    const root = create();
    const glow = root.userData.glow as THREE.Object3D;
    expect(glow.scale.toArray()).toEqual(expected);
    scaleNpcGlow(root, 1.1);
    scaleNpcGlow(root, 0.9);
    expected.forEach((value, i) => expect(glow.scale.getComponent(i)).toBeCloseTo(value * 0.9));
    scaleNpcGlow(root, 1);
    expect(glow.scale.toArray()).toEqual(expected);
  });
});
