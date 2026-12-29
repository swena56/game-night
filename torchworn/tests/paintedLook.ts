import * as THREE from 'three';

const c = new THREE.Color();
const hex = (r: number, g: number, b: number): string => c.setRGB(Math.min(1, r), Math.min(1, g), Math.min(1, b)).getHexString();

/** Colour and glow of one corner of a mesh, whether its material holds them or the corner itself (paintParts.ts). */
export function lookAt(mesh: THREE.Mesh, corner = 0): { color: string; glow: string } {
  const m = mesh.material as THREE.MeshStandardMaterial, a = mesh.geometry.attributes;
  if (a.twGlow) return { color: hex(a.color.getX(corner), a.color.getY(corner), a.color.getZ(corner)), glow: hex(a.twGlow.getX(corner), a.twGlow.getY(corner), a.twGlow.getZ(corner)) };
  const e = m.emissiveIntensity ?? 0;
  return { color: m.color?.getHexString() ?? '', glow: m.emissive ? hex(m.emissive.r * e, m.emissive.g * e, m.emissive.b * e) : '000000' };
}

/** Every colour on a mesh. */
export function coloursOf(mesh: THREE.Mesh): string[] {
  const out = new Set<string>();
  for (let i = 0; i < mesh.geometry.attributes.position.count; i++) out.add(lookAt(mesh, i).color);
  return [...out];
}
