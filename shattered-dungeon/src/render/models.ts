import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Enemy, HeroClass, HeroEquipment, Item } from '../core/types';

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
  sleepSprite?: THREE.Sprite;
  alertSprite?: THREE.Sprite;
  alertTimer?: number;
  alertKind?: 'alert' | 'lost' | null;
  windupKind?: 'none' | 'melee' | 'ranged' | 'aoe' | 'critical';
  windupOrb?: THREE.Mesh;
  silhouetteMesh?: THREE.Mesh;
  upgradeGlow?: THREE.Mesh;
  hitFlash: number;
  lunge: { dx: number; dz: number; t: number; style?: AttackStyle; speed?: number };
  /** Defender reaction (#2584 item 8): lean away from the blow; a crit staggers longer. */
  flinch?: { dx: number; dz: number; t: number; speed: number };
  baseScale: number;
  kind: string;
}

/** Attack moves per weapon family (#2584 item 8); enemies use 'lunge'. */
export type AttackStyle = 'lunge' | 'arc' | 'thrust' | 'smash' | 'jab2' | 'draw' | 'flick';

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

/** Extra materials shared by every monster that uses them (steel, wood, glows), marked shared so removal never disposes them. */
const SHARED_MATS = new Map<string, THREE.Material>();
function sharedMat(key: string, make: () => THREE.Material): THREE.Material {
  let m = SHARED_MATS.get(key);
  if (!m) {
    m = make();
    m.userData.shared = true;
    SHARED_MATS.set(key, m);
  }
  return m;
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

/**
 * Adds subtle sculptural Fresnel rim lighting to actor materials so silhouettes separate cleanly
 * from shadowed dungeon stone on both desktop and mobile screens. Uses a fixed cache key so
 * Three.js shares one compiled program across all rim-lit actors.
 */
function applyRimLight(
  mat: THREE.MeshStandardMaterial,
  colorHex = 0x9ec5ea,
  strength = 0.34
): THREE.MeshStandardMaterial {
  const rimCol = new THREE.Color(colorHex);
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = { value: rimCol };
    shader.uniforms.uRimStrength = { value: strength };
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
  };
  mat.customProgramCacheKey = () => 'torchworn_actor_rim_v1';
  return mat;
}

