import * as THREE from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BevelBox, SmoothCylinder, SmoothSphere, sharedMat } from './modelKit';

/**
 * Treasure chest and mimic, built once and shared by the floor prop (models.createChestMesh) and the Mimic monster
 * (monsterModels.mimic), so a dormant mimic is the same chest down to the rivet.
 *
 * Construction (front is +z, floor is y = 0, footprint 0.63 × 0.43 like the old chest):
 * - a hollow body of planks: three boards a side over a bottom board, so the open chest shows its inside
 * - a hollow coopered lid: five curved staves between two solid end caps over a rail frame, hinged on rear knuckles
 * - dark iron corner angles, straps that follow the lid's curve, rivets; a weathered bronze lock plate and hasp
 * The lid is one group pivoting on the hinge axis: closed, half open and open are the same geometry at different
 * angles. Static parts are merged per material, so the whole chest is about eight draw calls.
 */

export const CHEST_W = 0.6;
export const CHEST_D = 0.4;
const WALL = 0.032;
const BASE_Y = 0.035;
export const CHEST_RIM_Y = 0.3;
const LID_W = CHEST_W + 0.012;
const LID_D = CHEST_D + 0.012;
const RAIL_H = 0.03;
const RISE = 0.1;
const STAVE_T = 0.022;
const CAP_T = 0.024;
const STRAP_X = 0.185;
/** Hinge axis: on the body's top back edge, just behind the back boards. */
export const CHEST_HINGE: [number, number] = [CHEST_RIM_Y, -CHEST_D / 2 - 0.006];
/** Resting angle of an opened lid (about 104°, leaning back on its hinges). */
export const CHEST_LID_OPEN = -1.82;
/** A wakened mimic's jaw at rest. */
export const MIMIC_JAW_OPEN = -0.82;

// the lid arch: chord LID_D across the rails, RISE high
const ARCH_R = (LID_D * LID_D / 4 + RISE * RISE) / (2 * RISE);
const ARCH_HALF = Math.asin(LID_D / 2 / ARCH_R);
const LID_ZC = 0.006 + CHEST_D / 2; // lid centre, measured forward from the hinge
const ARCH_CY = RAIL_H + RISE - ARCH_R; // arch circle centre height in lid space

// ---------- lid opening: creak loose, swing with weight, knock against the stop, settle ----------

const CRACK = 0.16;
const SWING = 0.4;
const SETTLE = 0.5;
export const CHEST_OPEN_DURATION = CRACK + SWING + SETTLE;
/** When the lid has cracked open far enough for light and glints to spill out. */
export const CHEST_GLINT_AT = CRACK + 0.05;

/** Lid angle (radians, 0 shut) t seconds into the opening. */
export function chestLidAngle(t: number): number {
  if (t <= 0) return 0;
  const crackTo = -0.06;
  if (t < CRACK) {
    const p = t / CRACK;
    // stuck, then gives: a slow lift with a small hitch
    return crackTo * (p * p * (3 - 2 * p)) + Math.sin(p * Math.PI) * -0.012;
  }
  const over = -0.07; // past the stop before springing back
  if (t < CRACK + SWING) {
    const p = (t - CRACK) / SWING;
    // heavy oak: slow off the mark, then gravity carries it past upright into the stop (still moving when it lands)
    const e = p * p * (2 - p);
    return crackTo + (CHEST_LID_OPEN + over - crackTo) * e;
  }
  const s = t - CRACK - SWING;
  if (s >= SETTLE) return CHEST_LID_OPEN;
  // damped rebound off the hinge stop
  return CHEST_LID_OPEN + over * Math.exp(-7 * s) * Math.cos(s * 19);
}

// ---------- materials ----------

let grainTex: { map: THREE.DataTexture; normal: THREE.DataTexture } | null = null;

/** Periodic value noise in [0,1) built from integer-frequency sines, so the texture tiles. */
function wave(u: number, v: number, seed: number): number {
  const TAU = Math.PI * 2;
  return (
    Math.sin(TAU * (u * 2 + seed * 0.37) + Math.sin(TAU * (v * 1 + seed)) * 1.3) * 0.5 +
    Math.sin(TAU * (u * 5 + v * 1 + seed * 1.7)) * 0.3 +
    Math.sin(TAU * (u * 11 - v * 2 + seed * 2.3)) * 0.2
  );
}

