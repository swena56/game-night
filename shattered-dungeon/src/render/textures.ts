import * as THREE from 'three';
import type { RegionId } from '../core/types';
import { REGION_META } from '../core/content';

function makePixelTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void,
  opts: { repeat?: boolean; srgb?: boolean } = {}
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestMipmapLinearFilter;
  if (opts.srgb !== false) tex.colorSpace = THREE.SRGBColorSpace;
  if (opts.repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

export interface SewerTextureSet {
  wall: THREE.CanvasTexture;
  wallTop: THREE.CanvasTexture;
  wallBump: THREE.CanvasTexture;
  wallNormal: THREE.CanvasTexture;
  wallRoughness: THREE.CanvasTexture;
  floor: THREE.CanvasTexture;
  floorBump: THREE.CanvasTexture;
  floorNormal: THREE.CanvasTexture;
  floorRoughness: THREE.CanvasTexture;
  water: THREE.CanvasTexture;
  lava: THREE.CanvasTexture;
  doorWood: THREE.CanvasTexture;
  doorLocked: THREE.CanvasTexture;
  embers: THREE.CanvasTexture;
  pedestal: THREE.CanvasTexture;
  /** Glowing vein mask for the walls (Crystal Warren) or floor cracks (Ashen Sanctum); null elsewhere (#2588 item 8). */
  veins: THREE.CanvasTexture | null;
  dispose: () => void;
}

/** A dark mask with bright branching cracks, used as an emissive map (#2588 item 8). */
function makeVeinTexture(seed: number, color: string, branches: number): THREE.CanvasTexture {
  let st = seed >>> 0 || 1;
  const rnd = () => {
    st = (st * 1664525 + 1013904223) >>> 0;
    return st / 4294967296;
  };
  return makePixelTexture(32, (ctx) => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 32, 32);
    ctx.fillStyle = color;
    for (let b = 0; b < branches; b++) {
      let x = Math.floor(rnd() * 32);
      let y = Math.floor(rnd() * 32);
      const len = 6 + Math.floor(rnd() * 12);
      for (let i = 0; i < len; i++) {
        ctx.fillRect((x + 32) % 32, (y + 32) % 32, 1, 1);
        x += Math.round(rnd() * 2 - 1);
        y += rnd() < 0.7 ? 1 : 0;
      }
    }
  });
}

/**
 * Procedurally derive tangent-space normal map + roughness map from a canvas texture's
 * luminance height field (#2582 item 3) so brick mortar and flagstones catch torchlight.
 */
function deriveNormalAndRoughness(
  sourceTex: THREE.CanvasTexture,
  strength = 2.6
): { normal: THREE.CanvasTexture; roughness: THREE.CanvasTexture } {
  const srcCanvas = sourceTex.image as HTMLCanvasElement;
  const s = srcCanvas.width;
  const srcCtx = srcCanvas.getContext('2d')!;
  const srcData = srcCtx.getImageData(0, 0, s, s).data;

  const lum = (x: number, y: number): number => {
    const wx = ((x % s) + s) % s;
    const wy = ((y % s) + s) % s;
    const idx = (wy * s + wx) * 4;
    return (srcData[idx] * 0.299 + srcData[idx + 1] * 0.587 + srcData[idx + 2] * 0.114) / 255;
  };

  const nCanvas = document.createElement('canvas');
  nCanvas.width = s;
  nCanvas.height = s;
  const nCtx = nCanvas.getContext('2d')!;
  const nImg = nCtx.createImageData(s, s);

  const rCanvas = document.createElement('canvas');
  rCanvas.width = s;
  rCanvas.height = s;
  const rCtx = rCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(s, s);

  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const hL = lum(x - 1, y);
      const hR = lum(x + 1, y);
      const hU = lum(x, y - 1);
      const hD = lum(x, y + 1);
      const dx = (hL - hR) * strength;
      const dy = (hU - hD) * strength;
      const dz = 1.0;
      const len = Math.hypot(dx, dy, dz) || 1;
      const idx = (y * s + x) * 4;
      nImg.data[idx] = Math.round(((dx / len) * 0.5 + 0.5) * 255);
      nImg.data[idx + 1] = Math.round(((dy / len) * 0.5 + 0.5) * 255);
      nImg.data[idx + 2] = Math.round(((dz / len) * 0.5 + 0.5) * 255);
      nImg.data[idx + 3] = 255;

      // Darker mortar/recesses are rougher (245), stone highlights slightly smoother (155)
      const hC = lum(x, y);
      const rough = Math.max(140, Math.min(250, Math.round(245 - hC * 95)));
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }
  nCtx.putImageData(nImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const normal = new THREE.CanvasTexture(nCanvas);
  normal.magFilter = THREE.LinearFilter;
  normal.minFilter = THREE.LinearMipmapLinearFilter;
  normal.needsUpdate = true;

  const roughness = new THREE.CanvasTexture(rCanvas);
  roughness.magFilter = THREE.LinearFilter;
  roughness.minFilter = THREE.LinearMipmapLinearFilter;
  roughness.needsUpdate = true;

  return { normal, roughness };
}

