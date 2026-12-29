import { describe, expect, it } from 'vitest';
import { floorLight } from '../src/core/dungeon';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { GameEngine } from '../src/core/engine';
import { runEnemyTurn } from '../src/core/ai';
import { EventBus } from '../src/core/events';
import { SeededRNG } from '../src/core/rng';

describe('a foe dies once', () => {
  it('an on-kill effect that strikes it again pays nothing more (simulation DESC-2, 1.2)', () => {
    const eng = new GameEngine({ seed: 'ONCE', difficulty: 'normal', heroClass: 'rogue', maxDepth: 25 });
    eng.skipStartBoon();
    const floor = eng.getFloor();
    const foe = createEnemyFromTemplate('brute', 'foe', eng.state.hero.x + 1, eng.state.hero.y);
    foe.carriedItems = [createItemFromTemplate('longsword', 'loot', { identified: true })];
    floor.enemies = [foe];
    const inner = eng as unknown as { applyDamageToEnemy(e: typeof foe, n: number, s: string, m: boolean): void; addLog(t: string, tone: string): void };
    const say = inner.addLog.bind(eng);
    let again = 0;
    inner.addLog = (t, tone) => {
      say(t, tone);
      if (again++ < 3) inner.applyDamageToEnemy(foe, 2, 'Answering', false);
    };
    inner.applyDamageToEnemy(foe, 999, 'test', true);
    expect(again).toBeGreaterThan(0);
    expect(floor.groundItems.filter((g) => g.item.id === 'loot')).toHaveLength(1);
    expect(eng.state.log.filter((l) => l.text.startsWith('You defeated'))).toHaveLength(1);
  });
});

describe('a foe that outlives the hero', () => {
  // the gas that killed the hero killed a vole a moment later, and the level it gave left a lost run with 5 health (N362-7)
  const fall = (dead: boolean) => {
    const eng = new GameEngine({ seed: 'LAST', difficulty: 'normal', heroClass: 'mage', maxDepth: 25 });
    eng.skipStartBoon();
    const { hero } = eng.state;
    const foe = createEnemyFromTemplate('brute', 'foe', hero.x + 1, hero.y);
    foe.exp = hero.expToNext;
    eng.getFloor().enemies = [foe];
    const inner = eng as unknown as { applyDamageToEnemy(e: typeof foe, n: number, s: string, m: boolean): void };
    if (dead) { eng.state.status = 'dead'; hero.hp = 0; }
    inner.applyDamageToEnemy(foe, 999, 'toxic gas', true);
    return { hp: hero.hp, level: hero.level, foes: eng.getFloor().enemies.length };
  };

  it('teaches and heals a dead hero nothing', () => {
    expect(fall(true)).toEqual({ hp: 0, level: 1, foes: 0 });
    expect(fall(false)).toMatchObject({ level: 2, foes: 0 });
  });
});

describe('a Clockwork Repairer', () => {
  it('runs out of parts, so a partner it keeps mending can always be worn down', () => {
    const eng = new GameEngine({ seed: 'WELD', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const floor = eng.getFloor();
    const hero = eng.state.hero;
    const at = (n: number) => ({ x: hero.x + n, y: hero.y });
    for (let i = -1; i < 8; i++) floor.tiles[hero.y * floor.width + hero.x + i].type = floor.tiles[hero.y * floor.width + hero.x].type;
    const fixer = createEnemyFromTemplate('clockwork_repairer', 'fix', at(5).x, at(5).y);
    const friend = createEnemyFromTemplate('skeleton', 'bones', at(4).x, at(4).y);
    floor.enemies = [fixer, friend];
    for (const e of floor.enemies) Object.assign(e, { aiState: 'hunting', alerted: true });
    const said: string[] = [];
    for (let t = 0; t < 60; t++) {
      Object.assign(friend, { hp: 5, shield: 0 });
      Object.assign(fixer, at(5));
      runEnemyTurn(fixer, floor, hero, new SeededRNG(t), new EventBus(), { damageHero: () => 0, damageEnemy: () => undefined, alertFloor: () => undefined, addLog: (m: string) => said.push(m) });
    }
    expect(said.filter((m) => m.includes('welds'))).toHaveLength(5);
    expect(said.some((m) => m.includes('no parts left'))).toBe(true);
  });
});

describe('light on the way down', () => {
  it('every floor gives some; a few middle ones a candle, and every deep one a flask', () => {
    expect(Array.from({ length: 25 }, (_, i) => i + 1).filter((d) => floorLight(d) === 'vigil_candle')).toEqual([4, 6, 8]);
  });
});

describe('a Gilded Chaplain', () => {
  it('runs out of light, so what it mends can always be worn down', () => {
    const eng = new GameEngine({ seed: 'MEND', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const floor = eng.getFloor();
    const hero = eng.state.hero;
    const at = (n: number) => ({ x: hero.x + n, y: hero.y });
    for (let i = -1; i < 8; i++) floor.tiles[hero.y * floor.width + hero.x + i].type = floor.tiles[hero.y * floor.width + hero.x].type;
    const fixer = createEnemyFromTemplate('gilded_chaplain', 'fix', at(5).x, at(5).y);
    const friend = createEnemyFromTemplate('skeleton', 'bones', at(4).x, at(4).y);
    floor.enemies = [fixer, friend];
    for (const e of floor.enemies) Object.assign(e, { aiState: 'hunting', alerted: true });
    const said: string[] = [];
    for (let t = 0; t < 60; t++) {
      Object.assign(friend, { hp: 5, shield: 0 });
      Object.assign(fixer, at(5));
      runEnemyTurn(fixer, floor, hero, new SeededRNG(t), new EventBus(), { damageHero: () => 0, damageEnemy: () => undefined, alertFloor: () => undefined, addLog: (m: string) => said.push(m) });
    }
    expect(said.filter((m) => m.includes(' mends '))).toHaveLength(5);
    expect(said.some((m) => m.includes('can mend no more'))).toBe(true);
  });
});

describe('a Shard Caller', () => {
  it('runs out of notes, so a hero in a corridor is not killing its mites for ever', () => {
    const eng = new GameEngine({ seed: 'NOTES', difficulty: 'normal', heroClass: 'rogue', maxDepth: 25 });
    const floor = eng.getFloor();
    const hero = eng.state.hero;
    for (let i = -1; i < 8; i++) floor.tiles[hero.y * floor.width + hero.x + i].type = floor.tiles[hero.y * floor.width + hero.x].type;
    const caller = createEnemyFromTemplate('shard_caller', 'call', hero.x + 5, hero.y);
    const said: string[] = [];
    for (let t = 0; t < 120; t++) {
      Object.assign(caller, { x: hero.x + 5, y: hero.y, aiState: 'hunting', alerted: true });
      floor.enemies = [caller]; // every mite is cut down as it comes
      runEnemyTurn(caller, floor, hero, new SeededRNG(t), new EventBus(), { damageHero: () => 0, damageEnemy: () => undefined, alertFloor: () => undefined, addLog: (m: string) => said.push(m) });
    }
    expect(said.filter((m) => m.includes('crystal note'))).toHaveLength(8);
    expect(said.some((m) => m.includes('No more will come'))).toBe(true);
  });
});
