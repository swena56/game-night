import * as THREE from 'three';
import { CompactInstancedMesh } from './compactInstances';
import { METAL_THRESHOLD } from './environmentReflections';

/** Drawn in any case after this long: a driver that never says it is done must not keep the dungeon dark. */
export const FIRST_PICTURE_LIMIT_MS = 30_000;

/** How often things that turned up meanwhile are waited for as well. */
const ROUNDS = 4;

interface Program { isReady(): boolean; getUniforms(): unknown; getAttributes(): unknown }

const materialsOf = (o: THREE.Object3D): THREE.Material[] => [(o as THREE.Mesh).material ?? []].flat();

/** What the picture shows, by the rules it is drawn by, and what stands beside it. */
function split(scene: THREE.Scene, camera: THREE.Camera): { inView: THREE.Object3D[]; beside: THREE.Object3D[] } {
  const inView: THREE.Object3D[] = [], beside: THREE.Object3D[] = [], frustum = new THREE.Frustum();
  scene.updateMatrixWorld();
  camera.updateMatrixWorld();
  const view = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  frustum.setFromProjectionMatrix(view);
  scene.traverseVisible((o) => {
    if (!(o as THREE.Mesh).material) return;
    let seen: boolean;
    if (o instanceof CompactInstancedMesh) {
      o.pack(view);
      seen = o.drawn > 0;
    } else seen = !o.frustumCulled || (o as THREE.InstancedMesh).isInstancedMesh /* measuring one fixes its bounds (#2781) */ || ((o as THREE.Sprite).isSprite ? frustum.intersectsSprite(o as THREE.Sprite) : frustum.intersectsObject(o));
    (seen ? inView : beside).push(o);
  });
  return { inView, beside };
}

/**
 * Has the shaders of the first picture built before it is drawn.
 *
 * three.js asks for a shader when something is drawn with it, and in the same breath for its list of inputs, which waits
 * until the driver has built it. The first picture needs some 25 to 40 of them, so it held the page in one piece: 4 to 9
 * seconds on Low and 14 to 19 on High on a laptop, with no key, message or timer getting through (REL-26). Here they are
 * all asked for first, without waiting. The driver works on them alongside, and on several at once where it can, while
 * the title is up and the page is awake; the picture is drawn when they are done.
 *
 * A kind that is missed is built when it is drawn, as before.
 */
export class FirstPicture {
  private waiting: THREE.Object3D[] | null = null;
  /** Out of view at first: asked for once the picture stands, so that it comes sooner. */
  private beside: THREE.Object3D[] = [];
  private asked: Program[] = [];
  private ready = 0;
  private opened = 0;
  private startedAt = 0;
  private rounds = 0;
  private sentAt = 0;
  private fence: WebGLSync | null = null;
  private finished = false;

  /**
   * `prepare` does to a material what the scene does before it draws one, since that changes the shader. `glow` gives the
   * full-screen passes that follow the scene, if there are any; the last of them is the one that goes to the screen.
   */
  constructor(private readonly renderer: THREE.WebGLRenderer, private readonly prepare: (material: THREE.Material) => void, private readonly glow: () => readonly THREE.Material[] = () => []) {}

  get done(): boolean {
    return this.finished;
  }

  /** The graphics level has changed, or the chip has lost everything: what was asked for no longer fits. */
  restart(): void {
    this.waiting = null;
    this.beside = [];
    this.asked = [];
    this.ready = this.opened = this.rounds = this.sentAt = 0;
    this.fence = null;
    this.finished = false;
  }

