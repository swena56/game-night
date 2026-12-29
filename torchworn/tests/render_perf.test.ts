import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { beginCompactDraw, CompactInstancedMesh, endCompactDraw, SLOT_HIDDEN } from '../src/render/compactInstances';
import { isIntegratedOrSoftwareGpu, probeGpuRenderer, shouldUseGpuTimer } from '../src/render/mobileGpu';
import { ProgramKeeper } from '../src/render/programKeeper';

const hidden = new THREE.Matrix4().makeScale(0.0001, 0.0001, 0.0001).setPosition(0, -10, 0);
const at = (x: number, z: number) => new THREE.Matrix4().makeTranslation(x, 0, z);

function topDownCamera(span = 10): THREE.OrthographicCamera {
  const cam = new THREE.OrthographicCamera(-span / 2, span / 2, span / 2, -span / 2, 0.1, 100);
  cam.position.set(0, 20, 0);
  cam.lookAt(0, 0, 0);
  cam.updateMatrixWorld();
  return cam;
}

describe('CompactInstancedMesh draws only shown, on-screen instances', () => {
  const build = () => {
    const group = new THREE.Group();
    const mesh = new CompactInstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), 5);
    group.add(mesh);
    mesh.setMatrixAt(0, at(0, 0));
    mesh.setMatrixAt(1, hidden); // unexplored
    mesh.setMatrixAt(2, at(2, 1));
    mesh.setMatrixAt(3, at(60, 0)); // far off screen
    mesh.setMatrixAt(4, new THREE.Matrix4().makeScale(0.001, 0.001, 0.001).setPosition(1, -10, 1)); // wall-style hide
    for (let i = 0; i < 5; i++) mesh.setColorAt(i, new THREE.Color(i / 10, 0, 0));
    return { group, mesh };
  };

  it('place() asks for a matrix only when the placement changed, and uploads only then', () => {
    const mesh = new CompactInstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), 2);
    const version = () => mesh.instanceMatrix.version;
    expect(mesh.place(0, SLOT_HIDDEN)).toBe(true); // never placed: hidden must be written too
    expect(mesh.place(1, 0.22)).toBe(true);
    const v0 = version();
    mesh.placedAll();
    expect(version()).toBe(v0 + 1);
    expect(mesh.place(0, SLOT_HIDDEN)).toBe(false);
    expect(mesh.place(1, 0.22)).toBe(false); // survives the 32-bit rounding of the stored key
    mesh.placedAll();
    expect(version()).toBe(v0 + 1);
    expect(mesh.place(1, 1)).toBe(true);
    mesh.placedAll();
    expect(version()).toBe(v0 + 2);
  });

  it('packs the visible instances in order, with their colours, and restores the logical view afterwards', () => {
    const { group, mesh } = build();
    const logical = mesh.instanceMatrix;
    const drawn = beginCompactDraw(group, topDownCamera());
    expect(drawn).toEqual([mesh]);
    expect(mesh.count).toBe(2);
    expect(mesh.instanceMatrix).not.toBe(logical);
    const m = new THREE.Matrix4();
    mesh.getMatrixAt(0, m);
    expect(m.elements[12]).toBe(0);
    mesh.getMatrixAt(1, m);
    expect(m.elements[12]).toBe(2);
    expect(mesh.instanceColor!.getX(1)).toBeCloseTo(0.2);
    endCompactDraw(drawn);
    expect(mesh.count).toBe(5);
    expect(mesh.instanceMatrix).toBe(logical);
    // logical slots are untouched: game code and tests still read tile indices
    mesh.getMatrixAt(3, m);
    expect(m.elements[12]).toBe(60);
  });

  it('keeps instances just past the screen edge (shadow casters) and drops ones far away', () => {
    const { group, mesh } = build();
    mesh.setMatrixAt(3, at(5.6, 0)); // half a tile past the right edge of a 10-wide view
    mesh.instanceMatrix.needsUpdate = true;
    const drawn = beginCompactDraw(group, topDownCamera());
    expect(mesh.count).toBe(3);
    endCompactDraw(drawn);
  });

  it('skips re-packing when neither the instances nor the camera changed', () => {
    const { group, mesh } = build();
    const cam = topDownCamera();
    endCompactDraw(beginCompactDraw(group, cam));
    const packed = (mesh as unknown as { packedMatrix: THREE.InstancedBufferAttribute }).packedMatrix;
    const version = packed.version;
    endCompactDraw(beginCompactDraw(group, cam));
    expect(packed.version).toBe(version);
    mesh.setMatrixAt(1, at(-1, -1));
    mesh.instanceMatrix.needsUpdate = true;
    endCompactDraw(beginCompactDraw(group, cam));
    expect(packed.version).toBeGreaterThan(version);
    expect(mesh.drawn).toBe(3);
  });

  it('hides the mesh for the draw when nothing is shown', () => {
    const group = new THREE.Group();
    const mesh = new CompactInstancedMesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial(), 2);
    group.add(mesh);
    mesh.setMatrixAt(0, hidden);
    mesh.setMatrixAt(1, hidden);
    const drawn = beginCompactDraw(group, topDownCamera());
    expect(mesh.visible).toBe(false);
    endCompactDraw(drawn);
    expect(mesh.visible).toBe(true);
    expect(mesh.count).toBe(2);
  });
});

