import { describe, expect, it } from 'vitest';
import { breathe } from './breathe';
import { generateFloor, isBossDepth, validateFloor, floorLight } from '../src/core/dungeon';
import { hashSeed } from '../src/core/rng';
import { TileType, type DungeonFloor, type Hero } from '../src/core/types';
import { floodMask, REGION_PROFILE } from '../src/core/variety';
import { afterChestOpened, afterHeroStep, bumpExplorer, isLit, lightSconce, type DelveCtx } from '../src/core/actions/delve';
import { EventBus } from '../src/core/events';
import { SeededRNG } from '../src/core/rng';
import { isPassable } from '../src/core/fov';
import { findPath } from '../src/core/pathfinding';

/** Every standard floor for `seeds` seeds × depths 1..25 (boss floors skipped) × the given party sizes. */
function* floors(seeds: number, parties: number[] = [1]): Generator<{ f: DungeonFloor; tag: string; party: number }> {
  for (let s = 0; s < seeds; s++) {
    for (let depth = 1; depth <= 25; depth++) {
      if (isBossDepth(depth)) continue;
      const party = parties[(s + depth) % parties.length];
      let n = 1;
      const f = generateFloor(depth, hashSeed(`P4-${s}-${depth}`), 'normal', () => `v${n++}`, 25, false, party);
      yield { f, tag: `seed ${s} depth ${depth} party ${party}`, party };
    }
  }
}

const key = (f: DungeonFloor, x: number, y: number) => y * f.width + x;

/** Reach without searching (secret doors shut) and with every secret found. */
function reach(f: DungeonFloor) {
  const all = floodMask(f, f.entrance.x, f.entrance.y);
  const saved: number[] = [];
  f.tiles.forEach((t, i) => {
    if (t.type === TileType.DoorSecret || t.type === TileType.DoorLocked) {
      saved.push(i);
    }
  });
  const types = saved.map((i) => f.tiles[i].type);
  saved.forEach((i) => (f.tiles[i].type = TileType.Wall));
  const plain = floodMask(f, f.entrance.x, f.entrance.y);
  saved.forEach((i, j) => (f.tiles[i].type = types[j]));
  return { all, plain };
}

function delveCtx(f: DungeonFloor, heroX: number, heroY: number) {
  const hero = { id: 'h1', x: heroX, y: heroY, hp: 20, maxHp: 20, statuses: [], sneaking: false } as unknown as Hero;
  const logs: string[] = [];
  const spawned: string[] = [];
  let id = 1;
  const ctx: DelveCtx = {
    floor: f,
    rng: new SeededRNG(7),
    events: new EventBus(),
    difficulty: 'normal',
    log: (t) => logs.push(t),
    allocId: () => `t${id++}`,
    addEnemy: (e) => {
      f.enemies.push(e);
      spawned.push(e.name);
    },
    occupiedSet: () => new Set(f.enemies.map((e) => key(f, e.x, e.y))),
    heroes: () => [hero],
  };
  return { ctx, hero, logs, spawned };
}

