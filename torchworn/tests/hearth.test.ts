import { beforeEach, describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { BOON_DEFS, rollBoonOffer } from '../src/core/boons';
import { RELIC_DEFS, relicPool, rollRelicOffer } from '../src/core/relics';
import { ENCOUNTER_DEFS, encounterPool } from '../src/core/encounters';
import { HERO_CLASS_DEFS } from '../src/core/content';
import {
  ALT_KITS,
  allUnlocks,
  bossesFelledBy,
  buyUnlock,
  canBuy,
  emptyHearth,
  HEARTH_UNLOCKS,
  nextUnlock,
  runEmbers,
  startKit,
  unlocksFor,
} from '../src/core/hearth';
import { loadHearth, recordRunEmbers, saveHearth } from '../src/save/storage';

/** Gameplay depth round 2, phase 4: the Hearth adds options between runs, never power. */

class MemStorage {
  private m = new Map<string, string>();
  getItem(k: string) {
    return this.m.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.m.set(k, v);
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
  clear() {
    this.m.clear();
  }
}

beforeEach(() => {
  (globalThis as unknown as { localStorage: MemStorage }).localStorage = new MemStorage();
});

describe('embers', () => {
  it('pay for depth, bosses, the win and Omens', () => {
    expect(runEmbers({ deepest: 7, bossesFelled: 1, victory: false, omens: [] })).toBe(19);
    expect(runEmbers({ deepest: 25, bossesFelled: 5, victory: true, omens: [] })).toBe(110);
    expect(runEmbers({ deepest: 10, bossesFelled: 1, victory: false, omens: ['on_diet', 'badder_bosses'] })).toBe(35);
    expect(bossesFelledBy(1, 25, false)).toBe(0);
    expect(bossesFelledBy(6, 25, false)).toBe(1);
    expect(bossesFelledBy(5, 25, false)).toBe(0);
    expect(bossesFelledBy(25, 25, true)).toBe(5);
  });

  it('storage starts empty, adds up, and ignores junk', () => {
    expect(loadHearth()).toEqual(emptyHearth());
    recordRunEmbers(20);
    recordRunEmbers(15);
    expect(loadHearth().embers).toBe(35);
    expect(loadHearth().earned).toBe(35);
    localStorage.setItem('spd_hearth_v1', JSON.stringify({ embers: -5, unlocked: ['nope', 'boon_slinger', 7] }));
    expect(loadHearth()).toEqual({ embers: 0, earned: 0, unlocked: ['boon_slinger'], altKits: [], trophies: [], memorials: [], weaponMastery: {}, endlessMilestones: [], charterCount: 0, charters: [] });
    localStorage.setItem('spd_hearth_v1', '{broken');
    expect(loadHearth()).toEqual(emptyHearth());
  });

  it('buying spends embers once, and the cheapest unowned is next', () => {
    let s = { ...emptyHearth(), embers: 35 };
    expect(canBuy(s, 'boon_slinger')).toBe(true);
    s = buyUnlock(s, 'boon_slinger');
    expect(s.embers).toBe(5);
    expect(buyUnlock(s, 'boon_slinger')).toBe(s);
    expect(buyUnlock(s, 'relic_ember_lung')).toBe(s);
    expect(nextUnlock(s)?.id).toBe('enc_shell_bank');
    saveHearth(s);
    expect(loadHearth().unlocked).toEqual(['boon_slinger']);
  });
});

describe('unlocks only widen pools', () => {
  it('every unlock points at something that exists and is locked by default', () => {
    for (const u of HEARTH_UNLOCKS) {
      if (u.kind === 'boon') expect(BOON_DEFS.find((b) => b.id === u.target)?.locked, u.id).toBe(true);
      if (u.kind === 'relic') expect(RELIC_DEFS.find((r) => r.id === u.target)?.locked, u.id).toBe(true);
      if (u.kind === 'encounter') expect(ENCOUNTER_DEFS.some((d) => d.id === u.target && d.id.startsWith('x_')), u.id).toBe(true);
      if (u.kind === 'kit') expect(u.target in HERO_CLASS_DEFS, u.id).toBe(true);
    }
  });

  it('with no unlocks, offers are exactly the base pools', () => {
    for (const seed of ['A', 'B', 'DAILY-2026-12-12']) {
      for (const id of rollBoonOffer(seed)) expect(BOON_DEFS.find((b) => b.id === id)?.locked).toBeFalsy();
      for (const id of rollRelicOffer(seed, 5)) expect(RELIC_DEFS.find((r) => r.id === id)?.locked).toBeFalsy();
    }
    expect(encounterPool('prison').every((d) => !d.id.startsWith('x_'))).toBe(true);
  });

  it('unlocked pools contain the base pools', () => {
    const all = allUnlocks();
    const base = relicPool().map((r) => r.id);
    const wide = relicPool(all.relics).map((r) => r.id);
    expect(wide.length).toBeGreaterThan(base.length);
    for (const id of base) expect(wide).toContain(id);
    expect(encounterPool('prison', all.encounters).length).toBe(encounterPool('prison').length + 1);
  });

  it('a shared seed (daily, typed-in) gets the base pools even with unlocks bought', () => {
    const s = { ...emptyHearth(), unlocked: HEARTH_UNLOCKS.map((u) => u.id) };
    expect(unlocksFor(s, true)).toEqual({ boons: [], relics: [], encounters: [], kits: [] });
    expect(unlocksFor(s, false).relics.length).toBe(6);
  });

  it('an alternate kit swaps the healing potion: a sidegrade, not more', () => {
    for (const cls of Object.keys(ALT_KITS) as (keyof typeof ALT_KITS)[]) {
      const base = HERO_CLASS_DEFS[cls].startItems;
      const alt = startKit(base, cls, true);
      for (const d of ALT_KITS[cls].drop) expect(alt.some((e) => e.tpl === d)).toBe(false);
      expect(startKit(base, cls, false)).toEqual(base);
    }
    const eng = new GameEngine({ seed: 'KIT', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25, unlockedKits: ['warrior'], altKit: true });
    expect(eng.state.hero.inventory.some((i) => i.templateId === 'potion_healing')).toBe(false);
    expect(eng.state.hero.inventory.some((i) => i.templateId === 'throwing_bola')).toBe(true);
    const locked = new GameEngine({ seed: 'KIT', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25, altKit: true });
    expect(locked.state.hero.inventory.some((i) => i.templateId === 'potion_healing')).toBe(true);
  });

  it('a run with unlocks can offer an unlocked boon; the same seed without cannot', () => {
    const all = allUnlocks();
    let seen = false;
    for (let i = 0; i < 40 && !seen; i++) {
      const offer = rollBoonOffer(`S${i}`, all.boons);
      seen = offer.some((id) => all.boons.includes(id));
      expect(rollBoonOffer(`S${i}`).every((id) => !all.boons.includes(id))).toBe(true);
    }
    expect(seen).toBe(true);
  });
});
