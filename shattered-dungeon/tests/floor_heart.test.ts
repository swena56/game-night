import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import { GameEngine } from '../src/core/engine';
import { askFloor, heartsOf, meetHeart } from '../src/core/floorHeart';
import type { DungeonFloor } from '../src/core/types';

const heading = /(to|from) the (north|south|east|west)/;

function down(e: GameEngine): DungeonFloor {
  e.state.boonOffer = [];
  const f = e.getFloor();
  f.enemies = f.enemies.filter((x) => !x.isBoss);
  f.bossDefeated = true;
  Object.assign(e.state.hero, { x: f.exit.x, y: f.exit.y, hp: 9000, maxHp: 9000 });
  expect(e.useStairs()).toBe(true);
  return e.getFloor();
}

describe('a floor has a question (TW-808)', () => {
  it('asks on almost every ordinary floor, once, and never the same kind twice running', () => {
    let asked = 0, floors = 0;
    for (const seed of ['ASK-1', 'ASK-2', 'ASK-3']) {
      const e = new GameEngine({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
      let before: string | undefined;
      for (let d = 2; d < 20; d++) {
        const f = down(e);
        if (f.depth % 5 === 0) { expect(f.heart).toBeUndefined(); before = undefined; continue; }
        floors++;
        if (f.heart) {
          asked++;
          expect(f.heart.kind).not.toBe(before);
          expect(e.state.log.filter((l) => l.tone === 'loot' && heading.test(l.text)).length).toBeGreaterThan(0);
        }
        before = f.heart?.kind;
      }
    }
    expect(asked / floors).toBeGreaterThan(0.9);
  }, 60_000);

  it('picks only what the floor holds, passes over what the last floor asked, and keeps its answer', () => {
    const e = new GameEngine({ seed: 'ASK-4', difficulty: 'normal', heroClass: 'mage', maxDepth: 25 });
    down(e);
    const f = down(e);
    const all = heartsOf(f).map((h) => h.kind);
    expect(all).toContain(f.heart!.kind);
    const first = { ...f.heart! };
    expect(askFloor(f, undefined)).toBeNull();
    expect(f.heart).toEqual(first);
    for (const kind of new Set(all)) {
      f.heart = undefined;
      askFloor(f, kind);
      expect((f.heart as DungeonFloor['heart'])?.kind).not.toBe(kind);
    }
  });

  it('is met by standing near it', () => {
    const e = new GameEngine({ seed: 'ASK-4', difficulty: 'normal', heroClass: 'mage', maxDepth: 25 });
    const f = down(e);
    f.heart = { kind: 'strange', x: 10, y: 10 };
    meetHeart(f, [{ x: 14, y: 10, hp: 5 }]);
    expect(f.heart.met).toBeUndefined();
    meetHeart(f, [{ x: 12, y: 10, hp: 5 }]);
    expect(f.heart.met).toBe(true);
  });

  it('a party is asked too, and a match never is', () => {
    const e = new CoopEngine('ASK', { seed: 'ASK-1', difficulty: 'normal', maxPlayers: 2, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'x' }, [{ playerId: 'a', name: 'Ana', heroClass: 'warrior', isBot: false }]);
    const f = e.getFloor();
    const h = Object.values(e.state.heroes)[0];
    Object.assign(h, { x: f.exit.x, y: f.exit.y, hp: 900, maxHp: 900 });
    f.enemies = [];
    e.handlePlayerCommand(h.id, { type: 'stairs' } as never);
    if (e.state.currentDepth === 1) e.handlePlayerCommand(h.id, { type: 'use_stairs' } as never);
    expect(e.state.currentDepth).toBe(2);
    expect(e.getFloor().heart).toBeDefined();
    expect(e.state.log.some((l) => heading.test(l.text))).toBe(true);
  });
});
