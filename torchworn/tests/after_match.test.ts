import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { CoopRoomManager } from '../server/roomManager';

/** After a match ends: the host rematches or goes back to the lobby (the lobby used to hide every action once 'over'). */

const dirs: string[] = [];
const manager = () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'spd-after-'));
  dirs.push(d);
  return new CoopRoomManager(d);
};
afterEach(() => {
  while (dirs.length) fs.rmSync(dirs.pop()!, { recursive: true, force: true });
});

function finishedRoom() {
  const m = manager();
  const room = m.createRoom('s-host', 'host', 'Hana', { mode: 'crucible' } as never);
  m.joinRoom(room.code, 's-guest', 'guest', 'Gus', false);
  m.setPlayerReady(room, 'guest', true);
  m.startGame(room, 'host');
  room.phase = 'over';
  return { m, room };
}

describe('after a match', () => {
  it('rematch: same roster and rules on a fresh seed, straight back to playing', () => {
    const { m, room } = finishedRoom();
    const seed = room.settings.seed;
    const mode = room.settings.mode;
    const packet = m.afterMatch(room, 'host', 'rematch');
    expect(packet).not.toBeNull();
    expect(room.phase).toBe('playing');
    expect(room.settings.seed).not.toBe(seed);
    expect(room.settings.mode).toBe(mode);
    expect(Object.keys(packet!.state.heroes).sort()).toEqual(['guest', 'host']);
  });

  it('lobby: back to the lobby with ready cleared, so classes, teams and the mode can change', () => {
    const { m, room } = finishedRoom();
    expect(m.afterMatch(room, 'host', 'lobby')).toBeNull();
    expect(room.phase).toBe('lobby');
    expect(room.engine).toBeNull();
    expect(room.players.get('guest')?.ready).toBe(false);
    expect(m.getLobbyState(room).phase).toBe('lobby');
    m.startGame(room, 'host');
    expect(room.phase).toBe('playing');
  });

  it('only the host, and only once the match is over', () => {
    const { m, room } = finishedRoom();
    expect(() => m.afterMatch(room, 'guest', 'rematch')).toThrow(/host/);
    room.phase = 'playing';
    expect(() => m.afterMatch(room, 'host', 'rematch')).toThrow(/still being played/);
  });

  it('Game Night: a newer game number restarts a finished match even on the same (daily) seed', () => {
    const m = manager();
    const match = {
      code: 'GNDAY',
      seed: 'DAILY-SEED',
      difficulty: 'normal' as const,
      maxDepth: 10,
      mode: 'crucible',
      roster: [
        { playerId: 'a', name: 'Ann', heroClass: 'warrior' as const },
        { playerId: 'b', name: 'Bo', heroClass: 'mage' as const, isBot: true },
      ],
      myPlayerId: 'a',
      myName: 'Ann',
      matchNo: 3,
    };
    const { room } = m.ensureGameNightMatch('s1', match);
    const seatToken = m.seatToken(room, 'a');
    room.phase = 'over';
    // a reload during the results keeps the finished match
    expect(m.ensureGameNightMatch('s2', { ...match, seatToken }).room).toBe(room);
    // the rematch (game 4) gets a new one
    const { room: next } = m.ensureGameNightMatch('s3', { ...match, seatToken, matchNo: 4 });
    expect(next).not.toBe(room);
    expect(next.phase).toBe('playing');
  });
});

describe('after a won expedition', () => {
  const won = (maxDepth: number) => {
    const m = manager();
    const room = m.createRoom('s-host', 'host', 'Hana', { maxDepth } as never);
    m.joinRoom(room.code, 's-guest', 'guest', 'Gus', false);
    m.setPlayerReady(room, 'guest', true);
    m.startGame(room, 'host');
    Object.assign(room.engine!.state.settings, { maxDepth }); // a room offers fewer lengths than an engine knows
    room.engine!.state.status = 'victory';
    room.phase = 'over';
    return { m, room };
  };
  it('either player takes the party on below floor 25, and the room plays again', () => {
    const { m, room } = won(25);
    expect(m.handleCommand(room, 'guest', { type: 'wait' }).ok).toBe(false);
    expect(m.handleCommand(room, 'guest', { type: 'continue_endless' }).ok).toBe(true);
    expect(room.phase).toBe('playing');
    expect(room.engine!.state.currentDepth).toBe(26);
    expect(m.handleCommand(room, 'host', { type: 'continue_endless' }).ok).toBe(false);
  });
  it('a short run ends where it ends', () => {
    const { m, room } = won(10);
    expect(m.handleCommand(room, 'host', { type: 'continue_endless' }).ok).toBe(false);
    expect(room.phase).toBe('over');
  });
});
