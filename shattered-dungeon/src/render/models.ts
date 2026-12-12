import * as THREE from 'three';
import type { AttackMove } from './combatAnim';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BevelBox, bladeGeo, lathe, limb, part, sharedMat, slab, SmoothCone, SmoothCylinder, SmoothSphere, SmoothTorus, type V3 } from './modelKit';
import { sigilDecal } from './decals';

/** A bevelled pointed blade centred on the origin (drop-in for the old box blades). */
function centredBlade(len: number, width: number, thick: number): THREE.BufferGeometry {
  return bladeGeo(len, width, thick).translate(0, -len / 2, 0);
}
import { buildMonster } from './monsterModels';
import type { Enemy, HeroClass, HeroEquipment, Item, RegionId } from '../core/types';

export interface ActorVisual {
  root: THREE.Group;
  body: THREE.Group;
  shadow: THREE.Mesh;
  leftLeg?: THREE.Object3D;
  rightLeg?: THREE.Object3D;
  weaponPivot?: THREE.Object3D;
  shieldPivot?: THREE.Object3D;
  shieldBarrier?: THREE.Mesh;
  hpBarBg?: THREE.Mesh;
  hpBarFill?: THREE.Mesh;
  telegraphRing?: THREE.Mesh;
  eliteRing?: THREE.Mesh;
  allyRing?: THREE.Mesh;
  statusRing?: THREE.Mesh;
  wardenAura?: THREE.Mesh;
  sleepSprite?: THREE.Sprite;
  alertSprite?: THREE.Sprite;
  /** Board intent pip (phase 1): what this foe does next. */
  intentSprite?: THREE.Sprite;
  alertTimer?: number;
  alertKind?: 'alert' | 'lost' | null;
  windupKind?: 'none' | 'melee' | 'ranged' | 'aoe' | 'critical';
  windupOrb?: THREE.Mesh;
  silhouetteMesh?: THREE.Mesh;
  upgradeGlow?: THREE.Mesh;
  hitFlash: number;
  lunge: { dx: number; dz: number; t: number; style?: AttackStyle; speed?: number };
  /** Presentation-only twist applied on the previous frame, removed before tracking facing. */
  attackTwist?: number;
  /** Defender reaction (#2584 item 8): lean away from the blow; a crit staggers longer. */
  flinch?: { dx: number; dz: number; t: number; speed: number };
  /** Phase 3: face the target before the blow; seconds left to hold that facing. */
  aim?: { yaw: number; hold: number };
  /** Phase 3: sidestep (dodge) offset direction and progress 1 → 0. */
  dodge?: { px: number; pz: number; t: number };
  /** Phase 3: shield raised to take a blow, 1 → 0. */
  blockT?: number;
  /** Phase 3: the attack in flight missed, so it over-commits and stumbles back. */
  missed?: boolean;
  /** Phase 3: direction of the last blow taken (deaths fall away from it). */
  lastHit?: { x: number; z: number };
  /** Phase 3: smoothed body pitch from wind-up telegraphs, so attack pitch can add on top. */
  basePitch?: number;
  /** Phase 3: per-actor phase so idle breathing doesn't march in step. */
  breath?: number;
  baseScale: number;
  kind: string;
}

/** Attack moves per weapon family (#2584 item 8) and, since Phase 3, per monster body plan (bite, cast…). */
export type AttackStyle = AttackMove;

/** Shared easing for every attack/flinch timing, so moves feel like one family. */
export const Ease = {
  outCubic: (t: number) => 1 - Math.pow(1 - t, 3),
  inOutSine: (t: number) => -(Math.cos(Math.PI * t) - 1) / 2,
  /** 0 → 1 → 0 over t in [0, 1], peaking at `peak` */
  pulse: (t: number, peak = 0.35) => (t < peak ? Ease.outCubic(t / peak) : 1 - Ease.inOutSine((t - peak) / (1 - peak))),
};

let cachedSleepTex: THREE.CanvasTexture | null = null;
function getSleepSpriteTexture(): THREE.CanvasTexture {
  if (cachedSleepTex) return cachedSleepTex;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('zZ', 32, 34);
  cachedSleepTex = new THREE.CanvasTexture(c);
  return cachedSleepTex;
}

let cachedAlertTex: THREE.CanvasTexture | null = null;
let cachedLostTex: THREE.CanvasTexture | null = null;
export function getAlertSpriteTexture(kind: 'alert' | 'lost'): THREE.CanvasTexture {
  if (kind === 'alert' && cachedAlertTex) return cachedAlertTex;
  if (kind === 'lost' && cachedLostTex) return cachedLostTex;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(15,23,42,0.9)';
  const glyph = kind === 'alert' ? '!' : '?';
  ctx.strokeText(glyph, 32, 34);
  ctx.fillStyle = kind === 'alert' ? '#ef4444' : '#facc15';
  ctx.fillText(glyph, 32, 34);
  const tex = new THREE.CanvasTexture(c);
  if (kind === 'alert') cachedAlertTex = tex;
  else cachedLostTex = tex;
  return tex;
}

/** Board intent pips (gameplay depth phase 1): small drawn glyphs, not emoji, so every device shows the same. */
export type IntentPipKind = 'melee' | 'ranged' | 'charge' | 'pull' | 'recover' | 'stunned' | 'flee';
const intentPipTex = new Map<IntentPipKind, THREE.CanvasTexture>();
export function getIntentPipTexture(kind: IntentPipKind): THREE.CanvasTexture {
  const hit = intentPipTex.get(kind);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  // dark disc so the glyph reads over any floor
  ctx.fillStyle = 'rgba(12,10,9,0.78)';
  ctx.beginPath();
  ctx.arc(32, 32, 26, 0, Math.PI * 2);
  ctx.fill();
  const col: Record<IntentPipKind, string> = {
    melee: '#f87171',
    ranged: '#fb923c',
    charge: '#ef4444',
    pull: '#c084fc',
    recover: '#4ade80',
    stunned: '#facc15',
    flee: '#e7e5e4',
  };
  ctx.strokeStyle = col[kind];
  ctx.fillStyle = col[kind];
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(32, 32, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (kind === 'melee') {
    // crossed blades
    ctx.moveTo(19, 19); ctx.lineTo(45, 45);
    ctx.moveTo(45, 19); ctx.lineTo(19, 45);
    ctx.stroke();
  } else if (kind === 'ranged') {
    // arrow
    ctx.moveTo(17, 32); ctx.lineTo(45, 32);
    ctx.moveTo(36, 22); ctx.lineTo(46, 32); ctx.lineTo(36, 42);
    ctx.stroke();
  } else if (kind === 'charge') {
    ctx.font = '900 34px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!!', 32, 34);
  } else if (kind === 'pull') {
    // two chain links
    ctx.lineWidth = 5;
    ctx.ellipse(25, 32, 9, 6, 0, 0, Math.PI * 2);
    ctx.moveTo(48, 32);
    ctx.ellipse(39, 32, 9, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'recover' || kind === 'stunned') {
    // a target: the foe is open, hit it now
    ctx.lineWidth = 4;
    ctx.arc(32, 32, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(32, 32, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // flee: double chevron
    ctx.moveTo(18, 22); ctx.lineTo(28, 32); ctx.lineTo(18, 42);
    ctx.moveTo(32, 22); ctx.lineTo(42, 32); ctx.lineTo(32, 42);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  intentPipTex.set(kind, tex);
  return tex;
}

let cachedSoftShadowTex: THREE.CanvasTexture | null = null;
function getSoftShadowTexture(): THREE.CanvasTexture | null {
  if (cachedSoftShadowTex) return cachedSoftShadowTex;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 31);
  grad.addColorStop(0, 'rgba(3, 5, 10, 0.78)');
  grad.addColorStop(0.42, 'rgba(3, 5, 10, 0.52)');
  grad.addColorStop(0.74, 'rgba(4, 7, 12, 0.18)');
  grad.addColorStop(1, 'rgba(4, 7, 12, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  cachedSoftShadowTex = new THREE.CanvasTexture(c);
  cachedSoftShadowTex.needsUpdate = true;
  return cachedSoftShadowTex;
}

const sharedShadowGeo = new THREE.PlaneGeometry(0.92, 0.92);
let sharedShadowMat: THREE.MeshBasicMaterial | null = null;
function getSharedShadowMat(): THREE.MeshBasicMaterial {
  if (sharedShadowMat) return sharedShadowMat;
  const map = getSoftShadowTexture();
  sharedShadowMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    map: map ?? undefined,
    transparent: true,
    opacity: map ? 0.92 : 0.42,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  sharedShadowMat.userData.shared = true;
  return sharedShadowMat;
}

interface ShadeOpts {
  /** hex colour, not a THREE.Color: material.clone() copies userData through JSON */
  rim?: { color: number; strength: number };
  ao?: boolean;
}

/**
 * One shader patch for every model material, so a material that has rim light and contact shade compiles to one shared
 * program per combination (the cache key) instead of one per material:
 * - rim: a subtle sculptural Fresnel rim, so silhouettes separate from shadowed dungeon stone on desktop and phones
 * - ao: contact shade, darkening a model toward the floor (world height 0 to ~0.3) so it sits on the ground instead of
 *   floating; a hovering monster rises out of it on its own. Applied by finishModel to standing models only, never to
 *   flat floor pieces (plates, traps) or loose items, which would go dark all over.
 */
function installShade(mat: THREE.MeshStandardMaterial, opts: ShadeOpts): void {
  const cur = (mat.userData.shade ?? {}) as ShadeOpts;
  const next: ShadeOpts = { rim: opts.rim ?? cur.rim, ao: opts.ao ?? cur.ao };
  mat.userData.shade = next;
  const key = `torchworn_shade_v2_${next.rim ? 1 : 0}${next.ao ? 1 : 0}`;
  mat.onBeforeCompile = (shader) => {
    const sh = mat.userData.shade as ShadeOpts;
    if (sh.ao) {
      shader.vertexShader = 'varying float vTwWorldY;\n' + shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n  vTwWorldY = (modelMatrix * vec4(transformed, 1.0)).y;'
      );
      shader.fragmentShader = 'varying float vTwWorldY;\n' + shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float twAo = smoothstep(-0.02, 0.34, vTwWorldY);
        diffuseColor.rgb *= mix(0.52, 1.0, twAo * twAo * (3.0 - 2.0 * twAo));`
      );
    }
    if (sh.rim) {
      shader.uniforms.uRimColor = { value: new THREE.Color(sh.rim.color) };
      shader.uniforms.uRimStrength = { value: sh.rim.strength };
      shader.fragmentShader =
        `uniform vec3 uRimColor;\nuniform float uRimStrength;\n` +
        shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
        float rimNdotV = clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0);
        float rimUp = smoothstep(-0.35, 0.72, normal.y);
        float rimEdge = pow(1.0 - rimNdotV, 2.5) * (0.35 + 0.65 * rimUp);
        totalEmissiveRadiance += uRimColor * rimEdge * uRimStrength;`
        );
    }
  };
  mat.customProgramCacheKey = () => key;
  mat.needsUpdate = true;
}

export function applyRimLight(
  mat: THREE.MeshStandardMaterial,
  colorHex = 0x9ec5ea,
  strength = 0.34
): THREE.MeshStandardMaterial {
  installShade(mat, { rim: { color: colorHex, strength } });
  return mat;
}

/**
 * Last step of every standing model: contact shade on all its lit materials (see installShade). Item materials
 * (potion glass, parchment…) are shared with loose floor items, so they are left alone.
 */
export function finishModel<T extends THREE.Object3D>(obj: T): T {
  obj.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      const std = m as THREE.MeshStandardMaterial;
      if (!std.isMeshStandardMaterial || std.userData.noAo || std.userData.shade?.ao) continue;
      installShade(std, { ao: true });
    }
  });
  return obj;
}

export function makeShadow(radius = 1): THREE.Mesh {
  const m = new THREE.Mesh(sharedShadowGeo, getSharedShadowMat());
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.022;
  m.scale.setScalar(radius);
  m.renderOrder = 1;
  return m;
}

/** Keep the Warden's square two-tile range fixed to the board while the actor lunges or leans. */
export function positionWardenAura(root: THREE.Group, aura: THREE.Mesh, x: number, z: number): void {
  const inverse = root.quaternion.clone().invert();
  aura.position.set(x - root.position.x, 0.03 - root.position.y, z - root.position.z).applyQuaternion(inverse);
  aura.quaternion.copy(inverse);
}

export function createWardenAura(): THREE.Mesh {
  // A two-tile Chebyshev radius covers a 5×5 square; trace its outer edges.
  const shape = new THREE.Shape();
  shape.moveTo(-2.5, -2.5); shape.lineTo(2.5, -2.5); shape.lineTo(2.5, 2.5); shape.lineTo(-2.5, 2.5); shape.closePath();
  const hole = new THREE.Path();
  hole.moveTo(-2.4, -2.4); hole.lineTo(-2.4, 2.4); hole.lineTo(2.4, 2.4); hole.lineTo(2.4, -2.4); hole.closePath();
  shape.holes.push(hole);
  const geometry = new THREE.ShapeGeometry(shape);
  geometry.rotateX(-Math.PI / 2);
  const aura = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }));
  aura.name = 'wardenAura';
  aura.position.y = 0.03;
  return aura;
}

/**
 * Stylized low-poly 3D Hero models for all 6 classes (Vanguard, Runecaster, Nightblade, Thornstalker, Bladedancer, Lampbearer).
 */
/**
 * Merge the static parts of a model's body into one mesh per material (#2588 item 2). Models are built from many small
 * primitives (a monster was 10-25 draw calls); parts that never move on their own are baked into one geometry per
 * material, so a monster costs a few draw calls. Animated parts (legs, weapon pivot) and anything with children or
 * userData stay as they are.
 */
export function mergeStaticParts(body: THREE.Group, keep: (THREE.Object3D | undefined)[] = []): void {
  const keepSet = new Set(keep.filter(Boolean) as THREE.Object3D[]);
  const byMat = new Map<THREE.Material, THREE.Mesh[]>();
  for (const child of body.children) {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh || keepSet.has(mesh) || mesh.children.length > 0) continue;
    if (Array.isArray(mesh.material) || Object.keys(mesh.userData).length > 0) continue;
    const list = byMat.get(mesh.material) ?? [];
    list.push(mesh);
    byMat.set(mesh.material, list);
  }
  for (const [mat, meshes] of byMat) {
    if (meshes.length < 2) continue;
    const geos: THREE.BufferGeometry[] = [];
    for (const m of meshes) {
      m.updateMatrix();
      let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      // keep only the attributes every primitive has, so they merge
      for (const name of Object.keys(g.attributes)) {
        if (name !== 'position' && name !== 'normal' && name !== 'uv') g.deleteAttribute(name);
      }
      if (!g.attributes.uv) {
        g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((g.attributes.position.count) * 2), 2));
      }
      g.applyMatrix4(m.matrix);
      geos.push(g);
    }
    const merged = mergeGeometries(geos, false);
    for (const g of geos) g.dispose();
    if (!merged) continue;
    const castShadow = meshes.some((m) => m.castShadow);
    for (const m of meshes) body.remove(m);
    // free the originals unless a part that stays (a leg, a weapon) shares the geometry
    const inUse = new Set<THREE.BufferGeometry>();
    body.traverse((o) => {
      const g = (o as THREE.Mesh).geometry;
      if (g) inUse.add(g);
    });
    for (const m of meshes) if (!inUse.has(m.geometry)) m.geometry.dispose();
    const out = new THREE.Mesh(merged, mat);
    out.castShadow = castShadow;
    out.receiveShadow = meshes.some((m) => m.receiveShadow);
    out.userData.mergedParts = meshes.length;
    body.add(out);
  }
}

