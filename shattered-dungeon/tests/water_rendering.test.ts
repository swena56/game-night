import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { TileType, type DungeonFloor, type RoomRect, type TileCell } from '../src/core/types';
import { createWaterField, FIELD_RES, readWaterField, Shore, updateWaterField } from '../src/render/waterField';
import { MAX_DISTURBANCES, WaterDisturbances } from '../src/render/waterDisturbance';
import { assignWaterPresets, choosePreset, standsInWater, WATER_PRESET_IDS, WATER_PRESETS } from '../src/render/waterPresets';
import { applyWetStone, createBankGeometry, createBankMaterial, createWaterMaterial, createWaterUniforms, WATER_LEVEL } from '../src/render/waterMaterial';
import { applyTileLightmap } from '../src/render/tileBlend';

const KIND: Record<string, Shore> = { '?': Shore.Unknown, '.': Shore.Ground, S: Shore.Solid, '#': Shore.Wall, '~': Shore.Water };
function bake(rows: string[], preset = 0) {
  const w = rows[0].length, h = rows.length, flat = rows.join('');
  const field = createWaterField(w, h);
  updateWaterField(field, (i) => KIND[flat[i]], new Uint8Array(w * h).fill(preset));
  return field;
}

describe('shore field', () => {
  it('has no edge between neighbouring water tiles, only at the bank', () => {
    const f = bake(['.....', '.~~~.', '.~~~.', '.~~~.', '.....']);
    // walking from the middle of the pool to the bank only ever gets closer to it, across every tile border
    let last = Infinity;
    for (let x = 2.1; x < 3.5; x += 1 / FIELD_RES) {
      const { edge } = readWaterField(f, x, 2);
      expect(edge).toBeLessThanOrEqual(last + 1e-6);
      expect(edge).toBeGreaterThan(0);
      last = edge;
    }
    expect(readWaterField(f, 3.6, 2).edge).toBeLessThan(0); // dry side
    // both sides of the border between two water tiles read the same
    expect(readWaterField(f, 1.4, 2).edge).toBeCloseTo(readWaterField(f, 1.6, 2).edge, 0);
    f.texture.dispose();
  });

  it('shows no bank at an unseen neighbour, whatever is really there', () => {
    const open = bake(['~~~~~~~', '~~~~~~~', '~~~~~~~']);
    const unseen = bake(['?~~~~~~', '?~~~~~~', '?~~~~~~']);
    for (const x of [1, 1.4, 2, 3]) expect(readWaterField(unseen, x, 1).edge).toBe(readWaterField(open, x, 1).edge);
    open.texture.dispose(); unseen.texture.dispose();
  });

  it('stays deep against a wall but shelves up to ground', () => {
    const f = bake(['#~~~~~.', '#~~~~~.', '#~~~~~.']);
    const byWall = readWaterField(f, 0.6, 1), byGround = readWaterField(f, 5.4, 1);
    expect(byWall.edge).toBeLessThan(0.3);
    expect(byWall.ground).toBeGreaterThan(1.5);
    expect(byGround.ground).toBeLessThan(0.3);
    expect(readWaterField(f, 0, 1).wall).toBe(true);
    expect(readWaterField(f, 1, 1).wall).toBe(false);
    f.texture.dispose();
  });

  it('rebakes only when the known shoreline or a pool changes', () => {
    const field = createWaterField(3, 1), presets = new Uint8Array(3);
    const kinds = [Shore.Ground, Shore.Water, Shore.Unknown];
    expect(updateWaterField(field, (i) => kinds[i], presets)).toBe(true);
    expect(updateWaterField(field, (i) => kinds[i], presets)).toBe(false);
    kinds[2] = Shore.Wall;
    expect(updateWaterField(field, (i) => kinds[i], presets)).toBe(true);
    presets[1] = 3;
    expect(updateWaterField(field, (i) => kinds[i], presets)).toBe(true);
    expect(readWaterField(field, 1, 0).preset).toBe(3);
    // the bank texel beside the pool carries the same number, so filtering across the edge can't pick a third look
    expect(readWaterField(field, 0.45, 0).preset).toBe(3);
    field.texture.dispose();
  });
});

