import { TRINKETS } from '../core/equipment';
import { createBossAspect } from './bossPoses';
import { legendaryDef } from '../core/legendaries';
import * as THREE from 'three';
import type { AttackMove } from './combatAnim';
import type { AlertCue } from '../core/awareness';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BevelBox, bladeGeo, capsuleLimb, lathe, limb, part, robe, sharedMat, slab, SmoothCone, SmoothCylinder, SmoothSphere, SmoothTorus, type V3 } from './modelKit';
import { sigilDecal } from './decals';
import { sharedPbrMat } from './assetPipeline';
import { buildGroundArmorMesh, buildWeaponMesh, classifyWeaponFamily } from './weaponModels';
import { buildLegendaryGroundModel } from './legendaryModels';
import { buildSpecialItemModel } from './specialItemModels';
import { buildFoundItemModel } from './foundItemModels';
import { buildExpansionItemModel } from './expansionItemModels';
import { bootPiece, buildWornItemModel, glovePiece, headPiece } from './wornModels';

/** A bevelled pointed blade centred on the origin (drop-in for the old box blades). */
function centredBlade(len: number, width: number, thick: number): THREE.BufferGeometry {
  return bladeGeo(len, width, thick).translate(0, -len / 2, 0);
}
import { buildMonster } from './monsterModels';
import { FoeRig, tagBone } from './foeJoints';
import { buildChest, CHEST_LID_OPEN, MIMIC_JAW_OPEN } from './chestModel';
import type { DungeonFloor, Enemy, HeroClass, HeroEquipment, Item, RegionId, ShrineKind, SubclassId } from '../core/types';
import { cachedModel, indexedCopy, mergeParts } from './mergeParts';
import { paintParts } from './paintParts';
import { createBowString } from './bowString';
import { getSubclassVisual } from '../core/talentPaths';
import type { InscriptionDef } from '../core/worldLore';

export interface ActorVisual {
  root: THREE.Group;
  body: THREE.Group;
  shadow: THREE.Mesh;
  /** Allies: the helmet, gloves and boots this model was built with. */
  gearSig?: string;
  leftLeg?: THREE.Object3D;
  rightLeg?: THREE.Object3D;
  weaponPivot?: THREE.Object3D;
  /** Foes: the parts that move on their own (foeJoints.ts). */
  joints?: FoeRig['joints'];
  /** Foes: how wound up it means to stand (readiness), and how far it has got. */
  ready?: number;
  /** Foes: how its parts answer the blow it was just offered, 1 to 0 (foeReaction). */
  react?: { kind: import('./foeJoints').FoeReactionKind; t: number; side: number };
  /** Foes: the blow being struck was stopped, so it jars back. */
  jarred?: boolean;
  /** Foes: it means to attack from range. */
  aims?: boolean;
  hold?: number;
  shieldPivot?: THREE.Object3D;
  shieldBarrier?: THREE.Mesh;
  hpBarBg?: THREE.Mesh;
  hpBarFill?: THREE.Mesh;
  telegraphRing?: THREE.Mesh;
  eliteRing?: THREE.Mesh;
  allyRing?: THREE.Mesh;
  /** Foes only, and only for what harms them. Round a hero's head it read as a halo; the small marks and the HUD say it there. */
  statusRing?: THREE.Mesh;
  wardenAura?: THREE.Mesh;
  /** Multi-stage bosses: the shell shown while the ward between stages holds. */
  stageWard?: THREE.Mesh;
  /** Multi-stage bosses: shards that orbit it, two per stage gone. */
  stageShards?: THREE.Group;
  /** Guardians: the part of its own that shows its stage and what makes it weak or strong (bossPoses.ts). */
  aspect?: THREE.Group;
  poseRoll?: number;
  /** Guardians: the blow that is landing (or breaking) right now, 0..1 through it. */
  release?: { pose: import('../core/encounter').BossPose; result: 'hit' | 'missed' | 'broken'; u: number };
  /** A guardian seeing the heroes for the first time, 0..1 through its rise. */
  rising?: number;
  sleepSprite?: THREE.Sprite;
  alertSprite?: THREE.Sprite;
  /** Board intent pip (phase 1): what this foe does next. */
  intentSprite?: THREE.Sprite;
  alertTimer?: number;
  alertKind?: AlertCue | null;
  windupKind?: 'none' | 'melee' | 'ranged' | 'aoe' | 'critical';
  windupOrb?: THREE.Mesh;
  silhouetteMesh?: THREE.Mesh;
  upgradeGlow?: THREE.Mesh;
  hitFlash: number;
  lunge: { dx: number; dz: number; t: number; style?: AttackStyle; speed?: number };
  /** Presentation-only twist applied on the previous frame, removed before tracking facing. */
  attackTwist?: number;
  /** Defender reaction (#2584 item 8): lean away from the blow; a crit staggers longer. */
  flinch?: { dx: number; dz: number; t: number; speed: number; stagger?: number };
  /** Phase 3: face the target before the blow; seconds left to hold that facing. */
  aim?: { yaw: number; hold: number };
  /** Phase 3: sidestep (dodge) offset direction and progress 1 → 0. */
  dodge?: { px: number; pz: number; t: number };
  /** Something done with the hands (animationCues.ts): seconds in, and what is held. */
  gesture?: { kind: import('./animationCues').GestureKind; t: number; prop?: THREE.Object3D };
  /** Seconds since a summoned creature began to rise; undefined once it stands. */
  rise?: number;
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
let cachedGlimpseTex: THREE.CanvasTexture | null = null;
export function getAlertSpriteTexture(kind: AlertCue): THREE.CanvasTexture {
  if (kind === 'alert' && cachedAlertTex) return cachedAlertTex;
  if (kind === 'lost' && cachedLostTex) return cachedLostTex;
  if (kind !== 'alert' && kind !== 'lost' && cachedGlimpseTex) return cachedGlimpseTex;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(15,23,42,0.9)';
  // red ! it has you, yellow ? it caught something, grey … it gave up
  const glyph = kind === 'alert' ? '!' : kind === 'lost' ? '…' : '?';
  ctx.strokeText(glyph, 32, 34);
  ctx.fillStyle = kind === 'alert' ? '#ef4444' : kind === 'lost' ? '#94a3b8' : '#facc15';
  ctx.fillText(glyph, 32, 34);
  const tex = new THREE.CanvasTexture(c);
  if (kind === 'alert') cachedAlertTex = tex;
  else if (kind === 'lost') cachedLostTex = tex;
  else cachedGlimpseTex = tex;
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
    // crossed swords: with guards and hilts, or the pair reads as "no entry"
    ctx.lineWidth = 5;
    for (const m of [1, -1]) {
      const at = (x: number, y: number): [number, number] => [32 + m * x, 32 + y];
      ctx.moveTo(...at(-15, -15)); ctx.lineTo(...at(15, 15));
      ctx.moveTo(...at(3, 13)); ctx.lineTo(...at(13, 3));
    }
    ctx.stroke();
  } else if (kind === 'ranged') {
    // a drawn bow: an arrow alone reads as "walking this way"
    ctx.lineWidth = 5;
    ctx.arc(21, 32, 18, -1.15, 1.15);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(28.4, 15.6); ctx.lineTo(14, 32); ctx.lineTo(28.4, 48.4);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(14, 32); ctx.lineTo(49, 32);
    ctx.moveTo(43, 25.5); ctx.lineTo(50, 32); ctx.lineTo(43, 38.5);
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
    map,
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

const UNIFIED_SHADE_KEY = 'torchworn_shade_v3';

interface ShadeUniforms {
  uAoStrength: { value: number };
  uRimColor: { value: THREE.Color };
  uRimStrength: { value: number };
}

const shadeUniformsMap = new WeakMap<THREE.Material, ShadeUniforms>();

let sharedWindupCrownGeo: THREE.RingGeometry | null = null;
function getWindupCrownGeo(): THREE.RingGeometry {
  if (!sharedWindupCrownGeo) {
    sharedWindupCrownGeo = new THREE.RingGeometry(0.17, 0.24, 24);
    sharedWindupCrownGeo.userData.shared = true;
  }
  return sharedWindupCrownGeo;
}

/**
 * One unified shader patch for every model material (rim light + floor contact shade) using uniform toggles,
 * so AO-only, rim-only, and rim+AO materials all share a single compiled WebGL program (`torchworn_shade_v3`)
 * instead of compiling 3× separate variants per material feature bucket.
 * - rim: a subtle sculptural Fresnel rim, so silhouettes separate from shadowed dungeon stone on desktop and phones
 * - ao: contact shade, darkening a model toward the floor (world height 0 to ~0.3) so it sits on the ground instead of
 *   floating; a hovering monster rises out of it on its own. Applied by finishModel to standing models only, never to
 *   flat floor pieces (plates, traps) or loose items, which would go dark all over.
 */
function installShade(mat: THREE.MeshStandardMaterial, opts: ShadeOpts): void {
  const cur = (mat.userData.shade ?? {}) as ShadeOpts;
  const next: ShadeOpts = { rim: opts.rim ?? cur.rim, ao: opts.ao ?? cur.ao };
  mat.userData.shade = next;

  let uniforms = shadeUniformsMap.get(mat);
  if (uniforms) {
    uniforms.uAoStrength.value = next.ao ? 1.0 : 0.0;
    if (next.rim) {
      uniforms.uRimColor.value.setHex(next.rim.color);
      uniforms.uRimStrength.value = next.rim.strength;
    } else {
      uniforms.uRimStrength.value = 0.0;
    }
    return;
  }

  uniforms = {
    uAoStrength: { value: next.ao ? 1.0 : 0.0 },
    uRimColor: { value: new THREE.Color(next.rim?.color ?? 0x000000) },
    uRimStrength: { value: next.rim?.strength ?? 0.0 },
  };
  shadeUniformsMap.set(mat, uniforms);

  mat.onBeforeCompile = (shader) => {
    const u = shadeUniformsMap.get(mat)!;
    shader.uniforms.uAoStrength = u.uAoStrength;
    shader.uniforms.uRimColor = u.uRimColor;
    shader.uniforms.uRimStrength = u.uRimStrength;
    shader.vertexShader =
      'varying float vTwWorldY;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n  vTwWorldY = (modelMatrix * vec4(transformed, 1.0)).y;'
      );
    shader.fragmentShader =
      'varying float vTwWorldY;\nuniform float uAoStrength;\nuniform vec3 uRimColor;\nuniform float uRimStrength;\n' +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
        if (uAoStrength > 0.0) {
          float twAo = smoothstep(-0.02, 0.34, vTwWorldY);
          diffuseColor.rgb *= mix(1.0, mix(0.52, 1.0, twAo * twAo * (3.0 - 2.0 * twAo)), uAoStrength);
        }`
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
        if (uRimStrength > 0.0) {
          float rimNdotV = clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0);
          float rimUp = smoothstep(-0.35, 0.72, normal.y);
          float rimEdge = pow(max(0.0001, 1.0 - rimNdotV), 2.5) * (0.35 + 0.65 * rimUp);
          totalEmissiveRadiance += uRimColor * rimEdge * uRimStrength;
        }`
        );
  };
  mat.customProgramCacheKey = () => UNIFIED_SHADE_KEY;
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
      if (!std.isMeshStandardMaterial || std.userData.noAo || (std.userData.shade?.ao && shadeUniformsMap.has(std))) continue;
      installShade(std, { ao: true });
    }
  });
  return obj;
}

export function makeShadow(radius = 1): THREE.Mesh {
  const m = new THREE.Mesh(sharedShadowGeo, getSharedShadowMat());
  m.name = 'shadow';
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
 * userData stay as they are. With a `rig`, a material that has parts on a joint bakes into a skinned mesh instead.
 */
export function mergeStaticParts(body: THREE.Group, keep: (THREE.Object3D | undefined)[] = [], rig?: FoeRig): void {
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
    const jointed = rig !== undefined && meshes.some((m) => rig.boneOf(m) > 0);
    if (meshes.length < 2 && !jointed) continue;
    const geos: THREE.BufferGeometry[] = [];
    for (const m of meshes) {
      m.updateMatrix();
      const g = indexedCopy(m.geometry);
      // keep only the attributes every primitive has, so they merge
      for (const name of Object.keys(g.attributes)) {
        if (name !== 'position' && name !== 'normal' && name !== 'uv') g.deleteAttribute(name);
      }
      if (!g.attributes.uv) {
        g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((g.attributes.position.count) * 2), 2));
      }
      g.applyMatrix4(m.matrix);
      if (jointed) tagBone(g, rig.boneOf(m));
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
    const out = jointed ? rig.skin(merged, mat) : new THREE.Mesh(merged, mat);
    out.castShadow = castShadow;
    out.receiveShadow = meshes.some((m) => m.receiveShadow);
    out.userData.mergedParts = meshes.length;
    body.add(out);
  }
}

