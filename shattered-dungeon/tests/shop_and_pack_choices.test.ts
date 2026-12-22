import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { createItemFromTemplate } from '../src/core/content';
import { canFit, packCapacity, sanitizeAutoSalvage, slotsUsed } from '../src/core/inventoryRules';
import { holdDeposit, scoutPrice, serviceOffers } from '../src/core/merchantServices';
import { MERCHANT_DEFS } from '../src/core/economy';
import { restockShop } from '../src/core/merchantStock';
import { burnTorch, torchViewRadius } from '../src/core/light';
import { onNewDepth, TORCH_CRAFT_FLOORS } from '../src/core/actions/prep';
import { TileType, type Item } from '../src/core/types';

const run = () => new GameEngine({ seed: 'SHOPS', difficulty: 'normal', heroClass: 'rogue', maxDepth: 25 });

function down(eng: GameEngine) {
  const f = eng.getFloor();
  f.enemies = [];
  f.bossDefeated = true;
  f.tiles[f.exit.y * f.width + f.exit.x].type = TileType.StairsDown;
  Object.assign(eng.state.hero, { x: f.exit.x, y: f.exit.y });
  expect(eng.useStairs()).toBe(true);
}
/** Standing in the floor 3 shop with a full purse. */
function inShop() {
  const eng = run();
  down(eng);
  down(eng);
  const f = eng.getFloor();
  const r = f.rooms.find((x) => x.kind === 'shop')!;
  Object.assign(eng.state.hero, { x: r.x + Math.floor(r.w / 2), y: r.y + Math.floor(r.h / 2), gold: 5000 });
  expect(eng.isInShop()).toBe(true);
  return { eng, f };
}
const item = (tpl: string, extra: Partial<Item> = {}) => Object.assign(createItemFromTemplate(tpl, `t_${tpl}_${Math.random()}`, { identified: true }), extra);

describe('holding a ware (#2617)', () => {
  it('takes the deposit off the price and survives a restock', () => {
    const { eng, f } = inShop();
    const ware = f.shopItems.find((s) => !s.staple && holdDeposit(f, s.item.id))!;
    const full = ware.price;
    const due = holdDeposit(f, ware.item.id)!;
    expect(eng.useShopService({ service: 'hold', itemId: ware.item.id, price: due - 1 })).toBe(false);
    expect(eng.useShopService({ service: 'hold', itemId: ware.item.id, price: due })).toBe(true);
    expect(eng.state.hero.gold).toBe(5000 - due);
    expect(ware.price + due).toBe(full);
    expect(holdDeposit(f, ware.item.id)).toBeNull();
    restockShop(f);
    expect(f.shopItems).toContain(ware);
  });
});

describe('scouting reports (#2618)', () => {
  it('are true of the floor the stairs then make, and are sold once', () => {
    const { eng, f } = inShop();
    f.merchant!.kind = 'quartermaster';
    expect(MERCHANT_DEFS.quartermaster.services).toContain('scout');
    const ask = (enchant: string) => eng.useShopService({ service: 'scout', enchant, price: scoutPrice(f) });
    expect(ask('danger') && ask('prize') && ask('way')).toBe(true);
    expect(ask('way')).toBe(false);
    expect(ask('everything')).toBe(false);
    expect(eng.state.floors[4]).toBeUndefined();
    const said = { ...f.merchant!.scouted };
    down(eng);
    const next = eng.getFloor();
    expect(said.way).toContain(next.exit.y < next.entrance.y ? /north|east|west/.exec(said.way!)![0] : /south|east|west/.exec(said.way!)![0]);
    const chests = next.chests.filter((c) => !c.opened).length;
    if (chests) expect(said.prize).toContain(`${chests} chest`);
    expect(said.danger).toContain('Floor 4');
  });
});

