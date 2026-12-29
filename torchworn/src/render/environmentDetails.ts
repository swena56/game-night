import * as THREE from 'three';
import { TileType, type DungeonFloor, type RegionId } from '../core/types';
import { CompactInstancedMesh } from './compactInstances';

/**
 * Environmental storytelling props for every region: rubble fallen from the walls, moss on damp wall bases and wall
 * tops, water seeping down the stone, puddles, roots pushing through the masonry, cobwebs in the corners, shackles in
 * the gaol and old bones. Everything is instanced (one draw call per kind) and placed from a hash of the tile, so a
 * shared seed shows everyone the same room. Nothing is placed on a walkable tile's centre, so props never hide items.
 */

export interface DetailItem {
  /** the open tile the prop belongs to: shown once that tile is explored */
  idx: number;
  m: THREE.Matrix4;
  /** wall indices (into the renderer's wallCoords) the prop hangs on: hidden while any is cut away */
  cut?: number[];
  /** base colour for instance tinting; remembered (not visible) tiles get a dimmed copy */
  col?: THREE.Color;
}
export interface DetailInst {
  inst: THREE.InstancedMesh;
  items: DetailItem[];
}

interface WallRef {
  x: number;
  y: number;
  h: number;
}

interface Profile {
  rubble: number;
  moss: number;
  damp: number;
  puddle: number;
  roots: number;
  web: number;
  shackle: number;
  bones: number;
  mossHex: number;
  rootHex: number;
  stoneHex: number;
}

const PROFILES: Record<RegionId, Profile> = {
  sewers: { rubble: 0.1, moss: 0.2, damp: 0.16, puddle: 0.05, roots: 0.06, web: 0.25, shackle: 0, bones: 0.02, mossHex: 0x3f5a34, rootHex: 0x3b2c20, stoneHex: 0x6a7076 },
  prison: { rubble: 0.12, moss: 0.05, damp: 0.12, puddle: 0.03, roots: 0.02, web: 0.45, shackle: 0.07, bones: 0.05, mossHex: 0x41513a, rootHex: 0x35291f, stoneHex: 0x646b74 },
  caves: { rubble: 0.2, moss: 0.12, damp: 0.1, puddle: 0.04, roots: 0.1, web: 0.2, shackle: 0, bones: 0.03, mossHex: 0x48603a, rootHex: 0x3e2e22, stoneHex: 0x6e665d },
  metropolis: { rubble: 0.1, moss: 0.03, damp: 0.05, puddle: 0.02, roots: 0.02, web: 0.35, shackle: 0, bones: 0.02, mossHex: 0x4a5640, rootHex: 0x3a2d22, stoneHex: 0x6a6672 },
  halls: { rubble: 0.15, moss: 0, damp: 0, puddle: 0, roots: 0.07, web: 0.3, shackle: 0.02, bones: 0.06, mossHex: 0x3a3a30, rootHex: 0x1c1512, stoneHex: 0x5a4146 },
};

/** Deterministic 0..1 from a tile and a salt. */
function rnd(x: number, y: number, depth: number, salt: number): number {
  let h = (x * 374761393 + y * 668265263 + depth * 2246822519 + salt * 3266489917) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

let webTexture: THREE.CanvasTexture | null = null;
/** A hand-drawn-looking web: strands from the corner, sagging spiral threads, a few torn gaps. */
function getWebTexture(): THREE.CanvasTexture | null {
  if (webTexture) return webTexture;
  try {
    return drawWebTexture();
  } catch {
    return null; // stub canvas (tests): webs fall back to a faint sheet
  }
}
function drawWebTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  if (!g) return null;
  g.clearRect(0, 0, 128, 128);
  g.strokeStyle = 'rgba(225,228,232,0.85)';
  g.lineWidth = 1;
  // corner at (0,128) in canvas space = uv (0,0); the web fans across the triangle
  const ox = 2;
  const oy = 126;
  const spokes = 7;
  const angles: number[] = [];
  for (let i = 0; i < spokes; i++) angles.push((-Math.PI / 2) * (i / (spokes - 1)) + (i % 2 ? 0.03 : -0.02));
  for (const a of angles) {
    g.beginPath();
    g.moveTo(ox, oy);
    g.lineTo(ox + Math.cos(a) * 128, oy + Math.sin(a) * 128);
    g.stroke();
  }
  g.lineWidth = 0.8;
  for (let r = 14; r < 120; r += 11 + (r % 3)) {
    g.beginPath();
    for (let i = 0; i < spokes - 1; i++) {
      if ((r * 7 + i * 13) % 17 === 0) continue; // torn thread
      const a0 = angles[i];
      const a1 = angles[i + 1];
      const x0 = ox + Math.cos(a0) * r;
      const y0 = oy + Math.sin(a0) * r;
      const x1 = ox + Math.cos(a1) * r;
      const y1 = oy + Math.sin(a1) * r;
      // threads sag toward the corner between spokes
      const mx = ox + Math.cos((a0 + a1) / 2) * r * 0.9;
      const my = oy + Math.sin((a0 + a1) / 2) * r * 0.9;
      g.moveTo(x0, y0);
      g.quadraticCurveTo(mx, my, x1, y1);
    }
    g.stroke();
  }
  webTexture = new THREE.CanvasTexture(c);
  webTexture.colorSpace = THREE.SRGBColorSpace;
  return webTexture;
}