export interface HeroGearFlags {
  hasShield: boolean;
  hasHelm: boolean;
  hasCloak: boolean;
  hasLantern: boolean;
  lanternLit: boolean;
  shieldTier: number;
  subclass?: SubclassId;
}

/** Derive visible equipped gear flags (shield, helm, cloak, off-hand lantern) from hero state. */
/** Changes when a helmet, gloves or boots do. */
export function smallGearSig(e?: Partial<HeroEquipment> | null): string {
  return `${e?.head?.templateId ?? ''}:${e?.hands?.templateId ?? ''}:${e?.feet?.templateId ?? ''}`;
}

export function deriveHeroGearFlags(hero: {
  heroClass: HeroClass;
  subclass?: SubclassId;
  equipment?: HeroEquipment;
  shield?: number;
  torchState?: string;
  inventory?: readonly { templateId?: string }[];
  runRelics?: readonly string[];
}): HeroGearFlags {
  const wId = hero.equipment?.weapon?.templateId ?? '';
  const aTier = hero.equipment?.armor?.tier ?? 1;
  const aGlyph = (hero.equipment?.armor as { glyph?: string } | null | undefined)?.glyph ?? '';
  const hasShieldWeapon = /shield/i.test(wId);
  const hasShield = hero.heroClass === 'warrior' || hasShieldWeapon || (hero.shield ?? 0) > 0;
  const hasHelm = hero.heroClass === 'warrior' || aTier >= 3;
  const hasCloak = hero.heroClass === 'warrior' || hero.heroClass === 'rogue' || hero.heroClass === 'huntress' || aTier >= 2 || Boolean(aGlyph);
  const hasLanternRelic = Boolean(hero.runRelics?.some((r) => /lantern/i.test(r)));
  const hasLanternItem = [...(hero.inventory ?? []).filter((it) => !TRINKETS.has(it.templateId ?? '')), hero.equipment?.trinket, hero.equipment?.trinket2].some((it) => /lantern/i.test(it?.templateId ?? ''));
  const hasLantern = hasLanternRelic || hasLanternItem || hero.heroClass === 'cleric' || hero.torchState === 'bright';
  const lanternLit = hero.torchState !== 'doused';
  return {
    hasShield,
    hasHelm,
    hasCloak,
    hasLantern,
    lanternLit,
    shieldTier: Math.max(1, aTier),
    subclass: hero.subclass,
  };
}

/** The cloth over armour, where a hero's own colour is too dark to be told from steel by torchlight. */
const CLOTH_OVER_ARMOR: Partial<Record<HeroClass, number>> = { warrior: 0x9e322a, mage: 0x3d5cc0, rogue: 0x54459c };

/** What a helmet leaves of the hero: a crest, a pointed hat, a hood, a feather or a halo, set over any headwear. */
function classMark(heroClass: HeroClass, headId: string, m: { cloth: THREE.Material; trim: THREE.Material; accent: THREE.Material }): THREE.Object3D[] {
  const wide = headId === 'hat_watchman';
  const lamp = headId === 'helm_pit' || headId === 'cap_lamplighter';
  const veiled = headId === 'hood_gloam' || headId === 'veil_ash'; // cloth all round already
  switch (heroClass) {
    case 'warrior':
      return [
        part(new BevelBox(0.046, 0.05, 0.25), m.trim, [0, 0.965, -0.02]),
        part(new SmoothCylinder(0.03, 0.062, 0.27, 8), m.cloth, [0, 1.05, -0.08], [-0.62, 0, 0], [0.7, 1, 1.4]),
      ];
    case 'mage':
      return [
        ...(wide ? [] : [part(new SmoothCylinder(0.215, 0.25, 0.028, 16), m.cloth, [0, 0.885, -0.03], [-0.1, 0, 0])]),
        part(new SmoothCone(0.16, 0.32, 12), m.cloth, [0, 1.055, -0.045], [-0.14, 0, 0]),
        part(new SmoothCone(0.07, 0.19, 8), m.cloth, [0.04, 1.23, -0.115], [-0.55, 0, -0.25]),
        part(new THREE.OctahedronGeometry(0.036, 0), m.accent, [0, 0.96, 0.115]),
      ];
    case 'rogue':
    case 'huntress': {
      const point = heroClass === 'rogue'
        ? part(new SmoothCone(0.13, 0.27, 10), m.cloth, [0, 0.79, -0.2], [-0.95, 0, 0])
        : part(new SmoothCone(0.085, 0.24, 12), m.cloth, [0, 0.99, -0.13], [-0.55, 0, 0]);
      if (veiled) return [point];
      // drawn over the back of a helmet, or over the crown of a wide hat
      const hood = wide
        ? part(new SmoothSphere(0.186, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), m.cloth, [0, 0.805, 0])
        : part(new SmoothSphere(0.212, 20, 14, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9, 0, Math.PI * 0.72), m.cloth, [0, 0.775, -0.03], undefined, [1.02, 1.02, 1.05]);
      return [hood, point];
    }
    case 'duelist':
      return [
        // open at the forehead where the helmet carries a lamp there
        part(new SmoothTorus(0.186, 0.02, 6, 16, Math.PI * 2 - (lamp ? 0.7 : 0)), m.cloth, [0, 0.845, 0], [Math.PI / 2, 0, lamp ? Math.PI / 2 + 0.35 : 0]),
        part(new SmoothCone(0.05, 0.36, 8), m.accent, [-0.2, 1.0, -0.08], [-0.35, 0, 0.5], [0.6, 1, 1.5]),
      ];
    default:
      return [part(new SmoothTorus(0.2, 0.019, 8, 20), m.accent, [0, 0.99, -0.12])];
  }
}