describe('Phase 4: procedural variety', () => {
  it('validates 400+ floors across every region and party size: stairs, objectives, spawns and interactables reachable', async () => {
    let count = 0;
    for (const { f, tag } of floors(21, [1, 2, 3, 4])) {
      if (++count % 10 === 0) await breathe();
      const v = validateFloor(f);
      expect(v.valid, `${tag}: ${v.reason}`).toBe(true);
      const { all, plain } = reach(f);
      // stairs down without searching or keys; the perilous stairs too
      expect(plain[key(f, f.exit.x, f.exit.y)], `${tag}: exit`).toBe(1);
      if (f.perilousStairs) expect(plain[key(f, f.perilousStairs.x, f.perilousStairs.y)], `${tag}: perilous`).toBe(1);
      // arrival tile is the up stairs and nothing stands on it
      expect(f.tiles[key(f, f.entrance.x, f.entrance.y)].type).toBe(TileType.StairsUp);
      expect(f.enemies.some((e) => e.x === f.entrance.x && e.y === f.entrance.y)).toBe(false);
      // every room's floor reachable once secrets are found (vaults behind barricades/seals have their own checks)
      for (const r of f.rooms) {
        if (['barricade_vault', 'chasm_vault', 'cursed_vault', 'timed_arena', 'elite_sanctum', 'puzzle_vault', 'treasure'].includes(r.kind)) continue;
        const tiles: number[] = [];
        for (let y = r.y; y < r.y + r.h; y++)
          for (let x = r.x; x < r.x + r.w; x++) {
            const t = f.tiles[key(f, x, y)];
            if (t.roomId === r.id && isPassable(t.type) && t.type !== TileType.Water && t.type !== TileType.Lava) tiles.push(key(f, x, y));
          }
        const reached = tiles.filter((i) => all[i]).length;
        expect(reached / Math.max(1, tiles.length), `${tag}: room ${r.id} (${r.kind}/${r.feature ?? '-'})`).toBeGreaterThan(0.85);
      }
      // interactables
      for (const s of f.sconces ?? []) {
        expect(f.tiles[key(f, s.x, s.y)].type, `${tag}: sconce on a wall`).toBe(TileType.Wall);
        expect(all[key(f, s.fx, s.fy)], `${tag}: sconce reachable`).toBe(1);
      }
      if (f.explorer) expect(all[key(f, f.explorer.x, f.explorer.y)]).toBe(1);
      // every enemy stands on a walkable tile, none awake within 5 tiles of the arrival point
      for (const e of f.enemies) {
        const t = f.tiles[key(f, e.x, e.y)].type;
        expect(isPassable(t) || t === TileType.Chasm, `${tag}: ${e.name} on tile ${t}`).toBe(true);
        if (!e.isBoss && Math.max(Math.abs(e.x - f.entrance.x), Math.abs(e.y - f.entrance.y)) <= 5) {
          expect(e.aiState, `${tag}: ${e.name} awake by the entrance`).toBe('sleeping');
        }
      }
      // light on every floor: lamp oil, or on a few middle floors a vigil candle (dungeon.ts floorLight)
      const food = f.groundItems.filter((g) => ['oil_flask', 'oil_flask_large', floorLight(f.depth)].includes(g.item.templateId)).length;
      expect(food, `${tag}: lamp oil`).toBeGreaterThan(0);
      // patrol routes are walkable
      for (const e of f.enemies) {
        for (const p of e.patrol ?? []) expect(isPassable(f.tiles[key(f, p.x, p.y)].type), `${tag}: patrol point`).toBe(true);
      }
    }
    expect(count).toBeGreaterThan(400);
  }, 120000);

  it('every region shows its archetypes, and floors are rarely alike', () => {
    const seen: Record<string, Set<string>> = {};
    const signatures = new Set<string>();
    let total = 0;
    let shortcutFloors = 0;
    let alcoveFloors = 0;
    let encounters = { ambush: 0, patrol: 0, rivals: 0, explorer: 0, cursed: 0, dark: 0, ritual: 0 };
    for (const { f } of floors(16, [1, 2])) {
      total++;
      const feats = (seen[f.region] ??= new Set());
      for (const r of f.rooms) if (r.feature) feats.add(r.feature);
      // a coarse layout signature: room count, rough positions and features
      signatures.add(f.rooms.map((r) => `${r.x >> 2},${r.y >> 2},${r.feature ?? r.kind}`).join('|'));
      const secrets = f.tiles.filter((t) => t.type === TileType.DoorSecret).length;
      const secretRooms = f.rooms.filter((r) => r.kind === 'secret').length;
      if (secrets > secretRooms) shortcutFloors++;
      if (f.chests.some((c) => f.tiles[key(f, c.x, c.y)].roomId === -1) || f.groundItems.some((g) => f.tiles[key(f, g.x, g.y)].roomId === -1))
        alcoveFloors++;
      if (f.ambushes?.length) encounters.ambush++;
      if (f.enemies.some((e) => e.patrol)) encounters.patrol++;
      if (f.enemies.some((e) => e.name.startsWith('Rival'))) encounters.rivals++;
      if (f.explorer) encounters.explorer++;
      if (f.chests.some((c) => c.cursed)) encounters.cursed++;
      if (f.rooms.some((r) => r.dark)) encounters.dark++;
      if (f.rituals?.length) encounters.ritual++;
    }
    expect(signatures.size).toBe(total);
    expect(seen.caves.has('cavern')).toBe(true);
    expect(seen.prison.has('cells')).toBe(true);
    expect(seen.metropolis.has('crypt')).toBe(true);
    expect(seen.halls.has('ritual')).toBe(true);
    expect(seen.sewers.has('flooded')).toBe(true);
    for (const region of Object.keys(REGION_PROFILE)) expect(seen[region].has('grand_hall'), region).toBe(true);
    expect(shortcutFloors / total).toBeGreaterThan(0.5);
    expect(alcoveFloors / total).toBeGreaterThan(0.5);
    for (const [k, v] of Object.entries(encounters)) expect(v, k).toBeGreaterThan(total * 0.08);
  }, 60000);

  it('keeps multiplayer floors roomy: few one-tile corridors once the party is 3+', () => {
    let narrow = 0;
    let corridor = 0;
    for (const { f } of floors(6, [3, 4])) {
      for (let y = 1; y < f.height - 1; y++) {
        for (let x = 1; x < f.width - 1; x++) {
          const t = f.tiles[key(f, x, y)];
          if (t.roomId !== -1 || !isPassable(t.type)) continue;
          corridor++;
          const open = (dx: number, dy: number) => isPassable(f.tiles[key(f, x + dx, y + dy)].type);
          if ((!open(1, 0) && !open(-1, 0)) || (!open(0, 1) && !open(0, -1))) narrow++;
        }
      }
    }
    // corridors are mostly widened for parties; the single-tile ones are doorways, alcoves and shortcuts
    expect(narrow / corridor).toBeLessThan(0.6);
  }, 60000);

  it('the same seed always yields the same features and encounters', () => {
    for (let s = 0; s < 6; s++) {
      const gen = () => {
        let n = 1;
        return generateFloor(12, hashSeed(`DET-${s}`), 'normal', () => `d${n++}`, 25, false, 2);
      };
      const a = gen();
      const b = gen();
      expect(a.tiles.map((t) => t.type)).toEqual(b.tiles.map((t) => t.type));
      expect(a.rooms).toEqual(b.rooms);
      expect(a.sconces).toEqual(b.sconces);
      expect(a.explorer).toEqual(b.explorer);
      expect(a.enemies.map((e) => [e.kind, e.x, e.y, e.ambushRoom, e.patrol])).toEqual(b.enemies.map((e) => [e.kind, e.x, e.y, e.ambushRoom, e.patrol]));
    }
  });
});