/** Alpha for water seeping down a wall: wet at the top course, fading out toward the foot. */
function seepAlpha(): THREE.CanvasTexture | null {
  const c = document.createElement('canvas');
  c.width = 8;
  c.height = 64;
  const x = c.getContext('2d');
  if (!x) return null;
  const gr = x.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, '#fff');
  gr.addColorStop(0.55, '#999');
  gr.addColorStop(1, '#000');
  x.fillStyle = gr;
  x.fillRect(0, 0, 8, 64);
  return new THREE.CanvasTexture(c);
}

/** A root: a gnarled tube from the wall top down the face, with one side shoot. */
function rootGeometry(): THREE.BufferGeometry {
  const main = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.02, -0.02),
      new THREE.Vector3(0.04, -0.12, 0.02),
      new THREE.Vector3(-0.03, -0.3, 0.03),
      new THREE.Vector3(0.05, -0.48, 0.02),
      new THREE.Vector3(0.01, -0.62, 0.05),
    ]),
    14,
    0.02,
    5,
    false
  );
  const shoot = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.02, -0.22, 0.03),
      new THREE.Vector3(-0.1, -0.3, 0.04),
      new THREE.Vector3(-0.13, -0.42, 0.05),
    ]),
    6,
    0.011,
    4,
    false
  );
  const merged = mergeTwo(main, shoot);
  main.dispose();
  shoot.dispose();
  return merged;
}

function mergeTwo(a: THREE.BufferGeometry, b: THREE.BufferGeometry): THREE.BufferGeometry {
  const ga = a.index ? a.toNonIndexed() : a;
  const gb = b.index ? b.toNonIndexed() : b;
  const out = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'uv']) {
    const aa = ga.getAttribute(name) as THREE.BufferAttribute;
    const bb = gb.getAttribute(name) as THREE.BufferAttribute;
    const arr = new Float32Array(aa.array.length + bb.array.length);
    arr.set(aa.array as Float32Array, 0);
    arr.set(bb.array as Float32Array, aa.array.length);
    out.setAttribute(name, new THREE.BufferAttribute(arr, aa.itemSize));
  }
  if (ga !== a) ga.dispose();
  if (gb !== b) gb.dispose();
  return out;
}

const DIRS: [number, number][] = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];

