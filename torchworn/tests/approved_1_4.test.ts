// 1.4: the choices the owner approved on 24 December, and reports #2793 and #2794.
import { describe, expect, it } from 'vitest';
import { talentDraft } from '../src/core/actions/heroActions';
import { attunedWands } from '../src/core/attunement';
import { sanitizeAids } from '../src/core/aids';
import { createItemFromTemplate, ITEM_TEMPLATES } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import { GameEngine } from '../src/core/engine';
import { GLIMPSE } from '../src/core/hollow';
import { SeededRNG } from '../src/core/rng';
import { salvageValue } from '../src/core/inventoryRules';
import { burnPerTurn, TORCH_MAX } from '../src/core/light';
import { canonicalRankedConfig, rankedConfigProblem } from '../src/core/rankedRun';
import { RETIRED } from '../src/core/retired';
import { darknessMult } from '../src/core/sanity';
import { canTake, CLASS_PATHS, finishedPath, openTalents } from '../src/core/talentPaths';
import type { HeroClass } from '../src/core/types';
import { isValidCommand } from '../server/roomManager';
import { matesCaught } from '../src/ui/mates';

const solo = (seed = 'APP', heroClass: HeroClass = 'warrior') => new GameEngine({ seed, difficulty: 'normal', heroClass, maxDepth: 25 });

describe('a path is a commitment (TW-303)', () => {
  it('finishing one closes the last tier of the others, and nothing else, for every class', () => {
    for (const [cls, paths] of Object.entries(CLASS_PATHS) as [HeroClass, (typeof CLASS_PATHS)[HeroClass]][]) {
      const h = solo('P', cls).state.hero;
      h.level = 20;
      const [a, b, c] = paths;
      for (const p of paths) h.talents[p.tiers[0]] = 1;
      h.talents[a.tiers[1].id] = h.talents[b.tiers[1].id] = 1;
      expect(canTake(h, b.tiers[2].id)).toBe(true);
      h.talents[a.tiers[2].id] = 1;
      expect(finishedPath(h)?.id).toBe(a.id);
      expect(canTake(h, b.tiers[2].id)).toBe(false);
      expect(canTake(h, c.tiers[1].id), 'second tiers stay open').toBe(true);
      expect(openTalents(h, ['second_wind'])).toContain('second_wind');
    }
  });
});

describe('levelling with paths closed', () => {
  it('a hero always has something to learn up to level 27, the draft never offers a closed tier, and the last tier says what it costs', () => {
    for (const cls of Object.keys(CLASS_PATHS) as HeroClass[]) {
      const eng = solo('LEVELS', cls);
      const h = eng.state.hero;
      const rng = new SeededRNG(7);
      for (h.level = 2; h.level <= 27; h.level++) {
        h.talentPoints = 1;
        const offer = talentDraft(h, rng);
        expect(offer.length, `${cls} level ${h.level}`).toBeGreaterThan(0);
        const last = offer.find((o) => CLASS_PATHS[cls]!.some((p) => p.tiers[2].id === o.talentId));
        if (last) {
          expect(finishedPath(h)).toBeUndefined();
          expect(last.statPreview).toMatch(/closes the last tier/);
        }
        expect(eng.spendTalentPoint((last ?? offer[0]).talentId)).toBe(true);
      }
      expect(CLASS_PATHS[cls]!.filter((p) => h.talents[p.tiers[2].id]).length).toBe(1);
    }
  });
});

describe('the Sanctuary Spring fills every gauge (#2794)', () => {
  it('health, food, flame, mind and shield, once', () => {
    const eng = solo('SPRING');
    const h = eng.state.hero;
    const f = eng.getFloor();
    h.hp = 1; h.shield = 0; h.hunger = 300; h.torchFuel = 10; h.sanity = 20;
    const s = { id: 'spr', kind: 'spring' as const, x: h.x + 1, y: h.y, used: false };
    (f.shrines ??= []).push(s as never);
    expect(eng.activateShrine('spr')).toBe(true);
    expect(h.hp).toBe(h.maxHp);
    expect(h.shield).toBe(h.maxShield);
    expect(h.hunger).toBeLessThanOrEqual(1);
    expect(h.torchFuel).toBeGreaterThan(TORCH_MAX - 5);
    expect(h.sanity).toBeGreaterThan(98);
    expect(s.used).toBe(true);
  });
});

