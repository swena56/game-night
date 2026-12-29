/**
 * Phase 6, stage 6: Race to the Depths — every party delves its own copy of the same seeded dungeon, sees only its
 * own copy plus public progress, and the race is settled once (first to clear, or fewest turns).
 */
import { COOP_PROTOCOL } from '../src/core/coopProtocol';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { io as ioClient } from 'socket.io-client';
import type { CoopRosterEntry } from '../src/core/coopEngine';
import type { CompSettings, CoopGameState, CoopRoomSettings } from '../src/core/coopTypes';
import { createEngine, engineFromState } from '../src/core/matchEngine';
import { RaceEngine, raceEventsFor, raceViewFor } from '../src/core/race';
import { createCoopServer } from '../server/index';

function settings(comp: Partial<CompSettings> = {}, seed = 'P6-RACE'): CoopRoomSettings {
  return {
    seed,
    difficulty: 'normal',
    maxPlayers: 4,
    maxDepth: 25,
    hardcore: true,
    lootMode: 'free_for_all',
    turnTimerSec: 20,
    isPublic: false,
    roomName: 'Race',
    mode: 'race',
    comp: comp as CompSettings,
  };
}

const R = (id: string, cls: CoopRosterEntry['heroClass'], o: Partial<CoopRosterEntry> = {}): CoopRosterEntry => ({
  playerId: id,
  name: id,
  heroClass: cls,
  ...o,
});

function floorSig(s: CoopGameState): string {
  const f = s.floors[1];
  return JSON.stringify({
    tiles: f.tiles.map((t) => t.type),
    enemies: f.enemies.map((e) => `${e.kind}@${e.x},${e.y}`).sort(),
    items: f.groundItems.map((g) => `${g.item.name}@${g.x},${g.y}`).sort(),
    exit: f.exit,
  });
}

