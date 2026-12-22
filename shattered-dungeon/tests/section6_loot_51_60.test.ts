import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { createItemFromTemplate } from '../src/core/content';
import { quickCompareGroundItem } from '../src/core/swapCompare';
import { runeDamageMultiplier, RUNE_TEMPLATES, socketRune } from '../src/core/runes';
import { floorPriceMult, openShop, reputationDiscount } from '../src/core/merchantStock';
import { getVisualTemplateId, resolveVisualEquipment, setTransmog } from '../src/core/transmog';
import { DEFAULT_AUTO_PICKUP, sanitizeAutoPickup, shouldAutoPickup } from '../src/core/inventoryRules';
import { saveLoadout, swapLoadout } from '../src/core/loadouts';
import { DUST_REROLL_COST, grantSalvageMaterials, reinforceWithScrap, rerollAffixesWithDust, salvageMaterialYield, SCRAP_REINFORCE_COST } from '../src/core/crafting';
import { GAMBLE_TIERS, gambleMysteryChest } from '../src/core/gambling';
import { SeededRNG } from '../src/core/rng';
import { applyRarity } from '../src/core/itemRarity';

function makeEngine(opts?: { seed?: string; mysteryConsumables?: boolean }) {
  return new GameEngine({
    seed: opts?.seed ?? 'sec6-test-seed',
    difficulty: 'normal',
    heroClass: 'warrior',
    maxDepth: 25,
    mysteryConsumables: opts?.mysteryConsumables,
  });
}