describe('salvaging the find on the floor (#2793)', () => {
  it('pays its salvage price, leaves the pack alone, and refuses what can’t be salvaged', () => {
    const eng = solo('SALV');
    const h = eng.state.hero;
    const f = eng.getFloor();
    const axe = createItemFromTemplate('hand_axe', 'floor-axe');
    const key = createItemFromTemplate('iron_key', 'floor-key');
    f.groundItems.push({ x: h.x, y: h.y, item: axe }, { x: h.x, y: h.y, item: key }, { x: h.x + 1, y: h.y, item: createItemFromTemplate('dagger', 'far') });
    const [gold, pack, turn] = [h.gold, h.inventory.length, eng.state.turn];
    expect(eng.salvageGroundItem('floor-axe')).toBe(true);
    expect(h.gold).toBe(gold + salvageValue(axe));
    expect([h.inventory.length, eng.state.turn]).toEqual([pack, turn]);
    expect(f.groundItems.some((g) => g.item.id === 'floor-axe')).toBe(false);
    expect(eng.salvageGroundItem('floor-axe')).toBe(false);
    expect(eng.salvageGroundItem('floor-key')).toBe(false);
    expect(eng.salvageGroundItem('far'), 'not under the hero').toBe(false);
    expect(f.groundItems.some((g) => g.item.id === 'floor-key')).toBe(true);
  });
});

describe('The Hollow is met once, harmlessly (TW-401)', () => {
  it('on floors 4 to 7, with a lit torch: a glimpse, no creature, nothing lost, never twice', () => {
    let met = 0;
    for (let i = 0; i < 10; i++) {
      const eng = solo(`GLIMPSE-${i}`);
      const h = eng.state.hero;
      let seen = 0;
      eng.events.subscribe((e) => { if (e.type === 'psyche' && e.cue === 'silhouette') seen++; });
      for (let d = GLIMPSE.from; d <= GLIMPSE.to; d++) {
        eng.debugJumpFloor(d);
        eng.getFloor().enemies = [];
        for (let t = 0; t < GLIMPSE.after + 15; t++) {
          h.hp = h.maxHp; h.torchFuel = TORCH_MAX; h.hunger = 0;
          eng.waitTurn();
        }
      }
      expect(seen).toBeLessThanOrEqual(1);
      expect(eng.getFloor().enemies.some((e) => e.kind === 'hollow')).toBe(false);
      expect(h.sanity).toBeGreaterThan(60);
      met += seen;
    }
    expect(met).toBeGreaterThanOrEqual(5);
  }, 60000);
});


describe('aids (TW-304)', () => {
  const run = (aids?: string[]) => new GameEngine({ seed: 'AID', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25, aids: aids as never });
  it('each does what it says, and none does anything when not chosen', () => {
    const [plain, helped] = [run(), run(['thick_skin', 'long_wick', 'calm_mind'])];
    expect(plain.state.hero.aid).toBeUndefined();
    expect(burnPerTurn(helped.state.hero) / burnPerTurn(plain.state.hero)).toBeCloseTo(0.67, 5);
    expect(darknessMult(helped.state.hero) / darknessMult(plain.state.hero)).toBeCloseTo(0.5, 5);
    const lost = [plain, helped].map((e) => {
      const before = e.state.hero.hp;
      (e as unknown as { damageHero(n: number, s: string): void }).damageHero(8, 'test');
      return before - e.state.hero.hp;
    });
    expect(lost).toEqual([8, 6]);
  });
  it('are kept in the save, and unknown ones are dropped', () => {
    const again = new GameEngine(run(['thick_skin']).state.config, run(['thick_skin']).state);
    expect(again.state.config.aids).toEqual(['thick_skin']);
    expect(again.state.hero.aid?.hurt).toBe(0.75);
    expect(sanitizeAids(['calm_mind', 'godmode', 3])).toEqual(['calm_mind']);
    expect(sanitizeAids('thick_skin')).toEqual([]);
  });
  it('keep a run off the boards', () => {
    const cfg = canonicalRankedConfig('DAILY-2026-12-24', 'warrior');
    const clean = rankedConfigProblem(cfg);
    expect(rankedConfigProblem({ ...cfg, aids: ['long_wick'] })).toBe('no aids on a board');
    expect(clean).not.toBe('no aids on a board');
  });
});

describe('merged items (TW-302)', () => {
  it('an old save keeps every item: worn marks, stacks, ground, chests and shops', () => {
    const eng = solo('OLD');
    const s = JSON.parse(JSON.stringify(eng.state));
    const old = (templateId: string, id: string, quantity = 1) => ({ ...createItemFromTemplate('ration', id, { quantity }), templateId, name: 'Old thing' });
    s.hero.inventory = [{ ...old('stone_enchantment', 'a', 2), locked: true }];
    const f = s.floors[1];
    f.groundItems.push({ x: 1, y: 1, item: old('pasty', 'b') });
    f.chests = [...(f.chests ?? []), { id: 'c1', x: 2, y: 2, kind: 'wooden', opened: false, items: [old('pasty', 'c')] }];
    const back = new GameEngine(s.config, s).state;
    expect(back.hero.inventory[0]).toMatchObject({ id: 'a', templateId: 'scroll_enchantment', name: 'Scroll of Enchantment', quantity: 2, locked: true });
    expect(back.floors[1].groundItems.find((g) => g.item.id === 'b')?.item.templateId).toBe('ration');
    expect(JSON.stringify(back)).not.toMatch(/"templateId":"(pasty|stone_enchantment)"/);
  });
  it('nothing retired is still in the game', () => {
    for (const [was, now] of Object.entries(RETIRED)) {
      expect(ITEM_TEMPLATES[was]).toBeUndefined();
      expect(ITEM_TEMPLATES[now]).toBeDefined();
    }
  });
});

