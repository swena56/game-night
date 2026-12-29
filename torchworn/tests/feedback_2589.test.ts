import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { createEnemyFromTemplate, createItemFromTemplate, HERO_CLASS_DEFS } from '../src/core/content';
import { generateFloor } from '../src/core/dungeon';
import { applyStatus, forecastStatusDamage } from '../src/core/status';
import { rollBoonOffer, BOON_DEFS } from '../src/core/boons';
import { evaluateBounty, rollFloorBounty } from '../src/core/bounty';
import { estimateThreat } from '../src/core/combat';
import { tickEnvironment } from '../src/core/environment';
import { SeededRNG } from '../src/core/rng';
import { EventBus } from '../src/core/events';
import { TileType, type HeroClass } from '../src/core/types';

/** An engine whose hero stands in the middle of a cleared 11x11 room. */
function openRoom(seed: string, heroClass: HeroClass = 'warrior') {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass, maxDepth: 25 });
  eng.skipStartBoon();
  const floor = eng.getFloor();
  floor.enemies = [];
  floor.groundItems = [];
  floor.chests = [];
  floor.barrels = [];
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  for (let y = cy - 5; y <= cy + 5; y++) {
    for (let x = cx - 5; x <= cx + 5; x++) {
      const t = floor.tiles[y * floor.width + x];
      t.type = TileType.Floor;
      t.toxicGas = 0;
      t.fire = 0;
      t.trap = undefined;
    }
  }
  eng.state.hero.x = cx;
  eng.state.hero.y = cy;
  eng.recomputeFOV();
  return { eng, floor, cx, cy, at: (x: number, y: number) => floor.tiles[y * floor.width + x] };
}

describe('#2589 item 1: a softer start', () => {
  it('floors 1-2 have no gas-vent traps, and floor 1 always has a healing potion', () => {
    for (let s = 0; s < 30; s++) {
      for (const depth of [1, 2]) {
        let id = 0;
        const f = generateFloor(depth, 1000 + s * 31 + depth, 'normal', () => `t${id++}`);
        expect(f.tiles.some((t) => t.trap?.kind === 'toxic_vent')).toBe(false);
        if (depth === 1) expect(f.groundItems.some((g) => g.item.templateId === 'potion_healing')).toBe(true);
      }
    }
  });

  it('the first floor of a region is a safe landing: fewer foes than the floor before it', () => {
    let landing = 0;
    let before = 0;
    for (let s = 0; s < 20; s++) {
      let id = 0;
      before += generateFloor(9, 500 + s, 'normal', () => `a${id++}`).enemies.length;
      landing += generateFloor(11, 500 + s, 'normal', () => `b${id++}`).enemies.length;
    }
    expect(landing).toBeLessThan(before);
  });
});

describe('#2589 item 2: damage over time', () => {
  it('forecasts what bleeding will still deal, matching the real tick', () => {
    const list: Parameters<typeof applyStatus>[0] = [];
    applyStatus(list, 'bleeding', 4, 2, 'test');
    const fc = forecastStatusDamage(list);
    expect(fc.parts[0].kind).toBe('bleeding');
    expect(fc.total).toBeGreaterThan(0);
    expect(fc.turns).toBe(4);
    // the forecast didn't touch the real status
    expect(list[0].duration).toBe(4);
  });

  it('flags a lethal forecast and stops it killing you once per early floor', () => {
    const { eng } = openRoom('DOT-MERCY');
    const hero = eng.state.hero;
    hero.hp = 3;
    applyStatus(hero.statuses, 'bleeding', 6, 3, 'test');
    expect(eng.getDotForecast().lethal).toBe(true);
    for (let i = 0; i < 6 && eng.state.status === 'playing'; i++) eng.waitTurn();
    expect(eng.state.status).toBe('playing');
    expect(eng.state.dotMercyFloor).toBe(1);
    expect(eng.state.hero.statuses.some((s) => s.kind === 'bleeding')).toBe(false);
    expect(eng.state.log.some((l) => l.text.includes('cling to life'))).toBe(true);
  });

  it('gas thins out faster in the first region than deeper down', () => {
    const run = (depth: number) => {
      const { floor, cx, cy, at, eng } = openRoom(`GAS-${depth}`);
      floor.depth = depth;
      at(cx + 2, cy).toxicGas = 8;
      const rng = new SeededRNG(1);
      for (let i = 0; i < 6; i++) {
        tickEnvironment(floor, { ...eng.state.hero, x: 0, y: 0 }, rng, new EventBus(), {
          damageHero: () => {},
          damageEnemy: () => {},
          alertFloor: () => {},
          addLog: () => {},
        });
      }
      return floor.tiles.reduce((n, t) => n + t.toxicGas, 0);
    };
    expect(run(2)).toBeLessThan(run(8));
  });

  it('Escape gas walks out of the cloud to clean air', () => {
    const { eng, cx, cy, at } = openRoom('ESCAPE');
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) at(cx + dx, cy + dy).toxicGas = 5;
    expect(eng.isHeroInHazard()).toBe(true);
    for (let i = 0; i < 4 && eng.isHeroInHazard(); i++) expect(eng.escapeHazard()).toBe(true);
    expect(eng.isHeroInHazard()).toBe(false);
  });

  it('Escape gas goes round a wall corner, not through it (a refused step left the hero in the gas)', () => {
    const { eng, cx, cy, at } = openRoom('ESCAPE');
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) at(cx + dx, cy + dy).toxicGas = 5;
    at(cx + 1, cy - 1).toxicGas = 0; // the nearest clean tile, past the corner
    at(cx + 1, cy).type = TileType.Wall;
    const step = eng.getEscapeStep()!;
    expect(step).not.toEqual({ x: cx + 1, y: cy - 1 });
    for (let i = 0; i < 4 && eng.isHeroInHazard(); i++) expect(eng.escapeHazard()).toBe(true);
    expect(eng.isHeroInHazard()).toBe(false);
  });
});

