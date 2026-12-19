import * as THREE from 'three';
import { applyTileLightmap } from './tileBlend';

/**
 * Shared water shading for all tiles. World coordinates keep the waves continuous across instances;
 * visibility remains controlled by the renderer's per-tile instance matrices and lightmap.
 */
export function createWaterMaterial(
  color: THREE.Texture,
  normal: THREE.Texture,
  tileLight: { uTileLight: { value: THREE.Texture | null }; uTileSize: { value: THREE.Vector2 } },
  time: { value: number },
  wallOcclusion?: { uWallOcclusion: { value: THREE.Texture | null }; uWallOcclusionStrength: { value: number } },
  reflection: { value: number } = { value: 1 },
): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({
    map: color,
    normalMap: normal,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughness: 0.38,
    metalness: 0,
    transparent: false,
  });
  applyTileLightmap(material, tileLight, wallOcclusion);
  const applyLight = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    applyLight.call(material, shader, renderer);
    shader.uniforms.uWaterTime = time;
    shader.uniforms.uWaterReflection = reflection;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uWaterTime;')
      .replace('#include <uv_vertex>', `#include <uv_vertex>
        vec4 waterWorld = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          waterWorld = instanceMatrix * waterWorld;
        #endif
        waterWorld = modelMatrix * waterWorld;
        #ifdef USE_MAP
          vMapUv = waterWorld.xz * 0.24 + vec2(uWaterTime * 0.008, uWaterTime * 0.004);
        #endif
        #ifdef USE_NORMALMAP
          vNormalMapUv = waterWorld.xz * 0.24 + vec2(-uWaterTime * 0.012, uWaterTime * 0.007);
        #endif`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uWaterReflection;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float waterDepth = texture2D(uTileLight, vTileUv).a;
        diffuseColor.rgb *= mix(vec3(1.0), vec3(0.70, 0.83, 0.86), waterDepth);`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        // A restrained cool ambient reflection, gated by the existing visibility lightmap.
        float waterFacing = clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
        float waterFresnel = 0.02 + 0.98 * pow(1.0 - waterFacing, 5.0);
        vec3 waterKnownLight = texture2D(uTileLight, vTileUv).rgb * 2.0;
        reflectedLight.indirectSpecular += vec3(0.035, 0.045, 0.05) * waterFresnel * waterKnownLight * uWaterReflection;`);
  };
  material.customProgramCacheKey = () => wallOcclusion ? 'tileLight-water-wallAO-v3' : 'tileLight-water-v3';
  return material;
}