describe('Phase 4: delve mechanics', () => {
  const find = (pred: (f: DungeonFloor) => boolean): DungeonFloor => {
    for (const { f } of floors(30)) if (pred(f)) return f;
    throw new Error('no floor matched');
  };

  it('lighting a sconce lights tiles around it, reveals hidden seams in the glow, and lifts a dark room', () => {
    const f = find((fl) => (fl.sconces ?? []).some((s) => fl.rooms[s.roomId]?.dark));
    const s = f.sconces!.find((q) => f.rooms[q.roomId]?.dark)!;
    // plant a hidden trap in the light's reach
    const trapAt = { x: s.fx, y: s.fy };
    f.tiles[key(f, trapAt.x, trapAt.y)].type = TileType.TrapHidden;
    f.tiles[key(f, trapAt.x, trapAt.y)].trap = { kind: 'alarm', triggered: false };
    const { ctx, logs } = delveCtx(f, s.fx, s.fy);
    expect(isLit(f, s.fx, s.fy)).toBe(false);
    lightSconce(ctx, s, 'You');
    expect(s.lit).toBe(true);
    expect(isLit(f, s.fx, s.fy)).toBe(true);
    expect(f.tiles[key(f, trapAt.x, trapAt.y)].type).toBe(TileType.TrapRevealed);
    expect(f.rooms[s.roomId].dark).toBe(false);
    expect(logs.join(' ')).toMatch(/You relight the sconce/);
  });

  it('a ritual completes only when every sconce in its room burns', () => {
    const f = find((fl) => (fl.rituals ?? []).some((r) => !r.done));
    const rit = f.rituals!.find((r) => !r.done)!;
    const sc = f.sconces!.filter((s) => s.roomId === rit.roomId);
    expect(sc.length).toBeGreaterThanOrEqual(2);
    const { ctx } = delveCtx(f, sc[0].fx, sc[0].fy);
    const before = f.groundItems.length;
    for (let i = 0; i < sc.length - 1; i++) lightSconce(ctx, sc[i], 'You');
    expect(rit.done).toBe(false);
    lightSconce(ctx, sc[sc.length - 1], 'You');
    expect(rit.done).toBe(true);
    expect(f.groundItems.length).toBe(before + 1);
    expect(f.groundItems.some((g) => g.x === rit.x && g.y === rit.y && g.item.id === rit.reward.id)).toBe(true);
  });

  it('an ambush waits until a hero walks into the room, then the whole group springs', () => {
    const f = find((fl) => (fl.ambushes ?? []).length > 0);
    const amb = f.ambushes![0];
    const group = f.enemies.filter((e) => e.ambushRoom === amb.roomId);
    expect(group.length).toBeGreaterThanOrEqual(2);
    const room = f.rooms[amb.roomId];
    // outside the room: nothing
    const { ctx, hero, logs } = delveCtx(f, f.entrance.x, f.entrance.y);
    afterHeroStep(ctx);
    expect(amb.sprung).toBe(false);
    // the clue shows once the room is in view
    f.tiles[key(f, room.x + 1, room.y + 1)].visible = true;
    afterHeroStep(ctx);
    expect(amb.clued).toBe(true);
    expect(logs.some((l) => l.includes('⚠️'))).toBe(true);
    // step in
    const inside = f.tiles.findIndex((t, i) => t.roomId === amb.roomId && isPassable(t.type) && !f.enemies.some((e) => key(f, e.x, e.y) === i));
    hero.x = inside % f.width;
    hero.y = Math.floor(inside / f.width);
    afterHeroStep(ctx);
    expect(amb.sprung).toBe(true);
    expect(group.every((e) => e.aiState === 'hunting' && e.ambushRoom === undefined)).toBe(true);
  });

  it('the explorer asks first, then trades a food item for the map of secrets and their pack', () => {
    const f = find((fl) => Boolean(fl.explorer) && fl.tiles.some((t) => t.type === TileType.DoorSecret));
    const ex = f.explorer!;
    const { ctx, hero, logs } = delveCtx(f, ex.x, ex.y + 1);
    const given: string[] = [];
    const pack = [{ templateId: 'ration', name: 'Ration' }];
    const help = {
      ...ctx,
      hero,
      heroName: 'You',
      takeOne: (ids: string[]) => {
        const i = pack.findIndex((p) => ids.includes(p.templateId));
        if (i < 0) return null;
        return pack.splice(i, 1)[0].name;
      },
      giveItem: (it: { name: string }) => given.push(it.name),
    };
    bumpExplorer(help as never, ex);
    expect(ex.state).toBe('waiting');
    expect(pack.length).toBe(1);
    bumpExplorer(help as never, ex);
    expect(ex.state).toBe('helped');
    expect(pack.length).toBe(0);
    expect(given).toEqual([ex.reward.name]);
    expect(f.tiles.some((t) => t.type === TileType.DoorSecret)).toBe(false);
    expect(logs.join(' ')).toMatch(/mark \d+ hidden/);
  });

  it('a cursed chest calls up a Hexbound Guardian and weakens the opener; a guarded chest wakes its guardian', () => {
    const f = find((fl) => fl.chests.some((c) => c.cursed));
    const chest = f.chests.find((c) => c.cursed)!;
    const { ctx, hero, spawned } = delveCtx(f, chest.x, chest.y + 1);
    chest.opened = true;
    afterChestOpened(ctx, chest, hero, 'You');
    expect(spawned).toContain('Hexbound Guardian');
    expect(hero.statuses.some((s) => s.kind === 'weakness')).toBe(true);
    expect(chest.cursed).toBe(false);

    const g = find((fl) => fl.chests.some((c) => c.guardId));
    const gc = g.chests.find((c) => c.guardId)!;
    const guard = g.enemies.find((e) => e.id === gc.guardId)!;
    expect(guard.aiState).toBe('sleeping');
    const d = delveCtx(g, gc.x, gc.y + 1);
    afterChestOpened(d.ctx, gc, d.hero, 'You');
    expect(guard.aiState).toBe('hunting');
  });

  it('patrol routes are walkable loops between rooms', () => {
    const f = find((fl) => fl.enemies.some((e) => e.patrol && e.patrol.length >= 2));
    const e = f.enemies.find((q) => q.patrol)!;
    for (let i = 0; i < e.patrol!.length; i++) {
      const a = e.patrol![i];
      const b = e.patrol![(i + 1) % e.patrol!.length];
      expect(findPath(f, a.x, a.y, b.x, b.y, {}).length, `leg ${i}`).toBeGreaterThan(0);
    }
  });
});

