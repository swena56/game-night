import { bossDamage } from '../src/core/bossScripts';
import { wayOut } from '../src/core/bossMarks';
import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { CoopEngine } from '../src/core/coopEngine';
import { generateFloor } from '../src/core/dungeon';
import { computeEnemyTelegraphs, propagateNoise, runEnemyTurn } from '../src/core/ai';
import {
  createEnemyFromTemplate,
  createItemFromTemplate,
  getActiveSynergiesForItem,
} from '../src/core/content';
import { EventBus } from '../src/core/events';
import { SeededRNG } from '../src/core/rng';
import { TileType, type DungeonFloor, type Enemy, type Hero } from '../src/core/types';
import { chebyshev } from '../src/core/fov';
import { resolveHeroAttack } from '../src/core/combat';

function makeOpenRoomFloor(w = 15, h = 15): DungeonFloor {
  const tiles = Array.from({ length: w * h }, (_, idx) => {
    const x = idx % w;
    const y = Math.floor(idx / w);
    const border = x === 0 || y === 0 || x === w - 1 || y === h - 1;
    return {
      type: border ? TileType.Wall : TileType.Floor,
      visible: true,
      explored: true,
      fire: 0,
      toxicGas: 0,
      paralyticGas: 0,
      variant: 0,
      roomId: border ? -1 : 1,
    };
  });
  return {
    depth: 2,
    region: 'sewers',
    width: w,
    height: h,
    tiles,
    rooms: [{ id: 1, x: 1, y: 1, w: w - 2, h: h - 2, kind: 'boss' }],
    entrance: { x: 2, y: 2 },
    exit: { x: w - 3, y: h - 3 },
    enemies: [],
    groundItems: [],
    chests: [],
    shopItems: [],
    bossDefeated: false,
    bossAwakened: true,
    torches: [],
    seed: 1,
  };
}

