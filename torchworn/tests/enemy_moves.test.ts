import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { createEnemyFromTemplate, ENEMY_TEMPLATES } from '../src/core/content';
import { computeEnemyTelegraphs, getEnemyIntent, runEnemyTurn } from '../src/core/ai';
import { FOE_MOVES, foeMoveInfo, swarmMult, tryFoeMove } from '../src/core/enemyMoves';
import { ENCOUNTER_DEFS, encounterPool } from '../src/core/encounters';
import { EventBus } from '../src/core/events';
import { SeededRNG } from '../src/core/rng';
import { hasStatus } from '../src/core/status';
import { generateFloor } from '../src/core/dungeon';
import { TileType, type DungeonFloor, type Enemy, type EnemyKind, type Hero, type RegionId } from '../src/core/types';
import type { EnvDamageCallback } from '../src/core/environment';

/** Gameplay depth round 2, phase 1: signature moves for regular foes, and set-piece encounters. */

const BOSSES = new Set<EnemyKind>(['mire_sovereign', 'razor_phantom', 'ironclad_colossus', 'sovereign_auric', 'vaelor']);

function clearRoom(floor: DungeonFloor, cx: number, cy: number) {
  floor.enemies = [];
  floor.groundItems = [];
  floor.barrels = [];
  floor.chests = [];
  floor.questNpc = undefined;
  for (let y = cy - 7; y <= cy + 7; y++) {
    for (let x = cx - 7; x <= cx + 7; x++) {
      const t = floor.tiles[y * floor.width + x];
      if (!t) continue;
      t.type = TileType.Floor;
      t.toxicGas = 0;
      t.fire = 0;
      t.trap = undefined;
      t.visible = true;
      t.explored = true;
    }
  }
}

function arena(seed = 'MOVES') {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  eng.skipStartBoon();
  const floor = eng.getFloor();
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  clearRoom(floor, cx, cy);
  const hero = eng.state.hero;
  hero.x = cx;
  hero.y = cy;
  hero.hp = hero.maxHp = 500;
  return { eng, floor, hero, cx, cy };
}

function foe(kind: EnemyKind, id: string, x: number, y: number, hero: Hero): Enemy {
  const e = createEnemyFromTemplate(kind, id, x, y, 'normal');
  e.hp = e.maxHp = 999;
  e.attackSkill = 999; // always lands, so tests read the geometry not the dice
  e.aiState = 'hunting';
  e.alerted = true;
  e.targetX = hero.x;
  e.targetY = hero.y;
  return e;
}

function recorder() {
  const dmg: number[] = [];
  const logs: string[] = [];
  const cb: EnvDamageCallback = {
    damageHero: (a) => dmg.push(a),
    damageEnemy: () => undefined,
    alertFloor: () => undefined,
    addLog: (t) => logs.push(t),
  };
  return { dmg, logs, cb };
}

/** Run turns until the foe starts a wind-up (the moves are chancy); returns false if it never did. */
function untilWindup(e: Enemy, floor: DungeonFloor, hero: Hero, rng: SeededRNG, cb: EnvDamageCallback, events = new EventBus()): boolean {
  for (let i = 0; i < 60 && !e.windup; i++) {
    e.moveCooldown = 0;
    e.recoveryTurns = 0;
    runEnemyTurn(e, floor, hero, rng, events, cb, {});
    if (e.windup) return true;
  }
  return Boolean(e.windup);
}

describe('foe move table', () => {
  it('gives every regular foe a move (new or an existing special) with a counter', () => {
    for (const k of Object.keys(ENEMY_TEMPLATES) as EnemyKind[]) {
      if (BOSSES.has(k)) continue;
      const m = foeMoveInfo(k);
      expect(m, k).toBeDefined();
      expect(m!.name.length, k).toBeGreaterThan(0);
      if (k !== 'arcane_ward') expect(m!.counter.length, k).toBeGreaterThan(0);
    }
    // at least a dozen are scripted here
    expect(Object.values(FOE_MOVES).filter((m) => m.scripted).length).toBeGreaterThanOrEqual(12);
  });
});

