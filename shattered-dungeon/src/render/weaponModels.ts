import * as THREE from 'three';
import { BevelBox, bladeGeo, lathe, limb, part, sharedMat, slab, SmoothCone, SmoothCylinder, SmoothSphere, SmoothTorus, type V3 } from './modelKit';
import { sharedPbrMat } from './assetPipeline';

export type WeaponFamily =
  | 'sword'
  | 'greatsword'
  | 'dagger'
  | 'axe'
  | 'hammer'
  | 'mace'
  | 'spear'
  | 'glaive'
  | 'rapier'
  | 'staff'
  | 'bow';

export function classifyWeaponFamily(templateId: string): WeaponFamily {
  const id = templateId.toLowerCase();
  if (id.includes('staff') || id.includes('rod')) return 'staff';
  if (id.includes('bow')) return 'bow';
  if (id.includes('dagger') || id.includes('dirk') || id.includes('sai') || id.includes('shiv')) return 'dagger';
  if (id.includes('rapier') || id.includes('foil') || id.includes('sabre')) return 'rapier';
  if (id.includes('greatsword') || id.includes('claymore')) return 'greatsword';
  if (id.includes('axe') || id.includes('halberd') || id.includes('cleaver')) return 'axe';
  if (id.includes('hammer') || id.includes('maul')) return 'hammer';
  if (id.includes('mace') || id.includes('flail') || id.includes('cudgel') || id.includes('morningstar')) return 'mace';
  if (id.includes('glaive')) return 'glaive';
  if (id.includes('spear') || id.includes('lance') || id.includes('pike')) return 'spear';
  return 'sword';
}

function crescentAxeHead(w: number, h: number, thick: number, doubleBit = false): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  if (doubleBit) {
    s.moveTo(-w * 0.5, -h * 0.45);
    s.quadraticCurveTo(-w * 0.18, -h * 0.14, 0, -h * 0.16);
    s.quadraticCurveTo(w * 0.18, -h * 0.14, w * 0.5, -h * 0.45);
    s.quadraticCurveTo(w * 0.62, 0, w * 0.5, h * 0.45);
    s.quadraticCurveTo(w * 0.18, h * 0.14, 0, h * 0.16);
    s.quadraticCurveTo(-w * 0.18, h * 0.14, -w * 0.5, h * 0.45);
    s.quadraticCurveTo(-w * 0.62, 0, -w * 0.5, -h * 0.45);
  } else {
    s.moveTo(-w * 0.12, -h * 0.22);
    s.lineTo(w * 0.1, -h * 0.18);
    s.quadraticCurveTo(w * 0.35, -h * 0.25, w * 0.62, -h * 0.5);
    s.quadraticCurveTo(w * 0.78, 0, w * 0.62, h * 0.5);
    s.quadraticCurveTo(w * 0.35, h * 0.25, w * 0.1, h * 0.18);
    s.lineTo(-w * 0.12, h * 0.22);
    s.lineTo(-w * 0.24, 0.06);
    s.lineTo(-w * 0.24, -0.06);
    s.closePath();
  }
  return slab(s, thick, thick * 0.38);
}

function glaiveBladeShape(len: number, w: number, thick: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-w * 0.35, 0);
  s.lineTo(w * 0.35, 0);
  s.quadraticCurveTo(w * 0.65, len * 0.55, w * 0.22, len * 0.88);
  s.lineTo(0, len);
  s.quadraticCurveTo(-w * 0.28, len * 0.65, -w * 0.35, 0);
  return slab(s, thick, thick * 0.38);
}

export interface WeaponBuildOptions {
  templateId: string;
  level?: number;
  isArtifact?: boolean;
  /** Optional tint override (e.g. ground item displayColor). */
  tintHex?: number;
  /** Scale multiplier (1.0 = hero hand scale; ground items use ~0.72). */
  scale?: number;
}

