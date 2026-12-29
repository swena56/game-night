/** Bargains, the lamp, the cage and what merchants hear: what each costs and gives, that none can be repeated or turned into a loop, and that saves keep them. */
import { describe, expect, it } from 'vitest';
import { answerMeeting, lampFeed, optionCosts, optionGives, whyNot, type MeetingCtx } from '../src/core/actions/meetings';
import { BARGAINS, bargainStats, releaseFee, type BargainId } from '../src/core/bargains';
import { createItemFromTemplate } from '../src/core/content';
import { generateFloor, isBossDepth } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import { EventBus } from '../src/core/events';
import { getTile } from '../src/core/fov';
import { gearStat, LIMITS } from '../src/core/gearMods';
import { torchFuel } from '../src/core/light';
import { meetingDef, newThreads, spreadWord, WORD, wordOf, type MeetingId } from '../src/core/meetings';
import { floorPriceMult } from '../src/core/merchantStock';
import { SeededRNG } from '../src/core/rng';
import { TileType, type DungeonFloor } from '../src/core/types';

const engine = () => new GameEngine({ seed: 'bargain', heroClass: 'warrior', difficulty: 'normal' } as never);
let n = 0;
/** A hero standing beside this meeting, with room round them and plenty of everything. */
function beside(id: MeetingId) {
  const floor = structuredClone(engine().getFloor()) as DungeonFloor;
  floor.enemies = [];
  floor.groundItems = [];
  const hero = structuredClone(engine().state.hero);
  const m = { x: floor.entrance.x + 1, y: floor.entrance.y };
  Object.assign(hero, { x: floor.entrance.x, y: floor.entrance.y, sanity: 80, torchFuel: 300, maxHp: 50, hp: 50 });
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 2; dx++) getTile(floor, hero.x + dx, hero.y + dy)!.type = TileType.Floor;
  floor.meeting = { id, ...m, roomId: 0, props: [] };
  const purse = { gold: 1000 };
  const log: string[] = [];
  const ctx: MeetingCtx = {
    floor, rng: new SeededRNG(3), events: new EventBus(), difficulty: 'normal', log: (q) => void log.push(q), allocId: () => `b${n++}`,
    addEnemy: (e) => void floor.enemies.push(e), occupiedSet: () => new Set([hero.y * floor.width + hero.x]), heroes: () => [hero],
    gold: () => purse.gold, gainGold: (g) => { purse.gold += g; }, spendGold: (g) => (purse.gold >= g ? ((purse.gold -= g), true) : false),
    threads: newThreads(), recalc: () => {},
  };
  return { floor, hero, purse, ctx, log, say: (o: string) => answerMeeting(ctx, o, hero, 'You') };
}

describe('bargains', () => {
  it('each raises one thing and spoils another, more so when deepened, inside the limits gear has', () => {
    for (const b of Object.values(BARGAINS)) {
      expect(b.up && b.down && b.deepUp && b.deepDown).toBeTruthy();
      expect(b.deep.length).toBeGreaterThan(b.stats.length);
      for (const s of [...b.stats, ...b.deep]) {
        expect(s.n).toBeGreaterThanOrEqual(LIMITS[s.stat][0]);
        expect(s.n).toBeLessThanOrEqual(LIMITS[s.stat][1]);
      }
    }
  });
  it('works through the same totals as gear, and never in a match', () => {
    const { hero } = beside('lender');
    const was = gearStat(hero, 'damage'), match = gearStat(hero, 'damage', { classic: true });
    hero.bargain = { id: 'edge' };
    expect(gearStat(hero, 'damage')).toBeCloseTo(was * 1.18);
    expect(gearStat(hero, 'mend')).toBeCloseTo(0.65);
    expect(gearStat(hero, 'damage', { classic: true })).toBe(match);
    expect(bargainStats({})).toHaveLength(0);
  });
  it.each(['edge', 'wick', 'voice'] as BargainId[])('%s: struck once, comes back once, and ends for gold, for blood, or not at all', (id) => {
    for (const end of ['pay', 'bleed', 'deeper']) {
      const a = beside('lender');
      expect(a.say(id)).toBe(true);
      expect(a.hero.bargain).toEqual({ id });
      expect(a.say('wick')).toBe(false);
      expect(a.ctx.threads.due.map((d) => d.id)).toEqual(['lender_back']);
      const b = beside('lender_back');
      expect(whyNot('lender_back', end, b.hero, 999, 9)).toMatch(/no business/);
      b.hero.bargain = { id };
      expect(b.say(end)).toBe(true);
      expect(b.hero.bargain).toEqual(end === 'deeper' ? { id, deep: true } : undefined);
      expect(b.purse.gold).toBe(end === 'pay' ? 1000 - releaseFee(b.floor.depth) : 1000);
      expect(b.hero.hp).toBe(end === 'bleed' ? 30 : 50);
      expect(b.ctx.threads.due).toHaveLength(0);
    }
  });
  it('blood is refused when it would kill, and a second loan while one is owed', () => {
    const b = beside('lender_back');
    b.hero.bargain = { id: 'edge' };
    b.hero.hp = 22;
    expect(b.say('bleed')).toBe(false);
    expect(b.hero.hp).toBe(22);
    expect(whyNot('lender', 'wick', b.hero, 0, 9)).toMatch(/already owe/);
  });
  it('is in the save, and a run from before has none', () => {
    const e = engine();
    e.state.hero.bargain = { id: 'voice', deep: true };
    expect(JSON.parse(JSON.stringify(e.state)).hero.bargain).toEqual({ id: 'voice', deep: true });
    expect(engine().state.hero.bargain).toBeUndefined();
  });
});

