import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { RunMemorial } from '../src/core/hearth';
import { loadHearth, recordRunEmbers, recordRunHonours } from '../src/save/storage';
import { HearthHonours } from '../src/ui/HearthHonours';

const plaque: RunMemorial = {
  id: 'solo-1', date: '2026-12-22', heroName: 'Vanguard', heroClass: 'warrior', subclass: 'berserker',
  level: 20, deepest: 25, turns: 9000, score: 5000, weaponName: 'Greatsword +5', relics: ['heavy_heart'],
};

describe('Hearth honours (#47, #48)', () => {
  let box: Record<string, string>;
  beforeEach(() => {
    box = {};
    vi.stubGlobal('localStorage', { getItem: (k: string) => box[k] ?? null, setItem: (k: string, v: string) => { box[k] = v; } });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('survive a reload and later ember saves', () => {
    recordRunHonours({ bosses: ['mire_sovereign', 'razor_phantom'], mastery: { spear: 14 } });
    recordRunEmbers(30);
    recordRunHonours({ bosses: ['mire_sovereign'], mastery: { spear: 3 }, memorial: plaque });
    const save = loadHearth();
    expect(save.embers).toBe(30);
    expect(save.trophies).toEqual(['trophy_mire', 'trophy_vex', 'trophy_ascender']);
    expect(save.weaponMastery).toEqual({ spear: 17 });
    expect(save.memorials).toEqual([plaque]);
  });

  it('read an older save and a damaged one', () => {
    box.spd_hearth_v1 = JSON.stringify({ embers: 5, earned: 9, unlocked: [] });
    expect(loadHearth()).toMatchObject({ embers: 5, trophies: [], memorials: [], weaponMastery: {} });
    box.spd_hearth_v1 = JSON.stringify({ embers: 5, trophies: ['nope', 'trophy_mire'], memorials: [null, 3, { id: 'x' }], weaponMastery: { spear: 'many', bogus: 4 } });
    expect(loadHearth()).toMatchObject({ trophies: ['trophy_mire'], memorials: [], weaponMastery: {} });
  });

  it('show on the Hearth', () => {
    const html = renderToStaticMarkup(React.createElement(HearthHonours, { save: recordRunHonours({ bosses: ['vaelor'], mastery: { axe: 25 }, memorial: plaque }) }));
    expect(html).toContain('Trophies (2/6)');
    expect(html).toContain('Horn of the Eclipse');
    expect(html).toContain('✓ Shieldbreaker');
    expect(html).toContain('Greatsword +5, Heavy Heart');
  });
});
