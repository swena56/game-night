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

const sharedShadowGeo = new THREE.CircleGeometry(0.36, 16);
const sharedShadowMat = new THREE.MeshBasicMaterial({
  color: 0x000000,
  transparent: true,
  opacity: 0.42,
  depthWrite: false,
});

function makeShadow(radius = 1): THREE.Mesh {
  const m = new THREE.Mesh(sharedShadowGeo, sharedShadowMat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.025;
  m.scale.setScalar(radius);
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

  const primaryMat = new THREE.MeshStandardMaterial({
    color: armorTier >= 2 ? armorStyle.color : pal.primary,
    roughness: armorStyle.roughness,
    metalness: armorStyle.metalness,
  });
  const secMat = new THREE.MeshStandardMaterial({ color: pal.secondary, roughness: 0.8 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6be98, roughness: 0.7 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xd9e2ec, roughness: 0.3, metalness: 0.75 });
  const accentMat = new THREE.MeshStandardMaterial({
    color: pal.accent,
    emissive: pal.accent,
    emissiveIntensity: 0.75,
    roughness: 0.25,
  });

  // Boots / Legs
  const legGeo = new THREE.BoxGeometry(0.14, 0.22, 0.16);
  const legL = new THREE.Mesh(legGeo, secMat);
  legL.position.set(-0.1, 0.11, 0);
  const legR = new THREE.Mesh(legGeo, secMat);
  legR.position.set(0.1, 0.11, 0);

  // Torso & Head (scales cleanly with Armor Tier: Cloth -> Leather -> Mail -> Scale -> Plate!)
  const torsoWidth = 0.36 + (armorTier - 1) * 0.03;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(torsoWidth, 0.38, 0.26 + (armorTier - 1) * 0.015), primaryMat);
  torso.position.set(0, 0.4, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.26), skinMat);
  head.position.set(0, 0.72, 0);
  body.add(legL, legR, torso, head);

  if (armorTier >= 2) {
    const belt = new THREE.Mesh(new THREE.BoxGeometry(torsoWidth + 0.03, 0.06, 0.3), secMat);
    belt.position.set(0, 0.26, 0);
    body.add(belt);
  }
  if (armorTier >= 3) {
    const pauldronGeo = new THREE.BoxGeometry(0.12, 0.12, 0.24);
    const pL = new THREE.Mesh(pauldronGeo, primaryMat);
    pL.position.set(-torsoWidth / 2 - 0.04, 0.54, 0);
    const pR = new THREE.Mesh(pauldronGeo, primaryMat);
    pR.position.set(torsoWidth / 2 + 0.04, 0.54, 0);
    body.add(pL, pR);
  }
  if (armorTier >= 5) {
    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(torsoWidth * 0.72, 0.22, 0.08), steelMat);
    chestPlate.position.set(0, 0.44, 0.15);
    const plateCrown = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.32), steelMat);
    plateCrown.position.set(0, 0.85, 0);
    body.add(chestPlate, plateCrown);
  }

  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0.28, 0.44, 0.1);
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

  if (heroClass === 'warrior') {
    const helm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.3), primaryMat);
    helm.position.set(0, 0.82, 0);
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.26), secMat);
    crest.position.set(0, 0.94, 0);
    if (!wTpl) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.46, 0.08), weaponMat);
      blade.position.set(0, 0.16, 0.04);
      blade.rotation.x = 0.55;
      weaponPivot.add(blade);
    }
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.28), primaryMat);
    shield.position.set(-0.26, 0.42, 0.06);
    const seal = new THREE.Mesh(new THREE.OctahedronGeometry(0.07, 0), accentMat);
    seal.position.set(-0.31, 0.42, 0.06);
    body.add(helm, crest, shield, seal);
  } else if (heroClass === 'mage') {
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.05, 8), primaryMat);
    hatBrim.position.set(0, 0.84, 0);
    const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.36, 8), primaryMat);
    hatCone.position.set(0, 1.04, 0);
    if (!wTpl) {
      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.86, 6), new THREE.MeshStandardMaterial({ color: 0x6b4423 }));
      staff.position.set(0, 0.04, 0);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), accentMat);
      orb.position.set(0, 0.5, 0);
      weaponPivot.add(staff, orb);
    }
    body.add(hatBrim, hatCone);
  } else if (heroClass === 'rogue') {
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.3, 0.32), primaryMat);
    hood.position.set(0, 0.76, -0.02);
    const cape = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.44, 0.08), secMat);
    cape.position.set(0, 0.4, -0.17);
    if (!wTpl) {
      const daggerR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 0.06), weaponMat);
      daggerR.position.set(0, 0.02, 0.06);
      daggerR.rotation.x = 0.8;
      weaponPivot.add(daggerR);
    }
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), accentMat);
    gem.position.set(0, 0.52, 0.14);
    body.add(hood, cape, gem);
  } else if (heroClass === 'huntress') {
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.24, 0.3), primaryMat);
    hood.position.set(0, 0.78, -0.02);
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 6, 12, Math.PI), accentMat);
    bow.position.set(-0.28, 0.46, 0.1);
    bow.rotation.y = Math.PI / 2;
    const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.36, 6), secMat);
    quiver.position.set(0.1, 0.48, -0.18);
    quiver.rotation.z = -0.35;
    body.add(hood, bow, quiver);
  } else if (heroClass === 'duelist') {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.12, 8), primaryMat);
    cap.position.set(0, 0.86, 0);
    const feather = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.08), accentMat);
    feather.position.set(-0.14, 0.98, -0.04);
    feather.rotation.z = 0.3;
    if (!wTpl) {
      const rapier = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.56, 0.04), weaponMat);
      rapier.position.set(0, 0.1, 0.08);
      rapier.rotation.x = 0.75;
      weaponPivot.add(rapier);
    }
    body.add(cap, feather);
  } else {
    const mitre = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.3, 4), primaryMat);
    mitre.position.set(0, 0.98, 0);
    const tome = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.06), accentMat);
    tome.position.set(-0.26, 0.44, 0.12);
    if (!wTpl) {
      const cudgel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.03, 0.45, 6), secMat);
      cudgel.position.set(0, 0.08, 0.04);
      cudgel.rotation.x = 0.55;
      weaponPivot.add(cudgel);
    }
    body.add(mitre, tome);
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

  const silhouetteMesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.18, 0.36, 4, 8),
    new THREE.MeshBasicMaterial({
      color: silhouetteHex,
      transparent: true,
      opacity: 0.28,
      wireframe: true,
      depthTest: true,
      depthFunc: THREE.GreaterDepth,
      depthWrite: false,
    })
  );
  silhouetteMesh.position.set(0, 0.46, 0);
  silhouetteMesh.renderOrder = 999;
  silhouetteMesh.visible = false;
  root.add(silhouetteMesh);

  const statusRing = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.4, 18),
    new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide, transparent: true, opacity: 0.75, depthWrite: false })
  );
  statusRing.rotation.x = -Math.PI / 2;
  statusRing.position.y = 0.045;
  statusRing.visible = false;
  root.add(statusRing);
  mergeStaticParts(body, [legL, legR, weaponPivot]);

  return {
    root,
    body,
    shadow,
    leftLeg: legL,
    rightLeg: legR,
    weaponPivot,
    statusRing,
    silhouetteMesh,
    upgradeGlow,
    hitFlash: 0,
    lunge: { dx: 0, dz: 0, t: 0 },
    baseScale: 1,
    kind: heroClass,
  };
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
      main: new THREE.MeshStandardMaterial({
        color: new THREE.Color(enemy.color),
        roughness: enemy.kind === 'slime' || enemy.kind === 'goo' ? 0.25 : 0.78,
        metalness: enemy.kind === 'crab' ? 0.25 : 0.05,
        transparent: enemy.kind === 'slime',
        opacity: enemy.kind === 'slime' ? 0.86 : 1.0,
      }),
      accent: new THREE.MeshStandardMaterial({
        color: new THREE.Color(enemy.accentColor),
        emissive: enemy.kind === 'goo' || enemy.kind === 'fetid_rat' ? new THREE.Color(enemy.accentColor) : new THREE.Color(0x000000),
        emissiveIntensity: enemy.kind === 'goo' ? 0.9 : 0.35,
        roughness: 0.5,
      }),
    };
    pal.main.userData.shared = true;
    pal.accent.userData.shared = true;
    ENEMY_PALETTES.set(palKey, pal);
  }
  const mainMat = pal.main;
  const accentMat = pal.accent;

  if (enemy.kind === 'rat' || enemy.kind === 'albino_rat' || enemy.kind === 'fetid_rat') {
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.46), mainMat);
    torso.position.set(0, 0.16, 0);
    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 5), mainMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, 0.16, 0.32);
    const earL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.05), accentMat);
    earL.position.set(-0.12, 0.3, 0.14);
    const earR = earL.clone();
    earR.position.x = 0.12;
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.36), accentMat);
    tail.position.set(0, 0.1, -0.36);
    tail.rotation.x = -0.2;
    body.add(torso, snout, earL, earR, tail);
  } else if (enemy.kind === 'gnoll') {
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.24), mainMat);
    torso.position.set(0, 0.36, 0);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.28), mainMat);
    head.position.set(0, 0.7, 0.04);
    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.15, 4), accentMat);
    earL.position.set(-0.1, 0.86, 0);
    const earR = earL.clone();
    earR.position.x = 0.1;
    const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.85, 6), accentMat);
    spear.position.set(0.24, 0.46, 0.08);
    spear.rotation.x = 0.3;
    body.add(torso, head, earL, earR, spear);
  } else if (enemy.kind === 'crab') {
    const shell = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), mainMat);
    shell.scale.set(1.25, 0.65, 1.0);
    shell.position.set(0, 0.22, 0);
    const clawL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.24), accentMat);
    clawL.position.set(-0.32, 0.22, 0.22);
    const clawR = clawL.clone();
    clawR.position.x = 0.32;
    body.add(shell, clawL, clawR);
  } else if (enemy.kind === 'swarm') {
    for (let i = 0; i < 6; i++) {
      const fly = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), i % 2 === 0 ? mainMat : accentMat);
      const ang = (i / 6) * Math.PI * 2;
      fly.position.set(Math.cos(ang) * 0.22, 0.45 + (i % 3) * 0.12, Math.sin(ang) * 0.22);
      body.add(fly);
    }
  } else if (enemy.kind === 'goo') {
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
  } else if (enemy.kind === 'yog_dzewa' || enemy.kind === 'evil_eye') {
    // Floating eldritch eye!
    const orb = new THREE.Mesh(new THREE.SphereGeometry(enemy.kind === 'yog_dzewa' ? 0.48 : 0.32, 12, 12), mainMat);
    orb.position.set(0, 0.52, 0);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(enemy.kind === 'yog_dzewa' ? 0.24 : 0.16, 10, 10), accentMat);
    iris.position.set(0, 0.52, enemy.kind === 'yog_dzewa' ? 0.34 : 0.22);
    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.08), new THREE.MeshBasicMaterial({ color: 0x050505 }));
    pupil.position.set(0, 0.52, enemy.kind === 'yog_dzewa' ? 0.56 : 0.36);
    body.add(orb, iris, pupil);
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
  } else if (enemy.kind === 'dm300' || enemy.kind === 'dm100' || enemy.kind === 'golem') {
    // Mechanical / Stone construct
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
  } else if (enemy.kind === 'tengu') {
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
  } else if (enemy.kind === 'dwarf_king') {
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
  } else {
    // Slime / Brute / Spinner / Ghoul / Scorpio / Burning Fist
    const blob = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3, 1), mainMat);
    blob.scale.set(1.1, 0.85, 1.1);
    blob.position.set(0, 0.28, 0);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), accentMat);
    core.position.set(0, 0.32, 0.12);
    body.add(blob, core);
  }

  body.scale.setScalar(enemy.scale);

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
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.22,
    roughness: 0.35,
    metalness: item.category === 'weapon' || item.category === 'gold' || item.category === 'key' ? 0.6 : 0.1,
  });

  if (item.templateId === 'amulet_of_yendor') {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.0,
      metalness: 0.8,
      roughness: 0.15,
    }));
    gem.position.y = 0.34;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 8, 16), mat);
    ring.position.y = 0.34;
    group.add(gem, ring);
    return group;
  }
  if (item.category === 'potion') {
    const flask = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), mat);
    flask.position.y = 0.18;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.1, 6), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
    neck.position.y = 0.31;
    group.add(flask, neck);
  } else if (item.category === 'scroll') {
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 8), new THREE.MeshStandardMaterial({ color: 0xf1e3c6, roughness: 0.9 }));
    roll.rotation.z = Math.PI / 2;
    roll.position.y = 0.18;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 8), mat);
    band.rotation.z = Math.PI / 2;
    band.position.y = 0.18;
    group.add(roll, band);
  } else if (item.category === 'gold') {
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 10), mat);
    coin.position.y = 0.12;
    group.add(coin);
  } else if (item.category === 'key') {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.03, 6, 10), mat);
    bow.position.set(-0.08, 0.2, 0);
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.04), mat);
    stem.position.set(0.06, 0.2, 0);
    group.add(bow, stem);
  } else if (item.category === 'weapon') {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.05), mat);
    blade.rotation.z = 0.6;
    blade.position.y = 0.22;
    group.add(blade);
  } else {
    const box = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), mat);
    box.position.y = 0.2;
    group.add(box);
  }

  // Rarity ground halo + vertical light beam for Artifacts & Amulet (#2575)
  const isArtifact = item.templateId.startsWith('artifact_') || item.templateId === 'amulet_of_yendor';
  const rarityHex = isArtifact
    ? 0xfacc15
    : item.level > 0
      ? 0xf59e0b
      : item.category === 'wand' || item.category === 'ring'
        ? 0x38bdf8
        : item.category === 'key'
          ? 0xfde047
          : null;
  if (rarityHex !== null) {
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.18, 0.26, 14),
      new THREE.MeshBasicMaterial({
        color: rarityHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: isArtifact ? 0.72 : 0.42,
        depthWrite: false,
      })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.03;
    group.add(halo);
  }
  if (isArtifact) {
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.16, 1.85, 8, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    beam.position.y = 0.95;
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
  const stoneDark = new THREE.MeshStandardMaterial({ color: 0x3f434a, roughness: 0.9 });
  const stoneMid = new THREE.MeshStandardMaterial({ color: 0x5c626c, roughness: 0.85 });
  const stoneLight = new THREE.MeshStandardMaterial({ color: 0x7a828f, roughness: 0.8 });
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
  const iron = new THREE.MeshStandardMaterial({ color: 0x2c3038, metalness: 0.55, roughness: 0.5 });
  const brew = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.42, 10), iron);
  pot.position.y = 0.24;
  const liquid = new THREE.Mesh(new THREE.CircleGeometry(0.26, 10), brew);
  liquid.rotation.x = -Math.PI / 2;
  liquid.position.y = 0.455;
  g.add(pot, liquid);
  return g;
}

