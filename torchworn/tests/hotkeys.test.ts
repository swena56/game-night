import { describe, expect, it } from 'vitest';
import { healPotionFor } from '../src/ui/healPotion';
import { actionForKey, isReservedKey } from '../src/ui/keymap';
import { foodSupply, oilSupply } from '../src/ui/supplies';
import type { Hero, Item } from '../src/core/types';

const potion = { id: 'p1', templateId: 'potion_healing' } as Item;
const hero = (o: Partial<Hero>) => ({ hp: 5, maxHp: 20, statuses: [], inventory: [potion], ...o }) as Hero;

describe('healing potion key', () => {
  it('drinks a known potion when hurt', () => expect(healPotionFor(hero({}), () => true)).toEqual({ item: potion }));
  it('never gives away a potion that is still unread', () => expect(healPotionFor(hero({}), () => false)).toHaveProperty('why'));
  it('keeps the potion at full health, unless there is something to cure', () => {
    expect(healPotionFor(hero({ hp: 20 }), () => true)).toHaveProperty('why');
    expect(healPotionFor(hero({ hp: 20, statuses: [{ kind: 'poison', duration: 3, power: 1 }] }), () => true)).toEqual({ item: potion });
  });
});

describe('new default keys', () => {
  it('U heals, O throws, and P is left to Game Night to pause', () => {
    expect(isReservedKey('P')).toBe(true);
    expect(actionForKey('p')).toBeNull();
    expect(actionForKey('U')).toBe('healPotion');
    expect(actionForKey('o')).toBe('quickThrow');
  });
  it('a key the player already gave to something else stays theirs', () => expect(actionForKey('u', { rest: ['u'] })).toBe('rest'));
});

describe('refill and eat buttons', () => {
  const it2 = (templateId: string, category: string, quantity = 1) => ({ id: templateId, templateId, category, quantity }) as Item;
  it('pours plain oil before coloured, and not into a full torch', () => {
    const inventory = [it2('oil_lumen', 'fuel'), it2('oil_flask', 'fuel', 2)];
    expect(oilSupply(hero({ torchFuel: 100, inventory }))).toMatchObject({ item: { id: 'oil_flask' }, count: 3, why: null });
    expect(oilSupply(hero({ torchFuel: 440, inventory })).why).toMatch(/spill/);
    expect(oilSupply(hero({ torchFuel: 0, inventory: [] })).why).toMatch(/no lamp oil/);
  });
  it('eats what fits the hunger, and raw meat only as a last resort', () => {
    const inventory = [it2('mystery_meat', 'food'), it2('ration', 'food'), it2('trail_jerky', 'food')];
    expect(foodSupply(hero({ hunger: 320, inventory })).item?.id).toBe('ration');
    expect(foodSupply(hero({ hunger: 210, inventory })).item?.id).toBe('trail_jerky');
    expect(foodSupply(hero({ hunger: 320, inventory: inventory.slice(0, 1) })).item?.id).toBe('mystery_meat');
    expect(foodSupply(hero({ hp: 20, hunger: 5, inventory })).why).toMatch(/not hungry/);
  });
});
