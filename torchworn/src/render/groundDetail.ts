import * as THREE from 'three';
import { TileType, type DungeonFloor, type RegionId } from '../core/types';
import { CompactInstancedMesh } from './compactInstances';

/**
 * Ground detail for the regions above the Ashen Sanctum, at the same density and finish as its volcanic fissures
 * (render/volcanic.ts): one instanced decal mesh per floor over a 2×2 hand-drawn atlas (albedo + alpha, and an
 * emissive layer for the few marks that glow), placed from a hash of the tile so every viewer sees the same floor.
 *
 *   - Sunken Cisterns: algae with faint bioluminescent flecks, water seeping out from the wall foot, mossy cracks,
 *     drain grates out in the rooms.
 *   - Iron Gaol: rust bleeding from the walls, chain scrapes, impact cracks, old stains.
 *   - Crystal Warren: glowing crystal veins running out of the walls and crystal outcrops, shard glints, mineral
 *     cracks, gravel.
 *   - Gilded Underhold: worn gold rune circles in room centres, gold-filled (kintsugi) cracks, inlay, soot.
 *
 * Placement leans on what is around a tile: marks gather along the wall foot (and the region's feature tiles,
 * water or crystal), pointing away from it, and thin out in the open. Never two side by side.
 * Instance colour: r = visibility, g = glow strength, b = atlas cell (0, 1/3, 2/3, 1), the fissure layout, so the
 * scene drives both layers with the same code.
 */

export interface GroundDetailSpot {
  idx: number;
  x: number;
  z: number;
  angle: number;
  len: number;
  width: number;
  heat: number;
  variant: number;
}

export interface GroundDetailItem {
  idx: number;
  m: THREE.Matrix4;
  col: THREE.Color;
}

const GROUND = new Set<TileType>([TileType.Floor, TileType.Embers, TileType.Grass, TileType.TrapHidden, TileType.TrapRevealed, TileType.TrapTriggered, TileType.PressurePlate]);

/** Regions with a ground-detail layer (the halls have fissures instead). */
export const GROUND_DETAIL_REGIONS: readonly RegionId[] = ['sewers', 'prison', 'caves', 'metropolis'];

/** Tiles whose light pools on the stone around them, and its colour (lava is handled by volcanic.ts). */
export const FEATURE_GLOW: Partial<Record<RegionId, { type: TileType; hex: number; radius: number; strength: number }>> = {
  caves: { type: TileType.Crystal, hex: 0x7fb6ff, radius: 3.2, strength: 1.4 },
  sewers: { type: TileType.Water, hex: 0x5fc9b8, radius: 1.8, strength: 0.45 },
};

function hash(x: number, y: number, seed: number, salt: number): number {
  let h = (x * 374761393 + y * 668265263 + seed * 2246822519 + salt * 3266489917) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Steps from each ground tile to the nearest tile passing `isSource` (up to `max`; 255 beyond). */
export function distanceFrom(floor: DungeonFloor, isSource: (t: TileType) => boolean, max = 4): Uint8Array {
  const { width: W, height: H, tiles } = floor;
  const dist = new Uint8Array(W * H).fill(255);
  let frontier: number[] = [];
  for (let i = 0; i < tiles.length; i++) if (isSource(tiles[i].type)) { dist[i] = 0; frontier.push(i); }
  for (let d = 1; d <= max && frontier.length; d++) {
    const next: number[] = [];
    for (const i of frontier) {
      const x = i % W, y = (i / W) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx;
        if (dist[j] !== 255 || !GROUND.has(tiles[j].type)) continue;
        dist[j] = d;
        next.push(j);
      }
    }
    frontier = next;
  }
  return dist;
}

interface RegionRule {
  /** chance a tile gets a mark at wall distance 1, 2, 3+ */
  rate: [number, number, number];
  /** extra chance beside the region's feature tiles (water, crystal) */
  featureRate?: number;
  feature?: TileType;
  /** atlas cell weights by where the tile is: at the wall foot, out in the open, beside the feature */
  wall: number[];
  open: number[];
  near?: number[];
  /** cells that are blobs (random turn, squarish) rather than streaks that run away from the wall */
  round: Set<number>;
  /** glow per cell: [min, spread] (0 for unlit marks) */
  glow: [number, number][];
}

