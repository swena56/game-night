import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { METAL_THRESHOLD } from './environmentReflections';
import { indexedCopy } from './mergeParts';
import { tagBone } from './foeJoints';

/**
 * One draw for the plain parts of a figure. mergeParts bakes parts that share a material; a figure still had 7 to 25
 * materials that differ only in their numbers (steel, cloth, skin, an eye that glows), and each cost a draw and a change
 * of material. Here those numbers move into the corners of the triangles, and every figure wears the same few materials.
 *
 * The picture stays the same: colour, roughness, metal, glow, rim light and contact shade come out as they were. Parts
 * with a picture on them (leather, cloth), a name, data, children or something to see through keep their own mesh, and
 * so does one whose material has `userData.unpainted`, because something recolours it later.
 */
const PAINT_KEY = 'torchworn_paint_v1';
/** The shader patch of models.ts, whose numbers are kept in `userData.shade`. */
const SHADE_KEY = 'torchworn_shade_v3';
const SCENE_KEY = '|point-mask-v2';
const UNPATCHED = new THREE.Material().customProgramCacheKey();

interface Shade { rim?: { color: number; strength: number }; ao?: boolean }

const PAINTS = new Map<string, THREE.MeshStandardMaterial>();

function paint(side: THREE.Side, flat: boolean): THREE.MeshStandardMaterial {
  const key = `${side}|${flat}`;
  let mat = PAINTS.get(key);
  if (!mat) {
    PAINTS.set(key, (mat = newPaint(side, flat)));
    mat.userData.shared = true;
  }
  return mat;
}