describe('ProgramKeeper keeps compiled programs across floor rebuilds', () => {
  type Program = { usedTimes: number };
  const fakeRenderer = (programs: Map<THREE.Material, Map<string, Program>>, uniforms = new Map<THREE.Material, Record<string, { value: unknown }>>()) => ({
    properties: {
      has: (m: THREE.Material) => programs.has(m),
      get: (m: THREE.Material) => ({ programs: programs.get(m), uniforms: uniforms.get(m) }),
    },
  }) as unknown as THREE.WebGLRenderer;

  it('keeps the last user of a program, lets shared ones be disposed, and swallows repeat disposals', () => {
    const a = new THREE.MeshStandardMaterial(), b = new THREE.MeshStandardMaterial(), never = new THREE.MeshStandardMaterial();
    const shared: Program = { usedTimes: 2 };
    const progs = new Map([[a, new Map([['k1', shared]])], [b, new Map([['k1', shared]])]]);
    const keeper = new ProgramKeeper(fakeRenderer(progs));
    expect(keeper.retire(never)).toBe(false); // never drawn: nothing to keep
    expect(keeper.retire(a)).toBe(false); // b still uses the program
    shared.usedTimes = 1; // a.dispose() released it
    expect(keeper.retire(b)).toBe(true);
    expect(keeper.retire(b)).toBe(true); // the same material on a second mesh
    expect(keeper.size).toBe(1);
  });

  it('drops kept materials\' texture references but never touches shared custom uniforms', () => {
    const map = new THREE.Texture();
    const shared = { value: new THREE.Texture() };
    const m = new THREE.MeshStandardMaterial({ map });
    const own = { value: map as unknown };
    const keeper = new ProgramKeeper(fakeRenderer(new Map([[m, new Map([['k', { usedTimes: 1 }]])]]), new Map([[m, { map: own, uTileLight: shared }]])));
    expect(keeper.retire(m)).toBe(true);
    expect(m.map).toBeNull();
    expect(own.value).toBeNull();
    expect(shared.value).toBeInstanceOf(THREE.Texture);
  });

  it('is bounded: past the limit the oldest kept material is really disposed', () => {
    const mats = [0, 1, 2].map(() => new THREE.MeshBasicMaterial());
    const disposed: number[] = [];
    mats.forEach((m, i) => m.addEventListener('dispose', () => disposed.push(i)));
    const keeper = new ProgramKeeper(fakeRenderer(new Map(mats.map((m, i) => [m, new Map([[`k${i}`, { usedTimes: 1 }]])]))), 2);
    for (const m of mats) expect(keeper.retire(m)).toBe(true);
    expect(disposed).toEqual([0]);
    keeper.dispose();
    expect(disposed.sort()).toEqual([0, 1, 2]);
  });
});

describe('GPU tier detection for default MSAA and shadow filter', () => {
  it('identifies Intel integrated and software renderers without flagging discrete GPUs', () => {
    expect(isIntegratedOrSoftwareGpu('ANGLE (Intel, Mesa Intel(R) HD Graphics 620 (KBL GT2), OpenGL ES 3.2)')).toBe(true);
    expect(isIntegratedOrSoftwareGpu('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))')).toBe(true);
    expect(isIntegratedOrSoftwareGpu('ANGLE (NVIDIA, NVIDIA GeForce RTX 4070, OpenGL 4.6)')).toBe(false);
    expect(isIntegratedOrSoftwareGpu('NVIDIA GeForce RTX 4070')).toBe(false);
    expect(isIntegratedOrSoftwareGpu('AMD Radeon RX 7800 XT')).toBe(false);
  });

  it('disables GpuTimer on mobile or Mali/Adreno/PowerVR GPUs and probes without loseContext()', () => {
    expect(shouldUseGpuTimer(true, 'ANGLE (NVIDIA)')).toBe(false);
    expect(shouldUseGpuTimer(false, 'ANGLE (ARM, Mali-G78, OpenGL ES 3.2)')).toBe(false);
    expect(shouldUseGpuTimer(false, 'ANGLE (Qualcomm, Adreno (TM) 740)')).toBe(false);
    expect(shouldUseGpuTimer(false, 'ANGLE (NVIDIA, NVIDIA GeForce RTX 4070, OpenGL 4.6)')).toBe(true);

    const prevDoc = (globalThis as { document?: unknown }).document;
    const loseContext = vi.fn();
    (globalThis as { document?: unknown }).document = {
      createElement: () => ({
        width: 0,
        height: 0,
        getContext: () => ({
          RENDERER: 0x1f01,
          getExtension: (name: string) =>
            name === 'WEBGL_debug_renderer_info'
              ? { UNMASKED_RENDERER_WEBGL: 0x9246 }
              : name === 'WEBGL_lose_context'
                ? { loseContext }
                : null,
          getParameter: () => 'ANGLE (ARM, Mali-G78, OpenGL ES 3.2)',
        }),
      }),
    };
    try {
      expect(probeGpuRenderer()).toBe('ANGLE (ARM, Mali-G78, OpenGL ES 3.2)');
      expect(loseContext).not.toHaveBeenCalled();
    } finally {
      if (prevDoc === undefined) delete (globalThis as { document?: unknown }).document;
      else (globalThis as { document?: unknown }).document = prevDoc;
    }
  });
});
