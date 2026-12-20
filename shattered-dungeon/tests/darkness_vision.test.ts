import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { TileType, type DungeonFloor } from '../src/core/types';
import { createVisionField, setVisionTargets, stepVisionField, VISION_EDGE } from '../src/render/visionField';
import { patchPointLightMaterial, PointLightOcclusion } from '../src/render/pointLightOcclusion';
import { observeVisualTopology } from '../src/render/visualTopology';
import { TORCH_BURNOUT_SECS, TORCH_GLOW, torchFrame, type TorchFrameState } from '../src/render/torchLighting';

/** A 9×5 room walled all round; the hero's sight is the columns x ≤ seeTo. */
function room(seeTo: number, exploredTo = 8): DungeonFloor {
  const w = 9, h = 5;
  const tiles = Array.from({ length: w * h }, (_, i) => {
    const x = i % w, y = Math.floor(i / w);
    const wall = x === 0 || y === 0 || x === w - 1 || y === h - 1;
    return { type: wall ? TileType.Wall : TileType.Floor, visible: x <= seeTo, explored: x <= exploredTo };
  });
  return { width: w, height: h, tiles, enemies: [] } as unknown as DungeonFloor;
}
const topo = (f: DungeonFloor) => { const m = new Uint8Array(f.tiles.length); observeVisualTopology(f, m); return m; };

describe('vision field (sight + memory)', () => {
  it('fades the edge of sight instead of a hard cut, and keeps walls no brighter than the floor beside them', () => {
    const f = room(4), field = createVisionField(f.width, f.height);
    setVisionTargets(field, f, topo(f), [], true);
    const at = (x: number, y: number) => field.vis[y * f.width + x];
    expect(at(2, 2)).toBe(1);
    expect(at(3, 2)).toBeCloseTo(VISION_EDGE[1]);
    expect(at(4, 2)).toBeCloseTo(VISION_EDGE[0]);
    expect(at(5, 2)).toBe(0);
    // the wall above the rim tile is lit like that rim tile, not fully
    expect(at(4, 0)).toBeCloseTo(VISION_EDGE[0]);
    // explored but unseen tiles are remembered; unexplored are not
    expect(field.mem[2 * f.width + 6]).toBe(1);
  });

  it('never treats a hidden open tile behind a wall as the edge of sight (no leak through solid rock)', () => {
    const f = room(8);
    // a hidden corridor beyond the east wall must not dim the wall or the floor beside it
    const field = createVisionField(f.width, f.height);
    setVisionTargets(field, f, topo(f), [], true);
    expect(field.vis[2 * f.width + 7]).toBe(1);
    expect(field.vis[2 * f.width + 8]).toBe(1);
  });

  it('keeps focus tiles (hero, foes, loot) at full sight even on the rim', () => {
    const f = room(4), field = createVisionField(f.width, f.height);
    setVisionTargets(field, f, topo(f), [2 * f.width + 4], true);
    expect(field.vis[2 * f.width + 4]).toBe(1);
  });

  it('eases sight out gradually and memory in from the dark, never instantly', () => {
    const f = room(7, 4), field = createVisionField(f.width, f.height);
    setVisionTargets(field, f, topo(f), [], true);
    f.tiles.forEach((c, i) => { c.visible = i % f.width <= 2; c.explored = i % f.width <= 6; });
    setVisionTargets(field, f, topo(f));
    stepVisionField(field, 0.1);
    const mid = 2 * f.width + 5;
    expect(field.vis[mid]).toBeGreaterThan(0.5); // still fading out
    expect(field.vis[mid]).toBeLessThan(1);
    expect(field.mem[2 * f.width + 6]).toBeGreaterThan(0);
    expect(field.mem[2 * f.width + 6]).toBeLessThan(1); // newly learnt tile fades in
    for (let i = 0; i < 40; i++) stepVisionField(field, 0.05);
    expect(field.vis[mid]).toBe(0);
    expect(field.settled).toBe(true);
    expect(stepVisionField(field, 0.05)).toBe(false); // no texture upload once settled
    field.texture.dispose();
  });

  it('patches lit materials to read sight and memory, only while drawing the dungeon scene', () => {
    const gl = { renderBufferDirect: () => undefined } as unknown as THREE.WebGLRenderer;
    const game = new THREE.Scene();
    const occlusion = new PointLightOcclusion(gl, game);
    const field = createVisionField(3, 3);
    occlusion.setVision(field.texture);
    const mat = new THREE.MeshStandardMaterial();
    patchPointLightMaterial(mat, gl, game);
    const shader = {
      uniforms: {} as Record<string, { value: unknown }>,
      vertexShader: '#include <common>\n#include <project_vertex>',
      fragmentShader: `#include <common>\n#include <lights_fragment_begin>\n#include <opaque_fragment>`,
    };
    mat.onBeforeCompile(shader as unknown as THREE.WebGLProgramParametersWithUniforms, gl);
    expect(shader.fragmentShader).toContain('uVision');
    expect(shader.fragmentShader).toContain('mix(uVoidColor, outgoingLight, visionKnown)');
    occlusion.dispose();
    field.texture.dispose();
  });
});