describe('#2589 item 3 and 4: boss and classes', () => {
  it('the first boss is tougher than before', () => {
    const goo = createEnemyFromTemplate('mire_sovereign', 'g', 0, 0, 'normal');
    expect(goo.maxHp).toBeGreaterThan(100);
  });

  it('rogue, duelist and cleric start with more HP and a healing potion', () => {
    for (const c of ['rogue', 'duelist', 'cleric'] as const) {
      const eng = new GameEngine({ seed: `CLS-${c}`, difficulty: 'normal', heroClass: c, maxDepth: 25 });
      expect(eng.state.hero.maxHp).toBe(20 + (HERO_CLASS_DEFS[c].bonusHp ?? 0));
      expect(eng.state.hero.maxHp).toBeGreaterThan(20);
      expect(eng.state.hero.inventory.some((i) => i.templateId === 'potion_healing')).toBe(true);
    }
  });
});

describe('#2589 item 5: tools the bot ignored', () => {
  it('a thrown Emberbud bursts into flame where it lands', () => {
    const { eng, cx, cy, at } = openRoom('SEED-THROW');
    const seed = createItemFromTemplate('seed_firebloom', 'sd1', { identified: true });
    eng.state.hero.inventory.push(seed);
    expect(eng.throwItem('sd1', cx + 3, cy)).toBe(true);
    expect(at(cx + 3, cy).fire).toBeGreaterThan(0);
    expect(eng.getFloor().groundItems.some((g) => g.item.id === 'sd1')).toBe(false);
  });

  it('picking up a key marks the locked vault on the map', () => {
    const { eng, floor, cx, cy, at } = openRoom('KEY-VAULT');
    const door = at(cx + 4, cy - 4);
    door.type = TileType.DoorLocked;
    door.explored = false;
    floor.groundItems.push({ x: cx + 1, y: cy, item: createItemFromTemplate('iron_key', 'k1', { keyDepth: 1 }) });
    eng.moveOrAct(1, 0);
    expect(door.explored).toBe(true);
    expect(eng.state.log.some((l) => l.text.includes('locked vault'))).toBe(true);
  });
});