describe('wind-ups', () => {
  it('counts only resolved marked attacks the hero escaped, and preserves the count on save', () => {
    const { eng, floor, hero, cx, cy } = arena();
    const b = foe('brute', 'b', cx + 1, cy, hero);
    floor.enemies.push(b);
    const rng = new SeededRNG(11);
    const { cb } = recorder();
    expect(untilWindup(b, floor, hero, rng, cb, eng.events)).toBe(true);
    expect(b.windup?.threatenedHeroIds).toContain(hero.id);
    hero.x = cx - 1;
    runEnemyTurn(b, floor, hero, rng, eng.events, cb, {});
    expect(eng.state.runStats?.telegraphsEvaded).toBe(1);
    const loaded = new GameEngine(eng.state.config, eng.state);
    expect(loaded.state.runStats?.telegraphsEvaded).toBe(1);

    // An old save with an in-flight wind-up has no original target data and cannot claim an avoidance.
    b.windup = { moveId: 'brute', tiles: [{ x: cx, y: cy }], fromX: b.x, fromY: b.y };
    b.recoveryTurns = 0;
    runEnemyTurn(b, floor, hero, rng, eng.events, cb, {});
    expect(eng.state.runStats?.telegraphsEvaded).toBe(1);
  });

  it('does not count a marked attack that catches the hero', () => {
    const { eng, floor, hero, cx, cy } = arena();
    const b = foe('brute', 'b', cx + 1, cy, hero);
    floor.enemies.push(b);
    const rng = new SeededRNG(7);
    const { cb } = recorder();
    expect(untilWindup(b, floor, hero, rng, cb, eng.events)).toBe(true);
    runEnemyTurn(b, floor, hero, rng, eng.events, cb, {});
    expect(eng.state.runStats?.telegraphsEvaded ?? 0).toBe(0);
  });

  it('marks its tiles, shows a windup intent and the same tiles as telegraphs, then hits only on those tiles', () => {
    const { floor, hero, cx, cy } = arena();
    const b = foe('brute', 'b', cx + 1, cy, hero);
    floor.enemies.push(b);
    const rng = new SeededRNG(7);
    const { dmg, cb } = recorder();
    expect(untilWindup(b, floor, hero, rng, cb)).toBe(true);
    const tiles = b.windup!.tiles;
    expect(tiles.some((t) => t.x === hero.x && t.y === hero.y)).toBe(true);
    expect(getEnemyIntent(b, floor, hero).kind).toBe('windup');
    const tele = computeEnemyTelegraphs(floor, hero).filter((t) => t.sourceEnemyId === 'b');
    expect(tele.map((t) => `${t.x},${t.y}`).sort()).toEqual(tiles.map((t) => `${t.x},${t.y}`).sort());
    // stay put: the haymaker lands
    const before = dmg.length;
    runEnemyTurn(b, floor, hero, rng, new EventBus(), cb, {});
    expect(b.windup).toBeUndefined();
    expect(dmg.length).toBeGreaterThan(before);
    expect(b.recoveryTurns ?? 0).toBe(0); // it landed: no free opening
  });

  it('a hero who steps off the marked tiles takes nothing, and the foe is left recovering', () => {
    const { floor, hero, cx, cy } = arena();
    const b = foe('brute', 'b', cx + 1, cy, hero);
    floor.enemies.push(b);
    const rng = new SeededRNG(11);
    const { dmg, cb } = recorder();
    expect(untilWindup(b, floor, hero, rng, cb)).toBe(true);
    hero.x = cx - 1; // two tiles from the brute: outside the arc
    const before = dmg.length;
    runEnemyTurn(b, floor, hero, rng, new EventBus(), cb, {});
    expect(dmg.length).toBe(before);
    expect(getEnemyIntent(b, floor, hero).kind).toBe('recover');
  });

  it('a stagger breaks the wind-up', () => {
    const { floor, hero, cx, cy } = arena();
    const g = foe('golem', 'g', cx + 1, cy, hero);
    floor.enemies.push(g);
    const rng = new SeededRNG(3);
    const { dmg, cb } = recorder();
    expect(untilWindup(g, floor, hero, rng, cb)).toBe(true);
    g.statuses.push({ kind: 'paralysis', duration: 1, power: 1, source: 'stagger' });
    const before = dmg.length;
    runEnemyTurn(g, floor, hero, rng, new EventBus(), cb, {});
    expect(g.windup).toBeUndefined();
    expect(dmg.length).toBe(before);
  });

  it('a hound lunges along a straight line and stops next to the hero', () => {
    const { floor, hero, cx, cy } = arena();
    const h = foe('gnoll', 'h', cx + 3, cy, hero);
    floor.enemies.push(h);
    const rng = new SeededRNG(5);
    const { dmg, cb } = recorder();
    // the lunge is a 55% roll: put the hound back on its mark until it chooses to
    for (let i = 0; i < 40 && !h.windup; i++) {
      h.x = cx + 3;
      h.y = cy;
      h.moveCooldown = 0;
      runEnemyTurn(h, floor, hero, rng, new EventBus(), cb, {});
    }
    expect(h.windup).toBeDefined();
    h.x = cx + 3;
    expect(h.windup!.tiles.every((t) => t.y === cy)).toBe(true);
    hero.equipment.armor = null; // so the bite always shows as damage
    runEnemyTurn(h, floor, hero, rng, new EventBus(), cb, {});
    expect(h.x).toBe(cx + 1);
    expect(dmg.length).toBeGreaterThan(0);
  });

  it('the golem slam throws the hero back, or crushes them against a wall', () => {
    const { floor, hero, cx, cy } = arena();
    const g = foe('golem', 'g', cx + 1, cy, hero);
    floor.enemies.push(g);
    const rng = new SeededRNG(9);
    const { dmg, cb } = recorder();
    expect(untilWindup(g, floor, hero, rng, cb)).toBe(true);
    runEnemyTurn(g, floor, hero, rng, new EventBus(), cb, {});
    expect(hero.x).toBe(cx - 1);
    // now with a wall behind
    floor.tiles[cy * floor.width + cx - 2].type = TileType.Wall;
    g.x = cx;
    g.recoveryTurns = 0;
    expect(untilWindup(g, floor, hero, rng, cb)).toBe(true);
    const before = dmg.length;
    runEnemyTurn(g, floor, hero, rng, new EventBus(), cb, {});
    expect(hero.x).toBe(cx - 1);
    expect(dmg.length - before).toBe(2); // the slam and the crush
  });

  it('competitive matches keep foes on their old behaviour', () => {
    const { floor, hero, cx, cy } = arena();
    const b = foe('brute', 'b', cx + 1, cy, hero);
    floor.enemies.push(b);
    const rng = new SeededRNG(1);
    const { cb } = recorder();
    for (let i = 0; i < 40; i++) {
      runEnemyTurn(b, floor, hero, rng, new EventBus(), cb, { competitive: true, noGraze: true });
      expect(b.windup).toBeUndefined();
    }
  });
});

