import * as THREE from 'three';
import type { RegionId } from '../core/types';
import { REGION_META } from '../core/content';

function makePixelTexture(size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestMipmapLinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface SewerTextureSet {
  wall: THREE.CanvasTexture;
  wallTop: THREE.CanvasTexture;
  floor: THREE.CanvasTexture;
  water: THREE.CanvasTexture;
  doorWood: THREE.CanvasTexture;
  doorLocked: THREE.CanvasTexture;
  embers: THREE.CanvasTexture;
  pedestal: THREE.CanvasTexture;
  dispose: () => void;
}

export function createRegionTextures(region: RegionId = 'sewers'): SewerTextureSet {
  const meta = REGION_META[region];

  // Region-themed stone brick wall (16x16 pixel-art inspired)
  const wall = makePixelTexture(16, (ctx) => {
    ctx.fillStyle = meta.wallBase;
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#181a1f';
    ctx.fillRect(0, 4, 16, 1);
    ctx.fillRect(0, 10, 16, 1);
    ctx.fillRect(0, 15, 16, 1);
    ctx.fillRect(7, 0, 1, 5);
    ctx.fillRect(3, 5, 1, 5);
    ctx.fillRect(12, 5, 1, 5);
    ctx.fillRect(8, 11, 1, 5);
    // Region accent detail (moss / iron bars / crystals / gold trim / demonic runes)
    ctx.fillStyle = meta.wallAccent;
    if (region === 'metropolis') {
      ctx.fillRect(0, 0, 16, 2);
      ctx.fillRect(0, 13, 16, 2);
    } else if (region === 'caves') {
      ctx.fillRect(2, 6, 2, 3);
      ctx.fillRect(11, 1, 2, 3);
    } else if (region === 'halls') {
      ctx.fillRect(6, 6, 4, 3);
      ctx.fillRect(2, 12, 3, 2);
    } else {
      ctx.fillRect(0, 9, 4, 3);
      ctx.fillRect(11, 12, 4, 3);
    }
  });

  const wallTop = makePixelTexture(16, (ctx) => {
    ctx.fillStyle = '#1e2228';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = meta.wallBase;
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillStyle = meta.wallAccent;
    ctx.fillRect(2, 2, 3, 2);
    ctx.fillRect(11, 12, 3, 2);
  });

  const floor = makePixelTexture(16, (ctx) => {
    ctx.fillStyle = meta.floorBase;
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(0, 0, 16, 1);
    ctx.fillRect(0, 0, 1, 16);
    ctx.fillRect(8, 0, 1, 16);
    ctx.fillRect(0, 8, 16, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(2, 2, 4, 4);
    ctx.fillRect(10, 10, 4, 4);
  });

  // Water (or glowing molten Lava in Demon Halls!)
  const water = makePixelTexture(16, (ctx) => {
    ctx.fillStyle = meta.liquidBase;
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = meta.liquidAccent;
    ctx.fillRect(2, 3, 5, 2);
    ctx.fillRect(9, 10, 5, 2);
    if (meta.isLava) {
      ctx.fillStyle = '#fde047';
      ctx.fillRect(3, 3, 2, 1);
      ctx.fillRect(11, 10, 3, 1);
    }
  });

  // Wooden dungeon door
  const doorWood = makePixelTexture(16, (ctx) => {
    ctx.fillStyle = '#6e472b';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#52331d';
    for (let x = 0; x < 16; x += 4) ctx.fillRect(x, 0, 1, 16);
    ctx.fillStyle = '#3d454d'; // Iron bands
    ctx.fillRect(0, 3, 16, 2);
    ctx.fillRect(0, 11, 16, 2);
    ctx.fillStyle = '#d4a34a'; // Brass handle
    ctx.fillRect(12, 7, 2, 2);
  });

  // Locked iron-reinforced door
  const doorLocked = makePixelTexture(16, (ctx) => {
    ctx.fillStyle = '#464d57';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#2e343b';
    ctx.fillRect(0, 0, 16, 2);
    ctx.fillRect(0, 14, 16, 2);
    ctx.fillRect(2, 2, 2, 12);
    ctx.fillRect(12, 2, 2, 12);
    ctx.fillStyle = '#facc15'; // Gold keyhole
    ctx.fillRect(7, 6, 2, 4);
  });

  // Charred embers
  const embers = makePixelTexture(16, (ctx) => {
    ctx.fillStyle = '#262223';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#3b2d2a';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillStyle = '#d95d24';
    ctx.fillRect(4, 5, 2, 2);
    ctx.fillRect(10, 10, 2, 1);
  });

  // Ornate treasure pedestal
  const pedestal = makePixelTexture(16, (ctx) => {
    ctx.fillStyle = '#59554d';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#8f846e';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillStyle = '#c4a962';
    ctx.fillRect(4, 4, 8, 8);
  });

  return {
    wall,
    wallTop,
    floor,
    water,
    doorWood,
    doorLocked,
    embers,
    pedestal,
    dispose() {
      wall.dispose();
      wallTop.dispose();
      floor.dispose();
      water.dispose();
      doorWood.dispose();
      doorLocked.dispose();
      embers.dispose();
      pedestal.dispose();
    },
  };
}
