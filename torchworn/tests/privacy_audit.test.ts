/**
 * Multiplayer visibility audit (graphics overhaul brief §11). The renderer may only draw what the server sends,
 * so this checks what is sent, without trusting the per-type switch in filterEventsFor: bot matches in every
 * competitive mode are played turn by turn, and each player's delivered events and state are scanned
 * generically, so a new event type or coordinate field cannot slip past.
 *
 * Invariants, per viewer, per tick:
 *  - every coordinate pair in a delivered event (x/y, fooX/fooY, points[]) is on a tile the viewer's team sees,
 *    unless the event is about one of the viewer's own heroes or is a floor-wide announcement;
 *  - no delivered event, and no part of the filtered state, names a rival hero the team cannot see;
 *  - filtered state carries only own or seen heroes, and only enemies on visible tiles.
 */
import { describe, expect, it } from 'vitest';
import { CoopEngine, type CoopRosterEntry } from '../src/core/coopEngine';
import { filterEventsFor, filterStateFor, seenByTeam, teamOf, teamVision } from '../src/core/competitive';
import type { CompSettings, CoopRoomSettings, GameMode } from '../src/core/coopTypes';
import type { SimEvent } from '../src/core/types';

const GLOBAL = new Set(['floor_changed', 'region_enter', 'state_updated', 'challenge_prompt', 'achievement', 'log']);
const OWN_KEYS = ['actorId', 'attackerId', 'defenderId', 'targetId', 'heroId'];

function coords(value: unknown, out: [number, number, string][] = [], path = ''): [number, number, string][] {
  if (!value || typeof value !== 'object') return out;
  const o = value as Record<string, unknown>;
  if (typeof o.x === 'number' && typeof o.y === 'number') out.push([o.x, o.y, `${path}.x/y`]);
  for (const k of Object.keys(o)) {
    const m = /^(.+)X$/.exec(k);
    if (m && typeof o[k] === 'number' && typeof o[`${m[1]}Y`] === 'number') out.push([o[k] as number, o[`${m[1]}Y`] as number, `${path}.${k}`]);
    if (typeof o[k] === 'object') coords(o[k], out, `${path}.${k}`);
  }
  return out;
}

function strings(value: unknown, out = new Set<string>()): Set<string> {
  if (typeof value === 'string') out.add(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => strings(v, out));
  return out;
}

function settings(mode: GameMode, comp: Partial<CompSettings>, seed: string): CoopRoomSettings {
  return {
    seed, difficulty: 'normal', maxPlayers: 4, maxDepth: 3, hardcore: false, lootMode: 'free_for_all',
    turnTimerSec: 20, isPublic: false, roomName: 'Audit', mode, comp: comp as CompSettings,
  };
}

const CONFIGS: [GameMode, Partial<CompSettings>, number][] = [
  ['crucible', { layout: 'ffa' }, 3],
  ['crucible', { layout: 'teams' }, 4],
  ['relic_rush', { layout: 'teams' }, 4],
  ['hollow_hunt', {}, 3],
  ['race', {}, 3],
  ['last_flame', {}, 3],
];

describe('multiplayer visibility audit', () => {
  for (const [mode, comp, n] of CONFIGS) {
    it(`${mode} ${comp.layout ?? ''}: nothing hidden reaches a player`, () => {
      const classes = ['warrior', 'rogue', 'mage', 'cleric', 'huntress', 'duelist'] as const;
      const roster: CoopRosterEntry[] = Array.from({ length: n }, (_, i) => ({ playerId: `p${i}`, name: `P${i}`, heroClass: classes[i], isBot: true }));
      const eng = new CoopEngine('R', settings(mode, { ...comp, botSkill: 'veteran' }, `AUDIT-${mode}-${comp.layout ?? ''}`), roster);
      eng.drainEvents();
      let now = 0, checked = 0;
      const violations: string[] = [];
      for (let tick = 0; tick < 250 && eng.state.status === 'playing'; tick++) {
        now += 1000;
        eng.tickBots({ now, force: true });
        const events: SimEvent[] = eng.drainEvents();
        const state = eng.state;
        if (!state.match || state.match.winnerTeam !== null) continue;
        const floor = state.floors[state.currentDepth];
        if (!floor) continue;
        for (const viewerId of state.heroOrder) {
          const team = teamOf(state.heroes[viewerId]);
          const vision = teamVision(state, team);
          const own = new Set(state.heroOrder.filter((id) => teamOf(state.heroes[id]) === team));
          const hidden = state.heroOrder.filter((id) => !own.has(id) && !seenByTeam(state, id, team));
          const sent = filterEventsFor(events, state, { playerId: viewerId });
          for (const ev of sent) {
            checked++;
            const text = strings(ev);
            for (const id of hidden) if (text.has(id)) violations.push(`t${tick} ${viewerId}: ${ev.type} names hidden ${id}`);
            if (GLOBAL.has(ev.type)) continue;
            const r = ev as unknown as Record<string, unknown>;
            if (OWN_KEYS.some((k) => typeof r[k] === 'string' && own.has(r[k] as string))) continue;
            for (const [x, y, where] of coords(ev)) {
              if (!vision.has(y * floor.width + x)) violations.push(`t${tick} ${viewerId}: ${ev.type}${where} (${x},${y}) outside vision`);
            }
          }
          const view = filterStateFor(state, { playerId: viewerId });
          for (const id of view.heroOrder) if (!own.has(id) && hidden.includes(id)) violations.push(`t${tick} ${viewerId}: state has hidden ${id}`);
          const vf = view.floors[view.currentDepth];
          for (const e of vf?.enemies ?? []) if (!vision.has(e.y * floor.width + e.x)) violations.push(`t${tick} ${viewerId}: enemy ${e.id} outside vision`);
          const viewText = strings({ heroes: view.heroes, log: view.log, intents: view.intents, orders: view.orders, alerts: view.alerts, scheduler: view.scheduler });
          for (const id of hidden) if (viewText.has(id)) violations.push(`t${tick} ${viewerId}: state text names hidden ${id}`);
        }
      }
      expect(violations.slice(0, 15)).toEqual([]);
      expect(checked).toBeGreaterThan(50);
    }, 120_000);
  }
});
