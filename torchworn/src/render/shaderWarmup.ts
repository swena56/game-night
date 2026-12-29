import * as THREE from 'three';
import { finishModel } from './models';
import { newPaint } from './paintParts';

/**
 * Compiles, in quiet moments of the first floor, the shaders that later floors and fights will want.
 *
 * three.js writes a shader the first time a kind of surface is drawn and then waits for the driver to finish it: 20 to
 * 45 ms on a laptop, hundreds on some phones, in the very frame that shows the new thing. A run needs some 25 kinds
 * beyond those of the first floor, and they came one to three at a time on the stairs, and five in the first fight.
 * Here the driver gets each of them ahead of time and works on it alongside the game.
 *
 * A kind is a combination of switches, so an empty mesh with the same switches stands in for the real thing. The
 * stand-ins are never drawn; as long as they exist three.js keeps their shaders. A kind this list misses, or gets
 * wrong, is compiled when it is first drawn, as before: `node tests/torchworn_situations.js shaders` lists those.
 */
type Switch =
  | 'instanced' | 'tinted' | 'skinned' | 'sprite' // what is drawn
  | 'lit' | 'model' | 'metal' | 'shadowed' // lit: MeshStandardMaterial; model: with the shading of finishModel
  | 'painted' // figures (paintParts.ts)
  | 'colours' | 'map' | 'relief' | 'normalMap' // relief: normal and roughness maps
  | 'clear' | 'both' | 'inside' | 'untoned'; // see-through; seen from both sides, or only from within

const KINDS: readonly (readonly Switch[])[] = [
  // creatures and heroes, cloth seen from both sides, what a mimic is made of, and a chest's lid
  ['skinned', 'painted'],
  ['skinned', 'painted', 'both'],
  ['painted'],
  ['painted', 'shadowed'],
  ['painted', 'both'],
  ['lit', 'model', 'shadowed'],
  ['skinned', 'lit', 'model'],
  ['skinned', 'lit', 'model', 'metal'],
  ['skinned', 'lit', 'model', 'both'], // cloth
  ['lit', 'model', 'shadowed', 'map', 'normalMap'],
  // a fight: slashes, rings, halos, marks over heads
  ['clear'],
  ['clear', 'both'],
  ['clear', 'both', 'colours'],
  ['clear', 'inside'],
  ['both'],
  ['clear', 'both', 'map'],
  ['clear', 'untoned'], // a slash's: the only user of its shader, which was built anew for every blow
  ['skinned'], // a creature in one flat colour as it is hit
  ['sprite', 'clear', 'map'],
  ['sprite', 'clear', 'map', 'untoned'],
  // room themes, fittings, planting
  ['lit', 'shadowed', 'colours'],
  ['lit', 'shadowed', 'colours', 'relief'],
  ['lit', 'clear'],
  ['map'],
  ['instanced'],
  ['instanced', 'clear', 'map'],
  ['instanced', 'lit', 'colours'],
  ['instanced', 'lit', 'shadowed'],
  ['instanced', 'lit', 'shadowed', 'metal'],
  ['instanced', 'lit', 'shadowed', 'colours', 'relief'],
  ['instanced', 'lit', 'shadowed', 'clear', 'both', 'map'],
  ['instanced', 'tinted', 'lit', 'shadowed', 'colours'],
  ['instanced', 'tinted', 'lit', 'shadowed', 'clear'],
  ['instanced', 'tinted', 'lit', 'shadowed', 'metal', 'map', 'relief'],
];

function standIn(kind: readonly Switch[], pixel: THREE.Texture, ground?: THREE.MeshStandardMaterial): THREE.Object3D {
  const is = (s: Switch) => kind.includes(s);
  const map = is('map') ? pixel : null;
  if (is('sprite')) return new THREE.Sprite(new THREE.SpriteMaterial({ map, toneMapped: !is('untoned') }));
  const look = { map, vertexColors: is('colours'), transparent: is('clear'), side: is('both') ? THREE.DoubleSide : is('inside') ? THREE.BackSide : THREE.FrontSide };
  const material = ground ?? (is('painted') ? newPaint(is('both') ? THREE.DoubleSide : THREE.FrontSide) : is('lit')
    ? new THREE.MeshStandardMaterial({
      ...look,
      metalness: is('metal') ? 1 : 0,
      normalMap: is('relief') || is('normalMap') ? pixel : null,
      roughnessMap: is('relief') ? pixel : null,
    })
    : new THREE.MeshBasicMaterial({ ...look, toneMapped: !is('untoned') }));
  // see-through and two-sided at once is drawn back first, then front, unless told otherwise
  if (!ground) material.forceSinglePass = is('clear') && is('both');
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(9), 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(6), 2));
  if (is('colours') || is('painted')) geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(9), 3));
  const mesh = is('instanced') ? new THREE.InstancedMesh(geometry, material, 1) : is('skinned') ? new THREE.SkinnedMesh(geometry, material) : new THREE.Mesh(geometry, material);
  if (is('tinted')) (mesh as THREE.InstancedMesh).setColorAt(0, new THREE.Color());
  mesh.receiveShadow = is('shadowed');
  return is('model') ? finishModel(mesh) : mesh;
}

export class ShaderWarmup {
  private readonly held: THREE.Object3D[] = [];
  private pixel: THREE.DataTexture | null = null;

  /**
   * `prepare` does to a material what the scene does before it draws one, since that changes the shader. `grounds` make
   * the surfaces with shaders of their own (water, lava, seams), which no combination of switches can stand in for.
   */
  constructor(
    private readonly renderer: THREE.WebGLRenderer,
    private readonly prepare: (material: THREE.Material) => void,
    private readonly grounds: readonly ((pixel: THREE.Texture) => THREE.MeshStandardMaterial)[] = [],
  ) {}

  get done(): boolean {
    return this.held.length === KINDS.length + this.grounds.length;
  }

  /** Hand the driver the next kind. `target` is what the scene is drawn to: the shaders for the screen differ. */
  step(scene: THREE.Scene, camera: THREE.Camera, target: THREE.WebGLRenderTarget | null): void {
    if (this.done) return;
    this.pixel ??= new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1);
    const at = this.held.length;
    const object = at < KINDS.length ? standIn(KINDS[at], this.pixel) : standIn(['instanced', 'tinted', 'shadowed'], this.pixel, this.grounds[at - KINDS.length](this.pixel));
    this.held.push(object); // first, so one that fails is not tried again in every quiet frame
    this.prepare((object as THREE.Mesh).material as THREE.Material);
    const before = this.renderer.getRenderTarget();
    this.renderer.setRenderTarget(target);
    this.renderer.compile(object, camera, scene);
    this.renderer.setRenderTarget(before);
  }

  /** Lights or shadows have changed, and every shader with them, or the graphics chip lost them all: start again. */
  reset(): void {
    for (const object of this.held) {
      const { geometry, material } = object as THREE.Mesh;
      geometry.dispose();
      (material as THREE.Material).dispose();
      (object as THREE.InstancedMesh).dispose?.();
    }
    this.held.length = 0;
  }

  dispose(): void {
    this.reset();
    this.pixel?.dispose();
    this.pixel = null;
  }
}