/**
 * Aged oak grain, generated (no DOM, so the model also builds in tests): grain lines run along u, which the builder
 * lays along each board's length; boards sample different v bands, so each comes out a slightly different tone. A
 * scatter of scratches and dents goes into both the colour and the bump.
 */
function woodGrain(): { map: THREE.DataTexture; normal: THREE.DataTexture } {
  if (grainTex) return grainTex;
  const W = 256, H = 256;
  const col = new Uint8Array(W * H * 4);
  const normal = new Uint8Array(W * H * 4);
  const height = new Float32Array(W * H);
  const tone = new Float32Array(W * H);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // knots: pinch the grain round a few points
  const knots = Array.from({ length: 5 }, () => ({ u: rnd(), v: rnd(), r: 0.025 + rnd() * 0.03 }));
  // fibre streaks: a random value per row, softened, so grain is irregular rather than ruled
  const rows = new Float32Array(H);
  for (let y = 0; y < H; y++) rows[y] = rnd();
  for (let pass = 0; pass < 2; pass++) for (let y = 0; y < H; y++) rows[y] = (rows[y] * 2 + rows[(y + 1) % H] + rows[(y + H - 1) % H]) / 4;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const u = x / W, v = y / H;
      let warp = wave(u, v, 1) * 0.006 + wave(u * 0.5, v, 4) * 0.004;
      let knotDark = 0;
      for (const k of knots) {
        let du = u - k.u, dv = v - k.v;
        du -= Math.round(du); dv -= Math.round(dv);
        const d = Math.hypot(du * 0.45, dv);
        if (d < k.r * 3) {
          const f = Math.max(0, 1 - d / (k.r * 3));
          warp += (dv >= 0 ? 1 : -1) * f * f * k.r * 0.7;
          if (d < k.r * 0.45) knotDark = Math.max(knotDark, 1 - d / (k.r * 0.45));
        }
      }
      const vv = v + warp;
      const fibre = rows[((Math.floor(vv * H) % H) + H) % H];
      const line = Math.pow(Math.abs(Math.sin(vv * 19 * Math.PI + fibre * 2.2)), 14); // sparse dark late-wood lines
      // board tone: slow variation down v, so boards cut from different bands differ
      const band = Math.sin(Math.PI * 2 * v * 3 + 0.7) * 0.5 + Math.sin(Math.PI * 2 * v * 7 + 2.1) * 0.25;
      const speck = rnd();
      const t = 0.8 + band * 0.07 + (fibre - 0.5) * 0.22 - line * 0.13 - knotDark * 0.3 + (speck - 0.5) * 0.04;
      tone[y * W + x] = t;
      height[y * W + x] = 0.6 + (fibre - 0.5) * 0.3 - line * 0.25 - knotDark * 0.2 + (speck - 0.5) * 0.05;
    }
  }
  // scratches and nicks: short lines at shallow angles; most are pale (bare wood), a few grimy
  for (let i = 0; i < 46; i++) {
    const x0 = rnd() * W, y0 = rnd() * H, len = 8 + rnd() * 40, ang = (rnd() - 0.5) * 0.9;
    const pale = rnd() < 0.7;
    for (let s = 0; s < len; s++) {
      const x = Math.floor(x0 + Math.cos(ang) * s + W) % W, y = Math.floor(y0 + Math.sin(ang) * s + H) % H;
      const k = y * W + x;
      tone[k] += pale ? 0.1 : -0.1;
      height[k] -= 0.18;
    }
  }
  for (let y = 0; y < H; y++) {
    const yPrev = ((y + H - 1) & (H - 1)) * W;
    const yCurr = y * W;
    const yNext = ((y + 1) & (H - 1)) * W;
    for (let x = 0; x < W; x++) {
      const i = yCurr + x;
      const o = i * 4;
      const t = tone[i] < 0 ? 0 : tone[i] > 1 ? 1 : tone[i];
      // warm, slightly desaturated oak: the material colour tints it further
      col[o] = (255 * t + 0.5) | 0;
      col[o + 1] = (255 * t * 0.93 + 0.5) | 0;
      col[o + 2] = (255 * t * 0.84 + 0.5) | 0;
      col[o + 3] = 255;
      // Tangent-space normal map derived from the grain height field so chests share the
      // standard (map + normalMap) PBR shader program instead of compiling a unique bumpMap program.
      const xPrev = (x + W - 1) & (W - 1);
      const xNext = (x + 1) & (W - 1);
      const dx = (height[yCurr + xPrev] - height[yCurr + xNext]) * 2.2;
      const dy = (height[yPrev + x] - height[yNext + x]) * 2.2;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + 1.0);
      normal[o] = ((dx * invLen * 0.5 + 0.5) * 255 + 0.5) | 0;
      normal[o + 1] = ((dy * invLen * 0.5 + 0.5) * 255 + 0.5) | 0;
      normal[o + 2] = ((invLen * 0.5 + 0.5) * 255 + 0.5) | 0;
      normal[o + 3] = 255;
    }
  }
  const make = (data: Uint8Array, srgb: boolean) => {
    const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.anisotropy = 4;
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };
  grainTex = { map: make(col, true), normal: make(normal, false) };
  return grainTex;
}

