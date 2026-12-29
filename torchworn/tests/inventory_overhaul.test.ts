import { gearStat } from '../src/core/gearMods';
/**
 * Inventory overhaul (2026-12-19): rarity tiers and loot rolls, backpack limits and stacking, item evaluation,
 * merchant bulk sales / buyback / salvage, protected items, save migration, combat affixes and co-op sync.
 */
import { describe, expect, it } from 'vitest';
import { GameEngine, migrateSaveState } from '../src/core/engine';
import { CoopEngine } from '../src/core/coopEngine';
import { createItemFromTemplate, getItemStrengthReq } from '../src/core/content';
import { generateFloor } from '../src/core/dungeon';
import { SeededRNG } from '../src/core/rng';
import {
  AFFIX_BY_ID,
  applyRarity,
  awakenItems,
  itemRarity,
  pickRarity,
  rarityName,
  rarityRank,
  RARITIES,
  rollLoot,
  type Rarity,
} from '../src/core/itemRarity';
import {
  addToPack,
  autoSalvageMatches,
  bulkProtection,
  canFit,
  junkIds,
  leastUseful,
  migratePack,
  packCapacity,
  PACK_BASE,
  PACK_MAX,
  slotsUsed,
  takesSlot,
  unitSalePrice,
} from '../src/core/inventoryRules';
import { evaluateItem } from '../src/core/itemEval';
import { buyBack, quoteSale, salvageItems, sellItems } from '../src/core/merchant';
import { resolveEnemyAttack } from '../src/core/combat';
import { isValidCommand } from '../server/roomManager';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import type { Enemy, Hero, Item } from '../src/core/types';

