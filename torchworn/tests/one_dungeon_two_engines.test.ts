/**
 * TW-305: the same thing done on the same floor, once alone and once in a party, must end the same way. Each of these
 * worked in solo only until 1.4.1, and the party's item was often used up for nothing.
 */
import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import { createItemFromTemplate } from '../src/core/content';
import { GameEngine } from '../src/core/engine';
import { noiseLog } from '../src/core/noise';
import { DECOY_THROW } from '../src/core/talentPaths';
import { rollAbyssalContract } from '../src/core/bounty';
import { REGION_IDS } from '../src/core/biomes';
import { WIND_REGIONS } from '../src/core/wind';
import { TileType, type DungeonFloor, type Enemy, type Hero, type Item } from '../src/core/types';

const W0 = 5, Y0 = 6;
interface Stage { floor: DungeonFloor; hero: Hero; foe: Enemy; throwAt(item: Item, x: number, y: number): void; zap(item: Item, x: number, y: number): void; look(): void; push(): void; read(scroll: Item, on?: Item): boolean; walk(dx: number, dy: number): void; wait(): void; slay(e: Enemy): void }

/** A lit hall 14 by 5 with one rat eight tiles along, the hero at its left end. */
function lay(f: DungeonFloor, h: Hero): Enemy {
  f.tiles.forEach((t, i) => {
    const x = i % f.width, y = (i / f.width) | 0;
    const inside = x > W0 && x < W0 + 15 && y > Y0 && y < Y0 + 6;
    Object.assign(t, { type: inside ? TileType.Floor : TileType.Wall, visible: inside, explored: inside, fire: 0, toxicGas: 0, oil: 0, roomId: 0 });
  });
  const foe = f.enemies.find((e) => !e.isBoss)!;
  Object.assign(f, { barrels: [], chests: [], groundItems: [], sconces: [], explorer: undefined, region: 'sewers', modifier: undefined, enemies: [foe], situation: undefined, sleepers: undefined, works: undefined, seeps: [], puzzles: [], signs: undefined });
  Object.assign(foe, { x: W0 + 9, y: Y0 + 3, kind: 'rat', name: 'Rat', scale: 0.7, hp: 60, maxHp: 60, dr: 0, defenseSkill: 0, aiState: 'sleeping', alerted: false, statuses: [], isElite: false, eliteAffix: undefined, carriedItems: [] });
  Object.assign(h, { x: W0 + 3, y: Y0 + 3, accuracy: 999, attackSkill: 999 });
  h.inventory.length = 0;
  return foe;
}

