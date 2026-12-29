import * as THREE from 'three';
import { TileType, type DungeonFloor } from '../core/types';
import { CompactInstancedMesh } from './compactInstances';

/**
 * Volcanic floors (Ashen Sanctum): molten lava, the warm light it throws on the stone around it, and the glowing
 * fissures that run out from its banks.
 *
 * Lava is one shared material over every lava tile, shaded in world space so the flow never repeats tile by tile:
 *   - slow currents from domain-warped noise carry plates of dark cooling crust (a Voronoi field) whose seams glow;
 *   - a broad temperature field opens hot channels, and the crust thickens toward the banks;
 *   - a known-lava mask (one texel per tile, bilinear) finds the banks, where an irregular basalt lip creeps in;
 *   - the colour ramp runs crust → deep red-brown → orange → amber → yellow-white, never flat saturated red;
 *   - High adds restrained bubbles and a faint heat shimmer; Low drops to fewer noise octaves.
 * Crust and the basalt lip are real lit stone (they take torchlight); the molten part is emissive.
 */

export interface LavaUniforms {
  uLavaTime: { value: number };
  uLavaDetail: { value: number };
  uLavaMask: { value: THREE.Texture | null };
  uLavaSize: { value: THREE.Vector2 };
}

export function createLavaUniforms(): LavaUniforms {
  return { uLavaTime: { value: 0 }, uLavaDetail: { value: 2 }, uLavaMask: { value: null }, uLavaSize: { value: new THREE.Vector2(1, 1) } };
}

/** Known-lava mask: 255 on lava the viewer has seen, 0 elsewhere (so hidden terrain never shapes a bank). */
export function createLavaMask(width: number, height: number): { data: Uint8Array; texture: THREE.DataTexture } {
  const data = new Uint8Array(width * height * 4);
  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.UnsignedByteType);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  return { data, texture };
}

/** Write the mask from a per-tile "known lava" test; true when anything changed. */
export function updateLavaMask(mask: { data: Uint8Array; texture: THREE.DataTexture }, count: number, isLava: (idx: number) => boolean): boolean {
  let changed = false;
  for (let i = 0; i < count; i++) {
    const v = isLava(i) ? 255 : 0;
    const o = i * 4;
    if (mask.data[o] !== v) {
      mask.data[o] = mask.data[o + 1] = mask.data[o + 2] = v;
      mask.data[o + 3] = 255;
      changed = true;
    }
  }
  if (changed) mask.texture.needsUpdate = true;
  return changed;
}

const NOISE_GLSL = /* glsl */ `
  float lvHash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  vec2 lvHash2(vec2 p) { float n = lvHash(p); return vec2(n, lvHash(p + n + 17.0)); }
  float lvNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(lvHash(i), lvHash(i + vec2(1.0, 0.0)), u.x), mix(lvHash(i + vec2(0.0, 1.0)), lvHash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float lvFbm(vec2 p, float octaves) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= octaves) break;
      v += a * lvNoise(p);
      p = p * 2.03 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v / (1.0 - pow(0.5, octaves));
  }
  // x: distance to the nearest plate edge (F2 - F1), y: per-plate random
  vec2 lvVoronoi(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    float f1 = 8.0, f2 = 8.0; vec2 id = vec2(0.0);
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec2 g = vec2(float(x), float(y));
      vec2 r = g + lvHash2(i + g) * 0.85 + 0.075 - f;
      float d = dot(r, r);
      if (d < f1) { f2 = f1; f1 = d; id = i + g; } else if (d < f2) { f2 = d; }
    }
    return vec2(sqrt(max(f2, 0.0)) - sqrt(max(f1, 0.0)), lvHash(id));
  }
  vec3 lvRamp(float x) {
    vec3 c = mix(vec3(0.0), vec3(0.24, 0.035, 0.01), smoothstep(0.03, 0.24, x));
    c = mix(c, vec3(0.85, 0.2, 0.025), smoothstep(0.24, 0.52, x));
    c = mix(c, vec3(1.0, 0.45, 0.07), smoothstep(0.52, 0.78, x));
    return mix(c, vec3(1.0, 0.8, 0.42), smoothstep(0.8, 1.0, x));
  }
`;

