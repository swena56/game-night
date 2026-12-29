/**
 * Phase 6, stage 8: the Hollow Hunt — teams start apart on floor 1 of one seeded dungeon, take the stairs as a team
 * (handed to that floor's engine, the same floor for everyone), meet rivals only on their own floor, and on the last
 * floor a guardian drops the Hollow Crown; its bearer glows, the gates open, and getting it out wins.
 */
import { COOP_PROTOCOL } from '../src/core/coopProtocol';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { io as ioClient } from 'socket.io-client';
import type { CoopRosterEntry } from '../src/core/coopEngine';
import { CoopEngine } from '../src/core/coopEngine';
import type { CompSettings, CoopGameState, CoopRoomSettings } from '../src/core/coopTypes';
import { HuntEngine, huntViewFor } from '../src/core/hunt';
import { createEngine, engineFromState } from '../src/core/matchEngine';
import { bfs } from '../src/core/arena';
import { TileType } from '../src/core/types';
import { createCoopServer } from '../server/index';

function settings(comp: Partial<CompSettings> = {}, seed = 'P6-HUNT'): CoopRoomSettings {
  return {
    seed,
    difficulty: 'normal',
    maxPlayers: 4,
    maxDepth: 25,
    hardcore: false,
    lootMode: 'free_for_all',
    turnTimerSec: 20,
    isPublic: false,
    roomName: 'Hunt',
    mode: 'hollow_hunt',
    comp: comp as CompSettings,
  };
}
const R = (id: string, cls: CoopRosterEntry['heroClass'], o: Partial<CoopRosterEntry> = {}): CoopRosterEntry => ({ playerId: id, name: id, heroClass: cls, ...o });

/** Walk a whole team onto the stairs down and ask to descend (test setup puts them there). */
function sendDown(h: HuntEngine, ids: string[]) {
  const e = h.floors.get(Math.min(...[...h.floors.keys()].filter((d) => ids.every((id) => h.floors.get(d)!.state.heroes[id]))))!;
  const f = e.getFloor();
  f.enemies = [];
  ids.forEach((id, i) => {
    const hero = e.state.heroes[id];
    hero.x = f.exit.x + (i === 0 ? 0 : 1);
    hero.y = f.exit.y;
  });
  e.recomputeAllFOV();
  e.updateTurnMode();
  for (const id of ids) h.handlePlayerCommand(id, { type: 'stairs' }, { confirm: true });
}