export function createHeroModel(
  heroClass: HeroClass = 'warrior',
  equipment?: HeroEquipment,
  silhouetteHex = 0x38bdf8,
  gear?: Partial<HeroGearFlags>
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
  // Robes, hoods, hats and the cloth worn over armour keep the hero's own colour whatever the armour is made of
  const clothMat = armorTier >= 2
    ? applyRimLight(new THREE.MeshStandardMaterial({ color: CLOTH_OVER_ARMOR[heroClass] ?? pal.primary, roughness: 0.85 }), 0xbad6f2, 0.30)
    : primaryMat;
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

  // Articulated legs with cuffed leather boots, heel, toe cap, and knee guards
  const bootMat = sharedPbrMat('hero_boot', 'leather', 0x3a2618, { roughness: 0.86 });
  const makeLeg = (side: number): THREE.Group => {
    const g = new THREE.Group();
    g.position.set(side * 0.105, 0.24, 0);
    const thigh = new THREE.Mesh(new SmoothCylinder(0.064, 0.056, 0.13, 10), secMat);
    thigh.position.set(0, -0.04, 0);
    const knee = new THREE.Mesh(new SmoothSphere(0.052, 10, 8), armorTier >= 2 || heroClass === 'warrior' ? steelMat : primaryMat);
    knee.position.set(0, -0.10, 0.018);
    const shin = new THREE.Mesh(new SmoothCylinder(0.056, 0.05, 0.11, 10), bootMat);
    shin.position.set(0, -0.16, 0);
    const cuff = new THREE.Mesh(new SmoothCylinder(0.066, 0.058, 0.032, 10), bootMat);
    cuff.position.set(0, -0.115, 0);
    const foot = new THREE.Mesh(new SmoothSphere(0.052, 10, 8), bootMat);
    foot.scale.set(0.95, 0.56, 1.52);
    foot.position.set(0, -0.215, 0.032);
    const heel = new THREE.Mesh(new BevelBox(0.072, 0.035, 0.062), bootMat);
    heel.position.set(0, -0.222, -0.025);
    g.add(thigh, knee, shin, cuff, foot, heel);
    return g;
  };
  const legL = makeLeg(-1);
  const legR = makeLeg(1);

  // Sculpted torso via lathe profile (tapered waist, broad chest, shoulder slope)
  const torsoRadius = 0.175 + (armorTier - 1) * 0.014;
  const torso = part(
    lathe([
      [torsoRadius * 0.92, 0.25],
      [torsoRadius * 0.84, 0.31],
      [torsoRadius * 0.96, 0.42],
      [torsoRadius * 1.16, 0.53],
      [torsoRadius * 1.04, 0.60],
      [torsoRadius * 0.45, 0.625],
    ], 16),
    primaryMat,
    [0, 0, 0],
    undefined,
    [1.06, 1, 0.86]
  );

  const beltMat = sharedPbrMat('hero_belt', 'leather', 0x3b2a1c, { roughness: 0.85 });
  const buckleMat = sharedPbrMat('hero_buckle', 'metal', 0xd4af37, { roughness: 0.32, metalness: 0.82 });
  const belt = new THREE.Mesh(new SmoothTorus(torsoRadius * 0.88, 0.028, 8, 16), beltMat);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.06, 0.88, 1);
  belt.position.set(0, 0.275, 0);
  const buckle = new THREE.Mesh(new BevelBox(0.085, 0.062, 0.042), buckleMat);
  buckle.position.set(0, 0.275, torsoRadius * 0.82);
  // Diagonal leather baldric / chest strap
  const strap = new THREE.Mesh(new BevelBox(0.048, 0.36, torsoRadius * 1.68), beltMat);
  strap.position.set(0, 0.44, 0.005);
  strap.rotation.z = 0.56;

  // Articulated off-hand arm (shoulder joint, upper arm, forearm, cuffed leather glove)
  const armL = new THREE.Group();
  armL.position.set(-torsoRadius - 0.045, 0.52, 0.01);
  armL.rotation.z = 0.22;
  const shoulderJointL = new THREE.Mesh(new SmoothSphere(0.056, 10, 8), primaryMat);
  const upperArmL = new THREE.Mesh(new SmoothCylinder(0.052, 0.046, 0.16, 10), primaryMat);
  upperArmL.position.set(0, -0.07, 0);
  const foreArmL = new THREE.Mesh(new SmoothCylinder(0.046, 0.04, 0.14, 10), secMat);
  foreArmL.position.set(-0.01, -0.18, 0.04);
  foreArmL.rotation.x = -0.35;
  const cuffL = new THREE.Mesh(new SmoothCylinder(0.048, 0.044, 0.036, 10), beltMat);
  cuffL.position.set(-0.012, -0.22, 0.058);
  cuffL.rotation.x = -0.35;
  const gloveL = new THREE.Mesh(new SmoothSphere(0.048, 10, 8), beltMat);
  gloveL.name = 'offHandGlove';
  gloveL.scale.set(0.92, 1.1, 1.15);
  gloveL.position.set(-0.015, -0.25, 0.075);
  armL.add(shoulderJointL, upperArmL, foreArmL, cuffL, gloveL);

  // Sculpted head with neck, subtle brow ridge, nose bridge, and eyes
  const neck = new THREE.Mesh(new SmoothCylinder(0.068, 0.082, 0.09, 10), skinMat);
  neck.position.set(0, 0.635, 0);
  const head = new THREE.Mesh(new SmoothSphere(0.15, 16, 12), skinMat);
  head.scale.set(0.96, 1.04, 1.02);
  head.position.set(0, 0.755, 0);
  const brow = new THREE.Mesh(new BevelBox(0.15, 0.026, 0.04), skinMat);
  brow.position.set(0, 0.79, 0.125);
  const nose = new THREE.Mesh(new SmoothCone(0.022, 0.045, 6), skinMat);
  nose.rotation.x = Math.PI / 2 - 0.2;
  nose.position.set(0, 0.75, 0.148);
  const eyeMat = sharedMat('hero_eye', () => new THREE.MeshBasicMaterial({ color: 0x111827 }));
  const eyeL = new THREE.Mesh(new SmoothSphere(0.02, 8, 6), eyeMat);
  eyeL.position.set(-0.052, 0.765, 0.132);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.052;
  body.add(legL, legR, torso, belt, buckle, strap, armL, neck, head, brow, nose, eyeL, eyeR);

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
  // Articulated weapon-side arm, cuff, & leather glove attached to weaponPivot
  const upperArmR = new THREE.Mesh(new SmoothCylinder(0.052, 0.046, 0.16, 10), primaryMat);
  upperArmR.position.set(-0.02, 0.02, -0.02);
  upperArmR.rotation.z = -0.18;
  const cuffR = new THREE.Mesh(new SmoothCylinder(0.048, 0.044, 0.036, 10), beltMat);
  cuffR.position.set(-0.008, -0.025, 0.008);
  cuffR.rotation.x = 0.35;
  const gloveR = new THREE.Mesh(new SmoothSphere(0.048, 10, 8), beltMat);
  gloveR.scale.set(0.92, 1.1, 1.15);
  gloveR.position.set(0, -0.05, 0.03);
  const handTip = new THREE.Object3D();
  handTip.name = 'handTip';
  handTip.position.set(0, 0.04, 0.24);
  weaponPivot.add(upperArmR, cuffR, gloveR, handTip);
  body.add(weaponPivot);

  const wTpl = equipment?.weapon?.templateId ?? '';
  const wLvl = equipment?.weapon?.level ?? 0;
  const aLvl = equipment?.armor?.level ?? 0;
  const weaponMat =
    wLvl >= 3
      ? new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.75, metalness: 0.85, roughness: 0.2 })
      : steelMat;

  if (wTpl) {
    const fam = classifyWeaponFamily(wTpl);
    const wp = buildWeaponMesh({ templateId: wTpl, level: wLvl });
    wp.position.set(0, -0.03, 0.045);
    wp.rotation.x = fam === 'staff' || fam === 'spear' || fam === 'glaive' ? 0.32 : fam === 'dagger' ? 0.78 : 0.55;
    weaponPivot.add(wp);
  }

  // a helmet, gloves or boots being worn go over (or instead of) what the class came in
  const wornMat = (it: Item) => new THREE.MeshStandardMaterial({ color: it.color ?? 0x9a8f84, roughness: METAL_HEADS.has(it.templateId) ? 0.42 : 0.78, metalness: METAL_HEADS.has(it.templateId) ? 0.6 : 0.08 });
  const headItem = equipment?.head;
  const headModel = headItem ? headPiece(headItem.templateId, wornMat(headItem)) : null;
  /** A mask goes under a hat; everything else takes the hat's place. */
  const ownHead = Boolean(headModel) && headItem!.templateId !== 'mask_court';
  /** The class's own hat, straight on the body so that it merges with the rest; nothing when a helmet takes its place. */
  const headwear = (...parts: THREE.Object3D[]): THREE.Object3D[] => (ownHead ? [] : parts);
  if (headModel) {
    headModel.name = 'wornHead';
    headModel.position.set(0, 0.765, 0);
    body.add(headModel);
  }
  if (equipment?.hands) {
    const mat = wornMat(equipment.hands);
    const l = glovePiece(equipment.hands.templateId, mat);
    l.name = 'wornGlove';
    l.position.copy(gloveL.position);
    l.rotation.x = -0.15;
    armL.add(l);
    const r = glovePiece(equipment.hands.templateId, mat);
    r.name = 'wornGlove';
    r.position.copy(gloveR.position);
    weaponPivot.add(r);
  }
  if (equipment?.feet) {
    const mat = wornMat(equipment.feet);
    for (const leg of [legL, legR]) {
      const b = bootPiece(equipment.feet.templateId, mat);
      b.name = 'wornBoot';
      b.position.set(0, -0.155, 0);
      leg.add(b);
    }
  }

  // Over armour every hero wears a collar and a tabard in their own colour: seen from above, armour is mostly shoulders.
  const tabardFront = torsoRadius * 1.08 + 0.034;
  if (armorTier >= 2) {
    const collar = part(lathe([[torsoRadius * 1.06, 0.575], [torsoRadius * 0.98, 0.625], [0.1, 0.672]], 18), clothMat, [0, 0, 0], undefined, [1.1, 1, 0.98]);
    body.add(collar);
    // the Vanguard has a breastplate and a shield with his colour already
    if (heroClass !== 'warrior') {
      // two curved panels, above and below the belt, so that its buckle stays in sight
      const chest = part(new SmoothCylinder(torsoRadius * 1.17, torsoRadius * 1.0, 0.265, 12, 1, true, -0.42, 0.84), clothMat, [0, 0.452, 0.034]);
      const skirt = part(new SmoothCylinder(torsoRadius * 0.92, torsoRadius * 1.16, 0.17, 12, 1, true, -0.46, 0.92), clothMat, [0, 0.165, 0.034]);
      body.add(chest, ...(heroClass === 'mage' ? [] : [skirt]));
    }
  }
  if (headModel && ownHead) {
    body.add(...classMark(heroClass, headItem!.templateId, { cloth: clothMat, trim: buckleMat, accent: accentMat }));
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
    cape.name = 'heroCape';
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
    body.add(...headwear(helm, browRim, visor, cheekL, cheekR, crestBase, crestPlume), cape, shieldPivot);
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
    const hatBrim = new THREE.Mesh(new SmoothCylinder(0.27, 0.31, 0.036, 14), clothMat);
    hatBrim.position.set(0, 0.85, 0);
    hatBrim.rotation.x = 0.06;
    const hatBand = new THREE.Mesh(new SmoothTorus(0.165, 0.024, 6, 14), robeTrimMat);
    hatBand.rotation.x = Math.PI / 2;
    hatBand.position.set(0, 0.88, 0);
    const hatClasp = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), accentMat);
    hatClasp.position.set(0, 0.885, 0.175);
    const hatCone = new THREE.Mesh(new SmoothCone(0.17, 0.32, 12), clothMat);
    hatCone.position.set(0, 1.03, -0.02);
    hatCone.rotation.x = -0.14;
    const hatTip = new THREE.Mesh(new SmoothCone(0.072, 0.19, 8), clothMat);
    hatTip.position.set(0.04, 1.21, -0.09);
    hatTip.rotation.set(-0.55, 0, -0.25);

    // Layered draped robe skirt + vertical cloth folds + gold hem trim
    const robeInner = new THREE.Mesh(new SmoothCylinder(0.145, 0.22, 0.30, 12), robeInnerMat);
    robeInner.position.set(0, 0.16, 0);
    const robeSkirt = new THREE.Mesh(new SmoothCylinder(0.165, 0.265, 0.28, 12), clothMat);
    robeSkirt.position.set(0, 0.17, 0);
    const robeHem = new THREE.Mesh(new SmoothTorus(0.258, 0.014, 6, 16), robeTrimMat);
    robeHem.rotation.x = Math.PI / 2;
    robeHem.position.set(0, 0.04, 0);
    // Subtle sculpted cloth folds around the skirt
    for (let f = 0; f < 5; f++) {
      const ang = (f / 5) * Math.PI * 2 + 0.3;
      const fold = new THREE.Mesh(new SmoothCylinder(0.02, 0.032, 0.26, 6), clothMat);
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
      const sleeve = new THREE.Mesh(new SmoothCone(0.085, 0.20, 8), clothMat);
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
      const tip = new THREE.Object3D();
      tip.name = 'projectileTip';
      tip.position.set(0, 0.62, 0);
      weaponPivot.add(staff, ferrule, prongL, prongR, orb, ring, tip);
    }
    body.add(
      ...headwear(hatBrim, hatBand, hatClasp, hatCone, hatTip),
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
    // Deep sculpted cowl/hood, cloth mask, leather bandolier with throwing knives, layered cloak
    const hood = new THREE.Mesh(new SmoothSphere(0.188, 20, 14, Math.PI / 2 + 0.62, Math.PI * 2 - 1.24, 0, Math.PI * 0.84), clothMat);
    hood.scale.set(1.03, 1.02, 1.14);
    hood.position.set(0, 0.77, -0.03);
    const hoodRim = new THREE.Mesh(new SmoothTorus(0.17, 0.015, 6, 16, Math.PI * 1.1), secMat);
    hoodRim.position.set(0, 0.77, 0.03);
    hoodRim.rotation.set(0.3, Math.PI / 2, 0);
    const mask = new THREE.Mesh(new SmoothSphere(0.158, 18, 10, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.52, Math.PI * 0.3), secMat);
    mask.position.set(0, 0.75, 0.005);
    body.add(mask, ...headwear(hoodRim));
    const cowl = new THREE.Mesh(new SmoothCone(0.135, 0.26, 10), clothMat);
    cowl.rotation.x = -0.85;
    cowl.position.set(0, 0.76, -0.17);
    const cape = new THREE.Mesh(robe([[0.27, 0.14], [0.22, 0.36], [0.16, 0.58]], 5, 0.022, 18), secMat);
    cape.material = secMat.clone();
    (cape.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    cape.scale.set(0.95, 1, 0.65);
    cape.name = 'heroCape';
    cape.position.set(0, 0.02, -0.09);
    // Bandolier throwing-knife hilts across chest
    for (const k of [-0.05, 0.03]) {
      const hilt = new THREE.Mesh(new SmoothCylinder(0.012, 0.01, 0.07, 6), steelMat);
      hilt.position.set(k, 0.44 - k * 0.5, torsoRadius * 0.86);
      hilt.rotation.z = -0.45;
      body.add(hilt);
    }
    if (!wTpl) {
      const wp = buildWeaponMesh({ templateId: 'dagger', level: wLvl });
      wp.position.set(0, -0.03, 0.045);
      wp.rotation.x = 0.78;
      weaponPivot.add(wp);
    }
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), accentMat);
    gem.position.set(0, 0.52, torsoRadius * 0.86);
    body.add(...headwear(hood, cowl), cape, gem);
  } else if (heroClass === 'huntress') {
    // Armor changes the torso material; the cloth hood keeps the huntress's recognizable green.
    const hoodMat = applyRimLight(new THREE.MeshStandardMaterial({ color: pal.primary, roughness: 0.85 }), 0xbad6f2, 0.30);
    const hood = new THREE.Mesh(new SmoothSphere(0.182, 20, 14, Math.PI / 2 + 0.7, Math.PI * 2 - 1.4, 0, Math.PI * 0.74), hoodMat);
    hood.position.set(0, 0.77, -0.02);
    const hoodTip = new THREE.Mesh(new SmoothCone(0.072, 0.17, 12), hoodMat);
    // Lift the pointed hood above the round silhouette so the archer reads at camera distance.
    hoodTip.position.set(0, 0.91, -0.15);
    hoodTip.rotation.x = -0.65;
    // Shoulder cloaklet & leather bracers
    const shoulderCloak = new THREE.Mesh(lathe([[0.21, 0.48], [0.18, 0.57], [0.12, 0.62]], 16), hoodMat.clone());
    shoulderCloak.name = 'heroCape';
    body.add(...headwear(hoodTip), shoulderCloak);
    // recurve bow: limbs bowed forward, leather grip, a string
    const bowWood = sharedPbrMat('hero_bow', 'wood', 0x6b4423, { roughness: 0.65 });
    // The grip belongs at the off-hand glove, including when armor changes the arm's offset.
    const bowGroup = new THREE.Group();
    bowGroup.name = 'huntressBow';
    bowGroup.position.copy(gloveL.position);
    armL.add(bowGroup);
    const bowPts: V3[] = [[0, 0.224, -0.12], [0, 0.14, -0.03], [0, 0, 0], [0, -0.14, -0.03], [0, -0.224, -0.12]];
    for (let i = 0; i < 4; i++) bowGroup.add(limb(bowWood, bowPts[i], bowPts[i + 1], i === 0 || i === 3 ? 0.012 : 0.02, 0.02));
    for (const t of [bowPts[0], bowPts[4]]) bowGroup.add(part(new SmoothSphere(0.016, 8, 6), accentMat, t));
    const bow = new THREE.Mesh(new SmoothCylinder(0.026, 0.026, 0.09, 12), beltMat);
    bowGroup.add(bow);
    mergeStaticParts(bowGroup);
    bowGroup.add(createBowString(bowPts[0], bowPts[4]));
    const bowTip = new THREE.Object3D();
    bowTip.name = 'projectileTip';
    bowTip.position.set(0, 0, 0.08);
    bowGroup.add(bowTip);
    const quiver = new THREE.Mesh(new SmoothCylinder(0.058, 0.048, 0.36, 10), secMat);
    quiver.position.set(0.11, 0.48, -0.18);
    quiver.rotation.z = -0.35;
    const quiverRim = new THREE.Mesh(new SmoothTorus(0.056, 0.01, 6, 12), beltMat);
    quiverRim.position.set(0.17, 0.63, -0.18);
    quiverRim.rotation.set(Math.PI / 2, 0, -0.35);
    // Individual arrow fletchings protruding from the quiver
    for (const [fx, fz] of [[-0.018, -0.01], [0.018, 0.01], [0, -0.022]]) {
      const fletch = new THREE.Mesh(new SmoothCone(0.018, 0.08, 4), accentMat);
      fletch.position.set(0.18 + fx, 0.67, -0.18 + fz);
      fletch.rotation.z = -0.35;
      body.add(fletch);
    }
    body.add(...headwear(hood), quiver, quiverRim);
  } else if (heroClass === 'duelist') {
    // Wide-brimmed cavalier hat with sweeping plume, tailored capelet, and basket-hilt rapier
    const hatCrown = new THREE.Mesh(new SmoothCylinder(0.165, 0.19, 0.12, 14), clothMat);
    hatCrown.position.set(0, 0.87, 0);
    const hatBrim = new THREE.Mesh(new SmoothCylinder(0.29, 0.3, 0.024, 16), clothMat);
    hatBrim.position.set(0, 0.83, 0);
    hatBrim.rotation.z = -0.14;
    const hatBand = new THREE.Mesh(new SmoothTorus(0.185, 0.016, 6, 16), buckleMat);
    hatBand.rotation.x = Math.PI / 2;
    hatBand.position.set(0, 0.845, 0);
    const feather = new THREE.Mesh(new SmoothCone(0.04, 0.3, 8), accentMat);
    feather.scale.set(0.6, 1, 1.4);
    feather.position.set(-0.18, 0.99, -0.05);
    feather.rotation.set(-0.2, 0, 0.48);
    const cape = new THREE.Mesh(new SmoothCylinder(0.16, 0.25, 0.46, 12, 1, true, Math.PI * 0.65, Math.PI * 0.7), clothMat);
    cape.material = clothMat.clone();
    (cape.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    cape.name = 'heroCape';
    cape.position.set(0, 0.38, -0.04);
    const sash = new THREE.Mesh(new SmoothTorus(torsoRadius * 0.92, 0.022, 6, 16), secMat);
    sash.rotation.set(Math.PI / 2 + 0.18, 0, 0);
    sash.scale.set(1.06, 0.88, 1);
    sash.position.set(0, 0.30, 0);
    if (!wTpl) {
      const wp = buildWeaponMesh({ templateId: 'rapier', level: wLvl });
      wp.position.set(0, -0.03, 0.045);
      wp.rotation.x = 0.65;
      weaponPivot.add(wp);
    }
    body.add(...headwear(hatCrown, hatBrim, hatBand, feather), cape, sash);
  } else {
    // Tall sculpted mitre with gold trim, radiant halo, layered stole & chained tome, flanged mace
    const mitre = new THREE.Mesh(new SmoothCone(0.17, 0.34, 10), clothMat);
    mitre.scale.set(0.95, 1, 0.8);
    mitre.position.set(0, 1.0, 0);
    const mitreBand = new THREE.Mesh(new SmoothTorus(0.165, 0.018, 6, 16), buckleMat);
    mitreBand.rotation.x = Math.PI / 2;
    mitreBand.scale.set(0.95, 0.8, 1);
    mitreBand.position.set(0, 0.855, 0);
    const halo = new THREE.Mesh(new SmoothTorus(0.17, 0.016, 8, 18), accentMat);
    halo.position.set(0, 0.92, -0.11);
    const stole = new THREE.Mesh(new BevelBox(0.10, 0.40, 0.028), secMat);
    stole.position.set(0, 0.38, armorTier >= 2 ? tabardFront + 0.012 : torsoRadius * 0.86);
    const tome = new THREE.Mesh(new BevelBox(0.15, 0.21, 0.055), secMat);
    tome.position.set(-0.26, 0.44, 0.12);
    const tomeClasp = new THREE.Mesh(new BevelBox(0.03, 0.05, 0.065), buckleMat);
    tomeClasp.position.set(-0.26, 0.44, 0.12);
    if (!wTpl) {
      const wp = buildWeaponMesh({ templateId: 'mace', level: wLvl });
      wp.position.set(0, -0.03, 0.045);
      wp.rotation.x = 0.55;
      weaponPivot.add(wp);
    }
    body.add(...headwear(mitre, mitreBand, halo), stole, tome, tomeClasp);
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
          float fresnel = pow(max(0.0001, 1.0 - abs(dot(normalize(vNormal), normalize(vViewPos)))), 3.6);
          // a few thin runic threads drifting upward rather than a glassy bubble
          float az = (abs(vLocal.x) + abs(vLocal.z)) > 1e-4 ? atan(vLocal.x, vLocal.z) : 0.0;
          float bands = 0.35 + 0.65 * smoothstep(0.82, 1.0, sin(vLocal.y * 30.0 - uTime * 1.2 + az * 3.0));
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

  // #66: Visible equipped gear (shields, helms, cloaks, off-hand lanterns) for any hero class
  const resolvedGear: HeroGearFlags = {
    hasShield: gear?.hasShield ?? heroClass === 'warrior',
    hasHelm: gear?.hasHelm ?? (heroClass === 'warrior' || armorTier >= 3),
    hasCloak: gear?.hasCloak ?? (heroClass === 'warrior' || heroClass === 'rogue' || heroClass === 'huntress' || armorTier >= 2),
    hasLantern: gear?.hasLantern ?? (heroClass === 'cleric'),
    lanternLit: gear?.lanternLit ?? true,
    shieldTier: gear?.shieldTier ?? armorTier,
  };

  if (resolvedGear.hasShield && !shieldPivot) {
    shieldPivot = new THREE.Group();
    shieldPivot.name = 'equippedShield';
    shieldPivot.position.set(-0.30, 0.42, 0.19);
    shieldPivot.rotation.set(-0.28, -0.5, -0.12);
    const sRim = new THREE.Mesh(new SmoothCylinder(0.2, 0.2, 0.036, 12), steelMat);
    sRim.rotation.x = Math.PI / 2;
    const sFace = new THREE.Mesh(new SmoothCylinder(0.16, 0.16, 0.042, 12), secMat);
    sFace.rotation.x = Math.PI / 2;
    const sBoss = new THREE.Mesh(new SmoothSphere(0.055, 8, 6), buckleMat);
    sBoss.position.z = 0.025;
    shieldPivot.add(sRim, sFace, sBoss);
    body.add(shieldPivot);
  }
  if (resolvedGear.hasHelm && !ownHead && heroClass !== 'warrior' && heroClass !== 'mage' && heroClass !== 'rogue' && heroClass !== 'huntress') {
    const helm = new THREE.Mesh(new SmoothSphere(0.172, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), steelMat);
    helm.name = 'equippedHelm';
    helm.position.set(0, 0.78, 0);
    const brow = new THREE.Mesh(new SmoothTorus(0.165, 0.014, 6, 14), buckleMat);
    brow.rotation.x = Math.PI / 2;
    brow.position.set(0, 0.79, 0);
    body.add(helm, brow);
  }
  if (resolvedGear.hasCloak && heroClass !== 'warrior' && heroClass !== 'rogue' && heroClass !== 'huntress') {
    const cloak = new THREE.Mesh(new SmoothCylinder(0.17, 0.26, 0.42, 8, 1, true, Math.PI * 0.65, Math.PI * 0.7), secMat);
    cloak.name = 'equippedCloak';
    cloak.material = secMat.clone();
    (cloak.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    cloak.position.set(0, 0.38, -0.05);
    body.add(cloak);
  }
  if (resolvedGear.hasLantern) {
    const lanternGroup = new THREE.Group();
    lanternGroup.name = 'offhandLantern';
    lanternGroup.position.set(-0.02, -0.27, 0.12);
    const frameMat = sharedPbrMat('lantern_brass', 'metal', 0xb48a3e, { roughness: 0.38, metalness: 0.78 });
    const subVis = getSubclassVisual(resolvedGear.subclass);
    const lanternEmissive = subVis ? new THREE.Color(subVis.lanternHue).getHex() : 0xf59e0b;
    const coreMat = new THREE.MeshStandardMaterial({
      color: resolvedGear.lanternLit ? (subVis ? new THREE.Color(subVis.lanternHue).getHex() : 0xfef08a) : 0x475569,
      emissive: resolvedGear.lanternLit ? lanternEmissive : 0x000000,
      emissiveIntensity: resolvedGear.lanternLit ? 1.25 : 0,
      roughness: 0.3,
    });
    const cap = new THREE.Mesh(new SmoothCone(0.042, 0.036, 6), frameMat);
    cap.position.y = 0.055;
    const cage = new THREE.Mesh(new SmoothCylinder(0.032, 0.032, 0.075, 6), coreMat);
    const base = new THREE.Mesh(new SmoothCylinder(0.038, 0.04, 0.02, 6), frameMat);
    base.position.y = -0.045;
    lanternGroup.add(cap, cage, base);
    armL.add(lanternGroup);
  }

  // #45: Subclass visual aura & glowing shoulder mantle
  const subclassVisual = getSubclassVisual(resolvedGear.subclass);
  if (subclassVisual) {
    const auraHex = new THREE.Color(subclassVisual.auraColor).getHex();
    const mantleMat = new THREE.MeshStandardMaterial({
      color: auraHex,
      emissive: auraHex,
      emissiveIntensity: subclassVisual.emissiveIntensity,
      roughness: 0.35,
      metalness: 0.45,
    });
    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(new SmoothSphere(0.072, 10, 8), mantleMat);
      pauldron.scale.set(1.1, 0.65, 1.0);
      pauldron.position.set(side * 0.21, 0.86, 0);
      body.add(pauldron);
    }
    const auraRing = new THREE.Mesh(
      new SmoothTorus(0.32, 0.016, 8, 24),
      new THREE.MeshBasicMaterial({ color: auraHex, transparent: true, opacity: 0.55 })
    );
    auraRing.rotation.x = Math.PI / 2;
    auraRing.position.y = 0.04;
    root.add(auraRing);
  }

  mergeStaticParts(body, [legL, legR, weaponPivot, shieldPivot]);
  mergeParts(body, [legL, legR, weaponPivot, shieldPivot]);

  finishModel(root);
  paintParts(root);
  return {
    root,
    body,
    shadow,
    leftLeg: legL,
    rightLeg: legR,
    weaponPivot,
    shieldPivot,
    shieldBarrier,
    upgradeGlow,
    hitFlash: 0,
    lunge: { dx: 0, dz: 0, t: 0 },
    baseScale: 1,
    kind: heroClass,
  };
}

/**
 * Stylized low-poly 3D enemy models tailored to each Sewer species + Mire Sovereign Boss.
 */
const ENEMY_PALETTES = new Map<string, { main: THREE.MeshStandardMaterial; accent: THREE.MeshStandardMaterial }>();

/** One blue for a creature on your side: its ring, its health bar and its card. Foes keep red (#2790). */
export const ALLY_COLOR = 0x38bdf8;
const FOE_BAR = 0xef4444;
const BOSS_BAR = 0x39ff14;

/** An ally's bar is blue and always there; a foe's is red and shows once it is hurt. A creature can change sides mid-fight. */
export function enemyBarLook(e: { isAlly?: boolean; isBoss?: boolean; hp: number; maxHp: number }): { color: number; visible: boolean } {
  if (e.isAlly) return { color: ALLY_COLOR, visible: true };
  return { color: e.isBoss ? BOSS_BAR : FOE_BAR, visible: e.hp < e.maxHp || Boolean(e.isBoss) };
}

const foeKey = (enemy: Enemy): string => `${enemy.kind}|${enemy.color}|${enemy.accentColor}`;

/** One main and one accent material per monster kind and palette, shared by every monster of that kind (#2588 item 2) */
function foePalette(enemy: Enemy): { main: THREE.MeshStandardMaterial; accent: THREE.MeshStandardMaterial } {
  const palKey = foeKey(enemy);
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
  return pal;
}

/** A creature's sculpted body before it has a size, with its joints. */
interface FoeShape {
  body: THREE.Group;
  rig: FoeRig;
  /** The highest point, for what floats above its head. */
  top: number;
}

/**
 * Shapes by kind and colours. Sculpting one takes 10 to 25 ms, and a floor holds the same few kinds again and again, so
 * each is sculpted once and the others get a copy that shares its geometry and has joints of its own.
 */
const FOE_SHAPES = new Map<string, FoeShape>();
/** A mimic's body keeps track of its own lid, so a copy wouldn't open; each is sculpted as it wakes. */
const ONE_OF_A_KIND = new Set<string>(['mimic']);
/** Whether a creature like this one can be put on the floor without sculpting it first. */
export const foeShapeReady = (enemy: Enemy): boolean => FOE_SHAPES.has(foeKey(enemy)) || ONE_OF_A_KIND.has(enemy.kind);
/** Sculpt a creature's shape ahead of its first appearance. */
export const prepareFoeShape = (enemy: Enemy): void => void foeShape(enemy);
/** Enough for the kinds of two floors; the one unused for longest goes first. */
const MAX_FOE_SHAPES = 24;

function foeShape(enemy: Enemy): FoeShape {
  const key = foeKey(enemy);
  let shape = FOE_SHAPES.get(key);
  if (!shape) {
    const { main, accent } = foePalette(enemy);
    shape = sculptFoe(enemy, main, accent);
    if (Object.keys(shape.body.userData).length > 0) return shape;
    shape.body.traverse((o) => {
      const geometry = (o as THREE.Mesh).geometry;
      if (geometry) geometry.userData.shared = true;
    });
  }
  FOE_SHAPES.delete(key); // to the back of the queue
  FOE_SHAPES.set(key, shape);
  if (FOE_SHAPES.size > MAX_FOE_SHAPES) {
    const oldest = FOE_SHAPES.keys().next().value!;
    // whoever still wears it goes on wearing it, and frees it when they go
    FOE_SHAPES.get(oldest)!.body.traverse((o) => {
      const geometry = (o as THREE.Mesh).geometry;
      if (!geometry) return;
      geometry.userData.shared = false;
      geometry.dispose();
    });
    FOE_SHAPES.delete(oldest);
  }
  return copyShape(shape);
}

function copyShape({ body, rig, top }: FoeShape): FoeShape {
  const copy = new THREE.Group();
  copy.rotation.order = body.rotation.order;
  const joints = rig.copy();
  if (joints.used) copy.add(joints.bones[0]);
  for (const part of body.children) {
    if ((part as THREE.Bone).isBone) continue;
    const skinned = part as THREE.SkinnedMesh;
    if (!skinned.isSkinnedMesh) {
      copy.add(part.clone());
      continue;
    }
    const mesh = joints.wear(skinned.geometry, skinned.material as THREE.Material);
    mesh.castShadow = part.castShadow;
    mesh.receiveShadow = part.receiveShadow;
    mesh.userData.mergedParts = part.userData.mergedParts;
    copy.add(mesh);
  }
  return { body: copy, rig: joints, top };
}

function sculptFoe(enemy: Enemy, mainMat: THREE.MeshStandardMaterial, accentMat: THREE.MeshStandardMaterial): FoeShape {
  const body = new THREE.Group();
  body.rotation.order = 'YXZ';
  const rig = new FoeRig();
  if (buildMonster({ body, main: mainMat, accent: accentMat, enemy, rig })) {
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
      rig.attach(sx < 0 ? 'legFL' : 'legFR', [sx * 0.11, 0.135, 0.14], [fLeg, fPaw]);
      rig.attach(sx < 0 ? 'legBL' : 'legBR', [sx * 0.13, 0.145, -0.16], [bLeg, bPaw]);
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
    // Lower jaw, tucked under the snout until it bites
    const jaw = new THREE.Mesh(new SmoothCone(0.05, 0.15, 6), furDark);
    jaw.rotation.x = Math.PI / 2 + 0.04;
    jaw.scale.set(1, 1, 0.55);
    jaw.position.set(0, 0.135, 0.36);
    body.add(haunch, chest, spineRidge, head, snout, nose, fangL, fangR, earL, earR, eyeL, eyeR, jaw, tail1, tail2, tail3);
    rig.attach('head', [0, 0.19, 0.17], [head, snout, nose, fangL, fangR, earL, earR, eyeL, eyeR]);
    rig.attach('jaw', [0, 0.15, 0.28], [jaw], 'head');
    rig.attach('tail', [0, 0.16, -0.255], [tail1, tail2, tail3]);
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
    const headParts: THREE.Object3D[] = [neck, collar];
    const jawParts: THREE.Object3D[] = [];
    rig.attach('forelegs', [0, 0.38, 0.19], []); // both together in a pounce, one at a time in a trot
    for (let s = 0; s < 5; s++) {
      const ang = (s / 5) * Math.PI * 2;
      const stud = new THREE.Mesh(new SmoothCone(0.014, 0.032, 4), studMat);
      stud.position.set(Math.cos(ang) * 0.125, 0.47 + Math.sin(ang) * 0.06, 0.29 + Math.sin(ang) * 0.09);
      stud.rotation.z = -ang + Math.PI / 2;
      body.add(stud);
      headParts.push(stud);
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
      headParts.push(upperFang);
      jawParts.push(lowerFang);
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
      headParts.push(ear, earInner);
    }

    // Fierce predator eyes
    const eyeL = new THREE.Mesh(new SmoothSphere(0.024, 6, 6), eyeMat);
    eyeL.position.set(-0.062, 0.58, 0.47);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.062;

    // Four legs: rounded at every joint, so no cut cylinder ends show from above
    for (const sx of [-1, 1]) {
      const foreParts: THREE.Object3D[] = [];
      const from = body.children.length;
      foreParts.push(...capsuleLimb(mainMat, [sx * 0.1, 0.38, 0.19], [sx * 0.125, 0.21, 0.18], 0.062, 0.037));
      foreParts.push(limb(coatDark, [sx * 0.125, 0.21, 0.18], [sx * 0.125, 0.04, 0.235], 0.034, 0.025));
      body.add(...capsuleLimb(mainMat, [sx * 0.095, 0.38, -0.2], [sx * 0.135, 0.22, -0.16], 0.078, 0.042));
      body.add(...capsuleLimb(coatDark, [sx * 0.135, 0.22, -0.16], [sx * 0.135, 0.13, -0.28], 0.036, 0.027));
      body.add(limb(coatDark, [sx * 0.135, 0.13, -0.28], [sx * 0.135, 0.03, -0.23], 0.027, 0.025));
      for (const z of [0.255, -0.205]) {
        const paw = [part(new SmoothSphere(0.036, 10, 8), coatDark, [sx * 0.13, 0.024, z], undefined, [0.95, 0.65, 1.45])];
        for (let i = -1; i < 2; i++) paw.push(part(new SmoothCone(0.008, 0.028, 4), noseMat, [sx * 0.13 + i * 0.018, 0.016, z + 0.055], [Math.PI / 2, 0, 0]));
        if (z > 0) foreParts.push(...paw);
        else body.add(...paw);
      }
      rig.attach(sx < 0 ? 'legBL' : 'legBR', [sx * 0.095, 0.38, -0.2], body.children.slice(from));
      rig.attach(sx < 0 ? 'legFL' : 'legFR', [sx * 0.1, 0.38, 0.19], foreParts, 'forelegs');
      body.add(...foreParts);
    }

    // A tail that curves up from the haunches in one line
    const tail: V3[] = [[0, 0.41, -0.33], [0, 0.42, -0.45], [0, 0.49, -0.55], [0, 0.6, -0.59]];
    body.add(...capsuleLimb(mainMat, tail[0], tail[1], 0.036, 0.031), ...capsuleLimb(coatDark, tail[1], tail[2], 0.031, 0.026), limb(coatDark, tail[2], tail[3], 0.026, 0.004));

    body.add(ribcage, waist, haunches, neck, skull, upperMuzzle, lowerJaw, nose, eyeL, eyeR);
    headParts.push(skull, upperMuzzle, nose, eyeL, eyeR);
    rig.attach('head', [0, 0.42, 0.22], headParts);
    rig.attach('jaw', [0, 0.48, 0.44], [lowerJaw, ...jawParts], 'head');

  } else {
    // Any kind without its own builder yet (new content): a plain blob, so it still shows up
    const blob = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3, 1), mainMat);
    blob.scale.set(1.1, 0.85, 1.1);
    blob.position.set(0, 0.28, 0);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), accentMat);
    core.position.set(0, 0.32, 0.12);
    body.add(blob, core);
  }

  const top = new THREE.Box3().setFromObject(body).max.y;
  if (rig.used) body.add(rig.bones[0]);
  mergeStaticParts(body, [], rig);
  // a mimic opens its own lid and sorts its own parts
  if (Object.keys(body.userData).length === 0) paintParts(finishModel(body), rig.used ? (g, m) => rig.skin(g, m) : undefined);
  return { body, rig, top };
}

