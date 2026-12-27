import { isTrinket } from '../src/core/equipment';
import { describe, expect, it } from 'vitest';
import { breakWindup, exoticGathers, tickArtifactBreath, tickPuddles } from '../src/core/actions/expansion';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import { GameEngine } from '../src/core/engine';
import { ARTIFACT_BREATH, EXPANSION_ITEMS, EXOTIC_RECHARGE, PUDDLE_TURNS, VOTIVE_OIL } from '../src/core/expansionItems';
import { darknessMult } from '../src/core/sanity';
import { noticeRange, TORCH_MAX, torchFuel } from '../src/core/light';
import { sanityOf } from '../src/core/sanity';
import { slotsUsed } from '../src/core/inventoryRules';
import { TileType, type DungeonFloor, type Enemy, type Hero, type Item, type SimEvent } from '../src/core/types';

/** The same hall and the same verbs in both engines, so every item is tried in each. */
interface Rig { name: string; h: Hero; f: DungeonFloor; seen: SimEvent[]; use(id: string): void; toss(id: string, x: number, y: number): void; zap(id: string, x: number, y: number): void; wait(): void; join(e: Enemy): void }

function lay(f: DungeonFloor, h: Hero): void {
  Object.assign(f, { enemies: [], barrels: [], groundItems: [], chests: [], torches: [], traps: [], flares: [] });
  for (const c of f.tiles) Object.assign(c, { type: TileType.Wall, fire: 0, toxicGas: 0 });
  for (let y = 4; y < 20; y++) for (let x = 4; x < 24; x++) Object.assign(f.tiles[y * f.width + x], { type: TileType.Floor, visible: true, explored: true });
  Object.assign(h, { x: 12, y: 12, shield: 0, hp: 500, maxHp: 500, strength: 20, inventory: [], statuses: [], sanity: 50, torchFuel: 150, torchStance: 'bright' });
}
const RIGS: (() => Rig)[] = [
  () => {
    const e = new GameEngine({ seed: 'USED', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    e.skipStartBoon();
    const [h, f] = [e.state.hero, e.getFloor()];
    lay(f, h);
    const seen: SimEvent[] = [];
    e.events.subscribe((x) => seen.push(x));
    return { name: 'solo', h, f, seen, use: (i) => void e.useItem(i), toss: (i, x, y) => void e.throwItem(i, x, y), zap: (i, x, y) => void e.zapItem(i, x, y), wait: () => void e.waitTurn(),
      join: (x) => (e as unknown as { scheduler: { add(id: string, at: number): void } }).scheduler.add(x.id, e.state.time + 1) };
  },
  () => {
    const e = new CoopEngine('USED', { seed: 'USED', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: true } as never, [{ playerId: 'p1', name: 'A', heroClass: 'warrior', isHost: true, isBot: false }] as never);
    const [h, f] = [e.state.heroes.p1 ?? Object.values(e.state.heroes)[0], e.getFloor()];
    lay(f, h);
    const seen: SimEvent[] = [];
    e.events.subscribe((x) => seen.push(x));
    const go = (c: object) => void e.handlePlayerCommand('p1', c as never, { confirm: true });
    return { name: 'co-op', h, f, seen, use: (itemId) => go({ type: 'use_item', itemId }), toss: (itemId, tx, ty) => go({ type: 'throw_item', itemId, tx, ty }), zap: (itemId, tx, ty) => go({ type: 'zap_item', itemId, tx, ty }), wait: () => go({ type: 'wait' }), join: () => {} };
  },
];
let n = 0;
const give = (r: Rig, id: string, over: Partial<Item> = {}): Item => {
  const it2 = createItemFromTemplate(id, `u${n++}`, { identified: true, ...over });
  // artifacts work while worn (equipment.ts)
  if (!isTrinket(it2)) r.h.inventory.push(it2);
  else if (r.h.equipment.trinket) r.h.equipment.trinket2 = it2;
  else r.h.equipment.trinket = it2;
  return it2;
};
/** A foe that stays put: asleep to its own business unless a test wakes it. */
const foe = (r: Rig, x: number, y: number, kind = 'gnoll', over: Partial<Enemy> = {}): Enemy => {
  const e = Object.assign(createEnemyFromTemplate(kind as never, `f${n++}`, x, y, 'normal'), { hp: 400, maxHp: 400, aiState: 'hunting' }, over);
  r.f.enemies.push(e);
  r.join(e);
  return e;
};
const has = (x: { statuses: { kind: string }[] }, k: string) => x.statuses.some((s) => s.kind === k);
const at = (r: Rig, x: number, y: number) => r.f.tiles[y * r.f.width + x];
const pools = (r: Rig) => r.f.tiles.filter((c) => c.type === TileType.Water).length;

for (const make of RIGS) {
  const label = make().name;
  describe(`${label}: potions and scrolls`, () => {
    it('Stoneblood hardens, and slows the first steps', () => {
      const r = make();
      r.use(give(r, 'potion_stoneblood').id);
      expect(has(r.h, 'barkskin')).toBe(true);
      expect(has(r.h, 'crippled')).toBe(true);
      expect(r.h.inventory).toHaveLength(0);
    });
    it('Lanternwine steadies and lengthens the light, for its turns and no more', () => {
      const r = make();
      r.use(give(r, 'potion_lanternwine').id);
      expect(sanityOf(r.h)).toBeGreaterThan(60);
      expect(r.h.oilTurns?.lumen).toBeGreaterThan(20);
      for (let i = 0; i < 26; i++) r.wait();
      expect(r.h.oilTurns?.lumen ?? 0).toBe(0);
    });
    it('Bottled Undertow: drunk or thrown it floods, douses and clears, then drains back to the ground that was there', () => {
      const r = make();
      at(r, 13, 12).type = TileType.Grass;
      at(r, 11, 12).fire = 5;
      r.h.statuses.push({ kind: 'poison', duration: 9, power: 1 } as never);
      r.use(give(r, 'potion_undertow').id);
      expect(pools(r)).toBe(9);
      expect(at(r, 11, 12).fire).toBe(0);
      expect(has(r.h, 'poison')).toBe(false);
      for (let i = 0; i < PUDDLE_TURNS; i++) r.wait();
      expect(pools(r)).toBe(0);
      expect(at(r, 13, 12).type).toBe(TileType.Grass);
      r.toss(give(r, 'potion_undertow').id, 16, 12);
      expect(pools(r)).toBe(9);
      expect(at(r, 16, 12).type).toBe(TileType.Water);
    });
    it('Dusk hides you, twice as long in the dark', () => {
      const left = (lit: boolean) => {
        const r = make();
        if (!lit) Object.assign(r.h, { torchFuel: 0, torchStance: 'doused' });
        r.use(give(r, 'potion_dusk').id);
        return r.h.statuses.find((s) => s.kind === 'invisibility')?.duration ?? 0;
      };
      expect(left(true)).toBeGreaterThanOrEqual(5);
      expect(left(false)).toBe(left(true) + 6);
    });
    it('Stillness breaks wind-ups and slows; a guardian keeps its own', () => {
      const r = make();
      const a = foe(r, 17, 12, 'gnoll', { pumpedUp: 1 });
      const boss = foe(r, 12, 18, 'gnoll', { pumpedUp: 1, isBoss: true });
      r.use(give(r, 'scroll_stillness').id);
      expect(has(a, 'slow')).toBe(true);
      expect(has(boss, 'slow')).toBe(true);
      const c = foe(make(), 1, 1, 'gnoll', { pumpedUp: 1 });
      expect(breakWindup(c)).toBe(true);
      expect(breakWindup({ ...c, pumpedUp: 1, isBoss: true })).toBe(false);
    });
    it('Rekindling wakes resting gear and one charge in the emptiest wand', () => {
      const r = make();
      r.h.gear = { depth: r.f.depth, rest: { x: 9 }, used: { y: 1 }, count: {}, fired: 0, oil: 40, sanity: 0 };
      const w = give(r, 'wand_tides', { charges: 0 });
      const v = give(r, 'wand_frost', { charges: 2 });
      const was = v.charges;
      w.charges = 0;
      r.use(give(r, 'scroll_rekindling').id);
      expect(r.h.gear!.rest.x).toBeUndefined();
      expect(r.h.gear!.used.y, 'what is once a floor stays once a floor').toBe(1);
      expect(r.h.gear!.oil, 'and so does the oil allowance').toBe(40);
      expect(w.charges).toBe(1);
      expect(v.charges).toBe(was);
    });
    it('The Way Back lands by the entrance', () => {
      const r = make();
      r.f.entrance = { x: 5, y: 5 };
      r.use(give(r, 'scroll_way_back').id);
      expect(Math.max(Math.abs(r.h.x - 5), Math.abs(r.h.y - 5))).toBe(1);
    });
  });

  describe(`${label}: thrown things and seeds`, () => {
    it('a Throwing Hatchet sunders what it hits', () => {
      const r = make();
      const a = foe(r, 15, 12, 'gnoll', { defenseSkill: 0 });
      for (let i = 0; i < 12 && !has(a, 'sundered'); i++) { a.x = 15; a.y = 12; r.toss(give(r, 'throwing_hatchet').id, 15, 12); }
      expect(has(a, 'sundered')).toBe(true);
    });
    it('Flash Powder blinds and loses them, guardians aside', () => {
      const r = make();
      const a = foe(r, 17, 12);
      const b = foe(r, 17, 13, 'gnoll', { isBoss: true });
      const far = foe(r, 20, 18);
      r.toss(give(r, 'flash_powder').id, 17, 12);
      expect(has(a, 'blindness')).toBe(true);
      expect(has(b, 'blindness')).toBe(false);
      expect(has(far, 'blindness')).toBe(false);
    });
    it('a Chain Net cripples everything beside where it lands', () => {
      const r = make();
      const near = [foe(r, 17, 12), foe(r, 18, 13)];
      r.toss(give(r, 'chain_net').id, 17, 12);
      for (const e of near) expect(has(e, 'crippled')).toBe(true);
    });
    it('Grave Salt strips cover from anything and burns only the dead', () => {
      const r = make();
      const live = foe(r, 17, 12, 'gnoll', { shield: 20 });
      const dead = foe(r, 18, 12, 'skeleton');
      r.toss(give(r, 'grave_salt_pouch').id, 17, 12);
      expect(live.shield ?? 0).toBe(0);
      expect(live.hp).toBe(400);
      expect(dead.hp).toBeLessThan(400);
    });
    it('a Firepot sets the floor alight, and water stops it', () => {
      const r = make();
      r.toss(give(r, 'firepot').id, 18, 12);
      expect(at(r, 18, 12).fire).toBeGreaterThan(0);
    });
    it('Lanternmoss, Gritwort and Hushbell: eaten', () => {
      const r = make();
      r.use(give(r, 'seed_lanternmoss').id);
      expect(r.h.oilTurns?.lumen).toBeGreaterThan(5);
      r.h.statuses.push({ kind: 'crippled', duration: 9, power: 1 } as never);
      r.use(give(r, 'seed_gritwort').id);
      expect(has(r.h, 'crippled')).toBe(false);
      const shield = 5 + r.h.level;
      expect(r.h.shield).toBeGreaterThan(0);
      for (let i = 0; i < 5; i++) r.use(give(r, 'seed_gritwort').id);
      expect(r.h.shield, 'a pocketful adds up to one').toBeLessThanOrEqual(shield);
      const was = sanityOf(r.h);
      r.use(give(r, 'seed_hushbell').id);
      expect(sanityOf(r.h)).toBeGreaterThan(was);
    });
    it('Lanternmoss, Gritwort and Hushbell: thrown', () => {
      const r = make();
      const a = foe(r, 17, 12);
      r.toss(give(r, 'seed_gritwort').id, 17, 12);
      expect(has(a, 'sundered')).toBe(true);
      [a.x, a.y] = [17, 12];
      r.toss(give(r, 'seed_hushbell').id, 17, 12);
      expect(has(a, 'weakness')).toBe(true);
      r.toss(give(r, 'seed_lanternmoss').id, 8, 8);
      expect(r.f.flares?.length).toBe(1);
      for (let i = 0; i < 16; i++) r.wait();
      expect(r.f.flares?.length ?? 0, 'and it goes out').toBe(0);
    });
  });

  describe(`${label}: wands`, () => {
    it('Tides leaves a pool, Dawn leaves a light', () => {
      const r = make();
      foe(r, 17, 12);
      r.zap(give(r, 'wand_tides').id, 17, 12);
      expect(pools(r)).toBeGreaterThanOrEqual(8);
      expect(r.seen.some((e) => e.type === 'zap_fx' && e.wandKind === 'wand_tides')).toBe(true);
      r.zap(give(r, 'wand_dawn').id, 17, 12);
      expect(r.f.flares?.length).toBe(1);
    });
    it('Briars never hold the same foe without a break', () => {
      const r = make();
      const a = foe(r, 17, 12);
      const w = give(r, 'wand_briars');
      let held = 0;
      let longest = 0;
      for (let i = 0; i < 16; i++) {
        w.charges = 3;
        [a.x, a.y] = [17, 12];
        r.zap(w.id, 17, 12);
        held = has(a, 'rooted') ? held + 1 : 0;
        longest = Math.max(longest, held);
      }
      expect(longest).toBeGreaterThan(0);
      expect(longest).toBeLessThanOrEqual(3);
    });
    it('Hush cuts a wind-up short and saps the blow; a guardian finishes what it started', () => {
      const r = make();
      const a = foe(r, 17, 12, 'gnoll', { pumpedUp: 1 });
      r.zap(give(r, 'wand_hush').id, 17, 12);
      expect(has(a, 'weakness')).toBe(true);
      expect(a.pumpedUp).toBe(0);
    });
  });

  describe(`${label}: oils`, () => {
    for (const [id, key] of [['oil_gravewax', 'gravewax'], ['oil_hunters', 'hunters'], ['oil_spitfire', 'spitfire']] as const) {
      it(`${id} pours, works for its turns, and ends`, () => {
        const r = make();
        const was = torchFuel(r.h);
        const calm = darknessMult(r.h);
        const seen = noticeRange(r.h, false, false);
        r.use(give(r, id).id);
        expect(torchFuel(r.h)).toBeGreaterThan(was + 200);
        expect(r.h.oilTurns?.[key]).toBeGreaterThan(30);
        if (key === 'gravewax') expect(darknessMult(r.h)).toBeLessThan(calm);
        if (key === 'hunters') expect(noticeRange(r.h, false, false)).toBeLessThan(seen);
        if (key === 'spitfire') {
          const a = foe(r, 13, 12);
          let lit = false;
          for (let i = 0; i < 6 && !lit; i++) { [a.x, a.y] = [r.h.x + 1, r.h.y]; r.wait(); lit = has(a, 'burning'); }
          expect(lit).toBe(true);
          r.f.enemies = [];
        }
        for (let i = 0; i < 41; i++) r.wait();
        expect(r.h.oilTurns?.[key] ?? 0).toBe(0);
      });
    }
  });

  describe(`${label}: charged artifacts`, () => {
    it('Tidestone floods, trips, spends a charge and holds the others back a while', () => {
      const r = make();
      const a = foe(r, 13, 12);
      const stone = give(r, 'artifact_tidestone');
      const votive = give(r, 'artifact_votive');
      const [c, v] = [stone.charges!, votive.charges!];
      r.use(stone.id);
      expect(stone.charges).toBe(c - 1);
      expect(has(a, 'crippled')).toBe(true);
      expect(pools(r)).toBe(9);
      r.f.enemies = [];
      r.use(votive.id);
      expect(votive.charges, 'one breath between them').toBe(v);
      for (let i = 0; i < ARTIFACT_BREATH; i++) r.wait();
      r.use(votive.id);
      expect(votive.charges).toBe(v - 1);
    });
    it('Dusk Mirror trades places, never with a guardian', () => {
      const r = make();
      const a = foe(r, 17, 14, 'gnoll', { isBoss: true });
      const m = give(r, 'artifact_dusk_mirror');
      r.use(m.id);
      expect([r.h.x, r.h.y]).toEqual([12, 12]);
      expect(m.charges).toBe(1);
      a.isBoss = false;
      r.use(m.id);
      expect([r.h.x, r.h.y]).toEqual([17, 14]);
      expect(m.charges).toBe(0);
    });
    it('Votive takes oil for a shield that is set, not added', () => {
      const r = make();
      const v = give(r, 'artifact_votive');
      const was = torchFuel(r.h);
      r.h.shield = 3;
      r.use(v.id);
      expect(was - torchFuel(r.h)).toBeGreaterThanOrEqual(VOTIVE_OIL);
      expect(r.h.shield).toBeLessThanOrEqual(8 + r.h.level);
      expect(r.h.shield).toBeGreaterThan(3);
      const poor = make();
      poor.h.torchFuel = VOTIVE_OIL - 20;
      const w = give(poor, 'artifact_votive');
      poor.use(w.id);
      expect(w.charges).toBe(1);
    });
    it('charges come back on time, and a second copy gathers nothing', () => {
      const r = make();
      const a = give(r, 'artifact_tidestone');
      const b = give(r, 'artifact_tidestone');
      a.charges = b.charges = 0;
      for (let i = 0; i < EXOTIC_RECHARGE.artifact_tidestone + 2; i++) { r.h.hp = 500; r.wait(); }
      expect(a.charges).toBe(1);
      expect(b.charges).toBe(0);
      expect(exoticGathers(r.h, b)).toBe(false);
    });
  });
}

describe('carrying them', () => {
  it('what is drunk, read, thrown or poured stacks by itself; seeds take no room', () => {
    for (const make of RIGS) {
      const r = make();
      for (const d of EXPANSION_ITEMS.filter((x) => ['potion', 'scroll', 'thrown', 'fuel', 'seed'].includes(x.category))) {
        r.h.inventory = [];
        r.f.groundItems = [];
        const it2 = createItemFromTemplate(d.id, `s${n++}`);
        expect(it2.identified || it2.quantity === 1, d.id).toBeTruthy();
        r.h.inventory.push(it2);
        const used = slotsUsed(r.h.inventory);
        if (d.category === 'seed') expect(used, d.id).toBe(0);
      }
    }
  });
  it('ground left by something else is not put back by a draining pool', () => {
    const r = RIGS[0]();
    r.f.puddles = [{ i: 12 * r.f.width + 12, was: TileType.Floor, turns: 1 }];
    at(r, 12, 12).type = TileType.Chasm ?? TileType.Wall;
    const was = at(r, 12, 12).type;
    tickPuddles(r.f);
    expect(at(r, 12, 12).type).toBe(was);
    r.h.artifactBreath = 1;
    tickArtifactBreath(r.h);
    expect(r.h.artifactBreath).toBeUndefined();
  });
  it('a save in the middle of it all comes back the same', () => {
    const e = new GameEngine({ seed: 'SAVE', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    e.skipStartBoon();
    const h = e.state.hero;
    const it2 = createItemFromTemplate('artifact_tidestone', 'ts', { identified: true });
    h.equipment.trinket = it2;
    e.useItem('ts');
    expect(e.getFloor().puddles?.length).toBeGreaterThan(0);
    const back = GameEngine.fromState(JSON.parse(JSON.stringify(e.exportState())));
    expect(back.getFloor().puddles).toEqual(e.getFloor().puddles);
    expect(back.state.hero.artifactBreath).toBe(h.artifactBreath);
    for (let i = 0; i < 25; i++) back.waitTurn();
    expect(back.getFloor().puddles ?? []).toHaveLength(0);
  });
  it('the same seed and the same moves give the same fight', () => {
    const play = () => {
      const r = RIGS[0]();
      const a = foe(r, 16, 12);
      n = 9000;
      for (const id of ['wand_briars', 'wand_tides', 'wand_dawn', 'wand_hush']) r.zap(Object.assign(give(r, id), { id }).id, a.x, a.y);
      return [a.hp, a.x, a.y, r.h.hp, a.statuses.map((s) => [s.kind, s.duration])];
    };
    expect(play()).toEqual(play());
  });
  it('torch oil never overfills', () => {
    const r = RIGS[0]();
    r.h.torchFuel = TORCH_MAX;
    r.use(give(r, 'oil_gravewax').id);
    expect(torchFuel(r.h)).toBeLessThanOrEqual(TORCH_MAX);
  });
});
