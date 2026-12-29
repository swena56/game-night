/** Endings round: origins, omens, traces of earlier heroes, seeds, and that the page keeps its secrets. */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CHALLENGE_DEFS, sanitizeChallenges } from '../src/core/content';
import { ENDINGS, ENDING_IDS, leanWhisper } from '../src/core/endings';
import { GameEngine } from '../src/core/engine';
import { cleanTraces, leavesTrace, legacyLines, pickTraces, placeLegacy, type LegacyTrace, type TraceSource } from '../src/core/legacy';
import { noticeRange } from '../src/core/light';
import { applyOrigin, ORIGINS, originsOpen, type OriginId } from '../src/core/origins';
import { rankedConfigProblem } from '../src/core/rankedRun';
import { darknessMult } from '../src/core/sanity';
import { generateFloor } from '../src/core/dungeon';
import type { GameConfig, HeroClass } from '../src/core/types';
import { validateFloor } from '../src/core/dungeon';
import { loadProfile, saveProfile } from '../src/save/profile';
import { buildBestiaryEntries, searchBestiary } from '../src/ui/bestiaryCodex';
import { EndingsPanel, FieldcraftPanel } from '../src/ui/journalPanels';
import { HeroSelectModal } from '../src/ui/Modals';
import { Title } from '../src/ui/Title';

beforeEach(() => {
  const m = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) });
});
const cfg = (over: Partial<GameConfig> = {}): GameConfig => ({ seed: 'REPLAY-1', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25, runId: 'a', ...over });
const CLASSES: HeroClass[] = ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'];
const count = (e: GameEngine, tpl: string) => e.state.hero.inventory.filter((i) => i.templateId === tpl).reduce((n, i) => n + i.quantity, 0);

describe('origins', () => {
  it('each gives and takes, for every class, and leaves a hero that can play', () => {
    for (const heroClass of CLASSES) {
      const plain = new GameEngine(cfg({ heroClass }));
      for (const o of ORIGINS) {
        const e = new GameEngine(cfg({ heroClass, origin: o.id }));
        const h = e.state.hero, p = plain.state.hero;
        // no origin is a bigger body or a better arm
        expect(h.maxHp).toBeLessThanOrEqual(p.maxHp);
        expect([h.strength, h.attackSkill, h.defenseSkill, h.level]).toEqual([p.strength, p.attackSkill, p.defenseSkill, p.level]);
        for (const q of h.quickslots) if (q) expect(h.inventory.some((i) => i.id === q) || h.equipment.weapon?.id === q).toBe(true);
        expect(JSON.stringify([h.inventory.map((i) => [i.templateId, i.quantity]), h.gold, h.packSlots, h.torchFuel, h.sanity, h.maxHp])).not.toBe(JSON.stringify([p.inventory.map((i) => [i.templateId, i.quantity]), p.gold, p.packSlots, p.torchFuel, p.sanity, p.maxHp]));
        e.skipStartBoon();
        expect(e.waitTurn()).toBe(true);
      }
    }
  });

  it('open by play, and side runs and the Iron Expedition do without', () => {
    expect(originsOpen({ badges: [], met: [], endings: [] })).toEqual([]);
    expect(originsOpen({ badges: ['hoarder'], met: ['hollow'], endings: ['rekindled'] })).toEqual(['debtor', 'frayed', 'lampwright']);
    expect(new GameEngine(cfg({ origin: 'debtor', challenges: ['iron_expedition'] })).state.config.origin).toBeUndefined();
    expect(new GameEngine(cfg({ origin: 'debtor', practice: 0 })).state.config.origin).toBeUndefined();
    expect(new GameEngine(cfg({ origin: 'nonsense' as OriginId })).state.hero.gold).toBe(0);
    expect(rankedConfigProblem(cfg({ seed: 'DAILY-2026-12-23', origin: 'debtor' }))).toBeTruthy();
    expect(applyOrigin).toBeTypeOf('function');
  });

  it('nobody starts with more for having played before', () => {
    const e = new GameEngine(cfg());
    expect(count(e, 'scroll_magic_mapping')).toBe(0);
    expect(e.state.hero.gold).toBe(0);
  });
});

