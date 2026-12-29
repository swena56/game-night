/** Level 18 keystones and the abyss's relics: the same turn, alone and in a party, must end the same way. */
import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import { createItemFromTemplate } from '../src/core/content';
import { inPyreLight } from '../src/core/capstones';
import { GameEngine } from '../src/core/engine';
import { eatSeed } from '../src/core/actions/items';
import { EventBus } from '../src/core/events';
import { resolveEnemyAttack } from '../src/core/combat';
import { SeededRNG } from '../src/core/rng';
import { TileType, type DungeonFloor, type Enemy, type Hero, type HeroClass } from '../src/core/types';

const X = 8, Y = 9;
interface Stage {
  floor: DungeonFloor; hero: Hero; foe: Enemy; other: Enemy; counts: { envKills?: number; darkKills?: number };
  zap(x: number, y: number): void; blow(): void; struck(note?: string): void; slay(e: Enemy, source: string): void;
}

function lay(f: DungeonFloor, h: Hero): [Enemy, Enemy] {
  f.tiles.forEach((t, i) => {
    const x = i % f.width, y = (i / f.width) | 0;
    const inside = x > 5 && x < 20 && y > 6 && y < 12;
    Object.assign(t, { type: inside ? TileType.Floor : TileType.Wall, visible: inside, explored: inside, fire: 0, toxicGas: 0, paralyticGas: 0, oil: 0, roomId: 0 });
  });
  const [foe, other] = f.enemies.filter((e) => !e.isBoss);
  Object.assign(f, { barrels: [], chests: [], groundItems: [], sconces: [], explorer: undefined, region: 'sewers', modifier: undefined, enemies: [foe, other], situation: undefined, sleepers: undefined, works: undefined, seeps: [], puzzles: [], signs: undefined });
  for (const e of [foe, other]) Object.assign(e, { kind: 'rat', name: 'Rat', scale: 0.7, hp: 400, maxHp: 400, dr: 0, defenseSkill: 0, aiState: 'sleeping', alerted: false, statuses: [], isElite: false, eliteAffix: undefined, carriedItems: [], companyId: undefined });
  Object.assign(foe, { x: X + 1, y: Y });
  Object.assign(other, { x: X, y: Y + 2 });
  Object.assign(h, { x: X, y: Y, level: 20, accuracy: 999, attackSkill: 999, hp: 60, maxHp: 60, shield: 0, torchFuel: 200, torchStance: 'bright' });
  return [foe, other];
}
const wand = () => createItemFromTemplate('wand_magic_missile', 'w1', { identified: true, level: 2 });

const solo = (heroClass: HeroClass, ks: string): Stage => {
  const e = new GameEngine({ seed: 'CAP', difficulty: 'normal', heroClass, maxDepth: 25 });
  e.skipStartBoon();
  const floor = e.getFloor(), hero = e.state.hero, [foe, other] = lay(floor, hero), any = e as any;
  hero.talents[ks] = 1;
  hero.inventory.push(Object.assign(wand(), { charges: 9, maxCharges: 9 }));
  e.recomputeFOV();
  return { floor, hero, foe, other, counts: e.state, zap: (x, y) => { expect(e.zapItem('w1', x, y)).toBe(true); }, blow: () => void e.moveOrAct(1, 0),
    struck: (note) => any.makeEnvCallbacks().onStruck(foe, { hit: true, damage: 3, blockedByShield: 2, surprise: false, crit: false, note }), slay: (q, source) => any.applyDamageToEnemy(q, 9999, source, false) };
};
const party = (heroClass: HeroClass, ks: string): Stage => {
  const e = new CoopEngine('CAP', { seed: 'CAP', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'x' }, [{ playerId: 'a', name: 'Ana', heroClass, isBot: false }]);
  const floor = e.getFloor(), hero = e.state.heroes.a, [foe, other] = lay(floor, hero), any = e as any;
  hero.talents[ks] = 1;
  hero.inventory.push(Object.assign(wand(), { charges: 9, maxCharges: 9 }));
  e.recomputeAllFOV();
  const act = (c: any) => any.executeTurnCommand(hero, c);
  return { floor, hero, foe, other, counts: e.state, zap: (x, y) => { expect(act({ type: 'zap_item', itemId: 'w1', tx: x, ty: y })).toBeGreaterThan(0); }, blow: () => act({ type: 'move', dx: 1, dy: 0 }),
    struck: (note) => any.makeEnvCb(hero).onStruck(foe, { hit: true, damage: 3, blockedByShield: 2, surprise: false, crit: false, note }), slay: (q, source) => any.damageEnemy(q, 9999, hero, false, source) };
};
const both = (what: string, cls: HeroClass, ks: string, play: (s: Stage) => unknown, want: unknown) => it(what, () => {
  expect(play(solo(cls, ks)), 'solo').toEqual(want);
  expect(play(party(cls, ks)), 'co-op').toEqual(want);
});
const has = (h: { statuses: { kind: string }[] }, k: string) => h.statuses.some((s) => s.kind === k);
const charges = (s: Stage) => s.hero.inventory.find((i) => i.id === 'w1')!.charges;
const tile = (s: Stage, x: number, y: number) => s.floor.tiles[y * s.floor.width + x];