export function createEnemyModel(enemy: Enemy): ActorVisual {
  const root = new THREE.Group();
  const shadow = makeShadow(enemy.isBoss ? 1.55 : 0.85);
  root.add(shadow);
  const wardenAura = enemy.kind === 'brimstone_warden' ? createWardenAura() : undefined;
  if (wardenAura) root.add(wardenAura);

  const { body, rig, top } = foeShape(enemy);
  root.add(body);
  body.scale.setScalar(enemy.scale);
  // Overhead parts (HP bar, zZ, "!") sit just above the model, so a small vole's bar doesn't float a tile above it
  const bodyTop = top * enemy.scale;
  const barY = enemy.isBoss ? 1.45 : Math.min(1.05, Math.max(0.55, (Number.isFinite(bodyTop) ? bodyTop : 1) + 0.18));
  root.userData.overheadY = barY;
  // Gait for the walk animation in scene.ts: floating things bob, everything else waddles
  const HOVERING = new Set<string>(['spark_automaton', 'arcane_ward', 'burning_fist', 'evil_eye', 'vaelor', 'swarm', 'bat', 'shard_caller', 'hollow']);
  root.userData.gait = HOVERING.has(enemy.kind) ? 'hover' : 'waddle';

  // Overhead HP bar (shown when injured or boss)
  const hpBarBg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.08),
    new THREE.MeshBasicMaterial({ color: 0x111116, side: THREE.DoubleSide })
  );
  hpBarBg.position.set(0, barY, 0);
  const hpBarFill = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.055),
    new THREE.MeshBasicMaterial({ color: enemyBarLook(enemy).color, side: THREE.DoubleSide })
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
  let stageWard: THREE.Mesh | undefined;
  let stageShards: THREE.Group | undefined;
  let aspect: THREE.Group | undefined;
  if (enemy.isBoss) {
    // Multi-stage fights (core/bossStages.ts): each stage looks different at a glance, by shape and not only by colour
    const accent = new THREE.Color(enemy.accentColor || '#f59e0b');
    stageWard = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.62 * enemy.scale, 1),
      new THREE.MeshBasicMaterial({ color: accent.clone().lerp(new THREE.Color(0xffffff), 0.35), wireframe: true, transparent: true, opacity: 0.55, depthWrite: false })
    );
    stageWard.position.y = 0.55 * enemy.scale;
    stageWard.visible = false;
    root.add(stageWard);
    stageShards = new THREE.Group();
    const shardGeo = new THREE.OctahedronGeometry(0.085, 0);
    const shardMat = new THREE.MeshBasicMaterial({ color: accent });
    for (let i = 0; i < 4; i++) {
      const shard = new THREE.Mesh(shardGeo, shardMat);
      const a = (i % 2) * Math.PI + (i > 1 ? Math.PI / 2 : 0);
      shard.position.set(Math.cos(a) * 0.62 * enemy.scale, i > 1 ? 0.12 : 0, Math.sin(a) * 0.62 * enemy.scale);
      shard.scale.set(0.7, 1.7, 0.7);
      shard.visible = false;
      stageShards.add(shard);
    }
    stageShards.position.y = 0.72 * enemy.scale;
    root.add(stageShards);
    aspect = createBossAspect(enemy.kind, accent.getHex(), enemy.scale);
    root.add(aspect);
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
    new THREE.SpriteMaterial({ map: getSleepSpriteTexture(), transparent: true, opacity: 0.88, depthTest: false, toneMapped: false })
  );
  sleepSprite.position.set(0.22, enemy.isBoss ? 1.5 : barY, 0);
  sleepSprite.scale.set(0.38, 0.38, 1);
  sleepSprite.visible = enemy.aiState === 'sleeping';
  root.add(sleepSprite);

  const alertSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: getAlertSpriteTexture('alert'), transparent: true, opacity: 0.95, depthTest: false, toneMapped: false })
  );
  alertSprite.position.set(0, (enemy.isBoss ? 1.5 : barY) + 0.56, 0);
  alertSprite.scale.set(0.42, 0.42, 1);
  alertSprite.visible = false;
  root.add(alertSprite);

  const intentSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ transparent: true, opacity: 0.95, depthTest: false, toneMapped: false }) // map set on first show
  );
  // centred above the bar: at its left end it hid what was left of a nearly dead foe's health
  intentSprite.position.set(0, (enemy.isBoss ? 1.5 : barY) + 0.24, 0);
  intentSprite.scale.set(0.36, 0.36, 1);
  intentSprite.visible = false;
  intentSprite.renderOrder = 12;
  root.add(intentSprite);

  // Translucent pulsing crown halo elevated cleanly above the enemy's head so marked-blow wind-ups
  // read clearly without an opaque disc covering the creature's torso/shield silhouette.
  const windupCrownY = Math.max(Number.isFinite(bodyTop) ? bodyTop + 0.09 : barY - 0.04, barY - 0.06);
  const windupOrb = new THREE.Mesh(
    getWindupCrownGeo(),
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.56,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  windupOrb.rotation.x = -Math.PI / 2;
  windupOrb.position.set(0, windupCrownY, 0);
  windupOrb.renderOrder = 11;
  windupOrb.visible = false;
  root.add(windupOrb);

  const allyRing = sigilDecal('ally', ALLY_COLOR, 0.52, 0.95);
  allyRing.rotation.x = -Math.PI / 2;
  allyRing.position.y = 0.052;
  allyRing.visible = Boolean(enemy.isAlly);
  root.add(allyRing);

  finishModel(root);
  return {
    root,
    body,
    shadow,
    wardenAura,
    stageWard,
    stageShards,
    aspect,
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
    joints: rig.used ? rig.joints : undefined,
    hitFlash: 0,
    lunge: { dx: 0, dz: 0, t: 0 },
    baseScale: enemy.scale,
    kind: enemy.kind,
  };
}

