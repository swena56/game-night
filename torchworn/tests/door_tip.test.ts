/** TW-926: the tip that a shut door holds a beast comes while the beast is coming, and only when a door would help. */
import { describe, expect, it } from 'vitest';
import { createEnemyFromTemplate } from '../src/core/content';
import { GameEngine } from '../src/core/engine';
import { TileType, type EnemyKind } from '../src/core/types';
import { CONTEXT_TIPS, nextContextTip, tipMayInterrupt } from '../src/ui/contextTips';

/** Hero at 10,10 with an open door to the east of them, walls round it, and a foe at `x`. */
function scene(kind: EnemyKind, x: number, door = true) {
  const eng = new GameEngine({ seed: 'TIP', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
  eng.skipStartBoon();
  const f = eng.getFloor();
  for (const t of f.tiles) Object.assign(t, { type: TileType.Floor, visible: true, explored: true, fire: 0 });
  for (let y = 0; y < f.height; y++) f.tiles[y * f.width + 11].type = TileType.Wall;
  if (door) f.tiles[10 * f.width + 11].type = TileType.DoorOpen;
  Object.assign(f, { barrels: [], chests: [], groundItems: [] });
  Object.assign(eng.state.hero, { x: 10, y: 10 });
  f.enemies = [Object.assign(createEnemyFromTemplate(kind, 'e', x, 10, 'normal'), { aiState: 'hunting', alerted: true })];
  return { s: eng.state, foe: f.enemies[0] };
}
const comes = (s: ReturnType<typeof scene>['s']) => nextContextTip(s, CONTEXT_TIPS.map((t) => t.id).filter((id) => id !== 'shut_door'), null) !== null;

describe('the tip about shutting a door', () => {
  it('comes in the middle of the chase', () => {
    expect(comes(scene('rat', 14).s)).toBe(true);
    expect(tipMayInterrupt('shut_door')).toBe(true);
  });
  it('stays away from foes with hands, foes on this side, foes that have not noticed, and where there is no door', () => {
    expect(comes(scene('prison_guard', 14).s)).toBe(false);
    expect(comes(scene('rat', 7).s)).toBe(false);
    expect(comes(scene('rat', 14, false).s)).toBe(false);
    const calm = scene('rat', 14);
    calm.foe.aiState = 'wandering';
    expect(comes(calm.s)).toBe(false);
  });
});