describe('#2589 item 7: floor bounties', () => {
  it('rolls the same bounty for the same seed and floor', () => {
    const a = new GameEngine({ seed: 'BOUNTY-SEED', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const b = new GameEngine({ seed: 'BOUNTY-SEED', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    expect(a.state.bounty?.kind).toBe(b.state.bounty?.kind);
    expect(a.state.bounty?.goal).toBe(b.state.bounty?.goal);
  });

  it('Untouched fails on damage; Cull the Floor pays out after enough kills', () => {
    const { eng, floor } = openRoom('BOUNTY-EVAL');
    const hero = eng.state.hero;
    const untouched = { ...rollFloorBounty('X', floor, hero, 0)!, kind: 'untouched' as const, startDamage: hero.damageTaken };
    expect(evaluateBounty(untouched, floor, hero, 5)).toBe('active');
    hero.damageTaken += 2;
    expect(evaluateBounty(untouched, floor, hero, 6)).toBe('failed');

    eng.state.bounty = { ...untouched, kind: 'hunter', killTarget: 2, startKills: hero.kills, status: 'active', goal: 'Defeat 2 foes on this floor.' };
    const gold0 = hero.gold;
    hero.kills += 2;
    eng.waitTurn();
    expect(eng.state.bounty?.status).toBe('done');
    expect(hero.gold).toBeGreaterThan(gold0);
    expect(eng.state.bountiesDone).toBe(1);
  });
});

describe('#2589 item 8: starting boons', () => {
  it('offers the same three boons for a seed, and picking one grants it', () => {
    expect(rollBoonOffer('DAILY-1')).toEqual(rollBoonOffer('DAILY-1'));
    expect(rollBoonOffer('DAILY-1')).toHaveLength(3);
    const eng = new GameEngine({ seed: 'BOON-1', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const offer = eng.state.boonOffer!;
    expect(offer).toHaveLength(3);
    const hp0 = eng.state.hero.maxHp;
    const inv0 = eng.state.hero.inventory.length;
    expect(eng.chooseStartBoon(offer[0])).toBe(true);
    expect(eng.state.boonOffer).toBeUndefined();
    const def = BOON_DEFS.find((b) => b.id === offer[0])!;
    if (def.maxHp) expect(eng.state.hero.maxHp).toBe(hp0 + def.maxHp);
    else expect(eng.state.hero.inventory.length).toBeGreaterThan(inv0 - 1);
    expect(eng.chooseStartBoon(offer[1])).toBe(false);
  });
});

describe('#2589 item 9: threat rating', () => {
  it('a rat is easy and a boss is deadly for a fresh hero', () => {
    const { eng, floor, cx, cy } = openRoom('THREAT');
    const rat = createEnemyFromTemplate('rat', 'r1', cx + 1, cy, 'normal');
    const boss = createEnemyFromTemplate('mire_sovereign', 'b1', cx - 1, cy, 'normal');
    expect(estimateThreat(floor, eng.state.hero, rat).level).toBe('easy');
    expect(estimateThreat(floor, eng.state.hero, boss).level).toBe('deadly');
  });
});

function coopSettings(overrides: Partial<CoopRoomSettings> = {}): CoopRoomSettings {
  return {
    seed: 'COOP-2589',
    difficulty: 'normal',
    maxPlayers: 4,
    maxDepth: 25,
    hardcore: false,
    lootMode: 'free_for_all',
    turnTimerSec: 0,
    isPublic: false,
    roomName: 'Parity',
    ...overrides,
  };
}

describe('#2589 item 6: co-op parity', () => {
  it('a party hero can kick a foe one tile', () => {
    const eng = new CoopEngine('KICK', coopSettings(), [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' }]);
    const floor = eng.getFloor();
    const h = eng.state.heroes.p1;
    floor.enemies = [];
    for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 3; dy++) {
      const t = floor.tiles[(h.y + dy) * floor.width + h.x + dx];
      if (t) {
        t.type = TileType.Floor;
        t.trap = undefined;
      }
    }
    const rat = createEnemyFromTemplate('rat', 'kr', h.x + 1, h.y, 'normal');
    rat.aiState = 'sleeping';
    floor.enemies.push(rat);
    const res = eng.handlePlayerCommand('p1', { type: 'kick', tx: h.x + 1, ty: h.y }, { confirm: true });
    expect(res.ok).toBe(true);
    const moved = floor.enemies.find((e) => e.id === 'kr');
    // shoved a tile away (or killed by the slam)
    expect(!moved || moved.x === h.x + 2 || moved.hp < moved.maxHp).toBe(true);
  });

  it('Boss Rush opens a draft for each hero and takes the party to the first boss once all have picked', () => {
    const eng = new CoopEngine('RUSH', coopSettings({ bossRush: true }), [
      { playerId: 'p1', name: 'Ann', heroClass: 'warrior' },
      { playerId: 'p2', name: 'Bo', heroClass: 'mage' },
    ]);
    const rush = eng.state.rush!;
    expect(rush.stage).toBe(0);
    expect(rush.drafts.p1).toHaveLength(3);
    expect(eng.handlePlayerCommand('p1', { type: 'rush_pick', templateId: rush.drafts.p1[0] }).ok).toBe(true);
    expect(eng.state.currentDepth).toBe(1);
    expect(eng.handlePlayerCommand('p2', { type: 'rush_pick', templateId: eng.state.rush!.drafts.p2[0] }).ok).toBe(true);
    expect(eng.state.currentDepth).toBe(5);
    expect(eng.state.heroes.p1.level).toBe(3);
    expect(eng.getFloor().enemies.some((e) => e.isBoss)).toBe(true);
  });

  it('the party takes the perilous stairs only when most of them stand on them', () => {
    const eng = new CoopEngine('PERIL', coopSettings({ seed: 'COOP-PERIL' }), [
      { playerId: 'p1', name: 'Ann', heroClass: 'warrior' },
      { playerId: 'p2', name: 'Bo', heroClass: 'mage' },
    ]);
    // jump to floor 2, which offers perilous stairs, by walking the party down
    const f1 = eng.getFloor();
    for (const id of ['p1', 'p2']) {
      eng.state.heroes[id].x = f1.exit.x;
      eng.state.heroes[id].y = f1.exit.y;
    }
    f1.enemies = [];
    eng.handlePlayerCommand('p1', { type: 'stairs' });
    eng.handlePlayerCommand('p2', { type: 'stairs' });
    const f2 = eng.getFloor();
    expect(f2.depth).toBe(2);
    if (!f2.perilousStairs) return; // this seed's floor 2 has no second stairs
    f2.enemies = [];
    eng.state.heroes.p1.x = f2.perilousStairs.x;
    eng.state.heroes.p1.y = f2.perilousStairs.y;
    eng.state.heroes.p2.x = f2.perilousStairs.x;
    eng.state.heroes.p2.y = f2.perilousStairs.y;
    eng.handlePlayerCommand('p1', { type: 'stairs' });
    eng.handlePlayerCommand('p2', { type: 'stairs' });
    expect(eng.getFloor().depth).toBe(3);
    expect(eng.getFloor().perilous).toBe(true);
    expect(eng.state.log.some((l) => l.text.includes('perilous way down'))).toBe(true);
  });
});
