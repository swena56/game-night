import { isTrinket } from '../src/core/equipment';
import { describe, expect, it } from 'vitest';
import { breathe } from './breathe';
import { afterHeroStep } from '../src/core/actions/delve';
import { burnTorch } from '../src/core/light';
import { ALCHEMY_RECIPES, createItemFromTemplate, ITEM_TEMPLATES } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import { generateFloor } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import { conductShock } from '../src/core/elements';
import { getTile } from '../src/core/fov';
import { buildSurfaceReturnScene } from '../src/core/regionalContent';
import { classReading, EXHIBIT, FOUND_ITEMS } from '../src/core/regionalItems';
import { newRoomState, REGIONAL_ROOMS, SMALL_SCENES, type RegionalRoomDef } from '../src/core/regionalRooms';
import { SeededRNG } from '../src/core/rng';
import { TileType, type DungeonFloor, type HeroClass } from '../src/core/types';
import type { PlacedStory } from '../src/core/worldPlaces';
import { inspectFloor } from '../src/sim/floorValidator';

const REGIONS = ['sewers', 'prison', 'caves', 'metropolis', 'halls'] as const;
const CLASSES: HeroClass[] = ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'];
const room = (id: string) => REGIONAL_ROOMS.find((r) => r.id === id)!;

/** An empty hall on the hero's floor. */
function clear(f: DungeonFloor) {
  Object.assign(f, { enemies: [], groundItems: [], chests: [], barrels: [], shrines: [], stories: [], landmark: undefined, explorer: undefined, guttering: undefined, chamber: undefined, mapNotes: [], sconces: [] });
  for (let y = 1; y < f.height - 1; y++) for (let x = 1; x < f.width - 1; x++) {
    const t = getTile(f, x, y)!;
    t.type = x > 2 && x < 22 && y > 2 && y < 14 ? TileType.Floor : TileType.Wall;
    t.trap = undefined;
    t.roomId = 0;
  }
}
/** Lay a room out by hand: its props two tiles apart along one row, whatever it waits for in the row below. */
function lay(f: DungeonFloor, def: RegionalRoomDef): PlacedStory {
  const seen: Record<string, number> = {};
  const s: PlacedStory = {
    id: def.id, roomId: 0, x: 4, y: 5, found: true,
    props: def.props.map((p, i) => ({ k: p.k, x: 4 + i * 2, y: 5, r: 0, v: (seen[p.k] = (seen[p.k] ?? -1) + 1) })),
    room: newRoomState(def, new SeededRNG('answer')),
  };
  if (def.away) s.room!.away = { x: 18, y: 10 };
  f.stories = [s];
  return s;
}
function solo(id: string, heroClass: HeroClass = 'warrior') {
  const eng = new GameEngine({ seed: 'ROOMS', heroClass, difficulty: 'normal', maxDepth: 25 });
  const f = eng.getFloor();
  clear(f);
  const def = room(id);
  const s = lay(f, def);
  const walk = (x: number, y: number) => {
    // really step onto it, from two rows above (so leaving the last spot counts too)
    Object.assign(eng.state.hero, { x, y: y - 2 });
    eng.moveOrAct(0, 1);
    eng.moveOrAct(0, 1);
    expect([eng.state.hero.x, eng.state.hero.y]).toEqual([x, y]);
  };
  const step = (i: number) => walk(s.props[def.points[i].p].x, 5);
  const said = () => eng.state.log.map((l) => l.text).join('\n');
  const loot = () => f.groundItems.map((g) => g.item.templateId);
  return { eng, f, def, s, walk, step, said, loot };
}

