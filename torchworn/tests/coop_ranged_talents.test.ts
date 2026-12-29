import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { TileType, type HeroClass } from '../src/core/types';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { psalterRange, spiritBowRange } from '../src/core/combat';

const settings: CoopRoomSettings = { seed: 'RANGED-PARITY', difficulty: 'normal', maxPlayers: 4, maxDepth: 5, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Ranged' };
function arena(heroClass: HeroClass) {
  const eng = new CoopEngine('RANGED', settings, [{ playerId: 'a', name: 'A', heroClass }]);
  const floor = eng.getFloor(), hero = eng.state.heroes.a;
  floor.tiles[hero.y * floor.width + hero.x + 1].type = TileType.Floor;
  const foe = createEnemyFromTemplate('rat', 'target', hero.x + 1, hero.y, 'normal');
  foe.hp = foe.maxHp = 500;
  foe.dr = 0;
  floor.enemies = [foe];
  eng.state.turnMode = 'exploration';
  (eng as any).rng.normalInt = (min: number) => min;
  return { eng, hero, foe };
}

describe('co-op ranged class effects', () => {
  it('Deadeye and Keen Shot increase bow damage', () => {
    const { eng, hero, foe } = arena('huntress');
    hero.level = 6;
    hero.subclass = 'sniper';
    hero.talents.huntress_arms_mastery = 2;
    const bow = hero.inventory.find((item) => item.templateId === 'spirit_bow')!;
    expect(eng.handlePlayerCommand('a', { type: 'zap_item', itemId: bow.id, tx: foe.x, ty: foe.y }).ok).toBe(true);
    // minimum roll: the bow's range at level 6 (gameplay depth: gentler late scaling) + Deadeye 2 ranks
    expect(foe.hp).toBe(500 - Math.round((spiritBowRange(6).min + 4) * 1.35));
  });

  it('Priest tome applies its damage bonus and vulnerability', () => {
    const { eng, hero, foe } = arena('cleric');
    hero.level = 4;
    hero.subclass = 'priest';
    const tome = hero.inventory.find((item) => item.templateId === 'holy_tome')!;
    expect(eng.handlePlayerCommand('a', { type: 'zap_item', itemId: tome.id, tx: foe.x, ty: foe.y }).ok).toBe(true);
    expect(foe.hp).toBe(500 - Math.round(psalterRange(hero.level).min * 1.3));
    expect(foe.statuses.some((status) => status.kind === 'vulnerable')).toBe(true);
  });

  it('Hexbinder frost applies its talent, chill and weakness; attacking breaks invisibility', () => {
    const { eng, hero, foe } = arena('mage');
    hero.subclass = 'warlock';
    hero.talents.mage_arms_mastery = 2;
    hero.statuses.push({ kind: 'invisibility', duration: 6, power: 1 });
    const staff = hero.equipment.weapon!;
    staff.imbuedWand = 'wand_frost';
    expect(eng.handlePlayerCommand('a', { type: 'zap_item', itemId: staff.id, tx: foe.x, ty: foe.y }).ok).toBe(true);
    expect(foe.hp).toBe(500 - 7);
    expect(foe.statuses.map((status) => status.kind)).toEqual(expect.arrayContaining(['slow', 'weakness']));
    expect(hero.statuses.some((status) => status.kind === 'invisibility')).toBe(false);
  });

  it('empowers an existing allied ward instead of wasting the charge', () => {
    const { eng, hero, foe } = arena('mage');
    const ward = createEnemyFromTemplate('arcane_ward', 'ward', foe.x, foe.y, 'normal');
    ward.isAlly = true;
    ward.allyTurnsLeft = 10;
    ward.hp = 1;
    eng.getFloor().enemies = [ward];
    const before = ward.maxDmg;
    const staff = hero.equipment.weapon!;
    staff.imbuedWand = 'wand_warding';
    expect(eng.handlePlayerCommand('a', { type: 'zap_item', itemId: staff.id, tx: ward.x, ty: ward.y }).ok).toBe(true);
    expect(ward.hp).toBe(ward.maxHp);
    expect(ward.allyTurnsLeft).toBeGreaterThan(10);
    expect(ward.maxDmg).toBe(before + 2);
  });

  it('blast wave pushes monsters two open tiles', () => {
    const { eng, hero, foe } = arena('mage');
    const floor = eng.getFloor();
    floor.tiles[hero.y * floor.width + hero.x + 2].type = TileType.Floor;
    floor.tiles[hero.y * floor.width + hero.x + 3].type = TileType.Floor;
    const startX = foe.x;
    const staff = hero.equipment.weapon!;
    staff.imbuedWand = 'wand_blast_wave';
    expect(eng.handlePlayerCommand('a', { type: 'zap_item', itemId: staff.id, tx: foe.x, ty: foe.y }).ok).toBe(true);
    expect(foe.x).toBe(startX + 2);
  });

  it('Gaolbreaker Chains pull a distant foe or the hero to an open tile', () => {
    const { eng, hero, foe } = arena('mage');
    const floor = eng.getFloor();
    for (let dx = 1; dx <= 3; dx++) floor.tiles[hero.y * floor.width + hero.x + dx].type = TileType.Floor;
    foe.x = hero.x + 3;
    const chains = createItemFromTemplate('artifact_chains', 'chains', { identified: true });
    hero.equipment.trinket = chains;
    const startX = hero.x;
    const charges = chains.charges!;
    expect(eng.handlePlayerCommand('a', { type: 'zap_item', itemId: chains.id, tx: foe.x, ty: foe.y }).ok).toBe(true);
    expect(foe.x).toBe(startX + 1);
    expect(foe.statuses.some((status) => status.kind === 'crippled')).toBe(true);
    expect(chains.charges).toBe(charges - 1);
    floor.enemies = [];
    eng.state.turnMode = 'exploration';
    expect(eng.handlePlayerCommand('a', { type: 'zap_item', itemId: chains.id, tx: startX + 3, ty: hero.y }).ok).toBe(true);
    expect(hero.x).toBe(startX + 3);
    expect(chains.charges).toBe(charges - 2);
  });

  it('Gaolbreaker Chains move a PvP rival without overlapping the caster', () => {
    const eng = new CoopEngine('PVP', { ...settings, mode: 'crucible' }, [
      { playerId: 'a', name: 'A', heroClass: 'mage', team: 0 },
      { playerId: 'b', name: 'B', heroClass: 'warrior', team: 1 },
    ]);
    const a = eng.state.heroes.a, b = eng.state.heroes.b, floor = eng.getFloor();
    const x = Math.floor(floor.width / 2) - 2, y = Math.floor(floor.height / 2);
    for (let dx = 0; dx <= 3; dx++) floor.tiles[y * floor.width + x + dx].type = TileType.Floor;
    floor.enemies = [];
    a.x = x; a.y = y; b.x = x + 3; b.y = y;
    const chains = createItemFromTemplate('artifact_chains', 'pvp-chains', { identified: true });
    a.inventory.push(chains);
    eng.recomputeAllFOV();
    eng.updateTurnMode();
    expect(eng.state.turnMode).toBe('combat');
    expect(eng.handlePlayerCommand('a', { type: 'zap_item', itemId: chains.id, tx: b.x, ty: b.y }, { confirm: true }).ok).toBe(true);
    expect(eng.handlePlayerCommand('b', { type: 'wait' }, { confirm: true }).ok).toBe(true);
    expect([b.x, b.y]).toEqual([x + 1, y]);
    expect([a.x, a.y]).toEqual([x, y]);
  });
});
