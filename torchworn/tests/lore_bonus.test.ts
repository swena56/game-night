import { afterEach, describe, expect, it, vi } from 'vitest';
import { GameEngine } from '../src/core/engine';
import type { GameConfig } from '../src/core/types';

const PAGES = ['sewers_1', 'sewers_2', 'sewers_3'];

/** Lay these pages at the hero's feet, one after another, and pick them up. */
function read(eng: GameEngine, ids: readonly string[]): number {
  const before = eng.state.hero.maxHp;
  for (const loreId of ids) {
    const page = eng.getFloor().groundItems.find((g) => g.item.templateId === 'lore_page')!.item;
    const { x, y } = eng.state.hero;
    eng.getFloor().groundItems.push({ x, y, item: { ...page, id: `p_${loreId}`, loreId } });
    (eng as unknown as { pickupItemsAt(x: number, y: number): void }).pickupItemsAt(x, y);
  }
  return eng.state.hero.maxHp - before;
}

/** A browser whose journal already holds these pages. */
function journalOf(pages: readonly string[]) {
  const kept = new Map([['spd_lore_pages', JSON.stringify(pages)]]);
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k),
    key: (i: number) => [...kept.keys()][i] ?? null, get length() { return kept.size; },
  });
  return () => JSON.parse(kept.get('spd_lore_pages')!) as string[];
}
const run = (extra: Partial<GameConfig> = {}) => new GameEngine({ seed: 'LORE-1', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25, ...extra });

afterEach(() => vi.unstubAllGlobals());

describe("a region's three pages and the health they give", () => {
  it('gives the same on the server, which has no journal, as in any browser', () => {
    const server = read(run(), PAGES);
    expect(server).toBe(2);
    for (const own of [[], ['sewers_1'], PAGES]) {
      journalOf(own);
      expect(read(run(), PAGES), `journal ${own}`).toBe(server);
    }
  });

  it('counts what the player had when the run began, for a run that carries it', () => {
    expect(read(run({ loreKnown: PAGES }), PAGES)).toBe(0);
    expect(read(run({ loreKnown: ['sewers_1', 'sewers_2'] }), ['sewers_3'])).toBe(2);
    expect(read(run({ loreKnown: ['sewers_1'] }), ['sewers_1', 'sewers_2'])).toBe(0);
  });

  it('gives it once, also after the run was saved and loaded', () => {
    const eng = run();
    expect(read(eng, PAGES.slice(0, 2))).toBe(0);
    const back = GameEngine.fromState(JSON.parse(JSON.stringify(eng.exportState())));
    expect(read(back, ['sewers_3'])).toBe(2);
    expect(read(back, PAGES)).toBe(0);
  });

  it('still writes each page into the journal', () => {
    const journal = journalOf(['sewers_1']);
    read(run(), ['sewers_2']);
    expect(journal()).toEqual(['sewers_1', 'sewers_2']);
  });
});
