import { describe, expect, it } from 'vitest';
import { ATTUNED, attunedWands, attuneWand } from '../src/core/attunement';
import { applyPotion } from '../src/core/actions/consumables';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { DRAUGHT_AGAIN, DRAUGHT_SETTLES, draughtShare } from '../src/core/difficulty';
import { generateFloor } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import type { DungeonFloor, Hero } from '../src/core/types';
import { byAFire, FIRE_MEND, mendHere, mendTick, REST_LINE, restLine, warmthLeft } from '../src/core/wounds';

/** 1.3: rest mends so far by torchlight; the fires of a floor do the rest, and only so much of it (core/wounds.ts). */

function at(depth: number, difficulty: 'normal' | 'hard' = 'normal') {
  const eng = new GameEngine({ seed: 'WOUNDS', difficulty, heroClass: 'warrior', maxDepth: 25 });
  eng.skipStartBoon();
  let n = 0;
  const floor = Object.assign(eng.getFloor(), generateFloor(depth, 99, difficulty, () => `w${n++}`), { depth });
  floor.enemies = [];
  const hero = eng.state.hero;
  Object.assign(hero, { hp: 10, maxHp: 100 });
  return { eng, floor, hero };
}

/** Stand the hero by a sconce, lit or cold, with nothing else alight. */
function bySconce(floor: DungeonFloor, hero: Hero, lit: boolean) {
  for (const s of floor.sconces ?? []) s.lit = false;
  floor.campfires = [];
  const s = floor.sconces![0];
  s.lit = lit;
  Object.assign(hero, { x: s.fx, y: s.fy });
  return s;
}

describe('the resting line', () => {
  it('leaves the first two floors alone, and starts on the third', () => {
    for (const depth of [1, 2]) expect(restLine({ depth }, at(1).hero, 'normal')).toBe(100);
    expect(restLine({ depth: 3 }, at(1).hero, 'normal')).toBe(100 * REST_LINE.normal);
    expect(restLine({ depth: 3 }, at(1).hero, 'hard')).toBe(100 * REST_LINE.hard);
  });

  it('holds a tick at the line in torchlight, and lets a lit sconce mend past it until its warmth is spent', () => {
    const { floor, hero } = at(7);
    bySconce(floor, hero, false);
    expect(byAFire(floor, hero.x, hero.y)).toBe(false);
    hero.hp = 75;
    expect(mendTick(floor, hero, 'normal')).toBe(0);
    expect(mendHere(floor, hero, 'normal')).toEqual({ upTo: 75, held: 'line' });

    bySconce(floor, hero, true);
    expect(byAFire(floor, hero.x, hero.y)).toBe(true);
    for (let i = 0; i < 200; i++) mendTick(floor, hero, 'normal');
    expect(hero.hp).toBe(75 + 100 * FIRE_MEND);
    expect(warmthLeft(floor, hero)).toBe(0);
    hero.hp = 80;
    for (let i = 0; i < 200; i++) mendTick(floor, hero, 'normal');
    expect(hero.hp).toBe(80);
    expect(mendHere(floor, hero, 'normal').held).toBe('spent');
  });

  it('never takes health away, and spends no warmth below the line', () => {
    const { floor, hero } = at(7);
    bySconce(floor, hero, true);
    hero.hp = 50;
    mendTick(floor, hero, 'normal', 10);
    expect(hero.hp).toBe(60);
    expect(floor.warmth).toBeUndefined();
    hero.hp = 97;
    bySconce(floor, hero, false);
    mendTick(floor, hero, 'normal', 10);
    expect(hero.hp).toBe(97);
  });

  it('counts each hero’s warmth apart', () => {
    const { floor, hero } = at(7);
    bySconce(floor, hero, true);
    hero.hp = 75;
    mendTick(floor, hero, 'normal', 5);
    const friend = { ...hero, id: 'friend' };
    expect(warmthLeft(floor, friend)).toBe(100 * FIRE_MEND);
  });

  it('gives way to the Ring of Regeneration', () => {
    const { floor, hero } = at(7);
    hero.equipment.ring = createItemFromTemplate('ring_regeneration', 'r', { identified: true });
    expect(restLine(floor, hero, 'normal')).toBe(100);
  });

  it('mends everything where the rule does not apply (matches, boss rush: null)', () => {
    const { floor, hero } = at(7);
    bySconce(floor, hero, false);
    hero.hp = 90;
    mendTick(floor, hero, null, 10);
    expect(hero.hp).toBe(100);
  });

  it('solo rest stops at the line and says why', () => {
    const { eng, floor, hero } = at(7);
    bySconce(floor, hero, false);
    hero.hp = 73;
    for (let i = 0; i < 6 && hero.hp < 75; i++) eng.restUntilHealed(80);
    expect(hero.hp).toBe(75);
    expect(eng.restUntilHealed(80)).toBe(0);
    expect(eng.state.log.some((l) => l.text.includes('Some wounds won’t close by torchlight'))).toBe(true);
  });

  it('a save from before the rule, with no warmth recorded, loads and mends', () => {
    const { eng, floor, hero } = at(7);
    bySconce(floor, hero, true);
    delete floor.warmth;
    const back = new GameEngine(eng.state.config, JSON.parse(JSON.stringify(eng.exportState())));
    expect(back.mendHere().upTo).toBeGreaterThan(0);
    expect(warmthLeft(back.getFloor(), back.state.hero)).toBe(Math.round(back.state.hero.maxHp * FIRE_MEND));
  });

  it('co-op holds each hero to the same line', () => {
    const settings: CoopRoomSettings = { seed: 'WND', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'W' };
    const coop = new CoopEngine('WND', settings, [{ playerId: 'a', name: 'A', heroClass: 'warrior' }]);
    let n = 0;
    const floor = Object.assign(coop.getFloor(), generateFloor(7, 99, 'normal', () => `w${n++}`), { depth: 7 });
    floor.enemies = [];
    const hero = coop.state.heroes.a;
    bySconce(floor, hero, false);
    Object.assign(hero, { maxHp: 100, hp: 73 });
    for (let i = 0; i < 80; i++) coop.handlePlayerCommand('a', { type: 'wait' });
    expect(hero.hp).toBe(75);
  });
});

