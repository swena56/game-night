import type * as THREE from 'three';

/**
 * Keeps compiled shader programs alive across floor rebuilds.
 *
 * three.js frees a program as soon as the last material using it is disposed. Going down the stairs disposes the
 * old floor's materials before the new floor (with materials of exactly the same kinds) is first drawn, so 11–17
 * programs were compiled and linked again on every descent, even between floors of one region. On a phone each link
 * is tens to hundreds of milliseconds, all on the first frame of the new floor.
 *
 * When a disposed material is the only user of one of its programs, the keeper holds on to it, undisposed, instead
 * (up to `limit` programs, oldest released first). A later material with the same program key then reuses the
 * compiled program. The kept material is never drawn again; its texture references are dropped so it does not pin
 * the previous region's canvases in memory.
 */
export class ProgramKeeper {
  private readonly kept = new Map<string, THREE.Material>();
  private readonly keptMaterials = new Set<THREE.Material>();

  constructor(private readonly renderer: THREE.WebGLRenderer, private readonly limit = 48) {}

  /** Take `material` instead of disposing it; false means the caller should dispose it as usual. */
  retire(material: THREE.Material): boolean {
    const properties = this.renderer.properties as unknown as {
      has?: (object: object) => boolean;
      get: (object: object) => { programs?: Map<string, { usedTimes: number }>; uniforms?: Record<string, { value: unknown }> };
    };
    // one material on several meshes is disposed once per mesh: it is already kept
    if (this.keptMaterials.has(material)) return true;
    if (!properties.has?.(material)) return false;
    const props = properties.get(material);
    if (!props.programs) return false;
    let soleKey: string | null = null;
    for (const [key, program] of props.programs) {
      // only this material uses the program (a held material would count too)
      if (program.usedTimes === 1) { soleKey = key; break; }
    }
    if (soleKey === null) return false;
    dropTextures(material, props.uniforms);
    this.kept.set(soleKey, material);
    this.keptMaterials.add(material);
    while (this.kept.size > this.limit) {
      const oldest = this.kept.keys().next().value as string;
      const m = this.kept.get(oldest);
      this.kept.delete(oldest);
      if (m) { this.keptMaterials.delete(m); m.dispose(); }
    }
    return true;
  }

  get size(): number {
    return this.kept.size;
  }

  /**
   * Release all retained materials immediately (for example, when shadow maps or point-light count
   * change with a graphics preset so retained programs from the previous preset cannot be reused).
   */
  clear(): void {
    for (const m of this.keptMaterials) m.dispose();
    this.kept.clear();
    this.keptMaterials.clear();
  }

  dispose(): void {
    this.clear();
  }
}

/** Texture uniforms that three.js clones from ShaderLib for each built-in material (never shared between materials). */
const BUILTIN_TEXTURE_UNIFORMS = ['map', 'alphaMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'bumpMap',
  'lightMap', 'specularMap', 'displacementMap', 'envMap', 'matcap', 'gradientMap'];

function dropTextures(material: THREE.Material, uniforms: Record<string, { value: unknown }> | undefined): void {
  const record = material as unknown as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    const v = record[key] as { isTexture?: boolean } | null;
    if (v && typeof v === 'object' && v.isTexture) record[key] = null;
  }
  // Custom uniforms (tile lightmap, point mask, ...) are objects shared with live materials: leave them alone. A
  // ShaderMaterial's uniforms are whatever its creator passed, so only built-in materials' cloned slots are cleared.
  if (!uniforms || (material as { isShaderMaterial?: boolean }).isShaderMaterial) return;
  for (const name of BUILTIN_TEXTURE_UNIFORMS) {
    const u = uniforms[name];
    if (u && (u.value as { isTexture?: boolean } | null)?.isTexture) u.value = null;
  }
}

/** Keepers of the live renderers; disposeMaterial offers each disposed material to them. */
export const programKeepers = new Set<ProgramKeeper>();

/** Offer a material that is being disposed to the live keepers. True if one took it. */
export function retireMaterial(material: THREE.Material): boolean {
  for (const keeper of programKeepers) if (keeper.retire(material)) return true;
  return false;
}