const solo = (): Stage => {
  const e = new GameEngine({ seed: 'TWO', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  e.skipStartBoon();
  const floor = e.getFloor(), hero = e.state.hero, foe = lay(floor, hero), any = e as any;
  e.recomputeFOV();
  return { floor, hero, foe, throwAt: (i, x, y) => { hero.inventory.push(i); expect(e.throwItem(i.id, x, y)).toBe(true); }, zap: (i, x, y) => { hero.inventory.push(i); expect(e.zapItem(i.id, x, y)).toBe(true); },
    read: (i, on) => { floor.groundItems.push({ x: hero.x, y: hero.y, item: i }); return e.useGroundItem(i.id, on?.id); }, look: () => e.recomputeFOV(), push: () => any.pushEnemy(foe, 1, 0, 'Your kick', true), walk: (dx, dy) => void e.moveOrAct(dx, dy), wait: () => void e.waitTurn(), slay: (q) => any.applyDamageToEnemy(q, 999, 'test', false) };
};
const party = (): Stage => {
  const e = new CoopEngine('TWO', { seed: 'TWO', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'x' }, [{ playerId: 'a', name: 'Ana', heroClass: 'warrior', isBot: false }]);
  const floor = e.getFloor(), hero = e.state.heroes.a, foe = lay(floor, hero), any = e as any;
  e.recomputeAllFOV();
  const act = (c: any) => any.executeTurnCommand(hero, c);
  return { floor, hero, foe, throwAt: (i, x, y) => { hero.inventory.push(i); expect(act({ type: 'throw_item', itemId: i.id, tx: x, ty: y })).toBeGreaterThan(0); }, zap: (i, x, y) => { hero.inventory.push(i); expect(act({ type: 'zap_item', itemId: i.id, tx: x, ty: y })).toBeGreaterThan(0); },
    read: (i, on) => { floor.groundItems.push({ x: hero.x, y: hero.y, item: i }); return act({ type: 'use_ground_item', groundItemId: i.id, targetItemId: on?.id }) > 0; }, look: () => e.recomputeAllFOV(), push: () => any.kickEnemy(hero, foe, 1, 0), walk: (dx, dy) => act({ type: 'move', dx, dy }), wait: () => void any.advance?.(1), slay: (q) => any.damageEnemy(q, 999, hero, false) };
};

const it2 = (what: string, play: (s: Stage) => unknown, want?: unknown) => it(what, () => {
  const a = play(solo()), b = play(party());
  expect(b).toEqual(a);
  if (want !== undefined) expect(a).toEqual(want);
});
const item = (id: string, o = {}) => createItemFromTemplate(id, `t_${id}`, { identified: true, ...o });
const has = (e: Enemy, k: string) => e.statuses.some((s) => s.kind === k);
const FX = W0 + 9, FY = Y0 + 3;

describe('thrown', () => {
  it2('a knife that hits can be picked up again', (s) => { s.throwAt(item('throwing_knife'), FX, FY); return [s.foe.hp < 60, s.floor.groundItems.map((g) => g.item.templateId), s.hero.inventory.some((q) => q.category === 'thrown')]; }, [true, ['throwing_knife'], false]);
  it2('one of a handful leaves the rest in the pack', (s) => { s.throwAt(item('throwing_knife', { quantity: 3 }), FX, FY); return [s.hero.inventory[0].quantity, s.floor.groundItems[0].item.quantity]; }, [2, 1]);
  it2('a bola holds', (s) => { s.throwAt(item('throwing_bola'), FX, FY); return has(s.foe, 'rooted'); }, true);
  it2('caltrops cut and cripple', (s) => { s.throwAt(item('caltrops'), FX, FY); return [has(s.foe, 'bleeding'), has(s.foe, 'crippled')]; }, [true, true]);
  it2('Decoy Throw draws one listener to the empty landing tile', (s) => {
    s.hero.heroClass = 'rogue';
    s.hero.torchStance = 'doused';
    s.hero.torchFuel = 100;
    s.hero.talents[DECOY_THROW.id] = 1;
    s.throwAt(item('throwing_knife'), FX - 2, FY);
    const sound = noiseLog(s.floor).find((n) => n.radius === 4);
    return sound && [sound.x, sound.y, sound.heard.length];
  }, [FX - 2, FY, 1]);
  it2('a heavy stone knocks back', (s) => { s.throwAt(item('throwing_stone'), FX, FY); return s.floor.enemies[0] && s.foe.hp < 60; }, true);
  it2('oil makes a slick', (s) => { s.throwAt(item('oil_flask'), FX - 3, FY); return s.floor.tiles.filter((t) => (t.oil ?? 0) > 0).length; });
  it2('a Stone of Blink carries the thrower', (s) => { s.throwAt(item('stone_blink'), FX - 2, FY); return [s.hero.x, s.hero.y]; }, [FX - 2, FY]);
  it2('a Stone of Blast hurts', (s) => { s.throwAt(item('stone_blast'), FX, FY); return s.foe.hp < 60; }, true);
  it2('a purifying draught clears gas', (s) => { for (const t of s.floor.tiles) if (t.type === TileType.Floor) t.toxicGas = 5; s.throwAt(item('potion_purification'), FX - 3, FY); return s.floor.tiles[FY * s.floor.width + FX - 3].toxicGas; }, 0);
});

describe('shoved', () => {
  for (const [name, set] of [
    ['into a wall', TileType.Wall], ['into a chasm', TileType.Chasm], ['into lava', TileType.Lava], ['into a basin', TileType.Basin], ['along the flat', TileType.Floor], ['into a door', TileType.DoorClosed],
  ] as const) it2(name, (s) => { s.floor.tiles[FY * s.floor.width + FX + 1].type = set; s.push(); return [s.foe.x, s.foe.y, s.foe.hp, s.foe.statuses.map((q) => q.kind).sort()]; });
  for (const subclass of ['berserker', 'gladiator'] as const) {
    it2(`Wallbreaker rewards a ${subclass} only when the foe staggers`, (s) => {
      s.floor.tiles[FY * s.floor.width + FX + 1].type = TileType.Wall;
      s.hero.talents.war_wallbreaker = 1;
      s.hero.subclass = subclass;
      s.push();
      s.push(); // the stagger guard prevents a second reward
      return [s.hero.rage, s.hero.comboCount];
    }, subclass === 'berserker' ? [4, 0] : [0, 2]);
  }

  it2('a lethal wall slam earns no subclass reward', (s) => {
    s.floor.tiles[FY * s.floor.width + FX + 1].type = TileType.Wall;
    s.hero.talents.war_wallbreaker = 1;
    s.hero.subclass = 'berserker';
    s.foe.hp = 1;
    s.push();
    return s.hero.rage;
  }, 0);
  it2('off a ledge', (s) => { s.floor.tiles[FY * s.floor.width + FX].type = TileType.Ledge; s.push(); return [s.foe.x, s.foe.hp < 60]; }, [FX + 1, true]);
});

describe('the dungeon itself', () => {
  it2('a puff-shroom clouds the flame', (s) => { const i = s.hero.y * s.floor.width + s.hero.x + 1; s.floor.tiles[i].type = TileType.PuffShroom; s.walk(1, 0); return [s.floor.tiles[i].type, (s.hero.sporeTurns ?? 0) > 0]; }, [TileType.Floor, true]);
  it2('a bright torch leaves embers behind', (s) => { const i = s.hero.y * s.floor.width + s.hero.x; s.walk(1, 0); return (s.floor.tiles[i].trail ?? 0) > 0; }, true);
  it2('glowing fungus shows what is round it', (s) => { s.hero.torchFuel = 0; s.floor.tiles[FY * s.floor.width + FX - 1].type = TileType.Crystal; s.look(); return s.floor.tiles[(FY + 1) * s.floor.width + FX].visible; }, true);
  it2('a fire bolt lights the lamps it passes', (s) => { s.floor.sconces = [{ id: 'q', x: FX - 3, y: Y0, fx: FX - 3, fy: Y0 + 1, lit: false } as never]; s.zap(item('wand_fireblast', { quantity: 1 }), FX - 3, Y0 + 1); return s.floor.sconces[0].lit; }, true);
  it2('the brood of a fallen leader scatters', (s) => { const b = { ...s.foe, id: 'b2', x: FX, y: FY + 1, statuses: [], aiState: 'hunting' } as Enemy; s.floor.enemies.push(b); s.foe.isElite = true; s.slay(s.foe); return has(b, 'terror'); }, true);
});

describe('a party on a windy or blacked-out floor', () => {
  const run = (set: (f: DungeonFloor) => void) => {
    const e = new CoopEngine('WIND', { seed: 'WIND', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'x' },
      ['a', 'b'].map((id) => ({ playerId: id, name: id, heroClass: 'warrior' as const, isBot: false })));
    const f = e.getFloor(), h = e.state.heroes.a;
    lay(f, h);
    Object.assign(e.state.heroes.b, { x: h.x, y: h.y + 1 });
    f.enemies = [];
    f.sconces = [{ id: 'q', x: W0 + 6, y: Y0, fx: W0 + 6, fy: Y0 + 1, lit: true } as never];
    set(f);
    let dark = 0, gusts = 0, both = true;
    for (let t = 1; t <= 200; t++) {
      (e as any).tickPartyAndEnvironment(t);
      if (!f.sconces![0].lit) dark++;
      f.sconces![0].lit = true;
      if (h.gusting) { gusts++; both &&= Boolean(e.state.heroes.b.gusting); }
    }
    return { dark, gusts, both };
  };
  it('a gust dims every torch', () => { const r = run((f) => { f.region = [...WIND_REGIONS][0]; }); expect(r.gusts).toBeGreaterThan(0); expect(r.both).toBe(true); });
  it('the lamps go out for part of every cycle', () => expect(run((f) => { f.modifier = 'blackout'; }).dark).toBeGreaterThan(30));
  it('an ordinary floor has neither', () => expect(run((f) => { f.region = REGION_IDS.find((r) => !WIND_REGIONS.has(r))!; })).toEqual({ dark: 0, gusts: 0, both: true }));
});

describe('read off the floor (inbox #1)', () => {
  const lying = (s: Stage) => s.floor.groundItems.map((g) => [g.item.templateId, g.item.quantity]);
  it2('a Scroll of Upgrade empowers what was picked, not the weapon in hand', (s) => {
    const ring = item('ring_might'), sword = s.hero.equipment.weapon!, before = sword.level;
    s.hero.inventory.push(ring);
    return [s.read(item('scroll_upgrade', { quantity: 2 }), ring), ring.level, sword.level - before, lying(s)];
  }, [true, 1, 0, [['scroll_upgrade', 1]]]);
  it2('a Scroll of Identify names what was picked', (s) => {
    const ring = item('ring_might', { identified: false });
    s.hero.inventory.push(ring);
    return [s.read(item('scroll_identify'), ring), ring.identified, lying(s)];
  }, [true, true, []]);
  it2('neither is spent without something it can be read on', (s) => {
    const ration = item('ration'), ring = item('ring_might');
    s.hero.inventory.push(ration, ring);
    return [s.read(item('scroll_upgrade')), s.read(item('scroll_upgrade', { quantity: 1 }), ration), s.read(item('scroll_identify'), ring), s.floor.groundItems.length];
  }, [false, false, false, 3]);
});

describe('what softens a blow (actions/hurt.ts)', () => {
  it('a rune, then gear, then an aid, to the same number', () => {
    const e = new GameEngine({ seed: 'TWO', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25, aids: ['thick_skin'] });
    const c = new CoopEngine('TWO', { seed: 'TWO', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'x' },
      ['a', 'b'].map((id) => ({ playerId: id, name: id, heroClass: 'warrior' as const, isBot: false })));
    c.handlePlayerCommand('a', { type: 'choose_aids', aids: ['thick_skin'] });
    const took = (h: Hero, hit: (n: number, source: string) => void) => ['a burning floor', 'a falling rock'].map((source) => {
      h.equipment.armor!.socketedRune = 'ember';
      h.hp = h.maxHp = 100; h.shield = 0;
      hit(20, source);
      return 100 - h.hp;
    });
    const alone = took(e.state.hero, (n, s) => (e as any).damageHero(n, s));
    expect(alone).toEqual([8, 15]);
    expect(took(c.state.heroes.a, (n, s) => (c as any).damageHero(c.state.heroes.a, n, s))).toEqual(alone);
  });
});

describe("a floor's bounty (actions/bounty.ts)", () => {
  const met = (b: object, leaving: boolean) => {
    const e = new GameEngine({ seed: 'TWO', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const c = new CoopEngine('TWO', { seed: 'TWO', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'x' }, [{ playerId: 'a', name: 'Ana', heroClass: 'warrior', isBot: false }]);
    const s = e.state, p = c.state, own = { depth: 1, status: 'active', goal: '', rewardGold: 40, rewardItem: 'potion_healing', startDamage: 0, startTurn: 0, startKills: 0, ...b };
    s.bounty = { ...own } as any; p.bounty = { ...own } as any;
    const was = [s.hero.gold, p.sharedGold];
    (e as any).updateBounty(leaving); (c as any).updateBounty(leaving);
    (e as any).updateBounty(leaving); (c as any).updateBounty(leaving); // paid once
    const potions = (h: Hero) => h.inventory.filter((i) => i.templateId === 'potion_healing').reduce((n, i) => n + i.quantity, 0);
    const alone = [s.bounty!.status, s.hero.gold - was[0], s.goldFound, potions(s.hero), s.bountiesDone ?? 0];
    expect([p.bounty!.status, p.sharedGold - was[1], p.goldFound, potions(p.heroes.a), p.bountiesDone ?? 0]).toEqual([...alone.slice(0, 2), alone[2] === undefined ? undefined : was[1] + (alone[1] as number), ...alone.slice(3)]);
    return [alone[0], alone[1], alone[4]];
  };
  it('pays the same, once, on the stairs', () => expect(met({ kind: 'untouched' }, true)).toEqual(['done', 40, 1]));
  it('stays open until then', () => expect(met({ kind: 'untouched' }, false)).toEqual(['active', 0, 0]));
  it('is missed the same way', () => expect(met({ kind: 'untouched', startDamage: -1 }, true)).toEqual(['failed', 0, 0]));
  it('gives a party the same time to reach the stairs: every step of every player is a turn there', () => {
    const people = (n: number) => ['a', 'b', 'c', 'd'].slice(0, n).map((id) => ({ playerId: id, name: id, heroClass: 'warrior' as const, isBot: false }));
    const party = (seed: string, n: number) => new CoopEngine('TWO', { seed, difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'x' }, people(n));
    const seed = Array.from({ length: 40 }, (_, i) => `SWIFT-${i}`).find((s) => party(s, 1).state.bounty?.kind === 'swift')!;
    const one = party(seed, 1), four = party(seed, 4), walked = four.state.turnId;
    const steps = (e: CoopEngine) => Math.max(e.getFloor().width, e.getFloor().height) * 6 + 60; // a bigger party has a bigger floor
    expect(one.state.bounty!.turnLimit).toBe(steps(one));
    expect(four.state.bounty!.turnLimit).toBe(steps(four) * 4);
    expect(four.state.bounty!.goal).toContain(String(four.state.bounty!.turnLimit));
    four.getFloor().enemies = [];
    for (const id of ['a', 'b', 'c', 'd']) four.handlePlayerCommand(id, { type: 'wait' });
    expect(four.state.turnId - walked).toBe(4);
  });
});

describe('a torn page (actions/lore.ts)', () => {
  const party = (n = 1) => new CoopEngine('TWO', { seed: 'TWO', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'x' }, ['a', 'b'].slice(0, n).map((id) => ({ playerId: id, name: id, heroClass: 'warrior' as const, isBot: false })));
  const page = (loreId: string) => Object.assign(createItemFromTemplate('lore_page', `page_${loreId}`, { identified: true }), { loreId });
  const read = (e: any, hero: Hero, step: () => void) => {
    const hp = hero.maxHp, bag = hero.inventory.length;
    for (const id of ['sewers_1', 'sewers_2', 'sewers_3', 'sewers_3']) { e.getFloor().groundItems = [{ x: hero.x, y: hero.y, item: page(id) }]; step(); }
    return [hero.maxHp - hp, hero.inventory.length - bag, e.state.lorePages, e.getFloor().groundItems.length];
  };
  it('is read and never carried, and a whole region makes the finder hardier once', () => {
    const e = new GameEngine({ seed: 'TWO', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 }), c = party();
    const alone = read(e, e.state.hero, () => (e as any).pickupItemsAt(e.state.hero.x, e.state.hero.y));
    expect(alone).toEqual([2, 0, ['sewers_1', 'sewers_2', 'sewers_3'], 0]);
    expect(read(c, c.state.heroes.a, () => (c as any).pickupItemsAt(c.state.heroes.a, c.state.heroes.a.x, c.state.heroes.a.y))).toEqual(alone);
  });
  it('goes to everybody in a party, and to the journal of each', () => {
    const c = party(2), found: string[] = [], was = c.state.heroes.b.maxHp;
    c.events.subscribe((ev) => { if (ev.type === 'lore_found') found.push(ev.loreId); });
    read(c, c.state.heroes.a, () => (c as any).pickupItemsAt(c.state.heroes.a, c.state.heroes.a.x, c.state.heroes.a.y));
    expect(c.state.heroes.b.maxHp - was).toBe(2);
    expect(new Set(found)).toEqual(new Set(['sewers_1', 'sewers_2', 'sewers_3']));
  });
  it('comes out of the pack of a party saved before 1.9', () => {
    const c = party();
    c.state.heroes.a.inventory.push(page('sewers_2'));
    const again = CoopEngine.fromState(JSON.parse(JSON.stringify(c.state)));
    expect(again.state.heroes.a.inventory.some((i) => i.templateId === 'lore_page')).toBe(false);
    expect(again.state.lorePages).toEqual(['sewers_2']);
  });
});

describe('a contract of the Endless Depths (actions/contract.ts)', () => {
  const met = (o: object, leaving: boolean) => {
    const e = new GameEngine({ seed: 'TWO', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const c = new CoopEngine('TWO', { seed: 'TWO', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'x' }, [{ playerId: 'a', name: 'Ana', heroClass: 'warrior', isBot: false }]);
    const own = { ...rollAbyssalContract('TWO', 26, e.state.hero), depth: 1, status: 'active', rewardGold: 70, ...o };
    const out = [e, c].map((x: any) => {
      x.state.abyssalContract = { ...own };
      const score = x.state.score, hero = x.state.hero ?? x.state.heroes.a, gold = () => x.state.sharedGold ?? hero.gold, was = gold();
      x.updateAbyssalContract(leaving); x.updateAbyssalContract(leaving); // paid once
      return [x.state.abyssalContract.status, gold() - was, x.state.score - score, Boolean(hero.abyssalCacheOffer)];
    });
    expect(out[1]).toEqual(out[0]);
    return out[0];
  };
  it('pays the same, once', () => expect(met({ kind: 'blood_tithe', startKills: -1000 }, false)).toEqual(['done', 70, 0, true]));
  it('stays open the same way', () => expect(met({ kind: 'blood_tithe', startKills: 1000 }, false)).toEqual(['active', 0, 0, false]));
});

describe('a rune and an Awakening Spark (actions/infuse.ts)', () => {
  /** The sword in hand after the thing is used on it, what is left of the stack, and whether it was allowed. */
  const use = (templateId: string, on: 'sword' | 'nothing' | 'ration', setup: (sword: Item) => void = () => {}) => {
    const e = new GameEngine({ seed: 'TWO', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    e.skipStartBoon();
    const c = new CoopEngine('TWO', { seed: 'TWO', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'x' }, [{ playerId: 'a', name: 'Ana', heroClass: 'warrior', isBot: false }]);
    const out = [e, c].map((x: any) => {
      const hero: Hero = x.state.hero ?? x.state.heroes.a;
      const sword = createItemFromTemplate('sword', 'sw', { identified: true });
      const thing = createItemFromTemplate(templateId, 'th', { identified: true, quantity: 2 });
      setup(sword);
      hero.equipment.weapon = sword;
      hero.inventory.push(thing, createItemFromTemplate('ration', 'ra', { identified: true }));
      const target = on === 'sword' ? 'sw' : on === 'ration' ? 'ra' : undefined;
      const ok = x === c ? x.executeTurnCommand(hero, { type: 'use_item', itemId: 'th', targetItemId: target }) > 0 : x.useItem('th', target);
      return { ok, rune: sword.socketedRune, level: sword.level, awakened: sword.awakened ?? 0, left: hero.inventory.find((i) => i.id === 'th')?.quantity ?? 0 };
    });
    expect(out[1]).toEqual(out[0]);
    return out[0];
  };
  it('a rune goes into the blade', () => expect(use('rune_ember', 'sword')).toMatchObject({ ok: true, rune: 'ember', left: 1 }));
  it('a rune is kept when it has nowhere to go', () => {
    expect(use('rune_ember', 'nothing')).toMatchObject({ ok: false, left: 2 });
    expect(use('rune_ember', 'ration')).toMatchObject({ ok: false, left: 2 });
    expect(use('rune_ember', 'sword', (s) => { s.socketedRune = 'ember'; })).toMatchObject({ ok: false, left: 2 });
  });
  it('a spark awakens the blade, up to the cap', () => {
    expect(use('awakening_spark', 'nothing')).toMatchObject({ ok: true, awakened: 1, level: 1, left: 1 });
    expect(use('awakening_spark', 'sword', (s) => { s.awakened = 99; })).toMatchObject({ ok: false, awakened: 99, left: 2 });
  });
});

describe('a sealed treasury', () => {
  const seal = (s: Stage) => {
    const x = s.hero.x + 1, y = s.hero.y;
    s.floor.tiles[y * s.floor.width + x].type = TileType.VaultGate;
    s.floor.treasuries = [{ roomId: 0, gateX: x, gateY: y, opened: false, keyId: 'k' }];
    return () => [s.floor.tiles[y * s.floor.width + x].type, s.floor.treasuries![0].opened, s.hero.inventory.filter((i) => i.templateId === 'crystal_key').length, s.hero.x === x];
  };
  it2('keeps shut without its key', (s) => { const now = seal(s); s.walk(1, 0); return now(); }, [TileType.VaultGate, false, 0, false]);
  it2('opens to the Crystal Key, which is used up, and lets the hero in', (s) => { const now = seal(s); s.hero.inventory.push(item('crystal_key', { keyDepth: s.floor.depth })); s.walk(1, 0); const opened = now(); s.walk(1, 0); return [opened, now()[3]]; }, [[TileType.DoorOpen, true, 0, false], true]);
  it2('does not open to the key of another floor', (s) => { const now = seal(s); s.hero.inventory.push(item('crystal_key', { keyDepth: s.floor.depth + 1 })); s.walk(1, 0); return now(); }, [TileType.VaultGate, false, 1, false]);
});
