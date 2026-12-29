import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createVaultGateMesh, isVaultGateway, liftVaultGate } from '../src/render/models';

describe('the gate of a vault stays a gate when it opens (#2804)', () => {
  it('knows a gateway by the vault it belongs to, not by its tile', () => {
    const floor = { puzzles: [{ gateX: 4, gateY: 5 }], treasuries: [{ gateX: 9, gateY: 2 }] } as never;
    expect(isVaultGateway(floor, 4, 5)).toBe(true);
    expect(isVaultGateway(floor, 9, 2)).toBe(true);
    expect(isVaultGateway(floor, 5, 4)).toBe(false);
    expect(isVaultGateway({}, 4, 5)).toBe(false);
  });

  it('fills the doorway when down, and hangs under the lintel when up', () => {
    const gate = createVaultGateMesh();
    const box = () => { gate.updateMatrixWorld(true); return new THREE.Box3().setFromObject(gate, true); };
    liftVaultGate(gate, 0);
    expect(box().min.y).toBeLessThan(0.05);
    const top = box().max.y;
    liftVaultGate(gate, 1);
    expect(box().min.y).toBeGreaterThan(0.9); // nobody walks through bars
    expect(box().max.y).toBeCloseTo(top, 2); // and nothing sticks out above the wall
  });
});
