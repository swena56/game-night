/**
 * Phase 7 §4 weak points from phase 6 (scripts/pvpMatrix.ts, scripts/compBotCheck.ts):
 * - the Mage won ~20% of its Crucible duels (0 of 8 against Rogue and Duelist); it now enters PvP with extra health
 * - 2v2 Relic Rush bots carried nothing out in 2 games of 6 because nothing sent them to explore; they now search
 *   the edge of their team's map when they know of no relic
 */
import { describe, expect, it } from 'vitest';
import { CoopEngine, PVP_MAGE_HP, type CoopRosterEntry } from '../src/core/coopEngine';
import type { CompSettings, CoopRoomSettings } from '../src/core/coopTypes';
import { createItemFromTemplate } from '../src/core/content';
import type { HeroClass } from '../src/core/types';

const R = (id: string, c: HeroClass): CoopRosterEntry => ({ playerId: id, name: id, heroClass: c, isBot: true });
function settings(mode: CoopRoomSettings['mode'], comp: Partial<CompSettings> | undefined, seed: string): CoopRoomSettings {
  return { seed, difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 20, isPublic: false, roomName: 'P7', mode, comp: comp as CompSettings };
}

describe('phase 7 PvP weak points', () => {
  it('a Mage gets extra health against rivals, and only against rivals', () => {
    const coop = new CoopEngine('C', settings('coop', undefined, 'P7-HP'), [R('a', 'mage'), R('b', 'rogue')]);
    const pvp = new CoopEngine('P', settings('crucible', { layout: 'ffa', kit: 'class' }, 'P7-HP'), [R('a', 'mage'), R('b', 'rogue')]);
    const mage = (e: CoopEngine) => Object.values(e.state.heroes).find((h) => h.heroClass === 'mage')!;
    const rogue = (e: CoopEngine) => Object.values(e.state.heroes).find((h) => h.heroClass === 'rogue')!;
    // the Crucible kit adds the same levels to everyone, so compare each class against the rogue in the same mode
    const coopGap = mage(coop).maxHp - rogue(coop).maxHp;
    const pvpGap = mage(pvp).maxHp - rogue(pvp).maxHp;
    expect(pvpGap - coopGap).toBe(PVP_MAGE_HP);
    expect(mage(pvp).hp).toBe(mage(pvp).maxHp);
  });

  it('a bot with throwing knives throws them at a rival', () => {
    const e = new CoopEngine('T', settings('crucible', { layout: 'ffa', kit: 'class' }, 'P7-THROW'), [R('a', 'warrior'), R('b', 'warrior')]);
    for (const h of Object.values(e.state.heroes)) h.inventory.push({ ...createItemFromTemplate('throwing_knife', `k-${h.id}`), quantity: 5 });
    const knife = createItemFromTemplate('throwing_knife', 'k').color;
    let thrown = 0;
    e.events.subscribe((ev) => { if (ev.type === 'projectile' && ev.color === knife) thrown++; });
    let now = 0;
    for (let t = 0; t < 400 && !thrown && e.state.status === 'playing'; t++) e.tickBots({ now: (now += 1000), force: true });
    expect(thrown).toBeGreaterThan(0);
  });

  it('2v2 Relic Rush bots carry treasure out on the seeds where they used to brawl empty-handed', () => {
    for (const seed of ['RRC-0', 'RRC-2']) {
      const e = new CoopEngine('RRB', settings('relic_rush', { layout: 'teams', matchTurns: 220 }, seed), [R('a', 'warrior'), R('b', 'mage'), R('c', 'huntress'), R('d', 'cleric')]);
      let now = 0;
      for (let t = 0; t < 3000 && e.state.status === 'playing'; t++) e.tickBots({ now: (now += 1000), force: true });
      const out = e.state.match!.relics.filter((r) => r.extracted).length;
      expect(out, seed).toBeGreaterThan(0);
    }
  }, 120_000);
});
