import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import { TileType, type HeroClass } from '../src/core/types';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';

const settings: CoopRoomSettings = { seed: 'COOP-TALENTS', difficulty: 'normal', maxPlayers: 4, maxDepth: 5, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Talents' };
function game(heroClass: HeroClass) {
  const eng = new CoopEngine('TALENT', settings, [{ playerId: 'a', name: 'A', heroClass }]);
  eng.getFloor().enemies = [];
  eng.state.turnMode = 'exploration';
  const hero = eng.state.heroes.a;
  return { eng, hero };
}

describe('co-op class talent effects', () => {
  it('applies vampiric healing from a cooperative melee hit', () => {
    const { eng, hero } = game('warrior');
    const foe = createEnemyFromTemplate('rat', 'vamp-target', hero.x + 1, hero.y, 'normal');
    foe.hp = foe.maxHp = 500;
    foe.dr = 0;
    foe.aiState = 'sleeping';
    eng.getFloor().enemies = [foe];
    hero.hp = hero.maxHp - 10;
    hero.equipment.weapon!.enchant = 'vampiric';
    (eng as any).rng.chance = () => true;
    (eng as any).heroAttackEnemy(hero, foe);
    expect(foe.hp).toBeLessThan(500);
    expect(hero.hp).toBeGreaterThan(hero.maxHp - 10);
  });

  it('arcs shocking melee damage to nearby foes, amplified in water', () => {
    const { eng, hero } = game('warrior');
    const floor = eng.getFloor();
    const foe = createEnemyFromTemplate('rat', 'shock-target', hero.x + 1, hero.y, 'normal');
    const wet = createEnemyFromTemplate('rat', 'wet', hero.x + 2, hero.y, 'normal');
    const dry = createEnemyFromTemplate('rat', 'dry', hero.x + 1, hero.y + 1, 'normal');
    for (const enemy of [foe, wet, dry]) { enemy.hp = enemy.maxHp = 500; enemy.dr = 0; }
    foe.aiState = 'sleeping';
    floor.tiles[wet.y * floor.width + wet.x].type = TileType.Water;
    floor.tiles[dry.y * floor.width + dry.x].type = TileType.Floor;
    floor.enemies = [foe, wet, dry];
    hero.equipment.weapon!.enchant = 'shocking';
    (eng as any).rng.chance = () => true;
    (eng as any).heroAttackEnemy(hero, foe);
    const damage = 500 - foe.hp;
    expect(damage).toBeGreaterThan(0);
    expect(500 - wet.hp).toBe(Math.max(1, Math.round(damage * 0.75)));
    expect(500 - dry.hp).toBe(Math.max(1, Math.round(damage * 0.5)));
  });
  it.each([
    ['warrior', 'gladiator'], ['mage', 'battlemage'], ['mage', 'warlock'], ['cleric', 'paladin'],
  ] as const)('applies %s %s melee subclass effects', (cls, subclass) => {
    const { eng, hero } = game(cls);
    const foe = createEnemyFromTemplate('rat', 'melee-target', hero.x + 1, hero.y, 'normal');
    foe.hp = foe.maxHp = 500;
    foe.dr = 0;
    foe.aiState = 'sleeping';
    foe.alerted = false;
    foe.statuses.push({ kind: 'weakness', duration: 10, power: 1 });
    eng.getFloor().enemies = [foe];
    hero.subclass = subclass;
    hero.hp = hero.maxHp - 10;
    hero.torchFuel = 100;
    if (subclass === 'battlemage') hero.equipment.weapon!.charges = 0;
    (eng as any).heroAttackEnemy(hero, foe);
    expect(foe.hp).toBeLessThan(500);
    if (subclass === 'gladiator') expect(hero.comboCount).toBe(1);
    if (subclass === 'battlemage') expect(hero.equipment.weapon!.charges).toBe(1);
    if (subclass === 'warlock') {
      expect(hero.hp).toBeGreaterThan(hero.maxHp - 10);
      expect(hero.torchFuel).toBe(115);
    }
    if (subclass === 'paladin') expect(hero.shield).toBe(2);
  });
  it('combines Regrowth with a regeneration ring when calculating healing intervals', () => {
    const { eng, hero } = game('huntress');
    hero.talents.hunt_regrowth = 1;
    hero.equipment.ring = createItemFromTemplate('ring_regeneration', 'regen', { level: 0, identified: true });
    hero.hp = hero.maxHp - 10;
    const initial = hero.hp;
    for (let i = 0; i < 5; i++) expect(eng.handlePlayerCommand('a', { type: 'wait' }).ok).toBe(true);
    // A level-0 ring heals every 8 turns; Regrowth reduces that to 5.
    expect(hero.hp).toBe(initial + 1);
  });
  it('Nightblade cloak applies Protective Shadows', () => {
    const { eng, hero } = game('rogue');
    hero.talents.rogue_iron_will = 2;
    expect(eng.handlePlayerCommand('a', { type: 'activate_cloak' }).ok).toBe(true);
    expect(hero.shield).toBe(6);
  });

  it('Runecaster gains Backup Barrier on the last staff charge', () => {
    const { eng, hero } = game('mage');
    hero.talents.mage_iron_will = 2;
    const staff = hero.equipment.weapon!;
    staff.charges = 1;
    expect(eng.handlePlayerCommand('a', { type: 'zap_item', itemId: staff.id, tx: hero.x + 1, ty: hero.y }).ok).toBe(true);
    expect(hero.shield).toBe(8);
  });

  it('Lampbearer Shield of Faith strengthens the self-cast barrier', () => {
    const { eng, hero } = game('cleric');
    hero.talents.cleric_iron_will = 2;
    const tome = hero.inventory.find((item) => item.templateId === 'holy_tome')!;
    expect(eng.handlePlayerCommand('a', { type: 'zap_item', itemId: tome.id, tx: hero.x, ty: hero.y }).ok).toBe(true);
    expect(hero.shield).toBe(6 + hero.level * 2 + 6);
  });

  it('Grovekeeper and Barkskin Stride trigger when trampling grass', () => {
    const { eng, hero } = game('huntress');
    hero.talents.huntress_iron_will = 2;
    hero.subclass = 'warden';
    const cell = eng.getFloor().tiles[hero.y * eng.getFloor().width + hero.x + 1];
    cell.type = TileType.HighGrass;
    expect(eng.handlePlayerCommand('a', { type: 'move', dx: 1, dy: 0 }).ok).toBe(true);
    expect(hero.shield).toBe(4);
    expect(hero.statuses.some((status) => status.kind === 'barkskin')).toBe(true);
  });

  it('Bladedancer Focused Meal restores a spent Art charge', () => {
    const { eng, hero } = game('duelist');
    hero.talents.duelist_hearty_meal = 1;
    hero.weaponCharges = 0;
    const ration = hero.inventory.find((item) => item.templateId === 'ration')!;
    expect(eng.handlePlayerCommand('a', { type: 'use_item', itemId: ration.id }).ok).toBe(true);
    expect(hero.weaponCharges).toBe(1);
  });

  it('cooked stew cures poison and bleeding, heals, and clears its consumed quickslot', () => {
    const { eng, hero } = game('warrior');
    hero.hp = 5;
    hero.statuses.push({ kind: 'poison', duration: 10, power: 1 }, { kind: 'bleeding', duration: 10, power: 1 });
    const stew = createItemFromTemplate('honeyed_stew', 'stew', { identified: true });
    hero.inventory.push(stew);
    hero.quickslots[0] = stew.id;
    expect(eng.handlePlayerCommand('a', { type: 'use_item', itemId: stew.id }).ok).toBe(true);
    expect(hero.hp).toBeGreaterThan(5);
    expect(hero.statuses.some((s) => s.kind === 'poison' || s.kind === 'bleeding')).toBe(false);
    expect(hero.quickslots[0]).toBeNull();
  });

  it('trail jerky applies haste instead of behaving like a ration', () => {
    const { eng, hero } = game('warrior');
    hero.hunger = 500;
    const jerky = createItemFromTemplate('trail_jerky', 'jerky', { identified: true });
    hero.inventory.push(jerky);
    expect(eng.handlePlayerCommand('a', { type: 'use_item', itemId: jerky.id }).ok).toBe(true);
    expect(hero.hunger).toBeGreaterThan(350);
    expect(hero.statuses.some((s) => s.kind === 'haste' && s.duration > 0)).toBe(true);
  });
});
