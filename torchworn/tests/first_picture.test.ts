import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FramePacer } from '../src/render/framePacer';
import { FIRST_PICTURE_LIMIT_MS, FirstPicture } from '../src/render/firstPicture';
import { isOpening, onceOpen, setOpening } from '../src/render/opening';

/** As much of three.js and the browser as the first picture asks for. A shader is ready when the test says so. */
function stage() {
  const programs: { ready: boolean; opened: number; isReady(): boolean; getUniforms(): void; getAttributes(): void }[] = [];
  const known = new Map<object, { currentProgram?: unknown }>();
  const fence = { done: false };
  const gl = { SYNC_GPU_COMMANDS_COMPLETE: 1, SYNC_STATUS: 2, UNSIGNALED: 3, fenceSync: () => ({}), flush: vi.fn(), deleteSync: vi.fn(), getSyncParameter: () => (fence.done ? 4 : 3) };
  const asked: THREE.Material[] = [];
  const renderer = {
    info: { programs }, properties: { get: (o: object) => known.get(o) ?? {} }, getContext: () => gl, getRenderTarget: () => null, setRenderTarget: vi.fn(),
    compile(some: { traverse(see: (o: THREE.Object3D) => void): void }) {
      some.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.Material;
        if (!m || known.has(m)) return;
        asked.push(m);
        const program = { ready: false, opened: 0, isReady() { return this.ready; }, getUniforms() { this.opened++; }, getAttributes() {} };
        programs.push(program);
        known.set(m, { currentProgram: program });
      });
    },
  } as unknown as THREE.WebGLRenderer;
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-5, 5, 5, -5, 0.1, 50);
  camera.position.z = 10;
  const add = (x = 0, metalness = 0) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({ metalness }));
    mesh.position.x = x;
    scene.add(mesh);
    return mesh;
  };
  return { programs, renderer, scene, camera, add, asked, fence, gl };
}

describe('the first picture', () => {
  it('waits for every shader, and opens none before all are built', () => {
    const { programs, renderer, scene, camera, add } = stage(), first = new FirstPicture(renderer, () => {});
    add(); add(1);
    expect(first.step(0, scene, camera, null)).toBe(false);
    expect(programs).toHaveLength(2);
    programs[0].ready = true;
    expect(first.step(16, scene, camera, null)).toBe(false);
    expect(programs[0].opened).toBe(0);
    programs[1].ready = true;
    expect(first.step(32, scene, camera, null)).toBe(true);
    expect(programs.map((p) => p.opened)).toEqual([1, 1]);
    expect(first.settled(scene, camera)).toBe(true);
  });

  it('asks for metals first, and for what is out of view only afterwards', () => {
    const { renderer, scene, camera, add, asked } = stage(), first = new FirstPicture(renderer, () => {});
    const stone = add(), far = add(100), metal = add(1, 1);
    first.step(0, scene, camera, null);
    expect(asked).toEqual([metal.material, stone.material]);
    expect(first.askBeside(scene, camera, null)).toBe(true);
    expect(asked[2]).toBe(far.material);
    expect(first.askBeside(scene, camera, null)).toBe(false);
  });

  it('waits again for something that turned up meanwhile, but not for ever', () => {
    const { programs, renderer, scene, camera, add } = stage(), first = new FirstPicture(renderer, () => {});
    add();
    first.step(0, scene, camera, null);
    programs[0].ready = true;
    expect(first.step(16, scene, camera, null)).toBe(true);
    add(1);
    expect(first.settled(scene, camera)).toBe(false);
    expect(first.done).toBe(false);
    expect(first.step(32, scene, camera, null)).toBe(false);
    expect(programs).toHaveLength(2);
    // a driver that never answers
    expect(first.step(FIRST_PICTURE_LIMIT_MS + 1, scene, camera, null)).toBe(true);
  });

  it('has arrived when the chip says so, or after a while', () => {
    const { renderer, fence, gl } = stage(), first = new FirstPicture(renderer, () => {});
    expect(first.arrived(5)).toBe(false);
    first.sent(10);
    expect(first.arrived(20)).toBe(false);
    fence.done = true;
    expect(first.arrived(30)).toBe(true);
    expect(gl.deleteSync).toHaveBeenCalledTimes(1);
    fence.done = false;
    first.restart();
    first.sent(100);
    expect(first.arrived(101 + FIRST_PICTURE_LIMIT_MS)).toBe(true);
  });
});

describe('others who want the graphics chip', () => {
  const view = {};
  afterEach(() => setOpening(view, false));

  it('wait until the dungeon stands', () => {
    const call = vi.fn();
    setOpening(view, true);
    onceOpen(call);
    onceOpen(call);
    expect(isOpening()).toBe(true);
    expect(call).not.toHaveBeenCalled();
    setOpening(view, false);
    expect(call).toHaveBeenCalledTimes(1);
    onceOpen(call);
    expect(call).toHaveBeenCalledTimes(2);
  });
});

describe('a window opened before the first picture', () => {
  const calm = { busy: false, hidden: false, contextLost: false, reduceMotion: false };

  it('does not stop the work on it, and stops the view once it is shown', () => {
    const pacer = new FramePacer();
    pacer.firstOwed = true;
    pacer.setModalPaused(true, 0); // this drops a pending wake
    for (const now of [16, 32, 48]) {
      expect(pacer.shouldDraw(now, calm).draw).toBe(true);
      pacer.notYet();
      pacer.setModalPaused(false, now);
      pacer.setModalPaused(true, now); // the title gives way to the altar
    }
    expect(pacer.shouldDraw(64, calm).draw).toBe(true);
    pacer.firstOwed = false;
    expect(pacer.shouldDraw(80, calm)).toEqual({ draw: false, reason: 'modal' });
  });
});