function chestMats() {
  const tex = woodGrain();
  return {
    oak: sharedMat('chest_oak', () => new THREE.MeshStandardMaterial({ color: 0x86684a, map: tex.map, normalMap: tex.normal, normalScale: new THREE.Vector2(0.55, 0.55), roughness: 0.82 })),
    darkOak: sharedMat('chest_oak_dark', () => new THREE.MeshStandardMaterial({ color: 0x4e3a28, map: tex.map, normalMap: tex.normal, normalScale: new THREE.Vector2(0.45, 0.45), roughness: 0.9 })),
    // forged iron, blackened and dull: enough metalness to catch a torch, rough enough not to shine
    iron: sharedMat('chest_iron', () => new THREE.MeshStandardMaterial({ color: 0x55565a, metalness: 0.6, roughness: 0.5 })),
    // weathered bronze, not polished gold
    bronze: sharedMat('chest_bronze', () => new THREE.MeshStandardMaterial({ color: 0x96784a, metalness: 0.68, roughness: 0.42 })),
    hole: sharedMat('chest_keyhole', () => new THREE.MeshBasicMaterial({ color: 0x0a0806 })),
  };
}

function mimicMats() {
  return {
    flesh: sharedMat('mimic_flesh', () => new THREE.MeshStandardMaterial({ color: 0x3a0d14, roughness: 0.4 })),
    gum: sharedMat('mimic_gum', () => new THREE.MeshStandardMaterial({ color: 0x7a2630, roughness: 0.34 })),
    tongue: sharedMat('mimic_tongue2', () => new THREE.MeshStandardMaterial({ color: 0x8e2a36, roughness: 0.3 })),
    tooth: sharedMat('mimic_tooth', () => new THREE.MeshStandardMaterial({ color: 0xd2c49e, roughness: 0.45 })),
    eye: sharedMat('mimic_eye', () => new THREE.MeshStandardMaterial({ color: 0xff5a3c, emissive: 0xd8301c, emissiveIntensity: 1.3, roughness: 0.3 })),
  };
}

// ---------- geometry helpers ----------

