import * as THREE from 'three';

/** Shared cosmetic projectile shape and trajectory; no gameplay state or outcome is inferred here. */
export type ProjectileStyle = 'arrow' | 'bolt' | 'fire' | 'magic' | 'lightning' | 'frost' | 'corruption';
export const PROJECTILE_DURATION = 0.22;
// Phase 7 §6: every shot used to build (and dispose) its own geometry and material. Shots now share two
// geometries and one material per colour, marked userData.shared so disposeObject leaves them alone.
let elongatedGeo: THREE.BufferGeometry | null = null;
let roundGeo: THREE.BufferGeometry | null = null;
const materials = new Map<number, THREE.MeshBasicMaterial>();
function shared<T extends { userData: Record<string, unknown> }>(x: T): T {
  x.userData.shared = true;
  return x;
}
export function createProjectileMesh(color: number, style?: ProjectileStyle): THREE.Mesh {
  const elongated = style === 'arrow' || style === 'bolt' || style === 'lightning';
  if (elongated && !elongatedGeo) elongatedGeo = shared(new THREE.CylinderGeometry(0.035, 0.055, 0.42, 6).rotateX(Math.PI / 2));
  if (!elongated && !roundGeo) roundGeo = shared(new THREE.SphereGeometry(0.11, 8, 8));
  let mat = materials.get(color);
  if (!mat) {
    // a bounded cache: projectile colours come from a small fixed palette, but never let it grow without limit
    if (materials.size >= 64) {
      for (const m of materials.values()) m.dispose();
      materials.clear();
    }
    mat = shared(new THREE.MeshBasicMaterial({ color }));
    materials.set(color, mat);
  }
  return new THREE.Mesh(elongated ? elongatedGeo! : roundGeo!, mat);
}
export function positionProjectile(mesh: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3, progress: number, style?: ProjectileStyle): void {
  const t = Math.max(0, Math.min(1, progress));
  mesh.position.lerpVectors(from, to, t);
  const arc = style === 'lightning' ? 0.05 : style === 'fire' ? 0.25 : style === 'arrow' ? 0.35 : 0.45;
  mesh.position.y += Math.sin(t * Math.PI) * arc;
}

/*
 * Spell projectiles (presentation pass 2026-12-20): a bare sphere per shot read as "a coloured ball". Each school now
 * has its own shape and a soft additive halo, and the scene gives it a trail of its own and a pool of light on the
 * floor beneath it. All materials are shared per colour (userData.shared) so nothing is built or freed per shot.
 * Purely cosmetic: the shot's flight time (PROJECTILE_DURATION) and its outcome are untouched.
 */
let shardGeo: THREE.BufferGeometry | null = null;
let moteGeo: THREE.BufferGeometry | null = null;
const haloMats = new Map<number, THREE.SpriteMaterial>();
const coreMats = new Map<number, THREE.MeshBasicMaterial>();

