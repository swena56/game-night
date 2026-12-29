import * as THREE from 'three';
import { applyTileLightmap } from './tileBlend';
import { FIELD_BIAS, FIELD_SPAN } from './waterField';
import { MAX_DISTURBANCES, type DisturbanceUniforms } from './waterDisturbance';
import { presetUniforms, WATER_PRESET_IDS } from './waterPresets';

/**
 * Dungeon water. One opaque material over every water tile, shaded in world space, so a pool is one body of water and
 * costs one draw call. It reads as something you look INTO without real transparency:
 *   - the shore field (waterField.ts) gives the distance to the known bank: depth, foam, silt and the damp line all
 *     follow it, and no tile edge exists for the shader to show;
 *   - a pool bed is sampled below the surface, shifted by the view angle and bent by the waves (parallax + refraction),
 *     then absorbed with depth toward the pool's own colour (Beer-Lambert);
 *   - three wave layers travel in different directions at different speeds, plus the rings of waterDisturbance.ts;
 *   - torches, spells and the hero's flame are the scene's own point lights: they glint off the wavy normal in broken
 *     amber streaks, follow the flame's strength, and go out with it;
 *   - a Fresnel sheen mirrors the walls behind the pool (a few steps through the shore field, no reflection pass),
 *     lit by the light already known on those tiles.
 * All of it is multiplied by the tile lightmap and finished by the vision field, so water is as dark, remembered or
 * unknown as the stone beside it. Nothing here is emissive except the faint threads in corrupted water.
 *
 * Detail: 0 Low (two wave layers, flat bed, no reflections), 1 Medium, 2 High (caustics, silt noise, mirrored walls).
 */

/** Height of the still surface: below the flagstones, so every pool has a bank. */
export const WATER_LEVEL = -0.085;
/** How far a wading body sinks, on top of the step down to WATER_LEVEL. */
export const WADE_DEPTH = 0.09;

export interface WaterUniforms extends DisturbanceUniforms {
  uWaterTime: { value: number };
  uWaterDetail: { value: number };
  uWaterReflection: { value: number };
  uWaterField: { value: THREE.Texture | null };
  uWaterSize: { value: THREE.Vector2 };
  uWaterNormal: { value: THREE.Texture | null };
  uWaterBed: { value: THREE.Texture | null };
  uWaterSwell: { value: number };
}

export function createWaterUniforms(rings: DisturbanceUniforms): WaterUniforms {
  return {
    ...rings,
    uWaterTime: { value: 0 },
    uWaterDetail: { value: 2 },
    uWaterReflection: { value: 1 },
    uWaterField: { value: null },
    uWaterSize: { value: new THREE.Vector2(1, 1) },
    uWaterNormal: { value: null },
    uWaterBed: { value: null },
    uWaterSwell: { value: 1 },
  };
}

type TileLight = { uTileLight: { value: THREE.Texture | null }; uTileSize: { value: THREE.Vector2 } };
type WallOcclusion = { uWallOcclusion: { value: THREE.Texture | null }; uWallOcclusionStrength: { value: number } };

const NOISE = /* glsl */ `
  float wtHash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float wtNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(wtHash(i), wtHash(i + vec2(1.0, 0.0)), u.x), mix(wtHash(i + vec2(0.0, 1.0)), wtHash(i + vec2(1.0, 1.0)), u.x), u.y);
  }`;

const DECODE = `* ${FIELD_SPAN.toFixed(1)} - ${FIELD_BIAS.toFixed(2)}`;

