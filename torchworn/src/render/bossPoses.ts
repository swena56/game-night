/**
 * How a guardian's body tells you what is coming. Each attack in core/bossScripts.ts names a pose; this turns the pose
 * and how far along the wind-up is into a few numbers the scene adds to the model, and does the same for the moment it
 * lands (or breaks). Pure functions of time, so the readable part never depends on a frame rate.
 */
import * as THREE from 'three';
import type { BossPose } from '../core/encounter';
import type { EnemyKind } from '../core/types';

export interface PoseOut {
  pitch: number;
  roll: number;
  /** Turn added on top of facing. */
  yaw: number;
  /** Up, and towards what it faces, in tiles. */
  lift: number;
  forward: number;
  /** Width and height, around 1. */
  wide: number;
  tall: number;
}

const rest = (): PoseOut => ({ pitch: 0, roll: 0, yaw: 0, lift: 0, forward: 0, wide: 1, tall: 1 });
const ease = (k: number) => 1 - (1 - k) * (1 - k);

/** `k` 0..1 through the wind-up, `t` seconds. `still`: reduced motion keeps the pose and drops the tremble. */
export function bossWindupPose(pose: BossPose, k: number, t: number, still = false): PoseOut {
  const o = rest();
  const e = ease(Math.max(0.35, Math.min(1, k))); // readable from the first turn
  const shake = still ? 0 : Math.sin(t * (10 + 14 * k)) * 0.012 * (0.4 + k);
  switch (pose) {
    case 'slam': // leans right back, rising: everything it has goes into the floor
      return { ...o, pitch: -0.34 * e, lift: 0.16 * e + shake, tall: 1 + 0.1 * e, wide: 1 - 0.04 * e };
    case 'swell': // draws in low, then fills
      return { ...o, wide: 1 + 0.2 * e + shake, tall: 1 - 0.14 * e + 0.16 * Math.max(0, k - 0.5), pitch: 0.06 * e };
    case 'throw': // wound to one side, arm behind
      return { ...o, yaw: 0.75 * e, roll: -0.14 * e + shake, pitch: -0.1 * e };
    case 'aim': // stock still, down the line
      return { ...o, pitch: 0.16 * e, forward: 0.08 * e, wide: 1 - 0.05 * e };
    case 'charge': // coiled forward, scraping
      return { ...o, pitch: 0.4 * e, forward: -0.18 * e + shake * 2, tall: 1 - 0.12 * e, wide: 1 + 0.05 * e };
    case 'cast': // rises off the floor and opens
      return { ...o, lift: 0.24 * e + (still ? 0 : Math.sin(t * 3) * 0.02), pitch: -0.16 * e, tall: 1 + 0.06 * e };
    case 'gaze': // towers over you and does not blink
      return { ...o, lift: 0.1 * e, pitch: 0.24 * e, tall: 1 + 0.16 * e, wide: 1 - 0.05 * e };
    case 'snuff': // hunched round a flame
      return { ...o, pitch: 0.3 * e, roll: 0.12 * e, tall: 1 - 0.1 * e };
    case 'command': // straight up, arm out
      return { ...o, tall: 1 + 0.12 * e, roll: 0.1 * e, lift: 0.05 * e };
    case 'vent': // plates rattle open
      return { ...o, wide: 1 + 0.1 * e + shake * 2, tall: 1 - 0.04 * e, pitch: 0.08 * e };
  }
}

export const RISE_SECONDS = 1.1;

/** Seeing you for the first time, `u` 0..1 over RISE_SECONDS: up out of a crouch, past its full height, and settled. */
export function bossRisePose(u: number): PoseOut {
  const k = Math.max(0, Math.min(1, u));
  const up = k < 0.55 ? ease(k / 0.55) : 1;
  const over = k < 0.55 ? 0 : Math.sin(((k - 0.55) / 0.45) * Math.PI);
  return { ...rest(), pitch: 0.42 * (1 - up) - 0.1 * over, lift: -0.1 * (1 - up), tall: 0.72 + 0.28 * up + 0.12 * over, wide: 1.12 - 0.12 * up + 0.05 * over };
}

export const RELEASE_SECONDS = 0.5;

/** The blow itself, `u` 0..1 over RELEASE_SECONDS. A broken attack is knocked back out of its pose instead. */
export function bossReleasePose(pose: BossPose, result: 'hit' | 'missed' | 'broken', u: number): PoseOut {
  const o = rest();
  const snap = u < 0.25 ? u / 0.25 : 1 - (u - 0.25) / 0.75;
  if (result === 'broken') return { ...o, pitch: -0.45 * snap, forward: -0.25 * snap, roll: 0.2 * snap, tall: 1 - 0.08 * snap };
  switch (pose) {
    case 'slam': return { ...o, pitch: 0.5 * snap, lift: -0.04 * snap, tall: 1 - 0.2 * snap, wide: 1 + 0.14 * snap };
    case 'swell': return { ...o, wide: 1 + 0.34 * snap, tall: 1 - 0.26 * snap };
    case 'throw': return { ...o, yaw: -0.7 * snap, forward: 0.12 * snap, pitch: 0.12 * snap };
    case 'aim': return { ...o, forward: -0.14 * snap, pitch: -0.2 * snap };
    case 'charge': return { ...o, pitch: 0.34 * snap, forward: 0.2 * snap };
    case 'cast': return { ...o, lift: -0.02 * snap, pitch: 0.26 * snap, wide: 1 + 0.12 * snap };
    case 'gaze': return { ...o, pitch: 0.34 * snap, tall: 1 + 0.08 * snap };
    case 'snuff': return { ...o, pitch: 0.42 * snap, tall: 1 - 0.12 * snap };
    case 'command': return { ...o, pitch: 0.2 * snap, tall: 1 + 0.06 * snap };
    case 'vent': return { ...o, wide: 1 + 0.2 * snap, tall: 1 - 0.08 * snap };
  }
}