const RULES: Record<string, RegionRule> = {
  sewers: { rate: [0.4, 0.18, 0.08], featureRate: 0.4, feature: TileType.Water, wall: [3, 5, 1.5, 0], open: [3, 0, 4, 1.2], near: [5, 3, 1, 0], round: new Set([0, 3]), glow: [[0.35, 0.4], [0, 0], [0, 0], [0, 0]] },
  prison: { rate: [0.4, 0.17, 0.08], wall: [5, 3, 1, 1.2], open: [1, 3, 4, 2.5], round: new Set([0, 3]), glow: [[0, 0], [0, 0], [0, 0], [0, 0]] },
  caves: { rate: [0.4, 0.18, 0.09], featureRate: 0.55, feature: TileType.Crystal, wall: [4, 1, 3, 2], open: [1.5, 1.5, 3, 4], near: [6, 4, 0.5, 0.5], round: new Set([1, 3]), glow: [[0.8, 0.45], [0.45, 0.35], [0, 0], [0, 0]] },
  metropolis: { rate: [0.32, 0.16, 0.1], wall: [0, 3, 3, 4], open: [1.6, 3, 3, 2], round: new Set([0, 3]), glow: [[0.3, 0.3], [0.18, 0.2], [0, 0], [0, 0]] },
};

function pick(weights: number[], r: number): number {
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  for (let i = 0; i < weights.length; i++) {
    acc += weights[i] / total;
    if (r < acc) return i;
  }
  return weights.length - 1;
}

/** Where the region's marks go (deterministic per floor seed). */
export function placeGroundDetail(floor: DungeonFloor, seed: number): GroundDetailSpot[] {
  const rule = RULES[floor.region];
  if (!rule) return [];
  const { width: W, height: H, tiles } = floor;
  const isWall = (t: TileType) => t === TileType.Wall;
  const wallDist = distanceFrom(floor, isWall, 3);
  const featDist = rule.feature !== undefined ? distanceFrom(floor, (t) => t === rule.feature, 2) : null;
  const centres = new Set<number>();
  for (const r of floor.rooms) centres.add((r.y + (r.h >> 1)) * W + r.x + (r.w >> 1));
  const out: GroundDetailSpot[] = [];
  const taken = new Set<number>();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const idx = y * W + x;
    if (!GROUND.has(tiles[idx].type)) continue;
    const wd = wallDist[idx];
    const fd = featDist ? featDist[idx] : 255;
    const nearFeat = fd <= 2;
    // Underhold: a worn rune circle marks the middle of most rooms
    const centre = floor.region === 'metropolis' && centres.has(idx) && hash(x, y, seed, 11) < 0.7;
    let rate = wd <= 1 ? rule.rate[0] : wd === 2 ? rule.rate[1] : rule.rate[2];
    if (nearFeat && rule.featureRate) rate = Math.max(rate, rule.featureRate * (fd <= 1 ? 1 : 0.6));
    if (!centre && hash(x, y, seed, 1) >= rate) continue;
    if (!centre && (taken.has(idx - 1) || taken.has(idx - W) || taken.has(idx - W - 1) || taken.has(idx - W + 1))) continue;
    taken.add(idx);
    const weights = nearFeat && rule.near ? rule.near : wd <= 1 ? rule.wall : rule.open;
    const variant = centre ? 0 : pick(weights, hash(x, y, seed, 9));
    // direction away from the nearest wall (or feature), so streaks and veins run out of it
    let ax = 0, az = 0;
    const src = nearFeat ? (t: TileType) => t === rule.feature : isWall;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const nx = x + dx, ny = y + dy;
      if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      if (!src(tiles[ny * W + nx].type)) continue;
      const k = 1 / (dx * dx + dy * dy);
      ax -= dx * k;
      az -= dy * k;
    }
    const round = rule.round.has(variant);
    const away = !round && (ax || az);
    const angle = away ? Math.atan2(az, ax) + (hash(x, y, seed, 2) - 0.5) * 0.7 : hash(x, y, seed, 3) * Math.PI * 2;
    // streaks start at the wall side of the tile so they read as coming out of it
    const back = away && (wd <= 1 || nearFeat) ? 0.32 : 0;
    const size = 0.7 + hash(x, y, seed, 6) * 0.4;
    const [g0, gs] = rule.glow[variant];
    out.push({
      idx,
      x: x - Math.cos(angle) * back + (hash(x, y, seed, 4) - 0.5) * (round ? 0.35 : 0.2),
      z: y - Math.sin(angle) * back + (hash(x, y, seed, 5) - 0.5) * (round ? 0.35 : 0.2),
      angle,
      len: centre ? 1.35 : round ? size : size + 0.25,
      width: centre ? 1.35 : round ? size * (0.85 + hash(x, y, seed, 7) * 0.3) : 0.45 + hash(x, y, seed, 7) * 0.3,
      heat: g0 > 0 ? g0 + hash(x, y, seed, 8) * gs * (nearFeat ? 1.3 : 1) : 0,
      variant,
    });
  }
  return out;
}

