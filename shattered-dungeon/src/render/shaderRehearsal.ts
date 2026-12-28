import * as THREE from 'three';
import { METAL_THRESHOLD, metalEnvironmentTexture } from './environmentReflections';

/** What a graphics level changes about the shaders themselves. Everything else about it needs no new ones. */
export interface ShaderLook {
  /** Point lights that come and go with the level (wall torches, spells): how many it will have. */
  points: number;
  shadows: boolean;
  /** Drawn to a texture for the bloom, or straight to the screen. */
  post: boolean;
  reflections: boolean;
}

interface Live { programs?: Map<string, unknown>; currentProgram?: { isReady(): boolean; getUniforms(): unknown; getAttributes(): unknown } }

/** Ready or not, the change is made after this long: a driver that never answers must not keep the slow level. */
export const REHEARSAL_LIMIT_MS = 20000;

/**
 * Has the shaders of another graphics level built before the change to it.
 *
 * The number of lights, shadows, reflections and the bloom are written into every shader, so another level needs all of
 * them again. Made at once, the first picture waits for the driver to finish thirty or forty: 8 to 9 seconds on one
 * laptop (REL-20). Here the old level goes on drawing, the driver gets one shader at a time and works on them alongside,
 * and the level changes when they are done.
 *
 * Each shader in use is asked for once, with a copy of its material and lights as the new level will have them. The
 * copies are never drawn. three.js finds shaders by what is in them, so the real materials pick these up.
 */
export class ShaderRehearsal {
  private readonly waiting: { object: THREE.Object3D; material: THREE.Material }[] = [];
  private readonly made: THREE.Material[] = [];
  /** How many of those the driver has finished and three.js has opened. */
  private opened = 0;
  private readonly stage: THREE.Scene;
  private readonly offscreen: THREE.WebGLRenderTarget | null;
  private readonly startedAt: number;

  constructor(private readonly renderer: THREE.WebGLRenderer, scene: THREE.Scene, points: readonly THREE.Light[], sun: THREE.DirectionalLight, private readonly look: ShaderLook, now: number) {
    this.startedAt = now;
    this.offscreen = look.post ? new THREE.WebGLRenderTarget(1, 1) : null;
    const seen = new Set<unknown>();
    scene.traverse((object) => {
      const own = (object as THREE.Mesh).material;
      if (!own) return;
      for (const material of Array.isArray(own) ? own : [own]) {
        const program = this.live(material).currentProgram;
        if (!program) continue; // never drawn yet
        // reflections part the metals from the rest, which may share a shader without them
        const metal = look.reflections && ((material as THREE.MeshStandardMaterial).metalness ?? 0) >= METAL_THRESHOLD;
        const kind = metal ? material : program;
        if (seen.has(kind)) continue;
        seen.add(kind);
        this.waiting.push({ object, material });
      }
    });
    const lights: THREE.Object3D[] = [];
    scene.traverseVisible((o) => { if ((o as THREE.Light).isLight && o !== sun && !points.includes(o as THREE.Light)) lights.push(o); });
    lights.push(Object.create(sun, { castShadow: { value: look.shadows } }) as THREE.Light);
    for (let i = 0; i < look.points; i++) lights.push(new THREE.PointLight());
    // the same scene as far as fog and surroundings go, with a light state of its own
    this.stage = Object.create(scene, { traverseVisible: { value: (see: (o: THREE.Object3D) => void) => lights.forEach(see) } }) as THREE.Scene;
  }

  private live(material: THREE.Material): Live {
    const properties = this.renderer.properties as unknown as { has?: (o: object) => boolean; get: (o: object) => Live };
    return properties.has?.(material) ? properties.get(material) : {};
  }

  get left(): number {
    return this.waiting.length;
  }

  /** Hand the driver the next shaders, for at most `budgetMs` of the page's time. */
  step(camera: THREE.Camera, budgetMs: number): void {
    if (!this.waiting.length) return this.open(budgetMs);
    const { renderer, look } = this, target = renderer.getRenderTarget(), shadows = renderer.shadowMap.enabled, from = performance.now();
    renderer.setRenderTarget(this.offscreen);
    renderer.shadowMap.enabled = look.shadows;
    try {
      do {
        const { object, material } = this.waiting.shift()!;
        const copy = this.copyOf(material);
        this.made.push(copy);
        const standIn = Object.create(object, { material: { value: copy } }) as THREE.Object3D;
        const only = { isScene: false, traverse: (see: (o: THREE.Object3D) => void) => see(standIn), traverseVisible: () => {} } as unknown as THREE.Object3D;
        renderer.compile(only, camera, this.stage);
      } while (this.waiting.length && performance.now() - from < budgetMs);
    } finally {
      renderer.shadowMap.enabled = shadows;
      renderer.setRenderTarget(target);
    }
  }

  /**
   * Opening a finished shader reads its list of inputs, which waits for the driver. Where the browser can't say whether
   * one is finished (no KHR_parallel_shader_compile) that is the whole wait, so there it comes one shader at a time.
   */
  private open(budgetMs: number): void {
    const from = performance.now();
    while (this.opened < this.made.length && performance.now() - from < budgetMs) {
      const program = this.live(this.made[this.opened]).currentProgram;
      if (program && !program.isReady()) return;
      program?.getUniforms();
      program?.getAttributes();
      this.opened++;
    }
  }

  private copyOf(material: THREE.Material): THREE.Material {
    const copy = material.clone();
    // a clone leaves out what is patched into the shader
    copy.onBeforeCompile = (shader, renderer) => material.onBeforeCompile(shader, renderer);
    copy.customProgramCacheKey = () => material.customProgramCacheKey();
    const cube = metalEnvironmentTexture();
    const metal = copy as THREE.MeshStandardMaterial;
    if (cube && metal.envMap === cube && !this.look.reflections) metal.envMap = null;
    else if (this.look.reflections && !metal.envMap && metal.isMeshStandardMaterial && metal.metalness >= METAL_THRESHOLD) metal.envMap = cube;
    return copy;
  }

  /** Whether the change can be made without waiting for the driver. */
  ready(now: number): boolean {
    if (now - this.startedAt > REHEARSAL_LIMIT_MS) return true;
    return !this.waiting.length && this.opened === this.made.length;
  }

  /** Let go of the copies: only once the new level has been drawn, since shaders nobody holds are thrown away. */
  dispose(): void {
    this.waiting.length = 0;
    for (const m of this.made) m.dispose();
    this.made.length = this.opened = 0;
    this.offscreen?.dispose();
  }
}
