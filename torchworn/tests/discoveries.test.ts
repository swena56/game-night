import { describe, expect, it } from 'vitest';
import { bumpDiscovery, describeDiscovery } from '../src/core/actions/discovery';
import { DISCOVERY_JOURNAL } from '../src/core/discoveryLore';
import { CoopEngine } from '../src/core/coopEngine';
import { createItemFromTemplate } from '../src/core/content';
import { generateFloor, isBossDepth } from '../src/core/dungeon';
import { ECHOES, stageEcho } from '../src/core/echoes';
import { GameEngine } from '../src/core/engine';
import { getTile, isPassable } from '../src/core/fov';
import { GUARDIAN_OMEN, isFrayed, SIGNS, TRACE, type SeeBy } from '../src/core/hiddenSigns';
import { TORCH_MAX } from '../src/core/light';
import { SeededRNG } from '../src/core/rng';
import { sanityOf } from '../src/core/sanity';
import { rollStrange, STRANGE_ROOMS, strangeDef, type StrangeId } from '../src/core/strangeRooms';
import { TileType, type DungeonFloor, type Item, type RegionId, type SimEvent } from '../src/core/types';
import { floodMask } from '../src/core/variety';
import { VEILED_DEFS, type VeiledThing } from '../src/core/veiled';
import { JOURNAL_ENTRIES, JOURNAL_TOPICS, journalTopic, MYSTERIES } from '../src/core/worldLore';

const floorAt = (depth: number, seed: number, opts = {}): DungeonFloor => {
  let id = 0;
  return generateFloor(depth, seed, 'normal', () => `d${id++}`, 25, false, 1, [], opts);
};
const floors: DungeonFloor[] = [];
for (let s = 0; s < 26; s++) for (let d = 1; d <= 24; d++) if (!isBossDepth(d)) floors.push(floorAt(d, 9000 + s * 131 + d));

