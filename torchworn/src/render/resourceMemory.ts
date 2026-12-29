import * as THREE from 'three';

/**
 * Estimated GPU-resident bytes for the scene's textures and geometry (overhaul brief §15).
 *
 * WebGL exposes no allocation sizes, so this counts what the scene references: each unique texture as
 * width × height × bytes-per-texel (× 4/3 with a mip chain, × 6 for cubes), and each unique geometry's
 * attribute and index arrays. Drivers pad, compress and duplicate differently, so treat the figure as an
 * order-of-magnitude guide for comparing presets on one device, not a measurement.
 */
export interface ResourceMemoryEstimate {
  textureBytes: number;
  geometryBytes: number;
  textures: number;
  geometries: number;
}

function texelBytes(texture: THREE.Texture): number {
  const channels = texture.format === THREE.RedFormat ? 1 : texture.format === THREE.RGFormat ? 2 : 4;
  const per = texture.type === THREE.FloatType ? 4 : texture.type === THREE.HalfFloatType ? 2 : 1;
  return channels * per;
}

function imageSize(image: unknown): [number, number] {
  const img = image as { width?: number; height?: number; videoWidth?: number; videoHeight?: number } | null;
  if (!img) return [0, 0];
  return [img.width ?? img.videoWidth ?? 0, img.height ?? img.videoHeight ?? 0];
}

export function textureBytes(texture: THREE.Texture): number {
  const cube = (texture as THREE.CubeTexture).isCubeTexture;
  const source = cube ? (texture.image as unknown[])?.[0] : texture.image;
  const [w, h] = imageSize(source);
  if (!w || !h) return 0;
  const mips = texture.generateMipmaps && texture.minFilter !== THREE.NearestFilter && texture.minFilter !== THREE.LinearFilter ? 4 / 3 : 1;
  return Math.round(w * h * texelBytes(texture) * mips * (cube ? 6 : 1));
}

export function geometryBytes(geometry: THREE.BufferGeometry): number {
  let bytes = geometry.index ? geometry.index.array.byteLength : 0;
  for (const name in geometry.attributes) {
    const attr = geometry.attributes[name] as THREE.BufferAttribute | THREE.InterleavedBufferAttribute;
    bytes += (attr as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute
      ? (attr as THREE.InterleavedBufferAttribute).data.array.byteLength
      : (attr as THREE.BufferAttribute).array.byteLength;
  }
  return bytes;
}

const TEXTURE_SLOTS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap', 'alphaMap', 'bumpMap', 'envMap', 'lightMap', 'displacementMap'] as const;

/** Walks the scene once. Instanced meshes also count their per-instance matrix and colour buffers. */
export function estimateResourceMemory(root: THREE.Object3D, extraTextures: Iterable<THREE.Texture | null | undefined> = []): ResourceMemoryEstimate {
  const textures = new Set<THREE.Texture>();
  const geometries = new Set<THREE.BufferGeometry>();
  let instanceBytes = 0;
  const addMaterial = (material: THREE.Material) => {
    const record = material as unknown as Record<string, unknown>;
    for (const slot of TEXTURE_SLOTS) {
      const t = record[slot] as THREE.Texture | undefined;
      if (t?.isTexture) textures.add(t);
    }
    const uniforms = (material as THREE.ShaderMaterial).uniforms;
    if (uniforms) for (const key in uniforms) {
      const value = uniforms[key]?.value as THREE.Texture | undefined;
      if (value?.isTexture) textures.add(value);
    }
  };
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (mesh.geometry?.isBufferGeometry) geometries.add(mesh.geometry);
    const inst = object as THREE.InstancedMesh;
    if (inst.isInstancedMesh) {
      instanceBytes += inst.instanceMatrix.array.byteLength + (inst.instanceColor?.array.byteLength ?? 0);
    }
    const mat = mesh.material;
    if (Array.isArray(mat)) mat.forEach(addMaterial);
    else if (mat) addMaterial(mat);
  });
  for (const t of extraTextures) if (t?.isTexture) textures.add(t);
  let tex = 0, geo = instanceBytes;
  for (const t of textures) tex += textureBytes(t);
  for (const g of geometries) geo += geometryBytes(g);
  return { textureBytes: tex, geometryBytes: geo, textures: textures.size, geometries: geometries.size };
}

/** Render targets (shadow map, composer, bloom chain) are allocated outside the scene graph. */
export function renderTargetBytes(target: THREE.WebGLRenderTarget | null | undefined, bytesPerTexel = 4): number {
  if (!target) return 0;
  const samples = Math.max(1, target.samples || 1);
  return target.width * target.height * bytesPerTexel * samples;
}

export function formatMiB(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0)} MiB`;
}