/* ------------------------------------------------------------------------------------------------------------------
 * Atlas drawing. Each cell is C px square; streak cells run along +u from the left (wall) edge.
 * ---------------------------------------------------------------------------------------------------------------- */

type Ctx = CanvasRenderingContext2D;
type Seg = { x0: number; y0: number; x1: number; y1: number; w: number };

function makeRng(seed: number): () => number {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** A branching crack from (x, y) heading `a`, tapering away from its start (as in the volcanic fissures). */
function crack(rnd: () => number, C: number, x: number, y: number, a: number, steps: number, w: number, branch = 0.26): Seg[] {
  const segs: Seg[] = [];
  const grow = (x: number, y: number, a: number, steps: number, w: number, depth: number) => {
    const a0 = a;
    let bend = 0;
    for (let i = 0; i < steps; i++) {
      bend = bend * 0.72 + (rnd() - 0.5) * 0.42;
      // smooth wander, pulled back toward the heading it started on
      a = a0 + (a - a0 + bend) * 0.9;
      const step = (3 + rnd() * 2.5) * (C / 128);
      const nx = x + Math.cos(a) * step, ny = y + Math.sin(a) * step;
      if (nx < 3 || ny < 3 || nx > C - 3 || ny > C - 3) break;
      const taper = 1 - i / steps;
      segs.push({ x0: x, y0: y, x1: nx, y1: ny, w: w * (0.15 + 0.85 * taper * taper) * (0.75 + rnd() * 0.5) });
      x = nx; y = ny;
      if (depth < 2 && rnd() < (depth ? 0.12 : branch)) {
        const side = rnd() < 0.5 ? -1 : 1;
        grow(x, y, a + side * (0.6 + rnd() * 0.6), Math.floor((steps - i) * (0.35 + rnd() * 0.3)), w * 0.5, depth + 1);
      }
    }
  };
  grow(x, y, a, steps, w, 0);
  return segs;
}

function strokeSegs(ctx: Ctx, segs: Seg[], style: string, widthK: number, add: number, minW = 0): void {
  ctx.strokeStyle = style;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const s of segs) {
    if (s.w < minW) continue;
    ctx.lineWidth = Math.max(0.6, s.w * widthK + add);
    ctx.beginPath();
    ctx.moveTo(s.x0, s.y0);
    ctx.lineTo(s.x1, s.y1);
    ctx.stroke();
  }
}

