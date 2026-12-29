import { describe, expect, it } from 'vitest';
import { createItemFromTemplate } from '../src/core/content';
import { generateFloor } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import { getTile, isPassable } from '../src/core/fov';
import { floorNumber } from '../src/core/runStats';
import { hashSeed } from '../src/core/rng';
import { TileType, type SimEvent } from '../src/core/types';
import { packStateTiles, unpackStateTiles } from '../src/core/wire';

function findFloorWith(
  depth: number,
  pred: (f: ReturnType<typeof generateFloor>) => boolean,
  maxSeed = 60
): { seed: string; floor: ReturnType<typeof generateFloor> } {
  for (let i = 0; i < maxSeed; i++) {
    const seed = `S4-${depth}-${i}`;
    let id = 0;
    const floorSeed = (hashSeed(seed) ^ hashSeed(`floor-${depth}`)) >>> 0;
    const floor = generateFloor(depth, floorSeed, 'normal', () => `t${id++}`, 25);
    if (pred(floor)) return { seed, floor };
  }
  throw new Error(`No floor found at depth ${depth}`);
}

describe('Section 4 Dungeon & World Features (#34–#40)', () => {
  it('#34: spawns a Locked Treasury sealed by VaultGate unlocked by a Crystal Key carried by an elite', () => {
    const { seed } = findFloorWith(2, (f) => (f.treasuries?.length ?? 0) > 0);
    const engine = new GameEngine({ seed, heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    engine.skipStartBoon();
    engine.debugJumpFloor(2);

    const floor = engine.getFloor();
    const tr = floor.treasuries![0];
    expect(tr.opened).toBe(false);
    expect(getTile(floor, tr.gateX, tr.gateY)?.type).toBe(TileType.VaultGate);

    const elite = floor.enemies.find((e) => e.carriedItems?.some((it) => it.templateId === 'crystal_key'));
    expect(elite).toBeDefined();
    expect(elite!.isElite).toBe(true);
    const keyItem = elite!.carriedItems!.find((it) => it.templateId === 'crystal_key')!;
    expect(keyItem.keyDepth).toBe(floor.depth);

    // Move adjacent to the VaultGate without the key -> blocked
    floor.enemies = floor.enemies.filter((e) => e.id === elite!.id);
    const approach = engine.planPathTo(tr.gateX, tr.gateY);
    expect(approach.length).toBe(0); // VaultGate is impassable so direct path is blocked

    // Find an adjacent passable tile to the gate
    const adj = [
      { x: tr.gateX + 1, y: tr.gateY },
      { x: tr.gateX - 1, y: tr.gateY },
      { x: tr.gateX, y: tr.gateY + 1 },
      { x: tr.gateX, y: tr.gateY - 1 },
    ].find((p) => {
      const t = getTile(floor, p.x, p.y);
      return t && isPassable(t.type) && t.roomId !== tr.roomId;
    })!;
    Object.assign(engine.state.hero, adj);
    engine.recomputeFOV();
    expect(engine.moveOrAct(tr.gateX - adj.x, tr.gateY - adj.y)).toBe(false);
    expect(engine.inspectTile(tr.gateX, tr.gateY)?.detail).toContain('Crystal Key');

    // Grant the crystal key (simulating slaying the elite & picking up its drop) -> unlocks gate
    engine.state.hero.inventory.push(keyItem);
    expect(engine.moveOrAct(tr.gateX - adj.x, tr.gateY - adj.y)).toBe(true);
    expect(tr.opened).toBe(true);
    expect(getTile(floor, tr.gateX, tr.gateY)?.type).toBe(TileType.DoorOpen);
    expect(engine.state.hero.inventory.some((it) => it.id === keyItem.id)).toBe(false);

    // Competitive mode (chambers: false) never spawns Locked Treasuries
    let cid = 0;
    const compFloor = generateFloor(2, hashSeed(`${seed}|floor-2`), 'normal', () => `c${cid++}`, 25, false, 1, [], { chambers: false });
    expect(compFloor.treasuries).toBeUndefined();
  });

  it('#35: creates dynamic transitional border rooms on the final standard floor of each biome', () => {
    for (const [depth, fromRegion, toRegion] of [
      [4, 'sewers', 'prison'],
      [9, 'prison', 'caves'],
      [14, 'caves', 'metropolis'],
      [19, 'metropolis', 'halls'],
    ] as const) {
      let id = 0;
      const f = generateFloor(depth, hashSeed(`TRANS-${depth}`), 'normal', () => `tr${id++}`, 25);
      expect(f.transitionRoom).toBeDefined();
      expect(f.transitionRoom!.fromRegion).toBe(fromRegion);
      expect(f.transitionRoom!.toRegion).toBe(toRegion);
      expect(f.transitionRoom!.seen).toBe(false);
    }

    const engine = new GameEngine({ seed: 'TRANS-4', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    engine.skipStartBoon();
    engine.debugJumpFloor(4);
    engine.debugClearEnemies();
    const floor = engine.getFloor();
    expect(floor.transitionRoom).toBeDefined();
    Object.assign(engine.state.hero, { x: floor.exit.x - 1, y: floor.exit.y });
    engine.moveOrAct(1, 0);
    expect(floor.transitionRoom!.seen).toBe(true);
    expect(engine.state.log.some((l) => l.text.includes(floor.transitionRoom!.title))).toBe(true);
  });

  it('#36: spawns single-use anvil, enchanting brazier, and distillation bench stations', () => {
    const { seed: anvilSeed } = findFloorWith(2, (f) => f.stations?.some((s) => s.kind === 'anvil') ?? false, 100);
    const e1 = new GameEngine({ seed: anvilSeed, heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    e1.skipStartBoon();
    e1.debugJumpFloor(2);
    e1.debugClearEnemies();
    const s1 = e1.getFloor().stations!.find((s) => s.kind === 'anvil')!;
    const lvlBefore = e1.state.hero.equipment.weapon!.level;
    Object.assign(e1.state.hero, { x: s1.x - 1, y: s1.y });
    e1.recomputeFOV();
    expect(e1.inspectTile(s1.x, s1.y)?.title).toContain('Anvil');
    // a step only asks (forge_station_ask.test.ts); the answer works it
    expect(e1.moveOrAct(1, 0)).toBe(false);
    expect(s1.used).toBe(false);
    expect(e1.activateStation(s1.id)).toBe(true);
    expect(s1.used).toBe(true);
    expect(e1.state.hero.equipment.weapon!.level).toBe(lvlBefore + 1);
    // Single-use: cannot activate again
    expect(e1.activateStation(s1.id)).toBe(false);

    const { seed: brazierSeed } = findFloorWith(2, (f) => f.stations?.some((s) => s.kind === 'brazier') ?? false, 100);
    const e2 = new GameEngine({ seed: brazierSeed, heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    e2.skipStartBoon();
    e2.debugJumpFloor(2);
    e2.debugClearEnemies();
    const s2 = e2.getFloor().stations!.find((s) => s.kind === 'brazier')!;
    Object.assign(e2.state.hero, { x: s2.x - 1, y: s2.y });
    expect(e2.activateStation(s2.id)).toBe(true);
    expect(s2.used).toBe(true);
    expect(e2.state.hero.equipment.weapon!.enchant).toBeDefined();

    const { seed: distSeed } = findFloorWith(2, (f) => f.stations?.some((s) => s.kind === 'distillation') ?? false, 100);
    const e3 = new GameEngine({ seed: distSeed, heroClass: 'mage', difficulty: 'normal', maxDepth: 25 });
    e3.skipStartBoon();
    e3.debugJumpFloor(2);
    e3.debugClearEnemies();
    const s3 = e3.getFloor().stations!.find((s) => s.kind === 'distillation')!;
    Object.assign(e3.state.hero, { x: s3.x - 1, y: s3.y });
    expect(e3.isNearAlchemyPot()).toBe(true);
    e3.state.hero.inventory.push(createItemFromTemplate('potion_frost', 'p1'));
    e3.state.hero.inventory.push(createItemFromTemplate('potion_liquid_flame', 'p2'));
    const countBefore = e3.state.hero.inventory.length;
    expect(e3.activateStation(s3.id)).toBe(true);
    expect(s3.used).toBe(true);
    expect(e3.state.hero.inventory.length).toBeLessThan(countBefore);
  });

  it('#37: allows pickaxes, explosives, and earth-shatter spells to breach weakened masonry walls', () => {
    const { seed } = findFloorWith(2, (f) => (f.weakWalls?.length ?? 0) > 0);
    const engine = new GameEngine({ seed, heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    engine.skipStartBoon();
    engine.debugJumpFloor(2);
    engine.debugClearEnemies();

    const floor = engine.getFloor();
    const ww = floor.weakWalls![0];
    expect(getTile(floor, ww.x, ww.y)?.type).toBe(TileType.Wall);

    // Find an adjacent passable tile
    const adj = [
      { x: ww.x + 1, y: ww.y },
      { x: ww.x - 1, y: ww.y },
      { x: ww.x, y: ww.y + 1 },
      { x: ww.x, y: ww.y - 1 },
    ].find((p) => {
      const t = getTile(floor, p.x, p.y);
      return t && t.type === TileType.Floor;
    })!;
    Object.assign(engine.state.hero, adj);
    engine.recomputeFOV();
    expect(engine.inspectTile(ww.x, ww.y)?.title).toBe('Weakened Masonry');

    // Without a pickaxe, walking into it does nothing
    engine.moveOrAct(ww.x - adj.x, ww.y - adj.y);
    expect(ww.breached).toBeFalsy();

    // With pickaxe: bumping/breaching opens shortcut
    engine.state.hero.inventory.push(createItemFromTemplate('pickaxe', 'pick1'));
    expect(engine.moveOrAct(ww.x - adj.x, ww.y - adj.y)).toBe(true);
    expect(ww.breached).toBe(true);
    expect(getTile(floor, ww.x, ww.y)?.type).toBe(TileType.Floor);

    // Also verify Scroll of Earth-Shatter breaches an unbreached weak wall within radius 3
    const { seed: seed2 } = findFloorWith(3, (f) => (f.weakWalls?.length ?? 0) > 0);
    const e2 = new GameEngine({ seed: seed2, heroClass: 'mage', difficulty: 'normal', maxDepth: 25 });
    e2.skipStartBoon();
    e2.debugJumpFloor(3);
    e2.debugClearEnemies();
    const f2 = e2.getFloor();
    const ww2 = f2.weakWalls![0];
    const adj2 = [
      { x: ww2.x + 1, y: ww2.y },
      { x: ww2.x - 1, y: ww2.y },
      { x: ww2.x, y: ww2.y + 1 },
      { x: ww2.x, y: ww2.y - 1 },
    ].find((p) => getTile(f2, p.x, p.y)?.type === TileType.Floor)!;
    Object.assign(e2.state.hero, adj2);
    const scroll = createItemFromTemplate('scroll_earth_shatter', 'es1');
    e2.state.hero.inventory.push(scroll);
    expect(e2.useItem(scroll.id)).toBe(true);
    expect(ww2.breached).toBe(true);
    expect(getTile(f2, ww2.x, ww2.y)?.type).toBe(TileType.Floor);
  });

  it('#38: generates campfire hearth-alcoves that restore extra HP/oil on rest and allow NPC trade', () => {
    const { seed } = findFloorWith(2, (f) => f.campfires?.some((c) => !!c.npc) ?? false, 120);
    const engine = new GameEngine({ seed, heroClass: 'rogue', difficulty: 'normal', maxDepth: 25 });
    engine.skipStartBoon();
    engine.debugJumpFloor(2);
    engine.debugClearEnemies();

    const floor = engine.getFloor();
    const cf = floor.campfires!.find((c) => !!c.npc)!;
    const hero = engine.state.hero;
    hero.hp = Math.max(1, hero.maxHp - 10);
    hero.torchFuel = 40;
    hero.gold = 500;
    Object.assign(hero, { x: cf.x - 1, y: cf.y });

    const hpBefore = hero.hp;
    expect(engine.waitTurn()).toBe(true);
    expect(cf.rested).toBe(true);
    expect(hero.hp).toBeGreaterThan(hpBefore);
    expect(hero.torchFuel).toBeGreaterThan(40);

    // Trade with wandering NPC
    const totalQtyBefore = hero.inventory.reduce((s, it) => s + it.quantity, 0);
    expect(engine.tradeAtCampfire(cf.id)).toBe(true);
    expect(cf.npc!.traded).toBe(true);
    expect(hero.gold).toBe(500 - cf.npc!.price);
    expect(hero.inventory.reduce((s, it) => s + it.quantity, 0)).toBe(totalQtyBefore + cf.npc!.offerItem.quantity);
  });

  it('#39: creates haunted echo-rooms that replay ghostly silhouettes and reveal hidden traps', () => {
    const { seed } = findFloorWith(2, (f) => (f.echoRooms?.length ?? 0) > 0, 120);

    const engine = new GameEngine({ seed, heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    engine.skipStartBoon();
    engine.debugJumpFloor(2);
    engine.debugClearEnemies();

    const floor = engine.getFloor();
    const er = floor.echoRooms![0];
    expect(er.triggered).toBe(false);
    const echo = er.echoes[0];
    expect(getTile(floor, echo.trapX, echo.trapY)?.type).toBe(TileType.TrapHidden);

    const events: SimEvent[] = [];
    engine.events.subscribe((ev) => events.push(ev));

    // Step into the echo room
    const room = floor.rooms[er.roomId];
    let stepTile: { x: number; y: number } | null = null;
    for (let y = room.y; y < room.y + room.h && !stepTile; y++) {
      for (let x = room.x; x < room.x + room.w; x++) {
        const t = getTile(floor, x, y);
        if (t && t.type === TileType.Floor && (x !== echo.trapX || y !== echo.trapY)) {
          stepTile = { x, y };
          break;
        }
      }
    }
    expect(stepTile).not.toBeNull();
    Object.assign(engine.state.hero, { x: stepTile!.x - 1, y: stepTile!.y });
    getTile(floor, stepTile!.x - 1, stepTile!.y)!.type = TileType.Floor;
    engine.moveOrAct(1, 0);

    expect(er.triggered).toBe(true);
    expect(getTile(floor, echo.trapX, echo.trapY)?.type).toBe(TileType.TrapRevealed);
    expect(events.some((ev) => ev.type === 'echo_replay')).toBe(true);
  });

  it('#40: offers a 2-floor branching sub-depth with higher risk, guaranteed relic reward, and main-path rejoin', () => {
    const engine = new GameEngine({ seed: 'BRANCH-3', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    engine.skipStartBoon();
    engine.debugJumpFloor(3);
    engine.debugClearEnemies();

    const floor3 = engine.getFloor();
    expect(floor3.branchStairs).toBeDefined();
    expect(floor3.branchStairs!.name).toBe('The Flooded Undercroft');

    // Step onto branchStairs and descend to sub-floor 1
    Object.assign(engine.state.hero, { x: floor3.branchStairs!.x, y: floor3.branchStairs!.y });
    engine.recomputeFOV();
    expect(engine.inspectTile(floor3.branchStairs!.x, floor3.branchStairs!.y)?.title).toContain('The Flooded Undercroft');
    expect(engine.useStairs()).toBe(true);

    const sub1 = engine.getFloor();
    expect(sub1.branch).toMatchObject({ branchId: 'flooded_undercroft', subFloor: 1, entryDepth: 3, returnDepth: 4 });
    expect(sub1.enemies.some((e) => e.name.startsWith('Undercroft '))).toBe(true);

    // Descend from sub-floor 1 to sub-floor 2
    Object.assign(engine.state.hero, sub1.exit);
    expect(engine.useStairs()).toBe(true);

    const sub2 = engine.getFloor();
    expect(sub2.branch).toMatchObject({ branchId: 'flooded_undercroft', subFloor: 2, entryDepth: 3, returnDepth: 4 });
    expect(sub2.branch!.relicPos).toBeDefined();
    // the branch's made-up floor key must never reach the player ("Slain by toxic gas on Floor 1072")
    expect(floorNumber(engine.state)).toBe(sub2.depth);
    expect(sub2.depth).toBeLessThan(10);
    const doomed = GameEngine.fromState(JSON.parse(JSON.stringify(engine.exportState())));
    doomed.state.hero.shield = 0;
    (doomed as unknown as { damageHero(n: number, by: string): void }).damageHero(9999, 'toxic gas');
    expect(doomed.state.causeOfDeath).toMatch(new RegExp(`on Floor ${sub2.depth}$`));
    expect(doomed.state.status).toBe('dead');

    // Claim guaranteed relic reward on sub-floor 2
    Object.assign(engine.state.hero, sub2.branch!.relicPos!);
    expect(engine.claimBranchRelic()).toBe(true);
    expect(engine.state.hero.relicOffer?.length).toBe(3);

    // Save/restore & wire packing preserve Section 4 floor metadata
    const packed = packStateTiles(engine.exportState());
    unpackStateTiles(packed);
    const restored = GameEngine.fromState(packed);
    expect(restored.getFloor().branch?.subFloor).toBe(2);

    // Rejoin main path at Depth 4
    Object.assign(restored.state.hero, restored.getFloor().exit);
    expect(restored.useStairs()).toBe(true);
    expect(restored.state.currentDepth).toBe(4);
    expect(restored.getFloor().branch).toBeUndefined();
  });
});
