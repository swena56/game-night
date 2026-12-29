import { describe, expect, it } from 'vitest';
import { createItemFromTemplate } from '../src/core/content';
import { GameEngine } from '../src/core/engine';

const fresh = () => {
  const eng = new GameEngine({ seed: 'ITEMS', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  eng.debugLoadTestMap(3);
  eng.debugClearEnemies();
  eng.confirmDangers = false;
  return { eng, h: eng.state.hero };
};
const pickup = (eng: GameEngine) => (eng as unknown as { pickupItemsAt: (x: number, y: number) => void }).pickupItemsAt(eng.state.hero.x, eng.state.hero.y);

// Phase 7 §4 item audit: identify, curses, upgrade, stacking, drops
describe('phase 7 item audit', () => {
  it('two stacks of the same potion merge into one bag slot', () => {
    const { eng, h } = fresh();
    const before = h.inventory.filter((i) => i.templateId === 'potion_healing').length;
    eng.debugDropItemAt('potion_healing', h.x, h.y, 0, 2);
    eng.debugDropItemAt('potion_healing', h.x, h.y, 0, 3);
    pickup(eng);
    const stacks = h.inventory.filter((i) => i.templateId === 'potion_healing');
    expect(stacks.length).toBe(Math.max(1, before));
    expect(stacks.reduce((n, i) => n + i.quantity, 0)).toBeGreaterThanOrEqual(5);
  });

  it('dropping an item clears the quickslot pinned to it', () => {
    const { eng, h } = fresh();
    const pot = createItemFromTemplate('potion_healing', 'pin-me', { identified: true });
    h.inventory.push(pot);
    eng.setQuickslot(0, pot.id);
    expect(h.quickslots[0]).toBe(pot.id);
    expect(eng.dropItem(pot.id)).toBe(true);
    expect(h.quickslots).not.toContain(pot.id);
  });

  it('cursed gear cannot be removed or swapped until Remove Curse; then it can', () => {
    const { eng, h } = fresh();
    const ring = createItemFromTemplate('ring_might', 'cursed-ring', { cursed: true });
    h.inventory.push(ring);
    expect(eng.equipItem(ring.id)).toBe(true);
    expect(eng.unequipSlot('ring')).toBe(false);
    const other = createItemFromTemplate('ring_haste', 'other-ring', { identified: true });
    h.inventory.push(other);
    expect(eng.equipItem(other.id, 'ring')).toBe(false);
    h.inventory.push(createItemFromTemplate('scroll_remove_curse', 'rc', { identified: true }));
    expect(eng.useItem('rc')).toBe(true);
    expect(h.equipment.ring?.cursed).toBe(false);
    expect(eng.unequipSlot('ring')).toBe(true);
  });

  it('Scroll of Identify reveals the chosen item and, for a potion, its whole kind', () => {
    const { eng, h } = fresh();
    const pot = createItemFromTemplate('potion_strength', 'unk-pot');
    pot.identified = false;
    h.inventory.push(pot);
    h.inventory.push(createItemFromTemplate('scroll_identify', 'id1', { identified: true }));
    expect(eng.isItemIdentified(pot)).toBe(false);
    eng.useItem('id1', pot.id);
    expect(eng.isItemIdentified(pot)).toBe(true);
    expect(eng.state.identifiedTemplates).toContain('potion_strength');
  });

  it('Scroll of Upgrade lifts a curse, works on wands, and ignores a potion target', () => {
    const { eng, h } = fresh();
    const wand = createItemFromTemplate('wand_magic_missile', 'wand-up', { identified: true });
    h.inventory.push(wand);
    h.inventory.push(createItemFromTemplate('scroll_upgrade', 'up1', { identified: true }));
    eng.useItem('up1', wand.id);
    expect(wand.level).toBe(1);
    const pot = createItemFromTemplate('potion_healing', 'pot-up', { identified: true });
    h.inventory.push(pot);
    const weaponLvl = h.equipment.weapon!.level;
    h.inventory.push(createItemFromTemplate('scroll_upgrade', 'up2', { identified: true }));
    eng.useItem('up2', pot.id);
    expect(pot.level).toBe(0);
    expect(h.equipment.weapon!.level).toBe(weaponLvl + 1); // falls back to the equipped weapon
    h.equipment.weapon!.cursed = true;
    h.inventory.push(createItemFromTemplate('scroll_upgrade', 'up3', { identified: true }));
    eng.useItem('up3', h.equipment.weapon!.id);
    expect(h.equipment.weapon!.cursed).toBe(false);
  });

  it('Scroll of Enchantment gives the equipped weapon an enchant', () => {
    const { eng, h } = fresh();
    h.inventory.push(createItemFromTemplate('scroll_enchantment', 'en1', { identified: true }));
    eng.useItem('en1');
    expect(h.equipment.weapon?.enchant).toBeTruthy();
  });
});