export function createRegionTextures(region: RegionId = 'sewers'): SewerTextureSet {
  const meta = REGION_META[region];

  // 32x32 crisp pixel-art brick wall with mortar depth, bevels & region details
  const wall = makePixelTexture(32, (ctx) => {
    ctx.fillStyle = meta.wallBase;
    ctx.fillRect(0, 0, 32, 32);

    // Subtle stone highlight & shadow rows
    const rows = [0, 8, 16, 24];
    for (let r = 0; r < rows.length; r++) {
      const y = rows[r];
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(0, y + 1, 32, 1);
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.fillRect(0, y + 7, 32, 1);

      const offset = r % 2 === 0 ? 0 : 8;
      for (let x = offset; x < 32; x += 16) {
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.fillRect(x, y, 1, 8);
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(x + 1, y + 1, 1, 5);
      }
    }

    // Region-distinct architectural details
    ctx.fillStyle = meta.wallAccent;
    if (region === 'sewers') {
      // Hanging moss & damp drips
      ctx.fillRect(2, 16, 6, 4);
      ctx.fillRect(4, 20, 3, 5);
      ctx.fillRect(20, 23, 8, 5);
      ctx.fillStyle = '#5ca86b';
      ctx.fillRect(3, 17, 3, 2);
      ctx.fillRect(22, 24, 4, 2);
    } else if (region === 'prison') {
      // Iron rivets & grate slit
      ctx.fillStyle = '#1b1f26';
      ctx.fillRect(10, 10, 12, 5);
      ctx.fillStyle = '#748196';
      for (let bx = 12; bx <= 20; bx += 3) ctx.fillRect(bx, 10, 1, 5);
    } else if (region === 'caves') {
      // Glowing cyan mineral veins
      ctx.fillRect(5, 9, 3, 5);
      ctx.fillRect(22, 2, 4, 5);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(6, 10, 1, 2);
      ctx.fillRect(23, 3, 2, 2);
    } else if (region === 'metropolis') {
      // Gilded dwarven crown & base trim
      ctx.fillRect(0, 0, 32, 3);
      ctx.fillRect(0, 27, 32, 3);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(0, 1, 32, 1);
      ctx.fillRect(0, 28, 32, 1);
    } else if (region === 'halls') {
      // Glowing corrupted runes
      ctx.fillRect(12, 10, 8, 2);
      ctx.fillRect(15, 8, 2, 8);
      ctx.fillRect(12, 14, 8, 2);
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(15, 11, 2, 2);
    }

    // Wall-base contact ambient occlusion gradient (#2582 item 3) so walls ground cleanly on the floor
    const aoGrad = ctx.createLinearGradient(0, 25, 0, 32);
    aoGrad.addColorStop(0, 'rgba(0,0,0,0)');
    aoGrad.addColorStop(1, 'rgba(0,0,0,0.48)');
    ctx.fillStyle = aoGrad;
    ctx.fillRect(0, 25, 32, 7);
  });

  // 32x32 procedural bump map matching brick mortar seams
  const wallBump = makePixelTexture(
    32,
    (ctx) => {
      ctx.fillStyle = '#c8c8c8';
      ctx.fillRect(0, 0, 32, 32);
      const rows = [0, 8, 16, 24];
      for (let r = 0; r < rows.length; r++) {
        const y = rows[r];
        ctx.fillStyle = '#282828';
        ctx.fillRect(0, y + 7, 32, 1);
        const offset = r % 2 === 0 ? 0 : 8;
        for (let x = offset; x < 32; x += 16) {
          ctx.fillRect(x, y, 1, 8);
        }
      }
    },
    { srgb: false }
  );

  const wallTop = makePixelTexture(32, (ctx) => {
    ctx.fillStyle = '#191d22';
    ctx.fillRect(0, 0, 32, 32);
    ctx.fillStyle = meta.wallBase;
    ctx.fillRect(2, 2, 28, 28);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(6, 6, 20, 20);
    ctx.fillStyle = meta.wallAccent;
    ctx.fillRect(3, 3, 5, 3);
    ctx.fillRect(23, 24, 5, 4);
  });

  // 32x32 flagstone floor with cracks & beveled tiles
  const floor = makePixelTexture(32, (ctx) => {
    ctx.fillStyle = meta.floorBase;
    ctx.fillRect(0, 0, 32, 32);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(0, 0, 32, 1);
    ctx.fillRect(0, 0, 1, 32);
    ctx.fillRect(16, 0, 1, 32);
    ctx.fillRect(0, 16, 32, 1);

    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(2, 2, 12, 2);
    ctx.fillRect(18, 18, 12, 2);
    ctx.fillRect(2, 18, 12, 2);
    ctx.fillRect(18, 2, 12, 2);

    // Small stone crack
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(6, 7, 4, 1);
    ctx.fillRect(9, 8, 2, 2);
    ctx.fillRect(22, 22, 3, 1);
  });

  const floorBump = makePixelTexture(
    32,
    (ctx) => {
      ctx.fillStyle = '#b8b8b8';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#303030';
      ctx.fillRect(0, 0, 32, 1);
      ctx.fillRect(0, 0, 1, 32);
      ctx.fillRect(16, 0, 1, 32);
      ctx.fillRect(0, 16, 32, 1);
      ctx.fillRect(6, 7, 4, 1);
      ctx.fillRect(9, 8, 2, 2);
    },
    { srgb: false }
  );

  // Seamless scrolling 32x32 Water
  const water = makePixelTexture(
    32,
    (ctx) => {
      ctx.fillStyle = meta.isLava ? '#1b5e54' : meta.liquidBase;
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = meta.isLava ? '#48a898' : meta.liquidAccent;
      ctx.fillRect(3, 5, 10, 2);
      ctx.fillRect(17, 15, 11, 2);
      ctx.fillRect(6, 25, 9, 2);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(5, 5, 4, 1);
      ctx.fillRect(20, 15, 5, 1);
    },
    { repeat: true }
  );

  // Seamless scrolling 32x32 Molten Lava
  const lava = makePixelTexture(
    32,
    (ctx) => {
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(2, 4, 14, 5);
      ctx.fillRect(16, 16, 14, 6);
      ctx.fillRect(4, 24, 12, 4);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(5, 6, 7, 2);
      ctx.fillRect(19, 18, 8, 2);
      ctx.fillRect(7, 25, 5, 1);
    },
    { repeat: true }
  );

  const doorWood = makePixelTexture(32, (ctx) => {
    ctx.fillStyle = '#6e472b';
    ctx.fillRect(0, 0, 32, 32);
    ctx.fillStyle = '#4f301a';
    for (let x = 0; x < 32; x += 6) ctx.fillRect(x, 0, 1, 32);
    ctx.fillStyle = '#333b42';
    ctx.fillRect(0, 6, 32, 3);
    ctx.fillRect(0, 22, 32, 3);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(23, 14, 4, 4);
  });

  const doorLocked = makePixelTexture(32, (ctx) => {
    ctx.fillStyle = '#464d57';
    ctx.fillRect(0, 0, 32, 32);
    ctx.fillStyle = '#292e36';
    ctx.fillRect(0, 0, 32, 3);
    ctx.fillRect(0, 29, 32, 3);
    ctx.fillRect(4, 3, 3, 26);
    ctx.fillRect(25, 3, 3, 26);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(14, 12, 4, 8);
  });

  const embers = makePixelTexture(32, (ctx) => {
    ctx.fillStyle = '#242022';
    ctx.fillRect(0, 0, 32, 32);
    ctx.fillStyle = '#3d2a26';
    ctx.fillRect(4, 4, 24, 24);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(8, 10, 4, 3);
    ctx.fillRect(19, 20, 4, 2);
  });

  const pedestal = makePixelTexture(32, (ctx) => {
    ctx.fillStyle = '#524e46';
    ctx.fillRect(0, 0, 32, 32);
    ctx.fillStyle = '#8f836a';
    ctx.fillRect(3, 3, 26, 26);
    ctx.fillStyle = '#d4b464';
    ctx.fillRect(7, 7, 18, 18);
  });

  const veins =
    region === 'caves'
      ? makeVeinTexture(7, '#7dd3fc', 5)
      : region === 'halls'
        ? makeVeinTexture(13, '#f97316', 4)
        : null;

  const wallMaps = deriveNormalAndRoughness(wall, 3.0);
  const floorMaps = deriveNormalAndRoughness(floor, 2.2);

  return {
    wall,
    wallTop,
    wallBump,
    wallNormal: wallMaps.normal,
    wallRoughness: wallMaps.roughness,
    floor,
    floorBump,
    floorNormal: floorMaps.normal,
    floorRoughness: floorMaps.roughness,
    water,
    lava,
    doorWood,
    doorLocked,
    embers,
    pedestal,
    veins,
    dispose() {
      veins?.dispose();
      wall.dispose();
      wallTop.dispose();
      wallBump.dispose();
      wallMaps.normal.dispose();
      wallMaps.roughness.dispose();
      floor.dispose();
      floorBump.dispose();
      floorMaps.normal.dispose();
      floorMaps.roughness.dispose();
      water.dispose();
      lava.dispose();
      doorWood.dispose();
      doorLocked.dispose();
      embers.dispose();
      pedestal.dispose();
    },
  };
}