describe('water presets', () => {
  const cell = (type: TileType, roomId = 0): TileCell => ({ type, visible: true, explored: true, fire: 0, toxicGas: 0, paralyticGas: 0, variant: 0, roomId });
  it('tells the pools of the dungeon apart by where they lie', () => {
    expect(choosePreset({ region: 'sewers' }, 8)).toBe('sewer');
    expect(choosePreset({ region: 'prison' }, 8)).toBe('crypt');
    expect(choosePreset({ region: 'prison', modifier: 'flooded' }, 8)).toBe('flooded');
    expect(choosePreset({ region: 'caves' }, 8)).toBe('spring');
    expect(choosePreset({ region: 'caves' }, 60)).toBe('deep');
    expect(choosePreset({ region: 'prison' }, 8, undefined, 'ritual')).toBe('corrupt');
    expect(choosePreset({ region: 'sewers' }, 8, { kind: 'garden' })).toBe('spring');
  });

  it('gives a connected pool one preset, corners included, even across two rooms', () => {
    const rows = ['~~....', '..~...', '.....~'];
    const flat = rows.join('');
    const tiles = [...flat].map((c, i) => cell(c === '~' ? TileType.Water : TileType.Floor, i % 6 < 2 ? 0 : 1));
    const floor = { width: 6, height: 3, tiles, region: 'sewers', rooms: [{ id: 0, kind: 'garden' }, { id: 1, kind: 'standard' }] as RoomRect[] } as DungeonFloor;
    const p = assignWaterPresets(floor, (i) => tiles[i].type === TileType.Water);
    expect(new Set([p[0], p[1], p[8]]).size).toBe(1);
    expect(WATER_PRESET_IDS[p[0]]).toBe('spring');
    expect(WATER_PRESET_IDS[p[17]]).toBe('sewer');
    expect(p[3]).toBe(255);
  });

  it('only corrupted water has any light of its own', () => {
    for (const id of WATER_PRESET_IDS) expect(WATER_PRESETS[id].glow > 0, id).toBe(id === 'corrupt');
  });

  it('floods the foot of a statue only when it is seen to stand in the pool', () => {
    const known = (rows: string[]) => (x: number, y: number) => ({ '~': TileType.Water, '.': TileType.Floor, S: TileType.Statue, '#': TileType.Wall } as Record<string, number>)[rows[y]?.[x]] ?? -1;
    expect(standsInWater(known(['~~~', '~S~', '~~~']), 1, 1)).toBe(true);
    expect(standsInWater(known(['?~?', '?S~', '???']), 1, 1)).toBe(true);
    expect(standsInWater(known(['~~~', '~S.', '~~~']), 1, 1)).toBe(false); // dry ground beside it
    expect(standsInWater(known(['~~~', '~.~', '~~~']), 1, 1)).toBe(false); // walkable ground stays an island
  });
});

