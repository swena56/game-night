import * as THREE from 'three';
import { shadowcastTiles } from '../core/fov';
import type { DungeonFloor } from '../core/types';
import { blocksVisualLight, type TorchSource } from './torchLighting';

/** Two hero lights plus up to eight wall torches; stored as bits in an RGBA texel per dungeon tile. */
export const MAX_MASKED_POINT_LIGHTS = 10;

export interface LightMask {
  width: number;
  height: number;
  data: Uint8Array;
  texture: THREE.DataTexture;
}

export function createLightMask(width: number, height: number): LightMask {
  const data = new Uint8Array(width * height * 4);
  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.UnsignedByteType);
  texture.magFilter = texture.minFilter = THREE.NearestFilter;
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.generateMipmaps = false;
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  return { width, height, data, texture };
}

/** Write the shadowcast coverage for each point light, in the same order as the renderer's point lights. */
export function fillLightMask(mask: LightMask, floor: DungeonFloor, sources: readonly (TorchSource | null)[], topology?: Uint8Array): void {
  if (topology && topology.length !== floor.tiles.length) throw new Error('Visual topology dimensions do not match the floor');
  mask.data.fill(0);
  sources.slice(0, MAX_MASKED_POINT_LIGHTS).forEach((source, slot) => {
    if (!source || source.x < 0 || source.y < 0 || source.x >= floor.width || source.y >= floor.height) return;
    const radius = slot < 2 ? 11 : 9;
    const seen = shadowcastTiles(floor, source.x, source.y, radius, (cell, x, y) =>
      topology ? topology[y * floor.width + x] !== 1 : blocksVisualLight(cell));
    const channel = Math.floor(slot / 8), bit = 1 << (slot % 8);
    for (const tile of seen) mask.data[tile * 4 + channel] |= bit;
  });
  mask.texture.needsUpdate = true;
}

export function maskAllows(mask: LightMask, tile: number, slot: number): boolean {
  if (tile < 0 || tile >= mask.width * mask.height || slot < 0 || slot >= MAX_MASKED_POINT_LIGHTS) return false;
  return Boolean(mask.data[tile * 4 + Math.floor(slot / 8)] & (1 << (slot % 8)));
}

interface OcclusionContext { scene: THREE.Scene; texture: THREE.Texture | null; size: THREE.Vector2 }
const contexts = new WeakMap<THREE.WebGLRenderer, OcclusionContext>();
const patched = new WeakMap<THREE.Material, {
  compile: THREE.Material['onBeforeCompile']; beforeRender: THREE.Material['onBeforeRender'];
  originalCompile: THREE.Material['onBeforeCompile']; originalRender: THREE.Material['onBeforeRender']; originalKey: string;
}>();

/**
 * Materials can be shared with the inventory thumbnail renderer. Bind the mask only when drawing the dungeon scene,
 * and retain any existing material shader customizations (water, floor blending, model rim/contact shade).
 */