describe('Hard', () => {
  it('halves a second draught before the first has settled, and only on Hard', () => {
    const h: { draughtAt?: number } = {};
    expect(draughtShare(h, 'hard', 100)).toBe(1);
    expect(draughtShare(h, 'hard', 100 + DRAUGHT_SETTLES - 1)).toBe(DRAUGHT_AGAIN);
    expect(draughtShare(h, 'hard', 100 + 3 * DRAUGHT_SETTLES)).toBe(1);
    expect(draughtShare({}, 'normal', 5)).toBe(1);
  });

  it('reaches the draught itself', () => {
    const { eng, hero } = at(7, 'hard');
    const ctx = (eng as unknown as { consumeCtx(): Parameters<typeof applyPotion>[0] }).consumeCtx();
    const drink = () => applyPotion(ctx, createItemFromTemplate('potion_healing', 'p', { identified: true }));
    drink();
    expect(hero.hp).toBe(100);
    hero.hp = 10;
    drink();
    expect(hero.hp).toBe(60);
  });

  it('marks its floors, so rules that only see a floor know', () => {
    expect(at(7, 'hard').floor.hard).toBe(true);
    expect(at(7).floor.hard).toBeUndefined();
  });
});

describe('attunement', () => {
  const wand = (id: string, level: number, charges = 0) => Object.assign(createItemFromTemplate('wand_magic_missile', id, { identified: true }), { level, charges });

  it('takes the best wands, and a mage more of them', () => {
    const inventory = [wand('a', 1), wand('b', 3), wand('c', 3), wand('d', 0)];
    expect(attunedWands({ heroClass: 'warrior', inventory }).map((i) => i.id)).toEqual(['b'].slice(0, ATTUNED.other));
    expect(attunedWands({ heroClass: 'mage', inventory }).map((i) => i.id)).toEqual(['b', 'c', 'a', 'd'].slice(0, ATTUNED.mage));
  });

  it('a chosen wand goes before the best, and only its wearer can choose it, out of sight of foes (#2795)', () => {
    const { eng, hero } = at(1);
    const floor = eng.getFloor();
    floor.enemies = [];
    hero.inventory = [wand('low', 0), wand('mid', 1), wand('high', 2)];
    expect(eng.attuneWand('nope')).toBe(false);
    expect(eng.attuneWand('high'), 'already the best').toBe(false);
    const foe = { ...createEnemyFromTemplate('rat', 'r', hero.x, hero.y, 'normal'), aiState: 'hunting' as const };
    floor.enemies = [foe];
    floor.tiles[hero.y * floor.width + hero.x].visible = true;
    expect(eng.attuneWand('low'), 'a foe in sight').toBe(false);
    floor.enemies = [{ ...foe, aiState: 'sleeping' as const }];
    const turn = eng.state.turn;
    expect(eng.attuneWand('low')).toBe(true);
    expect(eng.state.turn).toBe(turn);
    expect(attunedWands(hero).map((i) => i.id)).toEqual(['low']);
    floor.enemies = [];
    for (let i = 0; i < 40; i++) eng.waitTurn();
    expect(hero.inventory.find((i) => i.id === 'low')!.charges).toBeGreaterThan(0);
    expect(hero.inventory.find((i) => i.id === 'high')!.charges).toBe(0);
    hero.inventory = hero.inventory.filter((i) => i.id !== 'low');
    expect(attunedWands(hero).map((i) => i.id), 'gone: back to the best').toEqual(['high']);
  });

  it('with every place chosen, the oldest choice gives way', () => {
    const h = { heroClass: 'cleric' as const, inventory: ['a', 'b', 'c', 'd', 'e'].map((id, i) => wand(id, i)), attuned: undefined as string[] | undefined };
    for (const id of ['a', 'b', 'c', 'd']) attuneWand(h, id);
    expect(h.attuned).toEqual(['d', 'c', 'b']);
    expect(attunedWands(h).map((i) => i.id)).toEqual(['d', 'c', 'b']);
  });

  it('only those gather charge as turns pass; the rest keep what they hold', () => {
    const { eng, hero } = at(1);
    hero.inventory = [wand('low', 0, 1), wand('high', 2, 0)];
    for (let i = 0; i < 40; i++) eng.waitTurn();
    expect(hero.inventory.find((i) => i.id === 'high')!.charges).toBeGreaterThan(0);
    expect(hero.inventory.find((i) => i.id === 'low')!.charges).toBe(1);
  });
});