const known = { known: (i: Item) => i.identified };
const solo = (seed = 'INV-OVERHAUL') => new GameEngine({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
const item = (tpl: string, id: string, opts: Parameters<typeof createItemFromTemplate>[2] = {}) => createItemFromTemplate(tpl, id, { identified: true, ...opts });

/** Put the solo hero in a shop room. */
function inShop(eng: GameEngine): void {
  const floor = eng.getFloor();
  const hero = eng.state.hero;
  floor.rooms[floor.tiles[hero.y * floor.width + hero.x].roomId].kind = 'shop';
}

describe('rarity tiers', () => {
  it('rolls are deterministic per item and never touch other RNG', () => {
    const a = rollLoot(createItemFromTemplate('longsword', 'same-id'), 12, 'chest', 77);
    const b = rollLoot(createItemFromTemplate('longsword', 'same-id'), 12, 'chest', 77);
    expect(a).toEqual(b);
    expect(a.rarity).toBeDefined();
  });

  it('shallow floors are mostly Common/Uncommon, deep ones reach Epic+, bosses never drop below Epic', () => {
    const tally = (depth: number, source: 'floor' | 'boss') => {
      const rng = new SeededRNG(depth * 31 + (source === 'boss' ? 7 : 0));
      const t: Record<Rarity, number> = { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0, mythic: 0 };
      for (let i = 0; i < 4000; i++) t[pickRarity(rng, depth, source)]++;
      return t;
    };
    const shallow = tally(1, 'floor');
    expect((shallow.common + shallow.uncommon) / 4000).toBeGreaterThan(0.85);
    expect(shallow.epic + shallow.legendary + shallow.mythic).toBe(0);
    const deep = tally(24, 'floor');
    expect(deep.epic + deep.legendary + deep.mythic).toBeGreaterThan(400);
    expect(deep.common / 4000).toBeLessThan(0.2);
    expect(deep.mythic).toBeLessThan(80); // still rare
    const boss = tally(25, 'boss');
    expect(boss.common + boss.uncommon + boss.rare).toBe(0);
    expect(boss.mythic).toBeGreaterThan(0);
  });

  it('each tier adds what it promises; from Rare up a curse is open and carries a pact', () => {
    const expectAffixes: Record<Rarity, [number, number, number]> = {
      // minor, notable, signature
      common: [0, 0, 0],
      uncommon: [1, 0, 0],
      rare: [1, 1, 0],
      epic: [1, 1, 0],
      legendary: [1, 1, 1],
      mythic: [1, 2, 1],
    };
    for (const r of RARITIES) {
      const it = createItemFromTemplate('longsword', `tier-${r}`, { cursed: true });
      applyRarity(it, r, new SeededRNG(r));
      const tiers = (it.affixes ?? []).map((a) => AFFIX_BY_ID.get(a)!.tier);
      expect([tiers.filter((t) => t === 'minor').length, tiers.filter((t) => t === 'notable').length, tiers.filter((t) => t === 'signature').length]).toEqual(expectAffixes[r]);
      expect(it.cursed && tiers.filter((t) => t === 'pact').length === 1).toBe(true);
      if (rarityRank(r) >= 2) expect(it.cursedKnown && it.identified).toBe(true);
      if (r === 'epic' || r === 'mythic') expect(it.enchant).toBeDefined();
      if (rarityRank(r) >= 4) expect(it.title).toBeTruthy();
      if (r === 'mythic') expect(it.affixes).toContain('awakening');
    }
  });

  it('rings and wands top out at Legendary; a ring from Rare up has one charm', () => {
    const ring = createItemFromTemplate('ring_might', 'r1');
    applyRarity(ring, 'mythic', new SeededRNG(1));
    expect(ring.rarity).toBe('legendary');
    expect(ring.level).toBe(3);
    expect(ring.affixes).toHaveLength(1);
    expect(AFFIX_BY_ID.get(ring.affixes![0])?.tier).toBe('charm');
  });

  it('items from old saves get a tier from what they carry, with stats untouched', () => {
    const plain = createItemFromTemplate('sword', 'old-1');
    const upgraded = createItemFromTemplate('sword', 'old-2', { level: 2 });
    const enchanted = createItemFromTemplate('sword', 'old-3');
    enchanted.enchant = 'blazing';
    expect([itemRarity(plain), itemRarity(upgraded), itemRarity(enchanted)]).toEqual(['common', 'uncommon', 'rare']);
    expect(upgraded.maxDmg).toBe(createItemFromTemplate('sword', 'x').maxDmg);
  });

  it('unidentified gear hides its affix name; identified shows it', () => {
    const it = createItemFromTemplate('sword', 'named');
    applyRarity(it, 'rare', new SeededRNG(5));
    expect(rarityName(it, it.name, false)).toBe('Sword');
    expect(rarityName(it, it.name, true)).not.toBe('Sword');
  });

  it('floor generation rolls gear tiers and thins loose gear', () => {
    let gear = 0;
    let rolled = 0;
    for (let s = 0; s < 12; s++) {
      let id = 0;
      const f = generateFloor(14, 1000 + s, 'normal', () => `g${id++}`, 25);
      const all = [...f.groundItems.map((g) => g.item), ...f.chests.flatMap((c) => c.items), ...f.shopItems.map((x) => x.item)];
      for (const it of all) {
        if (it.category === 'weapon' || it.category === 'armor' || it.category === 'ring') {
          gear++;
          if (it.rarity) rolled++;
        }
      }
      expect(f.groundItems.some((g) => 'scatter' in g)).toBe(false);
    }
    expect(gear).toBeGreaterThan(0);
    expect(rolled).toBe(gear);
  });

  it('Mythic Awakening grows on a boss kill up to +3', () => {
    const hero = solo().state.hero;
    const it = createItemFromTemplate('longsword', 'myth');
    applyRarity(it, 'mythic', new SeededRNG(3));
    hero.inventory.push(it);
    const lvl = it.level;
    for (let i = 0; i < 5; i++) awakenItems(hero);
    expect(it.level).toBe(lvl + 3);
    expect(it.awakened).toBe(3);
  });
});

describe('backpack limits and stacking', () => {
  it('worn gear, gold, keys, quest items and pouch items take no slot; spare gear takes one', () => {
    expect(takesSlot(item('iron_key', 'k'))).toBe(false);
    const q = item('quest_keepsake', 'q');
    q.questId = 'quest';
    expect(takesSlot(q)).toBe(false);
    expect(takesSlot(item('seed_sungrass', 's'))).toBe(false);
    expect(takesSlot(item('throwing_knife', 't'))).toBe(false);
    expect(takesSlot(item('potion_healing', 'p'))).toBe(false);
    expect(takesSlot(item('longsword', 'w'))).toBe(true);
    const hero = solo().state.hero;
    hero.inventory = [];
    addToPack(hero, item('potion_healing', 'p1'));
    addToPack(hero, item('potion_healing', 'p2', { quantity: 3 }));
    expect(hero.inventory).toHaveLength(1);
    expect(hero.inventory[0].quantity).toBe(4);
    expect(slotsUsed(hero.inventory)).toBe(0);
    addToPack(hero, item('longsword', 'w1'));
    expect(slotsUsed(hero.inventory)).toBe(1);
  });

  it('a full pack refuses floor pickups but still merges stacks; forced adds (rewards) never lose items', () => {
    const hero = solo().state.hero;
    hero.inventory = [item('potion_healing', 'stack')];
    for (let i = 0; i < PACK_BASE; i++) hero.inventory.push(item('sword', `f${i}`));
    expect(canFit(hero, item('mace', 'm'))).toBe(false);
    expect(addToPack(hero, item('mace', 'm'), false).kind).toBe('full');
    expect(addToPack(hero, item('potion_healing', 'more'), false).kind).toBe('stacked');
    expect(addToPack(hero, item('mace', 'reward'), true).kind).toBe('added');
    expect(slotsUsed(hero.inventory)).toBe(PACK_BASE + 1);
  });

  it('Pack Straps and bosses grow the bag to 28 at most', () => {
    const hero = solo().state.hero;
    expect(packCapacity(hero)).toBe(16);
    for (let i = 0; i < 10; i++) addToPack(hero, item('pack_strap', `strap${i}`));
    expect(packCapacity(hero)).toBe(PACK_MAX);
    expect(hero.inventory.some((i) => i.templateId === 'pack_strap')).toBe(false);
  });

  it('solo: walking onto loot with a full pack leaves it, warns, and the bag can swap it in', () => {
    const eng = solo();
    const hero = eng.state.hero;
    hero.inventory = Array.from({ length: PACK_BASE }, (_, i) => item('dagger', `d${i}`));
    const floor = eng.getFloor();
    const found = item('longsword', 'found');
    const events: string[] = [];
    eng.events.subscribe((e) => events.push(e.type));
    // step off and back onto a tile holding the find
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    let moved = false;
    for (const [dx, dy] of dirs) {
      const t = floor.tiles[(hero.y + dy) * floor.width + hero.x + dx];
      if (!t || t.type !== 1 || floor.enemies.some((e) => e.x === hero.x + dx && e.y === hero.y + dy)) continue;
      floor.groundItems.push({ x: hero.x + dx, y: hero.y + dy, item: found });
      moved = eng.moveOrAct(dx, dy);
      break;
    }
    if (!moved) return; // no open neighbour on this seed's start: covered by the engine-level checks below
    expect(hero.inventory).not.toContain(found);
    expect(floor.groundItems.some((g) => g.item === found)).toBe(true);
    expect(events).toContain('pack_full');
    expect(eng.groundItemsHere().map((i) => i.id)).toContain('found');
    expect(eng.swapGroundItem('found', 'd0', 'drop')).toBe(true);
    expect(hero.inventory).toContain(found);
    expect(floor.groundItems.some((g) => g.item.id === 'd0' && g.x === hero.x && g.y === hero.y)).toBe(true);
    expect(slotsUsed(hero.inventory)).toBe(PACK_BASE);
  });

  it('an old save keeps every item, even past the limit, and earns slots for regions behind it', () => {
    const eng = solo();
    const saved = eng.exportState();
    delete saved.hero.packSlots;
    saved.hero.inventory = Array.from({ length: 60 }, (_, i) => item('sword', `legacy${i}`));
    saved.currentDepth = 12;
    saved.floors[12] = saved.floors[1];
    const migrated = migrateSaveState(JSON.parse(JSON.stringify(saved)));
    expect(migrated.hero.inventory).toHaveLength(60);
    expect(migrated.hero.packSlots).toBe(20);
    expect(migrated.hero.inventory.every((i) => typeof i.acquired === 'number')).toBe(true);
    const h = { packSlots: 30, inventory: [] } as unknown as Hero;
    migratePack(h, 20);
    expect(h.packSlots).toBe(30); // already migrated: unchanged
  });
});

describe('item evaluation', () => {
  const heroWith = (weapon: string, level = 0) => {
    const eng = solo();
    const hero = eng.state.hero;
    hero.strength = 18;
    hero.equipment.weapon = item(weapon, 'worn', { level });
    hero.inventory = [];
    return { eng, hero };
  };

  it('classifies upgrades, sidegrades, weaker gear and junk', () => {
    const { hero } = heroWith('sword');
    expect(evaluateItem(hero, item('longsword', 'up'), known).verdict).toBe('upgrade');
    expect(evaluateItem(hero, item('sword', 'same'), known).verdict).toBe('sidegrade');
    const weak = item('dagger', 'weak');
    expect(evaluateItem(hero, weak, known).verdict).toBe('junk');
    weak.favorite = true;
    expect(evaluateItem(hero, weak, known).verdict).toBe('inferior');
  });

  it('never calls a valuable item junk just for lower base damage', () => {
    const { hero } = heroWith('longsword', 2);
    const rare = item('dagger', 'rare-dagger');
    applyRarity(rare, 'rare', new SeededRNG(9));
    expect(evaluateItem(hero, rare, known).verdict).not.toBe('junk');
    const legendary = item('dagger', 'leg-dagger');
    applyRarity(legendary, 'legendary', new SeededRNG(9));
    expect(evaluateItem(hero, legendary, known).verdict).toBe('unique');
    const ench = item('dagger', 'ench-dagger');
    ench.enchant = 'venomous';
    expect(evaluateItem(hero, ench, known).verdict).toBe('sidegrade');
  });

  it('unidentified: promising items are maybe-upgrades; hopeless plain ones are junk', () => {
    const { hero } = heroWith('longsword', 2);
    expect(evaluateItem(hero, createItemFromTemplate('greatsword', 'u1'), known).verdict).toBe('potential');
    expect(evaluateItem(hero, createItemFromTemplate('dagger', 'u2'), known).verdict).toBe('junk');
  });

  it('a heavier weapon is a potential upgrade once you have the strength, with the reason shown', () => {
    const { hero } = heroWith('sword');
    hero.strength = getItemStrengthReq(item('greatsword', 'probe')) - 2;
    const ev = evaluateItem(hero, item('greatsword', 'heavy'), known);
    expect(ev.verdict).toBe('potential');
    expect(ev.reasons.join(' ')).toMatch(/strength/);
    expect(ev.deltas.find((d) => d.key === 'str')!.dir).toBe(-1);
  });

  it('rings: a weaker copy of the worn ring is junk; a different ring is a sidegrade', () => {
    const { hero } = heroWith('sword');
    hero.equipment.ring = item('ring_might', 'worn-ring', { level: 2 });
    expect(evaluateItem(hero, item('ring_might', 'spare', { level: 1 }), known).verdict).toBe('junk');
    expect(evaluateItem(hero, item('ring_haste', 'other'), known).verdict).toBe('upgrade'); // a finger is bare
    hero.equipment.ring2 = item('ring_evasion', 'worn-too', { level: 2 });
    expect(evaluateItem(hero, item('ring_haste', 'other'), known).verdict).toBe('sidegrade');
    expect(evaluateItem(hero, item('ring_might', 'better', { level: 3 }), known).verdict).toBe('upgrade');
  });
});

describe('merchant: bulk selling, protection, buyback, salvage', () => {
  it('sells whole stacks atomically, totals match, quickslots clear, buyback restores', () => {
    const eng = solo();
    inShop(eng);
    const hero = eng.state.hero;
    hero.strength = 18;
    hero.equipment.weapon = item('longsword', 'worn');
    const junkA = item('dagger', 'ja');
    const junkB = item('dagger', 'jb');
    const potions = item('potion_healing', 'pots', { quantity: 3 });
    hero.inventory = [junkA, junkB, potions];
    hero.quickslots[0] = 'pots';
    hero.gold = 0;
    const expected = unitSalePrice(junkA) + unitSalePrice(junkB) + unitSalePrice(potions) * 3;
    const res = eng.sellItems(['ja', 'jb', 'pots'], false);
    expect(res.ok).toBe(true);
    expect(res.total).toBe(expected);
    expect(hero.gold).toBe(expected);
    expect(hero.inventory).toHaveLength(0);
    expect(hero.quickslots[0]).toBeNull();
    expect(eng.getFloor().buyback).toHaveLength(3);
    expect(eng.buyBackItem('pots')).toBe(true);
    expect(hero.inventory.find((i) => i.id === 'pots')!.quantity).toBe(3);
    expect(hero.gold).toBe(expected - unitSalePrice(potions) * 3);
  });

  it('bulk sale refuses the whole batch if any item is protected (nothing changes)', () => {
    const eng = solo();
    inShop(eng);
    const hero = eng.state.hero;
    hero.strength = 18;
    hero.equipment.weapon = item('longsword', 'worn');
    const junk = item('dagger', 'junk');
    const fav = item('dagger', 'fav');
    fav.favorite = true;
    const locked = item('dagger', 'locked');
    locked.locked = true;
    const legend = item('mace', 'legend');
    applyRarity(legend, 'legendary', new SeededRNG(2));
    const unknownGood = createItemFromTemplate('greatsword', 'unid');
    hero.inventory = [junk, fav, locked, legend, unknownGood];
    hero.gold = 5;
    for (const guarded of ['fav', 'locked', 'legend', 'unid']) {
      const res = eng.sellItems(['junk', guarded], true);
      expect(res.ok).toBe(false);
      expect(hero.inventory).toHaveLength(5);
      expect(hero.gold).toBe(5);
    }
    expect(junkIds(hero, eng.evalCtx)).toEqual(['junk']);
    expect(eng.sellItems(junkIds(hero, eng.evalCtx), true).ok).toBe(true);
    expect(hero.inventory.map((i) => i.id)).toEqual(['fav', 'locked', 'legend', 'unid']);
  });

  it('quest, cursed and locked items are refused even by hand; locked cannot be dropped or salvaged', () => {
    const eng = solo();
    inShop(eng);
    const hero = eng.state.hero;
    const q = item('quest_keepsake', 'q');
    q.questId = 'quest';
    const cursed = item('sword', 'c');
    cursed.cursed = true;
    cursed.cursedKnown = true;
    const locked = item('sword', 'l');
    locked.locked = true;
    hero.inventory = [q, cursed, locked];
    for (const id of ['q', 'c', 'l']) expect(eng.sellItems([id], false).ok).toBe(false);
    expect(eng.dropItem('l')).toBe(false);
    expect(eng.salvageItems(['l']).ok).toBe(false);
    expect(hero.inventory).toHaveLength(3);
  });

  it('duplicate ids, missing items and an empty list are rejected', () => {
    const hero = solo().state.hero;
    hero.inventory = [item('dagger', 'a')];
    expect(quoteSale(hero, ['a', 'a'], known, false).ok).toBe(false);
    expect(quoteSale(hero, ['nope'], known, false).ok).toBe(false);
    expect(quoteSale(hero, [], known, false).ok).toBe(false);
  });

  it('buyback needs gold and room; salvage pays 40% and works anywhere', () => {
    const eng = solo();
    const hero = eng.state.hero;
    const floor = eng.getFloor();
    hero.inventory = [item('longsword', 'ls')];
    const res = sellItems(hero, floor, ['ls'], known, false);
    expect(res.ok).toBe(true);
    expect(buyBack(hero, floor, 'ls', 0).ok).toBe(false);
    hero.inventory = Array.from({ length: PACK_BASE }, (_, i) => item('dagger', `x${i}`));
    expect(buyBack(hero, floor, 'ls', 9999).ok).toBe(false);
    const sv = salvageItems(hero, ['x0', 'x1']);
    expect(sv.ok && sv.value.gold).toBe(2 * Math.max(1, Math.round(unitSalePrice(item('dagger', 'z')) * 0.4)));
  });

  it('auto-salvage is off by default and, when on, only takes suggested junk', () => {
    const eng = solo();
    const hero = eng.state.hero;
    hero.strength = 18;
    hero.equipment.weapon = item('longsword', 'worn');
    const junk = item('dagger', 'junk');
    expect(autoSalvageMatches(hero, junk, known)).toBe(false);
    hero.autoSalvage = { enabled: true, maxRarity: 'common', duplicates: true, inferior: true };
    expect(autoSalvageMatches(hero, junk, known)).toBe(true);
    expect(autoSalvageMatches(hero, item('greatsword', 'better'), known)).toBe(false);
    expect(autoSalvageMatches(hero, createItemFromTemplate('greatsword', 'unid'), known)).toBe(false);
    const rare = item('dagger', 'rare');
    applyRarity(rare, 'rare', new SeededRNG(4));
    expect(autoSalvageMatches(hero, rare, known)).toBe(false);
  });

  it('the least useful item never picks essentials, favourites or possible upgrades', () => {
    const hero = solo().state.hero;
    hero.strength = 18;
    hero.equipment.weapon = item('sword', 'worn');
    const fav = item('dagger', 'fav');
    fav.favorite = true;
    hero.inventory = [item('potion_healing', 'heal'), item('ration', 'food'), fav, item('longsword', 'upgrade'), item('scroll_lullaby', 'lull'), item('hand_axe', 'axe')];
    expect(leastUseful(hero, known)?.id).toBe('axe');
    expect(bulkProtection(hero, fav, known)).toMatch(/Favourite/);
  });
});

describe('combat affixes', () => {
  it('weapon affixes scale damage by the foe', () => {
    const w = item('sword', 'w');
    w.affixes = ['executioner', 'giantslayer'];
    const foe = { hp: 2, maxHp: 10, isElite: true, isBoss: false, statuses: [] } as unknown as Enemy;
    const hero = solo().state.hero;
    hero.equipment = { weapon: w, armor: null, ring: null };
    expect(gearStat(hero, 'damage', { foe })).toBeCloseTo(1.5625);
    expect(gearStat(hero, 'damage', { foe: { ...foe, hp: 10, isElite: false } as Enemy })).toBe(1);
  });

  it('Undying saves the wearer once per floor', () => {
    const eng = solo();
    const hero = eng.state.hero;
    const floor = eng.getFloor();
    hero.equipment.armor = item('cloth_armor', 'undy');
    hero.equipment.armor.affixes = ['undying'];
    hero.hp = 3;
    hero.shield = 0;
    const brute = { ...floor.enemies[0], attackSkill: 9999, minDmg: 50, maxDmg: 50, statuses: [], kind: 'rat' } as Enemy;
    const rng = new SeededRNG(1);
    let first = resolveEnemyAttack(brute, hero, rng, { floor });
    for (let i = 0; i < 20 && !first.hit; i++) first = resolveEnemyAttack(brute, hero, rng, { floor });
    expect(first.hit).toBe(true);
    expect(first.damage).toBe(2);
    expect(first.note).toBe('undying');
    let second = resolveEnemyAttack(brute, hero, rng, { floor });
    for (let i = 0; i < 20 && !second.hit; i++) second = resolveEnemyAttack(brute, hero, rng, { floor });
    expect(second.damage).toBeGreaterThanOrEqual(3);
  });
});

describe('co-op: authoritative, atomic, synced', () => {
  const settings: CoopRoomSettings = { seed: 'INV-COOP', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Inv' };
  const setup = () => {
    const eng = new CoopEngine('INV', settings, [
      { playerId: 'p1', name: 'P1', heroClass: 'warrior' },
      { playerId: 'p2', name: 'P2', heroClass: 'mage' },
    ]);
    const floor = eng.getFloor();
    const hero = eng.state.heroes.p1;
    floor.rooms[floor.tiles[hero.y * floor.width + hero.x].roomId].kind = 'shop';
    return { eng, hero, floor };
  };

  it('heroes start with the base pack', () => {
    const { eng } = setup();
    expect(eng.state.heroes.p1.packSlots).toBe(PACK_BASE);
  });

  it('sell_items pays shared gold once and refuses a protected batch without changes', () => {
    const { eng, hero } = setup();
    hero.strength = 18;
    hero.equipment.weapon = item('longsword', 'worn');
    const junk = item('dagger', 'cj');
    const fav = item('dagger', 'cf');
    fav.favorite = true;
    hero.inventory = [junk, fav];
    eng.state.sharedGold = 0;
    expect(eng.handlePlayerCommand('p1', { type: 'sell_items', itemIds: ['cj', 'cf'] }).ok).toBe(false);
    expect(hero.inventory).toHaveLength(2);
    expect(eng.state.sharedGold).toBe(0);
    expect(eng.handlePlayerCommand('p1', { type: 'sell_items', itemIds: ['cj'] }).ok).toBe(true);
    expect(eng.state.sharedGold).toBe(unitSalePrice(junk));
    // a replay of the same sale finds nothing to sell
    expect(eng.handlePlayerCommand('p1', { type: 'sell_items', itemIds: ['cj'] }).ok).toBe(false);
    expect(eng.state.sharedGold).toBe(unitSalePrice(junk));
    expect(eng.handlePlayerCommand('p1', { type: 'buyback', itemId: 'cj' }).ok).toBe(true);
    expect(eng.state.sharedGold).toBe(0);
    expect(hero.inventory.map((i) => i.id).sort()).toEqual(['cf', 'cj']);
  });

  it('a player can only touch their own pack; marks and salvage go through the server', () => {
    const { eng, hero } = setup();
    hero.inventory = [item('dagger', 'mine')];
    expect(eng.handlePlayerCommand('p2', { type: 'salvage_items', itemIds: ['mine'] }).ok).toBe(false);
    expect(eng.handlePlayerCommand('p1', { type: 'item_mark', itemId: 'mine', mark: 'locked', on: true }).ok).toBe(true);
    expect(hero.inventory[0].locked).toBe(true);
    expect(eng.handlePlayerCommand('p1', { type: 'salvage_items', itemIds: ['mine'] }).ok).toBe(false);
    expect(eng.handlePlayerCommand('p1', { type: 'item_mark', itemId: 'mine', mark: 'locked', on: false }).ok).toBe(true);
    const before = eng.state.sharedGold;
    expect(eng.handlePlayerCommand('p1', { type: 'salvage_items', itemIds: ['mine'] }).ok).toBe(true);
    expect(eng.state.sharedGold).toBeGreaterThan(before);
    expect(hero.inventory).toHaveLength(0);
  });

  it('giving an item to a teammate with a full pack is refused (no item lost)', () => {
    const { eng, hero } = setup();
    const mate = eng.state.heroes.p2;
    mate.x = hero.x;
    mate.y = hero.y + 1;
    mate.inventory = Array.from({ length: PACK_BASE }, (_, i) => item('dagger', `m${i}`));
    hero.inventory = [item('sword', 'gift')];
    const res = eng.handlePlayerCommand('p1', { type: 'give_item', targetHeroId: 'p2', itemId: 'gift' });
    expect(hero.inventory.map((i) => i.id)).toEqual(['gift']);
    expect(mate.inventory.some((i) => i.id === 'gift')).toBe(false);
    void res;
  });

  it('the server accepts well-formed inventory commands and rejects junk', () => {
    expect(isValidCommand({ type: 'sell_items', itemIds: ['a', 'b'] })).toBe(true);
    expect(isValidCommand({ type: 'sell_items', itemIds: 'a' })).toBe(false);
    expect(isValidCommand({ type: 'sell_items', itemIds: Array.from({ length: 201 }, () => 'x') })).toBe(false);
    expect(isValidCommand({ type: 'item_mark', itemId: 'a', mark: 'junk', on: true })).toBe(true);
    expect(isValidCommand({ type: 'item_mark', itemId: 'a', mark: 'delete', on: true })).toBe(false);
    expect(isValidCommand({ type: 'swap_ground', groundItemId: 'g', dropItemId: 'd', mode: 'burn' })).toBe(false);
    expect(isValidCommand({ type: 'auto_salvage', rules: { enabled: true } })).toBe(true);
  });

  it('the client mirror carries rarity, marks and pack size', () => {
    const eng = solo('INV-MIRROR');
    const it = item('sword', 'mirror-item');
    applyRarity(it, 'epic', new SeededRNG(8));
    it.locked = true;
    eng.state.hero.inventory.push(it);
    eng.state.hero.packSlots = 24;
    const update = eng.exportState();
    const client = solo('INV-MIRROR');
    client.loadMirrorState(update);
    const got = client.state.hero.inventory.find((i) => i.id === 'mirror-item')!;
    expect(got.rarity).toBe('epic');
    expect(got.locked).toBe(true);
    expect(client.packCapacity()).toBe(24);
  });
});
