import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { applyModelLod, LOD_LAYER, LOD_PIXELS, pixelsPerUnitAt } from '../src/render/modelLod';
import { resolveGraphicsSettings, sanitizeGraphicsOverrides } from '../src/render/graphicsQuality';

function model() {
  const root = new THREE.Group();
  const std = (o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial(o);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.8, 0.3), std());
  const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.02), std());
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.02), std({ emissive: 0xff2200, emissiveIntensity: 1 }));
  const ring = new THREE.Mesh(new THREE.SphereGeometry(0.02), std({ transparent: true }));
  const tagged = new THREE.Mesh(new THREE.SphereGeometry(0.02), std());
  tagged.userData.lodKeep = true;
  const hiddenRivet = new THREE.Mesh(new THREE.SphereGeometry(0.02), std());
  hiddenRivet.visible = false;
  root.add(body, rivet, eye, ring, tagged, hiddenRivet);
  root.updateMatrixWorld(true);
  return { root, body, rivet, eye, ring, tagged, hiddenRivet };
}

describe('projected-size model LOD', () => {
  it('culls only small, opaque, non-glowing parts below the pixel threshold, via layers', () => {
    const m = model();
    // 0.04 diameter × 50 px/unit = 2 px: below Low (3), above High (1)
    expect(applyModelLod(m.root, 50, LOD_PIXELS.high)).toBe(0);
    expect(applyModelLod(m.root, 50, LOD_PIXELS.low)).toBe(2);
    expect(m.rivet.layers.isEnabled(0)).toBe(false);
    expect(m.rivet.layers.isEnabled(LOD_LAYER)).toBe(true);
    for (const kept of [m.body, m.eye, m.ring, m.tagged]) expect(kept.layers.isEnabled(0)).toBe(true);
    // visibility set by game code is never changed
    expect(m.rivet.visible).toBe(true);
    expect(m.hiddenRivet.visible).toBe(false);
  });

  it('restores parts when they grow on screen or LOD is turned off', () => {
    const m = model();
    applyModelLod(m.root, 50, LOD_PIXELS.low);
    expect(applyModelLod(m.root, 400, LOD_PIXELS.low)).toBe(0);
    expect(m.rivet.layers.isEnabled(0)).toBe(true);
    applyModelLod(m.root, 50, LOD_PIXELS.low);
    expect(applyModelLod(m.root, 50, 0)).toBe(0);
    expect(m.rivet.layers.isEnabled(0)).toBe(true);
  });

  it('measures pixels per unit for orthographic zoom and perspective distance', () => {
    const ortho = new THREE.OrthographicCamera(-8, 8, 5, -5, 0.1, 100);
    ortho.zoom = 2;
    expect(pixelsPerUnitAt(ortho, new THREE.Vector3(), 800)).toBeCloseTo(160);
    const persp = new THREE.PerspectiveCamera(90, 1, 0.1, 100);
    persp.position.set(0, 0, 10);
    expect(pixelsPerUnitAt(persp, new THREE.Vector3(), 800)).toBeCloseTo(40);
  });

  it('Ultra keeps full detail by default; the override wins', () => {
    const d = { pixelRatio: 1, mobile: false, software: false, maxSamples: 4 };
    expect(resolveGraphicsSettings('ultra', {}, d).modelDetail).toBe('full');
    expect(resolveGraphicsSettings('low', {}, d).modelDetail).toBe('adaptive');
    expect(resolveGraphicsSettings('medium', { modelDetail: 'full' }, d).modelDetail).toBe('full');
    expect(sanitizeGraphicsOverrides({ modelDetail: 'max' })).toEqual({});
  });
});