describe('water disturbances', () => {
  it('spread, fade out and free their slot without allocating rings', () => {
    const w = new WaterDisturbances(), first = w.uniforms.uWaterRings.value[0];
    w.add(3, 4, 0.4, 1, 0);
    expect(w.count).toBe(1);
    w.step(0.5);
    expect(first.z).toBeGreaterThan(0);
    expect(first.z).toBeLessThan(1);
    w.step(5);
    expect(w.count).toBe(0);
    expect(w.uniforms.uWaterRings.value[0]).toBe(first);
  });

  it('keeps the freshest and strongest when full, and carries more from a heavier step', () => {
    const w = new WaterDisturbances();
    for (let i = 0; i < MAX_DISTURBANCES; i++) w.add(i, 0, 0.4);
    w.step(1);
    w.add(99, 0, 1);
    expect(w.count).toBe(MAX_DISTURBANCES);
    expect(w.uniforms.uWaterRings.value.some((r) => r.x === 99)).toBe(true);
    const light = new WaterDisturbances(), heavy = new WaterDisturbances();
    light.add(0, 0, 0.3); heavy.add(0, 0, 1);
    expect(heavy.uniforms.uWaterRingDirs.value[0].z).toBeGreaterThan(light.uniforms.uWaterRingDirs.value[0].z);
  });

  it('drops rings that leave view, and ignores nonsense', () => {
    const w = new WaterDisturbances();
    w.add(1, 1, 0.5); w.add(5, 5, 0.5); w.add(NaN, 0, 1); w.add(0, 0, 0);
    expect(w.count).toBe(2);
    w.keep((x) => x < 3);
    expect(w.count).toBe(1);
    expect(w.uniforms.uWaterRings.value[0].x).toBe(1);
  });
});

describe('water material', () => {
  const light = () => ({ uTileLight: { value: null }, uTileSize: { value: new THREE.Vector2(10, 10) } });
  const compile = (m: THREE.Material) => {
    const shader = { uniforms: {} as Record<string, unknown>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
    m.onBeforeCompile(shader as never, {} as THREE.WebGLRenderer);
    return shader;
  };

  it('is one opaque material sharing its uniforms, lit by the tile lightmap', () => {
    const u = createWaterUniforms(new WaterDisturbances().uniforms);
    const m = createWaterMaterial(u, light());
    const s = compile(m);
    expect(m.transparent).toBe(false);
    for (const k of Object.keys(u)) expect(s.uniforms[k]).toBe(u[k as keyof typeof u]);
    expect(s.fragmentShader).toContain('diffuseColor.rgb = body * wtLight');
    expect(s.fragmentShader).toContain('reflectedLight.directSpecular = glint');
    // every patch found its place in three's shader
    for (const mark of ['roughnessFactor = wtRough', 'vec4(wtUp, 0.0)', 'totalEmissiveRadiance += wtGlowOut', 'mirrored * wtLook.y']) expect(s.fragmentShader).toContain(mark);
    m.dispose();
  });

  it('wet stone reads the same field and keeps the floor shader under it', () => {
    const u = createWaterUniforms(new WaterDisturbances().uniforms);
    const m = new THREE.MeshStandardMaterial();
    applyTileLightmap(m, light());
    const key = m.customProgramCacheKey();
    applyWetStone(m, u);
    const s = compile(m);
    expect(s.uniforms.uWaterField).toBe(u.uWaterField);
    expect(s.fragmentShader).toContain('wtWet');
    expect(s.fragmentShader).toContain('texture2D(uTileLight, vTileUv)');
    expect(s.fragmentShader).toContain('vTileUv * uTileSize');
    expect(s.fragmentShader).not.toContain('textureSize(uTileLight');
    expect(m.customProgramCacheKey()).not.toBe(key);
    m.dispose();
  });

  it('guards pow() bases against zero domain errors in water fragments', () => {
    const u = createWaterUniforms(new WaterDisturbances().uniforms);
    const m = createWaterMaterial(u, light());
    const s = compile(m);
    expect(s.fragmentShader).not.toMatch(/pow\(\s*1\.0\s*-/);
    expect(s.fragmentShader).not.toContain('clamp(1.0 - abs(a - b) * 1.6, 0.0, 1.0)');
    m.dispose();
  });

  it('banks reach from the flagstones to below the waterline', () => {
    const geo = createBankGeometry();
    geo.computeBoundingBox();
    expect(geo.boundingBox!.max.y).toBeLessThanOrEqual(0);
    expect(geo.boundingBox!.min.y).toBeLessThan(WATER_LEVEL - 0.05);
    const s = compile(createBankMaterial(null, light()));
    expect(s.vertexShader).toContain('bankReach');
    geo.dispose();
  });
});
