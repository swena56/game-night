/** A Gaol Bulwark's tower shield keeps four fifths of a blow from the front. The bots go round it, as the game tells players to. */
import { expect, it } from 'vitest';
import { isShieldFacing, stepRoundShield } from '../src/core/ai';
import { evaluateBotDecision } from '../src/core/coopBotAI';
import { createEnemyFromTemplate } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { TileType } from '../src/core/types';

const settings = { seed: 'ROUND', difficulty: 'normal', maxPlayers: 4, maxDepth: 5, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false } as unknown as CoopRoomSettings;

function scene(open: boolean) {
  const eng = new CoopEngine('ROUND', settings, [{ playerId: 'b', name: 'B', heroClass: 'warrior', isBot: true }]);
  const f = eng.getFloor();
  const h = eng.state.heroes.b;
  f.enemies = [];
  f.groundItems = [];
  for (let y = 2; y < 11; y++) for (let x = 2; x < 11; x++) Object.assign(f.tiles[y * f.width + x], { type: open || y === 6 ? TileType.Floor : TileType.Wall, visible: true, explored: true, fire: 0, toxicGas: 0, paralyticGas: 0 });
  h.x = 5;
  h.y = 6;
  const foe = createEnemyFromTemplate('gaol_bulwark', 'gb', 6, 6);
  Object.assign(foe, { aiState: 'hunting', facingX: -1, facingY: 0, guardDown: false });
  f.enemies.push(foe);
  return { eng, f, h, foe };
}

it('there is a step round a raised shield in the open, and none in a passage', () => {
  const a = scene(true);
  const step = stepRoundShield(a.f, a.h.x, a.h.y, a.foe)!;
  expect(step).not.toBeNull();
  expect(isShieldFacing(a.foe, step.x, step.y)).toBe(false);
  a.foe.guardDown = true;
  expect(stepRoundShield(a.f, a.h.x, a.h.y, a.foe)).toBeNull();
  const b = scene(false);
  expect(stepRoundShield(b.f, b.h.x, b.h.y, b.foe)).toBeNull();
});

it('a companion goes round the shield, and strikes when it cannot', () => {
  const say = (open: boolean) => {
    const { eng, h } = scene(open);
    return evaluateBotDecision({ state: eng.state, floor: eng.getFloor(), hero: h, reservedTiles: new Set(), claimedTargets: new Set() });
  };
  expect(say(true)?.label).toBe('Bot: Step Round Shield');
  expect(say(false)?.label).toContain('Attack');
});
