import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { attackPose, heroMove, MOVE_TIMING, type AttackMove } from '../src/render/combatAnim';
import { projectilePresentationDuration } from '../src/render/combatPresentation';
import {
  animateProjectile,
  createProjectileMesh,
  decorateProjectile,
  projectileDurationForDistance,
  ProjectileMeshPool,
  TemporaryLightPool,
  trailRecipe,
  type ProjectileStyle,
} from '../src/render/projectileFx';
import { VisualImpactQueue } from '../src/render/visualImpactQueue';
import { findWaitAttackStep } from '../src/core/combatTactics';
import { TileType, type DungeonFloor } from '../src/core/types';

describe('combat animation 4-phase system', () => {
  it('visits windup -> strike -> contact -> recover in order for every AttackMove', () => {
    for (const move of Object.keys(MOVE_TIMING) as AttackMove[]) {
      const { impactAt } = MOVE_TIMING[move];
      const windup = attackPose(move, impactAt * 0.35);
      const strike = attackPose(move, impactAt * 0.85);
      const contact = attackPose(move, impactAt + 0.01);
      const recover = attackPose(move, 0.92);
      expect(windup.phase, `${move} windup`).toBe('windup');
      expect(strike.phase, `${move} strike`).toBe('strike');
      expect(contact.phase, `${move} contact`).toBe('contact');
      expect(recover.phase, `${move} recover`).toBe('recover');
    }
  });

  it('provides distinct unarmed, dagger, sword, axe, spear, bow, and wand profiles', () => {
    expect(heroMove('unarmed', false, false)).toBe('unarmed');
    expect(heroMove('fist', false, false)).toBe('unarmed');
    expect(heroMove('dagger', false, false)).toBe('jab2');
    expect(heroMove('sword', false, false)).toBe('arc');
    expect(heroMove('axe', false, false)).toBe('smash');
    expect(heroMove('spear', false, false)).toBe('thrust');
    expect(heroMove('sword', true, true)).toBe('draw');
    expect(heroMove('sword', true, false)).toBe('flick');
  });
});

describe('wand projectiles, distance scaling, and light pooling', () => {
  it('scales projectile flight duration with distance while keeping combat responsive', () => {
    const shortShot = projectileDurationForDistance(1, 'fire');
    const midShot = projectileDurationForDistance(5, 'fire');
    const longShot = projectileDurationForDistance(12, 'fire');
    expect(shortShot).toBeGreaterThanOrEqual(0.18);
    expect(midShot).toBeGreaterThan(shortShot);
    expect(longShot).toBeGreaterThanOrEqual(midShot);
    expect(longShot).toBeLessThanOrEqual(0.46);
    expect(projectilePresentationDuration(midShot, 1, true)).toBe(0);
    expect(projectilePresentationDuration(midShot, 3, false)).toBe(0);
  });

  it('decorates and animates every spell school with distinct layered geometry', () => {
    const styles: ProjectileStyle[] = ['fire', 'frost', 'lightning', 'arcane', 'poison', 'shadow', 'holy', 'blast', 'disintegration'];
    for (const style of styles) {
      const mesh = createProjectileMesh(0x38bdf8, style);
      decorateProjectile(mesh, 0x38bdf8, style, null);
      expect(mesh.getObjectByName('halo')).toBeTruthy();
      animateProjectile(mesh, style, 0.25, false);
      const recipe = trailRecipe(style, 0x38bdf8);
      expect(recipe.every).toBeGreaterThan(0);
      expect(recipe.life).toBeGreaterThan(0);
    }
  });

  it('pools temporary point lights with strict cap, decay, and cleanup', () => {
    const parent = new THREE.Group();
    const pool = new TemporaryLightPool(parent, 2);
    const l1 = pool.spawn(1, 0.6, 1, 0xf97316, 1.5, 3.2, 0.4);
    const l2 = pool.spawn(2, 0.6, 2, 0x38bdf8, 1.2, 3.0, 0.4);
    const l3 = pool.spawn(3, 0.6, 3, 0xa855f7, 1.0, 3.0, 0.4);
    expect(l1).toBeTruthy();
    expect(l2).toBeTruthy();
    expect(l3).toBeTruthy();
    expect(parent.children.length).toBe(2);

    pool.step(0.2);
    expect(l2!.intensity).toBeLessThan(1.2);
    pool.step(0.25);
    expect(l2!.intensity).toBe(0);

    pool.clear();
    expect(parent.children.every((c) => (c as THREE.PointLight).intensity === 0)).toBe(true);
    pool.dispose();
    expect(parent.children.length).toBe(0);
  });

  it('reuses projectile meshes via ProjectileMeshPool without reallocating', () => {
    const pool = new ProjectileMeshPool();
    const m1 = pool.acquire(0xf97316, 'fire', null);
    pool.release(m1);
    expect(m1.visible).toBe(false);
    const m2 = pool.acquire(0xf97316, 'fire', null);
    expect(m2).toBe(m1);
    expect(m2.visible).toBe(true);
    pool.clear();
  });

  it('flushes VisualImpactQueue safely without double-firing', () => {
    const q = new VisualImpactQueue();
    let hits = 0;
    q.enqueue(0.2, 'e1', () => { hits += 1; });
    q.advance(0.1);
    expect(hits).toBe(0);
    q.flush(true);
    expect(hits).toBe(1);
    q.advance(1.0);
    expect(hits).toBe(1);
  });
});

