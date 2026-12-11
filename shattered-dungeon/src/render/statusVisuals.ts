import * as THREE from 'three';
import type { StatusEffect, StatusKind } from '../core/types';

/** A small shape and muted palette lets stacked conditions remain legible without a large aura. */
export type StatusShape = 'flame' | 'drop' | 'diamond' | 'bolt' | 'cross' | 'ward' | 'wisp' | 'thorn';
export interface StatusMark { kind: StatusKind; color: number; shape: StatusShape }
const LOOKS: Record<StatusKind, Omit<StatusMark, 'kind'>> = {
  burning: { color: 0xda8249, shape: 'flame' },
  poison: { color: 0x92a365, shape: 'drop' }, corrosion: { color: 0x92a365, shape: 'drop' },
  bleeding: { color: 0xb44642, shape: 'drop' },
  paralysis: { color: 0xd3c17a, shape: 'bolt' },
  slow: { color: 0x9dbcc8, shape: 'diamond' }, crippled: { color: 0x9aadb6, shape: 'diamond' },
  healing: { color: 0xa9c49a, shape: 'cross' },
  shielding: { color: 0x9bb4c0, shape: 'ward' }, magic_immunity: { color: 0xbab2cb, shape: 'ward' },
  barkskin: { color: 0x9d9875, shape: 'ward' },
  invisibility: { color: 0x9995aa, shape: 'wisp' }, levitation: { color: 0x9caab6, shape: 'wisp' },
  terror: { color: 0x9881a1, shape: 'thorn' }, blindness: { color: 0x897e91, shape: 'thorn' },
  weakness: { color: 0xa18c9f, shape: 'thorn' }, vulnerable: { color: 0xb18c99, shape: 'thorn' },
  charm: { color: 0xb79ba4, shape: 'wisp' }, haste: { color: 0xd2c399, shape: 'bolt' },
  rooted: { color: 0x8e9a71, shape: 'thorn' },
};

/** Conditions supported by the shared gameplay marker renderer. */
export const STATUS_VISUAL_KINDS = Object.freeze(Object.keys(LOOKS) as StatusKind[]);

/** Keep distinct kinds in stable order, regardless of the simulation's status array order. */
export function statusMarks(statuses: readonly StatusEffect[]): StatusMark[] {
  const priority: Partial<Record<StatusKind, number>> = { burning: 0, bleeding: 1, poison: 2, corrosion: 3, paralysis: 4, slow: 5, crippled: 6 };
  const kinds = [...new Set(statuses.map((s) => s.kind))].sort((a, b) => (priority[a] ?? 10) - (priority[b] ?? 10) || a.localeCompare(b));
  return kinds.slice(0, 4).map((kind) => ({ kind, ...LOOKS[kind] }));
}

const KIND_BITS = new Map((Object.keys(LOOKS) as StatusKind[]).map((kind, i) => [kind, 2 ** i]));

// A glyph is a few flat triangles, assembled into one draw per actor. No textures or lights are allocated.
const triangles: Record<StatusShape, number[][]> = {
  flame: [[0, 1, -0.7, -0.8, 0.7, -0.8]],
  drop: [[0, 1, -0.65, -0.1, 0, -0.9], [0, 1, 0, -0.9, 0.65, -0.1]],
  diamond: [[0, 1, -0.8, 0, 0, -1], [0, 1, 0, -1, 0.8, 0]],
  bolt: [[-0.3, 1, -0.8, -0.1, 0, -0.1], [0, 0.15, 0.75, 0.15, 0.15, -1]],
  cross: [[-0.23, 1, 0.23, 1, 0.23, -1], [-0.23, 1, 0.23, -1, -0.23, -1], [-0.85, 0.22, 0.85, 0.22, 0.85, -0.22], [-0.85, 0.22, 0.85, -0.22, -0.85, -0.22]],
  ward: [[-0.8, 0.75, 0.8, 0.75, 0, -1]],
  wisp: [[-0.7, -0.8, 0.15, -0.45, 0.7, 0.8], [-0.7, -0.8, 0.7, 0.8, -0.2, 0.45]],
  thorn: [[0, 1, -0.65, -1, 0, -0.35], [0, 1, 0, -0.35, 0.65, -1]],
};

/** Attach/update a single lightweight marker mesh. Actor disposal owns this geometry/material. */
export function updateStatusMarks(root: THREE.Object3D, statuses: readonly StatusEffect[]): void {
  // Status arrays are often rebuilt every frame. Compare their membership before allocating glyph data.
  let membership = 0;
  for (const status of statuses) membership |= KIND_BITS.get(status.kind) ?? 0;
  let mesh = root.userData.statusMarks as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> | undefined;
  if (mesh && mesh.userData.membership === membership) return;
  const marks = statusMarks(statuses);
  const signature = marks.map((m) => m.kind).join('|');
  if (!mesh && !marks.length) return;
  if (!mesh) {
    mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }));
    mesh.renderOrder = 3;
    mesh.frustumCulled = false;
    root.add(mesh);
    root.userData.statusMarks = mesh;
  }
  mesh.visible = marks.length > 0;
  mesh.userData.membership = membership;
  if (mesh.userData.signature === signature) return;
  mesh.userData.signature = signature;
  const positions: number[] = [], colors: number[] = [];
  for (let i = 0; i < marks.length; i++) {
    const angle = i * Math.PI / 2 + Math.PI / 4;
    const x = Math.cos(angle) * 0.39, z = Math.sin(angle) * 0.39;
    const color = new THREE.Color(marks[i].color);
    for (const triangle of triangles[marks[i].shape]) for (let v = 0; v < 3; v++) {
      positions.push(x + triangle[v * 2] * 0.075, 0.065, z + triangle[v * 2 + 1] * 0.075);
      colors.push(color.r, color.g, color.b);
    }
  }
  // Dispose the old GPU buffers when conditions change, retaining the mesh and material.
  mesh.geometry.dispose();
  mesh.geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  mesh.geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  mesh.geometry.computeBoundingSphere();
}
