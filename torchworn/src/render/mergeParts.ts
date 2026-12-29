import { paintParts } from './paintParts';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Fewer draws for a finished model. The builders pose dozens of small parts in nested groups (a sleeve in an arm, a
 * stave in a keg), and every part is a draw call with its own matrix each frame. What never moves on its own is baked
 * into one mesh per material and joint, so the picture stays the same.
 *
 * mergeStaticParts (models.ts) does this for the meshes directly on a body; this also reaches into groups.
 *
 * A part keeps its own mesh when something may still want it by itself: it has a name, data, children, a see-through
 * material or a mirrored scale. A named group, one that carries data and every joint in `joints` stay where they are
 * and are baked on their own.
 */
export function mergeParts<T extends THREE.Object3D>(root: T, joints: (THREE.Object3D | undefined)[] = []): T {
  bakeJoint(root, new Set(joints.filter(Boolean) as THREE.Object3D[]));
  return root;
}

interface Bakeable {
  mesh: THREE.Mesh;
  matrix: THREE.Matrix4;
}

const carriesData = (o: THREE.Object3D): boolean => Object.keys(o.userData).some((k) => k !== 'mergedParts');

function bakeable(o: THREE.Object3D): o is THREE.Mesh {
  const m = o as THREE.Mesh;
  if (o.type !== 'Mesh' || o.name || o.children.length > 0 || carriesData(o)) return false;
  if (Array.isArray(m.material) || m.material.transparent) return false;
  if (o.renderOrder !== 0 || o.layers.mask !== 1 || m.geometry.drawRange.count !== Infinity) return false;
  if (Object.keys(m.geometry.morphAttributes).length > 0) return false;
  return Object.values(m.geometry.attributes).every((a) => !(a as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute);
}

function bakeJoint(joint: THREE.Object3D, joints: Set<THREE.Object3D>): void {
  const lots = new Map<string, Bakeable[]>();
  const loosened: THREE.Object3D[] = [];
  const collect = (node: THREE.Object3D, toJoint: THREE.Matrix4): void => {
    for (const child of node.children) {
      if (!child.visible) continue;
      if (bakeable(child)) {
        child.updateMatrix();
        const matrix = toJoint.clone().multiply(child.matrix);
        if (matrix.determinant() <= 0) continue; // a mirrored part would show its inside
        const key = lotKey(child);
        const lot = lots.get(key);
        if (lot) lot.push({ mesh: child, matrix });
        else lots.set(key, [{ mesh: child, matrix }]);
      } else if (child.type === 'Group' && !child.name && !carriesData(child) && !joints.has(child) && child.matrixAutoUpdate) {
        child.updateMatrix();
        collect(child, toJoint.clone().multiply(child.matrix));
        loosened.push(child);
      } else if (child.children.length > 0) {
        bakeJoint(child, joints);
      }
    }
  };
  collect(joint, new THREE.Matrix4());

  for (const lot of lots.values()) {
    if (lot.length < 2) continue;
    // nothing here has been drawn yet, so the old geometry holds no graphics memory to free
    const merged = mergeGeometries(lot.map(bakedGeometry), false);
    if (!merged) continue;
    const first = lot[0].mesh;
    const out = new THREE.Mesh(merged, first.material);
    out.castShadow = first.castShadow;
    out.receiveShadow = first.receiveShadow;
    out.userData.mergedParts = lot.reduce((n, { mesh }) => n + ((mesh.userData.mergedParts as number | undefined) ?? 1), 0);
    for (const { mesh } of lot) mesh.removeFromParent();
    joint.add(out);
  }
  // innermost first, so a group whose only child was an emptied group goes too
  for (const group of loosened) if (group.children.length === 0) group.removeFromParent();
}

/** Parts in one lot share a material, their shadows and the shape of their vertex data. */
function lotKey(mesh: THREE.Mesh): string {
  const g = mesh.geometry;
  const shape = Object.keys(g.attributes)
    .filter((name) => name !== 'uv')
    .sort()
    .map((name) => {
      const a = g.attributes[name] as THREE.BufferAttribute;
      return `${name}${a.itemSize}${a.normalized}${a.array.constructor.name}`;
    });
  return [(mesh.material as THREE.Material).uuid, mesh.castShadow, mesh.receiveShadow, ...shape].join('|');
}

function bakedGeometry({ mesh, matrix }: Bakeable): THREE.BufferGeometry {
  const g = indexedCopy(mesh.geometry);
  g.clearGroups();
  // a part without texture coordinates samples the corner of the picture; zeros say the same
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  return g.applyMatrix4(matrix);
}

/**
 * A copy that says which corners make up each triangle, as mergeGeometries wants of all its parts or of none. Taking
 * the triangles apart instead stored every shared corner up to six times, to be built, kept and drawn that often.
 */
export function indexedCopy(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  // clone() makes a sphere or box of the default size first, only to overwrite it: most of the time a merge took
  const g = new THREE.BufferGeometry().copy(geometry);
  if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
  return g;
}

const MODELS = new Map<string, THREE.Group>();

/**
 * A model that looks the same every time it is asked for: built and baked once, then handed out as copies that share
 * its geometry and materials. The materials have to be shared ones (sharedMat).
 */
export function cachedModel(key: string, build: () => THREE.Group): THREE.Group {
  let model = MODELS.get(key);
  if (!model) {
    model = paintParts(mergeParts(build()));
    model.traverse((o) => {
      const geometry = (o as THREE.Mesh).geometry;
      if (geometry) geometry.userData.shared = true;
    });
    MODELS.set(key, model);
  }
  return model.clone();
}
