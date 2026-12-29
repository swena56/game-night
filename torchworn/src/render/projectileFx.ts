import * as THREE from 'three';

/** Shared cosmetic projectile shape and trajectory; no gameplay state or outcome is inferred here. */
export type ProjectileStyle =
  | 'arrow'
  | 'bolt'
  | 'fire'
  | 'magic'
  | 'lightning'
  | 'frost'
  | 'corruption'
  | 'poison'
  | 'shadow'
  | 'holy'
  | 'arcane'
  | 'blast'
  | 'disintegration';

export const PROJECTILE_DURATION = 0.24;

/**
 * Scale projectile flight duration with distance (in tiles) so close-range shots feel snappy
 * while long-range wand bolts remain unmistakably visible across the dungeon.
 */
export function projectileDurationForDistance(distanceTiles: number, style?: ProjectileStyle): number {
  const d = Number.isFinite(distanceTiles) ? Math.max(0.5, distanceTiles) : 1;
  const speedScale = style === 'lightning' ? 0.78 : style === 'arrow' || style === 'bolt' ? 0.88 : 1.0;
  const raw = (0.16 + d * 0.032) * speedScale;
  return Math.max(0.18, Math.min(0.46, raw));
}

// Shared geometries & materials marked userData.shared = true so disposeObject leaves them alone.
let elongatedGeo: THREE.BufferGeometry | null = null;
let roundGeo: THREE.BufferGeometry | null = null;
let shardGeo: THREE.BufferGeometry | null = null;
let moteGeo: THREE.BufferGeometry | null = null;
let shellGeo: THREE.BufferGeometry | null = null;
let ringGeo: THREE.BufferGeometry | null = null;
let diamondGeo: THREE.BufferGeometry | null = null;

const materials = new Map<number, THREE.MeshBasicMaterial>();
const haloMats = new Map<number, THREE.SpriteMaterial>();
const coreMats = new Map<number, THREE.MeshBasicMaterial>();
const shellMats = new Map<number, THREE.MeshBasicMaterial>();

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
  const arc =
    style === 'lightning' || style === 'disintegration'
      ? 0.04
      : style === 'fire' || style === 'blast'
        ? 0.22
        : style === 'arrow' || style === 'bolt'
          ? 0.35
          : 0.32;
  mesh.position.y += Math.sin(t * Math.PI) * arc;
}

