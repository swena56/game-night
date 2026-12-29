/** The camera on its own (cameraRig.ts, TW-107): no scene, no graphics card. */
import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { CameraRig, defaultFrustumFor } from '../src/render/cameraRig';

function rigIn(w = 1280, h = 720, reduceMotion = false) {
  const engine = new GameEngine({ seed: 'CAMERA', difficulty: 'normal', heroClass: 'warrior', maxDepth: 5 });
  const host = { engine, container: { clientWidth: w, clientHeight: h } as HTMLElement, reduceMotion, elapsed: 0, pokes: 0, poke() { this.pokes++; } };
  const rig = new CameraRig(host);
  const hero = engine.state.hero;
  const run = (seconds: number) => { for (let t = 0; t < seconds; t += 1 / 60) { host.elapsed += 1 / 60; rig.turn(1 / 60); rig.update({ x: hero.x, z: hero.y }, 1 / 60, 1 / 60, 1 / 60); } };
  rig.recenter(true);
  return { engine, host, rig, hero, run };
}
/** Where a point on the ground lands in the picture, -1 to 1 from the middle. */
const seen = (rig: CameraRig, x: number, z: number) => { rig.view.updateMatrixWorld(); return rig.target.clone().set(x, 0, z).project(rig.view); };

describe('the camera', () => {
  it('keeps the hero near the middle in each of its modes', () => {
    for (const mode of ['classic', 'topdown', 'close'] as const) {
      const { rig, hero, run } = rigIn();
      rig.setMode(mode);
      run(3);
      const at = seen(rig, hero.x, hero.y);
      expect(Math.hypot(at.x, at.y), mode).toBeLessThan(0.45); // the lean toward foes and rooms may take it a little aside
      expect(rig.view === rig.persp, mode).toBe(mode === 'close');
    }
  });

  it('stays where the player pans it, and comes back', () => {
    const { rig, hero, run } = rigIn();
    run(1);
    rig.panBy(-200, 0);
    run(2);
    const panned = rig.target.clone();
    expect(Math.hypot(panned.x - hero.x, panned.z - hero.y)).toBeGreaterThan(1.5);
    run(2);
    expect(rig.target.distanceTo(panned)).toBeLessThan(0.05);
    rig.recenter();
    run(3);
    const at = seen(rig, hero.x, hero.y);
    expect(Math.hypot(at.x, at.y)).toBeLessThan(0.45);
  });

  it('gives back a saved framing at once, and ignores nonsense', () => {
    const { rig, run } = rigIn();
    rig.rotateBy(Math.PI / 2);
    rig.zoomTimes(1.3);
    rig.panBy(120, 40);
    run(2);
    const kept = rig.snapshot(), at = rig.target.clone();
    const other = rigIn().rig;
    expect(other.restore({ yaw: 'left' })).toBe(false);
    expect(other.restore(JSON.parse(JSON.stringify(kept)))).toBe(true);
    expect(other.snapshot()).toEqual(kept);
    expect(other.target.distanceTo(at)).toBeLessThan(0.05);
  });

  it('shows a whole room, and hands over the same picture when the player zooms from there', () => {
    const { rig, run } = rigIn();
    run(1);
    const before = rig.worldHeight;
    expect(rig.toggleRoomView()).toBe(true);
    run(3);
    const room = rig.worldHeight;
    expect(room).toBeGreaterThanOrEqual(before - 0.01);
    rig.zoomTimes(1);
    expect(rig.worldHeight).toBeCloseTo(room, 1);
    expect(rig.toggleRoomView()).toBe(true); // zooming ended it, so this opens it again
    expect(rig.toggleRoomView()).toBe(false);
  });

  it('does not shake, sweep or glide when motion is reduced', () => {
    const { rig, run } = rigIn(1280, 720, true);
    const yaw = rig.yaw;
    rig.trauma = 1;
    rig.sweep();
    run(0.5);
    expect(rig.yaw).toBeCloseTo(yaw, 6);
    expect(seen(rig, rig.target.x, rig.target.z).x).toBeCloseTo(0, 6);
  });

  it('shows about eight tiles across on a phone held upright', () => {
    expect(defaultFrustumFor(390, 844) * (390 / 844)).toBeCloseTo(8.2, 0);
    expect(defaultFrustumFor(844, 390)).toBe(8);
    expect(defaultFrustumFor(1280, 720)).toBe(9.5);
  });
});