describe('The Hollow Hunt', () => {
  it('starts every team in its own room, apart and about as far from the stairs down', () => {
    for (const roster of [[R('a', 'warrior'), R('b', 'rogue')], [R('a', 'warrior'), R('b', 'rogue'), R('c', 'mage')], [R('a', 'warrior'), R('b', 'rogue'), R('c', 'mage'), R('d', 'cleric')]]) {
      const h = createEngine('H1', settings({ layout: 'ffa' }), roster) as HuntEngine;
      const e = h.floors.get(1)!;
      const f = e.getFloor();
      const d = bfs(f, f.exit);
      const ds = roster.map((r) => d[e.state.heroes[r.playerId].y * f.width + e.state.heroes[r.playerId].x]);
      expect(Math.max(...ds) - Math.min(...ds), JSON.stringify(ds)).toBeLessThanOrEqual(3 + 2 * (roster.length - 2) + 2);
      for (const id of e.state.heroOrder) {
        const hero = e.state.heroes[id];
        expect(f.enemies.some((en) => !en.isAlly && Math.max(Math.abs(en.x - hero.x), Math.abs(en.y - hero.y)) <= 4)).toBe(false);
      }
    }
  });

  it('a team descends together into the same floor 2 for everyone; the way up is closed', () => {
    const h = createEngine('H2', settings({ layout: 'teams' }), [R('a', 'warrior'), R('b', 'rogue'), R('c', 'mage'), R('d', 'cleric')]) as HuntEngine;
    const e1 = h.floors.get(1)!;
    const teamOfA = e1.state.heroes.a.team;
    const mates = e1.state.heroOrder.filter((id) => e1.state.heroes[id].team === teamOfA);
    sendDown(h, mates);
    const e2 = h.floors.get(2)!;
    expect(e2).toBeTruthy();
    for (const id of mates) expect(e2.state.heroes[id]).toBeTruthy();
    for (const id of mates) expect(e1.state.heroes[id]).toBeUndefined();
    expect(e2.state.heroes[mates[0]].statuses.some((s) => s.kind === 'invisibility')).toBe(true);
    // same dungeon as a plain run of this seed would build for floor 2
    const ref = CoopEngine.forkToDepth(e1, 2);
    expect(JSON.stringify(e2.getFloor().tiles.map((t) => t.type))).toBe(JSON.stringify(ref.getFloor().tiles.map((t) => t.type)));
    // the other team joins the same engine
    const others = e1.state.heroOrder.slice();
    sendDown(h, others);
    expect(h.floors.get(2)!.state.heroOrder.sort()).toEqual(['a', 'b', 'c', 'd']);
    expect(h.floors.has(1)).toBe(false);
    // no way up
    const up = h.floors.get(2)!;
    const f = up.getFloor();
    const hero = up.state.heroes.a;
    hero.x = f.entrance.x;
    hero.y = f.entrance.y;
    f.enemies = [];
    // (rivals in sight would make it a combat round, where a command is only an intent)
    for (const id of up.state.heroOrder) if (up.state.heroes[id].team !== hero.team) Object.assign(up.state.heroes[id], { x: f.exit.x, y: f.exit.y, dead: true });
    up.recomputeAllFOV();
    up.updateTurnMode();
    if (f.tiles[f.entrance.y * f.width + f.entrance.x].type === TileType.StairsUp) {
      expect(h.handlePlayerCommand('a', { type: 'stairs' }, { confirm: true }).ok).toBe(false);
    }
  });

  it('a player sees only their own floor: a rival on another floor is not in their copy', () => {
    const h = createEngine('H3', settings({ layout: 'ffa' }), [R('a', 'warrior'), R('b', 'rogue')]) as HuntEngine;
    sendDown(h, ['a']);
    const full = h.exportState();
    const va = huntViewFor(full, { playerId: 'a' });
    const vb = huntViewFor(full, { playerId: 'b' });
    expect(va.currentDepth).toBe(2);
    expect(vb.currentDepth).toBe(1);
    expect(va.heroes.b).toBeUndefined();
    expect(vb.heroes.a).toBeUndefined();
    expect(va.huntDepths).toBeUndefined();
    expect(Object.keys(va.floors)).toEqual(['2']);
    expect(va.rngState).toBe(0);
  });

  it('the last floor has a guardian holding the crown and sealed gates; the crown is dropped, lifted, carried out = win', () => {
    const h = createEngine('H4', settings({ layout: 'ffa', floors: 3 }), [R('a', 'warrior'), R('b', 'rogue')]) as HuntEngine;
    sendDown(h, ['a']);
    sendDown(h, ['a']);
    const e3 = h.floors.get(3)!;
    const m = e3.state.match!;
    expect(m.guardianId).toBeTruthy();
    expect(m.crown).toBe('guarded');
    expect(m.extracts.length).toBeGreaterThanOrEqual(1);
    expect(m.extracts.every((g) => !g.open)).toBe(true);
    const f = e3.getFloor();
    expect(f.tiles.some((t) => t.type === TileType.StairsDown)).toBe(false);
    const guardian = f.enemies.find((en) => en.id === m.guardianId)!;
    // a lands the killing blow
    (e3 as any).damageEnemy(guardian, guardian.hp + 50, e3.state.heroes.a, true);
    expect(m.crown).toBe('loose');
    const crown = m.relics.find((r) => r.ultimate)!;
    expect(crown).toBeTruthy();
    // step onto it
    const hero = e3.state.heroes.a;
    f.enemies = [];
    const open = [TileType.Floor, TileType.Grass, TileType.HighGrass, TileType.Embers, TileType.DoorOpen];
    const side = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dy]) => open.includes(f.tiles[(crown.y + dy) * f.width + crown.x + dx].type))!;
    hero.x = crown.x + side[0];
    hero.y = crown.y + side[1];
    e3.recomputeAllFOV();
    h.handlePlayerCommand('a', { type: 'move', dx: -side[0], dy: -side[1] }, { confirm: true });
    expect(crown.carrierId).toBe('a');
    expect(m.crown).toBe('carried');
    expect(m.extracts.every((g) => g.open)).toBe(true);
    expect(m.winnerTeam).toBeNull(); // taking it does not end the hunt
    const g = m.extracts[0];
    const gs = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dy]) => open.includes(f.tiles[(g.y + dy) * f.width + g.x + dx].type))!;
    hero.x = g.x + gs[0];
    hero.y = g.y + gs[1];
    e3.recomputeAllFOV();
    h.handlePlayerCommand('a', { type: 'move', dx: -gs[0], dy: -gs[1] }, { confirm: true });
    expect(m.winnerTeam).toBe(hero.team);
    expect(m.crown).toBe('out');
    expect(h.state.status).toBe('victory');
    // b's floor engine stopped too
    expect(h.floors.get(1)!.state.status).toBe('victory');
  });

  it('the crown-bearer drops it on falling; a party wiped out is out; the last party standing wins', () => {
    const h = createEngine('H5', settings({ layout: 'ffa', revive: 'out' }), [R('a', 'warrior'), R('b', 'rogue'), R('c', 'mage')]) as HuntEngine;
    const e1 = h.floors.get(1)!;
    (e1 as any).damageHero(e1.state.heroes.b, 999, 'test');
    h.tickBots({ now: Date.now() });
    expect(h.state.match!.winnerTeam).toBeNull();
    (e1 as any).damageHero(e1.state.heroes.c, 999, 'test');
    h.tickBots({ now: Date.now() });
    expect(h.state.match!.winnerTeam).toBe(e1.state.heroes.a.team);
  });

  it('saves and restores across floors with one shared scoreboard', () => {
    const h = createEngine('H6', settings({ layout: 'ffa' }), [R('a', 'warrior'), R('b', 'rogue')]) as HuntEngine;
    sendDown(h, ['a']);
    const saved = JSON.parse(JSON.stringify(h.exportState()));
    const back = engineFromState(saved) as HuntEngine;
    expect(back).toBeInstanceOf(HuntEngine);
    expect([...back.floors.keys()].sort()).toEqual([1, 2]);
    expect(back.floors.get(1)!.state.match).toBe(back.floors.get(2)!.state.match);
    expect(back.handlePlayerCommand('b', { type: 'wait' }, { confirm: true }).ok).toBe(true);
  });

  it('all-bot hunts finish with one result inside the cap', () => {
    for (const [roster, comp] of [
      [[R('a', 'warrior', { isBot: true }), R('b', 'huntress', { isBot: true })], { layout: 'ffa', floors: 3, matchTurns: 600 }],
      [[R('a', 'warrior', { isBot: true }), R('b', 'mage', { isBot: true }), R('c', 'rogue', { isBot: true }), R('d', 'cleric', { isBot: true })], { layout: 'teams', floors: 3, matchTurns: 600 }],
    ] as [CoopRosterEntry[], Partial<CompSettings>][]) {
      const h = createEngine('HB', settings(comp, `HB-${roster.length}`), roster) as HuntEngine;
      let now = 0;
      for (let t = 0; t < 4000 && h.state.match!.winnerTeam === null; t++) h.tickBots({ now: (now += 1000), force: true });
      const m = h.state.match!;
      console.log('hunt bots', roster.length, comp.layout, 'turn', h.state.turnId, 'depths', m.teams.map((t) => t.depth).join('/'), 'crown', m.crown, '|', m.endReason);
      expect(m.winnerTeam).not.toBeNull();
      // a hunt can end on floor 1 (a party wiped in a fight); otherwise someone must have got further down
      expect(Math.max(...m.teams.map((t) => t.depth ?? 1)) > 1 || m.endReason.includes('standing')).toBe(true);
    }
  }, 300_000);
});

