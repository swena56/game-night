import * as THREE from 'three';
import type { SocketKind } from '../core/actions/setpieces';

/** Models for the floor set pieces (core/actions/setpieces.ts): the power room's wall sockets. */
const COLORS: Record<SocketKind, number> = { lights: 0xffc46b, exit: 0x7cc4e8, chest: 0xd4a72c };

/** A wall socket facing (dx, dz): one pip per point of power it costs, and a lens that lights once it is paid. */
export function createSocketMesh(kind: SocketKind, cost: number, on: boolean, affordable: boolean, dx: number, dz: number): THREE.Group {
  const g = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: 0x6b6259, roughness: 0.9 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x3a3f46, metalness: 0.7, roughness: 0.42 });
  const lens = new THREE.MeshStandardMaterial({
    color: COLORS[kind],
    emissive: COLORS[kind],
    emissiveIntensity: on ? 1.4 : affordable ? 0.35 : 0.03,
    roughness: 0.25,
  });
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, turn = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    if (turn) m.rotation.x = turn;
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  };
  add(new THREE.BoxGeometry(0.5, 0.72, 0.06), stone, 0, 0.72, 0.03);
  add(new THREE.CylinderGeometry(0.16, 0.18, 0.06, 20), iron, 0, 0.8, 0.08, Math.PI / 2);
  add(new THREE.SphereGeometry(0.105, 18, 12), lens, 0, 0.8, 0.09);
  for (const y of [0.42, 1.02]) for (const x of [-0.2, 0.2]) add(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 8), iron, x, y, 0.07, Math.PI / 2);
  for (let i = 0; i < cost; i++) add(new THREE.BoxGeometry(0.06, 0.1, 0.03), lens, (i - (cost - 1) / 2) * 0.1, 0.52, 0.075);
  if (kind === 'chest') {
    // the strongbox under the socket, its door dropped open once paid for
    add(new THREE.BoxGeometry(0.36, 0.24, 0.16), iron, 0, 0.2, 0.09);
    if (on) add(new THREE.BoxGeometry(0.32, 0.02, 0.18), stone, 0, 0.09, 0.25);
    else add(new THREE.BoxGeometry(0.05, 0.07, 0.02), lens, 0, 0.2, 0.18);
  }
  g.rotation.y = Math.atan2(dx, dz);
  g.position.set(dx * 0.5, 0, dz * 0.5);
  const root = new THREE.Group();
  root.add(g);
  return root;
}