describe('level 18 keystones', () => {
  both('Bastion Counter answers a braced blow', 'warrior', 'ks_bastion_counter', (s) => { s.struck('braced'); return [s.foe.x, has(s.foe, 'paralysis')]; }, [X + 2, true]);
  both('…and not one a shield merely soaked', 'warrior', 'ks_bastion_counter', (s) => { s.struck(); return [s.foe.x, has(s.foe, 'paralysis')]; }, [X + 1, false]);
  both('Conduit Arc gives a charge back from wet ground, once in four turns', 'mage', 'ks_conduit_arc', (s) => { tile(s, X + 1, Y).type = TileType.Water; s.zap(X + 1, Y); const first = charges(s); return [first, s.hero.keystoneReadyAt !== undefined]; }, [9, true]);
  both('…and nothing from dry stone', 'mage', 'ks_conduit_arc', (s) => { s.zap(X + 1, Y); return charges(s); }, 8);
  both('Rift Surge sparks on the third cast, at the nearest foe', 'mage', 'ks_rift_surge', (s) => { Object.assign(s.foe, { x: X + 6 }); s.zap(s.foe.x, s.foe.y); s.zap(s.foe.x, s.foe.y); const before = s.other.hp; s.zap(s.foe.x, s.foe.y); return [before, s.other.hp < 400]; }, [400, true]);
  both('Fade to Black hides a killer in the dark', 'rogue', 'ks_fade_to_black', (s) => { s.hero.torchStance = 'doused'; s.slay(s.foe, 'test'); return [has(s.hero, 'invisibility'), s.counts.darkKills]; }, [true, 1]);
  both('…not one with a bright torch', 'rogue', 'ks_fade_to_black', (s) => { s.slay(s.foe, 'test'); return has(s.hero, 'invisibility'); }, false);

  it('Piercing Volley: an arrow passes a rooted foe', () => {
    for (const make of [solo, party]) {
      const s = make('huntress', 'ks_piercing_volley');
      const bow = createItemFromTemplate('spirit_bow', 'w1', { identified: true });
      s.hero.inventory = [Object.assign(bow, { charges: 9, maxCharges: 9 })];
      Object.assign(s.foe, { x: X + 3 });
      Object.assign(s.other, { x: X + 5, y: Y });
      s.zap(X + 5, Y);
      expect(s.other.hp, make.name).toBe(400);
      s.foe.statuses.push({ kind: 'rooted', duration: 9, power: 1, source: 'test' } as never);
      s.zap(X + 5, Y);
      expect(s.other.hp, make.name).toBeLessThan(400);
    }
  });

  it('Briar Warden: a seed eaten is armour worn', () => {
    const s = solo('huntress', 'ks_briar_warden');
    eatSeed(s.floor, s.hero, 'seed_dreamleaf', new EventBus(), () => {});
    expect(has(s.hero, 'barkskin')).toBe(true);
    const mean = (bark: boolean) => {
      const rng = new SeededRNG(5); let sum = 0;
      for (let i = 0; i < 300; i++) {
        s.hero.statuses = bark ? [{ kind: 'barkskin', duration: 4, power: 3, source: 't' } as never] : [];
        Object.assign(s.foe, { minDmg: 20, maxDmg: 20, attackSkill: 9999 });
        sum += resolveEnemyAttack(s.foe, s.hero, rng, {}).damage;
      }
      return sum / 300;
    };
    expect(mean(false) - mean(true)).toBeGreaterThan(2);
  });

  it('Sunlit Pyre holds near a bright torch and nowhere in the dark', () => {
    const s = solo('cleric', 'ks_sunlit_pyre');
    expect(inPyreLight(s.hero, s.floor, s.foe)).toBe(true);
    s.hero.torchStance = 'doused';
    expect(inPyreLight(s.hero, s.floor, s.foe)).toBe(false);
  });
});