function haloMaterial(color: number, map: THREE.Texture | null): THREE.SpriteMaterial {
  let m = haloMats.get(color);
  if (!m) {
    if (haloMats.size >= 48) {
      for (const x of haloMats.values()) x.dispose();
      haloMats.clear();
    }
    m = shared(new THREE.SpriteMaterial({ color, map: map ?? undefined, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
    haloMats.set(color, m);
  }
  return m;
}

function coreMaterial(color: number): THREE.MeshBasicMaterial {
  let m = coreMats.get(color);
  if (!m) {
    if (coreMats.size >= 48) {
      for (const x of coreMats.values()) x.dispose();
      coreMats.clear();
    }
    m = shared(new THREE.MeshBasicMaterial({ color }));
    coreMats.set(color, m);
  }
  return m;
}

/** A hot, near-white centre for a school's colour (fire burns yellow-white, frost white-blue...). */
function hotCore(color: number): number {
  return new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.3).getHex();
}

/** Add the school's look to a projectile mesh from createProjectileMesh: halo, core, shard or motes. */
export function decorateProjectile(mesh: THREE.Mesh, color: number, style: ProjectileStyle | undefined, glow: THREE.Texture | null): void {
  if (!style || style === 'arrow' || style === 'bolt') return;
  const halo = new THREE.Sprite(haloMaterial(color, glow));
  halo.name = 'halo';
  const haloSize = style === 'fire' ? 0.95 : style === 'lightning' ? 0.8 : style === 'corruption' ? 1.0 : 0.85;
  halo.scale.setScalar(haloSize);
  halo.userData.base = haloSize;
  mesh.add(halo);
  if (style === 'frost') {
    // a spinning ice shard instead of a ball
    if (!shardGeo) shardGeo = shared(new THREE.OctahedronGeometry(0.1, 0).scale(0.75, 0.75, 1.9));
    mesh.geometry = shardGeo;
    mesh.material = coreMaterial(hotCore(color));
  } else if (style === 'fire') {
    mesh.material = coreMaterial(hotCore(color));
    mesh.scale.setScalar(0.9);
  } else if (style === 'corruption') {
    // a dark heart in a violet shroud
    mesh.material = coreMaterial(0x1a0b22);
    mesh.scale.setScalar(1.05);
  } else if (style === 'magic') {
    mesh.material = coreMaterial(hotCore(color));
    mesh.scale.setScalar(0.75);
    if (!moteGeo) moteGeo = shared(new THREE.SphereGeometry(0.035, 6, 6));
    for (let i = 0; i < 3; i++) {
      const mote = new THREE.Mesh(moteGeo, coreMaterial(hotCore(color)));
      mote.name = 'mote';
      mote.userData.phase = (i / 3) * Math.PI * 2;
      mesh.add(mote);
    }
  }
}

/** Per-frame life on top of the flight path: flicker, spin, orbit, crackle. `time` is real seconds. */
export function animateProjectile(mesh: THREE.Object3D, style: ProjectileStyle | undefined, time: number, reducedMotion: boolean): void {
  if (!style || style === 'arrow' || style === 'bolt') return;
  const halo = mesh.getObjectByName('halo') as THREE.Sprite | undefined;
  const base = (halo?.userData.base as number) ?? 0.5;
  if (reducedMotion) return;
  if (style === 'fire') {
    if (halo) halo.scale.setScalar(base * (0.88 + Math.sin(time * 41) * 0.08 + Math.sin(time * 23) * 0.06));
  } else if (style === 'frost') {
    mesh.rotation.z = time * 12;
  } else if (style === 'lightning') {
    if (halo) halo.scale.setScalar(base * (0.7 + Math.random() * 0.6));
    mesh.position.x += (Math.random() - 0.5) * 0.07;
    mesh.position.y += (Math.random() - 0.5) * 0.07;
  } else if (style === 'magic') {
    let i = 0;
    for (const c of mesh.children) {
      if (c.name !== 'mote') continue;
      const a = time * 14 + (c.userData.phase as number);
      c.position.set(Math.cos(a) * 0.16, Math.sin(a) * 0.16, Math.sin(a * 0.5 + i) * 0.05);
      i++;
    }
  } else if (style === 'corruption') {
    if (halo) halo.scale.setScalar(base * (0.92 + Math.sin(time * 9) * 0.1));
  }
}

/** Trail recipe per school: colour mix, size, life, upward drift, gravity and particle shape. */
export function trailRecipe(style: ProjectileStyle | undefined, color: number): { color: number; size: number; life: number; rise: number; gravity: number; shape: 'soft' | 'shard' | 'spark'; spread: number; every: number } {
  switch (style) {
    case 'fire':
      return { color: Math.random() < 0.5 ? 0xffb347 : color, size: 0.11, life: 0.32, rise: 0.7, gravity: -1.5, shape: 'soft', spread: 0.35, every: 0.018 };
    case 'frost':
      return { color: 0xdff4ff, size: 0.06, life: 0.4, rise: 0.05, gravity: 2.5, shape: 'shard', spread: 0.25, every: 0.024 };
    case 'lightning':
      return { color: 0xf0f6ff, size: 0.05, life: 0.14, rise: 0, gravity: 0, shape: 'spark', spread: 0.9, every: 0.012 };
    case 'corruption':
      return { color: 0x4a1d5e, size: 0.14, life: 0.5, rise: 0.2, gravity: -0.4, shape: 'soft', spread: 0.2, every: 0.022 };
    case 'magic':
      return { color, size: 0.07, life: 0.36, rise: 0.15, gravity: 0, shape: 'soft', spread: 0.3, every: 0.02 };
    default:
      return { color, size: 0.09, life: 0.24, rise: 0.3, gravity: 7.5, shape: 'soft', spread: 0.4, every: 0.028 };
  }
}
