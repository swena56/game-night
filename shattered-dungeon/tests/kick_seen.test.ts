import { describe, expect, it } from 'vitest';
import { createEnemyFromTemplate } from '../src/core/content';
import { GameEngine } from '../src/core/engine';
import { TileType, type SimEvent } from '../src/core/types';
import { attackPose, MOVE_TIMING, stepMotion, stepThrow, THROW, throwActor, type Motion } from '../src/render/combatAnim';

// #2799: the rat was kicked back and walked up again within the turn, so on screen nobody moved and no leg went out
describe('a kick can be seen', () => {
  it('says who kicked whom before the foe is thrown, and marks the throw as no walk', () => {
    const eng = new GameEngine({ seed: 'KICK-SEEN', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const floor = eng.getFloor();
    const h = eng.state.hero;
    floor.enemies = [];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 4; dx++) {
      const c = floor.tiles[(h.y + dy) * floor.width + h.x + dx];
      if (c) c.type = TileType.Floor;
    }
    floor.barrels = [];
    const rat = createEnemyFromTemplate('rat', 'rat_1', h.x + 1, h.y, 'normal');
    rat.hp = rat.maxHp = 50;
    floor.enemies.push(rat);
    const seen: SimEvent[] = [];
    eng.events.subscribe((e) => seen.push(e));
    expect(eng.kickAt(rat.x, rat.y)).toBe(true);
    const kick = seen.findIndex((e) => e.type === 'kick');
    const thrown = seen.findIndex((e) => e.type === 'actor_moved' && e.actorId === 'rat_1' && e.shoved === true);
    expect(seen[kick]).toMatchObject({ actorId: h.id, targetId: 'rat_1', dx: 1, dy: 0 });
    expect(thrown).toBeGreaterThan(kick);
    // nothing else is ever marked: a foe that walks back walks
    expect(seen.filter((e) => e.type === 'actor_moved' && e.shoved)).toHaveLength(1);
  });

  it('shows the whole throw before the walk back, whatever the rules have already decided', () => {
    const m: Motion = { curX: 1, curZ: 0, targetX: 1, targetZ: 0 };
    throwActor(m, 2, 0, 0.1);
    // by now the foe has walked back beside the hero
    m.targetX = 1;
    let far = 0, high = 0, time = 0;
    while (m.thrown && time < 3) {
      const air = stepThrow(m, 1 / 60);
      far = Math.max(far, m.curX);
      high = Math.max(high, air?.lift ?? 0);
      time += 1 / 60;
    }
    expect(far).toBeCloseTo(2, 5);
    expect(high).toBeGreaterThan(THROW.height * 0.9);
    expect(time).toBeLessThan(0.7);
    for (let i = 0; i < 60; i++) stepMotion(m, 1 / 60);
    expect(m.curX).toBe(1);
  });

  it('ice carries it on in one flight, and reduced motion still puts it there long enough to see', () => {
    const m: Motion = { curX: 1, curZ: 0, targetX: 1, targetZ: 0 };
    throwActor(m, 2, 0, 0.1);
    throwActor(m, 3, 0, 0.1);
    expect(m.thrown).toMatchObject({ fromX: 1, toX: 3 });
    const flat: Motion = { curX: 1, curZ: 0, targetX: 1, targetZ: 0 };
    throwActor(flat, 2, 0, 0);
    expect(stepThrow(flat, 1 / 60, true)).toEqual({ lift: 0, tilt: 0 });
    expect(flat.curX).toBe(2);
    expect(stepThrow(flat, 0.2, true)).not.toBeNull();
  });

  it('the leg is out in front as the boot lands, and back down at the end', () => {
    const { impactAt } = MOVE_TIMING.kick;
    expect(attackPose('kick', impactAt).kick).toBeGreaterThan(1.3);
    expect(attackPose('kick', impactAt * 0.6).kick).toBeLessThan(0);
    expect(Math.abs(attackPose('kick', 1).kick)).toBeLessThan(0.01);
    expect(attackPose('arc', 0.5).kick).toBe(0);
  });
});