/** Board UVs: u along the grain axis, v across it, scaled to the texture, offset per board for its own tone. */
function boardUV(geo: THREE.BufferGeometry, grain: 'x' | 'z', seed: number): THREE.BufferGeometry {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const nor = geo.attributes.normal as THREE.BufferAttribute;
  const uv = new Float32Array(pos.count * 2);
  const ou = (seed * 0.618) % 1, ov = (seed * 0.371) % 1;
  for (let i = 0; i < pos.count; i++) {
    const p = [pos.getX(i), pos.getY(i), pos.getZ(i)];
    const n = [Math.abs(nor.getX(i)), Math.abs(nor.getY(i)), Math.abs(nor.getZ(i))];
    const ga = grain === 'x' ? 0 : 2;
    const other = grain === 'x' ? 2 : 0;
    // across-grain coordinate: whichever of the remaining two axes the face spans
    const across = n[1] >= n[other] ? p[other] : p[1];
    uv[i * 2] = p[ga] / 0.62 + ou;
    uv[i * 2 + 1] = across / 0.26 + ov;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}

/** A board: a bevelled box with its UVs baked in world-like units (position applied to the geometry). */
function board(mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, grain: 'x' | 'z', seed: number): THREE.Mesh {
  const geo = new BevelBox(w, h, d);
  geo.translate(x, y, z);
  return mesh(boardUV(geo, grain, seed), mat);
}

/** Lid-space point on the arch at angle a (0 = top), radius r: [z, y]. */
function archPt(a: number, r: number): [number, number] {
  return [LID_ZC + Math.sin(a) * r, ARCH_CY + Math.cos(a) * r];
}

/**
 * A curved band between radii r0 and r1, angles a0..a1 (0 = top), extruded `len` along x and centred on x0. Shape x
 * is lid z, shape y is lid y; the extrusion runs along x after the turn.
 */
function arcBand(a0: number, a1: number, r0: number, r1: number, len: number, x0: number, bevel: number): THREE.BufferGeometry {
  const steps = Math.max(3, Math.ceil((a1 - a0) / 0.07));
  const shape = new THREE.Shape();
  // a small bevel always: with none, the extruder here left the band's flat faces out
  bevel = Math.max(bevel, 0.0008);
  const ins = bevel; // the bevel grows the outline outward: start that much inside
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ins / r1 + ((a1 - a0 - (2 * ins) / r1) * i) / steps;
    const [z, y] = archPt(a, r1 - ins);
    if (i === 0) shape.moveTo(z, y); else shape.lineTo(z, y);
  }
  for (let i = steps; i >= 0; i--) {
    const a = a0 + ins / r0 + ((a1 - a0 - (2 * ins) / r0) * i) / steps;
    const [z, y] = archPt(a, r0 + ins);
    shape.lineTo(z, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.001, len - 2 * bevel),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 1,
    curveSegments: 1,
  });
  geo.translate(0, 0, -(len - 2 * bevel) / 2);
  geo.rotateY(-Math.PI / 2); // shape x → z, extrusion → x
  geo.translate(x0, 0, 0);
  return smoothArc(geo);
}

/** Smooth the curved faces, keep the bevels crisp; then index-free for merging. */
function smoothArc(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  geo.deleteAttribute('uv');
  const out = toCreasedNormals(geo, 0.6);
  geo.dispose();
  return out;
}

/** An end cap: the arch segment plus the rail strip under it, a solid board `thick` wide across x. */
function endCapGeo(thick: number, x0: number): THREE.BufferGeometry {
  const bev = 0.004;
  const shape = new THREE.Shape();
  const z0 = LID_ZC - LID_D / 2 + bev, z1 = LID_ZC + LID_D / 2 - bev;
  shape.moveTo(z0, bev);
  shape.lineTo(z1, bev);
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const a = ARCH_HALF - (2 * ARCH_HALF * i) / steps;
    const [z, y] = archPt(a, ARCH_R - bev);
    shape.lineTo(Math.min(z1, Math.max(z0, z)), Math.max(RAIL_H, y));
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thick - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 1, curveSegments: 1 });
  geo.translate(0, 0, -(thick - 2 * bev) / 2);
  geo.rotateY(-Math.PI / 2);
  geo.translate(x0, 0, 0);
  return toCreasedNormals(geo, 0.6);
}

/** Small domed rivet heads, oriented along an axis (+z by default). */
const rivetGeo = () => new THREE.SphereGeometry(0.0065, 7, 3, 0, Math.PI * 2, 0, Math.PI / 2);
function rivet(mat: THREE.Material, x: number, y: number, z: number, face: 'x+' | 'x-' | 'z+' | 'z-' | 'y+'): THREE.Mesh {
  const m = new THREE.Mesh(rivetGeo(), mat);
  m.position.set(x, y, z);
  if (face === 'z+') m.rotation.x = Math.PI / 2;
  else if (face === 'z-') m.rotation.x = -Math.PI / 2;
  else if (face === 'x+') m.rotation.z = -Math.PI / 2;
  else if (face === 'x-') m.rotation.z = Math.PI / 2;
  return m;
}

