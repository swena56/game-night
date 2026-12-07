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
  floor: THREE.CanvasTexture;
  floorBump: THREE.CanvasTexture;
  water: THREE.CanvasTexture;
  lava: THREE.CanvasTexture;
  doorWood: THREE.CanvasTexture;
  doorLocked: THREE.CanvasTexture;
  embers: THREE.CanvasTexture;
  pedestal: THREE.CanvasTexture;
  dispose: () => void;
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

  return {
    wall,
    wallTop,
    wallBump,
    floor,
    floorBump,
    water,
    lava,
    doorWood,
    doorLocked,
    embers,
    pedestal,
    dispose() {
      wall.dispose();
      wallTop.dispose();
      wallBump.dispose();
      floor.dispose();
      floorBump.dispose();
      water.dispose();
      lava.dispose();
      doorWood.dispose();
      doorLocked.dispose();
      embers.dispose();
      pedestal.dispose();
    },
  };
}
