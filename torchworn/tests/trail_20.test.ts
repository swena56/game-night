import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { fadeTrails, leaveTrail, TRAIL_TURNS } from '../src/core/trail';
import { TileType } from '../src/core/types';

function room(seed: string) {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  const floor = eng.getFloor();
  floor.enemies = [];
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 4; x <= cx + 4; x++) {
    const t = floor.tiles[y * floor.width + x];
    t.type = TileType.Floor;
    t.fire = 0;
    t.trap = undefined;
  }
  eng.state.hero.x = cx;
  eng.state.hero.y = cy;
  eng.state.hero.torchFuel = 300;
  return { eng, floor, cx, cy, at: (x: number, y: number) => floor.tiles[y * floor.width + x] };
}

describe('cinder-trail breadcrumbs (TODO #20)', () => {
  it('walking with a Bright torch leaves a footprint on the tile behind', () => {
    const { eng, cx, cy, at } = room('TRAIL-BRIGHT');
    eng.state.hero.torchStance = 'bright';
    eng.moveOrAct(1, 0);
    expect(at(cx, cy).trail).toBeGreaterThanOrEqual(TRAIL_TURNS - 1);
  });

  it('a Doused torch leaves no footprints', () => {
    const { eng, cx, cy, at } = room('TRAIL-DOUSED');
    eng.state.hero.torchStance = 'doused';
    eng.moveOrAct(1, 0);
    expect(at(cx, cy).trail).toBeUndefined();
  });

  it('footprints fade away over their turns', () => {
    const { floor, at, cx, cy } = room('TRAIL-FADE');
    leaveTrail(floor, cx, cy, true);
    for (let i = 0; i < TRAIL_TURNS - 1; i++) fadeTrails(floor);
    expect(at(cx, cy).trail).toBe(1);
    fadeTrails(floor);
    expect(at(cx, cy).trail).toBeUndefined();
  });
});
