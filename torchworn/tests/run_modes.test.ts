import { beforeEach, describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { achievementsFor } from '../src/core/meta';
import { BOSS_PRACTICE, floorRoutes, ONE_EMBER, practiceBossName, practiceUnlocked, runDepth } from '../src/core/runModes';
import { addFuel } from '../src/core/light';
import { prepOfferFor } from '../src/core/actions/prep';
import { TileType, type GameConfig } from '../src/core/types';
import { loadBookmarks, removeBookmark, saveBookmark } from '../src/save/storage';

const run = (extra: Partial<GameConfig> = {}) => new GameEngine({ seed: 'MODES', difficulty: 'normal', heroClass: 'rogue', maxDepth: 25, ...extra });

function descend(eng: GameEngine): boolean {
  const f = eng.getFloor();
  f.enemies = [];
  f.bossDefeated = true;
  f.tiles[f.exit.y * f.width + f.exit.x].type = TileType.StairsDown;
  eng.state.hero.x = f.exit.x;
  eng.state.hero.y = f.exit.y;
  return eng.useStairs();
}

describe('five-floor expedition (#2637)', () => {
  it('has one boss, on the last floor, and that floor ends the run', () => {
    const eng = run({ maxDepth: runDepth(5) });
    const bosses: number[] = [];
    for (let d = 1; d < 5; d++) {
      if (eng.getFloor().enemies.some((e) => e.isBoss)) bosses.push(d);
      expect(descend(eng)).toBe(true);
    }
    expect(eng.state.currentDepth).toBe(5);
    expect(eng.getFloor().enemies.some((e) => e.isBoss)).toBe(true);
    expect(bosses).toEqual([]);
    descend(eng);
    expect(eng.state.status).toBe('victory');
  });
  it('unknown lengths fall back to the full descent', () => {
    expect([5, 10, 15, 25, 7, undefined].map(runDepth)).toEqual([5, 10, 15, 25, 25, 25]);
  });
});

describe('preparations follow the run length', () => {
  it('a 10-floor run readies you on its own boss floors', () => {
    const kinds = Array.from({ length: 10 }, (_, i) => prepOfferFor(i + 1, 10)?.kind ?? null);
    expect(kinds).toEqual([null, null, 'antechamber', null, null, 'antechamber', null, null, null, 'antechamber']);
  });
});

describe('boss practice (#2601)', () => {
  it.each(BOSS_PRACTICE.map((p) => [practiceBossName(p), p] as const))('%s: starts in front of the boss and ends when it falls', (name, p) => {
    const eng = run({ practice: p.stage });
    const boss = eng.getFloor().enemies.find((e) => e.isBoss)!;
    expect(boss.name).toBe(name);
    expect(eng.state.currentDepth).toBe(p.depth);
    expect(eng.state.boonOffer).toBeUndefined();
    const h = eng.state.hero;
    expect(h.equipment.weapon?.templateId).toBe(p.weapon);
    expect(h.strength).toBeGreaterThanOrEqual(h.equipment.armor?.strReq ?? 0);
    (eng as unknown as { handleEnemyDeath: (e: typeof boss) => void }).handleEnemyDeath(Object.assign(boss, { hp: 0 }));
    expect(eng.state.status).toBe('victory');
    expect(achievementsFor(eng.state)).toEqual([]);
  });
  it('opens once you have reached the floor', () => {
    expect(practiceUnlocked(9, 1)).toBe(false);
    expect(practiceUnlocked(10, 1)).toBe(true);
  });
});

describe('One Ember Left (#2638)', () => {
  it('nothing refills the torch, and leaving the goal floor wins', () => {
    const eng = run({ scenario: 'one_ember', heroClass: ONE_EMBER.heroClass });
    const h = eng.state.hero;
    h.torchFuel = 200;
    expect(addFuel(h, 300)).toBe(0);
    expect(h.torchFuel).toBe(200);
    expect(h.inventory).toHaveLength(0);
    for (let d = 1; d <= ONE_EMBER.goalDepth; d++) expect(descend(eng)).toBe(true);
    expect(eng.state.status).toBe('victory');
  });
  it('ends when the ember goes out', () => {
    const eng = run({ scenario: 'one_ember', heroClass: ONE_EMBER.heroClass });
    eng.getFloor().enemies = [];
    eng.state.hero.torchFuel = 1;
    eng.waitTurn();
    expect(eng.state.status).toBe('dead');
    expect(eng.state.causeOfDeath).toContain('ember');
  });
});

describe('floor routes (#2639)', () => {
  it('counts rooms seen and times you came back', () => {
    const eng = run();
    expect(descend(eng)).toBe(true);
    const f = eng.getFloor();
    f.enemies = [];
    eng.state.hero.x = f.entrance.x;
    eng.state.hero.y = f.entrance.y;
    expect(eng.useStairs()).toBe(true);
    const [one, two] = floorRoutes(eng.state);
    expect(one).toMatchObject({ depth: 1, returns: 1 });
    expect(two).toMatchObject({ depth: 2, returns: 0 });
    expect(one.seen).toBeGreaterThan(0);
    expect(one.seen).toBeLessThan(one.rooms);
  });
});

describe('seed bookmarks (#2640)', () => {
  beforeEach(() => {
    const m = new Map<string, string>();
    (globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
  });
  it('keeps the setup, updates a note in place, and survives junk', () => {
    const b = { seed: 'ABC', heroClass: 'mage', note: '  two   vaults ', savedAt: '', difficulty: 'hard' as const, maxDepth: 10, challenges: ['on_diet'] };
    expect(saveBookmark(b)[0]).toMatchObject({ note: 'two vaults', maxDepth: 10 });
    expect(saveBookmark({ ...b, note: 'again' })).toHaveLength(1);
    expect(loadBookmarks()[0].note).toBe('again');
    expect(removeBookmark('ABC', 'mage')).toEqual([]);
    localStorage.setItem('spd_seed_bookmarks', '{bad');
    expect(loadBookmarks()).toEqual([]);
  });
});
