import { expect, it, vi } from 'vitest';
import { playEventSound, type EventSoundContext } from '../src/audio/eventSounds';
import type { DungeonAudio } from '../src/audio/sound';
import { VisualImpactQueue } from '../src/render/visualImpactQueue';

it('plays swing and impact at animation time, including a paused visual clock', () => {
  const queue = new VisualImpactQueue();
  const playSwing = vi.fn(), playImpact = vi.fn();
  const audio = { playSwing, playImpact } as unknown as DungeonAudio;
  const context: EventSoundContext = {
    pan: () => 0, footSurface: () => 'stone', isHero: () => true, heroId: 'me', heroMaxHp: 100,
    describeAttack: () => ({ move: 'slash', ranged: false, impactDelay: 0.2, swingDelay: 0.1,
      defenderMaterial: 'flesh', defenderIsHero: false, attackerIsEnemy: false, attackerKind: '' }),
    scheduleAttackCue: (delay, cue) => { queue.enqueue(delay, undefined, cue); return true; },
  };
  playEventSound(audio, { type: 'attack', attackerId: 'me', defenderId: 'e1', damage: 5, hit: true, surprise: false, crit: false, x: 2, y: 1 }, context);
  queue.advance(0.1);
  expect(playSwing).toHaveBeenCalledOnce();
  expect(playSwing.mock.calls[0][2]).toBe(0);
  queue.advance(0);
  expect(playImpact).not.toHaveBeenCalled();
  queue.advance(0.1);
  expect(playImpact).toHaveBeenCalledOnce();
  expect(playImpact.mock.calls[0][3]).toBe(0);
});
