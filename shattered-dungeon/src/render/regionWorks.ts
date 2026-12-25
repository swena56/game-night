/**
 * Drawing the regions' own mechanics (core/regionMechanics.ts): foam that runs with the current, the winch and its gate,
 * the glow round a waking crystal, the line a watcher stares along, and cracks that heat before they breathe.
 *
 * Only what the hero has seen is drawn, and only what `describeWorks` would also say. Everything that repeats is one
 * instanced mesh, so a canal the length of the floor is a single draw.
 */
import * as THREE from 'three';
import { TileType, type DungeonFloor } from '../core/types';
import { hasLineOfSight, isSolid } from '../core/fov';
import { currentAt, gazeOf, GLOW_RADIUS, glowing } from '../core/regionMechanics';

import { BevelBox, SmoothCylinder, sharedMat } from './modelKit';
import { createStatueMesh, finishModel } from './models';
import { WATER_LEVEL } from './waterMaterial';

let foam: THREE.DataTexture | null = null;
let halo: THREE.DataTexture | null = null;

/** Broken streaks along the flow, repeating end to end. */
function foamTexture(): THREE.DataTexture {
  if (foam) return foam;
  const S = 64;
  const d = new Uint8Array(S * S * 4);
  const lanes = [[8, 0, 22], [19, 30, 26], [31, 8, 16], [40, 40, 20], [53, 18, 28]];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let a = 0;
    for (const [cx, from, len] of lanes) {
      const along = (y - from + S) % S;
      if (along > len) continue;
      const wob = Math.sin((y / S) * Math.PI * 2) * 1.6;
      a = Math.max(a, Math.max(0, 1 - Math.abs(x - cx - wob) / 2) * Math.sin((along / len) * Math.PI));
    }
    const i = (y * S + x) * 4;
    d[i] = d[i + 1] = d[i + 2] = 255;
    d[i + 3] = Math.round(a * 255);
  }
  foam = new THREE.DataTexture(d, S, S);
  foam.wrapS = foam.wrapT = THREE.RepeatWrapping;
  foam.magFilter = foam.minFilter = THREE.LinearFilter;
  foam.needsUpdate = true;
  return foam;
}

function haloTexture(): THREE.DataTexture {
  if (halo) return halo;
  const S = 64;
  const d = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const r = Math.hypot(x - 31.5, y - 31.5) / 32;
    const i = (y * S + x) * 4;
    d[i] = d[i + 1] = d[i + 2] = 255;
    d[i + 3] = Math.round(Math.max(0, 1 - r) ** 2 * 255);
  }
  halo = new THREE.DataTexture(d, S, S);
  halo.magFilter = halo.minFilter = THREE.LinearFilter;
  halo.needsUpdate = true;
  return halo;
}

/**
 * A statue that watches: a gilded mask and crown on the ordinary figure, turned the way it stares, its eyes alight until
 * it has called.
 */
export function createWatcherMesh(dx: number, dy: number, resting: boolean): THREE.Group {
  const g = new THREE.Group();
  g.add(createStatueMesh());
  const gilt = sharedMat('watcher_gilt', () => new THREE.MeshStandardMaterial({ color: 0xd9a63c, emissive: 0x5a3a08, emissiveIntensity: 0.5, metalness: 0.7, roughness: 0.34 }));
  const eye = sharedMat(`watcher_eye_${resting}`, () => new THREE.MeshBasicMaterial({ color: resting ? 0x4b3a1c : 0xfff0b0 }));
  const top = new THREE.Box3().setFromObject(g).max.y;
  const head = new THREE.Group();
  const mask = new THREE.Mesh(new BevelBox(0.26, 0.3, 0.09), gilt);
  mask.position.z = 0.15;
  const crown = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 6, 20), gilt);
  crown.position.set(0, 0.1, -0.02);
  head.add(mask, crown);
  for (const side of [-1, 1]) {
    const e = new THREE.Mesh(new BevelBox(0.065, 0.035, 0.03), eye);
    e.position.set(side * 0.062, 0.035, 0.205);
    head.add(e);
  }
  head.position.y = top - 0.14;
  g.add(head);
  g.rotation.y = Math.atan2(dx, dy);
  return finishModel(g);
}

const flat = (w: number, h: number) => new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2);

/** One group, rebuilt only when what it shows changes. */
export class RegionWorksLayer {
  readonly group = new THREE.Group();
  private sig = '';
  private foamMat: THREE.MeshBasicMaterial | null = null;
  private haloMat: THREE.MeshBasicMaterial | null = null;
  private gazeMat: THREE.MeshBasicMaterial | null = null;

  clear(): void {
    for (const c of [...this.group.children]) {
      this.group.remove(c);
      const m = c as THREE.InstancedMesh;
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
      m.dispose();
    }
    this.sig = '';
    this.foamMat = this.haloMat = this.gazeMat = null;
  }