/** A soft irregular blotch: overlapping blurred ellipses around (cx, cy). */
function blotch(ctx: Ctx, rnd: () => number, cx: number, cy: number, r: number, style: string, n = 9, blur = 4): void {
  ctx.save();
  ctx.filter = `blur(${blur}px)`;
  ctx.fillStyle = style;
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, d = rnd() * r * 0.55;
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * (0.3 + rnd() * 0.35), r * (0.22 + rnd() * 0.3), rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function specks(ctx: Ctx, rnd: () => number, cx: number, cy: number, r: number, style: string, n: number, size: number): void {
  ctx.fillStyle = style;
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, size * (0.4 + rnd() * 0.8), 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A streak from the left edge fanning out along +u (seeps, rust runs). */
function streak(ctx: Ctx, rnd: () => number, C: number, style: string, rim: string | null): void {
  const mid = C / 2;
  ctx.save();
  ctx.filter = 'blur(3px)';
  ctx.fillStyle = style;
  ctx.beginPath();
  ctx.moveTo(4, mid - C * 0.22);
  const tip = C * (0.78 + rnd() * 0.16);
  ctx.bezierCurveTo(C * 0.35, mid - C * 0.24, tip * 0.8, mid - C * (0.08 + rnd() * 0.08), tip, mid + (rnd() - 0.5) * C * 0.1);
  ctx.bezierCurveTo(tip * 0.8, mid + C * (0.08 + rnd() * 0.08), C * 0.35, mid + C * 0.26, 4, mid + C * 0.22);
  ctx.closePath();
  ctx.fill();
  // tongues: little runs ahead of the main stain
  for (let i = 0; i < 4; i++) {
    const y = mid + (rnd() - 0.5) * C * 0.3;
    ctx.beginPath();
    ctx.ellipse(C * (0.5 + rnd() * 0.3), y, C * (0.12 + rnd() * 0.1), C * 0.03, (rnd() - 0.5) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  if (rim) {
    // the dried edge (calcite, rust ring) traces the stain's outline
    ctx.save();
    ctx.strokeStyle = rim;
    ctx.lineWidth = C / 90;
    ctx.filter = 'blur(0.6px)';
    ctx.beginPath();
    ctx.moveTo(6, mid - C * 0.2);
    ctx.bezierCurveTo(C * 0.38, mid - C * 0.23, tip * 0.78, mid - C * 0.1, tip - 4, mid);
    ctx.bezierCurveTo(tip * 0.78, mid + C * 0.1, C * 0.38, mid + C * 0.24, 6, mid + C * 0.2);
    ctx.stroke();
    ctx.restore();
  }
}

type CellDraw = (m: Ctx, g: Ctx, rnd: () => number, C: number) => void;

const ATLAS: Record<string, [CellDraw, CellDraw, CellDraw, CellDraw]> = {
  sewers: [
    // 0 algae: green-black slime, a few bioluminescent flecks
    (m, g, rnd, C) => {
      blotch(m, rnd, C / 2, C / 2, C * 0.4, 'rgba(26,48,30,0.42)', 10, C / 32);
      blotch(m, rnd, C / 2, C / 2, C * 0.22, 'rgba(38,70,40,0.5)', 7, C / 40);
      specks(m, rnd, C / 2, C / 2, C * 0.36, 'rgba(70,104,60,0.55)', 26, C / 70);
      g.save(); g.filter = `blur(${C / 100}px)`;
      specks(g, rnd, C / 2, C / 2, C * 0.3, 'rgb(60,200,170)', 9, C / 80);
      g.restore();
    },
    // 1 seep: a wet dark run out from the wall foot with a pale mineral rim
    (m, _g, rnd, C) => streak(m, rnd, C, 'rgba(14,22,26,0.42)', 'rgba(196,206,196,0.22)'),
    // 2 mossy crack
    (m, _g, rnd, C) => {
      const segs = crack(rnd, C, 6, C / 2 + (rnd() - 0.5) * C * 0.15, (rnd() - 0.5) * 0.3, 30, C / 22);
      m.save(); m.filter = `blur(${C / 50}px)`; strokeSegs(m, segs, 'rgba(40,74,40,0.5)', 2.2, 3); m.restore();
      strokeSegs(m, segs, 'rgba(10,12,10,0.9)', 0.9, 0.8);
    },
    // 3 drain grate: a round iron grille with a rust halo
    (m, _g, rnd, C) => {
      const c = C / 2, r = C * 0.26;
      blotch(m, rnd, c, c, C * 0.4, 'rgba(70,40,20,0.28)', 8, C / 28);
      m.fillStyle = 'rgba(8,9,10,0.95)';
      m.beginPath(); m.arc(c, c, r, 0, Math.PI * 2); m.fill();
      m.strokeStyle = 'rgba(58,56,54,1)';
      m.lineWidth = C / 26;
      m.beginPath(); m.arc(c, c, r, 0, Math.PI * 2); m.stroke();
      m.lineWidth = C / 42;
      for (let i = -2; i <= 2; i++) {
        const dx = (i * r) / 2.6;
        const h = Math.sqrt(Math.max(0, r * r - dx * dx));
        m.beginPath(); m.moveTo(c + dx, c - h); m.lineTo(c + dx, c + h); m.stroke();
      }
      m.strokeStyle = 'rgba(120,70,36,0.5)';
      m.lineWidth = C / 90;
      m.beginPath(); m.arc(c, c, r + C / 40, 0.3, 2.2); m.stroke();
    },
  ],
  prison: [
    // 0 rust bloom with drips
    (m, _g, rnd, C) => {
      blotch(m, rnd, C / 2, C / 2, C * 0.38, 'rgba(96,46,18,0.36)', 10, C / 30);
      blotch(m, rnd, C / 2, C / 2, C * 0.18, 'rgba(120,58,22,0.45)', 6, C / 46);
      specks(m, rnd, C / 2, C / 2, C * 0.42, 'rgba(110,52,20,0.5)', 18, C / 80);
    },
    // 1 chain scrapes: parallel gouges with a bright worn edge
    (m, _g, rnd, C) => {
      const n = 3 + Math.floor(rnd() * 3);
      const bow = (rnd() - 0.5) * C * 0.2;
      for (let i = 0; i < n; i++) {
        const y = C * 0.36 + (i * C * 0.28) / n + (rnd() - 0.5) * 4;
        const x0 = 6 + rnd() * C * 0.15, x1 = C * (0.7 + rnd() * 0.25);
        m.strokeStyle = 'rgba(12,12,14,0.75)';
        m.lineWidth = C / 70;
        m.beginPath(); m.moveTo(x0, y); m.quadraticCurveTo((x0 + x1) / 2, y + bow, x1, y + bow * 0.3); m.stroke();
        m.strokeStyle = 'rgba(200,196,186,0.32)';
        m.lineWidth = C / 160;
        m.beginPath(); m.moveTo(x0, y + C / 90); m.quadraticCurveTo((x0 + x1) / 2, y + bow + C / 90, x1, y + bow * 0.3 + C / 90); m.stroke();
      }
    },
    // 2 impact crack: a star of cracks from a chipped point
    (m, _g, rnd, C) => {
      const c = C / 2;
      m.fillStyle = 'rgba(14,14,16,0.6)';
      m.beginPath(); m.arc(c, c, C / 30, 0, Math.PI * 2); m.fill();
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + rnd() * 0.6;
        const segs = crack(rnd, C, c, c, a, 12 + Math.floor(rnd() * 10), C / 40, 0.15);
        strokeSegs(m, segs, 'rgba(10,10,12,0.9)', 0.9, 0.6);
      }
    },
    // 3 old stain: a dark splash with droplets
    (m, _g, rnd, C) => {
      blotch(m, rnd, C / 2, C / 2, C * 0.3, 'rgba(38,20,15,0.42)', 9, C / 36);
      specks(m, rnd, C / 2, C / 2, C * 0.45, 'rgba(38,20,15,0.5)', 14, C / 60);
    },
  ],
  caves: [
    // 0 crystal vein: a branching crack whose core glows blue-violet
    (m, g, rnd, C) => {
      const segs = crack(rnd, C, 5, C / 2 + (rnd() - 0.5) * C * 0.15, (rnd() - 0.5) * 0.3, 34, C / 19);
      m.save(); m.filter = `blur(${C / 64}px)`; strokeSegs(m, segs, 'rgba(30,36,60,0.3)', 1.6, 3); m.restore();
      strokeSegs(m, segs, 'rgba(14,16,26,0.95)', 1.1, 1);
      strokeSegs(m, segs, 'rgba(90,120,190,1)', 0.45, 0, C / 64);
      g.save(); g.filter = `blur(${C / 85}px)`; strokeSegs(g, segs, 'rgb(60,90,200)', 0.7, 0, C / 64); g.restore();
      strokeSegs(g, segs, 'rgb(140,200,255)', 0.25, 0, C / 40);
      strokeSegs(g, segs, 'rgb(220,240,255)', 0.08, 0, C / 22);
    },
    // 1 shard glints: little angular crystal flakes catching the light
    (m, g, rnd, C) => {
      blotch(m, rnd, C / 2, C / 2, C * 0.3, 'rgba(24,26,36,0.12)', 7, C / 30);
      for (let i = 0; i < 9; i++) {
        const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * C * 0.3;
        const x = C / 2 + Math.cos(a) * d, y = C / 2 + Math.sin(a) * d, s = C * (0.025 + rnd() * 0.045), t = rnd() * Math.PI;
        const pts = [0, 1, 2, 3].map((k) => [x + Math.cos(t + k * 1.57 + rnd() * 0.4) * s * (k % 2 ? 0.45 : 1), y + Math.sin(t + k * 1.57 + rnd() * 0.4) * s * (k % 2 ? 0.45 : 1)]);
        for (const [ctx, fill] of [[m, 'rgba(150,180,230,0.85)'], [g, 'rgb(90,150,240)']] as [Ctx, string][]) {
          ctx.fillStyle = fill;
          ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
          for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
          ctx.closePath(); ctx.fill();
        }
        m.strokeStyle = 'rgba(20,24,40,0.8)'; m.lineWidth = C / 200; m.stroke();
      }
    },
    // 2 mineral crack: ochre seepage along a fracture
    (m, _g, rnd, C) => {
      const segs = crack(rnd, C, 6, C / 2 + (rnd() - 0.5) * C * 0.15, (rnd() - 0.5) * 0.3, 30, C / 24);
      m.save(); m.filter = `blur(${C / 40}px)`; strokeSegs(m, segs, 'rgba(120,84,40,0.4)', 2.6, 4); m.restore();
      strokeSegs(m, segs, 'rgba(14,12,10,0.92)', 0.9, 0.8);
    },
    // 3 gravel: pebbles with a little shadow each
    (m, _g, rnd, C) => {
      for (let i = 0; i < 26; i++) {
        const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * C * 0.36;
        const x = C / 2 + Math.cos(a) * d, y = C / 2 + Math.sin(a) * d, r = C * (0.012 + rnd() * 0.03), t = rnd() * Math.PI;
        m.fillStyle = 'rgba(8,8,10,0.55)';
        m.beginPath(); m.ellipse(x + r * 0.3, y + r * 0.35, r, r * 0.7, t, 0, Math.PI * 2); m.fill();
        const v = 70 + Math.floor(rnd() * 50);
        m.fillStyle = `rgba(${v},${v - 6},${v - 12},0.95)`;
        m.beginPath(); m.ellipse(x, y, r, r * 0.7, t, 0, Math.PI * 2); m.fill();
      }
    },
  ],
  metropolis: [
    // 0 worn rune circle: engraved rings and glyph ticks, gold in the grooves
    (m, g, rnd, C) => {
      const c = C / 2, R = C * 0.42;
      for (const [ctx, style, w] of [[m, 'rgba(22,16,8,0.7)', C / 70], [m, 'rgba(170,128,48,0.75)', C / 160], [g, 'rgb(190,140,50)', C / 120]] as [Ctx, string, number][]) {
        ctx.strokeStyle = style;
        ctx.lineWidth = w;
        for (const rr of [R, R * 0.82, R * 0.34]) {
          // worn: arcs with gaps rather than whole rings
          let a = rnd() * Math.PI * 2;
          const end = a + Math.PI * 2;
          while (a < end) {
            const len = 0.5 + rnd() * 1.4;
            ctx.beginPath(); ctx.arc(c, c, rr, a, Math.min(end, a + len)); ctx.stroke();
            a += len + 0.08 + rnd() * 0.25;
          }
        }
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * Math.PI * 2;
          const r0 = R * 0.84, r1 = R * (0.92 + (k % 3) * 0.02);
          ctx.beginPath();
          ctx.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0);
          ctx.lineTo(c + Math.cos(a + 0.12) * r1, c + Math.sin(a + 0.12) * r1);
          ctx.lineTo(c + Math.cos(a + 0.22) * r0, c + Math.sin(a + 0.22) * r0);
          ctx.stroke();
        }
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const a = (k / 3) * Math.PI * 2 - Math.PI / 2;
          const p = [c + Math.cos(a) * R * 0.78, c + Math.sin(a) * R * 0.78];
          if (k) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]);
        }
        ctx.closePath(); ctx.stroke();
      }
    },
    // 1 kintsugi crack: a fracture filled with gold
    (m, g, rnd, C) => {
      const segs = crack(rnd, C, 6, C / 2 + (rnd() - 0.5) * C * 0.15, (rnd() - 0.5) * 0.3, 30, C / 26, 0.2);
      strokeSegs(m, segs, 'rgba(16,12,8,0.85)', 1.2, 1);
      strokeSegs(m, segs, 'rgba(196,152,62,1)', 0.55, 0.4);
      strokeSegs(g, segs, 'rgb(150,105,30)', 0.5, 0.3);
    },
    // 2 inlay: a worn band of thin gilt lines with a diamond lozenge
    (m, _g, rnd, C) => {
      const c = C / 2;
      m.lineWidth = C / 140;
      for (const [style, off] of [['rgba(20,16,10,0.55)', C / 200], ['rgba(170,134,64,0.6)', 0]] as [string, number][]) {
        m.strokeStyle = style;
        for (const dy of [-C * 0.14, C * 0.14]) {
          let x = 8;
          while (x < C - 8) {
            const len = C * (0.1 + rnd() * 0.25);
            m.beginPath(); m.moveTo(x, c + dy + off); m.lineTo(Math.min(C - 8, x + len), c + dy + off); m.stroke();
            x += len + C * (0.02 + rnd() * 0.06);
          }
        }
        m.beginPath();
        m.moveTo(c - C * 0.12, c + off); m.lineTo(c, c - C * 0.1 + off); m.lineTo(c + C * 0.12, c + off); m.lineTo(c, c + C * 0.1 + off); m.closePath(); m.stroke();
      }
    },
    // 3 soot: a smoky scorch with ash flecks
    (m, _g, rnd, C) => {
      blotch(m, rnd, C / 2, C / 2, C * 0.38, 'rgba(10,9,8,0.4)', 10, C / 24);
      specks(m, rnd, C / 2, C / 2, C * 0.36, 'rgba(150,142,130,0.3)', 16, C / 110);
    },
  ],
};