/**
 * Craft a detailed dark-fantasy weapon model with proper crossguards, wrapped grips,
 * pommels, fuller/collar accents, and level/artifact ornamentation.
 * Origin is at the grip center (y = 0), extending along +y.
 */
export function buildWeaponMesh(opts: WeaponBuildOptions): THREE.Group {
  const group = new THREE.Group();
  const family = classifyWeaponFamily(opts.templateId);
  const lvl = opts.level ?? 0;
  const isArtifact = opts.isArtifact ?? opts.templateId.startsWith('artifact_');
  const ornate = lvl >= 2 || isArtifact;
  const masterwork = lvl >= 1 || isArtifact;

  const steelMat = opts.tintHex !== undefined && lvl === 0 && !isArtifact
    ? sharedPbrMat(`wp_tint_${opts.tintHex}`, 'metal', opts.tintHex, { metalness: 0.72, roughness: 0.38 })
    : sharedPbrMat('wp_steel', 'metal', 0xb4bec9, { metalness: 0.82, roughness: 0.32 });

  const darkSteelMat = sharedPbrMat('wp_dark_steel', 'metal', 0x525b66, { metalness: 0.76, roughness: 0.44 });
  const woodMat = sharedPbrMat('wp_ash_wood', 'wood', 0x5c3c22, { metalness: 0.02, roughness: 0.84 });
  const gripMat = sharedPbrMat('wp_leather_grip', 'leather', 0x3b2316, { metalness: 0.04, roughness: 0.86 });
  const guardMat = ornate
    ? sharedPbrMat('wp_gold_trim', 'metal', 0xd6a642, { metalness: 0.86, roughness: 0.26 })
    : sharedPbrMat('wp_bronze_trim', 'metal', 0x9b7238, { metalness: 0.76, roughness: 0.38 });

  const gemMat = isArtifact
    ? sharedMat('wp_gem_artifact', () => new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.85, roughness: 0.18, metalness: 0.3 }))
    : sharedMat('wp_gem_rare', () => new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.6, roughness: 0.2, metalness: 0.3 }));

  const addGripAndPommel = (len = 0.13, r = 0.021, yCenter = -0.02) => {
    const grip = part(new SmoothCylinder(r, r * 1.06, len, 10), gripMat, [0, yCenter, 0]);
    const pommelY = yCenter - len / 2 - 0.022;
    const pommel = part(
      ornate ? new THREE.OctahedronGeometry(r * 1.65, 0) : new SmoothSphere(r * 1.45, 10, 8),
      guardMat,
      [0, pommelY, 0],
      undefined,
      [1, 0.85, 0.95]
    );
    group.add(grip, pommel);
    if (masterwork) {
      // Leather grip binding rings
      for (const dy of [-len * 0.25, len * 0.25]) {
        group.add(part(new SmoothTorus(r * 1.08, 0.005, 6, 12), guardMat, [0, yCenter + dy, 0], [Math.PI / 2, 0, 0]));
      }
    }
  };

  if (opts.templateId === 'studded_gloves') {
    group.name = 'studded_gloves';
    group.add(part(new BevelBox(0.16, 0.2, 0.1), gripMat, [0, 0.08, 0]));
    group.add(part(new BevelBox(0.18, 0.065, 0.11), darkSteelMat, [0, -0.015, 0]));
    for (let i = 0; i < 4; i++) {
      group.add(part(new SmoothSphere(0.03, 8, 6), gripMat, [-0.06 + i * 0.04, 0.19, 0]));
      group.add(part(new SmoothSphere(0.012, 8, 6), steelMat, [-0.06 + i * 0.04, 0.13, 0.055]));
    }
    group.add(part(new SmoothSphere(0.045, 8, 6), gripMat, [0.105, 0.07, 0]));
  } else if (family === 'staff') {
    const shaft = part(new SmoothCylinder(0.022, 0.028, 0.92, 10), woodMat, [0, 0.06, 0]);
    const gripWrap = part(new SmoothCylinder(0.028, 0.028, 0.18, 10), gripMat, [0, 0.0, 0]);
    const ferrule = part(new SmoothCylinder(0.036, 0.026, 0.1, 10), guardMat, [0, 0.48, 0]);
    const buttCap = part(new SmoothCone(0.026, 0.07, 8), darkSteelMat, [0, -0.43, 0], [Math.PI, 0, 0]);
    // Carved cradle prongs around the crystal
    for (const sx of [-1, 1]) {
      const prong = part(new BevelBox(0.016, 0.13, 0.018), guardMat, [sx * 0.052, 0.56, 0], [0, 0, sx * 0.25]);
      group.add(prong);
    }
    const orb = part(new THREE.OctahedronGeometry(0.078, ornate ? 1 : 0), isArtifact ? gemMat : sharedMat('wp_staff_orb', () => new THREE.MeshStandardMaterial({ color: 0x60a5fa, emissive: 0x2563eb, emissiveIntensity: 0.7, roughness: 0.22 })), [0, 0.6, 0]);
    const tip = new THREE.Object3D();
    tip.name = 'projectileTip';
    tip.position.set(0, 0.64, 0);
    group.add(shaft, gripWrap, ferrule, buttCap, orb, tip);
    if (ornate) {
      group.add(part(new SmoothTorus(0.11, 0.011, 6, 16), guardMat, [0, 0.6, 0], [0.65, 0.3, 0]));
    }
  } else if (family === 'dagger') {
    addGripAndPommel(0.10, 0.018, -0.02);
    const guard = part(new BevelBox(0.11, 0.022, 0.036), guardMat, [0, 0.036, 0]);
    const blade = part(bladeGeo(0.28, 0.048, 0.015, 0.095, ornate ? 0.014 : 0), steelMat, [0, 0.046, 0]);
    group.add(guard, blade);
    if (masterwork) {
      group.add(part(new BevelBox(0.014, 0.12, 0.018), darkSteelMat, [0, 0.14, 0]));
    }
  } else if (family === 'rapier') {
    addGripAndPommel(0.12, 0.018, -0.02);
    const guard = part(new SmoothTorus(0.055, 0.011, 6, 14, Math.PI * 1.4), guardMat, [0, 0.04, 0.015], [0, Math.PI / 2, -0.4]);
    const cross = part(new BevelBox(0.16, 0.018, 0.024), guardMat, [0, 0.042, 0]);
    const blade = part(bladeGeo(0.56, 0.032, 0.012, 0.12), steelMat, [0, 0.05, 0]);
    group.add(guard, cross, blade);
  } else if (family === 'greatsword' || family === 'sword') {
    const isGreat = family === 'greatsword';
    addGripAndPommel(isGreat ? 0.17 : 0.12, isGreat ? 0.022 : 0.019, isGreat ? -0.04 : -0.02);
    const guardY = isGreat ? 0.055 : 0.045;
    const guardW = isGreat ? 0.24 : 0.18;
    const guard = part(new BevelBox(guardW, 0.03, 0.044), guardMat, [0, guardY, 0]);
    // Angled quillon tips for silhouette
    for (const sx of [-1, 1]) {
      group.add(part(new SmoothCone(0.018, 0.045, 6), guardMat, [sx * (guardW * 0.5 + 0.012), guardY + 0.01, 0], [0, 0, -sx * 1.2]));
    }
    const bladeLen = isGreat ? 0.72 : 0.50;
    const bladeW = isGreat ? 0.095 : 0.068;
    const blade = part(bladeGeo(bladeLen, bladeW, isGreat ? 0.022 : 0.018, bladeW * 1.7), steelMat, [0, guardY + 0.01, 0]);
    // Central fuller groove
    const fuller = part(new BevelBox(bladeW * 0.24, bladeLen * 0.62, isGreat ? 0.025 : 0.02), darkSteelMat, [0, guardY + bladeLen * 0.34, 0]);
    group.add(guard, blade, fuller);
    if (ornate) {
      group.add(part(new THREE.OctahedronGeometry(0.024, 0), gemMat, [0, guardY, 0.022]));
    }
  } else if (family === 'axe') {
    const haft = part(new SmoothCylinder(0.022, 0.025, 0.62, 10), woodMat, [0, 0.14, 0]);
    const grip = part(new SmoothCylinder(0.027, 0.027, 0.16, 10), gripMat, [0, -0.02, 0]);
    const collar = part(new SmoothCylinder(0.034, 0.032, 0.07, 10), guardMat, [0, 0.39, 0]);
    const head = part(crescentAxeHead(0.22, 0.21, 0.032, ornate), steelMat, [0.02, 0.39, 0]);
    const topSpike = part(new SmoothCone(0.022, 0.08, 6), darkSteelMat, [0, 0.48, 0]);
    group.add(haft, grip, collar, head, topSpike);
    if (masterwork) {
      group.add(part(new SmoothCone(0.025, 0.06, 8), guardMat, [0, -0.19, 0], [Math.PI, 0, 0]));
    }
  } else if (family === 'hammer') {
    const haft = part(new SmoothCylinder(0.023, 0.026, 0.64, 10), woodMat, [0, 0.15, 0]);
    const grip = part(new SmoothCylinder(0.028, 0.028, 0.16, 10), gripMat, [0, -0.02, 0]);
    const collar = part(new SmoothCylinder(0.036, 0.034, 0.09, 10), guardMat, [0, 0.40, 0]);
    const headBlock = part(new BevelBox(0.21, 0.11, 0.11), darkSteelMat, [0, 0.41, 0]);
    const face = part(new BevelBox(0.04, 0.125, 0.125), steelMat, [0.10, 0.41, 0]);
    const backSpike = part(new SmoothCone(0.032, 0.11, 6), steelMat, [-0.14, 0.41, 0], [0, 0, Math.PI / 2]);
    group.add(haft, grip, collar, headBlock, face, backSpike);
    if (ornate) {
      group.add(part(new SmoothCone(0.026, 0.075, 6), guardMat, [0, 0.50, 0]));
    }
  } else if (family === 'mace') {
    const haft = part(new SmoothCylinder(0.022, 0.024, 0.54, 10), woodMat, [0, 0.12, 0]);
    const grip = part(new SmoothCylinder(0.027, 0.027, 0.15, 10), gripMat, [0, -0.02, 0]);
    const pommel = part(new SmoothSphere(0.032, 10, 8), guardMat, [0, -0.15, 0]);
    const core = part(new SmoothCylinder(0.04, 0.032, 0.13, 10), darkSteelMat, [0, 0.36, 0]);
    group.add(haft, grip, pommel, core);
    // 6 sculpted flanges around the mace head
    const flangeCount = ornate ? 6 : 4;
    for (let i = 0; i < flangeCount; i++) {
      const a = (i / flangeCount) * Math.PI * 2;
      const flange = part(new BevelBox(0.014, 0.135, 0.055), steelMat, [Math.sin(a) * 0.042, 0.36, Math.cos(a) * 0.042], [0, a, 0]);
      group.add(flange);
    }
    group.add(part(new SmoothCone(0.026, 0.07, 6), guardMat, [0, 0.45, 0]));
  } else if (family === 'spear' || family === 'glaive') {
    const pole = part(new SmoothCylinder(0.02, 0.022, 0.94, 10), woodMat, [0, 0.2, 0]);
    const grip = part(new SmoothCylinder(0.025, 0.025, 0.18, 10), gripMat, [0, 0.0, 0]);
    const socket = part(new SmoothCylinder(0.028, 0.023, 0.08, 10), guardMat, [0, 0.65, 0]);
    const head = family === 'glaive'
      ? part(glaiveBladeShape(0.32, 0.085, 0.018), steelMat, [0, 0.68, 0])
      : part(bladeGeo(0.26, 0.068, 0.02, 0.18), steelMat, [0, 0.68, 0]);
    const butt = part(new SmoothCone(0.022, 0.06, 6), darkSteelMat, [0, -0.29, 0], [Math.PI, 0, 0]);
    group.add(pole, grip, socket, head, butt);
  } else if (family === 'bow') {
    const bowPts: V3[] = [[0, 0.24, -0.11], [0, 0.14, -0.03], [0, 0, 0], [0, -0.14, -0.03], [0, -0.24, -0.11]];
    for (let i = 0; i < 4; i++) {
      group.add(limb(woodMat, bowPts[i], bowPts[i + 1], i === 0 || i === 3 ? 0.013 : 0.022, 0.022));
    }
    group.add(part(new SmoothCylinder(0.026, 0.026, 0.1, 10), gripMat, [0, 0, 0]));
    group.add(limb(sharedMat('wp_bowstring', () => new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.5 })), bowPts[0], bowPts[4], 0.004, 0.004, 5));
    const bowTip = new THREE.Object3D();
    bowTip.name = 'projectileTip';
    bowTip.position.set(0, 0, 0.08);
    group.add(bowTip);
    if (ornate) {
      for (const tip of [bowPts[0], bowPts[4]]) {
        group.add(part(new SmoothSphere(0.018, 8, 6), guardMat, tip));
      }
    }
  }

  if (opts.scale && opts.scale !== 1) {
    group.scale.setScalar(opts.scale);
  }
  return group;
}

