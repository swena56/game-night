/** Aids in a party (TW-304 for co-op): each player's own choice, for their own hero, and none in a match. */
import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import { GameEngine } from '../src/core/engine';
import type { AidId } from '../src/core/aids';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { aidsToSend } from '../src/ui/partyAids';
import { isValidCommand } from '../server/roomManager';

const settings = (o: Partial<CoopRoomSettings> = {}): CoopRoomSettings => ({
  seed: 'AIDS', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'x', ...o,
});
const party = (o: Partial<CoopRoomSettings> = {}) => new CoopEngine('AIDS', settings(o), ['a', 'b'].map((id) => ({ playerId: id, name: id, heroClass: 'warrior' as const, isBot: false })));
const choose = (e: CoopEngine, id: string, aids: string[]) => e.handlePlayerCommand(id, { type: 'choose_aids', aids: aids as AidId[] });
const hurt = (e: CoopEngine, id: string, n: number) => { const h = e.state.heroes[id], was = h.hp; h.shield = 0; (e as any).damageHero(h, n, 'a rock'); return was - h.hp; };

describe('aids in a party', () => {
  it('change the hero of the player who chose them, and nobody else', () => {
    const e = party();
    expect(choose(e, 'a', ['thick_skin', 'long_wick']).ok).toBe(true);
    expect(e.state.heroes.a.aids).toEqual(['thick_skin', 'long_wick']);
    expect(e.state.heroes.b.aid).toBeUndefined();
    expect([hurt(e, 'a', 8), hurt(e, 'b', 8)]).toEqual([6, 8]);
  });

  it('can be changed on the first floor, and take no turn', () => {
    const e = party(), turn = e.state.turnId;
    choose(e, 'a', ['calm_mind']);
    expect(choose(e, 'a', []).ok).toBe(true);
    expect(e.state.heroes.a.aid).toBeUndefined();
    expect(e.state.turnId).toBe(turn);
  });

  it('are fixed further down, except for somebody who has not answered yet', () => {
    const e = party();
    choose(e, 'a', ['calm_mind']);
    e.state.currentDepth = 3;
    expect(choose(e, 'a', ['thick_skin']).ok).toBe(false);
    expect(e.state.heroes.a.aids).toEqual(['calm_mind']);
    expect(choose(e, 'b', ['thick_skin']).ok).toBe(true);
    expect(choose(e, 'b', []).ok).toBe(false);
  });

  it('are refused in a match between players', () => {
    const e = party({ mode: 'last_flame' } as Partial<CoopRoomSettings>);
    expect(e.state.match).toBeTruthy();
    expect(choose(e, 'a', ['thick_skin']).ok).toBe(false);
    expect(e.state.heroes.a.aid).toBeUndefined();
  });

  it('come through the wire as a short list of known names', () => {
    expect(isValidCommand({ type: 'choose_aids', aids: ['thick_skin'] })).toBe(true);
    for (const aids of [undefined, 'thick_skin', [1], Array(9).fill('x'), ['x'.repeat(50)]]) expect(isValidCommand({ type: 'choose_aids', aids })).toBe(false);
    const e = party();
    choose(e, 'a', ['thick_skin', 'god_mode', 'thick_skin']);
    expect(e.state.heroes.a.aids).toEqual(['thick_skin']);
  });
});

describe('what the page sends for its own player', () => {
  it('sends a choice once, and a change only on the first floor', () => {
    const e = party(), cs = e.state;
    expect(aidsToSend(cs, 'a', undefined)).toBeNull();
    expect(aidsToSend(cs, 'a', [])).toBeNull();
    expect(aidsToSend(cs, 'a', ['long_wick'])).toEqual(['long_wick']);
    choose(e, 'a', ['long_wick']);
    expect(aidsToSend(cs, 'a', ['long_wick'])).toBeNull();
    expect(aidsToSend(cs, 'a', [])).toEqual([]);
    cs.currentDepth = 2;
    expect(aidsToSend(cs, 'a', [])).toBeNull();
    expect(aidsToSend(cs, 'watcher', ['long_wick'])).toBeNull();
  });
});

describe('aids picked on the title screen', () => {
  it('reach the run nobody has taken a step in, and no other', () => {
    const e = new GameEngine({ seed: 'AIDS', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    expect(e.chooseAids(['thick_skin'])).toBe(true);
    expect([e.state.config.aids, e.state.hero.aid?.hurt]).toEqual([['thick_skin'], 0.75]);
    expect(e.chooseAids([])).toBe(true);
    expect([e.state.config.aids, e.state.hero.aid]).toEqual([undefined, undefined]);
    e.state.turn = 1;
    expect(e.chooseAids(['thick_skin'])).toBe(false);
  });
});