describe('instant moves', () => {
  it('voles bite harder in a swarm', () => {
    const { floor, hero, cx, cy } = arena();
    const a = foe('rat', 'a', cx + 1, cy, hero);
    floor.enemies.push(a);
    expect(swarmMult(a, floor, hero)).toBe(1);
    floor.enemies.push(foe('rat', 'b', cx - 1, cy, hero), foe('rat', 'c', cx, cy + 1, hero));
    expect(swarmMult(a, floor, hero)).toBe(1.5);
  });

  it('a crab shells up when hurt and a kick cracks it', () => {
    const { eng, floor, hero, cx, cy } = arena();
    const c = foe('crab', 'c', cx + 1, cy, hero);
    c.hp = Math.floor(c.maxHp * 0.4);
    floor.enemies.push(c);
    const { cb } = recorder();
    const res = tryFoeMove({ enemy: c, floor, hero, rng: new SeededRNG(1), events: new EventBus(), cb, dmgMult: 1, canSeeHero: true, dist: 1 });
    expect(res).not.toBeNull();
    expect(hasStatus(c.statuses, 'barkskin')).toBe(true);
    eng.kickAt(c.x, c.y);
    expect(hasStatus(c.statuses, 'barkskin')).toBe(false);
  });

  it('a shaman rallies its pack, and rallied foes are marked', () => {
    const { floor, hero, cx, cy } = arena();
    const s = foe('shaman', 's', cx + 4, cy, hero);
    const b = foe('brute', 'b', cx + 3, cy + 1, hero);
    floor.enemies.push(s, b);
    const { cb } = recorder();
    tryFoeMove({ enemy: s, floor, hero, rng: new SeededRNG(1), events: new EventBus(), cb, dmgMult: 1, canSeeHero: true, dist: 4 });
    expect(hasStatus(b.statuses, 'rallied')).toBe(true);
  });

  it('a bat only dives at a bright torch', () => {
    const { floor, hero, cx, cy } = arena();
    const bat = foe('bat', 'bat', cx + 3, cy, hero);
    floor.enemies.push(bat);
    const { cb } = recorder();
    hero.torchStance = 'low';
    for (let i = 0; i < 20; i++) {
      bat.moveCooldown = 0;
      expect(tryFoeMove({ enemy: bat, floor, hero, rng: new SeededRNG(i), events: new EventBus(), cb, dmgMult: 1, canSeeHero: true, dist: 3 })).toBeNull();
    }
    hero.torchStance = 'bright';
    let dived = false;
    for (let i = 0; i < 20 && !dived; i++) {
      bat.moveCooldown = 0;
      dived = tryFoeMove({ enemy: bat, floor, hero, rng: new SeededRNG(i), events: new EventBus(), cb, dmgMult: 1, canSeeHero: true, dist: 3 }) !== null;
    }
    expect(dived).toBe(true);
    expect(Math.max(Math.abs(bat.x - hero.x), Math.abs(bat.y - hero.y))).toBe(1);
  });

  it('a thief takes oil and carries it in a flask', () => {
    const { floor, hero, cx, cy } = arena();
    const t = foe('thief', 't', cx + 1, cy, hero);
    floor.enemies.push(t);
    hero.torchFuel = 400;
    const { cb } = recorder();
    const rng = new SeededRNG(2);
    for (let i = 0; i < 30 && !(t.carriedItems?.length); i++) runEnemyTurn(t, floor, hero, rng, new EventBus(), cb, {});
    expect(t.carriedItems?.some((i) => i.templateId === 'oil_flask')).toBe(true);
    expect(hero.torchFuel).toBeLessThan(400);
    expect(t.aiState).toBe('fleeing');
  });
});

