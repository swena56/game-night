import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { generateSewerFloor } from '../src/core/dungeon';
import { hashSeed } from '../src/core/rng';
import { FramePacer } from '../src/render/framePacer';
import { DungeonRenderer } from '../src/render/scene';
import { applyRimLight, createEnemyModel, createHeroModel, finishModel } from '../src/render/models';
import { createDoorMesh, type DoorKind } from '../src/render/doorModel';
import { buildChest } from '../src/render/chestModel';
import { TemporaryLightPool } from '../src/render/projectileFx';
import { ProgramKeeper } from '../src/render/programKeeper';
import { drawInOnePass } from '../src/render/singlePass';
import { ownShadowMaterial, splitInstancedShadowMaterials } from '../src/render/instancedShadows';
import { paintedPlain } from '../src/render/floorPieces';
import { createMirrorMesh } from '../src/render/coverModels';
import { buildEnvironmentDetails } from '../src/render/environmentDetails';
import { buildRoomThemes } from '../src/render/roomThemes';
import { createRegionTextures } from '../src/render/textures';
import { getCachedItemThumbnail, pendingItemThumbnailCount, requestItemThumbnail } from '../src/render/itemThumbnails';
import { createFloorStaticGeos, disposeObject } from '../src/render/sceneResources';

function stubCanvasDocument() {
  const prevDoc = (globalThis as { document?: unknown }).document;
  if (prevDoc) return () => {};
  (globalThis as { document?: unknown }).document = {
    createElement: () => ({
      width: 64,
      height: 64,
      getContext: () =>
        new Proxy(
          {
            createRadialGradient: () => ({ addColorStop() {} }),
            createLinearGradient: () => ({ addColorStop() {} }),
            getImageData: (_x: number, _y: number, w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
            createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
          },
          {
            get(target, prop) {
              if (prop in target) return (target as Record<string | symbol, unknown>)[prop];
              return () => {};
            },
          },
        ),
    }),
  };
  return () => {
    delete (globalThis as { document?: unknown }).document;
  };
}

describe('FramePacer: modal pause & calm deep-idle throttling', () => {
  it('skips GPU frames while modal-paused, resets perfWindow, and wakes immediately on resume', () => {
    const pacer = new FramePacer(1000);
    pacer.poke(1000);
    pacer.beginBrowserFrame(1016, false);
    expect(pacer.shouldDraw(1016, { busy: true, hidden: false, contextLost: false, reduceMotion: false })).toEqual({
      draw: true,
      reason: 'draw',
    });
    pacer.consumeFrameDelta(1016);
    pacer.recordDrawnFrame(1016, 4.2);

    // Pause behind a full-screen modal (Backpack / Shop / Settings / Journal)
    expect(pacer.setModalPaused(true, 1050)).toBe(false);
    expect(pacer.isModalPaused()).toBe(true);
    pacer.beginBrowserFrame(1066, false);
    const paused1 = pacer.shouldDraw(1066, { busy: true, hidden: false, contextLost: false, reduceMotion: false });
    const paused2 = pacer.shouldDraw(1100, { busy: false, hidden: false, contextLost: false, reduceMotion: false });
    expect(paused1).toEqual({ draw: false, reason: 'modal' });
    expect(paused2).toEqual({ draw: false, reason: 'modal' });
    expect(pacer.frameStats.skipped).toBe(2);
    expect(pacer.frameStats.drawn).toBe(1);
    expect(pacer.frameStats.idle).toBe(true);

    // Resume after a long 30-second pause: must wake immediately on next tick with bounded dt
    expect(pacer.setModalPaused(false, 31000)).toBe(true);
    expect(pacer.isModalPaused()).toBe(false);
    const wake = pacer.shouldDraw(31016, { busy: false, hidden: false, contextLost: false, reduceMotion: false });
    expect(wake).toEqual({ draw: true, reason: 'wake' });
    const { frameSec, rawDt } = pacer.consumeFrameDelta(31016);
    expect(frameSec).toBeLessThan(0.05);
    expect(rawDt).toBeLessThanOrEqual(0.05);
    expect(pacer.frameStats.drawn).toBe(2);
  });

  it('steps down from 30 FPS warm idle to 15 FPS deep idle when calm, and wakes on poke()', () => {
    const pacer = new FramePacer(0);
    pacer.poke(0);

    // Warm idle (1.5s after activity -> 30 FPS, ~33.3ms interval)
    expect(pacer.targetIdleFps(1500, false)).toBe(FramePacer.IDLE_FPS);
    pacer.syncDrawTime(1500);
    expect(pacer.shouldDraw(1516, { busy: false, hidden: false, contextLost: false, reduceMotion: false }).draw).toBe(false);
    expect(pacer.shouldDraw(1534, { busy: false, hidden: false, contextLost: false, reduceMotion: false }).draw).toBe(true);

    // Calm deep idle (>= 4s after activity -> 15 FPS, ~66.7ms interval; 10 FPS with reduceMotion)
    expect(pacer.targetIdleFps(5000, false)).toBe(FramePacer.DEEP_IDLE_FPS);
    expect(pacer.targetIdleFps(5000, true)).toBe(FramePacer.REDUCED_MOTION_DEEP_IDLE_FPS);
    pacer.syncDrawTime(5000);
    expect(pacer.shouldDraw(5040, { busy: false, hidden: false, contextLost: false, reduceMotion: false }).draw).toBe(false);
    expect(pacer.shouldDraw(5068, { busy: false, hidden: false, contextLost: false, reduceMotion: false }).draw).toBe(true);

    // Left alone for a long while: slower still, whatever the motion setting
    expect(pacer.targetIdleFps(44_000, false)).toBe(FramePacer.DEEP_IDLE_FPS);
    expect(pacer.targetIdleFps(46_000, false)).toBe(FramePacer.AWAY_FPS);
    expect(pacer.targetIdleFps(46_000, true)).toBe(FramePacer.AWAY_FPS);

    // Any activity immediately restores full active window
    pacer.poke(5100);
    expect(pacer.isRecentActivity(5150)).toBe(true);
    expect(pacer.targetIdleFps(5150, false)).toBe(FramePacer.IDLE_FPS);
  });

  it('exposes setModalPaused on DungeonRenderer and clears lastFrameBusy cleanly', () => {
    const pacer = new FramePacer(100);
    const fake = {
      pacer,
      lastFrameBusy: true,
      lastTime: 100,
    };
    DungeonRenderer.prototype.setModalPaused.call(fake, true);
    expect(DungeonRenderer.prototype.isModalPaused.call(fake)).toBe(true);
    expect(fake.lastFrameBusy).toBe(false);
    DungeonRenderer.prototype.setModalPaused.call(fake, false);
    expect(DungeonRenderer.prototype.isModalPaused.call(fake)).toBe(false);
    expect(fake.lastTime).toBeGreaterThanOrEqual(0);
  });
});

describe('Shader program deduplication & material sharing', () => {
  it('unifies AO-only, rim-only, and rim+AO model materials under one customProgramCacheKey', () => {
    const rimOnly = applyRimLight(new THREE.MeshStandardMaterial({ color: 0x8899aa }));
    const aoOnlyMesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x8899aa }));
    finishModel(aoOnlyMesh);
    const aoOnly = aoOnlyMesh.material as THREE.MeshStandardMaterial;

    const rimAndAoMat = applyRimLight(new THREE.MeshStandardMaterial({ color: 0x8899aa }));
    const originalCompile = rimAndAoMat.onBeforeCompile;
    const rimAndAoMesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), rimAndAoMat);
    finishModel(rimAndAoMesh);

    // All three share the exact same shader program key
    expect(rimOnly.customProgramCacheKey()).toBe('torchworn_shade_v3');
    expect(aoOnly.customProgramCacheKey()).toBe('torchworn_shade_v3');
    expect(rimAndAoMat.customProgramCacheKey()).toBe('torchworn_shade_v3');
    // Adding AO to an already-rimmed material updates uniforms in place without replacing onBeforeCompile
    expect(rimAndAoMat.onBeforeCompile).toBe(originalCompile);

    // Verify hero & enemy models produce only the unified shade key on shaded MeshStandardMaterials
    const restore = stubCanvasDocument();
    try {
      const hero = createHeroModel('warrior');
      const keys = new Set<string>();
      hero.root.traverse((o) => {
        const m = (o as THREE.Mesh).material;
        if (!m || Array.isArray(m)) return;
        if ((m as THREE.MeshStandardMaterial).isMeshStandardMaterial && m.userData.shade) {
          keys.add(m.customProgramCacheKey());
        }
      });
      expect([...keys].sort()).toEqual(['torchworn_paint_v1', 'torchworn_shade_v3']); // plain parts, and those with a picture on them
    } finally {
      restore();
    }
  });

  it('pre-allocates TemporaryLightPool lights so scene point-light count never mutates mid-combat', () => {
    const parent = new THREE.Group();
    const pool = new TemporaryLightPool(parent, 3);
    expect(parent.children.length).toBe(3);
    expect(parent.children.every((c) => (c as THREE.PointLight).intensity === 0)).toBe(true);

    pool.spawn(1, 0.6, 1, 0xff8833, 2, 4, 0.3);
    pool.spawn(2, 0.6, 2, 0x38bdf8, 1.5, 4, 0.3);
    pool.spawn(3, 0.6, 3, 0xa855f7, 1.5, 4, 0.3);
    pool.spawn(4, 0.6, 4, 0xfef08a, 1.5, 4, 0.3);
    // Count remains fixed at 3 — zero shader recompilation storms
    expect(parent.children.length).toBe(3);

    pool.setMaxLights(0);
    expect(parent.children.length).toBe(0);
  });

  it('puts spell lights back when a floor change sweeps the effects group, so the light count never changes', () => {
    const parent = new THREE.Group();
    const pool = new TemporaryLightPool(parent, 3);
    pool.spawn(1, 0.6, 1, 0xff8833, 2, 4, 0.3);
    // what the renderer does on floor_changed: empty the whole effects group, then clear the pool
    while (parent.children.length) parent.remove(parent.children[0]);
    pool.clear();
    expect(parent.children.filter((c) => (c as THREE.PointLight).isPointLight)).toHaveLength(3);
    const light = pool.spawn(2, 0.6, 2, 0x38bdf8, 1.5, 4, 0.3);
    expect(light?.parent).toBe(parent); // spells on the new floor still light something
    pool.clear();
    expect(parent.children).toHaveLength(3); // and clearing twice adds nothing
  });

  it('gives instanced shadow casters a depth material per kind, and leaves cut-outs and plain meshes to three.js', () => {
    const geo = new THREE.BoxGeometry();
    const caster = (mat: THREE.Material, coloured: boolean) => {
      const m = new THREE.InstancedMesh(geo, mat, 1);
      m.castShadow = true;
      if (coloured) m.setColorAt(0, new THREE.Color(1, 0, 0));
      return m;
    };
    const plain = caster(new THREE.MeshStandardMaterial(), false);
    const coloured = caster(new THREE.MeshStandardMaterial(), true);
    const cutout = caster(new THREE.MeshStandardMaterial({ alphaTest: 0.5 }), true);
    const single = new THREE.Mesh(geo, new THREE.MeshStandardMaterial());
    single.castShadow = true;
    const group = new THREE.Group();
    group.add(plain, coloured, cutout, single);
    splitInstancedShadowMaterials(group);
    expect(plain.customDepthMaterial).toBeDefined();
    expect(coloured.customDepthMaterial).toBeDefined();
    expect(plain.customDepthMaterial).not.toBe(coloured.customDepthMaterial);
    expect(cutout.customDepthMaterial).toBeUndefined();
    expect(single.customDepthMaterial).toBeUndefined();
    // coloured only once it is revealed
    plain.setColorAt(0, new THREE.Color(0, 1, 0));
    ownShadowMaterial(plain);
    expect(plain.customDepthMaterial).toBe(coloured.customDepthMaterial);
  });

  it('draws flat-colour and additive two-sided effects in one pass, and leaves the rest sorted', () => {
    const flat = { transparent: true, side: THREE.DoubleSide, depthWrite: false };
    const map = new THREE.Texture();
    const quad = new THREE.PlaneGeometry(1, 1), curved = new THREE.CylinderGeometry();
    const once = (geo: THREE.BufferGeometry, mat: THREE.Material) => {
      const scene = new THREE.Scene();
      scene.add(new THREE.Mesh(geo, mat));
      drawInOnePass(scene);
      return mat.forceSinglePass;
    };
    const basic = (over: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({ ...flat, ...over });
    expect(once(curved, basic())).toBe(true);
    expect(once(curved, basic({ map, blending: THREE.AdditiveBlending }))).toBe(true);
    expect(once(quad, basic({ map }))).toBe(true); // one quad: nothing behind itself
    expect(once(new THREE.PlaneGeometry(1, 1, 4, 4), basic({ map }))).toBe(false); // can be bent
    expect(once(curved, basic({ map }))).toBe(false); // a picture on a curved sheet still needs its back drawn first
    expect(once(curved, basic({ depthWrite: true }))).toBe(false);
    expect(once(curved, new THREE.MeshStandardMaterial(flat))).toBe(false);
  });

  it('ProgramKeeper.clear() releases retained programs on quality/shadow transitions', () => {
    const mat = new THREE.MeshStandardMaterial();
    const onDispose = vi.fn();
    mat.addEventListener('dispose', onDispose);
    const fakeRenderer = {
      properties: {
        has: (m: THREE.Material) => m === mat,
        get: () => ({ programs: new Map([['old_preset_prog', { usedTimes: 1 }]]) }),
      },
    } as unknown as THREE.WebGLRenderer;
    const keeper = new ProgramKeeper(fakeRenderer);
    expect(keeper.retire(mat)).toBe(true);
    expect(keeper.size).toBe(1);
    keeper.clear();
    expect(keeper.size).toBe(0);
    expect(onDispose).toHaveBeenCalledOnce();
  });

  it('eliminates redundant bumpMap and flatShading shader permutations across props and chests', { timeout: 15000 }, () => {
    // Chests use normalMap instead of a unique bumpMap shader permutation
    const { root: chest } = buildChest();
    let hasNormal = false;
    chest.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (!m?.isMeshStandardMaterial) return;
      expect(m.bumpMap).toBeNull();
      if (m.normalMap) hasNormal = true;
    });
    expect(hasNormal).toBe(true);

    // Shared plain floor piece, mirror glass, door dressings/seal, rubble, and timber omit flatShading: true
    expect((paintedPlain() as THREE.MeshStandardMaterial).flatShading).toBe(false);
    const mirror = createMirrorMesh();
    mirror.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (m?.isMeshStandardMaterial) expect(m.flatShading).toBe(false);
    });
    for (const region of ['sewers', 'prison', 'caves', 'metropolis', 'halls'] as const) {
      const { root } = createDoorMesh('boss', 0, undefined, region);
      root.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
        if (m?.isMeshStandardMaterial) expect(m.flatShading).toBe(false);
      });
    }

    const floor = generateSewerFloor(1, hashSeed('SHADER-AUDIT-1'), 'normal', () => 'e0');
    const walls: { x: number; y: number; h: number }[] = [];
    for (let y = 0; y < floor.height; y++) {
      for (let x = 0; x < floor.width; x++) {
        if (floor.tiles[y * floor.width + x].type === 0) walls.push({ x, y, h: 1.1 });
      }
    }
    for (const d of [...buildEnvironmentDetails(floor, walls), ...buildRoomThemes(floor, walls).insts]) {
      const m = d.inst.material as THREE.MeshStandardMaterial;
      if (m?.isMeshStandardMaterial) expect(m.flatShading).toBe(false);
    }
  });
});