const METAL_HEADS: ReadonlySet<string> = new Set(['helm_diver', 'hat_watchman', 'circlet_rodwright', 'artifact_plumb_bob', 'artifact_still_head', 'artifact_coilspring']);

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
    metalness: item.category === 'weapon' || item.category === 'gold' || item.category === 'key' || item.category === 'armor' || METAL_HEADS.has(item.templateId) ? 0.65 : 0.12,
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
  const legendaryModel = buildWornItemModel(item.templateId, item.category, mat) ?? buildExpansionItemModel(item.templateId, mat) ?? buildFoundItemModel(item.templateId, mat) ?? buildSpecialItemModel(item.templateId, mat) ?? (isArtifact ? buildLegendaryGroundModel(item.templateId, mat) : null);
  if (legendaryModel) {
    group.add(legendaryModel);
  } else if (item.category === 'potion') {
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
    const wp = buildWeaponMesh({
      templateId: item.templateId,
      level: item.level,
      isArtifact,
      tintHex: color.getHex(),
      scale: 0.72,
    });
    wp.rotation.z = 0.58;
    wp.position.y = 0.16;
    group.add(wp);
  } else if (item.category === 'armor') {
    group.add(buildGroundArmorMesh(item.tier ?? 1, mat));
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
        color: legendaryDef(item.templateId)?.color ?? 0xfef08a,
        transparent: true,
        opacity: legendaryDef(item.templateId) ? 0.14 : 0.22,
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


/**
 * Billowing white/pale-blue steam mist cloud when fire or lava meets water.
 */
export function createSteamCloudMesh(seed = 0, turns = 3): THREE.Group {
  const g = new THREE.Group();
  const tex = getPoisonMistTexture();
  for (let i = 0; i < 3; i++) {
    const a = seed * 1.61 + i * 2.1;
    const ox = Math.sin(a) * 0.32;
    const oz = Math.cos(a * 1.2) * 0.32;
    const oy = 0.42 + i * 0.18 + Math.sin(a * 0.8) * 0.06;
    const scale = 1.15 + (i % 2) * 0.25 + Math.abs(Math.cos(a)) * 0.15;
    const mat = new THREE.SpriteMaterial({
      map: tex,
      color: 0xe2e8f0,
      transparent: true,
      opacity: Math.min(0.58, 0.2 + turns * 0.12),
      depthWrite: false,
    });
    const sp = new THREE.Sprite(mat);
    sp.position.set(ox, oy, oz);
    sp.scale.set(scale, scale, 1);
    sp.userData.puffBaseY = oy;
    sp.userData.puffBaseScale = scale;
    sp.userData.puffPhase = seed + i * 1.7;
    g.add(sp);
  }
  g.userData.poisonSwirl = seed;
  return g;
}


const iceMats = new Map<string, THREE.Material>();
let iceGeo: { slab: THREE.BufferGeometry; cracks: THREE.BufferGeometry } | null = null;

/**
 * A sheet of ice over a pool tile, flush with the floor so whoever crosses it walks level. All tiles share one slab, one
 * crack pattern and a handful of materials (marked shared, so a rebuild never disposes of them): a frozen hall costs a
 * draw call or two a tile. The last turns show white cracks.
 */
export function createIceSheetMesh(seed = 0, cracked = false): THREE.Group {
  if (!iceGeo) {
    const slab = new THREE.BoxGeometry(1, 0.05, 1);
    const pts: number[] = [];
    // three jagged runs out of the middle; a thin ribbon each, so they read at phone size without line widths
    for (let k = 0; k < 4; k++) {
      let px = 0, pz = 0;
      const a = k * 1.57 + 0.4;
      for (let i = 1; i <= 3; i++) {
        const b = a + (i % 2 ? 0.35 : -0.35);
        const nx = px + Math.cos(b) * 0.16, nz = pz + Math.sin(b) * 0.16;
        const ox = -Math.sin(b) * 0.012, oz = Math.cos(b) * 0.012;
        pts.push(px - ox, 0, pz - oz, nx + ox, 0, nz + oz, px + ox, 0, pz + oz, px - ox, 0, pz - oz, nx - ox, 0, nz - oz, nx + ox, 0, nz + oz);
        px = nx; pz = nz;
      }
    }
    const cracks = new THREE.BufferGeometry();
    cracks.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    cracks.computeVertexNormals();
    slab.userData.shared = cracks.userData.shared = true;
    iceGeo = { slab, cracks };
  }
  const mat = (key: string, make: () => THREE.Material) => {
    let m = iceMats.get(key);
    if (!m) {
      m = make();
      m.userData.shared = true;
      iceMats.set(key, m);
    }
    return m;
  };
  const g = new THREE.Group();
  const slab = new THREE.Mesh(iceGeo.slab, mat('slab', () => new THREE.MeshStandardMaterial({
    color: 0x8fc3e8, emissive: 0x1b4560, emissiveIntensity: 0.4, roughness: 0.18, metalness: 0.05, transparent: true, opacity: 0.78,
  })));
  slab.position.y = -0.02;
  slab.receiveShadow = true;
  g.add(slab);
  if (cracked) {
    const c = new THREE.Mesh(iceGeo.cracks, mat('cracks', () => new THREE.MeshBasicMaterial({ color: 0xf8fdff, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })));
    c.position.y = 0.012;
    c.rotation.y = (seed % 7) * 0.9;
    g.add(c);
  }
  return g;
}

/** Dark glossy oil slick puddle for oiled floor tiles. */
export function createOilSlickMesh(seed = 0, turns = 10): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0x1c1917,
    emissive: 0x292524,
    emissiveIntensity: 0.22,
    roughness: 0.1,
    metalness: 0.45,
    transparent: true,
    opacity: Math.min(0.86, 0.42 + turns * 0.05),
    depthWrite: false,
  });
  const mainRadius = 0.36 + (Math.abs(Math.sin(seed * 1.37)) * 0.08);
  const mainGeo = new THREE.CircleGeometry(mainRadius, 12);
  mainGeo.rotateX(-Math.PI / 2);
  const main = new THREE.Mesh(mainGeo, mat);
  main.position.y = 0.024;
  g.add(main);
  for (let i = 0; i < 2; i++) {
    const a = seed * 2.3 + i * 2.5;
    const r = 0.14 + i * 0.04;
    const subGeo = new THREE.CircleGeometry(r, 9);
    subGeo.rotateX(-Math.PI / 2);
    const sub = new THREE.Mesh(subGeo, mat);
    sub.position.set(Math.cos(a) * 0.24, 0.025 + i * 0.001, Math.sin(a) * 0.24);
    g.add(sub);
  }
  return g;
}