describe('regional rooms are in the dungeon', () => {
  it('every room, document, camp and artisan stop is placed somewhere, on sound floors', async () => {
    const seen = new Set<string>();
    let withRoom = 0, floors = 0;
    for (let seed = 0; seed < 60; seed++) for (let depth = 1; depth <= 24; depth++) {
      if (depth % 5 === 0) { await breathe(); continue; }
      let n = 0;
      const f = generateFloor(depth, seed * 7919 + depth * 104729, 'normal', () => `i${n++}`);
      floors++;
      const mine = (f.stories ?? []).filter((s) => s.room || s.commission || SMALL_SCENES.some((d) => d.id === s.id));
      if (mine.some((s) => s.room)) withRoom++;
      for (const s of mine) {
        seen.add(s.id);
        const def = REGIONAL_ROOMS.find((r) => r.id === s.id) ?? SMALL_SCENES.find((d) => d.id === s.id)!;
        expect(def.regions).toContain(f.region);
        if (def && 'away' in def && def.away) expect(getTile(f, s.room!.away!.x, s.room!.away!.y)!.roomId).not.toBe(s.roomId);
      }
      if (seed < 4 && mine.length) expect(inspectFloor(f, 25, 1).filter((i) => !i.rule.startsWith('warn:')), `d${depth} s${seed}`).toEqual([]);
    }
    for (const d of [...REGIONAL_ROOMS, ...SMALL_SCENES]) expect(seen.has(d.id), d.id).toBe(true);
    expect(withRoom / floors).toBeGreaterThan(0.35);
  }, 240_000);

  it('gives every region at least five rooms, and pays with real items', () => {
    for (const r of REGIONS) expect(REGIONAL_ROOMS.filter((d) => d.regions.includes(r)).length, r).toBeGreaterThanOrEqual(5);
    for (const d of REGIONAL_ROOMS) for (const t of [...(d.prize?.pool ?? []), ...(d.trades ?? []).map((x) => x.gives)]) expect(ITEM_TEMPLATES[t], t).toBeTruthy();
  });
});

