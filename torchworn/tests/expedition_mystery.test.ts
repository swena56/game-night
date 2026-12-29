import { beforeEach, describe, expect, it } from 'vitest';
import { ACHIEVEMENT_DEFS } from '../src/core/meta';
import { approachCue, REGION_ARRIVAL_SUBTITLE } from '../src/core/worldLore';
import { isBossDepth } from '../src/core/dungeon';
import {
  DEFAULT_PREFS,
  hasCompletedFullExpedition,
  loadExpeditionJournal,
  recordExpeditionCompletion,
  recordExpeditionProgress,
  shouldShowConventionalDepth,
} from '../src/save/storage';

function makeMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return [...store.keys()][index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

describe('expedition mystery & concealed max depth', () => {
  beforeEach(() => {
    (globalThis as unknown as { localStorage: Storage }).localStorage = makeMemoryStorage();
  });

  it('starts with max depth concealed and only sewers discovered', () => {
    const j = loadExpeditionJournal();
    expect(j.completedExpedition).toBe(false);
    expect(j.discoveredMaxDepth).toBeNull();
    expect(j.discoveredRegions).toEqual(['sewers']);
    expect(hasCompletedFullExpedition()).toBe(false);
    expect(shouldShowConventionalDepth({ ...DEFAULT_PREFS, showConventionalDepth: true })).toBe(false);
  });

  it('records visited regions and deepest floor without revealing max depth on short runs', () => {
    recordExpeditionProgress(8, ['sewers', 'prison']);
    recordExpeditionCompletion(10);
    const j = loadExpeditionJournal();
    expect(j.deepestReached).toBe(10);
    expect(j.discoveredRegions).toEqual(['sewers', 'prison']);
    expect(j.completedExpedition).toBe(false);
    expect(j.discoveredMaxDepth).toBeNull();
    expect(hasCompletedFullExpedition()).toBe(false);
  });

  it('records discovered max depth after completing a full expedition and unlocks conventional toggle', () => {
    recordExpeditionCompletion(25);
    const j = loadExpeditionJournal();
    expect(j.completedExpedition).toBe(true);
    expect(j.discoveredMaxDepth).toBe(25);
    expect(hasCompletedFullExpedition()).toBe(true);
    expect(shouldShowConventionalDepth({ ...DEFAULT_PREFS, showConventionalDepth: false })).toBe(false);
    expect(shouldShowConventionalDepth({ ...DEFAULT_PREFS, showConventionalDepth: true })).toBe(true);
  });

  it('preserves legacy heart_slayer completions for veteran saves', () => {
    globalThis.localStorage.setItem('spd_achievements', JSON.stringify(['heart_slayer']));
    const j = loadExpeditionJournal();
    expect(j.completedExpedition).toBe(true);
    expect(j.discoveredMaxDepth).toBe(25);
    expect(hasCompletedFullExpedition()).toBe(true);
  });

  it('provides atmospheric approach cues near the final region without revealing floor 25', () => {
    for (const d of [18, 19, 21, 22, 23, 24]) {
      const cue = approachCue(d, 25);
      expect(cue).toBeTruthy();
      expect(cue).not.toMatch(/\b25\b/);
    }
    expect(approachCue(10, 25)).toBeNull();
    expect(approachCue(18, 15)).toBeNull();
    expect(Object.values(REGION_ARRIVAL_SUBTITLE).every((s) => !/\bof 5\b/i.test(s))).toBe(true);
  });

  it('marks spoiler achievements and removes Halfway Down from deep_10', () => {
    const byId = new Map(ACHIEVEMENT_DEFS.map((a) => [a.id, a]));
    expect(byId.get('deep_10')?.name).not.toMatch(/halfway/i);
    for (const id of ['mire_slayer', 'gaol_slayer', 'colossus_slayer', 'king_slayer', 'heart_slayer', 'true_ascender', 'rush_champion', 'endless_30']) {
      expect(byId.get(id)?.spoiler).toBe(true);
    }
  });

  it('preserves internal boss depth rules', () => {
    expect(isBossDepth(5, 25)).toBe(true);
    expect(isBossDepth(25, 25)).toBe(true);
    expect(isBossDepth(24, 25)).toBe(false);
  });
});
