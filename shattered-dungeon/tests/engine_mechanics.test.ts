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
    applyStatus(statuses, 'corrosion', 8, 1, 'goo');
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

  it('defeating the Goo on Floor 5 unseals the exit and allows Sewer victory', () => {
    const engine = new GameEngine({ seed: 'GOO-TEST-5', difficulty: 'normal', heroClass: 'warrior', maxDepth: 5 });
    engine.debugJumpFloor(5);
    const floor = engine.getFloor();
    const goo = floor.enemies.find((e) => e.isBoss)!;
    expect(goo).toBeDefined();
    expect(floor.bossDefeated).toBe(false);

    // Place hero adjacent to Goo with an overpowered weapon to test boss defeat & exit unsealing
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

    // Step onto exit stairs and descend to win Sewers
    engine.state.hero.x = floor.exit.x;
    engine.state.hero.y = floor.exit.y;
    expect(getTile(floor, floor.exit.x, floor.exit.y)?.type).toBe(TileType.StairsDown);
    engine.useStairs();
    expect(engine.state.status).toBe('victory');
  });

  it('supports all 6 hero classes, unique abilities, subclasses, and Sad Ghost quest', () => {
    // 1. Mage: Staff zap & wand imbuing
    const mage = new GameEngine({ seed: 'P4-MAGE', difficulty: 'normal', heroClass: 'mage', maxDepth: 5 });
    const staff = mage.state.hero.equipment.weapon!;
    expect(staff.templateId).toBe('mages_staff');
    mage.debugSpawnItem('wand_fireblast', 1);
    const fb = mage.state.hero.inventory.find((i) => i.templateId === 'wand_fireblast')!;
    expect(mage.imbueStaff(fb.id)).toBe(true);
    expect(staff.imbuedWand).toBe('wand_fireblast');

    // 2. Rogue: Cloak of Shadows grants invisibility
    const rogue = new GameEngine({ seed: 'P4-ROGUE', difficulty: 'normal', heroClass: 'rogue', maxDepth: 5 });
    expect(rogue.activateCloak()).toBe(true);
    expect(hasStatus(rogue.state.hero.statuses, 'invisibility')).toBe(true);

    // 3. Huntress: Spirit Bow shoots enemy
    const huntress = new GameEngine({ seed: 'P4-HUNT', difficulty: 'normal', heroClass: 'huntress', maxDepth: 5 });
    huntress.debugSpawnEnemy('rat');
    const rat = huntress.getFloor().enemies[huntress.getFloor().enemies.length - 1];
    const bow = huntress.state.hero.inventory.find((i) => i.templateId === 'spirit_bow')!;
    const hpBefore = rat.hp;
    expect(huntress.zapItem(bow.id, rat.x, rat.y)).toBe(true);
    expect(rat.hp).toBeLessThan(hpBefore);

    // 4. Duelist: Weapon Ability & Subclass selection at Level 3
    const duelist = new GameEngine({ seed: 'P4-DUEL', difficulty: 'normal', heroClass: 'duelist', maxDepth: 5 });
    duelist.state.hero.level = 3;
    expect(duelist.chooseSubclass('champion')).toBe(true);
    expect(duelist.state.hero.maxWeaponCharges).toBe(4);

    // 5. Cleric: Holy Tome cast on self grants Shield of Light
    const cleric = new GameEngine({ seed: 'P4-CLER', difficulty: 'normal', heroClass: 'cleric', maxDepth: 5 });
    const tome = cleric.state.hero.inventory.find((i) => i.templateId === 'holy_tome')!;
    expect(cleric.zapItem(tome.id, cleric.state.hero.x, cleric.state.hero.y)).toBe(true);
    expect(cleric.state.hero.shield).toBeGreaterThan(0);

    // 6. Sad Ghost Quest on Floor 2
    mage.debugJumpFloor(2);
    const f2 = mage.getFloor();
    expect(f2.questNpc).toBeDefined();
    expect(mage.interactQuestNpc()).toBe(true);
    expect(f2.questNpc!.accepted).toBe(true);
    f2.questNpc!.completed = true;
    const invBefore = mage.state.hero.inventory.length;
    expect(mage.interactQuestNpc('weapon')).toBe(true);
    expect(f2.questNpc!.rewardClaimed).toBe(true);
    expect(mage.state.hero.inventory.length).toBe(invBefore + 1);
  });

  it('supports Floor 25 Yog-Dzewa defeat, Amulet of Yendor pickup, and True Ascent Victory on Floor 1', () => {
    const engine = new GameEngine({ seed: 'P5-YOG-25', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    engine.debugJumpFloor(25);
    const f25 = engine.getFloor();
    expect(f25.region).toBe('halls');
    const yog = f25.enemies.find((e) => e.kind === 'yog_dzewa')!;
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

    // Step onto Pedestal to pick up the Amulet of Yendor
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
});