describe('playing the rooms', () => {
  it('Pipe Organ: the valves wait for the chart, a wrong turn starts over, and the right order opens the cupboard', () => {
    const { s, step, loot, said } = solo('pipe_organ_chamber');
    step(1);
    expect(s.room!.turned).toBe(0);
    expect(said()).toContain('pressure chart may tell you');
    step(0);
    const [a, b, c] = s.room!.answer;
    step(a);
    expect(s.room!.turned).toBe(1);
    step(c);
    expect(s.room!.turned).toBe(0);
    step(a); step(b); step(c);
    expect(s.room!.done).toBe(true);
    expect(loot()).toHaveLength(1);
    step(a);
    expect(loot()).toHaveLength(1);
  });

  it('Assay Lab and Floodmark Archive: only the match pays, and the clue names its colour', () => {
    for (const id of ['abandoned_assay_lab', 'floodmark_archive']) {
      const { def, s, step, loot, said } = solo(id);
      step(0 === def.points.findIndex((p) => p.does === 'clue') ? 0 : def.points.findIndex((p) => p.does === 'clue'));
      const right = s.room!.answer[0];
      expect(said()).toContain(def.points[right].name.split(/[ -]/)[0].toLowerCase());
      const wrong = def.points.findIndex((p, i) => p.does === 'pick' && i !== right);
      step(wrong);
      expect(loot()).toEqual([]);
      step(right);
      expect(loot()).toHaveLength(1);
    }
  });

  it('Cistern Memorial and Night Shift: what is missing has to be brought from another room', () => {
    for (const id of ['cistern_memorial', 'the_night_shift']) {
      const { f, def, s, walk, step, loot } = solo(id);
      const give = def.points.findIndex((p) => p.does === 'give');
      step(give);
      expect(s.room!.done).toBeFalsy();
      walk(18, 10);
      expect(s.room!.away!.got).toBe(true);
      expect(f.mapNotes!.some((n) => n.label === def.points[give].name)).toBe(true);
      step(give);
      expect(loot()).toHaveLength(1);
    }
  });

  it('Silt Market: names the price first, takes gold only on the second step, and will not sell twice', () => {
    const { eng, step, loot } = solo('silt_market');
    eng.state.hero.gold = 10;
    step(0);
    step(0);
    expect(loot()).toEqual([]);
    eng.state.hero.gold = 100;
    eng.state.hero.inventory = [];
    step(0);
    expect(eng.state.hero.gold).toBe(100);
    step(0);
    expect(eng.state.hero.gold).toBe(30);
    expect(loot()).toEqual(['pack_strap']);
    eng.state.hero.gold = 200;
    step(0); step(0);
    expect(eng.state.hero.gold).toBe(200);
  });

  it('the misstrike goes to the diver and the tally to the boatkeeper', () => {
    for (const [id, item, back] of [['silt_market', 'coin_misstrike', 'oil_flask_large'], ['the_last_boatkeeper', 'artifact_ferrymans_tally', 'potion_healing']]) {
      const { eng, step, loot } = solo(id);
      eng.state.hero.gold = 0;
      eng.state.hero.inventory.push(createItemFromTemplate(item, 'odd'));
      step(0); step(0);
      expect(loot()).toEqual([back]);
      expect(eng.state.hero.inventory.some((i) => i.id === 'odd')).toBe(false);
    }
  });

  it('a kitchen gives its food and writes the recipe in the journal; every recipe can be cooked', () => {
    const { eng, step, loot } = solo('contraband_kitchen');
    const got: string[] = [];
    eng.events.subscribe((e) => { if (e.type === 'discovery') got.push(e.entry); });
    step(0); step(1);
    expect(loot()).toEqual(['food_hearth_hardtack']);
    expect(got).toContain('recipe_hearth_hardtack');
    for (const d of FOUND_ITEMS.filter((x) => x.category === 'food')) expect(ALCHEMY_RECIPES.some((r) => r.resultTemplateId === d.id), d.id).toBe(true);
  });

  it('every room can be finished by walking it', () => {
    for (const d of REGIONAL_ROOMS.filter((r) => r.prize)) {
      const { def, s, walk, step, loot } = solo(d.id);
      def.points.forEach((p, i) => { if ((p.does ?? 'read') === 'read' || p.does === 'clue') step(i); });
      if (def.away) walk(18, 10);
      for (const i of s.room!.answer) step(i);
      def.points.forEach((p, i) => { if (p.does === 'give') step(i); });
      expect(s.room!.done, d.id).toBe(true);
      expect(loot(), d.id).toHaveLength(1);
    }
  });

  it('co-op: one hero fetches, another delivers, and gold comes out of the shared purse', () => {
    const eng = new CoopEngine('ROOM', { seed: 'ROOMCOOP', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'T' },
      [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' as const }, { playerId: 'p2', name: 'Bo', heroClass: 'mage' as const }]);
    const f = eng.getFloor();
    clear(f);
    const put = (id: string, x: number, y: number) => Object.assign(eng.state.heroes[id], { x, y });
    const go = (id: string, x: number, y: number) => {
      put(id, x, y - 2);
      eng.recomputeAllFOV();
      eng.updateTurnMode();
      for (let i = 0; i < 2; i++) eng.handlePlayerCommand(id, { type: 'move', dx: 0, dy: 1 });
      expect([eng.state.heroes[id].x, eng.state.heroes[id].y]).toEqual([x, y]);
    };
    const s = lay(f, room('cistern_memorial'));
    put('p2', 12, 12);
    go('p1', 18, 10);
    go('p2', 4, 5);
    expect(s.room!.done).toBe(true);
    expect(f.groundItems.map((g) => g.item.templateId)).toEqual(['weapon_riveters_pike']);
    f.groundItems = [];
    lay(f, room('silt_market'));
    eng.state.sharedGold = 90;
    put('p2', 12, 12);
    go('p1', 8, 5);
    go('p1', 8, 5);
    expect(eng.state.sharedGold).toBe(20);
  });
});

describe('found objects do what they say', () => {
  const start = (...ids: string[]) => {
    const g = solo('fossil_gallery');
    g.f.stories = [];
    ids.forEach((id, i) => {
      const it = createItemFromTemplate(id, `f${i}`);
      if (isTrinket(it)) g.eng.state.hero.equipment.trinket = it;
      else g.eng.state.hero.inventory.push(it);
    });
    return g;
  };

  it('Drain Lantern: no oil burns while wading, and it flares on dry ground', () => {
    const { eng, f, walk } = start('artifact_drain_lantern');
    getTile(f, 6, 6)!.type = TileType.Water;
    getTile(f, 8, 8)!.type = TileType.DoorSecret;
    walk(6, 6);
    const oil = eng.state.hero.torchFuel;
    burnTorch(eng.state.hero);
    expect(eng.state.hero.torchFuel).toBe(oil);
    eng.moveOrAct(0, 1);
    expect(f.flares?.length).toBe(1);
    expect(getTile(f, 8, 8)!.type).toBe(TileType.DoorClosed);
  });

  it('Porcelain Insulator: takes one jolt, cracks, and does not take a second', () => {
    const { eng, f } = start('artifact_porcelain_insulator');
    const h = eng.state.hero;
    for (const x of [8, 9]) getTile(f, x, 8)!.type = TileType.Water;
    Object.assign(h, { x: 9, y: 8 });
    let hurt = 0;
    const jolt = () => conductShock({ floor: f, heroes: [h], events: eng.events, addLog: () => {}, damageHero: (_h: unknown, n: number) => { hurt += n; }, damageEnemy: () => {} } as never, 8, 8, 20);
    jolt();
    expect(hurt).toBe(0);
    expect(h.inventory.some((i) => i.templateId === 'artifact_cracked_insulator')).toBe(true);
    jolt();
    expect(hurt).toBeGreaterThan(0);
  });

  it('Petition Seal opens one locked door and is gone; chalk and the lamp are used up where you stand', () => {
    const { eng, f } = start('artifact_petition_seal', 'surveyors_chalk', 'glassroot_lamp');
    const h = eng.state.hero;
    Object.assign(h, { x: 8, y: 8 });
    getTile(f, 9, 8)!.type = TileType.DoorLocked;
    eng.moveOrAct(1, 0);
    expect(getTile(f, 9, 8)!.type).toBe(TileType.DoorOpen);
    expect(h.inventory.some((i) => i.templateId === 'artifact_petition_seal')).toBe(false);
    expect(eng.useItem('f1')).toBe(true);
    expect(f.mapNotes!.some((n) => n.x === 8 && n.y === 8 && n.label === 'Chalk mark')).toBe(true);
    expect(eng.useItem('f2')).toBe(true);
    expect(f.flares!.find((q) => q.x === 8)!.turns).toBeGreaterThan(50);
    expect(h.inventory.filter((i) => i.id === 'f1' || i.id === 'f2')).toEqual([]);
  });

  it('every class reads every exhibit in its own words', () => {
    expect(EXHIBIT.length).toBeGreaterThanOrEqual(9);
    for (const d of EXHIBIT) {
      const lines = CLASSES.map((c) => classReading(d.id, c));
      expect(lines.every(Boolean), d.id).toBe(true);
      expect(new Set(lines).size).toBe(6);
    }
  });
});

describe('the artisan and the way home', () => {
  it('Wen remembers who has seen her work, and pays the hero who saw most of it', () => {
    const { eng, f, loot } = solo('fossil_gallery');
    const h = eng.state.hero;
    const ctx = () => (eng as unknown as { delveCtx: () => Parameters<typeof afterHeroStep>[0] }).delveCtx();
    for (const region of ['sewers', 'caves', 'halls'] as const) {
      f.region = region;
      f.stories = [{ id: `artisan_${region}`, roomId: 0, x: h.x + 1, y: h.y, props: [], found: true, commission: 'new' }];
      afterHeroStep(ctx());
      afterHeroStep(ctx());
    }
    expect(h.commission).toEqual(['sewers', 'caves', 'halls']);
    expect(loot()).toEqual(['scroll_upgrade']);
  });

  it('the closing scene changes with the relic, the terror slain, the room finished and the commission', () => {
    const base = { heroClass: 'Mage', relicsCollected: [], minibossesDefeated: [] };
    const scenes = [
      buildSurfaceReturnScene(base),
      buildSurfaceReturnScene({ ...base, relicsCollected: ['Stormglass Phial'] }),
      buildSurfaceReturnScene({ ...base, minibossesDefeated: ['The Tax Hound'] }),
      buildSurfaceReturnScene({ ...base, roomsFinished: ['cistern_memorial'] }),
      buildSurfaceReturnScene({ ...base, explorerSaved: true }),
      buildSurfaceReturnScene({ ...base, commission: 4 }),
    ];
    expect(new Set(scenes).size).toBe(scenes.length);
    expect(scenes[1]).toContain('Stormglass Phial');
    expect(scenes[3]).toContain('Tamsin');
  });
});
