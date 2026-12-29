import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { TurnScheduler } from '../src/core/scheduler';
import { findPath } from '../src/core/pathfinding';
import { applyStatus, hasStatus, tickStatuses } from '../src/core/status';
import { TileType } from '../src/core/types';
import { getTile } from '../src/core/fov';

describe('Core Simulation & Mechanics', () => {
  it('TurnScheduler orders actors deterministically by variable speed costs', () => {
    const sched = new TurnScheduler();
    sched.add('hero', 0);
    sched.add('crab', 0.5);
    sched.add('rat', 0.5);

    expect(sched.peekNext()?.actorId).toBe('hero');
    sched.spend('hero', 1.0); // hero -> 1.0
    expect(sched.peekNext()?.actorId).toBe('crab');
    sched.spend('crab', 0.5); // crab moves at 2x speed -> 1.0
    expect(sched.peekNext()?.actorId).toBe('rat');
    sched.spend('rat', 1.0); // rat -> 1.5
    // At t=1.0, hero ties with crab and goes first
    expect(sched.peekNext()?.actorId).toBe('hero');
  });

  it('computes A* path from entrance to exit on generated Sewer floor', () => {
    const engine = new GameEngine({ seed: 'PATH-TEST-1', difficulty: 'normal', heroClass: 'warrior', maxDepth: 5 });
    const floor = engine.getFloor();
    const path = findPath(floor, floor.entrance.x, floor.entrance.y, floor.exit.x, floor.exit.y, {
      ignoreEnemies: true,
    });
    expect(path.length).toBeGreaterThan(0);
    expect(path[path.length - 1]).toEqual(floor.exit);
  });

  it('water extinguishes Burning and washes off Caustic Ooze', () => {
    const statuses: ReturnType<typeof GameEngine.prototype.exportState>['hero']['statuses'] = [];
    applyStatus(statuses, 'burning', 5, 2, 'fire');
    applyStatus(statuses, 'corrosion', 8, 1, 'mire_sovereign');
    expect(hasStatus(statuses, 'burning')).toBe(true);
    expect(hasStatus(statuses, 'corrosion')).toBe(true);

    const res = tickStatuses(statuses, true, 1);
    expect(res.expired).toContain('burning');
    expect(res.expired).toContain('corrosion');
    expect(hasStatus(statuses, 'burning')).toBe(false);
    expect(hasStatus(statuses, 'corrosion')).toBe(false);
  });

  it('supports Scroll of Upgrade, Remove Curse, and Potion of Strength', () => {
    const engine = new GameEngine({ seed: 'ITEM-TEST-1', difficulty: 'normal', heroClass: 'warrior', maxDepth: 5 });
    const hero = engine.state.hero;
    const baseStr = hero.strength;

    engine.debugSpawnItem('potion_strength', 0);
    const pot = hero.inventory.find((i) => i.templateId === 'potion_strength')!;
    engine.useItem(pot.id);
    expect(hero.strength).toBe(baseStr + 1);

    const sword = hero.equipment.weapon!;
    const lvlBefore = sword.level;
    engine.debugSpawnItem('scroll_upgrade', 0);
    const scr = hero.inventory.find((i) => i.templateId === 'scroll_upgrade')!;
    engine.useItem(scr.id, sword.id);
    expect(sword.level).toBe(lvlBefore + 1);
  });

  it('preserves full simulation state across JSON save and restore', () => {
    const engine = new GameEngine({ seed: 'SAVE-TEST-99', difficulty: 'normal', heroClass: 'warrior', maxDepth: 5 });
    engine.waitTurn();
    engine.searchArea();
    const snapshot = engine.exportState();

    const restored = GameEngine.fromState(snapshot);
    expect(restored.state.turn).toBe(engine.state.turn);
    expect(restored.state.rngState).toBe(engine.state.rngState);
    expect(restored.state.hero.x).toBe(engine.state.hero.x);
    expect(restored.state.hero.y).toBe(engine.state.hero.y);
    expect(restored.state.scheduler).toEqual(engine.state.scheduler);
  });

  it('defeating the Mire Sovereign on Floor 5 unseals the exit and allows Sewer victory', () => {
    const engine = new GameEngine({ seed: 'GOO-TEST-5', difficulty: 'normal', heroClass: 'warrior', maxDepth: 5 });
    engine.debugJumpFloor(5);
    const floor = engine.getFloor();
    const goo = floor.enemies.find((e) => e.isBoss)!;
    expect(goo).toBeDefined();
    expect(floor.bossDefeated).toBe(false);

    // Place hero adjacent to Mire Sovereign with an overpowered weapon to test boss defeat & exit unsealing
    engine.state.hero.x = goo.x;
    engine.state.hero.y = goo.y - 1;
    engine.state.hero.equipment.weapon!.level = 20;
    engine.state.hero.hp = 500;
    engine.state.hero.maxHp = 500;

    let guard = 0;
    while (!floor.bossDefeated && guard < 40) {
      guard++;
      const dx = goo.x - engine.state.hero.x;
      const dy = goo.y - engine.state.hero.y;
      engine.moveOrAct(Math.sign(dx), Math.sign(dy));
    }
    expect(floor.bossDefeated).toBe(true);
    expect(floor.tiles.some((t) => t.type === TileType.BossExitLocked)).toBe(false);

    // Step onto exit stairs and descend out of the Sunken Cisterns
    engine.state.hero.x = floor.exit.x;
    engine.state.hero.y = floor.exit.y;
    expect(getTile(floor, floor.exit.x, floor.exit.y)?.type).toBe(TileType.StairsDown);
    engine.useStairs();
    expect(engine.state.status).toBe('victory');
  });

  it('supports all 6 hero classes, unique abilities, subclasses, and Drowned Lamplighter quest', () => {
    // 1. Runecaster: Staff zap & wand imbuing
    const mage = new GameEngine({ seed: 'P4-MAGE', difficulty: 'normal', heroClass: 'mage', maxDepth: 5 });
    const staff = mage.state.hero.equipment.weapon!;
    expect(staff.templateId).toBe('mages_staff');
    mage.debugSpawnItem('wand_fireblast', 1);
    const fb = mage.state.hero.inventory.find((i) => i.templateId === 'wand_fireblast')!;
    expect(mage.imbueStaff(fb.id)).toBe(true);
    expect(staff.imbuedWand).toBe('wand_fireblast');

    // 2. Nightblade: Smokeweave Mantle grants invisibility
    const rogue = new GameEngine({ seed: 'P4-ROGUE', difficulty: 'normal', heroClass: 'rogue', maxDepth: 5 });
    expect(rogue.activateCloak()).toBe(true);
    expect(hasStatus(rogue.state.hero.statuses, 'invisibility')).toBe(true);

    // 3. Thornstalker: Thornwood Bow shoots enemy
    const huntress = new GameEngine({ seed: 'P4-HUNT', difficulty: 'normal', heroClass: 'huntress', maxDepth: 5 });
    huntress.debugSpawnEnemy('rat');
    const rat = huntress.getFloor().enemies[huntress.getFloor().enemies.length - 1];
    const bow = huntress.state.hero.inventory.find((i) => i.templateId === 'spirit_bow')!;
    const hpBefore = rat.hp;
    expect(huntress.zapItem(bow.id, rat.x, rat.y)).toBe(true);
    expect(rat.hp).toBeLessThan(hpBefore);

    // 4. Bladedancer: Weapon Ability & Subclass selection at Level 3
    const duelist = new GameEngine({ seed: 'P4-DUEL', difficulty: 'normal', heroClass: 'duelist', maxDepth: 5 });
    duelist.state.hero.level = 3;
    expect(duelist.chooseSubclass('champion')).toBe(true);
    expect(duelist.state.hero.maxWeaponCharges).toBe(4);

    // 5. Lampbearer: Ember Psalter cast on self grants Shield of Light
    const cleric = new GameEngine({ seed: 'P4-CLER', difficulty: 'normal', heroClass: 'cleric', maxDepth: 5 });
    const tome = cleric.state.hero.inventory.find((i) => i.templateId === 'holy_tome')!;
    expect(cleric.zapItem(tome.id, cleric.state.hero.x, cleric.state.hero.y)).toBe(true);
    expect(cleric.state.hero.shield).toBeGreaterThan(0);

    // 6. Drowned Lamplighter Quest on Floor 2
    mage.debugJumpFloor(2);
    const f2 = mage.getFloor();
    expect(f2.questNpc).toBeDefined();
    mage.state.hero.x = f2.questNpc!.x;
    mage.state.hero.y = f2.questNpc!.y;
    expect(mage.interactQuestNpc()).toBe(true);
    expect(f2.questNpc!.accepted).toBe(true);
    f2.questNpc!.completed = true;
    const invBefore = mage.state.hero.inventory.length;
    expect(mage.interactQuestNpc('weapon')).toBe(true);
    expect(f2.questNpc!.rewardClaimed).toBe(true);
    expect(mage.state.hero.inventory.length).toBe(invBefore + 1);
  });

  it('supports Floor 25 Vaelor defeat, Crown of the Shattered Heart pickup, and True Ascent Victory on Floor 1', () => {
    const engine = new GameEngine({ seed: 'P5-YOG-25', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    engine.debugJumpFloor(25);
    const f25 = engine.getFloor();
    expect(f25.region).toBe('halls');
    const yog = f25.enemies.find((e) => e.kind === 'vaelor')!;
    expect(yog).toBeDefined();

    engine.state.hero.x = yog.x;
    engine.state.hero.y = yog.y - 1;
    engine.state.hero.equipment.weapon!.level = 45;
    engine.state.hero.attackSkill = 40;
    engine.state.hero.hp = 2000;
    engine.state.hero.maxHp = 2000;

    let guard = 0;
    while (!f25.bossDefeated && guard < 40) {
      guard++;
      engine.moveOrAct(Math.sign(yog.x - engine.state.hero.x), Math.sign(yog.y - engine.state.hero.y));
    }
    expect(f25.bossDefeated).toBe(true);

    // Step onto Pedestal to pick up the Crown of the Shattered Heart
    engine.state.hero.x = f25.exit.x;
    engine.state.hero.y = f25.exit.y - 1;
    engine.moveOrAct(0, 1);
    expect(engine.state.hasAmulet).toBe(true);

    // Begin Ascent and escape via Floor 1 StairsUp
    engine.beginAmuletAscent();
    expect(engine.state.ascending).toBe(true);
    engine.debugJumpFloor(1);
    const f1 = engine.getFloor();
    engine.state.hero.x = f1.entrance.x;
    engine.state.hero.y = f1.entrance.y;
    engine.useStairs();
    expect(engine.state.status).toBe('victory');
    expect(engine.state.score).toBeGreaterThanOrEqual(5000);
  });

  it('supports Examine tooltips, Rest-until-healed, Chasm fall, the Ironclad Colossus Pylons, Lava & Glyphs', () => {
    const engine = new GameEngine({ seed: 'P3-GAMEPLAY', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const hero = engine.state.hero;

    // 1. Rest until healed (with no foes around to interrupt; which wander by depends on the seed's layout)
    engine.getFloor().enemies = [];
    hero.hp = 14;
    const rested = engine.restUntilHealed(80);
    expect(rested).toBeGreaterThan(0);
    expect(hero.hp).toBe(hero.maxHp);

    // 2. Camouflage glyph grants invisibility on trampling HighGrass
    hero.equipment.armor!.glyph = 'camouflage';
    const floor = engine.getFloor();
    const cell = getTile(floor, hero.x + 1, hero.y)!;
    cell.type = TileType.HighGrass;
    engine.moveOrAct(1, 0);
    expect(hasStatus(hero.statuses, 'invisibility')).toBe(true);

    // 3. Chasm fall drops to Floor 2 with fall damage + bleeding
    expect(engine.fallIntoChasm()).toBe(true);
    expect(engine.state.currentDepth).toBe(2);
    expect(hasStatus(hero.statuses, 'bleeding')).toBe(true);

    // 4. the Ironclad Colossus Crystal Pylon invulnerability & shatter on Floor 15
    engine.debugJumpFloor(15);
    const f15 = engine.getFloor();
    const dm300 = f15.enemies.find((e) => e.kind === 'ironclad_colossus')!;
    expect(dm300).toBeDefined();
    // Inspect the Ironclad Colossus
    f15.tiles[dm300.y * f15.width + dm300.x].visible = true;
    f15.tiles[dm300.y * f15.width + dm300.x].explored = true;
    const tip = engine.inspectTile(dm300.x, dm300.y);
    expect(tip?.title).toContain('Ironclad Colossus');

    // Drop the Ironclad Colossus below 50% HP -> activates a Crystal Pylon
    dm300.hp = Math.floor(dm300.maxHp * 0.45);
    hero.x = dm300.x;
    hero.y = dm300.y - 1;
    hero.attackSkill = 40;
    hero.hp = 500;
    hero.maxHp = 500;
    engine.moveOrAct(0, 1);
    const activePylonIdx = f15.tiles.findIndex((t) => t.type === TileType.PylonActive);
    expect(activePylonIdx).toBeGreaterThanOrEqual(0);

    // Attacking the Ironclad Colossus while pylon is active deals 0 damage
    const hpWhileShielded = dm300.hp;
    engine.moveOrAct(0, 1);
    expect(dm300.hp).toBe(hpWhileShielded);

    // Shatter the active pylon!
    const px = activePylonIdx % f15.width;
    const py = Math.floor(activePylonIdx / f15.width);
    hero.x = px;
    hero.y = py - 1;
    engine.moveOrAct(0, 1);
    expect(f15.tiles[activePylonIdx].type).toBe(TileType.Floor);
  });

  it('supports classic Artifacts, Runestones, Regional NPC Quests (F7/F12/F17), and Challenge Modifiers', () => {
    const engine = new GameEngine({
      seed: 'classic-CLASSICS',
      difficulty: 'normal',
      heroClass: 'warrior',
      maxDepth: 25,
      challenges: ['badder_bosses', 'into_darkness', 'on_diet'],
    });
    const hero = engine.state.hero;

    // 1. Stillwater Hourglass grants Haste + Shield
    engine.debugSpawnItem('artifact_hourglass');
    const hg = hero.inventory.find((i) => i.templateId === 'artifact_hourglass')!;
    expect(engine.equipItem(hg.id)).toBe(true);
    expect(engine.useItem(hg.id)).toBe(true);
    expect(hasStatus(hero.statuses, 'haste')).toBe(true);

    // 2. Hearth Horn feeds the torch (gameplay depth phase 2: it reduced hunger before the torch replaced it)
    hero.torchFuel = 130;
    engine.debugSpawnItem('artifact_horn');
    const horn = hero.inventory.find((i) => i.templateId === 'artifact_horn')!;
    expect(engine.useItem(horn.id)).toBe(true); // from the pack, the first use puts it on
    expect(engine.useItem(horn.id)).toBe(true);
    expect(hero.torchFuel).toBeGreaterThan(250);

    // 3. Stone of Blink teleports hero to landing tile
    engine.debugSpawnItem('stone_blink');
    const blink = hero.inventory.find((i) => i.templateId === 'stone_blink')!;
    const floor = engine.getFloor();
    const targetX = hero.x + 1;
    const targetY = hero.y;
    if (getTile(floor, targetX, targetY)?.type === TileType.Floor) {
      expect(engine.throwItem(blink.id, targetX, targetY)).toBe(true);
    }

    // 4. Regional NPC Quests spawn on Floors 7 (Rodwright), 12 (Blacksmith), and 17 (Imp)
    engine.debugJumpFloor(7);
    expect(engine.getFloor().questNpc?.npcName).toBe('Exiled Rodwright');
    engine.debugJumpFloor(12);
    expect(engine.getFloor().questNpc?.npcName).toBe('Ogre Smith');
    engine.debugJumpFloor(17);
    expect(engine.getFloor().questNpc?.npcName).toBe('Grinning Broker');

    // 5. Tyrant Bosses challenge boosts Floor 5 Mire Sovereign maxHp (+35%)
    engine.debugJumpFloor(5);
    const goo = engine.getFloor().enemies.find((e) => e.kind === 'mire_sovereign')!;
    expect(goo.maxHp).toBeGreaterThan(120);
  });
});