/** Burning tossed flare / spare torch illuminating a dark choke point. */
export function createFlareMesh(seed = 0, turns = 8): THREE.Group {
  const g = new THREE.Group();
  const stick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.045, 0.34, 6),
    new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 })
  );
  stick.rotation.z = 0.65;
  stick.rotation.y = seed * 1.1;
  stick.position.y = 0.07;
  g.add(stick);

  const ember = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 8, 6),
    new THREE.MeshBasicMaterial({ color: turns <= 2 ? 0xf97316 : 0xfef08a })
  );
  ember.position.set(0.08, 0.14, 0);
  g.add(ember);

  return g;
}


/** A Vigil Candle set on the floor: a squat stub in a tin dish, one small flame, a close warm light. */
export function createVigilCandleMesh(low = false): THREE.Group {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, y: number) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.y = y;
    g.add(m);
    return m;
  };
  const h = low ? 0.1 : 0.22;
  add(new THREE.CylinderGeometry(0.13, 0.1, 0.03, 18), new THREE.MeshStandardMaterial({ color: 0x8a8f96, roughness: 0.45, metalness: 0.7 }), 0.02);
  add(new THREE.CylinderGeometry(0.055, 0.068, h, 14), new THREE.MeshStandardMaterial({ color: 0xf3e6c4, roughness: 0.6, emissive: 0x6b4a1c, emissiveIntensity: 0.35 }), 0.03 + h / 2);
  add(new THREE.ConeGeometry(0.026, 0.1, 10), new THREE.MeshBasicMaterial({ color: 0xffd98a }), h + 0.1);
  return g;
}

/** A mark only the dark shows: pale line-work lying on the floor. Each kind has its own shape, not only a colour. */
export function createSpectralMarkMesh(kind: 'way' | 'cache' | 'veil'): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0xb8b4ff, transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const flat = (geo: THREE.BufferGeometry, x = 0, z = 0, rot = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.rotation.set(-Math.PI / 2, 0, rot);
    m.position.set(x, 0, z);
    g.add(m);
  };
  flat(new THREE.RingGeometry(0.36, 0.385, 40));
  if (kind === 'way') for (let i = 0; i < 4; i++) flat(new THREE.CircleGeometry(0.1, 3), Math.cos((i * Math.PI) / 2) * 0.2, Math.sin((i * Math.PI) / 2) * 0.2, (-i * Math.PI) / 2);
  else if (kind === 'cache') flat(new THREE.RingGeometry(0.16, 0.2, 4), 0, 0, Math.PI / 4);
  else flat(new THREE.RingGeometry(0.17, 0.24, 24, 1, 0.5, Math.PI * 1.25));
  return g;
}