/** An empty, unlit stone hall with the hero in the middle, and everything it logs and emits. */
function hall(region: RegionId = 'caves', depth = 12) {
  const eng = new GameEngine({ seed: `DISC-${region}`, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  const floor = eng.getFloor();
  for (const k of ['torches', 'sconces', 'flares', 'campfires', 'stations', 'enemies', 'groundItems', 'chests', 'shrines', 'barrels', 'ambushes', 'encounters', 'vignettes', 'stories', 'challengeRooms', 'puzzles', 'covers'] as const) (floor as unknown as Record<string, unknown>)[k] = [];
  for (const k of ['landmark', 'chamber', 'spectral', 'modifier', 'inscription', 'wayside', 'explorer', 'questNpc', 'guttering', 'hollow', 'signs', 'echoes', 'strange', 'veiled'] as const) (floor as unknown as Record<string, unknown>)[k] = undefined;
  Object.assign(floor, { depth, region });
  for (let y = 0; y < floor.height; y++) for (let x = 0; x < floor.width; x++) {
    const edge = x === 0 || y === 0 || x === floor.width - 1 || y === floor.height - 1;
    Object.assign(floor.tiles[y * floor.width + x], { type: edge ? TileType.Wall : TileType.Floor, roomId: 0, fire: 0, toxicGas: 0, paralyticGas: 0, trap: undefined, steam: 0, oil: 0, explored: false });
  }
  floor.rooms = [{ id: 0, x: 1, y: 1, w: floor.width - 2, h: floor.height - 2, kind: 'standard' }];
  const hero = eng.state.hero;
  Object.assign(hero, { x: Math.floor(floor.width / 2), y: Math.floor(floor.height / 2), statuses: [], sanity: 100, torchFuel: TORCH_MAX, torchStance: 'bright', inventory: [], gold: 0 });
  floor.exit = { x: 2, y: 2 };
  eng.recomputeFOV();
  const events: SimEvent[] = [];
  eng.events.subscribe((e) => events.push(e));
  const logs = () => eng.state.log.map((l) => l.text).join('\n');
  const at = (dx: number, dy: number) => floor.tiles[(hero.y + dy) * floor.width + hero.x + dx];
  const found = () => events.filter((e) => e.type === 'discovery').map((e) => (e as { entry: string }).entry);
  return { eng, floor, hero, events, logs, at, found, wait: () => { events.length = 0; eng.waitTurn(); } };
}
type Hall = ReturnType<typeof hall>;

const item = (tpl: string): Item => createItemFromTemplate(tpl, `t_${tpl}`, { identified: true });
function withRoom(h: Hall, id: StrangeId, extra: { item?: Item; price?: number } = {}): () => boolean {
  const x = h.hero.x + 1, y = h.hero.y;
  h.at(1, 0).type = TileType.Statue;
  h.floor.strange = { id, roomId: 0, x, y, props: [], ...extra };
  return () => h.eng.moveOrAct(1, 0);
}
const carried = (h: Hall) => [...h.floor.groundItems.map((g) => g.item), ...h.hero.inventory].map((i) => i.templateId);

describe('discoveries: placement', () => {
  it('is the same for the same seed, and every kind turns up somewhere', () => {
    for (const [d, s] of [[3, 11], [8, 22], [13, 33], [18, 44], [23, 55]]) {
      const pick = (f: DungeonFloor) => JSON.stringify([f.signs, f.echoes, f.strange, f.veiled]);
      expect(pick(floorAt(d, s))).toBe(pick(floorAt(d, s)));
    }
    const all = <T,>(xs: (T | undefined)[]) => new Set(xs.filter(Boolean));
    expect(all(floors.flatMap((f) => (f.signs ?? []).map((s) => s.id))).size).toBe(SIGNS.length);
    expect(all(floors.flatMap((f) => (f.echoes ?? []).map((e) => e.id))).size).toBe(ECHOES.length);
    expect(all(floors.map((f) => f.strange?.id)).size).toBeGreaterThanOrEqual(STRANGE_ROOMS.filter((r) => r.minDepth <= 25).length - 1);
    expect(all(floors.map((f) => f.veiled?.kind)).size).toBe(3);
  });

  it('strange rooms stay rare: some floors have one, most have none, and storied ones are the rarest', () => {
    const share = floors.filter((f) => f.strange).length / floors.length;
    expect(share).toBeGreaterThan(0.12);
    expect(share).toBeLessThan(0.35);
    const rng = new SeededRNG('tiers');
    const n = { uncommon: 0, rare: 0, storied: 0 };
    for (let i = 0; i < 600; i++) n[rollStrange({ depth: 18, region: 'metropolis', enemies: [], modifier: undefined }, rng)[0].tier]++;
    expect(n.uncommon).toBeGreaterThan(n.rare);
    expect(n.rare).toBeGreaterThan(n.storied);
    expect(n.storied).toBeGreaterThan(0);
  });

  it('a room that starts a fight is never drawn on a swarm floor or a crowded one', () => {
    const rng = new SeededRNG('budget');
    for (let i = 0; i < 200; i++) for (const r of rollStrange({ depth: 18, region: 'halls', enemies: [], modifier: 'swarm' }, rng)) expect(r.fight, r.id).toBeFalsy();
  });

  it('cuts nothing off, shares no tile, and sits where it can be used', () => {
    for (const f of floors) {
      const m = floodMask(f, f.entrance.x, f.entrance.y);
      const open = (x: number, y: number) => m[y * f.width + x] === 1;
      expect(open(f.exit.x, f.exit.y), `exit d${f.depth}`).toBe(true);
      const tiles: string[] = [];
      for (const s of f.signs ?? []) { expect(open(s.x, s.y), s.id).toBe(true); tiles.push(`${s.x},${s.y}`); }
      for (const e of f.echoes ?? []) expect(open(e.x, e.y), e.id).toBe(true);
      if (f.strange) {
        const s = f.strange;
        expect(getTile(f, s.x, s.y)!.type).toBe(TileType.Statue);
        expect([[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => open(s.x + dx, s.y + dy)).length, s.id).toBeGreaterThanOrEqual(1);
        for (const p of s.props) expect(open(Math.round(p.x), Math.round(p.y)) || (Math.round(p.x) === s.x && Math.round(p.y) === s.y), `${s.id} ${p.k}`).toBe(true);
        expect((f.stories ?? []).some((q) => q.roomId === s.roomId)).toBe(false);
        tiles.push(`${s.x},${s.y}`);
      }
      if (f.veiled) {
        const v = f.veiled;
        expect(getTile(f, v.x, v.y)!.type).toBe(TileType.Wall);
        expect(open(v.fx, v.fy)).toBe(true);
        for (const c of v.cells ?? []) expect(getTile(f, c.x, c.y)!.type).toBe(TileType.Wall);
        tiles.push(`${v.x},${v.y}`);
      }
      for (const c of [...f.chests, ...f.groundItems]) tiles.push(`${c.x},${c.y}`);
      const mine = tiles.filter((t, i) => tiles.indexOf(t) !== i && ((f.signs ?? []).some((s) => `${s.x},${s.y}` === t) || (f.strange && `${f.strange.x},${f.strange.y}` === t)));
      expect(mine, `d${f.depth}`).toEqual([]);
    }
  });

  it('a competitive match has none of it', () => {
    for (let s = 0; s < 40; s++) {
      const f = floorAt(7 + (s % 3), 400 + s, { chambers: false });
      expect([f.signs, f.echoes, f.strange, f.veiled]).toEqual([undefined, undefined, undefined, undefined]);
    }
  });

  it('nothing it says to the player gives away how deep the descent goes', () => {
    const said = [...Object.values(GUARDIAN_OMEN), ...Object.values(TRACE), ...STRANGE_ROOMS.flatMap((r) => [r.line, r.offer, r.spent]), ...Object.values(VEILED_DEFS).flatMap((v) => [v.see, v.offer, v.spent]), ...ECHOES.flatMap((e) => [e.line, e.deep?.line ?? ''])];
    const mine = DISCOVERY_JOURNAL.map((e) => e.text);
    for (const t of [...said, ...mine]) expect(t).not.toMatch(/\b(25|twenty-five|2[0-9]th)\b|floor \d|Vaelor/i);
  });
});

describe('hidden signs: each reads by one kind of light', () => {
  const sign = (by: SeeBy) => SIGNS.find((s) => s.by === by)!.id;
  const put = (h: Hall, by: SeeBy) => { h.floor.signs = [{ id: sign(by), x: h.hero.x, y: h.hero.y, gift: 'calm' }]; return h.floor.signs[0]; };
  const wrong: Record<SeeBy, (h: Hall) => void> = {
    flame: (h) => { h.hero.torchStance = 'low'; h.hero.torchFuel = 40; },
    fire: () => {},
    cold: (h) => { h.at(1, 0).type = TileType.Crystal; }, // a strong torch drowns it
    dark: () => {},
    fray: () => {},
  };
  const right: Record<SeeBy, (h: Hall) => void> = {
    flame: (h) => { h.hero.torchStance = 'bright'; h.hero.torchFuel = TORCH_MAX; },
    fire: (h) => { h.floor.sconces = [{ id: 's', x: h.hero.x + 1, y: h.hero.y, fx: h.hero.x + 1, fy: h.hero.y, lit: true, roomId: 0 }]; },
    cold: (h) => { h.hero.torchStance = 'doused'; },
    dark: (h) => { h.hero.torchStance = 'doused'; },
    fray: (h) => { h.hero.sanity = 45; },
  };
  for (const by of ['flame', 'fire', 'cold', 'dark', 'fray'] as const) {
    it(`${by}: the trace is pointed out once by the wrong light, and it reads once by the right one`, () => {
      const h = hall();
      const s = put(h, by);
      wrong[by](h);
      h.wait();
      expect(s.read, 'too early').toBeFalsy();
      expect(s.hinted).toBe(true);
      expect(h.logs()).toContain(TRACE[by]);
      h.wait();
      expect(h.logs().split(TRACE[by]).length - 1).toBe(1);
      right[by](h);
      h.wait();
      expect(s.read).toBe(true);
      expect(h.found()).toEqual([sign(by)]);
      h.wait();
      expect(h.found()).toEqual([]);
    });
  }

  it('a spell loosed beside a cold sign reads it without putting the torch out', () => {
    const h = hall();
    const s = put(h, 'cold');
    h.hero.oilTurns = { lumen: 5 };
    h.wait();
    expect(s.read).toBe(true);
  });

  it('a mind too far gone reads nothing: the frayed sign is lost below 20', () => {
    const h = hall();
    const s = put(h, 'fray');
    h.hero.sanity = 10;
    h.wait();
    expect(s.read).toBeFalsy();
  });

  it('a cache is paid once, also across a save, and seams and stairs are shown', () => {
    const h = hall();
    h.floor.signs = [{ id: sign('flame'), x: h.hero.x, y: h.hero.y, gift: 'cache', item: item('oil_flask') }];
    h.wait();
    expect(h.floor.groundItems).toHaveLength(1);
    const again = GameEngine.fromState(JSON.parse(JSON.stringify(h.eng.state)));
    expect(again.getFloor().signs?.[0].read).toBe(true);
    again.waitTurn();
    expect([...again.getFloor().groundItems.map((g) => g.item), ...again.state.hero.inventory].filter((i) => i.templateId === 'oil_flask')).toHaveLength(1);

    const g = hall();
    g.at(5, 5).type = TileType.DoorSecret;
    g.floor.signs = [{ id: sign('flame'), x: g.hero.x, y: g.hero.y, gift: 'seams' }];
    g.wait();
    expect(g.at(5, 5).type).toBe(TileType.DoorClosed);
    const w = hall();
    w.floor.tiles[2 * w.floor.width + 2].explored = false;
    w.floor.signs = [{ id: sign('flame'), x: w.hero.x, y: w.hero.y, gift: 'way' }];
    w.wait();
    expect(w.floor.mapNotes?.some((n) => n.x === 2 && n.y === 2)).toBe(true);
  });
});

describe('echoes', () => {
  const put = (h: Hall, id = 'echo_cut_bridge') => { h.floor.echoes = [{ id, roomId: 0, x: h.hero.x + 1, y: h.hero.y }]; return h.floor.echoes[0]; };
  it('plays once when it is quiet, waits while something hunts the hero, and costs no turn', () => {
    const h = hall();
    const e = put(h);
    h.eng.debugSpawnEnemyAt('skeleton', h.hero.x + 5, h.hero.y);
    Object.assign(h.floor.enemies[0], { aiState: 'hunting', alerted: true });
    h.wait();
    expect(e.seen).toBeFalsy();
    h.eng.debugClearEnemies();
    const turn = h.eng.state.turn;
    h.wait();
    expect(e.seen).toBe(true);
    expect(h.eng.state.turn).toBe(turn + 1);
    expect(h.found()).toEqual(['echo_cut_bridge']);
    expect(h.events.filter((x) => x.type === 'echo')).toHaveLength(1);
    h.wait();
    expect(h.events.filter((x) => x.type === 'echo')).toHaveLength(0);
  });

  it('shows the rest of it, once, to a frayed mind that comes back', () => {
    const h = hall();
    const e = put(h);
    h.wait();
    h.hero.sanity = 40;
    h.wait();
    expect(e.deep).toBe(true);
    expect(h.found()).toEqual(['deep_echo_caves']);
    h.wait();
    expect(h.found()).toEqual([]);
  });

  it('stages every echo on every floor inside the map, for a few seconds and no more', () => {
    for (const f of floors) for (const e of f.echoes ?? []) for (const deep of [false, true]) {
      const figs = stageEcho(f, e, deep);
      expect(figs.length, e.id).toBeGreaterThan(0);
      expect(figs.length).toBeLessThanOrEqual(8);
      for (const g of figs) {
        expect(g.delay + g.secs).toBeLessThanOrEqual(6);
        for (const p of g.path) expect(p.x >= -1 && p.y >= -1 && p.x <= f.width && p.y <= f.height, e.id).toBe(true);
      }
    }
  });
});

describe('strange rooms', () => {
  it('ask first and cost nothing until taken up', () => {
    for (const def of STRANGE_ROOMS) {
      const h = hall();
      const bump = withRoom(h, def.id, { item: item('oil_flask'), price: 30 });
      const before = [h.hero.gold, h.hero.hp, h.hero.inventory.length, h.floor.enemies.length, h.floor.groundItems.length];
      bump();
      expect([h.hero.gold, h.hero.hp, h.hero.inventory.length, h.floor.enemies.length, h.floor.groundItems.length], def.id).toEqual(before);
      expect(h.floor.strange!.done, def.id).toBeFalsy();
      expect(h.logs()).toContain('Bump again');
      expect(describeDiscovery(h.floor, h.hero.x + 1, h.hero.y)?.title).toBe(def.name);
    }
  });

  it('pay once: a third bump, or a bump after a save, gives nothing more', () => {
    for (const def of STRANGE_ROOMS) {
      const h = hall();
      h.hero.gold = 500;
      h.hero.maxHp = h.hero.hp = 90;
      const bump = withRoom(h, def.id, { item: item('scroll_identify'), price: 30 });
      bump();
      h.floor.enemies = [];
      h.hero.torchFuel = TORCH_MAX;
      bump();
      expect(h.floor.strange!.done, def.id).toBe(true);
      h.eng.debugClearEnemies();
      const n = () => carried(h).filter((t) => t === 'scroll_identify').length;
      const had = n(), gold = h.hero.gold;
      expect(had, def.id).toBeLessThanOrEqual(1);
      bump();
      expect(n(), def.id).toBe(had);
      expect(h.hero.gold).toBe(gold);
      const eng = GameEngine.fromState(JSON.parse(JSON.stringify(h.eng.state)));
      expect(eng.getFloor().strange?.done, def.id).toBe(true);
      eng.moveOrAct(1, 0);
      const s = eng.state.hero;
      expect([...eng.getFloor().groundItems.map((g) => g.item), ...s.inventory].filter((i) => i.templateId === 'scroll_identify').length, def.id).toBe(had);
    }
  });

  it('the altar wakes a blade for good health, and stops at the abyss cap', () => {
    const h = hall('caves', 27);
    const blade = item('longsword');
    h.hero.equipment.weapon = blade;
    h.hero.maxHp = h.hero.hp = 90;
    const bump = withRoom(h, 'fractured_altar');
    blade.awakened = 5;
    bump(); bump();
    expect(h.floor.strange!.done).toBeFalsy();
    expect(h.hero.maxHp).toBe(90);
    blade.awakened = 2;
    bump();
    expect([blade.awakened, h.hero.maxHp, h.floor.strange!.done]).toEqual([3, 78, true]);
  });

  it('the clock fills what was spent and wakes the floor', () => {
    const h = hall('caves', 27);
    const wand = item('wand_magic_missile');
    wand.charges = 0;
    h.hero.inventory.push(wand);
    h.hero.weaponCharges = 0;
    const bump = withRoom(h, 'gilded_clock');
    bump(); bump();
    expect(wand.charges).toBe(wand.maxCharges);
    expect(h.hero.weaponCharges).toBe(h.hero.maxWeaponCharges);
  });

  it('the shrine will not take the last of a torch, and shields the mind when fed', () => {
    const h = hall();
    const bump = withRoom(h, 'wick_shrine');
    h.hero.torchFuel = 50;
    bump(); bump();
    expect(h.floor.strange!.done).toBeFalsy();
    h.hero.torchFuel = 300;
    h.hero.sanity = 50;
    bump();
    expect(h.hero.torchFuel).toBeLessThanOrEqual(240);
    expect(sanityOf(h.hero)).toBeGreaterThanOrEqual(74);
    expect(h.hero.sanityWard).toBeGreaterThan(50);
  });

  it('the stall sells to those who can pay and feeds those who cannot', () => {
    const rich = hall();
    rich.hero.gold = 100;
    const a = withRoom(rich, 'peddlers_rest', { item: item('scroll_teleport'), price: 70 });
    a(); a();
    expect(rich.hero.gold).toBe(30);
    expect(carried(rich)).toContain('scroll_teleport');
    const poor = hall();
    poor.hero.gold = 10;
    const b = withRoom(poor, 'peddlers_rest', { item: item('scroll_teleport'), price: 70 });
    b(); b();
    expect(poor.hero.gold).toBe(10);
    expect(carried(poor)).toEqual(['ration']);
  });

  it('the shut grave rises for a torch and sleeps through the dark', () => {
    const lit = hall('prison', 8);
    const a = withRoom(lit, 'sealed_grave', { item: item('sword') });
    a(); a();
    expect(lit.floor.enemies.filter((e) => e.kind === 'skeleton')).toHaveLength(2);
    const out = hall('prison', 8);
    out.hero.torchStance = 'doused';
    const b = withRoom(out, 'sealed_grave', { item: item('sword') });
    b(); b();
    expect(out.floor.enemies).toHaveLength(0);
    expect(carried(out)).toContain('sword');
  });

  it('the library burns for a bright torch and pays in full for a low one', () => {
    const lit = hall();
    const a = withRoom(lit, 'unlit_library', { item: item('scroll_terror') });
    a(); a();
    expect(carried(lit)).toEqual([]);
    expect(lit.logs()).toContain(GUARDIAN_OMEN.caves);
    const low = hall();
    low.hero.torchStance = 'low';
    low.at(4, 4).type = TileType.DoorSecret;
    const b = withRoom(low, 'unlit_library', { item: item('scroll_terror') });
    b(); b();
    expect(carried(low)).toEqual(['scroll_terror']);
    expect(low.at(4, 4).type).toBe(TileType.DoorClosed);
  });

  it('the black hearth becomes a real hearth; the kept flame stops being one when it is taken', () => {
    const h = hall();
    const a = withRoom(h, 'black_hearth');
    a(); a();
    expect(h.floor.campfires).toHaveLength(1);
    expect(h.floor.enemies).toHaveLength(2);
    const k = hall();
    const b = withRoom(k, 'eternal_flame');
    k.floor.campfires = [{ id: `kept_${k.hero.x + 1}_${k.hero.y}`, x: k.hero.x + 1, y: k.hero.y, roomId: 0 }];
    k.hero.sanity = 30;
    k.hero.torchFuel = 100;
    b(); b();
    expect(k.floor.campfires).toHaveLength(0);
    expect(k.hero.torchFuel).toBeGreaterThan(TORCH_MAX - 5);
    expect(sanityOf(k.hero)).toBeGreaterThan(95);
    expect(k.hero.equipment.weapon?.enchant).toBe('blazing');
    expect(k.found()).toContain('who_kept_it');
  });
});

describe('veiled things', () => {
  function withVeil(h: Hall, kind: VeiledThing['kind'], extra: Partial<VeiledThing> = {}): () => boolean {
    h.at(0, -1).type = TileType.Wall;
    h.floor.veiled = { kind, x: h.hero.x, y: h.hero.y - 1, fx: h.hero.x, fy: h.hero.y, roomId: 0, ...extra };
    return () => h.eng.moveOrAct(0, -1);
  }
  it('are missed by a settled mind (which feels a draught), seen by a frayed one, and silent to a lost one', () => {
    const h = hall();
    const bump = withVeil(h, 'shrine');
    h.wait();
    expect(h.floor.veiled!.seen).toBeFalsy();
    expect(h.floor.veiled!.hinted).toBe(true);
    expect(describeDiscovery(h.floor, h.hero.x, h.hero.y - 1)).toBeNull();
    h.hero.sanity = 10;
    h.wait();
    expect(h.floor.veiled!.seen).toBeFalsy();
    h.hero.sanity = 50;
    h.wait();
    expect(h.floor.veiled!.seen).toBe(true);
    for (const lost of [90, 8]) {
      h.hero.sanity = lost;
      bump(); bump();
      expect(h.floor.veiled!.used, String(lost)).toBeFalsy();
    }
    expect(isFrayed({ sanity: 20 })).toBe(true);
    expect(isFrayed({ sanity: 60 })).toBe(false);
  });

  it('the door cuts its room only when opened, once, and it stays', () => {
    const h = hall();
    const rock = [2, 3, 4].map((n) => ({ x: h.hero.x, y: h.hero.y - n }));
    for (const c of rock) h.floor.tiles[c.y * h.floor.width + c.x].type = TileType.Wall;
    const bump = withVeil(h, 'door', { cells: rock, finds: [{ ...rock[2], item: item('oil_flask') }] });
    h.hero.sanity = 45;
    h.wait();
    bump();
    expect(getTile(h.floor, rock[0].x, rock[0].y)!.type).toBe(TileType.Wall);
    bump();
    for (const c of rock) expect(isPassable(getTile(h.floor, c.x, c.y)!.type)).toBe(true);
    expect(h.at(0, -1).type).toBe(TileType.DoorOpen);
    expect(h.floor.groundItems).toHaveLength(1);
    h.hero.sanity = 100;
    expect(isPassable(h.at(0, -1).type)).toBe(true);
  });

  it('the peddler takes one light for one thing; the shrine takes sanity for dust and never the last of it', () => {
    const h = hall();
    const trade = withVeil(h, 'peddler', { item: item('scroll_teleport') });
    h.hero.sanity = 45;
    h.wait();
    trade(); trade();
    expect(h.floor.veiled!.used).toBeFalsy();
    h.hero.inventory = [{ ...item('oil_flask'), quantity: 2 }];
    trade();
    expect(h.hero.inventory[0].quantity).toBe(1);
    expect(carried(h)).toContain('scroll_teleport');
    const s = hall();
    const tell = withVeil(s, 'shrine');
    s.hero.sanity = 45;
    s.wait();
    tell(); tell();
    expect(s.hero.salvageMaterials?.arcaneDust).toBeGreaterThan(0);
    expect(sanityOf(s.hero)).toBeGreaterThan(15);
  });
});

describe('co-op, journal and theories', () => {
  it('co-op heroes are asked separately, pay from the party purse and share the floor', () => {
    const eng = new CoopEngine('DSC', { seed: 'DSC', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'D' }, [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' }, { playerId: 'p2', name: 'Bo', heroClass: 'mage' }]);
    const [a, b] = Object.values(eng.state.heroes);
    const floor = Object.values(eng.state.floors)[0];
    floor.strange = { id: 'tenth_camp', roomId: 0, x: 0, y: 0, props: [], item: item('scroll_upgrade') };
    const ctx = (eng as unknown as { delveCtx(): Parameters<typeof bumpDiscovery>[0] }).delveCtx();
    ctx.floor.strange = floor.strange;
    expect(bumpDiscovery(ctx, 0, 0, a, 'Ann')).toBe(true);
    expect(bumpDiscovery(ctx, 0, 0, b, 'Bo')).toBe(true);
    expect(floor.strange.done).toBeFalsy();
    bumpDiscovery(ctx, 0, 0, b, 'Bo');
    expect(floor.strange.done).toBe(true);
    const n = ctx.floor.groundItems.length;
    bumpDiscovery(ctx, 0, 0, a, 'Ann');
    expect(ctx.floor.groundItems.length).toBe(n);
  });

  it('every entry is filed under one topic and every topic has entries in every region or two', () => {
    for (const t of JOURNAL_TOPICS) expect(new Set(JOURNAL_ENTRIES.filter((e) => journalTopic(e) === t.id).map((e) => e.region)).size, t.id).toBeGreaterThanOrEqual(4);
  });

  it('the thread runs the whole way down: the new questions have clues in at least three regions', () => {
    for (const id of ['the_dark', 'the_hollow']) {
      const m = MYSTERIES.find((q) => q.id === id)!;
      expect(new Set(m.clues.map((c) => JOURNAL_ENTRIES.find((e) => e.id === c)?.region)).size, id).toBeGreaterThanOrEqual(3);
    }
    expect(strangeDef('tenth_camp')!.tier).toBe('storied');
  });
});
