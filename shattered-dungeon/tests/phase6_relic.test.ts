/**
 * Phase 6, stage 7: Relic Rush — a validated fair hunt on one shared floor: relics of different value and risk,
 * extraction gates (sealed at first), respawns, gate wards against camping, escalating waves, a turn limit,
 * treasure-only scoring, and no relic information beyond what a team has seen.
 */
import { describe, expect, it } from 'vitest';
import { CoopEngine, type CoopRosterEntry } from '../src/core/coopEngine';
import { filterStateFor } from '../src/core/competitive';
import { generateFloor } from '../src/core/dungeon';
import { bfs } from '../src/core/arena';
import { GATE_LINGER_TURNS, GATE_OPEN_TURN, planRelicRush, RELIC_RESPAWN_TURNS, RELIC_WAVE_EVERY } from '../src/core/relicRush';
import { hashSeed } from '../src/core/rng';
import type { CompSettings, CoopRoomSettings } from '../src/core/coopTypes';
import { TileType } from '../src/core/types';

function settings(comp: Partial<CompSettings> = {}, seed = 'P6-RELIC'): CoopRoomSettings {
  return {
    seed,
    difficulty: 'normal',
    maxPlayers: 4,
    maxDepth: 25,
    hardcore: false,
    lootMode: 'free_for_all',
    turnTimerSec: 20,
    isPublic: false,
    roomName: 'Relic',
    mode: 'relic_rush',
    comp: comp as CompSettings,
  };
}
const R = (id: string, cls: CoopRosterEntry['heroClass'], o: Partial<CoopRosterEntry> = {}): CoopRosterEntry => ({ playerId: id, name: id, heroClass: cls, ...o });
const DUO = [R('a', 'warrior'), R('b', 'rogue')];

/** Move a hero onto a tile directly (test setup), and let the engine see it. */
function put(eng: CoopEngine, id: string, x: number, y: number) {
  const h = eng.state.heroes[id];
  h.x = x;
  h.y = y;
  eng.recomputeAllFOV();
}
/** Advance world time n turns with everyone waiting (exploration). */
function waitTurns(eng: CoopEngine, n: number) {
  for (let i = 0; i < n; i++) for (const id of eng.state.heroOrder) if (!eng.state.heroes[id].dead) eng.handlePlayerCommand(id, { type: 'wait' }, { confirm: true, expectedTurnId: eng.state.turnId });
}
function stepOnto(eng: CoopEngine, id: string, x: number, y: number) {
  const f = eng.getFloor();
  f.enemies = []; // keep the tests about relics, not monsters
  const open = (t?: { type: TileType }) => !!t && [TileType.Floor, TileType.Grass, TileType.HighGrass, TileType.Embers, TileType.DoorOpen].includes(t.type);
  const others = eng.state.heroOrder.filter((o) => o !== id).map((o) => eng.state.heroes[o]);
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
    const nx = x + dx;
    const ny = y + dy;
    if (!open(f.tiles[ny * f.width + nx]) || others.some((o) => o.x === nx && o.y === ny)) continue;
    if (dx && dy && (!open(f.tiles[y * f.width + nx]) || !open(f.tiles[ny * f.width + x]))) continue;
    put(eng, id, nx, ny);
    return eng.handlePlayerCommand(id, { type: 'move', dx: -dx, dy: -dy }, { confirm: true, expectedTurnId: eng.state.turnId });
  }
  throw new Error('no open side');
}

describe('Relic Rush: fair generation', () => {
  it('plans fair hunts for 2, 3 and 4 teams across seeds (starts apart and clear, gates reachable, treasure even)', () => {
    for (const tc of [2, 3, 4]) {
      for (let s = 0; s < 6; s++) {
        let plan = null;
        let floor = null;
        for (let a = 0; a < 24 && !plan; a++) {
          let n = 1;
          floor = generateFloor(1, (hashSeed(`V${s}`) ^ hashSeed(`rush-${a}`)) >>> 0, 'normal', () => `c${n++}`, 25, false, 4);
          plan = planRelicRush(floor, tc, `V${s}`);
        }
        expect(plan, `teams ${tc} seed ${s}`).toBeTruthy();
        const p = plan!;
        expect(p.spawns).toHaveLength(tc);
        expect(p.reachRatio).toBeGreaterThanOrEqual(0.8);
        expect(p.relics.length).toBeGreaterThanOrEqual(4 + 2 * tc - 2);
        expect(p.relics.filter((r) => r.value === 6)).toHaveLength(1);
        const D = p.spawns.map((sp) => bfs(floor!, sp));
        for (let i = 0; i < tc; i++) for (let j = i + 1; j < tc; j++) expect(D[i][p.spawns[j].y * floor!.width + p.spawns[j].x]).toBeGreaterThanOrEqual(12);
        for (const g of p.gates) for (const d of D) expect(d[g.y * floor!.width + g.x]).toBeGreaterThan(0);
        for (const r of p.relics) for (const d of D) expect(d[r.y * floor!.width + r.x]).toBeGreaterThan(0);
      }
    }
  }, 30_000);

  it('starts each team in its own start room with no foes near and no stairs on the floor', () => {
    const eng = new CoopEngine('RR1', settings({ layout: 'ffa' }), [R('a', 'warrior'), R('b', 'rogue'), R('c', 'mage')]);
    const m = eng.state.match!;
    const f = eng.getFloor();
    expect(Object.keys(m.spawns!)).toHaveLength(3);
    expect(m.extracts.length).toBeGreaterThanOrEqual(1);
    expect(m.extracts.every((g) => !g.open)).toBe(true);
    expect(f.tiles.some((t) => t.type === TileType.StairsDown || t.type === TileType.StairsUp)).toBe(false);
    for (const id of eng.state.heroOrder) {
      const h = eng.state.heroes[id];
      expect(f.enemies.some((e) => !e.isAlly && Math.max(Math.abs(e.x - h.x), Math.abs(e.y - h.y)) <= 4)).toBe(false);
    }
  });
});

