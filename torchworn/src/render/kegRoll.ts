/** A kicked keg: it tips onto its side, rolls as far as the rules say, and is set upright again, unless it breaks there. */
import * as THREE from 'three';
import type { SimEvent } from '../core/types';
import { createBarrelMesh } from './models';

/** Half a keg's height, and how thick it is at the belly (createBarrelMesh). */
const HALF = 0.26, RADIUS = 0.26;
const PER_TILE = 0.13;
/** Seconds to tip over, and to come upright. */
const TIP = 0.09, RISE = 0.14;

export interface KegRoll { fromX: number; fromY: number; toX: number; toY: number; smashed: boolean; age: number; duration: number; rolling: number;
  /** Where it goes off, and the kegs that catch from it. */ blasts: { x: number; y: number }[] }

export function startKegRoll(ev: Extract<SimEvent, { type: 'barrel_rolled' }>, speed: number): KegRoll {
  const pace = Math.max(1, Math.min(2.5, speed));
  const tiles = Math.max(Math.abs(ev.toX - ev.fromX), Math.abs(ev.toY - ev.fromY));
  const rolling = (TIP + tiles * PER_TILE) / pace;
  return { fromX: ev.fromX, fromY: ev.fromY, toX: ev.toX, toY: ev.toY, smashed: ev.smashed, blasts: ev.smashed ? [{ x: ev.toX, y: ev.toY }] : [], age: 0, rolling, duration: rolling + (ev.smashed ? 0 : RISE / pace) };
}

/** The keg's own model inside two joints: `lean` lays it across its path, `spin` turns it about its length. */
export function createRollingKeg(kind: 'explosive' | 'oil'): THREE.Group {
  const root = new THREE.Group(), lean = new THREE.Group(), spin = new THREE.Group();
  const keg = createBarrelMesh(kind);
  const shadow = keg.children[0]; // makeShadow comes first, and stays flat on the floor
  keg.remove(shadow);
  root.add(shadow);
  keg.position.y = -HALF;
  spin.add(keg);
  lean.add(spin);
  root.add(lean);
  root.userData.lean = lean;
  root.userData.spin = spin;
  return root;
}

export function poseKegRoll(root: THREE.Object3D, k: KegRoll): void {
  const dx = k.toX - k.fromX, dz = k.toY - k.fromY, length = Math.hypot(dx, dz) || 1;
  const p = Math.min(1, k.age / k.rolling);
  const along = k.smashed ? p : 1 - (1 - p) ** 1.7; // one that will break hits at full speed; the other slows to a stop
  const down = Math.min(1, k.age / TIP) * (k.age <= k.rolling ? 1 : 1 - Math.min(1, (k.age - k.rolling) / Math.max(0.001, k.duration - k.rolling)));
  root.position.set(k.fromX + dx * along, 0, k.fromY + dz * along);
  const lean = root.userData.lean as THREE.Object3D, spin = root.userData.spin as THREE.Object3D;
  // laid across its path: its length points to the side of where it is going
  const side = new THREE.Vector3(-dz / length, 0, dx / length);
  const up = new THREE.Vector3(0, 1, 0);
  lean.quaternion.slerpQuaternions(new THREE.Quaternion(), new THREE.Quaternion().setFromUnitVectors(up, side), down);
  const tilt = down * Math.PI / 2;
  lean.position.y = HALF * Math.cos(tilt) + RADIUS * Math.sin(tilt); // its lowest edge stays on the floor
  spin.rotation.y = -(length * along) / RADIUS;
}