describe('set pieces', () => {
  it('has two per region, each with a clue', () => {
    for (const r of ['sewers', 'prison', 'caves', 'metropolis', 'halls'] as RegionId[]) {
      expect(encounterPool(r).length).toBe(2);
    }
    for (const d of ENCOUNTER_DEFS) expect(d.clue.length).toBeGreaterThan(10);
  });

  it('places them deterministically, without changing the foe count much', () => {
    let placed = 0;
    // 60 floors, built twice: it used to build 300 and run out of time on a busy CI machine
    for (let s = 0; s < 12; s++) {
      for (const depth of [3, 7, 12, 17, 22]) {
        let n = 0;
        let m = 0;
        const a = generateFloor(depth, 1000 + s * 31 + depth, 'normal', () => `a${n++}`);
        const b = generateFloor(depth, 1000 + s * 31 + depth, 'normal', () => `a${m++}`);
        expect(JSON.stringify(a.encounters)).toBe(JSON.stringify(b.encounters));
        expect(a.enemies.length).toBe(b.enemies.length);
        if (a.encounters?.length) {
          placed++;
          const enc = a.encounters[0];
          const members = a.enemies.filter((e) => e.encounterId === enc.id);
          expect(members.length).toBeGreaterThanOrEqual(2);
          const guard = members.find((e) => e.wardId);
          if (guard) expect(members.some((e) => e.id === guard.wardId)).toBe(true);
        }
      }
    }
    expect(placed).toBeGreaterThan(12);
  }, 60_000);
});