  sync(floor: DungeonFloor): void {
    const w = floor.works;
    if (!w) {
      if (this.sig) this.clear();
      return;
    }
    const W = floor.width;
    const seen = (i: number) => floor.tiles[i]?.explored;
    const flow = (w.flow ?? []).filter(([i]) => floor.tiles[i]?.visible && currentAt(floor, i % W, Math.floor(i / W)));
    const awake = glowing(floor).filter(seen);
    const inView = awake.length ? floor.tiles.reduce((h, t, i) => (t.visible ? (h * 31 + i) | 0 : h), 7) : 0;
    const gaze = [...new Set((w.watchers ?? []).filter((o) => o.seen && !o.rest).flatMap((o) => gazeOf(floor, o)))].filter((i) => floor.tiles[i].visible);
    const sig = `${floor.seed}:${floor.depth}|${flow.map(([a, b]) => `${a}>${b}`).join()}|${awake.join()}:${inView}|${gaze.join()}`;
    if (sig === this.sig) return;
    this.clear();
    this.sig = sig;
    const o = new THREE.Object3D();
    if (flow.length) {
      this.foamMat = new THREE.MeshBasicMaterial({ map: foamTexture(), color: 0xc4dedb, transparent: true, opacity: 0.34, depthWrite: false });
      const m = new THREE.InstancedMesh(flat(1, 1), this.foamMat, flow.length);
      flow.forEach(([a, b], k) => {
        o.position.set(a % W, WATER_LEVEL + 0.012, Math.floor(a / W));
        o.rotation.y = Math.atan2(-((b % W) - (a % W)), -(Math.floor(b / W) - Math.floor(a / W)));
        o.scale.setScalar(1);
        o.updateMatrix();
        m.setMatrixAt(k, o.matrix);
      });
      this.add(m, 'flow');
    }
    if (awake.length) {
      // the ground each crystal can really shine on, so no light shows through a wall
      const lit = new Map<number, number>();
      for (const i of awake) {
        const cx = i % W, cy = Math.floor(i / W);
        for (let y = Math.max(0, cy - GLOW_RADIUS); y <= Math.min(floor.height - 1, cy + GLOW_RADIUS); y++) {
          for (let x = Math.max(0, cx - GLOW_RADIUS); x <= Math.min(W - 1, cx + GLOW_RADIUS); x++) {
            const k = y * W + x;
            const by = 1 - Math.hypot(x - cx, y - cy) / (GLOW_RADIUS + 0.5);
            if (by <= 0 || !floor.tiles[k].visible || isSolid(floor.tiles[k].type) || !hasLineOfSight(floor, cx, cy, x, y, GLOW_RADIUS + 1)) continue;
            lit.set(k, Math.max(lit.get(k) ?? 0, by));
          }
        }
      }
      if (lit.size) {
        this.haloMat = new THREE.MeshBasicMaterial({ map: haloTexture(), transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending });
        const m = new THREE.InstancedMesh(flat(1.9, 1.9), this.haloMat, lit.size);
        const tone = new THREE.Color();
        let k = 0;
        for (const [i, by] of lit) {
          o.position.set(i % W, 0.035, Math.floor(i / W));
          o.rotation.y = 0;
          o.updateMatrix();
          m.setMatrixAt(k, o.matrix);
          m.setColorAt(k++, tone.setHex(0x5bbfe8).multiplyScalar(by));
        }
        this.add(m, 'glow');
      }
    }
    if (gaze.length) {
      this.gazeMat = new THREE.MeshBasicMaterial({ color: 0xf5c451, transparent: true, opacity: 0.24, depthWrite: false });
      const m = new THREE.InstancedMesh(flat(0.86, 0.86), this.gazeMat, gaze.length);
      gaze.forEach((i, k) => {
        o.position.set(i % W, 0.03, Math.floor(i / W));
        o.rotation.y = 0;
        o.updateMatrix();
        m.setMatrixAt(k, o.matrix);
      });
      this.add(m, 'gaze');
    }
  }

  private add(m: THREE.InstancedMesh, name: string): void {
    m.name = `works_${name}`;
    m.frustumCulled = false;
    m.renderOrder = 2;
    this.group.add(m);
  }

  tick(elapsed: number, still: boolean): void {
    if (still) return;
    if (this.foamMat) foamTexture().offset.y = (elapsed * 0.45) % 1;
    if (this.haloMat) this.haloMat.opacity = 0.4 + Math.sin(elapsed * 1.7) * 0.07;
    if (this.gazeMat) this.gazeMat.opacity = 0.24 + Math.sin(elapsed * 2.1) * 0.06;
  }
}

const iron = () => sharedMat('gate_iron', () => new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.75, roughness: 0.46 }));
const oak = () => sharedMat('winch_oak', () => new THREE.MeshStandardMaterial({ color: 0x5b3d24, roughness: 0.86 }));