describe('Door readability & marked-blow telegraph visibility', () => {
  it('lifts door timber/iron materials so closed & boss doors do not crush to pure black, and repeats wallTop', () => {
    for (const kind of ['wood', 'locked', 'boss'] as DoorKind[]) {
      const { hinge } = createDoorMesh(kind, 1);
      const mats: THREE.MeshStandardMaterial[] = [];
      hinge.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
        if (m?.isMeshStandardMaterial) mats.push(m);
      });
      expect(mats.length).toBeGreaterThanOrEqual(2);
      for (const m of mats) {
        const lum = 0.299 * m.color.r + 0.587 * m.color.g + 0.114 * m.color.b;
        expect(lum).toBeGreaterThan(0.08);
        expect(m.emissiveIntensity).toBeGreaterThan(0);
      }
    }

    const restore = stubCanvasDocument();
    try {
      const tex = createRegionTextures('sewers');
      expect(tex.wallTop.wrapS).toBe(THREE.RepeatWrapping);
      expect(tex.wallTop.wrapT).toBe(THREE.RepeatWrapping);
      tex.dispose();
    } finally {
      restore();
    }
  });

  it('places enemy wind-up telegraph as a translucent overhead crown halo clear of the chest/shield', () => {
    const restore = stubCanvasDocument();
    try {
      const enemy = createEnemyFromTemplate('skeleton', 'e_sk', 2, 2, 'normal');
      const vis = createEnemyModel(enemy);
      expect(vis.windupOrb).toBeDefined();
      const orb = vis.windupOrb!;
      // Attached to root (not body) so torso pitch does not swing it across the chest
      expect(orb.parent).toBe(vis.root);
      // Hollow ring geometry, shared across enemies
      expect(orb.geometry).toBeInstanceOf(THREE.RingGeometry);
      expect(orb.geometry.userData.shared).toBe(true);
      // Positioned overhead (centered X/Z, elevated above body) instead of floating on the chest (z = 0.34)
      expect(orb.position.x).toBe(0);
      expect(orb.position.z).toBe(0);
      const bodyTop = new THREE.Box3().setFromObject(vis.body).max.y;
      expect(orb.position.y).toBeGreaterThan(bodyTop);
      // Translucent, non-depth-writing ring
      const mat = orb.material as THREE.MeshBasicMaterial;
      expect(mat.transparent).toBe(true);
      expect(mat.depthWrite).toBe(false);
      expect(mat.opacity).toBeLessThan(0.7);
      // Overhead status sprites share toneMapped: false so they share one SpriteMaterial program
      expect((vis.sleepSprite!.material as THREE.SpriteMaterial).toneMapped).toBe(false);
      expect((vis.alertSprite!.material as THREE.SpriteMaterial).toneMapped).toBe(false);
      expect((vis.intentSprite!.material as THREE.SpriteMaterial).toneMapped).toBe(false);
    } finally {
      restore();
    }
  });
});