export function createWaterMaterial(u: WaterUniforms, tileLight: TileLight, wallOcclusion?: WallOcclusion): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0 });
  applyTileLightmap(material, tileLight, wallOcclusion);
  const applyLight = material.onBeforeCompile;
  const presets = presetUniforms();
  const N = WATER_PRESET_IDS.length;
  material.onBeforeCompile = (shader, renderer) => {
    applyLight.call(material, shader, renderer);
    Object.assign(shader.uniforms, u, presets);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uWaterTime;\nuniform float uWaterSwell;\nvarying vec3 vWaterWorld;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        {
          vec4 waterWorld = vec4(position, 1.0);
          #ifdef USE_INSTANCING
            waterWorld = instanceMatrix * waterWorld;
          #endif
          waterWorld = modelMatrix * waterWorld;
          // a slow swell shared by every tile, so the waterline breathes against stone and legs alike
          transformed.y += uWaterSwell * (sin(waterWorld.x * 1.7 + uWaterTime * 0.9) + sin(waterWorld.z * 2.1 - uWaterTime * 0.7)) * 0.005;
          waterWorld.y += transformed.y - position.y;
          vWaterWorld = waterWorld.xyz;
        }`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uWaterTime;
        uniform float uWaterDetail;
        uniform float uWaterReflection;
        uniform sampler2D uWaterField;
        uniform vec2 uWaterSize;
        uniform sampler2D uWaterNormal;
        uniform sampler2D uWaterBed;
        uniform vec4 uWaterRings[${MAX_DISTURBANCES}];
        uniform vec4 uWaterRingDirs[${MAX_DISTURBANCES}];
        uniform int uWaterRingCount;
        uniform vec4 uWpDeep[${N}];
        uniform vec4 uWpFilm[${N}];
        uniform vec4 uWpMotion[${N}];
        uniform vec4 uWpLook[${N}];
        uniform vec3 uWpGlow[${N}];
        varying vec3 vWaterWorld;
        ${NOISE}
        vec2 wtSlope(vec2 uv) { return texture2D(uWaterNormal, uv).xy * 2.0 - 1.0; }
        // expanding rings: xy = surface slope, z = crest height
        vec3 waterRings(vec2 p) {
          vec3 sum = vec3(0.0);
          for (int i = 0; i < ${MAX_DISTURBANCES}; i++) {
            if (i >= uWaterRingCount) break;
            vec4 ring = uWaterRings[i], lean = uWaterRingDirs[i];
            vec2 d = p - ring.xy;
            float r = length(d);
            if (r > lean.z + 0.2) continue;
            float k = clamp(ring.z, 0.0, 1.0);
            float front = lean.z * (1.0 - (1.0 - k) * (1.0 - k));
            float width = 0.05 + 0.05 * ring.w + 0.05 * k;
            float x = (r - front) / width;
            vec2 dir = d / max(r, 0.02);
            // two crests trail the front; the whole packet sinks away as it spreads
            float amp = ring.w * pow(max(0.0001, 1.0 - k), 1.5) * (1.0 - 0.5 * exp(-r * 9.0)) * exp(-x * x * 0.35) * max(0.15, 1.0 + dot(dir, lean.xy));
            sum.xy -= dir * cos(x * 2.4) * amp;
            sum.z += max(0.0, sin(x * 2.4 + 1.2)) * amp;
          }
          return sum;
        }
        vec3 wtView, wtUp, wtLight, wtGlowOut;
        vec4 wtLook;
        float wtRough, wtFilm, wtFoam, wtRing, wtRelief;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec2 wp = vWaterWorld.xz;
          vec4 field = texture2D(uWaterField, (wp + 0.5) / uWaterSize);
          float edge = field.r ${DECODE};
          float bank = field.g ${DECODE};
          int kind = int(clamp(floor(field.a * 8.0), 0.0, ${(N - 1).toFixed(1)}));
          vec4 deep = uWpDeep[kind], film = uWpFilm[kind], motion = uWpMotion[kind];
          wtLook = uWpLook[kind];
          vec4 lightTexel = texture2D(uTileLight, vTileUv);
          wtLight = lightTexel.rgb * 2.0;
          wtView = isOrthographic ? vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]) : normalize(cameraPosition - vWaterWorld);
          float t = uWaterTime * motion.y;

          // waves: a broad slow swell, a crossing chop, and fine ripples; none of the scales or headings divide the grid
          // each layer is drawn out along its crests: round blobs read as fog, long crossing crests as water
          vec2 slope = wtSlope(mat2(0.88, 0.47, -0.47, 0.88) * wp * 0.23 + vec2(t * 0.011, t * 0.007)) * 0.4;
          vec2 chop = wtSlope(mat2(0.92, -0.39, 0.39, 0.92) * wp * vec2(0.3, 0.8) + vec2(-t * 0.012, t * 0.03)) * 0.5;
          if (uWaterDetail > 0.5) chop += wtSlope(mat2(0.87, 0.5, -0.5, 0.87) * wp * vec2(0.47, 1.35) + vec2(t * 0.02, t * 0.036)) * 0.42;
          slope = (slope + chop) * motion.x;
          // draughts cross the vault: ripples stand up in slow-moving patches and lie nearly flat between them
          float gust = smoothstep(0.25, 0.8, wtNoise(wp * 0.62 + vec2(t * 0.06, -t * 0.045)));
          wtRelief = dot(chop, vec2(0.62, -0.78)) * (0.35 + 0.65 * motion.x) * (0.35 + 0.75 * gust);
          vec3 rings = waterRings(wp);
          float rough01 = uWaterDetail > 1.5 ? wtNoise(wp * 2.7) * 0.65 + wtNoise(wp * 6.1 + 9.0) * 0.35 : wtNoise(wp * 2.7);

          // drifting film: algae, silt or scum, thickest where nothing stirs it and torn open by rings
          float drift = wtNoise(wp * 1.3 + vec2(t * 0.02, -t * 0.014)) * 0.45 + wtNoise(wp * 3.7 - vec2(t * 0.016, t * 0.022) + slope * 0.3) * 0.35 + rough01 * 0.2;
          float gather = 0.16 * (1.0 - smoothstep(0.0, 0.5, edge));
          wtFilm = film.w > 0.0 ? smoothstep(0.86 - film.w * 0.6, 1.0 - film.w * 0.6, drift + gather) : 0.0;
          wtFilm *= clamp(1.0 - rings.z * 2.5, 0.0, 1.0);
          slope *= 1.0 - wtFilm * 0.55;
          slope += rings.xy * 1.1;
          wtUp = normalize(vec3(-slope.x, 1.9, -slope.y));

          // depth: shelving out from the banks along an uneven line, deeper where the tiles say so
          float shelf = smoothstep(-0.05, 1.5, bank + (rough01 - 0.5) * 0.34);
          float depth = clamp(shelf * 0.72 + lightTexel.a * 0.34 * smoothstep(0.05, 0.7, bank), 0.0, 1.0);
          float column = 0.05 + depth * 0.62;

          // the bed, seen through the surface: turned and scaled off the grid so no flagstone joints line up with tiles
          vec2 bedAt = wp - wtView.xz / max(wtView.y, 0.35) * column + slope * (0.03 + 0.05 * depth);
          vec3 stone = texture2D(uWaterBed, mat2(0.82, 0.57, -0.57, 0.82) * bedAt * 0.47).rgb;
          float silt = 0.55 + 0.6 * wtNoise(bedAt * 1.9 + 4.0);
          vec3 bed = mix(stone, vec3(dot(stone, vec3(0.33))), 0.45) * silt * 0.95;
          if (uWaterDetail > 1.5 && motion.w > 0.0) {
            // two drifting slopes agree along thin wandering lines: a cheap caustic net, light on the bed and nothing more
            float a = wtSlope(bedAt * 0.52 + vec2(t * 0.02, t * 0.013)).x, b = wtSlope(bedAt.yx * 0.47 - vec2(t * 0.017, t * 0.02)).y;
            float net = pow(clamp(1.0 - abs(a - b) * 1.6, 0.0001, 1.0), 7.0);
            bed *= 1.0 + net * motion.w * 1.6 * (1.0 - depth);
          }
          float absorb = max(1.0 - exp(-column * deep.w), wtLook.x);
          vec3 body = mix(bed * mix(vec3(1.0), deep.rgb * 6.0 + 0.35, 0.55), deep.rgb, absorb);
          body = mix(body, film.rgb * (0.75 + 0.5 * rough01), wtFilm * 0.6);

          // the waterline: a contact shadow under the bank, and a thin broken line of foam that laps in and out
          body *= 1.0 - 0.4 * exp(-max(edge, 0.0) * 16.0);
          body *= 1.0 - min(0.45, max(0.0, -dot(rings.xy, vec2(0.62, -0.78))));
          float lap = 0.075 + 0.03 * sin(uWaterTime * 1.1 + wp.x * 2.3 - wp.y * 1.9) + (rough01 - 0.5) * 0.12;
          wtFoam = (1.0 - smoothstep(0.0, 0.055, abs(edge - lap))) * smoothstep(0.42, 0.72, wtNoise(wp * 5.3 + vec2(t * 0.12, -t * 0.09))) * wtLook.z;
          wtFoam = clamp(wtFoam + rings.z * 0.16, 0.0, 0.5);
          body = mix(body, vec3(0.34, 0.37, 0.35), wtFoam * 0.5);
          wtRough = mix(motion.z, 0.72, clamp(wtFilm * 0.8 + wtFoam, 0.0, 1.0));
          wtRing = rings.z;
          wtRelief = wtRelief * (1.0 - 0.6 * wtFilm) + dot(rings.xy, vec2(0.62, -0.78)) * 1.5;

          // light on the water is the light on the floor: nothing glows in the dark
          diffuseColor.rgb = body * wtLight;
          wtGlowOut = vec3(0.0);
          if (wtLook.w > 0.0) {
            float vein = wtNoise(wp * 0.9 + slope * 0.9 + vec2(t * 0.05, -t * 0.04)) - wtNoise(wp * 1.05 - vec2(t * 0.04, t * 0.03) + 7.0);
            wtGlowOut = uWpGlow[kind] * wtLook.w * pow(max(0.0001, 1.0 - min(abs(vein) * 2.0, 1.0)), 4.0) * (0.35 + 0.65 * depth);
          }
        }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n        roughnessFactor = wtRough;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n        normal = normalize((viewMatrix * vec4(wtUp, 0.0)).xyz);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n        totalEmissiveRadiance += wtGlowOut;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        {
          // glints of nearby flames and spells: broken streaks, rolled off so none of them flares
          vec3 glint = reflectedLight.directSpecular * 0.42 * wtLook.y;
          reflectedLight.directSpecular = glint / (1.0 + dot(glint, vec3(0.45)));
          // the light really falling here (torch, spells, vault), read back from what it did to the body colour, so
          // everything mirrored below brightens with a flame and dies with it
          vec3 falling = min((reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) / max(diffuseColor.rgb, vec3(1e-3)), vec3(3.0));
          float open = 1.0 - 0.7 * wtFilm;
          // the dim vault above, broken up by the waves: this is what makes the surface read as a surface
          float facing = clamp(dot(wtUp, wtView), 0.0, 1.0);
          float fresnel = pow(max(0.0001, 1.0 - facing), 5.0);
          float crest = max(0.0, wtRelief);
          float shimmer = 0.3 + min(crest * 1.3 + crest * crest * 1.6, 2.2) + wtRing * 4.5;
          vec3 mirrored = falling * wtLight * vec3(0.045, 0.058, 0.062) * shimmer * (1.0 + 8.0 * fresnel * uWaterReflection);
          if (uWaterReflection > 0.5 && uWaterDetail > 1.5) {
            // a wall behind the pool, found by stepping along the reflected view through the shore field: only walls
            // this viewer knows are in it, and they are lit by what this viewer knows of their light
            vec3 away = reflect(-wtView, normalize(mix(vec3(0.0, 1.0, 0.0), wtUp, 0.55)));
            float run = max(length(away.xz), 0.05);
            vec2 heading = away.xz / run;
            float climb = max(away.y, 0.05) / run, seen = 0.0, height = 0.0;
            vec2 at = vec2(0.0);
            for (int i = 1; i <= 7; i++) {
              float along = float(i) * 0.2;
              if (along * climb > 1.15) break;
              vec2 probe = (vWaterWorld.xz + heading * along + 0.5) / uWaterSize;
              float wall = texture2D(uWaterField, probe).b;
              if (wall > seen) { seen = wall; at = probe; height = along * climb; }
              if (wall > 0.95) break;
            }
            seen = smoothstep(0.2, 0.9, seen) * (1.0 - smoothstep(0.35, 1.15, height));
            float course = 0.85 + 0.15 * smoothstep(0.03, 0.12, abs(fract(height * 3.6) - 0.5));
            vec3 masonry = vec3(0.2, 0.19, 0.172) * course * falling * texture2D(uTileLight, at).rgb * 2.0;
            mirrored = mix(mirrored, masonry * (0.6 + 0.6 * clamp(shimmer, 0.0, 1.0)), seen * 0.75);
          }
          reflectedLight.indirectSpecular += mirrored * wtLook.y * open;
        }`);
  };
  material.customProgramCacheKey = () => `${wallOcclusion ? 'tileLight-water-wallAO' : 'tileLight-water'}-v5`;
  return material;
}