describe('fire, gas and kegs warn about teammates first (TW-403)', () => {
  const eng = solo('MATES');
  const f = eng.getFloor();
  const { x, y } = eng.state.hero;
  const me = { x: x - 4, y };
  const ada = { playerName: 'Ada', x: x + 1, y };
  const at = (templateId: string, category: string, known = true) => matesCaught(f, [ada], me, { x, y }, { kind: 'throw', item: { templateId, category } as never, known });
  it('names who stands in the burst, and stays quiet otherwise', () => {
    expect(at('potion_liquid_flame', 'potion')).toEqual(['Ada']);
    expect(at('potion_toxic_gas', 'potion')).toEqual(['Ada']);
    expect(at('potion_healing', 'potion', false), 'an unknown draught might be fire').toEqual(['Ada']);
    expect(at('potion_healing', 'potion')).toEqual([]);
    expect(at('throwing_knife', 'thrown')).toEqual([]);
    expect(matesCaught(f, [{ ...ada, x: x + 2 }], me, { x, y }, { kind: 'zap', item: { templateId: 'wand_fireblast', category: 'wand' }, known: true })).toEqual([]);
  });
  it('knows a keg, struck or kicked', () => {
    f.enemies = [];
    f.barrels = [{ id: 'k', kind: 'explosive', x, y, intact: true } as never];
    expect(at('throwing_knife', 'thrown')).toEqual(['Ada']);
    expect(matesCaught(f, [ada], { x: x - 1, y }, { x, y }, { kind: 'kick' })).toEqual(['Ada']);
    expect(f.barrels[0]).toMatchObject({ x, y, intact: true });
  });
});

describe('co-op has them too', () => {
  const party = () => new CoopEngine('APPR', { seed: 'APPR', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Approved' }, [
    { playerId: 'p1', name: 'Ada', heroClass: 'warrior' }, { playerId: 'p2', name: 'Bo', heroClass: 'mage' },
  ]);
  it('salvages a find where it lies, into the shared purse, only from under your feet', () => {
    const eng = party();
    const h = eng.state.heroes.p1;
    const f = eng.state.floors[1];
    const axe = createItemFromTemplate('hand_axe', 'coop-axe');
    f.groundItems.push({ x: h.x, y: h.y, item: axe }, { x: h.x + 3, y: h.y, item: createItemFromTemplate('dagger', 'coop-far') });
    const [gold, pack] = [eng.state.sharedGold, h.inventory.length];
    eng.handlePlayerCommand('p1', { type: 'salvage_ground', groundItemId: 'coop-axe' });
    eng.handlePlayerCommand('p1', { type: 'salvage_ground', groundItemId: 'coop-axe' });
    eng.handlePlayerCommand('p1', { type: 'salvage_ground', groundItemId: 'coop-far' });
    expect(eng.state.sharedGold).toBe(gold + salvageValue(axe));
    expect(h.inventory.length).toBe(pack);
    expect(f.groundItems.some((g) => g.item.id === 'coop-axe')).toBe(false);
    expect(f.groundItems.some((g) => g.item.id === 'coop-far')).toBe(true);
  });
  it('attunes the wand its carrier picks, on the wire too (#2795)', () => {
    const eng = party();
    const h = eng.state.heroes.p1;
    eng.state.floors[1].enemies = [];
    h.inventory = ['one', 'two'].map((id, i) => Object.assign(createItemFromTemplate('wand_magic_missile', id), { level: 1 - i }));
    const cmd = { type: 'attune_wand', itemId: 'two' } as const;
    expect(isValidCommand(cmd)).toBe(true);
    expect(eng.handlePlayerCommand('p2', cmd).ok).toBe(false);
    expect(eng.handlePlayerCommand('p1', cmd).ok).toBe(true);
    expect(attunedWands(h).map((i) => i.id)).toEqual(['two']);
  });
  it('a restored room turns retired items into the ones that took their place', () => {
    const eng = party();
    const s = JSON.parse(JSON.stringify(eng.state));
    s.heroes.p2.inventory.push({ ...createItemFromTemplate('ration', 'old-pie'), templateId: 'pasty' });
    const back = new CoopEngine('APPR', s.settings, [], s);
    expect(back.state.heroes.p2.inventory.some((i) => i.templateId === 'ration')).toBe(true);
    expect(JSON.stringify(back.state.heroes)).not.toContain('"pasty"');
  });
});