describe('Relic Rush: play', () => {
  it('picks up a relic by stepping on it; the gate is sealed at first, then carrying it out scores it once', () => {
    const eng = new CoopEngine('RR2', settings({ layout: 'ffa' }), DUO);
    const m = eng.state.match!;
    const relic = m.relics.find((r) => r.value === 1)!;
    expect(stepOnto(eng, 'a', relic.x, relic.y).ok).toBe(true);
    expect(relic.carrierId).toBe('a');
    expect(m.stats.a.relicsFound).toBe(1);
    const gate = m.extracts[0];
    expect(stepOnto(eng, 'a', gate.x, gate.y).ok).toBe(true);
    expect(relic.extracted).toBeFalsy(); // sealed
    waitTurns(eng, GATE_OPEN_TURN + 1);
    expect(gate.open).toBe(true);
    expect(eng.handlePlayerCommand('a', { type: 'extract' }).ok).toBe(true);
    expect(relic.extracted).toBe(true);
    const team = m.teams.find((t) => t.id === eng.state.heroes.a.team)!;
    expect(team.score).toBe(1);
    expect(m.stats.a.relicValueExtracted).toBe(1);
    expect(eng.handlePlayerCommand('a', { type: 'extract' }).ok).toBe(false);
    expect(team.score).toBe(1);
  });

  it('a big prize makes its bearer visible to every team; a small one does not', () => {
    const eng = new CoopEngine('RR3', settings({ layout: 'ffa' }), DUO);
    const m = eng.state.match!;
    const a = eng.state.heroes.a;
    const small = m.relics.find((r) => r.value === 1)!;
    stepOnto(eng, 'a', small.x, small.y);
    eng.recomputeAllFOV();
    const bTeam = eng.state.heroes.b.team!;
    const farFromB = () => Math.max(Math.abs(a.x - eng.state.heroes.b.x), Math.abs(a.y - eng.state.heroes.b.y)) > 12;
    if (farFromB()) expect(m.seen!.a).not.toContain(bTeam);
    const heart = m.relics.find((r) => r.value === 6)!;
    stepOnto(eng, 'a', heart.x, heart.y);
    eng.recomputeAllFOV();
    expect(m.seen!.a).toContain(bTeam);
    expect(filterStateFor(eng.state, { playerId: 'b' }).heroes.a).toBeTruthy();
  });

  it('a team remembers a relic where it saw it; one taken out of its sight still shows there until it looks again', () => {
    const eng = new CoopEngine('RR4', settings({ layout: 'ffa' }), DUO);
    const m = eng.state.match!;
    const f = eng.getFloor();
    const relic = m.relics.find((r) => r.value === 1)!;
    const bTeam = eng.state.heroes.b.team!;
    // b has never seen it: not in b's copy
    expect(filterStateFor(eng.state, { playerId: 'b' }).match!.relics.some((r) => r.id === relic.id)).toBe(false);
    // b sees it (stand next to it), then walks away
    stepOnto(eng, 'b', relic.x, relic.y); // walks onto it…
    relic.carrierId = undefined; // …test setup: put it back down where b stands and let b see it
    eng.state.heroes.b.relics = [];
    eng.recomputeAllFOV();
    expect(m.relicMemory![bTeam][relic.id]).toBe(relic.y * f.width + relic.x);
    const spB = m.spawns![bTeam];
    put(eng, 'b', spB.x, spB.y);
    // a takes it, unseen by b
    stepOnto(eng, 'a', relic.x, relic.y);
    expect(relic.carrierId).toBe('a');
    const vb = filterStateFor(eng.state, { playerId: 'b' });
    const seenB = vb.match!.relics.find((r) => r.id === relic.id);
    if (!m.seen!.a.includes(bTeam)) {
      expect(seenB).toBeTruthy();
      expect(seenB!.carrierId).toBeUndefined();
      expect([seenB!.x, seenB!.y]).toEqual([relic.x, relic.y]);
    }
  });

  it('a fallen hero drops their relics and walks back in at their start after a while', () => {
    const eng = new CoopEngine('RR5', settings({ layout: 'ffa', revive: 'out' }), DUO);
    const m = eng.state.match!;
    const relic = m.relics.find((r) => r.value === 1)!;
    stepOnto(eng, 'a', relic.x, relic.y);
    const a = eng.state.heroes.a;
    const at = { x: a.x, y: a.y };
    (eng as any).damageHero(a, 999, 'test');
    expect(a.eliminated).toBe(true);
    expect(relic.carrierId).toBeUndefined();
    expect([relic.x, relic.y]).toEqual([at.x, at.y]);
    expect(eng.state.status).toBe('playing');
    waitTurns(eng, RELIC_RESPAWN_TURNS + 2);
    expect(a.dead).toBe(false);
    expect(a.eliminated).toBe(false);
    const sp = m.spawns![a.team!];
    expect(Math.max(Math.abs(a.x - sp.x), Math.abs(a.y - sp.y))).toBeLessThanOrEqual(3);
  });

  it('gate wards burn a hero idling at a gate empty-handed; foes pour in on schedule', () => {
    const eng = new CoopEngine('RR6', settings({ layout: 'ffa', matchTurns: 400 }), DUO);
    const m = eng.state.match!;
    waitTurns(eng, GATE_OPEN_TURN + 1);
    const g = m.extracts[0];
    put(eng, 'a', g.x, g.y);
    const hp0 = eng.state.heroes.a.hp;
    waitTurns(eng, GATE_LINGER_TURNS + 2);
    expect(eng.state.heroes.a.hp).toBeLessThan(hp0);
    const before = eng.getFloor().enemies.length;
    const sp = m.spawns![eng.state.heroes.a.team!];
    put(eng, 'a', sp.x, sp.y);
    waitTurns(eng, RELIC_WAVE_EVERY);
    expect(m.waves).toBeGreaterThanOrEqual(1);
    expect(eng.getFloor().enemies.length).toBeGreaterThan(before - 1);
  });

  it('time decides by treasure carried out; carrying everything out ends it at once', () => {
    const eng = new CoopEngine('RR7', settings({ layout: 'ffa', matchTurns: 60 }), DUO);
    const m = eng.state.match!;
    const bTeam = eng.state.heroes.b.team!;
    m.teams.find((t) => t.id === bTeam)!.score = 3;
    waitTurns(eng, 70);
    expect(m.winnerTeam).toBe(bTeam);
    expect(m.endReason).toMatch(/Time/);

    const e2 = new CoopEngine('RR8', settings({ layout: 'ffa' }), DUO);
    const m2 = e2.state.match!;
    for (const r of m2.relics) {
      r.extracted = true;
      r.extractedBy = 0;
    }
    m2.teams[0].score = 10;
    waitTurns(e2, 1);
    expect(m2.winnerTeam).toBe(0);
  });

  it('all-bot hunts (1v1, 2v2, 3-way) end at the limit with treasure carried out and no stalls', () => {
    const rosters: [CoopRosterEntry[], Partial<CompSettings>][] = [
      [[R('a', 'warrior', { isBot: true }), R('b', 'rogue', { isBot: true })], { layout: 'ffa', matchTurns: 220 }],
      [[R('a', 'warrior', { isBot: true }), R('b', 'mage', { isBot: true }), R('c', 'huntress', { isBot: true }), R('d', 'cleric', { isBot: true })], { layout: 'teams', matchTurns: 220 }],
      [[R('a', 'duelist', { isBot: true }), R('b', 'rogue', { isBot: true }), R('c', 'warrior', { isBot: true })], { layout: 'ffa', matchTurns: 220, botSkill: 'veteran' }],
    ];
    for (const [roster, comp] of rosters) {
      // several dungeons: any one can be a hard draw, so every match must end, and most must carry something out
      let paid = 0;
      for (let s = 0; s < 4; s++) {
        const eng = new CoopEngine('RRB', settings(comp, `RRB-${roster.length}-${comp.layout}-${s}`), roster);
        let now = 0;
        for (let t = 0; t < 3000 && eng.state.status === 'playing'; t++) eng.tickBots({ now: (now += 1000), force: true });
        const m = eng.state.match!;
        expect(m.winnerTeam, JSON.stringify(m.teams.map((t) => t.score))).not.toBeNull();
        const out = m.relics.filter((r) => r.extracted).length;
        console.log('relic bots', roster.length, comp.layout, s, 'turn', eng.state.turnId, 'scores', m.teams.map((t) => t.score).join('/'), 'out', out, '/', m.relics.length, m.endReason);
        if (out > 0) paid++;
      }
      expect(paid).toBeGreaterThanOrEqual(3);
    }
  }, 240_000);
});

