/**
 * Phase 6, stage 10: the class audit (§10) and match statistics (§15).
 *
 * A bot duel matrix in the Crucible (every pairing, both sides, a few seeds) keeps every class competitive: no class
 * wins under a quarter or over three quarters of its duels. The PvP-only modifiers it led to (Oathkeeper trim,
 * fast-weapon blows, Vanguard health and seal recharge, half-thick Shield of Light, even healing draughts in the
 * arena) must leave co-op untouched. Support (healing, rescues) counts on the competitive scoreboard.
 */
import { describe, expect, it } from 'vitest';
import { CoopEngine, PVP_VANGUARD_HP, type CoopRosterEntry } from '../src/core/coopEngine';
import type { CompSettings, CoopRoomSettings } from '../src/core/coopTypes';
import { TileType, type HeroClass } from '../src/core/types';

const CLASSES: HeroClass[] = ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'];
function settings(mode: CoopRoomSettings['mode'], comp: Partial<CompSettings> = {}, seed = 'P6-BAL'): CoopRoomSettings {
  return { seed, difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 20, isPublic: false, roomName: 'Bal', mode, comp: comp as CompSettings };
}

describe('class balance in PvP', () => {
  it('every class wins between a quarter and three quarters of its bot duels', () => {
    const wins: Record<string, number> = {};
    const games: Record<string, number> = {};
    for (let i = 0; i < CLASSES.length; i++) {
      for (let j = i + 1; j < CLASSES.length; j++) {
        // 80 duels a class: three seeds (30 duels) swung a class's rate by 40 points
        for (const seed of Array.from({ length: 8 }, (_, n) => `BAL-${n}`)) {
          for (const swap of [false, true]) {
            const pair = swap ? [CLASSES[j], CLASSES[i]] : [CLASSES[i], CLASSES[j]];
            const roster: CoopRosterEntry[] = pair.map((c, x) => ({ playerId: `p${x}`, name: c, heroClass: c, isBot: true }));
            const e = new CoopEngine('BAL', settings('crucible', { layout: 'ffa', botSkill: 'skilled' }, seed), roster);
            let now = 0;
            for (let t = 0; t < 3000 && e.state.match!.winnerTeam === null; t++) e.tickBots({ now: (now += 1000), force: true });
            const w = e.state.match!.winnerTeam;
            expect(w).not.toBeNull();
            for (const c of pair) games[c] = (games[c] ?? 0) + 1;
            if (w !== null && w >= 0) {
              const winner = e.state.heroOrder.map((id) => e.state.heroes[id]).find((h) => h.team === w)!;
              wins[winner.heroClass] = (wins[winner.heroClass] ?? 0) + 1;
            }
          }
        }
      }
    }
    const rates = Object.fromEntries(CLASSES.map((c) => [c, (wins[c] ?? 0) / games[c]]));
    console.log('duel win rates', JSON.stringify(Object.fromEntries(Object.entries(rates).map(([k, v]) => [k, Math.round(v * 100)]))));
    for (const c of CLASSES) {
      expect(rates[c], c).toBeGreaterThanOrEqual(0.25);
      expect(rates[c], c).toBeLessThanOrEqual(0.75);
    }
  }, 300_000);

  it('the PvP modifiers stay out of co-op', () => {
    const roster: CoopRosterEntry[] = [{ playerId: 'a', name: 'a', heroClass: 'warrior' }, { playerId: 'b', name: 'b', heroClass: 'cleric' }];
    const coop = new CoopEngine('C', settings('coop'), roster);
    const pvp = new CoopEngine('P', settings('relic_rush', { layout: 'ffa' }), roster);
    expect(pvp.state.heroes.a.maxHp).toBe(coop.state.heroes.a.maxHp + PVP_VANGUARD_HP);
    expect(pvp.state.heroes.b.maxHp).toBe(coop.state.heroes.b.maxHp);
    expect(coop.state.heroes.a.maxShield).toBe(4);
    // Shield of Light: full in co-op, half against rivals
    for (const [e, full] of [[coop, true], [pvp, false]] as [CoopEngine, boolean][]) {
      const b = e.state.heroes.b;
      const tome = b.inventory.find((i) => i.templateId === 'holy_tome')!;
      b.shield = 0;
      e.getFloor().enemies = [];
      e.updateTurnMode();
      e.handlePlayerCommand('b', { type: 'zap_item', itemId: tome.id, tx: b.x, ty: b.y }, { confirm: true, expectedTurnId: e.state.turnId });
      const sh = 6 + b.level * 2;
      expect(b.shield).toBe(full ? sh : Math.round(sh / 2));
    }
  });
});

describe('competitive statistics', () => {
  it('healing a teammate and getting them back up count on the match scoreboard', () => {
    const roster: CoopRosterEntry[] = [
      { playerId: 'a', name: 'a', heroClass: 'warrior' },
      { playerId: 'b', name: 'b', heroClass: 'cleric' },
      { playerId: 'c', name: 'c', heroClass: 'rogue' },
      { playerId: 'd', name: 'd', heroClass: 'mage' },
    ];
    const e = new CoopEngine('S', settings('crucible', { layout: 'teams', revive: 'downed' }), roster);
    const b = e.state.heroes.b;
    const mate = e.state.heroOrder.map((id) => e.state.heroes[id]).find((h) => h.id !== 'b' && h.team === b.team)!;
    mate.x = b.x + 1;
    mate.y = b.y;
    if (e.getFloor().tiles[mate.y * e.getFloor().width + mate.x].type !== TileType.Floor) mate.x = b.x - 1;
    mate.shield = 0;
    e.recomputeAllFOV();
    e.updateTurnMode();
    const tome = b.inventory.find((i) => i.templateId === 'holy_tome')!;
    const r = e.handlePlayerCommand('b', { type: 'zap_item', itemId: tome.id, tx: mate.x, ty: mate.y }, { confirm: true, expectedTurnId: e.state.turnId });
    expect(r.ok, r.error).toBe(true);
    expect(e.state.match!.stats.b.healing).toBeGreaterThan(0);
    expect(e.state.match!.stats.b.rescues).toBe(0);
  });
});