export function patchPointLightMaterial(material: THREE.Material, renderer: THREE.WebGLRenderer, scene: THREE.Scene): void {
  if (!(material as THREE.MeshStandardMaterial).isMeshStandardMaterial) return;
  const priorPatch = patched.get(material);
  if (priorPatch && material.onBeforeCompile === priorPatch.compile && material.onBeforeRender === priorPatch.beforeRender) return;

  // Model builders may update a shared material's shader after it has already been rendered. Do not stack
  // wrappers when reapplying the patch, and retain whichever original hook the builder actually replaced.
  const oldCompile = priorPatch && material.onBeforeCompile === priorPatch.compile ? priorPatch.originalCompile : material.onBeforeCompile;
  const oldRender = priorPatch && material.onBeforeRender === priorPatch.beforeRender ? priorPatch.originalRender : material.onBeforeRender;
  const currentKey = material.customProgramCacheKey();
  const oldKey = priorPatch && currentKey === `${priorPatch.originalKey}|point-mask-v1` ? priorPatch.originalKey : currentKey;
  const uniforms = {
    uPointMask: { value: null as THREE.Texture | null },
    uPointMaskSize: { value: new THREE.Vector2(1, 1) },
    uPointMaskEnabled: { value: 0 },
  };
  const bind = (currentRenderer: THREE.WebGLRenderer, currentScene: THREE.Scene) => {
    const context = contexts.get(currentRenderer);
    const active = context?.scene === currentScene && !!context.texture;
    uniforms.uPointMask.value = active ? context!.texture : null;
    if (active) uniforms.uPointMaskSize.value.copy(context!.size);
    uniforms.uPointMaskEnabled.value = active ? 1 : 0;
  };
  const compile: THREE.Material['onBeforeCompile'] = function (shader, glRenderer) {
    oldCompile.call(material, shader, glRenderer);
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vPointMaskWorld;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 pointMaskWorld = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          pointMaskWorld = instanceMatrix * pointMaskWorld;
        #endif
        vPointMaskWorld = (modelMatrix * pointMaskWorld).xz;`);
    const pointLights = THREE.ShaderChunk.lights_fragment_begin.replace(
      'getPointLightInfo( pointLight, geometryPosition, directLight );',
      `getPointLightInfo( pointLight, geometryPosition, directLight );
      #if UNROLLED_LOOP_INDEX < ${MAX_MASKED_POINT_LIGHTS}
        if (uPointMaskEnabled > 0.5 && directLight.visible) directLight.color *= pointMaskVisibility(float(UNROLLED_LOOP_INDEX));
      #endif`,
    );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D uPointMask;
        uniform vec2 uPointMaskSize;
        uniform float uPointMaskEnabled;
        varying vec2 vPointMaskWorld;
        float pointMaskVisibility(float slot) {
          vec2 tile = floor(vPointMaskWorld + 0.5);
          if (tile.x < 0.0 || tile.y < 0.0 || tile.x >= uPointMaskSize.x || tile.y >= uPointMaskSize.y) return 0.0;
          vec4 maskBits = texture2D(uPointMask, (tile + 0.5) / uPointMaskSize);
          float packed = (slot < 8.0 ? maskBits.r : maskBits.g) * 255.0;
          return mod(floor((packed + 0.5) / exp2(mod(slot, 8.0))), 2.0);
        }`)
      .replace('#include <lights_fragment_begin>', pointLights);
  };
  const beforeRender: THREE.Material['onBeforeRender'] = function (glRenderer, glScene, camera, geometry, object, group) {
    oldRender.call(material, glRenderer, glScene, camera, geometry, object, group);
    bind(glRenderer, glScene as THREE.Scene);
  };
  material.onBeforeCompile = compile;
  material.onBeforeRender = beforeRender;
  material.customProgramCacheKey = () => `${oldKey}|point-mask-v1`;
  patched.set(material, { compile, beforeRender, originalCompile: oldCompile, originalRender: oldRender, originalKey: oldKey });
  bind(renderer, scene);
  material.needsUpdate = true;
}

/** Owns the mask and installs a lazy material hook on this renderer only. */
export class PointLightOcclusion {
  private mask: LightMask | null = null;
  private key = '';
  private context: OcclusionContext;
  private originalRender: THREE.WebGLRenderer['renderBufferDirect'];

  /** onMaterial runs for every material drawn in this scene, before the mask patch (e.g. metal reflections). */
  constructor(private renderer: THREE.WebGLRenderer, scene: THREE.Scene, onMaterial?: (material: THREE.Material) => void) {
    this.context = { scene, texture: null, size: new THREE.Vector2(1, 1) };
    contexts.set(renderer, this.context);
    this.originalRender = renderer.renderBufferDirect;
    const original = this.originalRender;
    renderer.renderBufferDirect = function (camera, currentScene, geometry, material, object, group) {
      if (currentScene === scene) {
        onMaterial?.(material);
        patchPointLightMaterial(material, renderer, scene);
      }
      original.call(renderer, camera, currentScene, geometry, material, object, group);
    };
  }

  update(floor: DungeonFloor, hero: TorchSource, slots: readonly (TorchSource | null)[], topologyKey: string, topology?: Uint8Array): void {
    const key = `${topologyKey}|${hero.x},${hero.y}|${slots.map((p) => p ? `${p.x},${p.y}` : '-').join(';')}`;
    if (this.key === key && this.mask) return;
    if (!this.mask || this.mask.width !== floor.width || this.mask.height !== floor.height) {
      this.mask?.texture.dispose();
      this.mask = createLightMask(floor.width, floor.height);
      this.context.texture = this.mask.texture;
      this.context.size.set(floor.width, floor.height);
    }
    this.key = key;
    fillLightMask(this.mask, floor, [hero, hero, ...slots], topology);
  }

  dispose(): void {
    this.renderer.renderBufferDirect = this.originalRender;
    contexts.delete(this.renderer);
    this.mask?.texture.dispose();
    this.mask = null;
  }
}