describe('Phase 6: Race to the Depths', () => {
  it('runs one copy per party, all from the same seed and scaled alike (even with uneven sides)', () => {
    const eng = createEngine('RACE1', settings({ layout: 'teams' }), [R('a', 'warrior'), R('b', 'mage'), R('c', 'rogue', { team: 1 })]);
    expect(eng).toBeInstanceOf(RaceEngine);
    const race = eng as RaceEngine;
    expect(race.lanes).toHaveLength(2);
    expect(floorSig(race.lanes[0].state)).toBe(floorSig(race.lanes[1].state));
    // a copy holds only its own party, in co-op rules, capped at the race's floors, never hardcore
    const l0 = race.lanes[0].state;
    expect(l0.settings.mode).toBe('coop');
    expect(l0.settings.maxDepth).toBe(3);
    expect(l0.settings.hardcore).toBe(false);
    expect(race.state.match!.mode).toBe('race');
    expect(race.state.heroOrder.sort()).toEqual(['a', 'b', 'c']);
  });

  it('a player is sent only their own copy and the public scoreboard — no other party, map or RNG', () => {
    const race = createEngine('RACE2', settings({ layout: 'ffa' }), [R('a', 'warrior'), R('b', 'huntress')]) as RaceEngine;
    race.handlePlayerCommand('a', { type: 'wait' });
    const full = race.exportState();
    const va = raceViewFor(full, 'a');
    const vb = raceViewFor(full, 'b');
    expect(Object.keys(va.heroes)).toEqual(['a']);
    expect(Object.keys(vb.heroes)).toEqual(['b']);
    expect(va.raceLanes).toBeUndefined();
    expect(va.rngState).toBe(0);
    expect(va.match!.teams).toHaveLength(2);
    // (the scoreboard names every hero — the lobby did too — but nothing else of b's run is in a's copy)
    expect(JSON.stringify({ ...va, match: undefined })).not.toContain('"b"');
    // events too
    const evs = race.drainEvents();
    for (const e of raceEventsFor(evs, full, 'b')) expect(JSON.stringify(e)).not.toContain('"a"');
  });

  it('does not expose a race lane to a team-only outside spectator', () => {
    const race = createEngine('RACESPEC', settings({ layout: 'ffa', spectate: 'team' }), [R('a', 'warrior'), R('b', 'huntress')]) as RaceEngine;
    const full = race.exportState();
    const view = raceViewFor(full, null);
    expect(view.heroOrder).toEqual([]);
    expect(view.floors).toEqual({});
    expect(raceEventsFor(race.drainEvents(), full, null)).toEqual([]);
    const open = createEngine('RACEOPEN', settings({ layout: 'ffa', spectate: 'open' }), [R('a', 'warrior'), R('b', 'huntress')]) as RaceEngine;
    expect(raceViewFor(open.exportState(), null).heroOrder).toContain('a');
  });

  it('a move happens only in the mover’s copy', () => {
    const race = createEngine('RACE3', settings({ layout: 'ffa' }), [R('a', 'warrior'), R('b', 'warrior')]) as RaceEngine;
    const b0 = JSON.stringify(race.lanes[1].state.heroes.b);
    const t0 = race.lanes[1].state.turnId;
    for (let i = 0; i < 4; i++) race.handlePlayerCommand('a', { type: 'wait' });
    expect(race.lanes[0].state.turnId).toBeGreaterThan(0);
    expect(race.lanes[1].state.turnId).toBe(t0);
    expect(JSON.stringify(race.lanes[1].state.heroes.b)).toBe(b0);
  });

  it('first to clear wins, decided once; the others can no longer act', () => {
    const race = createEngine('RACE4', settings({ layout: 'ffa', raceWin: 'first' }), [R('a', 'warrior'), R('b', 'warrior')]) as RaceEngine;
    race.lanes[1].state.status = 'victory';
    race.tickBots({ now: 1 });
    const m = race.state.match!;
    expect(m.winnerTeam).toBe(1);
    expect(race.state.status).toBe('victory');
    const reason = m.endReason;
    race.lanes[0].state.status = 'victory';
    race.tickBots({ now: 2 });
    expect(m.winnerTeam).toBe(1);
    expect(m.endReason).toBe(reason);
    expect(race.handlePlayerCommand('a', { type: 'wait' }).ok).toBe(false);
  });

  it('fewest turns wins; a party already slower than the best clear is out, a dead heat is a draw', () => {
    const race = createEngine('RACE5', settings({ layout: 'ffa', raceWin: 'turns' }), [R('a', 'warrior'), R('b', 'warrior'), R('c', 'mage')]) as RaceEngine;
    race.lanes[0].state.turnId = 300;
    race.lanes[0].state.status = 'victory';
    race.lanes[1].state.turnId = 120;
    race.tickBots({ now: 1 });
    // a cleared first but c (fewer turns so far) may still beat it; b too
    expect(race.state.match!.winnerTeam).toBeNull();
    race.lanes[1].state.turnId = 250;
    race.lanes[1].state.status = 'victory';
    race.lanes[2].state.turnId = 301; // can no longer beat 250
    race.tickBots({ now: 2 });
    expect(race.state.match!.winnerTeam).toBe(1);

    const tie = createEngine('RACE6', settings({ layout: 'ffa', raceWin: 'turns' }), [R('a', 'warrior'), R('b', 'warrior')]) as RaceEngine;
    for (const l of tie.lanes) {
      l.state.turnId = 200;
      l.state.status = 'victory';
    }
    tie.tickBots({ now: 1 });
    expect(tie.state.match!.winnerTeam).toBe(-1);
  });

  it('when every party falls, the deepest wins; the fallen are ranked out', () => {
    const race = createEngine('RACE7', settings({ layout: 'ffa' }), [R('a', 'warrior'), R('b', 'warrior')]) as RaceEngine;
    race.lanes[0].state.currentDepth = 2;
    race.tickBots({ now: 1 });
    race.lanes[0].state.status = 'dead';
    race.lanes[1].state.status = 'dead';
    race.tickBots({ now: 2 });
    expect(race.state.match!.winnerTeam).toBe(0);
    expect(race.state.match!.outOrder).toEqual(expect.arrayContaining([0, 1]));
  });

  it('a copy whose players all left is given up after a while; a race with no limit still has a turn cap', () => {
    const race = createEngine('RACEA', settings({ layout: 'ffa' }), [R('a', 'warrior'), R('b', 'warrior')]) as RaceEngine;
    expect(race.state.match!.turnLimit).toBe(3 * 350);
    const t0 = Date.now();
    race.setPlayerConnected('b', false);
    race.tickBots({ now: t0 + 1000 });
    race.tickBots({ now: t0 + 60_000 });
    expect(race.state.match!.teams[1].raceStatus).toBe('delving');
    race.tickBots({ now: t0 + 4 * 60_000 });
    expect(race.state.match!.teams[1].raceStatus).toBe('timeout');
    expect(race.state.match!.teams[0].raceStatus).toBe('delving');
  });

  it('a copy left behind mid-fight is given up too, and one whose player comes back is not', () => {
    const race = createEngine('RACEA', settings({ layout: 'ffa' }, 'RACE-LEFT'), [R('a', 'warrior'), R('b', 'warrior')]) as RaceEngine;
    const lane = race.lanes[1];
    const b = lane.state.heroes.b;
    const foe = lane.getFloor().enemies[0];
    foe.aiState = 'hunting';
    foe.minDmg = foe.maxDmg = 0; // a fight that neither side ends
    foe.hp = foe.maxHp = 9999;
    [foe.x, foe.y] = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [b.x + dx, b.y + dy]).find(([x, y]) => lane.getFloor().tiles[y * lane.getFloor().width + x].type === 2) ?? [b.x + 1, b.y];
    lane.recomputeAllFOV();
    lane.updateTurnMode();
    expect(lane.state.turnMode).toBe('combat');
    const t0 = Date.now();
    race.setPlayerConnected('b', false);
    for (let m = 0; m <= 2; m++) race.tickBots({ now: t0 + m * 60_000 });
    race.setPlayerConnected('b', true);
    race.tickBots({ now: t0 + 170_000 });
    race.setPlayerConnected('b', false);
    for (let m = 3; m <= 5; m++) race.tickBots({ now: t0 + m * 60_000 });
    expect(lane.state.turnId).toBeGreaterThan(0); // the engine is still playing the absent hero's turns
    expect(race.state.match!.teams[1].raceStatus).toBe('delving');
    race.tickBots({ now: t0 + 6.5 * 60_000 });
    expect(race.state.match!.teams[1].raceStatus).toBe('timeout');
  });

  it('a saved race restores whole (copies, scoreboard, the finish order)', () => {
    const race = createEngine('RACE8', settings({ layout: 'ffa' }), [R('a', 'warrior'), R('b', 'rogue')]) as RaceEngine;
    for (let i = 0; i < 3; i++) race.handlePlayerCommand('a', { type: 'wait' });
    const saved = JSON.parse(JSON.stringify(race.exportState()));
    const back = engineFromState(saved) as RaceEngine;
    expect(back).toBeInstanceOf(RaceEngine);
    expect(back.lanes[0].state.turnId).toBe(race.lanes[0].state.turnId);
    expect(back.state.match!.teams.map((t) => t.raceStatus)).toEqual(['delving', 'delving']);
    expect(back.handlePlayerCommand('b', { type: 'wait' }).ok).toBe(true);
  });

  it('an all-bot race over 3 floors finishes with one result inside the turn limit', () => {
    const race = createEngine('RACE9', settings({ layout: 'ffa', matchTurns: 400 }, 'RACE-BOTS'), [
      R('a', 'warrior', { isBot: true }),
      R('b', 'huntress', { isBot: true }),
    ]) as RaceEngine;
    let now = 0;
    for (let i = 0; i < 6000 && race.state.match!.winnerTeam === null; i++) race.tickBots({ now: (now += 700), force: true });
    const m = race.state.match!;
    expect(m.winnerTeam).not.toBeNull();
    expect(m.teams.every((t) => t.raceStatus !== 'delving' || m.winnerTeam !== null)).toBe(true);
    expect(Math.max(...m.teams.map((t) => t.depth ?? 1))).toBeGreaterThan(1);
    console.log('bot race:', m.endReason, JSON.stringify(m.teams.map((t) => [t.raceStatus, t.depth, t.turns])));
  }, 120_000);
});

