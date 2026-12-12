import type { Object3D } from 'three';

/** Move only tagged blades; moss and mushrooms in the same tuft must keep finite transforms. */
export function swayGrass(group: Object3D, elapsed: number, reduceMotion: boolean): void {
  for (const blade of group.children) {
    const phase = blade.userData.sway;
    if (typeof phase !== 'number' || !Number.isFinite(phase)) continue;
    const base = typeof blade.userData.swayBase === 'number' ? blade.userData.swayBase : 0;
    blade.rotation.z = base + (reduceMotion ? 0 : Math.sin(elapsed * 2.4 + phase) * 0.12);
  }
}
