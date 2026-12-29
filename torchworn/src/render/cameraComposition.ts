/**
 * Camera composition (presentation pass 2026-12-20). The camera used to sit exactly on the hero. It now leans a
 * little toward what matters: awake foes close by, or failing that the middle of the room the hero can see, so a
 * hero at a room's edge doesn't leave half the screen empty. The lean is small, capped and eased by the caller, and it
 * is recomputed only when the turn changes, so a burst of fast turns doesn't make the picture swim.
 * Pure: no three.js, no engine; reads plain tile and actor data.
 */
export interface CompositionFloor {
  width: number;
  height: number;
  tiles: { visible: boolean; type: number }[];
}

export interface CompositionFoe {
  x: number;
  y: number;
  hp: number;
  isAlly?: boolean;
  aiState?: string;
}

export interface CompositionInput {
  hero: { x: number; y: number };
  floor: CompositionFloor;
  foes: readonly CompositionFoe[];
  /** Interesting things in sight (chests, stairs, loot): a light pull when no foe is near. */
  points?: readonly { x: number; y: number }[];
  /** The most the target may move away from the hero, in tiles. */
  maxLean: number;
  /** Tile types that are not walkable ground (walls, secret doors, chasm). */
  solid: ReadonlySet<number>;
  /** Tile types representing open doorways for gentle peek framing. */
  doorTypes?: ReadonlySet<number>;
  /** Optional ranged target to gently frame when aiming or targeting. */
  rangedTarget?: { x: number; y: number } | null;
}

const FOE_RADIUS = 7;
const ROOM_RADIUS = 8;

export function composeLean(input: CompositionInput): { x: number; z: number } {
  const { hero, floor, foes, maxLean } = input;
  if (maxLean <= 0) return { x: 0, z: 0 };
  const visible = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < floor.width && y < floor.height && Boolean(floor.tiles[y * floor.width + x]?.visible);

  // 1. awake, visible foes within reach: frame the hero and them together
  let fx = 0;
  let fz = 0;
  let n = 0;
  for (const f of foes) {
    if (f.hp <= 0 || f.isAlly || f.aiState === 'sleeping') continue;
    const d = Math.max(Math.abs(f.x - hero.x), Math.abs(f.y - hero.y));
    if (d === 0 || d > FOE_RADIUS || !visible(f.x, f.y)) continue;
    fx += f.x - hero.x;
    fz += f.y - hero.y;
    n++;
  }
  let lx: number;
  let lz: number;
  if (n > 0) {
    // the midpoint between the hero and the foes' centre: both stay on screen
    lx = (fx / n) * 0.5;
    lz = (fz / n) * 0.5;
  } else if (input.rangedTarget && visible(input.rangedTarget.x, input.rangedTarget.y)) {
    const dx = input.rangedTarget.x - hero.x;
    const dz = input.rangedTarget.y - hero.y;
    const d = Math.hypot(dx, dz);
    if (d > 0 && d <= FOE_RADIUS + 4) {
      lx = dx * 0.28;
      lz = dz * 0.28;
    } else {
      lx = 0;
      lz = 0;
    }
  } else {
    // 2. the visible room around the hero: lean toward its middle, so a wall edge doesn't eat half the frame
    let minX = hero.x;
    let maxX = hero.x;
    let minY = hero.y;
    let maxY = hero.y;
    for (let y = hero.y - ROOM_RADIUS; y <= hero.y + ROOM_RADIUS; y++) {
      for (let x = hero.x - ROOM_RADIUS; x <= hero.x + ROOM_RADIUS; x++) {
        if (!visible(x, y)) continue;
        const t = floor.tiles[y * floor.width + x];
        if (input.solid.has(t.type)) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
    lx = ((minX + maxX) / 2 - hero.x) * 0.4;
    lz = ((minY + maxY) / 2 - hero.y) * 0.4;
    // 2b. gentle doorway peek when standing near an open doorway
    if (input.doorTypes && input.doorTypes.size > 0) {
      let ddx = 0;
      let ddz = 0;
      let dCount = 0;
      for (let y = hero.y - 2; y <= hero.y + 2; y++) {
        for (let x = hero.x - 2; x <= hero.x + 2; x++) {
          if (x === hero.x && y === hero.y) continue;
          if (!visible(x, y)) continue;
          const t = floor.tiles[y * floor.width + x];
          if (input.doorTypes.has(t.type)) {
            ddx += x - hero.x;
            ddz += y - hero.y;
            dCount++;
          }
        }
      }
      if (dCount > 0) {
        lx += (ddx / dCount) * 0.22;
        lz += (ddz / dCount) * 0.22;
      }
    }
    // 3. a visible point of interest nearby pulls a little further
    const pts = (input.points ?? []).filter((p) => visible(p.x, p.y) && Math.max(Math.abs(p.x - hero.x), Math.abs(p.y - hero.y)) <= 5);
    if (pts.length) {
      let px = 0;
      let pz = 0;
      for (const p of pts) {
        px += p.x - hero.x;
        pz += p.y - hero.y;
      }
      lx += (px / pts.length) * 0.15;
      lz += (pz / pts.length) * 0.15;
    }
  }
  const len = Math.hypot(lx, lz);
  if (len > maxLean) {
    lx *= maxLean / len;
    lz *= maxLean / len;
  }
  // quantise so tiny changes don't nudge the camera every turn
  return { x: Math.round(lx * 4) / 4, z: Math.round(lz * 4) / 4 };
}