const atlasCache = new Map<string, { map: THREE.CanvasTexture; glow: THREE.CanvasTexture } | null>();

function atlasFor(region: RegionId): { map: THREE.CanvasTexture; glow: THREE.CanvasTexture } | null {
  if (atlasCache.has(region)) return atlasCache.get(region)!;
  const draws = ATLAS[region];
  let out: { map: THREE.CanvasTexture; glow: THREE.CanvasTexture } | null = null;
  if (draws && typeof document !== 'undefined') {
    try {
      const C = 256, S = C * 2;
      const mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
      const mc = mk(), gc = mk();
      const m = mc.getContext('2d'), g = gc.getContext('2d');
      if (m && g && typeof m.fillRect === 'function') {
        m.clearRect(0, 0, S, S);
        g.fillStyle = '#000';
        g.fillRect(0, 0, S, S);
        const rnd = makeRng(4231 + region.length * 977);
        draws.forEach((draw, cell) => {
          const ox = (cell % 2) * C, oy = Math.floor(cell / 2) * C;
          for (const ctx of [m, g]) {
            ctx.save();
            ctx.beginPath(); ctx.rect(ox, oy, C, C); ctx.clip();
            ctx.translate(ox, oy);
          }
          draw(m, g, rnd, C);
          m.restore();
          g.restore();
        });
        const map = new THREE.CanvasTexture(mc);
        map.colorSpace = THREE.SRGBColorSpace;
        const glow = new THREE.CanvasTexture(gc);
        glow.colorSpace = THREE.SRGBColorSpace;
        for (const t of [map, glow]) {
          t.magFilter = THREE.LinearFilter;
          t.minFilter = THREE.LinearMipmapLinearFilter;
          t.anisotropy = 4;
        }
        out = { map, glow };
      }
    } catch {
      out = null;
    }
  }
  atlasCache.set(region, out);
  return out;
}

