import { isTrinket, wornItems } from '../src/core/equipment';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { CoopRoomManager } from '../server/roomManager';
import { CoopEngine, COOP_SAVE_VERSION } from '../src/core/coopEngine';
import type { CoopGameState } from '../src/core/coopTypes';
import { createItemFromTemplate } from '../src/core/content';
import { GameEngine, SAVE_VERSION } from '../src/core/engine';
import { RETIRED } from '../src/core/retired';
import type { GameState, Hero } from '../src/core/types';
import { runBotGame } from '../src/sim/balanceBot';
import { runCoopExpedition } from '../src/sim/coopSim';
import { coopInvariants, soloInvariants } from '../src/sim/qaSweep';

/**
 * Runs saved by earlier builds (98c8865 of 2026-12-20, main at 252c872 of 2026-12-21) must open and play on. Every release adds two of its
 * own to tests/fixtures/saves (docs/RELEASE.md).
 */
const DIR = path.join(__dirname, 'fixtures/saves');
const load = <T>(f: string): T => JSON.parse(gunzipSync(fs.readFileSync(path.join(DIR, f))).toString()) as T;
const files = fs.readdirSync(DIR);
/** Everything the hero has, worn or carried, and how many: stacks that became the same thing join. */
const all = (h: Hero) => {
  const n = new Map<string, number>();
  for (const i of [...h.inventory, ...wornItems(h)]) {
    const id = RETIRED[i.templateId] ?? i.templateId;
    n.set(id, (n.get(id) ?? 0) + Math.max(1, i.quantity ?? 1));
  }
  return [...n].map(([id, k]) => `${id} ${k}`).sort().join();
};

