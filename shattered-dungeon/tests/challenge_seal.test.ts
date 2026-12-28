import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { generateFloor, sealChallengeRoom, unsealChallengeRooms } from '../src/core/dungeon';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { DIRS_4, TileType, type ChallengeRoomData, type DungeonFloor, type SimEvent } from '../src/core/types';

/** BFS from the entrance where rune seals block (the hero can't walk through them without accepting). */
function reachableWithSealsBlocking(f: DungeonFloor): Set<number> {
  const seen = new Set<number>([f.entrance.y * f.width + f.entrance.x]);
  const q = [f.entrance.y * f.width + f.entrance.x];
  while (q.length) {
    const i = q.shift()!;
    for (const d of DIRS_4) {
      const x = (i % f.width) + d.dx;
      const y = Math.floor(i / f.width) + d.dy;
      if (x < 0 || y < 0 || x >= f.width || y >= f.height) continue;
      const n = y * f.width + x;
      const t = f.tiles[n].type;
      if (seen.has(n) || t === TileType.Wall || t === TileType.Void || t === TileType.SealedDoor) continue;
      if (t === TileType.Chasm || t === TileType.Statue || t === TileType.Bookshelf || t === TileType.Barricade) continue;
      if (t === TileType.DoorSecret || t === TileType.DoorLocked || t === TileType.BossExitLocked) continue;
      if (t === TileType.IronBars || t === TileType.Crystal || t === TileType.PylonActive || t === TileType.PylonInactive) continue;
      seen.add(n);
      q.push(n);
    }
  }
  return seen;
}

/** Two rooms split by a wall at x=8 with a single doorway at (8,4); room 2 (right) is a Champion's Seal. */
function setupChampionRoom(eng: GameEngine): { floor: DungeonFloor; ch: ChallengeRoomData; champId: string } {
  const w = 15;
  const h = 9;
  const floor = eng.getFloor();
  const tiles = Array.from({ length: w * h }, (_, idx) => {
    const x = idx % w;
    const y = Math.floor(idx / w);
    const border = x === 0 || y === 0 || x === w - 1 || y === h - 1 || (x === 8 && y !== 4);
    return {
      type: border ? TileType.Wall : x === 8 ? TileType.DoorClosed : TileType.Floor,
      visible: true,
      explored: true,
      fire: 0,
      toxicGas: 0,
      paralyticGas: 0,
      variant: 0,
      roomId: border || x === 8 ? -1 : x < 8 ? 1 : 2,
    };
  });
  for (const e of floor.enemies) (eng as any).scheduler.remove(e.id);
  Object.assign(floor, {
    width: w,
    height: h,
    tiles,
    rooms: [
      { id: 1, x: 1, y: 1, w: 7, h: 7, kind: 'entrance' },
      { id: 2, x: 9, y: 1, w: 5, h: 7, kind: 'elite_sanctum' },
    ],
    entrance: { x: 2, y: 4 },
    exit: { x: 6, y: 6 },
    enemies: [],
    groundItems: [],
    chests: [],
    shrines: [],
    barrels: [],
    puzzles: [],
  });
  const champ = createEnemyFromTemplate('rat', 'champ_1', 12, 6, 'normal');
  champ.name = 'Champion Rat';
  champ.aiState = 'sleeping';
  floor.enemies.push(champ);
  (eng as any).scheduler.add(champ.id, eng.state.time + 1);
  const ch: ChallengeRoomData = {
    id: 'ch_1',
    roomId: 2,
    kind: 'elite_sanctum',
    triggered: false,
    completed: false,
    championId: champ.id,
    rewardItem: createItemFromTemplate('longsword', 'reward_1', { level: 1, identified: true }),
  };
  floor.challengeRooms = [ch];
  expect(sealChallengeRoom(ch, floor.rooms[1], floor)).toBe(true);
  const hero = eng.state.hero;
  hero.x = 7;
  hero.y = 4;
  hero.hp = hero.maxHp = 500;
  return { floor, ch, champId: champ.id };
}