function makeShadow(radius = 1): THREE.Mesh {
  const m = new THREE.Mesh(sharedShadowGeo, getSharedShadowMat());
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.022;
  m.scale.setScalar(radius);
  m.renderOrder = 1;
  return m;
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
  const shadow = makeShadow(1.0);
  root.add(shadow, body);

  const palettes: Record<HeroClass, { primary: number; secondary: number; accent: number }> = {
    warrior: { primary: 0x6f7f91, secondary: 0x9e322a, accent: 0x38bdf8 },
    mage: { primary: 0x3b4cca, secondary: 0x1e293b, accent: 0x60a5fa },
    rogue: { primary: 0x334155, secondary: 0x1e1b2e, accent: 0x818cf8 },
    huntress: { primary: 0x2d6a4f, secondary: 0x5c4033, accent: 0x4ade80 },
    duelist: { primary: 0x9d174d, secondary: 0x334155, accent: 0xf472b6 },
    cleric: { primary: 0xe2e8f0, secondary: 0x92400e, accent: 0xfacc15 },
  };
  const pal = palettes[heroClass] ?? palettes.warrior;

  const armorTier = equipment?.armor?.tier ?? 1;
  const armorColors: Record<number, { color: number; metalness: number; roughness: number }> = {
    1: { color: pal.primary, metalness: 0.12, roughness: 0.72 },
    2: { color: 0x7c4a21, metalness: 0.18, roughness: 0.65 },
    3: { color: 0x94a3b8, metalness: 0.55, roughness: 0.42 },
    4: { color: 0x64748b, metalness: 0.68, roughness: 0.34 },
    5: { color: 0xdbeafe, metalness: 0.85, roughness: 0.22 },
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
    new THREE.MeshStandardMaterial({ color: 0xd0dbe6, roughness: 0.34, metalness: 0.72 }),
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
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.056, 0.13, 8), secMat);
    thigh.position.set(0, -0.04, 0);
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), armorTier >= 2 || heroClass === 'warrior' ? steelMat : primaryMat);
    knee.position.set(0, -0.10, 0.018);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.052, 0.11, 8), bootMat);
    shin.position.set(0, -0.16, 0);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.058, 0.032, 8), bootMat);
    cuff.position.set(0, -0.115, 0);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.055, 0.155), bootMat);
    foot.position.set(0, -0.215, 0.03);
    g.add(thigh, knee, shin, cuff, foot);
    return g;
  };
  const legL = makeLeg(-1);
  const legR = makeLeg(1);

  // Sculpted torso (layered chest armor, waist tassets, leather cross-strap & belt with bronze buckle)
  const torsoRadius = 0.175 + (armorTier - 1) * 0.014;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(torsoRadius * 1.15, torsoRadius * 0.86, 0.36, 12), primaryMat);
  torso.position.set(0, 0.43, 0);

  const beltMat = sharedMat('hero_belt', () => new THREE.MeshStandardMaterial({ color: 0x3b2a1c, roughness: 0.85 }));
  const buckleMat = sharedMat('hero_buckle', () => new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.35, metalness: 0.75 }));
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(torsoRadius * 0.96, torsoRadius * 0.96, 0.065, 12), beltMat);
  belt.position.set(0, 0.27, 0);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.062, 0.042), buckleMat);
  buckle.position.set(0, 0.27, torsoRadius * 0.95);
  // Diagonal leather baldric / chest strap
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.38, torsoRadius * 1.98), beltMat);
  strap.position.set(0, 0.44, 0.005);
  strap.rotation.z = 0.56;

  // Articulated off-hand arm (upper arm, forearm, leather glove)
  const armL = new THREE.Group();
  armL.position.set(-torsoRadius - 0.045, 0.52, 0.01);
  armL.rotation.z = 0.22;
  const upperArmL = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.046, 0.16, 8), primaryMat);
  upperArmL.position.set(0, -0.07, 0);
  const foreArmL = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.04, 0.14, 8), secMat);
  foreArmL.position.set(-0.01, -0.18, 0.04);
  foreArmL.rotation.x = -0.35;
  const gloveL = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), beltMat);
  gloveL.position.set(-0.015, -0.25, 0.075);
  armL.add(upperArmL, foreArmL, gloveL);

  // Rounded stylized head with eyes
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 12, 10), skinMat);
  head.position.set(0, 0.75, 0);
  const eyeMat = sharedMat('hero_eye', () => new THREE.MeshBasicMaterial({ color: 0x111827 }));
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeMat);
  eyeL.position.set(-0.055, 0.76, 0.135);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.055;
  body.add(legL, legR, torso, belt, buckle, strap, armL, head, eyeL, eyeR);

  // Layered shoulder guards (beveled pauldrons, always visible for Vanguard)
  if (armorTier >= 2 || heroClass === 'warrior') {
    const pauldronGeo = new THREE.SphereGeometry(0.105 + (armorTier - 1) * 0.008, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65);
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
    const chestPlate = new THREE.Mesh(new THREE.CylinderGeometry(torsoRadius * 1.12, torsoRadius * 0.92, 0.24, 10, 1, false, -0.95, 1.9), steelMat);
    chestPlate.position.set(0, 0.46, 0.025);
    const tassetL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.11, 0.045), steelMat);
    tassetL.position.set(-0.10, 0.21, 0.12);
    tassetL.rotation.x = -0.15;
    const tassetR = tassetL.clone();
    tassetR.position.x = 0.10;
    body.add(chestPlate, tassetL, tassetR);
  }
  if (armorTier >= 5) {
    const plateCrown = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 6, 12), buckleMat);
    plateCrown.rotation.x = Math.PI / 2;
    plateCrown.position.set(0, 0.88, 0);
    body.add(plateCrown);
  }

  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(torsoRadius + 0.09, 0.46, 0.06);
  // Articulated weapon-side arm & leather glove attached to weaponPivot
  const upperArmR = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.046, 0.16, 8), primaryMat);
  upperArmR.position.set(-0.02, 0.02, -0.02);
  upperArmR.rotation.z = -0.18;
  const gloveR = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), beltMat);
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
      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.88, 6), new THREE.MeshStandardMaterial({ color: 0x6b4423 }));
      staff.position.set(0, 0.04, 0);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), accentMat);
      orb.position.set(0, 0.5, 0);
      weaponPivot.add(staff, orb);
    } else if (wTpl.includes('dagger') || wTpl.includes('dirk') || wTpl.includes('sai')) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.28, 0.055), weaponMat);
      blade.position.set(0, 0.04, 0.06);
      blade.rotation.x = 0.8;
      weaponPivot.add(blade);
    } else if (wTpl.includes('greatsword') || wTpl.includes('longsword') || wTpl.includes('runic_blade')) {
      const isGreat = wTpl.includes('greatsword');
      const blade = new THREE.Mesh(new THREE.BoxGeometry(isGreat ? 0.1 : 0.07, isGreat ? 0.76 : 0.58, 0.05), weaponMat);
      blade.position.set(0, isGreat ? 0.28 : 0.2, 0.05);
      blade.rotation.x = 0.5;
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.07), secMat);
      guard.position.set(0, -0.02, 0.04);
      weaponPivot.add(blade, guard);
    } else if (wTpl.includes('axe') || wTpl.includes('hammer') || wTpl.includes('mace') || wTpl.includes('flail') || wTpl.includes('cudgel')) {
      const haft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.58, 6), new THREE.MeshStandardMaterial({ color: 0x78350f }));
      haft.position.set(0, 0.14, 0.04);
      haft.rotation.x = 0.55;
      const headW = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.12), weaponMat);
      headW.position.set(0, 0.34, 0.16);
      weaponPivot.add(haft, headW);
    } else if (wTpl.includes('spear') || wTpl.includes('glaive')) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.96, 6), new THREE.MeshStandardMaterial({ color: 0x78350f }));
      pole.position.set(0, 0.2, 0.04);
      pole.rotation.x = 0.45;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.22, 4), weaponMat);
      tip.position.set(0, 0.62, 0.26);
      tip.rotation.x = 0.45;
      weaponPivot.add(pole, tip);
    } else {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.46, 0.07), weaponMat);
      blade.position.set(0, 0.16, 0.04);
      blade.rotation.x = 0.55;
      weaponPivot.add(blade);
    }
  }

  let shieldPivot: THREE.Group | undefined;
  if (heroClass === 'warrior') {
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.178, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.68), steelMat);
    helm.position.set(0, 0.78, 0);
    const browRim = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.018, 6, 14), buckleMat);
    browRim.rotation.x = Math.PI / 2;
    browRim.position.set(0, 0.80, 0);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.042, 0.07), sharedMat('visor_slit', () => new THREE.MeshBasicMaterial({ color: 0x0f172a })));
    visor.position.set(0, 0.77, 0.145);
    const cheekL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.11, 0.11), steelMat);
    cheekL.position.set(-0.14, 0.70, 0.04);
    const cheekR = cheekL.clone();
    cheekR.position.x = 0.14;
    // Sculpted decorative crest plume
    const crestBase = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.06, 0.24), buckleMat);
    crestBase.position.set(0, 0.945, -0.02);
    const crestPlume = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.055, 0.24, 8), secMat);
    crestPlume.scale.set(0.6, 1.0, 1.35);
    crestPlume.rotation.x = -0.62;
    crestPlume.position.set(0, 1.01, -0.08);
    const cape = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.26, 0.44, 8, 1, true, Math.PI * 0.65, Math.PI * 0.7), secMat);
    cape.material = secMat.clone();
    (cape.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    cape.position.set(0, 0.39, -0.04);
    if (!wTpl) {
      // Properly proportioned tapered sword with pommel, grip, crossguard, and blade
      const swordGroup = new THREE.Group();
      swordGroup.position.set(0, -0.04, 0.04);
      swordGroup.rotation.x = 0.52;
      const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), buckleMat);
      pommel.position.set(0, -0.10, 0);
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.12, 8), beltMat);
      grip.position.set(0, -0.03, 0);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.032, 0.045), buckleMat);
      guard.position.set(0, 0.035, 0);
      const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.042, 0.50, 4), weaponMat);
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
    outline.moveTo(-0.18, 0.20);
    outline.lineTo(0.18, 0.20);
    outline.lineTo(0.17, -0.015);
    outline.lineTo(0.105, -0.145);
    outline.lineTo(0, -0.235);
    outline.lineTo(-0.105, -0.145);
    outline.lineTo(-0.17, -0.015);
    outline.closePath();

    const rim = new THREE.Mesh(new THREE.ExtrudeGeometry(outline, {
      depth: 0.048,
      bevelSize: 0.016,
      bevelThickness: 0.014,
      bevelSegments: 2,
    }), steelMat);
    const face = new THREE.Mesh(new THREE.ShapeGeometry(outline), secMat);
    face.scale.set(0.84, 0.85, 1);
    face.position.z = 0.062;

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
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.31, 0.036, 14), primaryMat);
    hatBrim.position.set(0, 0.85, 0);
    hatBrim.rotation.x = 0.06;
    const hatBand = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.024, 6, 14), robeTrimMat);
    hatBand.rotation.x = Math.PI / 2;
    hatBand.position.set(0, 0.88, 0);
    const hatClasp = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), accentMat);
    hatClasp.position.set(0, 0.885, 0.175);
    const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.32, 12), primaryMat);
    hatCone.position.set(0, 1.03, -0.02);
    hatCone.rotation.x = -0.14;
    const hatTip = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.19, 8), primaryMat);
    hatTip.position.set(0.04, 1.21, -0.09);
    hatTip.rotation.set(-0.55, 0, -0.25);

    // Layered draped robe skirt + vertical cloth folds + gold hem trim
    const robeInner = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.22, 0.30, 12), robeInnerMat);
    robeInner.position.set(0, 0.16, 0);
    const robeSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.265, 0.28, 12), primaryMat);
    robeSkirt.position.set(0, 0.17, 0);
    const robeHem = new THREE.Mesh(new THREE.TorusGeometry(0.258, 0.014, 6, 16), robeTrimMat);
    robeHem.rotation.x = Math.PI / 2;
    robeHem.position.set(0, 0.04, 0);
    // Subtle sculpted cloth folds around the skirt
    for (let f = 0; f < 5; f++) {
      const ang = (f / 5) * Math.PI * 2 + 0.3;
      const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.032, 0.26, 6), primaryMat);
      fold.position.set(Math.sin(ang) * 0.19, 0.16, Math.cos(ang) * 0.19);
      body.add(fold);
    }

    // Embroidered arcane stole/tabard down the front + shoulder mantle
    const stole = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.44, 0.03), robeTrimMat);
    stole.position.set(0, 0.31, 0.165);
    const mantle = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.245, 0.13, 12), secMat);
    mantle.position.set(0, 0.61, 0);
    const mantleTrim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 6, 14), robeTrimMat);
    mantleTrim.rotation.x = Math.PI / 2;
    mantleTrim.position.set(0, 0.55, 0);

    // Flared wizard sleeves
    for (const sx of [-1, 1]) {
      const sleeve = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.20, 8), primaryMat);
      sleeve.position.set(sx * 0.24, 0.44, 0.04);
      sleeve.rotation.z = sx * 0.28;
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.011, 5, 10), robeTrimMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(sx * 0.26, 0.35, 0.04);
      body.add(sleeve, cuff);
    }

    // Belt with arcane scroll pouch & mana vial
    const sashBelt = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.024, 6, 12), leatherMat);
    sashBelt.rotation.x = Math.PI / 2;
    sashBelt.position.set(0, 0.34, 0);
    const hipVial = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.085, 7), accentMat);
    hipVial.position.set(-0.17, 0.28, 0.06);
    const hipPouch = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.05), leatherMat);
    hipPouch.position.set(0.17, 0.28, 0.05);

    if (!wTpl) {
      const staff = new THREE.Mesh(
        new THREE.CylinderGeometry(0.024, 0.032, 0.96, 8),
        sharedMat('mage_staff', () => new THREE.MeshStandardMaterial({ color: 0x5c3a1e, roughness: 0.82 }))
      );
      staff.position.set(0, 0.06, 0);
      const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.09, 8), robeTrimMat);
      ferrule.position.set(0, 0.46, 0);
      const prongL = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.14, 0.018), robeTrimMat);
      prongL.position.set(-0.055, 0.54, 0);
      prongL.rotation.z = 0.26;
      const prongR = prongL.clone();
      prongR.position.x = 0.055;
      prongR.rotation.z = -0.26;
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.092, 0), accentMat);
      orb.position.set(0, 0.57, 0);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.014, 6, 14), robeTrimMat);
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
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.185, 10, 8), primaryMat);
    hood.scale.set(1.02, 1.0, 1.12);
    hood.position.set(0, 0.77, -0.03);
    const cowl = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.24, 8), primaryMat);
    cowl.rotation.x = -0.85;
    cowl.position.set(0, 0.76, -0.17);
    const cape = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.26, 0.48, 8, 1, true, Math.PI * 0.6, Math.PI * 0.8), secMat);
    cape.material = secMat.clone();
    (cape.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    cape.position.set(0, 0.36, -0.03);
    if (!wTpl) {
      const daggerR = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.32, 4), weaponMat);
      daggerR.position.set(0, 0.06, 0.08);
      daggerR.rotation.x = 0.85;
      weaponPivot.add(daggerR);
    }
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), accentMat);
    gem.position.set(0, 0.52, 0.16);
    body.add(hood, cowl, cape, gem);
  } else if (heroClass === 'huntress') {
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.7), primaryMat);
    hood.position.set(0, 0.77, -0.02);
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.026, 6, 14, Math.PI), accentMat);
    bow.position.set(-0.28, 0.46, 0.1);
    bow.rotation.y = Math.PI / 2;
    const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.36, 8), secMat);
    quiver.position.set(0.11, 0.48, -0.18);
    quiver.rotation.z = -0.35;
    const fletch = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.09, 6), accentMat);
    fletch.position.set(0.18, 0.66, -0.18);
    fletch.rotation.z = -0.35;
    body.add(hood, bow, quiver, fletch);
  } else if (heroClass === 'duelist') {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, 0.11, 10), primaryMat);
    cap.position.set(0, 0.86, 0);
    const feather = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.28, 6), accentMat);
    feather.position.set(-0.15, 0.99, -0.04);
    feather.rotation.z = 0.35;
    const cape = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.44, 8, 1, true, Math.PI * 0.65, Math.PI * 0.7), primaryMat);
    cape.material = primaryMat.clone();
    (cape.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    cape.position.set(0, 0.38, -0.04);
    if (!wTpl) {
      const rapier = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.022, 0.58, 6), weaponMat);
      rapier.position.set(0, 0.12, 0.1);
      rapier.rotation.x = 0.75;
      const basket = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), buckleMat);
      basket.position.set(0, -0.05, 0.02);
      weaponPivot.add(rapier, basket);
    }
    body.add(cap, feather, cape);
  } else {
    const mitre = new THREE.Mesh(new THREE.ConeGeometry(0.165, 0.32, 8), primaryMat);
    mitre.position.set(0, 0.99, 0);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.016, 6, 14), accentMat);
    halo.position.set(0, 0.92, -0.1);
    const tome = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.055), accentMat);
    tome.position.set(-0.26, 0.44, 0.12);
    if (!wTpl) {
      const cudgel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.025, 0.46, 6), secMat);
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
    upgradeGlow = new THREE.Mesh(
      new THREE.RingGeometry(0.36, 0.46, 24),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      })
    );
    upgradeGlow.rotation.x = -Math.PI / 2;
    upgradeGlow.position.y = 0.055;
    root.add(upgradeGlow);
  }

  // Subtle translucent Fresnel energy barrier (shown only when magical shielding/warding is active)
  const shieldBarrier = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 20, 16),
    new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(silhouetteHex) },
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }`,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPos))), 2.5);
          float pulse = 0.85 + 0.15 * sin(uTime * 3.2);
          float alpha = fresnel * 0.48 * pulse;
          gl_FragColor = vec4(uColor * (1.1 + fresnel * 0.6), alpha);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
    })
  );
  shieldBarrier.position.set(0, 0.50, 0);
  shieldBarrier.visible = false;
  root.add(shieldBarrier);

  const statusRing = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.4, 18),
    new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide, transparent: true, opacity: 0.75, depthWrite: false })
  );
  statusRing.rotation.x = -Math.PI / 2;
  statusRing.position.y = 0.045;
  statusRing.visible = false;
  root.add(statusRing);
  mergeStaticParts(body, [legL, legR, weaponPivot, shieldPivot]);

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
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), skin);
  head.position.set(0, 0.52, 0.07);
  const legs = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.26), cloth);
  legs.position.set(0, 0.07, -0.02);
  const cuffL = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 5, 10), iron);
  cuffL.position.set(-0.08, 0.26, 0.14);
  const cuffR = cuffL.clone();
  cuffR.position.x = 0.08;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.5, 6), iron);
  post.position.set(0.26, 0.25, -0.12);
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 4), iron);
  chain.position.set(0.17, 0.27, 0.02);
  chain.rotation.z = 1.1;
  g.add(torso, head, legs, cuffL, cuffR, post, chain);
  return g;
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
  const shroud = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.72, 8), ghostMat);
  shroud.position.y = 0.46;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), ghostMat);
  head.position.y = 0.84;
  g.add(shroud, head);
  return g;
}

/**
 * Stylized low-poly 3D enemy models tailored to each Sewer species + Mire Sovereign Boss.
 */
const ENEMY_PALETTES = new Map<string, { main: THREE.MeshStandardMaterial; accent: THREE.MeshStandardMaterial }>();

export function createEnemyModel(enemy: Enemy): ActorVisual {
  const root = new THREE.Group();
  const body = new THREE.Group();
  const shadow = makeShadow(enemy.isBoss ? 1.55 : 0.85);
  root.add(shadow, body);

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

  if (enemy.kind === 'rat' || enemy.kind === 'albino_rat' || enemy.kind === 'fetid_rat') {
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

    const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), mainMat);
    haunch.scale.set(0.95, 0.82, 1.15);
    haunch.position.set(0, 0.18, -0.08);
    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), mainMat);
    chest.scale.set(0.88, 0.78, 1.05);
    chest.position.set(0, 0.16, 0.1);
    const spineRidge = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.18, 4, 8), furDark);
    spineRidge.rotation.x = Math.PI / 2 - 0.12;
    spineRidge.position.set(0, 0.27, -0.02);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), mainMat);
    head.scale.set(0.92, 0.82, 1.18);
    head.position.set(0, 0.21, 0.26);
    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.18, 8), mainMat);
    snout.rotation.x = Math.PI / 2 + 0.08;
    snout.position.set(0, 0.19, 0.4);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), accentMat);
    nose.position.set(0, 0.185, 0.485);
    // Visible incisors
    const fangL = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.045, 4), toothMat);
    fangL.rotation.x = Math.PI;
    fangL.position.set(-0.018, 0.14, 0.42);
    const fangR = fangL.clone();
    fangR.position.x = 0.018;

    const earL = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.022, 8), accentMat);
    earL.rotation.set(Math.PI / 2 - 0.35, 0.15, 0.34);
    earL.position.set(-0.095, 0.31, 0.22);
    const earR = earL.clone();
    earR.position.x = 0.095;
    earR.rotation.y = -0.15;
    earR.rotation.z = -0.34;

    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeMat);
    eyeL.position.set(-0.058, 0.24, 0.33);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.058;

    // Articulated legs + clawed paws
    const legGeo = new THREE.CylinderGeometry(0.028, 0.022, 0.11, 6);
    const pawGeo = new THREE.BoxGeometry(0.052, 0.024, 0.085);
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

    // Articulated whiskers on both sides of the snout
    const whiskerMat = sharedMat('rat_whisker', () => new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.6 }));
    const whiskerGeo = new THREE.CylinderGeometry(0.003, 0.002, 0.12, 4);
    whiskerGeo.rotateZ(Math.PI / 2);
    for (const sx of [-1, 1]) {
      for (const ang of [-0.18, 0.12]) {
        const w = new THREE.Mesh(whiskerGeo, whiskerMat);
        w.position.set(sx * 0.085, 0.175 + ang * 0.06, 0.34);
        w.rotation.y = sx * (0.28 + ang);
        body.add(w);
      }
    }

    // Sinuous 3-segment tail
    const tail1 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.02, 0.2, 6), accentMat);
    tail1.rotation.x = Math.PI / 2 + 0.16;
    tail1.position.set(0, 0.12, -0.3);
    const tail2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.013, 0.2, 6), accentMat);
    tail2.rotation.set(Math.PI / 2 - 0.18, 0, 0.26);
    tail2.position.set(0.04, 0.12, -0.47);
    const tail3 = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.005, 0.16, 5), accentMat);
    tail3.rotation.set(Math.PI / 2 - 0.32, 0, 0.5);
    tail3.position.set(0.11, 0.15, -0.61);

    if (enemy.kind === 'fetid_rat') {
      // Toxic pustules along the back
      for (const [px, py, pz, r] of [[-0.07, 0.29, -0.06, 0.045], [0.08, 0.27, 0.04, 0.038], [0, 0.3, -0.14, 0.04]]) {
        const pustule = new THREE.Mesh(new THREE.SphereGeometry(r, 7, 6), accentMat);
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
    const ribcage = new THREE.Mesh(new THREE.SphereGeometry(0.175, 10, 8), mainMat);
    ribcage.scale.set(0.86, 0.96, 1.25);
    ribcage.position.set(0, 0.39, 0.14);

    const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.135, 0.24, 8), mainMat);
    waist.rotation.x = Math.PI / 2 + 0.12;
    waist.position.set(0, 0.36, -0.05);

    const haunches = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 8), mainMat);
    haunches.scale.set(0.88, 0.92, 1.18);
    haunches.position.set(0, 0.37, -0.2);

    // Bristling dorsal scruff / mane ridge along the curved spine
    for (let i = 0; i < 4; i++) {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.045 - i * 0.005, 0.12 - i * 0.012, 5), coatDark);
      tuft.position.set(0, 0.54 - i * 0.028, 0.24 - i * 0.12);
      tuft.rotation.x = -0.55 - i * 0.08;
      body.add(tuft);
    }

    // Muscular neck + spiked scavenger collar
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.125, 0.22, 8), mainMat);
    neck.rotation.x = 0.58;
    neck.position.set(0, 0.47, 0.29);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.024, 6, 12), leatherMat);
    collar.rotation.x = Math.PI / 2 - 0.58;
    collar.position.set(0, 0.47, 0.29);
    body.add(collar);
    for (let s = 0; s < 5; s++) {
      const ang = (s / 5) * Math.PI * 2;
      const stud = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.032, 4), studMat);
      stud.position.set(Math.cos(ang) * 0.125, 0.47 + Math.sin(ang) * 0.06, 0.29 + Math.sin(ang) * 0.09);
      stud.rotation.z = -ang + Math.PI / 2;
      body.add(stud);
    }

    // Recognizable canine head: skull, brow ridge, elongated upper muzzle, open lower jaw, bared fangs, nose, ears, glowing eyes
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), mainMat);
    skull.scale.set(0.92, 0.88, 1.12);
    skull.position.set(0, 0.55, 0.39);

    const upperMuzzle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.085, 0.19), mainMat);
    upperMuzzle.position.set(0, 0.525, 0.53);
    upperMuzzle.rotation.x = 0.08;

    const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.042, 0.16), coatDark);
    lowerJaw.position.set(0, 0.455, 0.515);
    lowerJaw.rotation.x = 0.26;

    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.04), noseMat);
    nose.position.set(0, 0.54, 0.625);

    // Bared canine fangs (upper & lower)
    for (const sx of [-1, 1]) {
      const upperFang = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.052, 4), toothMat);
      upperFang.rotation.x = Math.PI;
      upperFang.position.set(sx * 0.036, 0.475, 0.585);
      const lowerFang = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.038, 4), toothMat);
      lowerFang.position.set(sx * 0.028, 0.472, 0.56);
      body.add(upperFang, lowerFang);
    }

    // Swept-back pointed ears
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.16, 5), coatDark);
      ear.position.set(sx * 0.082, 0.66, 0.35);
      ear.rotation.set(-0.35, 0, -sx * 0.28);
      const earInner = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.1, 4), accentMat);
      earInner.position.set(sx * 0.082, 0.65, 0.37);
      earInner.rotation.set(-0.3, 0, -sx * 0.28);
      body.add(ear, earInner);
    }

    // Fierce predator eyes
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), eyeMat);
    eyeL.position.set(-0.062, 0.58, 0.47);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.062;

    // Four articulated legs (shoulder/thigh -> knee/hock -> shin -> clawed paw)
    for (const sx of [-1, 1]) {
      // Front leg (lean, braced forward)
      const fShoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.036, 0.18, 6), mainMat);
      fShoulder.position.set(sx * 0.125, 0.29, 0.21);
      fShoulder.rotation.x = -0.18;
      const fKnee = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), coatDark);
      fKnee.position.set(sx * 0.125, 0.2, 0.19);
      const fShin = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.18, 6), coatDark);
      fShin.position.set(sx * 0.125, 0.11, 0.22);
      fShin.rotation.x = 0.18;
      const fPaw = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.032, 0.095), coatDark);
      fPaw.position.set(sx * 0.125, 0.02, 0.25);

      // Hind leg (powerful spring-loaded haunch -> hock -> shin -> paw)
      const hThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.04, 0.19, 6), mainMat);
      hThigh.position.set(sx * 0.135, 0.29, -0.2);
      hThigh.rotation.x = 0.38;
      const hHock = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), coatDark);
      hHock.position.set(sx * 0.135, 0.2, -0.27);
      const hShin = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.025, 0.19, 6), coatDark);
      hShin.position.set(sx * 0.135, 0.105, -0.23);
      hShin.rotation.x = -0.34;
      const hPaw = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.032, 0.095), coatDark);
      hPaw.position.set(sx * 0.135, 0.02, -0.19);

      body.add(fShoulder, fKnee, fShin, fPaw, hThigh, hHock, hShin, hPaw);
    }

    // Articulated curved tail (3 tapered segments)
    const tail1 = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.026, 0.18, 6), mainMat);
    tail1.position.set(0, 0.42, -0.36);
    tail1.rotation.x = Math.PI / 2 - 0.38;
    const tail2 = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.018, 0.18, 6), coatDark);
    tail2.position.set(0, 0.49, -0.5);
    tail2.rotation.x = Math.PI / 2 - 0.65;
    const tail3 = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.13, 5), coatDark);
    tail3.position.set(0, 0.59, -0.59);
    tail3.rotation.x = -0.55;

    body.add(ribcage, waist, haunches, neck, skull, upperMuzzle, lowerJaw, nose, eyeL, eyeR, tail1, tail2, tail3);
  } else if (enemy.kind === 'crab') {
    // Chitin Crawler: segmented plated carapace, eye stalks, articulated pincers, 6 bent 2-segment legs
    const shell = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 1), mainMat);
    shell.scale.set(1.28, 0.58, 1.04);
    shell.position.set(0, 0.24, -0.02);
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.24), accentMat);
    ridge.position.set(0, 0.36, -0.04);
    const eyeMat = sharedMat('crab_eye', () => new THREE.MeshBasicMaterial({ color: 0x0f172a }));
    for (const sx of [-1, 1]) {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.12, 5), accentMat);
      stalk.position.set(sx * 0.11, 0.36, 0.22);
      stalk.rotation.x = 0.25;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), eyeMat);
      eye.position.set(sx * 0.11, 0.42, 0.24);
      // Articulated claw arm + upper/lower pincer
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.042, 0.2, 6), accentMat);
      arm.position.set(sx * 0.26, 0.2, 0.18);
      arm.rotation.set(0.7, 0, -sx * 0.45);
      const clawUpper = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.22, 6), accentMat);
      clawUpper.position.set(sx * 0.31, 0.24, 0.34);
      clawUpper.rotation.set(Math.PI / 2 - 0.15, 0, -sx * 0.2);
      const clawLower = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.16, 5), mainMat);
      clawLower.position.set(sx * 0.28, 0.18, 0.32);
      clawLower.rotation.set(Math.PI / 2 + 0.22, 0, -sx * 0.15);
      body.add(stalk, eye, arm, clawUpper, clawLower);
    }
    for (let i = -1; i <= 1; i++) {
      for (const sx of [-1, 1]) {
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.18, 5), accentMat);
        upper.position.set(sx * 0.3, 0.17, i * 0.13);
        upper.rotation.z = sx * 0.95;
        const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.01, 0.2, 5), mainMat);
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
      const abdomen = new THREE.Mesh(new THREE.SphereGeometry(0.048, 6, 5), i % 2 === 0 ? mainMat : accentMat);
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
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.08), accentMat);
    eyeL.position.set(-0.16, 0.48, 0.38);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.16;
    const bubble1 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), accentMat);
    bubble1.position.set(0.32, 0.24, 0.18);
    const bubble2 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), accentMat);
    bubble2.position.set(-0.28, 0.52, -0.15);
    body.add(core, eyeL, eyeR, bubble1, bubble2);
  } else if (enemy.kind === 'evil_eye') {
    // Oculus of Ruin: a floating eye trailing three short stalks
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), mainMat);
    orb.position.set(0, 0.56, 0);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), accentMat);
    iris.position.set(0, 0.56, 0.22);
    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.08), sharedMat('pupil', () => new THREE.MeshBasicMaterial({ color: 0x050505 })));
    pupil.position.set(0, 0.56, 0.36);
    body.add(orb, iris, pupil);
    for (let i = 0; i < 3; i++) {
      const stalk = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.36, 5), mainMat);
      stalk.position.set((i - 1) * 0.12, 0.24, -0.12);
      stalk.rotation.set(Math.PI + 0.3, 0, (i - 1) * 0.3);
      body.add(stalk);
    }
  } else if (enemy.kind === 'vaelor') {
    // Vaelor, Shattered Heart: a vast cracked crystal heart, an eye at its core, shards hanging in orbit
    const heart = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 1), mainMat);
    heart.scale.set(1, 1.15, 0.9);
    heart.position.set(0, 0.72, 0);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), accentMat);
    iris.position.set(0, 0.74, 0.34);
    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.06), sharedMat('pupil', () => new THREE.MeshBasicMaterial({ color: 0x050505 })));
    pupil.position.set(0, 0.74, 0.52);
    const crack = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.7, 0.04), accentMat);
    crack.position.set(0.12, 0.74, 0.36);
    crack.rotation.z = 0.35;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.5, 0.16, 8), mainMat);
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
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.25, 0.42), oakMat);
    base.position.set(0, 0.16, 0);
    const bandL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.27, 0.44), ironMat);
    bandL.position.set(-0.2, 0.16, 0);
    const bandR = bandL.clone();
    bandR.position.x = 0.2;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.44), oakMat);
    lid.position.set(0, 0.44, -0.06);
    lid.rotation.x = -0.58;
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.28), tongueMat);
    tongue.position.set(0, 0.28, 0.16);
    tongue.rotation.x = 0.22;
    body.add(base, bandL, bandR, lid, tongue);
    for (let i = -2; i <= 2; i++) {
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.1, 4), toothMat);
      tooth.position.set(i * 0.11, 0.31, 0.19);
      body.add(tooth);
    }
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), accentMat);
    eyeL.position.set(-0.14, 0.34, 0.14);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.14;
    body.add(eyeL, eyeR);
  } else if (enemy.kind === 'spark_automaton') {
    // Spark Automaton: a hovering brass drone, one lens, a tesla coil crackling on top
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), mainMat);
    shell.scale.set(1, 0.8, 1);
    shell.position.set(0, 0.56, 0);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 6, 16), accentMat);
    band.position.set(0, 0.56, 0);
    band.rotation.x = Math.PI / 2;
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 10), sharedMat('spark', () => new THREE.MeshStandardMaterial({ color: 0x93c5fd, emissive: 0x60a5fa, emissiveIntensity: 1.4 })));
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 0.56, 0.21);
    const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.18, 6), accentMat);
    coil.position.set(0, 0.8, 0);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), sharedMat('spark', () => new THREE.MeshStandardMaterial({ color: 0x93c5fd, emissive: 0x60a5fa, emissiveIntensity: 1.4 })));
    tip.position.set(0, 0.92, 0);
    const thruster = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.14, 6), accentMat);
    thruster.position.set(0, 0.34, 0);
    thruster.rotation.x = Math.PI;
    body.add(shell, band, lens, coil, tip, thruster);
  } else if (enemy.kind === 'golem') {
    // Clockwork Sentinel: tall stacked-block guardian with a turning brass gear in its chest
    const hips = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.24), mainMat);
    hips.position.set(0, 0.34, 0);
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.3), mainMat);
    chest.position.set(0, 0.6, 0);
    const gear = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.035, 6, 10), accentMat);
    gear.position.set(0, 0.62, 0.16);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.2), mainMat);
    head.position.set(0, 0.88, 0);
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.035, 0.03), sharedMat('spark', () => new THREE.MeshStandardMaterial({ color: 0x93c5fd, emissive: 0x60a5fa, emissiveIntensity: 1.4 })));
    eye.position.set(0, 0.89, 0.11);
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.3, 0.14), mainMat);
    legL.position.set(-0.12, 0.15, 0);
    const legR = legL.clone();
    legR.position.x = 0.12;
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.14), mainMat);
    armL.position.set(-0.33, 0.5, 0);
    const armR = armL.clone();
    armR.position.x = 0.33;
    body.add(hips, chest, gear, head, eye, legL, legR, armL, armR);
  } else if (enemy.kind === 'ironclad_colossus') {
    // Ironclad Colossus: heavy treaded construct
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.5, 0.46), mainMat);
    chassis.position.set(0, 0.42, 0);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.1), accentMat);
    visor.position.set(0, 0.52, 0.24);
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.36), mainMat);
    legL.position.set(-0.22, 0.11, 0);
    const legR = legL.clone();
    legR.position.x = 0.22;
    body.add(chassis, visor, legL, legR);
  } else if (enemy.kind === 'skeleton') {
    // Distinct Skeleton silhouette: exposed spine, 3 ivory ribs, skull + rusty sword (#2575)
    const boneMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.42, 0.1), boneMat);
    spine.position.set(0, 0.36, 0);
    for (let r = 0; r < 3; r++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.18), boneMat);
      rib.position.set(0, 0.28 + r * 0.11, 0);
      body.add(rib);
    }
    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), boneMat);
    skull.position.set(0, 0.7, 0);
    const eyeSocketL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.04), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
    eyeSocketL.position.set(-0.06, 0.72, 0.11);
    const eyeSocketR = eyeSocketL.clone();
    eyeSocketR.position.x = 0.06;
    const sword = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.44, 0.05), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7 }));
    sword.position.set(0.26, 0.44, 0.14);
    sword.rotation.x = 0.4;
    body.add(spine, skull, eyeSocketL, eyeSocketR, sword);
  } else if (enemy.kind === 'prison_guard') {
    // Distinct Chain Grovekeeper (prison_guard): dark steel plate + heavy tower shield + iron helm (#2575)
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.38 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.3), mainMat);
    torso.position.set(0, 0.38, 0);
    const helm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.28), steelMat);
    helm.position.set(0, 0.74, 0);
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.34), steelMat);
    shield.position.set(-0.27, 0.4, 0.08);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.05), accentMat);
    visor.position.set(0, 0.75, 0.13);
    body.add(torso, helm, shield, visor);
  } else if (enemy.kind === 'razor_phantom') {
    // Distinct Vex Boss: scarlet mask, dark ninja cowl, kunai blades (#2575)
    const cowl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.48, 0.26), mainMat);
    cowl.position.set(0, 0.36, 0);
    const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.32), accentMat);
    scarf.position.set(0, 0.58, 0);
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.26), accentMat);
    mask.position.set(0, 0.74, 0);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.18, 5), accentMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 0.72, 0.18);
    const bladeL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.06), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85 }));
    bladeL.position.set(-0.24, 0.42, 0.16);
    bladeL.rotation.x = 0.65;
    const bladeR = bladeL.clone();
    bladeR.position.x = 0.24;
    body.add(cowl, scarf, mask, nose, bladeL, bladeR);
  } else if (enemy.kind === 'sovereign_auric') {
    // Distinct Sovereign Auric Boss: royal crimson cape, golden crown, scepter (#2575)
    const robe = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.3), mainMat);
    robe.position.set(0, 0.36, 0);
    const cape = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.52, 0.08), new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.8 }));
    cape.position.set(0, 0.36, -0.18);
    cape.rotation.x = 0.18;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.26), accentMat);
    head.position.set(0, 0.72, 0);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.16, 6), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.35, metalness: 0.85, roughness: 0.2 }));
    crown.position.set(0, 0.92, 0);
    const scepter = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 6), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8 }));
    scepter.position.set(0.28, 0.46, 0.1);
    body.add(robe, cape, head, crown, scepter);
  } else if (enemy.kind === 'dwarf_warlock') {
    // Distinct Hexbinder: dark robes, pointed arcane hood, glowing crystal staff (#2575)
    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.54, 8), mainMat);
    robe.position.set(0, 0.3, 0);
    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.34, 6), mainMat);
    hood.position.set(0, 0.74, 0);
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.86, 6), new THREE.MeshStandardMaterial({ color: 0x451a03 }));
    staff.position.set(0.26, 0.45, 0.08);
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), accentMat);
    orb.position.set(0.26, 0.9, 0.08);
    body.add(robe, hood, staff, orb);
  } else if (enemy.kind === 'monk_enemy') {
    // Distinct Ascetic: saffron martial gi + prayer beads (#2575)
    const gi = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.46, 0.26), mainMat);
    gi.position.set(0, 0.35, 0);
    const sash = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.28), accentMat);
    sash.position.set(0, 0.24, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshStandardMaterial({ color: 0xfdba74, roughness: 0.7 }));
    head.position.set(0, 0.7, 0);
    const beads = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 6, 10), accentMat);
    beads.rotation.x = Math.PI / 2;
    beads.position.set(0, 0.56, 0.04);
    body.add(gi, sash, head, beads);
  } else if (enemy.kind === 'succubus') {
    // Distinct Succubus: bat wings + curved horns (#2575)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.22), mainMat);
    torso.position.set(0, 0.36, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), accentMat);
    head.position.set(0, 0.7, 0);
    const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.14, 5), new THREE.MeshStandardMaterial({ color: 0x1e1b4b }));
    hornL.position.set(-0.09, 0.84, 0);
    hornL.rotation.z = 0.35;
    const hornR = hornL.clone();
    hornR.position.x = 0.09;
    hornR.rotation.z = -0.35;
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.04), new THREE.MeshStandardMaterial({ color: 0x4c0519, roughness: 0.7 }));
    wingL.position.set(-0.28, 0.5, -0.14);
    wingL.rotation.y = 0.35;
    const wingR = wingL.clone();
    wingR.position.x = 0.28;
    wingR.rotation.y = -0.35;
    body.add(torso, head, hornL, hornR, wingL, wingR);
  } else if (enemy.kind === 'gaol_bulwark') {
    // Gaol Bulwark (#2585): squat plated body behind a full tower shield on its front (+z)
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.75, roughness: 0.35 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.5, 0.32), mainMat);
    torso.position.set(0, 0.38, -0.04);
    const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.24, 8), steelMat);
    helm.position.set(0, 0.76, -0.04);
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.78, 0.07), steelMat);
    shield.position.set(0, 0.45, 0.24);
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 10), accentMat);
    boss.rotation.x = Math.PI / 2;
    boss.position.set(0, 0.5, 0.29);
    body.add(torso, helm, shield, boss);
  } else if (enemy.kind === 'shard_caller' || enemy.kind === 'gilded_chaplain') {
    // Robed casters (#2585): tall robe, hood, and a glowing focus (crystal for the caller, gilded lamp for the chaplain)
    const robe = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.72, 8), mainMat);
    robe.position.set(0, 0.36, 0);
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mainMat);
    hood.position.set(0, 0.8, 0);
    const focus = new THREE.Mesh(
      enemy.kind === 'shard_caller' ? new THREE.OctahedronGeometry(0.1, 0) : new THREE.SphereGeometry(0.08, 10, 8),
      new THREE.MeshStandardMaterial({ color: enemy.accentColor, emissive: new THREE.Color(enemy.accentColor), emissiveIntensity: 1.1 })
    );
    focus.position.set(0.2, 0.68, 0.14);
    body.add(robe, hood, focus);
  } else if (enemy.kind === 'chain_binder') {
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.5, 0.26), mainMat);
    torso.position.set(0, 0.4, 0);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), mainMat);
    head.position.set(0, 0.78, 0);
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 6, 14), accentMat);
    coil.position.set(0.26, 0.4, 0.06);
    coil.rotation.y = Math.PI / 2;
    body.add(torso, head, coil);
  } else if (enemy.kind === 'silt_lurker') {
    const mound = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mainMat);
    mound.scale.set(1.15, 0.6, 1.15);
    const maw = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 6), accentMat);
    maw.position.set(0, 0.2, 0.22);
    maw.rotation.x = Math.PI / 2;
    body.add(mound, maw);
  } else if (enemy.kind === 'bat') {
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), mainMat);
    core.position.set(0, 0.55, 0);
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.22), accentMat);
    wingL.position.set(-0.26, 0.58, 0);
    wingL.rotation.z = 0.25;
    const wingR = wingL.clone();
    wingR.position.x = 0.26;
    wingR.rotation.z = -0.25;
    body.add(core, wingL, wingR);
  } else if (enemy.kind === 'slime') {
    // Caustic Slime: a glossy stacked jelly with sunken eye bubbles and drips at the base
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), mainMat);
    base.scale.set(1.15, 0.62, 1.15);
    base.position.set(0, 0.18, 0);
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 9), mainMat);
    top.scale.set(1, 0.85, 1);
    top.position.set(0, 0.38, -0.02);
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), accentMat);
    eyeL.position.set(-0.08, 0.42, 0.15);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.08;
    body.add(base, top, eyeL, eyeR);
    for (let i = 0; i < 4; i++) {
      const drip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), mainMat);
      const a = (i / 4) * Math.PI * 2 + 0.4;
      drip.position.set(Math.cos(a) * 0.34, 0.04, Math.sin(a) * 0.34);
      drip.scale.set(1, 0.5, 1);
      body.add(drip);
    }
  } else if (enemy.kind === 'thief') {
    // Cutpurse Shade: hunched hooded cloak, pale face slit, a dagger and a fat coin purse
    const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.62, 7), mainMat);
    cloak.position.set(0, 0.31, 0);
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.15, 9, 8), mainMat);
    hood.scale.set(1, 1.05, 1.15);
    hood.position.set(0, 0.66, 0.03);
    hood.rotation.x = 0.25;
    const face = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.04), sharedMat('shade-eyes', () => new THREE.MeshBasicMaterial({ color: 0xfde68a })));
    face.position.set(0, 0.66, 0.17);
    const dagger = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.26, 0.05), sharedMat('steel', () => new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.3 })));
    dagger.position.set(0.22, 0.34, 0.16);
    dagger.rotation.x = 0.9;
    const purse = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), accentMat);
    purse.position.set(-0.2, 0.26, 0.08);
    body.add(cloak, hood, face, dagger, purse);
  } else if (enemy.kind === 'brute') {
    // Stonejaw Mauler: hunched slab of a torso, jutting stone jaw, knuckles the size of its head
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.36), mainMat);
    torso.position.set(0, 0.46, -0.02);
    torso.rotation.x = 0.22;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.2), mainMat);
    head.position.set(0, 0.7, 0.16);
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.18), accentMat);
    jaw.position.set(0, 0.6, 0.24);
    const fistL = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13, 0), accentMat);
    fistL.position.set(-0.36, 0.2, 0.16);
    const fistR = fistL.clone();
    fistR.position.x = 0.36;
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.32, 0.12), mainMat);
    armL.position.set(-0.34, 0.38, 0.08);
    armL.rotation.z = 0.15;
    const armR = armL.clone();
    armR.position.x = 0.34;
    armR.rotation.z = -0.15;
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.16), mainMat);
    legL.position.set(-0.14, 0.12, -0.04);
    const legR = legL.clone();
    legR.position.x = 0.14;
    body.add(torso, head, jaw, fistL, fistR, armL, armR, legL, legR);
  } else if (enemy.kind === 'shaman') {
    // Spark Weaver: thin robed caster, feathered mask, staff tipped with a crackling spark
    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.24, 0.56, 8), mainMat);
    robe.position.set(0, 0.28, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 9, 8), mainMat);
    head.position.set(0, 0.66, 0);
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.05), accentMat);
    mask.position.set(0, 0.66, 0.11);
    for (let i = -1; i <= 1; i++) {
      const feather = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.2, 4), accentMat);
      feather.position.set(i * 0.07, 0.84, -0.02);
      feather.rotation.z = -i * 0.35;
      body.add(feather);
    }
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.84, 6), sharedMat('wood', () => new THREE.MeshStandardMaterial({ color: 0x5b3a1e, roughness: 0.85 })));
    staff.position.set(0.24, 0.42, 0.06);
    const spark = new THREE.Mesh(new THREE.IcosahedronGeometry(0.08, 0), sharedMat('spark', () => new THREE.MeshStandardMaterial({ color: 0x93c5fd, emissive: 0x60a5fa, emissiveIntensity: 1.4 })));
    spark.position.set(0.24, 0.88, 0.06);
    body.add(robe, head, mask, staff, spark);
  } else if (enemy.kind === 'spinner') {
    // Venom Loomer: bulbous spider with a striped abdomen and eight jointed legs
    const abdomen = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), mainMat);
    abdomen.scale.set(1, 0.85, 1.2);
    abdomen.position.set(0, 0.3, -0.18);
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.03, 6, 14), accentMat);
    stripe.position.set(0, 0.36, -0.18);
    stripe.rotation.x = Math.PI / 2.4;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), mainMat);
    head.position.set(0, 0.24, 0.1);
    const fangs = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 4), accentMat);
    fangs.position.set(0, 0.17, 0.2);
    fangs.rotation.x = Math.PI;
    body.add(abdomen, stripe, head, fangs);
    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < 4; i++) {
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 5), mainMat);
        const z = 0.12 - i * 0.09;
        upper.position.set(side * 0.18, 0.3, z);
        upper.rotation.z = side * -1.0;
        const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.01, 0.26, 5), mainMat);
        lower.position.set(side * 0.33, 0.14, z);
        lower.rotation.z = side * 0.35;
        body.add(upper, lower);
      }
    }
  } else if (enemy.kind === 'dwarf_ghoul') {
    // Gilded Husk: a gaunt dwarf corpse, gold-plaited beard and a cracked crown, hollow glowing eyes
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.24), mainMat);
    torso.position.set(0, 0.32, 0);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.22), mainMat);
    head.position.set(0, 0.6, 0.02);
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 6), accentMat);
    beard.position.set(0, 0.44, 0.13);
    beard.rotation.x = Math.PI;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.12, 0.08, 5, 1, true), accentMat);
    crown.position.set(0.02, 0.75, 0);
    crown.rotation.z = 0.2;
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), sharedMat('husk-eyes', () => new THREE.MeshBasicMaterial({ color: 0x86efac })));
    eyeL.position.set(-0.06, 0.63, 0.12);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.06;
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.08), mainMat);
    armL.position.set(-0.22, 0.32, 0.12);
    armL.rotation.x = -0.9;
    const armR = armL.clone();
    armR.position.x = 0.22;
    body.add(torso, head, beard, crown, eyeL, eyeR, armL, armR);
  } else if (enemy.kind === 'scorpio') {
    // Ember Stinger: low segmented body, two pincers and a tail curling over with a glowing barb
    const thorax = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.34), mainMat);
    thorax.position.set(0, 0.16, 0.04);
    body.add(thorax);
    for (let side = -1; side <= 1; side += 2) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.22), mainMat);
      arm.position.set(side * 0.18, 0.16, 0.26);
      arm.rotation.y = side * -0.4;
      const claw = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.14), accentMat);
      claw.position.set(side * 0.24, 0.16, 0.4);
      body.add(arm, claw);
      for (let i = 0; i < 3; i++) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.03, 0.03), mainMat);
        leg.position.set(side * 0.2, 0.08, 0.1 - i * 0.1);
        leg.rotation.z = side * 0.5;
        body.add(leg);
      }
    }
    // tail: segments along an arc that rises from the rear and curls forward over the back
    const arcY = 0.2;
    const arcZ = -0.12;
    const r = 0.26;
    const segs = 5;
    for (let i = 0; i < segs; i++) {
      const ang = Math.PI * (0.12 + (i / (segs - 1)) * 0.66);
      const seg = new THREE.Mesh(new THREE.SphereGeometry(0.07 - i * 0.006, 8, 6), mainMat);
      seg.position.set(0, arcY + Math.sin(ang) * r, arcZ - Math.cos(ang) * r);
      body.add(seg);
    }
    const barbAng = Math.PI * 0.88;
    const barb = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 5), sharedMat('ember-glow', () => new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0xf97316, emissiveIntensity: 1.2 })));
    barb.position.set(0, arcY + Math.sin(barbAng) * r, arcZ - Math.cos(barbAng) * r);
    barb.rotation.x = 2.4; // point down and forward
    body.add(barb);
  } else if (enemy.kind === 'burning_fist') {
    // Cinder Talon: a floating clenched fist of black iron, knuckles glowing, trailing a flame cone
    const fist = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.28), mainMat);
    fist.position.set(0, 0.56, 0);
    for (let i = 0; i < 4; i++) {
      const knuckle = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.08, 0.08), accentMat);
      knuckle.position.set(-0.12 + i * 0.08, 0.66, 0.15);
      body.add(knuckle);
    }
    const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.1), mainMat);
    thumb.position.set(-0.2, 0.52, 0.08);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.4, 7), sharedMat('ember-glow', () => new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0xf97316, emissiveIntensity: 1.2 })));
    flame.position.set(0, 0.24, -0.04);
    flame.rotation.x = Math.PI;
    body.add(fist, thumb, flame);
  } else if (enemy.kind === 'arcane_ward') {
    // Arcane Ward: a hovering crystal inside a tilted rune ring, three shards orbiting it
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), accentMat);
    crystal.scale.set(0.8, 1.4, 0.8);
    crystal.position.set(0, 0.6, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 6, 24), mainMat);
    ring.position.set(0, 0.6, 0);
    ring.rotation.x = Math.PI / 2.6;
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.12, 6), mainMat);
    plinth.position.set(0, 0.06, 0);
    body.add(crystal, ring, plinth);
    for (let i = 0; i < 3; i++) {
      const shard = new THREE.Mesh(new THREE.TetrahedronGeometry(0.06, 0), accentMat);
      const a = (i / 3) * Math.PI * 2;
      shard.position.set(Math.cos(a) * 0.4, 0.6 + (i - 1) * 0.08, Math.sin(a) * 0.4);
      body.add(shard);
    }
  } else if (enemy.kind === 'cinder_herald') {
    // Cinder Herald: a cowled ash-robed crier holding up a burning brand, a sigil disc on its back
    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, 0.7, 7), mainMat);
    robe.position.set(0, 0.35, 0);
    const cowl = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 7), mainMat);
    cowl.position.set(0, 0.84, 0);
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0x1c1917 }));
    face.position.set(0, 0.78, 0.1);
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.9, 5), new THREE.MeshStandardMaterial({ color: 0x3f2a1d, roughness: 0.9 }));
    staff.position.set(0.24, 0.5, 0.06);
    const brand = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.08, 0),
      new THREE.MeshStandardMaterial({ color: enemy.accentColor, emissive: new THREE.Color(enemy.accentColor), emissiveIntensity: 1.4 })
    );
    brand.position.set(0.24, 0.98, 0.06);
    brand.scale.set(0.9, 1.4, 0.9);
    const sigil = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 5, 6), accentMat);
    sigil.position.set(0, 0.55, -0.2);
    body.add(robe, cowl, face, staff, brand, sigil);
  } else if (enemy.kind === 'shade_duelist') {
    // Shade Fencer: a lean shadow fencer, long rapier forward, trailing tatters
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.34, 4, 8), mainMat);
    torso.position.set(0, 0.5, 0);
    torso.rotation.x = 0.18;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), mainMat);
    head.position.set(0, 0.84, 0.05);
    const eyeMat = new THREE.MeshBasicMaterial({ color: enemy.accentColor });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 4), eyeMat);
    eyeL.position.set(-0.035, 0.86, 0.14);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.035;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.62), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8, roughness: 0.25 }));
    blade.position.set(0.18, 0.56, 0.36);
    const guard = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 4, 10), accentMat);
    guard.position.set(0.18, 0.56, 0.06);
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.32, 5), mainMat);
    legL.position.set(-0.08, 0.16, 0.06);
    legL.rotation.x = -0.3;
    const legR = legL.clone();
    legR.position.set(0.08, 0.16, -0.06);
    legR.rotation.x = 0.3;
    body.add(torso, head, eyeL, eyeR, blade, guard, legL, legR);
    for (let i = 0; i < 3; i++) {
      const tatter = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.26, 4), mainMat);
      tatter.position.set((i - 1) * 0.08, 0.3, -0.14);
      tatter.rotation.x = Math.PI + 0.4;
      body.add(tatter);
    }
  } else if (enemy.kind === 'brimstone_warden') {
    // Brimstone Warden: a squat stone brazier-bearer; the glowing ring on the floor shows its 2-tile aura
    const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.5, 0.36), mainMat);
    trunk.position.set(0, 0.3, 0);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.22), mainMat);
    head.position.set(0, 0.64, 0.02);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.1, 0.14, 8, 1, true), new THREE.MeshStandardMaterial({ color: 0x292524, metalness: 0.6, roughness: 0.5, side: THREE.DoubleSide }));
    bowl.position.set(0, 0.86, 0);
    const coals = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: enemy.accentColor, emissive: new THREE.Color(0xf97316), emissiveIntensity: 1.3 })
    );
    coals.position.set(0, 0.86, 0);
    coals.scale.y = 0.6;
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.36, 0.09), mainMat);
    armL.position.set(-0.24, 0.66, 0);
    armL.rotation.z = -0.45;
    const armR = armL.clone();
    armR.position.x = 0.24;
    armR.rotation.z = 0.45;
    const aura = new THREE.Mesh(
      new THREE.RingGeometry(2.3, 2.5, 40),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide })
    );
    aura.rotation.x = -Math.PI / 2;
    aura.position.y = 0.03;
    // the aura is measured in tiles, so undo the body scale
    aura.scale.setScalar(1 / Math.max(0.01, enemy.scale));
    body.add(trunk, head, bowl, coals, armL, armR, aura);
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
  // Gait for the walk animation in scene.ts: floating things bob, everything else waddles
  const HOVERING = new Set<string>(['spark_automaton', 'arcane_ward', 'burning_fist', 'evil_eye', 'vaelor', 'swarm', 'bat', 'shard_caller']);
  root.userData.gait = HOVERING.has(enemy.kind) ? 'hover' : 'waddle';

  // Overhead HP bar (shown when injured or boss)
  const hpBarBg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.08),
    new THREE.MeshBasicMaterial({ color: 0x111116, side: THREE.DoubleSide })
  );
  hpBarBg.position.set(0, enemy.isBoss ? 1.45 : 1.05, 0);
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
    const bossSigil = new THREE.Mesh(
      new THREE.RingGeometry(0.54, 0.66, 24),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(enemy.accentColor || '#facc15'),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      })
    );
    bossSigil.rotation.x = -Math.PI / 2;
    bossSigil.position.y = 0.042;
    root.add(bossSigil);
  }

  let eliteRing: THREE.Mesh | undefined;
  if (enemy.isElite && !enemy.isBoss) {
    eliteRing = new THREE.Mesh(
      new THREE.RingGeometry(0.38, 0.48, 20),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(enemy.accentColor || '#facc15'),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      })
    );
    eliteRing.rotation.x = -Math.PI / 2;
    eliteRing.position.y = 0.05;
    root.add(eliteRing);
  }

  const statusRing = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.4, 16),
    new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide, transparent: true, opacity: 0.75, depthWrite: false })
  );
  statusRing.rotation.x = -Math.PI / 2;
  statusRing.position.y = 0.045;
  statusRing.visible = false;
  root.add(statusRing);

  const sleepSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: getSleepSpriteTexture(), transparent: true, opacity: 0.88, depthTest: false })
  );
  sleepSprite.position.set(0.22, enemy.isBoss ? 1.5 : 1.05, 0);
  sleepSprite.scale.set(0.38, 0.38, 1);
  sleepSprite.visible = enemy.aiState === 'sleeping';
  root.add(sleepSprite);

  const alertSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: getAlertSpriteTexture('alert'), transparent: true, opacity: 0.95, depthTest: false })
  );
  alertSprite.position.set(0, enemy.isBoss ? 1.8 : 1.32, 0);
  alertSprite.scale.set(0.42, 0.42, 1);
  alertSprite.visible = false;
  root.add(alertSprite);

  const windupOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85 })
  );
  windupOrb.position.set(0, 0.56, 0.34);
  windupOrb.visible = false;
  body.add(windupOrb);

  const allyRing = new THREE.Mesh(
    new THREE.RingGeometry(0.36, 0.48, 20),
    new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    })
  );
  allyRing.rotation.x = -Math.PI / 2;
  allyRing.position.y = 0.052;
  allyRing.visible = Boolean(enemy.isAlly);
  root.add(allyRing);

  mergeStaticParts(body);

  return {
    root,
    body,
    shadow,
    hpBarBg,
    hpBarFill,
    telegraphRing,
    eliteRing,
    allyRing,
    statusRing,
    sleepSprite,
    alertSprite,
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
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.03, 8, 18), mat);
    ring.position.y = 0.34;
    group.add(gem, ring);
    return group;
  }
  if (item.category === 'potion') {
    const glassMat = sharedMat('potion_glass', () => new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.12 }));
    const corkMat = sharedMat('potion_cork', () => new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.92 }));
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.05, 10), mat);
    base.position.y = 0.05;
    const flask = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), mat);
    flask.scale.set(1, 0.88, 1);
    flask.position.y = 0.15;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.058, 0.095, 8), glassMat);
    neck.position.y = 0.28;
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.012, 6, 10), glassMat);
    lip.rotation.x = Math.PI / 2;
    lip.position.y = 0.325;
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.055, 6), corkMat);
    cork.position.y = 0.355;
    group.add(base, flask, neck, lip, cork);
  } else if (item.category === 'scroll') {
    const parchMat = sharedMat('scroll_parchment', () => new THREE.MeshStandardMaterial({ color: 0xead8b8, roughness: 0.9 }));
    const woodMat = sharedMat('item_leather', () => new THREE.MeshStandardMaterial({ color: 0x4a2e1b, roughness: 0.9 }));
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.3, 10), parchMat);
    roll.rotation.z = Math.PI / 2;
    roll.position.y = 0.12;
    const capL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.36, 6), woodMat);
    capL.rotation.z = Math.PI / 2;
    capL.position.y = 0.12;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.069, 0.069, 0.05, 10), mat);
    band.rotation.z = Math.PI / 2;
    band.position.y = 0.12;
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.016, 8), mat);
    seal.rotation.x = Math.PI / 2;
    seal.position.set(0, 0.135, 0.066);
    group.add(roll, capL, band, seal);
  } else if (item.category === 'ring') {
    const bandMat = sharedMat('ring_band', () => new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.28, metalness: 0.85 }));
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.024, 8, 16), bandMat);
    band.rotation.x = Math.PI / 3;
    band.position.y = 0.15;
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.038, 0.032, 6), bandMat);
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
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.032, 10), mat);
      coin.position.set(cx, cy, cz);
      group.add(coin);
    }
  } else if (item.category === 'key') {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.024, 6, 12), mat);
    bow.position.set(-0.09, 0.17, 0);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.035, 6), mat);
    collar.rotation.z = Math.PI / 2;
    collar.position.set(-0.01, 0.17, 0);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 6), mat);
    stem.rotation.z = Math.PI / 2;
    stem.position.set(0.07, 0.17, 0);
    const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.062, 0.024), mat);
    tooth1.position.set(0.14, 0.132, 0);
    const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.044, 0.024), mat);
    tooth2.position.set(0.09, 0.14, 0);
    group.add(bow, collar, stem, tooth1, tooth2);
  } else if (item.category === 'weapon') {
    const swordGroup = new THREE.Group();
    const bronze = sharedMat('item_bronze', () => new THREE.MeshStandardMaterial({ color: 0xb4863c, roughness: 0.38, metalness: 0.72 }));
    const leather = sharedMat('item_leather', () => new THREE.MeshStandardMaterial({ color: 0x4a2e1b, roughness: 0.9 }));
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.28, 0.022), mat);
    blade.position.y = 0.24;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.095, 4), mat);
    tip.rotation.y = Math.PI / 4;
    tip.position.y = 0.425;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.032, 0.044), bronze);
    guard.position.y = 0.09;
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.1, 6), leather);
    hilt.position.y = 0.02;
    const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), bronze);
    pommel.position.y = -0.04;
    swordGroup.add(blade, tip, guard, hilt, pommel);
    swordGroup.rotation.z = 0.58;
    swordGroup.position.y = 0.12;
    group.add(swordGroup);
  } else if (item.category === 'armor') {
    const bronze = sharedMat('item_bronze', () => new THREE.MeshStandardMaterial({ color: 0xb4863c, roughness: 0.38, metalness: 0.72 }));
    const cuirass = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.24, 8), mat);
    cuirass.scale.set(1.08, 1, 0.72);
    cuirass.position.y = 0.17;
    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.018, 6, 12), bronze);
    trim.rotation.x = Math.PI / 2;
    trim.scale.set(1.05, 0.74, 1);
    trim.position.y = 0.27;
    const pauldronL = new THREE.Mesh(new THREE.SphereGeometry(0.068, 7, 6), mat);
    pauldronL.scale.set(1, 0.65, 0.9);
    pauldronL.position.set(-0.14, 0.26, 0);
    const pauldronR = pauldronL.clone();
    pauldronR.position.x = 0.14;
    group.add(cuirass, trim, pauldronL, pauldronR);
  } else if (item.category === 'food') {
    const twine = sharedMat('food_twine', () => new THREE.MeshStandardMaterial({ color: 0xd6c7a1, roughness: 0.92 }));
    const loaf = new THREE.Mesh(new THREE.SphereGeometry(0.125, 8, 6), mat);
    loaf.scale.set(1.28, 0.68, 0.88);
    loaf.position.y = 0.1;
    const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.014, 5, 10), twine);
    wrap.rotation.y = Math.PI / 2;
    wrap.position.y = 0.1;
    group.add(loaf, wrap);
  } else if (item.category === 'wand') {
    const leather = sharedMat('item_leather', () => new THREE.MeshStandardMaterial({ color: 0x4a2e1b, roughness: 0.9 }));
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.028, 0.34, 6), leather);
    shaft.rotation.z = 0.65;
    shaft.position.y = 0.17;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 5, 8), sharedMat('item_bronze', () => new THREE.MeshStandardMaterial({ color: 0xb4863c, roughness: 0.38, metalness: 0.72 })));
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
    group.add(halo);
  }
  if (isArtifact) {
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.14, 1.65, 8, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    beam.position.y = 0.85;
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

export function createStairsMesh(isDown: boolean): THREE.Group {
  const g = new THREE.Group();
  const stoneDark = new THREE.MeshStandardMaterial({ color: 0x555e6a, roughness: 0.86 });
  const stoneMid = new THREE.MeshStandardMaterial({ color: 0x727c8a, roughness: 0.82 });
  const stoneLight = new THREE.MeshStandardMaterial({ color: 0x8e99a8, roughness: 0.76 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x2b3038, metalness: 0.65, roughness: 0.45 });
  const accentGlow = new THREE.MeshStandardMaterial({
    color: isDown ? 0x38bdf8 : 0xfbbf24,
    emissive: isDown ? 0x0284c7 : 0xb45309,
    emissiveIntensity: 0.65,
    roughness: 0.4,
  });

  // Carved stone stairwell side curbs
  const leftCurb = new THREE.Mesh(new THREE.BoxGeometry(0.11, isDown ? 0.24 : 0.34, 0.88), stoneDark);
  leftCurb.position.set(-0.4, isDown ? 0.12 : 0.17, 0);
  const rightCurb = new THREE.Mesh(new THREE.BoxGeometry(0.11, isDown ? 0.24 : 0.34, 0.88), stoneDark);
  rightCurb.position.set(0.4, isDown ? 0.12 : 0.17, 0);
  g.add(leftCurb, rightCurb);

  if (isDown) {
    // Deep dark stairwell opening at bottom + back stone wall
    const wellPit = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.04, 0.82),
      new THREE.MeshBasicMaterial({ color: 0x05070b })
    );
    wellPit.position.set(0, 0.01, 0);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.26, 0.1), stoneDark);
    backWall.position.set(0, 0.13, -0.4);
    g.add(wellPit, backWall);

    // 5 descending carved stone steps
    for (let s = 0; s < 5; s++) {
      const h = 0.22 - s * 0.042;
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, Math.max(0.03, h), 0.15),
        s % 2 === 0 ? stoneLight : stoneMid
      );
      step.position.set(0, h / 2 + 0.01, 0.32 - s * 0.155);
      step.receiveShadow = true;
      g.add(step);
    }

    // Subtle glowing rune strip at the bottom descent threshold
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.025, 0.07), accentGlow);
    strip.position.set(0, 0.04, -0.32);
    // Iron corner posts
    for (const sx of [-0.4, 0.4]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.36, 6), iron);
      post.position.set(sx, 0.28, 0.38);
      g.add(post);
    }
    g.add(strip);
  } else {
    // Ascending stone staircase with carved archway pillars at top
    for (let s = 0; s < 5; s++) {
      const h = 0.08 + s * 0.075;
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, h, 0.15),
        s % 2 === 0 ? stoneLight : stoneMid
      );
      step.position.set(0, h / 2, 0.32 - s * 0.155);
      step.castShadow = true;
      step.receiveShadow = true;
      g.add(step);
    }
    // Stone archway framing the upper exit
    const pL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 0.14), stoneDark);
    pL.position.set(-0.38, 0.39, -0.36);
    const pR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 0.14), stoneDark);
    pR.position.set(0.38, 0.39, -0.36);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.14, 0.18), stoneMid);
    lintel.position.set(0, 0.82, -0.36);
    const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.09), accentGlow);
    beacon.position.set(0, 0.42, -0.31);
    g.add(pL, pR, lintel, beacon);
  }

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
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.46), darkOak);
  plinth.position.y = 0.025;
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.26, 0.42), oak);
  base.position.y = 0.17;
  base.castShadow = true;
  base.receiveShadow = true;

  // Vertical metal reinforcement bands on front/sides
  for (const bx of [-0.21, 0.21]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.27, 0.44), iron);
    band.position.set(bx, 0.17, 0);
    g.add(band);
  }

  // Ornate golden lockplate & keyhole on front
  const lockPlate = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.04), gold);
  lockPlate.position.set(0, 0.26, 0.215);
  const keyhole = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.055, 0.048),
    new THREE.MeshBasicMaterial({ color: 0x111317 })
  );
  keyhole.position.set(0, 0.255, 0.218);

  // Arched barrel lid pivoted cleanly at rear hinge
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.3, -0.21);
  const lidFlat = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.07, 0.44), oak);
  lidFlat.position.set(0, 0.035, 0.21);
  const lidArch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.21, 0.63, 10, 1, false, 0, Math.PI),
    oak
  );
  lidArch.rotation.z = Math.PI / 2;
  lidArch.rotation.y = Math.PI / 2;
  lidArch.position.set(0, 0.065, 0.21);
  lidPivot.add(lidFlat, lidArch);

  for (const bx of [-0.21, 0.21]) {
    const lidBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.06, 10, 1, false, 0, Math.PI),
      gold
    );
    lidBand.rotation.z = Math.PI / 2;
    lidBand.rotation.y = Math.PI / 2;
    lidBand.position.set(bx, 0.065, 0.21);
    lidPivot.add(lidBand);
  }

  if (opened) {
    lidPivot.rotation.x = -1.25;
    // Dark interior + glittering gold coin & gem pile
    const interior = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.04, 0.34),
      new THREE.MeshBasicMaterial({ color: 0x140d08 })
    );
    interior.position.set(0, 0.295, 0);
    const coinMound = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), gold);
    coinMound.scale.set(1.3, 0.45, 0.85);
    coinMound.position.set(0, 0.3, 0);
    const ruby = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.055, 0),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.7 })
    );
    ruby.position.set(-0.11, 0.35, 0.04);
    const emerald = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.05, 0),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.7 })
    );
    emerald.position.set(0.12, 0.34, -0.02);
    g.add(interior, coinMound, ruby, emerald);
  } else if (isMimic) {
    // Subtle tell for observant players (#2554): slightly ajar lid + tiny ivory teeth along the seam + breathing!
    lidPivot.rotation.x = -0.14;
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45 });
    for (let i = -2; i <= 2; i++) {
      const t = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.048, 4), toothMat);
      t.position.set(i * 0.105, 0.308, 0.195);
      g.add(t);
    }
    g.userData.mimicBreathe = Math.random() * Math.PI * 2;
  }

  g.add(plinth, base, lockPlate, keyhole, lidPivot);
  return g;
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
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), iron);
  belly.scale.set(1, 0.82, 1);
  belly.position.y = 0.27;
  belly.castShadow = true;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.24, 0.12, 12), iron);
  collar.position.y = 0.45;
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.032, 7, 14), rimIron);
  lip.rotation.x = Math.PI / 2;
  lip.position.y = 0.5;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.03, 0.12, 6), iron);
    foot.position.set(Math.cos(a) * 0.2, 0.06, Math.sin(a) * 0.2);
    g.add(foot);
  }
  for (const sx of [-1, 1]) {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.016, 6, 10), rimIron);
    handle.position.set(sx * 0.33, 0.34, 0);
    handle.rotation.y = Math.PI / 2;
    g.add(handle);
  }
  const liquid = new THREE.Mesh(new THREE.CircleGeometry(0.245, 12), brew);
  liquid.rotation.x = -Math.PI / 2;
  liquid.position.y = 0.485;
  const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), brew);
  b1.position.set(0.08, 0.5, 0.04);
  const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), brew);
  b2.position.set(-0.09, 0.495, -0.05);
  g.add(belly, collar, lip, liquid, b1, b2);
  return g;
}

export function createBarricadeMesh(): THREE.Group {
  const g = new THREE.Group();
  const wood = sharedMat('prop_wood_mid', () => new THREE.MeshStandardMaterial({ color: 0x7c4a24, roughness: 0.88 }));
  const darkWood = sharedMat('prop_wood_dark', () => new THREE.MeshStandardMaterial({ color: 0x4e2d15, roughness: 0.92 }));
  const iron = sharedMat('prop_rim_iron', () => new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.68, roughness: 0.4 }));
  for (const sx of [-0.36, 0.36]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.92, 0.11), darkWood);
    post.position.set(sx, 0.46, -0.04);
    g.add(post);
  }
  for (let i = 0; i < 3; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.19, 0.1), i % 2 === 0 ? wood : darkWood);
    plank.position.set(0, 0.18 + i * 0.27, 0.04 + (i - 1) * 0.02);
    plank.rotation.z = (i - 1) * 0.07;
    plank.castShadow = true;
    g.add(plank);
  }
  const brace = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.94, 0.12), darkWood);
  brace.rotation.z = 0.54;
  brace.position.set(0, 0.47, 0.09);
  for (const [nx, ny] of [[-0.24, 0.22], [0, 0.47], [0.24, 0.72]]) {
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.05, 6), iron);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(nx, ny, 0.14);
    g.add(bolt);
  }
  g.add(brace);
  return g;
}

export function createBookshelfMesh(): THREE.Group {
  const g = new THREE.Group();
  const wood = sharedMat('prop_wood_oak', () => new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 }));
  const trimWood = sharedMat('prop_wood_dark', () => new THREE.MeshStandardMaterial({ color: 0x422614, roughness: 0.9 }));
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.08, 0.08), trimWood);
  back.position.set(0, 0.54, -0.16);
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.09, 0.44), trimWood);
  cornice.position.set(0, 1.08, 0);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 0.42), trimWood);
  plinth.position.set(0, 0.05, 0);
  g.add(back, cornice, plinth);
  for (const sx of [-0.41, 0.41]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.04, 0.38), wood);
    side.position.set(sx, 0.54, 0);
    side.castShadow = true;
    g.add(side);
  }
  for (const sy of [0.36, 0.72]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.05, 0.34), wood);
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
        new THREE.BoxGeometry(w, h, 0.22),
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
  return g;
}

export function createIronBarsMesh(): THREE.Group {
  const g = new THREE.Group();
  const iron = sharedMat('prop_iron_bars', () => new THREE.MeshStandardMaterial({ color: 0x525d6e, metalness: 0.78, roughness: 0.38 }));
  for (let b = -1; b <= 1; b++) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 1.16, 8), iron);
    pole.position.set(b * 0.26, 0.58, 0);
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.09), iron);
    collar.position.set(b * 0.26, 0.52, 0);
    g.add(pole, collar);
  }
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.1), iron);
  railTop.position.y = 1.04;
  const railMid = railTop.clone();
  railMid.position.y = 0.52;
  const railBot = railTop.clone();
  railBot.position.y = 0.06;
  g.add(railTop, railMid, railBot);
  return g;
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
  return g;
}

export function createStatueMesh(): THREE.Group {
  // Weathered carved stone guardian on stepped plinth with hooded cloak and resting greatsword
  const g = new THREE.Group();
  g.add(makeShadow(1.15));
  const stone = sharedMat('prop_statue_stone', () => new THREE.MeshStandardMaterial({ color: 0x8a95a3, roughness: 0.84 }));
  const darkStone = sharedMat('prop_stone_dark', () => new THREE.MeshStandardMaterial({ color: 0x555f6d, roughness: 0.9 }));
  const plinthBase = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 0.7), darkStone);
  plinthBase.position.y = 0.06;
  const plinthMid = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.56), stone);
  plinthMid.position.y = 0.21;
  const plinthCap = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.62), darkStone);
  plinthCap.position.y = 0.33;
  // Draped robe / cloak body
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.24, 0.48, 8), stone);
  robe.position.y = 0.6;
  robe.castShadow = true;
  const shoulders = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.12, 0.22), stone);
  shoulders.position.y = 0.83;
  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.24, 7), stone);
  hood.position.set(0, 1.0, -0.01);
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), darkStone);
  face.position.set(0, 0.96, 0.04);
  // Resting stone greatsword held vertically in front
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.46, 0.03), darkStone);
  blade.position.set(0, 0.58, 0.18);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.045), darkStone);
  guard.position.set(0, 0.81, 0.18);
  const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.035, 0), stone);
  pommel.position.set(0, 0.89, 0.18);
  g.add(plinthBase, plinthMid, plinthCap, robe, shoulders, hood, face, blade, guard, pommel);
  return g;
}

export function createPylonMesh(active: boolean): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.34, 0.28, 8),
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
      new THREE.TorusGeometry(0.36, 0.03, 6, 16),
      new THREE.MeshBasicMaterial({ color: 0xfde047 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.68;
    g.add(ring);
  }
  return g;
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

export function createShrineMesh(kind: 'blood' | 'greed' | 'fate', used: boolean): THREE.Group {
  const g = new THREE.Group();
  g.add(makeShadow(1.15));
  const stone = sharedMat('prop_shrine_stone', () => new THREE.MeshStandardMaterial({ color: 0x626873, roughness: 0.86 }));
  const darkStone = sharedMat('prop_shrine_dark', () => new THREE.MeshStandardMaterial({ color: 0x353942, roughness: 0.9 }));
  const dais1 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.09, 8), darkStone);
  dais1.position.y = 0.045;
  const dais2 = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.08, 8), stone);
  dais2.position.y = 0.13;
  const altar = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.34, 0.36), stone);
  altar.position.y = 0.34;
  altar.castShadow = true;
  // Corner carved pilasters
  for (const sx of [-0.21, 0.21]) {
    for (const sz of [-0.17, 0.17]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.36, 6), darkStone);
      col.position.set(sx, 0.34, sz);
      g.add(col);
    }
  }
  const topSlab = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.48), darkStone);
  topSlab.position.y = 0.54;
  const topBevel = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.04, 0.4), stone);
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
  return g;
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
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.46, 12), woodB);
  lid.position.y = 0.25;
  lid.castShadow = true;
  lid.receiveShadow = true;
  g.add(lid);

  // 12 individual wooden staves with subtle barrel bulge
  const staveCount = 12;
  const staveGeo = new THREE.BoxGeometry(0.115, 0.52, 0.045);
  for (let i = 0; i < staveCount; i++) {
    const ang = (i / staveCount) * Math.PI * 2;
    const stave = new THREE.Mesh(staveGeo, i % 2 === 0 ? woodA : woodB);
    stave.position.set(Math.cos(ang) * 0.215, 0.26, Math.sin(ang) * 0.215);
    stave.rotation.y = -ang + Math.PI / 2;
    stave.castShadow = true;
    g.add(stave);
  }

  // Beveled top rim & hammered iron hoops
  const topRim = new THREE.Mesh(new THREE.TorusGeometry(0.222, 0.022, 6, 16), woodA);
  topRim.rotation.x = Math.PI / 2;
  topRim.position.y = 0.51;
  g.add(topRim);

  for (const [hy, hr] of [[0.11, 0.238], [0.41, 0.242]]) {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(hr, 0.02, 6, 16), ironMat);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = hy;
    g.add(hoop);
  }
  // Center painted hazard/oil band
  const centerBand = new THREE.Mesh(new THREE.CylinderGeometry(0.244, 0.244, 0.065, 14, 1, true), accentMat);
  centerBand.position.y = 0.26;
  g.add(centerBand);

  return g;
}

export function createLeverMesh(on: boolean): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = sharedMat('prop_stone_dark', () => new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 }));
  const ironMat = sharedMat('barrel_iron', () => new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.72, roughness: 0.38 }));
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.34), stoneMat);
  base.position.y = 0.05;
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.16), ironMat);
  housing.position.y = 0.12;
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.44, 6), ironMat);
  handle.position.set(on ? 0.09 : -0.09, 0.28, 0);
  handle.rotation.z = on ? -0.45 : 0.45;
  const knob = new THREE.Mesh(
    new THREE.SphereGeometry(0.072, 8, 8),
    new THREE.MeshStandardMaterial({
      color: on ? 0x22c55e : 0xef4444,
      emissive: on ? 0x16a34a : 0xdc2626,
      emissiveIntensity: 0.65,
      roughness: 0.3,
    })
  );
  knob.position.set(on ? 0.19 : -0.19, 0.46, 0);
  g.add(base, housing, handle, knob);
  return g;
}

export function createPressurePlateMesh(): THREE.Group {
  const g = new THREE.Group();
  const frameMat = sharedMat('prop_stone_dark', () => new THREE.MeshStandardMaterial({ color: 0x3f4654, roughness: 0.85 }));
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.04, 0.76), frameMat);
  frame.position.y = 0.02;
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.055, 0.62),
    new THREE.MeshStandardMaterial({ color: 0xd4a017, emissive: 0x854d0e, emissiveIntensity: 0.24, roughness: 0.45, metalness: 0.58 })
  );
  plate.position.y = 0.045;
  g.add(frame, plate);
  return g;
}

export function createPushBlockMesh(): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = sharedMat('prop_push_stone', () => new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.82, metalness: 0.15 }));
  const trimMat = sharedMat('prop_stone_dark', () => new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88 }));
  const block = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.68, 0.74), stoneMat);
  block.position.y = 0.36;
  block.castShadow = true;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.08, 0.78), trimMat);
  cap.position.y = 0.7;
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.08, 0.78), trimMat);
  base.position.y = 0.04;
  const rune = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.14, 0),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.6, roughness: 0.2 })
  );
  rune.scale.set(1.2, 0.35, 1.2);
  rune.position.y = 0.75;
  g.add(block, cap, base, rune);
  return g;
}

export function createVaultGateMesh(): THREE.Group {
  const g = new THREE.Group();
  const barMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.3 });
  for (let i = -2; i <= 2; i++) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.15, 6), barMat);
    bar.position.set(i * 0.18, 0.58, 0);
    g.add(bar);
  }
  const cross = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.1, 0.08), barMat);
  cross.position.set(0, 0.6, 0);
  g.add(cross);
  return g;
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
  const pillarGeo = new THREE.BoxGeometry(0.11, 1.12, 0.14);
  const bandGeo = new THREE.BoxGeometry(0.13, 0.05, 0.16);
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
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.09, 0.16), frameMat);
  lintel.position.set(0, 1.1, 0);
  g.add(lintel);

  // Single translucent energy curtain spanning cleanly between the pillars
  const curtain = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.04, 0.04), fieldMat);
  curtain.position.set(0, 0.55, 0);
  g.add(curtain);

  // Central sigil ring + floating diamond core + horizontal energy filaments
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.018, 8, 28), runeMat);
  ring.position.set(0, 0.58, 0);
  g.add(ring);

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), runeMat);
  core.position.set(0, 0.58, 0);
  g.add(core);

  const filament = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.018, 0.02), runeMat);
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
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.036, 0.68), stoneBaseMat);
  base.position.y = 0.018;
  g.add(base);

  if (k.includes('dart') || k.includes('spike') || k.includes('gripping') || k.includes('rock')) {
    // Iron spike plate with 5 metallic spikes
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.024, 0.56), ironMat);
    plate.position.y = 0.04;
    g.add(plate);
    const spikeGeo = new THREE.ConeGeometry(0.036, 0.14, 5);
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
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.024, 6, 14), bronzeMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.045;
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 0.12, 10), bronzeMat);
    bell.position.y = 0.095;
    const beaconMat = sharedMat('trap_alarm_glow', () => new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.65,
      roughness: 0.4,
    }));
    const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 5), beaconMat);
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

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.02, 6, 16), runeMat);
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
  const postGeo = new THREE.BoxGeometry(0.06, 0.06, 0.06);
  for (const [cx, cz] of cornerPosts) {
    const post = new THREE.Mesh(postGeo, bronzeMat);
    post.position.set(cx, 0.045, cz);
    g.add(post);
  }
  g.add(outerRing, innerSigil);
  return g;
}