describe('wait button smart attack', () => {
  const makeFloor = (w = 5, h = 5): DungeonFloor => ({
    depth: 1,
    width: w,
    height: h,
    tiles: Array.from({ length: w * h }, () => ({
      type: TileType.Floor,
      visible: true,
      explored: true,
      lit: false,
      fire: 0,
      frost: 0,
      water: false,
      scorch: 0,
      toxicGas: 0,
      paralyticGas: 0,
      variant: 0,
      roomId: 0,
    })),
    rooms: [],
    enemies: [],
    groundItems: [],
    traps: [],
    chests: [],
    stairsDown: { x: 4, y: 4 },
    stairsUp: { x: 0, y: 0 },
  } as unknown as DungeonFloor);

  it('attacks an adjacent enemy when in range, prioritizing last target', () => {
    const floor = makeFloor();
    floor.enemies = [
      { id: 'e1', kind: 'rat', name: 'Rat', x: 3, y: 2, hp: 5, maxHp: 5, minDmg: 1, maxDmg: 2, dr: 0, accuracy: 8, evasion: 2, xp: 1, aiState: 'hunting', statuses: [], isAlly: false, alerted: true } as any,
      { id: 'e2', kind: 'rat', name: 'Rat', x: 2, y: 3, hp: 8, maxHp: 8, minDmg: 1, maxDmg: 2, dr: 0, accuracy: 8, evasion: 2, xp: 1, aiState: 'hunting', statuses: [], isAlly: false, alerted: true } as any,
    ];
    expect(findWaitAttackStep({ x: 2, y: 2, statuses: [], lastTargetEnemyId: 'e2' }, floor)).toEqual({ dx: 0, dy: 1 });
    expect(findWaitAttackStep({ x: 2, y: 2, statuses: [] }, floor)).toEqual({ dx: 1, dy: 0 });
  });

  it('returns null (falls back to wait) when no enemy is adjacent or hero is paralyzed', () => {
    const floor = makeFloor();
    floor.enemies = [
      { id: 'e1', kind: 'rat', name: 'Rat', x: 4, y: 2, hp: 5, maxHp: 5, minDmg: 1, maxDmg: 2, dr: 0, accuracy: 8, evasion: 2, xp: 1, aiState: 'hunting', statuses: [], isAlly: false, alerted: true } as any,
    ];
    expect(findWaitAttackStep({ x: 2, y: 2, statuses: [] }, floor)).toBeNull();
    floor.enemies[0].x = 3;
    expect(findWaitAttackStep({ x: 2, y: 2, statuses: [{ kind: 'paralysis', duration: 1, power: 1 }] }, floor)).toBeNull();
  });
});