describe('torch frame (burn-out, sputter, cool dark)', () => {
  const base = { heroId: 'h', stance: 'bright' as const, guttering: false, fuel: 400, dimAt: 90, dt: 0.05, time: 0, reducedMotion: false };
  const fresh = (): TorchFrameState => ({ glow: 1, outTimer: 0, wasOut: false, emberAcc: 0, smokeAcc: 0, heroId: '' });

  it('eases toward the stance instead of snapping', () => {
    const s = fresh();
    torchFrame(s, base);
    const f = torchFrame(s, { ...base, stance: 'doused', time: 0.05 });
    expect(f.glow).toBeLessThan(1);
    expect(f.glow).toBeGreaterThan(TORCH_GLOW.doused);
  });

  it('plays a burn-out with embers then smoke when the torch gutters, and settles into a cool dark', () => {
    const s = fresh();
    torchFrame(s, base);
    let embers = 0, smoke = 0, t = 0, minSputter = 1, fade = 0;
    for (; t < TORCH_BURNOUT_SECS; t += 0.05) {
      const f = torchFrame(s, { ...base, guttering: true, fuel: 0, stance: 'doused', time: t });
      embers += f.embers; smoke += f.smoke; minSputter = Math.min(minSputter, f.sputter); fade = f.visionFade;
    }
    expect(embers).toBeGreaterThan(5);
    expect(smoke).toBeGreaterThan(3);
    expect(minSputter).toBeLessThan(0.7);
    expect(fade).toBeLessThan(1.6); // sight closes in slowly while the flame dies
    for (let i = 0; i < 80; i++) torchFrame(s, { ...base, guttering: true, fuel: 0, stance: 'doused', time: (t += 0.05) });
    const after = torchFrame(s, { ...base, guttering: true, fuel: 0, stance: 'doused', time: t });
    expect(after.dark).toBeGreaterThan(0.9);
    expect(after.glow).toBeLessThan(0.1);
  });

  it('does not play a burn-out when a spectator switches to an already guttered hero', () => {
    const s = fresh();
    torchFrame(s, base);
    const f = torchFrame(s, { ...base, heroId: 'other', guttering: true, fuel: 0 });
    expect(f.glow).toBe(TORCH_GLOW.out);
    expect(s.outTimer).toBe(0);
  });

  it('sputters with stray embers on low oil, and stays still with reduced motion', () => {
    const s = fresh();
    let embers = 0;
    for (let t = 0; t < 4; t += 0.05) embers += torchFrame(s, { ...base, fuel: 10, time: t }).embers;
    expect(embers).toBeGreaterThan(2);
    const calm = torchFrame(fresh(), { ...base, fuel: 10, reducedMotion: true });
    expect(calm.flicker).toBe(0);
    expect(calm.sputter).toBe(1);
    expect(calm.embers + calm.smoke).toBe(0);
  });
});
