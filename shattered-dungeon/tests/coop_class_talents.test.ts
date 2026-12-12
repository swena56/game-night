import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import { TileType, type HeroClass } from '../src/core/types';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { createItemFromTemplate } from '../src/core/content';

const settings: CoopRoomSettings = { seed: 'COOP-TALENTS', difficulty: 'normal', maxPlayers: 4, maxDepth: 5, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Talents' };
function game(heroClass: HeroClass) {
  const eng = new CoopEngine('TALENT', settings, [{ playerId: 'a', name: 'A', heroClass }]);
  eng.getFloor().enemies = [];
  eng.state.turnMode = 'exploration';
  const hero = eng.state.heroes.a;
  return { eng, hero };
}

describe('co-op class talent effects', () => {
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
    hero.hunger = 500;
    hero.statuses.push({ kind: 'poison', duration: 10, power: 1 }, { kind: 'bleeding', duration: 10, power: 1 });
    const stew = createItemFromTemplate('honeyed_stew', 'stew', { identified: true });
    hero.inventory.push(stew);
    hero.quickslots[0] = stew.id;
    expect(eng.handlePlayerCommand('a', { type: 'use_item', itemId: stew.id }).ok).toBe(true);
    expect(hero.hp).toBeGreaterThan(5);
    expect(hero.hunger).toBeLessThan(160);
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