/** The lava surface: a lit stone material whose molten parts are emissive. Instance colour red = visibility (1 seen now). */
export function createLavaMaterial(u: LavaUniforms): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86, metalness: 0, emissive: 0xffffff });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLavaWorld;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        {
          vec4 lw = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            lw = instanceMatrix * lw;
          #endif
          vLavaWorld = (modelMatrix * lw).xyz;
        }`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uLavaTime;
        uniform float uLavaDetail;
        uniform sampler2D uLavaMask;
        uniform vec2 uLavaSize;
        varying vec3 vLavaWorld;
        ${NOISE_GLSL}
        float lvTemp; float lvVis;`)
      .replace('#include <color_fragment>', `
        vec2 lp = vLavaWorld.xz;
        float lt = uLavaTime;
        float oct = uLavaDetail >= 1.0 ? 4.0 : 2.0;
        #if defined( USE_COLOR )
          lvVis = vColor.r;
        #else
          lvVis = 1.0;
        #endif
        if (uLavaDetail >= 2.0) lp += vec2(sin(lp.y * 7.0 + lt * 2.1), cos(lp.x * 6.0 + lt * 1.7)) * 0.01;
        float bank = texture2D(uLavaMask, (lp + 0.5) / uLavaSize).r;
        vec2 flow = vec2(lt * 0.035, lt * 0.022);
        vec2 warp = vec2(lvFbm(lp * 0.42 + flow, oct), lvFbm(lp * 0.42 - flow.yx + 5.2, oct));
        vec2 q = lp * 0.9 + (warp - 0.5) * 1.7;
        float heat = lvFbm(q * 0.75 + vec2(0.0, -lt * 0.018), oct);
        vec2 vor = lvVoronoi(q * 2.3 + warp * 0.8);
        float seam = 1.0 - smoothstep(0.02, 0.09 + heat * 0.08, vor.x);
        float inner = smoothstep(0.55, 0.95, bank + (lvNoise(lp * 3.1) - 0.5) * 0.2);
        float crust = smoothstep(0.52, 0.74, (1.0 - heat) * 0.9 + vor.y * 0.16 + (1.0 - inner) * 0.42);
        // crust plates keep a dull red heat underneath; open melt runs orange to amber, white-hot only at the peaks
        float temp = mix(0.3 + heat * 0.58, max(0.1 + heat * 0.06, seam * (0.42 + heat * 0.42)), crust);
        if (uLavaDetail >= 2.0) {
          vec2 bc = floor(lp * 1.3);
          float br = lvHash(bc + 3.1);
          if (br > 0.7) {
            float ph = fract(lt * (0.16 + br * 0.18) + br * 7.0);
            vec2 bf = fract(lp * 1.3) - 0.5 - (lvHash2(bc) - 0.5) * 0.45;
            float d = length(bf), rad = ph * 0.2;
            float dome = smoothstep(rad + 0.02, 0.0, d) * ph * 0.35;
            float ring = smoothstep(0.035, 0.0, abs(d - rad)) * (1.0 - ph) * step(ph, 0.9) * 0.5;
            temp += (dome + ring) * inner * (1.0 - crust * 0.8);
          }
        }
        // an irregular basalt lip creeps 0.05-0.3 of a tile out over the melt, so banks never follow the tile grid
        float lip = 1.0 - smoothstep(0.52, 0.7, bank + (lvNoise(lp * 4.3 + 3.0) - 0.5) * 0.22 + (lvFbm(lp * 1.7, 2.0) - 0.5) * 0.2);
        temp = clamp(temp * (1.0 - lip), 0.0, 1.0);
        lvTemp = temp;
        // cooled crust is near-black basalt with a little ash; the bank lip is paler scorched rock
        vec3 crustCol = vec3(0.07, 0.06, 0.056) * (0.7 + vor.y * 0.5) * (0.85 + lvNoise(q * 9.0) * 0.3);
        vec3 lipCol = vec3(0.11, 0.098, 0.09) * (0.8 + lvNoise(lp * 5.0) * 0.4);
        float solid = max(crust * (1.0 - seam), lip);
        diffuseColor.rgb = mix(crustCol * 0.25, mix(crustCol, lipCol, lip), solid) * lvVis;
      `)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance = lvRamp(lvTemp) * (0.4 + 0.65 * lvTemp) * lvVis * lvVis;`);
  };
  material.customProgramCacheKey = () => 'volcanic-lava-v3';
  return material;
}

/** Warm light that pools on the stone around known lava: 0..1 per tile, fading over ~2.5 tiles. */
export function bakeLavaLight(floor: DungeonFloor, knownLava: (idx: number) => boolean, radius = 2.6): Float32Array {
  const { width: W, height: H } = floor;
  const out = new Float32Array(W * H);
  const r = Math.ceil(radius);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const idx = y * W + x;
    if (!knownLava(idx)) continue;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || (!dx && !dy)) continue;
      const v = Math.pow(Math.max(0, 1 - Math.hypot(dx, dy) / (radius + 0.4)), 1.6);
      const j = ny * W + nx;
      // saturating sum: two pools side by side warm the stone a little more, never twice as much
      out[j] = 1 - (1 - out[j]) * (1 - v * 0.7);
    }
  }
  for (let i = 0; i < out.length; i++) if (knownLava(i)) out[i] = 0;
  return out;
}

/* ----------------------------------------------------------------------------------------------------------------
 * Fissures: branching volcanic fractures with charred edges around a recessed molten core. They gather around lava
 * banks and radiate away from them; out in the halls they are rare and mostly cooled.
 * -------------------------------------------------------------------------------------------------------------- */

export interface FissureItem {
  idx: number;
  m: THREE.Matrix4;
  /** r = visibility (1, scene halves it when remembered), g = heat 0..1 */
  col: THREE.Color;
}

const GROUND = new Set<TileType>([TileType.Floor, TileType.Embers, TileType.Grass, TileType.TrapHidden, TileType.TrapRevealed, TileType.TrapTriggered, TileType.PressurePlate]);

function fissureHash(x: number, y: number, seed: number, salt: number): number {
  let h = (x * 374761393 + y * 668265263 + seed * 2246822519 + salt * 3266489917) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Distance in steps from each ground tile to the nearest lava tile (up to `max`; 255 beyond). */
export function lavaDistances(floor: DungeonFloor, max = 4): Uint8Array {
  const { width: W, height: H, tiles } = floor;
  const dist = new Uint8Array(W * H).fill(255);
  let frontier: number[] = [];
  for (let i = 0; i < tiles.length; i++) if (tiles[i].type === TileType.Lava) { dist[i] = 0; frontier.push(i); }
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

/** Where fissures go: dense along lava banks, thinning out to a rare cooled crack in the open halls. */
export function placeFissures(floor: DungeonFloor, seed: number): { idx: number; x: number; z: number; angle: number; len: number; width: number; heat: number; variant: number }[] {
  const { width: W, height: H, tiles } = floor;
  const dist = lavaDistances(floor, 4);
  const out: { idx: number; x: number; z: number; angle: number; len: number; width: number; heat: number; variant: number }[] = [];
  const taken = new Set<number>();
  const rateByDist = [0, 0.26, 0.12, 0.05, 0.02];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const idx = y * W + x;
    if (!GROUND.has(tiles[idx].type)) continue;
    const d = dist[idx];
    const rate = d <= 4 ? rateByDist[d] : 0.008;
    if (fissureHash(x, y, seed, 1) >= rate) continue;
    // never two side by side: a web of cracks reads as texture, not as the ground splitting
    if (taken.has(idx - 1) || taken.has(idx - W) || taken.has(idx - W - 1) || taken.has(idx - W + 1)) continue;
    taken.add(idx);
    // direction away from the nearest lava (sum of the lava around), so cracks radiate from the banks
    let ax = 0, az = 0;
    if (d <= 4) {
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        if (tiles[ny * W + nx].type !== TileType.Lava) continue;
        const k = 1 / (dx * dx + dy * dy);
        ax -= dx * k;
        az -= dy * k;
      }
    }
    const jitter = (fissureHash(x, y, seed, 2) - 0.5) * 0.9;
    const angle = (ax || az ? Math.atan2(az, ax) : fissureHash(x, y, seed, 3) * Math.PI * 2) + jitter;
    const near = d <= 4 ? 1 - (d - 1) / 4 : 0;
    // start at the bank side of the tile, so the crack reads as running out of the lava
    const back = d <= 2 ? 0.3 : 0;
    out.push({
      idx,
      x: x - Math.cos(angle) * back + (fissureHash(x, y, seed, 4) - 0.5) * 0.2,
      z: y - Math.sin(angle) * back + (fissureHash(x, y, seed, 5) - 0.5) * 0.2,
      angle,
      len: 0.85 + near * 0.45 + fissureHash(x, y, seed, 6) * 0.35,
      width: 0.45 + near * 0.25 + fissureHash(x, y, seed, 7) * 0.2,
      heat: d <= 4 ? Math.max(0.1, near * near * (0.55 + fissureHash(x, y, seed, 8) * 0.45)) : 0.05 + fissureHash(x, y, seed, 8) * 0.08,
      variant: Math.floor(fissureHash(x, y, seed, 9) * 4),
    });
  }
  return out;
}

let fissureAtlas: { map: THREE.CanvasTexture; glow: THREE.CanvasTexture } | null | undefined;

/**
 * A 2×2 atlas of fissures (each cell 128 px, the crack running along +u). Map: charred halo + near-black fracture
 * edges in alpha; glow: the molten core, brightest where the fracture is widest.
 */
function fissureTextures(): { map: THREE.CanvasTexture; glow: THREE.CanvasTexture } | null {
  if (fissureAtlas !== undefined) return fissureAtlas;
  fissureAtlas = null;
  if (typeof document === 'undefined') return null;
  try {
    const S = 256, C = 128;
    const mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
    const mc = mk(), gc = mk();
    const m = mc.getContext('2d'), g = gc.getContext('2d');
    if (!m || !g || typeof m.fillRect !== 'function') return null;
    m.clearRect(0, 0, S, S);
    g.fillStyle = '#000';
    g.fillRect(0, 0, S, S);
    let s = 9173;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    type Seg = { x0: number; y0: number; x1: number; y1: number; w: number };
    for (let cell = 0; cell < 4; cell++) {
      const ox = (cell % 2) * C, oy = Math.floor(cell / 2) * C;
      const segs: Seg[] = [];
      const grow = (x: number, y: number, a: number, steps: number, w: number, depth: number) => {
        let bend = 0;
        for (let i = 0; i < steps; i++) {
          // smooth wander (a little curvature carried from step to step), pulled back toward +u so the trunk spans
          // the cell: jagged per-step turns read as lightning rather than rock splitting
          bend = bend * 0.72 + (rnd() - 0.5) * 0.42;
          a = (a + bend) * 0.9;
          const step = 3 + rnd() * 2.5;
          const nx = x + Math.cos(a) * step, ny = y + Math.sin(a) * step;
          if (nx < 3 || ny < 3 || nx > C - 3 || ny > C - 3) break;
          // the trunk is widest near its start (the lava side) and tapers out, with lumps along the way
          const taper = 1 - i / steps;
          segs.push({ x0: x, y0: y, x1: nx, y1: ny, w: w * (0.12 + 0.88 * taper * taper) * (0.75 + rnd() * 0.5) });
          x = nx; y = ny;
          if (depth < 2 && rnd() < (depth ? 0.12 : 0.26)) {
            const side = rnd() < 0.5 ? -1 : 1;
            grow(x, y, a + side * (0.6 + rnd() * 0.6), Math.floor((steps - i) * (0.35 + rnd() * 0.3)), w * 0.5, depth + 1);
          }
        }
      };
      grow(5, C / 2 + (rnd() - 0.5) * 20, (rnd() - 0.5) * 0.3, 34, 6 + rnd() * 2.5, 0);
      const stroke = (ctx: CanvasRenderingContext2D, style: string, widthK: number, add: number, minW = 0) => {
        ctx.strokeStyle = style;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (const sg of segs) {
          if (sg.w < minW) continue;
          ctx.lineWidth = Math.max(0.6, sg.w * widthK + add);
          ctx.beginPath();
          ctx.moveTo(ox + sg.x0, oy + sg.y0);
          ctx.lineTo(ox + sg.x1, oy + sg.y1);
          ctx.stroke();
        }
      };
      m.save();
      m.beginPath();
      m.rect(ox, oy, C, C);
      m.clip();
      // scorched halo, then the dark fracture lip, then the recessed interior (dark red-brown under the glow)
      m.filter = 'blur(2px)';
      stroke(m, 'rgba(14,9,7,0.26)', 1.5, 3);
      m.filter = 'none';
      stroke(m, 'rgba(8,5,4,0.95)', 1.15, 1.2);
      stroke(m, 'rgba(46,14,6,1)', 0.55, 0, 2.2);
      m.restore();
      g.save();
      g.beginPath();
      g.rect(ox, oy, C, C);
      g.clip();
      // the molten interior sits deep in the crack: a dim red-orange bed, an amber core only where it is wide, and a
      // pale-hot thread just at the widest (lava-side) end
      g.filter = 'blur(1.5px)';
      stroke(g, 'rgb(120,36,6)', 0.6, 0, 2.6);
      g.filter = 'blur(0.6px)';
      stroke(g, 'rgb(230,110,24)', 0.28, 0, 3.6);
      g.filter = 'none';
      stroke(g, 'rgb(255,200,120)', 0.1, 0, 6.2);
      g.restore();
    }
    const map = new THREE.CanvasTexture(mc);
    map.colorSpace = THREE.SRGBColorSpace;
    const glow = new THREE.CanvasTexture(gc);
    glow.colorSpace = THREE.SRGBColorSpace;
    for (const t of [map, glow]) {
      t.magFilter = THREE.LinearFilter;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.anisotropy = 4;
    }
    fissureAtlas = { map, glow };
  } catch {
    fissureAtlas = null;
  }
  return fissureAtlas;
}

/** The cracks' own surface: one atlas for every fissure, with the heat in the instance colour. */
export function createFissureMaterial(tex: { map: THREE.Texture; glow: THREE.Texture }, pulse: { value: number }): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({
    map: tex.map,
    emissiveMap: tex.glow,
    emissive: 0xffffff,
    emissiveIntensity: 1,
    transparent: true,
    depthWrite: false,
    roughness: 0.95,
    metalness: 0,
    polygonOffset: true,
    polygonOffsetFactor: -3,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uFissurePulse = pulse;
    shader.vertexShader = shader.vertexShader
      .replace('#include <uv_vertex>', `#include <uv_vertex>
        #if defined( USE_INSTANCING_COLOR ) && defined( USE_MAP )
          {
            // instance colour blue picks the atlas cell (0, 1/3, 2/3, 1)
            float cell = floor(instanceColor.b * 3.0 + 0.5);
            vec2 cellOff = vec2(mod(cell, 2.0) * 0.5, cell < 2.0 ? 0.0 : -0.5);
            vMapUv += cellOff;
            #ifdef USE_EMISSIVEMAP
              vEmissiveMapUv += cellOff;
            #endif
          }
        #endif`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uFissurePulse;')
      .replace('#include <color_fragment>', `
        #if defined( USE_COLOR )
          diffuseColor.rgb *= vec3(vColor.r);
        #endif`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        #if defined( USE_COLOR )
          // heat from instance green; a remembered fissure (red halved) keeps only a dull ember
          totalEmissiveRadiance *= vColor.g * mix(0.12, 1.0, clamp(vColor.r * 2.0 - 1.0, 0.0, 1.0)) * uFissurePulse * 0.8;
        #endif`);
  };
  material.customProgramCacheKey = () => 'volcanic-fissure-v3';
  return material;
}

/** One instanced decal mesh for all fissures on the floor; `pulse` breathes the molten cores (1 = steady). */
export function buildFissures(floor: DungeonFloor, seed: number, pulse: { value: number }): { inst: THREE.InstancedMesh; items: FissureItem[] } | null {
  const tex = fissureTextures();
  if (!tex) return null;
  const spots = placeFissures(floor, seed);
  if (!spots.length) return null;
  // one quad on atlas cell 0; the vertex shader shifts the UVs to the instance's cell, so all four share one draw
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.rotateX(-Math.PI / 2);
  const uv = geo.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.5, 0.5 + uv.getY(i) * 0.5);
  const material = createFissureMaterial(tex, pulse);
  const inst = new CompactInstancedMesh(geo, material, spots.length);
  inst.name = 'volcanic:fissures';
  inst.receiveShadow = true;
  inst.renderOrder = 1;
  inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const o = new THREE.Object3D();
  const hidden = new THREE.Matrix4().makeScale(0.0001, 0.0001, 0.0001).setPosition(0, -10, 0);
  const items: FissureItem[] = spots.map((sp, i) => {
    o.position.set(sp.x, 0.004, sp.z);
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