/** Lay a pose over the body. `yaw` is the way it faces, so "forward" is towards its target. */
export function applyPose(body: THREE.Object3D, p: PoseOut, yaw: number): void {
  body.rotation.x += p.pitch;
  body.rotation.z += p.roll;
  body.rotation.y += p.yaw;
  body.position.y += p.lift;
  body.position.x = Math.sin(yaw) * p.forward;
  body.position.z = Math.cos(yaw) * p.forward;
  body.scale.x *= p.wide;
  body.scale.z *= p.wide;
  body.scale.y *= p.tall;
}

/**
 * What a guardian wears as the fight goes on: a part of its own that grows with each stage, and that changes when it is
 * weak or strong. The difference is always one of shape or size as well as colour.
 */
export function createBossAspect(kind: EnemyKind, accent: number, scale: number): THREE.Group {
  const g = new THREE.Group();
  g.name = 'bossAspect';
  const glow = (color: number, opacity: number) =>
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const part = (name: string, geo: THREE.BufferGeometry, mat: THREE.Material, y: number): THREE.Mesh => {
    const m = new THREE.Mesh(geo, mat);
    m.name = name;
    m.position.y = y * scale;
    m.visible = false;
    g.add(m);
    return m;
  };
  switch (kind) {
    case 'mire_sovereign': // a skirt of water it has drawn up
      part('soaked', new THREE.TorusGeometry(0.5 * scale, 0.07 * scale, 8, 28).rotateX(Math.PI / 2), glow(0x22d3ee, 0.5), 0.1);
      part('stage', new THREE.TorusGeometry(0.34 * scale, 0.03 * scale, 6, 20).rotateX(Math.PI / 2), glow(accent, 0.6), 0.95);
      break;
    case 'razor_phantom': // his own shadow standing behind him; gone in the light
      part('shadowed', new THREE.ConeGeometry(0.42 * scale, 1.5 * scale, 7, 1, true), new THREE.MeshBasicMaterial({ color: 0x0b0714, transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide }), 0.72);
      part('lit', new THREE.RingGeometry(0.42 * scale, 0.5 * scale, 28).rotateX(-Math.PI / 2), glow(0xfde68a, 0.65), 0.04);
      break;
    case 'ironclad_colossus': // the core, seen only while the plates are open
      part('core_open', new THREE.IcosahedronGeometry(0.2 * scale, 1), glow(0xffa53a, 0.95), 0.62);
      part('stage', new THREE.TorusGeometry(0.3 * scale, 0.025 * scale, 6, 6), glow(accent, 0.6), 0.62);
      break;
    case 'sovereign_auric': // the crown's halo, broken when he has no gold left
      part('halo', new THREE.TorusGeometry(0.3 * scale, 0.022 * scale, 6, 32), glow(0xfde68a, 0.75), 1.28);
      part('bankrupt', new THREE.TorusGeometry(0.3 * scale, 0.022 * scale, 6, 24, Math.PI * 1.2), glow(0x9ca3af, 0.6), 1.28);
      break;
    case 'vaelor': // a lid of shadow over the eye, and the ring round it when it opens
      part('staring', new THREE.RingGeometry(0.34 * scale, 0.46 * scale, 32), glow(0xf43f5e, 0.85), 0.85);
      part('veiled', new THREE.SphereGeometry(0.7 * scale, 18, 12), new THREE.MeshBasicMaterial({ color: 0x05030c, transparent: true, opacity: 0.22, depthWrite: false }), 0.75);
      part('stage', new THREE.TorusGeometry(0.62 * scale, 0.02 * scale, 6, 40), glow(accent, 0.55), 0.85);
      break;
    default:
  }
  return g;
}

export function updateBossAspect(g: THREE.Group, conditions: readonly string[], stage: number, elapsed: number, still: boolean): void {
  for (const m of g.children as THREE.Mesh[]) {
    m.visible = m.name === 'stage' ? stage > 1 : m.name === 'halo' ? !conditions.includes('bankrupt') : conditions.includes(m.name);
    if (!m.visible) continue;
    const beat = still ? 1 : 1 + Math.sin(elapsed * (m.name === 'core_open' ? 7 : 2.4)) * (m.name === 'core_open' ? 0.16 : 0.05);
    m.scale.setScalar(beat * (m.name === 'stage' ? 0.85 + stage * 0.15 : 1));
    if (!still && (m.name === 'stage' || m.name === 'halo')) m.rotation.y = elapsed * 0.6;
  }
}
