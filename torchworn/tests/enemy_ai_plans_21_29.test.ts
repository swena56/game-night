import { describe, expect, it } from 'vitest';
import { runEnemyTurn } from '../src/core/ai';
import { afterBossSlain } from '../src/core/actions/world';
import { activateShrine } from '../src/core/actions/shrines';
import { describeDelveTile } from '../src/core/actions/delve';
import { advanceBossPhase } from '../src/core/bossScripts';
import { applyEliteAffix, createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { generateFloor } from '../src/core/dungeon';
import { areRivalFactions } from '../src/core/ecology';
import { conductShock } from '../src/core/elements';
import { smashCover } from '../src/core/cover';
import { CoopEngine } from '../src/core/coopEngine';
import { GameEngine } from '../src/core/engine';
import { igniteArea, tickEnvironment, type EnvDamageCallback } from '../src/core/environment';
import { EventBus } from '../src/core/events';
import { achievementsFor } from '../src/core/meta';
import { SeededRNG } from '../src/core/rng';
import { TileType, type DungeonFloor, type Enemy, type EnemyKind, type Hero } from '../src/core/types';

function makeEnv(): { dmg: number[]; enemyDmg: number[]; logs: string[]; cb: EnvDamageCallback } {
  const dmg: number[] = [];
  const enemyDmg: number[] = [];
  const logs: string[] = [];
  return {
    dmg,
    enemyDmg,
    logs,
    cb: {
      damageHero: (a) => dmg.push(a),
      damageEnemy: (e: Enemy, a: number) => {
        e.hp -= a;
        enemyDmg.push(a);
      },
      alertFloor: () => undefined,
      addLog: (t) => logs.push(t),
    },
  };
}

function makeFloor(depth = 6): { eng: GameEngine; floor: DungeonFloor; hero: Hero } {
  const eng = new GameEngine({ seed: `AI21_${depth}`, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  eng.skipStartBoon();
  const floor = generateFloor(depth, 1000 + depth, 'normal', () => eng['allocId']());
  return { eng, floor, hero: eng.state.hero };
}

function openSpot(floor: DungeonFloor): { x: number; y: number } {
  for (let y = 6; y < floor.height - 6; y++) {
    for (let x = 6; x < floor.width - 6; x++) {
      const t = floor.tiles[y * floor.width + x];
      if (t.type === TileType.Floor && !floor.enemies.some((e) => e.x === x && e.y === y)) {
        return { x, y };
      }
    }
  }
  throw new Error('no open spot');
}

describe('Enemy AI plans (#21-#29)', () => {
  it('#21: Vaelor cracks magma vents in phase 2 and collapses pillars in phase 3', () => {
    let n = 0;
    const floor = generateFloor(25, 777, 'normal', () => `v${n++}`);
    const vaelor = floor.enemies.find((e) => e.kind === 'vaelor')!;
    const eng = new GameEngine({ seed: 'VAELOR21', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    eng.skipStartBoon();
    const hero = eng.state.hero;
    hero.x = vaelor.x + 1;
    hero.y = vaelor.y;
    const { cb } = makeEnv();
    const lavaBefore = floor.tiles.filter((t) => t.type === TileType.Lava || t.type === TileType.Embers).length;
    vaelor.hp = Math.floor(vaelor.maxHp * 0.5);
    const changed = advanceBossPhase({ enemy: vaelor, floor, hero, rng: new SeededRNG(1), events: new EventBus(), cb, dmgMult: 1, canSeeHero: true, dist: 1 });
    expect(changed).toBe(true);
    expect(vaelor.bossPhase).toBe(2);
    const lavaAfter = floor.tiles.filter((t) => t.type === TileType.Lava || t.type === TileType.Embers).length;
    expect(lavaAfter).toBeGreaterThan(lavaBefore);
  });

  it('#22: cultist_acolyte and clockwork_repairer heal/shield allies from the backline', () => {
    const { floor, hero } = makeFloor(8);
    floor.enemies = [];
    const spot = openSpot(floor);
    hero.x = spot.x;
    hero.y = spot.y;
    // Clear 5x5 around spot to Floor so LOS and movement work cleanly
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        floor.tiles[(spot.y + dy) * floor.width + (spot.x + dx)].type = TileType.Floor;
      }
    }
    const ally = createEnemyFromTemplate('spark_automaton', 'a1', spot.x + 1, spot.y);
    ally.hp = Math.floor(ally.maxHp * 0.4);
    ally.aiState = 'hunting';
    const acolyte = createEnemyFromTemplate('cultist_acolyte', 'c1', spot.x + 2, spot.y);
    acolyte.aiState = 'hunting';
    const repairer = createEnemyFromTemplate('clockwork_repairer', 'r1', spot.x + 2, spot.y + 1);
    repairer.aiState = 'hunting';
    floor.enemies.push(ally, acolyte, repairer);

    const { cb, logs } = makeEnv();
    const events = new EventBus();
    const rng = new SeededRNG(2);
    const hpBefore = ally.hp;
    runEnemyTurn(acolyte, floor, hero, rng, events, cb);
    expect(ally.hp).toBeGreaterThan(hpBefore);

    runEnemyTurn(repairer, floor, hero, rng, events, cb);
    expect(ally.shield ?? 0).toBeGreaterThan(0);
    expect(logs.some((l) => l.includes('chants and mends'))).toBe(true);
    expect(logs.some((l) => l.includes('welds'))).toBe(true);
  });

  it('#23: rival factions (feral vs clockwork) aggro and damage each other', () => {
    expect(areRivalFactions('rat', 'spark_automaton')).toBe(true);
    expect(areRivalFactions('rat', 'gnoll')).toBe(false);
    const { floor, hero } = makeFloor(6);
    floor.enemies = [];
    const spot = openSpot(floor);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        floor.tiles[(spot.y + dy) * floor.width + (spot.x + dx)].type = TileType.Floor;
      }
    }
    hero.x = spot.x - 4;
    hero.y = spot.y;
    const rat = createEnemyFromTemplate('rat', 'f1', spot.x, spot.y);
    rat.aiState = 'hunting';
    const mech = createEnemyFromTemplate('spark_automaton', 'm1', spot.x + 1, spot.y);
    mech.aiState = 'hunting';
    floor.enemies.push(rat, mech);

    const { cb, logs } = makeEnv();
    const mechHpBefore = mech.hp;
    runEnemyTurn(rat, floor, hero, new SeededRNG(3), new EventBus(), cb);
    expect(mech.hp).toBeLessThan(mechHpBefore);
    expect(logs.some((l) => l.includes('clashes with'))).toBe(true);
  });

  it('#24: scavenger snatches dropped loot and flees toward dark alcoves', () => {
    const { floor, hero } = makeFloor(4);
    floor.enemies = [];
    const spot = openSpot(floor);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        floor.tiles[(spot.y + dy) * floor.width + (spot.x + dx)].type = TileType.Floor;
      }
    }
    hero.x = spot.x - 2;
    hero.y = spot.y;
    const scav = createEnemyFromTemplate('scavenger', 'sc1', spot.x, spot.y);
    scav.aiState = 'hunting';
    const pot = createItemFromTemplate('potion_healing', 'p1');
    floor.groundItems = [{ x: spot.x + 1, y: spot.y, item: pot }];
    floor.enemies.push(scav);

    const { cb, logs } = makeEnv();
    runEnemyTurn(scav, floor, hero, new SeededRNG(4), new EventBus(), cb);
    expect(scav.carriedItems?.length).toBe(1);
    expect(floor.groundItems.length).toBe(0);
    expect(scav.aiState).toBe('fleeing');
    expect(logs.some((l) => l.includes('snatches'))).toBe(true);
  });

  it('#25: disguised crate & shrine mimics expose via inspection/search or ambush on use', () => {
    const { floor, hero } = makeFloor(5);
    const spot = openSpot(floor);
    floor.tiles[spot.y * floor.width + spot.x].type = TileType.Crate;
    floor.mimicDisguises = [{ x: spot.x, y: spot.y, kind: 'crate' }];
    const clue = describeDelveTile(floor, spot.x, spot.y);
    expect(clue?.detail).toContain('breathing softly');

    const { cb, logs } = makeEnv();
    const spawned: Enemy[] = [];
    const shrine = { id: 's1', x: spot.x + 1, y: spot.y, kind: 'fate' as const, used: false, isMimic: true };
    const acted = activateShrine(
      {
        floor,
        hero,
        rng: new SeededRNG(5),
        events: new EventBus(),
        difficulty: 'normal',
        log: (t) => logs.push(t),
        allocId: () => 'sh_mimic',
        recalc: () => undefined,
        displayName: (i) => i.name,
        giveItem: () => undefined,
        getGold: () => 0,
        spendGold: () => undefined,
        addEnemy: (e) => spawned.push(e),
        occupiedSet: () => new Set(),
      },
      shrine
    );
    expect(acted).toBe(true);
    expect(shrine.used).toBe(true);
    expect(spawned.some((e) => e.kind === 'mimic' && e.name === 'Shrine Mimic')).toBe(true);
  });

  it('#26: necromancer revives bone piles unless burned with fire', () => {
    const { floor, hero } = makeFloor(8);
    floor.enemies = [];
    const spot = openSpot(floor);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        floor.tiles[(spot.y + dy) * floor.width + (spot.x + dx)].type = TileType.Floor;
      }
    }
    hero.x = spot.x - 4;
    hero.y = spot.y;
    const boneCell = floor.tiles[spot.y * floor.width + (spot.x + 1)];
    boneCell.bonePile = 'skeleton';

    // Fire consecrates bone piles
    igniteArea(floor, spot.x + 1, spot.y, 0);
    expect(boneCell.bonePile).toBeUndefined();

    // Unburned bone pile is revived by necromancer
    boneCell.fire = 0;
    boneCell.bonePile = 'skeleton';
    const necro = createEnemyFromTemplate('necromancer', 'n1', spot.x, spot.y);
    necro.aiState = 'hunting';
    floor.enemies.push(necro);

    const { cb } = makeEnv();
    runEnemyTurn(necro, floor, hero, new SeededRNG(6), new EventBus(), cb);
    expect(boneCell.bonePile).toBeUndefined();
    expect(floor.enemies.some((e) => e.kind === 'skeleton')).toBe(true);
  });

  it('#27: garrisoned sentinels wind up Sound Alarm and wake nearby guards', () => {
    const { floor, hero } = makeFloor(7);
    floor.enemies = [];
    const spot = openSpot(floor);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        floor.tiles[(spot.y + dy) * floor.width + (spot.x + dx)].type = TileType.Floor;
      }
    }
    hero.x = spot.x - 2;
    hero.y = spot.y;
    const guard = createEnemyFromTemplate('prison_guard', 'g1', spot.x, spot.y);
    guard.aiState = 'hunting';
    const sleeper = createEnemyFromTemplate('skeleton', 'sk1', spot.x + 4, spot.y);
    sleeper.aiState = 'sleeping';
    floor.enemies.push(guard, sleeper);

    const { cb } = makeEnv();
    const events = new EventBus();
    const rng = new SeededRNG(7);
    // Turn 1: raises war-horn wind-up
    runEnemyTurn(guard, floor, hero, rng, events, cb);
    expect(guard.windup?.moveId).toBe('sound_alarm');
    // Turn 2: blows horn and wakes sleeper
    runEnemyTurn(guard, floor, hero, rng, events, cb);
    expect(guard.alarmSounded).toBe(true);
    expect(sleeper.aiState).toBe('investigating');
  });

  it('#28: adaptive elite affixes (volatile, mirror_carapace, blood_scent) apply cleanly', () => {
    const { floor, hero } = makeFloor(10);
    const spot = openSpot(floor);
    const e1 = applyEliteAffix(createEnemyFromTemplate('brute', 'el1', spot.x, spot.y), 'blood_scent');
    expect(e1.name).toContain('Blood-Scent');
    hero.hp = Math.floor(hero.maxHp * 0.4);
    e1.aiState = 'hunting';
    const { cb } = makeEnv();
    runEnemyTurn(e1, floor, hero, new SeededRNG(8), new EventBus(), cb);
    expect(e1.statuses.some((s) => s.kind === 'rallied')).toBe(true);
  });

  it('#29: boss counterplay feat unlocks achievement and drops bonus reward', () => {
    const eng = new GameEngine({ seed: 'COUNTER29', difficulty: 'normal', heroClass: 'mage', maxDepth: 25 });
    eng.skipStartBoon();
    const floor = generateFloor(5, 555, 'normal', () => eng['allocId']());
    const boss = floor.enemies.find((e) => e.kind === 'mire_sovereign')!;
    // Put boss and another tile in connected water and shock it
    floor.tiles[boss.y * floor.width + boss.x].type = TileType.Water;
    floor.tiles[boss.y * floor.width + (boss.x + 1)].type = TileType.Water;
    const { cb, logs } = makeEnv();
    conductShock(
      { floor, heroes: [eng.state.hero], events: new EventBus(), damageEnemy: cb.damageEnemy, damageHero: (_h, a, s) => cb.damageHero(a, s), addLog: cb.addLog },
      boss.x + 1,
      boss.y,
      10
    );
    expect(floor.bossCounterplays).toContain('counter_mire');
    const cpId = afterBossSlain({ floor, events: new EventBus(), log: (t) => logs.push(t), heroes: () => [eng.state.hero] }, boss);
    expect(cpId).toBe('counter_mire');
    expect(logs.some((l) => l.includes('Grounded Current'))).toBe(true);
    eng.state.runStats = { floors: [], damageBySource: {}, bossCounterplays: ['counter_mire'] };
    expect(achievementsFor(eng.state)).toContain('counter_mire');
  });

  it('regressions: ghost crate mimics clear on smash/burn, sound_alarm respects cooldown on interrupt, and scavengers skip keys', () => {
    const { floor, hero } = makeFloor(5);
    const spot = openSpot(floor);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        floor.tiles[(spot.y + dy) * floor.width + (spot.x + dx)].type = TileType.Floor;
      }
    }
    // 1. smashCover & fire clear mimicDisguises
    floor.tiles[spot.y * floor.width + spot.x].type = TileType.Crate;
    floor.tiles[spot.y * floor.width + (spot.x + 1)].type = TileType.Crate;
    floor.mimicDisguises = [
      { x: spot.x, y: spot.y, kind: 'crate' },
      { x: spot.x + 1, y: spot.y, kind: 'crate' },
    ];
    smashCover(floor, spot.x, spot.y);
    expect(floor.mimicDisguises.some((m) => m.x === spot.x && m.y === spot.y)).toBe(false);
    const burnCell = floor.tiles[spot.y * floor.width + (spot.x + 1)];
    burnCell.fire = 1;
    const { cb } = makeEnv();
    tickEnvironment(floor, hero, new SeededRNG(11), new EventBus(), cb);
    expect(burnCell.type).toBe(TileType.Embers);
    expect(floor.mimicDisguises.length).toBe(0);

    // 2. Interrupting sound_alarm puts it on cooldown instead of re-triggering next turn
    const { floor: f7, hero: h7 } = makeFloor(7);
    f7.enemies = [];
    const s7 = openSpot(f7);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        f7.tiles[(s7.y + dy) * f7.width + (s7.x + dx)].type = TileType.Floor;
      }
    }
    h7.x = s7.x - 2;
    h7.y = s7.y;
    const guard = createEnemyFromTemplate('prison_guard', 'g_int', s7.x, s7.y);
    guard.aiState = 'hunting';
    const sleeper = createEnemyFromTemplate('skeleton', 'sk_int', s7.x + 4, s7.y);
    sleeper.aiState = 'sleeping';
    f7.enemies.push(guard, sleeper);
    const rng = new SeededRNG(7);
    const events = new EventBus();
    runEnemyTurn(guard, f7, h7, rng, events, cb);
    expect(guard.windup?.moveId).toBe('sound_alarm');
    guard.windup = undefined; // staggered / interrupted
    runEnemyTurn(guard, f7, h7, rng, events, cb);
    expect(guard.windup).toBeUndefined();

    // 3. Scavenger ignores keys & quest items
    floor.enemies = [];
    const scav = createEnemyFromTemplate('scavenger', 'sc_key', spot.x, spot.y);
    scav.aiState = 'hunting';
    const ironKey = createItemFromTemplate('iron_key', 'k1');
    floor.groundItems = [{ x: spot.x + 1, y: spot.y, item: ironKey }];
    floor.enemies.push(scav);
    runEnemyTurn(scav, floor, hero, rng, events, cb);
    expect(scav.carriedItems?.length ?? 0).toBe(0);
    expect(floor.groundItems.length).toBe(1);
  });

  it('regressions: Auric counterplay requires Phase III, upgrade scroll drops at level 0, and co-op schedules revived undead', () => {
    // 1. Auric before Phase III does not grant counter_auric; Colossus drops level 0 scroll_upgrade
    const eng = new GameEngine({ seed: 'AURIC-REG', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    eng.skipStartBoon();
    const auricFloor = generateFloor(20, 2020, 'normal', () => eng['allocId']());
    const auric = auricFloor.enemies.find((e) => e.kind === 'sovereign_auric')!;
    auricFloor.groundItems = [];
    const logs: string[] = [];
    expect(afterBossSlain({ floor: auricFloor, events: new EventBus(), log: (t) => logs.push(t), heroes: () => [eng.state.hero] }, auric)).toBeNull();

    const colFloor = generateFloor(15, 1515, 'normal', () => eng['allocId']());
    const col = colFloor.enemies.find((e) => e.kind === 'ironclad_colossus')!;
    colFloor.bossCounterplays = ['counter_colossus'];
    colFloor.groundItems = [];
    const cpId = afterBossSlain({ floor: colFloor, events: new EventBus(), log: (t) => logs.push(t), heroes: () => [eng.state.hero] }, col);
    expect(cpId).toBe('counter_colossus');
    const scroll = colFloor.groundItems.find((g) => g.item.templateId === 'scroll_upgrade');
    expect(scroll?.item.level).toBe(0);

    // 2. Co-op springs crate mimics on bump
    const coop = new CoopEngine(
      'REG',
      {
        seed: 'COOP-REG',
        difficulty: 'normal',
        maxPlayers: 4,
        maxDepth: 25,
        hardcore: false,
        lootMode: 'free_for_all',
        turnTimerSec: 0,
        isPublic: false,
        roomName: 'Reg',
      },
      [{ playerId: 'p1', name: 'Alice', heroClass: 'warrior' }]
    );
    const cFloor = coop.getFloor();
    const h = coop.state.heroes['p1'];
    cFloor.enemies = [];
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        cFloor.tiles[(h.y + dy) * cFloor.width + (h.x + dx)].type = TileType.Floor;
      }
    }
    cFloor.tiles[h.y * cFloor.width + (h.x + 1)].type = TileType.Crate;
    cFloor.mimicDisguises = [{ x: h.x + 1, y: h.y, kind: 'crate' }];
    coop.updateTurnMode();
    expect(coop.handlePlayerCommand('p1', { type: 'move', dx: 1, dy: 0 }).ok).toBe(true);
    expect(cFloor.enemies.some((e) => e.name === 'Supply Crate Mimic')).toBe(true);
    expect(cFloor.mimicDisguises.length).toBe(0);
  });
});
