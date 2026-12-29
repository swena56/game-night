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
  floorVariants: THREE.CanvasTexture[];
  floorBump: THREE.CanvasTexture;
  floorNormal: THREE.CanvasTexture;
  floorRoughness: THREE.CanvasTexture;
  floorNormalVariants: THREE.CanvasTexture[];
  floorRoughnessVariants: THREE.CanvasTexture[];
  waterNormal: THREE.CanvasTexture;
  lava: THREE.CanvasTexture;
  doorWood: THREE.CanvasTexture;
  doorLocked: THREE.CanvasTexture;
  embers: THREE.CanvasTexture;
  pedestal: THREE.CanvasTexture;
  /** Crystal seam mask for the walls (Crystal Warren); null elsewhere (#2588 item 8). */
  veins: THREE.CanvasTexture | null;
  dispose: () => void;
}

/**
 * One crystal seam per wall face for the Crystal Warren: a thick wandering trunk with a dim halo,
 * a couple of side branches and a few bright flecks. Used as a mask; the scene lights it by the
 * torchlight landing on the wall and shows it on only some wall blocks.
 */
function makeSeamTexture(seed: number): THREE.CanvasTexture {
  let st = seed >>> 0 || 1;
  const rnd = () => {
    st = (st * 1664525 + 1013904223) >>> 0;
    return st / 4294967296;
  };
  const trunk: [number, number][] = [];
  const branches: [number, number][][] = [];
  let x = 13 + Math.floor(rnd() * 6);
  for (let y = 3; y < 30; y++) {
    trunk.push([x, y]);
    if (rnd() < 0.45) x += rnd() < 0.5 ? -1 : 1;
    x = Math.max(6, Math.min(25, x));
    if ((y === 9 || y === 19) && branches.length < 2) {
      const dir = branches.length === 0 ? -1 : 1;
      const br: [number, number][] = [];
      let bx = x;
      let by = y;
      for (let i = 0; i < 6 + Math.floor(rnd() * 4); i++) {
        bx += dir;
        if (rnd() < 0.55) by += 1;
        br.push([bx, by]);
      }
      branches.push(br);
    }
  }
  return makePixelTexture(32, (ctx) => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 32, 32);
    // halo first, then the bright core on top
    ctx.fillStyle = '#0a2a3a';
    for (const [px, py] of trunk) ctx.fillRect(px - 2, py, 7, 1);
    for (const br of branches) for (const [px, py] of br) ctx.fillRect(px - 1, py - 1, 3, 3);
    ctx.fillStyle = '#0f6f9c';
    for (const [px, py] of trunk) ctx.fillRect(px - 1, py, 5, 1);
    for (const br of branches) for (const [px, py] of br) ctx.fillRect(px, py, 2, 1);
    ctx.fillStyle = '#1fa6d8';
    for (const [px, py] of trunk) ctx.fillRect(px, py, 3, 1);
    ctx.fillStyle = '#8fe3ff';
    for (let i = 0; i < 3; i++) {
      const [px, py] = trunk[Math.floor(rnd() * trunk.length)];
      ctx.fillRect(px + 1, py, 1, 2);
    }
  }, { repeat: true });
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

      // Weathered stone roughness: mortar & cracks stay matte (245), worn/damp stone faces catch soft torch sheen (154..225)
      const hC = lum(x, y);
      const rough = Math.max(154, Math.min(248, Math.round(248 - hC * 92)));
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

/** The ripples are the same for every region, and working them out is slow: draw them once per page. */
let waterNormalCanvas: HTMLCanvasElement | null = null;

/**
 * Seamless tangent-space ripples: many small wave trains with whole-number frequencies (so the tile repeats without a
 * seam), headings all round the compass and falling amplitudes. A single dominant train read as rows of worms.
 */
