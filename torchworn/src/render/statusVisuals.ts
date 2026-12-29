import * as THREE from 'three';
import type { StatusEffect, StatusKind } from '../core/types';
import { STATUS_META } from '../core/status';

/** Small shapes keep stacked conditions legible without a large aura. */
export type StatusShape = 'flame' | 'drop' | 'diamond' | 'bolt' | 'cross' | 'ward' | 'wisp' | 'thorn';
export interface StatusMark { kind: StatusKind; color: number; shape: StatusShape }
const LOOKS: Record<StatusKind, StatusShape> = {
  burning: 'flame', poison: 'drop', corrosion: 'thorn', bleeding: 'drop', paralysis: 'bolt',
  slow: 'diamond', crippled: 'diamond', healing: 'cross', shielding: 'ward', magic_immunity: 'ward',
  barkskin: 'ward', invisibility: 'wisp', levitation: 'wisp', terror: 'thorn', blindness: 'thorn',
  weakness: 'thorn', vulnerable: 'thorn', charm: 'wisp', haste: 'bolt', rooted: 'thorn', rallied: 'bolt', sundered: 'thorn', braced: 'ward',
};

/** Conditions supported by the shared gameplay marker renderer. */
export const STATUS_VISUAL_KINDS = Object.freeze(Object.keys(LOOKS) as StatusKind[]);

/** Keep distinct kinds in stable order, regardless of the simulation's status array order. */
export function statusMarks(statuses: readonly StatusEffect[]): StatusMark[] {
  const priority: Partial<Record<StatusKind, number>> = { burning: 0, bleeding: 1, poison: 2, corrosion: 3, paralysis: 4, slow: 5, crippled: 6 };
  const kinds = [...new Set(statuses.filter((s) => s.duration > 0 && STATUS_META[s.kind]).map((s) => s.kind))].sort((a, b) => (priority[a] ?? 10) - (priority[b] ?? 10) || (a < b ? -1 : 1));
  return kinds.slice(0, 4).map((kind) => ({ kind, shape: LOOKS[kind], color: Number.parseInt(STATUS_META[kind].color.slice(1), 16) }));
}

/** What harms most comes first; anything harmful that is not listed gets the last tone. */
const HARM_TONES: readonly [number, readonly StatusKind[]][] = [
  [0xf97316, ['burning']], [0xdc2626, ['bleeding']], [0x4ade80, ['poison', 'corrosion']], [0xeab308, ['paralysis']], [0x38bdf8, ['slow', 'crippled']],
];

/** The ring round a foe: the colour of the worst thing it suffers, or null when nothing harms it. A boon draws no ring. */
export function harmColor(statuses: readonly StatusEffect[]): number | null {
  const harm = statuses.filter((s) => s.duration > 0 && STATUS_META[s.kind]?.positive === false);
  if (!harm.length) return null;
  return HARM_TONES.find(([, kinds]) => harm.some((s) => kinds.includes(s.kind)))?.[0] ?? 0xa855f7;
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

/** Attach/update a single lightweight marker mesh. Actor disposal owns this geometry/material. `harmOnly` leaves boons out. */
export function updateStatusMarks(root: THREE.Object3D, all: readonly StatusEffect[], harmOnly = false): void {
  // Status arrays are often rebuilt every frame. Compare their membership before allocating glyph data.
  let membership = 0;
  for (const status of all) if (status.duration > 0 && !(harmOnly && STATUS_META[status.kind]?.positive)) membership |= KIND_BITS.get(status.kind) ?? 0;
  let mesh = root.userData.statusMarks as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> | undefined;
  if (mesh && mesh.userData.membership === membership) return;
  const marks = statusMarks(harmOnly ? all.filter((s) => !STATUS_META[s.kind]?.positive) : all);
  const signature = marks.map((m) => m.kind).join('|');
  if (!mesh && !marks.length) return;
  if (!mesh) {
    mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }));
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
      // Float the glyphs around the body, leaving the tile surface clear for hazards.
      positions.push(x + triangle[v * 2] * 0.075, 0.72, z + triangle[v * 2 + 1] * 0.075);
      colors.push(color.r, color.g, color.b);
    }
  }
  // Dispose the old GPU buffers when conditions change, retaining the mesh and material.
  mesh.geometry.dispose();
  mesh.geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  mesh.geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  mesh.geometry.computeBoundingSphere();
}