/** Merge a group's direct static meshes per material, keeping groups and anything tagged. */
function mergeGroup(g: THREE.Group): void {
  const byMat = new Map<THREE.Material, THREE.Mesh[]>();
  for (const c of g.children) {
    const m = c as THREE.Mesh;
    if (!m.isMesh || m.children.length || Object.keys(m.userData).length || Array.isArray(m.material)) continue;
    (byMat.get(m.material) ?? byMat.set(m.material, []).get(m.material)!).push(m);
  }
  for (const [mat, list] of byMat) {
    if (list.length < 2) continue;
    const geos = list.map((m) => {
      m.updateMatrix();
      let geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      for (const name of Object.keys(geo.attributes)) if (name !== 'position' && name !== 'normal' && name !== 'uv') geo.deleteAttribute(name);
      if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
      geo.applyMatrix4(m.matrix);
      return geo;
    });
    const merged = mergeBuffers(geos);
    for (const m of list) { g.remove(m); m.geometry.dispose(); }
    for (const geo of geos) geo.dispose();
    const out = new THREE.Mesh(merged, mat);
    out.castShadow = true;
    out.receiveShadow = true;
    g.add(out);
  }
}

function mergeBuffers(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let n = 0;
  for (const geo of geos) n += geo.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let o = 0;
  for (const geo of geos) {
    const c = geo.attributes.position.count;
    pos.set(geo.attributes.position.array as Float32Array, o * 3);
    nor.set(geo.attributes.normal.array as Float32Array, o * 3);
    uv.set(geo.attributes.uv.array as Float32Array, o * 2);
    o += c;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.computeBoundingSphere();
  return out;
}

// ---------- the chest ----------

export interface ChestParts {
  root: THREE.Group;
  /** Pivots on the hinge axis; rotation.x is the opening angle (0 shut, negative opens). */
  lid: THREE.Group;
}

/** Build a chest; `mouth` adds a wakened mimic's gums, teeth, tongue and eyes inside the body and lid. */
export function buildChest(opts: { mouth?: boolean; eyeMat?: THREE.Material } = {}): ChestParts {
  const M = chestMats();
  const root = new THREE.Group();
  root.name = 'chest';
  const body = new THREE.Group();
  const hw = CHEST_W / 2, hd = CHEST_D / 2;
  const h = CHEST_RIM_Y - BASE_Y;
  let seed = 1;

  // plinth: a dark skirt the body sits on, with squat corner feet
  body.add(board(M.darkOak, CHEST_W + 0.03, 0.026, CHEST_D + 0.03, 0, 0.022, 0, 'x', seed++));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) body.add(board(M.darkOak, 0.075, 0.03, 0.075, sx * (hw - 0.02), 0.015, sz * (hd - 0.02), 'x', seed++));

  // bottom board and three boards to each wall; front/back run the full width, the ends sit between them
  body.add(board(M.darkOak, CHEST_W - 2 * WALL, 0.022, CHEST_D - 2 * WALL, 0, BASE_Y + 0.011, 0, 'x', seed++));
  const rows = 3, gap = 0.003, bh = (h - gap * (rows - 1)) / rows;
  for (let r = 0; r < rows; r++) {
    const y = BASE_Y + bh / 2 + r * (bh + gap);
    for (const sz of [-1, 1]) body.add(board(M.oak, CHEST_W, bh, WALL, 0, y, sz * (hd - WALL / 2), 'x', seed++));
    for (const sx of [-1, 1]) body.add(board(M.oak, WALL, bh, CHEST_D - 2 * WALL + 0.002, sx * (hw - WALL / 2), y, 0, 'z', seed++));
  }

  // iron corner angles, riveted
  const plate = 0.004, cw = 0.05;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    body.add(mesh(new BevelBox(cw, h + 0.004, plate), M.iron, sx * (hw - cw / 2 + 0.002), BASE_Y + h / 2, sz * (hd + plate / 2)));
    body.add(mesh(new BevelBox(plate, h + 0.004, cw), M.iron, sx * (hw + plate / 2), BASE_Y + h / 2, sz * (hd - cw / 2 + 0.002)));
    for (const ry of [0.07, 0.165, 0.26]) {
      body.add(rivet(M.iron, sx * (hw - cw / 2 + 0.006), ry, sz * (hd + plate), sz > 0 ? 'z+' : 'z-'));
      body.add(rivet(M.iron, sx * (hw + plate), ry, sz * (hd - cw / 2 + 0.006), sx > 0 ? 'x+' : 'x-'));
    }
  }
  // two straps down the front and back, in line with the lid's straps and hinges
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    body.add(mesh(new BevelBox(0.032, h, plate), M.iron, sx * STRAP_X, BASE_Y + h / 2, sz * (hd + plate / 2)));
    for (const ry of [0.075, 0.17]) body.add(rivet(M.iron, sx * STRAP_X, ry, sz * (hd + plate), sz > 0 ? 'z+' : 'z-'));
  }
  // a thin iron band along the top edge of the front, which the hasp closes onto
  body.add(mesh(new BevelBox(CHEST_W - 0.1, 0.014, plate), M.iron, 0, CHEST_RIM_Y - 0.009, hd + plate / 2));

  // lock: a bronze escutcheon with a keyhole, and the staple the hasp drops over
  const lockY = 0.238;
  body.add(mesh(new BevelBox(0.082, 0.088, 0.008), M.bronze, 0, lockY, hd + 0.006));
  body.add(mesh(new SmoothCylinder(0.041, 0.041, 0.008, 18, 1, false, -Math.PI / 2, Math.PI), M.bronze, 0, lockY - 0.044, hd + 0.006));
  body.children[body.children.length - 1].rotation.x = Math.PI / 2;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) body.add(rivet(M.bronze, sx * 0.03, lockY + sy * 0.033, hd + 0.01, 'z+'));
  body.add(mesh(new SmoothCylinder(0.009, 0.009, 0.004, 10), M.hole, 0, lockY - 0.01, hd + 0.0105));
  body.children[body.children.length - 1].rotation.x = Math.PI / 2;
  body.add(mesh(new THREE.BoxGeometry(0.007, 0.02, 0.004), M.hole, 0, lockY - 0.024, hd + 0.0105));
  body.add(mesh(new BevelBox(0.012, 0.022, 0.016), M.iron, 0, CHEST_RIM_Y - 0.026, hd + 0.014));

  // hinge leaves on the back and the outer knuckles round the axis
  const [hy, hz] = CHEST_HINGE;
  for (const sx of [-1, 1]) {
    body.add(mesh(new BevelBox(0.05, 0.07, plate), M.iron, sx * STRAP_X, hy - 0.036, -hd - plate / 2 - 0.001));
    for (const dx of [-0.022, 0.022]) {
      const k = mesh(new SmoothCylinder(0.0105, 0.0105, 0.018, 10), M.iron, sx * STRAP_X + dx, hy, hz);
      k.rotation.z = Math.PI / 2;
      body.add(k);
    }
    body.add(rivet(M.iron, sx * STRAP_X, hy - 0.05, -hd - plate - 0.001, 'z-'));
  }

  // ---------- lid ----------
  const lid = new THREE.Group();
  lid.name = 'chestLid';
  lid.position.set(0, hy, hz);
  const inner = LID_W - 2 * CAP_T;
  // rail frame under the arch (front and back)
  for (const zf of [LID_ZC - LID_D / 2 + WALL / 2, LID_ZC + LID_D / 2 - WALL / 2]) lid.add(board(M.oak, inner + 0.002, RAIL_H, WALL, 0, RAIL_H / 2, zf, 'x', seed++));
  // five staves across the arch
  const staves = 5, sgap = 0.0035 / ARCH_R;
  for (let i = 0; i < staves; i++) {
    const a0 = -ARCH_HALF + (2 * ARCH_HALF * i) / staves + sgap / 2;
    const a1 = -ARCH_HALF + (2 * ARCH_HALF * (i + 1)) / staves - sgap / 2;
    const geo = arcBand(a0, a1, ARCH_R - STAVE_T, ARCH_R, inner + 0.004, 0, 0.003);
    lid.add(mesh(boardUV(geo, 'x', seed++), M.oak));
  }
  // solid end caps, and an iron rim round each one's curve
  for (const sx of [-1, 1]) {
    lid.add(mesh(boardUV(endCapGeo(CAP_T, sx * (LID_W / 2 - CAP_T / 2)), 'z', seed++), M.oak));
    lid.add(mesh(arcBand(-ARCH_HALF - 0.02, ARCH_HALF + 0.02, ARCH_R - 0.03, ARCH_R + 0.004, plate + 0.002, sx * (LID_W / 2 + 0.001), 0), M.iron));
    for (const a of [-0.6, 0, 0.6].map((f) => f * ARCH_HALF)) {
      const [z, y] = archPt(a, ARCH_R - 0.015);
      lid.add(rivet(M.iron, sx * (LID_W / 2 + 0.004), y, z, sx > 0 ? 'x+' : 'x-'));
    }
    // corner angles on the lid's four bottom corners
    for (const zf of [LID_ZC - LID_D / 2 - plate / 2, LID_ZC + LID_D / 2 + plate / 2]) lid.add(mesh(new BevelBox(0.05, RAIL_H + 0.004, plate), M.iron, sx * (LID_W / 2 - 0.023), RAIL_H / 2, zf));
  }
  // straps over the arch, hugging it, carried down the front rail and back to the knuckles
  for (const sx of [-1, 1]) {
    lid.add(mesh(arcBand(-ARCH_HALF - 0.015, ARCH_HALF + 0.015, ARCH_R - 0.001, ARCH_R + 0.0045, 0.032, sx * STRAP_X, 0), M.iron));
    lid.add(mesh(new BevelBox(0.032, RAIL_H + 0.004, plate), M.iron, sx * STRAP_X, RAIL_H / 2, LID_ZC + LID_D / 2 + plate / 2));
    lid.add(mesh(new BevelBox(0.032, RAIL_H + 0.004, plate), M.iron, sx * STRAP_X, RAIL_H / 2, LID_ZC - LID_D / 2 - plate / 2));
    const k = mesh(new SmoothCylinder(0.0105, 0.0105, 0.024, 10), M.iron, sx * STRAP_X, 0, 0);
    k.rotation.z = Math.PI / 2;
    lid.add(k);
    // the leaf joining the knuckle to the strap
    lid.add(mesh(new BevelBox(0.024, plate, 0.014), M.iron, sx * STRAP_X, 0.004, 0.006));
    for (const a of [-0.75, -0.25, 0.25, 0.75].map((f) => f * ARCH_HALF)) {
      const [z, y] = archPt(a, ARCH_R + 0.0045);
      const r = rivet(M.iron, sx * STRAP_X, y, z, 'y+');
      r.rotation.x = a;
      lid.add(r);
    }
  }
  // hasp: a bronze tongue hanging off the front rail over the staple
  const front = LID_ZC + LID_D / 2;
  lid.add(mesh(new BevelBox(0.034, 0.064, 0.006), M.bronze, 0, RAIL_H - 0.03, front + 0.007));
  lid.add(mesh(new BevelBox(0.014, 0.012, 0.007), M.hole, 0, -0.026, front + 0.0075));
  lid.add(rivet(M.bronze, 0, RAIL_H - 0.01, front + 0.01, 'z+'));

  if (opts.mouth) addMouth(body, lid, opts.eyeMat);

  mergeGroup(body);
  mergeGroup(lid);
  root.add(body, lid);
  root.userData.chestLid = lid;
  return { root, lid };
}