/** It says it is metal so that it is given the room that metal mirrors; the shader keeps that from everything else. */
export function newPaint(side: THREE.Side = THREE.FrontSide, flat = false): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side, flatShading: flat, roughness: 1, metalness: 1 });
  mat.userData.shade = { ao: true } satisfies Shade; // finishModel has nothing to add
  mat.userData.noAo = true;
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'attribute vec3 twSurface;\nattribute vec3 twRim;\nattribute vec3 twGlow;\nvarying vec3 vTwSurface;\nvarying vec3 vTwRim;\nvarying vec3 vTwGlow;\nvarying float vTwWorldY;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n  vTwWorldY = (modelMatrix * vec4(transformed, 1.0)).y;\n  vTwSurface = twSurface; vTwRim = twRim; vTwGlow = twGlow;'
      );
    shader.fragmentShader =
      'varying vec3 vTwSurface;\nvarying vec3 vTwRim;\nvarying vec3 vTwGlow;\nvarying float vTwWorldY;\n' +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
        float twAo = smoothstep(-0.02, 0.34, vTwWorldY);
        diffuseColor.rgb *= mix(1.0, mix(0.52, 1.0, twAo * twAo * (3.0 - 2.0 * twAo)), vTwSurface.z);`
        )
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vTwSurface.x;')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vTwSurface.y;')
        .replace(
          '#include <lights_fragment_maps>',
          `#include <lights_fragment_maps>
        #ifdef USE_ENVMAP
        float twMirrors = step(${METAL_THRESHOLD.toFixed(2)} - 0.001, vTwSurface.y);
        #if defined( RE_IndirectDiffuse )
          iblIrradiance *= twMirrors;
        #endif
        #if defined( RE_IndirectSpecular )
          radiance *= twMirrors;
        #endif
        #endif`
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
        float rimNdotV = clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0);
        float rimUp = smoothstep(-0.35, 0.72, normal.y);
        totalEmissiveRadiance += vTwGlow + vTwRim * pow(max(0.0001, 1.0 - rimNdotV), 2.5) * (0.35 + 0.65 * rimUp);`
        );
  };
  mat.customProgramCacheKey = () => PAINT_KEY;
  return mat;
}

const PICTURES = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap', 'aoMap', 'bumpMap', 'displacementMap', 'lightMap'] as const;

function plain(material: THREE.Material | THREE.Material[]): THREE.MeshStandardMaterial | null {
  if (Array.isArray(material) || material.type !== 'MeshStandardMaterial') return null;
  const m = material as THREE.MeshStandardMaterial;
  if (m.transparent || m.opacity !== 1 || m.alphaTest > 0 || m.wireframe || m.vertexColors || m.polygonOffset) return null;
  if (!m.depthWrite || !m.depthTest || !m.colorWrite || m.blending !== THREE.NormalBlending || !m.fog || !m.toneMapped) return null;
  if (m.customProgramCacheKey().startsWith(PAINT_KEY) || PICTURES.some((p) => m[p])) return null;
  if (m.userData.unpainted) return null;
  // somebody else's shader patch is not ours to drop; the scene's own (light and sight) goes on every material it draws
  const key = m.customProgramCacheKey();
  if (Object.hasOwn(m, 'onBeforeCompile') && !key.startsWith(SHADE_KEY) && key !== UNPATCHED + SCENE_KEY) return null;
  return m;
}

const carriesData = (o: THREE.Object3D): boolean => Object.keys(o.userData).some((k) => k !== 'mergedParts');

function paintable(o: THREE.Object3D): o is THREE.Mesh {
  const mesh = o as THREE.Mesh;
  if ((o.type !== 'Mesh' && o.type !== 'SkinnedMesh') || o.name || !o.visible || o.children.length > 0 || carriesData(o)) return false;
  if (o.renderOrder !== 0 || o.layers.mask !== 1 || mesh.geometry.drawRange.count !== Infinity) return false;
  if (Object.keys(mesh.geometry.morphAttributes).length > 0 || !mesh.geometry.attributes.normal || !plain(mesh.material)) return false;
  o.updateMatrix();
  return o.matrix.determinant() > 0; // a mirrored part would show its inside
}

const fill = (count: number, x: number, y: number, z: number): THREE.BufferAttribute => {
  const a = new Float32Array(count * 3);
  for (let i = 0; i < a.length; i += 3) { a[i] = x; a[i + 1] = y; a[i + 2] = z; }
  return new THREE.BufferAttribute(a, 3);
};

const rim = new THREE.Color();

/** One part by itself, painted, standing where its own matrix puts it. */
export const paintedGeometry = (mesh: THREE.Mesh): THREE.BufferGeometry => painted(mesh, false);

/** The part's shape with the numbers of its material in every corner, where its parent stands. */
function painted(mesh: THREE.Mesh, jointed: boolean): THREE.BufferGeometry {
  const m = mesh.material as THREE.MeshStandardMaterial;
  const skinned = (mesh as THREE.SkinnedMesh).isSkinnedMesh;
  const g = indexedCopy(mesh.geometry);
  g.clearGroups();
  g.userData = {};
  for (const name of Object.keys(g.attributes)) {
    if (name !== 'position' && name !== 'normal' && !(skinned && (name === 'skinIndex' || name === 'skinWeight'))) g.deleteAttribute(name);
  }
  if (!skinned) g.applyMatrix4(mesh.matrix);
  if (jointed && !skinned) tagBone(g, 0);
  const n = g.attributes.position.count;
  const shade = (m.userData.shade ?? {}) as Shade;
  const strength = shade.rim?.strength ?? 0;
  rim.setHex(shade.rim?.color ?? 0);
  g.setAttribute('color', fill(n, m.color.r, m.color.g, m.color.b));
  g.setAttribute('twSurface', fill(n, m.roughness, m.metalness, shade.ao ? 1 : 0));
  g.setAttribute('twRim', fill(n, rim.r * strength, rim.g * strength, rim.b * strength));
  const e = m.emissiveIntensity;
  g.setAttribute('twGlow', fill(n, m.emissive.r * e, m.emissive.g * e, m.emissive.b * e));
  return g;
}

/**
 * Paint a finished figure: after its parts are merged and finishModel has given them their contact shade. Only parts with
 * the same parent are joined, so whatever moves on its own still does. `wear` makes the mesh for a body with joints.
 */
export function paintParts<T extends THREE.Object3D>(root: T, wear?: (g: THREE.BufferGeometry, m: THREE.Material) => THREE.SkinnedMesh): T {
  const parents: THREE.Object3D[] = [];
  root.traverse((o) => { if (o.children.length > 0) parents.push(o); });
  for (const parent of parents) {
    const jointed = wear !== undefined && parent === root;
    const lots = new Map<string, THREE.Mesh[]>();
    for (const child of parent.children) {
      if (!paintable(child) || ((child as THREE.Mesh as THREE.SkinnedMesh).isSkinnedMesh && !jointed)) continue;
      const m = child.material as THREE.MeshStandardMaterial;
      const key = [m.side, m.flatShading, child.castShadow, child.receiveShadow].join('|');
      lots.set(key, [...(lots.get(key) ?? []), child]);
    }
    for (const lot of lots.values()) {
      const m = lot[0].material as THREE.MeshStandardMaterial;
      const moving = jointed && lot.some((x) => (x as THREE.SkinnedMesh).isSkinnedMesh);
      const geometry = mergeGeometries(lot.map((x) => painted(x, moving)), false);
      if (!geometry) continue;
      const material = paint(m.side, m.flatShading);
      const out = moving ? wear!(geometry, material) : new THREE.Mesh(geometry, material);
      out.castShadow = lot[0].castShadow;
      out.receiveShadow = lot[0].receiveShadow;
      out.userData.mergedParts = lot.reduce((n, x) => n + ((x.userData.mergedParts as number | undefined) ?? 1), 0);
      // what glows is never too small to draw (modelLod.ts), and the material no longer says that it does
      if (lot.some((x) => { const e = (x.material as THREE.MeshStandardMaterial); return (e.emissive.r + e.emissive.g + e.emissive.b) * e.emissiveIntensity > 0.02; })) out.userData.lodKeep = true;
      for (const x of lot) x.removeFromParent();
      parent.add(out);
    }
  }
  return root;
}