function drawWaterNormal(): HTMLCanvasElement {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const image = ctx.createImageData(size, size);
  let seed = 90173;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const trains = Array.from({ length: 18 }, (_, i) => {
    const heading = i * 2.399963 + rnd() * 0.5, freq = 2 + i * 0.55 + rnd();
    const fx = Math.round(Math.cos(heading) * freq), fy = Math.round(Math.sin(heading) * freq);
    return { fx: fx || (fy ? 0 : 1), fy, phase: rnd() * Math.PI * 2, amp: 1.5 / (2 + i * 0.55) };
  });
  const field = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let h = 0;
    for (const w of trains) {
      // sharpened crests, long troughs
      const s = Math.sin(((x * w.fx + y * w.fy) / size) * Math.PI * 2 + w.phase);
      h += w.amp * (s + 0.25 * s * s);
    }
    field[y * size + x] = h;
  }
  const height = (x: number, y: number) => field[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const nx = (height(x - 1, y) - height(x + 1, y)) * 1.5;
    const ny = (height(x, y - 1) - height(x, y + 1)) * 1.5;
    const len = Math.hypot(nx, ny, 1);
    const i = (y * size + x) * 4;
    image.data[i] = Math.round((nx / len * 0.5 + 0.5) * 255);
    image.data[i + 1] = Math.round((ny / len * 0.5 + 0.5) * 255);
    image.data[i + 2] = Math.round((1 / len * 0.5 + 0.5) * 255);
    image.data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

function createWaterNormalTexture(): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture((waterNormalCanvas ??= drawWaterNormal()));
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createRegionTextures(region: RegionId = 'sewers'): SewerTextureSet {
  const meta = REGION_META[region];

  // 64x64 weathered ashlar stone wall with chiselled bevels, recessed mortar, stone grain & region weathering
  const wall = makePixelTexture(64, (ctx) => {
    ctx.fillStyle = meta.wallBase;
    ctx.fillRect(0, 0, 64, 64);

    let wst = (region.charCodeAt(0) * 1291 + 47) >>> 0;
    const wrnd = () => {
      wst = (wst * 1664525 + 1013904223) >>> 0;
      return wst / 4294967296;
    };

    // 4 courses of hand-dressed stone blocks with staggered joints and organic value variation
    const rows = [0, 16, 32, 48];
    for (let r = 0; r < rows.length; r++) {
      const y = rows[r];
      const offset = r % 2 === 0 ? 0 : 16;
      for (let x = offset - 32; x < 64; x += 32) {
        const bx = Math.max(0, x);
        const bw = Math.min(64, x + 32) - bx;
        if (bw <= 0) continue;
        // Per-block weathered tone & slight warm/cool stone variation
        const v = (wrnd() - 0.45) * 0.16;
        ctx.fillStyle = v >= 0 ? `rgba(235,240,248,${v.toFixed(3)})` : `rgba(8,12,18,${(-v).toFixed(3)})`;
        ctx.fillRect(bx + 1, y + 1, Math.max(0, bw - 2), 14);
        // Subtle worn stone center highlight
        ctx.fillStyle = 'rgba(255,252,244,0.05)';
        ctx.fillRect(bx + 3, y + 3, Math.max(0, bw - 6), 8);
      }
      // Upper chiselled bevel catching overhead/torchlight
      ctx.fillStyle = 'rgba(240,246,255,0.14)';
      ctx.fillRect(0, y + 2, 64, 1);
      ctx.fillStyle = 'rgba(240,246,255,0.06)';
      ctx.fillRect(0, y + 3, 64, 1);
      // Recessed mortar shadow line
      ctx.fillStyle = 'rgba(6,9,14,0.46)';
      ctx.fillRect(0, y + 14, 64, 2);

      for (let x = offset; x < 64; x += 32) {
        ctx.fillStyle = 'rgba(6,9,14,0.48)';
        ctx.fillRect(x, y, 2, 16);
        ctx.fillStyle = 'rgba(240,246,255,0.10)';
        ctx.fillRect(x + 2, y + 2, 1, 11);
      }
    }

    // Fine weathered stone pockmarks, mineral speckles & hairline cracks
    for (let i = 0; i < 85; i++) {
      const px = Math.floor(wrnd() * 62) + 1;
      const py = Math.floor(wrnd() * 62) + 1;
      const sz = wrnd() < 0.72 ? 1 : 2;
      ctx.fillStyle = wrnd() < 0.5 ? 'rgba(6,9,14,0.20)' : 'rgba(230,238,248,0.09)';
      ctx.fillRect(px, py, sz, sz);
    }
    ctx.fillStyle = 'rgba(6,9,14,0.34)';
    ctx.fillRect(12, 8, 4, 2);
    ctx.fillRect(42, 22, 5, 2);
    ctx.fillRect(22, 38, 4, 3);
    ctx.fillRect(50, 52, 4, 2);

    // Region-distinct architectural details
    if (region === 'sewers') {
      // Damp cistern moss tufts & water seepage streaks
      ctx.fillStyle = 'rgba(42, 84, 58, 0.50)';
      ctx.fillRect(4, 36, 10, 8);
      ctx.fillRect(8, 44, 4, 10);
      ctx.fillRect(42, 48, 12, 8);
      ctx.fillStyle = 'rgba(84, 142, 92, 0.42)';
      ctx.fillRect(6, 38, 6, 4);
      ctx.fillRect(44, 50, 6, 4);
    } else if (region === 'prison') {
      // Recessed iron grate slit & bolted plates
      ctx.fillStyle = '#1b2028';
      ctx.fillRect(20, 20, 24, 10);
      ctx.fillStyle = '#8b99ad';
      for (let bx = 24; bx <= 40; bx += 6) ctx.fillRect(bx, 20, 2, 10);
    } else if (region === 'caves') {
      // Subtle embedded crystalline mineral flecks
      ctx.fillStyle = 'rgba(94, 178, 212, 0.42)';
      ctx.fillRect(10, 20, 4, 6);
      ctx.fillRect(46, 6, 4, 6);
      ctx.fillStyle = 'rgba(204, 242, 255, 0.42)';
      ctx.fillRect(11, 22, 2, 2);
    } else if (region === 'metropolis') {
      // Gilded dwarven cornice & plinth trim
      ctx.fillStyle = meta.wallAccent;
      ctx.fillRect(0, 0, 64, 5);
      ctx.fillRect(0, 55, 64, 5);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(0, 2, 64, 2);
      ctx.fillRect(0, 57, 64, 2);
    } else if (region === 'halls') {
      // Carved basalt relief, its edges worn pale with ash; heat has stained the lower courses a dull rust
      ctx.fillStyle = 'rgba(18, 14, 13, 0.55)';
      ctx.fillRect(24, 20, 16, 4);
      ctx.fillRect(30, 16, 4, 16);
      ctx.fillRect(24, 28, 16, 4);
      ctx.fillStyle = 'rgba(170, 160, 150, 0.16)';
      ctx.fillRect(24, 20, 16, 1);
      ctx.fillRect(24, 28, 16, 1);
      const heat = ctx.createLinearGradient(0, 40, 0, 64);
      heat.addColorStop(0, 'rgba(120, 52, 24, 0)');
      heat.addColorStop(1, 'rgba(120, 52, 24, 0.16)');
      ctx.fillStyle = heat;
      ctx.fillRect(0, 40, 64, 24);
    }

    // Subtle top rim edge highlight so wall tops separate cleanly from vertical stone faces
    ctx.fillStyle = 'rgba(220,234,248,0.12)';
    ctx.fillRect(0, 0, 64, 2);

    // Wall-base contact ambient occlusion gradient so walls ground naturally on the floor
    const aoGrad = ctx.createLinearGradient(0, 50, 0, 64);
    aoGrad.addColorStop(0, 'rgba(0,0,0,0)');
    aoGrad.addColorStop(1, 'rgba(4,7,12,0.38)');
    ctx.fillStyle = aoGrad;
    ctx.fillRect(0, 50, 64, 14);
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

  const wallTop = makePixelTexture(64, (ctx) => {
    // Detailed cut-stone cross-section with mortar lines, rubble core, and chipped edges
    ctx.fillStyle = meta.wallBase;
    ctx.fillRect(0, 0, 64, 64);
    // Outer dressed-stone rim blocks
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.fillRect(2, 2, 60, 10);
    ctx.fillRect(2, 52, 60, 10);
    ctx.fillRect(2, 12, 10, 40);
    ctx.fillRect(52, 12, 10, 40);
    // Mortar lines dividing rim blocks
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    for (const p of [0, 62]) {
      ctx.fillRect(0, p, 64, 2);
      ctx.fillRect(p, 0, 2, 64);
    }
    ctx.fillRect(12, 12, 40, 2);
    ctx.fillRect(12, 50, 40, 2);
    ctx.fillRect(12, 12, 2, 40);
    ctx.fillRect(50, 12, 2, 40);
    for (const s of [20, 42]) {
      ctx.fillRect(s, 0, 2, 12);
      ctx.fillRect(s + 4, 52, 2, 12);
      ctx.fillRect(0, s + 2, 12, 2);
      ctx.fillRect(52, s - 2, 12, 2);
    }
    // Inner dressed rubble fill
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(14, 14, 36, 36);
    const coreStones = [
      [16, 16, 15, 14],
      [33, 16, 15, 16],
      [16, 32, 17, 16],
      [35, 34, 13, 14],
    ];
    for (const [sx, sy, sw, sh] of coreStones) {
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(sx, sy, sw, sh);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(sx, sy + sh - 1, sw, 1);
      ctx.fillRect(sx + sw - 1, sy, 1, sh);
    }
    // Subtle moss/weathering on corners
    ctx.fillStyle = meta.wallAccent;
    ctx.globalAlpha = 0.45;
    ctx.fillRect(4, 4, 7, 5);
    ctx.fillRect(51, 53, 8, 6);
    ctx.globalAlpha = 1;
  }, { repeat: true });

  // 8 visually distinct 64x64 weathered medieval stone floor tile variations
  const makeFloorVariant = (variantIdx: number): THREE.CanvasTexture =>
    makePixelTexture(64, (ctx) => {
      ctx.fillStyle = meta.floorBase;
      ctx.fillRect(0, 0, 64, 64);

      let st = (region.charCodeAt(0) * 977 + 131 + variantIdx * 7919) >>> 0;
      const rnd = () => {
        st = (st * 1664525 + 1013904223) >>> 0;
        return st / 4294967296;
      };

      // Choose distinct flagstone layout per variant (reduced prominent grid seams)
      const layouts: Array<Array<{ x: number; y: number; w: number; h: number }>> = [
        [
          { x: 1, y: 1, w: 30, h: 29 },
          { x: 33, y: 1, w: 30, h: 33 },
          { x: 1, y: 32, w: 27, h: 31 },
          { x: 30, y: 36, w: 33, h: 27 },
        ],
        [
          { x: 1, y: 1, w: 40, h: 28 },
          { x: 43, y: 1, w: 20, h: 28 },
          { x: 1, y: 31, w: 22, h: 32 },
          { x: 25, y: 31, w: 38, h: 32 },
        ],
        [
          { x: 1, y: 1, w: 28, h: 42 },
          { x: 31, y: 1, w: 32, h: 22 },
          { x: 31, y: 25, w: 32, h: 38 },
          { x: 1, y: 45, w: 28, h: 18 },
        ],
        [
          { x: 1, y: 1, w: 62, h: 20 },
          { x: 1, y: 23, w: 30, h: 20 },
          { x: 33, y: 23, w: 30, h: 20 },
          { x: 1, y: 45, w: 42, h: 18 },
          { x: 45, y: 45, w: 18, h: 18 },
        ],
        [
          { x: 1, y: 1, w: 20, h: 20 },
          { x: 23, y: 1, w: 20, h: 20 },
          { x: 45, y: 1, w: 18, h: 30 },
          { x: 1, y: 23, w: 42, h: 20 },
          { x: 1, y: 45, w: 28, h: 18 },
          { x: 31, y: 45, w: 32, h: 18 },
        ],
        [
          { x: 1, y: 1, w: 34, h: 34 },
          { x: 37, y: 1, w: 26, h: 16 },
          { x: 37, y: 19, w: 26, h: 16 },
          { x: 1, y: 37, w: 18, h: 26 },
          { x: 21, y: 37, w: 42, h: 26 },
        ],
        [
          { x: 1, y: 1, w: 46, h: 46 },
          { x: 49, y: 1, w: 14, h: 22 },
          { x: 49, y: 25, w: 14, h: 22 },
          { x: 1, y: 49, w: 30, h: 14 },
          { x: 33, y: 49, w: 30, h: 14 },
        ],
        [
          { x: 1, y: 1, w: 24, h: 30 },
          { x: 27, y: 1, w: 36, h: 30 },
          { x: 1, y: 33, w: 36, h: 30 },
          { x: 39, y: 33, w: 24, h: 30 },
        ],
      ];

      const blocks = layouts[variantIdx % layouts.length];
      for (const b of blocks) {
        const shade = (rnd() - 0.44) * 0.14;
        ctx.fillStyle = shade >= 0 ? `rgba(242,248,255,${shade.toFixed(3)})` : `rgba(8,12,18,${(-shade).toFixed(3)})`;
        ctx.fillRect(b.x, b.y, b.w, b.h);
        // Worn stone center catching light
        if (b.w > 12 && b.h > 12) {
          ctx.fillStyle = 'rgba(255,250,242,0.045)';
          ctx.fillRect(b.x + 3, b.y + 3, b.w - 6, b.h - 6);
        }
        // Crisp chiselled bevel catching torchlight & cool ambient
        ctx.fillStyle = 'rgba(235,244,255,0.11)';
        ctx.fillRect(b.x, b.y, b.w, 1);
        ctx.fillRect(b.x, b.y, 1, b.h);
        // Soft weathered mortar seam
        ctx.fillStyle = 'rgba(6,10,16,0.28)';
        ctx.fillRect(b.x, b.y + b.h, b.w + 1, 1);
        ctx.fillRect(b.x + b.w, b.y, 1, b.h + 1);
      }

      // Organic micro-grit & weathered stone grain
      for (let i = 0; i < 80; i++) {
        const px = Math.floor(rnd() * 62) + 1;
        const py = Math.floor(rnd() * 62) + 1;
        const sz = rnd() < 0.72 ? 1 : 2;
        ctx.fillStyle = rnd() < 0.5 ? 'rgba(6,10,16,0.16)' : 'rgba(235,242,250,0.08)';
        ctx.fillRect(px, py, sz, sz);
      }

      // Variant-specific weathering: cracks, dirt, moss, dampness, chips
      if (variantIdx === 1 || variantIdx === 5) {
        // Fine branching stone crack
        ctx.fillStyle = 'rgba(0,0,0,0.34)';
        let cx = 12 + Math.floor(rnd() * 24);
        let cy = 8 + Math.floor(rnd() * 16);
        for (let k = 0; k < 20; k++) {
          ctx.fillRect(cx, cy, 1, 1);
          cx += rnd() < 0.65 ? 1 : 0;
          cy += rnd() < 0.55 ? 1 : -1;
        }
      }
      if (variantIdx === 2 || variantIdx === 6) {
        // Moss patches along mortar seams
        ctx.fillStyle = region === 'sewers' ? 'rgba(62,118,74,0.42)' : 'rgba(72,96,68,0.28)';
        for (let m = 0; m < 4; m++) {
          const mx = Math.floor(rnd() * 48) + 4;
          const my = Math.floor(rnd() * 48) + 4;
          ctx.fillRect(mx, my, 5 + Math.floor(rnd() * 6), 3 + Math.floor(rnd() * 4));
        }
      }
      if (variantIdx === 3 || variantIdx === 7) {
        // Subtle damp patch / mineral stain
        ctx.fillStyle = 'rgba(18,32,38,0.22)';
        const dx = 10 + Math.floor(rnd() * 22);
        const dy = 10 + Math.floor(rnd() * 22);
        ctx.fillRect(dx, dy, 18, 14);
        ctx.fillStyle = 'rgba(180,220,215,0.06)';
        ctx.fillRect(dx + 3, dy + 2, 8, 3);
      }
      if (variantIdx === 4) {
        // Dusty dirt / grit accumulation in corner
        ctx.fillStyle = region === 'halls' ? 'rgba(150,142,134,0.2)' : 'rgba(84,72,56,0.24)';
        ctx.fillRect(2, 42, 22, 20);
        ctx.fillRect(10, 36, 14, 10);
      }
      if (region === 'halls') {
        // Volcanic stone: ash settled in the joints, soot scorch on a few slabs, a dull rust bloom where heat
        // rose through the stone, and fine basalt vesicles. Kept faint so the slab layout still reads.
        for (const b of blocks) {
          ctx.fillStyle = 'rgba(160,152,144,0.13)';
          ctx.fillRect(b.x, b.y + b.h, b.w + 1, 1);
          ctx.fillRect(b.x + b.w, b.y, 1, b.h + 1);
          const r = rnd();
          if (r < 0.22) {
            const g = ctx.createRadialGradient(b.x + b.w * 0.5, b.y + b.h * 0.5, 1, b.x + b.w * 0.5, b.y + b.h * 0.5, Math.max(b.w, b.h) * 0.6);
            g.addColorStop(0, 'rgba(10,8,7,0.34)');
            g.addColorStop(1, 'rgba(10,8,7,0)');
            ctx.fillStyle = g;
            ctx.fillRect(b.x, b.y, b.w, b.h);
          } else if (r < 0.36) {
            const g = ctx.createRadialGradient(b.x + b.w * 0.4, b.y + b.h * 0.6, 1, b.x + b.w * 0.4, b.y + b.h * 0.6, Math.max(b.w, b.h) * 0.55);
            g.addColorStop(0, 'rgba(128,62,30,0.2)');
            g.addColorStop(1, 'rgba(128,62,30,0)');
            ctx.fillStyle = g;
            ctx.fillRect(b.x, b.y, b.w, b.h);
          }
        }
        for (let i = 0; i < 46; i++) {
          const px = Math.floor(rnd() * 62) + 1;
          const py = Math.floor(rnd() * 62) + 1;
          ctx.fillStyle = rnd() < 0.6 ? 'rgba(6,5,5,0.3)' : 'rgba(176,168,160,0.12)';
          ctx.fillRect(px, py, 1, 1);
        }
      } else {
        // The other regions get the same per-slab finish the volcanic stone has (#detail parity with floor 21):
        // something settled in the joints, a few slabs stained or worn, and the region's own grain.
        const P: Record<string, { joint: string; stains: [number, string][]; grain: [string, string]; extra?: (b: { x: number; y: number; w: number; h: number }) => void }> = {
          // silt and slime in the joints, damp-dark slabs, algae blooms, pale lime flecks
          sewers: { joint: 'rgba(34,58,40,0.22)', stains: [[0.24, 'rgba(10,22,24,0.3)'], [0.14, 'rgba(46,86,50,0.22)']], grain: ['rgba(4,10,10,0.26)', 'rgba(200,214,196,0.1)'] },
          // grime in the joints, rust blooms and old dark stains; slabs worn pale down the middle where feet go
          prison: {
            joint: 'rgba(8,8,10,0.3)',
            stains: [[0.16, 'rgba(112,54,24,0.22)'], [0.12, 'rgba(26,16,13,0.28)']],
            grain: ['rgba(6,6,8,0.28)', 'rgba(196,192,186,0.1)'],
            extra: (b) => {
              if (rnd() < 0.3 && b.w > 14 && b.h > 14) {
                ctx.fillStyle = 'rgba(220,214,204,0.06)';
                ctx.fillRect(b.x + b.w * 0.3, b.y + 2, b.w * 0.4, b.h - 4);
              }
            },
          },
          // uneven cave stone: ochre mineral blooms, cold dark hollows, crystal glints in the grain
          caves: {
            joint: 'rgba(14,12,18,0.3)',
            stains: [[0.18, 'rgba(126,90,44,0.22)'], [0.2, 'rgba(10,10,20,0.3)']],
            grain: ['rgba(8,8,12,0.28)', 'rgba(170,210,240,0.16)'],
          },
          // gold dust in the joints, pale marble veins across the slabs, soot where braziers stood
          metropolis: {
            joint: 'rgba(196,158,72,0.2)',
            stains: [[0.14, 'rgba(12,10,8,0.3)'], [0.1, 'rgba(160,120,50,0.14)']],
            grain: ['rgba(8,6,6,0.24)', 'rgba(240,226,200,0.1)'],
            extra: (b) => {
              if (rnd() < 0.45) {
                ctx.strokeStyle = 'rgba(236,228,214,0.13)';
                ctx.lineWidth = 0.7;
                ctx.beginPath();
                let vx = b.x + rnd() * b.w * 0.3, vy = b.y + rnd() * b.h;
                ctx.moveTo(vx, vy);
                for (let k = 0; k < 4; k++) {
                  vx += b.w * (0.15 + rnd() * 0.2);
                  vy += (rnd() - 0.5) * b.h * 0.4;
                  ctx.lineTo(Math.min(b.x + b.w, vx), Math.max(b.y, Math.min(b.y + b.h, vy)));
                }
                ctx.stroke();
              }
            },
          },
        };
        const p = P[region];
        if (p) {
          for (const b of blocks) {
            ctx.fillStyle = p.joint;
            ctx.fillRect(b.x, b.y + b.h, b.w + 1, 1);
            ctx.fillRect(b.x + b.w, b.y, 1, b.h + 1);
            let r = rnd();
            for (const [chance, col] of p.stains) {
              if (r < chance) {
                const cx = b.x + b.w * (0.3 + rnd() * 0.4), cy = b.y + b.h * (0.3 + rnd() * 0.4);
                const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, Math.max(b.w, b.h) * 0.6);
                g.addColorStop(0, col);
                g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));
                ctx.fillStyle = g;
                ctx.fillRect(b.x, b.y, b.w, b.h);
                break;
              }
              r -= chance;
            }
            p.extra?.(b);
          }
          for (let i = 0; i < 46; i++) {
            const px = Math.floor(rnd() * 62) + 1;
            const py = Math.floor(rnd() * 62) + 1;
            ctx.fillStyle = rnd() < 0.6 ? p.grain[0] : p.grain[1];
            ctx.fillRect(px, py, 1, 1);
          }
        }
      }
    }, { repeat: true }); // repeat: water samples the stone as a pool bed in world space

  const floorVariants = Array.from({ length: 8 }, (_, i) => makeFloorVariant(i));
  const floor = floorVariants[0];

  const floorBump = makePixelTexture(
    64,
    (ctx) => {
      ctx.fillStyle = '#c4c4c4';
      ctx.fillRect(0, 0, 64, 64);
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(0, 0, 64, 2);
      ctx.fillRect(0, 0, 2, 64);
      ctx.fillRect(32, 0, 2, 34);
      ctx.fillRect(28, 30, 2, 34);
      ctx.fillRect(0, 30, 32, 2);
      ctx.fillRect(30, 34, 34, 2);
      ctx.fillRect(10, 12, 8, 1);
      ctx.fillRect(17, 13, 4, 2);
      ctx.fillRect(42, 46, 9, 1);
    },
    { srgb: false }
  );

  const waterNormal = createWaterNormalTexture();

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
    ctx.fillStyle = '#9c663a';
    ctx.fillRect(0, 0, 32, 32);
    ctx.fillStyle = '#b47a49';
    for (let x = 2; x < 32; x += 6) ctx.fillRect(x, 0, 3, 32);
    ctx.fillStyle = '#633c1e';
    for (let x = 0; x < 32; x += 6) ctx.fillRect(x, 0, 1, 32);
    ctx.fillStyle = '#47515e';
    ctx.fillRect(0, 6, 32, 3);
    ctx.fillRect(0, 22, 32, 3);
    ctx.fillStyle = '#7b8a9c';
    ctx.fillRect(0, 6, 32, 1);
    ctx.fillRect(0, 22, 32, 1);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(23, 14, 4, 4);
  });

  const doorLocked = makePixelTexture(32, (ctx) => {
    ctx.fillStyle = '#5c6675';
    ctx.fillRect(0, 0, 32, 32);
    ctx.fillStyle = '#363e4a';
    ctx.fillRect(0, 0, 32, 3);
    ctx.fillRect(0, 29, 32, 3);
    ctx.fillRect(4, 3, 3, 26);
    ctx.fillRect(25, 3, 3, 26);
    ctx.fillStyle = '#7c8899';
    ctx.fillRect(7, 4, 18, 2);
    ctx.fillStyle = '#fbbf24';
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

  // the Sanctum's glowing cracks are now fissure decals placed around the lava (render/volcanic.ts), not a mask
  // repeated over random flagstones
  const veins = region === 'caves' ? makeSeamTexture(7) : null;

  const wallMaps = deriveNormalAndRoughness(wall, 3.0);
  // Each color variant has its own stone joints and damage; its relief must follow those same features.
  const floorMaps = floorVariants.map((variant) => deriveNormalAndRoughness(variant, 2.2));

  return {
    wall,
    wallTop,
    wallBump,
    wallNormal: wallMaps.normal,
    wallRoughness: wallMaps.roughness,
    floor,
    floorVariants,
    floorBump,
    floorNormal: floorMaps[0].normal,
    floorRoughness: floorMaps[0].roughness,
    floorNormalVariants: floorMaps.map((maps) => maps.normal),
    floorRoughnessVariants: floorMaps.map((maps) => maps.roughness),
    waterNormal,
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
      for (let i = 1; i < floorVariants.length; i++) floorVariants[i].dispose();
      floorBump.dispose();
      for (const maps of floorMaps) {
        maps.normal.dispose();
        maps.roughness.dispose();
      }
      waterNormal.dispose();
      lava.dispose();
      doorWood.dispose();
      doorLocked.dispose();
      embers.dispose();
      pedestal.dispose();
    },
  };
}