/**
 * Build a sculpted ground/thumbnail armor cuirass with tier-appropriate craftsmanship
 * (leather brigandine, chainmail mantle, or fluted plate with gorget & pauldrons).
 */
export function buildGroundArmorMesh(tier: number, mat: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  const trimMat = tier >= 4
    ? sharedPbrMat('armor_gold_trim', 'metal', 0xd4a642, { metalness: 0.84, roughness: 0.28 })
    : sharedPbrMat('armor_bronze_trim', 'metal', 0x9c7238, { metalness: 0.72, roughness: 0.38 });
  const leatherMat = sharedPbrMat('armor_leather_strap', 'leather', 0x422918, { metalness: 0.04, roughness: 0.86 });

  // Sculpted torso cuirass via lathe profile
  const cuirass = part(
    lathe([[0.105, 0.04], [0.115, 0.09], [0.145, 0.18], [0.135, 0.27], [0.085, 0.30]], 16),
    mat,
    [0, 0, 0],
    undefined,
    [1.1, 1, 0.74]
  );
  // Gorget collar + waist belt
  const gorget = part(new SmoothTorus(0.105, 0.018, 8, 16), trimMat, [0, 0.285, 0], [Math.PI / 2, 0, 0], [1.05, 0.78, 1]);
  const belt = part(new SmoothTorus(0.118, 0.016, 8, 16), leatherMat, [0, 0.09, 0], [Math.PI / 2, 0, 0], [1.08, 0.76, 1]);
  const buckle = part(new BevelBox(0.045, 0.036, 0.025), trimMat, [0, 0.09, 0.09]);
  group.add(cuirass, gorget, belt, buckle);

  // Layered shoulder pauldrons
  for (const sx of [-1, 1]) {
    const p = part(new SmoothSphere(0.072 + tier * 0.004, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), mat, [sx * 0.145, 0.26, 0], [0, 0, -sx * 0.25], [1.05, 0.8, 0.95]);
    group.add(p);
    if (tier >= 3) {
      const rim = part(new SmoothTorus(0.068, 0.01, 6, 12, Math.PI), trimMat, [sx * 0.145, 0.23, 0], [0.4, sx * 0.2, -sx * 0.25]);
      group.add(rim);
    }
  }
  return group;
}
