import { afterEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { MAX_ZOOM, sanitizeCameraSnapshot } from '../src/render/cameraSnapshot';
import { createGrassTuft, grassCovers, partGrass, swayInstancedGrass } from '../src/render/grassTuft';
import { guardGhostClicks } from '../src/ui/ghostClick';
import { windowInWay } from '../src/ui/focusNav';

describe('zooming out (#2785)', () => {
  it('goes past the old limit of 24 and survives a saved camera', () => {
    expect(MAX_ZOOM).toBeGreaterThan(30);
    expect(sanitizeCameraSnapshot({ yaw: 0, zoom: MAX_ZOOM })?.zoom).toBe(MAX_ZOOM);
    expect(sanitizeCameraSnapshot({ yaw: 0, zoom: 999 })?.zoom).toBe(MAX_ZOOM);
  });
});

describe('grass parts around what the player can see (#2788)', () => {
  it('covers the thing\'s own tile and the one towards the camera, at any turn', () => {
    const foe = [{ x: 5, y: 5 }];
    expect(grassCovers(5, 5, foe, 0)).toBe(true);
    expect(grassCovers(5, 6, foe, 0)).toBe(true); // camera looks from +y
    expect(grassCovers(5, 4, foe, 0)).toBe(false); // behind it
    expect(grassCovers(7, 5, foe, 0)).toBe(false);
    expect(grassCovers(5, 4, foe, Math.PI)).toBe(true);
    expect(grassCovers(6, 5, foe, Math.PI / 2)).toBe(true);
    expect(grassCovers(5, 5, [], 0)).toBe(false);
  });

  it('lowers the blades and lets them stand again', () => {
    const geo = new THREE.BoxGeometry(0.1, 0.5, 0.02);
    const mats = [0, 1, 2].map(() => new THREE.MeshBasicMaterial());
    const tuft = createGrassTuft(4, 7, { blade: geo, moss: geo, mushroomStem: geo, mushroomCap: geo, grasses: mats, mushroomStemMaterial: mats[0], mushroomCapMaterial: mats[0] });
    const blade = tuft.children.find((c): c is THREE.InstancedMesh => (c as THREE.InstancedMesh).isInstancedMesh)!;
    const read = () => { swayInstancedGrass(tuft, 0, true); const m = new THREE.Matrix4(); blade.getMatrixAt(0, m); return m; };
    const height = (m: THREE.Matrix4) => new THREE.Vector3().setFromMatrixScale(m).y;
    const up = read();
    partGrass(tuft, true, 0.016, false);
    expect(height(read())).toBeLessThan(height(up)); // eases, not a jump
    for (let i = 0; i < 200; i++) partGrass(tuft, true, 0.016, false);
    expect(height(read()) / height(up)).toBeCloseTo(0.38, 2);
    partGrass(tuft, false, 0.016, true); // reduced motion snaps
    expect(read().elements).toEqual(up.elements);
  });
});

describe('a tap that opens a window does not press it (#2789)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('drops the click left over from a press outside, and only that one', () => {
    class El { constructor(public parent?: El, public win = false) {}
      closest(): El | null { return this.win ? this : this.parent?.closest() ?? null; }
      contains(o: El): boolean { return o === this || (!!o.parent && this.contains(o.parent)); } }
    vi.stubGlobal('Node', El);
    vi.stubGlobal('Element', El);
    const on: Record<string, (e: unknown) => void> = {};
    guardGhostClicks({ addEventListener: (t: string, f: (e: unknown) => void) => { on[t] = f; }, removeEventListener: () => {} } as unknown as HTMLElement);
    const canvas = new El(), backdrop = new El(undefined, true), button = new El(backdrop);
    const click = (target: El, detail = 1) => { const stop = vi.fn(); on.click({ target, detail, stopPropagation: stop, preventDefault: () => {} }); return stop.mock.calls.length > 0; };
    on.pointerdown({ target: canvas });
    expect(click(button)).toBe(true);
    on.pointerdown({ target: button });
    expect(click(button)).toBe(false);
    on.pointerdown({ target: backdrop });
    expect(click(backdrop)).toBe(false); // tapping outside still closes it
    on.pointerdown({ target: canvas });
    expect(click(button, 0)).toBe(false); // Enter on a focused button
    expect(click(canvas)).toBe(false);
  });
});

describe('keys and open windows', () => {
  it('names the top window on the page, however it was opened', () => {
    const back = (testid?: string, cls = 'spd-modal') => ({ dataset: { testid }, querySelector: () => ({ dataset: {}, className: cls }) });
    const page = (...b: unknown[]) => ({ querySelectorAll: () => b }) as unknown as ParentNode;
    expect(windowInWay(null)).toBeNull();
    expect(windowInWay(page())).toBeNull();
    expect(windowInWay(page(back('relic-draft')))).toBe('relic-draft');
    expect(windowInWay(page(back('a'), back(undefined, 'spd-modal spd-overlay-end')))).toBe('spd-modal spd-overlay-end');
  });
});