/** A drum of chain on a trestle, with a crank: what brings the gate beside it down. */
export function createWinchMesh(state: 'ready' | 'down' | 'winding'): THREE.Group {
  const g = new THREE.Group();
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(new BevelBox(0.1, 0.62, 0.3), oak());
    post.position.set(side * 0.26, 0.31, 0);
    g.add(post);
  }
  const drum = new THREE.Mesh(new SmoothCylinder(state === 'ready' ? 0.17 : 0.11, state === 'ready' ? 0.17 : 0.11, 0.42, 12), iron());
  drum.rotation.z = Math.PI / 2;
  drum.position.y = 0.5;
  const crank = new THREE.Mesh(new BevelBox(0.05, 0.3, 0.05), iron());
  crank.position.set(0.36, state === 'ready' ? 0.62 : 0.38, 0);
  const grip = new THREE.Mesh(new SmoothCylinder(0.03, 0.03, 0.16, 8), oak());
  grip.rotation.z = Math.PI / 2;
  grip.position.set(0.43, state === 'ready' ? 0.76 : 0.24, 0);
  // a rag tied to the frame says whether it will work: red ready, grey not
  const rag = new THREE.Mesh(new BevelBox(0.12, 0.2, 0.02), sharedMat(`winch_rag_${state === 'ready'}`, () => new THREE.MeshStandardMaterial({ color: state === 'ready' ? 0xb4412f : 0x57534e, roughness: 0.95 })));
  rag.position.set(-0.26, 0.56, 0.17);
  g.add(drum, crank, grip, rag);
  return finishModel(g);
}

/** The gate across its arch: down, or only its teeth showing under the lintel. */
export function createDropGateMesh(down: boolean): THREE.Group {
  const g = new THREE.Group();
  const y = down ? 0 : 1.02;
  for (let b = -2; b <= 2; b++) {
    const pole = new THREE.Mesh(new BevelBox(0.055, down ? 1.12 : 0.2, 0.055), iron());
    pole.position.set(b * 0.19, down ? 0.56 : y + 0.1, 0);
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 4).rotateX(Math.PI), iron());
    tooth.position.set(b * 0.19, down ? 0.02 : y - 0.04, 0);
    g.add(pole, tooth);
  }
  for (const h of down ? [0.3, 0.66, 1.02] : [y + 0.12]) {
    const rail = new THREE.Mesh(new BevelBox(0.94, 0.06, 0.08), iron());
    rail.position.y = h;
    g.add(rail);
  }
  return finishModel(g);
}

/** A jagged crack in the floor: black and cold, brighter for each turn nearer to breathing, or rimed shut. */
export function createVentMesh(heat: number, iced: boolean, seed: number): THREE.Group {
  const g = new THREE.Group();
  const hot = iced ? 0 : heat === 1 ? 2 : heat === 2 ? 1 : 0;
  const lip = sharedMat('vent_lip', () => new THREE.MeshStandardMaterial({ color: 0x191413, roughness: 0.95 }));
  const core = sharedMat(`vent_core_${iced ? 'ice' : hot}`, () => new THREE.MeshBasicMaterial({ color: iced ? 0xcfeafc : [0x4a160a, 0xc2410c, 0xff8a2a][hot] }));
  let x = -0.5;
  let z = (((seed * 7) % 5) - 2) * 0.05;
  for (let k = 0; k < 7; k++) {
    const nx = x + 1 / 7;
    const nz = (((seed * (k + 3) * 13) % 7) - 3) * 0.04;
    const len = Math.hypot(nx - x, nz - z) + 0.04;
    const turn = -Math.atan2(nz - z, nx - x);
    for (const [m, wide, h] of [[lip, 0.13, 0.012], [core, 0.035 + hot * 0.012, 0.018]] as const) {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(len, 0.012, wide), m);
      seg.position.set((x + nx) / 2, h, (z + nz) / 2);
      seg.rotation.y = turn;
      g.add(seg);
    }
    x = nx;
    z = nz;
  }
  if (hot) {
    const glow = new THREE.Mesh(flat(1.5, 1.5), sharedMat(`vent_glow_${hot}`, () => new THREE.MeshBasicMaterial({ map: haloTexture(), color: 0xff6a1f, transparent: true, opacity: hot === 2 ? 0.85 : 0.45, depthWrite: false, blending: THREE.AdditiveBlending })));
    glow.position.y = 0.04;
    g.add(glow);
  }
  return g;
}

/** Which way a gate in this gap faces: across the passage between its two walls. */
export function gateFacesNorth(floor: DungeonFloor, x: number, y: number): boolean {
  const wall = (tx: number, ty: number) => {
    const t = floor.tiles[ty * floor.width + tx]?.type;
    return t === TileType.Wall || t === TileType.IronBars || t === TileType.Pillar || t === TileType.Void;
  };
  return wall(x - 1, y) || wall(x + 1, y);
}