let figmentTex: THREE.Texture | null = null;
/** The soft standing shadow used for what a frayed mind sees. Drawn once and shared, so it is marked to be kept. */
export function figmentTexture(): THREE.Texture {
  if (figmentTex) return figmentTex;
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const u = (i / size - 0.5) * 2, v = j / size; // v 0 at the feet
    const head = Math.hypot(u / 0.2, (v - 0.83) / 0.1);
    const half = v < 0.72 ? 0.2 + 0.16 * Math.sin(Math.min(1, v / 0.72) * Math.PI * 0.85) : 0.1;
    const body = Math.max(Math.abs(u) / half, v > 0.72 ? 1 + (v - 0.72) * 14 : 0);
    const d = Math.min(head, body);
    const a = Math.max(0, Math.min(1, (1.35 - d) / 0.6)) * Math.min(1, v / 0.22);
    data.set([7, 6, 13, Math.round(255 * a)], (j * size + i) * 4);
  }
  figmentTex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  figmentTex.colorSpace = THREE.SRGBColorSpace;
  figmentTex.magFilter = figmentTex.minFilter = THREE.LinearFilter;
  figmentTex.userData.shared = true;
  figmentTex.needsUpdate = true;
  return figmentTex;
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

/** Down-stairs well (#2770): treads run from the front lip (+z) to the back wall, `drop` lower each. */
export const STAIRS_DOWN = { inner: 0.44, steps: 6, run: 0.88 / 6, drop: 0.075, pit: -0.72 } as const;

/** Tread height under a point on a down-stairs tile, `lz` measured from the tile centre (+z = front lip). */
export function stairsDownTreadY(lz: number): number {
  const { inner, run, drop, steps } = STAIRS_DOWN;
  if (lz >= inner) return 0;
  const s = Math.min(steps - 1, Math.max(0, Math.floor((inner - lz) / run)));
  return -(s + 1) * drop;
}

/**
 * Staircase prop (phase 7). A flight of five treads between two sloped stringers, with a landing at the top. Each tread
 * is a riser block plus a slab with a rounded nose; the middle of the slab is paler and a touch lower, worn by feet.
 * Stone and trim follow the region. Down stairs are cut into the floor and drop into a dark well (#2770); up stairs
 * climb to an archway.
 * Static parts are merged per material, so the whole flight is a handful of draw calls.
 */
export function createStairsMesh(isDown: boolean, region: RegionId = 'sewers'): THREE.Group {
  return cachedModel(`stairs:${region}:${isDown}`, () => buildStairs(isDown, region));
}

function buildStairs(isDown: boolean, region: RegionId): THREE.Group {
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
  // perilous stairs recolour a copy of it
  const accentGlow = sharedMat(`stairs:glow:${isDown}`, () => new THREE.MeshStandardMaterial({
    color: isDown ? 0x38bdf8 : 0xfbbf24,
    emissive: isDown ? 0x0284c7 : 0xb45309,
    emissiveIntensity: 0.65,
    roughness: 0.4,
  }));
  accentGlow.userData.unpainted = true;
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, cast = false) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };

  if (isDown) {
    // #2770: a down flight is cut INTO the floor (the floor slab is left out on this tile, see scene.ts). Six shallow
    // treads run from the front lip to the back wall, then a black shaft keeps going. The slope (~27°) is gentler than
    // the camera's, so every tread shows; nothing stands proud of the floor but a thin rim. Actors on the tile stand on
    // the tread under them (stairsDownTreadY).
    const { inner, run: runD, drop, steps: STEPS_D, pit: PIT } = STAIRS_DOWN;
    const half = 0.5;
    const wall = half - inner;
    const wellW = inner * 2;
    // pit lining on all four sides, floor top down to the well bottom
    for (const sx of [-1, 1]) add(new BevelBox(wall, -PIT, 1), frameMat, sx * (half - wall / 2), PIT / 2, 0);
    for (const sz of [-1, 1]) add(new BevelBox(wellW, -PIT, wall), frameMat, 0, PIT / 2, sz * (half - wall / 2));
    for (let s = 0; s < STEPS_D; s++) {
      const top = -(s + 1) * drop;
      const z = inner - runD * (s + 0.5);
      add(new BevelBox(wellW, top - PIT, runD), riserMat, 0, (top + PIT) / 2, z);
      add(new BevelBox(wellW * 0.56, 0.02, runD + 0.006), wornMat, 0, top - 0.008, z + 0.003);
      for (const sx of [-1, 1]) add(new BevelBox(wellW * 0.22, 0.024, runD + 0.006), treadMat, sx * wellW * 0.39, top - 0.01, z + 0.003);
      const nose = add(new SmoothCylinder(0.012, 0.012, wellW * 0.98, 8), treadMat, 0, top - 0.012, z + runD / 2);
      nose.rotation.z = Math.PI / 2;
    }
    // the way on: a black shaft face on the back wall below the last tread
    const lastTop = -STEPS_D * drop;
    const shaft = add(new BevelBox(wellW - 0.04, lastTop - PIT, 0.01), sharedMat('stairs:shaft', () => new THREE.MeshBasicMaterial({ color: 0x030406 })), 0, (lastTop + PIT) / 2, -inner + 0.006);
    shaft.receiveShadow = false;
    // trim rim around the opening, 1 cm proud, and a glowing rune band along the top of the back wall
    for (const sx of [-1, 1]) add(new BevelBox(wall + 0.01, 0.012, 1), trimMat, sx * (half - wall / 2), 0.006, 0);
    for (const sz of [-1, 1]) add(new BevelBox(wellW, 0.012, wall + 0.01), trimMat, 0, 0.006, sz * (half - wall / 2));
    add(new BevelBox(wellW - 0.06, 0.03, 0.012), accentGlow, 0, -0.05, -inner + 0.008);
    // region dressing, kept low
    if (region === 'sewers' || region === 'caves') {
      const mossMat = std('moss', region === 'sewers' ? 0x3f6b46 : 0x5b4a73, 0.95);
      for (const sx of [-1, 1]) {
        const lump = add(new SmoothSphere(0.05, 10, 6), mossMat, sx * (inner - 0.03), -2 * drop + 0.008, inner - runD * 1.5);
        lump.scale.set(1.2, 0.4, 1.4);
      }
    } else if (region === 'halls') {
      // a worn red runner piece on every tread
      const runnerMat = std('runner', 0x7f1d1d, 0.95);
      for (let s = 0; s < STEPS_D; s++) add(new BevelBox(wellW * 0.4, 0.006, runD - 0.012), runnerMat, 0, -(s + 1) * drop + 0.005, inner - runD * (s + 0.5));
    } else if (region === 'prison') {
      for (const sx of [-1, 1]) add(new SmoothCylinder(0.018, 0.022, 0.1, 6), trimMat, sx * (half - wall / 2), 0.05, -(half - wall / 2), true);
    }
    mergeStaticParts(g);
    return g;
  }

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

  // landing at the back, level with the top tread (up stairs; down stairs returned above)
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


/**
 * Treasure chest floor prop (chestModel.ts). A dormant mimic is the same chest exactly; an opened mimic shows the
 * wakened mouth (the gallery's 'mimic open'; in play the Mimic monster stands in its place). userData.chestLid is the
 * hinge group, so the scene can swing the lid open.
 */
export function createChestMesh(opened: boolean, isMimic = false): THREE.Group {
  const g = new THREE.Group();
  g.add(makeShadow(1.0));
  const awake = opened && isMimic;
  const { root, lid } = buildChest({ mouth: awake });
  lid.rotation.x = awake ? MIMIC_JAW_OPEN : opened ? CHEST_LID_OPEN : 0;
  g.add(root);
  g.userData.chestLid = lid;
  return finishModel(g);
}

/** The resting colour of what is in the pot. */
export const POT_BREW = { color: 0x22d3ee, emissive: 0x0891b2 };