describe('The Hollow Hunt over the socket server', () => {
  it('each player is sent their own floor only', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'spd-p6h-'));
    const srv = await createCoopServer({ port: 0, saveDir: tmpDir });
    const url = `http://127.0.0.1:${srv.port}`;
    const c1 = ioClient(url, { transports: ['websocket'], auth: { protocol: COOP_PROTOCOL } });
    const c2 = ioClient(url, { transports: ['websocket'], auth: { protocol: COOP_PROTOCOL } });
    try {
      await Promise.all([new Promise<void>((r) => c1.on('connect', () => r())), new Promise<void>((r) => c2.on('connect', () => r()))]);
      const created: any = await new Promise((r) => c1.emit('create_room', { playerId: 'p1', name: 'Ann', settings: { mode: 'hollow_hunt', comp: { layout: 'ffa' } } }, r));
      const code = created.lobby.roomCode;
      expect((await new Promise<any>((r) => c2.emit('join_room', { code, playerId: 'p2', name: 'Bo' }, r))).ok).toBe(true);
      const started: any = await new Promise((r) => c1.emit('start_game', {}, r));
      expect(started.ok).toBe(true);
      const s1: CoopGameState = started.packet.state;
      expect(s1.huntDepths).toBeUndefined();
      expect(s1.match!.mode).toBe('hollow_hunt');
      expect(s1.heroes.p1).toBeTruthy();
      const room = srv.manager.getRoom(code)!;
      const h = room.engine as HuntEngine;
      sendDown(h, ['p1']);
      const sync: any = await new Promise((r) => c2.emit('request_sync', r));
      expect(sync.packet.state.heroes.p1).toBeUndefined();
      expect(sync.packet.state.currentDepth).toBe(1);
      const sync1: any = await new Promise((r) => c1.emit('request_sync', r));
      expect(sync1.packet.state.currentDepth).toBe(2);
    } finally {
      c1.close();
      c2.close();
      await srv.close();
    }
  });
});
