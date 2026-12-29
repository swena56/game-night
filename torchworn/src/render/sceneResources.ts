import * as THREE from 'three';
import { createNicheGeometry } from './doorModel';
import { BevelBox } from './modelKit';
import { retireMaterial } from './programKeeper';

/**
 * Scene resource disposal, shared wall-block geometry, and Crystal Warren seam shader helpers
 * extracted from scene.ts.
 */

const MATERIAL_TEXTURE_SLOTS = [
  'map',
  'alphaMap',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'emissiveMap',
  'aoMap',
  'bumpMap',
] as const;

/**
 * Material.dispose() never frees its textures. Textures made for one object (name tags, per-floor alpha maps) are
 * tagged `userData.ownedByMaterial` and freed here with the material; shared and region textures are left alone.
 */
export function disposeMaterial(material: THREE.Material): void {
  const record = material as unknown as Record<string, THREE.Texture | null | undefined>;
  for (const slot of MATERIAL_TEXTURE_SLOTS) {
    const t = record[slot];
    if (t?.isTexture && t.userData?.ownedByMaterial) t.dispose();
  }
  // the last user of a compiled shader is kept (undisposed) so the next floor reuses the program (programKeeper.ts)
  if (retireMaterial(material)) return;
  material.dispose();
}

/** Mark a texture to be freed together with the material that uses it. */
export function ownedTexture<T extends THREE.Texture | null>(texture: T): T {
  if (texture) texture.userData.ownedByMaterial = true;
  return texture;
}

/**
 * Frees the GPU buffers of a removed object tree (#2582): props, world tiles and co-op markers are rebuilt
 * from fresh geometry/materials on every update, so dropping them without dispose() leaked memory each turn.
 * Textures are left alone: they are shared region/sprite textures owned elsewhere.
 */
export function disposeObject(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if ((obj as THREE.InstancedMesh).isInstancedMesh) (obj as THREE.InstancedMesh).dispose();
    if ((obj as THREE.SkinnedMesh).isSkinnedMesh) (obj as THREE.SkinnedMesh).skeleton.dispose(); // its bone texture
    // sprites share one built-in quad; props share geometry/materials marked userData.shared (#2588 item 1)
    if (mesh.geometry && !(obj as THREE.Sprite).isSprite && !mesh.geometry.userData?.shared) mesh.geometry.dispose();
    const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
    // a fire tile's own copies of the shared fire materials (fireLifecycle): freed, but not the shared glow texture
    if (mat && !Array.isArray(mat) && mat.userData?.fireClone) mat.dispose();
    else if (Array.isArray(mat)) mat.forEach((m) => !m.userData?.shared && disposeMaterial(m));
    else if (mat && !mat.userData?.shared) disposeMaterial(mat);
    const light = obj as THREE.Light;
    if (light.isLight) light.dispose();
  });
}

/**
 * A wall block as two draw groups instead of a box's six: the four sides (material 0) and the top (material 1). The
 * bottom face sits on the floor and is never seen, so it is left out. Same vertices, UVs and normals as BoxGeometry.
 */
export function wallBlockGeometry(w: number, h: number, d: number): THREE.BufferGeometry {
  const box = new THREE.BoxGeometry(w, h, d);
  const index = box.getIndex()!;
  const faces = box.groups; // +x, -x, +y, -y, +z, -z
  const sides: number[] = [], top: number[] = [];
  for (const g of faces) {
    const into = g.materialIndex === 2 ? top : g.materialIndex === 3 ? null : sides;
    if (!into) continue;
    for (let i = g.start; i < g.start + g.count; i++) into.push(index.getX(i));
  }
  box.setIndex([...sides, ...top]);
  box.clearGroups();
  box.addGroup(0, sides.length, 0);
  box.addGroup(sides.length, top.length, 1);
  return box;
}

export interface FloorStaticGeos {
  wall: THREE.BufferGeometry;
  wallCap: THREE.BufferGeometry;
  pillar: THREE.BufferGeometry;
  pillarCap: THREE.BufferGeometry;
  niche: THREE.BufferGeometry;
  beveledFloor: THREE.BufferGeometry;
  water: THREE.BufferGeometry;
  dispose: () => void;
}

/**
 * Shared unit-tile geometries reused across every floor rebuild (`performance-plan.md §2`).
 * Marked `userData.shared = true` so `disposeObject` skips them between floors, and disposed when the renderer shuts down.
 */
export function createFloorStaticGeos(): FloorStaticGeos {
  const s = new THREE.Shape();
  const h = 0.485;
  s.moveTo(-h, -h);
  s.lineTo(h, -h);
  s.lineTo(h, h);
  s.lineTo(-h, h);
  s.closePath();
  const beveledFloor = new THREE.ExtrudeGeometry(s, {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 1,
  });
  beveledFloor.rotateX(Math.PI / 2);
  beveledFloor.translate(0, 0.055, 0);

  const water = new THREE.PlaneGeometry(1, 1, 3, 3);
  water.rotateX(-Math.PI / 2);

  const geos = {
    wall: wallBlockGeometry(1.005, 1.12, 1.005),
    wallCap: new BevelBox(1.05, 0.075, 1.05),
    pillar: new BevelBox(0.3, 1.3, 0.3),
    pillarCap: new BevelBox(0.38, 0.07, 0.38),
    niche: createNicheGeometry(),
    beveledFloor,
    water,
  };
  for (const geo of Object.values(geos)) geo.userData.shared = true;
  return {
    ...geos,
    dispose() {
      for (const geo of Object.values(geos)) geo.dispose();
    },
  };
}

/**
 * Crystal seams in the Crystal Warren walls. The seam mask shows on about a third of the wall
 * blocks (picked by a hash of the block's cell) and glows only by the direct light falling on that
 * wall (hero torch, wall torches), so walls out in the dark stay dark instead of floating streaks.
 */
export function addCrystalSeams(mat: THREE.MeshStandardMaterial, seams: THREE.Texture): { value: number } {
  const pulse = { value: 1 };
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSeamMap = { value: seams };
    shader.uniforms.uSeamPulse = pulse;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vSeamCell;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
#ifdef USE_INSTANCING
  vSeamCell = floor(instanceMatrix[3].xz + 0.5);
#else
  vSeamCell = vec2(0.0);
#endif`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec2 vSeamCell;\nuniform sampler2D uSeamMap;\nuniform float uSeamPulse;'
      )
      .replace(
        '#include <aomap_fragment>',
        `#include <aomap_fragment>
#ifdef USE_MAP
{
  float sh = fract(sin(dot(vSeamCell, vec2(12.9898, 78.233))) * 43758.5453);
  if (sh < 0.34) {
    vec2 suv = vMapUv;
    suv.x = (sh < 0.17 ? suv.x : 1.0 - suv.x) + floor(sh * 97.0) * 0.23;
    vec3 seam = texture2D(uSeamMap, suv).rgb;
    float lit = dot(reflectedLight.directDiffuse, vec3(0.299, 0.587, 0.114));
    // the seam is set into the stone: take the warm-lit stone out under it so the crystal keeps its colour
    float cut = clamp(seam.b * 1.8, 0.0, 0.9);
    reflectedLight.directDiffuse *= 1.0 - cut;
    reflectedLight.indirectDiffuse *= 1.0 - cut;
    reflectedLight.directSpecular *= 1.0 - cut * 0.6;
    totalEmissiveRadiance += seam * clamp(lit * 6.0, 0.0, 1.0) * uSeamPulse;
  }
}
#endif`
      );
  };
  mat.customProgramCacheKey = () => 'crystal-seams';
  mat.needsUpdate = true;
  return pulse;
}