/** One instanced decal mesh for the floor's ground detail; `pulse` breathes the glowing marks (1 = steady). */
export function buildGroundDetail(floor: DungeonFloor, seed: number, pulse: { value: number }): { inst: THREE.InstancedMesh; items: GroundDetailItem[] } | null {
  const tex = atlasFor(floor.region);
  if (!tex) return null;
  const spots = placeGroundDetail(floor, seed);
  if (!spots.length) return null;
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.rotateX(-Math.PI / 2);
  const uv = geo.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.5, 0.5 + uv.getY(i) * 0.5);
  const material = new THREE.MeshStandardMaterial({
    map: tex.map,
    emissiveMap: tex.glow,
    emissive: 0xffffff,
    emissiveIntensity: 1,
    transparent: true,
    depthWrite: false,
    roughness: floor.region === 'sewers' ? 0.55 : 0.9,
    metalness: floor.region === 'metropolis' ? 0.25 : 0,
    polygonOffset: true,
    polygonOffsetFactor: -3,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uDetailPulse = pulse;
    shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
      #if defined( USE_INSTANCING_COLOR ) && defined( USE_MAP )
        {
          float cell = floor(instanceColor.b * 3.0 + 0.5);
          vec2 cellOff = vec2(mod(cell, 2.0) * 0.5, cell < 2.0 ? 0.0 : -0.5);
          vMapUv += cellOff;
          #ifdef USE_EMISSIVEMAP
            vEmissiveMapUv += cellOff;
          #endif
        }
      #endif`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uDetailPulse;')
      .replace('#include <color_fragment>', `
        // soft hand-drawn marks: lift their coverage so they read at play zoom the way the fissures do
        diffuseColor.a = min(1.0, diffuseColor.a * 1.5);
        #if defined( USE_COLOR )
          diffuseColor.rgb *= vec3(vColor.r);
        #endif`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        #if defined( USE_COLOR )
          // glow from instance green; a remembered mark keeps only a faint trace
          totalEmissiveRadiance *= vColor.g * mix(0.1, 1.0, clamp(vColor.r * 2.0 - 1.0, 0.0, 1.0)) * uDetailPulse;
        #endif`);
  };
  material.customProgramCacheKey = () => 'ground-detail-v2';
  const inst = new CompactInstancedMesh(geo, material, spots.length);
  inst.name = `ground-detail:${floor.region}`;
  inst.receiveShadow = true;
  inst.renderOrder = 1;
  inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const o = new THREE.Object3D();
  const hidden = new THREE.Matrix4().makeScale(0.0001, 0.0001, 0.0001).setPosition(0, -10, 0);
  const items: GroundDetailItem[] = spots.map((sp, i) => {
    o.position.set(sp.x, 0.003, sp.z);
    o.rotation.set(0, -sp.angle, 0);
    o.scale.set(sp.len, 1, sp.width);
    o.updateMatrix();
    const col = new THREE.Color(1, sp.heat, sp.variant / 3);
    inst.setMatrixAt(i, hidden);
    inst.setColorAt(i, col);
    return { idx: sp.idx, m: o.matrix.clone(), col };
  });
  return { inst, items };
}