export function createHeroModel(
  heroClass: HeroClass = 'warrior',
  equipment?: HeroEquipment,
  silhouetteHex = 0x38bdf8
): ActorVisual {
  const root = new THREE.Group();
  const body = new THREE.Group();
  // yaw, then pitch and roll in the body's own frame: leaning into a blow follows the way it faces (Phase 3)
  body.rotation.order = 'YXZ';
  const shadow = makeShadow(1.0);
  root.add(shadow, body);

  const palettes: Record<HeroClass, { primary: number; secondary: number; accent: number }> = {
    warrior: { primary: 0x6f7f91, secondary: 0x9e322a, accent: 0x38bdf8 },
    mage: { primary: 0x394779, secondary: 0x1e293b, accent: 0x60a5fa },
    rogue: { primary: 0x334155, secondary: 0x1e1b2e, accent: 0x818cf8 },
    huntress: { primary: 0x2d6a4f, secondary: 0x5c4033, accent: 0x4ade80 },
    duelist: { primary: 0x71364a, secondary: 0x334155, accent: 0xf472b6 },
    cleric: { primary: 0xe2e8f0, secondary: 0x92400e, accent: 0xfacc15 },
  };
  const pal = palettes[heroClass] ?? palettes.warrior;

  const armorTier = equipment?.armor?.tier ?? 1;
  const armorColors: Record<number, { color: number; metalness: number; roughness: number }> = {
    1: { color: pal.primary, metalness: 0.12, roughness: 0.72 },
    2: { color: 0x7c4a21, metalness: 0.18, roughness: 0.65 },
    3: { color: 0x89949f, metalness: 0.55, roughness: 0.56 },
    4: { color: 0x64707e, metalness: 0.68, roughness: 0.49 },
    5: { color: 0xb2bec7, metalness: 0.8, roughness: 0.42 },
  };
  const armorStyle = armorColors[armorTier] ?? armorColors[1];

  const primaryMat = applyRimLight(
    new THREE.MeshStandardMaterial({
      color: armorTier >= 2 ? armorStyle.color : pal.primary,
      roughness: armorStyle.roughness,
      metalness: armorStyle.metalness,
    }),
    0xbad6f2,
    0.30
  );
  const secMat = applyRimLight(
    new THREE.MeshStandardMaterial({ color: pal.secondary, roughness: 0.8 }),
    0xb0cce8,
    0.24
  );
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6be98, roughness: 0.7 });
  const steelMat = applyRimLight(
    new THREE.MeshStandardMaterial({ color: 0xaab7c2, roughness: 0.48, metalness: 0.72 }),
    0xcbe0f5,
    0.24
  );
  const accentMat = new THREE.MeshStandardMaterial({
    color: pal.accent,
    emissive: pal.accent,
    emissiveIntensity: 0.75,
    roughness: 0.25,
  });

  // Articulated legs with cuffed leather boots and knee guards
  const bootMat = sharedMat('hero_boot', () => new THREE.MeshStandardMaterial({ color: 0x3a2618, roughness: 0.86 }));
  const makeLeg = (side: number): THREE.Group => {
    const g = new THREE.Group();
    g.position.set(side * 0.105, 0.24, 0);
    const thigh = new THREE.Mesh(new SmoothCylinder(0.064, 0.056, 0.13, 8), secMat);
    thigh.position.set(0, -0.04, 0);
    const knee = new THREE.Mesh(new SmoothSphere(0.052, 8, 6), armorTier >= 2 || heroClass === 'warrior' ? steelMat : primaryMat);
    knee.position.set(0, -0.10, 0.018);
    const shin = new THREE.Mesh(new SmoothCylinder(0.056, 0.052, 0.11, 8), bootMat);
    shin.position.set(0, -0.16, 0);
    const cuff = new THREE.Mesh(new SmoothCylinder(0.064, 0.058, 0.032, 8), bootMat);
    cuff.position.set(0, -0.115, 0);
    const foot = new THREE.Mesh(new BevelBox(0.095, 0.055, 0.155), bootMat);
    foot.position.set(0, -0.215, 0.03);
    g.add(thigh, knee, shin, cuff, foot);
    return g;
  };
  const legL = makeLeg(-1);
  const legR = makeLeg(1);

  // Sculpted torso (layered chest armor, waist tassets, leather cross-strap & belt with bronze buckle)
  const torsoRadius = 0.175 + (armorTier - 1) * 0.014;
  const torso = new THREE.Mesh(new SmoothCylinder(torsoRadius * 1.15, torsoRadius * 0.86, 0.36, 12), primaryMat);
  torso.position.set(0, 0.43, 0);

  const beltMat = sharedMat('hero_belt', () => new THREE.MeshStandardMaterial({ color: 0x3b2a1c, roughness: 0.85 }));
  const buckleMat = sharedMat('hero_buckle', () => new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.35, metalness: 0.75 }));
  const belt = new THREE.Mesh(new SmoothCylinder(torsoRadius * 0.96, torsoRadius * 0.96, 0.065, 12), beltMat);
  belt.position.set(0, 0.27, 0);
  const buckle = new THREE.Mesh(new BevelBox(0.085, 0.062, 0.042), buckleMat);
  buckle.position.set(0, 0.27, torsoRadius * 0.95);
  // Diagonal leather baldric / chest strap
  const strap = new THREE.Mesh(new BevelBox(0.05, 0.38, torsoRadius * 1.98), beltMat);
  strap.position.set(0, 0.44, 0.005);
  strap.rotation.z = 0.56;

  // Articulated off-hand arm (upper arm, forearm, leather glove)
  const armL = new THREE.Group();
  armL.position.set(-torsoRadius - 0.045, 0.52, 0.01);
  armL.rotation.z = 0.22;
  const upperArmL = new THREE.Mesh(new SmoothCylinder(0.052, 0.046, 0.16, 8), primaryMat);
  upperArmL.position.set(0, -0.07, 0);
  const foreArmL = new THREE.Mesh(new SmoothCylinder(0.046, 0.04, 0.14, 8), secMat);
  foreArmL.position.set(-0.01, -0.18, 0.04);
  foreArmL.rotation.x = -0.35;
  const gloveL = new THREE.Mesh(new SmoothSphere(0.052, 8, 8), beltMat);
  gloveL.name = 'offHandGlove';
  gloveL.position.set(-0.015, -0.25, 0.075);
  armL.add(upperArmL, foreArmL, gloveL);

  // Rounded stylized head with eyes
  const head = new THREE.Mesh(new SmoothSphere(0.155, 12, 10), skinMat);
  head.position.set(0, 0.75, 0);
  const eyeMat = sharedMat('hero_eye', () => new THREE.MeshBasicMaterial({ color: 0x111827 }));
  const eyeL = new THREE.Mesh(new SmoothSphere(0.022, 6, 6), eyeMat);
  eyeL.position.set(-0.055, 0.76, 0.135);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.055;
  body.add(legL, legR, torso, belt, buckle, strap, armL, head, eyeL, eyeR);

  // Layered shoulder guards (beveled pauldrons, always visible for Vanguard)
  if (armorTier >= 2 || heroClass === 'warrior') {
    const pauldronGeo = new SmoothSphere(0.105 + (armorTier - 1) * 0.008, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65);
    const pL = new THREE.Mesh(pauldronGeo, armorTier >= 3 || heroClass === 'warrior' ? steelMat : primaryMat);
    pL.scale.set(1.08, 0.85, 1.05);
    pL.position.set(-torsoRadius - 0.035, 0.57, 0);
    pL.rotation.z = 0.25;
    const pR = pL.clone();
    pR.position.x = torsoRadius + 0.035;
    pR.rotation.z = -0.25;
    body.add(pL, pR);
  }
  if (armorTier >= 4 || heroClass === 'warrior') {
    let chestPlate: THREE.Mesh;
    if (heroClass === 'warrior') {
      const plate = new THREE.Shape();
      plate.moveTo(-torsoRadius * 0.83, 0.105);
      plate.lineTo(torsoRadius * 0.83, 0.105);
      plate.lineTo(torsoRadius * 0.97, 0.055);
      plate.lineTo(torsoRadius * 0.61, -0.087);
      plate.lineTo(0, -0.12);
      plate.lineTo(-torsoRadius * 0.61, -0.087);
      plate.lineTo(-torsoRadius * 0.97, 0.055);
      plate.closePath();
      chestPlate = part(slab(plate, 0.064, 0.012), steelMat, [0, 0.46, torsoRadius * 0.91]);
      // Shift the diagonal strap onto the raised plate instead of burying it behind it.
      strap.scale.z = 0.18;
      strap.position.z = torsoRadius * 0.91 + 0.035;
    } else {
      chestPlate = part(new SmoothCylinder(torsoRadius * 1.12, torsoRadius * 0.92, 0.24, 10, 1, false, -0.95, 1.9), steelMat, [0, 0.46, 0.025]);
    }
    const tassetL = new THREE.Mesh(new BevelBox(0.12, 0.11, 0.045), steelMat);
    tassetL.position.set(-0.10, 0.21, 0.12);
    tassetL.rotation.x = -0.15;
    const tassetR = tassetL.clone();
    tassetR.position.x = 0.10;
    body.add(chestPlate, tassetL, tassetR);
  }
  if (armorTier >= 5) {
    const plateCrown = new THREE.Mesh(new SmoothTorus(0.15, 0.025, 6, 12), buckleMat);
    plateCrown.rotation.x = Math.PI / 2;
    plateCrown.position.set(0, 0.88, 0);
    body.add(plateCrown);
  }

  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(torsoRadius + 0.09, 0.46, 0.06);
  // Articulated weapon-side arm & leather glove attached to weaponPivot
  const upperArmR = new THREE.Mesh(new SmoothCylinder(0.052, 0.046, 0.16, 8), primaryMat);
  upperArmR.position.set(-0.02, 0.02, -0.02);
  upperArmR.rotation.z = -0.18;
  const gloveR = new THREE.Mesh(new SmoothSphere(0.052, 8, 8), beltMat);
  gloveR.position.set(0, -0.05, 0.03);
  weaponPivot.add(upperArmR, gloveR);
  body.add(weaponPivot);

  const wTpl = equipment?.weapon?.templateId ?? '';
  const wLvl = equipment?.weapon?.level ?? 0;
  const aLvl = equipment?.armor?.level ?? 0;
  const weaponMat =
    wLvl >= 3
      ? new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.75, metalness: 0.85, roughness: 0.2 })
      : steelMat;

  if (wTpl) {
    if (wTpl === 'mages_staff') {
      const staff = new THREE.Mesh(new SmoothCylinder(0.03, 0.03, 0.88, 6), new THREE.MeshStandardMaterial({ color: 0x6b4423 }));
      staff.position.set(0, 0.04, 0);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), accentMat);
      orb.position.set(0, 0.5, 0);
      weaponPivot.add(staff, orb);
    } else if (wTpl.includes('dagger') || wTpl.includes('dirk') || wTpl.includes('sai')) {
      const blade = new THREE.Mesh(centredBlade(0.28, 0.05, 0.016), weaponMat);
      blade.position.set(0, 0.04, 0.06);
      blade.rotation.x = 0.8;
      weaponPivot.add(blade);
    } else if (wTpl.includes('greatsword') || wTpl.includes('longsword') || wTpl.includes('runic_blade')) {
      const isGreat = wTpl.includes('greatsword');
      const blade = new THREE.Mesh(centredBlade(isGreat ? 0.76 : 0.58, isGreat ? 0.1 : 0.07, 0.022), weaponMat);
      blade.position.set(0, isGreat ? 0.28 : 0.2, 0.05);
      blade.rotation.x = 0.5;
      const guard = new THREE.Mesh(new BevelBox(0.22, 0.045, 0.07), secMat);
      guard.position.set(0, -0.02, 0.04);
      weaponPivot.add(blade, guard);
    } else if (wTpl.includes('axe') || wTpl.includes('hammer') || wTpl.includes('mace') || wTpl.includes('flail') || wTpl.includes('cudgel')) {
      const haft = new THREE.Mesh(new SmoothCylinder(0.03, 0.03, 0.58, 6), new THREE.MeshStandardMaterial({ color: 0x78350f }));
      haft.position.set(0, 0.14, 0.04);
      haft.rotation.x = 0.55;
      const headW = new THREE.Mesh(new BevelBox(0.2, 0.16, 0.12), weaponMat);
      headW.position.set(0, 0.34, 0.16);
      weaponPivot.add(haft, headW);
    } else if (wTpl.includes('spear') || wTpl.includes('glaive')) {
      const pole = new THREE.Mesh(new SmoothCylinder(0.025, 0.025, 0.96, 6), new THREE.MeshStandardMaterial({ color: 0x78350f }));
      pole.position.set(0, 0.2, 0.04);
      pole.rotation.x = 0.45;
      const tip = new THREE.Mesh(new SmoothCone(0.065, 0.22, 4), weaponMat);
      tip.position.set(0, 0.62, 0.26);
      tip.rotation.x = 0.45;
      weaponPivot.add(pole, tip);
    } else {
      const blade = new THREE.Mesh(centredBlade(0.46, 0.06, 0.02), weaponMat);
      blade.position.set(0, 0.16, 0.04);
      blade.rotation.x = 0.55;
      weaponPivot.add(blade);
    }
  }

  let shieldPivot: THREE.Group | undefined;
  if (heroClass === 'warrior') {
    const helm = new THREE.Mesh(new SmoothSphere(0.178, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.68), steelMat);
    helm.position.set(0, 0.78, 0);
    // A thick brow band wrapped around the front of the dome (lathe arc centred on +z), so it stays visible when the
    // helmet is only a few pixels tall without jutting out sideways like a flat plank.
    const browRim = part(lathe([[0.169, 0.79], [0.197, 0.797], [0.195, 0.826], [0.166, 0.834], [0.169, 0.79]], 14, -1.05, 2.1), buckleMat);
    const visor = new THREE.Mesh(new BevelBox(0.22, 0.042, 0.07), sharedMat('visor_slit', () => new THREE.MeshBasicMaterial({ color: 0x0f172a })));
    visor.position.set(0, 0.77, 0.145);
    const cheekL = new THREE.Mesh(new BevelBox(0.055, 0.11, 0.11), steelMat);
    cheekL.position.set(-0.14, 0.70, 0.04);
    const cheekR = cheekL.clone();
    cheekR.position.x = 0.14;
    // Sculpted decorative crest plume
    const crestBase = new THREE.Mesh(new BevelBox(0.042, 0.06, 0.24), buckleMat);
    crestBase.position.set(0, 0.945, -0.02);
    const crestPlume = new THREE.Mesh(new SmoothCylinder(0.022, 0.055, 0.24, 8), secMat);
    crestPlume.scale.set(0.6, 1.0, 1.35);
    crestPlume.rotation.x = -0.62;
    crestPlume.position.set(0, 1.01, -0.08);
    const cape = new THREE.Mesh(new SmoothCylinder(0.17, 0.26, 0.44, 8, 1, true, Math.PI * 0.65, Math.PI * 0.7), secMat);
    cape.material = secMat.clone();
    (cape.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    cape.position.set(0, 0.39, -0.04);
    if (!wTpl) {
      // Properly proportioned tapered sword with pommel, grip, crossguard, and blade
      const swordGroup = new THREE.Group();
      swordGroup.position.set(0, -0.04, 0.04);
      swordGroup.rotation.x = 0.52;
      const pommel = new THREE.Mesh(new SmoothSphere(0.032, 8, 6), buckleMat);
      pommel.position.set(0, -0.10, 0);
      const grip = new THREE.Mesh(new SmoothCylinder(0.022, 0.024, 0.12, 8), beltMat);
      grip.position.set(0, -0.03, 0);
      const guard = new THREE.Mesh(new BevelBox(0.19, 0.032, 0.045), buckleMat);
      guard.position.set(0, 0.035, 0);
      const blade = new THREE.Mesh(new SmoothCylinder(0.008, 0.042, 0.50, 4), weaponMat);
      blade.scale.set(1.2, 1.0, 0.38);
      blade.position.set(0, 0.29, 0);
      swordGroup.add(pommel, grip, guard, blade);
      weaponPivot.add(swordGroup);
    }
    // Cant the shield upward and outward so the rim and crest read from the dungeon camera.
    shieldPivot = new THREE.Group();
    shieldPivot.position.set(-0.31, 0.42, 0.20);
    shieldPivot.rotation.set(-0.32, -0.54, -0.14);

    const outline = new THREE.Shape();
    outline.moveTo(-0.205, 0.165);
    outline.lineTo(-0.17, 0.205);
    outline.lineTo(0.17, 0.205);
    outline.lineTo(0.205, 0.165);
    outline.lineTo(0.194, -0.022);
    outline.lineTo(0.125, -0.145);
    outline.lineTo(0, -0.235);
    outline.lineTo(-0.125, -0.145);
    outline.lineTo(-0.194, -0.022);
    outline.closePath();

    const rim = new THREE.Mesh(new THREE.ExtrudeGeometry(outline, {
      depth: 0.048,
      bevelSize: 0.016,
      bevelThickness: 0.014,
      bevelSegments: 2,
    }), steelMat);
    const face = new THREE.Mesh(new THREE.ShapeGeometry(outline), secMat);
    face.scale.set(0.84, 0.85, 1);
    // The beveled rim's front cap reaches z=0.062. Keep the inset clear of it
    // so the two surfaces do not compete for the same depth-buffer values.
    face.position.z = 0.068;

    const boss = new THREE.Mesh(new THREE.OctahedronGeometry(0.095), buckleMat);
    boss.scale.set(0.80, 1.18, 0.42);
    boss.position.set(0, 0.038, 0.066);
    const seal = new THREE.Mesh(new THREE.OctahedronGeometry(0.061), accentMat);
    seal.scale.set(0.68, 1.10, 0.40);
    seal.position.set(0, 0.038, 0.094);
    shieldPivot.add(rim, face, boss, seal);

    const rivetGeometry = new THREE.IcosahedronGeometry(0.017);
    for (const [x, y] of [[-0.125, 0.135], [0.125, 0.135], [0, -0.155]]) {
      const rivet = new THREE.Mesh(rivetGeometry, steelMat);
      rivet.position.set(x, y, 0.064);
      shieldPivot.add(rivet);
    }
    mergeStaticParts(shieldPivot);
    body.add(helm, browRim, visor, cheekL, cheekR, crestBase, crestPlume, cape, shieldPivot);
  } else if (heroClass === 'mage') {
    // Detailed Runecaster: layered fabric robes with cloth folds, embroidered stole, flared sleeves,
    // shaped crooked wizard hat with arcane clasp, hip belt with scroll pouch & vial, ornate crystal staff.
    const robeTrimMat = sharedMat('mage_trim', () => new THREE.MeshStandardMaterial({
      color: 0xd4a44a,
      roughness: 0.42,
      metalness: 0.58,
    }));
    const robeInnerMat = sharedMat('mage_inner', () => new THREE.MeshStandardMaterial({
      color: 0x1e2640,
      roughness: 0.85,
    }));
    const leatherMat = sharedMat('mage_leather', () => new THREE.MeshStandardMaterial({
      color: 0x4e3222,
      roughness: 0.82,
    }));

    // Shaped wizard hat with wide curved brim, embroidered band, clasp, and bent tip
    const hatBrim = new THREE.Mesh(new SmoothCylinder(0.27, 0.31, 0.036, 14), primaryMat);
    hatBrim.position.set(0, 0.85, 0);
    hatBrim.rotation.x = 0.06;
    const hatBand = new THREE.Mesh(new SmoothTorus(0.165, 0.024, 6, 14), robeTrimMat);
    hatBand.rotation.x = Math.PI / 2;
    hatBand.position.set(0, 0.88, 0);
    const hatClasp = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), accentMat);
    hatClasp.position.set(0, 0.885, 0.175);
    const hatCone = new THREE.Mesh(new SmoothCone(0.17, 0.32, 12), primaryMat);
    hatCone.position.set(0, 1.03, -0.02);
    hatCone.rotation.x = -0.14;
    const hatTip = new THREE.Mesh(new SmoothCone(0.072, 0.19, 8), primaryMat);
    hatTip.position.set(0.04, 1.21, -0.09);
    hatTip.rotation.set(-0.55, 0, -0.25);

    // Layered draped robe skirt + vertical cloth folds + gold hem trim
    const robeInner = new THREE.Mesh(new SmoothCylinder(0.145, 0.22, 0.30, 12), robeInnerMat);
    robeInner.position.set(0, 0.16, 0);
    const robeSkirt = new THREE.Mesh(new SmoothCylinder(0.165, 0.265, 0.28, 12), primaryMat);
    robeSkirt.position.set(0, 0.17, 0);
    const robeHem = new THREE.Mesh(new SmoothTorus(0.258, 0.014, 6, 16), robeTrimMat);
    robeHem.rotation.x = Math.PI / 2;
    robeHem.position.set(0, 0.04, 0);
    // Subtle sculpted cloth folds around the skirt
    for (let f = 0; f < 5; f++) {
      const ang = (f / 5) * Math.PI * 2 + 0.3;
      const fold = new THREE.Mesh(new SmoothCylinder(0.02, 0.032, 0.26, 6), primaryMat);
      fold.position.set(Math.sin(ang) * 0.19, 0.16, Math.cos(ang) * 0.19);
      body.add(fold);
    }

    // Embroidered arcane stole/tabard down the front + shoulder mantle
    const stole = new THREE.Mesh(new BevelBox(0.11, 0.44, 0.03), robeTrimMat);
    stole.position.set(0, 0.31, 0.165);
    const mantle = new THREE.Mesh(new SmoothCylinder(0.19, 0.245, 0.13, 12), secMat);
    mantle.position.set(0, 0.61, 0);
    const mantleTrim = new THREE.Mesh(new SmoothTorus(0.24, 0.012, 6, 14), robeTrimMat);
    mantleTrim.rotation.x = Math.PI / 2;
    mantleTrim.position.set(0, 0.55, 0);

    // Flared wizard sleeves
    for (const sx of [-1, 1]) {
      const sleeve = new THREE.Mesh(new SmoothCone(0.085, 0.20, 8), primaryMat);
      sleeve.position.set(sx * 0.24, 0.44, 0.04);
      sleeve.rotation.z = sx * 0.28;
      const cuff = new THREE.Mesh(new SmoothTorus(0.078, 0.011, 5, 10), robeTrimMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(sx * 0.26, 0.35, 0.04);
      if (sx > 0) {
        // Keep the weapon-side sleeve with the arm as its pivot animates.
        sleeve.position.sub(weaponPivot.position);
        cuff.position.sub(weaponPivot.position);
        weaponPivot.add(sleeve, cuff);
      } else {
        body.add(sleeve, cuff);
      }
    }

    // Belt with arcane scroll pouch & mana vial
    const sashBelt = new THREE.Mesh(new SmoothTorus(0.165, 0.024, 6, 12), leatherMat);
    sashBelt.rotation.x = Math.PI / 2;
    sashBelt.position.set(0, 0.34, 0);
    const hipVial = new THREE.Mesh(new SmoothCylinder(0.025, 0.028, 0.085, 7), accentMat);
    hipVial.position.set(-0.17, 0.28, 0.06);
    const hipPouch = new THREE.Mesh(new BevelBox(0.07, 0.09, 0.05), leatherMat);
    hipPouch.position.set(0.17, 0.28, 0.05);

    if (!wTpl) {
      const staff = new THREE.Mesh(
        new SmoothCylinder(0.024, 0.032, 0.96, 8),
        sharedMat('mage_staff', () => new THREE.MeshStandardMaterial({ color: 0x5c3a1e, roughness: 0.82 }))
      );
      staff.position.set(0, 0.06, 0);
      const ferrule = new THREE.Mesh(new SmoothCylinder(0.036, 0.03, 0.09, 8), robeTrimMat);
      ferrule.position.set(0, 0.46, 0);
      const prongL = new THREE.Mesh(new BevelBox(0.018, 0.14, 0.018), robeTrimMat);
      prongL.position.set(-0.055, 0.54, 0);
      prongL.rotation.z = 0.26;
      const prongR = prongL.clone();
      prongR.position.x = 0.055;
      prongR.rotation.z = -0.26;
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.092, 0), accentMat);
      orb.position.set(0, 0.57, 0);
      const ring = new THREE.Mesh(new SmoothTorus(0.125, 0.014, 6, 14), robeTrimMat);
      ring.position.set(0, 0.57, 0);
      ring.rotation.x = 0.65;
      weaponPivot.add(staff, ferrule, prongL, prongR, orb, ring);
    }
    body.add(
      hatBrim,
      hatBand,
      hatClasp,
      hatCone,
      hatTip,
      robeInner,
      robeSkirt,
      robeHem,
      stole,
      mantle,
      mantleTrim,
      sashBelt,
      hipVial,
      hipPouch
    );
  } else if (heroClass === 'rogue') {
    // hood open at the front (sphere phi runs from -x through +z), so the face and eyes show
    const hood = new THREE.Mesh(new SmoothSphere(0.185, 20, 14, Math.PI / 2 + 0.62, Math.PI * 2 - 1.24, 0, Math.PI * 0.82), primaryMat);
    hood.scale.set(1.02, 1.0, 1.12);
    hood.position.set(0, 0.77, -0.03);
    const mask = new THREE.Mesh(new SmoothSphere(0.158, 18, 10, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.52, Math.PI * 0.3), secMat);
    mask.position.set(0, 0.75, 0.005);
    body.add(mask);
    const cowl = new THREE.Mesh(new SmoothCone(0.13, 0.24, 8), primaryMat);
    cowl.rotation.x = -0.85;
    cowl.position.set(0, 0.76, -0.17);
    const cape = new THREE.Mesh(new SmoothCylinder(0.17, 0.26, 0.48, 8, 1, true, Math.PI * 0.6, Math.PI * 0.8), secMat);
    cape.material = secMat.clone();
    (cape.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    cape.position.set(0, 0.36, -0.03);
    if (!wTpl) {
      const daggerR = new THREE.Mesh(new SmoothCone(0.04, 0.32, 4), weaponMat);
      daggerR.position.set(0, 0.06, 0.08);
      daggerR.rotation.x = 0.85;
      weaponPivot.add(daggerR);
    }
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), accentMat);
    gem.position.set(0, 0.52, 0.16);
    body.add(hood, cowl, cape, gem);
  } else if (heroClass === 'huntress') {
    // Armor changes the torso material; the cloth hood keeps the huntress's recognizable green.
    const hoodMat = applyRimLight(new THREE.MeshStandardMaterial({ color: pal.primary, roughness: 0.85 }), 0xbad6f2, 0.30);
    const hood = new THREE.Mesh(new SmoothSphere(0.18, 20, 14, Math.PI / 2 + 0.7, Math.PI * 2 - 1.4, 0, Math.PI * 0.72), hoodMat);
    hood.position.set(0, 0.77, -0.02);
    const hoodTip = new THREE.Mesh(new SmoothCone(0.07, 0.16, 12), hoodMat);
    hoodTip.position.set(0, 0.8, -0.2);
    hoodTip.rotation.x = -1.9;
    body.add(hoodTip);
    // recurve bow: limbs bowed forward, leather grip, a string
    const bowWood = sharedMat('hero_bow', () => new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.6 }));
    // The grip belongs at the off-hand glove, including when armor changes the arm's offset.
    const bowGroup = new THREE.Group();
    bowGroup.name = 'huntressBow';
    bowGroup.position.copy(gloveL.position);
    armL.add(bowGroup);
    const bowPts: V3[] = [[0, 0.224, -0.12], [0, 0.14, -0.03], [0, 0, 0], [0, -0.14, -0.03], [0, -0.224, -0.12]];
    for (let i = 0; i < 4; i++) bowGroup.add(limb(bowWood, bowPts[i], bowPts[i + 1], i === 0 || i === 3 ? 0.012 : 0.02, 0.02));
    for (const t of [bowPts[0], bowPts[4]]) bowGroup.add(part(new SmoothSphere(0.016, 8, 6), accentMat, t));
    bowGroup.add(limb(sharedMat('hero_bowstring', () => new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.5 })), bowPts[0], bowPts[4], 0.004, 0.004, 5));
    const bow = new THREE.Mesh(new SmoothCylinder(0.026, 0.026, 0.09, 12), beltMat);
    bowGroup.add(bow);
    mergeStaticParts(bowGroup);
    const quiver = new THREE.Mesh(new SmoothCylinder(0.06, 0.05, 0.36, 8), secMat);
    quiver.position.set(0.11, 0.48, -0.18);
    quiver.rotation.z = -0.35;
    const fletch = new THREE.Mesh(new SmoothCone(0.05, 0.09, 6), accentMat);
    fletch.position.set(0.18, 0.66, -0.18);
    fletch.rotation.z = -0.35;
    body.add(hood, quiver, fletch);
  } else if (heroClass === 'duelist') {
    const cap = new THREE.Mesh(new SmoothCylinder(0.19, 0.22, 0.11, 10), primaryMat);
    cap.position.set(0, 0.86, 0);
    const feather = new THREE.Mesh(new SmoothCone(0.045, 0.28, 6), accentMat);
    feather.position.set(-0.15, 0.99, -0.04);
    feather.rotation.z = 0.35;
    const cape = new THREE.Mesh(new SmoothCylinder(0.16, 0.24, 0.44, 8, 1, true, Math.PI * 0.65, Math.PI * 0.7), primaryMat);
    cape.material = primaryMat.clone();
    (cape.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    cape.position.set(0, 0.38, -0.04);
    if (!wTpl) {
      const rapier = new THREE.Mesh(new SmoothCylinder(0.015, 0.022, 0.58, 6), weaponMat);
      rapier.position.set(0, 0.12, 0.1);
      rapier.rotation.x = 0.75;
      const basket = new THREE.Mesh(new SmoothSphere(0.065, 8, 6), buckleMat);
      basket.position.set(0, -0.05, 0.02);
      weaponPivot.add(rapier, basket);
    }
    body.add(cap, feather, cape);
  } else {
    const mitre = new THREE.Mesh(new SmoothCone(0.165, 0.32, 8), primaryMat);
    mitre.position.set(0, 0.99, 0);
    const halo = new THREE.Mesh(new SmoothTorus(0.16, 0.016, 6, 14), accentMat);
    halo.position.set(0, 0.92, -0.1);
    const tome = new THREE.Mesh(new BevelBox(0.16, 0.22, 0.055), accentMat);
    tome.position.set(-0.26, 0.44, 0.12);
    if (!wTpl) {
      const cudgel = new THREE.Mesh(new SmoothCylinder(0.032, 0.025, 0.46, 6), secMat);
      cudgel.position.set(0, 0.08, 0.04);
      cudgel.rotation.x = 0.55;
      const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), accentMat);
      lantern.position.set(0, 0.3, 0.17);
      weaponPivot.add(cudgel, lantern);
    }
    body.add(mitre, halo, tome);
  }

  let upgradeGlow: THREE.Mesh | undefined;
  if (wLvl >= 3 || aLvl >= 3) {
    upgradeGlow = sigilDecal('upgrade', 0xe8c169, 0.46, 0.55);
    upgradeGlow.rotation.x = -Math.PI / 2;
    upgradeGlow.position.y = 0.055;
    root.add(upgradeGlow);
  }

  // Subtle translucent Fresnel energy barrier (shown only when magical shielding/warding is active)
  const shieldBarrier = new THREE.Mesh(
    new SmoothSphere(0.56, 20, 16),
    new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(silhouetteHex) },
        uTime: { value: 0 },
        // Phase 3: fades in/out instead of popping, and flares briefly where a blow is turned aside
        uFade: { value: 0 },
        uFlare: { value: 0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying vec3 vLocal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vLocal = position;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }`,
      // A warding shimmer rather than a glass bubble: only the silhouette edge glows, broken into slow rising
      // runic bands, fading out toward the feet so it never paints a disc on the floor
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uTime;
        uniform float uFade;
        uniform float uFlare;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying vec3 vLocal;
        void main() {
          float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPos))), 3.6);
          // a few thin runic threads drifting upward rather than a glassy bubble
          float bands = 0.35 + 0.65 * smoothstep(0.82, 1.0, sin(vLocal.y * 30.0 - uTime * 1.2 + atan(vLocal.x, vLocal.z) * 3.0));
          float foot = smoothstep(-0.45, -0.05, vLocal.y);
          float pulse = 0.92 + 0.08 * sin(uTime * 1.8);
          float alpha = fresnel * (0.16 + uFlare * 0.5) * bands * foot * pulse * uFade;
          vec3 col = mix(uColor, vec3(1.0, 0.9, 0.72), 0.45 + uFlare * 0.4);
          gl_FragColor = vec4(col * (0.85 + fresnel * 0.4), alpha);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
    })
  );
  shieldBarrier.position.set(0, 0.52, 0);
  shieldBarrier.scale.set(0.86, 1.1, 0.86);
  shieldBarrier.visible = false;
  root.add(shieldBarrier);

  const statusRing = sigilDecal('status', 0xf97316, 0.4, 0.78);
  statusRing.rotation.x = -Math.PI / 2;
  statusRing.position.y = 0.62; // Reserve the ground plane for tile hazards.
  statusRing.visible = false;
  root.add(statusRing);
  mergeStaticParts(body, [legL, legR, weaponPivot, shieldPivot]);

  finishModel(root);
  return {
    root,
    body,
    shadow,
    leftLeg: legL,
    rightLeg: legR,
    weaponPivot,
    shieldPivot,
    shieldBarrier,
    statusRing,
    upgradeGlow,
    hitFlash: 0,
    lunge: { dx: 0, dz: 0, t: 0 },
    baseScale: 1,
    kind: heroClass,
  };
}

/** Rescue-quest prisoner (polish plan phase 4): a kneeling figure in iron shackles chained to a floor ring. */
export function createPrisonerMesh(): THREE.Group {
  const g = new THREE.Group();
  const cloth = new THREE.MeshStandardMaterial({ color: 0x8b7d6b, roughness: 0.95 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xd6b08c, roughness: 0.8 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x52525b, metalness: 0.75, roughness: 0.45 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.2, 4, 8), cloth);
  torso.position.set(0, 0.3, 0);
  torso.rotation.x = 0.35;
  const head = new THREE.Mesh(new SmoothSphere(0.1, 10, 8), skin);
  head.position.set(0, 0.52, 0.07);
  const legs = new THREE.Mesh(new BevelBox(0.24, 0.1, 0.26), cloth);
  legs.position.set(0, 0.07, -0.02);
  const cuffL = new THREE.Mesh(new SmoothTorus(0.045, 0.014, 5, 10), iron);
  cuffL.position.set(-0.08, 0.26, 0.14);
  const cuffR = cuffL.clone();
  cuffR.position.x = 0.08;
  const post = new THREE.Mesh(new SmoothCylinder(0.03, 0.04, 0.5, 6), iron);
  post.position.set(0.26, 0.25, -0.12);
  const chain = new THREE.Mesh(new SmoothCylinder(0.012, 0.012, 0.32, 4), iron);
  chain.position.set(0.17, 0.27, 0.02);
  chain.rotation.z = 1.1;
  g.add(torso, head, legs, cuffL, cuffR, post, chain);
  return finishModel(g);
}

export function createSadGhostMesh(): THREE.Group {
  const g = new THREE.Group();
  const ghostMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    emissive: 0x94a3b8,
    emissiveIntensity: 0.7,
    transparent: true,
    opacity: 0.65,
    roughness: 0.2,
  });
  const shroud = new THREE.Mesh(new SmoothCone(0.26, 0.72, 8), ghostMat);
  shroud.position.y = 0.46;
  const head = new THREE.Mesh(new SmoothSphere(0.16, 10, 10), ghostMat);
  head.position.y = 0.84;
  g.add(shroud, head);
  return finishModel(g);
}

/**
 * Stylized low-poly 3D enemy models tailored to each Sewer species + Mire Sovereign Boss.
 */
const ENEMY_PALETTES = new Map<string, { main: THREE.MeshStandardMaterial; accent: THREE.MeshStandardMaterial }>();

export function createEnemyModel(enemy: Enemy): ActorVisual {
  const root = new THREE.Group();
  const body = new THREE.Group();
  body.rotation.order = 'YXZ';
  const shadow = makeShadow(enemy.isBoss ? 1.55 : 0.85);
  root.add(shadow, body);
  const wardenAura = enemy.kind === 'brimstone_warden' ? createWardenAura() : undefined;
  if (wardenAura) root.add(wardenAura);

  // One main and one accent material per monster kind and palette, shared by every monster of that kind (#2588 item 2)
  const palKey = `${enemy.kind}|${enemy.color}|${enemy.accentColor}`;
  let pal = ENEMY_PALETTES.get(palKey);
  if (!pal) {
    pal = {
      main: applyRimLight(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(enemy.color),
          roughness: enemy.kind === 'slime' || enemy.kind === 'mire_sovereign' ? 0.25 : 0.78,
          metalness: enemy.kind === 'crab' ? 0.25 : 0.05,
          transparent: enemy.kind === 'slime',
          opacity: enemy.kind === 'slime' ? 0.86 : 1.0,
        }),
        enemy.isBoss ? 0xffb88c : 0x9ec0e6,
        enemy.isBoss ? 0.44 : 0.32
      ),
      accent: applyRimLight(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(enemy.accentColor),
          emissive: enemy.kind === 'mire_sovereign' || enemy.kind === 'fetid_rat' ? new THREE.Color(enemy.accentColor) : new THREE.Color(0x000000),
          emissiveIntensity: enemy.kind === 'mire_sovereign' ? 0.9 : 0.35,
          roughness: 0.5,
        }),
        0xb4d2f0,
        0.24
      ),
    };
    pal.main.userData.shared = true;
    pal.accent.userData.shared = true;
    ENEMY_PALETTES.set(palKey, pal);
  }
  const mainMat = pal.main;
  const accentMat = pal.accent;

  if (buildMonster({ body, main: mainMat, accent: accentMat, enemy })) {
    // sculpted model (monsterModels.ts)
  } else if (enemy.kind === 'rat' || enemy.kind === 'albino_rat' || enemy.kind === 'fetid_rat') {
    // Detailed hunched dungeon rat: sculpted haunches, curved spine, articulated paws, snout with incisors, cupped ears, sinuous tail
    const furDark = sharedMat(`rat_dark_${enemy.kind}`, () => new THREE.MeshStandardMaterial({
      color: new THREE.Color(enemy.color).multiplyScalar(0.76),
      roughness: 0.88,
    }));
    const toothMat = sharedMat('beast_tooth', () => new THREE.MeshStandardMaterial({ color: 0xf8f3e3, roughness: 0.35 }));
    const eyeMat = sharedMat('rat_eye', () => new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 0.9,
      roughness: 0.2,
    }));

    const haunch = new THREE.Mesh(new SmoothSphere(0.18, 10, 8), mainMat);
    haunch.scale.set(1.08, 1.04, 1.15);
    haunch.position.set(0, 0.204, -0.09);
    const chest = new THREE.Mesh(new SmoothSphere(0.15, 10, 8), mainMat);
    chest.scale.set(0.88, 0.78, 1.05);
    chest.position.set(0, 0.16, 0.1);
    const spineRidge = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.18, 4, 8), furDark);
    spineRidge.rotation.x = Math.PI / 2 - 0.12;
    spineRidge.position.set(0, 0.327, -0.047);

    const head = new THREE.Mesh(new SmoothSphere(0.115, 10, 8), mainMat);
    head.scale.set(0.88, 0.74, 1.24);
    head.position.set(0, 0.20, 0.26);
    const snout = new THREE.Mesh(new SmoothCone(0.083, 0.20, 6), mainMat);
    snout.rotation.x = Math.PI / 2 + 0.08;
    snout.position.set(0, 0.19, 0.4);
    const nose = new THREE.Mesh(new SmoothSphere(0.026, 6, 6), accentMat);
    nose.position.set(0, 0.185, 0.485);
    // Visible incisors
    const fangL = new THREE.Mesh(new SmoothCone(0.013, 0.045, 4), toothMat);
    fangL.rotation.x = Math.PI;
    fangL.position.set(-0.018, 0.14, 0.42);
    const fangR = fangL.clone();
    fangR.position.x = 0.018;

    const earL = new THREE.Mesh(new SmoothCylinder(0.068, 0.056, 0.022, 8), accentMat);
    earL.rotation.set(Math.PI / 2 - 0.35, 0.15, 0.34);
    earL.position.set(-0.095, 0.31, 0.22);
    const earR = earL.clone();
    earR.position.x = 0.095;
    earR.rotation.y = -0.15;
    earR.rotation.z = -0.34;

    const eyeL = new THREE.Mesh(new SmoothSphere(0.022, 6, 6), eyeMat);
    eyeL.position.set(-0.058, 0.24, 0.33);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.058;

    // Articulated legs + clawed paws
    const legGeo = new SmoothCylinder(0.028, 0.022, 0.11, 6);
    const pawGeo = new BevelBox(0.052, 0.024, 0.085);
    for (const sx of [-1, 1]) {
      const fLeg = new THREE.Mesh(legGeo, furDark);
      fLeg.position.set(sx * 0.11, 0.08, 0.15);
      fLeg.rotation.x = 0.2;
      const fPaw = new THREE.Mesh(pawGeo, accentMat);
      fPaw.position.set(sx * 0.11, 0.018, 0.18);
      const bLeg = new THREE.Mesh(legGeo, furDark);
      bLeg.position.set(sx * 0.13, 0.09, -0.14);
      bLeg.rotation.x = -0.35;
      const bPaw = new THREE.Mesh(pawGeo, accentMat);
      bPaw.position.set(sx * 0.13, 0.018, -0.11);
      body.add(fLeg, fPaw, bLeg, bPaw);
    }

    // Three-segment tail curling off to one side (whiskers dropped: too thin to read at play size).
    const tail1 = limb(accentMat, [0, 0.16, -0.255], [0.035, 0.095, -0.415], 0.029, 0.018, 6);
    const tail2 = limb(accentMat, [0.035, 0.095, -0.415], [0.135, 0.096, -0.54], 0.019, 0.012, 6);
    const tail3 = limb(accentMat, [0.135, 0.096, -0.54], [0.25, 0.145, -0.596], 0.013, 0.004, 5);

    if (enemy.kind === 'fetid_rat') {
      // Toxic pustules along the back
      for (const [px, py, pz, r] of [[-0.07, 0.29, -0.06, 0.045], [0.08, 0.27, 0.04, 0.038], [0, 0.3, -0.14, 0.04]]) {
        const pustule = new THREE.Mesh(new SmoothSphere(r, 7, 6), accentMat);
        pustule.position.set(px, py, pz);
        body.add(pustule);
      }
    }
    body.add(haunch, chest, spineRidge, head, snout, nose, fangL, fangR, earL, earR, eyeL, eyeR, tail1, tail2, tail3);
  } else if (enemy.kind === 'gnoll') {
    // Scavenger Hound: lean, dangerous quadruped dungeon beast with four articulated legs,
    // curved spine, bristling scruff, recognizable canine head, swept ears, bared fangs, and curved tail.
    const coatDark = sharedMat('hound_dark', () => new THREE.MeshStandardMaterial({
      color: new THREE.Color(enemy.color).multiplyScalar(0.68),
      roughness: 0.85,
    }));
    const leatherMat = sharedMat('hound_collar', () => new THREE.MeshStandardMaterial({
      color: 0x3f2617,
      roughness: 0.88,
    }));
    const studMat = sharedMat('hound_stud', () => new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.72,
      roughness: 0.35,
    }));
    const toothMat = sharedMat('beast_tooth', () => new THREE.MeshStandardMaterial({
      color: 0xf8f3e3,
      roughness: 0.32,
    }));
    const noseMat = sharedMat('hound_nose', () => new THREE.MeshStandardMaterial({
      color: 0x1c1917,
      roughness: 0.45,
    }));
    const eyeMat = sharedMat('hound_eye', () => new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 1.15,
      roughness: 0.18,
    }));

    // Curved quadruped torso: deep muscular chest, narrow tucked flank, coiled hindquarters
    const ribcage = new THREE.Mesh(new SmoothSphere(0.175, 10, 8), mainMat);
    ribcage.scale.set(0.86, 0.96, 1.25);
    ribcage.position.set(0, 0.39, 0.14);

    const waist = new THREE.Mesh(new SmoothCylinder(0.11, 0.135, 0.24, 8), mainMat);
    waist.rotation.x = Math.PI / 2 + 0.12;
    waist.position.set(0, 0.36, -0.05);

    const haunches = new THREE.Mesh(new SmoothSphere(0.145, 10, 8), mainMat);
    haunches.scale.set(0.88, 0.92, 1.18);
    haunches.position.set(0, 0.37, -0.2);

    // Bristling dorsal scruff / mane ridge along the curved spine
    for (let i = 0; i < 4; i++) {
      const tuft = new THREE.Mesh(new SmoothCone(0.045 - i * 0.005, 0.12 - i * 0.012, 5), coatDark);
      tuft.position.set(0, 0.54 - i * 0.028, 0.24 - i * 0.12);
      tuft.rotation.x = -0.55 - i * 0.08;
      body.add(tuft);
    }

    // Muscular neck + spiked scavenger collar
    const neck = new THREE.Mesh(new SmoothCylinder(0.095, 0.125, 0.22, 8), mainMat);
    neck.rotation.x = 0.58;
    neck.position.set(0, 0.47, 0.29);

    const collar = new THREE.Mesh(new SmoothTorus(0.11, 0.024, 6, 12), leatherMat);
    collar.rotation.x = Math.PI / 2 - 0.58;
    collar.position.set(0, 0.47, 0.29);
    body.add(collar);
    for (let s = 0; s < 5; s++) {
      const ang = (s / 5) * Math.PI * 2;
      const stud = new THREE.Mesh(new SmoothCone(0.014, 0.032, 4), studMat);
      stud.position.set(Math.cos(ang) * 0.125, 0.47 + Math.sin(ang) * 0.06, 0.29 + Math.sin(ang) * 0.09);
      stud.rotation.z = -ang + Math.PI / 2;
      body.add(stud);
    }

    // Recognizable canine head: skull, brow ridge, elongated upper muzzle, open lower jaw, bared fangs, nose, ears, glowing eyes
    const skull = new THREE.Mesh(new SmoothSphere(0.12, 10, 8), mainMat);
    skull.scale.set(0.92, 0.88, 1.12);
    skull.position.set(0, 0.55, 0.39);

    const upperMuzzle = new THREE.Mesh(new BevelBox(0.11, 0.085, 0.19), mainMat);
    upperMuzzle.position.set(0, 0.525, 0.53);
    upperMuzzle.rotation.x = 0.08;

    const lowerJaw = new THREE.Mesh(new BevelBox(0.088, 0.042, 0.16), coatDark);
    lowerJaw.position.set(0, 0.455, 0.515);
    lowerJaw.rotation.x = 0.26;

    const nose = new THREE.Mesh(new BevelBox(0.05, 0.04, 0.04), noseMat);
    nose.position.set(0, 0.54, 0.625);

    // Bared canine fangs (upper & lower)
    for (const sx of [-1, 1]) {
      const upperFang = new THREE.Mesh(new SmoothCone(0.014, 0.052, 4), toothMat);
      upperFang.rotation.x = Math.PI;
      upperFang.position.set(sx * 0.036, 0.475, 0.585);
      const lowerFang = new THREE.Mesh(new SmoothCone(0.011, 0.038, 4), toothMat);
      lowerFang.position.set(sx * 0.028, 0.472, 0.56);
      body.add(upperFang, lowerFang);
    }

    // Swept-back pointed ears
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new SmoothCone(0.048, 0.16, 5), coatDark);
      ear.position.set(sx * 0.082, 0.66, 0.35);
      ear.rotation.set(-0.35, 0, -sx * 0.28);
      const earInner = new THREE.Mesh(new SmoothCone(0.026, 0.1, 4), accentMat);
      earInner.position.set(sx * 0.082, 0.65, 0.37);
      earInner.rotation.set(-0.3, 0, -sx * 0.28);
      body.add(ear, earInner);
    }

    // Fierce predator eyes
    const eyeL = new THREE.Mesh(new SmoothSphere(0.024, 6, 6), eyeMat);
    eyeL.position.set(-0.062, 0.58, 0.47);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.062;

    // Four articulated legs (shoulder/thigh -> knee/hock -> shin -> clawed paw)
    for (const sx of [-1, 1]) {
      // Front leg (lean, braced forward)
      const fShoulder = new THREE.Mesh(new SmoothCylinder(0.048, 0.036, 0.18, 6), mainMat);
      fShoulder.position.set(sx * 0.125, 0.29, 0.21);
      fShoulder.rotation.x = -0.18;
      const fKnee = new THREE.Mesh(new SmoothSphere(0.036, 6, 6), coatDark);
      fKnee.position.set(sx * 0.125, 0.2, 0.19);
      const fShin = new THREE.Mesh(new SmoothCylinder(0.032, 0.026, 0.18, 6), coatDark);
      fShin.position.set(sx * 0.125, 0.11, 0.22);
      fShin.rotation.x = 0.18;
      const fPaw = new THREE.Mesh(new BevelBox(0.062, 0.032, 0.095), coatDark);
      fPaw.position.set(sx * 0.125, 0.02, 0.25);

      // Hind leg (powerful spring-loaded haunch -> hock -> shin -> paw)
      const hThigh = new THREE.Mesh(new SmoothCylinder(0.056, 0.04, 0.19, 6), mainMat);
      hThigh.position.set(sx * 0.135, 0.29, -0.2);
      hThigh.rotation.x = 0.38;
      const hHock = new THREE.Mesh(new SmoothSphere(0.035, 6, 6), coatDark);
      hHock.position.set(sx * 0.135, 0.2, -0.27);
      const hShin = new THREE.Mesh(new SmoothCylinder(0.032, 0.025, 0.19, 6), coatDark);
      hShin.position.set(sx * 0.135, 0.105, -0.23);
      hShin.rotation.x = -0.34;
      const hPaw = new THREE.Mesh(new BevelBox(0.062, 0.032, 0.095), coatDark);
      hPaw.position.set(sx * 0.135, 0.02, -0.19);

      body.add(fShoulder, fKnee, fShin, fPaw, hThigh, hHock, hShin, hPaw);
    }

    // Articulated curved tail (3 tapered segments)
    const tail1 = new THREE.Mesh(new SmoothCylinder(0.034, 0.026, 0.18, 6), mainMat);
    tail1.position.set(0, 0.42, -0.36);
    tail1.rotation.x = Math.PI / 2 - 0.38;
    const tail2 = new THREE.Mesh(new SmoothCylinder(0.026, 0.018, 0.18, 6), coatDark);
    tail2.position.set(0, 0.49, -0.5);
    tail2.rotation.x = Math.PI / 2 - 0.65;
    const tail3 = new THREE.Mesh(new SmoothCone(0.018, 0.13, 5), coatDark);
    tail3.position.set(0, 0.59, -0.59);
    tail3.rotation.x = -0.55;

    body.add(ribcage, waist, haunches, neck, skull, upperMuzzle, lowerJaw, nose, eyeL, eyeR, tail1, tail2, tail3);
  } else if (enemy.kind === 'crab') {
    // Chitin Crawler: segmented plated carapace, eye stalks, articulated pincers, 6 bent 2-segment legs
    const shell = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 1), mainMat);
    shell.scale.set(1.28, 0.58, 1.04);
    shell.position.set(0, 0.24, -0.02);
    const ridge = new THREE.Mesh(new BevelBox(0.36, 0.08, 0.24), accentMat);
    ridge.position.set(0, 0.36, -0.04);
    const eyeMat = sharedMat('crab_eye', () => new THREE.MeshBasicMaterial({ color: 0x0f172a }));
    for (const sx of [-1, 1]) {
      const stalk = new THREE.Mesh(new SmoothCylinder(0.018, 0.022, 0.12, 5), accentMat);
      stalk.position.set(sx * 0.11, 0.36, 0.22);
      stalk.rotation.x = 0.25;
      const eye = new THREE.Mesh(new SmoothSphere(0.03, 6, 6), eyeMat);
      eye.position.set(sx * 0.11, 0.42, 0.24);
      // Articulated claw arm + upper/lower pincer
      const arm = new THREE.Mesh(new SmoothCylinder(0.035, 0.042, 0.2, 6), accentMat);
      arm.position.set(sx * 0.26, 0.2, 0.18);
      arm.rotation.set(0.7, 0, -sx * 0.45);
      const clawUpper = new THREE.Mesh(new SmoothCone(0.072, 0.22, 6), accentMat);
      clawUpper.position.set(sx * 0.31, 0.24, 0.34);
      clawUpper.rotation.set(Math.PI / 2 - 0.15, 0, -sx * 0.2);
      const clawLower = new THREE.Mesh(new SmoothCone(0.052, 0.16, 5), mainMat);
      clawLower.position.set(sx * 0.28, 0.18, 0.32);
      clawLower.rotation.set(Math.PI / 2 + 0.22, 0, -sx * 0.15);
      body.add(stalk, eye, arm, clawUpper, clawLower);
    }
    for (let i = -1; i <= 1; i++) {
      for (const sx of [-1, 1]) {
        const upper = new THREE.Mesh(new SmoothCylinder(0.024, 0.02, 0.18, 5), accentMat);
        upper.position.set(sx * 0.3, 0.17, i * 0.13);
        upper.rotation.z = sx * 0.95;
        const lower = new THREE.Mesh(new SmoothCylinder(0.02, 0.01, 0.2, 5), mainMat);
        lower.position.set(sx * 0.41, 0.09, i * 0.13);
        lower.rotation.z = -sx * 0.28;
        body.add(upper, lower);
      }
    }
    body.add(shell, ridge);
  } else if (enemy.kind === 'swarm') {
    const wingMat = sharedMat('swarm_wing', () => new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.55,
      roughness: 0.2,
      side: THREE.DoubleSide,
    }));
    for (let i = 0; i < 6; i++) {
      const fly = new THREE.Group();
      const ang = (i / 6) * Math.PI * 2;
      fly.position.set(Math.cos(ang) * 0.22, 0.44 + (i % 3) * 0.12, Math.sin(ang) * 0.22);
      fly.rotation.y = ang + Math.PI / 2;
      const abdomen = new THREE.Mesh(new SmoothSphere(0.048, 6, 5), i % 2 === 0 ? mainMat : accentMat);
      abdomen.scale.set(0.85, 0.85, 1.45);
      const wingL = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.055), wingMat);
      wingL.position.set(-0.055, 0.03, 0);
      wingL.rotation.set(0.4, 0, 0.35);
      const wingR = wingL.clone();
      wingR.position.x = 0.055;
      wingR.rotation.z = -0.35;
      fly.add(abdomen, wingL, wingR);
      body.add(fly);
    }
  } else if (enemy.kind === 'mire_sovereign') {
    // The Mire Sovereign Boss: menacing dark ooze mound with glowing caustic core & eyes!
    const core = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 1), mainMat);
    core.scale.set(1.1, 0.85, 1.1);
    core.position.set(0, 0.36, 0);
    const eyeL = new THREE.Mesh(new BevelBox(0.11, 0.11, 0.08), accentMat);
    eyeL.position.set(-0.16, 0.48, 0.38);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.16;
    const bubble1 = new THREE.Mesh(new SmoothSphere(0.14, 8, 8), accentMat);
    bubble1.position.set(0.32, 0.24, 0.18);
    const bubble2 = new THREE.Mesh(new SmoothSphere(0.11, 8, 8), accentMat);
    bubble2.position.set(-0.28, 0.52, -0.15);
    body.add(core, eyeL, eyeR, bubble1, bubble2);
  } else if (enemy.kind === 'evil_eye') {
    // Oculus of Ruin: a floating eye trailing three short stalks
    const orb = new THREE.Mesh(new SmoothSphere(0.32, 12, 12), mainMat);
    orb.position.set(0, 0.56, 0);
    const iris = new THREE.Mesh(new SmoothSphere(0.16, 10, 10), accentMat);
    iris.position.set(0, 0.56, 0.22);
    const pupil = new THREE.Mesh(new SmoothSphere(0.06, 14, 10), sharedMat('pupil', () => new THREE.MeshBasicMaterial({ color: 0x050505 })));
    pupil.position.set(0, 0.56, 0.35);
    pupil.scale.set(0.45, 1.6, 0.5);
    body.add(orb, iris, pupil);
    for (let i = 0; i < 3; i++) {
      const stalk = new THREE.Mesh(new SmoothCone(0.05, 0.36, 5), mainMat);
      stalk.position.set((i - 1) * 0.12, 0.24, -0.12);
      stalk.rotation.set(Math.PI + 0.3, 0, (i - 1) * 0.3);
      body.add(stalk);
    }
  } else if (enemy.kind === 'vaelor') {
    // Vaelor, Shattered Heart: a vast cracked crystal heart, an eye at its core, shards hanging in orbit
    const heart = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 1), mainMat);
    heart.scale.set(1, 1.15, 0.9);
    heart.position.set(0, 0.72, 0);
    const iris = new THREE.Mesh(new SmoothSphere(0.2, 12, 10), accentMat);
    iris.position.set(0, 0.74, 0.34);
    const pupil = new THREE.Mesh(new SmoothSphere(0.07, 14, 10), sharedMat('pupil', () => new THREE.MeshBasicMaterial({ color: 0x050505 })));
    pupil.position.set(0, 0.74, 0.5);
    pupil.scale.set(0.45, 1.5, 0.5);
    const crack = new THREE.Mesh(new BevelBox(0.04, 0.7, 0.04), accentMat);
    crack.position.set(0.12, 0.74, 0.36);
    crack.rotation.z = 0.35;
    const base = new THREE.Mesh(new SmoothCylinder(0.34, 0.5, 0.16, 8), mainMat);
    base.position.set(0, 0.08, 0);
    body.add(heart, iris, pupil, crack, base);
    for (let i = 0; i < 6; i++) {
      const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), accentMat);
      const a = (i / 6) * Math.PI * 2;
      shard.position.set(Math.cos(a) * 0.72, 0.6 + (i % 2) * 0.3, Math.sin(a) * 0.72);
      shard.scale.set(0.6, 1.4, 0.6);
      body.add(shard);
    }
  } else if (enemy.kind === 'mimic') {
    // Ravenous snapping chest monster with ivory teeth & glowing eyes!
    const oakMat = new THREE.MeshStandardMaterial({ color: 0x6b3e1e, roughness: 0.78 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x3b4252, metalness: 0.65, roughness: 0.4 });
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.35 });
    const tongueMat = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.5 });
    const base = new THREE.Mesh(new BevelBox(0.6, 0.25, 0.42), oakMat);
    base.position.set(0, 0.16, 0);
    const bandL = new THREE.Mesh(new BevelBox(0.06, 0.27, 0.44), ironMat);
    bandL.position.set(-0.2, 0.16, 0);
    const bandR = bandL.clone();
    bandR.position.x = 0.2;
    const lid = new THREE.Mesh(new BevelBox(0.62, 0.16, 0.44), oakMat);
    lid.position.set(0, 0.44, -0.06);
    lid.rotation.x = -0.58;
    const tongue = new THREE.Mesh(new BevelBox(0.2, 0.06, 0.28), tongueMat);
    tongue.position.set(0, 0.28, 0.16);
    tongue.rotation.x = 0.22;
    body.add(base, bandL, bandR, lid, tongue);
    for (let i = -2; i <= 2; i++) {
      const tooth = new THREE.Mesh(new SmoothCone(0.036, 0.1, 4), toothMat);
      tooth.position.set(i * 0.11, 0.31, 0.19);
      body.add(tooth);
    }
    const eyeL = new THREE.Mesh(new SmoothSphere(0.055, 6, 6), accentMat);
    eyeL.position.set(-0.14, 0.34, 0.14);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.14;
    body.add(eyeL, eyeR);
  } else if (enemy.kind === 'spark_automaton') {
    // Spark Automaton: a hovering brass drone, one lens, a tesla coil crackling on top
    const shell = new THREE.Mesh(new SmoothSphere(0.22, 12, 10), mainMat);
    shell.scale.set(1, 0.8, 1);
    shell.position.set(0, 0.56, 0);
    const band = new THREE.Mesh(new SmoothTorus(0.22, 0.03, 6, 16), accentMat);
    band.position.set(0, 0.56, 0);
    band.rotation.x = Math.PI / 2;
    const lens = new THREE.Mesh(new SmoothCylinder(0.07, 0.07, 0.06, 10), sharedMat('spark', () => new THREE.MeshStandardMaterial({ color: 0x93c5fd, emissive: 0x60a5fa, emissiveIntensity: 1.4 })));
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 0.56, 0.21);
    const coil = new THREE.Mesh(new SmoothCylinder(0.03, 0.05, 0.18, 6), accentMat);
    coil.position.set(0, 0.8, 0);
    const tip = new THREE.Mesh(new SmoothSphere(0.05, 8, 6), sharedMat('spark', () => new THREE.MeshStandardMaterial({ color: 0x93c5fd, emissive: 0x60a5fa, emissiveIntensity: 1.4 })));
    tip.position.set(0, 0.92, 0);
    const thruster = new THREE.Mesh(new SmoothCone(0.08, 0.14, 6), accentMat);
    thruster.position.set(0, 0.34, 0);
    thruster.rotation.x = Math.PI;
    body.add(shell, band, lens, coil, tip, thruster);
  } else if (enemy.kind === 'slime') {
    // Caustic Slime: a glossy stacked jelly with sunken eye bubbles and drips at the base
    const base = new THREE.Mesh(new SmoothSphere(0.3, 14, 10), mainMat);
    base.scale.set(1.15, 0.62, 1.15);
    base.position.set(0, 0.18, 0);
    const top = new THREE.Mesh(new SmoothSphere(0.2, 12, 9), mainMat);
    top.scale.set(1, 0.85, 1);
    top.position.set(0, 0.38, -0.02);
    const eyeL = new THREE.Mesh(new SmoothSphere(0.055, 8, 6), accentMat);
    eyeL.position.set(-0.08, 0.42, 0.15);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.08;
    body.add(base, top, eyeL, eyeR);
    for (let i = 0; i < 4; i++) {
      const drip = new THREE.Mesh(new SmoothSphere(0.06, 6, 5), mainMat);
      const a = (i / 4) * Math.PI * 2 + 0.4;
      drip.position.set(Math.cos(a) * 0.34, 0.04, Math.sin(a) * 0.34);
      drip.scale.set(1, 0.5, 1);
      body.add(drip);
    }
  } else if (enemy.kind === 'spinner') {
    // Venom Loomer: bulbous spider with a striped abdomen and eight jointed legs
    const abdomen = new THREE.Mesh(new SmoothSphere(0.22, 12, 10), mainMat);
    abdomen.scale.set(1, 0.85, 1.2);
    abdomen.position.set(0, 0.3, -0.18);
    const stripe = new THREE.Mesh(new SmoothTorus(0.17, 0.03, 6, 14), accentMat);
    stripe.position.set(0, 0.36, -0.18);
    stripe.rotation.x = Math.PI / 2.4;
    const head = new THREE.Mesh(new SmoothSphere(0.12, 10, 8), mainMat);
    head.position.set(0, 0.24, 0.1);
    const fangs = new THREE.Mesh(new SmoothCone(0.03, 0.08, 4), accentMat);
    fangs.position.set(0, 0.17, 0.2);
    fangs.rotation.x = Math.PI;
    body.add(abdomen, stripe, head, fangs);
    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < 4; i++) {
        const upper = new THREE.Mesh(new SmoothCylinder(0.018, 0.018, 0.24, 5), mainMat);
        const z = 0.12 - i * 0.09;
        upper.position.set(side * 0.18, 0.3, z);
        upper.rotation.z = side * -1.0;
        const lower = new THREE.Mesh(new SmoothCylinder(0.016, 0.01, 0.26, 5), mainMat);
        lower.position.set(side * 0.33, 0.14, z);
        lower.rotation.z = side * 0.35;
        body.add(upper, lower);
      }
    }
  } else if (enemy.kind === 'arcane_ward') {
    // Arcane Ward: a hovering crystal inside a tilted rune ring, three shards orbiting it
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), accentMat);
    crystal.scale.set(0.8, 1.4, 0.8);
    crystal.position.set(0, 0.6, 0);
    const ring = new THREE.Mesh(new SmoothTorus(0.32, 0.03, 6, 24), mainMat);
    ring.position.set(0, 0.6, 0);
    ring.rotation.x = Math.PI / 2.6;
    const plinth = new THREE.Mesh(new SmoothCylinder(0.18, 0.24, 0.12, 6), mainMat);
    plinth.position.set(0, 0.06, 0);
    body.add(crystal, ring, plinth);
    for (let i = 0; i < 3; i++) {
      const shard = new THREE.Mesh(new THREE.TetrahedronGeometry(0.06, 0), accentMat);
      const a = (i / 3) * Math.PI * 2;
      shard.position.set(Math.cos(a) * 0.4, 0.6 + (i - 1) * 0.08, Math.sin(a) * 0.4);
      body.add(shard);
    }
  } else {
    // Any kind without its own builder yet (new content): a plain blob, so it still shows up
    const blob = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3, 1), mainMat);
    blob.scale.set(1.1, 0.85, 1.1);
    blob.position.set(0, 0.28, 0);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), accentMat);
    core.position.set(0, 0.32, 0.12);
    body.add(blob, core);
  }

  body.scale.setScalar(enemy.scale);
  // Overhead parts (HP bar, zZ, "!") sit just above the model, so a small vole's bar doesn't float a tile above it
  const bodyTop = new THREE.Box3().setFromObject(body).max.y;
  const barY = enemy.isBoss ? 1.45 : Math.min(1.05, Math.max(0.55, (Number.isFinite(bodyTop) ? bodyTop : 1) + 0.18));
  root.userData.overheadY = barY;
  // Gait for the walk animation in scene.ts: floating things bob, everything else waddles
  const HOVERING = new Set<string>(['spark_automaton', 'arcane_ward', 'burning_fist', 'evil_eye', 'vaelor', 'swarm', 'bat', 'shard_caller']);
  root.userData.gait = HOVERING.has(enemy.kind) ? 'hover' : 'waddle';

  // Overhead HP bar (shown when injured or boss)
  const hpBarBg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.08),
    new THREE.MeshBasicMaterial({ color: 0x111116, side: THREE.DoubleSide })
  );
  hpBarBg.position.set(0, barY, 0);
  const hpBarFill = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.055),
    new THREE.MeshBasicMaterial({ color: enemy.isBoss ? 0x39ff14 : 0xef4444, side: THREE.DoubleSide })
  );
  hpBarFill.position.set(0, 0, 0.004);
  hpBarBg.add(hpBarFill);
  if (enemy.isBoss) {
    // Boss bars carry diamond end caps, so boss vs ordinary foe doesn't rest on green vs red alone (phase 3)
    const capMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide });
    const capGeo = new THREE.CircleGeometry(0.075, 4);
    for (const side of [-1, 1]) {
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.set(side * 0.345, 0, 0.006);
      hpBarBg.add(cap);
    }
  }
  root.add(hpBarBg);

  let telegraphRing: THREE.Mesh | undefined;
  if (enemy.isBoss) {
    telegraphRing = new THREE.Mesh(
      new THREE.RingGeometry(2.15, 2.45, 32),
      new THREE.MeshBasicMaterial({
        color: 0x39ff14,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
      })
    );
    telegraphRing.rotation.x = -Math.PI / 2;
    telegraphRing.position.y = 0.06;
    telegraphRing.visible = false;
    root.add(telegraphRing);

    // Permanent subtle boss ground sigil ring (#2575)
    const bossSigil = sigilDecal('boss', new THREE.Color(enemy.accentColor || '#facc15'), 0.68, 0.6);
    bossSigil.rotation.x = -Math.PI / 2;
    bossSigil.position.y = 0.042;
    root.add(bossSigil);
  }

  let eliteRing: THREE.Mesh | undefined;
  if (enemy.isElite && !enemy.isBoss) {
    eliteRing = sigilDecal('elite', new THREE.Color(enemy.accentColor || '#facc15'), 0.48, 0.8);
    eliteRing.rotation.x = -Math.PI / 2;
    eliteRing.position.y = 0.05;
    root.add(eliteRing);
  }

  const statusRing = sigilDecal('status', 0xf97316, 0.4, 0.78);
  statusRing.rotation.x = -Math.PI / 2;
  statusRing.position.y = 0.62; // Reserve the ground plane for tile hazards.
  statusRing.visible = false;
  root.add(statusRing);

  const sleepSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: getSleepSpriteTexture(), transparent: true, opacity: 0.88, depthTest: false })
  );
  sleepSprite.position.set(0.22, enemy.isBoss ? 1.5 : barY, 0);
  sleepSprite.scale.set(0.38, 0.38, 1);
  sleepSprite.visible = enemy.aiState === 'sleeping';
  root.add(sleepSprite);

  const alertSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: getAlertSpriteTexture('alert'), transparent: true, opacity: 0.95, depthTest: false })
  );
  alertSprite.position.set(0, enemy.isBoss ? 1.8 : barY + 0.27, 0);
  alertSprite.scale.set(0.42, 0.42, 1);
  alertSprite.visible = false;
  root.add(alertSprite);

  const intentSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ transparent: true, opacity: 0.95, depthTest: false, toneMapped: false }) // map set on first show
  );
  intentSprite.position.set(-0.26, enemy.isBoss ? 1.5 : barY, 0);
  intentSprite.scale.set(0.36, 0.36, 1);
  intentSprite.visible = false;
  intentSprite.renderOrder = 12;
  root.add(intentSprite);

  const windupOrb = new THREE.Mesh(
    new SmoothSphere(0.13, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85 })
  );
  windupOrb.position.set(0, 0.56, 0.34);
  windupOrb.visible = false;
  body.add(windupOrb);

  const allyRing = sigilDecal('ally', 0xc084fc, 0.48, 0.85);
  allyRing.rotation.x = -Math.PI / 2;
  allyRing.position.y = 0.052;
  allyRing.visible = Boolean(enemy.isAlly);
  root.add(allyRing);

  mergeStaticParts(body);

  finishModel(root);
  return {
    root,
    body,
    shadow,
    wardenAura,
    hpBarBg,
    hpBarFill,
    telegraphRing,
    eliteRing,
    allyRing,
    statusRing,
    sleepSprite,
    alertSprite,
    intentSprite,
    alertTimer: 0,
    alertKind: null,
    windupKind: 'none',
    windupOrb,
    hitFlash: 0,
    lunge: { dx: 0, dz: 0, t: 0 },
    baseScale: enemy.scale,
    kind: enemy.kind,
  };
}

export function createGroundItemMesh(item: Item, displayColor: string): THREE.Group {
  const group = new THREE.Group();
  const color = new THREE.Color(displayColor);
  const isArtifact = item.templateId.startsWith('artifact_') || item.templateId === 'amulet_of_yendor';
  const isRare = isArtifact || item.level > 0 || item.category === 'key';
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: isArtifact ? 0.45 : isRare ? 0.16 : 0.06,
    roughness: item.category === 'potion' ? 0.22 : 0.42,
    metalness: item.category === 'weapon' || item.category === 'gold' || item.category === 'key' || item.category === 'armor' ? 0.65 : 0.12,
  });

  if (item.templateId === 'amulet_of_yendor') {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.0,
      metalness: 0.82,
      roughness: 0.15,
    }));
    gem.position.y = 0.34;
    const ring = new THREE.Mesh(new SmoothTorus(0.26, 0.03, 8, 18), mat);
    ring.position.y = 0.34;
    group.add(gem, ring);
    return group;
  }
  if (item.category === 'potion') {
    const glassMat = sharedMat('potion_glass', () => new THREE.MeshStandardMaterial({ color: 0xc4dde1, roughness: 0.29, metalness: 0.08 }));
    const corkMat = sharedMat('potion_cork', () => new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.92 }));
    // Coloured belly up to the base of the neck (the top-down camera mostly sees the shoulder, and colour is how players
    // tell potions apart); only the neck and lip are glass. Opaque: no transparent sorting or extra render pass.
    // The liquid uses displayColor, so unidentified potion colors still follow the run's mapping.
    // phiStart = π puts the lathe seam (a hard shading line) on the back, away from the camera.
    const flask = part(lathe([[0, 0.034], [0.098, 0.034], [0.129, 0.074], [0.136, 0.146], [0.118, 0.205], [0.082, 0.24], [0.05, 0.258]], 16, Math.PI), mat);
    const neck = part(lathe([[0.05, 0.258], [0.044, 0.302], [0.054, 0.309], [0.054, 0.327], [0.032, 0.33]], 16, Math.PI), glassMat);
    const cork = part(new SmoothCylinder(0.036, 0.031, 0.056, 6), corkMat, [0, 0.349, 0]);
    group.add(flask, neck, cork);
  } else if (item.category === 'scroll') {
    const parchMat = sharedMat('scroll_parchment', () => new THREE.MeshStandardMaterial({ color: 0xead8b8, roughness: 0.9 }));
    const woodMat = sharedMat('item_leather', () => new THREE.MeshStandardMaterial({ color: 0x4a2e1b, roughness: 0.9 }));
    const roll = new THREE.Mesh(new SmoothCylinder(0.062, 0.062, 0.3, 10), parchMat);
    roll.rotation.z = Math.PI / 2;
    roll.position.y = 0.12;
    const capL = new THREE.Mesh(new SmoothCylinder(0.025, 0.025, 0.36, 6), woodMat);
    capL.rotation.z = Math.PI / 2;
    capL.position.y = 0.12;
    const band = new THREE.Mesh(new SmoothCylinder(0.069, 0.069, 0.05, 10), mat);
    band.rotation.z = Math.PI / 2;
    band.position.y = 0.12;
    const seal = new THREE.Mesh(new SmoothCylinder(0.032, 0.034, 0.016, 8), mat);
    seal.rotation.x = Math.PI / 2;
    seal.position.set(0, 0.135, 0.066);
    group.add(roll, capL, band, seal);
  } else if (item.category === 'ring') {
    const bandMat = sharedMat('ring_band', () => new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.28, metalness: 0.85 }));
    const band = new THREE.Mesh(new SmoothTorus(0.1, 0.024, 8, 16), bandMat);
    band.rotation.x = Math.PI / 3;
    band.position.y = 0.15;
    const bezel = new THREE.Mesh(new SmoothCylinder(0.048, 0.038, 0.032, 6), bandMat);
    bezel.position.set(0, 0.21, 0.045);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.052, 0), mat);
    gem.position.set(0, 0.235, 0.05);
    group.add(band, bezel, gem);
  } else if (item.category === 'gold') {
    for (const [cx, cy, cz, r] of [
      [-0.05, 0.04, 0.03, 0.085],
      [0.06, 0.04, -0.04, 0.082],
      [0.01, 0.075, 0.0, 0.078],
      [-0.02, 0.11, -0.01, 0.072],
      [0.08, 0.04, 0.06, 0.07],
    ]) {
      const coin = new THREE.Mesh(new SmoothCylinder(r, r, 0.032, 10), mat);
      coin.position.set(cx, cy, cz);
      group.add(coin);
    }
  } else if (item.category === 'key') {
    const bow = new THREE.Mesh(new SmoothTorus(0.082, 0.024, 6, 12), mat);
    bow.position.set(-0.09, 0.17, 0);
    const collar = new THREE.Mesh(new SmoothCylinder(0.032, 0.032, 0.035, 6), mat);
    collar.rotation.z = Math.PI / 2;
    collar.position.set(-0.01, 0.17, 0);
    const stem = new THREE.Mesh(new SmoothCylinder(0.018, 0.018, 0.24, 6), mat);
    stem.rotation.z = Math.PI / 2;
    stem.position.set(0.07, 0.17, 0);
    const tooth1 = new THREE.Mesh(new BevelBox(0.028, 0.062, 0.024), mat);
    tooth1.position.set(0.14, 0.132, 0);
    const tooth2 = new THREE.Mesh(new BevelBox(0.028, 0.044, 0.024), mat);
    tooth2.position.set(0.09, 0.14, 0);
    group.add(bow, collar, stem, tooth1, tooth2);
  } else if (item.category === 'weapon') {
    const swordGroup = new THREE.Group();
    const bronze = sharedMat('item_bronze', () => new THREE.MeshStandardMaterial({ color: 0xb4863c, roughness: 0.38, metalness: 0.72 }));
    const leather = sharedMat('item_leather', () => new THREE.MeshStandardMaterial({ color: 0x4a2e1b, roughness: 0.9 }));
    const blade = new THREE.Mesh(new BevelBox(0.056, 0.28, 0.022), mat);
    blade.position.y = 0.24;
    const tip = new THREE.Mesh(new SmoothCone(0.034, 0.095, 4), mat);
    tip.rotation.y = Math.PI / 4;
    tip.position.y = 0.425;
    const guard = new THREE.Mesh(new BevelBox(0.18, 0.032, 0.044), bronze);
    guard.position.y = 0.09;
    const hilt = new THREE.Mesh(new SmoothCylinder(0.02, 0.022, 0.1, 6), leather);
    hilt.position.y = 0.02;
    const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), bronze);
    pommel.position.y = -0.04;
    swordGroup.add(blade, tip, guard, hilt, pommel);
    swordGroup.rotation.z = 0.58;
    swordGroup.position.y = 0.12;
    group.add(swordGroup);
  } else if (item.category === 'armor') {
    const bronze = sharedMat('item_bronze', () => new THREE.MeshStandardMaterial({ color: 0xb4863c, roughness: 0.38, metalness: 0.72 }));
    const cuirass = new THREE.Mesh(new SmoothCylinder(0.14, 0.11, 0.24, 8), mat);
    cuirass.scale.set(1.08, 1, 0.72);
    cuirass.position.y = 0.17;
    const trim = new THREE.Mesh(new SmoothTorus(0.13, 0.018, 6, 12), bronze);
    trim.rotation.x = Math.PI / 2;
    trim.scale.set(1.05, 0.74, 1);
    trim.position.y = 0.27;
    const pauldronL = new THREE.Mesh(new SmoothSphere(0.068, 7, 6), mat);
    pauldronL.scale.set(1, 0.65, 0.9);
    pauldronL.position.set(-0.14, 0.26, 0);
    const pauldronR = pauldronL.clone();
    pauldronR.position.x = 0.14;
    group.add(cuirass, trim, pauldronL, pauldronR);
  } else if (item.category === 'fuel') {
    // a stoppered clay jug of lamp oil with an amber glow at the neck (phase 2)
    const clay = sharedMat('fuel_clay', () => new THREE.MeshStandardMaterial({ color: 0x7c4a2a, roughness: 0.85 }));
    const oil = sharedMat('fuel_oil', () => new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.6, roughness: 0.4 }));
    const body = new THREE.Mesh(new SmoothSphere(0.11, 10, 8), clay);
    body.scale.set(1, 0.9, 1);
    body.position.y = 0.1;
    const neck = new THREE.Mesh(new SmoothCylinder(0.035, 0.05, 0.08, 8), clay);
    neck.position.y = 0.21;
    const glow = new THREE.Mesh(new SmoothCylinder(0.03, 0.03, 0.02, 8), oil);
    glow.position.y = 0.255;
    group.add(body, neck, glow);
  } else if (item.category === 'food') {
    const twine = sharedMat('food_twine', () => new THREE.MeshStandardMaterial({ color: 0xd6c7a1, roughness: 0.92 }));
    const loaf = new THREE.Mesh(new SmoothSphere(0.125, 8, 6), mat);
    loaf.scale.set(1.28, 0.68, 0.88);
    loaf.position.y = 0.1;
    const wrap = new THREE.Mesh(new SmoothTorus(0.095, 0.014, 5, 10), twine);
    wrap.rotation.y = Math.PI / 2;
    wrap.position.y = 0.1;
    group.add(loaf, wrap);
  } else if (item.category === 'wand') {
    const leather = sharedMat('item_leather', () => new THREE.MeshStandardMaterial({ color: 0x4a2e1b, roughness: 0.9 }));
    const shaft = new THREE.Mesh(new SmoothCylinder(0.018, 0.028, 0.34, 6), leather);
    shaft.rotation.z = 0.65;
    shaft.position.y = 0.17;
    const collar = new THREE.Mesh(new SmoothTorus(0.026, 0.008, 5, 8), sharedMat('item_bronze', () => new THREE.MeshStandardMaterial({ color: 0xb4863c, roughness: 0.38, metalness: 0.72 })));
    collar.position.set(-0.08, 0.24, 0);
    collar.rotation.z = 0.65;
    const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.054, 0), mat);
    tip.position.set(-0.11, 0.27, 0);
    group.add(shaft, collar, tip);
  } else {
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13, 0), mat);
    stone.scale.set(1.1, 0.75, 0.9);
    stone.position.y = 0.12;
    group.add(stone);
  }

  // Restrained loot presentation: subtle thin ring ONLY for rare/upgraded/key/artifact items;
  // dramatic vertical beam reserved strictly for Artifacts & the Amulet of the Depths.
  const rarityHex = isArtifact
    ? 0xfacc15
    : item.level > 0
      ? 0xf59e0b
      : item.category === 'key'
        ? 0xfde047
        : null;
  if (rarityHex !== null) {
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.18, 0.215, 20),
      new THREE.MeshBasicMaterial({
        color: rarityHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: isArtifact ? 0.62 : 0.32,
        depthWrite: false,
      })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.025;
    halo.userData.isAura = true;
    group.add(halo);
  }
  if (isArtifact) {
    const beam = new THREE.Mesh(
      new SmoothCylinder(0.05, 0.14, 1.65, 8, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    beam.position.y = 0.85;
    beam.userData.isAura = true;
    group.add(beam);
  }

  return group;
}

let cachedPoisonMistTex: THREE.CanvasTexture | null = null;
function getPoisonMistTexture(): THREE.CanvasTexture {
  if (cachedPoisonMistTex) return cachedPoisonMistTex;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0, 'rgba(132, 238, 72, 0.72)');
  grad.addColorStop(0.45, 'rgba(74, 200, 62, 0.42)');
  grad.addColorStop(0.78, 'rgba(34, 130, 48, 0.14)');
  grad.addColorStop(1, 'rgba(20, 80, 30, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  cachedPoisonMistTex = new THREE.CanvasTexture(c);
  cachedPoisonMistTex.needsUpdate = true;
  return cachedPoisonMistTex;
}

/**
 * A gas puff group. `density` is the tile's gas concentration (0.5-10): thin wisps fade out, thick clouds are dense
 * (#2588 item 6). `lethal` tints it red when the next breath would kill the hero.
 */
export function createPoisonCloudMesh(seed = 0, density = 3, lethal = false): THREE.Group {
  const g = new THREE.Group();
  const tex = getPoisonMistTexture();
  for (let i = 0; i < 3; i++) {
    const a = seed * 1.37 + i * 2.1;
    const ox = Math.sin(a) * 0.34;
    const oz = Math.cos(a * 1.3) * 0.34;
    const oy = 0.32 + i * 0.14 + Math.sin(a * 0.7) * 0.06;
    const scale = 1.05 + (i % 2) * 0.28 + Math.abs(Math.cos(a)) * 0.18;
    const mat = new THREE.SpriteMaterial({
      map: tex,
      color: lethal ? 0xff7a7a : 0xffffff,
      transparent: true,
      opacity: Math.min(0.62, 0.12 + density * 0.075),
      depthWrite: false,
    });
    const sp = new THREE.Sprite(mat);
    sp.position.set(ox, oy, oz);
    sp.scale.set(scale, scale, 1);
    sp.userData.puffBaseY = oy;
    sp.userData.puffBaseScale = scale;
    sp.userData.puffPhase = seed + i * 1.9;
    g.add(sp);
  }
  g.userData.poisonSwirl = seed;
  return g;
}

/** Stone colours and trim for each region's staircase (phase 7: stairs match the region they stand in). */
const STAIR_STYLE: Record<RegionId, { riser: number; tread: number; worn: number; frame: number; trim: number; trimMetal: number; rough: number }> = {
  sewers: { riser: 0x4b565e, tread: 0x6c7780, worn: 0x87929a, frame: 0x3f4a51, trim: 0x4d825a, trimMetal: 0, rough: 0.8 },
  prison: { riser: 0x4e5660, tread: 0x6d7682, worn: 0x8b94a0, frame: 0x3c434c, trim: 0x5a6270, trimMetal: 0.55, rough: 0.86 },
  caves: { riser: 0x4d4656, tread: 0x6a6276, worn: 0x857c92, frame: 0x3d3745, trim: 0x7c5fb0, trimMetal: 0.1, rough: 0.9 },
  metropolis: { riser: 0x7a6a55, tread: 0x9c8a70, worn: 0xb7a58a, frame: 0x5d5142, trim: 0xc9a24a, trimMetal: 0.6, rough: 0.7 },
  halls: { riser: 0x4a3036, tread: 0x67464d, worn: 0x80606a, frame: 0x3a252a, trim: 0xd8cdb8, trimMetal: 0, rough: 0.88 },
};

/**
 * Perilous stairs (#2585 item 6): a blood-red glow. Only the glowing accent is recoloured: every standard material has
 * an emissive colour (black) and intensity 1, so testing the intensity alone painted the whole flight solid red
 * (botwatch review 2026-12-09).
 */
export function tintPerilousStairs(stairs: THREE.Object3D): void {
  stairs.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
    if (!m || !m.emissive || m.emissiveIntensity <= 0 || m.emissive.getHex() === 0) return;
    const c = m.clone();
    c.userData.shared = false;
    c.emissive = new THREE.Color(0xdc2626);
    c.color = new THREE.Color(0x7f1d1d);
    if (!m.userData.shared) m.dispose();
    (o as THREE.Mesh).material = c;
  });
}

/**
 * Staircase prop (phase 7). A flight of five treads between two sloped stringers, with a landing at the top. Each tread
 * is a riser block plus a slab with a rounded nose; the middle of the slab is paler and a touch lower, worn by feet.
 * Stone and trim follow the region. Down stairs sink toward a dark well under an arch; up stairs climb to an archway.
 * Static parts are merged per material, so the whole flight is a handful of draw calls.
 */
export function createStairsMesh(isDown: boolean, region: RegionId = 'sewers'): THREE.Group {
  const st = STAIR_STYLE[region] ?? STAIR_STYLE.sewers;
  const g = new THREE.Group();
  const key = `stairs:${region}`;
  const std = (name: string, color: number, rough: number, metal = 0) =>
    sharedMat(`${key}:${name}`, () => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
  const riserMat = std('riser', st.riser, st.rough);
  const treadMat = std('tread', st.tread, st.rough - 0.04);
  const wornMat = std('worn', st.worn, st.rough - 0.16);
  const frameMat = std('frame', st.frame, st.rough + 0.04);
  const trimMat = std('trim', st.trim, 0.5, st.trimMetal);
  // the glow is per flight: perilous stairs recolour it
  const accentGlow = new THREE.MeshStandardMaterial({
    color: isDown ? 0x38bdf8 : 0xfbbf24,
    emissive: isDown ? 0x0284c7 : 0xb45309,
    emissiveIntensity: 0.65,
    roughness: 0.4,
  });
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, cast = false) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };

  const STEPS = 5;
  const run = 0.13; // tread depth
  const width = 0.62;
  // heights of each tread top: down stairs fall from the front landing to the well, up stairs climb to the back landing
  const topAt = (s: number) => (isDown ? 0.24 - s * 0.045 : 0.07 + s * 0.065);
  const zAt = (s: number) => (isDown ? 0.2 - s * run : 0.3 - s * run);

  for (let s = 0; s < STEPS; s++) {
    const top = topAt(s);
    const z = zAt(s);
    // small per-step settling so the flight reads as laid by hand
    const jit = Math.sin(s * 2.7 + (isDown ? 1 : 0)) * 0.006;
    // riser block fills under the tread
    add(new BevelBox(width, Math.max(0.02, top - 0.025), run), riserMat, 0, (top - 0.025) / 2, z);
    // tread slab: pale worn middle, firmer edges a few millimetres proud
    add(new BevelBox(width * 0.56, 0.024, run + 0.012), wornMat, jit, top - 0.014, z + 0.006);
    for (const sx of [-1, 1]) add(new BevelBox(width * 0.22, 0.03, run + 0.012), treadMat, sx * width * 0.39, top - 0.011, z + 0.006);
    // rounded nosing along the front edge
    const nose = add(new SmoothCylinder(0.014, 0.014, width * 0.98, 8), treadMat, 0, top - 0.016, z + run / 2 + 0.008);
    nose.rotation.z = Math.PI / 2;
  }

  // stringers: a sloped beam on each side following the flight, capped by trim
  const zFirst = zAt(0);
  const zLast = zAt(STEPS - 1);
  const yFirst = topAt(0);
  const yLast = topAt(STEPS - 1);
  const len = Math.hypot(zFirst - zLast, yFirst - yLast) + run;
  const slope = Math.atan2(yLast - yFirst, zFirst - zLast);
  for (const sx of [-1, 1]) {
    const x = sx * (width / 2 + 0.05);
    const beam = add(new BevelBox(0.09, 0.12, len), frameMat, x, (yFirst + yLast) / 2 + 0.02, (zFirst + zLast) / 2, true);
    beam.rotation.x = slope;
    const cap = add(new BevelBox(0.1, 0.02, len), treadMat, x, (yFirst + yLast) / 2 + 0.085, (zFirst + zLast) / 2);
    cap.rotation.x = slope;
    // plinth under the low end so the beam never floats
    const lowY = Math.min(yFirst, yLast);
    add(new BevelBox(0.1, lowY + 0.04, 0.1), frameMat, x, (lowY + 0.04) / 2, isDown ? zLast - 0.04 : zFirst + 0.04);
  }

  if (isDown) {
    // landing at the front, level with the top tread, edged in trim
    add(new BevelBox(width + 0.2, 0.25, 0.16), riserMat, 0, 0.125, 0.39, true);
    add(new BevelBox(width + 0.22, 0.02, 0.17), trimMat, 0, 0.255, 0.39);
    // the well: dark floor below the last tread and an arch over the way down
    add(new BevelBox(width, 0.02, 0.2), new THREE.MeshBasicMaterial({ color: 0x05070b }), 0, 0.012, -0.36);
    add(new BevelBox(width + 0.3, 0.34, 0.08), frameMat, 0, 0.17, -0.46, true);
    const arch = add(new SmoothTorus(0.25, 0.035, 8, 20, Math.PI), trimMat, 0, 0.26, -0.415);
    arch.scale.set(1.15, 1, 1);
    const shaft = add(new BevelBox(width - 0.08, 0.26, 0.02), new THREE.MeshBasicMaterial({ color: 0x030406 }), 0, 0.13, -0.415);
    shaft.receiveShadow = false;
    // rune strip at the threshold
    add(new BevelBox(width - 0.06, 0.016, 0.05), accentGlow, 0, topAt(STEPS - 1) + 0.006, zLast - run / 2 - 0.03);
  } else {
    // landing at the back, level with the top tread
    const landTop = topAt(STEPS - 1) + 0.065;
    add(new BevelBox(width + 0.2, landTop, 0.2), riserMat, 0, landTop / 2, -0.36, true);
    add(new BevelBox(width + 0.22, 0.02, 0.21), trimMat, 0, landTop + 0.008, -0.36);
    // archway over the landing
    for (const sx of [-1, 1]) {
      add(new BevelBox(0.12, 0.62, 0.14), frameMat, sx * 0.4, landTop + 0.31, -0.4, true);
      add(new BevelBox(0.15, 0.04, 0.16), trimMat, sx * 0.4, landTop + 0.62, -0.4);
    }
    add(new BevelBox(0.94, 0.12, 0.17), frameMat, 0, landTop + 0.69, -0.4, true);
    add(new BevelBox(0.5, 0.035, 0.05), accentGlow, 0, landTop + 0.69, -0.31);
  }

  // region dressing at the foot of the stringers
  if (region === 'sewers' || region === 'caves') {
    const mossMat = std('moss', region === 'sewers' ? 0x3f6b46 : 0x5b4a73, 0.95);
    for (const sx of [-1, 1]) {
      const lump = add(new SmoothSphere(0.06, 10, 6), mossMat, sx * (width / 2 + 0.07), 0.02, isDown ? 0.3 : 0.36);
      lump.scale.set(1.4, 0.45, 1.1);
    }
  } else if (region === 'halls') {
    // a worn runner down the middle of the flight
    const runner = add(new BevelBox(width * 0.4, 0.006, len), std('runner', 0x7f1d1d, 0.95), 0, (yFirst + yLast) / 2 + 0.006, (zFirst + zLast) / 2);
    runner.rotation.x = slope;
  } else if (region === 'prison') {
    for (const sx of [-1, 1]) add(new SmoothCylinder(0.018, 0.022, 0.3, 6), trimMat, sx * (width / 2 + 0.05), 0.33, isDown ? 0.4 : 0.33, true);
  }

  mergeStaticParts(g);
  return g;
}

export function createChestMesh(opened: boolean, isMimic = false): THREE.Group {
  const g = new THREE.Group();
  g.add(makeShadow(1.05));
  const oak = new THREE.MeshStandardMaterial({ color: 0x6b3e1e, roughness: 0.78 });
  const darkOak = new THREE.MeshStandardMaterial({ color: 0x432512, roughness: 0.88 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x3b4252, metalness: 0.65, roughness: 0.4 });
  const gold = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0x854d0e,
    emissiveIntensity: 0.25,
    metalness: 0.8,
    roughness: 0.25,
  });

  // Main oak chest body + base plinth
  const plinth = new THREE.Mesh(new BevelBox(0.66, 0.05, 0.46), darkOak);
  plinth.position.y = 0.025;
  const base = new THREE.Mesh(new BevelBox(0.62, 0.26, 0.42), oak);
  base.position.y = 0.17;
  base.castShadow = true;
  base.receiveShadow = true;

  // Vertical metal reinforcement bands on front/sides
  for (const bx of [-0.21, 0.21]) {
    const band = new THREE.Mesh(new BevelBox(0.06, 0.27, 0.44), iron);
    band.position.set(bx, 0.17, 0);
    g.add(band);
  }

  // Ornate golden lockplate & keyhole on front
  const lockPlate = new THREE.Mesh(new BevelBox(0.13, 0.13, 0.04), gold);
  lockPlate.position.set(0, 0.26, 0.215);
  const keyhole = new THREE.Mesh(
    new BevelBox(0.03, 0.055, 0.048),
    new THREE.MeshBasicMaterial({ color: 0x111317 })
  );
  keyhole.position.set(0, 0.255, 0.218);

  // Arched barrel lid pivoted cleanly at rear hinge
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.3, -0.21);
  const lidFlat = new THREE.Mesh(new BevelBox(0.64, 0.07, 0.44), oak);
  lidFlat.position.set(0, 0.035, 0.21);
  const lidArch = new THREE.Mesh(
    new SmoothCylinder(0.21, 0.21, 0.63, 10, 1, false, 0, Math.PI),
    oak
  );
  lidArch.rotation.z = Math.PI / 2;
  lidArch.rotation.y = Math.PI / 2;
  lidArch.position.set(0, 0.065, 0.21);
  lidPivot.add(lidFlat, lidArch);

  for (const bx of [-0.21, 0.21]) {
    const lidBand = new THREE.Mesh(
      new SmoothCylinder(0.22, 0.22, 0.06, 10, 1, false, 0, Math.PI),
      gold
    );
    lidBand.rotation.z = Math.PI / 2;
    lidBand.rotation.y = Math.PI / 2;
    lidBand.position.set(bx, 0.065, 0.21);
    lidPivot.add(lidBand);
  }

  if (opened) {
    lidPivot.rotation.x = -1.25;
    // Chest contents are dropped onto the floor when opened, leaving it empty.
    const interior = new THREE.Mesh(
      new BevelBox(0.54, 0.04, 0.34),
      new THREE.MeshBasicMaterial({ color: 0x140d08 })
    );
    interior.position.set(0, 0.295, 0);
    g.add(interior);
  } else if (isMimic) {
    // Subtle tell for observant players (#2554): slightly ajar lid + tiny ivory teeth along the seam + breathing!
    lidPivot.rotation.x = -0.14;
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45 });
    for (let i = -2; i <= 2; i++) {
      const t = new THREE.Mesh(new SmoothCone(0.022, 0.048, 4), toothMat);
      t.position.set(i * 0.105, 0.308, 0.195);
      g.add(t);
    }
    g.userData.mimicBreathe = Math.random() * Math.PI * 2;
  }

  g.add(plinth, base, lockPlate, keyhole, lidPivot);
  return finishModel(g);
}

export function createAlchemyPotMesh(): THREE.Group {
  const g = new THREE.Group();
  g.add(makeShadow(1.0));
  const iron = sharedMat('prop_cast_iron', () => new THREE.MeshStandardMaterial({ color: 0x2a2f38, metalness: 0.58, roughness: 0.52 }));
  const rimIron = sharedMat('prop_rim_iron', () => new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.68, roughness: 0.4 }));
  const brew = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x0891b2,
    emissiveIntensity: 0.78,
    roughness: 0.18,
  });
  // Bulbous cauldron belly + flared lip + 3 cast-iron feet + side ring handles
  const belly = new THREE.Mesh(new SmoothSphere(0.32, 12, 10), iron);
  belly.scale.set(1, 0.82, 1);
  belly.position.y = 0.27;
  belly.castShadow = true;
  const collar = new THREE.Mesh(new SmoothCylinder(0.27, 0.24, 0.12, 12), iron);
  collar.position.y = 0.45;
  const lip = new THREE.Mesh(new SmoothTorus(0.275, 0.032, 7, 14), rimIron);
  lip.rotation.x = Math.PI / 2;
  lip.position.y = 0.5;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const foot = new THREE.Mesh(new SmoothCylinder(0.045, 0.03, 0.12, 6), iron);
    foot.position.set(Math.cos(a) * 0.2, 0.06, Math.sin(a) * 0.2);
    g.add(foot);
  }
  for (const sx of [-1, 1]) {
    const handle = new THREE.Mesh(new SmoothTorus(0.065, 0.016, 6, 10), rimIron);
    handle.position.set(sx * 0.33, 0.34, 0);
    handle.rotation.y = Math.PI / 2;
    g.add(handle);
  }
  const liquid = new THREE.Mesh(new THREE.CircleGeometry(0.245, 12), brew);
  liquid.rotation.x = -Math.PI / 2;
  liquid.position.y = 0.485;
  const b1 = new THREE.Mesh(new SmoothSphere(0.045, 6, 6), brew);
  b1.position.set(0.08, 0.5, 0.04);
  const b2 = new THREE.Mesh(new SmoothSphere(0.03, 6, 6), brew);
  b2.position.set(-0.09, 0.495, -0.05);
  g.add(belly, collar, lip, liquid, b1, b2);
  return finishModel(g);
}

export function createBarricadeMesh(): THREE.Group {
  const g = new THREE.Group();
  const wood = sharedMat('prop_wood_mid', () => new THREE.MeshStandardMaterial({ color: 0x7c4a24, roughness: 0.88 }));
  const darkWood = sharedMat('prop_wood_dark', () => new THREE.MeshStandardMaterial({ color: 0x4e2d15, roughness: 0.92 }));
  const iron = sharedMat('prop_rim_iron', () => new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.68, roughness: 0.4 }));
  for (const sx of [-0.36, 0.36]) {
    const post = new THREE.Mesh(new BevelBox(0.11, 0.92, 0.11), darkWood);
    post.position.set(sx, 0.46, -0.04);
    g.add(post);
  }
  for (let i = 0; i < 3; i++) {
    const plank = new THREE.Mesh(new BevelBox(0.92, 0.19, 0.1), i % 2 === 0 ? wood : darkWood);
    plank.position.set(0, 0.18 + i * 0.27, 0.04 + (i - 1) * 0.02);
    plank.rotation.z = (i - 1) * 0.07;
    plank.castShadow = true;
    g.add(plank);
  }
  const brace = new THREE.Mesh(new BevelBox(0.12, 0.94, 0.12), darkWood);
  brace.rotation.z = 0.54;
  brace.position.set(0, 0.47, 0.09);
  for (const [nx, ny] of [[-0.24, 0.22], [0, 0.47], [0.24, 0.72]]) {
    const bolt = new THREE.Mesh(new SmoothCylinder(0.028, 0.028, 0.05, 6), iron);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(nx, ny, 0.14);
    g.add(bolt);
  }
  g.add(brace);
  return finishModel(g);
}

export function createBookshelfMesh(): THREE.Group {
  const g = new THREE.Group();
  const wood = sharedMat('prop_wood_oak', () => new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 }));
  const trimWood = sharedMat('prop_wood_trim_dark', () => new THREE.MeshStandardMaterial({ color: 0x422614, roughness: 0.9 }));
  const back = new THREE.Mesh(new BevelBox(0.84, 1.08, 0.08), trimWood);
  back.position.set(0, 0.54, -0.16);
  const cornice = new THREE.Mesh(new BevelBox(0.92, 0.09, 0.44), trimWood);
  cornice.position.set(0, 1.08, 0);
  const plinth = new THREE.Mesh(new BevelBox(0.9, 0.1, 0.42), trimWood);
  plinth.position.set(0, 0.05, 0);
  g.add(back, cornice, plinth);
  for (const sx of [-0.41, 0.41]) {
    const side = new THREE.Mesh(new BevelBox(0.07, 1.04, 0.38), wood);
    side.position.set(sx, 0.54, 0);
    side.castShadow = true;
    g.add(side);
  }
  for (const sy of [0.36, 0.72]) {
    const shelf = new THREE.Mesh(new BevelBox(0.78, 0.05, 0.34), wood);
    shelf.position.set(0, sy, 0.01);
    g.add(shelf);
  }
  const bookColors = [0x991b1b, 0x1e40af, 0x166534, 0x92400e, 0x6b21a8, 0x7c2d12];
  for (let row = 0; row < 3; row++) {
    const baseY = 0.1 + row * 0.31;
    for (let b = 0; b < 6; b++) {
      const h = 0.2 + ((b * 7 + row * 3) % 4) * 0.022;
      const w = 0.095 + ((b + row) % 2) * 0.018;
      const book = new THREE.Mesh(
        new BevelBox(w, h, 0.22),
        sharedMat(`book_${(b + row * 2) % bookColors.length}`, () => new THREE.MeshStandardMaterial({
          color: bookColors[(b + row * 2) % bookColors.length],
          roughness: 0.76,
        }))
      );
      book.position.set(-0.29 + b * 0.118, baseY + h * 0.5, 0.04);
      if (b === 5 && row === 1) book.rotation.z = -0.18;
      g.add(book);
    }
  }
  return finishModel(g);
}

export function createIronBarsMesh(): THREE.Group {
  const g = new THREE.Group();
  const iron = sharedMat('prop_iron_bars', () => new THREE.MeshStandardMaterial({ color: 0x525d6e, metalness: 0.78, roughness: 0.38 }));
  for (let b = -1; b <= 1; b++) {
    const pole = new THREE.Mesh(new SmoothCylinder(0.036, 0.038, 1.16, 8), iron);
    pole.position.set(b * 0.26, 0.58, 0);
    const collar = new THREE.Mesh(new BevelBox(0.09, 0.07, 0.09), iron);
    collar.position.set(b * 0.26, 0.52, 0);
    g.add(pole, collar);
  }
  const railTop = new THREE.Mesh(new BevelBox(0.9, 0.08, 0.1), iron);
  railTop.position.y = 1.04;
  const railMid = railTop.clone();
  railMid.position.y = 0.52;
  const railBot = railTop.clone();
  railBot.position.y = 0.06;
  g.add(railTop, railMid, railBot);
  return finishModel(g);
}

export function createCrystalMesh(): THREE.Group {
  const g = new THREE.Group();
  const rockMat = sharedMat('prop_stone_dark', () => new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88 }));
  const mat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.88,
    roughness: 0.16,
    metalness: 0.22,
  });
  const base = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), rockMat);
  base.scale.set(1.2, 0.45, 1.1);
  base.position.y = 0.08;
  const main = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), mat);
  main.scale.set(0.7, 1.85, 0.7);
  main.position.set(0, 0.42, 0);
  const shardL = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), mat);
  shardL.scale.set(0.68, 1.4, 0.68);
  shardL.position.set(-0.17, 0.26, 0.09);
  shardL.rotation.z = 0.36;
  const shardR = shardL.clone();
  shardR.position.set(0.17, 0.24, -0.08);
  shardR.rotation.z = -0.34;
  g.add(base, main, shardL, shardR);
  return finishModel(g);
}

export function createStatueMesh(): THREE.Group {
  // Weathered carved stone guardian on stepped plinth with hooded cloak and resting greatsword
  const g = new THREE.Group();
  g.add(makeShadow(1.15));
  const stone = sharedMat('prop_statue_stone', () => new THREE.MeshStandardMaterial({ color: 0x8a95a3, roughness: 0.84 }));
  const darkStone = sharedMat('prop_stone_dark_warm', () => new THREE.MeshStandardMaterial({ color: 0x555f6d, roughness: 0.9 }));
  const plinthBase = new THREE.Mesh(new BevelBox(0.7, 0.12, 0.7), darkStone);
  plinthBase.position.y = 0.06;
  const plinthMid = new THREE.Mesh(new BevelBox(0.56, 0.18, 0.56), stone);
  plinthMid.position.y = 0.21;
  const plinthCap = new THREE.Mesh(new BevelBox(0.62, 0.06, 0.62), darkStone);
  plinthCap.position.y = 0.33;
  // Draped robe / cloak body
  const robe = new THREE.Mesh(new SmoothCylinder(0.15, 0.24, 0.48, 8), stone);
  robe.position.y = 0.6;
  robe.castShadow = true;
  const shoulders = new THREE.Mesh(new BevelBox(0.4, 0.12, 0.22), stone);
  shoulders.position.y = 0.83;
  const hood = new THREE.Mesh(new SmoothCone(0.15, 0.24, 7), stone);
  hood.position.set(0, 1.0, -0.01);
  const face = new THREE.Mesh(new SmoothSphere(0.085, 8, 6), darkStone);
  face.position.set(0, 0.96, 0.04);
  // Resting stone greatsword held vertically in front
  const blade = new THREE.Mesh(new BevelBox(0.065, 0.46, 0.03), darkStone);
  blade.position.set(0, 0.58, 0.18);
  const guard = new THREE.Mesh(new BevelBox(0.22, 0.04, 0.045), darkStone);
  guard.position.set(0, 0.81, 0.18);
  const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.035, 0), stone);
  pommel.position.set(0, 0.89, 0.18);
  g.add(plinthBase, plinthMid, plinthCap, robe, shoulders, hood, face, blade, guard, pommel);
  return finishModel(g);
}

export function createPylonMesh(active: boolean): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new SmoothCylinder(0.28, 0.34, 0.28, 8),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.4 })
  );
  base.position.y = 0.14;
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.28, 0),
    new THREE.MeshStandardMaterial({
      color: active ? 0xfacc15 : 0x475569,
      emissive: active ? 0xf59e0b : 0x0f172a,
      emissiveIntensity: active ? 1.5 : 0.15,
      metalness: 0.4,
      roughness: 0.2,
    })
  );
  core.scale.set(0.85, 1.5, 0.85);
  core.position.y = 0.68;
  g.add(base, core);
  if (active) {
    const ring = new THREE.Mesh(
      new SmoothTorus(0.36, 0.03, 6, 16),
      new THREE.MeshBasicMaterial({ color: 0xfde047 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.68;
    g.add(ring);
  }
  return finishModel(g);
}

export function createSlashArcMesh(colorHex = 0xfef08a): THREE.Mesh {
  const geo = new THREE.RingGeometry(0.24, 0.56, 14, 1, -Math.PI * 0.45, Math.PI * 0.9);
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -Math.PI / 2;
  return m;
}

export function createShrineMesh(kind: 'blood' | 'greed' | 'fate' | 'spring', used: boolean): THREE.Group {
  if (kind === 'spring') return createSpringMesh(used);
  const g = new THREE.Group();
  g.add(makeShadow(1.15));
  const stone = sharedMat('prop_shrine_stone', () => new THREE.MeshStandardMaterial({ color: 0x626873, roughness: 0.86 }));
  const darkStone = sharedMat('prop_shrine_dark', () => new THREE.MeshStandardMaterial({ color: 0x353942, roughness: 0.9 }));
  const dais1 = new THREE.Mesh(new SmoothCylinder(0.42, 0.46, 0.09, 8), darkStone);
  dais1.position.y = 0.045;
  const dais2 = new THREE.Mesh(new SmoothCylinder(0.34, 0.38, 0.08, 8), stone);
  dais2.position.y = 0.13;
  const altar = new THREE.Mesh(new BevelBox(0.44, 0.34, 0.36), stone);
  altar.position.y = 0.34;
  altar.castShadow = true;
  // Corner carved pilasters
  for (const sx of [-0.21, 0.21]) {
    for (const sz of [-0.17, 0.17]) {
      const col = new THREE.Mesh(new SmoothCylinder(0.036, 0.042, 0.36, 6), darkStone);
      col.position.set(sx, 0.34, sz);
      g.add(col);
    }
  }
  const topSlab = new THREE.Mesh(new BevelBox(0.56, 0.07, 0.48), darkStone);
  topSlab.position.y = 0.54;
  const topBevel = new THREE.Mesh(new BevelBox(0.48, 0.04, 0.4), stone);
  topBevel.position.y = 0.59;
  g.add(dais1, dais2, altar, topSlab, topBevel);

  const glowHex = kind === 'blood' ? 0xef4444 : kind === 'greed' ? 0xfacc15 : 0xa855f7;
  if (!used) {
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.145, 0),
      new THREE.MeshStandardMaterial({
        color: glowHex,
        emissive: glowHex,
        emissiveIntensity: 1.05,
        roughness: 0.2,
        metalness: 0.3,
      })
    );
    gem.position.y = 0.84;
    gem.userData.bob = 1;
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.39, 0.44, 20),
      new THREE.MeshBasicMaterial({ color: glowHex, side: THREE.DoubleSide, transparent: true, opacity: 0.42, depthWrite: false })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.03;
    g.add(gem, halo);
  }
  return finishModel(g);
}

/** Sanctuary spring (phase 4): a round stone basin of still water fed by a carved spout; dry once drunk. */
export function createSpringMesh(used: boolean): THREE.Group {
  const g = new THREE.Group();
  g.add(makeShadow(1.1));
  const stone = sharedMat('spring_stone', () => new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.85 }));
  const dark = sharedMat('spring_dark', () => new THREE.MeshStandardMaterial({ color: 0x3f4450, roughness: 0.92 }));
  const base = new THREE.Mesh(new SmoothCylinder(0.44, 0.48, 0.1, 14), dark);
  base.position.y = 0.05;
  const rim = new THREE.Mesh(new SmoothTorus(0.36, 0.07, 8, 20), stone);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.26;
  const bowl = new THREE.Mesh(new SmoothCylinder(0.36, 0.3, 0.2, 14), stone);
  bowl.position.y = 0.17;
  bowl.castShadow = true;
  const spout = new THREE.Mesh(new BevelBox(0.12, 0.42, 0.1), dark);
  spout.position.set(0, 0.43, -0.3);
  g.add(base, bowl, rim, spout);
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(0.31, 20),
    new THREE.MeshStandardMaterial({
      color: used ? 0x2a2f38 : 0x38bdf8,
      emissive: used ? 0x000000 : 0x0e7490,
      emissiveIntensity: used ? 0 : 0.6,
      roughness: 0.08,
      metalness: 0.2,
      transparent: true,
      opacity: used ? 0.5 : 0.85,
    })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.27;
  g.add(water);
  if (!used) {
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.44, 0.5, 24),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, side: THREE.DoubleSide, transparent: true, opacity: 0.35, depthWrite: false })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.03;
    g.add(halo);
  }
  return finishModel(g);
}

/**
 * Wall sconce (phase 4): an iron bracket and bowl on the room-facing side of a wall tile. `dx, dz` point from the
 * wall into the room. Cold sconces hold charred wood; lit ones a flame (the scene adds the glow).
 */
export function createSconceMesh(lit: boolean, dx: number, dz: number): THREE.Group {
  const g = new THREE.Group();
  const iron = sharedMat('sconce_iron', () => new THREE.MeshStandardMaterial({ color: 0x2f3237, metalness: 0.7, roughness: 0.45 }));
  const plate = new THREE.Mesh(new BevelBox(0.16, 0.26, 0.04), iron);
  plate.position.set(0, 0.95, 0);
  const arm = new THREE.Mesh(new SmoothCylinder(0.018, 0.018, 0.2, 6), iron);
  arm.rotation.x = Math.PI / 2;
  arm.position.set(0, 0.92, 0.1);
  const bowl = new THREE.Mesh(new SmoothCylinder(0.09, 0.05, 0.08, 10), iron);
  bowl.position.set(0, 0.97, 0.2);
  g.add(plate, arm, bowl);
  if (lit) {
    const flame = new THREE.Mesh(
      new SmoothCone(0.06, 0.2, 8),
      new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.92, depthWrite: false })
    );
    flame.position.set(0, 1.1, 0.2);
    flame.userData.flicker = 1;
    const core = new THREE.Mesh(new SmoothSphere(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff1b8 }));
    core.position.set(0, 1.04, 0.2);
    g.add(flame, core);
  } else {
    const char = sharedMat('sconce_char', () => new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 1 }));
    for (let i = 0; i < 3; i++) {
      const stick = new THREE.Mesh(new SmoothCylinder(0.014, 0.014, 0.12, 5), char);
      stick.position.set(-0.03 + i * 0.03, 1.02, 0.2);
      stick.rotation.z = (i - 1) * 0.5;
      g.add(stick);
    }
  }
  // face the room: the bracket is built facing +z, sitting on the wall face
  g.rotation.y = Math.atan2(dx, dz);
  g.position.set(dx * 0.5, 0, dz * 0.5);
  const root = new THREE.Group();
  root.add(g);
  return finishModel(root);
}

export function createBarrelMesh(kind: 'explosive' | 'oil'): THREE.Group {
  // Coopered wooden barrel: 12 curved vertical staves with alternating wood grain tones,
  // recessed beveled top/bottom lids, hammered iron hoops with rivets, and hazard/oil band.
  const g = new THREE.Group();
  g.add(makeShadow(0.82));
  const woodA = sharedMat(`barrel_wood_a_${kind}`, () => new THREE.MeshStandardMaterial({
    color: kind === 'explosive' ? 0x7c3619 : 0x613e22,
    roughness: 0.86,
  }));
  const woodB = sharedMat(`barrel_wood_b_${kind}`, () => new THREE.MeshStandardMaterial({
    color: kind === 'explosive' ? 0x652a12 : 0x4e3019,
    roughness: 0.9,
  }));
  const ironMat = sharedMat('barrel_iron', () => new THREE.MeshStandardMaterial({
    color: 0x3b4252,
    metalness: 0.72,
    roughness: 0.42,
  }));
  const accentMat = new THREE.MeshStandardMaterial({
    color: kind === 'explosive' ? 0xdc2626 : 0xd97706,
    emissive: kind === 'explosive' ? 0x7f1d1d : 0x78350f,
    emissiveIntensity: 0.28,
    roughness: 0.55,
  });

  // Inner core + recessed top lid
  const lid = new THREE.Mesh(new SmoothCylinder(0.21, 0.21, 0.46, 12), woodB);
  lid.position.y = 0.25;
  lid.castShadow = true;
  lid.receiveShadow = true;
  g.add(lid);

  // 12 individual wooden staves with subtle barrel bulge
  const staveCount = 12;
  const staveGeo = new BevelBox(0.115, 0.52, 0.045);
  for (let i = 0; i < staveCount; i++) {
    const ang = (i / staveCount) * Math.PI * 2;
    const stave = new THREE.Mesh(staveGeo, i % 2 === 0 ? woodA : woodB);
    stave.position.set(Math.cos(ang) * 0.215, 0.26, Math.sin(ang) * 0.215);
    stave.rotation.y = -ang + Math.PI / 2;
    stave.castShadow = true;
    g.add(stave);
  }

  // Beveled top rim & hammered iron hoops
  const topRim = new THREE.Mesh(new SmoothTorus(0.222, 0.022, 6, 16), woodA);
  topRim.rotation.x = Math.PI / 2;
  topRim.position.y = 0.51;
  g.add(topRim);

  for (const [hy, hr] of [[0.11, 0.238], [0.41, 0.242]]) {
    const hoop = new THREE.Mesh(new SmoothTorus(hr, 0.02, 6, 16), ironMat);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = hy;
    g.add(hoop);
  }
  // Center painted hazard/oil band
  const centerBand = new THREE.Mesh(new SmoothCylinder(0.244, 0.244, 0.065, 14, 1, true), accentMat);
  centerBand.position.y = 0.26;
  g.add(centerBand);

  return finishModel(g);
}

export function createLeverMesh(on: boolean): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = sharedMat('prop_stone_dark_smooth', () => new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 }));
  const ironMat = sharedMat('barrel_iron_light', () => new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.72, roughness: 0.38 }));
  const base = new THREE.Mesh(new BevelBox(0.4, 0.1, 0.34), stoneMat);
  base.position.y = 0.05;
  const housing = new THREE.Mesh(new BevelBox(0.22, 0.12, 0.16), ironMat);
  housing.position.y = 0.12;
  const handle = new THREE.Mesh(new SmoothCylinder(0.028, 0.032, 0.44, 6), ironMat);
  handle.position.set(on ? 0.09 : -0.09, 0.28, 0);
  handle.rotation.z = on ? -0.45 : 0.45;
  const knob = new THREE.Mesh(
    new SmoothSphere(0.072, 8, 8),
    new THREE.MeshStandardMaterial({
      color: on ? 0x22c55e : 0xef4444,
      emissive: on ? 0x16a34a : 0xdc2626,
      emissiveIntensity: 0.65,
      roughness: 0.3,
    })
  );
  knob.position.set(on ? 0.19 : -0.19, 0.46, 0);
  g.add(base, housing, handle, knob);
  return finishModel(g);
}

export function createPressurePlateMesh(): THREE.Group {
  const g = new THREE.Group();
  const frameMat = sharedMat('plate_frame', () => new THREE.MeshStandardMaterial({ color: 0x3f4654, roughness: 0.85 }));
  const brassMat = sharedMat('plate_brass', () =>
    new THREE.MeshStandardMaterial({ color: 0xd4a017, emissive: 0x854d0e, emissiveIntensity: 0.24, roughness: 0.45, metalness: 0.58 })
  );
  const rivetMat = sharedMat('barrel_iron_light', () => new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.72, roughness: 0.38 }));
  const runeMat = sharedMat('plate_rune', () =>
    new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xf59e0b, emissiveIntensity: 0.7, roughness: 0.3 })
  );
  // sunken stone frame, four brass quarters split by a carved cross, a glowing boss in the middle, rivets at the corners
  const frame = new THREE.Mesh(new BevelBox(0.78, 0.04, 0.78), frameMat);
  frame.position.y = 0.02;
  frame.receiveShadow = true;
  g.add(frame);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const q = new THREE.Mesh(new BevelBox(0.29, 0.05, 0.29), brassMat);
      q.position.set(sx * 0.158, 0.045, sz * 0.158);
      q.receiveShadow = true;
      const rivet = new THREE.Mesh(new SmoothSphere(0.022, 8, 6), rivetMat);
      rivet.position.set(sx * 0.34, 0.042, sz * 0.34);
      g.add(q, rivet);
    }
  }
  const boss = new THREE.Mesh(new SmoothCylinder(0.07, 0.08, 0.03, 16), runeMat);
  boss.position.y = 0.07;
  g.add(boss);
  mergeStaticParts(g);
  return g;
}

export function createPushBlockMesh(): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = sharedMat('prop_push_stone', () => new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.82, metalness: 0.15 }));
  const trimMat = sharedMat('prop_push_trim', () => new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88 }));
  const ironMat = sharedMat('barrel_iron_light', () => new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.72, roughness: 0.38 }));
  const scuffMat = sharedMat('prop_push_scuff', () => new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }));
  const runeMat = sharedMat('prop_push_rune', () =>
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.6, roughness: 0.2 })
  );
  const block = new THREE.Mesh(new BevelBox(0.74, 0.6, 0.74), stoneMat);
  block.position.y = 0.38;
  block.castShadow = true;
  block.receiveShadow = true;
  const cap = new THREE.Mesh(new BevelBox(0.78, 0.08, 0.78), trimMat);
  cap.position.y = 0.7;
  cap.castShadow = true;
  const base = new THREE.Mesh(new BevelBox(0.78, 0.08, 0.78), trimMat);
  base.position.y = 0.04;
  g.add(block, cap, base);
  // a carved band around the middle and an iron pull ring on every face, so it reads as something to shove
  const band = new THREE.Mesh(new BevelBox(0.76, 0.05, 0.76), trimMat);
  band.position.y = 0.4;
  g.add(band);
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    const ring = new THREE.Mesh(new SmoothTorus(0.06, 0.012, 6, 16), ironMat);
    ring.position.set(Math.sin(a) * 0.385, 0.28, Math.cos(a) * 0.385);
    ring.rotation.y = a;
    const staple = new THREE.Mesh(new BevelBox(0.05, 0.04, 0.03), ironMat);
    staple.position.set(Math.sin(a) * 0.375, 0.34, Math.cos(a) * 0.375);
    staple.rotation.y = a;
    g.add(ring, staple);
  }
  // drag marks on the floor either side
  for (const sx of [-0.22, 0.22]) {
    const scuff = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.1), scuffMat);
    scuff.rotation.x = -Math.PI / 2;
    scuff.position.set(sx, 0.012, 0.44);
    g.add(scuff);
  }
  const rune = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), runeMat);
  rune.scale.set(1.2, 0.35, 1.2);
  rune.position.y = 0.75;
  g.add(rune);
  mergeStaticParts(g);
  return finishModel(g);
}

/**
 * Collapsing bridge (phase 7): planks laid across two side beams, one plank already cracked and sagging. Spans along z;
 * rotate it a quarter turn for a bridge that runs east-west.
 */
export function createBridgeMesh(): THREE.Group {
  const g = new THREE.Group();
  const plankMat = sharedMat('bridge_plank', () => new THREE.MeshStandardMaterial({ color: 0x8a4a1c, roughness: 0.9 }));
  const darkMat = sharedMat('bridge_beam', () => new THREE.MeshStandardMaterial({ color: 0x4a2a12, roughness: 0.92 }));
  const ropeMat = sharedMat('bridge_rope', () => new THREE.MeshStandardMaterial({ color: 0xb08d57, roughness: 0.95 }));
  for (const sx of [-1, 1]) {
    const beam = new THREE.Mesh(new BevelBox(0.08, 0.07, 1.02), darkMat);
    beam.position.set(sx * 0.4, 0.03, 0);
    beam.castShadow = true;
    const post = new THREE.Mesh(new SmoothCylinder(0.03, 0.035, 0.26, 8), darkMat);
    post.position.set(sx * 0.42, 0.15, 0.46);
    const post2 = post.clone();
    post2.position.z = -0.46;
    const rope = new THREE.Mesh(new SmoothCylinder(0.009, 0.009, 0.92, 6), ropeMat);
    rope.rotation.x = Math.PI / 2;
    rope.position.set(sx * 0.42, 0.24, 0);
    g.add(beam, post, post2, rope);
  }
  for (let k = 0; k < 6; k++) {
    const z = -0.42 + k * 0.168;
    const plank = new THREE.Mesh(new BevelBox(0.86, 0.04, 0.14), k === 3 ? darkMat : plankMat);
    plank.position.set(Math.sin(k * 2.1) * 0.02, 0.08, z);
    plank.rotation.y = Math.sin(k * 1.7) * 0.04;
    if (k === 3) {
      // the cracked one sags
      plank.position.y = 0.06;
      plank.rotation.z = 0.12;
    }
    plank.receiveShadow = true;
    g.add(plank);
  }
  mergeStaticParts(g);
  return g;
}

export function createVaultGateMesh(): THREE.Group {
  const g = new THREE.Group();
  const barMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.3 });
  for (let i = -2; i <= 2; i++) {
    const bar = new THREE.Mesh(new SmoothCylinder(0.035, 0.035, 1.15, 6), barMat);
    bar.position.set(i * 0.18, 0.58, 0);
    g.add(bar);
  }
  const cross = new THREE.Mesh(new BevelBox(0.92, 0.1, 0.08), barMat);
  cross.position.set(0, 0.6, 0);
  g.add(cross);
  return finishModel(g);
}

/** Framed magical force-field barrier across an optional challenge room's doorway. */
export function createRuneSealMesh(): THREE.Group {
  const g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.45 });
  const runeMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.8,
    roughness: 0.25,
  });
  const fieldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 0.9,
    transparent: true,
    opacity: 0.26,
    roughness: 0.15,
    metalness: 0.1,
    depthWrite: false,
  });

  // Carved iron/stone jamb pillars + lintel framing the doorway
  const pillarGeo = new BevelBox(0.11, 1.12, 0.14);
  const bandGeo = new BevelBox(0.13, 0.05, 0.16);
  for (const sx of [-0.43, 0.43]) {
    const pillar = new THREE.Mesh(pillarGeo, frameMat);
    pillar.position.set(sx, 0.56, 0);
    g.add(pillar);
    for (const by of [0.22, 0.92]) {
      const band = new THREE.Mesh(bandGeo, runeMat);
      band.position.set(sx, by, 0);
      g.add(band);
    }
  }
  const lintel = new THREE.Mesh(new BevelBox(0.98, 0.09, 0.16), frameMat);
  lintel.position.set(0, 1.1, 0);
  g.add(lintel);

  // Single translucent energy curtain spanning cleanly between the pillars
  const curtain = new THREE.Mesh(new BevelBox(0.82, 1.04, 0.04), fieldMat);
  curtain.position.set(0, 0.55, 0);
  g.add(curtain);

  // Central sigil ring + floating diamond core + horizontal energy filaments
  const ring = new THREE.Mesh(new SmoothTorus(0.21, 0.018, 8, 28), runeMat);
  ring.position.set(0, 0.58, 0);
  g.add(ring);

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), runeMat);
  core.position.set(0, 0.58, 0);
  g.add(core);

  const filament = new THREE.Mesh(new BevelBox(0.76, 0.018, 0.02), runeMat);
  filament.position.set(0, 0.58, 0);
  g.add(filament);

  return g;
}

/**
 * Distinct 3D environmental hazard models for discovered traps:
 * - Mechanical spike / dart traps: iron grating with metallic spike tips
 * - Alarm traps: bronze bell/trip-plate mechanism
 * - Elemental / arcane rune traps (fire, poison, frost, lightning, warp, summon, grim): carved stone sigil ring + subtle tactical glow
 */
export function createTrapMesh(kind?: string): THREE.Group {
  const g = new THREE.Group();
  const k = (kind || 'dart').toLowerCase();

  const stoneBaseMat = sharedMat('trap_stone_base', () => new THREE.MeshStandardMaterial({
    color: 0x3b3f46,
    roughness: 0.88,
    metalness: 0.12,
  }));
  const ironMat = sharedMat('trap_iron', () => new THREE.MeshStandardMaterial({
    color: 0x6b7280,
    roughness: 0.45,
    metalness: 0.78,
  }));
  const bronzeMat = sharedMat('trap_bronze', () => new THREE.MeshStandardMaterial({
    color: 0xb47b38,
    roughness: 0.42,
    metalness: 0.72,
  }));

  // Recessed stone housing frame
  const base = new THREE.Mesh(new BevelBox(0.68, 0.036, 0.68), stoneBaseMat);
  base.position.y = 0.018;
  g.add(base);

  if (k.includes('dart') || k.includes('spike') || k.includes('gripping') || k.includes('rock')) {
    // Iron spike plate with 5 metallic spikes
    const plate = new THREE.Mesh(new BevelBox(0.56, 0.024, 0.56), ironMat);
    plate.position.y = 0.04;
    g.add(plate);
    const spikeGeo = new SmoothCone(0.036, 0.14, 5);
    const offsets = [
      [0, 0],
      [-0.17, -0.17],
      [0.17, -0.17],
      [-0.17, 0.17],
      [0.17, 0.17],
    ];
    for (const [ox, oz] of offsets) {
      const spike = new THREE.Mesh(spikeGeo, ironMat);
      spike.position.set(ox, 0.11, oz);
      g.add(spike);
    }
    return g;
  }

  if (k.includes('alarm')) {
    // Bronze trip-plate with miniature alarm bell & clapper
    const rim = new THREE.Mesh(new SmoothTorus(0.24, 0.024, 6, 14), bronzeMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.045;
    const bell = new THREE.Mesh(new SmoothCylinder(0.06, 0.11, 0.12, 10), bronzeMat);
    bell.position.y = 0.095;
    const beaconMat = sharedMat('trap_alarm_glow', () => new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.65,
      roughness: 0.4,
    }));
    const clapper = new THREE.Mesh(new SmoothSphere(0.032, 6, 5), beaconMat);
    clapper.position.y = 0.16;
    g.add(rim, bell, clapper);
    return g;
  }

  // Elemental & Arcane Rune Traps (fire, poison, frost, lightning, teleport, summon, grim, etc.)
  const runePalette: Record<string, { col: number; em: number }> = {
    fire: { col: 0xf97316, em: 0xea580c },
    blaze: { col: 0xf97316, em: 0xea580c },
    poison: { col: 0x4ade80, em: 0x16a34a },
    toxic: { col: 0x4ade80, em: 0x16a34a },
    frost: { col: 0x38bdf8, em: 0x0284c7 },
    chill: { col: 0x38bdf8, em: 0x0284c7 },
    lightning: { col: 0xfacc15, em: 0xca8a04 },
    shock: { col: 0xfacc15, em: 0xca8a04 },
    teleport: { col: 0xc084fc, em: 0x9333ea },
    warp: { col: 0xc084fc, em: 0x9333ea },
    summon: { col: 0xf472b6, em: 0xdb2777 },
    grim: { col: 0xef4444, em: 0xb91c1c },
  };
  let pal = { col: 0xe879f9, em: 0xa21caf };
  for (const [key, val] of Object.entries(runePalette)) {
    if (k.includes(key)) {
      pal = val;
      break;
    }
  }
  const runeMat = sharedMat(`trap_rune_${pal.col.toString(16)}`, () => new THREE.MeshStandardMaterial({
    color: pal.col,
    emissive: pal.em,
    emissiveIntensity: 0.72,
    roughness: 0.35,
  }));

  const outerRing = new THREE.Mesh(new SmoothTorus(0.25, 0.02, 6, 16), runeMat);
  outerRing.rotation.x = Math.PI / 2;
  outerRing.position.y = 0.044;
  const innerSigil = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), runeMat);
  innerSigil.scale.set(1, 0.35, 1);
  innerSigil.position.y = 0.055;
  const cornerPosts = [
    [-0.26, -0.26],
    [0.26, -0.26],
    [-0.26, 0.26],
    [0.26, 0.26],
  ];
  const postGeo = new BevelBox(0.06, 0.06, 0.06);
  for (const [cx, cz] of cornerPosts) {
    const post = new THREE.Mesh(postGeo, bronzeMat);
    post.position.set(cx, 0.045, cz);
    g.add(post);
  }
  g.add(outerRing, innerSigil);
  return g;
}