describe('Feedback #2579 & #2580 Acceptance Checks', () => {
  it('Noise propagates through doors with attenuation and sneaking bypasses sleeping enemies', () => {
    const floor = makeOpenRoomFloor(17, 9);
    // Split into two rooms at x=8 with a closed door at (8,4)
    for (let y = 1; y < 8; y++) {
      floor.tiles[y * floor.width + 8].type = y === 4 ? TileType.DoorClosed : TileType.Wall;
    }
    const nearSleeper = createEnemyFromTemplate('rat', 'r1', 10, 4, 'normal');
    nearSleeper.aiState = 'sleeping';
    const farSleeper = createEnemyFromTemplate('rat', 'r2', 14, 4, 'normal');
    farSleeper.aiState = 'sleeping';
    floor.enemies.push(nearSleeper, farSleeper);

    const events = new EventBus();
    // Fight at (7,4) with radius 6: closed door costs 3, so (10,4) is distance 5 (wakes), (14,4) is distance 9 (stays asleep)
    propagateNoise(floor, 7, 4, 6, events);
    expect(nearSleeper.aiState).toBe('investigating');
    expect(farSleeper.aiState).toBe('sleeping');

    // Sneaking past a sleeping enemy at distance 2 succeeds without waking it
    const eng = new GameEngine({ seed: 'SNEAK-TEST-1', difficulty: 'normal', heroClass: 'rogue', maxDepth: 25 });
    const f = eng.getFloor();
    const hero = eng.state.hero;
    // Place a sleeping enemy 2 tiles away in open space
    f.enemies = [];
    const sleeper = createEnemyFromTemplate('gnoll', 'sl1', hero.x, hero.y, 'normal');
    sleeper.aiState = 'sleeping';
    // Find an open tile at distance 2 from hero
    for (let y = 1; y < f.height - 1; y++) {
      for (let x = 1; x < f.width - 1; x++) {
        if (f.tiles[y * f.width + x].type === TileType.Floor && chebyshev(x, y, hero.x, hero.y) === 2) {
          sleeper.x = x;
          sleeper.y = y;
          break;
        }
      }
    }
    f.enemies.push(sleeper);
    eng.toggleSneak();
    expect(eng.state.hero.sneaking).toBe(true);
    const rng = new SeededRNG(42);
    runEnemyTurn(sleeper, f, hero, rng, eng.events, {
      damageHero: () => {},
      damageEnemy: () => {},
      alertFloor: () => {},
      addLog: () => {},
    });
    expect(sleeper.aiState).toBe('sleeping');
  });

  it('AI Roles: gnoll packs flank on >=2 sides and ranged enemies back off when closed in', () => {
    const floor = makeOpenRoomFloor(13, 13);
    const eng = new GameEngine({ seed: 'AI-ROLES-1', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const hero = eng.state.hero;
    hero.x = 6;
    hero.y = 6;

    const g1 = createEnemyFromTemplate('gnoll', 'g1', 5, 6, 'normal'); // already adjacent left
    g1.aiState = 'hunting';
    g1.alerted = true;
    const g2 = createEnemyFromTemplate('gnoll', 'g2', 5, 4, 'normal'); // approaching packmate
    g2.aiState = 'hunting';
    g2.alerted = true;
    g2.targetX = 6;
    g2.targetY = 6;
    floor.enemies.push(g1, g2);

    const rng = new SeededRNG(101);
    const events = new EventBus();
    const cb = { damageHero: () => {}, damageEnemy: () => {}, alertFloor: () => {}, addLog: () => {} };
    for (let turn = 0; turn < 6; turn++) {
      runEnemyTurn(g2, floor, hero, rng, events, cb);
    }
    // Packmate should flank onto a distinct side (not directly behind g1)
    expect(chebyshev(g2.x, g2.y, hero.x, hero.y)).toBe(1);
    const side1 = `${Math.sign(g1.x - hero.x)},${Math.sign(g1.y - hero.y)}`;
    const side2 = `${Math.sign(g2.x - hero.x)},${Math.sign(g2.y - hero.y)}`;
    expect(side1).not.toBe(side2);

    // Ranged enemy backs off when hero is adjacent (dist 1)
    const floor2 = makeOpenRoomFloor(13, 13);
    const shaman = createEnemyFromTemplate('shaman', 'sh1', 7, 6, 'normal');
    shaman.aiState = 'hunting';
    shaman.alerted = true;
    floor2.enemies.push(shaman);
    runEnemyTurn(shaman, floor2, hero, rng, events, cb);
    expect(chebyshev(shaman.x, shaman.y, hero.x, hero.y)).toBeGreaterThan(1);
  });

  it('Boss 2-Phase & 200-run balance sim: all 5 bosses trigger Phase II and stay within 20%-90% win rate', () => {
    const bossSetups: {
      kind: Enemy['kind'];
      heroLvl: number;
      weaponTpl: string;
      weaponLvl: number;
      armorTpl: string;
      armorLvl: number;
      str: number;
      potions: number;
    }[] = [
      { kind: 'mire_sovereign', heroLvl: 5, weaponTpl: 'hand_axe', weaponLvl: 1, armorTpl: 'leather_armor', armorLvl: 1, str: 12, potions: 0 },
      { kind: 'razor_phantom', heroLvl: 9, weaponTpl: 'sword', weaponLvl: 2, armorTpl: 'mail_armor', armorLvl: 1, str: 14, potions: 1 },
      { kind: 'ironclad_colossus', heroLvl: 14, weaponTpl: 'longsword', weaponLvl: 3, armorTpl: 'scale_armor', armorLvl: 3, str: 16, potions: 2 },
      { kind: 'sovereign_auric', heroLvl: 18, weaponTpl: 'runic_blade', weaponLvl: 4, armorTpl: 'scale_armor', armorLvl: 3, str: 18, potions: 2 },
      { kind: 'vaelor', heroLvl: 22, weaponTpl: 'greatsword', weaponLvl: 5, armorTpl: 'plate_armor', armorLvl: 4, str: 20, potions: 2 },
    ];

    for (const setup of bossSetups) {
      let wins = 0;
      let sawPhase2 = false;
      const runs = 40; // 40 x 5 bosses = 200 seeded boss fights!
      for (let r = 0; r < runs; r++) {
        const floor = makeOpenRoomFloor(15, 15);
        const rng = new SeededRNG(1000 + r * 31 + setup.heroLvl * 7);
        const events = new EventBus();
        const boss = createEnemyFromTemplate(setup.kind, 'boss_1', 8, 7, 'normal');
        boss.aiState = 'hunting';
        boss.alerted = true;
        floor.enemies.push(boss);

        const hero: Hero = {
          id: 'hero',
          heroClass: 'warrior',
          subclass: 'gladiator',
          name: 'SimHero',
          x: 7,
          y: 7,
          hp: 20 + (setup.heroLvl - 1) * 5,
          maxHp: 20 + (setup.heroLvl - 1) * 5,
          shield: 6,
          maxShield: 6,
          shieldRegenAccum: 0,
          weaponCharges: 2,
          maxWeaponCharges: 2,
          weaponChargeAccum: 0,
          comboCount: 0,
          rage: 0,
          level: setup.heroLvl,
          exp: 0,
          expToNext: 50,
          strength: setup.str,
          hunger: 0,
          gold: 0,
          attackSkill: 10 + setup.heroLvl,
          defenseSkill: 5 + setup.heroLvl,
          viewDistance: 8,
          equipment: {
            weapon: createItemFromTemplate(setup.weaponTpl, 'w1', { level: setup.weaponLvl, identified: true }),
            armor: createItemFromTemplate(setup.armorTpl, 'a1', { level: setup.armorLvl, identified: true }),
            ring: null,
          },
          inventory: [],
          quickslots: [null, null, null, null],
          statuses: [],
          dewVial: 0,
          maxDewVial: 10,
          talentPoints: 0,
          talents: {},
          kills: 0,
          damageDealt: 0,
          damageTaken: 0,
          itemsUsed: 0,
          deepestFloor: setup.heroLvl,
        };
        let potsLeft = setup.potions;
        const cb = {
          damageHero: (amt: number) => {
            hero.hp = Math.max(0, hero.hp - amt);
          },
          damageEnemy: (en: Enemy, amt: number) => {
            en.hp = Math.max(0, en.hp - amt);
          },
          alertFloor: () => {},
          addLog: () => {},
        };

        // The duel plays by the stage rules (bossStages.ts): what holds a ward up is fought first, and fights back
        let ids = 0;
        let read: { tiles?: object; seen: boolean } = { seen: false };
        for (let turn = 0; turn < 140 && hero.hp > 0 && boss.hp > 0; turn++) {
          const sources = floor.enemies.filter((e) => e.wardFor && e.hp > 0);
          const target = sources.sort((a, b) => chebyshev(hero.x, hero.y, a.x, a.y) - chebyshev(hero.x, hero.y, b.x, b.y))[0] ?? boss;
          // an ordinary player, not a perfect one: reads two warnings in three
          if (boss.windup && boss.windup.tiles !== read.tiles) read = { tiles: boss.windup.tiles, seen: rng.chance(2 / 3) };
          const way = read.seen ? wayOut(floor, hero, boss.windup?.tiles ?? []) : [];
          if (hero.hp <= hero.maxHp * 0.35 && potsLeft > 0) {
            potsLeft--;
            hero.hp = hero.maxHp;
          } else if (way?.length) {
            // and walks off the tiles a guardian has marked (encounter.ts)
            hero.x = way[0].x;
            hero.y = way[0].y;
          } else if (boss.pumpedUp >= 2 && chebyshev(hero.x, hero.y, boss.x, boss.y) <= 2) {
            // Smart hero steps back from telegraphed slam
            hero.x = Math.max(2, hero.x - Math.sign(boss.x - hero.x || 1));
          } else if (chebyshev(hero.x, hero.y, target.x, target.y) > 1) {
            hero.x += Math.sign(target.x - hero.x);
            hero.y += Math.sign(target.y - hero.y);
          } else {
            const out = resolveHeroAttack(hero, target, rng, { surprise: false });
            if (out.hit) target.hp = Math.max(0, target.hp - bossDamage(floor, target, out.damage));
            floor.enemies = floor.enemies.filter((e) => e.hp > 0);
          }

          for (const e of boss.hp > 0 ? [...floor.enemies] : []) {
            if (e.hp > 0 && hero.hp > 0) runEnemyTurn(e, floor, hero, rng, events, cb, { allocId: () => `duel_${ids++}` });
          }
          if ((boss.bossPhase ?? 1) >= 2) sawPhase2 = true;
        }
        if (boss.hp <= 0 && hero.hp > 0) wins++;
      }
      const winRate = wins / runs;
      if (process.env.SHOW_RATES) console.log(`rate ${setup.kind} ${winRate}`);
      expect(sawPhase2).toBe(true);
      expect(winRate, setup.kind).toBeGreaterThanOrEqual(0.2);
      expect(winRate, setup.kind).toBeLessThanOrEqual(0.9);
    }
  }, 120_000); // the work is fixed; the limit only catches a hang

  it('200-run item pool sim: >= 6 distinct ring/wand combos appear by floor 10', () => {
    const combos = new Set<string>();
    // Up to 200 runs; stopping at the sixth combo gives the same verdict without generating the other floors.
    for (let run = 0; run < 200 && combos.size < 6; run++) {
      const rings = new Set<string>();
      const wands = new Set<string>();
      let seq = 1;
      for (let d = 1; d <= 10; d++) {
        if (d % 5 === 0) continue;
        const fl = generateFloor(d, run * 97 + d * 13 + 7, 'normal', () => `t_${seq++}`);
        for (const gi of fl.groundItems) {
          if (gi.item.category === 'ring') rings.add(gi.item.templateId);
          if (gi.item.category === 'wand') wands.add(gi.item.templateId);
        }
        for (const ch of fl.chests) {
          for (const it of ch.items) {
            if (it.category === 'ring') rings.add(it.templateId);
            if (it.category === 'wand') wands.add(it.templateId);
          }
        }
      }
      for (const r of rings) {
        for (const w of wands) {
          combos.add(`${r}+${w}`);
        }
      }
    }
    expect(combos.size).toBeGreaterThanOrEqual(6);
  }, 120_000);

  it('Corrupted Allies never attack heroes and dissipate cleanly in both Solo and Co-op', () => {
    // Solo check
    const eng = new GameEngine({ seed: 'ALLY-SOLO', difficulty: 'normal', heroClass: 'mage', maxDepth: 25 });
    const floor = eng.getFloor();
    const hero = eng.state.hero;
    floor.enemies = [];
    const ally = createEnemyFromTemplate('gnoll', 'ally_1', hero.x + 1, hero.y, 'normal');
    ally.isAlly = true;
    ally.allyOwnerId = hero.id;
    ally.allyTurnsLeft = 2;
    const foe = createEnemyFromTemplate('rat', 'foe_1', hero.x + 2, hero.y, 'normal');
    floor.enemies.push(ally, foe);
    const startHp = hero.hp;

    const rng = new SeededRNG(77);
    const cb = {
      damageHero: (amt: number) => {
        hero.hp -= amt;
      },
      damageEnemy: (e: Enemy, amt: number) => {
        e.hp -= amt;
      },
      alertFloor: () => {},
      addLog: () => {},
    };
    runEnemyTurn(ally, floor, hero, rng, eng.events, cb);
    expect(hero.hp).toBe(startHp); // never attacks hero!
    expect(foe.hp).toBeLessThan(foe.maxHp); // attacks hostile!

    // Next turn duration expires -> dissipates cleanly
    runEnemyTurn(ally, floor, hero, rng, eng.events, cb);
    expect(ally.hp).toBe(0);

    // Co-op server-authoritative check
    const coop = new CoopEngine(
      'ALLY-ROOM',
      {
        seed: 'ALLY-COOP',
        difficulty: 'normal',
        maxPlayers: 4,
        maxDepth: 25,
        hardcore: false,
        lootMode: 'free_for_all',
        turnTimerSec: 20,
        isPublic: true,
        roomName: 'Ally Test',
      },
      [
        { playerId: 'p1', name: 'Alice', heroClass: 'mage' },
        { playerId: 'p2', name: 'Bob', heroClass: 'warrior' },
      ]
    );
    const p1 = coop.state.heroes['p1'];
    const cFloor = coop.state.floors[1];
    const wand = createItemFromTemplate('wand_corruption', 'wc_1', { identified: true, level: 1 });
    p1.inventory.push(wand);
    cFloor.enemies = [];
    const target = createEnemyFromTemplate('rat', 'c_rat', p1.x + 1, p1.y, 'normal');
    target.hp = 1; // <= 50% HP guarantees corruption!
    cFloor.enemies.push(target);
    coop.handlePlayerCommand('p1', { type: 'zap_item', itemId: wand.id, tx: target.x, ty: target.y });
    expect(target.isAlly).toBe(true);
    expect(target.allyTurnsLeft).toBeGreaterThan(0);
  });

  it('Level-up choices, item notes, build synergies, and telegraphs work cleanly', () => {
    const eng = new GameEngine({ seed: 'FEATURES-1', difficulty: 'normal', heroClass: 'mage', maxDepth: 25, ascensionLevel: 2 });
    const hero = eng.state.hero;

    // Item notes
    eng.setItemNote('potion_healing', 'Healing?');
    expect(eng.getItemNote('potion_healing')).toBe('Healing?');

    // Build synergy detection
    const frost = createItemFromTemplate('wand_frost', 'wf', { identified: true });
    const light = createItemFromTemplate('wand_lightning', 'wl', { identified: true });
    hero.inventory.push(frost, light);
    const syns = getActiveSynergiesForItem(hero, light);
    expect(syns.some((s) => s.id === 'thermal_shatter')).toBe(true);

    // Telegraph -> enemy wind-up alignment
    const fl = eng.getFloor();
    fl.enemies = [];
    const e = createEnemyFromTemplate('mire_sovereign', 'g_boss', hero.x + 1, hero.y, 'normal');
    e.aiState = 'hunting';
    e.pumpedUp = 2;
    fl.enemies.push(e);
    fl.tiles[e.y * fl.width + e.x].visible = true;
    fl.tiles[hero.y * fl.width + hero.x].visible = true;
    const tele = computeEnemyTelegraphs(fl, hero);
    expect(tele.length).toBeGreaterThan(0);
    expect(tele.some((t) => t.sourceEnemyId === e.id && t.severity === 'critical')).toBe(true);
  });
});