describe("Champion's Seal: optional risk-and-reward rooms", () => {
  it('generated challenge rooms are sealed, optional, and the champion reward is fixed when the floor is made', () => {
    let sealed = 0;
    let champions = 0;
    for (let seed = 1; seed <= 120; seed++) {
      const depth = 2 + (seed % 18);
      let n = 0;
      const f = generateFloor(depth, seed * 7919, 'normal', () => `id${n++}`, 25);
      for (const ch of f.challengeRooms ?? []) {
        if (ch.kind === 'elite_sanctum') {
          champions++;
          expect(ch.rewardItem).toBeDefined();
          expect(ch.rewardItem!.identified).toBe(true);
          expect(ch.rewardItem!.cursed).toBe(false);
          expect(['weapon', 'armor']).toContain(ch.rewardItem!.category);
          const champ = f.enemies.find((e) => e.id === ch.championId);
          expect(champ?.aiState).toBe('sleeping');
          expect(champ?.eliteAffix).toBeDefined();
          expect(f.chests.some((c) => f.tiles[c.y * f.width + c.x].roomId === ch.roomId)).toBe(false);
        }
        if (!ch.doorCoords) continue;
        sealed++;
        expect(ch.sealOriginal?.length).toBe(ch.doorCoords.length);
        for (const d of ch.doorCoords) expect(f.tiles[d.y * f.width + d.x].type).toBe(TileType.SealedDoor);
        // the room stays optional: stairs and every other room are reachable without breaking a seal
        const reach = reachableWithSealsBlocking(f);
        expect(reach.has(f.exit.y * f.width + f.exit.x)).toBe(true);
      }
    }
    expect(champions).toBeGreaterThan(3);
    expect(sealed).toBeGreaterThan(5);
  }, 30000);

  it('bumping the seal prompts the bargain without moving or spending a turn; declining changes nothing', () => {
    const eng = new GameEngine({ seed: 'SEAL-1', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const { floor, ch } = setupChampionRoom(eng);
    const events: SimEvent[] = [];
    eng.events.subscribe((e) => events.push(e));
    const t0 = eng.state.time;
    expect(eng.moveOrAct(1, 0)).toBe(false);
    expect(eng.state.hero.x).toBe(7);
    expect(eng.state.time).toBe(t0);
    expect(events.some((e) => e.type === 'challenge_prompt' && e.challengeId === ch.id)).toBe(true);
    expect(eng.getAdjacentChallengeSeal()?.id).toBe(ch.id);

    const b = eng.getChallengeBargain(ch.id)!;
    expect(b.name).toBe("Champion's Seal");
    expect(b.rewardItem?.id).toBe('reward_1');
    expect(b.champion?.name).toBe('Champion Rat');
    // "Not now" = just closing the modal: still sealed
    expect(floor.tiles[4 * floor.width + 8].type).toBe(TileType.SealedDoor);
    expect(eng.state.hero.x).toBe(7);
  });

  it('accept -> enter -> seal closes behind -> champion falls -> seal opens and the promised reward drops', () => {
    const eng = new GameEngine({ seed: 'SEAL-2', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const { floor, ch, champId } = setupChampionRoom(eng);
    expect(eng.acceptChallenge(ch.id)).toBe(true);
    expect(floor.tiles[4 * floor.width + 8].type).toBe(TileType.DoorOpen);
    const champBeforeEntry = floor.enemies.find((e) => e.id === champId)!;
    const originalPosition = { x: champBeforeEntry.x, y: champBeforeEntry.y };
    eng.waitTurn();
    expect({ x: champBeforeEntry.x, y: champBeforeEntry.y }).toEqual(originalPosition);

    eng.moveOrAct(1, 0); // onto the doorway
    expect(eng.state.hero.x).toBe(8);
    expect(ch.triggered).toBe(false);
    eng.moveOrAct(1, 0); // into the room
    expect(eng.state.hero.x).toBe(9);
    expect(ch.triggered).toBe(true);
    expect(floor.enemies.find((e) => e.id === champId)?.aiState).toBe('hunting');
    expect(floor.tiles[4 * floor.width + 8].type).toBe(TileType.SealedDoor);
    expect(eng.moveOrAct(-1, 0)).toBe(false); // can't walk out mid-duel

    const champ = floor.enemies.find((e) => e.id === champId)!;
    champ.hp = 0;
    (eng as any).handleEnemyDeath(champ);
    expect(ch.completed).toBe(true);
    expect(floor.tiles[4 * floor.width + 8].type).not.toBe(TileType.SealedDoor);
    expect(floor.groundItems.some((g) => g.item.id === 'reward_1' && g.x === 11 && g.y === 4)).toBe(true);
  });

  it('restores a committed duel and drops its reward exactly once', () => {
    const eng = new GameEngine({ seed: 'SEAL-SAVE', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const { ch, champId } = setupChampionRoom(eng);
    eng.acceptChallenge(ch.id);
    eng.moveOrAct(1, 0);
    eng.moveOrAct(1, 0);
    const restored = GameEngine.fromState(JSON.parse(JSON.stringify(eng.state)));
    const floor = restored.getFloor();
    const savedChallenge = floor.challengeRooms!.find((c) => c.id === ch.id)!;
    expect(savedChallenge.triggered).toBe(true);
    expect(floor.tiles[4 * floor.width + 8].type).toBe(TileType.SealedDoor);
    const champion = floor.enemies.find((e) => e.id === champId)!;
    champion.hp = 0;
    (restored as any).handleEnemyDeath(champion);
    expect(savedChallenge.completed).toBe(true);
    expect(floor.groundItems.filter((g) => g.item.id === 'reward_1')).toHaveLength(1);
    (restored as any).handleEnemyDeath(champion);
    expect(floor.groundItems.filter((g) => g.item.id === 'reward_1')).toHaveLength(1);
    const again = GameEngine.fromState(JSON.parse(JSON.stringify(restored.state)));
    expect(again.getFloor().groundItems.filter((g) => g.item.id === 'reward_1')).toHaveLength(1);
  });

  // #2802: turned to the hero's side, the champion faded away, and nothing was left to open the room
  it('a champion turned to your side opens the seal and pays the reward once', () => {
    const eng = new GameEngine({ seed: 'SEAL-ALLY', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const { floor, ch, champId } = setupChampionRoom(eng);
    eng.acceptChallenge(ch.id);
    eng.moveOrAct(1, 0);
    eng.moveOrAct(1, 0);
    expect(floor.tiles[4 * floor.width + 8].type).toBe(TileType.SealedDoor);
    const champ = floor.enemies.find((e) => e.id === champId)!;
    champ.isAlly = true;
    champ.allyOwnerId = eng.state.hero.id;
    champ.allyTurnsLeft = 3;
    const key = createItemFromTemplate('crystal_key', 'key_1', { keyDepth: floor.depth });
    champ.carriedItems = [key];
    eng.waitTurn();
    expect(ch.completed).toBe(true);
    expect(floor.tiles[4 * floor.width + 8].type).not.toBe(TileType.SealedDoor);
    for (let i = 0; i < 8; i++) eng.waitTurn();
    expect(floor.enemies.some((e) => e.id === champId)).toBe(false);
    expect(floor.groundItems.filter((g) => g.item.id === 'reward_1')).toHaveLength(1);
    // what it carried is left behind when it fades
    expect(floor.groundItems.filter((g) => g.item.id === 'key_1')).toHaveLength(1);
  });

  it('a save already shut in with nobody to fight opens on the next turn', () => {
    const eng = new GameEngine({ seed: 'SEAL-STUCK', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const { floor, ch, champId } = setupChampionRoom(eng);
    eng.acceptChallenge(ch.id);
    eng.moveOrAct(1, 0);
    eng.moveOrAct(1, 0);
    floor.enemies = floor.enemies.filter((e) => e.id !== champId);
    const restored = GameEngine.fromState(JSON.parse(JSON.stringify(eng.state)));
    restored.waitTurn();
    const f = restored.getFloor();
    expect(f.tiles[4 * f.width + 8].type).not.toBe(TileType.SealedDoor);
    expect(f.groundItems.filter((g) => g.item.id === 'reward_1')).toHaveLength(1);
  });

  it('escaping the duel (teleport) resets the champion and restores the seal', () => {
    const eng = new GameEngine({ seed: 'SEAL-3', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const { floor, ch, champId } = setupChampionRoom(eng);
    eng.acceptChallenge(ch.id);
    eng.moveOrAct(1, 0);
    eng.moveOrAct(1, 0);
    expect(ch.triggered).toBe(true);
    const champ = floor.enemies.find((e) => e.id === champId)!;
    champ.hp = 1;
    eng.state.hero.x = 3; // "teleported" out
    eng.waitTurn();
    expect(ch.accepted).toBe(false);
    expect(ch.triggered).toBe(false);
    expect(champ.hp).toBe(champ.maxHp);
    expect(champ.aiState).toBe('sleeping');
    expect(floor.tiles[4 * floor.width + 8].type).toBe(TileType.SealedDoor);
  });

  it('co-op floors start unsealed with the champion reward on its pedestal', () => {
    for (let seed = 1; seed <= 200; seed++) {
      let n = 0;
      const f = generateFloor(2 + (seed % 18), seed * 104729, 'normal', () => `c${n++}`, 25);
      const ch = f.challengeRooms?.find((c) => c.kind === 'elite_sanctum' && c.doorCoords);
      if (!ch) continue;
      unsealChallengeRooms(f);
      expect(f.tiles.some((t) => t.type === TileType.SealedDoor)).toBe(false);
      expect(f.groundItems.some((g) => g.item.id === ch.rewardItem!.id)).toBe(true);
      return;
    }
    throw new Error('no sealed champion room generated');
  });
});