function haloMaterial(color: number, map: THREE.Texture | null): THREE.SpriteMaterial {
  let m = haloMats.get(color);
  if (!m) {
    if (haloMats.size >= 48) {
      for (const x of haloMats.values()) x.dispose();
      haloMats.clear();
    }
    const params: THREE.SpriteMaterialParameters = {
      color,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    };
    if (map) params.map = map;
    m = shared(new THREE.SpriteMaterial(params));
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

function shellMaterial(color: number): THREE.MeshBasicMaterial {
  let m = shellMats.get(color);
  if (!m) {
    if (shellMats.size >= 48) {
      for (const x of shellMats.values()) x.dispose();
      shellMats.clear();
    }
    m = shared(new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    shellMats.set(color, m);
  }
  return m;
}

/** A hot, near-white centre for a school's colour (fire burns yellow-white, frost white-blue...). */
function hotCore(color: number, blend = 0.45): number {
  return new THREE.Color(color).lerp(new THREE.Color(0xffffff), blend).getHex();
}

function getRingGeo(): THREE.BufferGeometry {
  if (!ringGeo) ringGeo = shared(new THREE.TorusGeometry(0.16, 0.022, 6, 16));
  return ringGeo;
}

function getShellGeo(): THREE.BufferGeometry {
  if (!shellGeo) shellGeo = shared(new THREE.IcosahedronGeometry(0.17, 0));
  return shellGeo;
}

function getDiamondGeo(): THREE.BufferGeometry {
  if (!diamondGeo) diamondGeo = shared(new THREE.OctahedronGeometry(0.13, 0).scale(0.85, 0.85, 1.45));
  return diamondGeo;
}

/** Add the school's layered geometry, luminous core, and additive halo to a projectile mesh. */
export function decorateProjectile(mesh: THREE.Mesh, color: number, style: ProjectileStyle | undefined, glow: THREE.Texture | null): void {
  if (!style || style === 'arrow' || style === 'bolt') return;
  const haloColor = style === 'shadow' || style === 'corruption' ? 0xc084fc : color;
  const halo = new THREE.Sprite(haloMaterial(haloColor, glow));
  halo.name = 'halo';
  const haloSize =
    style === 'fire'
      ? 1.05
      : style === 'lightning'
        ? 0.9
        : style === 'shadow' || style === 'corruption'
          ? 1.05
          : style === 'holy'
            ? 1.0
            : 0.9;
  halo.scale.setScalar(haloSize);
  halo.userData.base = haloSize;
  mesh.add(halo);

  if (style === 'frost') {
    if (!shardGeo) shardGeo = shared(new THREE.OctahedronGeometry(0.11, 0).scale(0.72, 0.72, 2.0));
    mesh.geometry = shardGeo;
    mesh.material = coreMaterial(hotCore(color, 0.55));
    const shell = new THREE.Mesh(getDiamondGeo(), shellMaterial(0xbae6fd));
    shell.name = 'shell';
    mesh.add(shell);
  } else if (style === 'fire') {
    mesh.material = coreMaterial(0xfff3c4);
    mesh.scale.setScalar(0.88);
    const shell = new THREE.Mesh(getShellGeo(), shellMaterial(0xf97316));
    shell.name = 'shell';
    mesh.add(shell);
  } else if (style === 'shadow' || style === 'corruption') {
    mesh.material = coreMaterial(0x12061c);
    mesh.scale.setScalar(1.05);
    const edgeRing = new THREE.Mesh(getRingGeo(), coreMaterial(0xd946ef));
    edgeRing.name = 'edgeRing';
    mesh.add(edgeRing);
  } else if (style === 'poison') {
    mesh.material = coreMaterial(0xd9f99d);
    mesh.scale.setScalar(0.85);
    const shell = new THREE.Mesh(getShellGeo(), shellMaterial(0x65a30d));
    shell.name = 'shell';
    mesh.add(shell);
  } else if (style === 'holy') {
    mesh.geometry = getDiamondGeo();
    mesh.material = coreMaterial(0xffffff);
    const ring = new THREE.Mesh(getRingGeo(), shellMaterial(0xfde047));
    ring.name = 'edgeRing';
    mesh.add(ring);
  } else if (style === 'blast' || style === 'disintegration') {
    mesh.material = coreMaterial(hotCore(color, 0.6));
    mesh.scale.setScalar(0.92);
    const ring = new THREE.Mesh(getRingGeo(), shellMaterial(color));
    ring.name = 'edgeRing';
    mesh.add(ring);
  } else {
    // 'arcane' | 'magic' | 'lightning'
    mesh.material = coreMaterial(hotCore(color, 0.5));
    mesh.scale.setScalar(style === 'lightning' ? 1.0 : 0.8);
    if (style !== 'lightning') {
      if (!moteGeo) moteGeo = shared(new THREE.SphereGeometry(0.038, 6, 6));
      for (let i = 0; i < 3; i++) {
        const mote = new THREE.Mesh(moteGeo, coreMaterial(hotCore(color, 0.65)));
        mote.name = 'mote';
        mote.userData.phase = (i / 3) * Math.PI * 2;
        mesh.add(mote);
      }
    }
  }
}

/** Per-frame life on top of the flight path: flicker, spin, orbit, wobble, crackle. `time` is real seconds. */
export function animateProjectile(mesh: THREE.Object3D, style: ProjectileStyle | undefined, time: number, reducedMotion: boolean): void {
  if (!style || style === 'arrow' || style === 'bolt') return;
  const halo = mesh.getObjectByName('halo') as THREE.Sprite | undefined;
  const base = (halo?.userData.base as number) ?? 0.5;
  if (reducedMotion) return;

  const shell = mesh.getObjectByName('shell');
  const edgeRing = mesh.getObjectByName('edgeRing');

  if (style === 'fire') {
    if (halo) halo.scale.setScalar(base * (0.88 + Math.sin(time * 41) * 0.09 + Math.sin(time * 23) * 0.06));
    if (shell) {
      shell.rotation.y = time * 8;
      shell.rotation.x = time * 5;
      const s = 1.0 + Math.sin(time * 31) * 0.14;
      shell.scale.setScalar(s);
    }
  } else if (style === 'frost') {
    mesh.rotation.z = time * 12;
    if (shell) shell.rotation.z = -time * 16;
  } else if (style === 'lightning') {
    if (halo) halo.scale.setScalar(base * (0.72 + Math.random() * 0.58));
    mesh.position.x += (Math.random() - 0.5) * 0.07;
    mesh.position.y += (Math.random() - 0.5) * 0.07;
  } else if (style === 'poison') {
    const wob = 1 + Math.sin(time * 19) * 0.15;
    if (shell) {
      shell.scale.set(wob, 2 - wob, wob);
      shell.rotation.y = time * 4;
    }
    if (halo) halo.scale.setScalar(base * (0.9 + Math.sin(time * 13) * 0.12));
  } else if (style === 'shadow' || style === 'corruption') {
    if (halo) halo.scale.setScalar(base * (0.92 + Math.sin(time * 9) * 0.1));
    if (edgeRing) {
      edgeRing.rotation.x = time * 7;
      edgeRing.rotation.y = time * 11;
    }
  } else if (style === 'holy' || style === 'blast' || style === 'disintegration') {
    if (edgeRing) {
      edgeRing.rotation.z = time * 10;
      const p = 0.95 + Math.sin(time * 18) * 0.15;
      edgeRing.scale.setScalar(p);
    }
    if (halo) halo.scale.setScalar(base * (0.95 + Math.sin(time * 16) * 0.1));
  } else {
    // 'arcane' | 'magic'
    let i = 0;
    for (const c of mesh.children) {
      if (c.name !== 'mote') continue;
      const a = time * 14 + (c.userData.phase as number);
      c.position.set(Math.cos(a) * 0.17, Math.sin(a) * 0.17, Math.sin(a * 0.5 + i) * 0.05);
      i++;
    }
    if (halo) halo.scale.setScalar(base * (0.92 + Math.sin(time * 15) * 0.08));
  }
}

/** Trail recipe per school: colour mix, size, life, upward drift, gravity and particle shape. */
export function trailRecipe(style: ProjectileStyle | undefined, color: number): { color: number; size: number; life: number; rise: number; gravity: number; shape: 'soft' | 'shard' | 'spark'; spread: number; every: number } {
  switch (style) {
    case 'fire':
      return { color: Math.random() < 0.5 ? 0xffb347 : color, size: 0.12, life: 0.34, rise: 0.75, gravity: -1.6, shape: 'soft', spread: 0.38, every: 0.016 };
    case 'frost':
      return { color: 0xdff4ff, size: 0.065, life: 0.42, rise: 0.05, gravity: 2.5, shape: 'shard', spread: 0.25, every: 0.022 };
    case 'lightning':
      return { color: 0xf0f6ff, size: 0.055, life: 0.15, rise: 0, gravity: 0, shape: 'spark', spread: 0.9, every: 0.012 };
    case 'shadow':
    case 'corruption':
      return { color: 0x4a1d5e, size: 0.14, life: 0.5, rise: 0.2, gravity: -0.4, shape: 'soft', spread: 0.22, every: 0.02 };
    case 'poison':
      return { color: 0x84cc16, size: 0.13, life: 0.55, rise: 0.28, gravity: -0.35, shape: 'soft', spread: 0.28, every: 0.02 };
    case 'holy':
      return { color: 0xfef08a, size: 0.075, life: 0.38, rise: 0.35, gravity: -0.3, shape: 'spark', spread: 0.25, every: 0.018 };
    case 'blast':
    case 'disintegration':
      return { color, size: 0.085, life: 0.28, rise: 0.1, gravity: 0, shape: 'spark', spread: 0.45, every: 0.016 };
    case 'arcane':
    case 'magic':
      return { color, size: 0.075, life: 0.36, rise: 0.15, gravity: 0, shape: 'soft', spread: 0.3, every: 0.018 };
    default:
      return { color, size: 0.09, life: 0.24, rise: 0.3, gravity: 7.5, shape: 'soft', spread: 0.4, every: 0.028 };
  }
}

const ENCHANT_COLORS: Record<string, number> = {
  blazing: 0xf97316,
  chilling: 0x67e8f9,
  shocking: 0xfef08a,
  venomous: 0x84cc16,
  vampiric: 0xe11d48,
  lucky: 0xfde047,
  grim: 0xa855f7,
  corrupting: 0xa855f7,
  elastic: 0x38bdf8,
};

/** Resolve weapon trail ribbon color from elemental enchantment, crit state, and side. */
export function enchantTrailColor(enchant?: string, crit = false, againstHeroSide = false): number {
  if (enchant && ENCHANT_COLORS[enchant] !== undefined) return ENCHANT_COLORS[enchant];
  return crit ? 0xf2c46d : againstHeroSide ? 0xa8796c : 0xd2cbbd;
}

/**
 * Create a tapered fade-out ribbon mesh for arrow/bolt/spell flight paths.
 * Origin at the leading tip (z=0), trailing backward along -Z.
 */
export function createFlightRibbonMesh(color: number, length = 0.72, width = 0.075, opacity = 0.55): THREE.Mesh {
  const segs = 6;
  const positions = new Float32Array((segs + 1) * 2 * 3);
  const colors = new Float32Array((segs + 1) * 2 * 3);
  const indices: number[] = [];
  const baseCol = new THREE.Color(color);
  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 at tip, 1 at tail
    const z = -t * length;
    const hw = width * 0.5 * (1 - t * 0.85);
    const fade = Math.pow(1 - t, 1.4);
    const vi = i * 2;
    positions[vi * 3] = -hw;
    positions[vi * 3 + 1] = 0;
    positions[vi * 3 + 2] = z;
    positions[(vi + 1) * 3] = hw;
    positions[(vi + 1) * 3 + 1] = 0;
    positions[(vi + 1) * 3 + 2] = z;
    colors[vi * 3] = baseCol.r * fade;
    colors[vi * 3 + 1] = baseCol.g * fade;
    colors[vi * 3 + 2] = baseCol.b * fade;
    colors[(vi + 1) * 3] = baseCol.r * fade;
    colors[(vi + 1) * 3 + 1] = baseCol.g * fade;
    colors[(vi + 1) * 3 + 2] = baseCol.b * fade;
    if (i < segs) {
      const a = vi;
      const b = vi + 1;
      const c = vi + 2;
      const d = vi + 3;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setIndex(indices);
  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity,
    depthWrite: false,
    side: THREE.DoubleSide,
    forceSinglePass: true,
    blending: THREE.AdditiveBlending,
  });
  return new THREE.Mesh(geo, mat);
}

/**
 * Pooled temporary PointLights for spell flight and impact illumination.
 * Pre-allocates the fixed pool of `maxLights` (0 on Low quality) at intensity 0 so Three.js's
 * NUM_POINT_LIGHTS shader define stays constant during combat instead of triggering mid-fight
 * shader recompilations when the first spell fires.
 */
export class TemporaryLightPool {
  private lights: { light: THREE.PointLight; age: number; life: number; peak: number }[] = [];
  private active = 0;

  constructor(private parent: THREE.Object3D, private maxLights = 3) {
    this.setMaxLights(maxLights);
  }

  get all(): THREE.PointLight[] {
    return this.lights.map((l) => l.light);
  }

  setMaxLights(max: number): void {
    this.maxLights = Math.max(0, max);
    while (this.lights.length > this.maxLights) {
      const entry = this.lights.pop()!;
      this.parent.remove(entry.light);
      entry.light.dispose();
    }
    while (this.lights.length < this.maxLights) {
      const light = new THREE.PointLight(0xffffff, 0, 3, 2);
      light.position.set(0, -20, 0);
      this.parent.add(light);
      this.lights.push({ light, age: 1, life: 1, peak: 0 });
    }
  }

  spawn(x: number, y: number, z: number, color: number, intensity: number, distance: number, life: number): THREE.PointLight | null {
    if (this.maxLights <= 0 || life <= 0) return null;
    if (this.lights.length < this.maxLights) this.setMaxLights(this.maxLights);
    let entry = this.lights.find((l) => l.age >= l.life);
    if (!entry) {
      // Recycle the oldest active light
      entry = this.lights.reduce((a, b) => (a.age / a.life > b.age / b.life ? a : b));
    }
    entry.light.color.setHex(color);
    entry.light.distance = distance;
    entry.light.position.set(x, y, z);
    entry.light.intensity = intensity;
    entry.age = 0;
    entry.life = life;
    entry.peak = intensity;
    this.active = Math.min(this.maxLights, this.active + 1);
    return entry.light;
  }

  step(dt: number): void {
    for (const entry of this.lights) {
      if (entry.age >= entry.life) {
        entry.light.intensity = 0;
        continue;
      }
      entry.age += dt;
      const t = Math.min(1, entry.age / entry.life);
      entry.light.intensity = entry.peak * Math.pow(1 - t, 1.6);
    }
  }

  /**
   * Put every light out. Also puts back any light the caller swept out of the parent group with the old floor's
   * effects: a missing light changes NUM_POINT_LIGHTS, which recompiles every lit material on the next frame.
   */
  clear(): void {
    for (const entry of this.lights) {
      entry.age = entry.life;
      entry.light.intensity = 0;
      if (entry.light.parent !== this.parent) this.parent.add(entry.light);
    }
  }

  dispose(): void {
    for (const entry of this.lights) {
      this.parent.remove(entry.light);
      entry.light.dispose();
    }
    this.lights.length = 0;
  }
}

/**
 * Object pool for projectile root meshes and their decorated children.
 * Avoids per-shot THREE.Mesh allocations and disposal churn during rapid ranged combat.
 */
export class ProjectileMeshPool {
  private free = new Map<string, THREE.Mesh[]>();

  private key(color: number, style?: ProjectileStyle): string {
    return `${style ?? 'default'}:${color}`;
  }

  acquire(color: number, style: ProjectileStyle | undefined, glow: THREE.Texture | null): THREE.Mesh {
    const k = this.key(color, style);
    const bucket = this.free.get(k);
    const reused = bucket?.pop();
    if (reused) {
      reused.visible = true;
      reused.scale.setScalar(
        style === 'fire' ? 0.88 : style === 'shadow' || style === 'corruption' ? 1.05 : style === 'poison' ? 0.85 : style === 'blast' || style === 'disintegration' ? 0.92 : style === 'arcane' || style === 'magic' ? 0.8 : 1
      );
      reused.rotation.set(0, 0, 0);
      return reused;
    }
    const mesh = createProjectileMesh(color, style);
    decorateProjectile(mesh, color, style, glow);
    mesh.userData.poolKey = k;
    return mesh;
  }

  release(mesh: THREE.Mesh): void {
    mesh.visible = false;
    const k = mesh.userData.poolKey as string | undefined;
    if (!k) return;
    let bucket = this.free.get(k);
    if (!bucket) {
      bucket = [];
      this.free.set(k, bucket);
    }
    if (bucket.length < 12) {
      bucket.push(mesh);
    }
  }

  clear(): void {
    this.free.clear();
  }
}
