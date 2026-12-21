import * as THREE from 'three';
import { applyTileLightmap } from './tileBlend';

/**
 * Shared water shading for all tiles. World coordinates keep the waves continuous across instances;
 * visibility remains controlled by the renderer's per-tile instance matrices and lightmap.
 *
 * The water reads as a body you look INTO, without transparency or extra draws:
 *   - a pool bed (the region's floor stone) is sampled below the surface, shifted by the view angle (parallax) and
 *     wobbled by the ripples (refraction), so it slides and bends like a real floor seen through water;
 *   - light is absorbed with depth (Beer-Lambert): the shallow rim shows stone, deep middles sink into the region's
 *     water colour (explicit or inferred depth from the lightmap alpha);
 *   - moving caustics dance on the bed, strongest in the shallows;
 *   - two ripple layers at different scales and directions, and a smooth surface, so torches leave sharp glints;
 *   - a Fresnel sheen of the cool cavern and warm known light, gated by the Reflections setting.
 * `detail` (0/1) drops the caustics and the second ripple layer on Low.
 */
export function createWaterMaterial(
  color: THREE.Texture,
  normal: THREE.Texture,
  tileLight: { uTileLight: { value: THREE.Texture | null }; uTileSize: { value: THREE.Vector2 } },
  time: { value: number },
  wallOcclusion?: { uWallOcclusion: { value: THREE.Texture | null }; uWallOcclusionStrength: { value: number } },
  reflection: { value: number } = { value: 1 },
  bed: THREE.Texture | null = null,
  detail: { value: number } = { value: 1 },
): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({
    map: color,
    normalMap: normal,
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughness: 0.2,
    metalness: 0,
    transparent: false,
  });
  applyTileLightmap(material, tileLight, wallOcclusion);
  const applyLight = material.onBeforeCompile;
  const bedUniform = { value: bed };
  material.onBeforeCompile = (shader, renderer) => {
    applyLight.call(material, shader, renderer);
    shader.uniforms.uWaterTime = time;
    shader.uniforms.uWaterReflection = reflection;
    shader.uniforms.uWaterBed = bedUniform;
    shader.uniforms.uWaterDetail = detail;
    shader.defines = { ...(shader.defines ?? {}), ...(bed ? { WATER_BED: '' } : {}) };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uWaterTime;\nvarying vec3 vWaterWorld;\nvarying vec2 vWaterUv2;')
      .replace('#include <uv_vertex>', `#include <uv_vertex>
        vec4 waterWorld = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          waterWorld = instanceMatrix * waterWorld;
        #endif
        waterWorld = modelMatrix * waterWorld;
        vWaterWorld = waterWorld.xyz;
        #ifdef USE_MAP
          vMapUv = waterWorld.xz * 0.24 + vec2(uWaterTime * 0.008, uWaterTime * 0.004);
        #endif
        #ifdef USE_NORMALMAP
          vNormalMapUv = waterWorld.xz * 0.24 + vec2(-uWaterTime * 0.012, uWaterTime * 0.007);
        #endif
        // a finer second ripple set drifting across the first
        vWaterUv2 = mat2(0.8, -0.6, 0.6, 0.8) * waterWorld.xz * 1.37 + vec2(uWaterTime * 0.031, -uWaterTime * 0.022);`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uWaterReflection;
        uniform float uWaterTime;
        uniform float uWaterDetail;
        uniform sampler2D uWaterBed;
        varying vec3 vWaterWorld;
        varying vec2 vWaterUv2;
        // Tileable caustic web (period 2/3 of a tile), after the classic iterated-turbulence water caustic.
        float waterCaustic(vec2 xz, float t) {
          vec2 p = mod(xz * 9.42477796, 6.2831853) - 250.0;
          vec2 i = p;
          float c = 1.0;
          for (int n = 0; n < 4; n++) {
            float tt = t * (1.0 - 3.5 / float(n + 1));
            i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
            float sx = sin(i.x + tt);
            float cy = cos(i.y + tt);
            sx = (sx >= 0.0 ? 1.0 : -1.0) * max(abs(sx), 1e-4);
            cy = (cy >= 0.0 ? 1.0 : -1.0) * max(abs(cy), 1e-4);
            float len = max(length(vec2(p.x / (sx / 0.005), p.y / (cy / 0.005))), 1e-4);
            c += 1.0 / len;
          }
          c /= 4.0;
          c = 1.17 - pow(max(c, 0.0001), 1.4);
          return clamp(pow(max(abs(c), 0.0001), 8.0), 0.0, 2.0);
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float waterDepth = texture2D(uTileLight, vTileUv).a;
        vec3 waterTint = diffuseColor.rgb;
        #ifdef WATER_BED
        {
          vec3 wv = normalize(cameraPosition - vWaterWorld);
          vec2 ripple = texture2D(normalMap, vNormalMapUv).xy * 2.0 - 1.0;
          // how far below the surface the bed lies: shallow rims show stone, deep pools barely
          float bedDepth = mix(0.14, 0.62, waterDepth);
          vec2 bedXZ = vWaterWorld.xz - wv.xz / max(wv.y, 0.35) * bedDepth + ripple * 0.03;
          vec3 bedStone = texture2D(uWaterBed, bedXZ + 0.5).rgb;
          float caustic = uWaterDetail > 0.5 ? waterCaustic(bedXZ + ripple * 0.04, uWaterTime * 0.55) : 0.25;
          // caustics ADD light on the bed, brightest in the shallows
          vec3 under = bedStone * vec3(0.66, 0.82, 0.80) * 0.85
            + caustic * 0.42 * vec3(0.78, 0.96, 0.92) * (1.0 - 0.75 * waterDepth);
          // Beer-Lambert: the deeper, the more the region's water colour takes over; never perfectly clear
          float absorb = max(1.0 - exp(-bedDepth * 4.6), 0.42);
          diffuseColor.rgb = mix(under, waterTint * 0.62, absorb);
        }
        #else
        diffuseColor.rgb *= mix(vec3(1.0), vec3(0.70, 0.83, 0.86), waterDepth);
        #endif`)
      .replace('#include <normal_fragment_maps>', `
        {
          vec3 mapN = texture2D(normalMap, vNormalMapUv).xyz * 2.0 - 1.0;
          if (uWaterDetail > 0.5) {
            vec3 mapN2 = texture2D(normalMap, vWaterUv2).xyz * 2.0 - 1.0;
            mapN = normalize(vec3(mapN.xy * 0.55 + mapN2.xy * 1.1, mapN.z * mapN2.z));
          }
          mapN.xy *= normalScale;
          normal = normalize(tbn * mapN);
        }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        // torch glints: the smooth rippled surface catches every light; keep them a shimmer, not a flare
        reflectedLight.directSpecular *= 0.18;
        // Fresnel sheen: cool cavern ambient plus the warm light already known on this tile, gated by visibility.
        float waterFacing = clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
        float waterFresnel = 0.02 + 0.98 * pow(max(0.0001, 1.0 - waterFacing), 5.0);
        vec3 waterKnownLight = texture2D(uTileLight, vTileUv).rgb * 2.0;
        reflectedLight.indirectSpecular += (vec3(0.05, 0.065, 0.075) + waterKnownLight * vec3(0.10, 0.08, 0.06)) * waterFresnel * waterKnownLight * uWaterReflection;`);
  };
  material.customProgramCacheKey = () => `${wallOcclusion ? 'tileLight-water-wallAO' : 'tileLight-water'}-v4${bed ? '-bed' : ''}`;
  return material;
}

/**
 * Breaks the shoreline strip into lapping foam: two crossing wave trains in world space thin it into patches that
 * come and go, so the bank never reads as one solid outline. (Lava banks share the strip; on them it just flickers.)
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
