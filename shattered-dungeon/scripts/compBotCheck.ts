/**
 * Phase 7 weak-point check for competitive bots: 2v2 Relic Rush extraction and Hollow Hunt depth over N seeds.
 * Usage: npx tsx scripts/compBotCheck.ts [seeds=6] [relic|hunt|both]
 */
import { CoopEngine, type CoopRosterEntry } from '../src/core/coopEngine';
import type { CompSettings, CoopRoomSettings } from '../src/core/coopTypes';
import type { HuntEngine } from '../src/core/hunt';
import { createEngine } from '../src/core/matchEngine';
import type { HeroClass } from '../src/core/types';

const n = Number(process.argv[2] ?? 6);
const which = process.argv[3] ?? 'both';
const R = (id: string, c: HeroClass): CoopRosterEntry => ({ playerId: id, name: id, heroClass: c, isBot: true });
function settings(mode: CoopRoomSettings['mode'], comp: Partial<CompSettings>, seed: string): CoopRoomSettings {
  return { seed, difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 20, isPublic: false, roomName: 'Chk', mode, comp: comp as CompSettings };
}
const team4 = [R('a', 'warrior'), R('b', 'mage'), R('c', 'huntress'), R('d', 'cleric')];
if (which !== 'hunt') {
  let games = 0, withOut = 0, outTotal = 0, relicTotal = 0;
  for (let s = 0; s < n; s++) {
    const e = new CoopEngine('RRB', settings('relic_rush', { layout: 'teams', matchTurns: 220 }, `RRC-${s}`), team4);
    let now = 0;
    for (let t = 0; t < 3000 && e.state.status === 'playing'; t++) e.tickBots({ now: (now += 1000), force: true });
    const m = e.state.match!;
    const out = m.relics.filter((r) => r.extracted).length;
    games++; if (out > 0) withOut++; outTotal += out; relicTotal += m.relics.length;
    console.log('relic 2v2', `RRC-${s}`, 'turn', e.state.turnId, 'scores', m.teams.map((t) => t.score).join('/'), 'out', out, '/', m.relics.length, m.endReason);
  }
  console.log(`relic 2v2: ${withOut}/${games} games carried treasure out; ${outTotal}/${relicTotal} relics`);
}
if (which !== 'relic') {
  let floor1 = 0;
  for (let s = 0; s < n; s++) for (const roster of [[R('a', 'warrior'), R('b', 'huntress')], team4]) {
    const h = createEngine('HB', settings('hollow_hunt', { layout: roster.length === 2 ? 'ffa' : 'teams', floors: 3, matchTurns: Number(process.env.HUNT_TURNS ?? 600) }, `HBC-${s}`), roster) as HuntEngine;
    let now = 0;
    for (let t = 0; t < Number(process.env.HUNT_TICKS ?? 4000) && h.state.match!.winnerTeam === null; t++) h.tickBots({ now: (now += 1000), force: true });
    const m = h.state.match!;
    const deepest = Math.max(...m.teams.map((t) => t.depth ?? 1));
    if (deepest <= 1) floor1++;
    console.log('hunt', roster.length, `HBC-${s}`, 'turn', h.state.turnId, 'depths', m.teams.map((t) => t.depth).join('/'), 'crown', m.crown, '|', m.endReason);
  }
  console.log(`hunt: ${floor1}/${n * 2} ended with nobody past floor 1`);
}