describe('Section 6 Loot & Economy (#51–#58, #60)', () => {
  it('#51: quickCompareGroundItem & inspectTile return inline stat delta badges on ground hover', () => {
    const engine = makeEngine();
    const hero = engine.state.hero;
    hero.strength = 18;
    const floor = engine.getFloor();
    const betterSword = createItemFromTemplate('longsword', 'ground_sword_1', { identified: true, level: 2 });

    const cmp = quickCompareGroundItem(hero, betterSword, engine.evalCtx);
    expect(cmp).not.toBeNull();
    expect(cmp!.verdict).toBe('upgrade');
    expect(cmp!.badges.some((b) => b.label === 'dmg' && b.tone === 'good')).toBe(true);

    // Place on an explored visible tile and inspect
    const tx = hero.x + 1;
    const ty = hero.y;
    floor.groundItems.push({ x: tx, y: ty, item: betterSword });
    floor.tiles[ty * floor.width + tx].explored = true;

    const hover = engine.inspectTile(tx, ty);
    expect(hover).not.toBeNull();
    expect(hover!.groundCompare).toBeDefined();
    expect(hover!.groundCompare!.badges.length).toBeGreaterThan(0);

    // Non-gear items return null groundCompare
    const potion = createItemFromTemplate('potion_healing', 'ground_pot_1', { identified: true });
    expect(quickCompareGroundItem(hero, potion, engine.evalCtx)).toBeNull();
  });

  it('#52: elemental runes can be socketed into weapons/armor and grant resistance', () => {
    const engine = makeEngine();
    const hero = engine.state.hero;
    const weapon = hero.equipment.weapon!;
    const armor = hero.equipment.armor!;

    const emberRune = createItemFromTemplate('rune_ember', 'test_rune_1', { identified: true, quantity: 2 });
    const frostRune = createItemFromTemplate('rune_frost', 'test_rune_2', { identified: true, quantity: 1 });
    hero.inventory.push(emberRune, frostRune);

    expect(RUNE_TEMPLATES).toContain('rune_ember');
    expect(engine.socketRuneOnItem(emberRune.id, weapon.id)).toBe(true);
    expect(weapon.socketedRune).toBe('ember');
    expect(emberRune.quantity).toBe(1);

    // Socket frost rune into armor via useItem
    expect(engine.useItem(frostRune.id, armor.id)).toBe(true);
    expect(armor.socketedRune).toBe('frost');
    expect(hero.inventory.some((i) => i.id === frostRune.id)).toBe(false);

    // Armor resistance multiplier
    expect(runeDamageMultiplier(armor, 'frost bolt')).toBe(0.5);
    expect(runeDamageMultiplier(armor, 'goblin club')).toBe(1);

    // Cannot socket into a potion
    const pot = createItemFromTemplate('potion_healing', 'bad_target', { identified: true });
    const bad = socketRune(pot, emberRune);
    expect(bad.ok).toBe(false);
  });

  it('#53: merchant reputation grants loyalty discount on bounties and explorer rescues', () => {
    expect(reputationDiscount(0)).toBe(0);
    expect(reputationDiscount(2)).toBeCloseTo(0.08);
    expect(reputationDiscount(10)).toBe(0.25); // capped at 25%

    const engine = makeEngine();
    const floor = engine.getFloor();
    const room = floor.rooms[0];
    openShop(floor, room, floor.seed, 'quartermaster', false);
    const baseMult = floorPriceMult(floor);

    // Simulate gaining reputation via bounty/rescue
    (engine as any).gainMerchantReputation('completing a floor bounty');
    expect(engine.getMerchantReputation()).toEqual({ reputation: 1, discountPct: 4 });
    expect(floor.merchant!.reputation).toBe(1);
    expect(floorPriceMult(floor)).toBeCloseTo(baseMult * 0.96);
  });

  it('#54: equipment transmog keeps 3D visual templateId while equipping higher-stat gear', () => {
    const engine = makeEngine();
    const hero = engine.state.hero;

    expect(engine.setTransmog('weapon', 'greatsword')).toBe(true);
    expect(engine.getVisualTemplateId('weapon')).toBe('greatsword');

    const vis = resolveVisualEquipment(hero);
    expect(vis.weapon?.templateId).toBe('greatsword');
    // Actual equipped weapon stats remain unchanged
    expect(hero.equipment.weapon?.templateId).not.toBe('greatsword');

    // Invalid category is rejected
    expect(setTransmog(hero, 'weapon', 'plate_armor')).toBe(false);

    // Clearing transmog restores actual item appearance
    expect(engine.setTransmog('weapon', null)).toBe(true);
    expect(getVisualTemplateId(hero, 'weapon')).toBe(hero.equipment.weapon?.templateId);
  });

  it('#55: smart auto-pickup filters control gold, arrows, oil flasks, upgrades, and unread scrolls', () => {
    const engine = makeEngine();
    const hero = engine.state.hero;

    engine.setAutoPickup({
      ...DEFAULT_AUTO_PICKUP,
      gold: false,
      arrows: false,
      oilFlasks: false,
      promptGearUpgrades: true,
      promptUnreadScrolls: true,
    });

    const gold = createItemFromTemplate('gold', 'g1', { quantity: 20 });
    const knife = createItemFromTemplate('throwing_knife', 'k1', { quantity: 2 });
    const oil = createItemFromTemplate('oil_flask', 'o1', { quantity: 1 });
    const unreadScroll = createItemFromTemplate('scroll_teleport', 's1', { identified: false });
    const upgradeSword = createItemFromTemplate('greatsword', 'w1', { identified: true, level: 3 });

    expect(shouldAutoPickup(hero, gold, engine.evalCtx).auto).toBe(false);
    expect(shouldAutoPickup(hero, knife, engine.evalCtx).auto).toBe(false);
    expect(shouldAutoPickup(hero, oil, engine.evalCtx).auto).toBe(false);
    expect(shouldAutoPickup(hero, unreadScroll, engine.evalCtx)).toEqual({ auto: false, promptReason: 'Unread scroll' });
    expect(shouldAutoPickup(hero, upgradeSword, engine.evalCtx).auto).toBe(false);

    const sanitized = sanitizeAutoPickup({ gold: true });
    expect(sanitized.gold).toBe(true);
    expect(sanitized.arrows).toBe(true);
  });

  it('#56: 2-slot loadout presets quick-swap weapon and offhand/ring', () => {
    const engine = makeEngine();
    const hero = engine.state.hero;

    const sword = hero.equipment.weapon!;
    const bow = createItemFromTemplate('sword', 'bow_1', { identified: true });
    const ring = createItemFromTemplate('ring_haste', 'ring_1', { identified: true });
    hero.inventory.push(bow, ring);

    // Save slot 0 with sword (no ring)
    expect(engine.saveLoadout(0, 'Melee')).toBe(true);

    // Equip bow + ring and save slot 1
    engine.equipItem(bow.id);
    engine.equipItem(ring.id);
    expect(saveLoadout(hero, 1, 'Ranged').weaponId).toBe(bow.id);

    // Quick-swap toggles back to slot 0 (sword, no ring)
    expect(engine.quickSwapLoadout()).toBe(true);
    expect(hero.equipment.weapon?.id).toBe(sword.id);
    expect(hero.equipment.ring).toBeNull();
    expect(hero.activeLoadout).toBe(0);

    // Quick-swap again returns to slot 1 (bow + ring)
    expect(swapLoadout(hero).ok).toBe(true);
    expect(hero.equipment.weapon?.id).toBe(bow.id);
    expect(hero.equipment.ring?.id).toBe(ring.id);
  });

  it('#57: mystery consumables mode keeps potions and scrolls unidentified with aliases', () => {
    const engine = makeEngine({ mysteryConsumables: true });
    const pot = createItemFromTemplate('potion_healing', 'm_pot_1', { identified: true });
    const scroll = createItemFromTemplate('scroll_enchantment', 'm_scr_1', { identified: true });

    expect(engine.isItemIdentified(pot)).toBe(false);
    expect(engine.isItemIdentified(scroll)).toBe(false);
    expect(engine.getDisplayName(pot)).toMatch(/Potion$/);
    expect(engine.getDisplayName(scroll)).toMatch(/^Scroll of /);

    // Toggling off restores identification for identified items
    engine.setMysteryConsumables(false);
    expect(engine.isItemIdentified(pot)).toBe(true);
  });

  it('#58: salvage material crafting yields Scrap & Arcane Dust to reinforce gear and re-roll affixes', () => {
    const engine = makeEngine();
    const hero = engine.state.hero;
    const rng = new SeededRNG(42);

    const junk = createItemFromTemplate('dagger', 'junk_1', { identified: true });
    applyRarity(junk, 'rare', rng);
    const y = salvageMaterialYield(junk);
    expect(y.scrap).toBeGreaterThanOrEqual(1);
    expect(y.arcaneDust).toBeGreaterThanOrEqual(1);

    // Grant enough materials to craft
    for (let i = 0; i < 4; i++) grantSalvageMaterials(hero, junk);
    const beforeScrap = hero.salvageMaterials!.scrap;
    const beforeDust = hero.salvageMaterials!.arcaneDust;

    const target = createItemFromTemplate('worn_shortsword', 'craft_sw_1', { identified: true, level: 0 });
    applyRarity(target, 'rare', rng);
    hero.inventory.push(target);

    const rRes = reinforceWithScrap(hero, target);
    expect(rRes.ok).toBe(true);
    expect(target.level).toBe(1);
    expect(hero.salvageMaterials!.scrap).toBe(beforeScrap - SCRAP_REINFORCE_COST);

    const dRes = rerollAffixesWithDust(hero, target, rng);
    expect(dRes.ok).toBe(true);
    expect(hero.salvageMaterials!.arcaneDust).toBe(beforeDust - DUST_REROLL_COST);
  });

  it('#60: gold-sink gambling mystery chests wager gold for gear or Mythic Awakening Sparks', () => {
    const engine = makeEngine();
    const hero = engine.state.hero;
    hero.gold = 2000;

    const res = engine.gambleCurioChest('mythic_coffer');
    expect(res.ok).toBe(true);
    expect(hero.gold).toBe(2000 - GAMBLE_TIERS.mythic_coffer.cost);
    expect(res.item).toBeDefined();

    // Insufficient gold is rejected without deducting
    hero.gold = 10;
    const fail = gambleMysteryChest(hero, 'curio', new SeededRNG(1), () => 'id_x', 10);
    expect(fail.ok).toBe(false);
    expect(hero.gold).toBe(10);

    // Awakening spark can awaken an item
    const spark = createItemFromTemplate('awakening_spark', 'spark_1', { identified: true });
    const weapon = hero.equipment.weapon!;
    const lvlBefore = weapon.level;
    hero.inventory.push(spark);
    expect(engine.useItem(spark.id, weapon.id)).toBe(true);
    expect(weapon.awakened).toBe(1);
    expect(weapon.level).toBe(lvlBefore + 1);
  });
});