describe('Phase 6: race over the socket server', () => {
  it('each player is sent their own copy; the result endpoint reports the race', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'spd-p6r-'));
    const srv = await createCoopServer({ port: 0, saveDir: tmpDir });
    const url = `http://127.0.0.1:${srv.port}`;
    const c1 = ioClient(url, { transports: ['websocket'], auth: { protocol: COOP_PROTOCOL } });
    const c2 = ioClient(url, { transports: ['websocket'], auth: { protocol: COOP_PROTOCOL } });
    try {
      await Promise.all([new Promise<void>((r) => c1.on('connect', () => r())), new Promise<void>((r) => c2.on('connect', () => r()))]);
      const created: any = await new Promise((r) => c1.emit('create_room', { playerId: 'p1', name: 'Ann', settings: { mode: 'race', comp: { layout: 'ffa' } } }, r));
      expect(created.ok).toBe(true);
      const code = created.lobby.roomCode;
      expect((await new Promise<any>((r) => c2.emit('join_room', { code, playerId: 'p2', name: 'Bo' }, r))).ok).toBe(true);
      const got2 = new Promise<any>((r) => c2.once('state_update', r));
      const started: any = await new Promise((r) => c1.emit('start_game', {}, r));
      expect(started.ok).toBe(true);
      const s1: CoopGameState = started.packet.state;
      const s2: CoopGameState = (await got2).state;
      expect(Object.keys(s1.heroes)).toEqual(['p1']);
      expect(Object.keys(s2.heroes)).toEqual(['p2']);
      expect(s1.raceLanes).toBeUndefined();
      expect(s1.match!.mode).toBe('race');
      // a command reaches the sender's copy only
      const moved: any = await new Promise((r) => c1.emit('command', { command: { type: 'wait' }, confirm: true }, r));
      expect(moved.ok).toBe(true);
      const room = srv.manager.getRoom(code)!;
      const race = room.engine as RaceEngine;
      expect(race.lanes[0].state.turnId).toBeGreaterThan(race.lanes[1].state.turnId);
      race.lanes[1].state.status = 'victory';
      race.tickBots({ now: Date.now() });
      const res = await fetch(`${url}/match/${code}`).then((r) => r.json());
      expect(res.ended).toBe(true);
      expect(res.winnerTeam).toBe(1);
      expect(res.heroes.map((h: any) => h.id).sort()).toEqual(['p1', 'p2']);
    } finally {
      c1.close();
      c2.close();
      await srv.close();
    }
  });
});
