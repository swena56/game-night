import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CompactInstancedMesh } from './compactInstances';
import { newPaint, paintedGeometry } from './paintParts';

export interface WallTorch {
  x: number;
  y: number;
  /** Seen at least once: the sconce shows. */
  stick: { visible: boolean };
  /** Where the flame stands and how it licks. Kept out of the scene: the pictures below follow it. */
  flame: THREE.Object3D;
  phase: number;
  lit: Set<number>;
}

const HIDDEN = new THREE.Matrix4().makeScale(0, 0, 0).setPosition(0, -10, 0);

/**
 * Every wall torch of a floor in four draws. A torch was five meshes of its own: shaft, ring, and a flame of three
 * parts. The view goes on moving each flame as an object (flicker, sway, hiding), and draw() copies where its parts are.
 */
export class WallTorches {
  readonly torches: WallTorch[] = [];
  private readonly sticks: CompactInstancedMesh;
  private readonly flames: CompactInstancedMesh[];

  constructor(at: readonly { x: number; y: number }[], torchHex: number) {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.024, 0.34, 6), new THREE.MeshStandardMaterial({ color: 0x5c3e28, roughness: 0.82 }));
    shaft.rotation.z = 0.22;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 5, 8), new THREE.MeshStandardMaterial({ color: 0x3b424d, metalness: 0.72, roughness: 0.42 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(-0.025, 0.09, 0);
    for (const part of [shaft, ring]) part.updateMatrix();
    this.sticks = new CompactInstancedMesh(mergeGeometries([paintedGeometry(shaft), paintedGeometry(ring)])!, newPaint(), at.length);

    // Shared tapered profiles catch a less geometric silhouette than stacked octahedra, and stay low-poly.
    const outerGeo = new THREE.LatheGeometry([
      new THREE.Vector2(0, -0.09), new THREE.Vector2(0.057, -0.07),
      new THREE.Vector2(0.09, -0.015), new THREE.Vector2(0.08, 0.045),
      new THREE.Vector2(0.052, 0.11), new THREE.Vector2(0, 0.19),
    ], 7);
    const coreGeo = new THREE.LatheGeometry([
      new THREE.Vector2(0, -0.06), new THREE.Vector2(0.038, -0.035),
      new THREE.Vector2(0.047, 0.005), new THREE.Vector2(0.027, 0.065),
      new THREE.Vector2(0, 0.12),
    ], 6);
    const glow = { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false } as const;
    this.flames = [
      new CompactInstancedMesh(outerGeo, new THREE.MeshBasicMaterial({ color: torchHex, opacity: 0.82, ...glow }), at.length),
      new CompactInstancedMesh(coreGeo, new THREE.MeshBasicMaterial({ color: 0xfff3cc }), at.length),
      new CompactInstancedMesh(new THREE.ConeGeometry(0.035, 0.13, 5), new THREE.MeshBasicMaterial({ color: new THREE.Color(torchHex).lerp(new THREE.Color(0xffe2a0), 0.35), opacity: 0.6, ...glow }), at.length),
    ];
    this.flames[1].renderOrder = 1;
    for (const mesh of this.meshes) mesh.userData.wallTorch = true;

    at.forEach((pos, i) => {
      const flame = new THREE.Group();
      flame.position.set(pos.x - 0.04, 0.93, pos.y);
      const outer = new THREE.Object3D(), core = new THREE.Object3D(), tip = new THREE.Object3D();
      outer.scale.set(0.9, 1.35, 0.9);
      core.position.y = -0.015;
      core.scale.set(0.85, 1.2, 0.85);
      tip.position.y = 0.16;
      flame.add(outer, core, tip);
      // hidden until explored
      flame.visible = false;
      this.torches.push({ x: pos.x, y: pos.y, stick: { visible: false }, flame, phase: i * 1.7, lit: new Set() });
      for (const mesh of this.meshes) mesh.setMatrixAt(i, HIDDEN);
    });
  }

  get meshes(): CompactInstancedMesh[] {
    return [this.sticks, ...this.flames];
  }

  /** Bring the drawn parts to where the torches have them now. */
  draw(): void {
    const at = new THREE.Matrix4();
    let moved = false;
    this.torches.forEach((t, i) => {
      if (this.sticks.place(i, t.stick.visible ? 1 : -1)) this.sticks.setMatrixAt(i, t.stick.visible ? at.makeTranslation(t.x, 0.72, t.y) : HIDDEN);
      // a flame that is out of sight stays where it was put away
      if (!t.flame.visible && t.flame.userData.away) return;
      t.flame.userData.away = !t.flame.visible;
      if (t.flame.visible) t.flame.updateMatrixWorld();
      this.flames.forEach((mesh, k) => mesh.setMatrixAt(i, t.flame.visible ? t.flame.children[k].matrixWorld : HIDDEN));
      moved = true;
    });
    this.sticks.placedAll();
    if (moved) for (const mesh of this.flames) mesh.instanceMatrix.needsUpdate = true;
  }
}