describe('Async item thumbnails (performance-plan §4)', () => {
  it('returns null from cache synchronously and deduplicates queued async requests by item/mystery identity', async () => {
    const mysteryA = createItemFromTemplate('potion_healing', 'p1', { identified: false });
    const mysteryB = createItemFromTemplate('potion_strength', 'p2', { identified: false });
    expect(getCachedItemThumbnail(mysteryA, '#ef4444')).toBeNull();

    const results: (string | null)[] = [];
    const cancel1 = requestItemThumbnail(mysteryA, '#ef4444', (url) => results.push(url));
    const cancel2 = requestItemThumbnail(mysteryB, '#ef4444', (url) => results.push(url));
    // Same category + color unidentified potions deduplicate into 1 queued job.
    expect(pendingItemThumbnailCount()).toBe(1);

    await vi.waitFor(() => expect(results.length).toBe(2));
    expect(pendingItemThumbnailCount()).toBe(0);
    cancel1();
    cancel2();
  });
});

describe('Shared floor rebuild geometries (performance-plan §2)', () => {
  it('tags static floor/wall geometries as shared so disposeObject spares them between floors, and frees them on dispose', () => {
    const geos = createFloorStaticGeos();
    const list = [geos.wall, geos.wallCap, geos.pillar, geos.pillarCap, geos.niche, geos.beveledFloor, geos.water];
    for (const g of list) expect(g.userData.shared).toBe(true);

    const group = new THREE.Group();
    const inst = new THREE.InstancedMesh(geos.beveledFloor, new THREE.MeshBasicMaterial(), 4);
    group.add(inst);
    const spy = vi.spyOn(geos.beveledFloor, 'dispose');
    disposeObject(group);
    expect(spy).not.toHaveBeenCalled();

    geos.dispose();
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