describe('the thirsty lamp', () => {
  it('trades one way, once: neither blood nor oil can be turned back', () => {
    const a = beside('thirsty_lamp');
    a.hero.torchFuel = 100;
    expect(a.say('blood')).toBe(true);
    expect(a.hero.hp).toBe(40);
    expect(torchFuel(a.hero)).toBeGreaterThan(200);
    const was = JSON.stringify(a.hero);
    for (const o of ['blood', 'oil', 'steel']) expect(a.say(o)).toBe(false);
    expect(JSON.stringify(a.hero)).toBe(was);
  });
  it('takes the least spare piece with something to it, never one that is kept, plain or worn', () => {
    const a = beside('thirsty_lamp');
    const spare = (id: string, over: object) => Object.assign(createItemFromTemplate(a.hero.equipment.weapon!.templateId, id, { identified: true }), over);
    a.hero.inventory = [spare('plain', { level: 0 }), spare('kept', { level: 1, locked: true }), spare('fav', { level: 1, favorite: true }), spare('unread', { level: 1, identified: false })];
    expect(lampFeed(a.hero)).toBeNull();
    expect(a.say('steel')).toBe(false);
    a.hero.inventory.push(spare('best', { level: 3 }), spare('least', { level: 1 }));
    expect(lampFeed(a.hero)!.spare.id).toBe('least');
    const steel = meetingDef('thirsty_lamp')!.options.find((o) => o.id === 'steel')!;
    expect(optionCosts(steel, 'thirsty_lamp', 5, a.hero)).toContain('+1');
    expect(optionGives(steel, 'thirsty_lamp', 5, a.hero)).toMatch(/goes from/);
    const lv = a.hero.equipment.weapon!.level;
    expect(a.say('steel')).toBe(true);
    expect(a.hero.equipment.weapon!.level).toBe(lv + 1);
    expect(a.hero.inventory.map((i) => i.id)).not.toContain('least');
    expect(a.hero.inventory).toHaveLength(5);
  });
});

describe('the cage', () => {
  it('holds an elite and one prize; fed, it starts weaker; the bars can be stripped in safety', () => {
    const a = beside('cage'), b = beside('cage'), c = beside('cage');
    b.hero.inventory.push(createItemFromTemplate('trail_jerky', 'j', { identified: true }));
    expect(a.say('open')).toBe(true);
    expect(b.say('feed')).toBe(true);
    expect(c.say('bars')).toBe(true);
    expect(a.floor.enemies[0].isElite && b.floor.enemies[0].isElite).toBe(true);
    expect(b.floor.enemies[0].hp).toBeLessThan(a.floor.enemies[0].hp * 0.7);
    expect([a, b, c].map((q) => q.floor.groundItems.length)).toEqual([1, 1, 0]);
    expect(c.floor.enemies).toHaveLength(0);
    expect(a.say('bars')).toBe(false);
  });
});

describe('word gets round', () => {
  const shops: DungeonFloor[] = [];
  for (let d = 2; d < 25 && shops.length < 2; d++) for (let s = 0; s < 6 && shops.length < 2; s++) {
    if (isBossDepth(d)) continue;
    const f = generateFloor(d, 400 + s * 7 + d, 'normal', () => `w${n++}`, 25, false, 1, []);
    if (f.merchant && f.shopItems.length) shops.push(f);
  }
  it('taking costs a tenth more, kindness a little less, both cancel, and it is told once', () => {
    expect(wordOf({ marks: [] })).toBeNull();
    expect(wordOf({ marks: ['robbed', 'freed'] })).toBeNull();
    for (const [mark, w] of [['greedy', 'bad'], ['paid', 'good']] as const) {
      const f = structuredClone(shops[0]);
      const was = f.shopItems[0].price, mult = floorPriceMult(f);
      spreadWord(f, { marks: [mark] });
      expect(floorPriceMult(f)).toBeCloseTo(mult * WORD[w]);
      expect(Math.sign(f.shopItems[0].price - was)).toBe(was < 40 ? Math.sign(f.shopItems[0].price - was) : w === 'bad' ? 1 : -1);
      const now = JSON.stringify(f.shopItems);
      spreadWord(f, { marks: [mark] });
      expect(JSON.stringify(f.shopItems)).toBe(now);
    }
  });
  it('settling with the Collector clears it; refusing does not', () => {
    for (const [o, left] of [['settle', 0], ['mind', 0], ['refuse', 2]] as const) {
      const b = beside('collector');
      b.ctx.threads.marks = ['robbed', 'greedy'];
      expect(b.say(o)).toBe(true);
      expect(b.ctx.threads.marks).toHaveLength(left);
    }
  });
});