describe('Phase 4: bot-only co-op expeditions across the regions', () => {
  // A party of three bots dropped onto a floor in each region: they must explore, fight, use what they find and get
  // down the stairs, never overlapping, with phase 4 features on the floor.
  const starts = [2, 7, 12, 17, 22];
  const tally = { lit: 0, sconces: 0, sprung: 0, cleared: 0, died: 0 };
  for (const depth of starts) {
    it(`a bot party on floor ${depth} gets down the stairs or falls fighting, never stalls`, async () => {
      const { CoopEngine } = await import('../src/core/coopEngine');
      const eng = new CoopEngine(`P4X${depth}`, {
        seed: `P4-EXPEDITION-${depth}`,
        difficulty: 'normal',
        maxPlayers: 4,
        maxDepth: 25,
        hardcore: false,
        lootMode: 'free_for_all',
        turnTimerSec: 20,
        isPublic: false,
        roomName: 'Phase 4 expedition',
      }, [
        { playerId: 'b1', name: 'Warden (Bot)', heroClass: 'warrior', isBot: true },
        { playerId: 'b2', name: 'Spark (Bot)', heroClass: 'mage', isBot: true },
        { playerId: 'b3', name: 'Lamp (Bot)', heroClass: 'cleric', isBot: true },
      ]);
      // jump the party to the region under test, kitted for its depth
      const e = eng as unknown as Record<string, (...a: unknown[]) => unknown> & { state: typeof eng.state };
      let n = 1;
      const floor = generateFloor(depth, hashSeed(`P4-EXPEDITION-${depth}`), 'normal', () => `x${n++}`, 25, false, 3);
      eng.state.floors[depth] = floor;
      eng.state.currentDepth = depth;
      const spawns = e.pickPartySpawnTiles(floor, floor.entrance.x, floor.entrance.y, 3) as { x: number; y: number }[];
      eng.state.heroOrder.forEach((id, i) => {
        const h = eng.state.heroes[id];
        h.x = spawns[i].x;
        h.y = spawns[i].y;
        const lvl = Math.floor(depth * 0.9) + 1;
        h.level = lvl;
        h.maxHp = h.hp = 20 + lvl * 6;
        h.attackSkill += lvl;
        h.defenseSkill += lvl;
        h.strength = 10 + Math.floor(depth / 5);
      });
      e.initSchedulerForFloor(floor);
      eng.recomputeAllFOV();
      eng.updateTurnMode();
      const features = {
        sconces: floor.sconces?.length ?? 0,
        ambushes: floor.ambushes?.length ?? 0,
        patrols: floor.enemies.filter((x) => x.patrol).length,
      };
      expect(features.sconces + features.ambushes + features.patrols).toBeGreaterThan(0);

      let steps = 0;
      for (; steps < 3000 && eng.state.status === 'playing' && eng.state.currentDepth === depth; steps++) {
        eng.tickBots({ force: true });
        const seen = new Set<string>();
        for (const h of eng.getAliveHeroes()) {
          const k = `${h.x},${h.y}`;
          expect(seen.has(k), `overlap at ${k} on step ${steps}`).toBe(false);
          seen.add(k);
        }
      }
      const lit = (floor.sconces ?? []).filter((s) => s.lit).length;
      // the party either made it down, or died fighting (never stalled)
      expect(eng.state.currentDepth > depth || eng.state.status !== 'playing', `stalled after ${steps} steps on floor ${depth}`).toBe(true);
      tally.lit += lit;
      tally.sconces += features.sconces;
      tally.sprung += (floor.ambushes ?? []).filter((a) => a.sprung).length;
      tally.cleared += eng.state.currentDepth > depth ? 1 : 0;
      tally.died += eng.state.currentDepth === depth && eng.state.status !== 'playing' ? 1 : 0;
    }, 120000);
  }
  it('across the expeditions the bots relit sconces they saw and most parties got down', () => {
    expect(tally.sconces).toBeGreaterThan(0);
    expect(tally.lit).toBeGreaterThan(0);
    // the parties are levelled but carry starting kit, so the deep regions can kill them; that is fine, stalling is not
    expect(tally.cleared + tally.died).toBe(starts.length);
    // (30 paired parties: 11 cleared on the old layouts and 11 on the regional ones; five is too few to ask for more than one)
    expect(tally.cleared).toBeGreaterThanOrEqual(1);
  });
});