/** A wakened mimic's insides: wet flesh lining, gum ridges with crooked teeth, a lolling tongue, eyes in the lid. */
function addMouth(body: THREE.Group, lid: THREE.Group, eyeMat?: THREE.Material): void {
  const F = mimicMats();
  const hw = CHEST_W / 2 - WALL, hd = CHEST_D / 2 - WALL;
  let seed = 3;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const blob = (mat: THREE.Material, r: number, x: number, y: number, z: number, s: [number, number, number], g: THREE.Group, rx = 0) => {
    const m = mesh(new SmoothSphere(r, 14, 10), mat, x, y, z);
    m.scale.set(...s);
    m.rotation.x = rx;
    g.add(m);
    return m;
  };
  // body: a swollen fleshy floor filling the box
  blob(F.flesh, 0.2, 0, 0.13, 0, [hw / 0.2, 0.42, hd / 0.2], body);
  // lower gums along the front and ends, just inside the rim
  const gumR = 0.02, gy = CHEST_RIM_Y - 0.012;
  const g1 = mesh(new SmoothCylinder(gumR, gumR, hw * 2 - 0.01, 10), F.gum, 0, gy, hd - 0.012);
  g1.rotation.z = Math.PI / 2;
  g1.scale.set(1, 1, 0.8);
  body.add(g1);
  for (const sx of [-1, 1]) {
    const g2 = mesh(new SmoothCylinder(gumR, gumR, hd * 1.7, 10), F.gum, sx * (hw - 0.012), gy, 0.01);
    g2.rotation.x = Math.PI / 2;
    body.add(g2);
  }
  const fang = (g: THREE.Group, x: number, y: number, z: number, len: number, r: number, down: boolean, lean = 0) => {
    const c = mesh(new THREE.ConeGeometry(r, len, 6), F.tooth, x, y + (down ? -len / 2 : len / 2), z);
    if (down) c.rotation.x = Math.PI;
    c.rotation.z = lean;
    g.add(c);
    const root = mesh(new THREE.SphereGeometry(r * 1.7, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), F.gum, x, y, z);
    root.scale.set(1, 0.6, 1);
    g.add(root);
  };
  // lower teeth: a crooked row along the front, bigger fangs toward the corners, a few along the ends
  for (let i = 0; i < 9; i++) {
    if (i === 4) continue; // the tongue lolls out here
    const x = -hw + 0.03 + (i * (hw * 2 - 0.06)) / 8;
    const big = i === 0 || i === 8 || i === 3 || i === 5;
    fang(body, x, gy + 0.008, hd - 0.012, big ? 0.07 : 0.04 + rnd() * 0.018, big ? 0.016 : 0.011, false, (rnd() - 0.5) * 0.3);
  }
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) fang(body, sx * (hw - 0.012), gy + 0.008, -0.09 + i * 0.09, 0.035 + rnd() * 0.015, 0.01, false, sx * 0.15);
  // tongue: thick at the root, lolling over the front lip; overlapping ellipsoids laid along a curve read as one
  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.01, 0.2, -0.09), new THREE.Vector3(0.015, 0.25, 0.0), new THREE.Vector3(0.02, 0.3, 0.1),
    new THREE.Vector3(0.02, 0.322, 0.185), new THREE.Vector3(0.025, 0.3, 0.225), new THREE.Vector3(0.03, 0.255, 0.235),
  ]);
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = path.getPointAt(t), tan = path.getTangentAt(t);
    const r = 0.085 - 0.045 * t;
    const m = mesh(new THREE.SphereGeometry(r, 12, 8), F.tongue, p.x, p.y, p.z);
    m.scale.set(1, 0.38, 0.9);
    m.rotation.x = -Math.atan2(tan.y, tan.z);
    body.add(m);
  }

  // lid: flesh lining the hollow, an upper gum ridge on the front rail, teeth hanging from it, eyes deep inside
  // a flattened lining: its underside shows below the rails, its edges stay inside the staves
  blob(F.flesh, 0.2, 0, 0.058, LID_ZC, [(LID_W / 2 - CAP_T) / 0.2, 0.22, 0.15 / 0.2], lid);
  const front = LID_ZC + LID_D / 2 - WALL - 0.01;
  const ug = mesh(new SmoothCylinder(gumR, gumR, LID_W - 2 * CAP_T - 0.01, 10), F.gum, 0, 0.004, front);
  ug.rotation.z = Math.PI / 2;
  lid.add(ug);
  for (const sx of [-1, 1]) {
    const sg = mesh(new SmoothCylinder(gumR * 0.9, gumR * 0.9, LID_D * 0.75, 10), F.gum, sx * (LID_W / 2 - CAP_T - 0.01), 0.004, LID_ZC + 0.02);
    sg.rotation.x = Math.PI / 2;
    lid.add(sg);
  }
  for (let i = 0; i < 8; i++) {
    const x = -hw + 0.05 + (i * (hw * 2 - 0.1)) / 7;
    const big = i === 1 || i === 6;
    fang(lid, x, -0.004, front + 0.004, big ? 0.075 : 0.042 + rnd() * 0.02, big ? 0.016 : 0.011, true, (rnd() - 0.5) * 0.3);
  }
  const eye = eyeMat ?? F.eye;
  for (const sx of [-1, 1]) {
    // a puffy socket in the lining's underside, the eye bulging out of it
    blob(F.gum, 0.03, sx * 0.1, 0.03, LID_ZC - 0.03, [1.25, 0.7, 1.1], lid);
    blob(eye as THREE.Material, 0.021, sx * 0.1, 0.016, LID_ZC - 0.026, [1, 0.85, 1], lid);
  }
}