describe('saves from earlier versions', () => {
  for (const f of files.filter((n) => !n.includes('coop'))) {
    it(`${f} keeps its hero and plays on`, () => {
      const raw = load<GameState>(f);
      const raw0 = raw.hero.sanity;
      const before = [raw.hero.gold, raw.hero.hp, raw.hero.maxHp, all(raw.hero)];
      const eng = GameEngine.fromState(raw);
      const h = eng.state.hero;
      expect(eng.state.version).toBe(SAVE_VERSION);
      expect([h.gold, h.hp, h.maxHp, all(h)]).toEqual(before);
      // 1.5: artifacts work while worn, and the two best are put on
      expect(h.inventory.some(isTrinket) && !(h.equipment.trinket && h.equipment.trinket2)).toBe(false);
      expect(h.sanity).toBe(raw0 ?? 100);
      expect(soloInvariants(eng)).toEqual([]);
      const turn = eng.state.turn;
      runBotGame('old', h.heroClass, 'normal', { engine: eng, policy: 'strong', maxTurns: turn + 100 });
      expect(eng.state.turn).toBeGreaterThan(turn);
      expect(soloInvariants(eng)).toEqual([]);
      expect(GameEngine.fromState(JSON.parse(JSON.stringify(eng.exportState()))).state.turn).toBe(eng.state.turn);
    }, 30_000);
  }

  for (const f of files.filter((n) => n.includes('coop'))) {
    it(`${f} keeps its party and plays 200 rounds, one player dropping out and returning`, () => {
      const raw = load<CoopGameState>(f);
      // 1.9: a torn page is read, not carried. The ones these parties hold go to the journal; everything else stays
      const pages = raw.heroOrder.flatMap((id) => raw.heroes[id].inventory.filter((i) => i.templateId === 'lore_page').map((i) => i.loreId));
      for (const id of raw.heroOrder) raw.heroes[id].inventory = raw.heroes[id].inventory.filter((i) => i.templateId !== 'lore_page');
      const before = [raw.sharedGold, ...raw.heroOrder.map((id) => [raw.heroes[id].hp, all(raw.heroes[id])])];
      const eng = CoopEngine.fromState(load<CoopGameState>(f));
      const st = eng.state;
      expect(new Set(st.lorePages ?? [])).toEqual(new Set([...(raw.lorePages ?? []), ...pages]));
      expect(st.version).toBe(COOP_SAVE_VERSION);
      expect([st.sharedGold, ...st.heroOrder.map((id) => [st.heroes[id].hp, all(st.heroes[id])])]).toEqual(before);
      const res = runCoopExpedition({ seed: 'old', classes: [], resume: eng, humans: 1, maxTicks: 200, targetDepth: 99, disconnectAt: 60, reconnectAfter: 40 });
      expect(res.ticks).toBeGreaterThan(50);
      expect(coopInvariants(eng, st.heroOrder)).toEqual([]);
      expect(CoopEngine.fromState(eng.exportState()).state.turnId).toBe(eng.state.turnId);
    }, 60_000);
  }

  it('things carry their names of today, alone and in a party', () => {
    const old = (h: Hero) => {
      h.inventory.push(
        { ...createItemFromTemplate('scroll_upgrade', 'old-scroll', { identified: true }), name: 'Scroll of Upgrade' },
        { ...createItemFromTemplate('runic_blade', 'old-blade', { identified: true }), name: 'Runic Blade', title: 'Hungry Runic Blade' },
      );
    };
    const names = (h: Hero) => {
      const blade = h.inventory.find((i) => i.templateId === 'runic_blade');
      return [h.inventory.find((i) => i.templateId === 'scroll_upgrade')?.name, blade?.name, blade?.title];
    };
    const now = ['Scroll of Tempering', 'Glyph Blade', 'Hungry Glyph Blade'];
    const solo = load<GameState>('98c8865-cleric-f1-mid.json.gz');
    old(solo.hero);
    expect(names(GameEngine.fromState(solo).state.hero)).toEqual(now);
    const party = load<CoopGameState>('main-coop-f3.json.gz');
    const id = party.heroOrder[0];
    old(party.heroes[id]);
    expect(names(CoopEngine.fromState(party).state.heroes[id])).toEqual(now);
  });

  it('leaves no given-up name on anything in a save, wherever it lies: rewards, offers, buy-backs, hidden finds', () => {
    const GIVEN_UP = /Scroll of (Upgrade|Lullaby|Rage|Magic Mapping|Remove Curse)|Ring of (Wealth|Sharpshooting|Energy)|Stone of (Aggression|Blink|Blast)|Runic Blade|Studded Gloves|Shadow Step/;
    const left = (node: unknown): string[] => !node || typeof node !== 'object' ? [] : Object.entries(node).flatMap(([k, v]) =>
      k === 'log' || k === 'tiles' ? [] : (k === 'name' || k === 'title') && typeof v === 'string' ? (GIVEN_UP.test(v) ? [v] : []) : left(v));
    let before = 0;
    for (const f of files) {
      const raw = load<GameState | CoopGameState>(f);
      before += left(raw).length;
      const state = f.includes('coop') ? CoopEngine.fromState(raw as CoopGameState).state : GameEngine.fromState(raw as GameState).state;
      expect(left(state), f).toEqual([]);
    }
    expect(before).toBeGreaterThan(20);
  });

  it('a relic that no longer exists leaves quietly', () => {
    const raw = load<GameState>('98c8865-cleric-f1-mid.json.gz');
    raw.hero.runRelics = ['pact_glass_cannon'];
    expect(GameEngine.fromState(raw).state.hero.runRelics).toEqual([]);
  });

  it('a party save from a newer build is refused, said so, and kept', () => {
    const raw = load<CoopGameState>('main-coop-f3.json.gz');
    raw.version = COOP_SAVE_VERSION + 1;
    expect(() => CoopEngine.fromState(structuredClone(raw))).toThrow(/newer version/);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'torchworn-newer-'));
    try {
      const m = new CoopRoomManager(dir);
      const file = (m as unknown as { saveFilePath(c: string): string }).saveFilePath('NEWER');
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const text = JSON.stringify({ format: 2, state: raw, room: { hostId: raw.heroOrder[0], seatTokens: [[raw.heroOrder[0], 'tok']] } });
      fs.writeFileSync(file, text);
      expect(() => m.joinRoom('NEWER', 's1', raw.heroOrder[0], 'Ann', false, 'tok')).toThrow(/newer version/);
      const kept = fs.readdirSync(path.dirname(file)).filter((n) => n.includes('newer-v'));
      expect(kept).toHaveLength(1);
      expect(fs.readFileSync(path.join(path.dirname(file), kept[0]), 'utf8')).toBe(text);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