describe('relics and contracts of the abyss', () => {
  both('the Echoing Bell rings for an elite only', 'warrior', 'none', (s) => { s.hero.runRelics = ['echoing_bell']; s.hero.weaponCharges = 0; s.slay(s.other, 'test'); const plain = s.hero.weaponCharges; s.foe.isElite = true; s.slay(s.foe, 'test'); return [plain, s.hero.weaponCharges === s.hero.maxWeaponCharges, s.hero.shield >= 8]; }, [0, true, true]);
  both('a kill by the room counts as one, a blade does not', 'warrior', 'none', (s) => { s.slay(s.foe, 'Powder Keg explosion'); s.slay(s.other, 'Longsword'); return s.counts.envKills; }, 1);

  it('a party that keeps its contract opens a cache each', () => {
    const e = new CoopEngine('CON', { seed: 'CON', difficulty: 'normal', maxPlayers: 2, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'x' }, [{ playerId: 'a', name: 'Ana', heroClass: 'warrior', isBot: false }, { playerId: 'b', name: 'Bo', heroClass: 'mage', isBot: false }]);
    const { a, b } = e.state.heroes;
    e.state.abyssalContract = { depth: e.getFloor().depth, kind: 'blood_tithe', name: 'Blood Tithe', desc: '', status: 'active', startKills: 0, killTarget: 2, rewardGold: 50, rewardItem: 'scroll_upgrade' };
    a.kills = 1; b.kills = 1;
    (e as any).updateAbyssalContract(false);
    expect(e.state.abyssalContract.status).toBe('done');
    expect(a.abyssalCacheOffer).toHaveLength(3);
    expect(e.handlePlayerCommand('b', { type: 'choose_cache', cacheId: 'cache_upgrade' }).ok).toBe(true);
    expect(b.inventory.some((i) => i.templateId === 'scroll_upgrade')).toBe(true);
    expect(b.abyssalCacheOffer).toBeUndefined();
    expect(a.abyssalCacheOffer).toHaveLength(3);
    expect(e.handlePlayerCommand('b', { type: 'choose_cache', cacheId: 'cache_upgrade' }).ok).toBe(false);
  });

  it('a party walks a side branch down, takes its relic and comes back to the main way', () => {
    let e!: CoopEngine;
    for (let n = 0; n < 40; n++) {
      e = new CoopEngine('BR', { seed: `BR-${n}`, difficulty: 'normal', maxPlayers: 2, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'x' }, [{ playerId: 'a', name: 'Ana', heroClass: 'warrior', isBot: false }, { playerId: 'b', name: 'Bo', heroClass: 'mage', isBot: false }]);
      const any = e as any;
      e.state.floors[3] = any.buildScaledFloor(3, 900 + n, 'normal', 2, () => any.allocId());
      if (e.state.floors[3].branchStairs) break;
    }
    const any = e as any;
    any.enterCoopFloor(3, false, 'test');
    const { a, b } = e.state.heroes;
    const down = (at: { x: number; y: number }) => {
      e.getFloor().enemies = [];
      for (const h of [a, b]) Object.assign(h, { x: at.x, y: at.y, hp: h.maxHp });
      for (const id of ['a', 'b']) e.handlePlayerCommand(id, { type: 'stairs' });
    };
    down(e.getFloor().branchStairs!);
    expect(e.getFloor().branch?.subFloor).toBe(1);
    down(e.getFloor().exit);
    expect(e.getFloor().branch?.subFloor).toBe(2);
    expect(any.claimBranchRelic()).toBe(true);
    expect(a.relicOffer!.length).toBeGreaterThan(0);
    expect(b.relicOffer!.length).toBeGreaterThan(0);
    const back = e.getFloor().branch!.returnDepth;
    down(e.getFloor().exit);
    expect(e.getFloor().branch).toBeUndefined();
    expect(e.getFloor().depth).toBe(back);
  });
});
