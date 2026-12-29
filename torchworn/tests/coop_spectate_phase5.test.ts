import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import { filterEventsFor, filterStateFor, normalizeComp } from '../src/core/competitive';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { controlledHeroId, coopViewId, mayControlCoop, watchableHeroes } from '../src/ui/coopSpectate';

const settings: CoopRoomSettings = {
  seed: 'SPECTATE-5', difficulty: 'normal', maxPlayers: 4, maxDepth: 5, hardcore: false,
  lootMode: 'free_for_all', turnTimerSec: 20, isPublic: false, roomName: 'Spectators',
};
const roster = [
  { playerId: 'a', name: 'A', heroClass: 'warrior' as const },
  { playerId: 'b', name: 'B', heroClass: 'mage' as const },
  { playerId: 'c', name: 'C', heroClass: 'rogue' as const },
];

describe('spectator perspective', () => {
  it('follows living allies after death and respects a spectator selection', () => {
    const state = new CoopEngine('WATCH', settings, roster).state;
    state.heroes.a.dead = true;
    expect(mayControlCoop(state, 'a')).toBe(false);
    expect(coopViewId(state, 'a')).toBe('b');
    expect(coopViewId(state, 'a', 'c')).toBe('c');
    state.heroes.c.dead = true;
    expect(coopViewId(state, 'a', 'c')).toBe('b');
    expect(coopViewId(state, 'b', 'c')).toBe('b');
    expect(mayControlCoop(state, 'b')).toBe(true);
    expect(mayControlCoop(state, 'outsider')).toBe(false);
  });

  it('#85: leading an absent teammate moves the view and the controls to their hero, until they return', () => {
    const state = new CoopEngine('WATCH', settings, roster).state;
    state.heroes.b.connected = false;
    expect(controlledHeroId(state, 'a')).toBe('a');
    state.heroes.b.pilotedBy = 'a';
    expect(controlledHeroId(state, 'a')).toBe('b');
    expect(coopViewId(state, 'a')).toBe('b');
    expect(controlledHeroId(state, 'c')).toBe('c');
    // a fallen player can still lead a friend's hero
    state.heroes.a.dead = true;
    expect(mayControlCoop(state, 'a')).toBe(true);
    state.heroes.b.connected = true;
    expect(controlledHeroId(state, 'a')).toBe('a');
    expect(mayControlCoop(state, 'a')).toBe(false);
  });

  it('does not offer rivals to a fallen player or invent a view for a fog-only spectator', () => {
    const competitive = { ...settings, mode: 'crucible' as const, comp: normalizeComp('crucible', { spectate: 'team', layout: 'teams', teamCount: 2 }) };
    const engine = new CoopEngine('WATCH', competitive, roster);
    const state = engine.state;
    state.heroes.a.dead = true;
    state.heroes.a.eliminated = true;
    const myTeam = state.heroes.a.team ?? 0;
    expect(watchableHeroes(state, 'a').every((hero) => (hero.team ?? 0) === myTeam)).toBe(true);
    const privateView = filterStateFor(state, { playerId: null });
    expect(privateView.heroOrder).toHaveLength(0);
    expect(privateView.floors).toEqual({});
    expect(filterEventsFor([{ type: 'state_updated' }, { type: 'actor_moved', actorId: 'b', fromX: 1, fromY: 1, toX: 2, toY: 1 }], state, { playerId: null })).toEqual([]);
    expect(coopViewId(privateView, 'outsider')).toBeNull();
    expect(watchableHeroes(privateView, 'outsider')).toEqual([]);
  });
});