describe('omens', () => {
  it('do what they say', () => {
    const plain = new GameEngine(cfg()).state.hero;
    const h = new GameEngine(cfg({ challenges: ['keen_hunters', 'restless_dark', 'thin_mind'] })).state.hero;
    expect(noticeRange(h, false, false)).toBe(noticeRange(plain, false, false) + 2);
    expect(darknessMult(h)).toBeCloseTo(darknessMult(plain) * 1.5);
    expect(h.trial).toEqual({ notice: 2, hollow: 2, drain: 1.5 });
    expect(plain.trial).toBeUndefined();
  });

  it('lean markets: less on the shelf, at a higher price', () => {
    let seen = 0;
    for (let i = 0; i < 30 && seen < 3; i++) {
      const a = new GameEngine(cfg({ seed: `SHOP-${i}` })), b = new GameEngine(cfg({ seed: `SHOP-${i}`, challenges: ['lean_markets'] }));
      for (const e of [a, b]) e.debugJumpFloor(3);
      const [fa, fb] = [a.getFloor(), b.getFloor()];
      if (fa.shopItems.length < 3) continue;
      seen++;
      expect(fb.shopItems.length).toBeLessThan(fa.shopItems.length);
      expect(fb.shopItems[0].price).toBeGreaterThan(fa.shopItems[0].price);
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('every pair either stands or drops the later one', () => {
    for (const a of CHALLENGE_DEFS) for (const b of CHALLENGE_DEFS) {
      const kept = sanitizeChallenges([a.id, b.id]);
      expect(kept[0]).toBe(a.id);
      expect(sanitizeChallenges(kept)).toEqual(kept);
    }
  });
});

const fallen = (over: Partial<TraceSource> = {}): TraceSource => ({ id: 'old', outcome: 'dead', depth: 4, turns: 900, heroClass: 'mage', name: 'Edda Pike', slainBy: 'gnoll brute', finalGear: ['Runic Blade +5'], entry: 'random', ...over });
const who: LegacyTrace = { id: 'old', name: 'Edda Pike', heroClass: 'mage', depth: 4, slainBy: 'gnoll brute' };

describe('those who came before', () => {
  it('only runs that got somewhere leave anything, and each is met once', () => {
    expect(leavesTrace(fallen())).toBe(true);
    for (const over of [{ depth: 1 }, { turns: 20 }, { outcome: 'victory' as const }, { entry: 'seeded' }, { side: true }, { name: undefined }]) expect(leavesTrace(fallen(over))).toBe(false);
    const seeds = Array.from({ length: 200 }, (_, i) => `S${i}`);
    const hits = seeds.filter((s) => pickTraces([fallen()], s).length).length;
    expect(hits).toBeGreaterThan(60);
    expect(hits).toBeLessThan(120);
    expect(seeds.some((s) => pickTraces([fallen()], s, ['old']).length)).toBe(false);
    expect(pickTraces([fallen()], 'S1')).toEqual(pickTraces([fallen()], 'S1'));
  });

  it('never hands on what they owned, blocks nothing, and is the same every time', () => {
    const kinds = new Set<string>();
    for (let i = 0; i < 40; i++) {
      const depth = 3 + (i % 3) * 5;
      const make = (legacy?: LegacyTrace[]) => {
        let n = 0;
        const f = generateFloor(depth, 1000 + i, 'normal', () => `x${n++}`, 25);
        const items = f.groundItems.length, foes = f.enemies.length;
        const l = legacy ? placeLegacy(f, cfg({ legacy }), () => `x${n++}`) : null;
        return { f, l, items, foes };
      };
      const t = [{ ...who, depth, weapon: 'Runic Blade' }];
      const a = make(t), b = make(t);
      expect(a.f).toEqual(b.f);
      if (!a.l) continue;
      kinds.add(a.l.kind);
      expect(validateFloor(a.f, 25).valid).toBe(true);
      const left = a.f.groundItems.slice(a.items);
      expect(left).toHaveLength(1);
      expect(['oil_flask', 'ration', 'gold']).toContain(left[0].item.templateId);
      const risen = a.f.enemies.slice(a.foes);
      expect(risen).toHaveLength(a.l.kind === 'shade' ? 1 : 0);
      for (const e of risen) expect(e).toMatchObject({ aiState: 'sleeping', isElite: false, isBoss: false });
      expect(legacyLines(a.l).join(' ')).toContain('Edda Pike');
    }
    expect(kinds.size).toBeGreaterThan(1);
  }, 30_000);

  it('is noticed by walking up to it, once, and a run without one is untouched', () => {
    const e = new GameEngine(cfg());
    e.skipStartBoon();
    expect(e.debugTrace(who)).toBe(true);
    const l = e.getFloor().legacy!;
    const met: string[] = [];
    e.events.subscribe((ev) => { if (ev.type === 'legacy_met') met.push(ev.id); });
    e.getFloor().enemies = [];
    const beside = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => ({ x: l.x + x, y: l.y + y })).find((p) => e.getFloor().tiles[p.y * e.getFloor().width + p.x].type === 2)!;
    Object.assign(e.state.hero, beside ?? { x: l.x, y: l.y });
    for (let i = 0; i < 4; i++) e.waitTurn();
    expect(met).toEqual(['old']);
    expect(e.state.log.some((x) => x.text.includes('Edda Pike'))).toBe(true);
    expect(e.state.chronicle!.deeds.legacy).toBe(1);
    expect(new GameEngine(cfg({ legacy: [] })).state.floors).toEqual(new GameEngine(cfg()).state.floors);
  });

  it('bad traces in a config are dropped', () => {
    expect(cleanTraces([null, { id: 1 }, { ...who, heroClass: 'bard' }, who, { ...who, id: 'b' }, { ...who, id: 'c' }])).toHaveLength(2);
    expect(cleanTraces('x')).toEqual([]);
  });
});

describe('seeds', () => {
  it('the same seed is the same dungeon whoever plays it and however it was entered', () => {
    const a = new GameEngine(cfg({ runId: '1', entry: 'random' })), b = new GameEngine(cfg({ runId: '2', entry: 'seeded' }));
    expect(a.state.floors).toEqual(b.state.floors);
    a.debugJumpFloor(4); b.debugJumpFloor(4);
    expect(a.getFloor()).toEqual(b.getFloor());
  });
});

describe('what the page gives away', () => {
  const html = (el: React.ReactElement) => renderToStaticMarkup(el);
  it('the journal names only endings that have been seen', () => {
    const p = loadProfile();
    let out = html(React.createElement(EndingsPanel, { profile: p }));
    for (const id of ENDING_IDS) expect(out).not.toContain(ENDINGS[id].title);
    p.endings.rekindled = { first: '2026-12-23', times: 1, heroClass: 'mage', name: 'Edda Pike' };
    saveProfile(p);
    out = html(React.createElement(EndingsPanel, { profile: loadProfile() }));
    expect(out).toContain(ENDINGS.rekindled.title);
    for (const id of ENDING_IDS) if (id !== 'rekindled') expect(out).not.toContain(ENDINGS[id].title);
    const craft = (...c: string[]) => { const q = loadProfile(); q.craft = c; return html(React.createElement(FieldcraftPanel, { profile: q })); };
    expect(craft()).toContain('Nothing yet');
    expect(craft()).not.toContain('Unresolved');
    expect(craft('singing_stone')).toContain('half a tune');
    expect(craft('singing_stone', 'choir_circle')).not.toContain('half a tune');
  });

  it('a creature only seen keeps its numbers and weaknesses, and a search does not find them out', () => {
    const know = (n: 1 | 2 | 3) => (_k: string, seen: boolean) => (seen ? n : 0) as 0 | 1 | 2 | 3;
    const weak = buildBestiaryEntries(['skeleton'], [], know(1)).find((e) => e.kind === 'skeleton')!;
    expect(weak.known).toBe(1);
    expect(searchBestiary('arcane', { discovered: ['skeleton'], knowledge: know(1) })).toHaveLength(0);
    expect(searchBestiary('arcane', { discovered: ['skeleton'], knowledge: know(3) })).toHaveLength(1);
  });

  it('a first-timer is asked little, and never told how deep it goes', () => {
    const e = new GameEngine(cfg());
    const props = { state: e.state, underWay: false, runs: 0, endings: 0, onBegin() {}, onNewRun() {}, onJournal() {}, onRuns() {}, onSettings() {} };
    const first = html(React.createElement(Title, { ...props, firstTime: true }));
    expect(first).toContain('Begin');
    expect(first).not.toContain('Past runs');
    expect(first + html(React.createElement(Title, { ...props, firstTime: false, runs: 3 }))).not.toMatch(/25/);
    const pick = html(React.createElement(HeroSelectModal, { current: 'warrior', onSelect() {}, onClose() {} }));
    expect(pick).not.toContain('Omens');
    expect(pick).not.toContain('Origin');
    expect(pick).not.toMatch(/25F/);
    const p = loadProfile();
    p.flags.push('finished');
    saveProfile(p);
    const later = html(React.createElement(HeroSelectModal, { current: 'warrior', onSelect() {}, onClose() {} }));
    expect(later).toContain('Omens');
    expect(later).toContain('Not yet known');
    expect(later).toContain('An omen not yet read');
  });

  it('the hints on the way down say nothing of what comes of it', () => {
    const said = (['flame', 'dark', 'rest', 'balance'] as const).flatMap((way) => {
      const e = new GameEngine(cfg());
      e.debugLean(way, false);
      return [1, 2, 3].map((r) => leanWhisper(e.state, r)!);
    });
    expect(new Set(said).size).toBe(12);
    expect(said.join(' ')).not.toMatch(/ending|Crown|Heart/i);
    expect(leanWhisper(new GameEngine(cfg()).state, 2)).toBeNull();
  });
});