/**
 * Stone that stands beside water is wet: darker and smooth enough to catch a torch, along an uneven line that dries
 * out within a third of a tile. Wraps the floor slab material after applyTileLightmap.
 */
export function applyWetStone(material: THREE.MeshStandardMaterial, u: WaterUniforms): void {
  const prior = material.onBeforeCompile;
  const priorKey = material.customProgramCacheKey();
  material.onBeforeCompile = (shader, renderer) => {
    prior.call(material, shader, renderer);
    shader.uniforms.uWaterField = u.uWaterField;
    shader.uniforms.uWaterReflection = u.uWaterReflection;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D uWaterField;
        uniform float uWaterReflection;
        float wtWet;
        ${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          float dry = -(texture2D(uWaterField, vTileUv).r ${DECODE});
          wtWet = 0.0;
          if (dry < 0.5) {
            // vTileUv counts in tiles once scaled by the lightmap's size; the noise only needs to be steady
            vec2 at = vTileUv * uTileSize;
            wtWet = 1.0 - smoothstep(0.02, 0.36, dry + (wtNoise(at * 5.7) - 0.5) * 0.22);
            diffuseColor.rgb *= 1.0 - 0.5 * wtWet;
          }
        }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n        roughnessFactor = mix(roughnessFactor, 0.3, wtWet * (0.45 + 0.4 * uWaterReflection));');
  };
  material.customProgramCacheKey = () => `${priorKey}-wet-v1`;
}

