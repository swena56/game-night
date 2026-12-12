import * as THREE from 'three';

type Blade = { mesh: THREE.InstancedMesh; index: number; pose: THREE.Object3D; phase: number; baseZ: number };
export interface GrassResources {
  blade: THREE.BufferGeometry;
  moss: THREE.BufferGeometry;
  mushroomStem: THREE.BufferGeometry;
  mushroomCap: THREE.BufferGeometry;
  grasses: THREE.Material[];
  mushroomStemMaterial: THREE.Material;
  mushroomCapMaterial: THREE.Material;
}

/** A tile's seven blades share at most three draws, one per grass material. */
export function createGrassTuft(x: number, y: number, resources: GrassResources): THREE.Group {
  const group = new THREE.Group();
  const hash = ((x * 73856093) ^ (y * 19349663)) >>> 0;
  const moss = new THREE.Mesh(resources.moss, resources.grasses[2]);
  moss.scale.set(1.45, 0.38, 1.35);
  moss.position.set(x + (((hash % 7) - 3) * 0.02), 0.03, y + ((((hash >> 3) % 7) - 3) * 0.02));
  group.add(moss);
  const definitions: { pose: THREE.Object3D; phase: number; material: number }[] = [];
  for (let k = 0; k < 7; k++) {
    const bladeHash = (hash + k * 2654435761) >>> 0;
    const angle = (k / 7) * Math.PI * 2 + ((bladeHash % 100) / 100) * 0.55;
    const radius = 0.06 + ((bladeHash >> 4) % 10) * 0.026;
    const height = 0.65 + ((bladeHash >> 8) % 10) * 0.085;
    const pose = new THREE.Object3D();
    pose.scale.set(0.85 + ((bladeHash >> 12) % 4) * 0.15, height, 1);
    pose.position.set(x + Math.cos(angle) * radius, 0.2 * height, y + Math.sin(angle) * radius);
    pose.rotation.set(Math.sin(angle) * 0.32, angle, -Math.cos(angle) * 0.32);
    definitions.push({ pose, phase: k * 1.15 + x * 0.7 + y * 0.9, material: (k + (bladeHash & 3)) % resources.grasses.length });
  }
  const blades: Blade[] = [];
  for (let material = 0; material < resources.grasses.length; material++) {
    const matching = definitions.filter((entry) => entry.material === material);
    if (!matching.length) continue;
    const mesh = new THREE.InstancedMesh(resources.blade, resources.grasses[material], matching.length);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    matching.forEach(({ pose, phase }, index) => {
      pose.updateMatrix();
      mesh.setMatrixAt(index, pose.matrix);
      blades.push({ mesh, index, pose, phase, baseZ: pose.rotation.z });
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    if (mesh.boundingSphere) mesh.boundingSphere.radius += 0.1; // allow the small sway without clipping at the edge
    group.add(mesh);
  }
  if ((hash % 3) === 0) {
    const mx = x + (((hash >> 5) % 5) - 2) * 0.07;
    const mz = y + (((hash >> 9) % 5) - 2) * 0.07;
    const stem = new THREE.Mesh(resources.mushroomStem, resources.mushroomStemMaterial);
    const cap = new THREE.Mesh(resources.mushroomCap, resources.mushroomCapMaterial);
    stem.position.set(mx, 0.045, mz);
    cap.position.set(mx, 0.085, mz);
    group.add(stem, cap);
  }
  group.userData.swayGroup = true;
  group.userData.instancedGrassBlades = blades;
  return group;
}

/** Animate individual blade matrices without touching the moss or mushrooms. */
export function swayInstancedGrass(group: THREE.Object3D, elapsed: number, reduceMotion: boolean): boolean {
  const blades = group.userData.instancedGrassBlades as Blade[] | undefined;
  if (!blades) return false;
  for (const blade of blades) {
    blade.pose.rotation.z = blade.baseZ + (reduceMotion ? 0 : Math.sin(elapsed * 2.4 + blade.phase) * 0.12);
    blade.pose.updateMatrix();
    blade.mesh.setMatrixAt(blade.index, blade.pose.matrix);
    blade.mesh.instanceMatrix.needsUpdate = true;
  }
  return true;
}
