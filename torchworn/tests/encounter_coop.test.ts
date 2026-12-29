import { describe, expect, it } from 'vitest';
import { wayOut } from '../src/core/bossMarks';
import { BOSS_ATTACKS } from '../src/core/bossScripts';
import { arenaTiles } from '../src/core/encounterShapes';
import { CoopEngine } from '../src/core/coopEngine';
import { generateFloor } from '../src/core/dungeon';
import { chebyshev } from '../src/core/fov';

/** Guardians in co-op: the same rules on the host, for every hero at once, and the same fight every time. */
function party(depth: number) {
  const coop = new CoopEngine('ENC', { seed: 'ENC', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Enc' }, [
    { playerId: 'p1', name: 'Ann', heroClass: 'warrior' },
    { playerId: 'p2', name: 'Bo', heroClass: 'rogue' },
  ]);
  let n = 0;
  const floor = coop.getFloor();
  Object.assign(floor, generateFloor(depth, 77, 'normal', () => `f${n++}`), { depth });
  const boss = floor.enemies.find((e) => e.isBoss)!;
  floor.enemies = [boss];
  Object.assign(boss, { aiState: 'hunting', alerted: true });
  const heroes = Object.values(coop.state.heroes);
  const near = arenaTiles(floor).filter((p) => chebyshev(p.x, p.y, boss.x, boss.y) === 2);
  heroes.forEach((h, i) => Object.assign(h, { ...near[i * 3], hp: 700, maxHp: 700 }));
  (coop as unknown as { scheduler: { add: (id: string, t: number) => void; has: (id: string) => boolean } }).scheduler.add(boss.id, coop.state.time + 1);
  return { coop, floor, boss, heroes };
}

function play(depth: number, turns: number) {
  const { coop, floor, boss, heroes } = party(depth);
  const track: string[] = [];
  const hits: string[] = [];
  let seen = 0;
  coop.events.subscribe((e) => {
    if (e.type === 'damage' && heroes.some((h) => h.id === e.targetId)) hits.push(e.source);
    if (e.type === 'boss_telegraph' && e.stage === 1) seen++;
  });
  // two players split up rather than make for the same tile, and a move still waiting for the other's turn keeps its claim
  let queued: { x: number; y: number }[] = [];
  for (let t = 0; t < turns && boss.hp > 0; t++) {
    const claimed = queued;
    queued = [];
    for (const h of heroes) {
      const marks = boss.windup?.tiles ?? [];
      const way = marks.some((p) => p.x === h.x && p.y === h.y) ? wayOut(floor, h, [...marks, ...claimed]) : [];
      claimed.push(way?.at(-1) ?? { x: h.x, y: h.y });
      if (way?.length) {
        const r = coop.handlePlayerCommand(h.id, { type: 'move', dx: way[0].x - h.x, dy: way[0].y - h.y });
        if (r.ok && !(r as { resolved?: boolean }).resolved) queued.push(way[0]);
      }
      else coop.handlePlayerCommand(h.id, { type: 'wait' });
    }
    track.push(`${boss.x},${boss.y},${boss.windup?.moveId}:${boss.windup?.turns},${heroes.map((h) => h.hp)}`);
  }
  return { track, hits, seen };
}

describe('guardians in co-op', () => {
  it.each([5, 10, 15, 20, 25])('floor %i: warns, plays out the same twice, and a party that walks off is rarely caught', (depth) => {
    const a = play(depth, 60);
    expect(a.seen).toBeGreaterThan(1);
    expect(play(depth, 60).track).toEqual(a.track);
    const names = Object.values(BOSS_ATTACKS).flatMap((m) => [m.name.toLowerCase(), ...(m.effects ?? []).flatMap((e) => (e.k === 'strike' && e.label ? [e.label] : []))]);
    // the scripted pair sometimes makes for the same tile and one is left on the marks (traced: the warning was long enough)
    expect(a.hits.filter((h) => names.some((x) => h.includes(`(${x})`))).length).toBeLessThanOrEqual(2);
  });
});