describe('a curse on credit (#2615)', () => {
  it('lifts it for no gold, ties up pack slots, and frees them two floors on', () => {
    const { eng, f } = inShop();
    f.merchant!.kind = 'alchemist';
    const hero = eng.state.hero;
    const sword = item('sword', { cursed: true, cursedKnown: true });
    hero.inventory.push(sword);
    const before = packCapacity(hero);
    expect(eng.useShopService({ service: 'bargain', itemId: sword.id, price: 0 })).toBe(true);
    expect(sword.cursed).toBe(false);
    expect(hero.gold).toBe(5000);
    expect(packCapacity(hero)).toBe(before - 4);
    hero.inventory.push(item('mace', { cursed: true, cursedKnown: true }));
    expect(serviceOffers(hero, f, () => true).find((o) => o.id === 'bargain')!.from).toBeNull();
    down(eng);
    expect(packCapacity(hero)).toBe(before - 4);
    down(eng);
    expect(packCapacity(hero)).toBe(before);
  });
});

describe('a kept slot (#2611)', () => {
  it('refuses the last slot to anything but its own kind', () => {
    const hero = run().state.hero;
    hero.inventory = [];
    hero.autoSalvage = sanitizeAutoSalvage({ hold: 'healing' });
    while (packCapacity(hero) - slotsUsed(hero.inventory) > 1) hero.inventory.push(item('sword'));
    expect(canFit(hero, item('mace'))).toBe(false);
    expect(canFit(hero, item('potion_healing'))).toBe(true);
    hero.autoSalvage = sanitizeAutoSalvage({ hold: 'constructor' });
    expect(hero.autoSalvage.hold).toBeUndefined();
    expect(canFit(hero, item('mace'))).toBe(true);
  });
});

describe('a marked cache (#2616)', () => {
  it('stays put underfoot, shows on the map, and clears its note when taken back', () => {
    const eng = run();
    const f = eng.getFloor();
    f.enemies = [];
    const hero = eng.state.hero;
    const oil = item('oil_flask');
    hero.inventory.push(oil);
    const at = { x: hero.x, y: hero.y };
    f.tiles[at.y * f.width + at.x].explored = true;
    expect(eng.dropItem(oil.id, true)).toBe(true);
    expect(f.mapNotes).toEqual([{ ...at, label: expect.stringContaining('Cache: ') }]);
    (eng as unknown as { pickupItemsAt: (x: number, y: number) => void }).pickupItemsAt(at.x, at.y);
    expect(hero.inventory).not.toContain(oil);
    expect(eng.pickupGroundItem(oil.id)).toBe(true);
    expect(f.mapNotes).toEqual([]);
  });
});

describe('the torch earns an improvement (#2614)', () => {
  it('is offered after enough floors alight, never over another offer, and does what it says', () => {
    const hero = run().state.hero;
    const seen: string[] = [];
    for (let d = 2; d <= 9; d++) {
      onNewDepth(hero, d, 25, () => {});
      if (hero.prepOffer) seen.push(`${d}:${hero.prepOffer.kind}`);
    }
    expect(TORCH_CRAFT_FLOORS).toBe(6);
    expect(seen).toEqual(['5:antechamber', '6:region', '7:torch', '8:torch', '9:torch']);
    const eng = run();
    const h = eng.state.hero;
    const base = torchViewRadius(h, 8);
    h.prepOffer = { kind: 'torch', depth: 7 };
    expect(eng.choosePrep('wide')).toBe(true);
    expect(torchViewRadius(h, 8)).toBe(base + 1);
    h.torchCraft = { floors: 6, pick: 'long' };
    h.torchFuel = 100;
    burnTorch(h);
    expect(h.torchFuel).toBeCloseTo(99.2);
    onNewDepth(h, 8, 25, () => {});
    expect(h.prepOffer).toBeUndefined();
  });
  it('a torch that went out does not count', () => {
    const hero = run().state.hero;
    hero.torchFuel = 0;
    for (let d = 2; d <= 9; d++) onNewDepth(hero, d, 25, () => {});
    expect(hero.torchCraft?.floors).toBe(0);
  });
});