export function buildEnvironmentDetails(floor: DungeonFloor, walls: readonly WallRef[]): DetailInst[] {
  const P = PROFILES[floor.region] ?? PROFILES.sewers;
  const W = floor.width;
  const H = floor.height;
  const depth = floor.depth;
  const wallAt = new Map<number, number>();
  walls.forEach((w, i) => wallAt.set(w.y * W + w.x, i));
  const typeAt = (x: number, y: number): TileType | null => (x < 0 || y < 0 || x >= W || y >= H ? null : floor.tiles[y * W + x].type);
  const isWall = (x: number, y: number): boolean => {
    const t = typeAt(x, y);
    return t === TileType.Wall || t === TileType.DoorSecret;
  };
  const nearWater = (x: number, y: number): boolean => {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (typeAt(x + dx, y + dy) === TileType.Water) return true;
    return false;
  };

  const o = new THREE.Object3D();
  const mat = (): THREE.Matrix4 => {
    o.updateMatrix();
    return o.matrix.clone();
  };
  const stone = new THREE.Color(P.stoneHex);
  const tone = (base: THREE.Color, x: number, y: number, salt: number, spread = 0.22): THREE.Color =>
    base.clone().multiplyScalar(1 - spread / 2 + rnd(x, y, depth, salt) * spread);

  const rubble: DetailItem[] = [];
  const moss: DetailItem[] = [];
  const streaks: DetailItem[] = [];
  const puddles: DetailItem[] = [];
  const roots: DetailItem[] = [];
  const webs: DetailItem[] = [];
  const shackles: DetailItem[] = [];
  const bones: DetailItem[] = [];

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const t = floor.tiles[y * W + x].type;
      if (t !== TileType.Floor && t !== TileType.Grass) continue;
      const idx = y * W + x;
      const wet = nearWater(x, y);
      // the open sides of this tile that are backed by wall
      for (let d = 0; d < 4; d++) {
        const [dx, dy] = DIRS[d];
        if (!isWall(x + dx, y + dy)) continue;
        const wi = wallAt.get((y + dy) * W + (x + dx));
        if (wi === undefined) continue;
        const wall = walls[wi];
        const yaw = Math.atan2(dx, dy); // local +z faces the wall
        const fx = x + dx * 0.5; // wall face line
        const fz = y + dy * 0.5;
        const lat = (s: number): [number, number] => [-dy * s, dx * s]; // along the wall face
        const r = (salt: number) => rnd(x, y, depth, d * 31 + salt);

        // Rubble: stones knocked off the wall, settled against its foot
        if (r(1) < P.rubble * (wall.h < 1.0 ? 3 : 1)) {
          const n = 3 + Math.floor(r(2) * 4);
          for (let k = 0; k < n; k++) {
            const [lx, lz] = lat((r(10 + k) - 0.5) * 0.8);
            const inset = 0.08 + r(20 + k) * 0.22;
            const s = 0.45 + r(30 + k) * 0.75 * (k === 0 ? 1.4 : 1);
            o.position.set(fx + lx - dx * inset, 0.035 * s, fz + lz - dy * inset);
            o.rotation.set(r(40 + k) * 3, r(50 + k) * 6.28, r(60 + k) * 3);
            o.scale.set(s, s * (0.55 + r(70 + k) * 0.4), s * (0.8 + r(80 + k) * 0.4));
            rubble.push({ idx, m: mat(), col: tone(stone, x + k, y, 90 + d) });
          }
        }
        // Bones among the debris
        if (r(3) < P.bones) {
          for (let k = 0; k < 3; k++) {
            const [lx, lz] = lat((r(110 + k) - 0.5) * 0.7);
            const inset = 0.12 + r(120 + k) * 0.25;
            o.position.set(fx + lx - dx * inset, 0.018, fz + lz - dy * inset);
            o.rotation.set(Math.PI / 2, 0, r(130 + k) * 6.28);
            const s = 0.7 + r(140 + k) * 0.5;
            o.scale.set(s, s, s);
            bones.push({ idx, m: mat(), col: tone(new THREE.Color(0xcfc6ae), x, y + k, 150) });
          }
        }
        // Moss creeping up the wall base (and a cushion on the floor below it), heavier where it is wet
        if (r(4) < P.moss * (wet ? 2.2 : 1)) {
          const [lx, lz] = lat((r(160) - 0.5) * 0.5);
          o.position.set(fx + lx - dx * 0.015, 0.05, fz + lz - dy * 0.015);
          o.rotation.set(0, yaw, 0);
          const s = 0.8 + r(161) * 0.6;
          o.scale.set(0.42 * s, 0.2 * s * (0.7 + r(162) * 0.8), 0.07);
          moss.push({ idx, m: mat(), cut: [wi], col: tone(new THREE.Color(P.mossHex), x, y, 163, 0.35) });
          o.position.set(fx + lx - dx * 0.1, 0.008, fz + lz - dy * 0.1);
          o.scale.set(0.3 * s, 0.03, 0.14 * s);
          moss.push({ idx, m: mat(), col: tone(new THREE.Color(P.mossHex), x, y, 164, 0.35) });
        }
        // Water seeping down the stone: dark wet streaks from the top course
        if (r(5) < P.damp * (wet ? 2.5 : 1)) {
          const [lx, lz] = lat((r(170) - 0.5) * 0.6);
          const len = 0.45 + r(171) * 0.5;
          o.position.set(fx + lx - dx * 0.012, wall.h - len / 2 - 0.02, fz + lz - dy * 0.012);
          o.rotation.set(0, yaw + Math.PI, 0);
          o.scale.set(0.12 + r(172) * 0.18, len, 1);
          streaks.push({ idx, m: mat(), cut: [wi] });
        }
        // Roots pushing through between the courses
        if (r(6) < P.roots) {
          const n = 1 + Math.floor(r(180) * 3);
          for (let k = 0; k < n; k++) {
            const [lx, lz] = lat((r(181 + k) - 0.5) * 0.7);
            o.position.set(fx + lx - dx * 0.03, wall.h - 0.02 - r(185 + k) * 0.15, fz + lz - dy * 0.03);
            o.rotation.set(0, yaw + Math.PI + (r(188 + k) - 0.5) * 0.5, 0);
            const s = 0.7 + r(190 + k) * 0.6;
            o.scale.set(r(193 + k) < 0.5 ? -s : s, s, s);
            roots.push({ idx, m: mat(), cut: [wi], col: tone(new THREE.Color(P.rootHex), x + k, y, 196, 0.3) });
          }
        }
        // Shackles: an iron ring and a short chain bolted to the wall
        if (r(7) < P.shackle) {
          const [lx, lz] = lat((r(200) - 0.5) * 0.5);
          for (let k = 0; k < 2; k++) {
            o.position.set(fx + lx + (k ? -dy * 0.16 : 0) - dx * 0.03, 0.55 - k * 0.04, fz + lz + (k ? dx * 0.16 : 0) - dy * 0.03);
            o.rotation.set(0.25, yaw, 0);
            o.scale.set(1, 1, 1);
            shackles.push({ idx, m: mat(), cut: [wi] });
          }
        }
      }

      // Puddles on damp floors: dark, glossy, catching torchlight
      if (P.puddle > 0 && rnd(x, y, depth, 300) < P.puddle * (nearWater(x, y) ? 3 : 1)) {
        o.position.set(x + (rnd(x, y, depth, 301) - 0.5) * 0.5, 0.004, y + (rnd(x, y, depth, 302) - 0.5) * 0.5);
        o.rotation.set(-Math.PI / 2, 0, rnd(x, y, depth, 303) * 6.28);
        const s = 0.18 + rnd(x, y, depth, 304) * 0.22;
        o.scale.set(s, s * (0.55 + rnd(x, y, depth, 305) * 0.4), 1);
        puddles.push({ idx, m: mat() });
      }

      // Cobwebs across inside corners (two walls meeting at right angles)
      for (let c = 0; c < 4; c++) {
        const [ax, ay] = DIRS[c];
        const [bx, by] = DIRS[(c + 1) % 4];
        if (!isWall(x + ax, y + ay) || !isWall(x + bx, y + by)) continue;
        if (rnd(x, y, depth, 400 + c) >= P.web) continue;
        const wa = wallAt.get((y + ay) * W + (x + ax));
        const wb = wallAt.get((y + by) * W + (x + bx));
        if (wa === undefined || wb === undefined) continue;
        const top = Math.min(walls[wa].h, walls[wb].h) - 0.04;
        // corner post where the two wall faces meet; local +x/+z point back along the faces into the room
        const cx = x + (ax + bx) * 0.5;
        const cz = y + (ay + by) * 0.5;
        o.position.set(cx - (ax + bx) * 0.01, top, cz - (ay + by) * 0.01);
        o.rotation.set(0, 0, 0);
        // pick the yaw mapping local (+x,+z) onto (-a, -b) as a pair
        const ux = -(ax + bx);
        const uz = -(ay + by);
        o.rotation.y = ux > 0 && uz > 0 ? 0 : ux < 0 && uz > 0 ? -Math.PI / 2 : ux < 0 && uz < 0 ? Math.PI : Math.PI / 2;
        const s = 0.6 + rnd(x, y, depth, 410 + c) * 0.55;
        o.scale.set(s, s, s);
        webs.push({ idx, m: mat(), cut: [wa, wb] });
      }
    }
  }

  // Moss and a stray capstone on wall tops near damp ground: read from above, the camera's main view of a wall
  if (P.moss > 0) {
    walls.forEach((w, wi) => {
      if (rnd(w.x, w.y, depth, 500) >= P.moss * 0.5) return;
      let openIdx = -1;
      for (const [dx, dy] of DIRS) {
        const t = typeAt(w.x + dx, w.y + dy);
        if (t !== null && t !== TileType.Wall && t !== TileType.DoorSecret && t !== TileType.Void) {
          openIdx = (w.y + dy) * W + (w.x + dx);
          break;
        }
      }
      if (openIdx < 0) return;
      o.position.set(w.x + (rnd(w.x, w.y, depth, 501) - 0.5) * 0.6, w.h + 0.072, w.y + (rnd(w.x, w.y, depth, 502) - 0.5) * 0.6);
      o.rotation.set(0, rnd(w.x, w.y, depth, 503) * 6.28, 0);
      const s = 0.8 + rnd(w.x, w.y, depth, 504) * 0.9;
      o.scale.set(0.36 * s, 0.035, 0.26 * s);
      moss.push({ idx: openIdx, m: mat(), cut: [wi], col: tone(new THREE.Color(P.mossHex), w.x, w.y, 505, 0.35) });
    });
  }

  const out: DetailInst[] = [];
  const add = (geo: THREE.BufferGeometry, material: THREE.Material, items: DetailItem[], shadow = false): void => {
    if (items.length === 0) {
      geo.dispose();
      const alpha = (material as THREE.MeshStandardMaterial).alphaMap;
      if (alpha?.userData.ownedByMaterial) alpha.dispose();
      material.dispose();
      return;
    }
    const inst = new CompactInstancedMesh(geo, material, items.length);
    inst.castShadow = shadow;
    inst.receiveShadow = true;
    inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const hidden = new THREE.Matrix4().makeScale(0.0001, 0.0001, 0.0001).setPosition(0, -10, 0);
    items.forEach((it, i) => {
      inst.setMatrixAt(i, hidden);
      if (it.col) inst.setColorAt(i, it.col);
    });
    out.push({ inst, items });
  };

  // DodecahedronGeometry(detail=0) is already non-indexed with flat face normals; omit flatShading so rubble
  // shares the instanced MeshStandardMaterial shader program with bones and moss.
  add(new THREE.DodecahedronGeometry(0.095, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0.02 }), rubble, false);
  add(new THREE.CapsuleGeometry(0.012, 0.11, 2, 5), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }), bones);
  add(new THREE.SphereGeometry(0.5, 10, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.97, metalness: 0 }), moss);
  {
    // seepage fades out toward its foot (alpha gradient)
    const g = new THREE.PlaneGeometry(1, 1);
    add(
      g,
      new THREE.MeshStandardMaterial({
        color: 0x06080a,
        transparent: true,
        opacity: 0.42,
        roughness: 0.25,
        metalness: 0.1,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        alphaMap: (() => {
          if (typeof document === 'undefined') return null;
          try {
            // one per floor: freed with the material (scene.ts disposeMaterial)
            const t = seepAlpha();
            if (t) t.userData.ownedByMaterial = true;
            return t;
          } catch {
            return null; // stub canvas (tests)
          }
        })(),
      }),
      streaks
    );
  }
  add(
    new THREE.CircleGeometry(1, 18),
    new THREE.MeshStandardMaterial({
      color: 0x1c2328,
      transparent: true,
      opacity: 0.38,
      roughness: 0.08,
      metalness: 0.1,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
    puddles
  );
  add(rootGeometry(), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), roots, false);
  {
    const g = new THREE.BufferGeometry();
    // a sagging sheet between the two wall faces and down the corner post
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0.5, 0, 0, 0, 0, 0.5, 0, -0.5, 0]), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([1, 0.5, 0.5, 1, 0, 0]), 2));
    g.computeVertexNormals();
    const tex = getWebTexture();
    add(
      g,
      new THREE.MeshStandardMaterial({
        color: 0xd6d9dc,
        map: tex,
        transparent: true,
        opacity: tex ? 0.55 : 0.12,
        side: THREE.DoubleSide,
        // a flat sheet has no back half to sort behind its front: two passes would only rebuild the program twice a frame
        forceSinglePass: true,
        depthWrite: false,
        roughness: 1,
      }),
      webs
    );
  }
  add(new THREE.TorusGeometry(0.05, 0.011, 6, 14), new THREE.MeshStandardMaterial({ color: 0x4a3e36, roughness: 0.55, metalness: 0.7 }), shackles);
  return out;
}