export function createBarricadeMesh(): THREE.Group {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x7c4a24, roughness: 0.9 });
  const darkWood = new THREE.MeshStandardMaterial({ color: 0x543117, roughness: 0.92 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.4 });
  for (let i = 0; i < 3; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.2, 0.14), i % 2 === 0 ? wood : darkWood);
    plank.position.set(0, 0.18 + i * 0.28, (i - 1) * 0.04);
    plank.rotation.z = (i - 1) * 0.08;
    g.add(plank);
  }
  const brace = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 0.18), darkWood);
  brace.rotation.z = 0.55;
  brace.position.set(0, 0.48, 0.05);
  const nail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.22), iron);
  nail.position.set(0, 0.48, 0.06);
  g.add(brace, nail);
  return g;
}

export function createBookshelfMesh(): THREE.Group {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.08, 0.42), wood);
  frame.position.y = 0.54;
  g.add(frame);
  const bookColors = [0xb91c1c, 0x1d4ed8, 0x15803d, 0xa16207, 0x7e22ce];
  for (let row = 0; row < 2; row++) {
    for (let b = 0; b < 5; b++) {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.24, 0.12),
        new THREE.MeshStandardMaterial({ color: bookColors[(b + row * 2) % bookColors.length], roughness: 0.7 })
      );
      book.position.set(-0.28 + b * 0.14, 0.34 + row * 0.38, 0.18);
      g.add(book);
    }
  }
  return g;
}