  /** Go on for at most about `budgetMs`. True once the picture can be drawn without waiting. `target` is what the scene is drawn to. */
  step(now: number, scene: THREE.Scene, camera: THREE.Camera, target: THREE.WebGLRenderTarget | null, budgetMs = 50): boolean {
    if (this.finished) return true;
    if (!this.waiting) {
      this.startedAt = now;
      // Metals first: their reflections are made on the spot, and later in the queue that would wait for all before it.
      const metal = (o: THREE.Object3D) => materialsOf(o).some((m) => ((m as THREE.MeshStandardMaterial).metalness ?? 0) >= METAL_THRESHOLD);
      const { inView: shown, beside } = split(scene, camera);
      this.beside = beside;
      this.waiting = [...shown.filter(metal), ...shown.filter((o) => !metal(o))];
      this.askGlow();
    }
    if (now - this.startedAt > FIRST_PICTURE_LIMIT_MS) return this.finish();
    const from = performance.now(), inTime = () => performance.now() - from < budgetMs;
    if (this.waiting.length) {
      this.ask(this.waiting, scene, camera, target, inTime);
      if (!this.waiting.length) this.asked = [...(this.renderer.info.programs ?? [])] as unknown as Program[];
      return false;
    }
    // Not one is opened before all are built. Whether a shader is ready can be asked in passing; its list of inputs is a
    // question the browser answers only after everything else it has been given, the shaders still in the queue included.
    while (this.ready < this.asked.length) {
      if (!this.asked[this.ready].isReady()) return false;
      this.ready++;
    }
    while (this.opened < this.asked.length) {
      if (!inTime()) return false;
      const program = this.asked[this.opened];
      program.getUniforms();
      program.getAttributes();
      this.opened++;
    }
    return this.finish();
  }

  /**
   * Just before the picture is drawn: has something turned up that no shader was asked for? The dungeon goes on being
   * furnished meanwhile. If so, wait for that as well.
   */
  settled(scene: THREE.Scene, camera: THREE.Camera): boolean {
    if (this.sentAt || this.rounds >= ROUNDS) return true;
    const known = this.renderer.properties as unknown as { get: (o: object) => { currentProgram?: unknown } };
    const late = split(scene, camera).inView.filter((o) => materialsOf(o).some((m) => !known.get(m).currentProgram));
    if (!late.length) return true;
    this.rounds++;
    this.waiting = late;
    this.asked = [];
    this.ready = this.opened = 0;
    this.finished = false;
    return false;
  }

  /** The picture has been handed over. The chip may work on it for seconds yet: some drivers finish shaders as they are first used. */
  sent(now: number): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    this.sentAt = now;
    this.fence = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) ?? null;
    gl.flush();
  }

  /** Whether the chip has finished it, asked in passing: from here on questions to it are answered at once. */
  arrived(now: number): boolean {
    if (!this.sentAt) return false;
    if (this.fence) {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      if (now - this.sentAt < FIRST_PICTURE_LIMIT_MS && gl.getSyncParameter(this.fence, gl.SYNC_STATUS) === gl.UNSIGNALED) return false;
      gl.deleteSync(this.fence);
      this.fence = null;
    }
    return true;
  }

  /** After that, in quiet moments: the shaders of what stood beside the picture. False once there is nothing left to ask for. */
  askBeside(scene: THREE.Scene, camera: THREE.Camera, target: THREE.WebGLRenderTarget | null): boolean {
    if (!this.beside.length) return false;
    const from = performance.now();
    this.ask(this.beside, scene, camera, target, () => performance.now() - from < 6);
    return true;
  }

  /** The passes have a quad and a light state (none) of their own. */
  private askGlow(): void {
    const passes = this.glow();
    if (!passes.length) return;
    const { renderer } = this, before = renderer.getRenderTarget(), paper = new THREE.WebGLRenderTarget(1, 1), quad = new THREE.PlaneGeometry(2, 2), camera = new THREE.OrthographicCamera();
    renderer.setRenderTarget(paper);
    passes.forEach((m, i) => {
      if (i === passes.length - 1) renderer.setRenderTarget(null);
      renderer.compile(new THREE.Mesh(quad, m), camera);
    });
    renderer.setRenderTarget(before);
    paper.dispose();
    quad.dispose();
  }

  private ask(waiting: THREE.Object3D[], scene: THREE.Scene, camera: THREE.Camera, target: THREE.WebGLRenderTarget | null, inTime: () => boolean): void {
    const { renderer } = this, before = renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    try {
      do {
        const some = waiting.splice(0, 8);
        for (const o of some) materialsOf(o).forEach(this.prepare);
        // only these, in the light of the whole scene
        renderer.compile({ traverse: (see: (o: THREE.Object3D) => void) => some.forEach(see), traverseVisible: () => {} } as unknown as THREE.Object3D, camera, scene);
      } while (waiting.length && inTime());
    } finally {
      renderer.setRenderTarget(before);
    }
  }

  private finish(): boolean {
    this.asked = [];
    return this.finished = true;
  }
}
