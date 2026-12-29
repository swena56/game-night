/**
 * PvP duel matrix for the phase 7 weak-point audit: every class pair in the Crucible, both sides, N seeds.
 * Usage: npx tsx scripts/pvpMatrix.ts [seeds=6]
 */
import { CoopEngine, type CoopRosterEntry } from '../src/core/coopEngine';
import type { CompSettings, CoopRoomSettings } from '../src/core/coopTypes';
import type { HeroClass } from '../src/core/types';

const CLASSES: HeroClass[] = ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'];
const n = Number(process.argv[2] ?? 6);
function settings(seed: string): CoopRoomSettings {
  return { seed, difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 20, isPublic: false, roomName: 'Bal', mode: 'crucible', comp: { layout: 'ffa', botSkill: 'skilled' } as CompSettings };
}
const pair: Record<string, [number, number]> = {};
for (let i = 0; i < CLASSES.length; i++) for (let j = i + 1; j < CLASSES.length; j++) {
  const only = process.env.ONLY; if (only && CLASSES[i] !== only && CLASSES[j] !== only) continue;
  const key = `${CLASSES[i]}-${CLASSES[j]}`; pair[key] = [0, 0];
  for (let s = 0; s < n; s++) for (const swap of [false, true]) {
    const p = swap ? [CLASSES[j], CLASSES[i]] : [CLASSES[i], CLASSES[j]];
    const roster: CoopRosterEntry[] = p.map((c, x) => ({ playerId: `p${x}`, name: c, heroClass: c, isBot: true }));
    const e = new CoopEngine('BAL', settings(`MX-${s}`), roster);
    let now = 0;
    for (let t = 0; t < 3000 && e.state.match!.winnerTeam === null; t++) e.tickBots({ now: (now += 1000), force: true });
    const w = e.state.match!.winnerTeam;
    if (w !== null && w >= 0) {
      const winner = e.state.heroOrder.map((id) => e.state.heroes[id]).find((h) => h.team === w)!;
      pair[key][winner.heroClass === CLASSES[i] ? 0 : 1]++;
    }
  }
}
for (const [k, [a, b]] of Object.entries(pair)) console.log(k.padEnd(20), `${a}-${b}`);