export function createIronBarsMesh(): THREE.Group {
  const g = new THREE.Group();
  const iron = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.75, roughness: 0.35 });
  for (let b = -1; b <= 1; b++) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 1.15, 6), iron);
    pole.position.set(b * 0.26, 0.58, 0);
    g.add(pole);
  }
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.08, 0.1), iron);
  railTop.position.y = 1.02;
  const railMid = railTop.clone();
  railMid.position.y = 0.52;
  g.add(railTop, railMid);
  return g;
}

export function createCrystalMesh(): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.05,
    roughness: 0.15,
    metalness: 0.2,
  });
  const main = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mat);
  main.scale.set(0.75, 1.75, 0.75);
  main.position.set(0, 0.42, 0);
  const shardL = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), mat);
  shardL.scale.set(0.7, 1.35, 0.7);
  shardL.position.set(-0.18, 0.25, 0.1);
  shardL.rotation.z = 0.35;
  const shardR = shardL.clone();
  shardR.position.set(0.18, 0.24, -0.08);
  shardR.rotation.z = -0.35;
  g.add(main, shardL, shardR);
  return g;
}

export function createStatueMesh(): THREE.Group {
  const g = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.75 });
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.26, 0.62), new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 }));
  plinth.position.y = 0.13;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.58, 7), stone);
  body.position.y = 0.55;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), stone);
  head.position.y = 0.96;
  g.add(plinth, body, head);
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
  const stone = new THREE.MeshStandardMaterial({ color: 0x52525b, roughness: 0.85 });
  const darkStone = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.9 });
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.14, 8), darkStone);
  plinth.position.y = 0.07;
  const altar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.38), stone);
  altar.position.y = 0.32;
  altar.castShadow = true;
  const topSlab = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 0.46), darkStone);
  topSlab.position.y = 0.53;
  g.add(plinth, altar, topSlab);

  const glowHex = kind === 'blood' ? 0xef4444 : kind === 'greed' ? 0xfacc15 : 0xa855f7;
  if (!used) {
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16, 0),
      new THREE.MeshStandardMaterial({
        color: glowHex,
        emissive: glowHex,
        emissiveIntensity: 1.1,
        roughness: 0.2,
        metalness: 0.3,
      })
    );
    gem.position.y = 0.82;
    gem.userData.bob = 1;
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.38, 0.46, 16),
      new THREE.MeshBasicMaterial({ color: glowHex, side: THREE.DoubleSide, transparent: true, opacity: 0.55, depthWrite: false })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.04;
    g.add(gem, halo);
  }
  return g;
}