export function createAlchemyPotMesh(): THREE.Group {
  const g = new THREE.Group();
  g.add(makeShadow(1.0));
  const iron = sharedPbrMat('prop_cast_iron', 'metal', 0x2a2f38, { metalness: 0.62, roughness: 0.56 });
  const rimIron = sharedPbrMat('prop_rim_iron', 'metal', 0x475569, { metalness: 0.72, roughness: 0.42 });
  const brew = new THREE.MeshStandardMaterial({
    ...POT_BREW,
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
  const surface = new THREE.Group();
  surface.name = 'potLiquid';
  surface.add(liquid, b1, b2);
  g.add(belly, collar, lip, surface);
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
  const wood = sharedPbrMat('prop_wood_oak', 'wood', 0x5c3a21, { roughness: 0.85 });
  const trimWood = sharedPbrMat('prop_wood_trim_dark', 'wood', 0x422614, { roughness: 0.9 });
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
  const iron = sharedPbrMat('prop_iron_bars', 'metal', 0x525d6e, { metalness: 0.8, roughness: 0.38 });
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

/** `awake`: it has taken someone's light and is giving it back (core/regionMechanics.ts). */
export function createCrystalMesh(awake = false): THREE.Group {
  const g = new THREE.Group();
  const rockMat = sharedMat('prop_stone_dark', () => new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88 }));
  const mat = new THREE.MeshStandardMaterial({
    color: awake ? 0xb8ecff : 0x38bdf8,
    emissive: awake ? 0x55c8ff : 0x0284c7,
    emissiveIntensity: awake ? 2.1 : 0.88,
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
  const stone = sharedPbrMat('prop_statue_stone', 'stone', 0x8a95a3, { roughness: 0.86 });
  const darkStone = sharedPbrMat('prop_stone_dark_warm', 'stone', 0x555f6d, { roughness: 0.92 });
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

export function createShrineMesh(kind: ShrineKind, used: boolean): THREE.Group {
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
  // #2777: the bowl's top cap is at 0.17 + 0.2 / 2 = 0.27; water at the same height z-fought and flickered.
  // 0.29 is clear of the cap and still inside the rim (torus 0.26 ± 0.07).
  water.position.y = 0.29;
  water.renderOrder = 1;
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

/** #33. A stone arch or a fractured bronze plate. Its raised mark matches the sigil in the journal. */
export function createInscriptionMesh(def: InscriptionDef, read: boolean, dx: number, dz: number): THREE.Group {
  const g = new THREE.Group();
  const relief = def.form === 'relief';
  const frame = relief
    ? sharedMat('relief_limestone', () => new THREE.MeshStandardMaterial({ color: 0xd0b88f, roughness: 0.9 }))
    : sharedMat('plaque_bronze', () => new THREE.MeshStandardMaterial({ color: 0xb8894c, roughness: 0.55, metalness: 0.35 }));
  const field = sharedMat('inscription_patina', () => new THREE.MeshStandardMaterial({ color: 0x274441, roughness: 0.85 }));
  const ink = read
    ? sharedMat('inscription_faded', () => new THREE.MeshStandardMaterial({ color: 0xd5a566, emissive: 0x4e351c }))
    : sharedMat('inscription_gold', () => new THREE.MeshBasicMaterial({ color: 0xffdf89 }));
  if (relief) {
    g.add(part(new BevelBox(0.76, 0.53, 0.08), frame, [0, 0.405, 0.04]));
    g.add(part(new SmoothCylinder(0.38, 0.38, 0.078, 24), frame, [0, 0.67, 0.04], [Math.PI / 2, 0, 0]));
    g.add(part(new SmoothCylinder(0.30, 0.30, 0.025, 24), field, [0, 0.66, 0.08], [Math.PI / 2, 0, 0]));
    g.add(part(new BevelBox(0.60, 0.42, 0.022), field, [0, 0.45, 0.08]));
    g.add(part(new BevelBox(0.86, 0.094, 0.16), frame, [0, 0.18, 0.064]));
    g.add(part(new BevelBox(0.13, 0.12, 0.08), frame, [0, 0.993, 0.071]));
    for (const x of [-0.35, 0.35]) g.add(part(new BevelBox(0.075, 0.48, 0.08), frame, [x, 0.45, 0.07]));
  } else {
    g.add(part(new BevelBox(0.87, 0.73, 0.09), frame, [0, 0.59, 0.035]));
    g.add(part(new BevelBox(0.79, 0.65, 0.029), field, [0, 0.59, 0.08]));
    for (const x of [-0.34, 0.34]) {
      for (const y of [0.32, 0.86]) g.add(part(new SmoothSphere(0.036, 8, 6), frame, [x, y, 0.094]));
    }
    // A jagged split running in from the top right, and a broken lower rim.
    for (const [x, y, tilt] of [[0.25, 0.90, -0.65], [0.24, 0.81, 0.4], [0.21, 0.72, -0.85], [-0.25, 0.28, -0.5]]) {
      g.add(part(new BevelBox(0.034, 0.15, 0.018), field, [x, y, 0.098], [0, 0, tilt]));
    }
  }
  // Broad strokes survive foreshortening on a phone. All the lettering merges into a single draw call.
  const stroke = (x: number, y: number, x2: number, y2: number, w = 0.043) => {
    g.add(part(new THREE.BoxGeometry(Math.hypot(x2 - x, y2 - y) + 0.016, w, 0.019), ink,
      [(x + x2) / 2, (y + y2) / 2, 0.109], [0, 0, Math.atan2(y2 - y, x2 - x)]));
  };
  switch (def.sigil) {
    case 'wick':
      g.add(part(new SmoothTorus(0.215, 0.023), ink, [0, 0.65, 0.11]));
      g.add(part(new SmoothSphere(0.082, 12, 8), ink, [0, 0.61, 0.11], undefined, [1, 1, 0.3]));
      g.add(part(new SmoothCone(0.081, 0.166, 10), ink, [0, 0.707, 0.11], undefined, [1, 1, 0.3]));
      break;
    case 'gaol':
      g.add(part(new SmoothTorus(0.098, 0.028), ink, [-0.113, 0.74, 0.11]));
      stroke(-0.055, 0.67, 0.18, 0.45, 0.056);
      for (const d of [0, 0.079]) stroke(0.17 - d, 0.46 + d, 0.24 - d, 0.53 + d);
      g.add(part(new SmoothTorus(0.063, 0.017, 6, 12, Math.PI), ink, [-0.155, 0.49, 0.11]));
      g.add(part(new SmoothTorus(0.063, 0.017, 6, 12, Math.PI), ink, [-0.029, 0.49, 0.11], [0, 0, Math.PI]));
      break;
    case 'court':
      for (const s of [-1, 1]) {
        stroke(0, 0.748, 0.12 * s, 0.84);
        stroke(0.12 * s, 0.84, 0.18 * s, 0.716);
      }
      stroke(-0.187, 0.716, 0.187, 0.716);
      g.add(part(new BevelBox(0.225, 0.11, 0.026), ink, [-0.036, 0.49, 0.11]));
      for (let i = 0; i < 4; i++) stroke(-0.13 + i * 0.063, 0.50, -0.13 + i * 0.063, i === 1 || i === 2 ? 0.64 : 0.60);
      stroke(0.06, 0.46, 0.15, 0.56);
      break;
    case 'nine':
      for (let i = -3; i <= 3; i++) stroke(i * 0.065, 0.49, i * 0.065, 0.78, 0.03);
      stroke(-0.21, 0.45, 0.21, 0.83);
      break;
    case 'choir':
      g.add(part(new SmoothTorus(0.207, 0.027, 8, 28, 5.15), ink, [0, 0.635, 0.11], [0, 0, 2.14]));
      g.add(part(new SmoothSphere(0.047, 8, 6), ink, [0, 0.635, 0.11]));
      break;
    case 'deep': {
      const spiral = Array.from({ length: 32 }, (_, i) => {
        const r = 0.218 - i * 0.006;
        return new THREE.Vector3(r * Math.sin(i * 0.32), 0.635 + r * Math.cos(i * 0.32), 0.11);
      });
      g.add(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiral), 40, 0.023, 6), ink));
      break;
    }
  }
  stroke(-0.21, 0.36, 0.21, 0.36, 0.023);
  stroke(-0.13, 0.31, 0.13, 0.31, 0.018);
  mergeStaticParts(g);
  g.rotation.y = Math.atan2(dx, dz);
  g.position.set(dx * 0.5, 0, dz * 0.5);
  return finishModel(new THREE.Group().add(g));
}

/**
 * Content expansion §6: a wayside event carved into a wall: a stone surround with the event's feature (an oil seep,
 * a whispering crack, a blood niche, a hungry stone mouth, a flooded coin niche). Spent ones go dark.
 */
export function createWaysideMesh(kind: string, used: boolean, dx: number, dz: number): THREE.Group {
  const g = new THREE.Group();
  const stone = sharedMat('way_stone', () => new THREE.MeshStandardMaterial({ color: 0x6b6259, roughness: 0.92 }));
  const dark = sharedMat('way_dark', () => new THREE.MeshStandardMaterial({ color: 0x0d0b0a, roughness: 1 }));
  // the carved surround: a shallow arch set into the wall face
  g.add(part(new BevelBox(0.62, 0.9, 0.06), stone, [0, 0.62, 0.02]));
  g.add(part(new BevelBox(0.44, 0.62, 0.02), dark, [0, 0.6, 0.055]));
  g.add(part(new SmoothCylinder(0.22, 0.22, 0.06, 18, 1, false, 0, Math.PI), stone, [0, 0.92, 0.02], [Math.PI / 2, 0, Math.PI / 2]));
  const glow = (color: number, opacity = 0.85) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: used ? opacity * 0.2 : opacity, depthWrite: false });
  switch (kind) {
    case 'oil_seep': {
      const oil = sharedMat('way_oil', () => new THREE.MeshStandardMaterial({ color: 0x120c05, roughness: 0.08, metalness: 0.3 }));
      g.add(part(new BevelBox(0.05, 0.5, 0.02), oil, [0.04, 0.55, 0.07]));
      g.add(part(new SmoothCylinder(0.22, 0.24, 0.015, 18), oil, [0.04, 0.012, 0.22], undefined, [1, 1, used ? 0.4 : 1]));
      break;
    }
    case 'whisper_crack': {
      g.add(part(new BevelBox(0.025, 0.56, 0.02), glow(0x93c5fd), [0, 0.62, 0.07], [0, 0, 0.18]));
      g.add(part(new BevelBox(0.02, 0.22, 0.02), glow(0x93c5fd, 0.6), [0.07, 0.42, 0.07], [0, 0, -0.5]));
      break;
    }
    case 'blood_niche': {
      const iron = sharedMat('way_iron', () => new THREE.MeshStandardMaterial({ color: 0x3b2a26, metalness: 0.6, roughness: 0.5 }));
      g.add(part(new SmoothCylinder(0.13, 0.08, 0.07, 14), stone, [0, 0.42, 0.14]));
      g.add(part(new SmoothCylinder(0.11, 0.11, 0.01, 14), glow(0x7f1d1d, 0.95), [0, 0.455, 0.14]));
      g.add(part(new BevelBox(0.04, 0.34, 0.012), iron, [0, 0.74, 0.08], [0, 0, 0.12]));
      break;
    }
    case 'hungry_mouth': {
      // a stone face: brow, two hollow eyes, and a wide open mouth
      g.add(part(new SmoothSphere(0.2, 14, 10), stone, [0, 0.66, 0.06], undefined, [1, 1.15, 0.45]));
      g.add(part(new SmoothSphere(0.035, 8, 6), dark, [-0.07, 0.74, 0.14]), part(new SmoothSphere(0.035, 8, 6), dark, [0.07, 0.74, 0.14]));
      g.add(part(new SmoothSphere(0.09, 12, 8), dark, [0, 0.56, 0.12], undefined, [1.1, 0.75, 0.5]));
      if (!used) g.add(part(new SmoothSphere(0.03, 8, 6), glow(0xfbbf24, 0.7), [0, 0.56, 0.15]));
      break;
    }
    case 'drowned_offering': {
      g.add(part(new BevelBox(0.4, 0.2, 0.12), stone, [0, 0.26, 0.11]));
      g.add(part(new BevelBox(0.34, 0.02, 0.1), glow(0x0e7490, 0.7), [0, 0.365, 0.11]));
      if (!used) {
        const gold = sharedMat('way_gold', () => new THREE.MeshStandardMaterial({ color: 0xd4a72c, metalness: 0.9, roughness: 0.3 }));
        for (let i = 0; i < 4; i++) g.add(part(new SmoothCylinder(0.03, 0.03, 0.008, 10), gold, [-0.1 + i * 0.065, 0.352, 0.1 + (i % 2) * 0.02], [0.3 * i, 0, 0.2]));
      }
      break;
    }
  }
  g.rotation.y = Math.atan2(dx, dz);
  g.position.set(dx * 0.5, 0, dz * 0.5);
  const root = new THREE.Group();
  root.add(g);
  return finishModel(root);
}

export function createBarrelMesh(kind: 'explosive' | 'oil'): THREE.Group {
  return cachedModel(`barrel:${kind}`, () => buildBarrel(kind));
}

function buildBarrel(kind: 'explosive' | 'oil'): THREE.Group {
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
  const accentMat = sharedMat(`barrel_band_${kind}`, () => new THREE.MeshStandardMaterial({
    color: kind === 'explosive' ? 0xdc2626 : 0xd97706,
    emissive: kind === 'explosive' ? 0x7f1d1d : 0x78350f,
    emissiveIntensity: 0.28,
    roughness: 0.55,
  }));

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

/** The valve and its gate carry the same six-spoked brass wheel and turquoise hub. */
function sluiceWheel(on: boolean): THREE.Group {
  const wheel = new THREE.Group();
  const brass = sharedMat('sluice_brass', () =>
    new THREE.MeshStandardMaterial({ color: 0xffbf5e, metalness: 0.48, roughness: 0.38, emissive: 0x6b320a, emissiveIntensity: 0.45 }));
  const enamel = sharedMat(on ? 'sluice_spent' : 'sluice_lit', () =>
    new THREE.MeshStandardMaterial({ color: on ? 0x416662 : 0x7ffff3, emissive: on ? 0x102a27 : 0x12c8d0, emissiveIntensity: 0.95 }));
  wheel.add(part(new SmoothTorus(0.28, 0.042, 8, 24), brass));
  for (let i = 0; i < 3; i++) wheel.add(part(new BevelBox(0.55, 0.046, 0.045), brass, [0, 0, 0], [0, 0, i * Math.PI / 3]));
  wheel.add(part(new SmoothCylinder(0.095, 0.095, 0.12, 6), enamel, [0, 0, 0], [Math.PI / 2, 0, 0]));
  wheel.add(part(new SmoothTorus(0.28, 0.016, 6, 24), enamel, [0, 0, 0.04]));
  mergeStaticParts(wheel);
  return wheel;
}

export function createSluiceValveMesh(on: boolean): THREE.Group {
  const g = new THREE.Group();
  const iron = sharedMat('sluice_iron', () => new THREE.MeshStandardMaterial({ color: 0x45616a, metalness: 0.6, roughness: 0.48 }));
  g.add(part(new SmoothCylinder(0.24, 0.31, 0.12, 8), iron, [0, 0.06, 0]));
  g.add(part(new SmoothCylinder(0.1, 0.14, 0.22, 10), iron, [0, 0.2, 0]));
  const wheel = sluiceWheel(on);
  wheel.position.y = on ? 0.32 : 0.46;
  wheel.rotation.set(-Math.PI / 2, 0, on ? Math.PI / 6 : 0);
  g.add(part(new SmoothCylinder(0.05, 0.05, wheel.position.y - 0.26, 8), iron, [0, (wheel.position.y + 0.26) / 2, 0]));
  g.add(wheel);
  mergeStaticParts(g);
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


/** Is this doorway a vault's gate? Once open, its tile is an ordinary door to the rules, but it is still made of iron (#2804). */
export function isVaultGateway(floor: Pick<DungeonFloor, 'puzzles' | 'treasuries'>, x: number, y: number): boolean {
  return Boolean(floor.puzzles?.some((p) => p.gateX === x && p.gateY === y) || floor.treasuries?.some((t) => t.gateX === x && t.gateY === y));
}

const GATE_TOP = 1.155;
/** Draw a vault gate up into its arch: 0 is down, 1 leaves only the ends of the bars showing under the lintel. */
export function liftVaultGate(gate: THREE.Object3D, open: number): void {
  gate.scale.y = 1 - 0.82 * open;
  gate.position.y = GATE_TOP * (1 - gate.scale.y);
}

export function createVaultGateMesh(sluice = false): THREE.Group {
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
  if (sluice) {
    const wheel = sluiceWheel(false);
    wheel.position.y = 0.64;
    g.add(wheel);
  }
  mergeStaticParts(g);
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