const BANK_SEGMENTS = 7;

/**
 * One bank: a rough kerb of stone along the edge of a water tile, from the flagstones down past the waterline. The
 * local +z axis points into the pool. How far each point juts out comes from noise in world space (see the vertex
 * shader), so neighbouring kerbs meet and no two tiles share an outline.
 */
export function createBankGeometry(): THREE.BufferGeometry {
  const pos: number[] = [], out: number[] = [], index: number[] = [];
  // three rails: back on the slab, the lip, the foot under water
  const rails = [[-0.03, -0.006, 0], [0, -0.016, 1], [0.025, -0.24, 1]];
  for (const [z, y, reach] of rails) for (let i = 0; i <= BANK_SEGMENTS; i++) {
    pos.push((i / BANK_SEGMENTS - 0.5) * 1.1, y, z);
    out.push(reach);
  }
  const n = BANK_SEGMENTS + 1;
  for (let r = 0; r < 2; r++) for (let i = 0; i < BANK_SEGMENTS; i++) {
    const a = r * n + i, b = a + 1, c = a + n, d = c + 1;
    index.push(a, c, b, b, c, d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('bankReach', new THREE.Float32BufferAttribute(out, 1));
  geo.setIndex(index);
  geo.computeVertexNormals();
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, -0.1, 0.05), 0.65);
  return geo;
}