export function createBarrelMesh(kind: 'explosive' | 'oil'): THREE.Group {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: kind === 'explosive' ? 0x7c2d12 : 0x5c3a21, roughness: 0.82 });
  const bandMat = new THREE.MeshStandardMaterial({
    color: kind === 'explosive' ? 0xef4444 : 0xf59e0b,
    emissive: kind === 'explosive' ? 0x7f1d1d : 0x78350f,
    emissiveIntensity: 0.35,
    metalness: 0.5,
    roughness: 0.35,
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.52, 10), wood);
  body.position.y = 0.26;
  body.castShadow = true;
  body.receiveShadow = true;
  const bandTop = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.06, 10), bandMat);
  bandTop.position.y = 0.4;
  const bandBot = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.06, 10), bandMat);
  bandBot.position.y = 0.14;
  g.add(body, bandTop, bandBot);
  return g;
}

export function createLeverMesh(on: boolean): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.1, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6, metalness: 0.5 })
  );
  base.position.y = 0.05;
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.45, 6),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.3 })
  );
  handle.position.set(0, 0.24, 0);
  handle.rotation.z = on ? -0.45 : 0.45;
  const knob = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 8, 8),
    new THREE.MeshStandardMaterial({
      color: on ? 0x22c55e : 0xef4444,
      emissive: on ? 0x22c55e : 0xef4444,
      emissiveIntensity: 0.7,
    })
  );
  knob.position.set(on ? 0.18 : -0.18, 0.42, 0);
  g.add(base, handle, knob);
  return g;
}

export function createPressurePlateMesh(): THREE.Group {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.06, 0.68),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.5 })
  );
  plate.position.y = 0.03;
  g.add(plate);
  return g;
}

export function createPushBlockMesh(): THREE.Group {
  const g = new THREE.Group();
  const block = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.72, 0.76),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.75, metalness: 0.2 })
  );
  block.position.y = 0.36;
  const rune = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.04, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.6 })
  );
  rune.position.y = 0.73;
  g.add(block, rune);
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