export function createBankMaterial(stone: THREE.Texture | null, tileLight: TileLight): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0, flatShading: true });
  applyTileLightmap(material, tileLight);
  const applyLight = material.onBeforeCompile;
  const stoneUniform = { value: stone };
  material.onBeforeCompile = (shader, renderer) => {
    applyLight.call(material, shader, renderer);
    shader.uniforms.uBankStone = stoneUniform;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float bankReach;
        varying vec3 vBankAt;
        ${NOISE}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        {
          vec4 bankWorld = vec4(position, 1.0);
          #ifdef USE_INSTANCING
            bankWorld = instanceMatrix * bankWorld;
          #endif
          vec2 at = bankWorld.xz;
          float jut = wtNoise(at * 3.3) * 0.62 + wtNoise(at * 7.9 + 5.0) * 0.38;
          transformed.z += bankReach * (0.015 + 0.17 * jut * jut);
          transformed.y -= bankReach * 0.03 * wtNoise(at * 5.1 + 2.0) * step(-0.1, position.y);
          #ifdef USE_INSTANCING
            vBankAt = (instanceMatrix * vec4(transformed, 1.0)).xyz;
          #else
            vBankAt = transformed;
          #endif
        }`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D uBankStone;
        varying vec3 vBankAt;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec3 stone = texture2D(uBankStone, mat2(0.8, 0.6, -0.6, 0.8) * (vBankAt.xz + vBankAt.y * vec2(0.7, 0.4)) * 0.7).rgb;
          // soaked at the waterline, only damp on top
          diffuseColor.rgb *= stone * mix(0.3, 0.62, smoothstep(${(WATER_LEVEL - 0.01).toFixed(3)}, -0.01, vBankAt.y));
        }`);
  };
  material.customProgramCacheKey = () => 'water-bank-v1';
  return material;
}

/**
 * Breaks lava's charred bank strip into patches with two crossing wave trains in world space, so it never reads as one
 * solid outline. (Water draws its own foam from the shore field.)
 */
export function lappingFoam(material: THREE.MeshBasicMaterial, time: { value: number }): void {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWaterTime = time;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vFoamXZ;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        {
          vec4 fw = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            fw = instanceMatrix * fw;
          #endif
          vFoamXZ = (modelMatrix * fw).xz;
        }`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uWaterTime;\nvarying vec2 vFoamXZ;')
      .replace('#include <alphamap_fragment>', `#include <alphamap_fragment>
        float foamLap = sin(dot(vFoamXZ, vec2(7.3, 5.1)) + uWaterTime * 1.3) * sin(dot(vFoamXZ, vec2(-4.7, 9.2)) - uWaterTime * 0.9);
        diffuseColor.a *= smoothstep(-0.35, 0.6, foamLap);`);
  };
  material.customProgramCacheKey = () => 'shore-lapping-foam-v1';
}
